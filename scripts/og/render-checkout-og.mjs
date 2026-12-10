/**
 * render-checkout-og — scripts/og/checkout-og.html → public/og/checkout-<pkg>.png (1200×630), one per package.
 *
 * The price on each card is NOT written anywhere in the repo: it is read, at generation time, from the public
 * `config` action of the site-checkout edge function (= billing_price_points via site_checkout_public_config()).
 * Regenerate after a price change:  npm run og:checkout   (then bump CHECKOUT_OG_VERSION in src/content/checkoutOg.js).
 * Chrome renders the Arabic (real shaping) with the site's own fonts. Output must be 1200×630 and under 300 KB.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { deflateSync, inflateSync, crc32 } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { CHECKOUT_OG } from "../../src/content/checkoutOg.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = join(ROOT, "scripts", "og", "checkout-og.html");
const ENDPOINT = "https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/site-checkout";
const MAX_BYTES = 300 * 1024;

const CANDIDATES = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const chrome = CANDIDATES.find((p) => existsSync(p));
if (!chrome) throw new Error("No Chrome found — set CHROME=/path/to/chrome");

const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "config" }) });
const cfg = await res.json();
if (!cfg || !cfg.ok || !cfg.prices) throw new Error("site-checkout config failed — no prices");

function recompress(buf) {
  const chunks = [];
  const idat = [];
  for (let o = 8; o < buf.length; ) {
    const len = buf.readUInt32BE(o);
    const type = buf.toString("latin1", o + 4, o + 8);
    const data = buf.subarray(o + 8, o + 8 + len);
    if (type === "IDAT") { if (!idat.length) chunks.push("IDAT"); idat.push(data); }
    else if (type === "IHDR" || type === "IEND") chunks.push([type, data]);
    o += 12 + len;
  }
  const z = deflateSync(inflateSync(Buffer.concat(idat)), { level: 9, memLevel: 9 });
  const chunk = (type, data) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, "latin1");
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
    return Buffer.concat([head, data, crc]);
  };
  return Buffer.concat([buf.subarray(0, 8), ...chunks.map((c) => (c === "IDAT" ? chunk("IDAT", z) : chunk(c[0], c[1])))]);
}

for (const [slug, o] of Object.entries(CHECKOUT_OG)) {
  const p = cfg.prices[slug];
  if (!p || !Number.isInteger(p.gross_halalas) || p.gross_halalas <= 0) throw new Error(`no price for ${slug} in the config`);
  const sar = p.gross_halalas / 100;
  const price = Number.isInteger(sar) ? sar.toLocaleString("en-US") : sar.toLocaleString("en-US", { minimumFractionDigits: 2 });
  const qs = new URLSearchParams({ name: o.name, price, line: o.value, bg: o.bg, ink: o.ink, url: `fluentia.academy/checkout/${slug}` });
  const out = join(ROOT, "public", "og", `checkout-${slug}.png`);
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--window-size=1200,630", "--virtual-time-budget=3000", "--allow-file-access-from-files",
    `--screenshot=${out}`, `${pathToFileURL(SRC).href}?${qs}`,
  ], { stdio: ["ignore", "ignore", "pipe"] });
  writeFileSync(out, recompress(readFileSync(out)));
  const png = readFileSync(out);
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), bytes = statSync(out).size;
  if (w !== 1200 || h !== 630) throw new Error(`checkout-${slug}.png is ${w}×${h}, expected 1200×630`);
  if (bytes > MAX_BYTES) throw new Error(`checkout-${slug}.png is ${Math.round(bytes / 1024)} KB, over 300 KB`);
  console.log(`og:checkout-${slug}  ${price} SAR  ${w}×${h}  ${Math.round(bytes / 1024)} KB`);
}

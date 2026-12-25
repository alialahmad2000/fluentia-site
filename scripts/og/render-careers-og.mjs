/**
 * render-careers-og — scripts/og/careers-og.html → public/og/careers.png (1200×630).
 *
 * Zero dependencies: drives the locally installed Google Chrome in headless mode
 * (no Playwright/sharp in package.json, nothing added to the build). Then checks
 * the PNG is exactly 1200×630 and under WhatsApp's ~300 KB preview ceiling.
 *
 * Run: npm run og:careers  (English: npm run og:careers:en · level test: npm run og:level-test)  (CHROME=/path/to/chrome to override the binary)
 * After a change: bump ?v= on the /careers ogImage in src/content/seo.js —
 * WhatsApp caches previews per image URL.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { deflateSync, inflateSync, crc32 } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JOB_SLUGS, JOB_HEADS } from "../../src/pages/careers/jobSlugs.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
// target → [source html in scripts/og/, output png in public/og/]. No argument = careers.
// Other share cards render through the same pipe: `node scripts/og/render-careers-og.mjs level-test`.
const TARGETS = {
  careers: ["careers-og.html", "careers.png"],
  en: ["careers-og-en.html", "careers-en.png"],
  "level-test": ["level-test-og.html", "level-test-v2.png"],
  home: ["home-og.html", "home-v2.png"],
  "home-v3": ["home-v3-og.html", "home-v3.png"],
  guide: ["guide-og.html", "guide-v2.png"],
  private: ["private-og.html", "private-v1.png"],
  step: ["step-og.html", "step-v1.png"],
  ielts: ["ielts-og.html", "ielts-v1.png"],
  "home-en": ["home-en-og.html", "home-en-v1.png"],
};
const target = process.argv[2] || "careers";
if (target !== "jobs" && !TARGETS[target]) throw new Error(`unknown target "${target}" — one of: ${Object.keys(TARGETS).join(", ")}`);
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

function shoot(SRC, OUT) {
// on a loaded machine Chrome can write the PNG and then exit badly or hang: a freshly written file is the proof
rmSync(OUT, { force: true });
try { execFileSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  "--window-size=1200,630",
  "--virtual-time-budget=3000", // let the woff2 fonts load before the shot
  "--allow-file-access-from-files",
  `--screenshot=${OUT}`,
  pathToFileURL(SRC).href,
], { stdio: "ignore", timeout: 120000, killSignal: "SIGKILL" }); }
catch (e) { if (!existsSync(OUT)) throw e; }

/** Chrome writes PNGs with fast zlib settings. Re-deflate the image data at
 *  level 9 — lossless, same pixels, typically 10–25% smaller. */
function recompress(buf) {
  const chunks = [];
  const idat = [];
  for (let o = 8; o < buf.length; ) {
    const len = buf.readUInt32BE(o);
    const type = buf.toString("latin1", o + 4, o + 8);
    const data = buf.subarray(o + 8, o + 8 + len);
    if (type === "IDAT") { if (!idat.length) chunks.push("IDAT"); idat.push(data); }
    else if (type === "IHDR" || type === "IEND") chunks.push([type, data]); // drop ancillary chunks
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const z = deflateSync(raw, { level: 9, memLevel: 9 });
  const chunk = (type, data) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, "latin1");
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
    return Buffer.concat([head, data, crc]);
  };
  return Buffer.concat([
    buf.subarray(0, 8),
    ...chunks.map((c) => (c === "IDAT" ? chunk("IDAT", z) : chunk(c[0], c[1]))),
  ]);
}
writeFileSync(OUT, recompress(readFileSync(OUT)));

// PNG IHDR: width/height are big-endian u32 at bytes 16 and 20.
const NAME = OUT.slice(join(ROOT, "public", "og").length + 1);
const png = readFileSync(OUT);
const w = png.readUInt32BE(16);
const h = png.readUInt32BE(20);
const bytes = statSync(OUT).size;
if (w !== 1200 || h !== 630) throw new Error(`${NAME} is ${w}×${h}, expected 1200×630`);
if (bytes > MAX_BYTES) throw new Error(`${NAME} is ${Math.round(bytes / 1024)} KB — over 300 KB; simplify gradients or quantize`);
console.log(`og:${NAME} → ${w}×${h}  ${Math.round(bytes / 1024)} KB`);
}

if (target !== "jobs") {
  shoot(join(ROOT, "scripts", "og", TARGETS[target][0]), join(ROOT, "public", "og", TARGETS[target][1]));
} else {
  // one card per named job and language, from the shared template careers-job-og.html
  const tpl = readFileSync(join(ROOT, "scripts", "og", "careers-job-og.html"), "utf8");
  const tmp = join(ROOT, "scripts", "og", ".job-og.tmp.html");
  mkdirSync(join(ROOT, "public", "og", "careers"), { recursive: true });
  for (const slug of JOB_SLUGS) {
    const [arT, arL, enT, enL] = JOB_HEADS[slug];
    for (const en of [false, true]) {
      const v = {
        LANG: en ? "en" : "ar", DIR: en ? "ltr" : "rtl",
        BRAND: en ? "Fluentia Academy" : "أكاديمية طلاقة",
        TITLE: en ? enT : arT, LINE: en ? enL : arL,
        FACTS: en ? "Fully remote · Full-time or part-time · Fluent Arabic required" : "عن بُعد بالكامل · دوام كامل أو جزئي",
        URL: `fluentia.academy${en ? "/en" : ""}/careers/${slug}`,
        SIZE: (en ? enT : arT).length > 26 ? "62" : "76",
      };
      writeFileSync(tmp, tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k]));
      shoot(tmp, join(ROOT, "public", "og", "careers", `${slug}${en ? "-en" : ""}.png`));
    }
  }
  unlinkSync(tmp);
}

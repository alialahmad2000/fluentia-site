// The head snippet that loads public/t/fl-track.js (the one measurement layer) + its cache version.
// Used by vite.config.js (index.html, tour.html: the <!--fl-track--> mark) and scripts/build-guide.mjs (every static page).
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "public", "t", "fl-track.js");
export const TRACK_MARK = "<!--fl-track-->";

/** OpenAI Ads pixel id: one place, VITE_OPENAI_PIXEL_ID in .env (or the build environment). */
function openaiId() {
  let id = process.env.VITE_OPENAI_PIXEL_ID || "";
  if (!id) {
    try { id = (/^VITE_OPENAI_PIXEL_ID=(.*)$/m.exec(readFileSync(join(ROOT, ".env"), "utf8")) || [])[1] || ""; } catch { /* no .env: no OpenAI pixel */ }
  }
  return id.trim().replace(/[^A-Za-z0-9_-]/g, "");
}

/** The two hand-written pages in public/ carry a plain tag, so the build adds ?v=. Without it the edge kept serving an
 *  older copy of the file to them for a day or more. */
export function versionPublicPages(dist) {
  const src = /src="\/t\/fl-track\.js[^"]*"/;
  const tag = src.exec(trackHead())[0];
  for (const page of ["support/index.html", "mac/index.html"]) {
    const file = join(dist, page);
    const html = readFileSync(file, "utf8");
    if (!src.test(html)) throw new Error(`fl-track: ${page} has no tag to version`);
    writeFileSync(file, html.replace(src, () => tag), "utf8");
  }
}

/** `defer`: it never blocks the first paint, and it runs before the page's own module. Calls made earlier wait in flq. */
export function trackHead({ noAds = false } = {}) {
  const v = createHash("sha256").update(readFileSync(FILE)).digest("hex").slice(0, 10);
  return `<script>window.flq=[];window.flTrack=function(){flq.push(arguments)}</script>\n<script defer src="/t/fl-track.js?v=${v}" data-oa="${openaiId()}"${noAds ? " data-no-ads" : ""}></script>`;
}

/** The copy in dist/ without comments and spaces. The version above is the source's, so it changes with every edit. */
export async function minifyTrack(dist) {
  const out = join(dist, "t", "fl-track.js");
  if (!existsSync(out)) throw new Error("fl-track: dist/t/fl-track.js is missing (vite copies it from public/)");
  const { transform } = await import("esbuild");
  const { code } = await transform(readFileSync(FILE, "utf8"), { minify: true, target: ["safari13", "chrome80"], legalComments: "none" });
  if (!code.includes("fluentia_cookie_consent_v1")) throw new Error("fl-track: the minified file lost the consent key");
  writeFileSync(out, code, "utf8");
}

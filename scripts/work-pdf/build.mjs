#!/usr/bin/env node
/**
 * The 11 «الإنجليزي للعمل» PDFs: src/content/work-english/*.js → public/work-english/pdf/fluentia-<slug>-terms.pdf
 *
 *   node scripts/work-pdf/build.mjs              # all
 *   node scripts/work-pdf/build.mjs medical it   # some
 *
 * RUN IT after editing a field's content, and commit the PDFs with the edit: the site build fails when they are behind
 * (scripts/check-work-pdf.mjs). Needs the `playwright` package with Chromium (131 or newer, for the running header);
 * it is not a dependency of the site: set PLAYWRIGHT_DIR to a node_modules that has it.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPlaywright } from "../../tools/inner-light/lib.mjs";
import { WORK_PAGES } from "../../src/content/workEnglish.js";
import { renderPdfHtml } from "./template.mjs";
import { fixText } from "./fix-text.mjs";
import { OUT_DIR, fileName, stamp, STAMPS } from "./stamp.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const font = (family, weight, file, range) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(join(HERE, "fonts", file)).toString("base64")}) format("woff2");unicode-range:${range}}`;
const ARABIC = "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200F, U+FB50-FDFF, U+FE70-FEFF";
const LATIN = "U+0000-05FF, U+1E00-1EFF, U+2000-200B, U+2010-20CF, U+2100-22FF";
const fontCss = [400, 600, 700].flatMap((w) => [font("FlText", w, `text-${w}.woff2`, ARABIC), font("FlText", w, `text-${w}-latin.woff2`, LATIN)])
  .concat(font("FlDisplay", 800, "display-800.woff2", ARABIC), font("FlDisplay", 800, "display-800-latin.woff2", LATIN)).join("\n");

const css = fontCss + readFileSync(join(HERE, "pdf.css"), "utf8");
const mark = readFileSync(join(ROOT, "public", "brand", "fluentia-mark.svg"), "utf8").replace(/<\?xml[^>]*\?>\s*/, "").replace("<svg ", '<svg aria-hidden="true" ');

const only = process.argv.slice(2);
const pages = only.length ? WORK_PAGES.filter((p) => only.includes(p.slug)) : WORK_PAGES;
if (!pages.length) throw new Error(`unknown field: ${only.join(", ")}`);
mkdirSync(join(ROOT, OUT_DIR), { recursive: true });

const stamps = (() => { try { return JSON.parse(readFileSync(join(ROOT, STAMPS), "utf8")); } catch { return {}; } })();
const browser = await loadPlaywright().chromium.launch();
try {
  for (const p of pages) {
    const tab = await browser.newPage();
    await tab.setContent(renderPdfHtml(p, { css, mark }), { waitUntil: "load" });
    await tab.evaluate(() => document.fonts.ready);
    const bad = await tab.evaluate(async () => {
      const faces = [...document.fonts];
      await Promise.all(faces.map((f) => f.load().catch(() => null)));
      const cover = document.querySelector(".cover");
      const last = cover.querySelector(".cover-foot").getBoundingClientRect();
      return [
        ...faces.filter((f) => f.status === "error").map((f) => `font ${f.family} ${f.weight} failed`),
        ...(last.bottom > cover.getBoundingClientRect().bottom + 1 ? ["the cover is too long for one page"] : []),
      ];
    });
    if (bad.length) throw new Error(`${p.slug}: ${bad.join("; ")}`);
    const raw = await tab.pdf({ preferCSSPageSize: true, printBackground: true });
    await tab.close();
    const { pdf } = fixText(raw);
    writeFileSync(join(ROOT, OUT_DIR, fileName(p.slug)), pdf);
    stamps[p.slug] = { source: stamp(p), bytes: pdf.length };
    console.log(`✓ ${fileName(p.slug)}  ${Math.round(pdf.length / 1024)} KB`);
  }
} finally {
  await browser.close();
}
writeFileSync(join(ROOT, STAMPS), `${JSON.stringify(Object.fromEntries(Object.entries(stamps).sort()), null, 2)}\n`);

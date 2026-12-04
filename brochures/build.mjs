#!/usr/bin/env node
// Build the four package brochures: content.mjs → src/<slug>.html → out/fluentia-<slug>.pdf,
// then copy the PDFs to public/packages/ (served at fluentia.academy/packages/<name>.pdf).
//
//   node brochures/build.mjs            # all four
//   node brochures/build.mjs asas       # one
//
// Needs the `playwright` package (Chromium). It is not a dependency of the site;
// the script looks for it next to this repo, then in PLAYWRIGHT_DIR
// (a folder whose node_modules holds playwright), e.g.
//   PLAYWRIGHT_DIR=~/projects/fluentia-lms node brochures/build.mjs
//
// Fonts (public/fonts, embedded + subset by Chromium) and the logo
// (public/brand/fluentia-mark.svg, inlined as vector) travel inside each PDF,
// so it renders identically on any phone.

import { createRequire } from "node:module";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PACKAGES } from "./src/content.mjs";
import { renderBrochure } from "./src/render.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const SRC = join(HERE, "src");
const OUT = join(HERE, "out");
const PUBLIC_OUT = join(ROOT, "public", "packages");

function loadPlaywright() {
  const tries = [join(ROOT, "package.json")];
  if (process.env.PLAYWRIGHT_DIR) tries.push(join(process.env.PLAYWRIGHT_DIR, "package.json"));
  for (const from of tries) {
    try {
      return createRequire(from)("playwright");
    } catch {}
  }
  throw new Error("playwright not found — set PLAYWRIGHT_DIR to a folder whose node_modules has it");
}

// ── Inline assets ─────────────────────────────────────────────

const ARABIC = "U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC";
const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

// The HTML in src/ points at the site's own font files (public/fonts) by relative
// path; Chromium subsets and embeds them into every PDF.
const font = (family, weight, file, range) => {
  if (!existsSync(join(ROOT, "public", "fonts", file))) throw new Error(`missing font ${file}`);
  return `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};src:url("../../public/fonts/${file}") format("woff2");unicode-range:${range};}`;
};

const fontCss = [
  font("Alexandria", "600 900", "alexandria-var-arabic.woff2", ARABIC),
  font("Alexandria", "600 900", "alexandria-var-latin.woff2", LATIN),
  ...[400, 500, 700].flatMap((w) => [
    font("IBM Plex Sans Arabic", w, `plex-arabic-${w}-arabic.woff2`, ARABIC),
    font("IBM Plex Sans Arabic", w, `plex-arabic-${w}-latin.woff2`, LATIN),
  ]),
].join("\n");

// The real mark, unaltered, minus its XML prolog. `markFlat` is the same paths
// recoloured by CSS (.wm path) for the single-tone watermark.
const markSvg = readFileSync(join(ROOT, "public", "brand", "fluentia-mark.svg"), "utf8")
  .replace(/<\?xml[^>]*\?>\s*/, "")
  .replace("<svg ", '<svg aria-hidden="true" ');
const css = readFileSync(join(SRC, "brochure.css"), "utf8");

// ── Build ─────────────────────────────────────────────────────

const only = process.argv.slice(2);
const list = only.length ? PACKAGES.filter((p) => only.includes(p.slug)) : PACKAGES;
if (!list.length) throw new Error(`unknown package: ${only.join(", ")}`);

mkdirSync(OUT, { recursive: true });
mkdirSync(PUBLIC_OUT, { recursive: true });

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
try {
  for (const p of list) {
    const html = renderBrochure(p, { css, fontCss, mark: markSvg, markFlat: markSvg });
    const htmlPath = join(SRC, `${p.slug}.html`);
    writeFileSync(htmlPath, html);

    const page = await browser.newPage();
    await page.goto("file://" + htmlPath, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const missing = await page.evaluate(() =>
      ["Alexandria", "IBM Plex Sans Arabic"].filter((f) => !document.fonts.check(`700 16px "${f}"`, "طلاقة"))
    );
    if (missing.length) throw new Error(`${p.slug}: fonts not loaded: ${missing.join(", ")}`);

    // Warn on any text that spills out of its box (check the page renders too).
    const overflow = await page.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll(".page *")) {
        if (el.closest(".wm")) continue;
        const cs = getComputedStyle(el);
        if (cs.overflow !== "visible") continue;
        if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && !["svg", "path"].includes(el.tagName.toLowerCase()))
          bad.push(`${el.className || el.tagName}: ${el.textContent.trim().slice(0, 40)}`);
      }
      for (const b of document.querySelectorAll(".body")) {
        const box = b.getBoundingClientRect();
        for (const c of b.children) {
          const r = c.getBoundingClientRect();
          if (r.bottom > box.bottom + 1) bad.push(`below body: ${c.className}`);
        }
      }
      return bad;
    });
    if (overflow.length) console.warn(`  ! ${p.slug} overflow:\n    ` + overflow.join("\n    "));

    const pdfPath = join(OUT, `fluentia-${p.slug}.pdf`);
    await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: true });
    await page.close();
    copyFileSync(pdfPath, join(PUBLIC_OUT, `fluentia-${p.slug}.pdf`));
    console.log(`✓ ${p.slug}  ${(statSync(pdfPath).size / 1024).toFixed(0)} KB`);
  }
} finally {
  await browser.close();
}

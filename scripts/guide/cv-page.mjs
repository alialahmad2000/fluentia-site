/**
 * /tools/cv (frontmatter `layout: cv`): the CV builder's page. The tool itself is src/cv/ (bundled here); the markdown
 * body under it is the static help that works without JavaScript and is what search engines read.
 */
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

let ASSETS = null;

/** dist/assets/cv-<hash>.js + .css, and cv-pdf-<hash>.js (jsPDF + our layout), which the page loads only on «نزّل PDF». */
export async function cvAssets(ROOT, DIST) {
  const { build } = await import("esbuild");
  const out = await build({
    entryPoints: [join(ROOT, "src", "cv", "client.js")],
    bundle: true, minify: true, format: "iife", target: ["safari14", "chrome90"], write: false, legalComments: "none", outdir: "cv-out", logLevel: "warning", external: ["/cv-fonts/*"],
  });
  const pdf = await build({
    entryPoints: [join(ROOT, "src", "cv", "pdf.js")],
    bundle: true, minify: true, format: "iife", target: ["safari14", "chrome90"], write: false, legalComments: "eof", logLevel: "warning",
    external: ["html2canvas", "dompurify", "canvg"], // jsPDF's optional HTML/SVG helpers: never called here
  });
  const pdfJs = pdf.outputFiles[0].text;
  const pdfName = `cv-pdf-${createHash("sha256").update(pdfJs).digest("hex").slice(0, 8)}.js`;
  writeFileSync(join(DIST, "assets", pdfName), pdfJs, "utf8");
  const js = out.outputFiles.find((f) => f.path.endsWith(".js"));
  const css = out.outputFiles.find((f) => f.path.endsWith(".css"));
  const hash = createHash("sha256").update(js.text).update(css.text).digest("hex").slice(0, 8);
  writeFileSync(join(DIST, "assets", `cv-${hash}.js`), js.text, "utf8");
  writeFileSync(join(DIST, "assets", `cv-${hash}.css`), css.text, "utf8");
  ASSETS = { js: `/assets/cv-${hash}.js`, css: `/assets/cv-${hash}.css`, pdf: `/assets/${pdfName}` };
}

export function cvHeadHtml(page) {
  if (!ASSETS || page.layout !== "cv") return "";
  return `\n<link rel="stylesheet" href="${ASSETS.css}">\n<script defer src="${ASSETS.js}"></script>`;
}

export function cvMain({ page, crumbHtml, leadHtml, proseHtml, relatedHtml, esc }) {
  return `<div class="il-wrap cv-wrap">
  <nav class="il-crumbs" aria-label="مسار التنقل">${crumbHtml}</nav>
  <header class="cv-headline">
    <h1 class="il-h1">${esc(page.h1)}</h1>
    <p class="cv-lead">${leadHtml}</p>
  </header>
  <noscript><style>.cv-loading{display:none}</style><p class="cv-nojs">الأداة تحتاج JavaScript عشان تشتغل. فعّله من إعدادات المتصفح، أو افتح الصفحة في Safari أو Chrome. وتقدر تكتب سيرتك بنفسك بالترتيب المشروح في الأسفل.</p></noscript>
  <div id="cv-app" class="cv-app" data-pdf="${ASSETS ? ASSETS.pdf : ""}"><p class="cv-loading">جاري تجهيز الأداة… إذا ما ظهرت، حدّث الصفحة أو افتحها في Safari أو Chrome.</p></div>
</div>
<div class="il-wrap il-guide cv-help">
  <article class="il-doc il-guide">
    <div class="il-prose">
${proseHtml}
    </div>
  </article>
</div>
<div class="il-wrap il-guide-end">
  ${relatedHtml}
</div>`;
}

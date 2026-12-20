/**
 * The light template for the static guide pages (inner-light, docs/inner-light/COMPONENTS.md).
 *
 * A page opts in with `theme: light` in its frontmatter. Its <head> is the dark page's head with three changes
 * (html.il-html, theme-color #FAF8F4, the shared stylesheet instead of guide.css), so title, meta, canonical,
 * OG, JSON-LD and the pixels stay byte-for-byte what they were. The body uses the same header, footer and
 * components as the React pages (src/inner-light/*), with the same text, headings, links and ?src= values as
 * the dark template. Pages without `theme: light` are not touched.
 *
 * P1 supports plain article pages (text, lists, tables, notes, FAQ, how-to, the home/private CTA). A light page
 * that uses a {{slot}}, :::cards, the hub or the intro/email CTA fails the build until P2 adds the light version.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { headerHtml, footerHtml, ICON } from "../../src/inner-light/shell.js";
import { linkCards } from "../../src/inner-light/components.js";

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const LIGHT_COLOR = "#FAF8F4";

/**
 * The two shared files in dist/assets: the stylesheet Vite built for the React pages (chunk "inner-light",
 * vite.config.js) and the header script (src/inner-light/menu-static.js, bundled here once per build).
 */
export async function lightAssets(ROOT, DIST) {
  const dir = join(DIST, "assets");
  const css = existsSync(dir) ? readdirSync(dir).filter((f) => /^inner-light-[\w-]+\.css$/.test(f)) : [];
  if (css.length !== 1) throw new Error(`inner-light: expected ONE dist/assets/inner-light-<hash>.css from the Vite build, found ${css.length} — run the full build (npm run build)`);
  const { build } = await import("esbuild");
  const out = await build({
    entryPoints: [join(ROOT, "src", "inner-light", "menu-static.js")],
    bundle: true, minify: true, format: "iife", target: ["safari14", "chrome90"], write: false, legalComments: "none",
  });
  const code = out.outputFiles[0].text;
  const name = `inner-light-menu-${createHash("sha256").update(code).digest("hex").slice(0, 8)}.js`;
  writeFileSync(join(dir, name), code, "utf8");
  return { cssHref: `/assets/${css[0]}`, jsHref: `/assets/${name}`, cssText: readFileSync(join(dir, css[0]), "utf8") };
}

/** The dark page's head, made light. */
export function lightHead(darkHtml, { cssHref }) {
  const head = darkHtml.match(/<head>([\s\S]*?)<\/head>/)[1];
  const out = head
    .replace(/<meta name="theme-color" content="[^"]*">/, `<meta name="theme-color" content="${LIGHT_COLOR}">`)
    .replace(/<style>[\s\S]*?<\/style>/, `<style>html.il-html,html.il-html body{background:${LIGHT_COLOR};color:#0F1B2D}</style>\n<link rel="stylesheet" href="${cssHref}">`);
  if (!out.includes(LIGHT_COLOR) || !out.includes(cssHref)) throw new Error("inner-light: the dark head changed shape (theme-color / <style>) — update scripts/guide/light-template.mjs");
  return out;
}

/** The home / private CTA of the dark template (ctaBox), same words and links, light design. */
export function lightCta({ en, lead, buyHref, bookHref, waHref, waDisplay, levelHref, studentWa, isPrivate }) {
  if (en) {
    return `<section class="il-cta il-navy" aria-labelledby="cta-h">
  <h2 class="il-h2" id="cta-h">Subscribe now</h2>
  <p>${lead}</p>
  <div class="il-actions"><a class="il-btn il-btn--primary" href="${esc(bookHref)}"><span>See the packages</span></a><a class="il-btn il-btn--wa" href="${esc(waHref)}">${ICON.wa(20)}<span>WhatsApp ${waDisplay}</span></a></div>
</section>`;
  }
  return `<section class="il-cta il-navy" aria-labelledby="cta-h">
  <h2 class="il-h2" id="cta-h">الخطوة الأولى: اشترك الحين</h2>
  <p>${lead}</p>
  <div class="il-actions"><a class="il-btn il-btn--primary" href="${esc(buyHref)}" data-cta="buy_guide"><span>اشترك الحين</span></a><a class="il-btn il-btn--secondary" href="${esc(bookHref)}"><span>شوف الباقات</span></a><a class="il-btn il-btn--wa" href="${esc(waHref)}">${ICON.wa(20)}<span>واتساب <bdi>${waDisplay}</bdi></span></a></div>
  <p class="il-cta-sub"><a href="${esc(levelHref)}">أو البدء باختبار تحديد المستوى المجاني — نحو 10 دقائق</a></p>${isPrivate ? `
  <p class="il-cta-sub"><a href="${esc(studentWa)}" data-cta="student_budget">طالب وميزانيتك محدودة؟ كلّمنا</a></p>` : ""}
</section>`;
}

/** «صفحات ذات صلة» as link cards. */
export function lightRelated({ head, items }) {
  if (!items.length) return "";
  return `<nav class="il-related" aria-labelledby="rel-h"><h2 class="il-h3" id="rel-h">${esc(head)}</h2>${linkCards(items.map((p) => ({ href: p.path, title: p.h1, text: p.summary })))}</nav>`;
}

/** The whole light page. */
export function lightPage({ page, darkHtml, assets, crumbHtml, eyebrow, updatedHtml, leadHtml, tocItems, bodyHtml, ctaHtml, relatedHtml, scripts }) {
  const en = page.lang === "en";
  const toc = tocItems.length >= 4
    ? `<nav class="il-toc" aria-labelledby="toc-h"><h2 id="toc-h">${en ? "On this page" : "في هذه الصفحة"}</h2><ol>${tocItems.map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join("")}</ol></nav>`
    : "";
  return `<!doctype html>
<html class="il-html" lang="${en ? "en" : "ar"}" dir="${en ? "ltr" : "rtl"}">
<head>${lightHead(darkHtml, assets)}<script defer src="${assets.jsHref}"></script>
</head>
<body class="il">
${headerHtml({ path: page.path, lang: page.lang })}
<main id="il-main" class="il-main">
<div class="il-wrap">
  <nav class="il-crumbs" aria-label="${en ? "Breadcrumb" : "مسار التنقل"}">${crumbHtml}</nav>
  <article class="il-doc il-guide">
    <header class="il-head">
      <div class="il-head-in">
        ${eyebrow ? `<p class="il-eyebrow">${eyebrow}</p>` : ""}
        <h1 class="il-h1">${esc(page.h1)}</h1>
        <p class="il-updated">${updatedHtml}</p>
      </div>
    </header>
    <p class="il-lead il-guide-lead">${leadHtml}</p>
    ${toc}
    <div class="il-prose">
${bodyHtml}
    </div>
  </article>
</div>
<div class="il-wrap il-guide-end">
  ${ctaHtml}
  ${relatedHtml}
</div>
</main>
${footerHtml({ lang: page.lang })}
${scripts}</body>
</html>
`;
}

/**
 * The light template for the static guide pages (inner-light, docs/inner-light/COMPONENTS.md).
 *
 * A page opts in with `theme: light` in its frontmatter. Its <head> is the dark page's head with three changes
 * (html.il-html, the header's theme-color, the shared stylesheet instead of guide.css), so title, meta, canonical,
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
import { linkCards, toc as tocHtml, topicCards, sectionsLink, needsNav } from "../../src/inner-light/components.js";
import { registerAttrs } from "../../src/register/attrs.js";
import { CONTACT, telHref } from "../../src/lib/contact.js";
import { WORK_LINKS_HEAD, workLinksFor } from "../../src/content/workLinks.js";
import { HASH_STRIP } from "../../src/chat/hash-strip.js";

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const LIGHT_COLOR = "#FAF8F4";
const HEADER_COLOR = "#0F1B2D"; // browser chrome = the navy header (HEADER_THEME_COLOR in src/inner-light/routes.js)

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
  const reg = await registerAssets(ROOT, dir, build);
  const chatHref = await chatAssets(ROOT, dir, build);
  return { cssHref: `/assets/${css[0]}`, jsHref: `/assets/${name}`, registerOpenerHref: reg.openerHref, chatHref, cssText: readFileSync(join(dir, css[0]), "utf8") };
}

/**
 * The registration sheet for pages with no React: the full form (src/register, vanilla DOM) as one IIFE + one CSS file,
 * and a ~700-byte opener that every page loads. The opener fetches the big files only on the first click on a
 * [data-register] element; if that fails it follows the element's href (/register?pkg=…), so the link always works.
 */
async function registerAssets(ROOT, dir, build) {
  const env = {};
  if (process.env.VITE_REGISTER_ENDPOINT) env.VITE_REGISTER_ENDPOINT = process.env.VITE_REGISTER_ENDPOINT;
  const out = await build({
    entryPoints: [join(ROOT, "src", "register", "static-entry.js")],
    bundle: true, minify: true, format: "iife", target: ["safari14", "chrome90"], write: false, legalComments: "none",
    outdir: "reg-out", define: { "import.meta.env": JSON.stringify(env) }, logLevel: "warning",
  });
  const jsFile = out.outputFiles.find((f) => f.path.endsWith(".js"));
  const cssFile = out.outputFiles.find((f) => f.path.endsWith(".css"));
  const hash = createHash("sha256").update(jsFile.text).update(cssFile ? cssFile.text : "").digest("hex").slice(0, 8);
  const jsName = `register-${hash}.js`, cssName = `register-${hash}.css`;
  writeFileSync(join(dir, jsName), jsFile.text, "utf8");
  if (cssFile) writeFileSync(join(dir, cssName), cssFile.text, "utf8");
  const opener = `(function(){var J="/assets/${jsName}",C="/assets/${cssName}",p=null;function load(){if(p)return p;p=new Promise(function(ok,no){var l=document.createElement("link");l.rel="stylesheet";l.href=C;document.head.appendChild(l);var s=document.createElement("script");s.src=J;s.onload=function(){window.FluentiaRegister?ok(window.FluentiaRegister):no()};s.onerror=no;document.head.appendChild(s)});p.catch(function(){p=null});return p}document.addEventListener("click",function(e){if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var el=e.target&&e.target.closest&&e.target.closest("[data-register]");if(!el)return;e.preventDefault();load().then(function(r){var c=r.contextFromElement(el);c.returnTo=el;r.open(c)}).catch(function(){var h=el.getAttribute("href");if(h)location.href=h})})})();`;
  const openerName = `register-opener-${createHash("sha256").update(opener).digest("hex").slice(0, 8)}.js`;
  writeFileSync(join(dir, openerName), opener, "utf8");
  return { openerHref: `/assets/${openerName}` };
}

/**
 * «راسلنا» on the static pages: a small launcher every page loads, plus the panel (one IIFE + one CSS file) that the
 * launcher fetches on the first tap. Same source as the React pages (src/chat).
 */
async function chatAssets(ROOT, dir, build) {
  const opts = { bundle: true, minify: true, format: "iife", target: ["safari14", "chrome90"], write: false, legalComments: "none", logLevel: "warning" };
  const put = (prefix, ext, text) => {
    const name = `${prefix}-${createHash("sha256").update(text).digest("hex").slice(0, 8)}.${ext}`;
    writeFileSync(join(dir, name), text, "utf8");
    return `/assets/${name}`;
  };
  const panel = await build({ ...opts, entryPoints: [join(ROOT, "src", "chat", "static-panel.js")], outdir: "chat-out", define: { "import.meta.env": "{}" } });
  const js = put("chat-panel", "js", panel.outputFiles.find((f) => f.path.endsWith(".js")).text);
  const css = put("chat-panel", "css", panel.outputFiles.find((f) => f.path.endsWith(".css")).text);
  const launcher = await build({ ...opts, entryPoints: [join(ROOT, "src", "chat", "static-launcher.js")], define: { __CHAT_JS__: JSON.stringify(js), __CHAT_CSS__: JSON.stringify(css) } });
  return put("chat-launcher", "js", launcher.outputFiles[0].text);
}

/** The page head (meta, canonical, OG, JSON-LD, pixels, built by renderPage) with the header's theme-color and the light stylesheet. */
export function lightHead(headHtml, { cssHref }) {
  const out = headHtml
    .replace(/<meta name="theme-color" content="[^"]*">/, `<meta name="theme-color" content="${HEADER_COLOR}">`)
    .replace(/(<script type="application\/ld\+json")/, `<style>html.il-html,html.il-html body{background:${LIGHT_COLOR};color:#0F1B2D}</style>\n<link rel="stylesheet" href="${cssHref}">\n$1`);
  if (!out.includes(HEADER_COLOR) || !out.includes(cssHref)) throw new Error("inner-light: the page head changed shape (theme-color / JSON-LD) — update scripts/guide/light-template.mjs");
  return out;
}

/** The home / private CTA of the dark template (ctaBox), same words and links, light design. */
export function lightCta({ en, lead, buyHref, buyLabel, second, bookHref, regAttrs, levelHref, studentReg, isPrivate, isStep }) {
  if (en) {
    return `<section class="il-cta il-navy" aria-labelledby="cta-h">
  <h2 class="il-h2" id="cta-h">Subscribe now</h2>
  <p>${lead}</p>
  <div class="il-actions"><a class="il-btn il-btn--primary" href="${esc(bookHref)}"><span>See the packages</span></a><a class="il-btn il-btn--secondary"${regAttrs} data-cta="guide_register"><span>Register your interest</span></a></div>
</section>`;
  }
  // STEP preparation is in no package, so its page never sends anyone to pay for one (funnel F1, 24 Dec 2026).
  // Since programs W2 (25 Dec 2026) the first button is the program page and its open sample; that page shows the price once the sale is on.
  if (isStep) {
    return `<section class="il-cta il-navy" aria-labelledby="cta-h">
  <h2 class="il-h2" id="cta-h">الخطوة الأولى: تجربة برنامج ستيب</h2>
  <p>5 أسئلة ودرس كامل من داخل البرنامج، بدون تسجيل. وهو دراسة ذاتية، ليس ضمن باقات المجموعات ولا باقات التدريب الفردي.</p>
  <div class="il-actions"><a class="il-btn il-btn--primary" href="/step?src=guide_step_cta#try" data-cta="guide_step_program"><span>تجربة البرنامج</span></a><a class="il-btn il-btn--secondary"${regAttrs} data-cta="guide_register"><span>سجّل اهتمامك</span></a><a class="il-btn il-btn--secondary" href="${esc(levelHref)}" data-cta="guide_level"><span>اختبر مستواك مجاناً</span></a></div>
</section>`;
  }
  return `<section class="il-cta il-navy" aria-labelledby="cta-h">
  <h2 class="il-h2" id="cta-h">الخطوة الأولى: اشترك الحين</h2>
  <p>${lead}</p>
  <div class="il-actions"><a class="il-btn il-btn--primary" href="${esc(buyHref)}" data-cta="buy_guide"><span>${esc(buyLabel)}</span></a>${second ? `<a class="il-btn il-btn--secondary" href="${esc(second.href)}" data-cta="buy_guide_private"><span>${esc(second.label)}</span></a>` : ""}<a class="il-btn il-btn--secondary" href="${esc(bookHref)}"><span>شوف الباقات</span></a><a class="il-btn il-btn--secondary"${regAttrs} data-cta="guide_register"><span>سجّل اهتمامك</span></a></div>
  <p class="il-cta-sub"><a href="${esc(levelHref)}">أو البدء باختبار تحديد المستوى المجاني، قرابة 15 دقيقة</a></p>${isPrivate ? `
  <p class="il-cta-sub"><a${studentReg} data-cta="student_budget">الميزانية أقل من باقاتنا؟ سجّل اهتمامك</a></p>` : ""}
</section>`;
}

/** /en/business: the company enquiry (register sheet in its business form) and the call line. */
export function lightBusinessCtaEn() {
  return `<section class="il-cta il-navy" aria-labelledby="cta-h">
  <h2 class="il-h2" id="cta-h">Register your company&#39;s interest</h2>
  <p>Tell us the number of employees, the training goal and the period you need. The registration form is in Arabic; you can also email hi@fluentia.academy.</p>
  <div class="il-actions"><a class="il-btn il-btn--primary"${registerAttrs({ kind: "business", from: "en_business" })} data-cta="en_business_register"><span>Register your company&#39;s interest</span></a><a class="il-btn il-btn--secondary" href="${telHref()}" data-cta="en_business_call"><span>Call: <bdi dir="ltr">${CONTACT.phoneDisplay}</bdi></span></a></div>
</section>`;
}

/** «صفحات ذات صلة» as link cards. */
export function lightRelated({ head, items, path }) {
  // the ten «إنجليزي العمل» pages get the rest of that group as small pills under the cards, in the same list
  const work = workLinksFor(path, items.map((p) => p.path));
  if (!items.length && !work?.length) return "";
  const pills = work?.length ? `<div class="il-jump il-worklinks"><h3>${WORK_LINKS_HEAD}</h3><ul>${work.map(([href, label]) => `<li><a href="${esc(href)}">${esc(label)}</a></li>`).join("")}</ul></div>` : "";
  return `<nav class="il-related"${work ? " data-work-links" : ""} aria-labelledby="rel-h"><h2 class="il-h3" id="rel-h">${esc(head)}</h2>${items.length ? linkCards(items.map((p) => ({ href: p.path, title: p.h1, text: p.summary }))) : ""}${pills}</nav>`;
}

const SUMMARY_LABEL = { ar: "باختصار", en: "In short" };

/** Summary «باختصار»: the answer paragraph (IL.answerHtml: first sentence larger), on the flat tint. */
const summaryHtml = (en, leadHtml) =>
  `<div class="il-summary il-guide-sum"><p class="il-summary-h">${en ? SUMMARY_LABEL.en : SUMMARY_LABEL.ar}</p>${leadHtml}</div>`;

/** The quiet line under the H1: the series and «آخر تحديث» (R2: it used to be an eyebrow above every H1). */
const metaHtml = (series, updatedHtml, more = []) => `<p class="il-meta">${series ? `<span>${series}</span> ` : ""}<span>${updatedHtml}</span>${more.filter(Boolean).map((x) => ` ${x}`).join("")}</p>`;

/** Pages with the in-page navigation (N15): everything long except the /guide/ hub, which is a list of links already. */
export const pageHasNav = (page, sections, words) => page.slug !== "index" && page.kind !== "emailhub" && needsNav(sections, words);

/**
 * The article layout: crumbs, hero, summary, contents rail + prose, then (wide) hub / packages / CTA / related.
 * `cards` (from `{card: …}` on headings) makes it a hub page: the topics come right under the H1, before the answer.
 */
export function standardMain({ page, crumbHtml, eyebrow, updatedHtml, leadHtml, tocItems, words = 0, readText = "", cards = [], bodyHtml, tocAfter = 0, hubHtml = "", packagesHtml = "", ctaHtml, relatedHtml }) {
  const en = page.lang === "en";
  const nav = pageHasNav(page, tocItems.length, words);
  const hub = cards.length > 0;
  const toc = nav ? tocHtml(tocItems, { lang: page.lang, cards: hub }) : "";
  // frontmatter `tocAfter: N` (nav pages only): the contents box comes after the first N sections, so a table in section 1 is
  // not pushed down by it. The text splits at the start of section N+1; the box stays a direct child of .il-doc (desktop rail).
  const cut = nav && tocAfter > 0 && tocAfter < tocItems.length ? bodyHtml.indexOf(`<h2 id="s${tocAfter + 1}"`) : -1;
  const read = nav ? " data-il-read" : "";
  const prosePart = cut > 0
    ? `${`<div class="il-prose"${read}>\n${bodyHtml.slice(0, cut).trimEnd()}\n    </div>`}\n    ${toc}\n    <div class="il-prose il-prose--cont"${read}>\n${bodyHtml.slice(cut)}\n    </div>`
    : `${toc}\n    <div class="il-prose"${read}>\n${bodyHtml}\n    </div>`;
  return `<div class="il-wrap">
  <nav class="il-crumbs" aria-label="${en ? "Breadcrumb" : "مسار التنقل"}">${crumbHtml}</nav>
  <article class="il-doc il-guide${page.kind === "press" ? " il-press" : ""}${hub ? " il-doc--hub" : ""}${hub && page.answerFirst ? " il-doc--answer-first" : ""}">
    <header class="il-head il-guide-head">
      <div class="il-head-in">
        <h1 class="il-h1">${esc(page.h1)}</h1>
        ${hub ? "" : metaHtml(eyebrow, updatedHtml, nav ? [`<span>${readText}</span>`, sectionsLink(tocItems.length, { lang: page.lang })] : [])}
      </div>
    </header>
    ${hub ? topicCards(cards, { label: page.topics }) + `\n    ${metaHtml(eyebrow, updatedHtml, [`<span>${readText}</span>`])}` : ""}
    ${summaryHtml(en, leadHtml)}
    ${prosePart}
  </article>
</div>
${hubHtml ? `<div class="il-wrap il-guide-hub">${hubHtml}</div>` : ""}
${packagesHtml}
<div class="il-wrap il-guide-end">
  ${ctaHtml}
  ${relatedHtml}
</div>`;
}

/** The whole light page. `mainHtml` = standardMain() or a layout file's main (light-adults, light-business, light-prices). */
export function lightPage({ page, headHtml, assets, mainHtml, scripts, nav = false }) {
  const en = page.lang === "en";
  return `<!doctype html>
<html class="il-html" lang="${en ? "en" : "ar"}" dir="${en ? "ltr" : "rtl"}">
<head>${HASH_STRIP}${lightHead(headHtml, assets)}<script defer src="${assets.jsHref}"></script><script defer src="${assets.registerOpenerHref}"></script><script defer src="${assets.chatHref}"></script>
</head>
<body class="il">
${headerHtml({ path: page.path, lang: page.lang })}
<main id="il-main" class="il-main${nav ? " il-nav-on" : ""}">
${mainHtml}
</main>
${footerHtml({ lang: page.lang })}
${scripts}</body>
</html>
`;
}

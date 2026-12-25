/**
 * prerender-meta — bake per-route social/SEO meta into static HTML files.
 *
 * WHY: fluentia-site is a client-rendered Vite SPA. react-helmet-async sets the
 * head correctly for humans, but WhatsApp / X / LinkedIn crawlers do
 * not execute JavaScript — they only ever saw index.html, which carried no
 * description at all, so WhatsApp scraped a stray HTML comment and printed it
 * as the link preview.
 *
 * HOW: after `vite build`, for every route in src/content/seo.js we write a copy
 * of dist/index.html whose SOCIAL_META block holds that route's real tags.
 * vercel.json carries an explicit rewrite per route (/level-test → /level-test.html,
 * kept in sync by scripts/sync-vercel-rewrites.mjs) ahead of the SPA catch-all, so
 * GET /level-test serves dist/level-test.html; the bundle is identical, React
 * boots as usual, and Helmet adopts the baked tags (they carry data-rh) rather
 * than duplicating them. Unlisted routes still fall through to dist/index.html,
 * which keeps the homepage block — a correct brand preview, never a comment.
 *
 * BODY (added 2026-09-13): the head alone left every route's <body> an empty
 * #root — 0 characters of text for any crawler that doesn't run JavaScript, and
 * a render-dependent first pass for Google. Each target is now also rendered to
 * HTML by the SSR bundle (src/entry-server.jsx → dist-ssr/) and placed inside
 * #root with data-prerendered="<path>"; src/main.jsx hydrates it. Per-page
 * JSON-LD emitted through <Helmet> is baked into <head> the same way. Routes that
 * are NOT prerendered are served dist/app-shell.html (empty #root), because
 * dist/index.html now holds the homepage's markup.
 *
 * Run: npm run build  (wired as the postbuild half of the build script)
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { ARTICLES } from "../src/content/articles.js";
import { openJobsSnapshot, withJobsSnapshot, JOB_LIST_ROUTES } from "./jobs-snapshot.mjs";
import { PRERENDER_ROUTES, SITE, articleSeo, journalSeo, resolveSeo, storySeo, workPageSeo } from "../src/content/seo.js";
import { ALL_STORIES } from "../src/data/stories.js";
import { JOURNAL } from "../src/content/journal/index.js";
import { WORK_PAGES } from "../src/content/workEnglish.js";
import { assertRouterClassified, cloudflareRedirectsFile } from "./cloudflare-routing.mjs";
import { expectedRewrites } from "./sync-vercel-rewrites.mjs";
import { LIGHT_ROUTES, HEADER_THEME_COLOR, isLightRoute, isLightThemeOnly } from "../src/inner-light/routes.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const START = "<!-- SOCIAL_META:START";
const END = "<!-- SOCIAL_META:END -->";

/** Escape for an HTML double-quoted attribute value. */
const attr = (v) =>
  String(v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Escape for HTML text content (<title>). */
const text = (v) =>
  String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function metaBlock(seo) {
  const lines = [
    `<!-- SOCIAL_META:START — generated for ${seo.path} by scripts/prerender-meta.mjs. Do not hand-edit. -->`,
    `<title>${text(seo.title)}</title>`,
    `<meta data-rh="true" name="description" content="${attr(seo.description)}" />`,
  ];
  if (seo.keywords) {
    lines.push(`<meta data-rh="true" name="keywords" content="${attr(seo.keywords)}" />`);
  }
  if (seo.noindex) {
    lines.push(`<meta data-rh="true" name="robots" content="noindex, nofollow" />`);
  }
  lines.push(
    `<link data-rh="true" rel="canonical" href="${attr(seo.url)}" />`,
    `<meta data-rh="true" property="og:type" content="${attr(seo.ogType)}" />`,
    `<meta data-rh="true" property="og:url" content="${attr(seo.url)}" />`,
    `<meta data-rh="true" property="og:title" content="${attr(seo.ogTitle)}" />`,
    `<meta data-rh="true" property="og:description" content="${attr(seo.ogDescription)}" />`,
    `<meta data-rh="true" name="twitter:url" content="${attr(seo.url)}" />`,
    `<meta data-rh="true" name="twitter:title" content="${attr(seo.twTitle)}" />`,
    `<meta data-rh="true" name="twitter:description" content="${attr(seo.twDescription)}" />`,
    ...(seo.alternates || []).map((a) => `<link data-rh="true" rel="alternate" hreflang="${attr(a.hreflang)}" href="${attr(a.href)}" />`),
    END,
  );
  // First line inherits the indentation already sitting before the marker.
  return lines.join("\n    ");
}

const HOME_LD_START = "<!-- HOME_JSONLD:START";
const HOME_LD_END = "<!-- HOME_JSONLD:END -->";

/** Homepage-only JSON-LD (Courses, Service, FAQPage, BreadcrumbList) stays on
 *  "/" and is cut from every other route, where it would describe content that
 *  page does not show — Google treats that as misleading structured data. */
function scopeHomeJsonLd(html, path) {
  if (path === "/") return html;
  const start = html.indexOf(HOME_LD_START);
  const end = html.indexOf(HOME_LD_END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("HOME_JSONLD markers missing from dist/index.html — did index.html get edited?");
  }
  return html.slice(0, start) + html.slice(end + HOME_LD_END.length);
}

function inject(html, seo) {
  const start = html.indexOf(START);
  const end = html.indexOf(END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(
      "SOCIAL_META markers missing from dist/index.html — did index.html get edited?",
    );
  }
  let withMeta = html.slice(0, start) + metaBlock(seo) + html.slice(end + END.length);
  // index.html's site-wide «index, follow» would sit beside the block's
  // «noindex, nofollow»: two contradicting robots tags. A noindex page keeps one.
  if (seo.noindex) {
    const robots = /\n[ \t]*<meta name="robots" content="index, follow[^"]*" \/>/;
    if (!robots.test(withMeta)) throw new Error("index.html's robots tag changed — update prerender-meta.mjs");
    withMeta = withMeta.replace(robots, "");
  }
  return scopeHomeJsonLd(withLang(withOgImage(withMeta, seo), seo), seo.path);
}

/** An English page (seo.lang "en", e.g. /en/careers): <html lang="en" dir="ltr"> and og:locale en_US,
 *  so crawlers and the first paint see an LTR English document. Arabic routes are untouched. */
function withLang(html, seo) {
  if (seo.lang !== "en") return html;
  const swaps = [
    [/<html lang="ar" dir="rtl">/, '<html lang="en" dir="ltr">'],
    [/<meta property="og:locale" content="ar_SA" \/>/, '<meta property="og:locale" content="en_US" />'],
    [/<meta property="og:locale:alternate" content="en_US" \/>/, '<meta property="og:locale:alternate" content="ar_SA" />'],
  ];
  let out = html;
  for (const [re, value] of swaps) {
    if (!re.test(out)) throw new Error(`index.html changed (${re}) — update withLang in prerender-meta.mjs`);
    out = out.replace(re, value);
  }
  return out;
}

/** og:image / twitter:image are invariant tags in index.html (Helmet never
 *  touches them). A route with its own share card swaps them here, at build
 *  time — which is the only copy link-preview crawlers ever read. */
function withOgImage(html, seo) {
  if (!seo.ogImage) return html;
  const swaps = [
    [/(<meta property="og:image" content=")[^"]*(")/, seo.ogImage],
    [/(<meta property="og:image:secure_url" content=")[^"]*(")/, seo.ogImage],
    [/(<meta name="twitter:image" content=")[^"]*(")/, seo.ogImage],
  ];
  if (seo.ogImageAlt) {
    swaps.push([/(<meta property="og:image:alt" content=")[^"]*(")/, seo.ogImageAlt]);
    swaps.push([/(<meta name="twitter:image:alt" content=")[^"]*(")/, seo.ogImageAlt]);
  }
  let out = html;
  for (const [re, value] of swaps) {
    if (!re.test(out)) throw new Error(`index.html lost a share-image tag (${re}) — update prerender-meta.mjs`);
    out = out.replace(re, (_, a, b) => `${a}${attr(value)}${b}`);
  }
  // index.html declares image/png; a JPEG preview (the journal's) says so.
  if (/\.jpe?g$/i.test(seo.ogImage)) {
    out = out.replace(/(<meta property="og:image:type" content=")[^"]*(")/, "$1image/jpeg$2");
  }
  return out;
}

/** /level-test → dist/level-test.html ; /partners/terms → dist/partners/terms.html */
function outFile(path) {
  if (path === "/") return join(DIST, "index.html");
  return join(DIST, `${path.replace(/^\//, "")}.html`);
}

// A prerendered file nobody routes to is invisible: fail loudly instead of
// silently shipping the homepage preview on a route that has its own copy.
const vercelConfig = JSON.parse(await readFile(join(ROOT, "vercel.json"), "utf8"));
if (JSON.stringify(vercelConfig.rewrites) !== JSON.stringify(expectedRewrites())) {
  throw new Error(
    "vercel.json rewrites are out of sync with the prerendered routes.\n" +
      "Run `npm run sync:rewrites` and commit vercel.json.",
  );
}

const indexPath = join(DIST, "index.html");
const shellPath = join(DIST, "app-shell.html");
// The pristine template (vite's dist/index.html, SOCIAL_META + HOME_JSONLD markers
// intact) is kept OUTSIDE dist so it is never deployed. Re-runnable: after a first
// run index.html holds the homepage markup, so a re-run reads the saved copy.
const templatePath = join(ROOT, "dist-ssr", "template.html");
const template = await readFile(existsSync(templatePath) ? templatePath : indexPath, "utf8");
await writeFile(templatePath, template, "utf8");

/** The empty shell served for every client-only route (/w, /v1…/v5, /cine,
 *  /aurora, the previews, /partners/submitted) and, as 404.html, for every
 *  unknown URL. None of those may be indexed, and crawlers that don't run JS
 *  (Bing, social scrapers, AI fetchers) only ever read this raw head — so the
 *  shell carries its own generic title + noindex and none of the homepage's
 *  canonical, og:url or Course/FAQ JSON-LD. Helmet still sets each route's own
 *  tags after hydration. */
function shellHtml(html) {
  const start = html.indexOf(START);
  const end = html.indexOf(END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("SOCIAL_META markers missing from dist/index.html — did index.html get edited?");
  }
  const block = [
    "<!-- SOCIAL_META:START — app shell (client-only routes + 404). Generated by scripts/prerender-meta.mjs. -->",
    "<title>أكاديمية طلاقة</title>",
    '<meta data-rh="true" name="description" content="أكاديمية طلاقة — تعلّم الإنجليزي أونلاين للكبار." />',
    // No data-rh: Helmet must never adopt (and later drop) this one.
    '<meta name="robots" content="noindex, nofollow" />',
    END,
  ].join("\n    ");
  let out = html.slice(0, start) + block + html.slice(end + END.length);
  const robots = /\n[ \t]*<meta name="robots" content="index, follow[^"]*" \/>/;
  if (!robots.test(out)) throw new Error("index.html's robots tag changed — update prerender-meta.mjs");
  out = out.replace(robots, "");
  return scopeHomeJsonLd(out, "(shell)");
}
const shell = shellHtml(template);
const ROOT_EMPTY_SHELL = '<div id="root"></div>';

// The empty shell for every route that isn't prerendered (explicit rewrites).
await writeFile(shellPath, shell, "utf8");

// inner-light P9: the same empty shell with the light first paint, for the client-only routes that render on the
// light system (scripts/cloudflare-routing.mjs sends them to /app-shell-light; LIGHT_SHELL in src/inner-light/routes.js)
// and for 404.html. Same three changes the prerendered light pages get: <html class="il-html">, theme-color #FAF8F4,
// the light ground before any CSS file arrives (+ the Kufam preload). Nothing else differs from app-shell.html.
function lightShell(html) {
  const themeRe = /<meta name="theme-color" content="[^"]*"\s*\/?>/;
  const htmlRe = /<html lang="(ar|en)" dir="(rtl|ltr)"/;
  if (!themeRe.test(html) || !htmlRe.test(html) || !html.includes("</head>")) throw new Error("inner-light: app shell head changed — update lightShell() in prerender-meta.mjs");
  return html
    .replace(themeRe, '<meta name="theme-color" content="#FAF8F4" />')
    .replace(htmlRe, '<html class="il-html" lang="$1" dir="$2"')
    .replace("</head>", '    <style>html.il-html,html.il-html body{background:#FAF8F4;color:#0F1B2D}</style>\n    <link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/kufam-800-arabic.woff2">\n  </head>');
}
const shellLight = lightShell(shell);
await writeFile(join(DIST, "app-shell-light.html"), shellLight, "utf8");

// ── Cloudflare Pages ────────────────────────────────────────────────────────
// 404.html is the same empty shell. Its presence is what turns OFF Pages'
// automatic single-page-app fallback, and that is the point: the fallback
// serves index.html, which since 2026-09-13 holds the prerendered HOMEPAGE
// markup — so /w and every unknown path would have flashed the homepage. It
// also keeps a deleted /assets/*.js chunk a real 404 instead of an HTML body
// handed to the browser as JavaScript.
// 2026-12-08 SEO: the 404 body was an empty #root, so a crawler (or a person without JavaScript)
// got a 404 with no words and no way out. A <noscript> block carries the message and the three
// useful links in the raw HTML; browsers running JS never show it, so /w and the other client-only
// routes (which share the shell, not this file) are unaffected.
const NOT_FOUND_STATIC = `<noscript>
      <main style="max-width:36rem;margin:4rem auto;padding:0 1.25rem;font-family:system-ui,sans-serif;line-height:1.8;text-align:center;color:#0F1B2D">
        <h1>الصفحة غير موجودة | أكاديمية طلاقة Fluentia Academy</h1>
        <p>الرابط اللي فتحته غير موجود أو انتقل لمكان ثاني. هذي أهم صفحات أكاديمية طلاقة:</p>
        <p><a href="/guide/" style="color:#0F1B2D">دليل طلاقة: شروحات وأسعار وأسئلة شائعة</a></p>
        <p><a href="/level-test" style="color:#0F1B2D">اختبار تحديد مستوى الإنجليزي المجاني</a></p>
        <p><a href="/#fx-pricing" style="color:#0F1B2D">الباقات والاشتراك</a></p>
        <p><a href="/" style="color:#0F1B2D">الصفحة الرئيسية</a></p>
      </main>
    </noscript>`;
if (!shellLight.includes(ROOT_EMPTY_SHELL)) throw new Error("app shell has no empty #root to attach the 404 noscript block to");
// inner-light P9: the 404 page (NotFound.jsx) is on the light system, so its shell paints light too.
await writeFile(join(DIST, "404.html"), shellLight.replace('name="theme-color" content="#FAF8F4"', `name="theme-color" content="${HEADER_THEME_COLOR}"`).replace(ROOT_EMPTY_SHELL, `${ROOT_EMPTY_SHELL}\n    ${NOT_FOUND_STATIC}`), "utf8");

// One explicit rule per client-only route; no catch-all, because Cloudflare
// follows a redirect rule even when a real asset matches. The generator fails
// the build if src/App.jsx grew a route that neither mechanism covers.
await assertRouterClassified();
await writeFile(join(DIST, "_redirects"), cloudflareRedirectsFile(), "utf8");

const { render } = await import(pathToFileURL(join(ROOT, "dist-ssr", "entry-server.js")).href);

const ROOT_EMPTY = '<div id="root"></div>';
if (!template.includes(ROOT_EMPTY)) {
  throw new Error('dist/index.html has no empty <div id="root"></div> to fill — did index.html change?');
}

/** React 18's server renderer HTML-escapes the text of <style>{`...`}</style>
 *  children («>» → «&gt;»). Browsers do NOT decode entities inside <style>, so
 *  the prerendered CSS was broken (child combinators silently dropped) AND its
 *  text mismatched the client's during hydration, which threw away the whole
 *  server tree. 39 components use that pattern; un-escaping here fixes all. */
const unescapeStyles = (markup) =>
  markup.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (_, attrs, css) =>
    `<style${attrs}>${css
      .replace(/&gt;/g, ">")
      .replace(/&lt;/g, "<")
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, "&")}</style>`);

/** A route whose page component is lazy() would first paint its prerendered
 *  markup with none of its own CSS, then restyle (and re-measure LCP) when the
 *  chunk arrives. For these routes the chunk's CSS goes in the head as a real
 *  stylesheet and its JS as a modulepreload. Vite's preload helper finds the
 *  same <link> already present and does not add it twice. */
// Route → the lazy chunk's name (the imported file's basename). Vite keys some
// dynamic entries by source path and some by "_<name>-<hash>.js", so match by name.
const ROUTE_CHUNKS = {
  "/level-test": "LevelTestV2",
  "/preview": "CinemaPreview",
};
// Kept in dist-ssr (never deployed) so a bare `npm run prerender` re-run still has it.
const manifestSaved = join(ROOT, "dist-ssr", "client-manifest.json");
if (existsSync(join(DIST, ".vite", "manifest.json"))) {
  await writeFile(manifestSaved, await readFile(join(DIST, ".vite", "manifest.json"), "utf8"), "utf8");
}
const manifest = existsSync(manifestSaved) ? JSON.parse(await readFile(manifestSaved, "utf8")) : null;
function chunkHead(html, path) {
  // A page can also name its own chunk (data-route-chunk on its root), so a page
  // that moves to another URL — /preview → / on a swap — keeps its CSS in the head.
  const selfNamed = (html.match(/data-route-chunk="([A-Za-z0-9_]+)"/) || [])[1];
  const name = ROUTE_CHUNKS[path] || selfNamed;
  if (!name) return html;
  const key = Object.keys(manifest || {}).find((k) => manifest[k].isDynamicEntry && manifest[k].name === name);
  if (!key) throw new Error(`no lazy chunk named ${name} for ${path} in the build manifest — renamed, or no longer lazy?`);
  const css = new Set(), js = new Set(), seen = new Set();
  (function walk(k) {
    if (seen.has(k) || !manifest[k]) return;
    seen.add(k);
    const c = manifest[k];
    if (c.isEntry) return; // main / tour are already in the page
    js.add(`/${c.file}`);
    (c.css || []).forEach((f) => css.add(`/${f}`));
    (c.imports || []).forEach(walk);
  })(key);
  // A self-named page (data-route-chunk) gets its small CSS inlined: one render-blocking
  // request fewer before the LCP poster can paint. The non-blocking <link> (print → all)
  // is still there so Vite's preload helper finds it and does not fetch the CSS again.
  const inline = (h) => selfNamed && readFileSync(join(DIST, h.slice(1)), "utf8").length < 24000;
  const cssTag = (h) =>
    inline(h)
      ? `<style data-chunk-css="${h}">${readFileSync(join(DIST, h.slice(1)), "utf8")}</style>\n    <link rel="stylesheet" crossorigin href="${h}" media="print" onload="this.media='all'">`
      : `<link rel="stylesheet" crossorigin href="${h}">`;
  const tags = [
    ...[...css].filter((h) => !html.includes(`href="${h}"`)).map(cssTag),
    ...[...js].filter((h) => !html.includes(`href="${h}"`)).map((h) => `<link rel="modulepreload" crossorigin href="${h}">`),
  ];
  return tags.length ? html.replace("</head>", `    ${tags.join("\n    ")}\n  </head>`) : html;
}

/** Routes whose entry script is started AFTER the page has loaded instead of from the head.
 *  The entry (main) + vendor chunk are ~120 kB gzip of JavaScript that the first paint does not
 *  need (the prerendered markup is the page), but fetching them from the head shares the
 *  connection with the CSS and the LCP image and, in Lighthouse's simulation, pulls FCP/LCP
 *  back by ~0.7 s. The loader below runs the same module graph on `load` (or on the first touch /
 *  key / scroll, or after 8 s at the latest). Until it has run, a tap on a CTA link is held,
 *  the entry is loaded at once, and the tap is replayed (once a placeholder href="#" has been filled in by hydration, waiting up to 10 s) so the registration opener and the click tracking
 *  (src/lib/track.js) still see it and no conversion event is lost.
 *  The measurement layer (public/t/fl-track.js) starts here too, for the same reason: from the head it was fetched before the CSS
 *  and cost the home page ~0.2 s of first paint. `async = false` on both keeps the order: fl-track first, then main. */
// `/` plus the inner pages converted to the light system (src/inner-light/routes.js, docs/inner-light/COMPONENTS.md).
const LIGHT_THEME_ROUTES = { has: (p) => p === "/" || isLightRoute(p) || isLightThemeOnly(p) };
const LIGHT_INNER_ROUTES = { has: (p) => isLightRoute(p) };
const LIGHT_THEME_COLOR = "#FAF8F4";
const DEFER_MAIN_ROUTES = new Set(["/", "/step", "/ielts"]); // Phase 3: the light page became `/`. Guarantees below (Orchestrator decision).
function deferMain(html, path) {
  if (!DEFER_MAIN_ROUTES.has(path)) return html;
  const mainRe = /<script type="module" crossorigin src="(\/assets\/main-[^"]+\.js)"><\/script>/;
  const main = html.match(mainRe);
  if (!main) throw new Error(`deferMain: no entry <script type="module"> in the page for ${path}`);
  const trackRe = /\s*<script defer src="(\/t\/fl-track\.js\?v=[^"]+)" data-oa="([^"]*)"><\/script>/;
  const track = html.match(trackRe);
  if (!track) throw new Error(`deferMain: no fl-track <script> in the page for ${path}`);
  const pre = [...html.matchAll(/<link rel="modulepreload" crossorigin href="([^"]+)">/g)].map((m) => m[1]);
  const loader =
    `(function(){var M=${JSON.stringify(main[1])},P=${JSON.stringify(pre)},F=${JSON.stringify([track[1], track[2]])},d=document,st=0,held=null,` +
    `T=/^\\/(level-test|meeting|checkout|private)(\\/|\\?|$)/;` +
    `function replay(a){var n=0;(function rep(){if(a.getAttribute("href")==="#"&&n++<200)return setTimeout(rep,50);a.__fxr=1;a.click()})()}` +
    `function done(){window.__fxMain=1;if(held){var a=held;held=null;replay(a)}}` +
    `function go(){if(st)return;st=1;for(var i=0;i<P.length;i++){var l=d.createElement("link");l.rel="modulepreload";l.crossOrigin="";l.href=P[i];d.head.appendChild(l)}` +
    `var k=d.createElement("script");k.async=false;k.src=F[0];k.setAttribute("data-oa",F[1]);d.head.appendChild(k);` +
    `var s=d.createElement("script");s.type="module";s.async=false;s.crossOrigin="";s.src=M;s.onload=s.onerror=done;d.head.appendChild(s)}` +
    `function early(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(!a||a.__fxr)return;var h=a.getAttribute("href")||"";if(window.__fxMain&&h!=="#")return;if(!(T.test(h)||a.closest("[data-cta]")))return;` +
    `e.preventDefault();e.stopImmediatePropagation();if(window.__fxMain)replay(a);else{held=a;go()}}` +
    `d.addEventListener("click",early,true);` +
    `["pointerdown","touchstart","keydown","scroll"].forEach(function(t){addEventListener(t,go,{once:true,passive:true})});` +
    `setTimeout(go,8000);` +
    `if(d.readyState==="complete")setTimeout(go,0);else addEventListener("load",function(){setTimeout(go,0)})})();`;
  return html
    .replace(trackRe, "")
    .replace(mainRe, `<script data-defer-main>${loader}</script>`)
    .replace(/<link rel="modulepreload" crossorigin href="[^"]+">\s*/g, "");
}

/** Render the route and put its markup + Helmet JSON-LD into the page. */
async function withBody(html, path) {
  const { html: rawBody, helmet } = await render(path);
  const body = unescapeStyles(rawBody);
  if (!body || body.length < 200) throw new Error(`prerender produced almost nothing for ${path}`);
  const ld = helmet?.script?.toString() || "";
  const attrPath = path.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  // Journal heroes are display type: preload the Arabic display face so the LCP text
  // does not wait for CSS -> font discovery.
  const fontPreload = path.startsWith("/journal/") && !isLightRoute(path)
    ? `    <link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/alexandria-var-arabic.woff2">\n  `
    : "";
  return html
    .replace("</head>", `${fontPreload}${ld ? `    ${ld}\n  ` : ""}</head>`)
    .replace(ROOT_EMPTY, `<div id="root" data-prerendered="${attrPath}">${body}</div>`);
}

/** Brand sitelinks run (2026-12-19): every indexable inner page carries a BreadcrumbList
 *  (الرئيسية › page) unless the page already renders its own. Name = the title without the brand suffix. */
function withBreadcrumb(html, seo) {
  if (seo.path === "/" || seo.noindex || /BreadcrumbList/.test(html)) return html;
  const en = seo.lang === "en";
  const name = seo.title.replace(/\s+\|\s+(?:أكاديمية طلاقة|Fluentia Academy \(أكاديمية طلاقة\))\s*$/, "").trim();
  const crumbs = [{ name: en ? "Home" : "الرئيسية", item: `${SITE}/` }];
  if (seo.path.startsWith("/journal/")) crumbs.push({ name: "مجلة طلاقة", item: `${SITE}/journal` });
  crumbs.push({ name, item: seo.url });
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, n) => ({ "@type": "ListItem", position: n + 1, name: c.name, item: c.item })),
  };
  const json = JSON.stringify(ld).replace(/</g, "\\u003c");
  return html.replace("</head>", `    <script type="application/ld+json">${json}</script>\n  </head>`);
}

const targets = [
  ...PRERENDER_ROUTES.map((path) => resolveSeo(path)),
  ...ARTICLES.map((article) => articleSeo(article)),
  ...WORK_PAGES.map((page) => workPageSeo(page)),
  ...JOURNAL.map((article) => journalSeo(article)),
  ...ALL_STORIES.map((story) => storySeo(story)),
];

// /careers lists the jobs that are open right now; null (status unreadable) = prerender without the list.
const openJobs = await openJobsSnapshot(ROOT);

let written = 0;
for (const seo of targets) {
  const file = outFile(seo.path);
  await mkdir(dirname(file), { recursive: true });
  const jobs = JOB_LIST_ROUTES.has(seo.path) ? openJobs : null;
  if (jobs) globalThis.__FL_JOBS__ = jobs;
  let page = deferMain(chunkHead(await withBody(inject(template, seo), seo.path), seo.path), seo.path);
  delete globalThis.__FL_JOBS__;
  if (jobs) page = withJobsSnapshot(page, jobs, seo.path);
  page = withBreadcrumb(page, seo);
  // Routes on the light design: the browser chrome takes the navy header's colour. The pay pages keep their own cream header.
  if (LIGHT_THEME_ROUTES.has(seo.path)) page = page.replace(/<meta name="theme-color" content="[^"]*"\s*\/?>/, `<meta name="theme-color" content="${isLightThemeOnly(seo.path) ? LIGHT_THEME_COLOR : HEADER_THEME_COLOR}" />`);
  // inner-light pages: the light ground from the very first byte (html.il-html paints #FAF8F4 before any CSS file
  // arrives), and the light stylesheet must be in the head (LightPage's data-route-chunk) or the page would paint unstyled.
  // inner-light P9: light-painted pages that are not <LightPage> (/checkout/<pkg>): the light ground from the first byte too.
  if (isLightThemeOnly(seo.path) && !LIGHT_INNER_ROUTES.has(seo.path)) page = page.replace("</head>", `    <style>html,body{background:${LIGHT_THEME_COLOR}}</style>\n  </head>`);
  if (LIGHT_INNER_ROUTES.has(seo.path)) {
    if (!/data-route-chunk="/.test(page) || !/\/assets\/inner-light-[^"]+\.css/.test(page)) throw new Error(`inner-light: ${seo.path} is in LIGHT_ROUTES but its page has no <LightPage chunk> / inner-light CSS in the head`);
    page = page
      .replace(/<html lang="(ar|en)" dir="(rtl|ltr)"/, '<html class="il-html" lang="$1" dir="$2"')
      .replace("</head>", `    <style>html.il-html,html.il-html body{background:${LIGHT_THEME_COLOR};color:#0F1B2D}</style>\n    <link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/kufam-800-arabic.woff2">\n  </head>`);
    // long reading pages: the same four fonts as the static guides (the Latin files hold the spaces and digits). Their late
    // arrival re-wrapped the page and moved the section a #link had opened.
    if (/^\/((articles|work-english|journal|stories)\/.|about$)/.test(seo.path)) page = page.replace("</head>", `${["readex-pro-v27-arabic", "readex-pro-v27-latin", "kufam-800-latin"].map((f) => `    <link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/${f}.woff2">\n`).join("")}  </head>`);
  }
  await writeFile(file, page, "utf8");
  written += 1;
  console.log(`  ✓ ${seo.path.padEnd(28)} → ${file.replace(`${ROOT}/`, "")}  (${Math.round(page.length / 1024)} kB)`);
}

await rm(join(DIST, ".vite"), { recursive: true, force: true });
console.log(`prerender-meta: ${written} route${written === 1 ? "" : "s"} written`);

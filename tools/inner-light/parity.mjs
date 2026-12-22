#!/usr/bin/env node
/**
 * parity.mjs — content/SEO parity check for the inner-pages redesign. Plain node (>=18), no dependencies.
 *
 *   node tools/inner-light/parity.mjs snapshot <baseUrl> <outDir> [--paths /a,/b] [--gzip]
 *   node tools/inner-light/parity.mjs compare  <baselineDir> <baseUrl> [paths…] [--expect-light] [--quiet]
 *
 * Reads the RAW served HTML (no JavaScript, so exactly what a crawler / an AI assistant sees) and stores per URL:
 * title, meta description, canonical, robots, theme-color, every og:/twitter:/article: meta, hreflang alternates,
 * parsed JSON-LD, h1/h2/h3 text, links (href + text), and the normalised visible text in sentence-sized chunks.
 * Header and footer (a <header>/<footer> that is NOT inside main/article/section/aside) are kept apart from the main content.
 *
 * compare re-fetches the same paths from <baseUrl> (production or a branch preview, e.g.
 * https://feat-inner-light.fluentia-site.pages.dev) and exits 1 on a real regression:
 *   FAIL  title / description / canonical / robots / og:* / twitter:* changed; JSON-LD block added/removed/changed;
 *         a heading (h1/h2/h3) missing; h1 count changed; a main-content text chunk gone from the whole page;
 *         a main-content link gone from the whole page; HTTP status or redirect target changed.
 *   warn  text or links that moved from main into header/footer.            (does not fail)
 *   info  theme-color change, new headings, new text, new links.             (does not fail)
 * Tolerance: reordering is fine (set comparison); whitespace/bidi marks are normalised; text is matched as a substring
 * of the new page text ignoring whitespace, so re-wrapping inline markup does not matter; links that differ only by host
 * (fluentia.academy, www., *.pages.dev, the preview host) compare equal.
 *   --expect-light  also FAIL when theme-color is neither the navy header's nor #FAF8F4 (use on converted pages).
 */
import "./pages-dev-route.mjs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import { join } from "node:path";

const UA = "inner-light-parity/1.0 (+content parity check; no JS)";
const LIGHT = "#faf8f4";
const SITE_HOSTS = ["fluentia.academy", "www.fluentia.academy"];
/** Public URLs that are not in the sitemaps (checked as well as every sitemap URL). */
const EXTRA_PATHS = [
  "/checkout/asas", "/checkout/tamayuz", "/checkout/private", "/checkout/intensive", "/checkout/welcome",
  "/support/", "/status", "/en/careers", "/guide/index.md", "/llms.txt",
];
/** Redirects that must keep answering (status + Location are compared, never followed). */
const REDIRECT_PATHS = ["/test", "/legacy", "/next", "/preview-light", "/step", "/ielts", "/packages", "/join", "/apply", "/start",
  "/pricing", "/guide/pricing", "/guide/english-for-work", "/journal/preview"];

/* ---------- small helpers ---------- */
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const RAW = new Set(["script", "style"]);
const SKIP_TEXT = new Set(["script", "style", "template", "svg", "head", "title", "noscript"]);
const BLOCK = new Set(["address", "article", "aside", "blockquote", "br", "dd", "details", "div", "dl", "dt", "fieldset", "figcaption", "figure", "footer",
  "form", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "li", "main", "nav", "ol", "p", "pre", "section", "summary", "table", "tbody", "td", "tfoot",
  "th", "thead", "tr", "ul", "button", "label", "option", "select", "textarea"]);
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»", mdash: "—", ndash: "–", hellip: "…", middot: "·", copy: "©", times: "×" };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === "#") { const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); try { return String.fromCodePoint(n); } catch { return m; } }
  return ENT[e.toLowerCase()] ?? m;
});
/** whitespace + invisible bidi/format marks → single spaces, NFC. */
const norm = (s) => decode(String(s ?? "")).normalize("NFC").replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00AD]/g, "").replace(/[\s\u00A0]+/g, " ").trim();
const compact = (s) => s.replace(/\s+/g, "");
const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);

function origins(baseUrl) { // every origin that means "this site"
  const u = new URL(baseUrl);
  return [u.host, ...SITE_HOSTS];
}
/** replace any site/preview origin in a string with the token ORIGIN so prod and preview compare equal. */
function hostNorm(str, baseUrl) {
  if (typeof str !== "string") return str;
  let out = str;
  for (const h of origins(baseUrl)) out = out.split(`https://${h}`).join("ORIGIN").split(`http://${h}`).join("ORIGIN");
  return out.replace(/https?:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.pages\.dev/gi, "ORIGIN");
}
function deepNorm(v, baseUrl) {
  if (typeof v === "string") return norm(hostNorm(v, baseUrl));
  if (Array.isArray(v)) return v.map((x) => deepNorm(x, baseUrl));
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, deepNorm(v[k], baseUrl)]));
  return v;
}
function normHref(href, pageUrl, baseUrl) {
  if (!href) return "";
  let h = decode(href).trim();
  if (/^(javascript:|data:)/i.test(h)) return h.slice(0, 30);
  try {
    const u = new URL(h, pageUrl);
    const mine = origins(baseUrl).includes(u.host) || /\.pages\.dev$/.test(u.host);
    const out = (mine ? "" : u.origin) + u.pathname + u.search + u.hash;
    return safeDecode(out);
  } catch { return h; }
}
const safeDecode = (s) => { try { return decodeURI(s); } catch { return s; } };

/* ---------- HTML → record ---------- */
export function parseHtml(html, pageUrl, baseUrl) {
  const rec = { meta: {}, alternates: [], jsonld: [], jsonldBad: 0, h: { main: [], header: [], footer: [] }, links: { main: [], header: [], footer: [] }, lines: { main: [], header: [], footer: [] } };
  let m;
  const headStr = (html.match(/<head[\s>][\s\S]*?<\/head>/i) || [""])[0];
  rec.lang = (html.match(/<html[^>]*\blang="([^"]*)"/i) || [])[1] || "";
  rec.dir = (html.match(/<html[^>]*\bdir="([^"]*)"/i) || [])[1] || "";
  rec.title = norm(((headStr.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]) || "");
  const attr = (tag, name) => { const r = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag); return r ? (r[1] ?? r[2] ?? r[3]) : null; };
  for (const tag of headStr.match(/<meta\b[^>]*>/gi) || []) {
    const key = attr(tag, "property") || attr(tag, "name"); const val = attr(tag, "content");
    if (!key || val == null) continue;
    const k = key.toLowerCase();
    const v = norm(hostNorm(val, baseUrl));
    if (k === "description") rec.description = v;
    else if (k === "robots") rec.robots = v.toLowerCase();
    else if (k === "theme-color") rec.themeColor = v.toLowerCase();
    else if (/^(og:|twitter:|article:|fb:)/.test(k)) (rec.meta[k] ||= []).push(v);
  }
  for (const k of Object.keys(rec.meta)) rec.meta[k].sort();
  for (const tag of headStr.match(/<link\b[^>]*>/gi) || []) {
    const rel = (attr(tag, "rel") || "").toLowerCase();
    if (rel === "canonical") rec.canonical = norm(hostNorm(attr(tag, "href") || "", baseUrl));
    else if (rel === "alternate" && attr(tag, "hreflang")) rec.alternates.push(`${attr(tag, "hreflang")} ${norm(hostNorm(attr(tag, "href") || "", baseUrl))}`);
  }
  rec.alternates.sort();
  const ldRe = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  while ((m = ldRe.exec(html))) {
    try { rec.jsonld.push(JSON.stringify(deepNorm(JSON.parse(m[1]), baseUrl))); } catch { rec.jsonldBad++; }
  }
  rec.jsonld.sort();

  // body walk
  const bodyStart = html.search(/<body[\s>]/i);
  const body = bodyStart >= 0 ? html.slice(bodyStart) : html;
  const stack = []; // {tag, region}
  const regionOf = () => { for (let i = stack.length - 1; i >= 0; i--) if (stack[i].region) return stack[i].region; return "main"; };
  const inContent = () => stack.some((e) => e.tag === "main" || e.tag === "article" || e.tag === "section" || e.tag === "aside");
  let cur = ""; let curRegion = "main";
  const flush = () => { const t = norm(cur); if (t) rec.lines[curRegion].push(t); cur = ""; };
  let skipDepth = 0; let hOpen = null; let aOpen = null;
  const tokRe = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/?([a-zA-Z][a-zA-Z0-9:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+)|</g;
  while ((m = tokRe.exec(body))) {
    if (m[3] != null) {
      if (skipDepth) continue;
      const r = regionOf();
      if (r !== curRegion) { flush(); curRegion = r; }
      cur += m[3];
      if (hOpen) hOpen.t += m[3];
      if (aOpen) aOpen.t += m[3];
      continue;
    }
    if (!m[1]) continue;
    const full = m[0]; const tag = m[1].toLowerCase(); const closing = full[1] === "/";
    if (!closing) {
      if (SKIP_TEXT.has(tag) && !VOID.has(tag)) {
        if (RAW.has(tag)) { const end = body.toLowerCase().indexOf(`</${tag}`, tokRe.lastIndex); tokRe.lastIndex = end < 0 ? body.length : body.indexOf(">", end) + 1; continue; }
        if (!/\/\s*>$/.test(full)) { stack.push({ tag }); skipDepth++; }
        continue;
      }
      if (BLOCK.has(tag)) { flush(); }
      if (VOID.has(tag) || /\/\s*>$/.test(full)) { if (tag === "br") flush(); if (tag === "img" && aOpen) aOpen.t += " " + (attr(m[2], "alt") || ""); continue; }
      let region = null;
      if ((tag === "header" || tag === "footer") && !inContent()) region = tag;
      stack.push({ tag, region });
      if (region) { flush(); curRegion = regionOf(); }
      if (/^h[1-3]$/.test(tag)) hOpen = { level: +tag[1], t: "" };
      if (tag === "a") aOpen = { href: attr(m[2], "href"), t: "", label: attr(m[2], "aria-label") };
    } else {
      if (BLOCK.has(tag)) flush();
      let idx = -1; for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { idx = i; break; }
      if (idx < 0) continue;
      while (stack.length > idx) {
        const e = stack.pop();
        if (SKIP_TEXT.has(e.tag)) skipDepth = Math.max(0, skipDepth - 1);
        if (e.region) { flush(); curRegion = regionOf(); }
        if (/^h[1-3]$/.test(e.tag) && hOpen) { const t = norm(hOpen.t); if (t) rec.h[regionOf()].push(`${hOpen.level}|${t}`); hOpen = null; }
        if (e.tag === "a" && aOpen) { const t = norm(aOpen.t) || norm(aOpen.label || ""); if (aOpen.href != null) rec.links[regionOf()].push([normHref(aOpen.href, pageUrl, baseUrl), t]); aOpen = null; }
      }
    }
  }
  flush();
  const chunks = (lines) => { const out = []; for (const l of lines) for (const s of l.split(/(?<=[.!?؟…])\s+/)) { const t = norm(s); if (t) out.push(t); } return out; };
  rec.text = { main: chunks(rec.lines.main), header: chunks(rec.lines.header), footer: chunks(rec.lines.footer) };
  delete rec.lines;
  rec.h1 = (html.match(/<h1[\s>]/gi) || []).length;
  return rec;
}

/* ---------- network ---------- */
async function get(url, redirect = "follow", tries = 2) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { redirect, headers: { "user-agent": UA, "accept-language": "ar,en;q=0.5" } });
      const ct = r.headers.get("content-type") || "";
      const body = /text|json|xml/.test(ct) ? await r.text() : "";
      return { status: r.status, location: r.headers.get("location") || "", ct, body };
    } catch (e) { if (i === tries - 1) return { status: 0, location: "", ct: "", body: "", error: String(e.message || e) }; await new Promise((r) => setTimeout(r, 500)); }
  }
}
async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } }));
  return out;
}
async function sitemapPaths(baseUrl) {
  const paths = new Set(); const seen = new Set();
  const walk = async (url) => {
    if (seen.has(url)) return; seen.add(url);
    const r = await get(url);
    if (r.status !== 200) { console.error(`! sitemap ${url} -> ${r.status}`); return; }
    for (const [, loc] of r.body.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
      const u = new URL(decode(loc));
      if (/\.xml$/.test(u.pathname)) await walk(new URL(u.pathname, baseUrl).href);
      else paths.add(u.pathname + u.search);
    }
  };
  await walk(new URL("/sitemap.xml", baseUrl).href);
  return [...paths];
}
const fileFor = (p) => (p === "/" ? "_root" : p.replace(/^\//, "").replace(/\/$/, "/_").replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 60)) + "-" + sha(p);

/* ---------- snapshot ---------- */
async function snapshot(baseUrl, outDir, opts) {
  baseUrl = baseUrl.replace(/\/$/, "");
  mkdirSync(join(outDir, "pages"), { recursive: true });
  let paths = opts.paths ? opts.paths : [...new Set([...(await sitemapPaths(baseUrl)), ...EXTRA_PATHS])];
  const redirects = opts.paths ? [] : REDIRECT_PATHS;
  console.log(`snapshot ${baseUrl}: ${paths.length} URLs + ${redirects.length} redirects`);
  const index = { tool: "parity.mjs v1", baseUrl, createdAt: new Date().toISOString(), gzip: !!opts.gzip, pages: {}, redirects: {} };
  await pool(paths, 6, async (p) => {
    const url = baseUrl + p;
    const r = await get(url, "manual");
    let rec = { path: p, status: r.status };
    if (r.location) rec.location = normHref(r.location, url, baseUrl);
    if (r.status === 200 && /html/.test(r.ct)) rec = { ...rec, ...parseHtml(r.body, url, baseUrl) };
    else if (r.status === 200) { rec.type = r.ct.split(";")[0]; rec.bytes = r.body.length; rec.hash = sha(r.body); }
    if (r.error) rec.error = r.error;
    const f = fileFor(p) + (opts.gzip ? ".json.gz" : ".json");
    const json = JSON.stringify(rec);
    writeFileSync(join(outDir, "pages", f), opts.gzip ? gzipSync(json, { level: 9 }) : json);
    index.pages[p] = f;
    process.stdout.write(r.status === 200 ? "." : `[${p} ${r.status}]`);
  });
  await pool(redirects, 4, async (p) => {
    const r = await get(baseUrl + p, "manual");
    index.redirects[p] = { status: r.status, location: r.location ? normHref(r.location, baseUrl + p, baseUrl) : "" };
  });
  index.pages = Object.fromEntries(Object.keys(index.pages).sort().map((k) => [k, index.pages[k]]));
  writeFileSync(join(outDir, "index.json"), JSON.stringify(index, null, 1));
  console.log(`\nwrote ${Object.keys(index.pages).length} pages to ${outDir}`);
}

/* ---------- compare ---------- */
function load(dir, f) {
  const p = join(dir, "pages", f);
  return JSON.parse(f.endsWith(".gz") ? gunzipSync(readFileSync(p)).toString("utf8") : readFileSync(p, "utf8"));
}
const setDiff = (a, b) => { const sb = new Set(b); return a.filter((x) => !sb.has(x)); };
const clip = (s, n = 110) => (s.length > n ? s.slice(0, n) + "…" : s);

function comparePage(base, cur, opts) {
  const fail = []; const warn = []; const info = [];
  if (cur.status !== base.status) fail.push(`HTTP status ${base.status} -> ${cur.status}${cur.error ? " (" + cur.error + ")" : ""}`);
  if ((cur.location || "") !== (base.location || "")) fail.push(`redirect target ${base.location || "-"} -> ${cur.location || "-"}`);
  if (base.status !== 200 || cur.status !== 200) return { fail, warn, info };
  if (base.hash !== undefined || cur.hash !== undefined) { if (base.hash !== cur.hash) fail.push(`non-HTML file content changed (${base.bytes}B -> ${cur.bytes}B)`); return { fail, warn, info }; }
  for (const k of ["title", "description", "canonical", "robots", "lang", "dir"]) if ((base[k] || "") !== (cur[k] || "")) fail.push(`${k}: "${clip(base[k] || "")}" -> "${clip(cur[k] || "")}"`);
  for (const k of new Set([...Object.keys(base.meta), ...Object.keys(cur.meta)])) {
    const a = (base.meta[k] || []).join(" | "), b = (cur.meta[k] || []).join(" | ");
    if (a !== b) fail.push(`${k}: "${clip(a)}" -> "${clip(b)}"`);
  }
  const alt = setDiff(base.alternates, cur.alternates).concat(setDiff(cur.alternates, base.alternates));
  if (alt.length) fail.push(`hreflang alternates changed: ${alt.join(" ; ")}`);
  for (const j of setDiff(base.jsonld, cur.jsonld)) fail.push(`JSON-LD removed/changed: ${clip(j, 140)}`);
  for (const j of setDiff(cur.jsonld, base.jsonld)) fail.push(`JSON-LD added/changed: ${clip(j, 140)}`);
  if ((cur.jsonldBad || 0) > (base.jsonldBad || 0)) fail.push("JSON-LD block does not parse");
  if ((base.themeColor || "") !== (cur.themeColor || "")) info.push(`theme-color ${base.themeColor || "-"} -> ${cur.themeColor || "-"}`);
  if (opts.expectLight && cur.themeColor !== LIGHT && cur.themeColor !== "#0f1b2d") fail.push(`theme-color is ${cur.themeColor || "missing"}, expected #0F1B2D (navy header) or #FAF8F4`);
  if (base.h1 !== cur.h1) fail.push(`h1 count ${base.h1} -> ${cur.h1}`);
  // headings: anywhere on the page counts as present, main is what matters
  const allH = (r) => [...r.h.main, ...r.h.header, ...r.h.footer];
  const curAllH = allH(cur);
  for (const h of base.h.main) if (!curAllH.includes(h)) fail.push(`heading missing/changed: h${h.replace("|", " ")}`);
  for (const h of base.h.main) if (curAllH.includes(h) && !cur.h.main.includes(h)) warn.push(`heading moved to header/footer: ${h.replace("|", " ")}`);
  for (const h of setDiff(cur.h.main, base.h.main)) info.push(`new heading: h${h.replace("|", " ")}`);
  // links
  const hrefs = (arr) => new Set(arr.map((l) => l[0]));
  const curMain = hrefs(cur.links.main), curChrome = hrefs([...cur.links.header, ...cur.links.footer]);
  const lostLinks = [...hrefs(base.links.main)].filter((h) => h && !curMain.has(h));
  for (const h of lostLinks) (curChrome.has(h) ? warn : fail).push(`${curChrome.has(h) ? "link moved to header/footer" : "link missing from page"}: ${clip(h, 140)}`);
  const baseAllHref = hrefs([...base.links.main, ...base.links.header, ...base.links.footer]);
  const newLinks = [...curMain].filter((h) => h && !baseAllHref.has(h));
  if (newLinks.length) info.push(`${newLinks.length} new main link(s): ${newLinks.slice(0, 6).map((h) => clip(h, 60)).join(" , ")}${newLinks.length > 6 ? " …" : ""}`);
  // text
  const hayMain = compact(cur.text.main.join(" ")), hayChrome = compact([...cur.text.header, ...cur.text.footer].join(" "));
  const lost = [];
  for (const c of base.text.main) {
    const k = compact(c);
    if (hayMain.includes(k)) continue;
    if (hayChrome.includes(k)) warn.push(`text moved to header/footer: ${clip(c)}`); else lost.push(c);
  }
  for (const c of lost) fail.push(`text missing: ${clip(c, 160)}`);
  const hayBaseAll = compact([...base.text.main, ...base.text.header, ...base.text.footer].join(" "));
  const fresh = cur.text.main.filter((c) => !hayBaseAll.includes(compact(c)));
  if (fresh.length) info.push(`${fresh.length} new text chunk(s): ${fresh.slice(0, 3).map((c) => clip(c, 70)).join(" | ")}${fresh.length > 3 ? " …" : ""}`);
  return { fail, warn, info };
}

async function compare(baselineDir, baseUrl, filterPaths, opts) {
  baseUrl = baseUrl.replace(/\/$/, "");
  const index = JSON.parse(readFileSync(join(baselineDir, "index.json"), "utf8"));
  let paths = Object.keys(index.pages);
  if (filterPaths.length) {
    const missing = filterPaths.filter((p) => !index.pages[p]);
    if (missing.length) { console.error(`not in baseline: ${missing.join(", ")}`); process.exitCode = 2; }
    paths = filterPaths.filter((p) => index.pages[p]);
  }
  let nFail = 0, nWarn = 0, nClean = 0;
  const results = await pool(paths, 6, async (p) => {
    const base = load(baselineDir, index.pages[p]);
    const url = baseUrl + p;
    const r = await get(url, "manual");
    let cur = { path: p, status: r.status };
    if (r.location) cur.location = normHref(r.location, url, baseUrl);
    if (r.status === 200 && /html/.test(r.ct)) cur = { ...cur, ...parseHtml(r.body, url, baseUrl) };
    else if (r.status === 200) { cur.type = r.ct.split(";")[0]; cur.bytes = r.body.length; cur.hash = sha(r.body); }
    if (r.error) cur.error = r.error;
    return { p, ...comparePage(base, cur, opts) };
  });
  const redirFails = [];
  if (!filterPaths.length) for (const [p, b] of Object.entries(index.redirects || {})) {
    const r = await get(baseUrl + p, "manual");
    const loc = r.location ? normHref(r.location, baseUrl + p, baseUrl) : "";
    if (r.status !== b.status || loc !== b.location) redirFails.push(`redirect ${p}: ${b.status} ${b.location} -> ${r.status} ${loc}`);
  }
  for (const x of results.sort((a, b) => a.p.localeCompare(b.p))) {
    if (x.fail.length) nFail++; else if (x.warn.length) nWarn++; else nClean++;
    if (x.fail.length || x.warn.length || (x.info.length && !opts.quiet)) {
      console.log(`\n${x.fail.length ? "FAIL" : x.warn.length ? "warn" : "info"}  ${x.p}`);
      for (const l of x.fail) console.log(`   FAIL  ${l}`);
      for (const l of x.warn) console.log(`   warn  ${l}`);
      if (!opts.quiet) for (const l of x.info) console.log(`   info  ${l}`);
    }
  }
  for (const l of redirFails) console.log(`\nFAIL  ${l}`);
  console.log(`\n${results.length} URLs vs ${baselineDir} @ ${baseUrl}: ${nFail + (redirFails.length ? 1 : 0)} FAILED, ${nWarn} with warnings, ${nClean} clean`);
  if (nFail || redirFails.length) process.exitCode = 1;
}

/* ---------- cli ---------- */
const [cmd, ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter((a) => a.startsWith("--") && !a.startsWith("--paths")));
const pathsFlag = rest.find((a) => a.startsWith("--paths"));
const pathsVal = pathsFlag ? (pathsFlag.includes("=") ? pathsFlag.split("=")[1] : rest[rest.indexOf(pathsFlag) + 1]) : null;
const args = rest.filter((a, i) => !a.startsWith("--") && a !== pathsVal);
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("parity.mjs")) {
  if (cmd === "snapshot" && args.length === 2) await snapshot(args[0], args[1], { gzip: flags.has("--gzip"), paths: pathsVal ? pathsVal.split(",") : null });
  else if (cmd === "compare" && args.length >= 2) await compare(args[0], args[1], args.slice(2), { expectLight: flags.has("--expect-light"), quiet: flags.has("--quiet") });
  else { console.error("usage:\n  parity.mjs snapshot <baseUrl> <outDir> [--paths /a,/b] [--gzip]\n  parity.mjs compare <baselineDir> <baseUrl> [paths…] [--expect-light] [--quiet]"); process.exitCode = 2; }
}

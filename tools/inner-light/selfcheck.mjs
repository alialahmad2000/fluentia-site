#!/usr/bin/env node
/**
 * selfcheck.mjs: the P10 production self-check for the inner-pages light redesign (spec "Self-check" section).
 *
 *   node tools/inner-light/selfcheck.mjs <baseUrl> [--out <dir>] [--widths 390] [--only /a,/b] [--home-ref <url>] [--no-render]
 *
 * Every URL = the 130 P0 baseline URLs (docs/inner-light/baseline/index.json) + EXTRA_PATHS (light routes that are not
 * in the sitemaps). Two passes:
 *
 * 1. RAW HTML (fetch, no JavaScript: what a crawler / AI assistant reads)
 *    status 200 · theme-color = the header, navy (cream where there is no site header; EXCEPT /elite, a deliberate bespoke identity, and the .txt/.md files) ·
 *    <html class="il-html"> on converted pages (NOT_IL lists the pages on their own light systems: `/` the untouched
 *    homepage, /checkout/*, /status, /support/) · <html dir="rtl"> (dir="ltr" on /en/*) · every FAQPage JSON-LD answer is
 *    also in the visible HTML · no wa.me link anywhere · every /checkout/* link answers 200 ·
 *    every link that carried ?src= in the baseline still carries the same ?src= (the full link set is parity.mjs's job).
 * 2. RENDERED (Playwright, analytics hosts blocked, reduced motion, cookie consent preset; default width 390)
 *    page ground #FAF8F4 · site header + footer present (.il-header/.il-footer, or the page's own header/footer on NOT_IL) ·
 *    no gradient / box-shadow blur / text-shadow / filter or backdrop-filter blur in any computed style · no serif
 *    heading · dir=rtl · no horizontal scroll · no rendered wa.me link · rendered ?src= links intact.
 * 3. --home-ref <url>: `/` pixel compare (?h=a pinned, reduced motion, full page, 390 + 1440) of <baseUrl> against
 *    <url>, two reference shots to measure the reference's own noise (the 1440 hero has an alternating band).
 *
 * Checks that need live data from Supabase are listed under PENDING_SUPABASE and never count as failures while the
 * Supabase org is paused. Writes <out>/selfcheck.json; exit 1 on any FAIL.
 */
import "./pages-dev-route.mjs";
import { CHROMIUM_ARGS } from "./pages-dev-route.mjs";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPlaywright, BLOCK } from "./lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BASE_DIR = join(ROOT, "docs/inner-light/baseline");
const UA = "inner-light-selfcheck/1.0 (+QA; no forms are submitted)";
const LIGHT = "#faf8f4";
const NAVY = "#0f1b2d"; // browser chrome on pages with the navy site header
// WhatsApp is off site-wide (register-first, phase 3): no wa.me link may exist on any page.

/** Light routes that are not in the sitemaps, so not in the baseline. */
const EXTRA_PATHS = ["/partners/submitted", "/mac/", "/register"];
/** Not on the light system on purpose: /elite keeps its bespoke identity; text files have no theme. */
const NOT_LIGHT = new Set(["/elite", "/llms.txt", "/guide/index.md"]);
/** Light, but on their own system (no html.il-html): the untouched homepage, the pay pages, status and support. */
const NOT_IL = (p) => p === "/" || p.startsWith("/checkout/") || p === "/status" || p === "/support/" || p === "/mac/";
/** No navy header (own header, or a client-only route served the plain light shell): theme-color stays cream. */
const CREAM_CHROME = (p) => p.startsWith("/checkout/") || p === "/status" || p === "/support/" || p === "/mac/" || p === "/partners/submitted";
const isText = (p) => /\.(txt|md)$/.test(p);

export const PENDING_SUPABASE = [
  "/checkout/asas (+ tamayuz/private/intensive): Moyasar form mounts and a test payment returns to /checkout/welcome",
  "/checkout/welcome: verifies a real payment id server-side",
  "/level-test: full run, result page and lead capture (P7 teaser layout fixed in CSS, re-check on a seeded run)",
  "/executive and /waves: lead forms submit (edge functions)",
  "/meeting: meeting_start + Moyasar checkout, and the paid-meeting verify",
  "/join/meeting/:token: transfer + receipt upload",
  "/partners: apply form submit, /partners/submitted afterwards",
  "/i/:code: invite code lookup",
  "/m/:token: booking/meeting notes",
  "/careers: apply flow, voice notes, /careers/pledge/:token and /careers/invite/:token",
  "/book, /booking, /meetings…: booking notes pages that read live rows",
];

/* ---------- args ---------- */
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const bool = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true; };
const outDir = flag("--out") || join(process.env.HOME, "worktrees/_inner-light-shots/selfcheck");
const widths = (flag("--widths") || "390").split(",").map(Number);
const only = flag("--only");
const homeRef = flag("--home-ref");
const noRender = bool("--no-render");
const baseUrl = (args[0] || "").replace(/\/$/, "");
if (!baseUrl) { console.error("usage: selfcheck.mjs <baseUrl> [--out dir] [--widths 390] [--only /a,/b] [--home-ref <url>] [--no-render]"); process.exit(2); }
mkdirSync(outDir, { recursive: true });

const index = JSON.parse(readFileSync(join(BASE_DIR, "index.json"), "utf8"));
const loadBase = (p) => { try { return JSON.parse(readFileSync(join(BASE_DIR, "pages", index.pages[p]), "utf8")); } catch { return null; } };
let paths = [...Object.keys(index.pages), ...EXTRA_PATHS];
if (only) paths = only.split(",");

/* ---------- helpers ---------- */
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e.toLowerCase()] ?? m);
const squash = (s) => decode(String(s)).normalize("NFC").replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00AD]/g, "").replace(/<[^>]+>/g, "").replace(/[\s\u00A0]+/g, "");
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i")); return m ? decode(m[2] ?? m[3]) : null; };
const results = []; // { path, pass, check, ok, detail }
const rec = (path, pass, check, ok, detail = "") => results.push({ path, pass, check, ok, detail });
const get = async (url, opt = {}) => { const r = await fetch(url, { redirect: "manual", headers: { "user-agent": UA }, ...opt }); return { status: r.status, location: r.headers.get("location"), text: opt.method === "HEAD" ? "" : await r.text() }; };
async function pool(items, n, fn) { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); }
const srcOf = (href) => { try { return new URL(href, "https://fluentia.academy").searchParams.get("src"); } catch { return null; } };
const pathOf = (href) => { try { const u = new URL(href, "https://fluentia.academy"); return u.pathname; } catch { return href; } };

/* ---------- pass 1: raw HTML ---------- */
const checkoutLinks = new Set();
await pool(paths, 8, async (p) => {
  let r; try { r = await get(baseUrl + p); } catch (e) { rec(p, "raw", "fetch", false, e.message); return; }
  rec(p, "raw", "status 200", r.status === 200, String(r.status));
  if (r.status !== 200 || isText(p)) return;
  const h = r.text;
  const htmlTag = h.match(/<html\b[^>]*>/i)?.[0] || "";
  const theme = (h.match(/<meta[^>]+name=["']theme-color["'][^>]*>/i)?.[0] || "");
  const tc = (attr(theme, "content") || "").toLowerCase();
  const want = CREAM_CHROME(p) ? LIGHT : NAVY;
  if (!NOT_LIGHT.has(p)) rec(p, "raw", `theme-color ${want}`, tc === want, tc || "none");
  if (!NOT_LIGHT.has(p) && !NOT_IL(p)) rec(p, "raw", "html.il-html", /\bil-html\b/.test(attr(htmlTag, "class") || ""), attr(htmlTag, "class") || "no class");
  const wantDir = p.startsWith("/en/") ? "ltr" : "rtl";
  rec(p, "raw", `dir=${wantDir}`, (attr(htmlTag, "dir") || "").toLowerCase() === wantDir, attr(htmlTag, "dir") || "none");
  // FAQ answers present in the visible HTML (not only in JSON-LD)
  const body = h.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  const bodyS = squash(body);
  const answers = [];
  for (const m of h.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j; try { j = JSON.parse(m[1]); } catch { continue; }
    const walk = (o) => { if (!o || typeof o !== "object") return; if (Array.isArray(o)) return o.forEach(walk); if (o["@type"] === "FAQPage") for (const q of [].concat(o.mainEntity || [])) { const a = q?.acceptedAnswer?.text; if (a) answers.push(a); } for (const v of Object.values(o)) walk(v); };
    walk(j);
  }
  if (answers.length) {
    const missing = answers.filter((a) => !bodyS.includes(squash(a).slice(0, 80)));
    rec(p, "raw", `FAQ answers in HTML (${answers.length})`, missing.length === 0, missing.map((a) => a.slice(0, 50)).join(" | "));
  }
  // links
  const hrefs = [...body.matchAll(/<a\b[^>]*>/gi)].map((m) => attr(m[0], "href")).filter(Boolean);
  const wa = hrefs.filter((x) => /wa\.me\//.test(x));
  rec(p, "raw", `no wa.me / WhatsApp link (found ${wa.length})`, wa.length === 0, wa.slice(0, 3).join(" "));
  for (const x of hrefs) { const q = pathOf(x); if (/^\/checkout\//.test(q) && /^(\/|https:\/\/(www\.)?fluentia\.academy\/)/.test(x)) checkoutLinks.add(q); }
  // ?src= kept: every (path, src) pair from the baseline links is still there
  const base = loadBase(p);
  if (base) {
    // baseline record: links = { main: [[href, text]…], chrome: […] } (parity.mjs snapshot format)
    const baseLinks = Object.values(base.links || {}).flat().map((l) => (Array.isArray(l) ? l[0] : typeof l === "string" ? l : l?.href)).filter(Boolean);
    const want = new Set(baseLinks.filter((x) => srcOf(x)).map((x) => pathOf(x) + "?src=" + srcOf(x)));
    const have = new Set(hrefs.filter((x) => srcOf(x)).map((x) => pathOf(x) + "?src=" + srcOf(x)));
    const lost = [...want].filter((x) => !have.has(x));
    if (want.size) rec(p, "raw", `?src= links kept (${want.size})`, lost.length === 0, lost.slice(0, 4).join(" "));
  }
});
for (const c of checkoutLinks) {
  let r; try { r = await get(baseUrl + c); } catch (e) { rec(c, "raw", "checkout link resolves", false, e.message); continue; }
  rec(c, "raw", "checkout link resolves", r.status === 200, String(r.status));
}

/* ---------- pass 2: rendered ---------- */
function audit() {
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.02; };
  const sel = (el) => el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const o = { gradients: [], glows: [], blurs: [], serif: [] };
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el); if (!vis(el)) continue;
    if (/gradient\(/.test(cs.backgroundImage)) o.gradients.push(sel(el));
    for (const ps of ["::before", "::after"]) { const pc = getComputedStyle(el, ps); if (pc.content !== "none" && pc.display !== "none" && +pc.opacity > 0.02 && /gradient\(/.test(pc.backgroundImage)) o.gradients.push(sel(el) + ps); }
    if (cs.boxShadow !== "none") for (const part of cs.boxShadow.split(/,(?![^(]*\))/)) { const n = part.match(/-?\d+(\.\d+)?px/g) || []; if (n[2] && parseFloat(n[2]) > 0) o.glows.push(sel(el) + " " + part.trim().slice(0, 50)); }
    if (cs.textShadow !== "none") o.glows.push(sel(el) + " text-shadow");
    if (/blur\(/.test(cs.filter) || /blur\(/.test(cs.backdropFilter || cs.webkitBackdropFilter || "")) o.blurs.push(sel(el));
    if (/^H[1-6]$/.test(el.tagName)) { const ff = cs.fontFamily.split(",").slice(0, 2).join(","); const first = ff.split(",")[0]; if (/(serif|georgia|times|playfair|garamond|merriweather|lora|baskerville|cormorant)/i.test(ff) && !/sans/i.test(first)) o.serif.push(sel(el) + " " + ff); }
  }
  const W = innerWidth;
  o.overflow = document.documentElement.scrollWidth > W + 1 || document.body.scrollWidth > W + 1 ? document.documentElement.scrollWidth : 0;
  const ground = (y) => { let el = document.elementFromPoint(2, y); while (el) { const c = getComputedStyle(el).backgroundColor; const m = c.match(/[\d.]+/g); if (m && (m[3] === undefined || +m[3] > 0.9)) return c; el = el.parentElement; } return "transparent"; };
  o.bodyBg = getComputedStyle(document.body).backgroundColor;
  o.htmlBg = getComputedStyle(document.documentElement).backgroundColor;
  o.ground = ground(Math.min(innerHeight - 10, 140));
  o.dir = document.documentElement.dir || getComputedStyle(document.documentElement).direction;
  o.ilHeader = !!document.querySelector(".il-header"); o.ilFooter = !!document.querySelector(".il-footer, footer.il-foot, .il-foot-grid");
  o.anyHeader = !!document.querySelector("header"); o.anyFooter = !!document.querySelector("footer");
  const hrefs = [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
  o.wa = hrefs.filter((x) => /wa\.me\//.test(x)); o.src = hrefs.filter((x) => /[?&]src=/.test(x));
  o.textLen = document.body.innerText.length;
  return o;
}

if (!noRender) {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ args: CHROMIUM_ARGS });
  try {
    for (const w of widths) {
      const mobile = w < 700;
      const ctx = await browser.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, locale: "ar-SA", reducedMotion: "reduce" });
      await ctx.addInitScript(() => { try { localStorage.setItem("fluentia_cookie_consent_v1", JSON.stringify({ essential: true, analytics: false, marketing: false, decidedAt: new Date().toISOString() })); } catch {} });
      await ctx.route("**/*", (r) => { try { if (BLOCK.test(new URL(r.request().url()).hostname)) return r.abort(); } catch {} return r.continue(); });
      for (const p of paths) {
        if (isText(p)) continue;
        const page = await ctx.newPage();
        try {
          await page.goto(baseUrl + p, { waitUntil: "load", timeout: 45000 }).catch(() => {});
          await page.waitForTimeout(900);
          const a = await page.evaluate(audit);
          const tag = `@${w}`;
          const light = !NOT_LIGHT.has(p);
          if (light) rec(p, "render", `ground #FAF8F4 ${tag}`, [a.bodyBg, a.htmlBg, a.ground].includes("rgb(250, 248, 244)"), `body ${a.bodyBg} html ${a.htmlBg} ground ${a.ground}`);
          if (light && !NOT_IL(p)) rec(p, "render", `site header + footer ${tag}`, a.ilHeader && a.ilFooter, `il-header ${a.ilHeader} il-footer ${a.ilFooter}`);
          // own systems: /checkout/* has its own pay header and no footer; /status and /mac/ are standalone pages (P9, no site chrome)
          else if (light && p !== "/status" && p !== "/mac/") rec(p, "render", `header + footer ${tag}`, (a.anyHeader || p.startsWith("/checkout/")) && (a.anyFooter || p.startsWith("/checkout/")), `header ${a.anyHeader} footer ${a.anyFooter}`);
          if (light) {
            rec(p, "render", `no gradient ${tag}`, a.gradients.length === 0, a.gradients.slice(0, 3).join(" | "));
            rec(p, "render", `no glow/shadow blur ${tag}`, a.glows.length === 0, a.glows.slice(0, 3).join(" | "));
            rec(p, "render", `no blur/backdrop-filter ${tag}`, a.blurs.length === 0, a.blurs.slice(0, 3).join(" | "));
          }
          rec(p, "render", `no serif heading ${tag}`, a.serif.length === 0, a.serif.slice(0, 3).join(" | "));
          rec(p, "render", `dir ${p.startsWith("/en/") ? "ltr" : "rtl"} ${tag}`, a.dir === (p.startsWith("/en/") ? "ltr" : "rtl"), a.dir);
          rec(p, "render", `no horizontal scroll ${tag}`, !a.overflow, a.overflow ? `scrollWidth ${a.overflow}` : "");
          rec(p, "render", `no wa.me link ${tag}`, a.wa.length === 0, a.wa.slice(0, 2).join(" "));
          if (a.src.length) rec(p, "render", `?src= links ${tag}`, a.src.every((x) => /[?&]src=[A-Za-z0-9_-]+/.test(x)), "");
        } catch (e) { rec(p, "render", "render", false, e.message.slice(0, 120)); }
        await page.close();
      }
      await ctx.close();
    }

    /* ---------- pass 3: homepage pixels ---------- */
    if (homeRef) {
      const shoot = async (base, w) => {
        const mobile = w < 700;
        const ctx = await browser.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
        await ctx.addInitScript(() => { try { localStorage.setItem("fluentia_cookie_consent_v1", JSON.stringify({ essential: true, analytics: false, marketing: false, decidedAt: new Date().toISOString() })); } catch {} });
        await ctx.route("**/*", (r) => { try { if (BLOCK.test(new URL(r.request().url()).hostname)) return r.abort(); } catch {} return r.continue(); });
        const pg = await ctx.newPage(); await pg.goto(base.replace(/\/$/, "") + "/?h=a", { waitUntil: "load" }).catch(() => {});
        await pg.evaluate(async () => { document.documentElement.style.scrollBehavior = "auto"; for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } scrollTo(0, 0); });
        await pg.waitForTimeout(1200);
        const buf = await pg.screenshot({ fullPage: true }); await ctx.close(); return buf;
      };
      const diff = async (a, b) => {
        const ctx = await browser.newContext(); const pg = await ctx.newPage();
        const n = await pg.evaluate(async ([x, y]) => {
          const load = (s) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = "data:image/png;base64," + s; });
          const [A, B] = await Promise.all([load(x), load(y)]);
          if (A.width !== B.width || A.height !== B.height) return `size ${A.width}x${A.height} vs ${B.width}x${B.height}`;
          const c = (I) => { const cv = document.createElement("canvas"); cv.width = I.width; cv.height = I.height; const g = cv.getContext("2d"); g.drawImage(I, 0, 0); return g.getImageData(0, 0, I.width, I.height).data; };
          const da = c(A), db = c(B); let d = 0; for (let i = 0; i < da.length; i += 4) if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2]) d++; return d;
        }, [a.toString("base64"), b.toString("base64")]);
        await ctx.close(); return n;
      };
      for (const w of [390, 1440]) {
        const t = await shoot(baseUrl, w), r1 = await shoot(homeRef, w), r2 = await shoot(homeRef, w);
        writeFileSync(join(outDir, `home-${w}-target.png`), t); writeFileSync(join(outDir, `home-${w}-ref.png`), r1);
        const dt = await diff(t, r1), dn = await diff(r1, r2), dt2 = await diff(t, r2);
        const best = typeof dt === "number" && typeof dt2 === "number" ? Math.min(dt, dt2) : dt;
        const ok = typeof best === "number" && (best === 0 || (typeof dn === "number" && best <= dn));
        rec("/", "home", `pixel-identical @${w} (?h=a, reduced motion)`, ok, `target-vs-ref ${dt}/${dt2} px, ref-vs-ref noise ${dn} px`);
      }
    }
  } finally { await browser.close(); }
}

/* ---------- report ---------- */
const fails = results.filter((r) => !r.ok);
const byCheck = {};
for (const r of results) { const k = r.pass + " · " + r.check.replace(/\s*\(\d+\)/, "").replace(/@\d+/, "@w"); (byCheck[k] ||= { pass: 0, fail: 0 }); byCheck[k][r.ok ? "pass" : "fail"]++; }
const pagesChecked = new Set(results.map((r) => r.path)).size;
writeFileSync(join(outDir, "selfcheck.json"), JSON.stringify({ baseUrl, at: new Date().toISOString(), widths, pagesChecked, fails, byCheck, pendingSupabase: PENDING_SUPABASE, results }, null, 1));
console.log(`\nselfcheck ${baseUrl}  pages ${pagesChecked}  checks ${results.length}  FAIL ${fails.length}\n`);
for (const [k, v] of Object.entries(byCheck)) console.log(`${v.fail ? "FAIL" : " ok "}  ${k.padEnd(52)} ${v.pass} pass${v.fail ? ", " + v.fail + " fail" : ""}`);
if (fails.length) { console.log("\nFailures:"); for (const f of fails.slice(0, 60)) console.log(`  ${f.path}  [${f.pass}] ${f.check}: ${f.detail}`); }
console.log("\nLive-data steps, checked by hand (last: P11, REPORT.md section 5), not counted:"); for (const s of PENDING_SUPABASE) console.log("  - " + s);
console.log(`\nreport: ${join(outDir, "selfcheck.json")}`);
process.exitCode = fails.length ? 1 : 0;

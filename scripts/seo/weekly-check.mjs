#!/usr/bin/env node
// Weekly SEO/GEO health check. Free, no keys, no paid APIs. Read-only against production.
//   node scripts/seo/weekly-check.mjs [--site https://fluentia.academy] [--out docs/seo/reports] [--no-serp] [--date YYYY-MM-DD]
// Writes <out>/<date>.md (human report) and <out>/<date>.json (state used for next week's diff).
// Exit code 0 always when the report was written; 2 when any HARD failure was found (so a scheduler can alert).
import fs from "node:fs";
import path from "node:path";
import { SITE as DEFAULT_SITE, BOTS, pool, fetchChain, parseHtml, visibleText } from "./lib.mjs";
import { brandSerp } from "./brand-serp.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const SITE = arg("--site", DEFAULT_SITE).replace(/\/$/, "");
const OUT = arg("--out", "docs/seo/reports");
const DATE = arg("--date", new Date().toISOString().slice(0, 10));
const SKIP_SERP = process.argv.includes("--no-serp");
const host = new URL(SITE).host;
const ARABIC = /[؀-ۿ]/g;
const arCount = (t) => (t.match(ARABIC) || []).length;
const SKIP_LINK = [/^\/w(\/|$)/, /^\/api\//];
const ASSET = /\.(png|jpe?g|webp|avif|gif|svg|ico|css|js|mjs|json|txt|xml|woff2?|ttf|mp3|mp4|webm|m4a|pdf|zip|dmg|map|ics)$/i;
const norm = (u) => { const x = new URL(u); x.hash = ""; x.search = ""; return x.href; };
const t0 = Date.now();
const log = (m) => process.stderr.write(m + "\n");

// ---------- 1. sitemap index -> URLs
async function sitemapUrls() {
  const idx = await (await fetch(`${SITE}/sitemap.xml`)).text();
  const locs = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (!/<sitemapindex/.test(idx)) return { children: [`${SITE}/sitemap.xml`], urls: locs };
  const urls = [];
  for (const k of locs) {
    const x = await (await fetch(k)).text();
    urls.push(...[...x.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()));
  }
  return { children: locs, urls };
}

// ---------- 2. JSON-LD (full parse, collects @id definitions and references)
function ldInfo(html) {
  const info = { blocks: 0, errors: 0, ids: new Set(), refs: new Set(), types: new Set(), badRating: false };
  for (const m of html.replace(/\0/g, "").matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    info.blocks++;
    let j;
    try { j = JSON.parse(m[1]); } catch { info.errors++; continue; }
    const walk = (n) => {
      if (Array.isArray(n)) return n.forEach(walk);
      if (!n || typeof n !== "object") return;
      const id = n["@id"];
      if (typeof id === "string") {
        const hasBody = Object.keys(n).some((k) => k !== "@id");
        (hasBody ? info.ids : info.refs).add(id);
        info.refs.add(id);
      }
      if (n["@type"]) [].concat(n["@type"]).forEach((t) => info.types.add(t));
      if (n.aggregateRating || n.review) info.badRating = true;
      Object.values(n).forEach(walk);
    };
    walk(j);
  }
  return info;
}
const hasId = (set, suffix) => [...set].some((i) => i.endsWith(suffix));

// ---------- 3. robots.txt (Google semantics, same as robots-test.mjs)
function parseRobots(txt) {
  const groups = []; let cur = null, lastUA = false;
  for (const raw of txt.split("\n")) {
    const l = raw.replace(/#.*/, "").trim(); if (!l) continue;
    const [k, ...v] = l.split(":"); const key = k.toLowerCase(), val = v.join(":").trim();
    if (key === "user-agent") { if (!lastUA) { cur = { uas: [], rules: [] }; groups.push(cur); } cur.uas.push(val.toLowerCase()); lastUA = true; }
    else if (key === "allow" || key === "disallow") { cur.rules.push({ allow: key === "allow", path: val }); lastUA = false; }
    else lastUA = false;
  }
  const toRe = (p) => new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
  return (ua, p) => {
    const g = groups.find((g) => g.uas.includes(ua.toLowerCase())) || groups.find((g) => g.uas.includes("*"));
    if (!g) return true;
    let best = null;
    for (const r of g.rules) if (r.path && toRe(r.path).test(p) && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow))) best = r;
    return !best || best.allow;
  };
}

// ---------- run
const { children, urls: smUrls } = await sitemapUrls();
const sitemapSet = new Set(smUrls.map(norm));
log(`sitemap: ${children.length} files, ${smUrls.length} URLs`);

const pages = {};
const linkTargets = new Map(); // target -> Set(source)
await pool([...sitemapSet], 4, async (url) => {
  const { chain, final } = await fetchChain(url, BOTS.Googlebot);
  const rec = { status: final ? final.status : chain.at(-1).status, hops: chain.length - 1 };
  if (final && final.ct.includes("html")) {
    const p = parseHtml(final.body, final.url);
    const ld = ldInfo(final.body);
    const isEn = /^\/en(\/|$)/.test(new URL(url).pathname);
    Object.assign(rec, {
      title: p.title, h1Count: p.h1Count, words: p.words, arChars: arCount(p.text), isEn,
      robotsMeta: p.robotsMeta, xRobots: final.headers["x-robots-tag"] || null, canonical: p.canonical,
      ldBlocks: ld.blocks, ldErrors: ld.errors, ldBadRating: ld.badRating,
      org: hasId(ld.refs, "#organization"), ali: hasId(ld.refs, "#ali"),
      orgDefined: hasId(ld.ids, "#organization"), aliDefined: hasId(ld.ids, "#ali"),
    });
    for (const l of p.links) {
      let u; try { u = new URL(l); } catch { continue; }
      if (u.host !== host || ASSET.test(u.pathname) || SKIP_LINK.some((r) => r.test(u.pathname))) continue;
      const n = norm(l);
      if (!linkTargets.has(n)) linkTargets.set(n, new Set());
      linkTargets.get(n).add(url);
    }
  }
  pages[url] = rec;
  log(`${rec.status} ${url}`);
});

// internal link targets that are not already crawled
const extra = [...linkTargets.keys()].filter((u) => !pages[u]);
const linkRes = {};
await pool(extra, 4, async (u) => {
  const { chain, final } = await fetchChain(u, BOTS.Googlebot);
  linkRes[u] = { status: final ? final.status : chain.at(-1).status, hops: chain.length - 1, final: final?.url || null };
});
for (const [u, r] of Object.entries(pages)) linkRes[u] = { status: r.status, hops: r.hops };
const brokenLinks = [], multiHop = [], singleHop = [];
for (const [u, srcs] of linkTargets) {
  const r = linkRes[u];
  if (!r) continue;
  if (r.status === 404 || r.status === 410 || r.status >= 500 || r.status === 0) brokenLinks.push({ url: u, status: r.status, from: [...srcs].slice(0, 3) });
  if (r.hops > 1) multiHop.push({ url: u, hops: r.hops, from: [...srcs].slice(0, 2) });
  if (r.hops === 1) singleHop.push(u);
}

// robots + AI bots
const robotsTxt = await (await fetch(`${SITE}/robots.txt`)).text();
const robotsAllowed = parseRobots(robotsTxt);
const smPaths = [...sitemapSet].map((u) => new URL(u).pathname);
const robots = {};
for (const bot of Object.keys(BOTS)) robots[bot] = smPaths.filter((p) => !robotsAllowed(bot, p)).length;
const html200 = Object.entries(pages).filter(([, r]) => r.status === 200 && r.words !== undefined && !/noindex/i.test(`${r.robotsMeta || ""} ${r.xRobots || ""}`)).map(([u]) => u);
const sample = ["/", "/about", "/private", "/join", "/level-test", "/guide", "/guide/online-english-academies-saudi-compared-2026", "/guide/english-course-prices-saudi", "/guide/ielts-private-training", "/work-english"]
  .map((p) => SITE + p).filter((u) => html200.includes(u) || html200.includes(u.replace(/\/$/, "") + "/") || u === SITE + "/");
const bots = {};
await pool(sample, 2, async (u) => {
  bots[u] = {};
  for (const [name, ua] of Object.entries(BOTS)) {
    const { final } = await fetchChain(u, ua);
    if (!final) { bots[u][name] = { status: 0, arChars: 0, challenge: false }; continue; }
    const body = (final.body.match(/<body[\s\S]*<\/body>/i) || [final.body])[0];
    bots[u][name] = { status: final.status, arChars: arCount(visibleText(body)), challenge: !!final.headers["cf-mitigated"] || /Just a moment|cf-challenge|Attention Required/i.test(final.body.slice(0, 4000)) };
  }
});

// entity + llms + indexnow sanity
const home = pages[`${SITE}/`] || {};
const llms = await fetch(`${SITE}/llms.txt`).then(async (r) => ({ status: r.status, bytes: (await r.text()).length })).catch(() => ({ status: 0, bytes: 0 }));

// brand SERP
let serp = [];
if (!SKIP_SERP) { log("brand SERP (DuckDuckGo/Bing approximation)..."); serp = await brandSerp(); }

// ---------- summarise
const list = Object.entries(pages);
const ok200 = list.filter(([, r]) => r.status === 200);
const notOk = list.filter(([, r]) => r.status !== 200);
const sitemapRedirects = list.filter(([, r]) => r.hops > 0);
const thin = list.filter(([u, r]) => r.status === 200 && r.words !== undefined && !r.isEn && r.arChars < 300 && !/noindex/i.test(`${r.robotsMeta || ""} ${r.xRobots || ""}`));
const ldBad = list.filter(([, r]) => r.ldErrors > 0);
const ratingBad = list.filter(([, r]) => r.ldBadRating);
const noOrg = list.filter(([u, r]) => r.status === 200 && r.words !== undefined && !r.org && !/noindex/i.test(`${r.robotsMeta || ""} ${r.xRobots || ""}`));
const noH1 = list.filter(([, r]) => r.status === 200 && r.words !== undefined && r.h1Count !== 1);
const botFail = [];
for (const [u, per] of Object.entries(bots)) for (const [b, v] of Object.entries(per)) if (v.status !== 200 || v.challenge || v.arChars < 300) botFail.push(`${b} ${new URL(u).pathname} -> ${v.status}/${v.arChars}${v.challenge ? "/challenge" : ""}`);
const hard = [];
if (notOk.length) hard.push(`${notOk.length} sitemap URL(s) not 200`);
if (ldBad.length) hard.push(`${ldBad.length} page(s) with JSON-LD parse errors`);
if (ratingBad.length) hard.push(`${ratingBad.length} page(s) with review/rating schema`);
if (brokenLinks.length) hard.push(`${brokenLinks.length} broken internal link target(s)`);
if (!home.orgDefined || !home.aliDefined) hard.push("homepage JSON-LD lacks #organization or #ali definition");
if (Object.values(robots).some((n) => n > 0)) hard.push("robots.txt blocks sitemap URLs for a bot");
if (botFail.length) hard.push(`${botFail.length} bot fetch problem(s)`);
if (multiHop.length) hard.push(`${multiHop.length} internal link(s) need more than one redirect hop`);

const state = {
  date: DATE, site: SITE, seconds: Math.round((Date.now() - t0) / 1000), sitemapCount: smUrls.length,
  pages: Object.fromEntries(list.map(([u, r]) => [u, { status: r.status, hops: r.hops, words: r.words ?? null, arChars: r.arChars ?? null, ldErrors: r.ldErrors ?? null, org: r.org ?? null, ali: r.ali ?? null, title: r.title ?? null }])),
  brokenLinks: brokenLinks.map((b) => b.url), multiHop: multiHop.map((b) => b.url), robots, botFail,
  serp: serp.map((s) => ({ q: s.q, pos: s.fluentiaPosition, results: s.results, http: s.http })),
  llms, hard,
};

// ---------- diff vs previous report
fs.mkdirSync(OUT, { recursive: true });
const prevFile = fs.readdirSync(OUT).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f) && f < `${DATE}.json`).sort().at(-1);
const prev = prevFile ? JSON.parse(fs.readFileSync(path.join(OUT, prevFile), "utf8")) : null;
const diff = [];
if (prev) {
  const A = prev.pages, B = state.pages;
  for (const u of Object.keys(B)) if (!A[u]) diff.push(`NEW URL ${u} (${B[u].status}, ${B[u].words} words)`);
  for (const u of Object.keys(A)) if (!B[u]) diff.push(`GONE from sitemap ${u}`);
  for (const u of Object.keys(B)) {
    const a = A[u], b = B[u]; if (!a) continue;
    if (a.status !== b.status) diff.push(`STATUS ${u}: ${a.status} -> ${b.status}`);
    if (a.words && b.words && Math.abs(b.words - a.words) / a.words >= 0.15) diff.push(`WORDS ${u}: ${a.words} -> ${b.words}`);
    if ((a.ldErrors || 0) !== (b.ldErrors || 0)) diff.push(`JSON-LD errors ${u}: ${a.ldErrors} -> ${b.ldErrors}`);
    if (a.org && !b.org) diff.push(`LOST #organization ${u}`);
    if (a.ali && !b.ali) diff.push(`LOST #ali ${u}`);
    if (a.title !== b.title) diff.push(`TITLE ${u}: «${a.title}» -> «${b.title}»`);
  }
  for (const s of state.serp) { const o = prev.serp?.find((x) => x.q === s.q); if (o && o.pos !== s.pos) diff.push(`SERP «${s.q}»: ${o.pos ?? "absent"} -> ${s.pos ?? "absent"}`); }
  for (const u of state.brokenLinks) if (!prev.brokenLinks?.includes(u)) diff.push(`NEW broken link target ${u}`);
  for (const u of prev.brokenLinks || []) if (!state.brokenLinks.includes(u)) diff.push(`FIXED broken link target ${u}`);
  for (const b of Object.keys(robots)) if (robots[b] !== (prev.robots?.[b] ?? 0)) diff.push(`ROBOTS ${b} blocked sitemap URLs: ${prev.robots?.[b] ?? 0} -> ${robots[b]}`);
  if (JSON.stringify(prev.llms?.status) !== JSON.stringify(llms.status)) diff.push(`llms.txt status ${prev.llms?.status} -> ${llms.status}`);
}

// ---------- markdown
const L = [];
L.push(`# SEO/GEO weekly check — ${DATE}`);
L.push("", `Site ${SITE}. Generated by \`scripts/seo/weekly-check.mjs\` in ${state.seconds}s. Free methods only. Previous report: ${prevFile ? prevFile.replace(".json", "") : "none (this is the baseline)"}.`, "");
L.push(`## Verdict`, "", hard.length ? `**${hard.length} hard problem(s):**\n${hard.map((h) => `- ${h}`).join("\n")}` : "No hard problems.", "");
L.push(`## Changes since last report`, "", prev ? (diff.length ? diff.map((d) => `- ${d}`).join("\n") : "No changes.") : "Baseline: nothing to diff against.", "");
L.push(`## Numbers`, "", "| Check | Result |", "|---|---|");
L.push(`| Sitemap files / URLs | ${children.length} / ${smUrls.length} |`);
L.push(`| URLs answering 200 | ${ok200.length} of ${list.length} |`);
L.push(`| Sitemap URLs that redirect | ${sitemapRedirects.length} |`);
L.push(`| Arabic pages with < 300 Arabic chars in raw HTML | ${thin.length} |`);
L.push(`| Pages with H1 count != 1 | ${noH1.length} |`);
L.push(`| JSON-LD parse errors (pages) | ${ldBad.length} |`);
L.push(`| Review/AggregateRating schema (pages, must be 0) | ${ratingBad.length} |`);
L.push(`| Indexable pages without an #organization reference | ${noOrg.length} |`);
L.push(`| Homepage defines #organization / #ali | ${home.orgDefined ? "yes" : "NO"} / ${home.aliDefined ? "yes" : "NO"} |`);
L.push(`| Internal link targets checked / broken | ${linkTargets.size} / ${brokenLinks.length} |`);
L.push(`| Internal links via one 301 hop / more than one | ${singleHop.length} / ${multiHop.length} |`);
L.push(`| robots.txt blocked sitemap URLs (Googlebot/GPTBot/OAI-SearchBot/PerplexityBot/ClaudeBot) | ${Object.keys(BOTS).map((b) => robots[b]).join(" / ")} |`);
L.push(`| Bot fetch problems on ${sample.length} sample pages x 5 UAs | ${botFail.length} |`);
L.push(`| llms.txt | HTTP ${llms.status}, ${llms.bytes} bytes |`);
L.push("");
if (notOk.length) L.push(`### Sitemap URLs not 200`, "", ...notOk.map(([u, r]) => `- ${r.status} ${u}${r.hops ? ` (${r.hops} hop)` : ""}`), "");
if (brokenLinks.length) L.push(`### Broken internal links`, "", ...brokenLinks.map((b) => `- ${b.status} ${b.url} (from ${b.from.join(", ")})`), "");
if (multiHop.length) L.push(`### Links needing more than one hop`, "", ...multiHop.map((b) => `- ${b.hops} hops ${b.url} (from ${b.from.join(", ")})`), "");
if (thin.length) L.push(`### Thin raw HTML (Arabic pages)`, "", ...thin.map(([u, r]) => `- ${u}: ${r.arChars} Arabic chars, ${r.words} words`), "");
if (ldBad.length) L.push(`### JSON-LD errors`, "", ...ldBad.map(([u, r]) => `- ${u}: ${r.ldErrors} of ${r.ldBlocks} blocks`), "");
if (noOrg.length) L.push(`### Indexable pages with no #organization reference (informational)`, "", noOrg.slice(0, 40).map(([u]) => `- ${u}`).join("\n"), "");
if (botFail.length) L.push(`### Bot problems`, "", ...botFail.map((b) => `- ${b}`), "");
L.push(`## AI bot access (raw HTML, no JS): status / Arabic chars`, "", `| Page | ${Object.keys(BOTS).join(" | ")} |`, `|---|${Object.keys(BOTS).map(() => "---").join("|")}|`);
for (const [u, per] of Object.entries(bots)) L.push(`| ${new URL(u).pathname} | ${Object.keys(BOTS).map((b) => `${per[b].status}/${per[b].arChars}${per[b].challenge ? "/CHALLENGE" : ""}`).join(" | ")} |`);
L.push("");
L.push(`## Brand SERP (DuckDuckGo HTML, Bing-backed: an approximation of Google, not Google)`, "");
if (SKIP_SERP) L.push("Skipped (--no-serp).");
else {
  L.push("| Query | Position of fluentia.academy | Top 3 |", "|---|---|---|");
  for (const s of serp) L.push(`| ${s.q} | ${s.http !== 200 ? `HTTP ${s.http} (rate-limited?)` : s.fluentiaPosition ?? "absent in top " + s.results} | ${s.top5.slice(0, 3).map((u) => u.replace(/^https?:\/\//, "")).join("<br>")} |`);
}
L.push("");
L.push(`## Page table`, "", "| URL | Status | Arabic chars | Words | JSON-LD err | #org | #ali |", "|---|---|---|---|---|---|---|");
for (const [u, r] of list.sort(([a], [b]) => a.localeCompare(b))) L.push(`| ${decodeURIComponent(new URL(u).pathname)} | ${r.status}${r.hops ? `/${r.hops}hop` : ""} | ${r.arChars ?? ""} | ${r.words ?? ""} | ${r.ldErrors ?? ""} | ${r.org ? "y" : r.org === undefined ? "" : "n"} | ${r.ali ? "y" : r.ali === undefined ? "" : "n"} |`);
L.push("");
L.push(`## To do by hand this week`, "", "- Fill the AI visibility panel (`docs/seo/ai-visibility-panel.md`): ask each of the 30 prompts in ChatGPT, Gemini, Perplexity and Google, add a dated column.", "- Search Console / Bing Webmaster: export top queries and the Pages report if available (NEEDS-ALI #48).", "- Look at the CRM source breakdown for AI and organic leads (chatgpt.com, perplexity.ai, gemini.google.com, copilot, claude.ai, «بحث جوجل», «بحث Bing»).", "");
const mdPath = path.join(OUT, `${DATE}.md`);
fs.writeFileSync(mdPath, L.join("\n"));
fs.writeFileSync(path.join(OUT, `${DATE}.json`), JSON.stringify(state, null, 1));
console.log(`${mdPath}: ${list.length} URLs, ${hard.length} hard problem(s), ${diff.length} change(s) vs ${prevFile || "nothing"}`);
if (hard.length) { console.log(hard.map((h) => "  - " + h).join("\n")); process.exitCode = 2; }

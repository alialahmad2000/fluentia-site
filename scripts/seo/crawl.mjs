#!/usr/bin/env node
// Polite crawl: sitemap URLs + BFS over internal links from "/". Googlebot UA for the
// metadata pass, then every bot UA for status + raw-HTML word count (no JS).
// Usage: node scripts/seo/crawl.mjs [outDir]    (default docs/seo/audit-2026-12)
import fs from "node:fs";
import path from "node:path";
import { SITE, BOTS, pool, fetchChain, parseHtml, wordCount, visibleText } from "./lib.mjs";

const OUT = process.argv[2] || "docs/seo/audit-2026-12";
fs.mkdirSync(OUT, { recursive: true });
const host = new URL(SITE).host;
const ASSET = /\.(png|jpe?g|webp|avif|gif|svg|ico|css|js|mjs|json|txt|xml|woff2?|ttf|mp3|mp4|webm|m4a|pdf|zip|dmg|map|ics)$/i;
const SKIP = [/^\/w(\/|$)/, /^\/api\//, /^\/mac\/.*\.(dmg|zip)$/];
const norm = (u) => {
  const x = new URL(u);
  x.hash = "";
  x.search = ""; // tracking variants (?src=, ?pkg=) are one page; counted separately
  return x.href;
};
const crawlable = (u) => {
  const x = new URL(u);
  return x.host === host && !ASSET.test(x.pathname) && !SKIP.some((r) => r.test(x.pathname));
};

// sitemap
const smRes = await fetch(`${SITE}/sitemap.xml`);
const smXml = await smRes.text();
let sitemap = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
// sitemap index (Phase B): follow child sitemaps
if (/<sitemapindex/.test(smXml)) {
  const kids = sitemap;
  sitemap = [];
  for (const k of kids) {
    const x = await (await fetch(k)).text();
    sitemap.push(...[...x.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()));
  }
}
const lastmod = {};
for (const m of smXml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)) {
  const lm = m[2].match(/<lastmod>([^<]+)/);
  lastmod[norm(m[1].trim())] = lm ? lm[1] : null;
}

const seen = new Map(); // url -> record
const queue = [`${SITE}/`, ...sitemap.map(norm)];
const inSitemap = new Set(sitemap.map(norm));
const inlinks = new Map();
let rounds = 0;
while (queue.length && rounds < 6) {
  rounds++;
  const batch = [...new Set(queue.splice(0))].filter((u) => !seen.has(u) && crawlable(u));
  if (!batch.length) break;
  await pool(batch, 4, async (url) => {
    const { chain, final } = await fetchChain(url, BOTS.Googlebot);
    const rec = { url, inSitemap: inSitemap.has(url), lastmodSitemap: lastmod[url] || null, chain: chain.map((c) => `${c.status} ${c.url}${c.location ? " -> " + c.location : ""}`), redirectHops: chain.length - 1, status: final ? final.status : chain.at(-1).status, finalUrl: final ? final.url : null };
    seen.set(url, rec);
    if (final && final.ct.includes("html")) {
      const p = parseHtml(final.body, final.url);
      Object.assign(rec, { ...p, text: undefined, links: undefined, linkCount: p.links.length });
      rec.xRobots = final.headers["x-robots-tag"] || null;
      rec.lastModifiedHeader = final.headers["last-modified"] || null;
      rec.cfCache = final.headers["cf-cache-status"] || null;
      rec.rawHtmlBytes = final.body.length;
      rec.rawWords = p.words;
      rec.outLinks = p.links.filter((l) => crawlable(l)).map(norm);
      for (const l of rec.outLinks) {
        if (!inlinks.has(l)) inlinks.set(l, new Set());
        inlinks.get(l).add(url);
        if (!seen.has(l)) queue.push(l);
      }
    }
    process.stderr.write(`${rec.status} ${url}\n`);
  });
}
for (const rec of seen.values()) {
  rec.inlinkCount = (inlinks.get(rec.url) || new Set()).size;
  rec.inlinks = [...(inlinks.get(rec.url) || [])].slice(0, 5);
}

// bot pass on final HTML URLs
const pages = [...seen.values()].filter((r) => r.status === 200 && r.title !== undefined);
await pool(pages, 4, async (rec) => {
  rec.bots = {};
  for (const [name, ua] of Object.entries(BOTS)) {
    const { final } = await fetchChain(rec.finalUrl || rec.url, ua);
    if (!final) { rec.bots[name] = { status: 0 }; continue; }
    const challenge = !!final.headers["cf-mitigated"] || /Just a moment|cf-challenge|Attention Required/i.test(final.body.slice(0, 4000));
    rec.bots[name] = { status: final.status, words: wordCount(visibleText((final.body.match(/<body[\s\S]*<\/body>/i) || [final.body])[0])), challenge };
  }
});

// extra probes: 404 behaviour, robots/llms files, www, http
const probes = {};
for (const p of ["/this-page-does-not-exist-xyz", "/guide/does-not-exist-xyz", "/articles/zzz-not-real", "/robots.txt", "/llms.txt", "/llms-full.txt", "/.well-known/security.txt", "/humans.txt", "/favicon.ico", "/en", "/en/about", "/about/ali", "/sitemap_index.xml", "/guide.md", "/prices.md", "/guide/pricing", "/pricing"]) {
  const { chain, final } = await fetchChain(SITE + p, BOTS.Googlebot);
  probes[p] = { status: final ? final.status : chain.at(-1).status, ct: final?.ct, bytes: final?.body.length, chain: chain.map((c) => `${c.status} ${c.url}${c.location ? " -> " + c.location : ""}`), titleOrHead: final?.ct?.includes("html") ? (final.body.match(/<title[^>]*>([^<]*)/i) || [])[1] : (final?.body || "").slice(0, 120) };
}
for (const p of ["http://fluentia.academy/", "https://www.fluentia.academy/", "https://fluentia.academy/guide", "https://fluentia.academy/guide/faq/", "https://fluentia.academy/Guide/faq"]) {
  const { chain, final } = await fetchChain(p, BOTS.Googlebot);
  probes[p] = { status: final ? final.status : chain.at(-1).status, chain: chain.map((c) => `${c.status} ${c.url}${c.location ? " -> " + c.location : ""}`) };
}

const records = [...seen.values()].sort((a, b) => a.url.localeCompare(b.url));
fs.writeFileSync(path.join(OUT, "crawl.json"), JSON.stringify({ date: new Date().toISOString(), site: SITE, sitemapCount: sitemap.length, records, probes }, null, 1));
const csv = ["url,status,hops,inSitemap,title,descLen,canonical,robotsMeta,xRobots,h1Count,rawWords,GPTBot,Googlebot,PerplexityBot,ClaudeBot,OAI-SearchBot,jsonld,hreflang,ogImage,inlinks,outlinks,lastmod"];
const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
for (const r of records) {
  csv.push([r.url, r.status, r.redirectHops, r.inSitemap, q(r.title), (r.description || "").length, r.canonical || "", r.robotsMeta || "", r.xRobots || "", r.h1Count ?? "", r.rawWords ?? "", ...["GPTBot", "Googlebot", "PerplexityBot", "ClaudeBot", "OAI-SearchBot"].map((b) => (r.bots?.[b] ? `${r.bots[b].status}/${r.bots[b].words}${r.bots[b].challenge ? "/CHALLENGE" : ""}` : "")), q((r.jsonld || []).map((j) => j.type).join(";")), q((r.hreflang || []).map((h) => h.lang).join(";")), r.ogImage || "", r.inlinkCount ?? "", r.linkCount ?? "", r.lastmodSitemap || r.lastModifiedHeader || ""].join(","));
}
fs.writeFileSync(path.join(OUT, "crawl.csv"), csv.join("\n"));
console.log(`crawled ${records.length} URLs (${sitemap.length} in sitemap)`);

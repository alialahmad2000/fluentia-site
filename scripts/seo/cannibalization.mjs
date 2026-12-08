#!/usr/bin/env node
// Clusters indexable content pages by target-query similarity (title + h1 + first ~90 words of body),
// Arabic-aware token Jaccard. Output: <out>/cannibalization.json (pairs sorted by score) for human review.
import fs from "node:fs";
import path from "node:path";
import { BOTS, fetchChain, parseHtml, pool } from "./lib.mjs";
const OUT = process.argv[2] || "docs/seo/audit-2026-12";
const crawl = JSON.parse(fs.readFileSync(path.join(OUT, "crawl.json"), "utf8"));
const pages = crawl.records.filter((r) => r.status === 200 && /^\/(guide|articles|journal|work-english|about|en\/about|private|join|level-test|verbs|meeting)/.test(new URL(r.url).pathname) && !/noindex/.test(r.robotsMeta || ""));
const STOP = new Set("في من على الى إلى عن مع هل ما ماذا كيف وش ليش هذا هذه ذلك التي الذي أو او ان إن كل بعد قبل عند لا هو هي لك أن و ال مقال دليل أكاديمية طلاقة fluentia academy the of a to and for in".split(" "));
const tok = (s) => s.toLowerCase().replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => w.replace(/^(ال|وال|بال|لل)/, ""));
const docs = await pool(pages, 4, async (rec) => {
  const { final } = await fetchChain(rec.url, BOTS.Googlebot);
  const p = parseHtml(final.body, rec.url);
  const intro = p.text.split(/\s+/).slice(0, 400).join(" ");
  const main = (final.body.match(/<main[\s\S]*<\/main>/i) || [final.body])[0];
  const pm = parseHtml(`<body>${main}</body>`, rec.url);
  const first = pm.text.split(/\s+/).slice(0, 90).join(" ");
  return { url: rec.url, path: decodeURIComponent(new URL(rec.url).pathname), title: p.title, h1: p.h1, words: rec.rawWords, inlinks: rec.inlinkCount, tokens: new Set([...tok(p.title || ""), ...tok(p.title || ""), ...tok(p.h1 || ""), ...tok(first)]), head: new Set([...tok(p.title || ""), ...tok(p.h1 || "")]), first };
});
const jac = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i || 1); };
const pairs = [];
for (let i = 0; i < docs.length; i++) for (let j = i + 1; j < docs.length; j++) {
  const s = jac(docs[i].tokens, docs[j].tokens), h = jac(docs[i].head, docs[j].head);
  if (s >= 0.18 || h >= 0.3) pairs.push({ a: docs[i].path, b: docs[j].path, body: +s.toFixed(2), head: +h.toFixed(2), titleA: docs[i].title, titleB: docs[j].title, wordsA: docs[i].words, wordsB: docs[j].words, inlinksA: docs[i].inlinks, inlinksB: docs[j].inlinks });
}
pairs.sort((x, y) => y.head + y.body - (x.head + x.body));
fs.writeFileSync(path.join(OUT, "cannibalization.json"), JSON.stringify({ pairs, pages: docs.map(({ tokens, head, ...d }) => d) }, null, 1));
for (const p of pairs.slice(0, 25)) console.log(p.head, p.body, p.a.slice(0, 45), "<>", p.b.slice(0, 45), `(${p.wordsA}/${p.wordsB}w, in ${p.inlinksA}/${p.inlinksB})`);

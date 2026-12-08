#!/usr/bin/env node
// JSON-LD deep check: parse validity, @id inventory, Organization consistency, author/publisher refs, dup/conflicting ids.
import fs from "node:fs";
import path from "node:path";
import { BOTS, fetchChain, pool } from "./lib.mjs";
const OUT = process.argv[2] || "docs/seo/audit-2026-12";
const crawl = JSON.parse(fs.readFileSync(path.join(OUT, "crawl.json"), "utf8"));
const pages = crawl.records.filter((r) => r.status === 200 && r.jsonld?.length);
const rows = await pool(pages, 4, async (rec) => {
  const { final } = await fetchChain(rec.url, BOTS.Googlebot);
  const blocks = [...final.body.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const ids = {}, issues = [], orgs = [];
  const walk = (n, p) => {
    if (Array.isArray(n)) return n.forEach((x) => walk(x, p));
    if (!n || typeof n !== "object") return;
    if (n["@id"]) (ids[n["@id"]] ||= []).push([].concat(n["@type"] || "ref").join("|"));
    if (/Organization/.test([].concat(n["@type"] || "").join())) orgs.push({ id: n["@id"], name: n.name, alt: n.alternateName, founding: n.foundingDate, sameAs: n.sameAs?.length, legal: n.legalName, founder: n.founder?.["@id"] || n.founder?.name });
    if (n.aggregateRating || n.review) issues.push("rating/review present");
    for (const v of Object.values(n)) walk(v, p);
  };
  let parsed = 0;
  for (const b of blocks) {
    try { walk(JSON.parse(b), rec.url); parsed++; } catch (e) { issues.push("PARSE_ERROR: " + e.message.slice(0, 60)); }
  }
  // author / publisher refs
  const art = blocks.map((b) => { try { return JSON.parse(b); } catch { return null; } }).filter(Boolean).flatMap((j) => (Array.isArray(j) ? j : j["@graph"] || [j])).find((n) => /Article/.test([].concat(n["@type"]).join()));
  return { url: rec.url, blocks: blocks.length, parsed, ids: Object.keys(ids), orgs, issues, article: art ? { author: art.author, publisher: art.publisher, dateModified: art.dateModified, datePublished: art.datePublished } : null };
});
fs.writeFileSync(path.join(OUT, "jsonld-check.json"), JSON.stringify(rows, null, 1));
const orgSig = new Set(rows.flatMap((r) => r.orgs.map((o) => JSON.stringify(o))));
console.log("pages with ld:", rows.length, "parse errors:", rows.filter((r) => r.issues.some((i) => i.startsWith("PARSE"))).length, "rating/review:", rows.filter((r) => r.issues.includes("rating/review present")).length);
console.log("distinct Organization signatures:", orgSig.size);
for (const s of orgSig) console.log(" ", s.slice(0, 300));
console.log("article author/publisher samples:");
for (const r of rows.filter((r) => r.article).slice(0, 40)) console.log(" ", r.url.replace("https://fluentia.academy", "").slice(0, 45), JSON.stringify(r.article.author)?.slice(0, 90), JSON.stringify(r.article.publisher)?.slice(0, 70), r.article.dateModified || "NO-dateModified");

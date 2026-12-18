#!/usr/bin/env node
/**
 * check-jsonld-all — every JSON-LD block in dist/ must parse, carry the right @type and required fields,
 * and keep the site's structured-data rules (Big update, Phase 5b):
 *   - Organization/EducationalOrganization has name, url, logo, sameAs (academy accounts only: TikTok, Instagram, the LinkedIn company page and the Trustpilot page only; no x.com / twitter / personal accounts)
 *   - guide pages (/guide/*, not the hub's WebPage kinds) and journal/article posts carry Article + required fields
 *     (headline, datePublished, dateModified, author, publisher); /guide/* also carry BreadcrumbList
 *   - at most one FAQPage per page (its text vs the visible FAQ is scripts/check-faq-jsonld.mjs + check-home-jsonld.mjs)
 *   - NO rating or review markup anywhere (AggregateRating, Review, ratingValue)
 * Runs after the build: `node scripts/check-jsonld-all.mjs` (wired into `npm run build`).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const problems = [];
const bad = (file, msg) => problems.push(`${file}: ${msg}`);
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : []; });
const types = (n) => [].concat(n["@type"] || []);
const flat = (j) => (Array.isArray(j) ? j : Array.isArray(j["@graph"]) ? j["@graph"] : [j]);
const REQ = {
  Article: ["headline", "datePublished", "dateModified", "author", "publisher"],
  BreadcrumbList: ["itemListElement"],
  FAQPage: ["mainEntity"],
  WebSite: ["url", "name"],
  Person: ["name"],
};
const ORG = ["name", "url", "logo", "sameAs"];
const SAMEAS_OK = /^https:\/\/(www\.)?(tiktok\.com\/@fluentia_|instagram\.com\/fluentia__|linkedin\.com\/company\/fluentiaacademy|trustpilot\.com\/review\/fluentia\.academy|youtube\.com\/@fluentia_sa)\/?$/;
const FORBID = /"@type":"(AggregateRating|Review|Rating)"|"(aggregateRating|ratingValue|reviewRating|reviewBody)"/;

let blocksN = 0, pagesN = 0;
for (const abs of walk(DIST)) {
  const file = relative(DIST, abs);
  const html = readFileSync(abs, "utf8");
  const raw = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (!raw.length) continue;
  pagesN += 1;
  const nodes = [];
  raw.forEach((r, i) => {
    blocksN += 1;
    let j;
    try { j = JSON.parse(r); } catch (e) { return bad(file, `block #${i + 1} does not parse (${e.message})`); }
    if (FORBID.test(JSON.stringify(j))) bad(file, `block #${i + 1} has rating/review markup`);
    for (const n of flat(j)) {
      if (n["@context"] !== undefined && n["@context"] !== "https://schema.org") bad(file, `@context is ${n["@context"]}`);
      if (!types(n).length) bad(file, `block #${i + 1} has no @type`);
      nodes.push(n);
    }
  });
  for (const n of nodes) {
    for (const t of types(n)) {
      if (t === "EducationalOrganization" || t === "Organization") {
        if (n["@id"] || n.name) for (const f of ORG) if (n[f] == null && n.name) bad(file, `${t}: missing ${f}`);
        for (const u of n.sameAs || []) if (!SAMEAS_OK.test(u)) bad(file, `sameAs «${u}» is not an academy account`);
      } else if (REQ[t]) {
        for (const f of REQ[t]) if (n[f] == null || (Array.isArray(n[f]) && !n[f].length)) bad(file, `${t}: missing ${f}`);
      }
      if (t === "BreadcrumbList") (n.itemListElement || []).forEach((it, k) => { if (!it.name || !it.item || it.position !== k + 1) bad(file, `BreadcrumbList item ${k + 1} incomplete`); });
      if (t === "FAQPage") (n.mainEntity || []).forEach((q, k) => { if (!q.name || !q.acceptedAnswer?.text) bad(file, `FAQPage question ${k + 1} has no name/answer text`); });
    }
  }
  const has = (t) => nodes.some((n) => types(n).includes(t));
  const faqs = nodes.filter((n) => types(n).includes("FAQPage")).length;
  if (faqs > 1) bad(file, `${faqs} FAQPage blocks (expected at most 1)`);
  if (!has("EducationalOrganization") && !has("Organization")) bad(file, "no Organization/EducationalOrganization block");
  // Brand sitelinks 2026-12-19: exactly one WebSite block, on the homepage only; never a Person node.
  const sites = nodes.filter((n) => types(n).includes("WebSite")).length;
  if (file === "index.html" ? sites !== 1 : sites > 0) bad(file, `${sites} WebSite block(s) (expected ${file === "index.html" ? "exactly 1" : "0 — homepage only"})`);
  if (has("Person")) bad(file, "Person node (no personal identity in structured data)");
  if (/"founder"\s*:/.test(raw.join(""))) bad(file, "founder property in JSON-LD");
  const isGuide = /^(guide\/.+|en\/about)\.html$/.test(file);
  if (isGuide && file !== "guide/index.html") {
    if (!has("Article")) bad(file, "guide page without Article");
    if (!has("BreadcrumbList")) bad(file, "guide page without BreadcrumbList");
  }
  if (/^(journal|articles)\/.+\.html$/.test(file) && !has("Article")) bad(file, "journal/article post without Article");
}
if (problems.length) {
  console.error(`check-jsonld-all: ${problems.length} problem(s)\n  - ${problems.slice(0, 40).join("\n  - ")}`);
  process.exit(1);
}
console.log(`check-jsonld-all: OK — ${blocksN} JSON-LD blocks on ${pagesN} pages parse; types and required fields present; no rating/review markup; sameAs = academy accounts only`);

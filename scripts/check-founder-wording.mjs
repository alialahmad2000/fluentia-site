#!/usr/bin/env node
/**
 * check-founder-wording — Ali's identity is never linked to the academy as its founder, on ANY route
 * (published or noindex/hidden: AI crawlers read noindex pages too). Complements check-jsonld-all.mjs
 * (which rejects Person nodes and `founder` properties in every dist/*.html).
 *
 *   1. dist/**\/*.html — title, meta, og:*, twitter:*, prerendered body: no founder wording.
 *   2. src/** (.js .jsx .mjs .html, not .css) — user-visible strings: no founder wording. Comment-only lines
 *      and code identifiers/ids (FOUNDER, FounderSection, id="founder", .jn-founder-*) are not text and are skipped.
 *
 * Banned: «مؤسس» / «المؤسس» / «مؤسسها» / «مؤسسه» (the person), "founder", "founded by", "co-founder".
 * Allowed (never matched): «مؤسسة» «مؤسسات» «مؤسسي» «مؤسسية» (institution), «تأسست» «تأسيس» «تأسيسي» (founded in 2021).
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// «مؤسس» as a token not followed by an Arabic letter that makes it «مؤسسة/مؤسسات/مؤسسي…»; «المؤسس» likewise.
const AR = /(?<![ء-ي])(?:ال)?مؤسس(?:ها|ه|ي الأكاديمية)?(?![ء-ي])/u;
const EN = /\bco-?founders?\b|\bfounded by\b|\bfounders?\b(?![-_A-Za-z])/i;
// src strings: only human-facing phrases (ids/classes such as id="founder" or .jn-founder-* are not text)
const EN_SRC = /\bco-?founders?\b|\bfounded by\b|\b(?:our|the|a|its|academy'?s?) founders?\b|\bfounder(?:'s| note| letter| of)\b/i;
const bad = [];
const walk = (d, ok) => (existsSync(d) ? readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === "node_modules" ? [] : walk(p, ok)) : ok(p) ? [p] : []; }) : []);
const strip = (s) => s.replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, " "); // JSON-LD is check-jsonld-all's job
// Only human-facing attributes count; ids/classes/hrefs (id="founder", jn-founder-sign) are not text.
const visible = (html) => strip(html).replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[a-zA-Z][^>]*>/g, (tag) => [...tag.matchAll(/\s(?:content|alt|title|aria-label|placeholder)="([^"]*)"/g)].map((m) => m[1]).join(" ") + " ");

for (const abs of walk(join(ROOT, "dist"), (p) => p.endsWith(".html"))) {
  const html = visible(readFileSync(abs, "utf8"));
  const m = html.match(AR) || html.match(EN);
  if (m) bad.push(`dist/${relative(join(ROOT, "dist"), abs)}: «${m[0]}»`);
}
const isComment = (l) => /^\s*(\/\/|\/\*|\*|\{\/\*)/.test(l);
for (const abs of walk(join(ROOT, "src"), (p) => /\.(jsx?|mjs|html)$/.test(p) && !/[\\/]src[\\/]tour[\\/]/.test(p))) {
  readFileSync(abs, "utf8").split("\n").forEach((line, i) => {
    if (isComment(line)) return;
    const code = line.replace(/\/\*.*?\*\//g, "").replace(/\s\/\/\s.*$/, "");
    const m = code.match(AR) || code.match(EN_SRC);
    if (m) bad.push(`src/${relative(join(ROOT, "src"), abs)}:${i + 1}: «${m[0]}»`);
  });
}
if (bad.length) { console.error(`check-founder-wording: ${bad.length} hit(s)\n  - ${bad.slice(0, 40).join("\n  - ")}`); process.exit(1); }
console.log("check-founder-wording: OK — no founder wording in dist HTML or src strings (any route)");

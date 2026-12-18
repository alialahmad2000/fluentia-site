#!/usr/bin/env node
/**
 * emails-report — word counts + structure + duplicate check for the email library (content/emails/*.md).
 *
 *   node scripts/emails-report.mjs            reads content/emails/*.md (no build needed)
 *   node scripts/emails-report.mjs --built    also checks dist/emails*.html: full content present without JS,
 *                                             JSON-LD types, no Person node
 *
 * Per page it prints: total words (all visible prose, the English emails and the Arabic translations included),
 * English-email words, Arabic-translation words, #templates (3–5), phrase-table rows (8–12), mistakes rows (4–6),
 * FAQ questions (3), and a PASS/FAIL against the quality bar (>= 700 words, structure counts above).
 *
 * Duplicates: every body line / paragraph of 8+ words is normalised and compared across ALL pages.
 *   - the same line in two :::email bodies, or two prose paragraphs   -> FAIL (exit 1)
 *   - the same line in two table rows (phrases tables)                -> WARN only (a phrase can recur)
 * Also flags a :::email body whose first 12 words equal another's (a reworded copy starts the same way).
 * Banned strings (spec «Official facts») are scanned too.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "content", "emails");
const DIST = join(ROOT, "dist");
const BANNED = /شامل الرسوم|تجربة مجانية|معتمد|ضمان|Telegram|تيليجرام|تلجرام|مؤسس|(?<![\d,.])(208|260|312)(?![\d,])|500 ريال|"@type":"Person"/;

const words = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu) || []).length;
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

const files = readdirSync(DIR).filter((f) => f.endsWith(".md") && f !== "README.md").sort();
const pages = files.map((f) => {
  const raw = readFileSync(join(DIR, f), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const body = m[2];
  const slug = (m[1].match(/^slug:\s*(.+)$/m) || [])[1].trim();
  const emails = [...body.matchAll(/^:::email\n([\s\S]*?)\n:::\s*$/gm)].map((e) => {
    const part = (k) => (e[1].match(new RegExp(`^--- ${k}\\n([\\s\\S]*?)(?=\\n--- |(?![\\s\\S]))`, "m")) || [])[1] || "";
    return { en: part("en").trim(), ar: part("ar").trim(), subject: (e[1].match(/^subject:\s*(.*)$/m) || [])[1] || "" };
  });
  const sections = body.split(/^## /m).slice(1).map((s) => ({ title: s.split("\n")[0], text: s }));
  const rows = (re) => {
    const s = sections.find((x) => re.test(x.title));
    return s ? s.text.split("\n").filter((l) => /^\|/.test(l) && !/^\|\s*:?-{2,}/.test(l)).length - 1 : 0;
  };
  const faqSec = sections.filter((x) => /^(أسئلة شائعة|الأسئلة الشائعة)/.test(x.title)).pop();
  const prose = body.replace(/^:::email\n[\s\S]*?\n:::\s*$/gm, "").replace(/^\|?[-:| ]+\|?$/gm, "");
  return {
    f, slug, raw, body, emails,
    total: words(body.replace(/^(title|use|subject):/gm, "")) ,
    enWords: emails.reduce((n, e) => n + words(e.en) + words(e.subject), 0),
    arWords: emails.reduce((n, e) => n + words(e.ar), 0),
    phrases: rows(/عبارات/), mistakes: rows(/أخطاء/), faq: faqSec ? (faqSec.text.match(/^### /gm) || []).length : 0,
    prose,
  };
});

let fail = 0;
const kind = (p) => (p.slug === "index" ? "hub" : "tpl");
console.log("slug".padEnd(28), "total  en   ar  tpl phr mis faq  result");
for (const p of pages) {
  const problems = [];
  if (kind(p) === "tpl") {
    if (p.total < 700) problems.push(`words ${p.total} < 700`);
    if (p.emails.length < 3 || p.emails.length > 5) problems.push(`templates ${p.emails.length} not 3-5`);
    if (p.phrases < 8 || p.phrases > 12) problems.push(`phrases ${p.phrases} not 8-12`);
    if (p.mistakes < 4 || p.mistakes > 6) problems.push(`mistakes ${p.mistakes} not 4-6`);
    if (p.faq !== 3) problems.push(`faq ${p.faq} != 3`);
  }
  if (BANNED.test(p.raw)) problems.push(`banned string: ${p.raw.match(BANNED)[0]}`);
  if (problems.length) fail += 1;
  console.log(p.slug.padEnd(28), String(p.total).padStart(5), String(p.enWords).padStart(4), String(p.arWords).padStart(4), String(p.emails.length).padStart(3), String(p.phrases).padStart(3), String(p.mistakes).padStart(3), String(p.faq).padStart(3), " ", problems.length ? `FAIL: ${problems.join("; ")}` : "PASS");
}

// ── duplicates across pages ──
const seen = new Map(); // normalised line -> [{slug, kind}]
const add = (text, slug, k) => {
  if (words(text) < 8) return;
  const key = norm(text);
  if (!seen.has(key)) seen.set(key, []);
  seen.get(key).push({ slug, k, text });
};
for (const p of pages) {
  for (const e of p.emails) for (const line of [...e.en.split("\n"), ...e.ar.split("\n"), e.subject]) add(line, p.slug, "email");
  for (const line of p.prose.split("\n")) {
    if (/^\|/.test(line)) { for (const c of line.split("|")) add(c, p.slug, "table"); }
    else if (line.trim() && !/^#{2,3}\s/.test(line)) add(line, p.slug, "prose");
  }
}
let dupFail = 0, dupWarn = 0;
for (const [, hits] of seen) {
  const slugs = new Set(hits.map((h) => h.slug));
  if (slugs.size < 2) continue;
  const hard = hits.some((h) => h.k !== "table");
  if (hard) { dupFail += 1; console.log(`DUPLICATE (${[...slugs].join(", ")}): ${hits[0].text.slice(0, 110)}`); }
  else { dupWarn += 1; console.log(`warn shared table row (${[...slugs].join(", ")}): ${hits[0].text.slice(0, 90)}`); }
}
const starts = new Map();
for (const p of pages) for (const e of p.emails) {
  const k = norm(e.en).split(" ").slice(0, 12).join(" ");
  if (!starts.has(k)) starts.set(k, new Set());
  starts.get(k).add(p.slug);
}
for (const [k, s] of starts) if (s.size > 1) { dupFail += 1; console.log(`DUPLICATE email opening (${[...s].join(", ")}): ${k}`); }
console.log(`duplicates: ${dupFail} hard, ${dupWarn} table warnings`);

// ── built output ──
if (process.argv.includes("--built")) {
  if (!existsSync(DIST)) { console.log("dist/ missing: run npm run build"); fail += 1; }
  else for (const p of pages) {
    const file = p.slug === "index" ? join(DIST, "emails.html") : join(DIST, "emails", `${p.slug}.html`);
    if (!existsSync(file)) { console.log(`BUILT ${p.slug}: file missing`); fail += 1; continue; }
    const html = readFileSync(file, "utf8");
    const noJs = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
    const types = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => [].concat(JSON.parse(m[1])["@type"]).join("+"));
    const text = noJs.replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ");
    const missing = p.emails.filter((e) => !html.includes(e.subject.replace(/&/g, "&amp;"))).length;
    const hasPerson = types.includes("Person") || /"@type":"Person"/.test(html);
    const canon = html.includes(`<link rel="canonical" href="https://fluentia.academy${p.slug === "index" ? "/emails" : `/emails/${p.slug}`}">`);
    const ok = !hasPerson && missing === 0 && canon;
    if (!ok) fail += 1;
    console.log(`BUILT ${p.slug.padEnd(24)} visible words(no JS) ${String(words(text)).padStart(5)}  templates in HTML ${p.emails.length - missing}/${p.emails.length}  LD: ${types.join(", ")}  Person: ${hasPerson ? "YES" : "no"}  ${ok ? "OK" : "FAIL"}`);
  }
}
if (fail || dupFail) { console.log(`\nFAILED (${fail} page problem(s), ${dupFail} duplicate(s))`); process.exit(1); }
console.log("\nOK");

#!/usr/bin/env node
// Regenerates public/data/fluentia-english-mistakes-2026-12-summary.pdf (2 pages, A4) from
// scripts/seo/mistakes-summary.template.html + public/data/fluentia-english-mistakes-2026-12.json.
//   node scripts/seo/mistakes-summary-pdf.mjs
// Needs Playwright (not a project dependency): `npm i --no-save playwright`, or point PLAYWRIGHT_MODULE at an install:
//   PLAYWRIGHT_MODULE=/path/to/node_modules/playwright-core node scripts/seo/mistakes-summary-pdf.mjs
// Numbers come only from the published JSON; the example sentences are the ones on the page (mistakes-page-table.mjs).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const d = JSON.parse(readFileSync(join(ROOT, "public/data/fluentia-english-mistakes-2026-12.json"), "utf8"));
const o = d.overview[0];
const total = o.occurrences;
const nf = (n) => n.toLocaleString("en-US");
const pct = (n) => (100 * n / total).toFixed(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const FAMILY = { grammar: "القواعد (Grammar)", vocabulary: "المفردات (Vocabulary)", mechanics: "الإملاء والترقيم والحروف الكبيرة", delivery: "أداء الكلام (تردد وجمل غير مكتملة)" };
const EX = {
  "word-choice": ["I need to raise my English.", "I need to improve my English."],
  "sentence-structure": ["Is very important to practice every day.", "It is very important to practice every day."],
  "spelling": ["I will recieve the file.", "I will receive the file."],
  "preposition-choice": ["I am interested on this course.", "I am interested in this course."],
  "punctuation": ["I work in Riyadh I live in Jeddah.", "I work in Riyadh, but I live in Jeddah."],
  "article-missing": ["I have meeting tomorrow.", "I have a meeting tomorrow."],
  "subject-verb-agreement": ["My manager don't like late reports.", "My manager doesn't like late reports."],
  "verb-tense-past": ["Yesterday I go to the office early.", "Yesterday I went to the office early."],
};
const longDate = (iso) => { const [y, m, dd] = iso.split("-").map(Number); return `${dd} ${["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"][m - 1]} ${y}`; };
const bar = (label, v, max, text) => `<li><span class="l">${esc(label)}</span><span class="t"><span class="f" style="width:${(100 * v / max).toFixed(1)}%"></span></span><span class="v" dir="ltr">${text}</span></li>`;
const fam = d.by_family;
const top = d.by_rule.slice(0, 10);
const UPDATED = "17 ديسمبر 2026";
const subs = {
  UPDATED, TOTAL: nf(total), STUDENTS: o.students, ATTEMPTS: o.attempts, RULES: o.rules_seen,
  FAMILY_BARS: fam.map((f) => bar(FAMILY[f.family], f.occurrences, fam[0].occurrences, `${pct(f.occurrences)}% (${nf(f.occurrences)})`)).join(""),
  TOP_BARS: top.map((r) => bar(`${r.label_ar} (${r.label_en})`, r.occurrences, top[0].occurrences, `${pct(r.occurrences)}% (${r.occurrences})`)).join(""),
  WRITING: nf(d.by_skill.find((s) => s.skill === "writing").occurrences), SPEAKING: nf(d.by_skill.find((s) => s.skill === "speaking").occurrences),
  TOP10: pct(top.reduce((a, r) => a + r.occurrences, 0)),
  EXAMPLE_ROWS: d.by_rule.filter((r) => EX[r.rule_key]).map((r) => `<tr><td>${esc(r.label_ar)}</td><td class="en">${esc(EX[r.rule_key][0])}</td><td class="en">${esc(EX[r.rule_key][1])}</td></tr>`).join(""),
  FIRST: longDate(o.first_date), LAST: longDate(o.last_date), RAN: longDate(d.ran_at),
  FONT_ARABIC: pathToFileURL(join(ROOT, "public/fonts/readex-pro-v27-arabic.woff2")).href,
  FONT_LATIN: pathToFileURL(join(ROOT, "public/fonts/readex-pro-v27-latin.woff2")).href,
};
let html = readFileSync(join(ROOT, "scripts/seo/mistakes-summary.template.html"), "utf8");
html = html.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in subs)) throw new Error("template placeholder without value: " + k); return String(subs[k]); });
const tmp = join(process.env.TMPDIR || "/tmp", "mistakes-summary.html");
writeFileSync(tmp, html);
const pw = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(join(process.env.PLAYWRIGHT_MODULE, "index.mjs")).href : "playwright");
const chromium = (pw.chromium || pw.default.chromium);
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage();
await page.goto(pathToFileURL(tmp).href);
await page.evaluate(() => document.fonts.ready);
const out = join(ROOT, "public/data/fluentia-english-mistakes-2026-12-summary.pdf");
await page.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log("wrote", out);

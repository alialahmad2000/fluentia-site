#!/usr/bin/env node
// Prints the markdown table for content/guide/saudi-english-mistakes-data.md from docs/seo/data/saudi-mistakes.json
import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(new URL("../../docs/seo/data/saudi-mistakes.json", import.meta.url)));
const total = d.overview[0].occurrences, S = d.overview[0].students;
const ex = {
  "word-choice": ["I need to raise my English.", "I need to improve my English."],
  "sentence-structure": ["Is very important to practice every day.", "It is very important to practice every day."],
  "spelling": ["I will recieve the file.", "I will receive the file."],
  "preposition-choice": ["I am interested on this course.", "I am interested in this course."],
  "punctuation": ["I work in Riyadh I live in Jeddah.", "I work in Riyadh, but I live in Jeddah."],
  "article-missing": ["I have meeting tomorrow.", "I have a meeting tomorrow."],
  "subject-verb-agreement": ["My manager don't like late reports.", "My manager doesn't like late reports."],
  "verb-tense-past": ["Yesterday I go to the office early.", "Yesterday I went to the office early."],
  "plural-form": ["I have two brother.", "I have two brothers."],
  "verb-tense-present": ["She is work in a bank.", "She works in a bank."],
  "collocation": ["I did a mistake in the report.", "I made a mistake in the report."],
  "missing-word": ["I want go home now.", "I want to go home now."],
  "gerund-vs-infinitive": ["I enjoy to read at night.", "I enjoy reading at night."],
  "pronoun-error": ["Me and my friend went to the gym.", "My friend and I went to the gym."],
  "word-form": ["The movie was bored.", "The movie was boring."],
  "word-order": ["I always am late on Sundays.", "I am always late on Sundays."],
  "capitalisation": ["i work in riyadh on monday.", "I work in Riyadh on Monday."],
  "extra-word": ["We discussed about the plan.", "We discussed the plan."],
  "verb-form-after-modal": ["She can speaks English well.", "She can speak English well."],
  "article-unnecessary": ["The life is expensive.", "Life is expensive."],
};
const pct = (n, t, dp = 1) => (100 * n / t).toFixed(dp);
const rows = d.by_rule.slice(0, 20).map((r, i) => {
  const e = ex[r.rule_key]; if (!e) throw new Error("no example " + r.rule_key);
  return `| ${i + 1} | ${r.label_ar} (${r.label_en}) | ${r.occurrences} | ${pct(r.occurrences, total)}% | ${pct(r.students, S, 0)}% | ${e[0]} ← ${e[1]} |`;
});
console.log(["| # | نوع الخطأ | مرات الرصد | حصته من الكل | نسبة المتعلّمين الذين ظهر عندهم | مثال عام: الخطأ ← الصواب |", "|---|---|---|---|---|---|", ...rows].join("\n"));

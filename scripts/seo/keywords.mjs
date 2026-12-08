// Free keyword research: Google autocomplete (hl=ar, gl=sa) for seed terms x expansions.
// Polite: sequential, 350 ms between requests. Output: docs/seo/audit-2026-12/keywords-raw.json
// Usage: node scripts/seo/keywords.mjs [--quick]
import { writeFileSync, mkdirSync } from "node:fs";
import { sleep } from "./lib.mjs";

const SEEDS = ["دورة انجليزي", "كورس انجليزي", "معهد انجليزي", "تعلم انجليزي", "انجليزي للموظفين", "انجليزي للعمل",
  "مدرس انجليزي خصوصي", "ايلتس", "محادثة انجليزي", "انجليزي من الصفر", "اختبار تحديد مستوى انجليزي",
  "اكاديمية انجليزي", "اسعار دورات انجليزي", "افضل منصة انجليزي"];
const WORDS = ["كيف", "وش", "هل", "افضل", "سعر", "اسعار", "اونلاين", "عن بعد", "السعودية", "الرياض", "جدة", "الدمام", "الخبر",
  "المدينة", "مكة", "للكبار", "للمبتدئين", "مجانا", "معتمدة", "خصوصي", "مقابل", "او"];
const LETTERS = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي".split("");
const quick = process.argv.includes("--quick");

const queries = new Map(); // query -> seed
for (const s of SEEDS) {
  queries.set(s, s);
  for (const w of WORDS) { queries.set(`${s} ${w}`, s); if (!quick) queries.set(`${w} ${s}`, s); }
  if (!quick) for (const l of LETTERS) queries.set(`${s} ${l}`, s);
}
const extra = ["Fluentia Academy", "أكاديمية طلاقة", "fluentia", "preply", "preply السعودية", "berlitz السعودية", "ef english السعودية",
  "passion english academy", "انجليزي passion", "ابلكيشن تعلم انجليزي", "تعلم انجليزي من الصفر خطوة بخطوة"];
for (const e of extra) queries.set(e, "brand/competitor");

const out = {}; let n = 0, fails = 0;
for (const [q, seed] of queries) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=ar&gl=sa&q=${encodeURIComponent(q)}`;
  try {
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (research script)" } });
    const j = await r.json();
    out[q] = { seed, s: j[1] || [] };
  } catch (e) { fails++; out[q] = { seed, s: [], err: String(e.message) }; }
  if (++n % 50 === 0) console.error(`${n}/${queries.size} fails=${fails}`);
  await sleep(350);
}
mkdirSync("docs/seo/audit-2026-12", { recursive: true });
writeFileSync("docs/seo/audit-2026-12/keywords-raw.json", JSON.stringify({ date: new Date().toISOString().slice(0, 10), out }, null, 1));
console.error(`done ${n} queries, ${fails} failed`);

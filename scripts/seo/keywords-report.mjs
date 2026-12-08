// Clusters the raw autocomplete suggestions (keywords-raw.json) by topic + intent and prints counts and examples.
// Usage: node scripts/seo/keywords-report.mjs > docs/seo/audit-2026-12/keywords-clusters.txt
import { readFileSync } from "node:fs";
const { out } = JSON.parse(readFileSync("docs/seo/audit-2026-12/keywords-raw.json", "utf8"));
const freq = new Map(); // suggestion -> how many distinct queries produced it
for (const [q, v] of Object.entries(out)) for (const s of v.s) freq.set(s, (freq.get(s) || 0) + 1);
const norm = (s) => s.replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();
const CLUSTERS = [
  ["brand", /طلاقه|fluentia|فلونتيا/],
  ["competitor: preply/cambly/others", /preply|cambly|بريبلي|berlitz|بيرلتز|ef |passion|شغف/],
  ["prices", /سعر|اسعار|تكلف|كم تكلف|بكم|رسوم/],
  ["ielts", /ايلتس|ielts|آيلتس/],
  ["step/stepup/toefl", /ستيب|step|توفل|toefl/],
  ["level test", /تحديد مستوي|اختبار مستوي|اختبار تحديد|level test/],
  ["work / employees / jobs", /للموظفين|للعمل|وظيف|مقابله|شغل|الشركات|ايميل|اجتماع/],
  ["private tutor", /خصوصي|مدرس|معلم|مدرسه|مدرب/],
  ["conversation", /محادثه|كلام|تكلم|speaking|ثقه/],
  ["from zero / beginners", /من الصفر|للمبتدئين|مبتدئ|تاسيس|اساسيات/],
  ["city", /الرياض|جده|الدمام|الخبر|المدينه|مكه|الطائف|ابها|تبوك|القصيم|بريده|جازان|حائل/],
  ["free / apps / youtube", /مجان|تطبيق|يوتيوب|ابلكيشن|app|duolingo|دولينجو/],
  ["institute / course / academy / platform", /معهد|دوره|كورس|اكاديميه|منصه|مركز|افضل|احسن/],
  ["how / informational", /^(كيف|وش|ايش|هل|ما |لماذا|ليش|كم)|طريقه|خطوات|نصائح/],
];
const rows = new Map(CLUSTERS.map(([n]) => [n, []]));
rows.set("other", []);
for (const [s, f] of freq) {
  const n = norm(s);
  const hit = CLUSTERS.find(([, re]) => re.test(n));
  rows.get(hit ? hit[0] : "other").push([s, f]);
}
console.log(`unique suggestions: ${freq.size}, queries: ${Object.keys(out).length}`);
for (const [name, list] of rows) {
  list.sort((a, b) => b[1] - a[1]);
  console.log(`\n## ${name} (${list.length})`);
  for (const [s, f] of list.slice(0, 18)) console.log(`${f}\t${s}`);
}

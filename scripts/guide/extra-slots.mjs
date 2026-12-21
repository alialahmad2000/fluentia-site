// Big update, Phase 5b: slots for the new SEO pages.
//   {{cta_ielts}} {{cta_work}}        two checkout buttons to the private packages (same URLs as the /prices cards)
//   {{mistakes_family}} {{mistakes_top}}   flat HTML bar charts for /guide/saudi-english-mistakes-data,
//                                     read from public/data/fluentia-english-mistakes-2026-12.json (the published aggregates)
// Charts: plain HTML bars (solid gold on a solid navy track). The value is always printed as text, so nothing
// depends on colour. No gradient, glow, blur or shadow.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const MISTAKES_JSON = join(ROOT, "public", "data", "fluentia-english-mistakes-2026-12.json");
export const MISTAKES_PDF = "/data/fluentia-english-mistakes-2026-12-summary.pdf";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const FAMILY_AR = { grammar: "القواعد (Grammar)", vocabulary: "المفردات (Vocabulary)", mechanics: "الإملاء والترقيم والحروف الكبيرة (Mechanics)", delivery: "أداء الكلام: تردد وجمل غير مكتملة (Delivery)" };

export const isExtraSlot = (n) => /^(cta_ielts|cta_work|mistakes_family|mistakes_top|mistakes_pdf)$/.test(n);

const data = () => JSON.parse(readFileSync(MISTAKES_JSON, "utf8"));
const pct = (n, t) => (100 * n / t).toFixed(1);

function bars(rows, label, max) {
  return `<ul class="bars" aria-label="${esc(label)}">${rows
    .map((r) => `<li><span class="bars-l">${esc(r.label)}</span><span class="bars-t" aria-hidden="true"><span class="bars-f" style="width:${(100 * r.value / max).toFixed(1)}%"></span></span><span class="bars-v" dir="ltr">${esc(r.text)}</span></li>`)
    .join("")}</ul>`;
}

export function chartRows(name) {
  const d = data();
  const total = d.overview[0].occurrences;
  if (name === "mistakes_family") {
    return d.by_family.map((f) => ({ label: FAMILY_AR[f.family], value: f.occurrences, text: `${pct(f.occurrences, total)}% (${f.occurrences.toLocaleString("en-US")})` }));
  }
  return d.by_rule.slice(0, 10).map((r) => ({ label: `${r.label_ar} (${r.label_en})`, value: r.occurrences, text: `${pct(r.occurrences, total)}% (${r.occurrences})` }));
}

export function extraSlotHtml(name) {
  if (name === "cta_ielts" || name === "cta_work") {
    const src = name === "cta_ielts" ? "guide_ielts_prep" : "guide_work_english";
    return `<div class="cta-row slot-cta"><a class="btn" href="/checkout/intensive?src=${src}" data-cta="buy_intensive">ابدأ التدريب الفردي المكثّف</a><a class="btn btn--ghost" href="/checkout/private?src=${src}" data-cta="buy_private">ابدأ التدريب الفردي</a></div>`;
  }
  if (name === "mistakes_pdf") {
    return `<p class="pdf-dl"><a class="btn btn--ghost" href="${MISTAKES_PDF}" download>تحميل الملخص بصيغة PDF (صفحتان)</a></p>`;
  }
  const rows = chartRows(name);
  const max = Math.max(...rows.map((r) => r.value));
  const cap = name === "mistakes_family" ? "الأخطاء حسب الفئة: حصة كل فئة من 1,531 حالة" : "أكثر 10 أخطاء: حصة كل خطأ من 1,531 حالة";
  return `<figure class="chart"><figcaption>${cap}</figcaption>${bars(rows, cap, max)}<p class="chart-n">المصدر: سجل التصحيح في منصّة طلاقة، 33 متعلّماً، من 4 أبريل إلى 5 ديسمبر 2026. عيّنة من متعلّمي طلاقة فقط، وليست تمثيلاً لكل السعوديين.</p></figure>`;
}

export function extraSlotMd(name) {
  if (name === "cta_ielts" || name === "cta_work") return `- ابدأ التدريب الفردي المكثّف: https://fluentia.academy/checkout/intensive\n- ابدأ التدريب الفردي: https://fluentia.academy/checkout/private`;
  if (name === "mistakes_pdf") return `ملخص PDF: https://fluentia.academy${MISTAKES_PDF}`;
  return chartRows(name).map((r) => `- ${r.label}: ${r.text}`).join("\n");
}

export const extraCss = `
.slot-cta{display:flex;flex-wrap:wrap;gap:12px;margin:22px 0}
.pdf-dl{margin:16px 0}
.chart{margin:20px 0;padding:18px;border:1px solid var(--line-2);border-radius:14px;background:var(--panel)}
.chart figcaption{font-weight:700;font-size:16px;color:var(--text);margin-bottom:12px}
.bars{list-style:none;display:flex;flex-direction:column;gap:12px}
.bars li{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"l v" "t t";gap:4px 12px;align-items:baseline}
.bars-l{grid-area:l;font-size:15px;line-height:1.7;color:var(--text)}
.bars-v{grid-area:v;text-align:end;font-size:15px;font-weight:700;color:var(--gold);white-space:nowrap}
.bars-t{grid-area:t;display:block;height:12px;border-radius:6px;background:var(--ground-2);border:1px solid var(--line-2);overflow:hidden}
.bars-f{display:block;height:100%;background:var(--gold)}
.chart-n{margin-top:14px;font-size:13.5px;line-height:1.9;color:var(--text-3)}
@media (min-width:720px){.bars li{grid-template-columns:minmax(0,22rem) minmax(0,1fr) auto;grid-template-areas:"l t v";align-items:center}}
`;

// Free score tools (/tools, /tools/step-to-ielts, /tools/ielts-band-calculator): the server-rendered parts.
// Every number comes from src/content/scoreTools.js (the ONE data module the tables, the per-score paragraphs, the
// calculators, the tests, the FAQ and llms.txt all read). The calculators are progressive enhancement: the forms are
// `hidden` until src/score-tools/client.js un-hides them; the tables and paragraphs are plain HTML.
//
//   {{tools_step_calc}} {{tools_step_tables}} {{tools_step_scores}}
//   {{tools_ielts_overall}} {{tools_ielts_raw}} {{tools_ielts_need}} {{tools_raw_table}} {{tools_criteria}} {{tools_req_table}}
//   {{tools_hub_cards}}  {{tools_cta}}
import { soon } from "../../src/programs-block/block.js";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ANCHORS, FACTS, BC_EXAMPLES, BC_URL, IDP, KAU, KKU, KSU, RAW_KINDS, REVIEWED_AR, SEU, UQU,
  fmtAvg, fmtBand, overallBand, stepParagraph, stepParts,
} from "../../src/content/scoreTools.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const isToolsSlot = (n) => /^tools_[a-z_]+$/.test(n);
const ltr = (s) => `<bdi dir="ltr">${esc(s)}</bdi>`;
const rng = (a, b) => (a === b ? String(a) : `${a}–${b}`);

// only a number / band / range is a number cell (bold, one line); a sentence wraps like any other text
const NUM_ONLY = /^[\d.,–\-\/\s%<>≥≤+]+$/;
const isNum = (c) => NUM_ONLY.test(String(c).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">"));

const table = (head, rows, { fit = true, four = false, label = "جدول" } = {}) =>
  `<div class="il-table${fit ? ` il-table--fit${four ? " il-table--four" : ""}` : " il-table--stack"}" tabindex="0" role="region" aria-label="${esc(label)}"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td${isNum(c) ? ' class="is-num"' : ""}${fit ? "" : ` data-label="${esc(head[i].replace(/<[^>]+>/g, ""))}"`}>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;

const source = (u, text) =>
  `<p class="st-src">${text ? `${text} ` : ""}المصدر: <a href="${esc(u.url)}" target="_blank" rel="noopener">المصدر الرسمي (صفحة الجامعة)</a> · آخر مراجعة: ${esc(u.reviewed)}</p>`;

// ── STEP → IELTS ─────────────────────────────────────────────────────────────

function stepCalc() {
  return `<div class="st-tool" data-st-tool="step" hidden>
  <form class="st-form" data-st-form novalidate>
    <div class="st-modes" role="group" aria-label="اتجاه التحويل">
      <button type="button" class="st-mode" data-st-mode="step" aria-pressed="true">عندي درجة ستيب</button>
      <button type="button" class="st-mode" data-st-mode="ielts" aria-pressed="false">عندي آيلتس وأبغى أعرف كم يعادل ستيب</button>
    </div>
    <label class="st-label" for="st-step-in" data-st-label>درجتك في ستيب (0–100)</label>
    <input class="st-input" id="st-step-in" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr" data-st-input aria-describedby="st-step-hint">
    <p class="st-hint" id="st-step-hint" data-st-hint>اكتب الدرجة كما تظهر في شهادتك. تقبل الأداة الأرقام العربية والإنجليزية.</p>
  </form>
  <div class="st-out" aria-live="polite" data-st-out></div>
</div>
<noscript><p class="st-nojs">الحاسبة تحتاج JavaScript. الجداول الكاملة وفقرات الدرجات في الأسفل تعمل بدونها.</p></noscript>`;
}

function stepTables() {
  const ksu = `<h3 id="tbl-ksu">${esc(KSU.name)}: ${esc(KSU.scope)}</h3>
<p class="st-scope">جدول «اختبارات اللغة الإنجليزية ودرجاتها المعادلة». عمود الآيلتس في الجدول هو آيلتس الأكاديمي (Academic). الجدول يحدد حداً أدنى لكل صف، فيُحسب لك أعلى صف يكون حدّه الأدنى أقل من درجتك أو يساويها. صلاحية الدرجة بحسب الصفحة: ستيب ${KSU.validity.step} سنوات، وآيلتس وتوفل سنتان من تاريخ الاختبار.</p>
${table(
  ["ستيب (الحد الأدنى)", "آيلتس Academic", "TOEFL iBT", "TOEFL PBT"],
  KSU.rows.map((r) => [ltr(r.step), ltr(fmtBand(r.ielts)), ltr(r.ibt), ltr(r.pbt)]),
  { four: true, label: "جدول جامعة الملك سعود للدراسات العليا" },
)}
${source(KSU)}`;
  const kau = `<h3 id="tbl-kau">${esc(KAU.name)}: ${esc(KAU.scope)}</h3>
<p class="st-scope">الشرط في صفحة الجامعة ينطبق على برامج الدراسات العليا التنفيذية (المتخصصة والمدفوعة) فقط. ${esc(KAU.notes[0])}، و${esc(KAU.notes[1])}. صلاحية الدرجة بحسب الصفحة: ستيب ${KAU.validity.step} سنوات، وآيلتس وتوفل سنتان.</p>
${table(
  ["ستيب (مجال)", "آيلتس", "TOEFL iBT (مجال)"],
  KAU.rows.map((r) => [ltr(rng(r.from, r.to)), ltr(fmtBand(r.ielts)), ltr(rng(r.ibtFrom, r.ibtTo))]),
  { label: "جدول جامعة الملك عبدالعزيز للبرامج التنفيذية" },
)}
${source(KAU)}`;
  const thr = `<h3 id="tbl-others">شروط جامعات أخرى: حد واحد لا جدول</h3>
<p class="st-scope">هذه الجامعات لا تنشر جدول معادلة كاملاً في الصفحات المذكورة. تنشر حداً أدنى لكل اختبار، ونطاق كل حد مختلف، فلا تقرأها كأنها «ستيب يساوي آيلتس».</p>
${table(
  ["الجامعة والنطاق", "ستيب", "آيلتس", "ما تقوله الصفحة"],
  [
    [`${esc(UQU.name)}<br><small>${esc(UQU.scope)}</small>`, ltr(UQU.step), ltr(fmtBand(UQU.ielts)), `حد أدنى لكل اختبار (TOEFL iBT ${UQU.ibt}، TOEFL PBT ${UQU.pbt})، والدرجة خلال آخر ${UQU.years} سنوات، وقد تطلب الكليات أعلى منه`],
    [`${esc(SEU.name)}<br><small>${esc(SEU.scope)}</small>`, ltr(SEU.step), ltr(fmtBand(SEU.ielts)), `ستيب ${SEU.step} أو آيلتس ${fmtBand(SEU.ielts)} لمعادلة مقرر الإنجليزي، وهذا ليس شرط قبول. ألا يزيد عمر الاختبار على سنتين عند بداية العام الدراسي`],
    [`${esc(KKU.name)}<br><small>${esc(KKU.scope)}</small>`, ltr(KKU.step), ltr(fmtBand(KKU.ielts)), `شرط هذا البرنامج وحده: أحد الاختبارين، ولا ينطبق على بقية برامج الجامعة`],
  ],
  { fit: false, label: "حدود جامعة أم القرى والسعودية الإلكترونية وجامعة الملك خالد" },
)}
<ul class="st-srclist">
  <li>${esc(UQU.name)}: <a href="${esc(UQU.url)}" target="_blank" rel="noopener">المصدر الرسمي (صفحة الجامعة)</a> · آخر مراجعة: ${esc(UQU.reviewed)}</li>
  <li>${esc(SEU.name)}: <a href="${esc(SEU.url)}" target="_blank" rel="noopener">المصدر الرسمي (صفحة الجامعة)</a> · آخر مراجعة: ${esc(SEU.reviewed)}</li>
  <li>${esc(KKU.name)}: <a href="${esc(KKU.url)}" target="_blank" rel="noopener">المصدر الرسمي (صفحة الجامعة)</a> · آخر مراجعة: ${esc(KKU.reviewed)}</li>
</ul>`;
  return `${ksu}\n${kau}\n${thr}`;
}

// bold the university and, in the single thresholds, the answer (تحقق / لا تحقق)
const UNI = /(ل?جامعة الملك سعود|ل?جامعة الملك عبدالعزيز|ل?جامعة أم القرى|الجامعة السعودية الإلكترونية|جامعة الملك خالد)/;
const mark = (text) => esc(text).replace(UNI, "<strong>$1</strong>").replace(/^(و?)(لا تحقق|تحقق)/, (_, w, a) => `${w}<strong class="${a === "تحقق" ? "st-yes" : "st-no"}">${a}</strong>`);

function stepScores() {
  return `<div class="st-scores">${ANCHORS.map((s) => {
    const p = stepParts(s);
    return `<section class="st-score" id="step-${s}" aria-labelledby="step-${s}-h"><h3 id="step-${s}-h">درجة ${s} في ستيب</h3><ul>${p.tables.map((t) => `<li>${mark(t)}</li>`).join("")}<li>${esc(p.othersLead)}<ul>${p.others.map((t) => `<li>${mark(t)}</li>`).join("")}</ul></li></ul><p class="st-score-note">${esc(p.note)}</p></section>`;
  }).join("")}</div>`;
}

// ── IELTS ────────────────────────────────────────────────────────────────────

const bandOptions = (from = 0) => {
  const o = ['<option value="">اختر</option>'];
  for (let h = 18; h >= from; h -= 1) o.push(`<option value="${h / 2}">${fmtBand(h)}</option>`);
  return o.join("");
};
const selectField = (id, label, extra = "") =>
  `<div class="st-field"><label class="st-label" for="${id}">${label}</label><select class="st-select" id="${id}" dir="ltr" ${extra}>${bandOptions()}</select></div>`;
const NOJS = `<noscript><p class="st-nojs">الحاسبة تحتاج JavaScript. القواعد والجداول في الأسفل تعمل بدونها.</p></noscript>`;

function ieltsOverall() {
  const ex = BC_EXAMPLES[0];
  const bands = ex.bands.map(fmtBand).join(" + ");
  return `<div class="st-tool" data-st-tool="overall" hidden>
  <form class="st-form" data-st-form novalidate>
    <div class="st-grid">
      ${selectField("st-o-l", "الاستماع (Listening)", "data-st-o")}
      ${selectField("st-o-r", "القراءة (Reading)", "data-st-o")}
      ${selectField("st-o-w", "الكتابة (Writing)", "data-st-o")}
      ${selectField("st-o-s", "المحادثة (Speaking)", "data-st-o")}
    </div>
    <p class="st-hint">مثال: ${ltr(bands)} يعطي متوسطاً ${ltr(fmtAvg(ex.bands.reduce((a, b) => a + b, 0)))} ثم ${ltr(fmtBand(ex.overall))}.</p>
  </form>
  <div class="st-out" aria-live="polite" data-st-out></div>
</div>
${NOJS}`;
}

function ieltsRaw() {
  return `<div class="st-tool" data-st-tool="raw" hidden>
  <form class="st-form" data-st-form novalidate>
    <div class="st-grid">
      <div class="st-field"><label class="st-label" for="st-r-kind">القسم</label><select class="st-select" id="st-r-kind" data-st-kind>${RAW_KINDS.map((k) => `<option value="${k.id}">${esc(k.label)}</option>`).join("")}</select></div>
      <div class="st-field"><label class="st-label" for="st-r-in">عدد الإجابات الصحيحة (0–40)</label><input class="st-input" id="st-r-in" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" dir="ltr" data-st-input></div>
    </div>
    <p class="st-hint">النتيجة تقريبية حسب جدول IDP؛ تختلف قليلاً من نسخة لأخرى.</p>
  </form>
  <div class="st-out" aria-live="polite" data-st-out></div>
</div>
${NOJS}`;
}

function ieltsNeed() {
  const target = ['<option value="">اختر</option>'];
  for (let h = 18; h >= 2; h -= 1) target.push(`<option value="${h / 2}">${fmtBand(h)}</option>`);
  return `<div class="st-tool" data-st-tool="need" hidden>
  <form class="st-form" data-st-form novalidate>
    <div class="st-field"><label class="st-label" for="st-n-t">الدرجة الكلية التي تبغاها</label><select class="st-select" id="st-n-t" dir="ltr" data-st-target>${target.join("")}</select></div>
    <p class="st-sub">درجاتك في ثلاث مهارات:</p>
    <div class="st-grid st-grid--3">
      ${selectField("st-n-1", "المهارة الأولى", "data-st-n")}
      ${selectField("st-n-2", "المهارة الثانية", "data-st-n")}
      ${selectField("st-n-3", "المهارة الثالثة", "data-st-n")}
    </div>
  </form>
  <div class="st-out" aria-live="polite" data-st-out></div>
</div>
${NOJS}`;
}

/** The two IDP lists merged into one table: one row per run of raw scores with the same (listening, academic, general) triple. */
export function mergedRaw() {
  const band = (kind, raw) => {
    const r = IDP[kind].find(([lo, hi]) => raw >= lo && raw <= hi);
    return r ? r[2] : null;
  };
  const rows = [];
  for (let raw = 40; raw >= 11; raw -= 1) {
    const t = [band("listening", raw), band("academic", raw), band("general", raw)];
    const last = rows[rows.length - 1];
    if (last && last.t.every((x, i) => x === t[i])) last.lo = raw;
    else rows.push({ hi: raw, lo: raw, t });
  }
  return rows;
}

function rawTable() {
  const cell = (h) => (h === null ? "أقل من 4" : ltr(fmtBand(h)));
  return `${table(
    ["الإجابات الصحيحة من 40", "الاستماع", "القراءة الأكاديمية", "القراءة العامة"],
    mergedRaw().map((r) => [ltr(rng(r.lo, r.hi)), cell(r.t[0]), cell(r.t[1]), cell(r.t[2])]),
    { four: true, label: "تحويل الإجابات الصحيحة إلى Band" },
  )}
<p class="st-src">المصدر: <a href="${esc(IDP.url)}" target="_blank" rel="noopener">IDP IELTS: How is IELTS marked?</a> · آخر مراجعة: ${esc(IDP.reviewed)}. الأرقام تقريبية، وتختلف قليلاً بين نسخ الاختبار.</p>
<p>أقل من ${IDP.listening[IDP.listening.length - 1][0]} إجابة في الاستماع والقراءة الأكاديمية (وأقل من ${IDP.general[IDP.general.length - 1][0]} في القراءة العامة): الدرجة أقل من 4، والجدول لا يفصّل هذا النطاق.</p>`;
}

function criteria() {
  return `<h3>الكتابة (Writing)</h3>
<ul>
  <li>إنجاز المهمة أو الاستجابة لها: <bdi dir="ltr">Task Achievement / Task Response</bdi></li>
  <li>الترابط والتماسك: <bdi dir="ltr">Coherence and Cohesion</bdi></li>
  <li>المفردات: <bdi dir="ltr">Lexical Resource</bdi></li>
  <li>تنوّع القواعد ودقتها: <bdi dir="ltr">Grammatical Range and Accuracy</bdi></li>
</ul>
<h3>المحادثة (Speaking)</h3>
<ul>
  <li>الطلاقة والترابط: <bdi dir="ltr">Fluency and Coherence</bdi></li>
  <li>المفردات: <bdi dir="ltr">Lexical Resource</bdi></li>
  <li>تنوّع القواعد ودقتها: <bdi dir="ltr">Grammatical Range and Accuracy</bdi></li>
  <li>النطق: <bdi dir="ltr">Pronunciation</bdi></li>
</ul>
<p class="st-src">المصدر: <a href="${esc(IDP.url)}" target="_blank" rel="noopener">IDP IELTS: How is IELTS marked?</a> · آخر مراجعة: ${esc(IDP.reviewed)}.</p>`;
}

function rulesExamples() {
  return `<div class="il-table il-table--fit" tabindex="0" role="region" aria-label="أمثلة رسمية على التقريب"><table><thead><tr><th scope="col">الاستماع / القراءة / الكتابة / المحادثة</th><th scope="col">المتوسط</th><th scope="col">الدرجة الكلية</th></tr></thead><tbody>${BC_EXAMPLES.map((e) => {
    const sum = e.bands.reduce((a, b) => a + b, 0);
    const res = overallBand(e.bands);
    return `<tr><th scope="row">${ltr(e.bands.map(fmtBand).join(" / "))}</th><td class="is-num">${ltr(fmtAvg(sum))}</td><td class="is-num">${ltr(res.overallText)}</td></tr>`;
  }).join("")}</tbody></table></div>
<p class="st-src">المصدر: <a href="${esc(BC_URL)}" target="_blank" rel="noopener">British Council: How is IELTS assessed?</a> · آخر مراجعة: ${esc(REVIEWED_AR)}.</p>`;
}

function reqTable() {
  return table(
    ["الجهة", "ما تتحقق منه في شرطها", "اقرأ أكثر"],
    [
      ["الجامعات السعودية", "الدرجة الكلية، وهل تشترط حداً أدنى لكل مهارة", '<a href="/guide/ielts-requirements-saudi-universities">شروط الآيلتس في الجامعات السعودية</a>'],
      ["أي جهة تطلب الآيلتس", "نوع الاختبار المطلوب: Academic أو General Training", '<a href="/guide/ielts-academic-vs-general">الفرق بين Academic وGeneral</a>'],
      ["قبل حجز الاختبار", "الرسوم وطريقة الحجز عند جهة الاختبار", '<a href="/guide/ielts-test-fee-saudi">رسوم اختبار الآيلتس في السعودية</a>'],
    ],
    { fit: false, label: "أمثلة على ما تتحقق منه" },
  );
}

// ── hub + CTA ────────────────────────────────────────────────────────────────

// a card may point at another host (the stories tool lives in the app)
const absolute = (href) => (href.startsWith("/") ? `https://fluentia.academy${href}` : href);

export const TOOL_CARDS = [
  { href: "/tools/step-to-ielts", title: "تحويل ستيب إلى آيلتس", text: "جداول جامعة الملك سعود وجامعة الملك عبدالعزيز وجامعات أخرى في مكان واحد، مع حاسبة تعطيك نتيجة كل جامعة." },
  { href: "/tools/ielts-band-calculator", title: "حاسبة درجة الآيلتس", text: "الدرجة الكلية من المهارات الأربع، وتحويل الإجابات الصحيحة إلى Band، وكم تحتاج في المهارة الأخيرة." },
  { href: "/tools/cv", title: "سيرة ذاتية بالانجليزي", text: "خانات بشرح عربي وجمل جاهزة لمجالك، وتنزّل سيرتك PDF أو تنسخها كنص." },
  { href: "/level-test", title: "اختبار تحديد المستوى", text: "اختبار تكيّفي مجاني يعطيك مستواك على مقياس CEFR في قرابة 15 دقيقة." },
  { href: "/verbs", title: "الأفعال الشاذة", text: "جدول الأفعال الشاذة في الإنجليزية مع النطق." },
  { href: "/emails", title: "مكتبة إيميلات العمل", text: "نماذج إيميلات عمل جاهزة بالإنجليزية مع شرحها بالعربي." },
  { href: "https://app.fluentia.academy/free/stories", title: "قصص طلاقة الإنجليزية", text: "قصص إنجليزية كاملة ومجانية: نكتب كل جملة ثم نسجّلها بصوتنا. بدون حساب." },
];

function hubCards(helpers) {
  return helpers.linkCards(TOOL_CARDS.map((c) => ({ ...c, cta: "tools_hub_card" })), { label: "أدوات مجانية" });
}

export function toolsCtaHtml(from) {
  const src = `tools_${from}`;
  return `<section class="il-cta il-navy st-cta" aria-labelledby="st-cta-h">
  <h2 class="il-h2" id="st-cta-h">تحتاج ترفع درجتك في الآيلتس؟</h2>
  <p>التدريب الفردي في طلاقة يشمل تحضير الآيلتس مع مدرب سعودي يشرح بالعربي.</p>
  <div class="il-actions"><a class="il-btn il-btn--primary" href="/guide/ielts-private-training" data-cta="tools_ielts_private"><span>تدريب الآيلتس الفردي</span></a><a class="il-btn il-btn--secondary" href="/level-test?src=${esc(src)}" data-cta="tools_level_test"><span>اختبر مستواك مجاناً</span></a></div>
  <p class="il-cta-sub">وللدراسة بدون مدرب عندنا <a href="/ielts?src=${esc(src)}" data-cta="tools_ielts_course">برنامج آيلتس</a>${soon("ielts")} و<a href="/step?src=${esc(src)}" data-cta="tools_step_course">برنامج ستيب</a>${soon("step")}، وشرح اختبار ستيب نفسه في <a href="/guide/step">دليل ستيب</a></p>
</section>`;
}

export function toolsSlotHtml(name, helpers) {
  switch (name) {
    case "tools_step_calc": return stepCalc();
    case "tools_step_tables": return stepTables();
    case "tools_step_scores": return stepScores();
    case "tools_ielts_overall": return ieltsOverall();
    case "tools_ielts_raw": return ieltsRaw();
    case "tools_ielts_need": return ieltsNeed();
    case "tools_raw_table": return rawTable();
    case "tools_criteria": return criteria();
    case "tools_rules": return rulesExamples();
    case "tools_req_table": return reqTable();
    case "tools_hub_cards": return hubCards(helpers);
    default: throw new Error(`unknown tools slot {{${name}}}`);
  }
}

// ── the markdown mirror (.md + llms-full.txt) ────────────────────────────────

const mdRow = (cells) => `| ${cells.join(" | ")} |`;
const mdTable = (head, rows) => [mdRow(head), mdRow(head.map(() => "---")), ...rows.map(mdRow)].join("\n");
const SITE = "https://fluentia.academy";

export function toolsSlotMd(name) {
  switch (name) {
    case "tools_step_calc": return "_الحاسبة التفاعلية متاحة في الصفحة نفسها: اكتب درجة ستيب فتظهر نتيجة كل جامعة._";
    case "tools_ielts_overall": return "_حاسبة الدرجة الكلية متاحة في الصفحة نفسها._";
    case "tools_ielts_raw": return "_محوّل الإجابات الصحيحة إلى Band متاح في الصفحة نفسها._";
    case "tools_ielts_need": return "_حاسبة «كم أحتاج؟» متاحة في الصفحة نفسها._";
    case "tools_step_tables":
      return [
        `### ${KSU.name}: ${KSU.scope}`,
        mdTable(["ستيب (الحد الأدنى)", "آيلتس Academic", "TOEFL iBT", "TOEFL PBT"], KSU.rows.map((r) => [r.step, fmtBand(r.ielts), r.ibt, r.pbt])),
        `المصدر: ${KSU.url} · آخر مراجعة: ${KSU.reviewed}`,
        `### ${KAU.name}: ${KAU.scope}`,
        mdTable(["ستيب (مجال)", "آيلتس", "TOEFL iBT (مجال)"], KAU.rows.map((r) => [rng(r.from, r.to), fmtBand(r.ielts), rng(r.ibtFrom, r.ibtTo)])),
        `المصدر: ${KAU.url} · آخر مراجعة: ${KAU.reviewed}`,
        "### شروط جامعات أخرى: حد واحد لا جدول",
        `- ${UQU.name} (${UQU.scope}): حد أدنى لكل اختبار، ستيب ${UQU.step} أو آيلتس ${fmtBand(UQU.ielts)} أو TOEFL iBT ${UQU.ibt}. ${UQU.url} · آخر مراجعة: ${UQU.reviewed}`,
        `- ${SEU.name} (${SEU.scope}): ستيب ${SEU.step} أو آيلتس ${fmtBand(SEU.ielts)}، وهذا شرط معادلة مقرر وليس شرط قبول. ${SEU.url} · آخر مراجعة: ${SEU.reviewed}`,
        `- ${KKU.name} (${KKU.scope}): ستيب ${KKU.step} أو آيلتس ${fmtBand(KKU.ielts)}، لهذا البرنامج وحده. ${KKU.url} · آخر مراجعة: ${KKU.reviewed}`,
      ].join("\n\n");
    case "tools_step_scores": return ANCHORS.map((s) => `### درجة ${s} في ستيب\n\n${stepParagraph(s)}`).join("\n\n");
    case "tools_raw_table":
      return `${mdTable(["الإجابات الصحيحة من 40", "الاستماع", "القراءة الأكاديمية", "القراءة العامة"], mergedRaw().map((r) => [rng(r.lo, r.hi), ...r.t.map((h) => (h === null ? "أقل من 4" : fmtBand(h)))]))}\n\nالمصدر: ${IDP.url} · آخر مراجعة: ${IDP.reviewed}. الأرقام تقريبية.`;
    case "tools_rules":
      return `${mdTable(["الاستماع / القراءة / الكتابة / المحادثة", "المتوسط", "الدرجة الكلية"], BC_EXAMPLES.map((e) => [e.bands.map(fmtBand).join(" / "), fmtAvg(e.bands.reduce((a, b) => a + b, 0)), overallBand(e.bands).overallText]))}\n\nالمصدر: ${BC_URL}`;
    case "tools_criteria":
      return "### الكتابة (Writing)\n\n- Task Achievement / Task Response\n- Coherence and Cohesion\n- Lexical Resource\n- Grammatical Range and Accuracy\n\n### المحادثة (Speaking)\n\n- Fluency and Coherence\n- Lexical Resource\n- Grammatical Range and Accuracy\n- Pronunciation";
    case "tools_req_table":
      return `- [شروط الآيلتس في الجامعات السعودية](${SITE}/guide/ielts-requirements-saudi-universities)\n- [الفرق بين Academic وGeneral](${SITE}/guide/ielts-academic-vs-general)\n- [رسوم اختبار الآيلتس في السعودية](${SITE}/guide/ielts-test-fee-saudi)`;
    case "tools_hub_cards": return TOOL_CARDS.map((c) => `- [${c.title}](${absolute(c.href)}): ${c.text}`).join("\n");
    default: throw new Error(`unknown tools slot {{${name}}}`);
  }
}

// ── build wiring (build-guide.mjs) ───────────────────────────────────────────

export const isToolsPage = (page) => /^\{\{tools_\w+\}\}\s*$/m.test(page.body);
const hasCalc = (page) => /^\{\{tools_(step_calc|ielts_overall|ielts_raw|ielts_need)\}\}\s*$/m.test(page.body);

let ASSETS = null;
/** dist/assets/score-tools-<hash>.js + .css: the calculators (src/score-tools/client.js) bundled with scoreTools.js. */
export async function toolsAssets(ROOT, DIST) {
  const { build } = await import("esbuild");
  const out = await build({
    entryPoints: [join(ROOT, "src", "score-tools", "client.js")],
    bundle: true, minify: true, format: "iife", target: ["safari14", "chrome90"], write: false, legalComments: "none", outdir: "tools-out", logLevel: "warning",
  });
  const js = out.outputFiles.find((f) => f.path.endsWith(".js"));
  const css = out.outputFiles.find((f) => f.path.endsWith(".css"));
  const hash = createHash("sha256").update(js.text).update(css ? css.text : "").digest("hex").slice(0, 8);
  writeFileSync(join(DIST, "assets", `score-tools-${hash}.js`), js.text, "utf8");
  if (css) writeFileSync(join(DIST, "assets", `score-tools-${hash}.css`), css.text, "utf8");
  ASSETS = { js: `/assets/score-tools-${hash}.js`, css: css ? `/assets/score-tools-${hash}.css` : "" };
}

/** In <head>: only the pages that have a calculator load the tools files. Other pages get "" (their HTML does not change). */
export function toolsHeadHtml(page) {
  if (!ASSETS || !hasCalc(page)) return "";
  return `\n${ASSETS.css ? `<link rel="stylesheet" href="${ASSETS.css}">\n` : ""}<script defer src="${ASSETS.js}"></script>`;
}

/** WebApplication on the two tool pages (ld: webapp); ItemList on the hub (ld: toolshub). No Person node anywhere. */
export function toolsLd(page, { SITE, ORG_ID, pages }) {
  if (page.ld === "webapp") {
    return [{
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${page.url}#app`,
      name: page.h1,
      url: page.url,
      description: page.description,
      applicationCategory: page.layout === "cv" ? "BusinessApplication" : "EducationalApplication",
      operatingSystem: "Any",
      browserRequirements: page.layout === "cv" ? "Requires JavaScript; the written guidance works without it" : "Requires JavaScript for the calculators; the tables work without it",
      offers: { "@type": "Offer", price: "0", priceCurrency: "SAR" },
      inLanguage: "ar",
      publisher: { "@id": ORG_ID },
      isAccessibleForFree: true,
    }];
  }
  if (page.ld === "toolshub") {
    return [{
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${page.url}#list`,
      name: page.h1,
      numberOfItems: TOOL_CARDS.length,
      itemListElement: TOOL_CARDS.map((c, n) => ({ "@type": "ListItem", position: n + 1, name: c.title, url: absolute(c.href) })),
    }];
  }
  return [];
}

/** llms.txt: «Free score tools (Arabic)», one line each with the headline fact. */
export function toolsLlms(pages, SITE) {
  const tools = pages.filter((p) => p.section === "tools" && p.slug !== "tools").sort((a, b) => a.order - b.order);
  const hub = pages.find((p) => p.slug === "tools");
  if (!tools.length) return "";
  const fact = {
    "tools-step-to-ielts": `${FACTS.llmsEn}. Each result links to the university's own page (Arabic page, free tool).`,
    "tools-ielts-band-calculator": "Overall band = average of the four skills rounded to the nearest half band; raw score (out of 40) to approximate band from the IDP table; the lowest fourth-skill band that reaches a target.",
    "tools-cv": "English CV builder with Arabic guidance: three templates, ready phrases by field, PDF download with selectable text or copy as plain text; what the visitor types stays in the browser.",
  };
  return `\n## Free tools (Arabic): STEP→IELTS by Saudi university, IELTS band calculator, English CV builder\n${hub ? `- [${hub.crumb}](${hub.url}): ${hub.summary}\n` : ""}${tools.map((p) => `- [${p.crumb}](${p.url}): ${fact[p.slug] || p.summary} (markdown: ${SITE}${p.mdPath})`).join("\n")}`;
}

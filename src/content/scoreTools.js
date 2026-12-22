/**
 * Score tools data + logic (/tools/step-to-ielts, /tools/ielts-band-calculator).
 *
 * ONE module: the server-rendered tables, the per-score paragraphs, the calculators (browser bundle),
 * the unit tests (scripts/test-score-tools.mjs), the FAQ numbers and llms.txt all read it, so they cannot disagree.
 * Pure ESM, no DOM, no Node APIs.
 *
 * Every number below was re-read from the university / IDP page on REVIEWED_ISO (2026-12-21) and compared with
 * the spec (docs/seo-bundle/SPEC.md PART 2). A table is a table of THAT university; none of it is an official Qiyas
 * conversion, and the page never says so.
 */

export const REVIEWED_ISO = "2026-12-21";
export const REVIEWED_AR = "21 ديسمبر 2026";

// ── formatting ───────────────────────────────────────────────────────────────

/** A band stored as halves (13 = 6.5) → «6.5»; whole bands print without a decimal («6»), as the university tables do. */
export const fmtBand = (halves) => (halves % 2 === 0 ? String(halves / 2) : `${(halves - 1) / 2}.5`);
/** The exact average of four bands (a multiple of 0.125) → «6.125», «6.25», «6.5», «6». */
export const fmtAvg = (sumHalves) => {
  const v = sumHalves / 8; // sum of halves / 4 (= average in halves) / 2 (= bands): multiples of 1/8, exact in binary
  return String(v);
};

// ── input ────────────────────────────────────────────────────────────────────

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
/**
 * What a person types on a phone: Arabic-Indic (٠-٩) or Persian (۰-۹) digits, «٫» «،» «,» as the decimal mark, stray spaces.
 * → { ok:true, value } | { ok:false, reason:"empty"|"invalid" }
 */
export function parseNumber(raw) {
  if (raw === null || raw === undefined) return { ok: false, reason: "empty" };
  let s = String(raw).replace(/[\u200e\u200f\u061c\s\u00a0]/g, "");
  if (!s) return { ok: false, reason: "empty" };
  s = s.replace(/[٠-٩]/g, (c) => String(AR_DIGITS.indexOf(c))).replace(/[۰-۹]/g, (c) => String(FA_DIGITS.indexOf(c)));
  s = s.replace(/[٫،,]/g, ".").replace(/٬/g, "");
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(s)) return { ok: false, reason: "invalid" };
  const value = Number(s);
  if (!Number.isFinite(value)) return { ok: false, reason: "invalid" };
  return { ok: true, value };
}

/** A band typed or chosen («6.5», «٦٫٥», 6.5) → halves (13) or an error. Only 0, 0.5 … 9 exist. */
export function parseBand(raw) {
  const p = parseNumber(raw);
  if (!p.ok) return p;
  const h = p.value * 2;
  if (p.value > 9 || Math.abs(h - Math.round(h)) > 1e-9) return { ok: false, reason: "invalid" };
  return { ok: true, halves: Math.round(h) };
}

// ── the universities (every number re-read 2026-12-21) ───────────────────────

/** KSU: Deanship of Graduate Studies, «English language tests and their equivalent scores» (page «Last updated: November 29, 2026»). */
export const KSU = {
  id: "ksu",
  name: "جامعة الملك سعود",
  scope: "الدراسات العليا (عمادة الدراسات العليا)",
  url: "https://graduatestudies.ksu.edu.sa/en/node/3009",
  reviewed: REVIEWED_AR,
  ieltsKind: "Academic",
  // [STEP minimum of the row, IELTS Academic (halves), TOEFL iBT, TOEFL PBT]; high → low, as on the page
  rows: [
    [100, 14, 94, 587],
    [97, 13, 79, 550],
    [83, 12, 61, 500],
    [75, 11, 53, 475],
    [67, 10, 51, 466],
    [64, 9, 48, 458],
    [60, 8, 45, 450],
    [56, 7, 39, 425],
    [52, 6, 32, 400],
  ].map(([step, ielts, ibt, pbt]) => ({ step, ielts, ibt, pbt })),
  validity: { step: 3, ielts: 2, toefl: 2 }, // years from the test date, same page
};

/** KAU: English language requirement for specialized and tuition-based (executive graduate) programs. */
export const KAU = {
  id: "kau",
  name: "جامعة الملك عبدالعزيز",
  scope: "برامج الدراسات العليا التنفيذية (المتخصصة والمدفوعة)",
  url: "https://kau.edu.sa/en/page-legacy/english-language-requirement-for-specialized-and-tuition-based-programs",
  reviewed: REVIEWED_AR,
  // [STEP from, STEP to, IELTS (halves), TOEFL iBT from, to]; high → low
  rows: [
    [83, 97, 12, 60, 78],
    [69, 82, 11, 46, 59],
    [58, 68, 10, 35, 45],
    [52, 57, 9, 32, 34],
    [48, 51, 8, 28, 31],
    [45, 47, 7, 25, 27],
  ].map(([from, to, ielts, ibtFrom, ibtTo]) => ({ from, to, ielts, ibtFrom, ibtTo })),
  validity: { step: 3, ielts: 2, toefl: 2 },
  notes: ["اختبار IELTS Indicator (النسخة المنزلية عبر الإنترنت) غير مقبول", "من TOEFL يُقبل اختبار iBT فقط"],
};

/** UQU: minimum per test (each test against its own minimum), postgraduate programs in medical, scientific, engineering and computing disciplines. */
export const UQU = {
  id: "uqu",
  name: "جامعة أم القرى",
  scope: "الدراسات العليا في التخصصات الطبية والعلمية والهندسية والحاسب",
  url: "https://uqu.edu.sa/en/gs/152045",
  reviewed: REVIEWED_AR,
  step: 70,
  ielts: 10, // 5 (halves)
  ibt: 51,
  pbt: 466,
  years: 5, // the score must be within the last five years
};

/** SEU: course equivalency of the English course in the Common First Year (not an admission rule). */
export const SEU = {
  id: "seu",
  name: "الجامعة السعودية الإلكترونية",
  scope: "معادلة مقرر اللغة الإنجليزية في السنة الأولى المشتركة",
  url: "https://seu.edu.sa/cfy/en/courses-equation/equivalence-of-common-first-courses/",
  reviewed: REVIEWED_AR,
  step: 83,
  ielts: 11, // 5.5
  years: 2, // no later than two years from the start of the academic year
};

/** KKU: one program, MA in TEFL (one of the two tests). */
export const KKU = {
  id: "kku",
  name: "جامعة الملك خالد",
  scope: "برنامج ماجستير تدريس اللغة الإنجليزية لغة أجنبية (MA TEFL)",
  url: "https://clt.kku.edu.sa/en/Graduate-Programs-Conditions-MATEFL",
  reviewed: REVIEWED_AR,
  step: 92,
  ielts: 11, // 5.5
};

export const UNIVERSITIES = [KSU, KAU, UQU, SEU, KKU];
export const HEADLINE = { stepFor6: 83, ksuKauIelts6: 12, seuIelts: 11 };

// ── IDP raw-score tables (ielts.idp.com «How is IELTS marked?», re-read 2026-12-21) ──
// [raw from, raw to, band (halves)], high → low. «Actual marks may vary slightly between tests» (IDP).
export const IDP = {
  url: "https://ielts.idp.com/thailand/results/how-ielts-is-marked",
  reviewed: REVIEWED_AR,
  listening: [[39, 40, 18], [37, 38, 17], [35, 36, 16], [32, 34, 15], [30, 31, 14], [26, 29, 13], [23, 25, 12], [18, 22, 11], [16, 17, 10], [13, 15, 9], [11, 12, 8]],
  academic: [[39, 40, 18], [37, 38, 17], [35, 36, 16], [32, 34, 15], [30, 31, 14], [26, 29, 13], [23, 25, 12], [18, 22, 11], [16, 17, 10], [13, 15, 9], [11, 12, 8]], // IDP prints the same ranges as for Listening
  general: [[40, 40, 18], [39, 39, 17], [37, 38, 16], [36, 36, 15], [34, 35, 14], [32, 33, 13], [30, 31, 12], [27, 29, 11], [23, 26, 10], [19, 22, 9], [15, 18, 8]],
};
export const RAW_KINDS = [
  { id: "listening", label: "الاستماع (Listening)", table: "listening" },
  { id: "academic", label: "القراءة الأكاديمية (Academic Reading)", table: "academic" },
  { id: "general", label: "القراءة العامة (General Training Reading)", table: "general" },
];

export const BC_URL = "https://takeielts.britishcouncil.org/results/how-is-ielts-assessed";
export const BC_EXAMPLES = [
  { bands: [13, 13, 10, 14], overall: 13 }, // 6.5 6.5 5.0 7.0 = 6.25 → 6.5
  { bands: [8, 7, 8, 8], overall: 8 }, // 4.0 3.5 4.0 4.0 = 3.875 → 4.0
  { bands: [13, 12, 12, 12], overall: 12 }, // 6.5 6.0 6.0 6.0 = 6.125 → 6.0
];

// ── IELTS overall band, raw → band, «كم أحتاج؟» ──────────────────────────────

/** Overall band from four bands (halves). Integer arithmetic only: the average is sum/4 halves, rounded half up. */
export function overallBand(bands) {
  if (!Array.isArray(bands) || bands.length !== 4 || bands.some((b) => !Number.isInteger(b) || b < 0 || b > 18)) return null;
  const sum = bands.reduce((a, b) => a + b, 0);
  const overall = Math.floor((sum + 2) / 4); // (sum/4) rounded to the nearest half band; a tie (.25 / .75 of a band) goes up
  return { sum, avgText: fmtAvg(sum), overall, overallText: fmtBand(overall), exact: sum % 4 === 0 };
}

/** raw correct answers → band. kind: listening | academic | general. */
export function rawToBand(kind, raw) {
  const t = IDP[kind];
  if (!t) return { status: "invalid" };
  const p = parseNumber(raw);
  if (!p.ok) return { status: p.reason };
  if (!Number.isInteger(p.value)) return { status: "invalid" };
  if (p.value < 0 || p.value > 40) return { status: "range" };
  const row = t.find(([lo, hi]) => p.value >= lo && p.value <= hi);
  if (row) return { status: "ok", raw: p.value, band: row[2], bandText: fmtBand(row[2]) };
  const lowest = t[t.length - 1];
  return { status: "below", raw: p.value, lowestFrom: lowest[0], lowestBand: lowest[2], lowestBandText: fmtBand(lowest[2]) };
}

/** The lowest band for the fourth skill that reaches `target` overall, given three known bands (all halves). */
export function neededFourth(targetHalves, known) {
  if (!Array.isArray(known) || known.length !== 3) return { status: "invalid" };
  for (let x = 0; x <= 18; x += 1) {
    const o = overallBand([...known, x]);
    if (o.overall >= targetHalves) return { status: "ok", needed: x, neededText: fmtBand(x), already: x === 0 };
  }
  return { status: "unreachable" };
}

// ── STEP → IELTS by university ───────────────────────────────────────────────

/** A STEP score typed by a person → { ok, value } | { ok:false, reason: empty|invalid|range } */
export function parseStep(raw) {
  const p = parseNumber(raw);
  if (!p.ok) return p;
  if (p.value < 0 || p.value > 100) return { ok: false, reason: "range" };
  return p;
}

const ksuRow = (s) => KSU.rows.find((r) => s >= r.step);
const kauRow = (s) => KAU.rows.find((r) => s >= r.from && s <= r.to);
const range = (a, b) => `${a}–${b}`;

/** One card per university for a STEP score. `kind`: ok | above | below | gap | pass | fail. */
export function stepCards(score) {
  const s = score;
  const out = [];

  // KSU: the highest row whose STEP minimum is ≤ the score
  {
    const row = ksuRow(s);
    const base = { id: KSU.id, name: KSU.name, scope: KSU.scope, source: KSU.url, reviewed: KSU.reviewed };
    if (!row) {
      const low = KSU.rows[KSU.rows.length - 1];
      out.push({ ...base, kind: "below", title: "أقل من أدنى صف في جدول الجامعة", lines: [`أدنى صف في الجدول: ستيب ${low.step} = آيلتس ${fmtBand(low.ielts)}`] });
    } else {
      const i = KSU.rows.indexOf(row);
      const upper = i === 0 ? null : KSU.rows[i - 1].step - 1;
      out.push({
        ...base, kind: "ok", band: row.ielts,
        title: `آيلتس ${fmtBand(row.ielts)}`,
        lines: [
          `TOEFL iBT ${row.ibt} · TOEFL PBT ${row.pbt}`,
          `هذا الصف يبدأ من ستيب ${row.step}${upper ? ` (وحتى ${upper})` : " وهو آخر صف في الجدول"}. جدول الجامعة يحدد حداً أدنى لكل مستوى.`,
        ],
      });
    }
  }

  // KAU: the row whose range contains the score
  {
    const base = { id: KAU.id, name: KAU.name, scope: KAU.scope, source: KAU.url, reviewed: KAU.reviewed };
    const top = KAU.rows[0];
    const low = KAU.rows[KAU.rows.length - 1];
    const row = kauRow(s);
    if (row) {
      out.push({ ...base, kind: "ok", band: row.ielts, title: `آيلتس ${fmtBand(row.ielts)}`, lines: [`المجال في الجدول: ستيب ${range(row.from, row.to)}`, `TOEFL iBT ${range(row.ibtFrom, row.ibtTo)}`] });
    } else if (s > top.to) {
      out.push({ ...base, kind: "above", title: `أعلى من آخر صف في جدول الجامعة (${range(top.from, top.to)} = آيلتس ${fmtBand(top.ielts)})`, lines: [] });
    } else if (s < low.from) {
      out.push({ ...base, kind: "below", title: "أقل من أدنى صف في جدول الجامعة", lines: [`أدنى صف في الجدول: ستيب ${range(low.from, low.to)} = آيلتس ${fmtBand(low.ielts)}`] });
    } else {
      out.push({ ...base, kind: "gap", title: "هذه الدرجة تقع بين صفّين في جدول الجامعة", lines: ["أدخل درجة ستيب كما تظهر في شهادتك بالضبط"] });
    }
  }

  // UQU / SEU / KKU: a threshold
  const thr = (u, need, detail) => {
    const pass = s >= need;
    return {
      id: u.id, name: u.name, scope: u.scope, source: u.url, reviewed: u.reviewed, kind: pass ? "pass" : "fail",
      title: pass ? "تحققت" : "لم تتحقق",
      lines: detail(pass),
    };
  };
  out.push(thr(UQU, UQU.step, () => [`الحد الأدنى في الجامعة: ستيب ${UQU.step} أو آيلتس ${fmtBand(UQU.ielts)} (كل اختبار له حده)`, `الدرجة تُقبل إذا كانت خلال آخر ${UQU.years} سنوات`]));
  out.push(thr(SEU, SEU.step, (pass) => [`شرط معادلة مقرر الإنجليزي في السنة الأولى المشتركة: ستيب ${SEU.step} أو آيلتس ${fmtBand(SEU.ielts)}`, pass ? "هذا شرط معادلة مقرر، وليس شرط قبول" : `ينقصك ${round1(SEU.step - s)} درجة للوصول إلى ${SEU.step}`]));
  out.push(thr(KKU, KKU.step, (pass) => [`شرط الاختبار في ماجستير تدريس اللغة الإنجليزية: ستيب ${KKU.step} أو آيلتس ${fmtBand(KKU.ielts)}`, pass ? "وللبرنامج شروط أخرى غير اللغة" : `ينقصك ${round1(KKU.step - s)} درجة للوصول إلى ${KKU.step}`]));
  return out;
}
const round1 = (n) => String(Math.round(n * 100) / 100);

/** STEP typed → { status, score, cards } */
export function stepToIelts(raw) {
  const p = parseStep(raw);
  if (!p.ok) return { status: p.reason };
  return { status: "ok", score: p.value, cards: stepCards(p.value) };
}

/** Reverse: an IELTS band (halves) → what each university's page says. */
export function ieltsCards(h) {
  const out = [];
  {
    const base = { id: KSU.id, name: KSU.name, scope: KSU.scope, source: KSU.url, reviewed: KSU.reviewed };
    const top = KSU.rows[0];
    const low = KSU.rows[KSU.rows.length - 1];
    const i = KSU.rows.findIndex((r) => r.ielts === h);
    if (i >= 0) {
      const r = KSU.rows[i];
      const upper = i === 0 ? null : KSU.rows[i - 1].step - 1;
      out.push({ ...base, kind: "ok", title: `ستيب ${r.step}${upper ? ` – ${upper}` : ""}`, lines: [`في الجدول يبدأ آيلتس ${fmtBand(h)} عند ستيب ${r.step}`, "جدول الجامعة يحدد حداً أدنى لكل مستوى"] });
    } else if (h > top.ielts) {
      out.push({ ...base, kind: "above", title: `أعلى من آخر صف في جدول الجامعة (آيلتس ${fmtBand(top.ielts)} = ستيب ${top.step})`, lines: [] });
    } else {
      out.push({ ...base, kind: "below", title: `أقل من أدنى صف في جدول الجامعة (آيلتس ${fmtBand(low.ielts)} = ستيب ${low.step})`, lines: [] });
    }
  }
  {
    const base = { id: KAU.id, name: KAU.name, scope: KAU.scope, source: KAU.url, reviewed: KAU.reviewed };
    const top = KAU.rows[0];
    const low = KAU.rows[KAU.rows.length - 1];
    const r = KAU.rows.find((x) => x.ielts === h);
    if (r) out.push({ ...base, kind: "ok", title: `ستيب ${range(r.from, r.to)}`, lines: [`المجال في الجدول لآيلتس ${fmtBand(h)}`] });
    else if (h > top.ielts) out.push({ ...base, kind: "above", title: `أعلى من آخر صف في جدول الجامعة (آيلتس ${fmtBand(top.ielts)} = ستيب ${range(top.from, top.to)})`, lines: [] });
    else out.push({ ...base, kind: "below", title: `أقل من أدنى صف في جدول الجامعة (آيلتس ${fmtBand(low.ielts)} = ستيب ${range(low.from, low.to)})`, lines: [] });
  }
  const thr = (u, need, otherTest) => ({
    id: u.id, name: u.name, scope: u.scope, source: u.url, reviewed: u.reviewed,
    kind: h >= need ? "pass" : "fail", title: h >= need ? "تحققت" : "لم تتحقق",
    lines: [`الحد الأدنى في الجامعة: آيلتس ${fmtBand(need)} أو ${otherTest} (كل اختبار له حده)`],
  });
  out.push(thr(UQU, UQU.ielts, `ستيب ${UQU.step}`));
  out.push(thr(SEU, SEU.ielts, `ستيب ${SEU.step}`));
  out.push(thr(KKU, KKU.ielts, `ستيب ${KKU.step}`));
  return out;
}

export function bandToStep(raw) {
  const p = parseBand(raw);
  if (!p.ok) return { status: p.reason };
  return { status: "ok", halves: p.halves, cards: ieltsCards(p.halves) };
}

// ── «درجتك كم تعادل؟» paragraphs, generated from the same data ───────────────

export const ANCHORS = [60, 65, 67, 70, 72, 75, 80, 83, 90, 100];

/** One paragraph for a STEP score: every sentence comes from stepCards(), nothing is typed twice. */
export function stepParagraph(s) {
  const p = stepParts(s);
  return [...p.tables, `${p.othersLead} ${p.others.join(" ")}`, p.note].join(" ");
}

/** The same paragraph in pieces (tables, the three single thresholds, the caveat), for a scannable layout. */
export function stepParts(s) {
  const c = Object.fromEntries(stepCards(s).map((x) => [x.id, x]));
  const parts = [];
  // KSU
  if (c.ksu.kind === "ok") {
    const r = ksuRow(s);
    const last = r === KSU.rows[0];
    parts.push(s === r.step
      ? last
        ? `في جدول جامعة الملك سعود للدراسات العليا، ستيب ${s} هو آخر صف في الجدول، ويقابل آيلتس ${fmtBand(r.ielts)} وTOEFL iBT ${r.ibt}.`
        : `في جدول جامعة الملك سعود للدراسات العليا، ستيب ${s} هو بداية صف آيلتس ${fmtBand(r.ielts)}، ويقابله TOEFL iBT ${r.ibt}.`
      : `في جدول جامعة الملك سعود للدراسات العليا، ستيب ${s} يقع في صف آيلتس ${fmtBand(r.ielts)} الذي يبدأ من ستيب ${r.step}، ويقابله TOEFL iBT ${r.ibt}.`);
  } else parts.push(`ستيب ${s} أقل من أدنى صف في جدول جامعة الملك سعود، وهو ستيب ${KSU.rows[KSU.rows.length - 1].step}.`);
  // KAU
  if (c.kau.kind === "ok") {
    const r = kauRow(s);
    parts.push(`وفي جدول جامعة الملك عبدالعزيز لبرامج الدراسات العليا التنفيذية يقع ضمن المجال ${range(r.from, r.to)}، أي آيلتس ${fmtBand(r.ielts)}.`);
  } else if (c.kau.kind === "above") {
    const t = KAU.rows[0];
    parts.push(`والدرجة أعلى من آخر صف في جدول جامعة الملك عبدالعزيز (${range(t.from, t.to)} = آيلتس ${fmtBand(t.ielts)}).`);
  } else parts.push("والدرجة أقل من أدنى صف في جدول جامعة الملك عبدالعزيز.");
  // thresholds
  const yes = (need, a, b) => (s >= need ? a : b);
  const others = [
    `${yes(UQU.step, "تحقق", "لا تحقق")} الحد الأدنى لجامعة أم القرى للدراسات العليا في التخصصات الطبية والعلمية والهندسية والحاسب (ستيب ${UQU.step})،`,
    `و${yes(SEU.step, "تحقق", "لا تحقق")} شرط معادلة مقرر الإنجليزي في الجامعة السعودية الإلكترونية (ستيب ${SEU.step})،`,
    `و${yes(KKU.step, "تحقق", "لا تحقق")} شرط ماجستير تدريس اللغة الإنجليزية في جامعة الملك خالد (ستيب ${KKU.step}).`,
  ];
  return { tables: parts, othersLead: "أما بقية الجهات فالدرجة", others, note: "هذه جداول جهات مختلفة، وكل جهة تقرر ما تقبله، فارجع إلى شرط جهتك." };
}

// ── facts for FAQ / llms (derived, never typed again) ────────────────────────

export const FACTS = {
  ksuRowFor83: ksuRow(83), // 83 → IELTS 6
  kauRowFor83: kauRow(83), // 83–97 → 6
  seuStep: SEU.step, seuIelts: fmtBand(SEU.ielts),
  llmsEn: `STEP ${HEADLINE.stepFor6} = IELTS ${fmtBand(ksuRow(83).ielts)} in the King Saud University (graduate studies) and King Abdulaziz University (executive programs) tables, while Saudi Electronic University accepts STEP ${SEU.step} or IELTS ${fmtBand(SEU.ielts)} for English-course equivalency in its Common First Year; each university decides what it accepts`,
  llmsLine: `ستيب ${HEADLINE.stepFor6} يقابل آيلتس ${fmtBand(ksuRow(83).ielts)} في جدولي جامعة الملك سعود (للدراسات العليا) وجامعة الملك عبدالعزيز (للبرامج التنفيذية)، وفي الجامعة السعودية الإلكترونية يكفي ستيب ${SEU.step} أو آيلتس ${fmtBand(SEU.ielts)} لمعادلة مقرر الإنجليزي في السنة الأولى المشتركة`,
};

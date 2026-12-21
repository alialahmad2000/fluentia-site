// Free score tools — the calculators (vanilla, no libraries, nothing leaves the page, nothing is stored).
// All numbers and rules come from src/content/scoreTools.js (also used to render the tables and run the tests).
import "./tools.css";
import { bandToStep, fmtBand, neededFourth, overallBand, rawToBand, stepToIelts, RAW_KINDS } from "../content/scoreTools.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ltr = (s) => `<bdi dir="ltr">${esc(s)}</bdi>`;
const KIND_LABEL = { ok: "", above: "خارج الجدول", below: "خارج الجدول", gap: "بين صفّين", pass: "تحققت", fail: "لم تتحقق" };

function track(name, params) {
  try { if (window.flTrack) window.flTrack(name, params, "ClickButton", { content_id: `fluentia_${name}`, content_name: params.tool || params.cta_id || name }); } catch (e) { /* analytics never breaks a tool */ }
}
const used = new Set();
function used1(tool, mode) {
  const k = `${tool}:${mode}`;
  if (used.has(k)) return;
  used.add(k);
  track("tool_use", { tool, mode, page_path: location.pathname });
}

function msg(root, html, kind) {
  root.innerHTML = `<p class="st-msg${kind ? ` st-msg--${kind}` : ""}">${html}</p>`;
}

// ── STEP ⇄ IELTS ─────────────────────────────────────────────────────────────
function cardsHtml(cards) {
  return `<ul class="st-cards">${cards.map((c) => `<li class="st-card st-card--${c.kind}">
  <p class="st-card-n">${esc(c.name)}</p>
  <p class="st-card-s">${esc(c.scope)}</p>
  <p class="st-card-r">${KIND_LABEL[c.kind] ? `<span class="st-tag">${KIND_LABEL[c.kind]}</span> ` : ""}${esc(c.title)}</p>
  ${c.lines.map((l) => `<p class="st-card-l">${esc(l)}</p>`).join("")}
  <p class="st-card-src"><a href="${esc(c.source)}" target="_blank" rel="noopener">المصدر الرسمي (صفحة الجامعة)</a> · آخر مراجعة: ${esc(c.reviewed)}</p>
</li>`).join("")}</ul>`;
}

function initStep(tool) {
  const input = tool.querySelector("[data-st-input]");
  const out = tool.querySelector("[data-st-out]");
  const label = tool.querySelector("[data-st-label]");
  const hint = tool.querySelector("[data-st-hint]");
  let mode = "step";
  const run = () => {
    if (mode === "step") {
      const r = stepToIelts(input.value);
      if (r.status === "empty") return (out.innerHTML = "");
      if (r.status === "invalid") return msg(out, "اكتب رقماً فقط، مثل 83 أو 72.5.", "warn");
      if (r.status === "range") return msg(out, "درجة ستيب بين 0 و100. راجع الرقم في شهادتك.", "warn");
      out.innerHTML = `<p class="st-lead">نتيجة درجة ستيب ${ltr(r.score)} عند كل جهة:</p>${cardsHtml(r.cards)}<p class="st-note">كل جهة تقرر ما تقبله. كل جدول رسمي من الجامعة التي نشرته، وليس جدولاً من هيئة تقويم التعليم والتدريب.</p>`;
      used1("step_to_ielts", "step");
    } else {
      const r = bandToStep(input.value);
      if (r.status === "empty") return (out.innerHTML = "");
      if (r.status === "invalid") return msg(out, "اكتب درجة آيلتس بين 0 و9 بمضاعفات 0.5، مثل 6 أو 6.5.", "warn");
      out.innerHTML = `<p class="st-lead">آيلتس ${ltr(fmtBand(r.halves))} عند كل جهة:</p>${cardsHtml(r.cards)}<p class="st-note">كل جهة تقرر ما تقبله. كل جدول رسمي من الجامعة التي نشرته، وليس جدولاً من هيئة تقويم التعليم والتدريب.</p>`;
      used1("step_to_ielts", "ielts");
    }
  };
  tool.querySelectorAll("[data-st-mode]").forEach((b) => b.addEventListener("click", () => {
    mode = b.getAttribute("data-st-mode");
    tool.querySelectorAll("[data-st-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    label.textContent = mode === "step" ? "درجتك في ستيب (0–100)" : "درجتك في آيلتس (0–9)";
    hint.textContent = mode === "step" ? "اكتب الدرجة كما تظهر في شهادتك. تقبل الأداة الأرقام العربية والإنجليزية." : "اكتب الدرجة الكلية، مثل 6 أو 6.5. تقبل الأداة الأرقام العربية والإنجليزية.";
    input.value = "";
    out.innerHTML = "";
    input.focus();
  }));
  input.addEventListener("input", run);
  tool.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); run(); });
}

// ── IELTS overall band ───────────────────────────────────────────────────────
function initOverall(tool) {
  const sels = [...tool.querySelectorAll("[data-st-o]")];
  const out = tool.querySelector("[data-st-out]");
  const run = () => {
    const vals = sels.map((s) => s.value);
    if (vals.every((v) => v === "")) return (out.innerHTML = "");
    if (vals.some((v) => v === "")) return msg(out, "اختر الدرجات الأربع لتظهر الدرجة الكلية.");
    const halves = vals.map((v) => Math.round(Number(v) * 2));
    const r = overallBand(halves);
    const sum = halves.map(fmtBand).join(" + ");
    out.innerHTML = `<p class="st-big">${ltr(r.overallText)}</p><p class="st-lead">الدرجة الكلية في آيلتس</p>
<p class="st-math">(${ltr(sum)}) ÷ 4 = ${ltr(r.avgText)}</p>
<p class="st-math">${r.exact ? `المتوسط ${ltr(r.avgText)} هو درجة صحيحة أو نصف درجة، فلا تقريب.` : `المتوسط ${ltr(r.avgText)} ← يُقرّب إلى ${ltr(r.overallText)}.`}</p>`;
    used1("ielts_band_calculator", "overall");
  };
  sels.forEach((s) => s.addEventListener("change", run));
}

// ── raw → band ───────────────────────────────────────────────────────────────
function initRaw(tool) {
  const kind = tool.querySelector("[data-st-kind]");
  const input = tool.querySelector("[data-st-input]");
  const out = tool.querySelector("[data-st-out]");
  const run = () => {
    const r = rawToBand(kind.value, input.value);
    if (r.status === "empty") return (out.innerHTML = "");
    if (r.status === "invalid") return msg(out, "اكتب عدداً صحيحاً من 0 إلى 40، مثل 30.", "warn");
    if (r.status === "range") return msg(out, "عدد الأسئلة في هذا القسم 40، فاكتب رقماً بين 0 و40.", "warn");
    const label = RAW_KINDS.find((k) => k.id === kind.value).label;
    if (r.status === "below") {
      out.innerHTML = `<p class="st-big">أقل من ${ltr(r.lowestBandText)}</p><p class="st-lead">${esc(label)}: ${ltr(r.raw)} من 40</p><p class="st-math">جدول IDP لا يفصّل ما دون ${ltr(r.lowestFrom)} إجابة.</p>`;
    } else {
      out.innerHTML = `<p class="st-big">${ltr(r.bandText)}</p><p class="st-lead">${esc(label)}: ${ltr(r.raw)} من 40</p><p class="st-math">تقريبية حسب جدول IDP؛ تختلف قليلاً من نسخة لأخرى.</p>`;
    }
    used1("ielts_band_calculator", "raw");
  };
  input.addEventListener("input", run);
  kind.addEventListener("change", run);
  tool.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); run(); });
}

// ── how much do I need ───────────────────────────────────────────────────────
function initNeed(tool) {
  const target = tool.querySelector("[data-st-target]");
  const sels = [...tool.querySelectorAll("[data-st-n]")];
  const out = tool.querySelector("[data-st-out]");
  const run = () => {
    const t = target.value;
    const vals = sels.map((s) => s.value);
    if (t === "" && vals.every((v) => v === "")) return (out.innerHTML = "");
    if (t === "" || vals.some((v) => v === "")) return msg(out, "اختر الدرجة المطلوبة ودرجاتك في المهارات الثلاث.");
    const th = Math.round(Number(t) * 2);
    const known = vals.map((v) => Math.round(Number(v) * 2));
    const r = neededFourth(th, known);
    const knownTxt = known.map(fmtBand).join("، ");
    const knownPlus = known.map(fmtBand).join(" + ");
    if (r.status === "unreachable") {
      const best = overallBand([...known, 18]);
      out.innerHTML = `<p class="st-big">لا يمكن</p><p class="st-lead">حتى لو حصلت على ${ltr("9")} في المهارة الرابعة، تكون الدرجة الكلية ${ltr(best.overallText)} (المتوسط ${ltr(best.avgText)}).</p>`;
    } else if (r.already) {
      out.innerHTML = `<p class="st-big">${ltr(fmtBand(th))}</p><p class="st-lead">درجاتك الثلاث (${ltr(knownTxt)}) تكفي وحدها لتحقيق الدرجة الكلية المطلوبة.</p>`;
    } else {
      const o = overallBand([...known, r.needed]);
      out.innerHTML = `<p class="st-big">${ltr(r.neededText)}</p><p class="st-lead">أقل درجة تحتاجها في المهارة الرابعة لتصل إلى ${ltr(fmtBand(th))}.</p><p class="st-math">(${ltr(`${knownPlus} + ${r.neededText}`)}) ÷ 4 = ${ltr(o.avgText)} ← ${ltr(o.overallText)}</p>`;
    }
    used1("ielts_band_calculator", "need");
  };
  target.addEventListener("change", run);
  sels.forEach((s) => s.addEventListener("change", run));
}

function boot() {
  document.querySelectorAll("[data-st-tool]").forEach((tool) => {
    const k = tool.getAttribute("data-st-tool");
    if (k === "step") initStep(tool);
    else if (k === "overall") initOverall(tool);
    else if (k === "raw") initRaw(tool);
    else if (k === "need") initNeed(tool);
    tool.hidden = false;
  });
  document.addEventListener("click", (e) => {
    const a = e.target && e.target.closest && e.target.closest(".st-cta a[data-cta]");
    if (a) track("cta_click", { cta_id: a.getAttribute("data-cta"), source: location.pathname, destination: a.getAttribute("href") || "", page_path: location.pathname });
  }, true);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

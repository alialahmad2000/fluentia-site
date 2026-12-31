import { h, svg } from "./dom";
import { COPY, GOALS, PACKAGES, PREFS, TIMES } from "./config";
import { createPhoneField } from "./phone-field";
import { ERR_INTL, HOME } from "./phone-intl";
import { submitRegistration, newSubmissionId } from "./submit";
import { clearDraft, loadDraft, saveDraft } from "./draft";
import { trackSuccess } from "./tracking";
import { track } from "../lib/track";
import { getAttribution, touchPayload } from "../lib/attribution";
import { getStoredRef, getVisitorId } from "../utils/affiliateTracking";
import { CONTACT, whatsappUrl } from "../lib/contact";

const PKG_SET = new Set(PACKAGES.map((p) => p[0]));
const GOAL_SET = new Set(GOALS.map((p) => p[0]));
const EXTRA_KEYS = ["company", "team_size", "level", "from", "plan", "note"];
const TEAM_SIZES = [["1-5", "1 إلى 5"], ["6-20", "6 إلى 20"], ["21-50", "21 إلى 50"], ["51-200", "51 إلى 200"], ["200+", "أكثر من 200"]];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
let uid = 0;

export function cleanLocation(s, fallback) {
  const t = String(s || "").toLowerCase().replace(/[^a-z0-9_.:-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
  return t.length >= 2 ? t : fallback;
}

/**
 * createForm({ ctx, onClose }) → { el, focusFirst(), destroy() }
 * ctx: { pkg, goal, goalDetail, from, level, extra, name, phone, formLocation }
 */
export function createForm({ ctx = {}, onClose } = {}) {
  const id = "rg" + ++uid;
  const draft = loadDraft();
  // There is no IELTS package: an old link, page or draft that says so means private training, with IELTS as the goal.
  if (ctx.pkg === "ielts") ctx = { ...ctx, pkg: "private", goal: ctx.goal || "ielts" };
  if (draft.pkg === "ielts") draft.pkg = "private";
  const biz = ctx.kind === "business"; // /business: a company asks, so it gives the company and the team size
  const v = {
    name: ctx.name ?? draft.name ?? "",
    phone: ctx.phone ?? draft.phone ?? "",
    email: draft.email ?? "",
    pkg: biz ? "unsure" : PKG_SET.has(ctx.pkg) ? ctx.pkg : PKG_SET.has(draft.pkg) ? draft.pkg : "",
    goal: biz ? "work" : GOAL_SET.has(ctx.goal) ? ctx.goal : GOAL_SET.has(draft.goal) ? draft.goal : "",
    company: ctx.extra?.company ?? (biz ? draft.company : "") ?? "",
    teamSize: ctx.extra?.team_size ?? (biz ? draft.teamSize : "") ?? "",
    goalDetail: ctx.goalDetail ?? draft.goalDetail ?? "",
    time: draft.time || "",
    pref: draft.pref || "call",
  };
  const touched = {};
  let sid = draft.sid || newSubmissionId();
  let sending = false;
  let done = false;
  const refs = {};

  const root = h("div", { class: "rg-form-root" });

  function persist() {
    saveDraft({ ...v, sid });
  }

  /* ---------- field helpers ---------- */
  function field(key, label, input, opts = {}) {
    const err = h("p", { class: "rg-err", id: `${id}-${key}-err`, "aria-live": "polite" });
    refs[key + "Err"] = err;
    input.setAttribute("aria-describedby", err.id + (opts.hint ? ` ${id}-${key}-hint` : ""));
    return h(
      "div",
      { class: "rg-field" },
      h("label", { class: "rg-label", for: input.id }, label, opts.optional ? h("span", { class: "rg-opt", text: "اختياري" }) : null),
      opts.box || input,
      opts.hint ? h("p", { class: "rg-hint", id: `${id}-${key}-hint`, text: opts.hint }) : null,
      err,
    );
  }

  function chips(key, legend, options, { optional, deselect, required } = {}) {
    const err = h("p", { class: "rg-err", id: `${id}-${key}-err`, "aria-live": "polite" });
    refs[key + "Err"] = err;
    const set = h("fieldset", { class: "rg-set", "aria-describedby": err.id, "aria-required": required ? "true" : null });
    set.append(h("legend", { class: "rg-label" }, legend, optional ? h("span", { class: "rg-opt", text: "اختياري" }) : null));
    const row = h("div", { class: "rg-chips" });
    refs[key + "Inputs"] = [];
    for (const [val, text] of options) {
      const input = h("input", { type: "radio", name: `${id}-${key}`, value: val, class: "rg-chip-in" });
      if (v[key] === val) input.checked = true;
      let was = input.checked;
      input.addEventListener("pointerdown", () => { was = input.checked; });
      input.addEventListener("keydown", (e) => { if (e.key === " ") was = input.checked; });
      input.addEventListener("click", () => {
        if (deselect && was) { input.checked = false; v[key] = ""; } else v[key] = val;
        was = input.checked;
        touched[key] = true;
        persist();
        if (key === "goal") syncGoalDetail();
        if (key === "pref") syncEmailRequired();
        validateField(key, true);
      });
      refs[key + "Inputs"].push(input);
      row.append(h("label", { class: "rg-chip" }, input, h("span", { class: "rg-chip-tx", text })));
    }
    set.append(row, err);
    return set;
  }

  /* ---------- inputs ---------- */
  const nameIn = h("input", { type: "text", id: `${id}-name`, class: "rg-input", name: "name", autocomplete: "name", enterkeyhint: "next", maxlength: "80", required: "true", "aria-required": "true", value: v.name });
  nameIn.addEventListener("input", () => { v.name = nameIn.value; persist(); if (touched.name) validateField("name"); });
  nameIn.addEventListener("blur", () => { touched.name = true; validateField("name"); });

  let refusedPhone = "";
  const phone = createPhoneField({
    id: `${id}-phone`, name: "tel", value: v.phone, iso: ctx.phone ? undefined : draft.phoneIso, attrs: { enterkeyhint: "next", required: "true", "aria-required": "true" },
    onChange(s) { refusedPhone = ""; v.phone = s.text; v.phoneIso = s.iso; persist(); if (touched.phone) validateField("phone"); },
    // a number the server refused keeps its error until it is changed: clearing it here moved the button away from under the click
    onBlur() { touched.phone = true; if (!refusedPhone || refusedPhone !== phoneIn.value) validateField("phone"); },
  });
  const phoneIn = phone.input;
  v.phone = phoneIn.value; // «+971…» handed over by the level test is now a country and a number
  v.phoneIso = phone.state().iso;

  const emailIn = h("input", { type: "email", id: `${id}-email`, class: "rg-input rg-input--ltr", name: "email", autocomplete: "email", inputmode: "email", enterkeyhint: "done", dir: "ltr", maxlength: "120", value: v.email, autocapitalize: "off", spellcheck: "false" });
  emailIn.addEventListener("input", () => { v.email = emailIn.value; persist(); if (touched.email) validateField("email"); });
  emailIn.addEventListener("blur", () => { touched.email = true; validateField("email"); });

  const detailIn = h("input", { type: "text", id: `${id}-detail`, class: "rg-input", name: "goal_detail", maxlength: "200", enterkeyhint: "next", value: v.goalDetail, autocomplete: "off" });
  detailIn.addEventListener("input", () => { v.goalDetail = detailIn.value; persist(); });

  const companyIn = h("input", { type: "text", id: `${id}-company`, class: "rg-input", name: "organization", autocomplete: "organization", enterkeyhint: "next", maxlength: "80", required: "true", "aria-required": "true", value: v.company });
  companyIn.addEventListener("input", () => { v.company = companyIn.value; persist(); if (touched.company) validateField("company"); });
  companyIn.addEventListener("blur", () => { touched.company = true; validateField("company"); });

  const hp = h("input", { type: "text", name: "fx_hp", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
  const hpWrap = h("div", { class: "rg-hp", "aria-hidden": "true" }, hp);

  const nameF = field("name", "الاسم", nameIn);
  const phoneF = field("phone", "رقم الجوال", phoneIn, { box: phone.el });
  const pkgF = chips("pkg", "الباقة اللي تهمّك", PACKAGES, { required: true });
  const goalF = chips("goal", "هدفك من الإنجليزي", GOALS, { required: true });
  const detailF = h("div", { class: "rg-field rg-detail", hidden: "true" }, h("label", { class: "rg-label", for: detailIn.id }, "وش هدفك بالتحديد؟ وإذا له موعد، متى؟", h("span", { class: "rg-opt", text: "اختياري" })), detailIn);
  const companyF = biz ? field("company", "اسم الشركة", companyIn) : null;
  const teamF = biz ? chips("teamSize", "عدد الفريق", TEAM_SIZES, { optional: true, deselect: true }) : null;
  const timeF = chips("time", "أنسب وقت للتواصل", TIMES, { optional: true, deselect: true });
  const prefF = chips("pref", "طريقة التواصل", PREFS, {});
  const emailF = field("email", "الإيميل", emailIn, { optional: true });
  refs.emailLabelOpt = emailF.querySelector(".rg-opt");

  function syncGoalDetail() { detailF.hidden = v.goal !== "other"; }
  function syncEmailRequired() {
    const need = v.pref === "email";
    emailIn.required = need;
    emailIn.setAttribute("aria-required", need ? "true" : "false");
    if (refs.emailLabelOpt) refs.emailLabelOpt.hidden = need;
    if (touched.email) validateField("email");
  }

  /* ---------- validation ---------- */
  function validateField(key, quiet) {
    let msg = "";
    if (key === "name") { if (v.name.trim().length < 2) msg = COPY.errName; }
    else if (key === "phone") { const s = phone.state(); if (!s.ok) msg = s.iso === HOME ? COPY.errPhone : ERR_INTL; }
    else if (key === "company") { if (v.company.trim().length < 2) msg = "اكتب اسم الشركة."; }
    else if (key === "pkg") { if (!v.pkg) msg = COPY.errPackage; }
    else if (key === "goal") { if (!v.goal) msg = COPY.errGoal; }
    else if (key === "email") {
      const e = v.email.trim();
      if (v.pref === "email" && !e) msg = COPY.errEmailNeeded;
      else if (e && !EMAIL_RE.test(e)) msg = COPY.errEmail;
    }
    const err = refs[key + "Err"];
    if (err) err.textContent = msg;
    const inp = { name: nameIn, phone: phoneIn, email: emailIn, company: companyIn }[key];
    if (inp) inp.setAttribute("aria-invalid", msg ? "true" : "false");
    if (key === "phone") phone.setInvalid(!!msg);
    if (refs[key + "Inputs"]) refs[key + "Inputs"].forEach((i) => i.setAttribute("aria-invalid", msg ? "true" : "false"));
    return !msg;
  }

  function validateAll() {
    const order = biz ? ["name", "phone", "company", "email"] : ["name", "phone", "pkg", "goal", "email"];
    let first = null;
    for (const k of order) {
      touched[k] = true;
      if (!validateField(k) && !first) first = k;
    }
    return first;
  }
  function focusKey(k) {
    const el = { name: nameIn, phone: phoneIn, email: emailIn, company: companyIn }[k] || (refs[k + "Inputs"] && (refs[k + "Inputs"].find((i) => i.checked) || refs[k + "Inputs"][0]));
    if (el) { el.focus({ preventScroll: false }); try { el.scrollIntoView({ block: "center", behavior: "auto" }); } catch { /* ignore */ } }
  }

  /* ---------- states ---------- */
  const alertBox = h("div", { class: "rg-alert", role: "alert", hidden: "true" });
  const submitBtn = h("button", { type: "submit", class: "rg-btn rg-btn--primary", text: COPY.submit });

  function showAlert(title, body, withCall) {
    alertBox.replaceChildren(
      h("strong", { class: "rg-alert-t", text: title }),
      h("p", { class: "rg-alert-b", text: body }),
      withCall ? h("a", { class: "rg-alert-call", href: `tel:${CONTACT.phone}`, dir: "ltr" }, "اتصال: ", h("bdi", { text: CONTACT.phoneDisplay })) : null,
    );
    alertBox.hidden = false;
  }

  function setSending(on) {
    sending = on;
    submitBtn.disabled = on;
    submitBtn.setAttribute("aria-busy", on ? "true" : "false");
    submitBtn.textContent = on ? COPY.sending : (alertBox.hidden ? COPY.submit : COPY.retry);
    form.classList.toggle("is-sending", on);
  }

  function buildPayload() {
    const ph = phone.state().value; // Saudi: 05XXXXXXXX. Any other country: +…
    const attr = getAttribution() || {};
    const q = new URLSearchParams(location.search);
    const loc = ctx.formLocation || "sheet";
    const extra = {};
    if (ctx.extra && typeof ctx.extra === "object") for (const k of EXTRA_KEYS) if (ctx.extra[k]) extra[k] = String(ctx.extra[k]).slice(0, 200);
    if (biz) { extra.company = v.company.trim().slice(0, 80); if (v.teamSize) extra.team_size = v.teamSize; }
    if (ctx.level) extra.level = String(ctx.level).slice(0, 60);
    if (ctx.from) extra.from = String(ctx.from).slice(0, 60);
    const p = {
      submission_id: sid,
      form_location: loc,
      name: v.name.trim().slice(0, 80),
      phone: ph,
      package: v.pkg,
      goal: v.goal,
      goal_detail: v.goal === "other" ? v.goalDetail.trim().slice(0, 500) : "",
      contact_pref: v.pref || "call",
      contact_time: v.time,
      email: v.email.trim(),
      path: location.pathname,
      utm_source: q.get("utm_source") || attr.utm_source || "",
      utm_medium: q.get("utm_medium") || attr.utm_medium || "",
      utm_campaign: q.get("utm_campaign") || attr.utm_campaign || "",
      ref_code: getStoredRef() || "",
      visitor_id: getVisitorId() || "",
      touch: touchPayload(),
      hp: hp.value || "",
    };
    if (/^0500009\d{3}$/.test(ph)) p.test = true;
    if (Object.keys(extra).length) p.extra = extra;
    for (const k of Object.keys(p)) if (p[k] === "" || p[k] == null) delete p[k];
    if (hp.value) p.hp = hp.value;
    return p;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (sending || done) return;
    const bad = validateAll();
    if (bad) { focusKey(bad); return; }
    alertBox.hidden = true;
    setSending(true);
    persist();
    const payload = buildPayload();
    const r = await submitRegistration(payload);
    if (r.state === "ok") {
      done = true;
      track("form_submit", { form_id: "register" });
      trackSuccess({ submissionId: sid, isTest: !!payload.test, formLocation: payload.form_location, pkg: v.pkg, goal: v.goal, name: v.name.trim(), phone: payload.phone, path: payload.path });
      clearDraft();
      showThanks();
      return;
    }
    track("form_error", { form_id: "register", reason_code: r.status === 429 ? "rate_limited" : r.state === "refused" ? r.error || "refused" : "server" });
    if (r.state === "refused") {
      if (r.status === 429) showAlert("طلبات كثيرة", COPY.limited, true);
      else {
        const map = { invalid_name: "name", invalid_phone: "phone", invalid_email: "email", invalid_package: "pkg", invalid_goal: "goal" };
        const k = map[r.error];
        if (k === "phone") {
          refusedPhone = phoneIn.value;
          refs.phoneErr.textContent = phone.state().iso !== HOME ? ERR_INTL : r.message || COPY.errPhone;
          phone.setInvalid(true);
          phoneIn.setAttribute("aria-invalid", "true");
          focusKey(k);
        } else if (k) { refs[k + "Err"].textContent = r.message || ({ name: COPY.errName, email: COPY.errEmail, pkg: COPY.errPackage, goal: COPY.errGoal })[k]; focusKey(k); }
        else showAlert("راجع بياناتك", r.message || "في بيانات ما انقبلت. راجعها وجرّب مرة ثانية.", true);
      }
    } else {
      showAlert(COPY.failedTitle, COPY.failedBody, true);
    }
    setSending(false);
    if (!alertBox.hidden) { try { alertBox.scrollIntoView({ block: "center" }); } catch { /* ignore */ } }
  }

  function showThanks() {
    const nm = v.name.trim();
    let shown = nm;
    if (nm.length > 32) { const cut = nm.slice(0, 32); shown = cut.slice(0, Math.max(cut.lastIndexOf(" "), 8)).trim(); }
    // say back only what the person chose: «اتصال» is pre-selected, so it counts only when they pressed it
    const how = touched.pref || v.pref !== "call";
    const chosen = v.time && how ? "، بالطريقة والوقت اللي اخترتهم" : v.time ? "، في الوقت اللي اخترته" : how ? "، بالطريقة اللي اخترتها" : "";
    const box = h(
      "div",
      { class: "rg-thanks", tabindex: "-1", role: "status" },
      svg('<svg class="rg-tick" viewBox="0 0 48 48" width="56" height="56" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="24" fill="#15803D"/><path d="M14 25l7 7 13-15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
      h("h2", { class: "rg-thanks-t" }, "وصلنا طلبك يا ", h("bdi", { class: "rg-thanks-name", text: shown }), "."),
      h("p", { class: "rg-thanks-b", text: `بنتواصل معك خلال 24 ساعة${chosen}.` }),
      h("div", { class: "rg-thanks-links" },
        h("a", { class: "rg-btn rg-btn--primary", href: "/level-test", text: "اختبر مستواك مجاناً" }),
        h("a", { class: "rg-btn rg-btn--ghost", href: "/prices", text: "شوف الباقات" }),
      ),
      onClose ? h("button", { type: "button", class: "rg-link", onclick: onClose, text: "إغلاق" }) : null,
    );
    root.replaceChildren(box);
    root.classList.add("is-done");
    root.dispatchEvent(new CustomEvent("rg:done", { bubbles: true }));
    box.focus();
    try { box.scrollIntoView({ block: "start" }); } catch { /* ignore */ }
  }

  /* The ONLY WhatsApp mention on the form: a small secondary line, and only once CONTACT.whatsapp is set. */
  function waLine() {
    const url = whatsappUrl("السلام عليكم، سجّلت اهتمامي من موقع طلاقة وأبي أكمل معكم.");
    return url ? h("a", { class: "rg-wa", href: url, target: "_blank", rel: "noopener noreferrer", "data-cta": "register_wa_secondary", text: "أو راسلنا واتساب" }) : null;
  }

  /* ---------- assemble ---------- */
  const form = h("form", { class: "rg-form", "data-form": "register", novalidate: "true", autocomplete: "on", "aria-label": COPY.title, onsubmit: onSubmit },
    nameF, phoneF, ...(biz ? [companyF, teamF] : [pkgF, goalF, detailF]), timeF, prefF, emailF, hpWrap, alertBox,
    h("div", { class: "rg-foot" }, submitBtn, waLine()),
  );
  root.append(form);
  syncGoalDetail();
  syncEmailRequired();

  return {
    el: root,
    focusFirst() { nameIn.focus({ preventScroll: true }); },
    destroy() { phone.destroy(); },
  };
}

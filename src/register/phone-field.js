/* The phone field with a country code, for the level test (through PhoneField.jsx) and the register form (page and sheet).
 * Plain DOM, so the static guide pages can use it too. The rules are in phone-intl.js.
 *   [ +966 ▾ | 5X XXX XXXX ]   the code opens a list: a bottom sheet on a phone, a dropdown on a wide screen.
 * The list lives inside the dialog the field is in (everything outside the register sheet is inert), else on <body>. */
import "./phone-field.css";
import { h, svg } from "./dom";
import { cleanTyping } from "./phone";
import { COUNTRIES_URL, FIRST, HOME, dialOf, isCountry, readPhone, searchCountries, splitIntl } from "./phone-intl";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { timedFetch } from "../lib/timedFetch";

const CHEVRON = '<svg class="pf-chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const CHECK = '<svg class="pfl-check" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false"><path d="M3.5 9.5l3.6 3.6 7.4-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ltr = (text, cls) => h("span", { class: cls, dir: "ltr", text });
let uid = 0;

/* ---- the full list: asked for when a list is first opened, once per page ---- */
let all = null;
let asking = null;
function loadAll() {
  asking ??= timedFetch(COUNTRIES_URL, {}, 10000).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((rows) => {
    if (!Array.isArray(rows) || rows.length < 200) throw new Error("countries");
    all = rows;
    return rows;
  }).catch((e) => { asking = null; throw e; });
  return asking;
}
function nameOf(iso) {
  const row = (all || FIRST).find((r) => r[0] === iso);
  if (row) return row[1];
  try { return new Intl.DisplayNames(["ar"], { type: "region" }).of(iso) || ""; } catch { return ""; } // old browser: the code alone
}

/* ---- the open list ---- */
let openList = null;
/** The register sheet asks this first: while a list is open, Escape and Tab belong to it. */
export const isListOpen = () => !!openList;

function showList({ anchor, field, current, onPick, onClose }) {
  const id = "pfl" + ++uid;
  const sheet = window.innerWidth < 760 || window.innerHeight < 520;
  const vv = window.visualViewport;
  let closed = false, rows = all || FIRST, failed = false, waiting = !all, active = current, shown = [];

  const search = h("input", {
    type: "text", class: "pfl-search", id: `${id}-q`, role: "combobox", "aria-expanded": "true", "aria-autocomplete": "list", "aria-controls": `${id}-list`,
    "aria-label": "البحث باسم الدولة أو رمزها", placeholder: "اسم الدولة أو رمزها", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "done",
  });
  const list = h("div", { class: "pfl-list", id: `${id}-list`, role: "listbox", "aria-label": "الدول", tabindex: "-1" });
  const note = h("div", { class: "pfl-note", role: "status" });
  const scroll = h("div", { class: "pfl-scroll" }, list, note);
  const panel = h("div", { class: "pfl-panel", role: "dialog", "aria-modal": sheet ? "true" : null, "aria-label": "رمز الدولة", tabindex: "-1" },
    sheet ? h("div", { class: "pfl-head" }, h("p", { class: "pfl-title", text: "رمز الدولة" }), h("button", { type: "button", class: "pfl-x", "aria-label": "إغلاق", onclick: () => close() }, svg(CROSS))) : null,
    h("div", { class: "pfl-searchrow" }, search),
    scroll);
  const layer = h("div", { class: `pfl ${sheet ? "is-sheet" : "is-drop"}`, dir: "rtl" }, h("div", { class: "pfl-scrim", onclick: () => close() }), panel);

  const optionId = (iso) => `${id}-${iso}`;
  function option(r) {
    const on = r[0] === current;
    return h("div", { class: "pfl-opt", role: "option", id: optionId(r[0]), "data-iso": r[0], "aria-selected": on ? "true" : "false" },
      h("span", { class: "pfl-name", text: r[1] }), on ? svg(CHECK) : null, ltr("+" + r[3], "pfl-dial"));
  }
  function setActive(iso, into) {
    list.querySelector(".is-active")?.classList.remove("is-active");
    active = iso;
    const el = iso && document.getElementById(optionId(iso));
    if (el) el.classList.add("is-active");
    for (const x of [search, list]) { if (el) x.setAttribute("aria-activedescendant", el.id); else x.removeAttribute("aria-activedescendant"); }
    if (el && into) {
      const a = el.getBoundingClientRect(), b = scroll.getBoundingClientRect();
      if (a.top < b.top + 40) scroll.scrollTop -= b.top + 40 - a.top;
      else if (a.bottom > b.bottom) scroll.scrollTop += a.bottom - b.bottom + 4;
    }
  }
  function render() {
    const q = search.value.trim();
    shown = searchCountries(rows, q);
    if (q) list.replaceChildren(...shown.map(option));
    else {
      const more = shown.slice(FIRST.length);
      list.replaceChildren(
        h("div", { role: "group", "aria-label": "الأقرب" }, shown.slice(0, FIRST.length).map(option)),
        ...(more.length ? [h("div", { role: "group", "aria-labelledby": `${id}-more` }, h("div", { class: "pfl-sep", id: `${id}-more`, text: "باقي الدول" }), more.map(option))] : []),
      );
    }
    if (waiting) note.replaceChildren(h("p", { text: "جاري تحميل باقي الدول…" }));
    else if (failed) {
      note.replaceChildren(
        h("p", null, "ما تحمّلت باقي الدول. يكفي كتابة رمز الدولة مع الرقم في الخانة نفسها، مثل ", ltr("+44"), "."),
        h("button", { type: "button", class: "pfl-retry", onclick: () => { search.focus({ preventScroll: true }); fill(); } }, "إعادة التحميل"));
    } else if (!shown.length) note.replaceChildren(h("p", { text: "ما فيه دولة بهذا الاسم أو الرمز." }));
    else note.replaceChildren();
    note.hidden = !note.childNodes.length;
  }
  function fill() {
    waiting = true; failed = false; render(); setActive(active);
    loadAll().then((r) => { rows = r; waiting = false; }, () => { waiting = false; failed = true; }).then(() => {
      if (closed) return;
      const top = scroll.scrollTop;
      render();
      scroll.scrollTop = top;
      if (search.value.trim()) setActive(shown.some((r) => r[0] === active) ? active : shown[0]?.[0]);
      else setActive(active, top === 0);
    });
  }
  function move(step) {
    if (!shown.length) return;
    const i = shown.findIndex((r) => r[0] === active);
    const j = i < 0 ? (step > 0 ? 0 : shown.length - 1) : Math.min(shown.length - 1, Math.max(0, i + step));
    setActive(shown[j][0], true);
    if (j === 0) scroll.scrollTop = 0;
  }

  /* Glued to the VISUAL viewport: the sheet and its search box stay above the on-screen keyboard. */
  function place() {
    const top = vv ? vv.offsetTop : 0, left = vv ? vv.offsetLeft : 0;
    const hgt = vv ? vv.height : window.innerHeight, wid = vv ? vv.width : window.innerWidth;
    if (sheet) {
      layer.style.top = top + "px";
      layer.style.height = hgt + "px";
      layer.classList.toggle("is-short", hgt < 420); // the keyboard is up on a small screen: the title gives its place to the list
      return;
    }
    const a = field.getBoundingClientRect();
    const below = top + hgt - a.bottom - 14, above = a.top - top - 14;
    const up = below < 280 && above > below;
    const width = Math.min(Math.max(a.width, 320), 420, wid - 16);
    panel.style.width = width + "px";
    panel.style.left = Math.min(Math.max(a.left, left + 8), left + wid - width - 8) + "px";
    panel.style.maxHeight = Math.max(160, Math.min(400, up ? above : below)) + "px";
    panel.style.top = up ? "auto" : a.bottom + 6 + "px";
    panel.style.bottom = up ? document.documentElement.clientHeight - a.top + 6 + "px" : "auto";
  }

  /* Capture phase, like the register sheet: that one steps aside while a list is open. */
  function onKey(e) {
    if (e.isComposing) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === "Tab") {
      e.preventDefault(); e.stopPropagation();
      const stops = Array.from(panel.querySelectorAll("input,button")).filter((x) => x.offsetParent !== null);
      const i = stops.indexOf(document.activeElement);
      (stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length] || (e.shiftKey ? stops[stops.length - 1] : stops[0])).focus();
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 7, PageUp: -7 }[e.key];
    if (step) { e.preventDefault(); layer.classList.add("is-keys"); move(step); return; }
    if (e.target && e.target.tagName === "BUTTON" && panel.contains(e.target)) return;
    if (e.key === "Enter") { e.preventDefault(); if (active && shown.some((r) => r[0] === active)) pick(active); return; }
    // typing with the list focused goes to the search box
    if (document.activeElement !== search && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) search.focus({ preventScroll: true });
  }
  // The background moved under a dropdown (wheel over the page): follow the field.
  const onScroll = (e) => { if (!sheet && !panel.contains(e.target)) place(); };

  function pick(iso) { close(true); onPick(iso); }
  function close(picked) {
    if (closed) return;
    closed = true;
    openList = null;
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("resize", place);
    if (vv) { vv.removeEventListener("resize", place); vv.removeEventListener("scroll", place); }
    layer.remove();
    if (sheet) unlockScroll();
    onClose();
    if (picked !== true) anchor.focus({ preventScroll: true });
  }

  search.addEventListener("input", () => { render(); scroll.scrollTop = 0; setActive(search.value.trim() ? shown[0]?.[0] : current); });
  list.addEventListener("click", (e) => { const o = e.target.closest("[data-iso]"); if (o) pick(o.getAttribute("data-iso")); });
  list.addEventListener("pointermove", (e) => { const o = e.pointerType === "mouse" && e.target.closest("[data-iso]"); if (o && o.getAttribute("data-iso") !== active) setActive(o.getAttribute("data-iso")); });

  document.addEventListener("keydown", onKey, true);
  document.addEventListener("scroll", onScroll, true);
  window.addEventListener("resize", place);
  if (vv) { vv.addEventListener("resize", place); vv.addEventListener("scroll", place); }
  (field.closest('[role="dialog"]') || document.body).append(layer);
  if (sheet) lockScroll();
  place();
  if (all) { render(); setActive(current, true); } else fill();
  // On a phone the search box is not focused by itself: the keyboard would hide most of the list before it is seen.
  (sheet ? list : search).focus({ preventScroll: true });
  place(); // the field left just now may have shown its error line and moved this one
  openList = { close };
  return openList;
}

/* ---- the field ---- */
/**
 * createPhoneField({ id, value, iso, name, attrs, onChange, onBlur })
 *   value     what is already known: «05…», «+971…» (sets the country), or half a number from a draft
 *   onChange  (state) after every change; state = readPhone(...) + { text }, `text` is what stands in the input
 *   onBlur    the person left the field (not when they went to choose the country)
 *   keepHome  a typed «+966…» stays in the input as typed (the meeting form sends a Saudi number's digits as typed)
 *   strayPlus «+5…» stays in the input while it can still be a Saudi number typed with a stray plus (the checkout forms)
 * → { el, input, state(), setValue(v), setReadOnly(bool), setInvalid(bool), destroy() }
 */
export function createPhoneField({ id, value = "", iso: startIso, name, attrs = {}, keepHome = false, strayPlus = false, onChange, onBlur }) {
  let iso = isCountry(startIso) ? startIso : HOME;
  let list = null;
  let choosing = false; // the list is opening: leaving the input for it is not «finished typing»

  const code = h("span", { class: "pf-dial", "aria-hidden": "true" });
  const btn = h("button", { type: "button", class: "pf-code", "aria-haspopup": "dialog", "aria-expanded": "false", onclick: toggle }, code, svg(CHEVRON));
  const input = h("input", { type: "tel", id, name, class: "pf-input", inputmode: "tel", autocomplete: "tel", dir: "ltr", maxlength: "32", ...attrs });
  const said = h("span", { class: "pf-sr", role: "status" });
  const el = h("div", { class: "pf", dir: "ltr" }, btn, input, said);

  function paint() {
    code.textContent = "+" + dialOf(iso);
    btn.setAttribute("aria-label", `رمز الدولة: ${[nameOf(iso), `+${dialOf(iso)}`].filter(Boolean).join(" ")}`);
    btn.setAttribute("data-iso", iso);
    input.setAttribute("placeholder", iso === HOME ? "5X XXX XXXX" : "");
  }
  function setCountry(next) {
    if (next === iso) return;
    iso = next;
    paint();
  }
  const state = () => ({ ...readPhone(input.value, iso), text: input.value });
  const changed = () => { if (onChange) onChange(state()); };

  /** Clean what was typed, pasted or filled by the browser. «+971…» and «00971…» move into the code button. */
  function absorb() {
    const typed = input.value;
    const clean = cleanTyping(typed);
    const intl = splitIntl(clean, iso);
    // «+5XXXXXXXX» and the like were always read as a Saudi number typed with a stray plus: leave them
    const maybeSaudi = strayPlus && iso === HOME && /^\s*\+\s*5/.test(clean) && clean.replace(/\D/g, "").length <= 9; // «+500…» is not yet +500
    if (intl && !maybeSaudi && !(intl.iso !== HOME && iso === HOME && readPhone(clean, iso).iso === HOME)) {
      const was = iso;
      setCountry(intl.iso);
      const rest = keepHome && intl.iso === HOME ? clean : intl.rest;
      if (rest !== typed) {
        input.value = rest;
        try { if (document.activeElement === input) input.setSelectionRange(rest.length, rest.length); } catch { /* ignore */ }
      }
      if (was !== iso) said.textContent = btn.getAttribute("aria-label");
    } else if (clean !== typed) {
      const pos = input.selectionStart;
      input.value = clean;
      try { input.setSelectionRange(pos, pos); } catch { /* ignore */ }
    }
  }
  const onInput = () => { absorb(); changed(); };
  input.addEventListener("input", onInput);
  input.addEventListener("change", onInput); // some browsers fill a saved number with a change event only
  // Focus stays where it is until the list is open. Else the field above is left on mouse down, its error line appears,
  // the button moves, and the click lands beside it.
  btn.addEventListener("mousedown", (e) => e.preventDefault());
  input.addEventListener("blur", (e) => {
    if (choosing || list || e.relatedTarget === btn) return;
    if (onBlur) onBlur();
  });

  function toggle() {
    if (list) return;
    choosing = true;
    btn.setAttribute("aria-expanded", "true");
    list = showList({
      anchor: btn, field: el, current: iso,
      onPick(next) {
        const kept = keepHome && next !== HOME && splitIntl(input.value, HOME); // a «+966…» left in the input: the code goes
        if (kept && kept.iso === HOME) input.value = kept.rest;
        setCountry(next);
        if (/^\s*(\+|00)/.test(input.value)) input.value = input.value.replace(/^\s*(\+|00)+/, ""); // an unfinished code: the chosen country replaces it
        paint(); // the full list may have brought a better name
        input.focus();
        try { input.setSelectionRange(input.value.length, input.value.length); } catch { /* ignore */ }
        changed();
      },
      onClose() { list = null; btn.setAttribute("aria-expanded", "false"); },
    });
    choosing = false;
  }

  input.value = String(value || "");
  absorb();
  paint();

  return {
    el, input, state,
    /** Put a number in from outside (a stored try): «+…» sets the country, anything else is read as Saudi. */
    setValue(v) { iso = HOME; input.value = String(v || ""); absorb(); paint(); changed(); },
    setReadOnly(on) { el.classList.toggle("is-locked", !!on); input.readOnly = !!on; btn.disabled = !!on; },
    setInvalid(on) { el.classList.toggle("is-invalid", !!on); input.setAttribute("aria-invalid", on ? "true" : "false"); },
    destroy() { if (list) list.close(true); },
  };
}

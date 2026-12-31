import "./register.css";
import { h, svg } from "./dom";
import { createForm, cleanLocation } from "./form";
import { COPY } from "./config";
import { isListOpen } from "./phone-field";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { trackOpen } from "./tracking";

let current = null;
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),select,textarea,[tabindex]:not([tabindex="-1"])';
const reduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function openSheet(ctx = {}) {
  if (current) return current;
  const opener = ctx.returnTo || document.activeElement;
  const formLocation = cleanLocation(ctx.formLocation || ctx.from, "sheet");
  const titleId = "rg-title";

  const form = createForm({ ctx: { ...ctx, formLocation }, onClose: close });
  const closeBtn = h("button", { type: "button", class: "rg-x", "aria-label": COPY.close, onclick: close },
    svg('<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'));
  const dialog = h("div", { class: "rg-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, tabindex: "-1" },
    h("div", { class: "rg-grab", "aria-hidden": "true" }),
    h("div", { class: "rg-head" },
      h("div", { class: "rg-head-tx" }, h("h2", { class: "rg-title", id: titleId, text: COPY.title }), h("p", { class: "rg-lead", text: COPY.lead })),
      closeBtn),
    h("div", { class: "rg-scroll" }, form.el),
  );
  form.el.addEventListener("rg:done", () => layer.classList.add("is-done"));
  const scrim = h("div", { class: "rg-scrim", onclick: close });
  const layer = h("div", { class: "rg rg-layer" }, scrim, dialog);

  // Keep the layer glued to the VISUAL viewport so the sheet stays above the iOS keyboard.
  const vv = window.visualViewport;
  const fit = () => {
    const hgt = vv ? vv.height : window.innerHeight;
    layer.style.setProperty("--rg-vh", hgt + "px");
    layer.style.setProperty("--rg-top", (vv ? vv.offsetTop : 0) + "px");
  };
  fit();
  if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }

  // Everything behind the sheet is unreachable for keyboard and screen readers.
  const dimmed = [];
  for (const el of Array.from(document.body.children)) {
    if (el.tagName === "SCRIPT" || el.tagName === "STYLE") continue;
    dimmed.push([el, el.hasAttribute("inert"), el.getAttribute("aria-hidden")]);
    el.setAttribute("inert", ""); el.setAttribute("aria-hidden", "true");
  }
  document.body.append(layer);
  lockScroll();

  function onKey(e) {
    if (isListOpen()) return; // the country list is on top: Escape and Tab are its own
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    // Safari without "Tab highlights each item" skips buttons: whatever happens, focus must not leave the dialog.
    setTimeout(() => { if (!closed && !dialog.contains(document.activeElement)) { const f = dialog.querySelector(FOCUSABLE); (e.shiftKey ? Array.from(dialog.querySelectorAll(FOCUSABLE)).pop() : f)?.focus(); } }, 0);
    const items = Array.from(dialog.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) { e.preventDefault(); dialog.focus(); return; }
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  document.addEventListener("keydown", onKey, true);

  let closed = false;
  function closeNow() {
    if (closed) return;
    closed = true;
    form.destroy();
    document.removeEventListener("keydown", onKey, true);
    if (vv) { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); }
    layer.remove();
    for (const [el, hadInert, aria] of dimmed) {
      if (!hadInert) el.removeAttribute("inert");
      if (aria == null) el.removeAttribute("aria-hidden"); else el.setAttribute("aria-hidden", aria);
    }
    unlockScroll();
    current = null;
    try { if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true }); } catch { /* ignore */ }
  }
  function close() {
    if (closed) return;
    if (reduced()) { closeNow(); return; }
    layer.classList.add("is-leaving");
    setTimeout(closeNow, 220);
  }

  current = { close };
  requestAnimationFrame(() => {
    layer.classList.add("is-in");
    form.focusFirst();
  });
  trackOpen({ form_location: formLocation, mode: "sheet" });
  return current;
}

/** Inline mode for the /register page. Returns the form handle. */
export function mountPage(host, ctx = {}) {
  const formLocation = cleanLocation(ctx.formLocation || ctx.from, "register_page");
  const form = createForm({ ctx: { ...ctx, formLocation } });
  host.replaceChildren(form.el);
  trackOpen({ form_location: formLocation, mode: "page" });
  return form;
}

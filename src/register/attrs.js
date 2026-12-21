// How a CTA asks for the registration sheet. Pure (no DOM, no React): used by React components AND by the
// static page generators (scripts/*.mjs run in Node). The href is the no-JS / new-tab fallback: /register?...
import { registerHref } from "./open.js";

const MAP = [["pkg", "data-register-pkg"], ["goal", "data-register-goal"], ["from", "data-register-from"], ["level", "data-register-level"], ["detail", "data-register-detail"], ["kind", "data-register-kind"], ["plan", "data-register-plan"]];

/** {href, "data-register":"", "data-register-pkg":…} for React spreads. */
export function registerAttrObj(ctx = {}) {
  const o = { href: registerHref(ctx), "data-register": "" };
  for (const [k, a] of MAP) if (ctx[k]) o[a] = String(ctx[k]);
  return o;
}

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** The same as an HTML attribute string for generators: ` href="…" data-register …`. */
export function registerAttrs(ctx = {}) {
  return Object.entries(registerAttrObj(ctx)).map(([k, v]) => (v === "" ? ` ${k}` : ` ${k}="${esc(v)}"`)).join("");
}

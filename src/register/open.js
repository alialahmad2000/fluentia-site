// Public API (phase 3 uses exactly this):
//   openRegister({ pkg, goal, from, level, goalDetail, extra, name, phone, formLocation })  → opens the sheet
//   installRegisterOpener()  → any <a|button data-register …> on the page opens the sheet
//   registerHref({ pkg, goal, from })  → "/register?pkg=…&goal=…&from=…" (the no-JS / new-tab fallback)
const PKGS = ["asas", "tamayuz", "private", "intensive", "ielts", "unsure"];
const GOALS = ["work", "ielts", "step", "conversation", "other"];

export function registerHref({ pkg, goal, from, kind, level, plan } = {}) {
  const q = new URLSearchParams();
  if (pkg) q.set("pkg", pkg);
  if (goal) q.set("goal", goal);
  if (from) q.set("from", from);
  if (kind) q.set("kind", kind);
  if (level) q.set("level", level);
  if (plan) q.set("plan", plan);
  const s = q.toString();
  return "/register" + (s ? "?" + s : "");
}

/** What the page we're on already tells us. */
export function inferContext(pathname = "") {
  const p = pathname.replace(/\/+$/, "");
  const c = {};
  if (/^\/guide\/ielts/.test(p)) { c.pkg = "private"; c.goal = "ielts"; } // no IELTS group package: private training
  else if (p === "/ielts") c.goal = "ielts"; // the self-study program's own page
  else if (/^\/guide\/step/.test(p) || p === "/step") c.goal = "step";
  else if (p === "/private") c.pkg = "private";
  else if (p === "/intensive") c.pkg = "intensive";
  else if (p === "/executive") c.goal = "work";
  else if (p === "/business") c.kind = "business";
  return c;
}

export function contextFromQuery(search = "") {
  const q = new URLSearchParams(search);
  const c = {};
  if (PKGS.includes(q.get("pkg"))) c.pkg = q.get("pkg");
  if (GOALS.includes(q.get("goal"))) c.goal = q.get("goal");
  if (q.get("from")) c.from = q.get("from");
  if (q.get("kind") === "business") c.kind = "business";
  if (q.get("level")) c.level = q.get("level").slice(0, 60);
  if (q.get("plan")) c.extra = { plan: q.get("plan").slice(0, 60) };
  return c;
}

export function contextFromElement(el) {
  const d = el.dataset || {};
  const c = {};
  if (PKGS.includes(d.registerPkg)) c.pkg = d.registerPkg;
  if (GOALS.includes(d.registerGoal)) c.goal = d.registerGoal;
  if (d.registerFrom) c.from = d.registerFrom;
  if (d.registerLevel) c.level = d.registerLevel;
  if (d.registerDetail) c.goalDetail = d.registerDetail;
  if (d.registerKind === "business") c.kind = "business";
  if (d.registerPlan) c.extra = { plan: d.registerPlan };
  return c;
}

export async function openRegister(opts = {}) {
  const { openSheet } = await import("./sheet");
  const ctx = { ...inferContext(location.pathname), ...opts };
  return openSheet(ctx);
}

export function installRegisterOpener() {
  if (typeof document === "undefined" || window.__flRegisterOpener) return;
  window.__flRegisterOpener = true;
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = e.target && e.target.closest && e.target.closest("[data-register]");
    if (!el) return;
    e.preventDefault();
    openRegister({ ...contextFromElement(el), returnTo: el }).catch(() => {
      const href = el.getAttribute("href");
      if (href) location.href = href;
    });
  });
}

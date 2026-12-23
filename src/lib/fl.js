/**
 * fl — the React side's door to the one measurement layer, public/t/fl-track.js (window.FL).
 * If that file is blocked or missing, every helper here answers "nothing" and the page carries on.
 */
export function fl() {
  return (typeof window !== "undefined" && window.FL) || null;
}

/** Has the visitor accepted this kind? kind = "analytics" | "marketing". No choice yet = false. */
export function allowed(kind) {
  try { return !!fl()?.consent.get()?.[kind]; } catch { return false; }
}

/** Runs `fn` once, now or as soon as the visitor accepts `kind` on this page. Never runs without it. */
export function whenAllowed(kind, fn) {
  if (allowed(kind)) { fn(); return; }
  let done = false;
  fl()?.consent.on((c) => { if (!done && c[kind]) { done = true; fn(); } });
}

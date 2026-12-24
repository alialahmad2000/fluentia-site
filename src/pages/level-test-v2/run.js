/* Local persistence for one attempt (resume after refresh) and the ids this
 * device has already seen (fresh items on a retake). Storage can be missing
 * (private mode) — every call degrades to "nothing saved". */
const RUN = 'lt2_run';
const SEEN = 'lt2_seen';
const TTL = 3 * 86400_000;

export function readRun() {
  if (typeof window === 'undefined') return null;
  try {
    const r = JSON.parse(localStorage.getItem(RUN) || 'null');
    if (!r || r.v !== 1) return null;
    if (Date.now() - (r.updated || 0) > TTL) { clearRun(); return null; } // typed text must not outlive the saved test
    return r;
  } catch { return null; }
}
/** A finished test keeps the time it was finished: opening the result again does not keep it longer. */
export function writeRun(r) {
  if (!r.done && readRun()?.done) return; // another tab finished a test: this tab's half test never replaces a result («أعد الاختبار» clears it first)
  try { localStorage.setItem(RUN, JSON.stringify({ ...r, updated: (r.done && r.doneAt) || Date.now() })); } catch { /* none */ }
}
/** What is saved on this device: 'test' to continue, 'result' to open, 'broken' = a finished test we cannot draw, null = nothing. */
export function runKind(r) {
  if (!r) return null;
  if (!r.done) return 'test';
  const x = r.result;
  const ok = x && Number.isInteger(x.lvl) && x.lvl >= 0 && x.lvl <= 5 && x.level?.cefr && x.level.ar && x.level.code
    && ['high', 'medium', 'low'].includes(x.confidence) && Array.isArray(x.skills);
  return ok ? 'result' : 'broken';
}
export function clearRun() {
  try { localStorage.removeItem(RUN); } catch { /* none */ }
}
export function readSeen() {
  try { const s = JSON.parse(localStorage.getItem(SEEN) || '[]'); return Array.isArray(s) ? s : []; } catch { return []; }
}
export function addSeen(ids) {
  try {
    const s = [...new Set([...readSeen(), ...ids])].slice(-400);
    localStorage.setItem(SEEN, JSON.stringify(s));
  } catch { /* none */ }
}
export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

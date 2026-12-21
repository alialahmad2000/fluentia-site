// Typed answers survive an accidental close (and a reload) for the tab's lifetime. Cleared on success.
const KEY = "fl_register_draft_v1";
export function loadDraft() {
  try { return JSON.parse(sessionStorage.getItem(KEY) || "null") || {}; } catch { return {}; }
}
export function saveDraft(d) {
  try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ }
}
export function clearDraft() {
  try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
}

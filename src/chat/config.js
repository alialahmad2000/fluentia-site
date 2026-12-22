// «راسلنا» — the constants and the little local state shared by the launcher (every page) and the panel (on demand).
// API: fluentia-lms docs/site-chat/CONTRACT.md.
export const ENDPOINT = "https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/site-chat";
export const FALLBACK = "/api/chat-fallback";
const KEY = "fluentia_chat_v1";
export const STORE_KEY = KEY;
let mem = null; // storage blocked (private mode): the thread lives as long as the page

export function load() {
  try {
    const s = localStorage.getItem(KEY);
    if (s) return JSON.parse(s) || {};
  } catch { /* blocked or corrupt */ }
  return mem ? { ...mem } : {};
}

export function save(state) {
  mem = state;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* memory only */ }
}

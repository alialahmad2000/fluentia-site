import { ENDPOINT, FALLBACK_ENDPOINT, TIMEOUT_MS } from "./config";

async function post(url, payload, ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctl.signal,
      keepalive: false,
    });
    let body = null;
    try { body = await res.json(); } catch { /* not json */ }
    return { status: res.status, body };
  } catch {
    return { status: 0, body: null }; // network error / timeout
  } finally {
    clearTimeout(t);
  }
}

const isOk = (r) => r.status >= 200 && r.status < 300 && r.body && r.body.ok === true;
// 4xx (validation) and 429 (rate limit) are an answer, not an outage.
const isRefusal = (r) => r.status >= 400 && r.status < 500;

/**
 * Returns { state: "ok"|"refused"|"failed", via?: "primary"|"fallback", error?, message? }.
 * The same payload (same submission_id) goes to both endpoints.
 */
export async function submitRegistration(payload) {
  const a = await post(ENDPOINT, payload, TIMEOUT_MS);
  if (isOk(a)) return { state: "ok", via: "primary" };
  if (isRefusal(a)) {
    return { state: "refused", status: a.status, error: a.body?.error || "invalid", message: a.body?.message_ar || "" };
  }
  const b = await post(FALLBACK_ENDPOINT, payload, TIMEOUT_MS);
  if (isOk(b)) return { state: "ok", via: "fallback" };
  if (isRefusal(b) && b.status !== 404 && b.status !== 405) {
    return { state: "refused", status: b.status, error: b.body?.error || "invalid", message: b.body?.message_ar || "" };
  }
  return { state: "failed" };
}

export function newSubmissionId() {
  try { if (crypto.randomUUID) return crypto.randomUUID(); } catch { /* old browser */ }
  const b = new Uint8Array(16);
  (crypto.getRandomValues ? crypto.getRandomValues(b) : b.forEach((_, i) => (b[i] = Math.random() * 256)));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

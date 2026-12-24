/**
 * «انضم لقائمة الانتظار» — the only door to the join-apply edge function
 * (fluentia-lms docs/join-system/CONTRACT.md §3). The page never reads the
 * database; every step is one POST here. Never throws: a network failure comes
 * back as { ok:false, error:'network' } so the page can say so in plain Arabic.
 *
 * VITE_JOIN_ENDPOINT overrides the URL for local work against a mock.
 */
import { getAttribution, getOppref, touchPayload } from '../../lib/attribution';
import { getVisitorId } from '../../utils/affiliateTracking';
import { timedFetch } from '../../lib/timedFetch';

export const ENDPOINT =
  (import.meta.env && import.meta.env.VITE_JOIN_ENDPOINT) ||
  'https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/join-apply';

export const TOKEN_KEY = 'fl_join_token';
const TOKEN_RE = /^[A-Za-z0-9_-]{16,128}$/;
const URL_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ttclid', 'fbclid', 'gclid', 'wave'];

export function readToken() {
  try {
    const v = window.localStorage.getItem(TOKEN_KEY);
    return v && TOKEN_RE.test(v) ? v : null;
  } catch { return null; }
}
export function saveToken(t) {
  try { if (t && TOKEN_RE.test(t)) window.localStorage.setItem(TOKEN_KEY, t); } catch { /* private mode */ }
}
export function clearToken() {
  try { window.localStorage.removeItem(TOKEN_KEY); } catch { /* private mode */ }
}
export function validToken(t) {
  return typeof t === 'string' && TOKEN_RE.test(t);
}

/** Put ?t=<token> in the address bar (no reload) so the link itself resumes on any device. */
export function pinTokenInUrl(token) {
  try {
    const u = new URL(window.location.href);
    if (u.searchParams.get('t') === token) return;
    u.searchParams.set('t', token);
    window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
  } catch { /* old browser: localStorage still resumes */ }
}

/** What `start` carries: src, utm, page, l, r, t (CONTRACT §3). */
export function startContext(pathname) {
  const out = { page: pathname, utm: {} };
  try {
    const q = new URLSearchParams(window.location.search);
    for (const k of URL_KEYS) { const v = q.get(k); if (v) out.utm[k] = v.slice(0, 300); }
    if (!out.utm.utm_source) {
      const a = getAttribution();
      for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) if (a && a[k]) out.utm[k] = String(a[k]).slice(0, 300);
    }
    const opp = getOppref();
    if (opp) out.utm.oppref = opp.slice(0, 300);
    if (document.referrer && !document.referrer.startsWith(window.location.origin)) out.utm.referrer = document.referrer.slice(0, 300);
    // Arrived from our own page (/meeting, a guide, /private)? Keep the external referrer host the first touch stored.
    if (!out.utm.referrer) { const a = getAttribution(); if (a && a.referrer) out.utm.referrer = String(a.referrer).slice(0, 300); }
    out.utm.landing = (window.location.pathname + window.location.search).slice(0, 300);
    const pkg = q.get('pkg');
    if (pkg) out.utm.pkg = pkg.slice(0, 40);
    // /join with no src keeps the attribution the campaign page had (D19).
    out.src = (q.get('src') || '').slice(0, 80) || (/^\/join\/?$/.test(pathname) ? 'join_page' : pathname === '/apply' ? 'apply_page' : 'start_page');
    const l = q.get('l'); if (l) out.l = l.slice(0, 128);
    const r = q.get('r'); if (r) out.r = r.slice(0, 40);
    const t = q.get('t'); if (validToken(t)) out.t = t;
  } catch { /* attribution is best-effort */ }
  try { out.visitor_id = getVisitorId(); } catch { /* none */ }
  out.touch = touchPayload();
  return out;
}

export async function call(action, body = {}) {
  try {
    const res = await timedFetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...body }),
    }, 15000); // no answer in 15 s = 'network' (the page then offers a call link)
    const j = await res.json().catch(() => null);
    if (!j || typeof j !== 'object') return { ok: false, error: res.ok ? 'bad_response' : `http_${res.status}` };
    return j;
  } catch {
    return { ok: false, error: 'network' };
  }
}

/** PUT a blob to a signed Storage upload URL. */
export async function putSigned(url, blob, mime) {
  try {
    const res = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': mime || blob.type || 'application/octet-stream', 'x-upsert': 'false' },
      body: blob,
    });
    return res.ok;
  } catch { return false; }
}

/** Test personas (CONTRACT §5): no ad events, ever. */
export function isTestPhone(p) {
  const d = String(p || '').replace(/[^\d]/g, '').replace(/^966/, '0').replace(/^5/, '05');
  return /^05000096(1[1-9])$/.test(d);
}

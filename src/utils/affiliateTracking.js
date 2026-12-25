import { cleanUrl } from '../lib/cleanUrl';
import { fl, whenAllowed } from '../lib/fl';

const REF_COOKIE = 'flu_ref';
const COOKIE_DAYS = 30; // the partner terms: 30 days (the app uses the same)
const SUPABASE_URL = 'https://nmjexpuycmqcxuxljier.supabase.co';

// localStorage THROWS (not just returns null) when site data is blocked —
// Safari's «Block All Cookies», some in-app browsers. main.jsx calls
// captureRefFromUrl() before React mounts, so one unguarded read blanked every
// page of the site for those visitors. Same behaviour otherwise.
function lsGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function lsSet(key, value) {
  try { localStorage.setItem(key, value); } catch { /* this visit only */ }
}
function lsRemove(key) {
  try { localStorage.removeItem(key); } catch { /* nothing stored */ }
}

/** The shared anonymous id (cookie flu_touch on .fluentia.academy). null until the visitor accepts analytics: callers send null. */
export function getVisitorId() {
  return fl()?.visitorId() || null;
}

function setCookie(name, value, days) {
  const d = new Date();
  d.setTime(d.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${d.toUTCString()};path=/;SameSite=Lax`;
}

function getCookie(name) {
  const m = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return m ? m[2] : null;
}

export function getStoredRef() {
  const cookie = getCookie(REF_COOKIE);
  let saved = null;
  try { saved = JSON.parse(lsGet(REF_COOKIE)); } catch { /* unreadable: the cookie decides */ }
  // Some cookies were written for 60 days. The save time kept beside the code decides, so none counts past 30.
  if (saved && (!cookie || saved.code === cookie) && Date.now() - saved.at > COOKIE_DAYS * 24 * 60 * 60 * 1000) {
    clearStoredRef();
    return null;
  }
  return cookie || saved?.code || null;
}

export function captureRefFromUrl() {
  // /checkout/welcome?ref=<opaque payment token> is NOT an invite code
  if (/^\/checkout\/welcome\/?$/.test(window.location.pathname)) return getStoredRef();
  const params = new URLSearchParams(window.location.search);
  const ref = params.get('ref');
  if (!ref) return getStoredRef();
  const cleanRef = ref.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  if (!cleanRef) return getStoredRef();

  // First-click attribution: don't overwrite existing
  const existing = getStoredRef();
  if (existing) return existing;

  setCookie(REF_COOKIE, cleanRef, COOKIE_DAYS);
  lsSet(REF_COOKIE, JSON.stringify({ code: cleanRef, at: Date.now() }));

  // The partner's click count is measurement: only with analytics consent, now or when it is given on this page
  const landing = { search: window.location.search, url: cleanUrl(window.location.href) };
  whenAllowed('analytics', () => fireClickTracker(cleanRef, landing));
  return cleanRef;
}

/**
 * v1.4 P8 — a personal invite link fluentia.academy/i/<code>. Opening a friend's link is an explicit choice,
 * so it replaces an older stored ref (unlike ?ref=, which keeps the first click). The lead form then carries
 * the code as ref_code and the CRM tags the lead source=referral with the inviter (DB trigger on leads).
 */
export function rememberInviteRef(code) {
  const clean = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  if (!clean) return null;
  setCookie(REF_COOKIE, clean, COOKIE_DAYS);
  lsSet(REF_COOKIE, JSON.stringify({ code: clean, at: Date.now() }));
  return clean;
}

/** The buyer removed the code on the checkout: forget it everywhere (cookie + localStorage), so it is not re-applied. */
export function clearStoredRef() {
  document.cookie = `${REF_COOKIE}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;SameSite=Lax`;
  lsRemove(REF_COOKIE);
}

async function fireClickTracker(refCode, landing) {
  try {
    const p = new URLSearchParams(landing.search);
    await fetch(`${SUPABASE_URL}/functions/v1/track-click`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ref_code: refCode,
        landing_url: landing.url,
        referrer: cleanUrl(document.referrer) || null,
        utm_source: p.get('utm_source'),
        utm_medium: p.get('utm_medium'),
        utm_campaign: p.get('utm_campaign'),
        visitor_id: getVisitorId(),
      }),
    });
  } catch (e) { /* silent */ }
}

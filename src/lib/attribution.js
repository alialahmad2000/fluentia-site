/**
 * attribution — where a visitor came from, for every conversion.
 *
 * WHY: every form read `window.location.search` at SUBMIT time. A visitor who lands on /?utm_source=tiktok, scrolls, and clicks
 * through to /level-test (a full-reload <a href>) has lost the query string by the time they submit: on 2026-09-13 only 2 of 66
 * site conversions in 30 days carried any source.
 *
 * WHERE: the touches are read and kept by public/t/fl-track.js (window.FL), one rule for React and static pages: cookie
 * `flu_touch` on .fluentia.academy, first + last touch, 90 days, only with analytics consent. Without consent the touch lives in
 * memory for this page view (and its route changes) and nothing is stored. Click ids (gclid, ttclid, …) and a search / social
 * referrer are translated into utm_* there, so an organic Google visit is google/organic, not "direct".
 *
 * `getAttribution()` answers "which source does this conversion belong to": this address, else the last touch, else the first.
 */
import { fl } from "./fl.js";

const NONE = { now: null, first: null, last: null };
/** The measurement file is blocked: the campaign in this very address still counts (nothing is stored). */
function fromAddress() {
  if (typeof window === "undefined") return NONE;
  try {
    const p = new URLSearchParams(window.location.search);
    const now = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) if (p.get(k)) now[k] = p.get(k).slice(0, 100);
    return now.utm_source ? { ...NONE, now: { ...now, utm_explicit: true, landing_path: window.location.pathname } } : NONE;
  } catch { return NONE; }
}
function touches() {
  const FL = fl();
  return FL ? FL.touch() : fromAddress();
}

/**
 * What a form sends beside its utm_* fields: { now, first, last }, saved on the lead by our server (first once, last updated). Without
 * analytics consent only this page view's own source is in it. A direct visit says so and names its landing page. Never throws.
 */
export function touchPayload() {
  try {
    const { now, first, last, landing } = touches();
    const out = {};
    if (now) out.now = now;
    if (first) out.first = first;
    if (last) out.last = last;
    if (!now && !first && !last) out.now = { landing_path: landing || undefined, direct: true };
    return out;
  } catch { return undefined; }
}

const OWN_HOSTS = /(^|\.)(fluentia\.academy|fluentia\.online|fluentia-site\.vercel\.app|localhost|127\.0\.0\.1)$/;

/**
 * The attribution a conversion should carry: current URL → this visit's last
 * touch → the stored first touch. Always returns an object (fields may be null).
 */
export function getAttribution() {
  const { now, first, last } = touches();
  const pick = now || last || first || {};
  return {
    utm_source: pick.utm_source || null,
    utm_medium: pick.utm_medium || null,
    utm_campaign: pick.utm_campaign || null,
    utm_content: pick.utm_content || null,
    utm_term: pick.utm_term || null,
    click_id_type: pick.click_id_type || null,
    referrer: pick.referrer || null,
    landing_path: pick.landing_path || null,
    first_source: first?.utm_source || null,
  };
}

/* ── Lead source label (GA4 `source` on generate_lead) ─────────────────────────
 * Order: utm_source → gclid/gbraid/wbraid → referrer host → "direct". The stored FIRST touch wins over later visits,
 * so someone who lands on a guide from Google and registers days later is still google_organic. A direct visit stores
 * nothing, so it never blocks a later real source. The stored utm_* fields sent to the database are NOT changed. */

/** Real host suffixes only (no substring match). gemini is listed before google.*. */
const HOST_LABELS = [
  [/(^|\.)gemini\.google\.com$/, "gemini"],
  [/(^|\.)google\.(com(\.[a-z]{2})?|co\.[a-z]{2}|[a-z]{2})$/, "google_organic"],
  [/(^|\.)bing\.com$/, "bing_organic"],
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt"],
  [/(^|\.)perplexity\.ai$/, "perplexity"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)(x\.com|t\.co)$/, "x"],
  [/(^|\.)snapchat\.com$/, "snapchat"],
  [/(^|\.)youtube\.com$/, "youtube"],
  [/(^|\.)linkedin\.com$/, "linkedin"],
];

/** null for no referrer and for our own hosts (internal navigation is not a referral). */
export function hostLabel(host) {
  const h = String(host || "").toLowerCase().replace(/\.$/, "");
  if (!h || OWN_HOSTS.test(h)) return null;
  const hit = HOST_LABELS.find(([re]) => re.test(h));
  return hit ? hit[1] : `referral:${h}`;
}

/** The label of one stored/current touch, or null when it says nothing. */
export function sourceFromTouch(t) {
  if (!t) return null;
  if (t.utm_source === "journal") return "journal"; // existing rule: the journal is its own touch
  // Touches stored before `utm_explicit` existed: a translated referrer / click id has these mediums.
  const translated = t.click_id_type || (t.referrer && ["organic", "ai", "social", "referral"].includes(t.utm_medium));
  if (t.utm_source && (t.utm_explicit || !translated)) return t.utm_source;
  if (["gclid", "gbraid", "wbraid"].includes(t.click_id_type)) return "google_ads";
  if (t.click_id_type) return t.utm_source || null; // ttclid, fbclid, …: the channel attribution.js already names
  return hostLabel(t.referrer) || t.utm_source || null;
}

/** `fallback` = a utm_source the caller already holds (used only when nothing else is known). Never throws. */
export function getLeadSource(fallback) {
  try {
    const { now, first, last } = touches(); // first is null when it is older than 90 days
    if (now && (now.utm_explicit || ["gclid", "gbraid", "wbraid"].includes(now.click_id_type))) return sourceFromTouch(now);
    return sourceFromTouch(first) || sourceFromTouch(now) || sourceFromTouch(last) || fallback || "direct";
  } catch { return fallback || "direct"; }
}

/** The OpenAI Ads click id (?oppref=) of the ChatGPT ad that brought this visitor within 30 days, for the CRM. Kept (cookie
 *  `flu_click`) and handed over only with marketing consent; null otherwise. */
export function getOppref() {
  return fl()?.clickIds().oppref || null;
}

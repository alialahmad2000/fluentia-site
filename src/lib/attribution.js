/**
 * attribution — remember where a visitor came from, for every conversion later.
 *
 * WHY: every form read `window.location.search` at SUBMIT time. A visitor who
 * lands on /?utm_source=tiktok, scrolls, and clicks through to /level-test
 * (a full-reload <a href>) has lost the query string by the time they submit —
 * so on 2026-09-13 only 2 of 66 site conversions in 30 days carried any source.
 * Ad spend could not be tied to a single lead.
 *
 * HOW: `captureAttribution()` runs once at boot (main.jsx) and stores:
 *   - FIRST touch  → localStorage  (90 days): the channel that found us.
 *   - LAST touch   → sessionStorage: the channel that brought THIS visit.
 * `getAttribution()` answers "which source does this conversion belong to":
 * the current URL, else this visit's last touch, else the first touch.
 *
 * No schema change: leads and level_test_results already have utm_source /
 * utm_medium / utm_campaign. Click ids (gclid, ttclid, …) and a search/social
 * referrer are translated into those three fields when the URL has no UTMs,
 * so an organic Google visit is recorded as google/organic, not "direct".
 */

const FIRST_KEY = "flu_attr_first";
const LAST_KEY = "flu_attr_last";
const FIRST_TTL_MS = 90 * 24 * 60 * 60 * 1000;

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

/** Ad click ids → the channel they prove. Order matters only for ties. */
const CLICK_IDS = [
  ["gclid", "google", "cpc"],
  ["gbraid", "google", "cpc"],
  ["wbraid", "google", "cpc"],
  ["ttclid", "tiktok", "paid"],
  ["ScCid", "snapchat", "paid"],
  ["fbclid", "facebook", "social"],
  ["twclid", "twitter", "paid"],
  ["msclkid", "bing", "cpc"],
];

/** Referrer host → source/medium, for visits that arrive with no tags at all.
 *  AI assistants come FIRST: gemini.google.com would otherwise read as google
 *  organic. (ChatGPT links usually carry ?utm_source=chatgpt.com already.) */
const REFERRERS = [
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt.com", "ai"],
  [/(^|\.)perplexity\.ai$/, "perplexity.ai", "ai"],
  [/^(gemini|bard|aistudio|notebooklm)\.google\.com$/, "gemini.google.com", "ai"],
  [/^(copilot\.microsoft\.com|copilot\.com)$/, "copilot.microsoft.com", "ai"],
  [/(^|\.)claude\.ai$/, "claude.ai", "ai"],
  [/(^|\.)google\./, "google", "organic"],
  [/(^|\.)bing\.com$/, "bing", "organic"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo", "organic"],
  [/(^|\.)yahoo\./, "yahoo", "organic"],
  [/(^|\.)yandex\./, "yandex", "organic"],
  [/(^|\.)tiktok\.com$/, "tiktok", "social"],
  [/(^|\.)instagram\.com$/, "instagram", "social"],
  [/(^|\.)(facebook\.com|fb\.me|l\.facebook\.com)$/, "facebook", "social"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "twitter", "social"],
  [/(^|\.)snapchat\.com$/, "snapchat", "social"],
  [/(^|\.)youtube\.com$/, "youtube", "social"],
  [/(^|\.)linkedin\.com$/, "linkedin", "social"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp", "social"],
];

const OWN_HOSTS = /(^|\.)(fluentia\.academy|fluentia\.online|fluentia-site\.vercel\.app|localhost|127\.0\.0\.1)$/;

function safeGet(store, key) {
  try { return JSON.parse(store.getItem(key) || "null"); } catch { return null; }
}
function safeSet(store, key, value) {
  try { store.setItem(key, JSON.stringify(value)); } catch { /* private mode / blocked storage */ }
}

/** Read one touch from the current URL + referrer (or, for a stashed landing, from `ctx`). null = nothing to record. */
function readTouch(ctx) {
  if (typeof window === "undefined") return null;
  const search = ctx ? ctx.search : window.location.search;
  const referrer = ctx ? ctx.referrer : document.referrer;
  const pathname = ctx ? ctx.pathname : window.location.pathname;
  let params;
  try { params = new URLSearchParams(search); } catch { return null; }

  const touch = {};
  for (const k of UTM_KEYS) {
    const v = params.get(k);
    if (v) touch[k] = v.slice(0, 100);
  }
  if (touch.utm_source) touch.utm_explicit = true; // the URL said it (vs. translated from a click id / referrer below)

  for (const [param, source, medium] of CLICK_IDS) {
    const v = params.get(param);
    if (v) {
      touch.click_id_type = param;
      if (!touch.utm_source) touch.utm_source = source;
      if (!touch.utm_medium) touch.utm_medium = medium;
      break;
    }
  }

  let refHost = "";
  let refPath = "";
  try {
    if (referrer) ({ hostname: refHost, pathname: refPath } = new URL(referrer));
  } catch { /* opaque */ }
  const external = refHost && !OWN_HOSTS.test(refHost);
  if (external) touch.referrer = refHost;

  if (!touch.utm_source && external && /(^|\.)bing\.com$/.test(refHost) && refPath.startsWith("/chat")) {
    touch.utm_source = "copilot.microsoft.com"; // Copilot inside Bing
    touch.utm_medium = "ai";
  }
  if (!touch.utm_source && external) {
    const hit = REFERRERS.find(([re]) => re.test(refHost));
    touch.utm_source = hit ? hit[1] : refHost;
    touch.utm_medium = hit ? hit[2] : "referral";
  }

  // «مجلة طلاقة»: a visit to /journal or /journal/<slug> without explicit UTMs is
  // the journal's own touch — source "journal", campaign = the article slug (as
  // the guide does with utm_source=guide). Whatever brought the reader here
  // (google, a referral, this session's earlier touch) is kept in utm_content,
  // so nothing is lost. Explicit ?utm_source=… (ads) is left untouched.
  const journal = pathname.match(/^\/journal(?:\/([^/]+))?\/?$/);
  if (journal && !params.get("utm_source")) {
    let prev = null;
    try { prev = safeGet(window.sessionStorage, LAST_KEY); } catch { /* storage blocked */ }
    const via = touch.utm_source
      || (prev && prev.utm_source === "journal" ? (prev.utm_content || "").replace(/^via:/, "") : prev?.utm_source)
      || "";
    let slug = "index";
    try { slug = journal[1] ? decodeURIComponent(journal[1]).slice(0, 100) : "index"; } catch { /* malformed */ }
    touch.utm_source = "journal";
    touch.utm_medium = touch.utm_medium || "editorial";
    touch.utm_campaign = slug;
    if (via) touch.utm_content = `via:${via}`.slice(0, 100);
  }

  if (!touch.utm_source) return null;
  touch.landing_path = pathname;
  touch.at = ctx && ctx.at ? ctx.at : Date.now();
  return touch;
}

const RAW_KEY = "flu_attr_raw";

/**
 * Landing stash (homepage swap phase 3). `/` starts its entry bundle after the page has loaded
 * (scripts/prerender-meta.mjs DEFER_MAIN_ROUTES), so a visitor who leaves within ~1 s would never reach
 * captureAttribution(). The inline loader of those pages therefore writes the raw landing (search, referrer, path,
 * time) to localStorage "flu_attr_raw" at once. This turns a stash left by an EARLIER page view (older than this
 * page's own navigation start) into a first touch, then removes it. The stash of the current page is just dropped:
 * the normal capture below handles it.
 */
function consumeLandingStash() {
  if (typeof performance === "undefined") return;
  const raw = safeGet(window.localStorage, RAW_KEY);
  if (!raw) return;
  try { window.localStorage.removeItem(RAW_KEY); } catch { /* ignore */ }
  const startedAt = (performance.timeOrigin || Date.now()) - 2000;
  if (!raw.at || raw.at >= startedAt) return; // this page's own stash
  const touch = readTouch({ search: raw.s || "", referrer: raw.r || "", pathname: raw.p || "/", at: raw.at });
  if (!touch) return;
  const first = safeGet(window.localStorage, FIRST_KEY);
  if (!first || Date.now() - (first.at || 0) > FIRST_TTL_MS) safeSet(window.localStorage, FIRST_KEY, touch);
}

/** Call once at boot, before anything can navigate away from the landing URL. */
export function captureAttribution() {
  try { consumeLandingStash(); } catch { /* never break boot */ }
  const touch = readTouch();
  if (!touch) return;

  const first = safeGet(window.localStorage, FIRST_KEY);
  if (!first || Date.now() - (first.at || 0) > FIRST_TTL_MS) {
    safeSet(window.localStorage, FIRST_KEY, touch);
  }
  safeSet(window.sessionStorage, LAST_KEY, touch);

  // Legacy readers (utils/tracking.js getSource, level-test utm()) look here.
  try { window.sessionStorage.setItem("utm_source", touch.utm_source); } catch { /* ignore */ }
}

/**
 * The attribution a conversion should carry: current URL → this visit's last
 * touch → the stored first touch. Always returns an object (fields may be null).
 */
export function getAttribution() {
  const pick = readTouch()
    || (typeof window !== "undefined" && safeGet(window.sessionStorage, LAST_KEY))
    || (typeof window !== "undefined" && safeGet(window.localStorage, FIRST_KEY))
    || {};
  const first = (typeof window !== "undefined" && safeGet(window.localStorage, FIRST_KEY)) || null;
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
    const now = readTouch();
    if (now && (now.utm_explicit || ["gclid", "gbraid", "wbraid"].includes(now.click_id_type))) return sourceFromTouch(now);
    let first = null;
    try { consumeLandingStash(); first = safeGet(window.localStorage, FIRST_KEY); } catch { /* storage blocked */ }
    const fresh = first && Date.now() - (first.at || 0) <= FIRST_TTL_MS ? first : null;
    let last = null;
    try { last = safeGet(window.sessionStorage, LAST_KEY); } catch { /* storage blocked */ }
    return sourceFromTouch(fresh) || sourceFromTouch(now) || sourceFromTouch(last) || fallback || "direct";
  } catch { return fallback || "direct"; }
}

/**
 * The OpenAI Ads click id (?oppref=) of the ChatGPT ad that brought this visitor,
 * if it was within 30 days. Written by the oaiq snippet in index.html's <head>
 * (localStorage "flu_oppref" — before the app boots, so no SPA navigation can lose
 * it); this only reads it, for the CRM. null when there is none or it expired.
 */
export function getOppref() {
  if (typeof window === "undefined") return null;
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("oppref");
    if (fromUrl) return fromUrl.slice(0, 512);
  } catch { /* ignore */ }
  const r = safeGet(window.localStorage, "flu_oppref");
  return r && r.v && r.exp > Date.now() ? String(r.v).slice(0, 512) : null;
}

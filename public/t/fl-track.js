/*
 * fl-track.js: the ONE measurement layer of fluentia.academy (React pages, /tour and every static page).
 *
 * Loaded with `defer` in every <head> (React: vite plugin in vite.config.js; static: scripts/build-guide.mjs). It owns the
 * consent choice and its banner, the clean form of an address, the visit's source (first / last touch), the shared visitor id,
 * and it is the only file that downloads Google, TikTok, OpenAI or PostHog code.
 * Rules: docs/review-round2/E-TRACKING.md. How to use it: docs/review-round2/HANDOFF-E.md («API»).
 *
 *  1. Nothing non-essential is requested, sent, written or read before the visitor says yes.
 *       analytics -> GA4, PostHog, our own store (site_events), flu_touch, flu_vid     marketing -> TikTok, Google Ads, OpenAI Ads, flu_click
 *  2. No name, phone, email, free text or link token leaves through here (allow-list + value rules + clean addresses).
 *  3. It never throws into the page. If it is blocked the site works, and nothing is measured.
 *
 * Plain JS on purpose (no bundler, no imports): the same bytes run everywhere. The build minifies the copy in dist/.
 *
 * The SAME file runs on app.fluentia.academy (visitor pages only) and join.fluentia.academy: fluentia-lms/src/lib/visitorLayer.js is a
 * byte-for-byte copy (its scripts/check-public-layer.mjs compares the two). Change it HERE, then copy it. Those two set
 * window.flConfig before it loads: { surface: "app" | "join", oa, off: ["posthog", ...], land: { s, p, r, at } }.
 */
(function (w, d) {
  "use strict";
  if (w.FL) return;

  var GA = "G-19G2SJ1WYL", AW = "AW-9314838750", TT = "D79DFR3C77UA3HU6E70G";
  var PH_KEY = "phc_kMPgGRYGkRnkqWLc5HMuhv6gi4THooPzEhgYKViw5fSD", PH_HOST = "https://eu.i.posthog.com"; // public client key, the same project the platform uses
  var OWN_URL = "https://nmjexpuycmqcxuxljier.supabase.co/rest/v1/rpc/site_events_log"; // our own store of consented visits (section 6b)
  var OWN_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5tamV4cHV5Y21xY3h1eGxqaWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxMjU2MTgsImV4cCI6MjA4ODcwMTYxOH0.Lznjnw2Pmrr04tFjQD6hRfWp-12JlRagZaCmo59KG8A"; // public client key (role anon), the same one as src/lib/supabasePublic.js
  var DAY = 864e5;
  var CFG = w.flConfig || {}, SURFACE = CFG.surface === "app" || CFG.surface === "join" ? CFG.surface : "site", SITE = SURFACE === "site";
  var OFF = CFG.off || []; // tools this surface runs itself (the join portal has its own PostHog and TikTok module)
  var me = d.currentScript, OA = CFG.oa || (me && me.getAttribute("data-oa")) || "";
  if (/%/.test(OA)) OA = "";
  var NOADS = !!(me && me.hasAttribute("data-no-ads")); // /tools/cv: the page holds a CV, no ad pixel on it
  var PROD = /(^|\.)fluentia\.academy$/.test(location.hostname);
  var PREVIEW = /^\/home-dark(\/|$)/.test(location.pathname); // rollback copy of the old homepage: events go to the console only
  if (PREVIEW) w.__previewNoTrack = true;

  function noop() {}
  function safe(fn) { return function () { try { return fn.apply(this, arguments); } catch (e) { if (!PROD && w.console) console.warn("[fl-track]", e); } }; }
  function store(name) { try { return w[name]; } catch (e) { return null; } }
  var LS = store("localStorage"), SS = store("sessionStorage");
  function get(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function set(s, k, v) { try { s.setItem(k, v); } catch (e) { /* blocked storage */ } }
  function del(s, k) { try { s.removeItem(k); } catch (e) { /* blocked storage */ } }
  function parse(t) { try { return JSON.parse(t); } catch (e) { return null; } }
  function cookie(n) { var m = ("; " + d.cookie).match(new RegExp("; " + n.replace(/[$.*+?^{}()|[\]\\]/g, "\\$&") + "=([^;]*)")); return m ? m[1] : null; }
  function setCookie(n, v, days) {
    try { d.cookie = n + "=" + v + (PROD ? ";domain=fluentia.academy;secure" : "") + ";path=/;max-age=" + Math.round(days * 86400) + ";samesite=lax"; } catch (e) { /* blocked */ }
  }

  /* ── 1. Addresses ──────────────────────────────────────────────────────────────────────────────────────────────────
     The only form of an address or referrer that may leave: the token part of a private path becomes ":token", every query key
     except utm_* (and Google's own ad-click ids, with marketing consent) is dropped, another site is reduced to its origin.
     TikTok, OpenAI, the Ads tag and PostHog read location themselves, so they never run on a private address; gtag.js (its own
     diagnostic ping repeats the raw path) is not loaded where the token is in the path. */
  var ROUTE = /^((?:\/en)?\/(?:m|i|r|join\/meeting|join\/group\/s|careers\/invite|careers\/pledge|enroll-b|enroll|renew|offer|report|verify|join(?!\/(?:group|meeting)(?:\/|$))))\/[^/]+.*$/;
  var GCLICK = /^(gclid|gbraid|wbraid|dclid|gad_[a-z]+|srsltid)$/, UTM = /^utm_[a-z_]+$/;
  var CLICK = /clid$|^(msclkid|oppref|igsh|igshid|li_fat_id|_branch_match_id|mc_[ce]id|tt_\w+)$/i, SECRET = SITE ? /^(t|o|k|cid|id|name|code|phone|email|token|resume|vid)$/ : /^(t|o|k|cid|id|name|code|phone|email|token|resume|vid|app|invite|lead|key)$/;
  var PERSON = /@|%40|\d{9}/, OWN = /(^|\.)(fluentia\.academy|fluentia\.online|fluentia-site\.vercel\.app|localhost|127\.0\.0\.1)$/;
  function clean(u, noClickIds) {
    if (!u) return "";
    try {
      var x = new URL(u, location.origin);
      if (!/^https?:$/.test(x.protocol)) return String(u).split(/[?#]/)[0];
      if (x.hostname !== location.hostname && !/(^|\.)fluentia\.academy$/.test(x.hostname)) return x.origin + "/";
      var q = [];
      x.searchParams.forEach(function (v, k) { if (v && ((UTM.test(k) && !PERSON.test(v)) || (!noClickIds && GCLICK.test(k)))) q.push(k + "=" + encodeURIComponent(v)); });
      return x.origin + x.pathname.replace(ROUTE, "$1/:token") + (q.length ? "?" + q.join("&") : "");
    } catch (e) { return ""; }
  }
  function cleanPath(p) { return String(p || "").split(/[?#]/)[0].replace(ROUTE, "$1/:token"); }
  /** This page's path as it is reported. The portal's «/» is not the homepage: it reads /portal. */
  function herePath(p) { var x = cleanPath(p === undefined ? location.pathname : p); return SURFACE === "join" ? "/portal" + (x === "/" ? "" : x) : x; }
  // The app's sign-in screens: one page view, nothing else, no ad tool, no bar.
  function bare() { return SURFACE === "app" && /^\/(login|forgot-password|reset-password)(\/|$)/.test(location.pathname); }
  function isPrivate() {
    try {
      if (ROUTE.test(location.pathname)) return "path";
      if (/^\/(checkout\/welcome|partners\/submitted)\/?$/.test(location.pathname)) return "query";
      var hit = "";
      new URLSearchParams(location.search).forEach(function (v, k) {
        if (!UTM.test(k) && !GCLICK.test(k) && !CLICK.test(k) && (SECRET.test(k) || PERSON.test(v) || /[\w-]{20,}/.test(v))) hit = "query";
      });
      return hit;
    } catch (e) { return "path"; }
  }
  var rawRef = "";
  try {
    rawRef = (CFG.land && CFG.land.r) || d.referrer || "";
    var cr = clean(rawRef, true);
    if (rawRef && cr !== rawRef) Object.defineProperty(d, "referrer", { configurable: true, get: function () { return cr; } });
  } catch (e) { /* the SDKs then read the browser's own value: never on a private address */ }

  /* ── 2. Consent ────────────────────────────────────────────────────────────────────────────────────────────────────
     localStorage fluentia_cookie_consent_v1 { essential, analytics, marketing, decidedAt, v }. v 2 = chosen on the text that names
     screen recording; an older choice stays valid for everything else and is not asked again. Shared with the subdomains through
     fluentia_ana_consent / fluentia_mkt_consent (1 | 0). */
  var CK = "fluentia_cookie_consent_v1", consent = null, listeners = [];
  function norm(c) { return c && typeof c === "object" ? { essential: true, analytics: !!c.analytics, marketing: !!c.marketing, decidedAt: c.decidedAt || null, v: c.v === 2 ? 2 : 1 } : null; }
  // fluentia_consent_v = 2: the shared choice was made on the text that names screen recording (so a yes on the site counts on /try too)
  function readConsent() {
    var c = norm(parse(get(LS, CK) || "null"));
    if (PROD) {
      var a = cookie("fluentia_ana_consent"), m = cookie("fluentia_mkt_consent");
      if (/^[01]$/.test(a || "") && /^[01]$/.test(m || "") && (!c || c.analytics !== (a === "1") || c.marketing !== (m === "1"))) {
        c = { essential: true, analytics: a === "1", marketing: m === "1", decidedAt: new Date().toISOString(), v: 1 }; // chosen on another fluentia.academy surface
        set(LS, CK, JSON.stringify(c));
      }
      if (c && c.v === 1 && a && m && cookie("fluentia_consent_v") === "2") { c.v = 2; set(LS, CK, JSON.stringify(c)); }
    }
    return c;
  }
  function shareConsent(c) {
    if (!PROD) return;
    setCookie("fluentia_ana_consent", c.analytics ? 1 : 0, 180);
    setCookie("fluentia_mkt_consent", c.marketing ? 1 : 0, 180);
    if (c.v === 2) setCookie("fluentia_consent_v", 2, 180);
  }
  function setConsent(next) {
    var c = norm(next);
    if (!c) return null;
    c.decidedAt = new Date().toISOString();
    c.v = 2;
    set(LS, CK, JSON.stringify(c));
    shareConsent(c);
    applyConsent(c, true);
    return c;
  }
  function applyConsent(c, byHand) {
    var was = consent || { analytics: false, marketing: false };
    consent = c;
    w.__consent = c;
    if (gone) return; // someone signed in: see retire()
    if (was.analytics && !c.analytics) stopAnalytics();
    if (was.marketing && !c.marketing) stopMarketing();
    if (!c.analytics) wipe("a");
    if (!c.marketing) wipe("m");
    if (c.analytics) keepAnalytics();
    if (c.marketing) keepClicks();
    startTools(byHand);
    flush();
    if (byHand) {
      try { w.dispatchEvent(new CustomEvent("fluentia-consent-updated", { detail: c })); } catch (e) { /* old browser */ }
      listeners.forEach(function (fn) { safe(fn)(c); });
    }
  }

  // What each kind of consent may leave on the device. Refusing, or withdrawing, removes it.
  var OWNED = {
    a: { ls: /^(flu_vid|flu_attr_first|flu_attr_raw|flu_hero_variant|ph_|__ph_)/, ss: /^(flu_attr_last|flu_phq|utm_source$|ph_)/, ck: /^(_ga|_gid|_gat|ph_|__ph_|flu_touch$|fj_attr$)/ },
    m: { ls: /^(flu_oppref|_gcl_|tt_|_tt|ttcsid|oaiq|__oaiq|__oppref)/, ss: /^(lt2_click$|tt_|_tt|ttcsid|oaiq|__oaiq)/, ck: /^(_gcl_|_ttp$|_tt_|ttclid$|ttcsid|__oaiq|__oppref|__obref$|oaiq|flu_click$)/ },
  };
  function wipe(kind) {
    var r = OWNED[kind];
    [[LS, r.ls], [SS, r.ss]].forEach(function (p) {
      try { for (var i = p[0].length - 1; i >= 0; i--) { var k = p[0].key(i); if (k && p[1].test(k)) p[0].removeItem(k); } } catch (e) { /* blocked storage */ }
    });
    try {
      d.cookie.split("; ").forEach(function (c) {
        var n = c.split("=")[0];
        if (!r.ck.test(n)) return;
        var h = location.hostname.split("."), out = n + "=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT";
        d.cookie = out;
        for (var i = 0; i < h.length - 1; i++) d.cookie = out + ";domain=." + h.slice(i).join(".");
      });
    } catch (e) { /* blocked */ }
  }

  /* ── 3. Where the visit came from ──────────────────────────────────────────────────────────────────────────────────
     Click ids and a search / social referrer are translated into utm_* when the address has none, so an organic Google visit is
     google / organic, not "direct". Without analytics consent the touch lives in memory only (this page view and its route changes).
     With it: cookie flu_touch on .fluentia.academy, 90 days { v, id, f: first, l: last }. */
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var CLICK_IDS = [["gclid", "google", "cpc"], ["gbraid", "google", "cpc"], ["wbraid", "google", "cpc"], ["ttclid", "tiktok", "paid"], ["ScCid", "snapchat", "paid"], ["fbclid", "facebook", "social"], ["twclid", "twitter", "paid"], ["msclkid", "bing", "cpc"]];
  // AI assistants come FIRST: gemini.google.com would otherwise read as google organic.
  var REFERRERS = [
    [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt.com", "ai"], [/(^|\.)perplexity\.ai$/, "perplexity.ai", "ai"],
    [/^(gemini|bard|aistudio|notebooklm)\.google\.com$/, "gemini.google.com", "ai"], [/^(copilot\.microsoft\.com|copilot\.com)$/, "copilot.microsoft.com", "ai"],
    [/(^|\.)claude\.ai$/, "claude.ai", "ai"], [/(^|\.)google\./, "google", "organic"], [/(^|\.)bing\.com$/, "bing", "organic"],
    [/(^|\.)duckduckgo\.com$/, "duckduckgo", "organic"], [/(^|\.)yahoo\./, "yahoo", "organic"], [/(^|\.)yandex\./, "yandex", "organic"],
    [/(^|\.)tiktok\.com$/, "tiktok", "social"], [/(^|\.)instagram\.com$/, "instagram", "social"], [/(^|\.)(facebook\.com|fb\.me|l\.facebook\.com)$/, "facebook", "social"],
    [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "twitter", "social"], [/(^|\.)snapchat\.com$/, "snapchat", "social"], [/(^|\.)youtube\.com$/, "youtube", "social"],
    [/(^|\.)linkedin\.com$/, "linkedin", "social"], [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp", "social"],
  ];
  /** One touch from an address + referrer. null = it says nothing (a direct visit). */
  function readTouch(search, referrer, pathname, at, prev) {
    var params, t = {}, host = "", path = "", i;
    try { params = new URLSearchParams(search); } catch (e) { return null; }
    UTM_KEYS.forEach(function (k) { var v = params.get(k); if (v && !PERSON.test(v)) t[k] = v.slice(0, 100); });
    if (t.utm_source) t.utm_explicit = true; // the address said it (vs. translated below)
    for (i = 0; i < CLICK_IDS.length; i++) {
      if (!params.get(CLICK_IDS[i][0])) continue;
      t.click_id_type = CLICK_IDS[i][0];
      if (!t.utm_source) t.utm_source = CLICK_IDS[i][1];
      if (!t.utm_medium) t.utm_medium = CLICK_IDS[i][2];
      break;
    }
    try { if (referrer) { var r = new URL(referrer); host = r.hostname; path = r.pathname; } } catch (e) { /* opaque */ }
    var external = host && !OWN.test(host);
    if (external) t.referrer = host;
    if (!t.utm_source && external && /(^|\.)bing\.com$/.test(host) && path.indexOf("/chat") === 0) { t.utm_source = "copilot.microsoft.com"; t.utm_medium = "ai"; } // Copilot inside Bing
    if (!t.utm_source && external) {
      var hit = null;
      for (i = 0; i < REFERRERS.length && !hit; i++) if (REFERRERS[i][0].test(host)) hit = REFERRERS[i];
      t.utm_source = hit ? hit[1] : host;
      t.utm_medium = hit ? hit[2] : "referral";
    }
    // «مجلة طلاقة»: a visit to /journal or /journal/<slug> without explicit UTMs is the journal's own touch; what brought the
    // reader is kept in utm_content («via:google»).
    var j = pathname.match(/^\/journal(?:\/([^/]+))?\/?$/);
    if (j && !params.get("utm_source")) {
      var via = t.utm_source || (prev && prev.utm_source === "journal" ? (prev.utm_content || "").replace(/^via:/, "") : prev && prev.utm_source) || "";
      var slug = "index";
      try { if (j[1]) slug = decodeURIComponent(j[1]).slice(0, 100); } catch (e) { /* malformed */ }
      t.utm_source = "journal";
      t.utm_medium = t.utm_medium || "editorial";
      t.utm_campaign = slug;
      if (via) t.utm_content = ("via:" + via).slice(0, 100);
    }
    if (!t.utm_source) return null;
    t.landing_path = herePath(pathname).slice(0, 120);
    t.at = at || Date.now();
    return t;
  }
  var SHORT = [["s", "utm_source"], ["m", "utm_medium"], ["c", "utm_campaign"], ["ct", "utm_content"], ["t", "utm_term"], ["r", "referrer"], ["l", "landing_path"], ["at", "at"], ["k", "click_id_type"]];
  function shorten(t) { if (!t) return null; var o = {}; SHORT.forEach(function (p) { if (t[p[1]]) o[p[0]] = typeof t[p[1]] === "string" ? t[p[1]].slice(0, 80) : t[p[1]]; }); if (t.utm_explicit) o.e = 1; return o; }
  function lengthen(o) { if (!o || !o.s) return null; var t = {}; SHORT.forEach(function (p) { if (o[p[0]]) t[p[1]] = o[p[0]]; }); if (o.e) t.utm_explicit = true; return t; }
  var fresh = function (t) { return t && Date.now() - (t.at || 0) <= 90 * DAY ? t : null; };

  var mem = { id: null, first: null, last: null };
  var land = { s: location.search, p: location.pathname, at: Date.now() };
  if (CFG.land) land = { s: CFG.land.s || "", p: CFG.land.p || "/", at: CFG.land.at || Date.now() }; // the address the visitor arrived on, read before the app changed it
  function landing(prev) { return readTouch(land.s, rawRef, land.p, land.at, prev); }
  /** What the address says now. The referrer belongs to the landing address only: after a route change it proves nothing. */
  function live(prev) { return readTouch(location.search, location.pathname === land.p && location.search === land.s ? rawRef : "", location.pathname, 0, prev); }
  function newId() {
    var r = "";
    try { var b = new Uint32Array(2); w.crypto.getRandomValues(b); r = b[0].toString(36) + b[1].toString(36); } catch (e) { r = Math.random().toString(36).slice(2); }
    return "v_" + r + Date.now().toString(36);
  }
  /** Analytics consent is on: read what is stored (moving the old keys once), add this visit, write the cookie. */
  function keepAnalytics() {
    var c = null;
    try { c = parse(decodeURIComponent(cookie("flu_touch") || "")); } catch (e) { /* malformed */ }
    var f = fresh(lengthen(c && c.f)), l = fresh(lengthen(c && c.l));
    if (!f) {
      f = fresh(parse(get(LS, "flu_attr_first") || "null"));
      var raw = parse(get(LS, "flu_attr_raw") || "null"); // a landing the old homepage loader kept
      if (!f && raw && raw.at) f = fresh(readTouch(raw.s || "", raw.r || "", raw.p || "/", raw.at));
    }
    if (!l) l = fresh(parse(get(SS, "flu_attr_last") || "null"));
    ["flu_attr_first", "flu_attr_raw"].forEach(function (k) { del(LS, k); });
    ["flu_attr_last", "utm_source"].forEach(function (k) { del(SS, k); });
    var id = (c && /^v[_-][a-z0-9]{6,48}$/i.test(c.id || "") && c.id) || get(LS, "flu_vid") || mem.id || newId();
    var now = landing(l);
    if (now) { if (!f) f = now; l = now; }
    mem = { id: id, first: f || null, last: l || null };
    del(LS, "flu_vid"); // the id lives in the cookie only, so it ends with it
    var out = { v: 1, id: id };
    if (f) out.f = shorten(f);
    if (l) out.l = shorten(l);
    setCookie("flu_touch", encodeURIComponent(JSON.stringify(out)), 90);
    // the headline this visitor is seeing (assigned in memory by the head script) stays the same on the next visit
    if (/^[ab]$/.test(w.__heroVariant || "") && /^\/(index\.html)?$/.test(location.pathname) && !/bot|crawl|spider|lighthouse|pagespeed/i.test(navigator.userAgent || "")) set(LS, "flu_hero_variant", w.__heroVariant);
  }
  function touch() {
    return { now: live(mem.last), first: mem.first, last: mem.last, landing: herePath(land.p).slice(0, 120) };
  }
  function visitorId() { return consent && consent.analytics ? mem.id : null; }

  // Ad click ids: cookie flu_click, 30 days, marketing consent only.
  var CLICK_KEYS = ["gclid", "gbraid", "wbraid", "ttclid", "ScCid", "fbclid", "twclid", "msclkid", "oppref"], clicks = {};
  function keepClicks() {
    var old = {};
    try { old = parse(decodeURIComponent(cookie("flu_click") || "")) || {}; } catch (e) { /* malformed */ }
    var op = parse(get(LS, "flu_oppref") || "null"), found = false, out = {}, size = 0;
    if (op && op.v && op.exp > Date.now() && !old.oppref) { old.oppref = String(op.v); found = true; }
    del(LS, "flu_oppref");
    try { var q = new URLSearchParams(location.search); CLICK_KEYS.forEach(function (k) { var v = q.get(k); if (v) { old[k] = v; found = true; } }); } catch (e) { /* none */ }
    CLICK_KEYS.forEach(function (k) { var v = old[k]; if (typeof v !== "string" || !v || !/^[\w.~+/=:-]+$/.test(v)) return; v = v.slice(0, 512); size += v.length; if (size < 2600) out[k] = v; });
    clicks = out;
    if (found) setCookie("flu_click", encodeURIComponent(JSON.stringify(out)), 30);
  }
  function clickIds() { var o = {}; if (consent && consent.marketing) for (var k in clicks) o[k] = clicks[k]; return o; }

  /* ── 4. What an event may carry ────────────────────────────────────────────────────────────────────────────────── */
  var KEYS = {};
  ("page_path page_type surface lang utm_source utm_medium utm_campaign utm_content first_source hero_variant title seconds max_scroll percent cta_id cta_type cta_text section " +
    "package package_name package_interest destination host seats_left faq_id question_id page topic value currency reason reason_code stage step event_id transaction_id form_id form_location " +
    "slug variant field template file_name tool mode where has_results filter group role goal method level confidence source medium campaign link_text contact_type via target type work pages " +
    "result results cefr status lane src key tier_id items content_type item_id verdict scene typed story_id budget position score total sector event_category event_label path send_to event_callback " +
    "event_timeout test_version attempt program").split(" ").forEach(function (k) { KEYS[k] = 1; });
  /** A long run that is not words: hex, 20+ letters and digits, or the mixed case + digits of a base64 link. */
  function isToken(s) {
    return (s.match(/[\w-]{16,}/g) || []).some(function (r) {
      if (!/\d/.test(r) || !/[A-Za-z]/.test(r)) return false;
      return /^[0-9a-f]+$/i.test(r) || /[A-Za-z0-9]{20,}/.test(r) || (/[A-Z]/.test(r) && /[a-z]/.test(r));
    });
  }
  var AS_IS = { event_id: 1, transaction_id: 1, send_to: 1 };
  function drop(k, why) { if (!PROD && w.console) console.warn("[fl-track] dropped «" + k + "»: " + why); }
  function text(k, v) {
    var s = v.trim();
    if (AS_IS[k]) return s.slice(0, 120);
    if (/^\/[^/]/.test(s) || s === "/") return (cleanPath(s) + (/^[^?]*#[\w-]{1,60}$/.test(s) ? "#" + s.split("#")[1] : "")).slice(0, 200);
    if (/^https?:\/\//i.test(s)) return clean(s, true).slice(0, 200);
    var digits = s.replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }).replace(/[\s()+-]/g, "");
    if (/\S@\S+\.\S/.test(s)) return drop(k, "looks like an email"), undefined;
    if (/\d{9}/.test(digits)) return drop(k, "looks like a phone number"), undefined;
    if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-/i.test(s)) return drop(k, "looks like an id"), undefined;
    if (isToken(s)) return drop(k, "looks like a token"), undefined;
    return s.slice(0, 80);
  }
  function allowed(props) {
    var out = {}, k, v;
    for (k in props || {}) {
      v = props[k];
      if (v === undefined || v === null || v === "") continue;
      if (!KEYS[k]) { drop(k, "not on the allow-list"); continue; }
      if (typeof v === "string") v = text(k, v);
      else if (typeof v === "function") { if (k !== "event_callback") continue; }
      else if (typeof v === "object") { if (k !== "items" || !Array.isArray(v)) { drop(k, "objects are not sent"); continue; } }
      else if (typeof v === "number" && !isFinite(v)) continue;
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  var TYPES = [[/^\/$/, "home"], [/^\/(prices|packages)/, "prices"], [/^\/business/, "business"], [/^\/checkout\/welcome/, "checkout_welcome"], [/^\/checkout/, "checkout"], [/^\/register/, "register"],
    [/^\/(level-test|test)/, "level_test"], [/^\/journal/, "journal"], [/^\/articles/, "article"], [/^\/guide/, "guide"], [/^\/emails/, "email"], [/^\/tools\/cv/, "cv"], [/^\/tools/, "tool"],
    [/^\/stories/, "story"], [/^\/(en\/)?careers/, "careers"], [/^\/work-english/, "work_english"], [/^\/private/, "private"], [/^\/(step|ielts)(\/|$)/, "program"], [/^\/executive/, "executive"], [/^\/(meeting|interview|schedule|book|m\/)/, "meeting"],
    [/^\/try/, "trial"], [/^\/enroll/, "enroll"], [/^\/renew/, "renew"], [/^\/offer/, "offer"], [/^\/login/, "login"], [/^\/portal/, "portal"], [/^\/waves/, "waves"], [/^\/partners/, "partners"], [/^\/join/, "join"], [/^\/start/, "start"], [/^\/tour/, "tour"], [/^\/verbs/, "verbs"], [/^\/(privacy|terms|subscription-policy|complaints)/, "legal"], [/^\/about/, "about"]];
  function pageType(p) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0].test(p)) return TYPES[i][1]; return "other"; }
  function langNow() { return /^\/en(\/|$)/.test(location.pathname) || /^en/.test(d.documentElement.lang || "") ? "en" : "ar"; }
  function hero() {
    var v = w.__heroVariant;
    if (v !== "a" && v !== "b") v = consent && consent.analytics ? get(LS, "flu_hero_variant") : null;
    return v === "a" || v === "b" ? v : null;
  }
  function common() {
    var path = herePath(), t = touch(), c = t.now || t.last || t.first || {}, h = hero();
    var o = { page_path: path, page_type: pageType(path), surface: SURFACE, lang: langNow() };
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (k) { var v = c[k] && text(k, c[k]); if (v) o[k] = v; });
    if (t.first && t.first.utm_source) o.first_source = text("first_source", t.first.utm_source);
    if (h) o.hero_variant = h;
    return o;
  }
  function merge() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i] || {}) if (arguments[i][k] !== undefined) o[k] = arguments[i][k]; return o; }

  /* ── 5. The gate ───────────────────────────────────────────────────────────────────────────────────────────────────
     Every call to a tool goes through send(tool, fn). No choice yet: it waits in memory (never on the device), goes out if the
     visitor accepts on this page, and is forgotten if they refuse or leave. */
  var waiting = [];
  function here(tool) { // may this tool see this address at all?
    if (OFF.indexOf(tool) >= 0 || (bare() && /^(tiktok|openai|ads)$/.test(tool))) return false;
    if (tool === "own") return true; // it never reads location: it gets the cleaned path only
    if (tool === "google" || tool === "ga") return isPrivate() !== "path";
    return !isPrivate() && !(NOADS && tool !== "posthog");
  }
  var gone = false; // retire(): somebody signed in to the app
  function may(tool) {
    if (!consent || PREVIEW || gone) return false;
    if (tool === "google") return consent.analytics || (consent.marketing && here("ads"));
    if (tool === "ga" || tool === "posthog" || tool === "own") return consent.analytics;
    return consent.marketing;
  }
  function send(tool, fn, label) {
    if (PREVIEW) { if (w.console) console.log("[preview] would fire: " + label); return; }
    if (gone || !here(tool)) return;
    if (consent) { if (may(tool)) safe(fn)(); return; }
    if (waiting.length < 160) waiting.push([tool, fn]);
  }
  function flush() {
    if (!consent) return;
    var list = waiting;
    waiting = [];
    list.forEach(function (x) { if (may(x[0])) safe(x[1])(true); });
  }

  /* ── 6. When the tools load ────────────────────────────────────────────────────────────────────────────────────────
     TikTok and OpenAI at the page's load event. Google after load AND the first touch / scroll / key, or 5 s (7 s on the level
     test). PostHog two seconds after Google. Accepting in the banner loads them at once. */
  var loadedAt = false, gaGo = false, afterLoad = [], afterTouch = [];
  function onLoad(fn) { if (loadedAt) setTimeout(fn, 0); else afterLoad.push(fn); }
  function onTouch(fn) { if (gaGo) setTimeout(fn, 0); else afterTouch.push(fn); }
  var FIRST = ["pointerdown", "keydown", "scroll", "touchstart"];
  function goGoogle() {
    if (gaGo) return;
    gaGo = true;
    FIRST.forEach(function (t) { w.removeEventListener(t, goGoogle, true); });
    afterTouch.splice(0).forEach(function (fn) { setTimeout(fn, 0); });
  }
  function windowLoaded() {
    if (loadedAt) return;
    loadedAt = true;
    afterLoad.splice(0).forEach(function (fn) { setTimeout(fn, 0); });
    FIRST.forEach(function (t) { w.addEventListener(t, goGoogle, { capture: true, passive: true }); });
    setTimeout(goGoogle, /^\/(level-test|test)(\/|$)/.test(location.pathname) ? 7000 : 5000);
  }
  if (d.readyState === "complete") windowLoaded(); else w.addEventListener("load", windowLoaded, { once: true });
  function script(src, fail) {
    var s = d.createElement("script");
    s.async = true;
    s.src = src;
    if (fail) s.onerror = fail;
    d.head.appendChild(s);
  }

  /* Google (GA4 + Ads) */
  var g = { up: false, said: "", ga: false, aw: false, js: false, failed: false };
  function gtag() { w.dataLayer.push(arguments); }
  function loc() { return clean(location.href, !(consent && consent.marketing)); }
  function modes() { var a = consent.analytics ? "granted" : "denied", m = consent.marketing ? "granted" : "denied"; return { analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m }; }
  function startGoogle() {
    if (!may("google") || !here("google")) return;
    var say = JSON.stringify(modes());
    if (!g.up) {
      g.up = true;
      w.dataLayer = w.dataLayer || [];
      gtag("consent", "default", merge(modes(), { functionality_storage: "granted", security_storage: "granted" }));
      gtag("set", "ads_data_redaction", !consent.marketing);
      gtag("js", new Date());
      gtag("set", { page_location: loc(), page_referrer: clean(rawRef, true) });
      var h = hero();
      if (h) gtag("set", "user_properties", { hero_variant: h });
    } else if (say !== g.said) {
      gtag("consent", "update", modes());
      gtag("set", "ads_data_redaction", !consent.marketing);
    }
    g.said = say;
    if (consent.analytics) {
      w["ga-disable-" + GA] = false;
      if (!g.ga) { g.ga = true; gtag("config", GA, merge({ send_page_view: false }, hero() ? { hero_variant: hero() } : null)); }
    }
    if (consent.marketing && !g.aw && here("ads")) { g.aw = true; gtag("config", AW); }
    if (!g.js) {
      g.js = true;
      onTouch(function () {
        if (!may("google") || !here("google")) { g.js = false; return; }
        script("https://www.googletagmanager.com/gtag/js?id=" + (consent.analytics ? GA : AW), function () { g.failed = true; });
      });
    }
  }

  /* TikTok: the official snippet's queue, created only with marketing consent */
  var tk = { up: false, failed: false };
  function startTikTok() {
    if (!may("tiktok") || !here("tiktok")) return;
    if (tk.up) { if (tk.held) { tk.held = false; w.ttq.grantConsent(); } return; }
    tk.up = true;
    w.TiktokAnalyticsObject = "ttq";
    var q = (w.ttq = w.ttq || []);
    q.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
    q.setAndDefer = function (o, m) { o[m] = function () { o.push([m].concat(Array.prototype.slice.call(arguments, 0))); }; };
    q.methods.forEach(function (m) { q.setAndDefer(q, m); });
    q.instance = function (id) { var i = q._i[id] || []; q.methods.forEach(function (m) { q.setAndDefer(i, m); }); return i; };
    q.load = function (id, o) {
      var u = "https://analytics.tiktok.com/i18n/pixel/events.js";
      q._i = q._i || {}; q._i[id] = []; q._i[id]._u = u;
      q._t = q._t || {}; q._t[id] = +new Date();
      q._o = q._o || {}; q._o[id] = o || {};
      script(u + "?sdkid=" + id + "&lib=ttq", function () { tk.failed = true; });
    };
    q.grantConsent();
    onLoad(function () { if (may("tiktok") && here("tiktok")) q.load(TT); else tk.up = false; });
  }

  /* OpenAI Ads (ChatGPT Ads) */
  var oa = { up: false };
  function startOpenAI() {
    if (!OA || !may("openai") || !here("openai")) return;
    if (oa.up) { if (oa.held) { oa.held = false; w.oaiq("consent", true); } return; }
    oa.up = true;
    if (!w.oaiq) { var q = function () { q.q.push(arguments); }; q.q = []; w.oaiq = q; }
    var init = { pixelId: OA };
    if (/[?&]oaiq_debug=1(&|$)/.test(location.search)) init.debug = true;
    if (clicks.oppref) init.oppref = clicks.oppref;
    w.oaiq("init", init);
    onLoad(function () { if (may("openai") && here("openai")) script("https://bzrcdn.openai.com/sdk/oaiq.min.js"); else oa.up = false; });
  }

  /* PostHog: events for everyone who accepted analytics; recording and heatmaps only on production, for a choice made on the text
     that names them, and never where someone types a CV, pays, applies for a job or signs in. */
  var ph = { up: false, on: false, q: [], rec: false };
  var NO_REC = /^\/(checkout|(en\/)?careers|login|start|start-v1|apply|partners\/submitted|join)(\/|$)/;
  var MASK = !SITE ? "*" : "form,bdi,[class^='rg-'],[data-private],.ew-ph,.em-body,.em-s,.lt2-hello,.lt2-teaser-veil,.lt2-ok,.lt-h1";
  var BLOCK = ".fc-layer,.cv-app,a[href^='mailto:'],img[src^='blob:'],img[src^='data:'],canvas,iframe,[data-private-block]";
  function mayRecord() { return PROD && !bare() && !PREVIEW && may("posthog") && consent.v === 2 && !isPrivate() && !NO_REC.test(location.pathname); }
  var ID_KEY = /(clid|gbraid|wbraid|igshid|igsh|mc_cid|li_fat_id|_kx|epik|irclid|oppref)$/i;
  function scrub(o, depth) {
    if (!o || typeof o !== "object" || depth > 6) return o;
    for (var k in o) {
      var v = o[k];
      if (ID_KEY.test(k)) delete o[k];
      else if (typeof v === "string") { if (/pathname$/i.test(k)) o[k] = cleanPath(v); else if (/^https?:\/\//i.test(v)) o[k] = clean(v, true); }
      else if (v && typeof v === "object") scrub(v, depth + 1);
    }
    return o;
  }
  function beforeSend(e) {
    try {
      if (!e || !may("posthog") || isPrivate()) return null;
      var p = e.properties || {};
      if (e.event === "$snapshot") { (p.$snapshot_data || []).forEach(function (s) { if (s && s.data && typeof s.data.href === "string") s.data.href = clean(s.data.href, true); }); return e; }
      if (p.$heatmap_data) { var m = {}; for (var u in p.$heatmap_data) { var c = clean(u, true); m[c] = (m[c] || []).concat(p.$heatmap_data[u]); } p.$heatmap_data = m; }
      ["$set", "$set_once"].forEach(function (k) { scrub(e[k], 0); });
      var keep = p.$heatmap_data;
      delete p.$heatmap_data;
      scrub(p, 0);
      if (keep) p.$heatmap_data = keep;
      return e;
    } catch (x) { return null; }
  }
  function startPostHog() {
    if (!PH_KEY || !may("posthog") || !here("posthog")) return;
    if (ph.up) { if (ph.on && ph.off) { ph.off = false; w.posthog.set_config({ disable_persistence: false, capture_heatmaps: PROD && consent.v === 2 }); if (SITE) w.posthog.opt_in_capturing({ captureEventName: false }); } record(); return; }
    ph.up = true;
    var kept = parse(get(SS, "flu_phq") || "null"); // events of the page before, which was left too early for PostHog
    del(SS, "flu_phq");
    if (Array.isArray(kept)) ph.q = kept.slice(0, 30).concat(ph.q);
    onTouch(function () { setTimeout(function () {
      if (!may("posthog") || !here("posthog")) { ph.up = false; return; }
      var cfg = {
        api_host: PH_HOST, ui_host: "https://eu.posthog.com", autocapture: false, capture_pageview: false, capture_pageleave: true, rageclick: false, capture_dead_clicks: false,
        capture_performance: false, capture_exceptions: false, disable_surveys: true, advanced_disable_feature_flags: true,
        capture_heatmaps: PROD && consent.v === 2, person_profiles: "identified_only", persistence: "localStorage+cookie",
        disable_session_recording: true, before_send: beforeSend,
        session_recording: { maskAllInputs: true, maskTextSelector: MASK, blockSelector: BLOCK, recordHeaders: false, recordBody: false, maskCapturedNetworkRequestFn: function (r) { if (r && r.name) r.name = clean(r.name, true); return r; } },
        loaded: function (x) { ph.on = true; w.posthog = x; ph.q.splice(0).forEach(function (a) { capture(a[0], a[1], a[2]); }); record(); },
      };
      if (!cookie("ph_" + PH_KEY + "_posthog") && !get(LS, "ph_" + PH_KEY + "_posthog")) cfg.bootstrap = { distinctID: mem.id }; // never over a signed-in student's own id
      var p = [];
      p._i = [[PH_KEY, cfg, "posthog"]];
      p.people = [];
      p.__SV = 1;
      w.posthog = p;
      script("https://eu-assets.i.posthog.com/static/array.js");
    }, 2000); });
  }
  function capture(name, props, at) { w.posthog.capture(name, props, at ? { timestamp: new Date(at) } : undefined); }
  function record() {
    if (!ph.on) return;
    var on = mayRecord();
    if (on === ph.rec) return;
    ph.rec = on;
    if (on) w.posthog.startSessionRecording(); else w.posthog.stopSessionRecording();
  }
  w.addEventListener("pagehide", safe(function () {
    if (consent && consent.analytics && !ph.on && ph.q.length) set(SS, "flu_phq", JSON.stringify(ph.q.slice(0, 30)));
  }));

  /* 6b. Our own store: table site_events in our database, read only as totals by full admins («تحليلات الموقع»). Analytics consent only.
     The names and fields are listed here AND in the SQL function (_site_event_keys): an event missing from either list is not kept.
     It holds no name, phone, email, typed text or IP. One small write a few seconds in, one when the page is left; a purchase or a
     registration goes at once. Never retried, never reported: losing one costs nothing. */
  var OWN_EVENTS = {
    page_view: "", cta_click: "cta_id cta_type section package destination", whatsapp_click: "cta_id section", view_packages: "section",
    package_view: "package section", package_cta_click: "package section cta_id", begin_checkout: "package value currency", checkout_submit: "package value currency",
    purchase: "package value currency transaction_id", checkout_fail: "package reason_code", register_open: "form_location package_interest goal",
    register_success: "form_location package_interest goal", form_start: "form_id", form_submit: "form_id", email_template_open: "slug variant",
    email_template_copy: "slug variant", email_subject_copy: "slug variant", email_mailto_open: "slug variant", cv_start: "step template", cv_finish: "step template",
    file_download: "file_name", not_found: "", chat_open: "",
  };
  var OWN_COMMON = "page_path page_type surface lang utm_source utm_medium utm_campaign utm_content first_source hero_variant";
  var own = { q: [], timer: 0, sent: 0 };
  function toOwn(name, props) {
    if (!Object.prototype.hasOwnProperty.call(OWN_EVENTS, name) || !PROD || (w.navigator.webdriver && !w.FL_QA_OWN)) return;
    var p = {}, at = Date.now();
    (OWN_COMMON + " " + OWN_EVENTS[name]).split(" ").forEach(function (k) { if (k && (typeof props[k] === "string" || typeof props[k] === "number")) p[k] = props[k]; });
    send("own", function () {
      if (own.q.length < 60) own.q.push({ n: name, t: at, p: p });
      if (name === "purchase" || name === "register_success" || own.q.length >= 20) setTimeout(safe(flushOwn), 0);
      else if (!own.timer && !own.sent) own.timer = setTimeout(safe(flushOwn), 7000);
    }, "own " + name);
  }
  function device() {
    var ua = w.navigator.userAgent || "", touchMac = /Macintosh/.test(ua) && w.navigator.maxTouchPoints > 1;
    return /iPad|Tablet/i.test(ua) || touchMac || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? "tablet" : /Mobi|iPhone|iPod/i.test(ua) ? "mobile" : "desktop";
  }
  function flushOwn() {
    clearTimeout(own.timer);
    own.timer = 0;
    if (!own.q.length || !may("own") || !mem.id || !w.fetch || own.sent >= 12) return;
    own.sent++;
    var t = Date.now(), list = own.q.splice(0, 30).map(function (x) { return { n: x.n, a: Math.max(0, t - x.t), p: x.p }; });
    w.fetch(OWN_URL, {
      method: "POST", keepalive: true, credentials: "omit", headers: { "content-type": "application/json", apikey: OWN_KEY, authorization: "Bearer " + OWN_KEY },
      body: JSON.stringify({ p: { v: mem.id, c: true, d: device(), e: list } }),
    }).catch(noop);
  }
  d.addEventListener("visibilitychange", function () { if (d.visibilityState === "hidden") safe(flushOwn)(); });
  w.addEventListener("pagehide", safe(flushOwn));

  function startTools(byHand) {
    if (PREVIEW || !consent) return;
    [startGoogle, startTikTok, startOpenAI, startPostHog].forEach(function (fn) { safe(fn)(); });
    if (byHand && (consent.analytics || consent.marketing)) goGoogle();
  }
  function stopAnalytics() {
    w["ga-disable-" + GA] = true;
    if (g.up) { gtag("consent", "update", modes()); g.said = JSON.stringify(modes()); }
    ph.q = [];
    own.q = [];
    if (ph.on) safe(function () { ph.off = true; ph.rec = false; w.posthog.stopSessionRecording(); if (SITE) w.posthog.opt_out_capturing(); /* app: the flag would silence the signed-in platform too; beforeSend already stops everything */ w.posthog.set_config({ disable_persistence: true, capture_heatmaps: false }); })();
    mem = { id: null, first: null, last: landing(null) };
    wipeLater("a");
  }
  function stopMarketing() {
    if (g.up) { gtag("consent", "update", modes()); gtag("set", "ads_data_redaction", true); g.said = JSON.stringify(modes()); }
    if (tk.up) safe(function () { tk.held = true; w.ttq.revokeConsent(); })();
    if (oa.up) safe(function () { oa.held = true; w.oaiq("consent", false); })();
    clicks = {};
    wipeLater("m");
  }
  /** App only: this person has signed in. The platform's own measurement takes over (privacy §13) and this layer stays silent until the
      next full load. Its PostHog lets go of the shared storage keys first, or it would write the visitor id over the student's. */
  function retire() {
    if (gone) return;
    safe(leave)();
    safe(flushOwn)();
    gone = true;
    waiting = [];
    ph.q = [];
    wanted = custom = byUser = false;
    safe(paint)();
    w["ga-disable-" + GA] = true;
    if (w.posthog && ph.on) safe(function () { ph.rec = false; w.posthog.stopSessionRecording(); w.posthog.set_config({ disable_persistence: true, capture_heatmaps: false, capture_pageleave: false }); })();
    if (tk.up) safe(function () { w.ttq.revokeConsent(); })();
    if (oa.up) safe(function () { w.oaiq("consent", false); })();
  }
  /** An SDK that is already running can write once more while it stops: clean again, and once more when the page goes away. */
  function wipeLater(kind) {
    var again = safe(function () { if (!gone && !consent[kind === "a" ? "analytics" : "marketing"]) wipe(kind); });
    [600, 3000, 8000].forEach(function (ms) { setTimeout(again, ms); });
    w.addEventListener("pagehide", again);
  }

  /* ── 7. The API ────────────────────────────────────────────────────────────────────────────────────────────────────── */
  /** One event to GA4 (+ Ads tag) and PostHog; with `std`, also to TikTok as that STANDARD event (the name rides in fluentia_event). */
  function track(name, props, std, stdProps) {
    if (!name || gone || (bare() && !(props && props.page_path && props.page_path !== herePath()))) return; // the page left for the sign-in screen still reports its time
    var p = allowed(props), cb = p.event_callback, q = merge(common(), p);
    if (cb && !(may("google") && here("google"))) { setTimeout(safe(cb), 0); delete q.event_callback; delete q.event_timeout; }
    send("google", function () { gtag("event", name, q); }, "event " + name);
    var r = merge(q);
    ["event_callback", "event_timeout", "send_to"].forEach(function (k) { delete r[k]; });
    toPostHog(name, r);
    toOwn(name, r);
    if (std) tt(std, merge({ content_type: "product", fluentia_event: name }, stdProps));
  }
  function toPostHog(name, props) {
    var at = Date.now();
    props.$current_url = clean(location.href, true);
    props.$pathname = herePath();
    send("posthog", function () { if (ph.on) capture(name, props, at); else if (ph.q.length < 60) ph.q.push([name, props, at]); }, "posthog " + name);
  }
  /** A TikTok standard event. opts = { event_id, context: { user } }: hashed values only, and only when marketing is already accepted. */
  function tt(event, props, opts) {
    var p = {}, k, v;
    for (k in props || {}) { v = typeof props[k] === "string" ? text(k, props[k]) : props[k]; if (v !== undefined && v !== null) p[k] = v; }
    if (hero()) p.hero_variant = hero();
    send("tiktok", function (late) {
      var o = opts;
      if (late && o && o.context) o = { event_id: o.event_id };
      if (o) w.ttq.track(event, p, o); else w.ttq.track(event, p);
    }, "TikTok " + event);
  }
  function ttIdentify(user) { if (!gone && consent && consent.marketing && here("tiktok") && tk.up) safe(function () { w.ttq.identify(user); })(); }
  /** An OpenAI Ads event. Returns its event_id, or null when nothing was or will be sent. */
  function oaEvent(event, data, opts) {
    if (!OA || PREVIEW || gone || !here("openai") || (consent && !consent.marketing)) return null;
    var o = merge(opts);
    if (!o.event_id) return null;
    send("openai", function () { w.oaiq("measure", event, data || {}, o); }, "OpenAI " + event);
    return o.event_id;
  }
  /** The Google Ads conversion. Marketing consent only; no page or visitor properties. */
  function adsConversion(p) { var q = merge({ send_to: AW }, allowed(p)); send("ads", function () { gtag("event", "conversion", q); }, "Google Ads conversion"); }

  var lastPath = null, lastUrl = clean(rawRef, true);
  /** One page view per address. The first is sent by this file; React calls page() on every route change. */
  function page() {
    var path = herePath();
    if (gone || path === lastPath) return;
    var first = lastPath === null, from = lastUrl;
    if (!first) safe(leave)();
    newView(path);
    lastPath = path;
    lastUrl = clean(location.href, true);
    if (!first) { startTools(false); safe(record)(); later(); } // the page before may have been a private one
    var go = function () {
      if (herePath() !== path) return; // a redirect route: the next one counts
      var title = String(d.title || "").slice(0, 120), c = common(), href = location.href;
      send("ga", function () {
        gtag("set", { page_location: loc(), page_referrer: from });
        gtag("event", "page_view", merge(c, { send_to: GA, page_location: clean(href, !consent.marketing), page_referrer: from, page_title: title }));
      }, "page_view " + path);
      send("tiktok", function () { w.ttq.page(); }, "TikTok page " + path);
      oaEvent("page_viewed", { type: "contents", contents: [{ id: path.slice(0, 200), name: title || path, content_type: "page" }] }, { event_id: uuid() });
      toPostHog("$pageview", merge(c, { title: title, $referrer: from }));
      toOwn("page_view", c);
    };
    if (first) go(); else setTimeout(safe(go), 250); // the new page sets its title in an effect
  }
  function uuid() {
    try { if (w.crypto.randomUUID) return w.crypto.randomUUID(); } catch (e) { /* insecure context */ }
    return Date.now().toString(16) + "-" + Math.random().toString(16).slice(2);
  }
  /** Allowed here but its code has not arrived yet: a navigating tap may wait for it (src/lib/track.js). */
  function pending(tool) {
    if (tool === "google") return may("ga") && here("ga") && !g.failed && !(w.google_tag_manager && w.google_tag_manager[GA]);
    if (tool === "tiktok") return may("tiktok") && here("tiktok") && !tk.failed && !(w.ttq && w.ttq._env);
    return false;
  }

  /* ── 8. The banner ─────────────────────────────────────────────────────────────────────────────────────────────────────
     One slim bar on every page, Arabic or English with the page. While the level test is open it sits above the test, in the page
     itself (is-flow): fixed at the bottom it hid «التالي» on question 1, so nobody could go on before answering it. It steps aside (not dismissed, nothing written) while a menu, a
     sheet or the chat is open and while someone is typing. */
  var POLICY = (SITE ? "" : "https://fluentia.academy") + "/privacy";
  var TXT = {
    ar: { title: "نحن نقدّر خصوصيتك", slim: "نستخدم ملفات تعريف الارتباط لتشغيل الموقع، وللتحليلات (تشمل تسجيل تصفّحك، واللي تكتبه يبقى مخفي)، وللإعلانات. ", body: "الضرورية تشغّل الموقع، والباقي باختيارك. تقدر تغيّر رأيك في أي وقت من رابط «إعدادات الخصوصية» أسفل الصفحة. ",
      policy: "سياسة الخصوصية", ess: "الضرورية", essSub: "لتشغيل الموقع — لا يمكن تعطيلها", on: "مفعّلة", ana: "التحليلية", anaSub: "Google Analytics و PostHog: الصفحات اللي تزورها، وتسجيل الشاشة وأماكن الضغط. كل ما تكتبه مخفي.",
      mkt: "التسويقية", mktSub: "TikTok Pixel و Google Ads و OpenAI Ads", save: "حفظ الخيارات", back: "رجوع", all: "قبول الكل", none: "الضروري فقط", custom: "تخصيص" },
    en: { title: "We value your privacy", slim: "We use cookies to run the site, for analytics (including a recording of your visit, with everything you type hidden) and for ads. ", body: "Essential cookies run the site; the rest is up to you. You can change your mind at any time from “Privacy settings” at the bottom of the page. ",
      policy: "Privacy policy", ess: "Essential", essSub: "Needed to run the site — always on", on: "On", ana: "Analytics", anaSub: "Google Analytics and PostHog: pages you visit, a screen recording and where you tap. Everything you type is hidden.",
      mkt: "Marketing", mktSub: "TikTok Pixel, Google Ads and OpenAI Ads", save: "Save choices", back: "Back", all: "Accept all", none: "Essential only", custom: "Customise" },
  };
  var CSS = "@keyframes fluCookieIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}" +
    ".flu-cookie{position:fixed;inset-inline:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:9999;box-sizing:border-box;max-width:560px;max-height:calc(100vh - 24px);margin-inline:auto;overflow-y:auto;padding:10px 12px;border:1px solid #D4CEC2;border-radius:16px;background:#FFFFFF;color:#0F1B2D;font:400 13px/1.6 'Readex Pro Variable','Readex Pro',Tajawal,'Segoe UI',system-ui,sans-serif;text-align:start;animation:fluCookieIn .4s ease-out}" +
    ".flu-cookie[lang=en]{font-family:'Readex Pro Variable','Readex Pro',Inter,'Segoe UI',system-ui,sans-serif}.flu-cookie:focus{outline:none}" +
    ".flu-cookie.is-top{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 8px)}" +
    ".flu-cookie.is-flow{position:absolute;bottom:auto;top:calc(env(safe-area-inset-top,0px) + 8px);max-height:none;animation:none}" +
    ".flu-cookie-w{display:inline-block;margin-inline-end:.28em}.flu-cookie-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.flu-cookie-slimtext a{display:inline-block}" +
    ".flu-cookie #fluentia-cookie-title{display:inline-block;margin:0;margin-inline-end:8px;padding:0;font-family:inherit;font-weight:700;font-size:13px;line-height:1.6;color:#0F1B2D;letter-spacing:normal}" +
    ".flu-cookie #fluentia-cookie-body{display:inline;margin:0;padding:0;max-width:none;font-size:13px;line-height:1.6;color:#4A5568}" +
    ".flu-cookie #fluentia-cookie-body a{color:#0F1B2D;text-decoration:underline;text-underline-offset:2px}" +
    ".flu-cookie-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px}" +
    ".flu-cookie .flu-cookie-btn{box-sizing:border-box;min-height:44px;margin:0;padding:0 14px;border:1px solid transparent;border-radius:10px;font-family:inherit;font-weight:700;font-size:14px;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".flu-cookie .flu-cookie-btn-primary{background:#F2B544;color:#0F1B2D}.flu-cookie .flu-cookie-btn-secondary{background:#FFFFFF;border-color:#D4CEC2;color:#0F1B2D}" +
    ".flu-cookie .flu-cookie-btn-ghost{margin-inline-start:auto;background:transparent;color:#4A5568}.flu-cookie .flu-cookie-btn-ghost:hover{color:#0F1B2D}" +
    ".flu-cookie .flu-cookie-btn:focus-visible,.flu-cookie input:focus-visible,.flu-cookie a:focus-visible{outline:3px solid #0F1B2D;outline-offset:2px}" +
    ".flu-cookie-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;padding:10px 12px;border:1px solid #E6E1D8;border-radius:8px;background:#FAF8F4;cursor:pointer}" +
    ".flu-cookie-toggle b{display:block;font-weight:700;font-size:14px;color:#0F1B2D}.flu-cookie-toggle small{display:block;font-size:13px;line-height:1.6;color:#4A5568}.flu-cookie-toggle i{font-style:normal;font-weight:700;color:#0F1B2D;white-space:nowrap}" +
    ".flu-cookie-toggle input{flex:none;width:24px;height:24px;margin:0;accent-color:#0F1B2D}" +
    "@media(min-width:1024px){.flu-cookie{margin-inline-start:0;max-width:min(720px,calc(54vw - 24px))}.flu-cookie.is-flow{max-width:720px;margin-inline:auto}}" +
    "@media(prefers-reduced-motion:reduce){.flu-cookie{animation:none}}@media print{.flu-cookie{display:none}}";
  if (SURFACE === "join") { TXT.ar.body = TXT.ar.body.replace("أسفل الصفحة", "في القائمة أعلى الصفحة"); TXT.en.body = TXT.en.body.replace("at the bottom of the page", "in the menu at the top"); }
  var bar = null, wanted = false, custom = false, byUser = false, back = null, raf = 0;
  // where the page's own form must not be covered even before it is touched: /join (paid traffic) while the lead form is on screen
  // self-study programs: on their checkout nothing covers the form (the choice was offered on the page before, and refusing is the
  // state until somebody accepts), and on their page the bar comes with the first scroll, not over the first question
  var moved = null;
  function program() {
    var p = location.pathname;
    if (/^\/checkout\/(step|ielts)\/?$/.test(p)) return true;
    if (d.querySelector("[data-program-pay]")) return true; // the page after payment, when what was bought is a program
    if (!/^\/(step|ielts)\/?$/.test(p)) return false;
    if ((w.pageYOffset || 0) > 40) moved = p;
    return moved !== p;
  }
  function inView() {
    if (program()) return true;
    if (!/^\/join\/?$/.test(location.pathname)) return false;
    return Array.prototype.some.call(d.querySelectorAll("#join-form,#join-form-bottom"), function (f) { var r = f.getBoundingClientRect(); return r.top < w.innerHeight && r.bottom > 0; });
  }
  // the level test is open (not its landing page), or an app page whose main button is fixed at the bottom
  function inTest() { return !!d.querySelector(".lt2-testroot,[data-flu-flow]") || (SURFACE === "app" && /^\/(enroll|enroll-b|join|renew)\//.test(location.pathname)); }
  // the height the page keeps free above itself while the bar sits in it: --flu-room, read by lt2.css (app: guest.css, join/styles.css)
  function room() {
    var s = d.documentElement.style, h = bar && bar.flow ? bar.offsetHeight + 16 + "px" : "";
    if (s.getPropertyValue("--flu-room") !== h) { if (h) s.setProperty("--flu-room", h); else s.removeProperty("--flu-room"); }
  }
  function typing() {
    var a = d.activeElement;
    if (!a || (bar && bar.contains(a))) return false;
    if (a.isContentEditable || /^(TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === "INPUT" && !/^(button|submit|reset|checkbox|radio|range|file|image)$/.test(a.type))) return true;
    return !!(a.closest && a.closest(".co-form,.co-code,.adv-compose,.adv-card,.cr-composer,.cr-form,.cr-card"));
  }
  function covered() {
    if (d.documentElement.classList.contains("fx-menu-open") || d.querySelector(".il-menu[open],.il-sec,.rg-layer")) return true;
    return Array.prototype.some.call(d.querySelectorAll('[aria-modal="true"]'), function (m) { return m.getClientRects().length > 0 && getComputedStyle(m).visibility !== "hidden"; });
  }
  function el(tag, attrs, kids) {
    var n = d.createElement(tag);
    for (var k in attrs || {}) if (k === "text") n.textContent = attrs.text; else n.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function button(kind, label, fn) { var b = el("button", { type: "button", class: "flu-cookie-btn flu-cookie-btn-" + kind, text: label }); b.addEventListener("click", safe(fn)); return b; }
  function toggle(id, title, sub, right) { return el(id ? "label" : "div", { class: "flu-cookie-toggle" }, [el("span", {}, [el("b", { text: title }), el("small", { text: sub })]), right]); }
  /* The bar arrives seconds after the page. As one paragraph it was the largest text on some pages, so its late arrival became the
     page's LCP (home, hero version B: 1.8 s became 5.7 s). Laid out word by word it looks the same and no block of it is large;
     screen readers get the whole sentence from the hidden copy. */
  function words(s) {
    return [el("span", { class: "flu-cookie-sr", text: s })].concat(s.trim().split(/\s+/).map(function (x) { return el("span", { class: "flu-cookie-w", "aria-hidden": "true", text: x }); }));
  }
  function build() {
    if (!d.getElementById("flu-cookie-css")) d.head.appendChild(el("style", { id: "flu-cookie-css", text: CSS }));
    var en = langNow() === "en", t = en ? TXT.en : TXT.ar;
    var top = /^\/start\/?$/.test(location.pathname) && !custom; // the advisor chat: its composer lives at the bottom
    var kids = [el("h2", { id: "fluentia-cookie-title", text: t.title }), el("p", { id: "fluentia-cookie-body", class: custom ? "" : "flu-cookie-slimtext" }, (custom ? [d.createTextNode(t.body)] : words(t.slim)).concat([el("a", SITE ? { href: POLICY, text: t.policy } : { href: POLICY, target: "_blank", rel: "noopener", text: t.policy })]))];
    var choose = function (a, m) { return function () { close({ analytics: a, marketing: m }); }; };
    if (custom) {
      var now = consent || { analytics: false, marketing: false };
      var a = el("input", { type: "checkbox" }), m = el("input", { type: "checkbox" });
      a.checked = !!now.analytics;
      m.checked = !!now.marketing;
      kids.push(toggle(null, t.ess, t.essSub, el("i", { text: t.on })), toggle("a", t.ana, t.anaSub, a), toggle("m", t.mkt, t.mktSub, m));
      kids.push(el("div", { class: "flu-cookie-row" }, [
        button("primary", t.save, function () { close({ analytics: a.checked, marketing: m.checked }); }),
        button("secondary", t.all, choose(true, true)), button("secondary", t.none, choose(false, false)),
        button("ghost", t.back, function () { if (byUser) hide(); else { custom = false; paint(true); } })]));
    } else {
      kids.push(el("div", { class: "flu-cookie-row flu-cookie-slim" }, [
        button("primary", t.all, choose(true, true)), button("secondary", t.none, choose(false, false)),
        button("ghost", t.custom, function () { custom = true; paint(true); })]));
    }
    return el("div", { role: "dialog", "aria-labelledby": "fluentia-cookie-title", "aria-describedby": "fluentia-cookie-body", dir: en ? "ltr" : "rtl", lang: en ? "en" : "ar", tabindex: "-1", class: "flu-cookie" + (inTest() ? " is-flow" : top ? " is-top" : "") }, kids);
  }
  function paint(focus) {
    raf = 0;
    var flow = inTest(); // it covers nothing there, so it stays while someone types: leaving would move the form under the finger
    var show = wanted && !bare() && (custom || !((typing() && !flow) || covered() || inView()));
    var lang = langNow(), stale = bar && (bar.lang !== lang || bar.flow !== flow || focus);
    if (bar && (!show || stale)) { bar.remove(); bar = null; }
    if (show && !bar) {
      bar = build();
      bar.flow = flow;
      if (stale) bar.style.animation = "none";
      d.body.appendChild(bar);
      if (focus) bar.focus({ preventScroll: true });
    }
    room();
  }
  function later() { if (!raf && wanted) raf = requestAnimationFrame(function () { safe(paint)(); }); }
  function hide() {
    wanted = custom = byUser = false;
    paint();
    if (back && back.isConnected) back.focus({ preventScroll: true });
    back = null;
  }
  function close(c) { hide(); setConsent(c); }
  function openSettings() {
    back = d.activeElement && d.activeElement !== d.body ? d.activeElement : null;
    wanted = custom = true;
    byUser = !!consent; // «رجوع» closes it when a choice exists already
    paint(true);
  }
  ["scroll", "resize"].forEach(function (e) { w.addEventListener(e, later, { passive: true }); });
  ["focusin", "focusout", "toggle"].forEach(function (e) { d.addEventListener(e, later, true); });
  d.addEventListener("click", safe(function (e) {
    var a = e.target && e.target.closest && e.target.closest('[data-cookie-settings],a[href$="/privacy#cookies"]');
    if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openSettings(); return; }
    if (wanted) { setTimeout(later, 60); setTimeout(later, 420); }
  }), true);
  w.addEventListener("popstate", function () { setTimeout(later, 60); });
  w.addEventListener("fluentia-open-cookie-settings", safe(openSettings));
  w.addEventListener("keydown", safe(function (e) {
    if (e.key !== "Escape" || !bar) return;
    var a = d.activeElement;
    if (a && a !== d.body && !bar.contains(a)) return;
    if (byUser) hide(); else close({ analytics: false, marketing: false });
  }));
  function askIfNeeded() {
    if (consent) return;
    setTimeout(function () {
      if (consent) return;
      // shown with its fonts ready: text that reflows in a fixed bar counts as a layout shift. Capped, so a slow font never hides it.
      var load = function (f) { return Promise.all(["400", "700"].map(function (x) { return d.fonts.load(x + " 13px " + f, "ملفات الارتباط Cookies"); })); };
      var fonts = d.fonts && d.fonts.load ? load('"Readex Pro Variable"').then(function (x) { return x[0].length ? x : load('"Readex Pro"'); }).then(function (x) { return x[0].length ? x : load("Tajawal"); }).catch(noop) : Promise.resolve();
      Promise.race([fonts, new Promise(function (r) { setTimeout(r, 2500); })]).then(function () { if (!consent && !wanted) { wanted = true; safe(paint)(); if (w.MutationObserver) new MutationObserver(later).observe(d.body, { childList: true }); } });
    }, 1000);
  }

  // The choice made in another tab applies here too.
  w.addEventListener("storage", safe(function (e) {
    if (e.key !== CK) return;
    var c = norm(parse(e.newValue || "null"));
    if (!c || (consent && c.analytics === consent.analytics && c.marketing === consent.marketing)) return;
    if (wanted && !custom) hide();
    applyConsent(c, false);
  }));

  /* ── 9. Site events (N11) ───────────────────────────────────────────────────────────────────────────────────────────
     One delegated listener per behaviour, HERE AND NOWHERE ELSE: a page that sends one of these names itself counts it twice.
     Markup read: data-cta, data-pkg(-name), data-register, data-section, data-form, data-search + data-results,
     data-filter + data-value + data-where (+ data-toggle), data-story on a <video>, data-seats / data-seats-view + data-seats-left.
     A "view" is one page view; page() opens it. Nothing typed is ever read: only that something was typed. */
  var view = null, booted = false;
  function now() { return w.performance && w.performance.now ? w.performance.now() : Date.now(); }
  function once(k) { if (!view || view.done[k]) return false; view.done[k] = 1; return true; }
  function samePage() { return !!view && herePath() === view.path; }
  function scrolled() {
    var all = d.documentElement.scrollHeight, seen = (w.pageYOffset || 0) + w.innerHeight;
    return !all ? 0 : seen >= all - 2 ? 100 : Math.min(99, Math.floor((seen / all) * 100));
  }
  function newView(path) {
    var first = !booted; // the first view counts from the start of the navigation
    booted = true;
    view = { path: path, type: pageType(path), ms: 0, since: d.visibilityState === "hidden" ? null : first ? 0 : now(), max: 0, done: {} };
    var mine = view;
    setTimeout(function () { if (view === mine && samePage()) view.max = Math.max(view.max, scrolled()); }, 1500);
    safe(watch)();
  }
  /** The page is left or hidden: the VISIBLE seconds not yet reported. */
  function leave() {
    if (!view) return;
    if (view.since !== null) { view.ms += now() - view.since; view.since = null; }
    var s = Math.round(view.ms / 1000);
    if (s < 1) return;
    view.ms = 0;
    track("time_on_page", { seconds: s, max_scroll: view.max, page_path: view.path, page_type: view.type });
  }
  d.addEventListener("visibilitychange", safe(function () {
    if (d.visibilityState === "hidden") leave(); else if (view && view.since === null) view.since = now();
  }));
  w.addEventListener("pagehide", safe(leave));
  w.addEventListener("pageshow", safe(function (e) { if (e.persisted) { view = null; lastPath = null; page(); } })); // back / forward from the browser's cache

  var scrolling = 0;
  w.addEventListener("scroll", function () {
    if (scrolling) return;
    scrolling = setTimeout(safe(function () {
      scrolling = 0;
      if (!samePage() || !(w.pageYOffset > 0)) return; // a route change scrolls to the top by itself
      var p = scrolled();
      view.max = Math.max(view.max, p);
      [25, 50, 75, 100].forEach(function (t) { if (p >= t && once("s" + t)) track("scroll_depth", { percent: t }); });
    }), 150);
  }, { passive: true });

  function sectionOf(n) {
    var s = n.closest("section[id],[data-section],footer,header,nav,dialog");
    return s ? s.getAttribute("data-section") || s.id || s.tagName.toLowerCase() : "page";
  }
  var CTA_PATH = /^\/(checkout|register|meeting|interview|level-test|test|prices|private|try)(\/|$)/, PACKS = /^#(fx-pricing|packages)$/;
  var WA = /^(whatsapp:|https?:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\/)/i; // whatsapp_click: src/lib/track.js
  var FILE_EXT = /\.(pdf|docx?|xlsx?|pptx?|csv|txt|ics|zip|dmg|pkg|apk|mp3|m4a)$/i;
  /** Our own file names only. A file made in the browser can carry a person's name: it gets a fixed label. */
  function fileName(a, u) {
    var given = a.getAttribute("data-file"), dl = a.getAttribute("download") || "";
    if (given) return given;
    var base = dl || u.pathname.split("/").pop() || "";
    if (/^(blob|data):$/.test(u.protocol) && !/^fluentia[\w-]*\.\w{2,4}$/.test(base)) return "file" + (/\.\w{2,4}$/.exec(base) || [""])[0];
    return base.slice(0, 80);
  }
  function ctaType(n, path, hash, search, cta) {
    if (n.hasAttribute("data-register") || /^\/register(\/|$)/.test(path)) return "register";
    if (/quote/.test(cta) || (path === "/executive" && /kind=teams/.test(search))) return "quote";
    if (/^\/checkout(\/|$)/.test(path) || /subscribe|^buy_|^picker_/.test(cta) || PACKS.test(hash)) return "subscribe";
    if (/^\/(meeting|interview)(\/|$)/.test(path)) return "meeting";
    if (/^\/(level-test|test)(\/|$)/.test(path)) return "level_test";
    if (/^\/try(\/|$)/.test(path)) return "trial";
    if (/^\/private(\/|$)/.test(path)) return "private";
    if (/^\/prices(\/|$)/.test(path)) return "compare";
    return "other";
  }
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t || !view || t.closest(".flu-cookie")) return;
    var f = t.closest("[data-filter]");
    if (f) { // the chip already chosen changes nothing, unless a second tap clears it (data-toggle)
      var on = f.getAttribute("aria-pressed") === "true" || f.getAttribute("aria-current") === "true";
      if (!on || f.hasAttribute("data-toggle")) track("filter_use", { where: f.getAttribute("data-where") || view.type, filter: f.getAttribute("data-filter"), value: on ? "all" : f.getAttribute("data-value") || "all" });
    }
    var sum = t.closest("summary"), det = sum && sum.parentNode;
    if (det && det.classList.contains("faq-item") && !det.open) { // a tap or Enter; never the #hash that opens one by itself
      var qid = (det.id || "").replace(/^faq-/, "") || String(Array.prototype.indexOf.call(d.querySelectorAll("details.faq-item"), det) + 1);
      track("faq_open", { faq_id: qid, question_id: qid });
    }
    var n = t.closest("a[href],button,[role=button]");
    if (!n) return;
    var href = n.getAttribute("href"), u = null, a = n.tagName === "A" && href !== null;
    if (a) { try { u = new URL(href, location.href); } catch (x) { return; } }
    if (u && WA.test(u.href)) return;
    var web = !!u && /^https?:$/.test(u.protocol), local = web && (u.hostname === location.hostname || /(^|\.)fluentia\.academy$/.test(u.hostname));
    if (u && (n.hasAttribute("download") || (web && FILE_EXT.test(u.pathname)))) {
      var file = fileName(n, u);
      track("file_download", { file_name: file }, "Download", { content_id: "fluentia_file", content_name: text("file_name", file) });
    }
    if (web && !local && !OWN.test(u.hostname)) track("outbound_click", { host: u.hostname });
    var tagged = n.closest("[data-cta]"), inPage = !!a && href.charAt(0) === "#";
    var path = local && !inPage ? u.pathname : "", hash = local ? u.hash : "";
    if (!(tagged || n.hasAttribute("data-register") || CTA_PATH.test(path) || PACKS.test(hash) || (path === "/executive" && /kind=teams/.test(u.search)))) return;
    var cta = tagged ? tagged.getAttribute("data-cta") : sectionOf(n);
    var pk = n.closest("[data-pkg]"), buy = pk && (pk === n || /^\/(checkout|private)(\/|$)/.test(path) || /^(buy|picker)_/.test(cta));
    var slug = buy ? pk.getAttribute("data-pkg") : (/^\/checkout\/([a-z-]+)\/?$/.exec(path) || [])[1];
    var c = touch(), from = c.now || c.last || c.first || {};
    var props = {
      cta_id: cta, cta_type: ctaType(n, path, hash, u ? u.search : "", cta), section: sectionOf(n), cta_text: (n.textContent || "").trim().slice(0, 60),
      destination: local ? u.pathname + u.hash : web ? u.origin + "/" : undefined, package: slug,
      source: from.utm_source || "direct", medium: from.utm_medium, campaign: from.utm_campaign,
    };
    var hold = a && SITE && location.pathname === "/" ? prepareHold(n, href, e) : null;
    if (hold) { props.event_callback = hold.done; props.event_timeout = 2000; }
    if (buy) {
      var name = pk.getAttribute("data-pkg-name") || slug;
      props.package_name = name;
      track("package_cta_click", props, "ClickButton", { content_id: ("fluentia_pkg_" + slug).slice(0, 64), content_name: name, package: slug });
    } else track("cta_click", props, "ClickButton", { content_id: ("fluentia_cta_" + cta).slice(0, 64), content_name: "CTA click" });
    if (hold) hold.start();
  }
  d.addEventListener("click", safe(onClick), true);
  /* The homepage only: a tap that leaves before gtag.js (loads after `load` + first touch) or the TikTok SDK has arrived would take
     its event with it. The navigation waits until GA4 has sent it and TikTok has flushed its queue: at most ~2.2 s. */
  function prepareHold(a, href, e) {
    try {
      if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
      if (a.hasAttribute("data-register") || href.charAt(0) === "#" || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
      var ga = pending("google"), tik = pending("tiktok"), gaDone = !ga, dest = a.href;
      if (!ga && !tik) return null;
      return {
        done: function () { gaDone = true; },
        start: function () {
          e.preventDefault();
          if (ga) goGoogle();
          var t0 = Date.now(), seen = 0;
          (function tick() {
            if (tik && !seen && !pending("tiktok")) seen = Date.now();
            if ((gaDone && (!tik || (seen && Date.now() - seen > 450))) || Date.now() - t0 > 2200) { w.location.assign(dest); return; }
            setTimeout(tick, 50);
          })();
        },
      };
    } catch (x) { return null; } // analytics only: never block a tap
  }

  function onField(e) {
    var t = e.target, form = t && t.closest && t.closest("form[data-form]");
    if (form && t.type !== "hidden" && once("f:" + form.getAttribute("data-form"))) track("form_start", { form_id: form.getAttribute("data-form") });
  }
  d.addEventListener("input", safe(onField), true);
  d.addEventListener("change", safe(onField), true);
  var searchTimer = 0;
  d.addEventListener("input", safe(function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.getAttribute("data-search") || !view) return;
    var where = t.getAttribute("data-search");
    clearTimeout(searchTimer);
    if (!String(t.value).trim()) { delete view.done["q:" + where]; return; }
    searchTimer = setTimeout(safe(function () { // settled: once per search, again only after the box was emptied
      var n = parseInt(t.getAttribute("data-results"), 10);
      if (samePage() && once("q:" + where)) track("search_use", { where: where, results: n, has_results: n > 0 });
    }), 1000);
  }), true);
  ["play", "ended"].forEach(function (type) {
    d.addEventListener(type, safe(function (e) {
      var slug = e.target && e.target.tagName === "VIDEO" && e.target.getAttribute("data-story");
      if (slug && once(type + ":" + slug)) track(type === "play" ? "video_play" : "video_complete", { slug: slug });
    }), true);
  });

  /* package_view (a card half on screen for 1 s) and seat_counter_view (the server's seat line seen), once per package per view. */
  var io = null, mo = null, scanTimer = 0, watched = [];
  function fire(x) {
    if (x.view !== view || !samePage() || !x.el.isConnected) return;
    var slug = x.slug;
    if (x.seats) {
      if (!x.el.textContent.trim() || !once("sv:" + slug)) return;
      track("seat_counter_view", { package: slug, seats_left: parseInt(x.el.getAttribute("data-seats-left"), 10) });
    } else if (once("pv:" + slug)) track("package_view", { package: slug, section: sectionOf(x.el) });
  }
  function seen(entries) {
    entries.forEach(function (en) {
      var vh = (en.rootBounds && en.rootBounds.height) || w.innerHeight;
      var half = en.isIntersecting && (en.intersectionRatio >= 0.5 || en.intersectionRect.height >= vh * 0.5);
      (en.target.__flw || []).forEach(function (x) {
        if (half && !x.timer) x.timer = setTimeout(safe(function () { fire(x); }), x.seats ? 300 : 1000);
        else if (!half && x.timer) { clearTimeout(x.timer); x.timer = 0; }
      });
    });
  }
  function add(el, slug, seats) {
    var key = seats ? "__fls" : "__flp";
    if (!slug || el[key] === view) return;
    el[key] = view;
    if (!el.__flw) { el.__flw = []; watched.push(el); }
    el.__flw.push({ el: el, slug: slug, seats: seats, view: view, timer: 0 });
    io.unobserve(el);
    io.observe(el); // observe again, so an element already on screen is reported
  }
  function scan() {
    scanTimer = 0;
    if (!io || !samePage()) return;
    Array.prototype.forEach.call(d.querySelectorAll("[data-pkg]"), function (el) { add(el.closest("article,li,.dcb") || el, el.getAttribute("data-pkg"), false); });
    Array.prototype.forEach.call(d.querySelectorAll("[data-seats],[data-seats-view]"), function (el) { if (el.textContent.trim()) add(el, el.getAttribute("data-seats-view") || el.getAttribute("data-seats"), true); });
  }
  function rescan() { if (!scanTimer) scanTimer = setTimeout(safe(scan), 400); }
  function watch() {
    if (!w.IntersectionObserver) return;
    if (io) io.disconnect();
    watched.forEach(function (el) { (el.__flw || []).forEach(function (x) { clearTimeout(x.timer); }); el.__flw = null; });
    watched = [];
    io = new IntersectionObserver(seen, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
    if (!mo && w.MutationObserver && d.body) { mo = new MutationObserver(rescan); mo.observe(d.body, { childList: true, subtree: true }); }
    rescan();
  }

  /* ── 10. Start ─────────────────────────────────────────────────────────────────────────────────────────────────────── */
  w.FL = {
    v: 1, track: safe(track), page: safe(page), tt: safe(tt), ttIdentify: safe(ttIdentify), oa: safe(oaEvent), adsConversion: safe(adsConversion),
    consent: { get: function () { return consent; }, set: safe(setConsent), open: safe(openSettings), on: function (fn) { listeners.push(fn); } },
    clean: function (u) { return clean(u, !(consent && consent.marketing)); }, cleanPath: cleanPath, isPrivate: isPrivate,
    touch: function () { try { return touch(); } catch (e) { return { now: null, first: null, last: null, landing: null }; } },
    visitorId: visitorId, clickIds: clickIds, pending: function (t) { try { return pending(t); } catch (e) { return false; } }, loadNow: safe(goGoogle),
    retire: safe(retire),
  };
  w.flTrack = w.FL.track;
  safe(function () {
    mem.last = landing(null);
    var c = readConsent();
    if (c) { shareConsent(c); applyConsent(c, false); }
    page();
    askIfNeeded();
  })();
  (w.flq || []).splice(0).forEach(function (a) { w.FL.track.apply(null, a); });
})(window, document);

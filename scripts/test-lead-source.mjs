#!/usr/bin/env node
/** Unit tests for the lead source label (src/lib/attribution.js). `node scripts/test-lead-source.mjs` */
import assert from "node:assert/strict";

import { readFileSync } from "node:fs";

// The touches are read by public/t/fl-track.js: it runs here on a small fake page, with analytics accepted.
const store = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
const jar = new Map();
const noop = () => {};
const layer = readFileSync(new URL("../public/t/fl-track.js", import.meta.url), "utf8");
globalThis.window = { location: { search: "", pathname: "/register", hostname: "localhost", origin: "http://localhost", protocol: "http:", href: "http://localhost/register" }, localStorage: store(), sessionStorage: store(), addEventListener: noop, dispatchEvent: noop, crypto: globalThis.crypto };
globalThis.document = {
  referrer: "", title: "", readyState: "loading", currentScript: null, body: {}, documentElement: { lang: "ar", classList: { contains: () => false } }, addEventListener: noop, getElementById: () => null, querySelectorAll: () => [], querySelector: () => null,
  get cookie() { return [...jar].map(([k, v]) => `${k}=${v}`).join("; "); },
  set cookie(c) { const [pair] = c.split(";"); const at = pair.indexOf("="); const k = pair.slice(0, at); if (/max-age=0|1970/.test(c)) jar.delete(k); else jar.set(k, pair.slice(at + 1)); },
};
const { getAttribution, getLeadSource, hostLabel, sourceFromTouch, touchPayload } = await import("../src/lib/attribution.js");

let n = 0;
/** One full page load: address + referrer, then the layer runs. */
const visit = (search = "", referrer = "", pathname = "/register") => {
  const l = window.location;
  Object.assign(l, { search, pathname, href: `${l.origin}${pathname}${search}` });
  Object.defineProperty(document, "referrer", { configurable: true, writable: true, value: referrer });
  delete window.FL;
  new Function("window", "document", "location", "navigator", "setTimeout", "requestAnimationFrame", "console", layer)(window, document, l, { userAgent: "test" }, noop, noop, { log: noop, warn: noop });
};
const choose = (analytics) => window.localStorage.setItem("fluentia_cookie_consent_v1", JSON.stringify({ essential: true, analytics, marketing: false, v: 2 }));
const reset = () => { window.localStorage.clear(); window.sessionStorage.clear(); jar.clear(); choose(true); visit(); };
const t = (name, fn) => { reset(); try { fn(); } catch (e) { e.message = `${name}: ${e.message}`; throw e; } n += 1; };
const one = (search, referrer) => { visit(search, referrer); return getLeadSource(); };

const HOSTS = {
  "google.com": "google_organic", "www.google.com": "google_organic", "google.com.sa": "google_organic", "www.google.co.uk": "google_organic", "google.ae": "google_organic",
  "gemini.google.com": "gemini", "www.bing.com": "bing_organic", "chatgpt.com": "chatgpt", "chat.openai.com": "chatgpt", "www.perplexity.ai": "perplexity",
  "www.tiktok.com": "tiktok", "l.instagram.com": "instagram", "x.com": "x", "t.co": "x", "www.snapchat.com": "snapchat", "m.youtube.com": "youtube", "www.linkedin.com": "linkedin",
  "lm.facebook.com": "referral:lm.facebook.com", "notgoogle.example": "referral:notgoogle.example", "notgoogle.com": "referral:notgoogle.com",
  "google.com.evil.example": "referral:google.com.evil.example", "google.evil.com": "referral:google.evil.com", "netflix.com": "referral:netflix.com", "dropbox.com": "referral:dropbox.com",
};
for (const [host, want] of Object.entries(HOSTS)) t(host, () => { assert.equal(hostLabel(host), want); assert.equal(one("", `https://${host}/x`), want); });

for (const own of ["fluentia.academy", "www.fluentia.academy", "join.fluentia.academy", "app.fluentia.academy"]) t(own, () => assert.equal(one("", `https://${own}/`), "direct"));
t("nothing → direct", () => assert.equal(one("", ""), "direct"));
t("utm first", () => assert.equal(one("?utm_source=snap&gclid=1", "https://www.google.com/"), "snap"));
for (const id of ["gclid", "gbraid", "wbraid"]) t(id, () => assert.equal(one(`?${id}=abc`, "https://www.google.com/"), "google_ads"));
t("other click id keeps its channel", () => assert.equal(one("?ttclid=1", ""), "tiktok"));
t("first touch survives internal navigation", () => { visit("", "https://www.google.com.sa/", "/guide/x"); window.sessionStorage.clear(); assert.equal(one("", "https://fluentia.academy/guide/x"), "google_organic"); });
t("first touch wins over a later referrer", () => { visit("", "https://chatgpt.com/"); assert.equal(one("", "https://www.google.com/"), "chatgpt"); });
t("a direct first visit does not block a later source", () => { visit("", "https://www.bing.com/"); assert.equal(one("", ""), "bing_organic"); });
t("first-touch gclid stays google_ads", () => { visit("?gclid=1"); assert.equal(one("", ""), "google_ads"); });
t("landing stash from a static page", () => { jar.clear(); window.localStorage.setItem("flu_attr_raw", JSON.stringify({ s: "", r: "https://www.google.com/", p: "/guide/a", at: Date.now() - 60000 })); assert.equal(one("", ""), "google_organic"); });
t("touch stored before utm_explicit", () => { assert.equal(sourceFromTouch({ utm_source: "google", utm_medium: "organic", referrer: "www.google.com" }), "google_organic"); assert.equal(sourceFromTouch({ utm_source: "google", utm_medium: "cpc", click_id_type: "gclid" }), "google_ads"); assert.equal(sourceFromTouch({ utm_source: "tiktok", utm_medium: "paid_social" }), "tiktok"); });
t("caller fallback only when nothing known", () => { assert.equal(getLeadSource("instagram"), "instagram"); visit("", "https://www.google.com/"); assert.equal(getLeadSource("google"), "google_organic"); });
t("expired first touch is ignored", () => { jar.clear(); window.localStorage.setItem("flu_attr_first", JSON.stringify({ utm_source: "tiktok", at: 1 })); assert.equal(one("", ""), "direct"); });
t("blocked storage never throws", () => { const ls = window.localStorage; Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new Error("blocked"); } }); try { assert.equal(one("", "https://www.google.com/"), "google_organic"); } finally { Object.defineProperty(window, "localStorage", { configurable: true, writable: true, value: ls }); } });
t("no analytics consent: this page view knows its source, nothing is stored", () => {
  window.localStorage.clear(); jar.clear();
  assert.equal(one("", "https://www.google.com/"), "google_organic");
  assert.equal(jar.size, 0); assert.equal(window.localStorage.length, 0); assert.equal(window.FL.visitorId(), null);
  assert.equal(one("", ""), "direct");
  choose(false); assert.equal(one("?utm_source=snap", ""), "snap"); assert.equal(jar.has("flu_touch"), false);
});
t("the file is blocked: the address still counts, nothing throws", () => { visit("?utm_source=snap&utm_campaign=c1"); delete window.FL; assert.equal(getLeadSource(), "snap"); assert.equal(getAttribution().utm_campaign, "c1"); visit(""); delete window.FL; assert.equal(getLeadSource(), "direct"); });
t("a form's touch: first and last kept apart, a direct visit says so", () => {
  visit("?utm_source=snap&utm_campaign=c1", "", "/private"); window.sessionStorage.clear(); visit("", "https://www.google.com/", "/prices");
  const p = touchPayload();
  assert.equal(p.first.utm_source, "snap"); assert.equal(p.first.landing_path, "/private"); assert.equal(p.last.utm_source, "google"); assert.equal(p.now.utm_source, "google");
  jar.clear(); choose(true); visit("", "", "/m/secret-token-value");
  assert.deepEqual(touchPayload(), { now: { landing_path: "/m/:token", direct: true } });
  delete window.FL; assert.equal(touchPayload().now.direct, true);
});
t("no analytics consent: a form sends this page view's source only", () => { choose(false); visit("?utm_source=snap", "", "/register"); const p = touchPayload(); assert.equal(p.now.utm_source, "snap"); assert.equal(p.first, undefined); assert.equal(window.FL.visitorId(), null); });
console.log(`lead source: ${n} tests passed`);

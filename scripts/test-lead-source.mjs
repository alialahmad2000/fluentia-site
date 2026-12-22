#!/usr/bin/env node
/** Unit tests for the lead source label (src/lib/attribution.js). `node scripts/test-lead-source.mjs` */
import assert from "node:assert/strict";

const store = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() }; };
globalThis.window = { location: { search: "", pathname: "/register" }, localStorage: store(), sessionStorage: store() };
globalThis.document = { referrer: "" };
const { captureAttribution, getLeadSource, hostLabel, sourceFromTouch } = await import("../src/lib/attribution.js");

let n = 0;
const visit = (search = "", referrer = "", pathname = "/register") => { window.location.search = search; window.location.pathname = pathname; document.referrer = referrer; };
const reset = () => { window.localStorage.clear(); window.sessionStorage.clear(); visit(); };
const t = (name, fn) => { reset(); fn(); n += 1; };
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
t("first touch survives internal navigation", () => { visit("", "https://www.google.com.sa/", "/guide/x"); captureAttribution(); window.sessionStorage.clear(); assert.equal(one("", "https://fluentia.academy/guide/x"), "google_organic"); });
t("first touch wins over a later referrer", () => { visit("", "https://chatgpt.com/"); captureAttribution(); assert.equal(one("", "https://www.google.com/"), "chatgpt"); });
t("a direct first visit does not block a later source", () => { captureAttribution(); visit("", "https://www.bing.com/"); captureAttribution(); assert.equal(one("", ""), "bing_organic"); });
t("first-touch gclid stays google_ads", () => { visit("?gclid=1"); captureAttribution(); assert.equal(one("", ""), "google_ads"); });
t("landing stash from a static page", () => { window.localStorage.setItem("flu_attr_raw", JSON.stringify({ s: "", r: "https://www.google.com/", p: "/guide/a", at: Date.now() - 60000 })); assert.equal(one("", ""), "google_organic"); });
t("touch stored before utm_explicit", () => { assert.equal(sourceFromTouch({ utm_source: "google", utm_medium: "organic", referrer: "www.google.com" }), "google_organic"); assert.equal(sourceFromTouch({ utm_source: "google", utm_medium: "cpc", click_id_type: "gclid" }), "google_ads"); assert.equal(sourceFromTouch({ utm_source: "tiktok", utm_medium: "paid_social" }), "tiktok"); });
t("caller fallback only when nothing known", () => { assert.equal(getLeadSource("instagram"), "instagram"); visit("", "https://www.google.com/"); assert.equal(getLeadSource("google"), "google_organic"); });
t("expired first touch is ignored", () => { window.localStorage.setItem("flu_attr_first", JSON.stringify({ utm_source: "tiktok", at: 1 })); assert.equal(one("", ""), "direct"); });
t("blocked storage never throws", () => { const ls = window.localStorage; Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new Error("blocked"); } }); try { assert.equal(one("", "https://www.google.com/"), "google_organic"); } finally { Object.defineProperty(window, "localStorage", { configurable: true, writable: true, value: ls }); } });
console.log(`lead source: ${n} tests passed`);

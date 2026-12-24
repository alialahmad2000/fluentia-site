/* App and portal events matrix (Round 2 E, N11/P5): the sibling of matrix.mjs for app.fluentia.academy's public pages and
 * join.fluentia.academy. For each page: no choice = nothing sent and nothing kept; refusal = the same; consent = one event per action.
 * EVERY call to supabase is answered here (no lead, application, receipt or token is ever written or read), analytics hosts are
 * aborted, beacons are recorded in the page. Personal links use the made-up token qa-token-000.
 *
 *   node tools/site-events/app-matrix.mjs --part=a|b|c [--app=http://localhost:5231] [--join=http://localhost:5199] [--engine=webkit] [--only=name] [--shots=dir]
 * a = /try from start to signup, b = the other app pages, c = the portal, one id across pages, a signed-in person. One browser per part.
 */
import { mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { loadPlaywright, BLOCK } from "../inner-light/lib.mjs";

const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v = "1"] = a.replace(/^--/, "").split("="); return [k, v]; }));
const APP = (arg.app || "https://app.fluentia.academy").replace(/\/$/, "");
const JOIN = (arg.join || "https://join.fluentia.academy").replace(/\/$/, "");
const VIEW = { webkit: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, chromium: { viewport: { width: 1440, height: 900 } } };
const NO_TRACK = /googlesyndication|google\.com\/(pagead|ccm|g\/collect)|posthog\.com|sentry\.io|tiktok\.com|openai\.com|oaistatic/i;
const TOKEN = "qa-token-000";
const wait = (p, ms) => p.waitForTimeout(ms);

/* Everything the page TRIED to send, whatever it uses. PostHog's own library is a recorder. */
const RECORDER = `(() => {
  window.FL_QA_OWN = 1;
  try { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); } catch (e) {} // posthog-js drops events from automated browsers
  try { if (/Headless/.test(navigator.userAgent)) { const ua = navigator.userAgent.replace("Headless", ""); Object.defineProperty(Navigator.prototype, "userAgent", { get: () => ua }); Object.defineProperty(Navigator.prototype, "userAgentData", { get: () => undefined }); } } catch (e) {} // and from HeadlessChrome
  const rec = (d, n, p) => { try { window.__rec(JSON.stringify([d, n, p || {}])); } catch (e) {} };
  const wrapList = (name, on) => { let v; Object.defineProperty(window, name, { configurable: true, get: () => v, set: (a) => {
    if (a && a.push && !a.__w) { a.__w = 1; const p = a.push.bind(a); a.push = (...x) => { x.forEach(on); return p(...x); }; } v = a; } }); };
  wrapList("dataLayer", (x) => { if (x && x[0] === "event") rec("ga", x[1], x[2]); if (x && x[0] === "config") rec("gacfg", x[1], x[2]); });
  wrapList("ttq", (x) => { if (x && x[0] === "track") rec("tt", x[1], x[2]); if (x && x[0] === "page") rec("tt", "page"); });
  navigator.sendBeacon = (u, b) => { try { const j = typeof b === "string" ? JSON.parse(b) : {}; rec("beacon", j.event || String(u).split("/").pop().split("?")[0], j); } catch (e) { rec("beacon", String(u).slice(0, 60)); } return true; };
  const real = window.fetch;
  window.fetch = function (u, o) { const s = String((u && u.url) || u);
    if (/rpc\\/site_events_log/.test(s)) { for (const e of JSON.parse(o.body).p.e) rec("own", e.n, e.p); return Promise.resolve(new Response("null")); }
    return real.apply(this, arguments); };
})();`;
const FAKE_PH = `(function(){var c=window.posthog._i[0][1];var f=function(){};c.loaded({capture:function(n,p){try{window.__rec(JSON.stringify(["ph",n,p||{}]))}catch(e){}},set_config:f,opt_in_capturing:f,opt_out_capturing:f,startSessionRecording:f,stopSessionRecording:f,register:f,get_distinct_id:function(){return ""},persistence:{disable:f}});})();`;
const json = (body, status = 200) => ({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "access-control-expose-headers": "*" }, body: JSON.stringify(body) });

const Q = (i) => ({ type: "mcq", q: `Question ${i}?`, q_ar: "سؤال تجريبي", choices: ["one", "two", "three", "four"] });
const LESSON = { unit_title_ar: "وحدة تجريبية", unit_title_en: "Sample unit", level: 2, job_ar: "التمريض", promise_ar: "درس تجريبي", passage_title: "Sample", passage: "First paragraph.\n\nSecond paragraph.", glossary: [{ en: "chart", ar: "ملف", note: "" }], questions: [Q(1), Q(2), Q(3), Q(4), { type: "write", q: "Write a line.", q_ar: "اكتب سطراً" }] };
const RESULT = { score: 3, total: 5, results: LESSON.questions.map((q, i) => ({ type: q.type, right: i < 3, skipped: i === 4, mine: "one", correct: "two", why_ar: "" })) };

async function router(route, st) {
  const req = route.request(), url = new URL(req.url()), local = /^(localhost|127\.)/.test(url.hostname);
  if (/posthog\.com$/.test(url.hostname) && /array\.js/.test(url.pathname)) { st.net.push("posthog"); return route.fulfill({ contentType: "text/javascript", body: FAKE_PH }); }
  // the npm posthog-js (portal, signed-in app): read what it tried to post, answer it here
  if (/posthog\.com$/.test(url.hostname) && req.method() === "POST") {
    st.net.push("posthog");
    try {
      const raw = req.postDataBuffer(), text = raw[0] === 0x1f ? gunzipSync(raw).toString() : raw.toString(), t = /^data=/.test(text) ? Buffer.from(decodeURIComponent(text.slice(5)), "base64").toString() : text;
      const j = JSON.parse(t);
      for (const e of [].concat(j.batch || j)) if (e && e.event && e.event !== "$snapshot") { st.rec.push(["ph", e.event, { distinct: e.properties?.distinct_id }]); if (st.leak.test(JSON.stringify(e))) st.leaks.push("ph " + e.event); }
    } catch { /* not an event */ }
    return route.fulfill(json({ status: 1 }));
  }
  if (!local && (BLOCK.test(url.hostname) || NO_TRACK.test(url.href))) { st.net.push(url.hostname); if (st.leak.test(decodeURIComponent(url.href) + (req.postData() || ""))) st.leaks.push(url.hostname); return route.abort(); }
  if (/supabase\.co$|moyasar\.com$/.test(url.hostname)) {
    if (req.method() === "OPTIONS") return route.fulfill(json({}));
    let b = {}; try { b = req.postDataJSON() || {}; } catch { /* not JSON */ }
    const name = url.pathname.split("/").pop();
    if (req.method() !== "GET") st.posts.push([name, b]);
    if (name === "trial-lesson") return route.fulfill(json(b.action === "start" ? { session_id: "qa-session", lesson: LESSON } : b.action === "grade" ? RESULT : { ok: true }));
    if (/\/auth\/v1\//.test(url.pathname)) return route.fulfill(st.user && name === "user" ? json(st.user) : json({ error: "qa" }, 400));
    if (/\/rest\/v1\/rpc\//.test(url.pathname)) return route.fulfill(json(null));
    if (/\/rest\/v1\//.test(url.pathname)) return route.fulfill(/vnd\.pgrst\.object/.test(req.headers().accept || "") ? json({ code: "PGRST116", message: "0 rows" }, 406) : json([]));
    return route.fulfill(json({ ok: false, reason: "not_found", error: "not_found" }));
  }
  if (!local && req.method() !== "GET" && req.method() !== "HEAD") return route.fulfill(json({ ok: true }));
  return route.continue();
}

const vis = (p, sel) => p.locator(sel).filter({ visible: true });
async function click(p, sel, nth = 0) { const el = vis(p, sel).nth(nth); await el.scrollIntoViewIfNeeded({ timeout: 8000 }); await el.click({ timeout: 8000 }); await wait(p, 250); }
const btn = (t) => `button:has-text("${t}")`;

/* [label, action, { event: count }]. page_view on a private address goes to nobody but our own page counter rules (see E-TRACKING 6). */
const A = [{ name: "try", url: `${APP}/try?utm_source=qa&utm_medium=test&vid=v_qaqaqaqa`, steps: [
  ["load", async () => {}, { page_view: 1 }],
  ["to the lesson", async (p) => {
    await click(p, ".try-cta button, .try-cta a"); await click(p, ".try-jobs button"); await click(p, `form ${btn("التالي")}, form button[type=submit]`);
    await click(p, ".gx-choices button"); if (!(await vis(p, "input[autocomplete=given-name], input[autocomplete=name]").count())) await click(p, `${btn("التالي")}, ${btn("متابعة")}, ${btn("كمّل")}`);
    await vis(p, "input[autocomplete=given-name], input[autocomplete=name]").first().fill("اختبار"); await click(p, ".try-two button"); await click(p, "form button[type=submit]");
    await p.locator(".try-passage").waitFor({ timeout: 15000 });
  }, { trial_start: 1, form_start: "0+" }],
  ["four answers, one changed", async (p) => { for (let i = 0; i < 4; i++) await click(p, `.try-qs > .try-q:nth-child(${i + 1}) .gx-choices button`, 1); await click(p, ".try-qs > .try-q:nth-child(1) .gx-choices button", 2); }, { trial_question: 4 }],
  ["written answer", async (p) => { await p.locator(".try-qs textarea").fill("A test line."); await p.locator(".try-qs textarea").blur(); }, { trial_question: 1 }],
  ["graded", async (p) => { await click(p, btn("صحّحوا لي")); await p.locator(".try-score").waitFor(); }, { trial_complete: 1 }],
  ["number left", async (p) => { await click(p, btn("وش بعد هذا الدرس")); await vis(p, "input[autocomplete=tel]").first().fill("0500000000"); await click(p, "form.try-capture button[type=submit]"); await p.locator("div.try-capture").waitFor(); }, { trial_signup: 1 }],
], after(st) {
  const bad = [], lead = st.posts.find(([n, b]) => n === "trial-lesson" && b.action === "lead")?.[1], start = st.posts.find(([n, b]) => n === "trial-lesson" && b.action === "start")?.[1];
  if (st.consent) {
    if (!lead?.touch?.first && !lead?.touch?.now) bad.push("lead without touch");
    if (st.cookie("flu_touch")?.id !== start?.visitor_id) bad.push("the lesson has another id than flu_touch");
    if (!st.rec.some((r) => r[0] === "tt" && r[1] === "Lead")) bad.push("no TikTok Lead");
    const views = st.rec.filter((r) => r[0] === "beacon" && r[1] === "try_view").length;
    if (views !== 1 && !(views === 2 && /localhost/.test(APP))) bad.push(`own funnel try_view=${views}`); // React's StrictMode runs the effect twice in dev
  } else if (st.rec.some((r) => r[0] === "beacon" && /^try_/.test(r[1]))) bad.push("own funnel sent");
  return bad;
} }];

const quietPage = (name, path, extra = {}) => ({ name, url: APP + path, steps: [["load", async () => {}, extra.priv === "query" ? { page_view: "gaonly" } : extra.priv ? { page_view: "priv" } : { page_view: 1 }]], ...extra });
const B = [
  { name: "partners", url: `${APP}/partners`, steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["type", async (p) => { await vis(p, "form[data-form=partners] input[autocomplete=name]").first().fill("اختبار احذف"); }, { form_start: 1 }],
    ["refused by the form", (p) => click(p, "form[data-form=partners] button[type=submit]"), { form_submit: 0 }],
  ] },
  quietPage("partners terms", "/partners/terms"),
  quietPage("partners submitted", "/partners/submitted?name=QAPERSON", { priv: "query" }),
  quietPage("group link", "/join/group"),
  quietPage("join token", `/join/${TOKEN}`, { priv: 1 }),
  quietPage("enroll", `/enroll/${TOKEN}`, { priv: 1 }),
  quietPage("enroll-b", `/enroll-b/${TOKEN}`, { priv: 1 }),
  quietPage("renew", `/renew/${TOKEN}`, { priv: 1 }),
  quietPage("offer", `/offer/${TOKEN}`, { priv: 1 }),
  quietPage("login", "/login", { bar: false }),
];
const C = [
  { name: "portal", url: `${JOIN}/?utm_source=qa&t=${TOKEN}`, steps: [
    ["load", async () => {}, { page_view: 1, portal_viewed: "ph1" }],
    ["start", (p) => click(p, btn("يلا نبدأ")), { start_clicked: "ph1" }],
  ], after(st) {
    const bad = [], raw = st.cookies.filter((c) => c.name === "fj_attr").map((c) => decodeURIComponent(c.value)).join("");
    if (st.consent && !raw) bad.push("no fj_attr with consent");
    if (raw.includes(TOKEN)) bad.push("token kept in the shared cookie");
    if (st.cookie("fj_go")?.t !== TOKEN) bad.push("the application token was lost");
    return bad;
  } },
  { name: "one id", id: true },
  { name: "signed in", signed: true },
];

/* cookies and storage that need a yes */
const NEEDS_YES = /^(flu_touch|flu_click|fj_attr|flu_vid|_ga|_gcl|_ttp|_tt|ttcsid|ph_|_oai)/;

function checkStep(rec, expect, st) {
  const bad = [], n = (d, names) => rec.filter((r) => r[0] === d && names.includes(r[1] === "$pageview" ? "page_view" : r[1])).length;
  for (const [key, want] of Object.entries(expect)) for (const d of ["ga", "ph"]) {
    const got = n(d, key.split("|"));
    if (want === "ph1") { if (d === "ph" && got !== 1) bad.push(`ph ${key}=${got} want 1`); continue; }
    if (want === "gaonly") { if (got !== (d === "ga" ? 1 : 0)) bad.push(`${d} ${key}=${got}: the address carries a name, only GA4 with a clean path`); continue; }
    if (want === "priv") { if (got) bad.push(`${d} ${key}=${got} on a personal link`); continue; }
    if (d === "ph" && st.portal && key === "page_view") continue; // the portal's own PostHog sends portal_viewed
    if (typeof want === "string" ? got < parseInt(want, 10) : got !== want) bad.push(`${d} ${key}=${got} want ${want}`);
  }
  return bad;
}

async function open(engine, consent, { user, session } = {}) {
  const ctx = await browser.newContext({ ...VIEW[engine], locale: "ar-SA", serviceWorkers: "block" });
  const st = { rec: [], posts: [], net: [], leaks: [], leak: new RegExp(`${TOKEN}|QAPERSON|اختبار|0500000000`), consent, user, cookies: [], cookie(n) { try { return JSON.parse(decodeURIComponent(st.cookies.find((c) => c.name === n)?.value)); } catch { return null; } } };
  await ctx.exposeBinding("__rec", (_s, s) => { const r = JSON.parse(s); st.rec.push(r); if (r[0] !== "beacon" && st.leak.test(s)) st.leaks.push(`${r[0]} ${r[1]}`); });
  await ctx.addInitScript(RECORDER);
  if (consent !== null) await ctx.addInitScript((yes) => { try { if (!localStorage.getItem("fluentia_cookie_consent_v1")) localStorage.setItem("fluentia_cookie_consent_v1", JSON.stringify({ analytics: yes, marketing: yes, v: 2 })); } catch (e) {} }, consent);
  if (session) await ctx.addInitScript(([k, v]) => localStorage.setItem(k, v), session);
  await ctx.route("**/*", (r) => router(r, st).catch(() => {}));
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  page.on("pageerror", (e) => st.rec.push(["pageerror", e.message.slice(0, 120), {}]));
  return { ctx, page, st };
}
const poke = async (p) => { await p.evaluate(() => window.dispatchEvent(new Event("pointerdown"))).catch(() => {}); };
async function left(ctx, page) {
  const cookies = await ctx.cookies(), ls = await page.evaluate(() => Object.keys(localStorage)).catch(() => []);
  return { cookies, kept: [...cookies.map((c) => c.name), ...ls].filter((k) => NEEDS_YES.test(k)) };
}
const BAR = "[data-flu-consent], #flu-consent, .flu-bar, #fl-consent, .fl-consent";

async function run(engine, sc, consent) {
  const { ctx, page, st } = await open(engine, consent), out = [];
  st.portal = sc.url.startsWith(JOIN);
  try {
    await page.goto(sc.url, { waitUntil: "load", timeout: 90000 }); await wait(page, 3500); await poke(page); await wait(page, 3500);
    if (arg.shots) { mkdirSync(arg.shots, { recursive: true }); await page.screenshot({ path: `${arg.shots}/${engine}-${sc.name.replace(/\W+/g, "-")}-${consent === null ? "nochoice" : consent ? "yes" : "no"}.png` }); }
    if (consent === null) {
      const n = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => /قبول|أوافق|موافق/.test(b.textContent) && b.getClientRects().length).length);
      if ((n > 0) !== (sc.bar !== false)) out.push(["consent bar", [`accept buttons shown: ${n}`]]); else out.push(["consent bar", []]);
    }
    let from = 0;
    for (const [label, act, expect] of sc.steps) {
      try { await act(page); await wait(page, st.portal ? 4200 : 1300); if (consent) out.push([label, checkStep(st.rec.slice(from), expect, st)]); } catch (e) { out.push([label, ["action: " + e.message.split("\n")[0]]]); }
      from = st.rec.length;
    }
    const l = await left(ctx, page); st.cookies = l.cookies;
    if (!consent) {
      const sent = st.rec.filter((r) => !["pageerror", "beacon"].includes(r[0]));
      out.push(["nothing sent or kept", [...sent.slice(0, 4).map((r) => `${r[0]} ${r[1]}`), ...new Set(st.net), ...l.kept.map((k) => "kept " + k)]]);
    }
    if (sc.after) out.push(["after", sc.after(st)]);
    out.push(["no personal value sent", [...new Set(st.leaks)]]);
    out.push(["no page error", st.rec.filter((r) => r[0] === "pageerror").map((r) => r[1])]);
  } catch (e) { out.push(["open", [e.message.split("\n")[0]]]); }
  await ctx.close();
  return out;
}

/* The same person on /try, /partners and the portal: one id. */
async function oneId(engine) {
  const { ctx, page, st } = await open(engine, true), ids = [];
  for (const u of [`${APP}/try?utm_source=first_qa`, `${APP}/partners`, `${JOIN}/`]) {
    await page.goto(u, { waitUntil: "load", timeout: 90000 }); await wait(page, 3000); await poke(page); await wait(page, 2500);
    st.cookies = await ctx.cookies(); ids.push(st.cookie("flu_touch"));
  }
  await ctx.close();
  const bad = [];
  if (!ids[0]?.id || new Set(ids.map((x) => x?.id)).size !== 1) bad.push("ids: " + ids.map((x) => x?.id || "none").join(" "));
  if (ids.some((x) => x?.f?.utm_source !== "first_qa" && x?.f?.s !== "first_qa" && !JSON.stringify(x?.f || {}).includes("first_qa"))) bad.push("first touch changed");
  return [["one id, first touch kept", bad]];
}
/* A signed-in person: no bar, no visitor layer, the platform's own analytics as before. */
async function signedIn(engine) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url"), exp = Math.floor(Date.now() / 1000) + 3600, id = "00000000-0000-4000-8000-0000000000aa";
  const user = { id, aud: "authenticated", role: "authenticated", email: "qa@example.com", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
  const session = { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: id, exp, role: "authenticated", aud: "authenticated" })}.qa`, refresh_token: "qa", token_type: "bearer", expires_in: 3600, expires_at: exp, user };
  const { ctx, page, st } = await open(engine, null, { user, session: ["sb-nmjexpuycmqcxuxljier-auth-token", JSON.stringify(session)] });
  await page.goto(`${APP}/try`, { waitUntil: "load", timeout: 90000 }); await wait(page, 6000); await poke(page); await wait(page, 3000);
  const r = await page.evaluate(() => ({ fl: !!window.FL, bar: [...document.querySelectorAll("button")].some((b) => /قبول|أوافق|موافق/.test(b.textContent) && b.getClientRects().length) }));
  await ctx.close();
  return [["signed in: the platform's own analytics start as before", st.net.some((h) => /posthog/.test(h)) ? [] : ["PostHog never started: " + [...new Set(st.net)].join(",")]], ["signed in: no visitor layer, no bar", [r.fl && "FL loaded", r.bar && "bar shown", ...st.rec.filter((x) => ["ga", "tt"].includes(x[0])).map((x) => x.slice(0, 2).join(" "))].filter(Boolean)]];
}

const pw = loadPlaywright();
let browser, ok = 0, failed = 0;
for (const engine of arg.engine ? [arg.engine] : ["webkit", "chromium"]) {
  browser = await pw[engine].launch();
  for (const sc of ({ a: A, b: B, c: C })[arg.part || "a"].filter((s) => !arg.only || s.name === arg.only)) {
    const sets = sc.id ? [["consent", () => oneId(engine)]] : sc.signed ? [["-", () => signedIn(engine)]] : [["no choice", () => run(engine, sc, null)], ["refusal", () => run(engine, sc, false)], ["consent", () => run(engine, sc, true)]];
    for (const [k, fn] of sets) for (const [label, bad] of await fn()) { if (!bad.length) ok++; else { failed++; console.log(`FAIL ${engine} | ${sc.name} | ${k} | ${label} | ${bad.join("; ")}`); } }
    console.log(`done ${engine} ${sc.name}`);
  }
  await browser.close();
}
console.log(`part ${arg.part || "a"}: ${ok} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

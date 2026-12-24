/* Site events matrix (Round 2 E, N11): does the action, then asserts exactly one event per destination after consent and none after
 * a refusal. Nothing reaches a tool or our backend: analytics hosts are aborted, PostHog's library is a local recorder, every
 * call to supabase / Moyasar is answered here. No real form, payment or message.
 *
 *   node tools/site-events/matrix.mjs --part=a|b|c [--base=https://fluentia.academy] [--local-fl] [--only=name] [--engine=webkit]
 * Run the three parts at the same time (one browser each; 1.5 to 3 minutes each). --local-fl serves the working copy of public/t/fl-track.js.
 * Playwright is resolved at run time (tools/inner-light/lib.mjs).
 */
import { readFileSync } from "node:fs";
import { loadPlaywright, BLOCK } from "../inner-light/lib.mjs";

const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v = "1"] = a.replace(/^--/, "").split("="); return [k, v]; }));
const BASE = (arg.base || "https://fluentia.academy").replace(/\/$/, "");
const FL_LOCAL = arg["local-fl"] ? readFileSync(new URL("../../public/t/fl-track.js", import.meta.url), "utf8") : null;
const ENGINES = { webkit: { width: 390, height: 844, isMobile: true, hasTouch: true }, chromium: { width: 1440, height: 900 } };
const NO_TRACK = /googlesyndication|google\.com\/(pagead|ccm|g\/collect)|posthog\.com|sentry/i;

/* ── what the page TRIED to send ── */
const RECORDER = `(() => {
  const rec = (d, n, p) => { try { window.__rec(JSON.stringify([d, n, p || {}])); } catch (e) {} };
  const wrapList = (name, on) => { let v; Object.defineProperty(window, name, { configurable: true, get: () => v, set: (a) => {
    if (a && a.push && !a.__w) { a.__w = 1; const p = a.push.bind(a); a.push = (...x) => { x.forEach(on); return p(...x); }; }
    v = a; } }); };
  wrapList("dataLayer", (x) => { if (x && x[0] === "event") rec("ga", x[1], x[2]); });
  wrapList("ttq", (x) => { if (x && x[0] === "track") rec("tt", x[1], x[2]); if (x && x[0] === "page") rec("tt", "page"); });
})();`;
const FAKE_PH = `(function(){var c=window.posthog._i[0][1];var f=function(){};c.loaded({capture:function(n,p){try{window.__rec(JSON.stringify(["ph",n,p||{}]))}catch(e){}},set_config:f,opt_in_capturing:f,opt_out_capturing:f,startSessionRecording:f,stopSessionRecording:f});})();`;

const SLUGS = ["asas", "talaqa", "tamayuz", "ielts", "private", "intensive", "nokhba", "elite", "qimma"];
const CONFIG = {
  ok: true, ready: true, consent_text_ar: "",
  prices: Object.fromEntries(SLUGS.map((s) => [s, { gross_halalas: 50000, label_ar: "باقة", months: 1 }])),
  scarcity: Object.fromEntries(SLUGS.map((s) => [s, { show: true, text_ar: "باقي 3 مقاعد", seats: 3 }])),
};
const json = (body, status = 200) => ({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify(body) });

async function router(route, opts) {
  const req = route.request(), url = new URL(req.url()), method = req.method();
  if (/eu-assets\.i\.posthog\.com/.test(url.host) && /array\.js/.test(url.pathname)) return route.fulfill({ contentType: "text/javascript", body: FAKE_PH });
  if (BLOCK.test(url.hostname) || NO_TRACK.test(url.href)) return route.abort();
  if (FL_LOCAL && url.pathname === "/t/fl-track.js") return route.fulfill({ contentType: "text/javascript", body: FL_LOCAL });
  if (/supabase\.co$|moyasar\.com$/.test(url.hostname)) {
    if (method === "OPTIONS") return route.fulfill(json({}));
    let body = {};
    try { body = req.postDataJSON() || {}; } catch { /* not JSON */ }
    if (process.env.QA_DEBUG && method === "POST") console.log("POST", url.pathname.split("/").pop(), body.action || "", "touch" in body || "first_touch" in body ? "touch " + JSON.stringify(body.touch || body.first_touch) : "no touch");
    // the lead form's endpoint: accepted, rate limited (429) or down (500, and the fallback too)
    if (/register-interest/.test(url.pathname) && opts.register) return route.fulfill(json({ ok: false, error: opts.register === "rate" ? "rate_limited" : "server" }, opts.register === "rate" ? 429 : 500));
    if (/tiktok-events-api/.test(url.pathname) && !/^Bearer ey/.test(req.headers().authorization || "")) opts.noKey = true;
    if (/moyasar/.test(url.hostname)) return route.fulfill(json({ type: "invalid_request_error", message: "test" }, 400));
    if (/site-checkout/.test(url.pathname)) {
      if (body.action === "config") return route.fulfill(json(CONFIG));
      if (body.action === "get" && opts.paid) return route.fulfill(json({ ok: true, found: true, paid: true, state: "paid", kind: "group", registered: false, gross_halalas: 78000, package: "asas", label_ar: "باقة" }));
      if (body.action === "start") return route.fulfill(json(opts.startFails ? { ok: false, error: "too_many" } : { ok: true, checkout_id: "qa", amount_halalas: 50000, publishable_key: "pk_test_" + "a".repeat(40), save_card: true }));
      return route.fulfill(json({ ok: false, error: "network" }));
    }
    return route.fulfill(json({ ok: true, success: true, data: { id: "qa", token: "qa" }, ref_code: "QA", id: "qa", application_id: "qa", token: "qa", step: "chat", messages: [] }));
  }
  if (url.pathname === "/api/register-fallback") return route.fulfill(opts.register ? json({ ok: false }, 500) : json({ ok: true }));
  if (method !== "GET" && method !== "HEAD") return route.fulfill(json({ ok: true, success: true }));
  return route.continue();
}

/* Our own store (site_events): the names it keeps, and what one page view must have sent by the time it is left. */
const OWN = new Set(["page_view", "cta_click", "whatsapp_click", "view_packages", "package_view", "package_cta_click", "begin_checkout", "checkout_submit", "purchase", "checkout_fail", "register_open", "register_success", "form_start", "form_submit", "email_template_open", "email_template_copy", "email_subject_copy", "email_mailto_open", "cv_start", "cv_finish", "file_download", "not_found", "chat_open"]);
const OWN_FIELDS = /^(page_path|page_type|surface|lang|utm_(source|medium|campaign|content)|first_source|hero_variant|cta_id|cta_type|section|package|destination|value|currency|transaction_id|reason_code|form_location|package_interest|goal|form_id|slug|variant|step|template|file_name)$/;
function checkOwn(own, records) {
  const bad = [], got = {}, want = {};
  for (const c of own) {
    if (!c.key || !c.p || c.p.c !== true || !/^v[_-][a-z0-9]{6,48}$/i.test(c.p.v || "") || !/^(mobile|tablet|desktop)$/.test(c.p.d)) bad.push("own: bad envelope");
    for (const e of (c.p && c.p.e) || []) {
      got[e.n] = (got[e.n] || 0) + 1;
      for (const [k, v] of Object.entries(e.p)) if (!OWN_FIELDS.test(k) || /@|\d{9}|اختبار|token=/.test(String(v))) bad.push(`own ${e.n}.${k}=${String(v).slice(0, 40)}`);
      if (!(e.a >= 0)) bad.push(`own ${e.n}: no age`);
    }
  }
  for (const [d, n] of records) if (d === "ga" && OWN.has(n)) want[n] = (want[n] || 0) + 1;
  for (const n of new Set([...Object.keys(got), ...Object.keys(want)])) if ((got[n] || 0) !== (want[n] || 0)) bad.push(`own ${n}=${got[n] || 0} want ${want[n] || 0}`);
  if (own.length > 12) bad.push(`own: ${own.length} writes`);
  return bad;
}

/* ── actions ── */
const wait = (p, ms) => p.waitForTimeout(ms);
/** A real click on the first visible match; the browser's own navigation is cancelled so the page stays for the assertions. */
async function click(page, sel, nth = 0) {
  const el = page.locator(sel).filter({ visible: true }).nth(nth);
  await el.scrollIntoViewIfNeeded({ timeout: 6000 });
  await el.click({ timeout: 6000 });
  await wait(page, 150);
}
const stay = (page) => page.evaluate(() => window.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("a[href]") && !e.target.closest('a[href^="#"]')) e.preventDefault(); }));
async function fill(page, sel, value) { const el = page.locator(sel).filter({ visible: true }).first(); await el.scrollIntoViewIfNeeded({ timeout: 6000 }); await el.fill(value, { timeout: 6000 }); }
async function see(page, sel) { await page.locator(sel).first().scrollIntoViewIfNeeded({ timeout: 6000 }); await wait(page, 1600); }
async function inject(page, html) { await page.evaluate((h) => { const d = document.createElement("div"); d.id = "qa-x"; d.style.cssText = "position:fixed;top:80px;left:10px;z-index:2147483647;background:#fff"; d.innerHTML = h; document.body.appendChild(d); }, html); }

/* Each step: [label, action, { event: count }]. Counts are per destination for what appeared during the step. */
const A = [
  { name: "home", path: "/", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["packages seen", (p) => see(p, "[data-pkg]"), { view_packages: 1, package_view: "1+", seat_counter_view: "0+" }],
    ["package button", (p) => click(p, "a[data-pkg]"), { package_cta_click: 1, cta_click: 0 }],
    ["other button", async (p) => { await inject(p, '<section id="qa"><a href="/level-test" data-cta="qa_cta">x</a></section>'); await click(p, "#qa-x a"); }, { cta_click: 1, package_cta_click: 0 }],
    ["outbound", async (p) => { await p.evaluate(() => { document.querySelector("#qa-x").innerHTML = '<a href="https://example.com/a?n=1">out</a>'; }); await click(p, "#qa-x a"); }, { outbound_click: 1, cta_click: 0 }],
    ["download", async (p) => { await p.evaluate(() => { document.querySelector("#qa-x").innerHTML = '<a href="/qa.pdf" download="fluentia-qa.pdf">pdf</a>'; }); await click(p, "#qa-x a"); }, { file_download: 1 }],
    ["scroll to end", async (p) => { await p.evaluate(() => document.querySelector("#qa-x").remove()); for (let i = 1; i <= 24; i++) { await p.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight * f) / 24), i); await wait(p, 180); } await wait(p, 300); }, { scroll_depth: 4 }],
    ["leave", async (p) => { await wait(p, 600); await p.evaluate(() => window.dispatchEvent(new Event("pagehide"))); }, { time_on_page: 1 }],
  ] },
  { name: "private", path: "/private", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["faq", (p) => click(p, "details.faq-item > summary"), { faq_open: 1 }],
    ["cta", (p) => click(p, 'a[href*="/checkout/"]'), { "cta_click|package_cta_click": 1 }],
  ] },
  { name: "executive", path: "/executive", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["quote button", (p) => click(p, '[data-cta="quote_team"]'), { cta_click: 1, executive_toggle: 1 }],
    ["toggle", (p) => click(p, "label.sx-opt", 0), { executive_toggle: 1, form_start: 1 }] /* a choice is the form's first input */,
    ["type", (p) => fill(p, "form[data-form] input[autocomplete=name]", "اختبار"), { form_start: 0 }],
    ["submit", async (p) => { await fill(p, "form[data-form] input[autocomplete=tel]", "500000000"); await click(p, "form[data-form] [type=submit]"); await wait(p, 600); }, { form_submit: 1, form_start: 0 }],
  ] },
  { name: "partners", path: "/partners", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["apply button", (p) => click(p, '[data-cta="partners_apply"]'), { cta_click: 1 }],
    ["type", (p) => fill(p, "#pa-name", "اختبار احذف"), { form_start: 1 }],
    ["submit", async (p) => {
      await fill(p, "#pa-phone", "0500000000"); await fill(p, "#pa-email", "qa@example.com");
      await p.locator("form[data-form] textarea").first().fill("اختبار فقط لا ترسل هذا الطلب");
      await p.locator("form[data-form] select").first().selectOption({ index: 1 });
      await p.locator("form[data-form] input[type=checkbox]").first().check({ force: true });
      await click(p, "form[data-form] [type=submit]"); await wait(p, 500);
    }, { form_submit: 1 }],
  ] },
  { name: "404 and history", path: "/qa-no-such-page", steps: [
    ["load", async () => {}, { page_view: 1, not_found: 1 }],
    ["route change", async (p) => { await wait(p, 1100); await p.evaluate(() => { history.pushState({}, "", "/level-test"); window.dispatchEvent(new PopStateEvent("popstate")); }); await wait(p, 900); }, { page_view: 1, time_on_page: 1 }],
    ["back", async (p) => { await p.goBack(); await wait(p, 900); }, { page_view: 1, not_found: 1 }],
    ["forward", async (p) => { await p.goForward(); await wait(p, 900); }, { page_view: 1 }],
  ], navigates: true },
];
const REG = "form[data-form=register]";
const regFill = async (p) => { await fill(p, `${REG} input[name=name]`, "اختبار احذف"); await fill(p, `${REG} input[type=tel]`, "0500000000"); };
const regSend = async (p) => { await click(p, `${REG} [type=submit]`); await wait(p, 1200); };
const B = [
  { name: "register", path: "/register?pkg=unsure&goal=other&from=qa_matrix", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["type", (p) => fill(p, `${REG} input[name=name]`, "اختبار احذف"), { form_start: 1 }],
    ["refused", (p) => click(p, `${REG} [type=submit]`), { form_submit: 0, register_success: 0, generate_lead: 0 }],
    ["submit accepted", async (p) => { await regFill(p); await regSend(p); }, { form_submit: 1, register_success: 1, generate_lead: 1, form_error: 0, "tt:SubmitForm": 1, "tt:Lead": 1 }],
  ] },
  ...["rate", "down"].map((how) => ({ name: `register ${how}`, path: "/register?pkg=unsure&goal=other&from=qa_matrix", opts: { register: how }, steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["submit fails", async (p) => { await regFill(p); await regSend(p); }, { form_error: 1, form_submit: 0, register_success: 0, generate_lead: 0, "tt:Lead": 0 }],
  ] })),
  { name: "meeting", path: "/meeting", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["type and submit", async (p) => {
      const f = p.locator("form[data-form=meeting]");
      await f.scrollIntoViewIfNeeded();
      await f.locator("#mc-name").fill("اختبار احذف");
      await f.locator("#mc-phone").fill("0500000000"); await f.locator("#mc-email").fill("qa@example.com");
      await f.locator("textarea").first().fill("أي وقت");
      await click(p, "form[data-form=meeting] [type=submit]"); await wait(p, 600);
    }, { form_start: 1, form_submit: 1 }],
  ] },
  { name: "checkout pay", path: "/checkout/asas", steps: [
    ["load", (p) => wait(p, 800), { page_view: 1, begin_checkout: 1, seat_counter_view: 1 }],
    ["phone, pay refused by the bank", async (p) => {
      await fill(p, ".co input[type=tel]", "0500000000"); await click(p, ".co-go"); // the number is confirmed with «متابعة إلى الدفع»
      await p.locator(".co-moy form input").first().waitFor({ timeout: 15000 });
      const i = p.locator(".co-moy form input");
      for (const [n, v] of ["Test Name", "4111111111111111", "1230", "123"].entries()) for (let t = 0; t < 3; t++) { // a busy machine can lose a key, and the form then refuses the card
        await i.nth(n).click(); await i.nth(n).fill(""); await i.nth(n).pressSequentially(v, { delay: 60 });
        if ((await i.nth(n).inputValue()).replace(n ? /\D/g : /$^/g, "") === v) break;
      }
      await click(p, ".co-moy form button[type=submit]"); await wait(p, 2500);
    }, { checkout_submit: 1, checkout_fail: 1 }],
  ] },
  { name: "checkout start refused", path: "/checkout/asas", opts: { startFails: true }, steps: [
    ["load", (p) => wait(p, 500), { page_view: 1, begin_checkout: 1 }],
    ["phone", async (p) => { await fill(p, ".co input[type=tel]", "0500000000"); await click(p, ".co-go"); await wait(p, 1200); }, { checkout_fail: 1, checkout_submit: 0 }],
  ] },
  { name: "checkout failed=1", path: "/checkout/asas?failed=1", steps: [["load", (p) => wait(p, 500), { page_view: 1, checkout_fail: 1 }]] },
  { name: "verbs", path: "/verbs", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["search", async (p) => { await fill(p, "#vb-q", "go"); await wait(p, 1500); }, { search_use: 1 }],
    ["filter", (p) => click(p, "button[data-filter=letter]"), { filter_use: 1 }],
  ] },
  { name: "work english", path: "/work-english/nursing", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["search", async (p) => { await fill(p, "#we-q", "pain"); await wait(p, 1500); }, { search_use: 1, work_term_search: 1 }],
    ["filter", (p) => click(p, 'a[data-filter][data-value="g-0"]'), { filter_use: 1, work_term_filter: 1 }],
    ["pdf", async (p) => { await click(p, "a[download]"); await wait(p, 4000); /* counted once the file is confirmed */ }, { file_download: 1, work_pdf_download: 1 }],
  ] },
  { name: "stories", path: "/stories", steps: [
    ["load", async () => {}, { page_view: 1 }],
    // the filter chips (data-filter, the same delegated listener) appear once stories differ in a field; with today's data there are none
    ["video", async (p) => {
      await click(p, "button.sp-watch");
      await p.locator("video[data-story]").waitFor({ state: "attached", timeout: 6000 });
      await p.evaluate(() => { const v = document.querySelector("video[data-story]"); v.dispatchEvent(new Event("play")); v.dispatchEvent(new Event("play")); v.dispatchEvent(new Event("ended")); });
    }, { video_play: 1, video_complete: 1 }],
  ] },
  { name: "level test", path: "/level-test", steps: [
    ["load", async () => {}, { page_view: 1, level_test_view: 1 }],
    ["start", async (p) => { await click(p, "button.lt2-cta"); await wait(p, 1500); }, { level_test_start: 1 }],
    ["one answer", async (p) => { await click(p, "button.lt2-opt"); await click(p, "button.lt2-cta"); await wait(p, 500); }, { level_test_question: 1 }],
  ] },
  { name: "careers", path: "/careers", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["role", async (p) => { await click(p, "button.cr-role-go"); await wait(p, 800); }, { careers_role_open: 1 }],
    ["type", (p) => fill(p, "form[data-form=careers] input[autocomplete=name], form[data-form=careers] input[type=text]", "اختبار احذف"), { form_start: 1 }],
    ["apply", applyJob, { form_submit: 1, careers_step: "1" }],
  ] },
  { name: "level test to result", path: "/level-test", steps: [
    ["load", async () => {}, { page_view: 1, level_test_view: 1 }],
    ["to the result", async (p) => { await click(p, "button.lt2-cta"); await wait(p, 1200); await playTest(p); await wait(p, 1500); },
      { level_test_start: 1, level_test_question: "10", level_test_stage_complete: "3", level_test_result_view: 1 }],
    ["share", async (p) => { await click(p, "button:has-text('شارك')"); await wait(p, 2500); }, { level_test_share: 1 }],
  ] },
  { name: "purchase", path: "/checkout/welcome?ref=qamatrixref0123456789", opts: { paid: true }, steps: [
    ["load", (p) => wait(p, 1500), { page_view: 1, purchase: 1 }],
  ] },
];
/** Plays level test v2 from wherever it is to the result screen, one screen at a time. Every server call is answered above. */
async function playTest(p) {
  const vis = (s) => p.locator(s).filter({ visible: true }).first();
  const tap = async (s) => { const b = vis(s); if (!(await b.count()) || (await b.isDisabled())) return false; await b.click({ timeout: 6000 }); await wait(p, 120); return true; };
  for (let n = 0; n < 160; n++) {
    if (await vis("button:has-text('شارك')").count()) return;
    if (await tap("button.lt2-opt")) { await tap("button.lt2-cta.is-block"); continue; }
    if (await vis("#lt2-name").count()) { await vis("#lt2-name").fill("اختبار احذف"); await tap("button.lt2-chip"); await tap("button.lt2-cta[type=submit]"); continue; }
    if (await vis("#lt2-phone").count()) { await vis("#lt2-phone").fill("500000000"); if (await vis("#lt2-age").count()) await vis("#lt2-age").fill("30"); await tap("button.lt2-chip"); await tap("button.lt2-cta[type=submit]"); await wait(p, 1500); continue; }
    if (await tap("button:has-text('أتخطى')")) continue;
    if (await vis("textarea").count()) { await vis("textarea").fill("I work in a hospital and I want to speak English with patients and my team every day. ".repeat(3)); await tap("button.lt2-cta"); continue; }
    if (!(await tap("button.lt2-cta"))) await wait(p, 600);
  }
  throw new Error("result not reached: " + (await p.locator("main, body").first().innerText()).slice(0, 120).replace(/\n/g, " "));
}
/** Every required field of the job form, made-up values; the answer to «start» is the router's. */
async function applyJob(p) {
  const f = p.locator("form[data-form=careers]");
  for (const el of await f.locator("input:not([type=file]):not([type=checkbox]):not([type=radio]):visible").all()) {
    const t = await el.getAttribute("type");
    await el.fill(t === "tel" ? "0500000000" : t === "email" ? "qa@example.com" : t === "url" ? "https://example.com" : "اختبار احذف");
  }
  for (const el of await f.locator("select:visible").all()) await el.selectOption({ index: (await el.locator("option").count()) > 40 ? 25 : 1 });
  for (const el of await f.locator("textarea:visible").all()) await el.fill("اختبار احذف");
  for (const g of await f.locator("[role=radiogroup]:visible, fieldset:visible").all()) await g.locator("button, input[type=radio], label").first().click({ timeout: 4000 }).catch(() => {});
  for (const el of await f.locator("input[type=checkbox]").all()) await el.check({ force: true });
  if (await f.locator("input[type=file]").count()) await f.locator("input[type=file]").first().setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 qa") });
  await f.locator("[type=submit]").click({ timeout: 6000 });
  await wait(p, 2000);
  if (await f.count()) throw new Error("form refused: " + (await f.locator("[role=alert], .cr-err").allInnerTexts()).join(" / ").slice(0, 160));
}

const C = [
  { name: "prices", path: "/prices", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["packages seen", (p) => see(p, "a[data-pkg]"), { view_packages: "0+", package_view: "1+" }],
    ["package button", (p) => click(p, "a[data-pkg]"), { package_cta_click: 1, cta_click: 0 }],
    ["faq", (p) => click(p, "details.faq-item > summary"), { faq_open: 1 }],
  ] },
  { name: "email hub", path: "/emails", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["search", async (p) => { await fill(p, "#eh-q", "اعتذار"); await wait(p, 1500); }, { search_use: 1, email_search: 1 }],
    ["filter", (p) => click(p, "a.eh-chip[data-filter]", 1), { filter_use: 1, email_filter: 1 }],
  ] },
  { name: "email template", path: "/emails/leave-request", steps: [
    ["load", async () => {}, { page_view: 1, email_template_open: 1 }],
    ["fill one", async (p) => { await p.locator(".ew-panel input:not([hidden])").first().fill("Test"); }, { email_fill_start: 1, form_start: 0 }],
    ["fill all", async (p) => {
      const sels = p.locator(".ew-panel select"); for (let i = 0; i < (await sels.count()); i++) await sels.nth(i).selectOption({ index: 1 });
      const f = p.locator(".ew-panel input:not([hidden]), .ew-panel textarea:not([hidden])"); for (let i = 0; i < (await f.count()); i++) await f.nth(i).fill("Test");
    }, { email_fields_complete: 1, email_fill_start: 0 }],
    ["copy", (p) => click(p, ".em.is-cur .em-copy, .em-copy"), { "email_template_copy|email_subject_copy": 1 }],
  ] },
  { name: "cv", path: "/tools/cv", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["download", async (p) => {
      await click(p, "[data-cv-sample], .cv-sample, button:has-text('مثال')");
      await wait(p, 800);
      if (!(await p.locator("button.cv-get").isVisible())) await click(p, ".cv-switch-btn:has-text('المعاينة')"); // on a phone the PDF button is in the preview tab
      await click(p, "button.cv-get");
      await click(p, "button:has-text('نزّل على أي حال')"); // the sample asks first
      await wait(p, 7000);
    }, { file_download: 1, cv_pdf_download: 1 }],
  ] },
  { name: "business", path: "/business", steps: [
    ["load", async () => {}, { page_view: 1 }],
    ["cta", (p) => click(p, "main a[href^='/level-test'], main a[data-cta]"), { cta_click: 1 }],
  ] },
];
const PARTS = { a: A, b: B, c: C };
/** GA4 names that also go to TikTok as a standard event (carrying fluentia_event). */
const ON_TIKTOK = new Set(["cta_click", "package_cta_click", "view_packages", "file_download", "checkout_submit"]);
const NO_ADS_PATH = /^\/tools\/cv/;

function check(records, expect, path) {
  const bad = [], count = (d, names) => records.filter((r) => r[0] === d && (d === "tt" ? names.includes((r[2] || {}).fluentia_event) : names.includes(r[1] === "$pageview" ? "page_view" : r[1]))).length;
  const hidden = /^\/checkout\/welcome/.test(path); // a private address: only Google (cleaned) and our own store see it, never PostHog or the pixel
  for (const [key, want] of Object.entries(expect)) {
    if (key.startsWith("tt:")) { // a TikTok standard event by its own name
      const n = records.filter((r) => r[0] === "tt" && r[1] === key.slice(3)).length;
      if (n !== want) bad.push(`${key}=${n} want ${want}`);
      continue;
    }
    const names = key.split("|");
    for (const d of ["ga", "ph", "tt"]) {
      let n = count(d, names), w = want;
      if (hidden && d !== "ga") { if (records.some((r) => r[0] === d)) bad.push(`${d} saw a private address`); continue; }
      if (d === "tt") {
        if (key === "page_view") { n = records.filter((r) => r[0] === "tt" && r[1] === "page").length; if (NO_ADS_PATH.test(path)) w = 0; }
        else if (NO_ADS_PATH.test(path)) w = 0;
        else if (!ON_TIKTOK.has(names[0])) { if (n > 1) bad.push(`tt ${key}=${n} twice`); continue; }
      }
      const ok = typeof w === "string" ? n >= parseInt(w, 10) : n === w;
      if (!ok) bad.push(`${d} ${key}=${n} want ${w}`);
    }
  }
  // nothing twice for one action
  const seen = {};
  for (const [d, n, p] of records) if (d !== "tt" && !(n in expect)) { const k = `${d} ${n} ${p.percent || p.package || p.step || ""}`; if ((seen[k] = (seen[k] || 0) + 1) === 2) bad.push(`twice: ${k}`); }
  return bad;
}

async function run(engine, sc, consent) {
  const vp = ENGINES[engine];
  const ctx = await browsers[engine].newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, locale: "ar-SA", serviceWorkers: "block", acceptDownloads: true });
  const records = [], out = [], opts = { ...(sc.opts || {}), own: [], noKey: false };
  await ctx.exposeBinding("__rec", (_s, s) => records.push(JSON.parse(s)));
  await ctx.addInitScript(RECORDER);
  await ctx.addInitScript(() => { try { Object.defineProperty(navigator, "canShare", { value: undefined }); } catch (e) {} });
  // Our store: recorded inside the page and never sent. Playwright cannot catch a request made while a page unloads (it would reach the real database).
  await ctx.addInitScript(() => {
    window.FL_QA_OWN = 1; // the layer skips automated browsers otherwise
    const real = window.fetch;
    window.fetch = function (u, o) {
      if (!/rpc\/site_events_log/.test(String(u))) return real.apply(this, arguments);
      const all = JSON.parse(sessionStorage.getItem("__own") || "[]");
      all.push({ key: !!o.headers.apikey && o.keepalive === true, p: JSON.parse(o.body).p });
      sessionStorage.setItem("__own", JSON.stringify(all));
      return Promise.resolve(new Response("null"));
    };
  });
  await ctx.addInitScript((yes) => { try { if (!localStorage.getItem("fluentia_cookie_consent_v1")) localStorage.setItem("fluentia_cookie_consent_v1", JSON.stringify({ analytics: yes, marketing: yes, v: 2 })); } catch (e) {} }, consent);
  await ctx.route("**/*", (r) => router(r, opts).catch(() => {}));
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  try {
    await page.goto(BASE + sc.path, { waitUntil: "load", timeout: 30000 });
    await wait(page, 900);
    if (!sc.navigates) await stay(page);
    let first = true;
    for (const [label, act, expect] of sc.steps) {
      const from = first ? 0 : records.length;
      first = false;
      try {
        await act(page);
        await page.waitForLoadState("load").catch(() => {}); // a success that goes to another page
        await page.evaluate(() => window.dispatchEvent(new Event("pointerdown"))).catch(() => {}); // the "first touch" that lets the tools load
        await wait(page, 500);
        if (consent && !records.slice(from).some((r) => r[0] === "ph")) await wait(page, 2200); // PostHog arrives 2 s after the touch
        if (consent) {
          const slice = records.slice(from);
          const bad = check(slice, expect, sc.path);
          if (process.env.QA_DEBUG && bad.length) console.log("DBG", label, records.slice(from).map((r) => r[0] + ":" + r[1]).join(" "), await page.url());
          out.push({ label, ok: !bad.length, bad });
        }
      } catch (e) { out.push({ label, ok: false, bad: ["action: " + e.message.split("\n")[0]] }); }
    }
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await wait(page, 300);
    opts.own = await page.evaluate(() => JSON.parse(sessionStorage.getItem("__own") || "[]"));
    if (consent) {
      const bad = checkOwn(opts.own, records);
      if (opts.noKey) bad.push("tiktok-events-api called without a key");
      out.push({ label: "own store", ok: !bad.length, bad });
    }
    if (!consent) out.push({ label: "refused", ok: !records.length && !opts.own.length, bad: records.slice(0, 4).map((r) => `${r[0]} ${r[1]}`).concat(opts.own.length ? ["own store written"] : []) });
  } catch (e) { out.push({ label: "open", ok: false, bad: [e.message.split("\n")[0]] }); }
  await ctx.close();
  return out;
}

const pw = loadPlaywright();
const browsers = {};
let failed = 0, passed = 0;
for (const engine of arg.engine ? [arg.engine] : Object.keys(ENGINES)) {
  browsers[engine] = await pw[engine].launch();
  for (const sc of PARTS[arg.part || "a"].filter((s) => !arg.only || s.name === arg.only)) {
    for (const consent of [true, false]) {
      for (const r of await run(engine, sc, consent)) {
        if (r.ok) passed++;
        else { failed++; console.log(`FAIL ${engine} | ${sc.name} | ${consent ? "consent" : "refusal"} | ${r.label} | ${r.bad.join("; ")}`); }
      }
    }
    console.log(`done ${engine} ${sc.name}`);
  }
  await browsers[engine].close();
}
console.log(`part ${arg.part || "a"}: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

/**
 * POST /api/register-fallback — the safety net for the registration form when the primary endpoint (Supabase edge
 * function register-interest) is down or slow. The browser sends the SAME payload and the SAME submission_id.
 *
 * Public endpoint: validates everything, caps size, honeypot, rate-limits, escapes everything it mails, returns nothing
 * sensitive. It never claims success unless the lead is actually stored (KV, durable) or mailed (Resend).
 *
 * Bindings (Pages → Settings → Functions; all optional, but at least one is needed for the function to accept leads):
 *   REGISTER_FALLBACK  KV namespace. Entry `lead:<submission_id>` = {status:"pending", …}. NO expiry while pending. The automatic drain
 *                      (/api/fallback-queue) or scripts/register-replay.mjs marks it "replayed" (then it expires after 90 days).
 *   RESEND_API_KEY     secret. Mails the staff inbox a copy. Without it the email is simply off.
 *   REGISTER_FROM      optional "Name <addr>" sender, default «طلاقة <noreply@fluentia.academy>».
 * With neither binding the function answers 503 {error:"unavailable"} and the form shows its call-us state: it never
 * pretends to have saved anything. Replay never creates a second lead: register-interest is idempotent on submission_id.
 */
const OK_ORIGINS = [/^https:\/\/(www\.)?fluentia\.academy$/, /^https:\/\/([a-z0-9-]+\.)?fluentia-site\.pages\.dev$/, /^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/];
const STAFF_EMAIL = "fluentia.sa@gmail.com";
const MAX_BYTES = 8192; // the same as register-interest
const UUID4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TOKEN = /^[a-z0-9_.:-]{2,40}$/;
const PKGS = ["asas", "tamayuz", "private", "intensive", "ielts", "unsure"];
const GOALS = ["work", "ielts", "step", "conversation", "other"];
const PREFS = ["call", "sms", "email"];
const TIMES = ["morning", "noon", "evening"];
const RATE_PER_10MIN = 6;
const RATE_PER_DAY = 40;

const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });

function originOk(origin) { return !!origin && OK_ORIGINS.some((r) => r.test(origin)); }
function cors(origin) {
  return originOk(origin) ? { "access-control-allow-origin": origin, vary: "Origin" } : { vary: "Origin" };
}

const AR = "٠١٢٣٤٥٦٧٨٩", FA = "۰۱۲۳۴۵۶۷۸۹";
function western(s) { return String(s).replace(/[٠-٩۰-۹]/g, (c) => String(AR.includes(c) ? AR.indexOf(c) : FA.indexOf(c))); }
/* The same numbers as the primary endpoint (fluentia-lms: supabase/functions/_shared/phone.ts): a Saudi mobile in any of
   its forms becomes 05XXXXXXXX; any other country only as +, code and number, 8 to 15 digits, and stays that way. */
function normPhone(raw) {
  const full = western(raw).replace(/[\s\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "");
  const digits = full.replace(/\D/g, "");
  if (full.startsWith("+") && !digits.startsWith("0") && !digits.startsWith("966")) {
    if (!/^\+[\d().-]+$/.test(full) || /^5\d{8}$/.test(digits)) return null;
    return /^[1-9]\d{7,14}$/.test(digits) ? "+" + digits : null;
  }
  let d = western(raw).replace(/[^\d+]/g, "").replace(/^\+/, "").replace(/\+/g, "");
  if (d.startsWith("00966")) d = d.slice(5); else if (d.startsWith("966")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return /^5\d{8}$/.test(d) ? "0" + d : null;
}
const str = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max) : "");

/** The visitor's source { now, first, last }: known keys and short plain values only. The database cleans it again. */
function touchOf(t) {
  const out = {};
  if (t && typeof t === "object" && !Array.isArray(t)) for (const side of ["now", "first", "last"]) {
    const o = {}, s = t[side];
    if (!s || typeof s !== "object" || Array.isArray(s)) continue;
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "referrer", "landing_path", "click_id_type"]) if (typeof s[k] === "string" && s[k]) o[k] = str(s[k], 120);
    if (Number.isFinite(s.at)) o.at = Math.round(s.at);
    for (const k of ["utm_explicit", "direct"]) if (s[k] === true) o[k] = true;
    if (Object.keys(o).length) out[side] = o;
  }
  return Object.keys(out).length ? out : undefined;
}

export function validate(b) {
  if (!b || typeof b !== "object" || Array.isArray(b)) return { error: "bad_json" };
  if (typeof b.hp === "string" && b.hp.trim() !== "") return { error: "rejected" };
  if (!UUID4.test(String(b.submission_id || ""))) return { error: "invalid_submission_id" };
  if (!TOKEN.test(String(b.form_location || ""))) return { error: "invalid_form_location" };
  const name = str(b.name, 80);
  if (name.length < 2) return { error: "invalid_name" };
  const phone = normPhone(String(b.phone || ""));
  if (!phone) return { error: "invalid_phone" };
  const out = { submission_id: String(b.submission_id).toLowerCase(), form_location: b.form_location, name, phone };
  for (const [k, list, err] of [["package", PKGS, "invalid_package"], ["goal", GOALS, "invalid_goal"], ["contact_pref", PREFS, "invalid_contact_pref"], ["contact_time", TIMES, "invalid_contact_time"]]) {
    if (b[k] == null || b[k] === "") continue;
    if (!list.includes(b[k])) return { error: err };
    out[k] = b[k];
  }
  if (b.email) {
    const e = str(b.email, 120);
    if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(e)) return { error: "invalid_email" };
    out.email = e;
  }
  if (b.goal_detail) out.goal_detail = str(b.goal_detail, 500);
  out.path = str(b.path, 120);
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "ref_code", "visitor_id"]) if (b[k]) out[k] = str(b[k], 80);
  const touch = touchOf(b.touch);
  if (touch) out.touch = touch;
  if (b.extra && typeof b.extra === "object" && !Array.isArray(b.extra)) {
    const ex = {};
    for (const k of ["company", "team_size", "level", "from", "plan", "note"]) if (b.extra[k]) ex[k] = str(String(b.extra[k]), 200);
    // The level test sends the age for 12 to 17 only: no entry without «ولي أمري موافق على تسجيلي», and the time is ours.
    const age = Number(b.extra.age);
    if (Number.isInteger(age) && age >= 12 && age <= 17) {
      if (b.extra.minor_consent !== true) return { error: "minor_consent_required" };
      ex.age = String(age);
      ex.guardian_consent_at = new Date().toISOString();
    }
    if (Object.keys(ex).length) out.extra = ex;
  }
  // QA entries only for the reserved test range, exactly like the primary endpoint.
  out.test = b.test === true && /^0500009\d{3}$/.test(phone);
  return { value: out };
}

async function sha(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** KV counters: per hashed IP per 10-minute bucket and per day. Soft limits (KV is eventually consistent), enough to stop a loop. */
async function limited(kv, ip) {
  if (!kv) return false;
  const h = await sha("rf|" + ip);
  const now = Date.now();
  const k10 = `rl10:${h}:${Math.floor(now / 600000)}`;
  const kd = `rld:${h}:${Math.floor(now / 86400000)}`;
  const [a, d] = await Promise.all([kv.get(k10), kv.get(kd)]);
  const na = (parseInt(a, 10) || 0) + 1, nd = (parseInt(d, 10) || 0) + 1;
  if (na > RATE_PER_10MIN || nd > RATE_PER_DAY) return true;
  await Promise.all([kv.put(k10, String(na), { expirationTtl: 900 }), kv.put(kd, String(nd), { expirationTtl: 90000 })]);
  return false;
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const oneLine = (s) => String(s ?? "").replace(/[\r\n\u2028\u2029]+/g, " ").slice(0, 80);

async function sendMail(env, v) {
  const rows = [["الاسم", v.name], ["الجوال", v.phone], ["الباقة", v.package], ["الهدف", v.goal], ["تفاصيل الهدف", v.goal_detail], ["طريقة التواصل", v.contact_pref], ["الوقت", v.contact_time], ["الإيميل", v.email], ["من أين", v.form_location], ["الصفحة", v.path], ["utm", [v.utm_source, v.utm_medium, v.utm_campaign].filter(Boolean).join(" / ")], ["submission_id", v.submission_id]];
  if (v.extra) for (const [k, x] of Object.entries(v.extra)) rows.push([k, x]);
  const html = `<div dir="rtl" style="font-family:system-ui,sans-serif"><p>${v.test ? "[QA] " : ""}طلب تسجيل وصل عبر المسار الاحتياطي (الخادم الرئيسي ما رد).</p><table cellpadding="6" style="border-collapse:collapse">${rows.filter((r) => r[1]).map((r) => `<tr><td style="border:1px solid #ddd"><b>${esc(r[0])}</b></td><td style="border:1px solid #ddd" dir="auto">${esc(r[1])}</td></tr>`).join("")}</table></div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json", "idempotency-key": `register-fallback-${v.submission_id}` },
    body: JSON.stringify({ from: env.REGISTER_FROM || "طلاقة <noreply@fluentia.academy>", to: [STAFF_EMAIL], subject: `${v.test ? "[QA] " : ""}تسجيل جديد (احتياطي): ${oneLine(v.name)}`, html }),
  });
  return res.ok;
}

export async function onRequest({ request, env }) {
  const origin = request.headers.get("origin");
  const c = cors(origin);
  if (request.method === "OPTIONS") {
    return new Response(null, { status: originOk(origin) ? 204 : 403, headers: { ...c, "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" } });
  }
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405, { allow: "POST", ...c });
  // Browsers send Origin on every fetch POST. Missing / foreign Origin = not our form.
  if (!originOk(origin)) return json({ ok: false, error: "forbidden" }, 403);

  const kv = env.REGISTER_FALLBACK, hasMail = !!env.RESEND_API_KEY;
  if (!kv && !hasMail) return json({ ok: false, error: "unavailable" }, 503, c);

  const len = parseInt(request.headers.get("content-length") || "0", 10);
  if (len > MAX_BYTES) return json({ ok: false, error: "too_large" }, 413, c);
  let text;
  try { text = await request.text(); } catch { return json({ ok: false, error: "bad_json" }, 400, c); }
  if (text.length > MAX_BYTES) return json({ ok: false, error: "too_large" }, 413, c);
  let body;
  try { body = JSON.parse(text); } catch { return json({ ok: false, error: "bad_json" }, 400, c); }

  const r = validate(body);
  if (r.error) return json({ ok: false, error: r.error }, 400, c);
  const v = r.value;

  try {
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    // The same submission again (a retry): already stored, nothing more to do, and it does not count against the limit.
    if (kv && (await kv.get(`lead:${v.submission_id}`))) return json({ ok: true, repeat: true }, 200, c);
    if (await limited(kv, ip)) return json({ ok: false, error: "rate_limited" }, 429, { "retry-after": "600", ...c });

    let stored = false, mailed = false;
    if (kv) {
      try {
        await kv.put(`lead:${v.submission_id}`, JSON.stringify({ status: "pending", received_at: new Date().toISOString(), lead: v }));
        stored = true;
      } catch { /* try mail */ }
    }
    if (hasMail) { try { mailed = await sendMail(env, v); } catch { /* ignore */ } }
    if (!stored && !mailed) return json({ ok: false, error: "server" }, 503, c);
    return json({ ok: true }, 200, c);
  } catch {
    return json({ ok: false, error: "server" }, 503, c);
  }
}

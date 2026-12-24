/**
 * POST /api/chat-fallback — the safety net for «راسلنا» when the Supabase edge function site-chat is down. Only the FIRST
 * message path: the browser sends what `start` needs, with the SHA-256 of its thread token (never the token itself).
 * Contract: fluentia-lms docs/site-chat/CONTRACT.md §5.
 *
 * Answers ok only when the entry is really stored in the REGISTER_FALLBACK KV namespace (prefix `chat:`), because the
 * visitor is then told the message arrived. Once Supabase is back, its edge function fallback-drain picks the entries up
 * through /api/fallback-queue within 5 minutes (scripts/register-replay.mjs is the manual way).
 * RESEND_API_KEY (optional) also mails the staff inbox a copy.
 */
const OK_ORIGINS = [/^https:\/\/(www\.)?fluentia\.academy$/, /^https:\/\/([a-z0-9-]+\.)?fluentia-site\.pages\.dev$/, /^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/];
const STAFF_EMAIL = "fluentia.sa@gmail.com";
const MAX_BYTES = 16000;
const HEX64 = /^[0-9a-f]{64}$/;
const CMID = /^[A-Za-z0-9_-]{8,64}$/;
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const RATE_PER_10MIN = 10;
const RATE_PER_DAY = 40;

const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
const originOk = (o) => !!o && OK_ORIGINS.some((r) => r.test(o));
const cors = (o) => (originOk(o) ? { "access-control-allow-origin": o, vary: "Origin" } : { vary: "Origin" });
const str = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max) : "");
const western = (s) => s.replace(/[٠-٩۰-۹]/g, (c) => String((c.charCodeAt(0) - (c <= "٩" ? 0x660 : 0x6f0))));

function phoneOk(raw) {
  const d = western(raw).replace(/[^\d+]/g, "");
  let sa = d.replace(/^\+/, "").replace(/^00966|^966/, "").replace(/^0/, "");
  if (/^5\d{8}$/.test(sa)) return "0" + sa;
  return /^(\+|00)[1-9]\d{7,14}$/.test(d) && !/^(\+|00)966/.test(d) ? d : null;
}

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

function validate(b) {
  if (!b || typeof b !== "object" || Array.isArray(b)) return { error: "bad_json" };
  if (str(b.hp, 200)) return { error: "rejected" };
  if (!HEX64.test(String(b.token_hash || ""))) return { error: "bad_token" };
  if (!CMID.test(String(b.client_message_id || ""))) return { error: "bad_request" };
  const message = str(b.message, 2001);
  if (!message || message.length > 2000) return { error: "bad_message" };
  const phone = b.phone ? phoneOk(str(b.phone, 40)) : "";
  const email = b.email ? str(b.email, 200).toLowerCase() : "";
  if (phone === null || (email && !EMAIL.test(email)) || (!phone && !email)) return { error: "bad_contact" };
  const utm = {};
  if (b.utm && typeof b.utm === "object" && !Array.isArray(b.utm)) for (const k of Object.keys(b.utm).slice(0, 8)) if (/^utm_[a-z]{2,20}$/.test(k)) utm[k] = str(b.utm[k], 80);
  return {
    value: {
      v: 1, token_hash: b.token_hash, client_message_id: b.client_message_id, name: str(b.name, 80), phone, email,
      topic: str(b.topic, 60), message, page: str(b.page, 300), utm, visitor_id: str(b.visitor_id, 100), touch: touchOf(b.touch),
      // stored at the moment of sending, on our clock: a visitor's wrong device clock must not reach staff
      language: b.language === "en" ? "en" : "ar", received_at: new Date().toISOString(), hp: "",
    },
  };
}

async function short(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Soft per-IP limit (KV is eventually consistent), enough to stop a loop. Its own keys, apart from the register form's. */
async function limited(kv, ip) {
  const h = await short("cf|" + ip);
  const now = Date.now();
  const k10 = `chatrl10:${h}:${Math.floor(now / 600000)}`;
  const kd = `chatrld:${h}:${Math.floor(now / 86400000)}`;
  const [a, d] = await Promise.all([kv.get(k10), kv.get(kd)]);
  const na = (parseInt(a, 10) || 0) + 1, nd = (parseInt(d, 10) || 0) + 1;
  if (na > RATE_PER_10MIN || nd > RATE_PER_DAY) return true;
  await Promise.all([kv.put(k10, String(na), { expirationTtl: 900 }), kv.put(kd, String(nd), { expirationTtl: 90000 })]);
  return false;
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const qaEntry = (v) => v.email === "fluentia.sa@gmail.com" || /^0500009\d{3}$/.test(v.phone);

async function sendMail(env, v) {
  const rows = [["الاسم", v.name], ["الجوال", v.phone], ["الإيميل", v.email], ["الموضوع", v.topic], ["الصفحة", v.page]];
  const tag = qaEntry(v) ? "[اختبار] " : "";
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json", "idempotency-key": `chat-fallback-${v.token_hash.slice(0, 16)}-${v.client_message_id}` },
    body: JSON.stringify({
      from: env.REGISTER_FROM || "طلاقة <noreply@fluentia.academy>", to: [STAFF_EMAIL], subject: `${tag}رسالة من الموقع (احتياطي)`,
      html: `<div dir="rtl" style="font-family:system-ui,sans-serif"><p>${tag}رسالة وصلت عبر المسار الاحتياطي (الخادم الرئيسي ما رد).</p>${rows.filter((r) => r[1]).map((r) => `<div><b>${r[0]}:</b> <span dir="auto">${esc(r[1])}</span></div>`).join("")}<div dir="auto" style="white-space:pre-wrap;margin-top:12px;padding:12px;border:1px solid #ddd">${esc(v.message)}</div></div>`,
    }),
  });
}

export async function onRequest({ request, env }) {
  const origin = request.headers.get("origin");
  const c = cors(origin);
  if (request.method === "OPTIONS") {
    return new Response(null, { status: originOk(origin) ? 204 : 403, headers: { ...c, "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" } });
  }
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405, { allow: "POST", ...c });
  if (!originOk(origin)) return json({ ok: false, error: "forbidden" }, 403);
  const kv = env.REGISTER_FALLBACK;
  if (!kv) return json({ ok: false, error: "unavailable" }, 503, c);

  let text;
  try { text = await request.text(); } catch { return json({ ok: false, error: "bad_json" }, 400, c); }
  if (new TextEncoder().encode(text).length > MAX_BYTES) return json({ ok: false, error: "too_large" }, 413, c);
  let body;
  try { body = JSON.parse(text); } catch { return json({ ok: false, error: "bad_json" }, 400, c); }
  const r = validate(body);
  if (r.error) return json({ ok: false, error: r.error }, 400, c);
  const v = r.value;

  try {
    const key = `chat:${v.token_hash.slice(0, 32)}:${v.client_message_id}`;
    // the same message again (a retry): already stored
    if (await kv.get(key)) return json({ ok: true, repeat: true }, 200, c);
    if (await limited(kv, request.headers.get("cf-connecting-ip") || "unknown")) return json({ ok: false, error: "rate_limited" }, 429, { "retry-after": "600", ...c });
    await kv.put(key, JSON.stringify({ status: "pending", ...v }));
    if (env.RESEND_API_KEY) { try { await sendMail(env, v); } catch { /* stored is what counts */ } }
    return json({ ok: true }, 200, c);
  } catch {
    return json({ ok: false, error: "server" }, 503, c);
  }
}

/**
 * POST /api/hiring-stt — speech to text for job applicants' voice notes, on Workers AI (whisper-large-v3-turbo) inside
 * Fluentia's own Cloudflare account. Only the Supabase edge function `hiring-interview` calls it.
 *
 * Credential: HIRING_STT_SECRET (its own random value, used nowhere else), sent as x-stt-key. No secret or no AI binding
 * configured (preview deployments) = 503. It stores nothing and logs nothing: no audio, no text, no file name.
 * The daily neuron cap is kept by the caller in the database (`hr_stt_reserve`), before any audio reaches this file.
 *
 *   body: the raw audio bytes · content-type: the clip's type · ?lang=ar|en (absent = detect)
 *   200 {ok, text, language, duration, segments:[{s,e,ns,lp,cr}], words:[[start,end]], word_count}
 *   401 key · 413 size · 429 {error:"quota"|"busy"} · 502 {error:"model", code}
 */
const MODEL = "@cf/openai/whisper-large-v3-turbo";
const MAX_BYTES = 10 * 1024 * 1024 + 1024;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

const digest = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
async function sameSecret(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

function base64(bytes) {
  if (typeof bytes.toBase64 === "function") return bytes.toBase64();
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

// Accuracy tests only (behind the same secret): a few documented model options, sent as base64 JSON in x-stt-opts.
function testOptions(header) {
  if (!header) return null;
  try {
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(header), (c) => c.charCodeAt(0))));
    return {
      ...(typeof o.initial_prompt === "string" ? { initial_prompt: o.initial_prompt.slice(0, 300) } : {}),
      ...(Number.isInteger(o.beam_size) && o.beam_size >= 1 && o.beam_size <= 10 ? { beam_size: o.beam_size } : {}),
      ...(typeof o.vad_filter === "boolean" ? { vad_filter: o.vad_filter } : {}),
      ...(typeof o.condition_on_previous_text === "boolean" ? { condition_on_previous_text: o.condition_on_previous_text } : {}),
    };
  } catch {
    return null;
  }
}

export async function onRequestPost({ request, env }) {
  const secret = env.HIRING_STT_SECRET || "";
  if (secret.length < 32 || !env.AI) return json({ ok: false, error: "off" }, 503);
  if (!(await sameSecret(request.headers.get("x-stt-key") || "", secret))) return json({ ok: false, error: "key" }, 401);
  if (Number(request.headers.get("content-length") || 0) > MAX_BYTES) return json({ ok: false, error: "size" }, 413);

  const lang = new URL(request.url).searchParams.get("lang");
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length < 200 || bytes.length > MAX_BYTES) return json({ ok: false, error: "size" }, 413);

  let r;
  try {
    r = await env.AI.run(MODEL, {
      audio: base64(bytes),
      task: "transcribe",
      ...(lang === "ar" || lang === "en" ? { language: lang } : {}),
      // whisper invents sentences on silence: drop the silent parts first, and do not let one bad line feed the next
      vad_filter: true,
      condition_on_previous_text: false,
      ...testOptions(request.headers.get("x-stt-opts")),
    });
  } catch (e) {
    const msg = String(e?.message || e);
    const code = (msg.match(/\b(3\d{3}|5\d{3})\b/) || [])[1] || "";
    // 3036 = the account's free daily neurons are used up · 3040 = no capacity right now
    if (code === "3036" || /daily free allocation/i.test(msg)) return json({ ok: false, error: "quota" }, 429);
    if (code === "3040" || /capacity/i.test(msg)) return json({ ok: false, error: "busy" }, 429);
    return json({ ok: false, error: "model", code }, 502);
  }

  const num = (x) => (Number.isFinite(Number(x)) ? Math.round(Number(x) * 1000) / 1000 : null);
  const segments = Array.isArray(r?.segments) ? r.segments : [];
  return json({
    ok: true,
    text: String(r?.text || "").trim(),
    language: r?.transcription_info?.language ?? null,
    duration: num(r?.transcription_info?.duration),
    speech: num(r?.transcription_info?.duration_after_vad),
    word_count: num(r?.word_count),
    segments: segments.map((s) => ({ s: num(s.start), e: num(s.end), ns: num(s.no_speech_prob), lp: num(s.avg_logprob), cr: num(s.compression_ratio), tp: num(s.temperature), t: String(s.text || "").trim() })),
    words: segments.flatMap((s) => (Array.isArray(s.words) ? s.words : [])).map((w) => [num(w.start), num(w.end)]),
  });
}

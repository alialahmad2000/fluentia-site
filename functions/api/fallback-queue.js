/**
 * POST /api/fallback-queue — the private side of the outage safety net. Supabase (edge function fallback-drain, every
 * 5 minutes) asks here for the chat messages and register leads that chat-fallback / register-fallback stored while
 * Supabase was down, delivers them, and acknowledges each one. The service key never comes to Cloudflare: the only
 * credential here is FALLBACK_DRAIN_SECRET, which can read and mark these stored entries and nothing else.
 * Contract: fluentia-lms docs/site-chat/CONTRACT.md §5.
 *
 *   {op:"list"}                                                  → {ok, items:[{key, kind, entry, bad?}], stuck}
 *   {op:"ack", key, result:"delivered"|"stuck"|"failed", alerted?} → {ok}
 *
 * Idle cost: one KV list (free plan: 1,000 a day; this uses 288). Values are read only when something is waiting, and
 * delivered or parked entries carry metadata so they are never read again.
 */
// Entries that must never reach the platform: the QA lead left from the register outage test.
const HELD_KEYS = new Set(["lead:271c9e64-b141-48b0-9d84-99391525914d"]);
const HELD_LOCATION = "qa_p0_outage";
const BATCH = 25;
const MAX_READS = 200;
const KEEP_REPLAYED = 90 * 86400;
const KEY = /^(chat|lead):[A-Za-z0-9_:-]{8,120}$/;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const digest = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
async function sameSecret(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

const parse = (raw) => {
  try {
    const e = JSON.parse(raw);
    return e && typeof e === "object" && !Array.isArray(e) ? e : null;
  } catch {
    return null;
  }
};

async function listKeys(kv, prefix) {
  const out = [];
  let cursor;
  do {
    const r = await kv.list({ prefix, cursor, limit: 1000 });
    out.push(...r.keys);
    cursor = r.list_complete ? undefined : r.cursor;
  } while (cursor && out.length < 5000);
  return out;
}

async function waiting(kv) {
  // one list call covers everything while the namespace is small (it also holds short-lived rate-limit counters)
  const first = await kv.list({ limit: 1000 });
  const keys = first.list_complete ? first.keys : [...(await listKeys(kv, "chat:")), ...(await listKeys(kv, "lead:"))];
  const ours = keys.filter((k) => KEY.test(k.name) && !HELD_KEYS.has(k.name));
  const stuck = ours.filter((k) => k.metadata?.s === "stuck").length;
  const open = ours.filter((k) => !k.metadata?.s);
  const fresh = open.filter((k) => !k.metadata?.f);
  // entries that already failed go last and in random order, so a few that never succeed cannot hide the rest
  const failed = open.filter((k) => k.metadata?.f).map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  const read = async (list, budget) => {
    const out = [];
    const slice = list.slice(0, budget);
    for (let i = 0; i < slice.length; i += 25) {
      const got = await Promise.all(slice.slice(i, i + 25).map(async (k) => [k.name, await kv.get(k.name)]));
      for (const [key, raw] of got) {
        if (raw === null) continue;
        const entry = parse(raw);
        const kind = key.startsWith("chat:") ? "chat" : "lead";
        if (!entry) out.push({ key, kind, entry: {}, bad: true });
        else if (entry.status === "pending" && entry.lead?.form_location !== HELD_LOCATION) out.push({ key, kind, entry });
      }
      if (out.length >= BATCH * 2) break;
    }
    return out;
  };
  const a = await read(fresh, MAX_READS);
  a.sort((x, y) => String(x.entry.received_at).localeCompare(String(y.entry.received_at)));
  const b = a.length < BATCH ? await read(failed, MAX_READS - Math.min(fresh.length, MAX_READS)) : [];
  return { items: [...a, ...b].slice(0, BATCH), stuck };
}

async function ack(kv, { key, result, alerted }) {
  const raw = await kv.get(key);
  // already gone (another run delivered it): never bring it back
  if (raw === null) return;
  const e = parse(raw);
  const now = new Date().toISOString();
  if (result === "delivered") {
    if (key.startsWith("chat:")) await kv.delete(key);
    else await kv.put(key, JSON.stringify({ ...e, status: "replayed", replayed_at: now }), { expirationTtl: KEEP_REPLAYED, metadata: { s: "done" } });
  } else if (result === "stuck") {
    // kept without expiry: a person still has to look at it
    await kv.put(key, e ? JSON.stringify({ ...e, status: "stuck", stuck_at: now }) : raw, { metadata: { s: "stuck" } });
  } else if (e && e.status === "pending") {
    await kv.put(key, JSON.stringify({ ...e, first_failed_at: e.first_failed_at || now, alerted: e.alerted === true || alerted === true }), { metadata: { f: 1 } });
  }
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
  const kv = env.REGISTER_FALLBACK, secret = env.FALLBACK_DRAIN_SECRET;
  if (!kv || !secret || secret.length < 32) return json({ ok: false, error: "not_configured" }, 503);
  const given = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!given || !(await sameSecret(given, secret))) return json({ ok: false, error: "forbidden" }, 401);

  let body;
  try { body = JSON.parse(await request.text()); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  try {
    if (body?.op === "list") return json({ ok: true, ...(await waiting(kv)) });
    if (body?.op === "ack") {
      if (!KEY.test(String(body.key)) || HELD_KEYS.has(body.key) || !["delivered", "stuck", "failed"].includes(body.result)) return json({ ok: false, error: "bad_request" }, 400);
      await ack(kv, body);
      return json({ ok: true });
    }
    return json({ ok: false, error: "bad_request" }, 400);
  } catch {
    return json({ ok: false, error: "server" }, 503);
  }
}

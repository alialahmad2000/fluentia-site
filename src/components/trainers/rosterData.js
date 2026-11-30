/**
 * «مدربونا، وطلابهم الآن» — data + Arabic counting helpers. PREVIEW (branch preview/trainers-live-section).
 *
 * One read: the anon RPC public.get_public_trainer_roster() in the LMS database. Masking happens INSIDE
 * Postgres (first + family name, inner letters → «*»), and only for students who opted in; everyone else
 * arrives as «طالب» / «طالبة». The browser never receives a full name, an id, an email or a phone.
 * Nothing here is ever hardcoded: no sample rows, no fallback numbers. Error → null → the section hides.
 */

const CACHE_KEY = "fl.trainers-roster.v1";
const TTL_MS = 60_000;
let memo = null; // { at, data } — shared by every mount on the page
let inflight = null;

function readSession() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    return v && typeof v.at === "number" && v.data ? v : null;
  } catch {
    return null;
  }
}

function isRoster(d) {
  return d && typeof d === "object" && Array.isArray(d.trainers);
}

/** Resolves { at, data } (at = when it was fetched, for «محدّث الآن») or throws. */
export async function loadRoster() {
  const now = Date.now();
  const cached = memo || readSession();
  if (cached && now - cached.at < TTL_MS) return (memo = cached);
  if (inflight) return inflight;
  inflight = (async () => {
    // supabase-js stays out of the page chunk until the section actually asks for data
    const { supabase } = await import("../../utils/supabase");
    const { data, error } = await supabase.rpc("get_public_trainer_roster");
    if (error) throw error;
    if (!isRoster(data)) throw new Error("bad_roster_shape");
    const v = { at: Date.now(), data };
    memo = v;
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(v));
    } catch {
      /* private mode: the in-memory copy is enough */
    }
    return v;
  })().finally(() => {
    inflight = null;
  });
  return inflight;
}

export const fmt = (n) => Number(n).toLocaleString("en-US");

/* Arabic number agreement: 1 / 2 (dual) / 3–10 (plural) / 11+ (singular accusative). */
export function countStudents(n) {
  if (n === 1) return "طالب واحد";
  if (n === 2) return "طالبان";
  if (n >= 3 && n <= 10) return `${fmt(n)} طلاب`;
  return `${fmt(n)} طالبًا`;
}

export function yearsLine(n) {
  if (n == null) return null;
  if (n === 0) return "خبرة أقل من سنة";
  if (n === 1) return "خبرة سنة";
  if (n === 2) return "خبرة سنتين";
  if (n >= 3 && n <= 10) return `خبرة ${fmt(n)} سنوات`;
  return `خبرة ${fmt(n)} سنة`;
}

/** Only when capacity is set (remaining_seats is null otherwise) — never inferred. */
export function seatsLine(remaining) {
  if (remaining == null) return null;
  if (remaining <= 0) return "اكتملت مقاعد هذا الشهر";
  if (remaining === 1) return "باقي مقعد واحد هذا الشهر";
  if (remaining === 2) return "باقي مقعدين هذا الشهر";
  if (remaining <= 10) return `باقي ${fmt(remaining)} مقاعد هذا الشهر`;
  return `باقي ${fmt(remaining)} مقعدًا هذا الشهر`;
}

/** «محدّث الآن» from the real fetch time. */
export function freshness(at, now) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return "محدّث الآن";
  const m = Math.round(s / 60);
  if (m === 1) return "محدّث قبل دقيقة";
  if (m === 2) return "محدّث قبل دقيقتين";
  if (m <= 10) return `محدّث قبل ${fmt(m)} دقائق`;
  return `محدّث قبل ${fmt(m)} دقيقة`;
}

/** First letter of the first name for the monogram (a leading «ال» is skipped). */
export function initialOf(name) {
  const first = String(name || "").trim().split(/\s+/)[0] || "";
  return first.replace(/^ال(?=.)/, "").charAt(0) || "؟";
}

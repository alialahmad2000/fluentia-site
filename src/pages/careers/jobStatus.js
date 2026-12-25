/**
 * Live job status (public, anon RPCs). Browser only. `hr_jobs_public` returns slug, status, intake, posted and
 * closing date, and leaves hidden jobs out. A failed call is NOT «hidden»: the page still shows the job and
 * the server decides whether applying is allowed.
 */
const URL_ = import.meta.env.VITE_SUPABASE_URL;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY;

const rpc = (name, body) => fetch(`${URL_}/rest/v1/rpc/${name}`, {
  method: "POST",
  headers: { "Content-Type": "application/json", apikey: ANON, Authorization: `Bearer ${ANON}` },
  body: JSON.stringify(body || {}),
});

/** → { [slug]: row } on success, null when the call failed (then nothing is assumed). */
export async function fetchJobs() {
  try {
    const res = await rpc("hr_jobs_public");
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows)) return null;
    return Object.fromEntries(rows.map((r) => [r.slug, r]));
  } catch { return null; }
}
/**
 * The list pages (/careers, /en/careers) are prerendered with the jobs that were open at build time
 * (scripts/jobs-snapshot.mjs). The same rows travel in the page as <script id="fl-jobs">, so the first browser
 * render matches the HTML; the live call then corrects them. undefined = this page carries no snapshot.
 */
export function builtJobs() {
  if (typeof document === "undefined") return globalThis.__FL_JOBS__;
  try {
    const el = document.getElementById("fl-jobs");
    return el ? JSON.parse(el.textContent) : undefined;
  } catch { return undefined; }
}
/** After mount: drop a built job whose closing date has passed since the build (not checked on the first render,
 *  which has to match the HTML). Matters only while the live call is slow or failing. */
export function pruneBuilt(jobs) {
  if (!jobs) return jobs;
  const today = riyadhToday();
  const keep = Object.entries(jobs).filter(([, r]) => !(r.closes && today > r.closes));
  return keep.length === Object.keys(jobs).length ? jobs : Object.fromEntries(keep);
}

export function countView(slug) { rpc("hr_job_view", { p_slug: slug }).catch(() => {}); }

const riyadhToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

/** "unknown" (not loaded or call failed) · "open" · "paused" · "closed" · "past" · "hidden" */
export function jobState(jobs, slug) {
  if (!jobs) return "unknown";
  const r = jobs[slug];
  if (!r) return "hidden";
  if (r.status === "closed") return "closed";
  if (r.closing_date && riyadhToday() > r.closing_date) return "past";
  if (r.status === "open") return "open";
  return r.status === "paused" ? "paused" : "hidden";
}
export const canApply = (state) => state === "open" || state === "unknown";

/**
 * The open jobs at build time, for the prerendered /careers and /en/careers (scripts/prerender-meta.mjs).
 * Read through the public RPC the page itself calls. Never fails the build, and never guesses: when the status
 * cannot be read the pages are prerendered without the list and the browser fills it in after load.
 * A status change after the build reaches readers at once (live call), the raw HTML only at the next deploy.
 */
import { loadEnv } from "vite";
import { JOB_SLUGS, jobPath } from "../src/pages/careers/jobSlugs.js";

export const JOB_LIST_ROUTES = new Set(["/careers", "/en/careers"]);

export async function openJobsSnapshot(root) {
  const env = loadEnv("production", root, "VITE_");
  const url = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_ANON_KEY;
  let why = "Supabase URL or anon key missing";
  for (let attempt = 1; url && key && attempt <= 2; attempt++) {
    try {
      const res = await fetch(`${url}/rest/v1/rpc/hr_jobs_public`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
        body: "{}",
        signal: AbortSignal.timeout(6000),
      });
      const rows = res.ok ? await res.json() : null;
      if (!Array.isArray(rows)) throw new Error(`HTTP ${res.status}`);
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date());
      const jobs = Object.fromEntries(rows
        .filter((r) => r.status === "open" && JOB_SLUGS.includes(r.slug) && !(r.closing_date && today > r.closing_date))
        .map((r) => [r.slug, { status: "open", intake: r.intake, closes: r.closing_date }]));
      console.log(`careers: ${Object.keys(jobs).length} open jobs prerendered`);
      return jobs;
    } catch (e) { why = e?.message || String(e); }
  }
  console.warn(`careers: job status not read (${why}); /careers is prerendered without the job list`);
  return null;
}

/** Every built job must be a real link in the page, then the rows go in for the browser's first render. */
export function withJobsSnapshot(page, jobs, path) {
  for (const slug of Object.keys(jobs)) {
    if (!page.includes(`href="${jobPath(slug, path.startsWith("/en/"))}"`)) throw new Error(`careers: ${path} is missing the link to ${slug}`);
  }
  const at = page.lastIndexOf("</body>");
  const json = JSON.stringify(jobs).replace(/</g, "\\u003c");
  return `${page.slice(0, at)}<script type="application/json" id="fl-jobs">${json}</script>\n  ${page.slice(at)}`;
}

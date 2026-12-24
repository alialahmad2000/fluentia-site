/**
 * trialLink — the link into «درسك الأول» (app.fluentia.academy/try) from any
 * site surface, carrying what the trial funnel needs to join the click to the
 * session it becomes (see the LMS table trial_funnel_events):
 *   utm_*        = the REAL campaign that brought the visitor to the site; with none known, the site surface that sent them
 *                  (home_band, work_english…, medium "site"), so the trial's own utm_source column is never empty
 *   surface      = that site surface, added only when utm_* hold a real campaign. Entry point = surface, else utm_source.
 *   job          = profession slug the trial preselects (nurse, accountant…)
 *   vid          = the shared anonymous id, only after analytics consent
 */
import { useEffect, useState } from "react";
import { getVisitorId } from "../utils/affiliateTracking";
import { getAttribution } from "./attribution";

export const TRIAL_URL = "https://app.fluentia.academy/try";

function base(source, job) {
  const p = new URLSearchParams({ utm_source: source || "site", utm_medium: "site" });
  if (job) p.set("job", job);
  return p;
}

export function buildTrialHref({ source, job } = {}) {
  const p = base(source, job);
  try {
    const a = getAttribution();
    if (a.utm_source) {
      p.delete("utm_medium");
      p.set("surface", source || "site");
      for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) if (a[k]) p.set(k, a[k]);
    }
    const vid = getVisitorId();
    if (vid) p.set("vid", vid);
  } catch { /* the plain link still works */ }
  return `${TRIAL_URL}?${p.toString()}`;
}

/**
 * The same link as a hook, for anything that is PRERENDERED. The visitor id and
 * the remembered channel only exist in the browser, so the server's href would
 * differ from the client's — and React 18 does not patch attribute mismatches
 * during hydration: the DOM would keep the server href (no vid) until something
 * re-rendered it. First render (server + hydration) returns the storage-free
 * link; after mount the full link replaces it.
 */
export function useTrialHref({ source, job } = {}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (mounted) return buildTrialHref({ source, job });
  return `${TRIAL_URL}?${base(source, job).toString()}`;
}

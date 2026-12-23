/**
 * The join portal switch (join-portal Phase 6, spec 12). ONE switch for every «سجّل / انضم» link on the site.
 *
 *   PORTAL_LIVE = false  ->  every link is the legacy `/join?src=...` waiting-list application (nothing changes).
 *   PORTAL_LIVE = true   ->  the same links point at https://join.fluentia.academy/?src=site&cta=<where>[&pkg=...].
 *
 * It shipped OFF until join.fluentia.academy resolved; it is ON since 2026-12-10. To turn it off again:
 *   either set the build env var VITE_PORTAL_LIVE=1 on the Cloudflare Pages project `fluentia-site` (Production) and redeploy,
 *   or change PORTAL_LIVE_DEFAULT below to true and push. Anything other than "1"/"true" in the env var keeps it OFF
 *   unless the default is true. The same build-time switch is read by scripts/build-guide.mjs (process.env.VITE_PORTAL_LIVE).
 *   Before flipping: `curl -I https://join.fluentia.academy` must answer 200.
 */
import { allowed } from "./fl.js";

const PORTAL_LIVE_DEFAULT = true; // flipped ON 2026-12-10: join.fluentia.academy answers 200, cross-domain session proven. Rollback: false here, or VITE_PORTAL_LIVE=0 on the Pages project.

function envFlag() {
  try {
    const v = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_PORTAL_LIVE)
      || (typeof process !== "undefined" && process.env && process.env.VITE_PORTAL_LIVE);
    if (!v) return null; // no env var: the && chain above yields false/undefined in the browser, which must mean "unset" (otherwise the default is ignored client-side)
    return v === "1" || v === "true";
  } catch { return null; }
}

export const PORTAL_ORIGIN = "https://join.fluentia.academy";
export const PORTAL_LIVE = envFlag() ?? PORTAL_LIVE_DEFAULT;

/**
 * `/join?src=header_about&pkg=asas` -> `https://join.fluentia.academy/?src=site&cta=header_about&pkg=asas` when live;
 * the legacy path unchanged when not. Anything that is not a `/join` link is returned as is.
 */
export function toPortal(legacy) {
  if (!PORTAL_LIVE || typeof legacy !== "string" || !/^\/join(\?|$)/.test(legacy)) return legacy;
  const q = new URLSearchParams(legacy.split("?")[1] || "");
  const out = new URLSearchParams();
  out.set("src", "site");
  const cta = q.get("src");
  if (cta) out.set("cta", cta);
  q.forEach((v, k) => { if (k !== "src") out.set(k, v); });
  return `${PORTAL_ORIGIN}/?${out.toString()}`;
}

/** The portal link for the end of the /start application (its token lets the portal claim the bot row). */
export const portalResumeHref = (token) => (PORTAL_LIVE && token ? `${PORTAL_ORIGIN}/?src=start&app=${encodeURIComponent(token)}` : null);

const UTM = /^utm_(source|medium|campaign|content|term)$/, CLICK = /^(ttclid|fbclid)$/;

/** Adds the visitor's campaign touch (utm_*; ttclid and fbclid only with marketing consent) to a portal URL so attribution survives the hop. */
export function withTouch(url, attribution) {
  try {
    if (typeof url !== "string" || !url.startsWith(PORTAL_ORIGIN)) return url;
    const u = new URL(url);
    new URLSearchParams(window.location.search).forEach((v, k) => { if ((UTM.test(k) || (CLICK.test(k) && allowed("marketing"))) && !u.searchParams.has(k)) u.searchParams.set(k, v); });
    const a = attribution || {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) if (a[k] && !u.searchParams.has(k)) u.searchParams.set(k, a[k]);
    return u.toString();
  } catch { return url; }
}

/** Installed once from main.jsx. No-op while the switch is off. */
export function installPortalLinks(getAttribution) {
  if (!PORTAL_LIVE || typeof document === "undefined") return;
  const fix = (a) => {
    const h = a && a.getAttribute && a.getAttribute("href");
    if (h && h.startsWith(PORTAL_ORIGIN)) a.setAttribute("href", withTouch(h, getAttribution()));
  };
  const onEvt = (e) => fix(e.target && e.target.closest && e.target.closest("a[href]"));
  document.addEventListener("pointerdown", onEvt, true);
  document.addEventListener("click", onEvt, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Enter") onEvt(e); }, true);
}

/**
 * Cutover for `/start` (spec 12, flag join_config.redirect_start, ANDed with portal_enabled in portal_public_flags()).
 * Only does anything while PORTAL_LIVE is on. Fail-closed: 3 s timeout or any error = stay on the legacy application.
 * Resolves true after it has navigated. Resume links (?t= / a remembered token) never call this, so applications
 * already in flight keep working.
 */
export async function redirectStartIfFlagged(supabaseUrl, anonKey) {
  if (!PORTAL_LIVE || typeof window === "undefined") return false;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 3000);
  try {
    const r = await fetch(`${supabaseUrl}/rest/v1/rpc/portal_public_flags`, {
      method: "POST", signal: ac.signal, headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, "Content-Type": "application/json" }, body: "{}",
    });
    if (!r.ok) return false;
    const j = await r.json();
    if (j && j.redirect_start === true) {
      const u = new URL(PORTAL_ORIGIN + "/");
      u.searchParams.set("src", "start");
      new URLSearchParams(window.location.search).forEach((v, k) => { if (k !== "t" && !u.searchParams.has(k)) u.searchParams.set(k, v); });
      window.location.replace(withTouch(u.toString()));
      return true;
    }
    return false;
  } catch { return false; } finally { clearTimeout(timer); }
}

/**
 * Where every primary call to action goes (it used to be the waiting-list application at `/join`). One destination for the whole public site — there is
 * no `/start` chat and no lead modal behind a plain CTA any more, so these are
 * ordinary links that work with or without JavaScript (middle-click, new tab,
 * a crawler).
 *
 * Attribution: every link carries `src=<where it came from>` (site_home,
 * site_pricing, header_<page>, article_<slug>, …), and a pricing card adds
 * `pkg=<tier id>` — the same ids the cards' `data-tier` carry (asas, tamayuz,
 * fardi, fardi_intensive).
 *
 * The frozen campaign page (/join-v1) still opens its own V1LeadModal through
 * `[data-open-form]`; that listener keeps working for it, and `isModifiedClick`
 * below lets a new-tab click through.
 */
/*
 * 2026-12-15 (homepage swap phase 2): the waiting list is gone from the site. The helpers below keep their names
 * (many frozen/preview pages import them) but every call to action now points at the packages: `/#packages`
 * (the anchor in components/PackagesAnchor.jsx). The old destination was the application at `/join`
 * (toPortal("/join?src=...")); /join itself now 301s to /#packages.
 */
export const BOOKING_PATH = "/";
export const HOME_BOOKING = "/#packages";

export function bookingHref() {
  return HOME_BOOKING;
}

/**
 * A click the browser should handle itself (new tab / window, download,
 * non-primary button) — `[data-open-form]` listeners let these through.
 */
export function isModifiedClick(e) {
  return Boolean(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === "number" && e.button !== 0));
}

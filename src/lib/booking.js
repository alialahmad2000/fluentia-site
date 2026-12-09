/**
 * Where every «انضم لقائمة الانتظار» call to action goes: the waiting-list
 * application at `/join`. One destination for the whole public site — there is
 * no `/start` chat and no lead modal behind a plain CTA any more, so these are
 * ordinary links that work with or without JavaScript (middle-click, new tab,
 * a crawler).
 *
 * Attribution: every link carries `src=<where it came from>` (site_home,
 * site_pricing, header_<page>, article_<slug>, …), and a pricing card adds
 * `pkg=<tier id>` — the same ids the cards' `data-tier` carry (asas, tamayuz,
 * fardi, fardi_intensive, self_study).
 *
 * The frozen campaign page (/join-v1) still opens its own V1LeadModal through
 * `[data-open-form]`; that listener keeps working for it, and `isModifiedClick`
 * below lets a new-tab click through.
 */
import { toPortal } from "./portal";

export const BOOKING_PATH = "/join";
/** A general «انضم لقائمة الانتظار» on the site. */
export const HOME_BOOKING = toPortal(`${BOOKING_PATH}?src=site_home`);

export function bookingHref(tier) {
  return tier ? toPortal(`${BOOKING_PATH}?src=site_pricing&pkg=${encodeURIComponent(tier)}`) : HOME_BOOKING;
}

/**
 * A click the browser should handle itself (new tab / window, download,
 * non-primary button) — `[data-open-form]` listeners let these through.
 */
export function isModifiedClick(e) {
  return Boolean(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === "number" && e.button !== 0));
}

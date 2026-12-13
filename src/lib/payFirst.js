import { createContext, useContext } from "react";

/**
 * Pay-first homepage (checkout redesign P6, 2026-12-13): the packages sit right
 * under the hero and every primary action leads to them. The waiting-list
 * application stays reachable at join.fluentia.academy as a small text link.
 *
 * `PayFirstContext` is on only for the «الفجر» homepage (`/`); /home-v1, /join
 * and every other host of the shared components keep their own behaviour.
 */
export const PAY_LABEL = "اشترك الحين";
export const SEE_PACKAGES = "شوف الباقات";
export const PRICING_ID = "fx-pricing";
export const PRICING_HASH = `#${PRICING_ID}`;
/** From any other page: the homepage, scrolled to the packages. */
export const PRICING_HOME_HREF = `/${PRICING_HASH}`;

export const PayFirstContext = createContext(false);
export const usePayFirst = () => useContext(PayFirstContext);

/** Smooth-scroll to the packages (instant for reduced motion); false when the section is not on this page. */
export function scrollToPricing() {
  const el = typeof document !== "undefined" ? document.getElementById(PRICING_ID) : null;
  if (!el) return false;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  return true;
}

/** Click handler for an `<a href="#fx-pricing">`: scroll in place, let new-tab clicks through. */
export function onPricingClick(e) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === "number" && e.button !== 0)) return;
  if (scrollToPricing()) e.preventDefault();
}

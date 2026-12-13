import { useEffect } from "react";

/**
 * Preview-only accessibility patches for /preview-light (LP4, axe serious → 0).
 *
 * The three issues below are NOT caused by the light skin: live `/` has them too, in
 * shared components (Stage.jsx, Rail.jsx, components/stories/StoryCard.jsx). Fixing
 * those files would touch live routes, so here they are patched on the preview's own
 * DOM, attributes only (no text, no pixels). When the light skin replaces `/`, move
 * these into the components themselves.
 *
 *  1. aria-hidden-focus: off-stage `article.fx-item[aria-hidden=true]` still hold
 *     buttons a keyboard can reach → `inert` while hidden (kept in sync as the stage moves).
 *  2. scrollable-region-focusable: the «وأكثر» rail `ul.fx-rail` scrolls sideways but
 *     cannot take focus → `tabindex=0` (arrow keys then scroll it).
 *  3. label-content-name-mismatch: a story card's aria-label differs from the words it
 *     shows → the card is named by its own visible copy (the copy spans stop being
 *     aria-hidden and the aria-label goes); the media layer stays hidden.
 */
export function useLightA11y() {
  useEffect(() => {
    const root = document.querySelector(".theme-light");
    if (!root) return undefined;
    const apply = () => {
      root.querySelectorAll("article.fx-item").forEach((a) => {
        const hidden = a.getAttribute("aria-hidden") === "true";
        if (hidden && !a.hasAttribute("inert")) a.setAttribute("inert", "");
        else if (!hidden && a.hasAttribute("inert")) a.removeAttribute("inert");
      });
      root.querySelectorAll("ul.fx-rail:not([tabindex])").forEach((ul) => ul.setAttribute("tabindex", "0"));
      root.querySelectorAll("button.st-card[aria-label]").forEach((b) => {
        b.removeAttribute("aria-label");
        b.querySelectorAll(".st-card-top, .st-card-copy").forEach((s) => s.removeAttribute("aria-hidden"));
      });
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-hidden", "aria-label"] });
    return () => mo.disconnect();
  }, []);
}

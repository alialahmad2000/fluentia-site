import { useEffect } from "react";
import { openRegister } from "./open.js";
import { isModifiedClick } from "../lib/booking";

const TIER_TO_PKG = { asas: "asas", tamayuz: "tamayuz", fardi: "private", vip: "private", private: "private", fardi_intensive: "intensive", intensive: "intensive", unsure: "unsure" };

/**
 * The archived landing pages (/v1, /v2, /classic, /journey, /ascent …) used to open their own lead modal from any
 * [data-open-form] element and hand the visitor to WhatsApp. That modal is gone: the same element now opens the
 * registration sheet, with the tier it carries (data-tier) as the package. Renders nothing.
 */
export default function LegacyOpenForm({ from = "landing_archive" }) {
  useEffect(() => {
    const onClick = (e) => {
      const trigger = e.target.closest && e.target.closest("[data-open-form]");
      if (!trigger) return;
      if (trigger.hasAttribute("href") && isModifiedClick(e)) return;
      e.preventDefault();
      const pkg = TIER_TO_PKG[trigger.getAttribute("data-tier") || ""];
      openRegister({ ...(pkg ? { pkg } : {}), from, returnTo: trigger }).catch(() => { window.location.assign("/register"); });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [from]);
  return null;
}

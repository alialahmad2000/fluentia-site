import { track } from "../lib/track";
import { fireLeadTracking } from "../utils/tracking";
import { PRICE_KEYS } from "./config";

export function trackOpen(params) {
  try { track("register_open", params); } catch { /* analytics only */ }
}

const fired = new Set();
/** generate_lead + ad pixels, once per submission, only after a real success, never for QA entries. */
export function trackSuccess({ submissionId, isTest, formLocation, pkg, goal, name, phone, path }) {
  if (isTest || fired.has(submissionId)) return;
  fired.add(submissionId);
  try {
    fireLeadTracking({
      name, phone, path, pkg: pkg || "unsure", pkgPrice: PRICE_KEYS[pkg] || 0, goal,
      utm: {}, defaultSource: formLocation, intake: false,
    });
    track("register_success", { form_location: formLocation, package_interest: pkg, goal });
  } catch { /* never block the thank-you */ }
}

import { whatsappUrl } from "./contact.js";
const REF_COOKIE_NAME = "flu_ref";
const COOKIE_DAYS = 60; // same window as affiliateTracking.js

export function getRefCode() {
  if (typeof document === "undefined") return null;

  // 1. Cookie (set by captureRefFromUrl in affiliateTracking.js)
  const cookieMatch = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${REF_COOKIE_NAME}=`));
  if (cookieMatch) {
    const value = decodeURIComponent(cookieMatch.split("=")[1] || "").trim();
    if (value) return value;
  }

  // 2. localStorage fallback (same module stores JSON {code, at})
  try {
    const stored = localStorage.getItem(REF_COOKIE_NAME);
    if (stored) {
      const { code, at } = JSON.parse(stored);
      if (Date.now() - at <= COOKIE_DAYS * 24 * 60 * 60 * 1000) return code || null;
    }
  } catch {}

  // 3. URL param ?ref=CODE (for first-load attribution before cookie is written)
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("ref");
    if (fromUrl) {
      const clean = fromUrl.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
      if (clean) return clean;
    }
  } catch {}

  return null;
}

/** wa.me link with the referral code, or null while CONTACT.whatsapp is null (nothing may render then). */
export function buildWhatsAppUrl(baseMessage) {
  const ref = getRefCode();
  const message = ref ? `${baseMessage}\n\n(رمز الإحالة: ${ref})` : baseMessage;
  return whatsappUrl(message);
}

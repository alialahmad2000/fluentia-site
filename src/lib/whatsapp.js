import { whatsappUrl } from "./contact.js";
const REF_COOKIE_NAME = "flu_ref";
const COOKIE_DAYS = 30; // same window as affiliateTracking.js

export function getRefCode() {
  if (typeof document === "undefined") return null;

  // 1. Cookie, then the localStorage copy {code, at} (both written by affiliateTracking.js)
  const cookie = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${REF_COOKIE_NAME}=`));
  const value = cookie ? decodeURIComponent(cookie.split("=")[1] || "").trim() : "";
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(REF_COOKIE_NAME)); } catch {}
  // An older 60-day cookie does not count past 30 days when its save time is known.
  const expired = saved && (!value || saved.code === value) && Date.now() - saved.at > COOKIE_DAYS * 24 * 60 * 60 * 1000;
  if (!expired && (value || saved?.code)) return value || saved.code;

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

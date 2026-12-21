// ONE place for how a visitor can reach Fluentia: read by React, the static page generators (scripts/*.mjs,
// pure Node) and the Pages functions alike. Keep this file free of imports and of import.meta.
//
// whatsapp: the WhatsApp Business number is banned (2026-12-21), the old number now only works as a PHONE
// CALL. While `whatsapp` is null no WhatsApp link renders anywhere (whatsappUrl() returns null and every
// caller drops the link). The day there is a new number, put its digits here (e.g. "9665XXXXXXXX"): only the
// small «أو راسلنا واتساب» line under the registration form appears. Never a main button.
export const CONTACT = {
  phone: "+966558669974",
  phoneDisplay: "055 866 9974",
  whatsapp: null,
  email: "hi@fluentia.academy",
  registerPath: "/register",
};

export const telHref = () => `tel:${CONTACT.phone}`;
/** «اتصال: 055 866 9974» as plain text (the digits are isolated by the markup helpers below, never typed inline). */
export const callText = () => `اتصال: ${CONTACT.phoneDisplay}`;

const escHtml = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The call link as an HTML string (static pages): digits isolated LTR inside the Arabic label. */
export function callLinkHtml({ cls = "", cta = "", label = "اتصال" } = {}) {
  const c = cls ? ` class="${escHtml(cls)}"` : "";
  const d = cta ? ` data-cta="${escHtml(cta)}"` : "";
  return `<a${c} href="${telHref()}"${d}>${escHtml(label)}: <bdi dir="ltr">${escHtml(CONTACT.phoneDisplay)}</bdi></a>`;
}

/** wa.me link for a message, or null while there is no WhatsApp number (D3). */
export function whatsappUrl(text) {
  if (!CONTACT.whatsapp) return null;
  return `https://wa.me/${CONTACT.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

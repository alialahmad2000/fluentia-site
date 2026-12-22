// One field, either a mobile or an email.
import { normalizePhone, toWesternDigits } from "../register/phone.js";

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

/** → { kind: "email"|"phone", value } or null. Saudi mobiles in any common form; other countries with + or 00. */
export function parseContact(raw) {
  const v = toWesternDigits(raw).trim();
  if (v.includes("@")) return EMAIL.test(v) && v.length <= 200 ? { kind: "email", value: v.toLowerCase() } : null;
  if (!/^\+?[\d\s()-]+$/.test(v)) return null;
  const d = v.replace(/[^\d+]/g, "");
  const sa = normalizePhone(d);
  if (sa.ok) return { kind: "phone", value: sa.national };
  if (/^(\+|00)[1-9]\d{7,14}$/.test(d) && !/^(\+|00)966/.test(d)) return { kind: "phone", value: d };
  return null;
}

/** QA contacts: never counted as a lead. */
export const isQaContact = (c) => !!c && (c.value === "fluentia.sa@gmail.com" || /^0500009\d{3}$/.test(c.value));

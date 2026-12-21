// Saudi mobile numbers: accepts 05…, 5…, +966…, 00966…, 966…, Arabic-Indic / Persian digits, any spaces or dashes.
const AR = "٠١٢٣٤٥٦٧٨٩";
const FA = "۰۱۲۳۴۵۶۷۸۹";

export function toWesternDigits(s) {
  return String(s || "").replace(/[٠-٩۰-۹]/g, (c) => {
    const i = AR.indexOf(c);
    return String(i >= 0 ? i : FA.indexOf(c));
  });
}

/** → { ok, national: "05XXXXXXXX", e164: "+9665XXXXXXXX" } */
export function normalizePhone(raw) {
  let d = toWesternDigits(raw).replace(/[^\d+]/g, "");
  d = d.replace(/^\+/, "").replace(/\+/g, "");
  if (d.startsWith("00966")) d = d.slice(5);
  else if (d.startsWith("966")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  if (/^5\d{8}$/.test(d)) return { ok: true, national: "0" + d, e164: "+966" + d };
  return { ok: false, national: "", e164: "" };
}

/** Light cleanup while typing: Western digits, keep a leading +, drop junk. */
export function cleanTyping(raw) {
  const w = toWesternDigits(raw);
  return w.replace(/[^\d+\s-]/g, "");
}

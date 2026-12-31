/* Phone numbers with a country: one rule for the level test and the register form.
 *   Saudi mobile  → sent as 05XXXXXXXX, read by normalizePhone (phone.js) exactly as always
 *   other country → sent as E.164 with the plus: +201012345678
 * The server refuses 00… and a foreign number without its plus, and would store a leading 0 («+4407…») as it is,
 * so both are put right here. No DOM in this file: scripts/phone-intl.test.mjs runs it in Node. */
import { normalizePhone, toWesternDigits } from "./phone.js";

/* Dial code, its regions (the main one first), then the longest mobile number of that code.
 * Source: Google libphonenumber metadata, December 2026 (v9.0.46), all 245 regions. This is enough to read a typed
 * «+code» with no request; the names are in public/data/phone-countries.json, fetched when the list is first opened. */
const TABLE = "1USAGAIASBBBMBSCADMDOGDGUJMKNKYLCMPMSPRSXTCTTVCVGVI10 20EG10 211SS9 212MAEH9 213DZ9 216TN8 218LY9 220GM9 221SN9 222MR8 223ML8 224GN9 225CI10 226BF8 227NE8 228TG8 229BJ10 230MU8 231LR9 232SL8 233GH9 234NG10 235TD8 236CF8 237CM9 238CV7 239ST7 240GQ9 241GA8 242CG9 243CD9 244AO9 245GW9 246IO7 247AC5 248SC7 249SD9 250RW9 251ET9 252SO9 253DJ8 254KE9 255TZ9 256UG9 257BI8 258MZ9 260ZM9 261MG9 262REYT9 263ZW9 264NA9 265MW9 266LS8 267BW8 268SZ8 269KM7 27ZA9 290SHTA5 291ER7 297AW7 298FO6 299GL6 30GR10 31NL11 32BE9 33FR9 34ES9 350GI8 351PT9 352LU9 353IE9 354IS9 355AL9 356MT8 357CY8 358FIAX10 359BG9 36HU9 370LT8 371LV8 372EE8 373MD8 374AM8 375BY9 376AD9 377MC9 378SM8 380UA9 381RS10 382ME8 383XK8 385HR9 386SI8 387BA9 389MK8 39ITVA10 40RO9 41CH9 420CZ9 421SK9 423LI9 43AT13 44GBGGIMJE10 45DK8 46SE9 47NOSJ8 48PL9 49DE11 500FK5 501BZ7 502GT8 503SV8 504HN8 505NI8 506CR8 507PA8 508PM9 509HT8 51PE9 52MX10 53CU8 54AR11 55BR11 56CL9 57CO10 58VE10 590GPBLMF9 591BO8 592GY7 593EC9 594GF9 595PY9 596MQ9 597SR7 598UY8 599CWBQ8 60MY10 61AUCCCX9 62ID12 63PH10 64NZ10 65SG8 66TH9 670TL8 672NF6 673BN7 674NR7 675PG8 676TO7 677SB7 678VU7 679FJ7 680PW7 681WF6 682CK5 683NU7 685WS10 686KI8 687NC6 688TV7 689PF8 690TK7 691FM7 692MH7 7RUKZ10 81JP10 82KR10 84VN9 850KP10 852HK8 853MO8 855KH9 856LA10 86CN11 880BD10 886TW9 90TR10 91IN10 92PK10 93AF9 94LK9 95MM10 960MV7 961LB8 962JO9 963SY9 964IQ10 965KW8 966SA9 967YE9 968OM8 970PS9 971AE9 972IL9 973BH8 974QA8 975BT8 976MN8 977NP10 98IR10 992TJ9 993TM8 994AZ9 995GE9 996KG9 998UZ9";

const BY_DIAL = {};
const BY_ISO = {};
for (const row of TABLE.split(" ")) {
  const [, dial, isos, max] = /^(\d+)([A-Z]+)(\d+)$/.exec(row);
  BY_DIAL[dial] = isos.match(/../g);
  for (const iso of BY_DIAL[dial]) BY_ISO[iso] = { iso, dial, max: Number(max) };
}

/** The first group of the list. It ships with the field, so the list always opens with something. */
export const FIRST = [
  ["SA", "السعودية", "Saudi Arabia", "966", "المملكة العربية السعودية KSA"],
  ["AE", "الإمارات", "United Arab Emirates", "971", "UAE"],
  ["KW", "الكويت", "Kuwait", "965"],
  ["QA", "قطر", "Qatar", "974"],
  ["BH", "البحرين", "Bahrain", "973"],
  ["OM", "عُمان", "Oman", "968"],
  ["YE", "اليمن", "Yemen", "967"],
  ["EG", "مصر", "Egypt", "20"],
  ["JO", "الأردن", "Jordan", "962"],
  ["SD", "السودان", "Sudan", "249"],
];
export const HOME = "SA";
export const COUNTRIES_URL = "/data/phone-countries.json";
export const ERR_INTL = "تأكد من رقمك، ومن رمز الدولة.";
export const ERR_INTL_F = "تأكدي من رقمك، ومن رمز الدولة.";

/* The 0 is part of the number itself, not a prefix used inside the country: Italy, Vatican City, San Marino, and three
 * African countries whose mobile numbers all start with 0 (libphonenumber: no national prefix). Dropping it there
 * would leave a number that cannot be called. */
const KEEPS_ZERO = new Set(["IT", "VA", "SM", "BJ", "CG", "CI"]);

export const isCountry = (iso) => Object.prototype.hasOwnProperty.call(BY_ISO, String(iso || ""));
export const dialOf = (iso) => (isCountry(iso) ? BY_ISO[iso].dial : "");
/** Several countries share a code (+1, +7, +44…): is this the one it stands for? */
export const isMain = (iso) => isCountry(iso) && BY_DIAL[BY_ISO[iso].dial][0] === iso;

/** «+971…», «00971…» → { iso, rest }, as soon as the code itself is complete. A shared code keeps the country already chosen. */
export function splitIntl(raw, current = HOME) {
  const m = /^(?:\+00|\+|00)([1-9]\d*)$/.exec(toWesternDigits(raw).replace(/[^\d+]/g, "").replace(/(?!^)\+/g, ""));
  if (!m) return null;
  for (let n = 1; n <= 3 && n <= m[1].length; n++) {
    const isos = BY_DIAL[m[1].slice(0, n)];
    if (isos) return { iso: isos.includes(current) ? current : isos[0], rest: m[1].slice(n) };
  }
  return null;
}

/**
 * What was typed + the chosen country → { ok, iso, value, e164 }.
 * `value` is what we send and store. Saudi: the same text as before this file existed.
 */
export function readPhone(raw, country = HOME) {
  let iso = isCountry(country) ? country : HOME;
  if (iso === HOME) {
    const sa = normalizePhone(raw);
    if (sa.ok) return { ok: true, iso, value: sa.national, e164: sa.e164 };
  }
  const intl = splitIntl(raw, iso);
  if (intl) iso = intl.iso;
  const no = { ok: false, iso, value: "", e164: "" };
  if (iso === HOME) { // +966 never becomes «international»: it passes the Saudi rule or it is refused
    const sa = normalizePhone(raw);
    return sa.ok ? { ok: true, iso, value: sa.national, e164: sa.e164 } : no;
  }
  if (/\p{L}/u.test(String(raw ?? ""))) return no;
  const { dial, max } = BY_ISO[iso];
  let n = intl ? intl.rest : toWesternDigits(raw).replace(/\D/g, "");
  if (!intl && /^\D*(\+|00)/.test(toWesternDigits(raw))) return no; // + or 00, and a code that does not exist
  if (!intl && n.length > max && n.startsWith(dial)) n = n.slice(dial.length); // the code typed again, without a plus
  if (!KEEPS_ZERO.has(iso)) n = n.replace(/^0/, "");
  const full = dial + n;
  if (n.startsWith("00") || !/^[1-9]\d{7,14}$/.test(full)) return no;
  if (/^5\d{8}$/.test(full)) return no; // the server reads + and nine digits from 5 as a Saudi mobile, and refuses it
  return { ok: true, iso, value: "+" + full, e164: "+" + full };
}

/** One canonical text for a stored or handed-over number (05… or +…), or "" when it is not a number. */
export const canonicalPhone = (raw) => readPhone(raw).value;

/* ---- search ---- */
const fold = (s) => toWesternDigits(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
  .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/[^\p{L}\d+ ]/gu, " ").replace(/\s+/g, " ").trim();

/** Rows whose Arabic name, English name or dial code match, the closest first. Rows: [iso, ar, en, dial, other names?]. */
export function searchCountries(rows, query) {
  const q = fold(query);
  if (!q) return rows;
  if (/^[+\d ]+$/.test(q)) {
    const d = q.replace(/\D/g, "").replace(/^00/, "");
    if (!d) return rows;
    return rows.map((r, i) => [r, i, r[3] === d ? 0 : 1]).filter(([r]) => r[3].startsWith(d))
      .sort((a, b) => a[2] - b[2] || isMain(b[0][0]) - isMain(a[0][0]) || a[1] - b[1]).map(([r]) => r);
  }
  const bare = q.replace(/^ال(?=..)/, "");
  const out = [];
  rows.forEach((r, i) => {
    const names = [r[1], r[2], ...(r[4] ? [r[4]] : [])].map(fold);
    let score = r[4] && names[2].split(" ").includes(q) ? 0 : 9;
    for (const n of names) {
      if (n === q || n.replace(/^ال/, "") === bare) score = Math.min(score, 0);
      else if (n.startsWith(q) || n.replace(/^ال/, "").startsWith(bare)) score = Math.min(score, 1);
      else if ((" " + n).includes(" " + q) || (" " + n).includes(" ال" + bare)) score = Math.min(score, 2);
      else if (n.includes(q)) score = Math.min(score, 3);
    }
    if (q.length === 2 && r[0].toLowerCase() === q) score = Math.min(score, 1);
    if (score < 9) out.push([r, i, score]);
  });
  return out.sort((a, b) => a[2] - b[2] || a[1] - b[1]).map(([r]) => r);
}

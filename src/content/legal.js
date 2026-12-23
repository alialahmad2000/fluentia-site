/**
 * The registered entity behind fluentia.academy — ONE source for every legal
 * page, every footer, and the static /guide pages (scripts/build-guide.mjs).
 *
 * Moyasar activation + Ministry of Commerce e-commerce criteria need the same
 * name, CR and national address on the homepage, /terms, /privacy,
 * /subscription-policy and /complaints. Change a fact here, never inline.
 * Not VAT-registered: there is deliberately no VAT number.
 */
import { CONTACT } from "../lib/contact.js";

export const LEGAL = {
  brandAr: "أكاديمية طلاقة",
  brandEn: "Fluentia Academy",
  nameAr: "معهد الطلاقة والمعرفة",
  nameEn: "attalaqah walmaarifah Institute",
  typeAr: "مؤسسة فردية",
  typeEn: "Sole establishment",
  crLabelAr: "السجل التجاري (الرقم الوطني الموحد)",
  crLabelEn: "Commercial Registration (Unified National Number)",
  cr: "7052299927",
  addressAr:
    "مبنى 3649، شارع عيسى ابن مهنا، الرقم الإضافي 8085، حي المبعوث، المدينة المنورة 42362، المملكة العربية السعودية",
  addressShortAr: "حي المبعوث، المدينة المنورة 42362، المملكة العربية السعودية",
  addressEn:
    "Building 3649, Essa Ibn Muhanna St, Additional No. 8085, Al Mabuth Dist., Madinah 42362, Saudi Arabia",
  shortAddress: "DMPC3649",
  email: "hi@fluentia.academy",
  // The phone is a call line only (WhatsApp number banned 2026-12-21; see src/lib/contact.js).
  phone: CONTACT.phone,
  phoneDisplay: CONTACT.phoneDisplay,
  processorAr: "مُيسر (شركة مُيسر المالية)، المرخّصة من البنك المركزي السعودي",
  processorEn: "Moyasar, licensed by the Saudi Central Bank (SAMA)",
};

/** The one-line legal identity every footer prints. */
export const LEGAL_LINE_AR = `${LEGAL.brandAr} (${LEGAL.brandEn}) · ${LEGAL.nameAr} · ${LEGAL.crLabelAr}: ${LEGAL.cr} · ${LEGAL.addressShortAr}`;
export const LEGAL_LINE_EN = `${LEGAL.brandEn} (${LEGAL.brandAr}) · ${LEGAL.nameEn} · CR (Unified No.): ${LEGAL.cr} · Al Mabuth Dist., Madinah 42362, Saudi Arabia`;

/** The four policy pages, in the order every footer lists them, then the consent choice: public/t/fl-track.js opens the
 *  privacy settings in place on any link that ends in /privacy#cookies; without JavaScript it is the cookies section. */
export const LEGAL_LINKS = [
  { href: "/terms", ar: "الشروط والأحكام", en: "Terms & Conditions" },
  { href: "/privacy", ar: "سياسة الخصوصية", en: "Privacy Policy" },
  { href: "/subscription-policy", ar: "سياسة الاشتراك والإلغاء والاسترداد", en: "Subscription, Cancellation & Refund Policy" },
  { href: "/complaints", ar: "الشكاوى والمقترحات", en: "Complaints & Suggestions" },
  { href: "/privacy#cookies", ar: "إعدادات الخصوصية", en: "Privacy settings" },
];

/** Accepted payment methods, in display order. */
export const PAYMENT_METHODS = ["mada", "Visa", "Mastercard", "Apple Pay"];

/**
 * Dates. Each legal page shows ONE «آخر تحديث» (and /terms + /privacy one
 * effective date). Bump `updated` on the page you edit.
 */
export const LEGAL_DATES = {
  termsEffective: { iso: "2026-03-23", ar: "23 مارس 2026", en: "March 23, 2026" },
  termsUpdated: { iso: "2026-12-17", ar: "17 ديسمبر 2026", en: "December 17, 2026" },
  privacyEffective: { iso: "2026-03-23", ar: "23 مارس 2026", en: "March 23, 2026" },
  privacyUpdated: { iso: "2026-12-24", ar: "24 ديسمبر 2026", en: "December 24, 2026" },
  subscriptionUpdated: { iso: "2026-12-10", ar: "10 ديسمبر 2026", en: "December 10, 2026" },
  complaintsUpdated: { iso: "2026-12-04", ar: "4 ديسمبر 2026", en: "December 4, 2026" },
};

/** Pricing: the «إلغاء بأي وقت» promise links to the policy that backs it. */
export const SUBSCRIPTION_POLICY_PATH = "/subscription-policy";
export const CANCEL_ANYTIME = "إلغاء بأي وقت";
export const AUTO_RENEW_NOTE_AR = "الاشتراك شهري ويتجدد تلقائياً، وتقدر تلغي التجديد بأي وقت.";

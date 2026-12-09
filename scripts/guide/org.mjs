/**
 * The academy as structured data — ONE definition for every page.
 *
 * index.html carries the same Organization block statically (the SPA's pages
 * need it before any script runs); scripts/build-guide.mjs fails the build if
 * the two ever disagree, and the static guide pages embed this object directly.
 *
 * Facts only from docs/seo/FACTS.md. foundingDate 2021 (confirmed by Ali
 * 2026-11-14), no ratings, no student counts.
 */
import { PRICES, fmt } from "../../src/content/prices.js";
import { PRICING } from "../../src/pages/landing-v2/content.js";

export const SITE = "https://fluentia.academy";
export const ORG_ID = `${SITE}/#organization`;
export const WA_NUMBER = "966558669974";
export const WA_DISPLAY = "+966 55 866 9974";
export const EMAIL = "hi@fluentia.academy";
export const PROFILES = [
  { label: "TikTok", handle: "@fluentia_", url: "https://www.tiktok.com/@fluentia_" },
  { label: "Instagram", handle: "@fluentia__", url: "https://www.instagram.com/fluentia__" },
];
/** The iOS app (found in src/pages/cinema-preview/copy.js + src/pages/invite/InvitePage.jsx). */
export const APP_STORE_URL = "https://apps.apple.com/sa/app/fluentia-academy/id6830312311";
/** The founder's own profile (NOT a brand account): Person sameAs only, never Organization. */
export const FOUNDER_X_URL = "https://x.com/qxsali";
export const ALI_ID = `${SITE}/#ali`;

export const DISAMBIGUATION_AR =
  "أكاديمية سعودية لتعليم اللغة الإنجليزية أونلاين للبالغين، موقعها fluentia.academy — ليست مرتبطة بأي جهة أخرى تحمل اسم Fluentia (مثل fluentia.us).";
export const DISAMBIGUATION_EN =
  "A Saudi online English academy for adults at fluentia.academy. Not affiliated with any other organisation named Fluentia (such as fluentia.us).";

export const ORG_LD = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "@id": ORG_ID,
  name: "أكاديمية طلاقة",
  legalName: "معهد الطلاقة والمعرفة",
  alternateName: ["Fluentia Academy", "Fluentia", "طلاقة", "أكاديمية طلاقة للغة الإنجليزية", "Fluentia Academy Saudi"],
  url: `${SITE}/`,
  logo: { "@type": "ImageObject", url: `${SITE}/logo.png`, width: 512, height: 512 },
  image: `${SITE}/og/home-v2.png`,
  description:
    `أكاديمية طلاقة (Fluentia Academy): أكاديمية سعودية لتعليم اللغة الإنجليزية أونلاين للبالغين — حصص مباشرة في مجموعات صغيرة (7 طلاب كحد أقصى) أو تدريب فردي، متابعة يومية، ومنصّة تعلّم من Pre-A1 إلى C1. باقات الحصص المباشرة من ${PRICES.asas} إلى ${fmt(PRICES.fardi_intensive)} ريال شهرياً، والانضمام بطلب لقائمة الانتظار.`,
  disambiguatingDescription: DISAMBIGUATION_AR,
  email: EMAIL,
  telephone: `+${WA_NUMBER}`,
  foundingDate: "2021",
  founder: { "@id": ALI_ID },
  identifier: {
    "@type": "PropertyValue",
    propertyID: "السجل التجاري (الرقم الوطني الموحد)",
    value: "7052299927",
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "مبنى 3649، شارع عيسى ابن مهنا، حي المبعوث",
    addressLocality: "المدينة المنورة",
    postalCode: "42362",
    addressCountry: "SA",
  },
  areaServed: [
    { "@type": "Country", name: "Saudi Arabia" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Kuwait" },
    { "@type": "Country", name: "Qatar" },
    { "@type": "Country", name: "Bahrain" },
    { "@type": "Country", name: "Oman" },
  ],
  knowsLanguage: ["ar", "en"],
  // Phase 3 B (war plan §3.9): the homepage hero line, and the topics the academy teaches (FACTS §00).
  slogan: "انجلش يبيض وجهك",
  knowsAbout: [
    "English as a foreign language for Arabic-speaking adults",
    "تعليم الإنجليزي للكبار",
    "Conversational English",
    "English for work",
    "IELTS preparation",
    "STEP test preparation",
    "CEFR levels Pre-A1 to C1",
    "Live online English classes",
  ],
  sameAs: [...PROFILES.map((p) => p.url), APP_STORE_URL],
  contactPoint: {
    "@type": "ContactPoint",
    telephone: `+${WA_NUMBER}`,
    contactType: "customer service",
    url: `https://wa.me/${WA_NUMBER}`,
    email: EMAIL,
    availableLanguage: ["Arabic", "English"],
    areaServed: "SA",
  },
};

/** The founder. ONE node, `@id` #ali, referenced by the Organization (founder) and by every
 *  article's author. index.html carries the same block statically (build-guide.mjs checks it). */
export const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": ALI_ID,
  name: "Ali Alahmad",
  // No «د.»/"Dr." and no honorificPrefix until Ali confirms the title (SEO/GEO war plan §1, NEEDS-ALI #42).
  alternateName: ["علي الأحمد"],
  jobTitle: "Founder",
  description: "مؤسس أكاديمية طلاقة (Fluentia Academy)، أكاديمية سعودية لتعليم الإنجليزي أونلاين تأسست عام 2021، ويدرّس فيها بنفسه.",
  url: `${SITE}/about#ali`,
  worksFor: { "@id": ORG_ID },
  knowsLanguage: ["ar", "en"],
  sameAs: [FOUNDER_X_URL],
};

/** The packages on sale, read from the homepage's own pricing source so
 *  the guide can never quote a price the homepage does not show. The live-class
 *  packages only: exactly four public packages (Ali 2026-12-10). The self-study
 *  entry tier is `unlisted` and stays out of every list, JSON-LD and llms; its
 *  code and route keep working (hide, don't delete). */
export function packages() {
  const e = PRICING.entryTier;
  const v = PRICING.vipTier;
  const i = PRICING.intensiveTier;
  const list = (xs) => xs.map((x) => (typeof x === "string" ? x : x.text)).join("، ");
  return [
    ...PRICING.tiers.map((t) => ({
      id: t.id,
      name: t.name,
      en: t.id === "asas" ? "Asas — small-group classes" : "Tamayuz — small group + private classes",
      price: t.price,
      from: false,
      desc: `${t.tagline} يشمل: ${list(t.features)}.`,
    })),
    { id: v.id, name: v.name, en: "1-on-1 training", price: v.price, from: false, desc: `${v.tagline} ${v.priceNote} يشمل: ${list(v.features)}.` },
    { id: i.id, name: i.name, en: "Intensive 1-on-1 (12 classes + 8 practice sessions / month)", price: i.price, from: false, desc: `${i.tagline} ${i.priceNote} يشمل: ${list(i.features)}.` },
    ...(e.unlisted ? [] : [{ id: e.id, name: e.name, label: "المنصّة فقط بدون حصص", en: "Self-study (platform only, no live classes)", price: e.price, from: false, desc: `${e.tagline} يشمل: ${list(e.features)}.` }]),
  ];
}

/** Course + Offer per package, for the pricing page. */
export function coursesLd(pageUrl) {
  return packages().map((p) => ({
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${p.name} — أكاديمية طلاقة`,
    alternateName: `${p.en} — Fluentia Academy`,
    description: p.desc,
    provider: { "@id": ORG_ID },
    inLanguage: "ar",
    teaches: "English as a foreign language",
    educationalLevel: "CEFR Pre-A1 → C1",
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "online" },
    offers: {
      "@type": "Offer",
      category: "Subscription",
      priceCurrency: "SAR",
      ...(p.from
        ? { priceSpecification: { "@type": "UnitPriceSpecification", minPrice: p.price, priceCurrency: "SAR", unitText: "MONTH" } }
        : { price: p.price }),
      availability: "https://schema.org/InStock",
      url: pageUrl,
    },
  }));
}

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
import { HOME_PACKAGES } from "../../src/content/homePackages.js";

export const SITE = "https://fluentia.academy";
export const ORG_ID = `${SITE}/#organization`;
export const WA_NUMBER = "966558669974";
export const WA_DISPLAY = "+966 55 866 9974";
export const EMAIL = "hi@fluentia.academy";
export const PROFILES = [
  { label: "TikTok", handle: "@fluentia_", url: "https://www.tiktok.com/@fluentia_" },
  { label: "Instagram", handle: "@fluentia__", url: "https://www.instagram.com/fluentia__" },
];
/** Organization sameAs: the academy's own profiles only (brief 2026-12-17: + LinkedIn company page and Trustpilot page; no personal accounts, no App Store). */
export const SAME_AS = [
  ...PROFILES.map((p) => p.url),
  "https://www.linkedin.com/company/fluentiaacademy",
  "https://www.trustpilot.com/review/fluentia.academy",
];
/** Same WebSite node as index.html's; guide pages embed it too so every page defines the #website they point at. */
export const WEBSITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: SITE,
  name: "أكاديمية طلاقة",
  alternateName: ["Fluentia Academy", "Fluentia"],
  description: "أكاديمية سعودية لتعليم اللغة الإنجليزية أونلاين للبالغين.",
  publisher: { "@id": ORG_ID },
  inLanguage: "ar-SA",
};
export const ALI_ID = `${SITE}/#ali`;

export const DISAMBIGUATION_AR =
  "أكاديمية سعودية لتعليم اللغة الإنجليزية أونلاين للبالغين، موقعها fluentia.academy — ليست مرتبطة بأي جهة أخرى تحمل اسم Fluentia، مثل fluentia.us أو fluentiaacademy.com (نيو دلهي، الهند).";
export const DISAMBIGUATION_EN =
  "A Saudi online English academy for adults at fluentia.academy. Not affiliated with any other organisation named Fluentia, such as fluentia.us or fluentiaacademy.com (New Delhi, India).";

export const ORG_LD = {
  "@context": "https://schema.org",
  "@type": ["EducationalOrganization", "Organization"], // Big update 5b: both types stated (EducationalOrganization is a subtype of Organization)
  "@id": ORG_ID,
  name: "أكاديمية طلاقة",
  legalName: "معهد الطلاقة والمعرفة",
  alternateName: ["Fluentia Academy", "Fluentia", "طلاقة", "أكاديمية طلاقة للغة الإنجليزية", "Fluentia Academy Saudi"],
  url: `${SITE}/`,
  logo: { "@type": "ImageObject", url: `${SITE}/logo.png`, width: 512, height: 512 },
  image: `${SITE}/og/home-v2.png`,
  description:
    `أكاديمية طلاقة (Fluentia Academy): أكاديمية سعودية لتعليم اللغة الإنجليزية أونلاين للبالغين — حصص مباشرة في مجموعات صغيرة (7 طلاب كحد أقصى) أو تدريب فردي، متابعة يومية، ومنصّة تعلّم من Pre-A1 إلى C1. باقات الحصص المباشرة من ${PRICES.asas} إلى ${fmt(PRICES.fardi_intensive)} ريال شهرياً، والاشتراك بالدفع مباشرة.`,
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
  // Ali 2026-12-17: Riyadh first (main market; classes are online, no Riyadh branch — the legal address stays Madinah).
  areaServed: [
    { "@type": "City", name: "Riyadh", containedInPlace: { "@type": "Country", name: "Saudi Arabia" } },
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
  sameAs: SAME_AS, // 2026-12-15: no App Store link (no app claim on the site)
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
  // اسم المؤسس يُكتب دائماً د. علي (Ali 2026-12-10). index.html carries the same block (build-guide.mjs checks it).
  name: "Dr. Ali Alahmad",
  alternateName: ["د. علي الأحمد"],
  jobTitle: "Founder",
  description: "مؤسس أكاديمية طلاقة (Fluentia Academy)، أكاديمية سعودية لتعليم الإنجليزي أونلاين تأسست عام 2021، ويدرّس فيها بنفسه.",
  url: `${SITE}/about#ali`,
  worksFor: { "@id": ORG_ID },
  knowsLanguage: ["ar", "en"],
  // Ali 2026-12-17: no personal accounts anywhere (no sameAs on the founder); academy accounts only, on the Organization.
};

/** The packages on sale, read from the homepage's own pricing source so
 *  the guide can never quote a price the homepage does not show. Exactly four
 *  public packages (Ali 2026-12-10); there is no platform-only tier. */
export function packages() {
  // 2026-12-15 (homepage swap phase 3): names, one-liners and feature rows are the ones the homepage cards show
  // (src/content/homePackages.js), so structured data, llms.txt and the pricing page match the visible page.
  const card = (key, id, en, price) => {
    const c = HOME_PACKAGES[key];
    return { id, name: c.name, en, price, from: false, desc: `${c.desc}. يشمل: ${c.inside.join("، ")}.` };
  };
  const [asas, tamayuz] = PRICING.tiers;
  return [
    card("asas", asas.id, "Asas — small-group classes", asas.price),
    card("tamayuz", tamayuz.id, "Tamayuz — small group + private classes", tamayuz.price),
    card("fardi", PRICING.vipTier.id, "1-on-1 training", PRICING.vipTier.price),
    card("intensive", PRICING.intensiveTier.id, "Intensive 1-on-1 (12 classes + 8 practice sessions / month)", PRICING.intensiveTier.price),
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

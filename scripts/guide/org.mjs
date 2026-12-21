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
// the phone is a CALL line only (CONTACT in src/lib/contact.js); WhatsApp is off site-wide (register-first, phase 3)
import { CONTACT } from "../../src/lib/contact.js";
export const PHONE_E164 = CONTACT.phone;
export const PHONE_DISPLAY = CONTACT.phoneDisplay;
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
  "https://www.youtube.com/@fluentia_sa", // verified 2026-12-19: channel «Fluentia Academy || أكاديمية طلاقة»
];
/** The ONE WebSite node (Google's site-name source). Brand sitelinks run 2026-12-19: it lives on the
 *  homepage only (index.html, inside HOME_JSONLD); every other page points at it by @id. */
export const WEBSITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: "أكاديمية طلاقة",
  alternateName: ["Fluentia Academy", "Fluentia", "طلاقة"],
  url: `${SITE}/`,
  publisher: { "@id": ORG_ID },
  inLanguage: "ar-SA",
};
export const DISAMBIGUATION_AR =
  "أكاديمية سعودية لتعليم اللغة الإنجليزية أونلاين للبالغين، موقعها fluentia.academy — ليست مرتبطة بأي جهة أخرى تحمل اسم Fluentia، مثل fluentia.us أو fluentiaacademy.com (نيو دلهي، الهند) أو fluentlyacadmic.com أو fluentia-academy.com.";
/** Schema-only disambiguation (brand sitelinks run 2026-12-19). DISAMBIGUATION_AR above stays the visible footer note. */
export const ORG_DISAMBIGUATION_AR =
  "أكاديمية سعودية أونلاين لتعليم الإنجليزي للكبار والموظفين، موقعها الرسمي fluentia.academy، وليست مرتبطة بأي معهد آخر يحمل اسماً مشابهاً.";
export const DISAMBIGUATION_EN =
  "A Saudi online English academy for adults at fluentia.academy. Not affiliated with any other organisation named Fluentia, such as fluentia.us, fluentiaacademy.com (New Delhi, India), fluentlyacadmic.com or fluentia-academy.com.";

export const ORG_LD = {
  "@context": "https://schema.org",
  "@type": ["EducationalOrganization", "Organization"], // Big update 5b: both types stated (EducationalOrganization is a subtype of Organization)
  "@id": ORG_ID,
  name: "أكاديمية طلاقة",
  legalName: "معهد الطلاقة والمعرفة",
  alternateName: ["Fluentia Academy", "Fluentia", "طلاقة", "منصة طلاقة", "أكاديمية الطلاقة"], // SEO bundle P1: Arabic searches
  url: `${SITE}/`,
  logo: { "@type": "ImageObject", url: `${SITE}/logo.png`, width: 512, height: 512 },
  image: `${SITE}/og/home-v3.png`,
  description:
    `أكاديمية طلاقة (Fluentia Academy): أكاديمية سعودية لتعليم اللغة الإنجليزية أونلاين للبالغين — حصص مباشرة في مجموعات صغيرة (7 طلاب كحد أقصى) أو تدريب فردي، متابعة يومية، ومنصّة تعلّم من Pre-A1 إلى C1. باقات الحصص المباشرة من ${PRICES.asas} إلى ${fmt(PRICES.fardi_intensive)} ريال شهرياً، والاشتراك بالدفع مباشرة.`,
  disambiguatingDescription: ORG_DISAMBIGUATION_AR,
  email: EMAIL,
  telephone: PHONE_E164,
  foundingDate: "2021",
  identifier: {
    "@type": "PropertyValue",
    propertyID: "السجل التجاري (الرقم الوطني الموحد)",
    value: "7052299927",
  },
  // Brand sitelinks run 2026-12-19: no street address in structured data (country only).
  address: { "@type": "PostalAddress", addressCountry: "SA" },
  // Ali 2026-12-17: Riyadh first (main market; classes are online, no Riyadh branch — the legal address stays Madinah).
  areaServed: [
    { "@type": "City", name: "Riyadh", containedInPlace: { "@type": "Country", name: "Saudi Arabia" } },
    { "@type": "Country", name: "Saudi Arabia" },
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
    telephone: PHONE_E164,
    contactType: "customer service",
    url: "https://fluentia.academy/register",
    email: EMAIL,
    availableLanguage: ["Arabic", "English"],
    areaServed: "SA",
  },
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

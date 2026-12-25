/**
 * The site's main pages, in one order (brand sitelinks run, 2026-12-19). Google builds sitelinks from
 * the pages the site itself links as most important, so the header and every footer link these as
 * plain <a href> (never #anchors). Read by: src/pages/next/Header.jsx (header + phone menu),
 * src/pages/landing-v2/content.js FOOTER.links (V1Footer), src/components/LegalFooter.jsx SiteLinks
 * (about/legal pages, level test, meeting) and scripts/build-guide.mjs (static guide footer).
 */
export const STUDENT_LOGIN = { href: "https://app.fluentia.academy", label: "دخول الطلاب" };

/** Header order. */
export const SITE_NAV = [
  { href: "/prices", label: "الأسعار" },
  { href: "/private", label: "التدريب الفردي" },
  { href: "/business", label: "للشركات" },
  { href: "/level-test", label: "اختبار المستوى" },
  { href: "/stories", label: "قصص طلابنا" },
  { href: "/about", label: "من نحن" },
];

/** Footer: the header pages + five more. */
export const SITE_FOOTER_LINKS = [
  ...SITE_NAV,
  { href: "/step", label: "برنامج ستيب" },
  { href: "/ielts", label: "برنامج آيلتس" },
  { href: "/meeting", label: "اللقاء المبدئي" },
  { href: "/journal", label: "المجلة" },
  { href: "/guide/faq", label: "الأسئلة الشائعة" },
];

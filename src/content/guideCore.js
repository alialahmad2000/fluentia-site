/**
 * The core «دليل طلاقة» pages, in their frontmatter order (section: core, by `order`). Every inner-page
 * footer links them (src/inner-light/shell.js). scripts/build-guide.mjs fails the build if this list and
 * content/guide/*.md drift apart (same paths, same order, same labels as each page's `crumb`).
 */
export const GUIDE_CORE = [
  { href: "/guide/about", label: "عن أكاديمية طلاقة" },
  { href: "/prices", label: "الأسعار والباقات" },
  { href: "/guide/faq", label: "الأسئلة الشائعة" },
  { href: "/guide/how-it-works", label: "كيف تبدأ الدراسة" },
  { href: "/guide/private-training", label: "التدريب الفردي" },
  { href: "/academy", label: "أكاديمية طلاقة" },
  { href: "/riyadh", label: "إنجليزي أونلاين في الرياض" },
  { href: "/adults", label: "الإنجليزي للكبار" },
];

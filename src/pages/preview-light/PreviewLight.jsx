import { useEffect, useState } from "react";
import NextLanding from "../next/NextLanding";
import { TRUSTED_LOGOS } from "../landing-v2/content";
import TOKENS_CSS from "./tokens.css?inline";
import SECTIONS_CSS from "./sections.css?inline";
import { useLightA11y } from "./a11y";
import PreviewPackages from "./sections/PreviewPackages";
import { previewBody } from "./sections/PreviewBody";
import { LIGHT_FAQ } from "../../content/homeFaq.js";
import { WHO_FOR } from "../landing-v2/content";

/**
 * THE HOMEPAGE (since 2026-12-15, homepage swap phase 3; was the private /preview-light, which now 301s to `/`).
 * Kept at this path so the git history of the approved page stays attached. The previous dark page: ./../next/HomeDark.legacy.jsx.
 * (The note below describes the preview era: the noindex/tracking-guard lines no longer apply to `/`.)
 *
 * Same component, same copy, same order as `/` (NextLanding dawn): only the
 * colours change. The root gets `.theme-light` and two stylesheets injected
 * after the homepage's own: tokens.css (the light token set + the existing dark
 * variables re-pointed at it) and sections.css (per-section rules for literal
 * colours). Light-only component variants, if ever needed, live in ./sections/.
 *
 * Private: noindex (PAGE_SEO entry in src/content/seo.js + X-Robots-Tag in
 * public/_headers), prerendered like `/` so the hero paints from the HTML, not in
 * the sitemap, robots.txt, llms.txt or any link. Tracking stays wired but never fires: the guard at the
 * top of index.html turns gtag / ttq / oaiq into "[preview] would fire" logs.
 */
const LIGHT_CSS = TOKENS_CSS + SECTIONS_CSS;

/* Hero (round 2, spec §1). The default is the main headline; `?h=b` is the comparison variant,
 * identical except the headline and the line under it. The old `?h=a` is gone. */
const HERO_BASE = {
  eyebrow: "أكاديمية طلاقة · دورات إنجليزي أونلاين",
  sub: "حصص مباشرة مع مدربين سعوديين، وممارسة للمحادثة مع مرشدين أكاديميين، ومنصة تتمرّن فيها من جوالك بين الحصص.",
  cta: "شوف الباقات",
  link: "اختبر مستواك مجاناً",
  trust: "بدون التزام · يتجدد شهرياً",
  caption: "طلابنا يعملون ويدرسون في:",
};
const HERO_VARIANTS = {
  main: { className: "theme-light hero-main", copy: { ...HERO_BASE, h1: "تكلم إنجليزي بثقة في اجتماعاتك وشغلك", key: "بثقة", line: "" } },
  b: { className: "theme-light hero-b", copy: { ...HERO_BASE, h1: "انجلش يبيض وجهك", key: "يبيض وجهك", line: "في الاجتماع، والمقابلة، والسفر." } },
};
const HERO_DEFAULT = "main";
function heroVariant() {
  try {
    return new URLSearchParams(window.location.search).get("h") === "b" ? "b" : HERO_DEFAULT;
  } catch {
    return HERO_DEFAULT;
  }
}

/* PL1 (decision 6): the platform section's trust strip uses the same single-tone ink marks
 * as the hero (transparent WebP, no plate, no greyscale filter), sized from the hero's
 * optical fit (DawnHero LOGO_FIT h × 0.8) so the five read as one even row. KSU is the
 * clean mark rebuilt from the official SVG (docs/light-preview/assets/ksu-ink.svg). */
const MARQUEE_LOGOS = TRUSTED_LOGOS.items.map((it) => {
  const slug = it.src.replace(/^.*\/(\w+)\.\w+$/, "$1");
  const px = { moi: 40, mc: 30, ksu: 34, moj: 34, kau: 40 }[slug] ?? Math.round(it.h * 0.62);
  return {
    name: it.name,
    src: `/brand/entities/ink/${slug}.webp`,
    srcSet: `/brand/entities/ink/${slug}.webp 1x, /brand/entities/ink/${slug}@2x.webp 2x`,
    px,
  };
});

/* «وش تاخذ في الحالتين» (spec §3): no app claim, the platform on the phone or the computer */
const GET_ITEMS = [
  { k: "حصص مباشرة", t: "مع مدرّبك على Google\u00a0Meet، مو فيديوهات مسجلة." },
  { k: "منصة طلاقة", t: "دروس وتمارين بين الحصص، وتصحيح لنطقك وكتابتك." },
  { k: "المنصة على جوالك", t: "تدخلها من جوالك أو كمبيوترك: الحصص، والواجبات، وتقدّمك." },
  { k: "متابعة مستمرة", t: "مدرّب يتابعك بين الحصص، مو بس وقت الحصة." },
];

/* FAQ (round 2, §5): the seven approved questions live in src/content/homeFaq.js (also the source of the FAQPage JSON-LD). */
const FAQ_ITEMS = LIGHT_FAQ;

/* «هل طلاقة مناسبة لك؟» (spec §10): shorter */
const FIT_DATA = {
  ...WHO_FOR,
  eyebrow: "قبل الاشتراك",
  intro: "عشان تعرف إذا طلاقة تناسبك الحين.",
  notForYou: {
    ...WHO_FOR.notForYou,
    items: ["تبحث عن طريقة مختصرة بدون التزام يومي", "تتوقع تتعلّم الإنجليزي بدون ممارسة منتظمة", "تبحث عن تعلّم مجاني بالكامل"],
  },
};
const FINAL_SUB = "تختار باقتك وتشترك الحين، وبعد الدفع تكمّل بياناتك ويتواصل معك فريقنا عشان نحدد مستواك ونرتب أول حصة.";

export default function PreviewLight() {
  /* The prerendered HTML is the default variant; `?h=` is applied after hydration,
   * so a review link never mismatches the server markup. */
  const [h, setH] = useState(HERO_DEFAULT);
  useEffect(() => setH(heroVariant()), []);
  const v = HERO_VARIANTS[h];
  useLightA11y();
  /* single-tone trust logos for a light ground (public/brand/entities/ink/, made from mono-lg) */
  const heroProps = { logoDir: "ink", logoColor: false, copy: v.copy };
  return (
    <>
      {/* The hero phone is the LCP element and sits ~125 KB into the HTML (after the inline CSS), so
          the parser only reaches it late. Preloading it from the very top of #root starts the fetch
          with the first bytes. Same avif candidates + sizes as the <picture> in DawnHero. */}
      <link rel="preload" as="image" type="image/avif" imageSrcSet="/home/dawn/plan-400.avif 400w, /home/dawn/plan-600.avif 600w" imageSizes="(min-width: 1024px) 272px, 196px" fetchPriority="high" />
      {/* seoPath "/" -> PAGE_SEO["/"] (indexable, canonical https://fluentia.academy/) is emitted by NextLanding's <Seo>. */}
      <NextLanding seoPath="/" dawn themeClass={v.className} themeCss={LIGHT_CSS} heroProps={heroProps} marqueeLogos={MARQUEE_LOGOS} pricingSlot={<PreviewPackages />} getItems={GET_ITEMS} faqItems={FAQ_ITEMS} fitData={FIT_DATA} finalSub={FINAL_SUB}
        bodySlot={({ tier }) => previewBody({ tier, logos: MARQUEE_LOGOS, getItems: GET_ITEMS })} />
    </>
  );
}

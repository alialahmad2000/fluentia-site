import NextLanding from "../next/NextLanding";
import HeroStage from "./HeroStage";
import STAGE_CSS from "./hero-stage.css?inline";
import { HOME_HERO } from "../../content/heroView";
import { TRUSTED_LOGOS } from "../landing-v2/content";
import TOKENS_CSS from "./tokens.css?inline";
import SECTIONS_CSS from "./sections.css?inline";
import { useLightA11y } from "./a11y";
import PreviewPackages from "./sections/PreviewPackages";
import ProgramsBlock from "../../programs-block/ProgramsBlock";
import PROGRAMS_CSS from "../../programs-block/block.css?inline";
import { previewBody } from "./sections/PreviewBody";
import { faqFor, faqAnchor } from "../../content/faq.js";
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
const LIGHT_CSS = TOKENS_CSS + SECTIONS_CSS + PROGRAMS_CSS + (HOME_HERO === "stage" ? STAGE_CSS : "");

/* Hero headline A/B test (docs/homepage-swap/AB-TEST.md, switch: src/content/heroTest.js). Both headlines are rendered;
 * html[data-hero] (set before first paint by the inline script in index.html) picks the visible one by CSS. A = main
 * headline (also what the prerendered HTML, crawlers and no-JS get), B = «انجلش يبيض وجهك». Copy is the approved copy, unchanged. */
const HERO_COPY = {
  eyebrow: "أكاديمية طلاقة · دورات إنجليزي أونلاين",
  sub: "الفهم موجود والكلام ما يطلع؟ حصص مباشرة مع مدربين سعوديين، وممارسة للمحادثة مع مرشدين أكاديميين، ومنصة للتمرين من الجوال بين الحصص.",
  cta: "شوف الباقات",
  link: "اختبر مستواك مجاناً",
  adultsLink: "تعلّم الإنجليزي للكبار أونلاين",
  trust: "اشتراك شهري · تلغي التجديد أي وقت",
  caption: "طلابنا يعملون ويدرسون في:",
  logoNote: "بعض طلابنا يعملون أو يدرسون في هذه الجهات، ولا يعني ذلك وجود شراكة أو اعتماد منها.",
  h1: "تكلم إنجليزي بثقة في اجتماعاتك وشغلك",
  key: "بثقة",
  line: "",
  alt: { h1: "انجلش يبيض وجهك", key: "يبيض وجهك", line: "في الاجتماع، والمقابلة، والسفر." },
};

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

/* FAQ (round 2, §5): the 8 approved questions come from src/content/faq.js (faqFor("home")) (also the source of the FAQPage JSON-LD). */
const FAQ_ITEMS = faqFor("home").map((x) => ({ q: x.q, a: x.a, anchor: faqAnchor(x.id) }));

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
  useLightA11y();
  /* single-tone trust logos for a light ground (public/brand/entities/ink/, made from mono-lg) */
  const heroProps = { logoDir: "ink", logoColor: false, copy: HERO_COPY };
  return (
    <>
      {/* The "phone" hero only (src/content/heroView.js): its screenshot is the LCP element and sits ~125 KB into the
          HTML (after the inline CSS), so the parser reaches it late; the preload starts the fetch with the first bytes.
          Same avif candidates + sizes as the <picture> in DawnHero. */}
      {HOME_HERO === "phone" ? <link rel="preload" as="image" type="image/avif" imageSrcSet="/home/dawn/plan-400.avif 400w, /home/dawn/plan-600.avif 600w" imageSizes="(min-width: 1024px) 272px, 196px" fetchPriority="high" /> : null}
      {/* seoPath "/" -> PAGE_SEO["/"] (indexable, canonical https://fluentia.academy/) is emitted by NextLanding's <Seo>. */}
      <NextLanding seoPath="/" dawn themeClass="theme-light" themeCss={LIGHT_CSS} heroProps={heroProps} heroSlot={HOME_HERO === "stage" ? <HeroStage {...heroProps} /> : null} marqueeLogos={MARQUEE_LOGOS} pricingSlot={<><PreviewPackages /><ProgramsBlock /></>} getItems={GET_ITEMS} faqItems={FAQ_ITEMS} fitData={FIT_DATA} finalSub={FINAL_SUB}
        bodySlot={({ tier }) => previewBody({ tier, logos: MARQUEE_LOGOS, getItems: GET_ITEMS })} />
    </>
  );
}

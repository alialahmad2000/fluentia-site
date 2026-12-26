/**
 * PAGE_SEO — one source of truth for per-route title/description/social tags.
 *
 * Read by TWO consumers, which is the whole point:
 *   1. <Seo path="/x" /> (src/components/Seo.jsx) → react-helmet-async, at runtime.
 *   2. scripts/prerender-meta.mjs → bakes the same tags into a static
 *      dist/<route>.html at build time.
 *
 * (2) exists because this is a client-rendered SPA: WhatsApp, X,
 * LinkedIn and friends do NOT run JavaScript. Without the static copy they see
 * a head with no description at all and invent one from the page source —
 * which is how an HTML comment ended up as the WhatsApp link preview.
 *
 * To add a route: add an entry here, render <Seo path="..." /> in the page,
 * add the path to PRERENDER_ROUTES below, and list it in public/sitemap.xml.
 */

import { JOB_SLUGS, JOB_HEADS } from "../pages/careers/jobSlugs.js";
import { VERB_COUNT } from "./irregularVerbs.js";
import { PRICES, fmt } from "./prices.js";
import { STORIES } from "../data/stories.js";
import { CHECKOUT_OG, CHECKOUT_OG_VERSION } from "./checkoutOg.js";

/** /elite link-preview image version (public/og/elite.png, `npm run og:elite`). */
export const ELITE_OG_VERSION = 1;

export const SITE = "https://fluentia.academy";

/** Absolute, always-present fallbacks (also hard-coded in index.html). */
export const OG_IMAGE = `${SITE}/og/home-v3.png`; // flat (scripts/og/home-v3-og.html); site-wide default since 2026-12-17. home-v2.png stays on the server for old shares

/** hreflang pair for the two careers pages (each page lists both + x-default). */
/** hreflang pair /about <-> /en/about (the English page is built by scripts/build-guide.mjs and lists the same pair). */
const ABOUT_ALTERNATES = [
  { hreflang: "ar-SA", href: `${SITE}/about` },
  { hreflang: "en", href: `${SITE}/en/about` },
  { hreflang: "x-default", href: `${SITE}/about` },
];

const CAREERS_ALTERNATES = [
  { hreflang: "ar-SA", href: `${SITE}/careers` },
  { hreflang: "en", href: `${SITE}/en/careers` },
  { hreflang: "x-default", href: `${SITE}/careers` },
];

/** /careers/<slug> in both languages: one indexable, prerendered page per named job (share image per job). */
const JOB_PAGES = Object.fromEntries(JOB_SLUGS.flatMap((slug) => {
  const [arT, arL, enT, enL] = JOB_HEADS[slug];
  const ar = `${SITE}/careers/${slug}`, en = `${SITE}/en/careers/${slug}`;
  const alternates = [{ hreflang: "ar-SA", href: ar }, { hreflang: "en", href: en }, { hreflang: "x-default", href: ar }];
  return [
    [`/careers/${slug}`, {
      title: `وظيفة ${arT} (عن بُعد)`,
      description: `${arL} عمل عن بُعد بالكامل، دوام كامل أو جزئي. التقديم حوالي 15 دقيقة.`,
      ogTitle: `${arT} — أكاديمية طلاقة`,
      ogImage: `${SITE}/og/careers/${slug}.png?v=1`,
      ogImageAlt: `${arT} — وظيفة عن بُعد في أكاديمية طلاقة`,
      alternates,
    }],
    [`/en/careers/${slug}`, {
      lang: "en",
      title: `${enT} (remote job)`,
      description: `${enL} Fully remote, full-time or part-time. Fluent Arabic required.`,
      ogTitle: `${enT} — Fluentia Academy`,
      ogImage: `${SITE}/og/careers/${slug}-en.png?v=1`,
      ogImageAlt: `${enT} — a remote job at Fluentia Academy`,
      alternates,
    }],
  ];
}));

/**
 * Brand title suffix (Phase C, 2026-12-08). «طلاقة» is a common Arabic word («fluency»), so every
 * <title> ends with the full bilingual name; search engines and AI tools then learn one entity.
 * Titles are written as the TOPIC only; brandTitle() strips any older brand tail
 * («| أكاديمية طلاقة», «| دليل طلاقة», «— Fluentia Academy», …) and appends the suffix once.
 */
export const BRAND_TITLE_SUFFIX = "أكاديمية طلاقة"; // brand sitelinks run 2026-12-19: ONE Arabic brand, « | أكاديمية طلاقة» on every Arabic page
export const BRAND_TITLE_SUFFIX_EN = "Fluentia Academy (أكاديمية طلاقة)";
const BRAND_TAIL = /^(?:.*(?:طلاقة|Fluentia).*)$/i;

/**
 * Short suffix (Phase 3 B, 2026-12-09, war plan §3.7): guide, article and journal titles end
 * «| طلاقة» (brand = "short"); the full bilingual suffix stays on /, /about, /prices, /ai, /press and
 * every other site page. Short mode also strips a full suffix, so it is idempotent.
 */
export const BRAND_TITLE_SHORT = "أكاديمية طلاقة"; // 2026-12-19: «| طلاقة» retired — short mode now ends with the same brand

export function brandTitle(title, lang = "ar", brand = "full") {
  if (brand === "exact") return title.trim(); // only "/" (brand first): no suffix logic
  const suffix = lang === "en" ? BRAND_TITLE_SUFFIX_EN : BRAND_TITLE_SUFFIX;
  if (lang === "en" && title.includes(BRAND_TITLE_SUFFIX_EN)) return title;
  let core = title.trim();
  for (;;) {
    const m = core.match(/^(.*\S)\s+(?:\||—|-|–)\s+([^|—–]+)$/);
    if (!m || m[2].length > 40 || !BRAND_TAIL.test(m[2])) break;
    core = m[1];
  }
  return `${core} | ${suffix}`;
}

export const PAGE_SEO = {
  "/": {
    brand: "exact",
    title: "أكاديمية طلاقة | تعلم الإنجليزي أونلاين للكبار والموظفين",
    description:
      `تعلم الإنجليزي أونلاين للكبار مع مدربين ومدربات سعوديين. قروبات حتى 7 طلاب أو تدريب فردي، ومنصة للتمرّن بين الحصص. من ${PRICES.asas} ريال شهرياً.`,
    ogTitle: "أكاديمية طلاقة | إنجليزي للكبار في السعودية",
    ogDescription:
      `حصص مباشرة مع مدربين سعوديين، وممارسة مع مرشدين أكاديميين، ومنصة تتمرّن فيها من جوالك. باقات شهرية تبدأ من ${PRICES.asas} ريال.`,
    ogImage: `${SITE}/og/home-v3.png`, // flat (scripts/og/home-v3-og.html, npm run og:home:v3); only `/` uses it
    ogImageAlt: "تكلم إنجليزي بثقة في اجتماعاتك وشغلك — أكاديمية طلاقة: مدربين سعوديين وممارسة مع مرشدين أكاديميين",
  },

  "/level-test": {
    title: "اختبار تحديد مستوى إنجليزي مجاني",
    description:
      "اختبار تحديد مستوى اللغة الإنجليزية مجاناً وبدون تسجيل: أسئلة تتكيّف مع إجاباتك في القواعد والمفردات والقراءة والاستماع، ونتيجة فورية على مقياس CEFR من ما قبل A1 إلى C1 مع تفصيل مهاراتك.",
    ogDescription:
      "قرابة 15 دقيقة، أسئلة تتكيّف مع إجاباتك، ونتيجة فورية على مقياس CEFR توضّح نقطة البداية.",
    ogImage: `${SITE}/og/level-test-v2.png`, // flat (scripts/og/level-test-og.html)
    ogImageAlt: "اختبار تحديد مستوى اللغة الإنجليزية مجاناً من طلاقة",
  },
  "/level-test-v1": {
    title: "اختبار تحديد المستوى (النسخة السابقة) | أكاديمية طلاقة",
    description: "النسخة السابقة من اختبار تحديد المستوى، محفوظة للمقارنة.",
    noindex: true,
  },

  // «مستشار طلاقة» — the AI admissions chat that was /start until 2026-12-04, frozen. noindex.
  "/start-v1": {
    title: "مستشار طلاقة (النسخة السابقة) | أكاديمية طلاقة",
    description: "النسخة السابقة من صفحة البداية «مستشار طلاقة»، محفوظة للمقارنة.",
    noindex: true,
  },

  // The form /start used to be. Reachable from the chat's footer only: noindex, not in the sitemap.
  "/start/form": {
    title: "نموذج التسجيل | أكاديمية طلاقة",
    description:
      "سجّل اهتمامك ونتواصل معك خلال 24 ساعة ونرشّح لك المسار المناسب.",
    noindex: true,
  },

  "/partners": {
    title: "برنامج شركاء طلاقة: اربح بترشيح طلاب",
    description:
      "انضم لبرنامج شركاء أكاديمية طلاقة: رشّح طلاباً للإنجليزي واربح عمولة على كل اشتراك. رابط إحالة خاص، تتبّع شفّاف، ودفعات منتظمة.",
    ogTitle: "برنامج شركاء طلاقة — اربح بترشيح طلاب الإنجليزي",
    ogDescription: "رشّح طلاباً للإنجليزي واربح عمولة على كل اشتراك. رابط إحالة خاص وتتبّع شفّاف.",
  },

  "/partners/terms": {
    title: "شروط برنامج شركاء طلاقة | أكاديمية طلاقة",
    description:
      "شروط وأحكام برنامج شركاء أكاديمية طلاقة — كيف تُحتسب العمولة، متى تُصرف الدفعات، وما الذي يُلغي الإحالة.",
    ogTitle: "شروط برنامج شركاء طلاقة",
    ogDescription: "كيف تُحتسب العمولة، متى تُصرف الدفعات، وما الذي يُلغي الإحالة.",
  },

  "/about": {
    title: "من نحن: ما هي أكاديمية طلاقة وكيف تعمل",
    description:
      "أكاديمية طلاقة (Fluentia Academy) أكاديمية سعودية أونلاين لتعليم الإنجليزي للموظفين والكبار، تأسست 2021، ومدربوها سعوديون. حصص مباشرة، مجموعات حتى 7 طلاب، ومقرها المدينة المنورة.",
    ogTitle: "من نحن | أكاديمية طلاقة Fluentia Academy",
    ogDescription: "أكاديمية سعودية أونلاين لتعليم الإنجليزي للكبار، تأسست 2021.",
    alternates: ABOUT_ALTERNATES,
  },

  "/articles": {
    title: "مقالات تعلّم الإنجليزي للكبار",
    description:
      "مقالات صريحة عن تعلّم الإنجليزي للكبار: لماذا تتعثّر المحاولات، كيف تكسر الحاجز، والطريقة العلمية للوصول إلى الطلاقة.",
    ogTitle: "مقالات طلاقة — تعلّم الإنجليزي للكبار",
    ogDescription:
      "مقالات صريحة عن تعلّم الإنجليزي للكبار وكسر الحاجز والطريقة العلمية للوصول إلى الطلاقة.",
  },

  "/work-english": {
    title: "الإنجليزي للعمل: مصطلحات كل مجال مترجمة",
    description:
      "مصطلحات العمل بالإنجليزي مع الترجمة لكل مجال: الطب والتمريض والصيدلة والمحاسبة والبنوك والهندسة وتقنية المعلومات والتسويق والموارد البشرية — مع أمثلة وجمل جاهزة.",
    ogTitle: "الإنجليزي للعمل — مصطلحات كل مجال بالإنجليزي",
    ogDescription: "قوائم مصطلحات مترجمة لكل مجال عمل، مع أمثلة وجمل جاهزة وأخطاء شائعة. قابلة للطباعة.",
  },

  "/privacy": {
    title: "سياسة الخصوصية | أكاديمية طلاقة",
    description:
      "سياسة الخصوصية لأكاديمية طلاقة — كيف نجمع بياناتك، نستخدمها، ونحميها. متوافقة مع نظام حماية البيانات الشخصية السعودي (PDPL).",
    ogTitle: "سياسة الخصوصية | أكاديمية طلاقة",
  },

  // 2026-12-06: the private lane's initial meeting explained (MeetingExplainer). No booking on the page.
  "/meeting": {
    title: "اللقاء المبدئي للتدريب الفردي",
    description:
      "قبل التدريب الفردي في أكاديمية طلاقة: لقاء أونلاين 15 إلى 20 دقيقة مع د. علي على Google Meet يحدد خطتك. رسوم اللقاء المبدئي 53 ريال تُخصم من أول شهر عند اشتراكك، ونحن نحدد موعد اللقاء حسب الأوقات اللي تناسبك.",
    ogDescription: "لقاء 15 إلى 20 دقيقة مع د. علي يحدد خطة تدريبك الفردي. 53 ريال تُخصم من أول شهر عند اشتراكك.",
  },
  // 2026-12-09 (Sprint 100K P5; P9 2026-12-10: no fixed start dates): group seats (live) and the executive / Teams program.
  "/waves": {
    title: "القروبات الجماعية: المقاعد المتبقية والباقات",
    description:
      `القروب يبدأ أول ما يكتمل في أكاديمية طلاقة: قروبات إنجليزي مباشرة بعد الساعة 8 مساءً. باقة أساس ${PRICES.asas} ريال وتميّز ${fmt(PRICES.tamayuz)} ريال شهرياً، والمقاعد المتبقية تظهر من نظام الحجز مباشرة.`,
    ogDescription: `القروب يبدأ أول ما يكتمل، حصص بعد الساعة 8 مساءً، وأساس ${PRICES.asas} وتميّز ${fmt(PRICES.tamayuz)} ريال شهرياً.`,
  },
  "/register": {
    title: "سجّل اهتمامك | أكاديمية طلاقة",
    description:
      "اترك اسمك ورقم جوالك واختر الباقة والهدف، وبنتواصل معك خلال 24 ساعة ونساعدك تختار الباقة المناسبة.",
    ogDescription: "اترك بياناتك وبنتواصل معك خلال 24 ساعة.",
  },
  "/executive": {
    title: "الإنجليزية لبيئة العمل للتنفيذيين: 30 يوماً",
    description:
      "برنامج فردي مدته 30 يوماً بجلسة خاصة كل يوم ومرشد أكاديمي ومنهج مخصص من تشخيص مستواك: اجتماعات وإيميلات وعروض وتفاوض بالإنجليزية. الرسوم عند الطلب، وللشركات عرض حسب عدد الموظفين بفاتورة باسم الشركة.",
    ogDescription: "30 يوماً، جلسة خاصة كل يوم، ومنهج لمجال عملك. وللشركات عرض حسب عدد الموظفين.",
  },
  // The TikTok campaign page that was /join until 2026-12-04, frozen: noindex, not in the sitemap.
  "/join-v1": {
    title: "ابدأ رحلتك مع الإنجليزي (النسخة السابقة) | أكاديمية طلاقة",
    description: "النسخة السابقة من صفحة الحملة، محفوظة للمقارنة.",
    noindex: true,
  },

  // The cinematic homepage candidate (src/pages/cinema-preview/). Prerendered so the
  // hero poster is in the HTML (LCP), noindex until it replaces `/`. Not in the sitemap.
  "/preview": {
    title: "معاينة: الصفحة الرئيسية الجديدة | أكاديمية طلاقة",
    description:
      "حصص مباشرة مع مدرّب يسمعك ويصحّح لك، وتمرين يومي على المنصّة، ومرشد أكاديمي يتابعك. سجّل اهتمامك ونتواصل معك خلال 24 ساعة.",
    noindex: true,
  },

  // The dark «الفجر» homepage (src/pages/next/HomeDark.legacy.jsx), the rollback target since the light page became `/`
  // (2026-12-15). Prerendered so it paints like the original; noindex, nofollow, unlinked, never in the sitemap.
  // (/preview-light now 301s to `/`; its entry was removed with the swap.)
  "/home-dark": {
    title: "الصفحة الرئيسية الداكنة | أكاديمية طلاقة",
    description: "النسخة الداكنة السابقة من الصفحة الرئيسية لأكاديمية طلاقة، محفوظة للرجوع إليها.",
    noindex: true,
  },

  // Public careers page (admissions/sales + trainers). Indexable, in the sitemap.
  "/careers": {
    title: "وظائف أونلاين: انضم لفريق طلاقة",
    description:
      "وظائف عن بُعد في أكاديمية طلاقة، ومنها مستشارو القبول ومدرّبو اللغة الإنجليزية. شوف المفتوح الآن، وقدّم من الصفحة نفسها مع مساعد توظيف.",
    ogTitle: "انضم لفريق طلاقة",
    // Hiring share card (scripts/og/careers-og.html → npm run og:careers).
    // Bump ?v= whenever the image changes — WhatsApp caches previews per URL.
    ogImage: `${SITE}/og/careers.png?v=4`,
    ogImageAlt: "انضم لفريق طلاقة — وظائف عن بُعد وطريقة التقديم",
    alternates: CAREERS_ALTERNATES,
  },

  // English careers page (2026-11-17) — same page in English, LTR. Indexable, in the sitemap.
  // lang "en" → the prerender writes <html lang="en" dir="ltr"> and og:locale en_US.
  "/en/careers": {
    lang: "en",
    title: "Remote jobs: join the Fluentia team",
    description:
      "Remote jobs at Fluentia Academy, including admissions advisors and English trainers. See what is open and apply on the page with our hiring assistant.",
    ogTitle: "Join the Fluentia team",
    // scripts/og/careers-og-en.html → npm run og:careers:en. Bump ?v= when the image changes.
    ogImage: `${SITE}/og/careers-en.png?v=4`,
    ogImageAlt: "Join the Fluentia team — remote roles and how to apply",
    alternates: CAREERS_ALTERNATES,
  },

  ...JOB_PAGES,

  // The self-study STEP program (src/pages/programs). Price never here: it follows the sale switch.
  "/step": {
    title: "برنامج ستيب: من التأسيس إلى الاختبار | أكاديمية طلاقة",
    description:
      "برنامج دراسة ذاتية لاختبار STEP على 12 أسبوع: دروس قصيرة بالعربي، وأسئلة على نمط ستيب مشروحة سؤال سؤال، و3 اختبارات تجريبية. التجربة بدون تسجيل.",
    ogTitle: "ستيب، من التأسيس إلى الاختبار",
    ogImage: `${SITE}/og/step-v1.png`, // flat, with the program's real screen (scripts/og/step-og.html, npm run og:step)
    ogImageAlt: "برنامج ستيب من التأسيس إلى الاختبار من أكاديمية طلاقة، ومعه شاشة سؤال من البرنامج",
  },
  // The self-study IELTS program (Academic and General Training). «على نمط آيلتس», never official.
  "/ielts": {
    title: "برنامج آيلتس: من التأسيس إلى المحاكاة | أكاديمية طلاقة",
    description:
      "برنامج دراسة ذاتية لاختبار IELTS بنوعيه على 12 أسبوع: 70 درس قصير بالعربي، وتدريب على نمط آيلتس في الأقسام الأربعة، و6 اختبارات تجريبية. التجربة بدون تسجيل.",
    ogTitle: "آيلتس، من التأسيس إلى المحاكاة",
    ogImage: `${SITE}/og/ielts-v1.png`, // flat, with the program's real screen (scripts/og/ielts-og.html, npm run og:ielts)
    ogImageAlt: "برنامج آيلتس من التأسيس إلى المحاكاة من أكاديمية طلاقة، ومعه شاشة سؤال من البرنامج",
  },

  // The 1:1 programmes (التدريب الفردي + المكثّف). Indexable, in the sitemap;
  // paid ads point here too.
  "/private": {
    title: "تدريب إنجليزي فردي أونلاين مع مدرب سعودي | أكاديمية طلاقة",
    description:
      `تدريب إنجليزي فردي أونلاين بـ${fmt(PRICES.fardi)} ريال شهرياً، والمكثّف بـ${fmt(PRICES.fardi_intensive)}: مدربون ومدربات سعوديون يشرحون بالعربي، ومرشد أكاديمي ومنهج لمجالك.`,
    ogTitle: "التدريب الفردي | برنامج إنجليزي مبني عليك",
    ogImage: `${SITE}/og/private-v1.png`, // flat (scripts/og/private-og.html, npm run og:private)
    ogImageAlt: "مدرب إنجليزي خاص للموظفين، تدريب فردي أونلاين من أكاديمية طلاقة، يدرّبك على مواقف شغلك",
  },

  // Student stories — short vertical videos, in the students' own words.
  // «مجلة طلاقة» — long-form, art-directed articles (src/content/journal/).
  "/journal": {
    title: "مجلة طلاقة: الإنجليزي كما يعيشه الموظف",
    description:
      "مجلة طلاقة: مقالات مطوّلة بالعامية السعودية عن الإنجليزي في بيئة العمل — الاجتماعات، والخوف من الغلط، واللكنة، والترجمة الحرفية — مبنية على أبحاث حقيقية وخطوات عملية.",
    ogTitle: "مجلة طلاقة | الإنجليزي كما يعيشه الموظف",
    ogImage: `${SITE}/og/journal/gallery/index.jpg`,
    ogImageAlt: "مجلة طلاقة",
  },

  // 2026-12-17: /stories is indexable (it was noindex while it held a single story). It now also shows the
  // three written student testimonials from the homepage, so it is the one page with every student voice.
  "/stories": {
    title: "قصص طلابنا: تجارب حقيقية مع الإنجليزي",
    description:
      "شاهد تجارب طلاب أكاديمية طلاقة بكلامهم: كيف بنينا لكل طالب منهج إنجليزي يخص مجاله وشغله، ووش تغيّر معه بعد التدريب.",
    ogTitle: "قصص طلابنا | تجارب حقيقية من طلاب طلاقة",
  },

  // Rollback copies of the pre-launch pages (2026-09-27: /next became / and
  // /join). Prerendered so they paint like the originals, noindex, unlinked,
  // absent from the sitemap. Switch back in src/App.jsx (HOME_VARIANT / JOIN_VARIANT).
  // The homepage before «الفجر» (2026-11-14), frozen: noindex, not in the sitemap.
  "/home-v1": {
    title: "الصفحة الرئيسية السابقة | أكاديمية طلاقة",
    description: "النسخة السابقة من الصفحة الرئيسية لأكاديمية طلاقة، محفوظة للمقارنة.",
    noindex: true,
  },
  "/classic": {
    title: "أكاديمية طلاقة | دورات إنجليزي أونلاين مع مدربين ومدربات سعوديين",
    description:
      `دورات إنجليزي أونلاين للكبار في السعودية مع مدربين ومدربات سعوديين: مجموعات صغيرة (7 طلاب) أو حصص فردية ومتابعة يومية. الحصص المباشرة من ${PRICES.asas} إلى ${fmt(PRICES.fardi_intensive)} ريال شهرياً.`,
    noindex: true,
  },
  "/join-classic": {
    title: "ابدأ رحلتك مع الإنجليزي | أكاديمية طلاقة",
    description:
      "مجموعات صغيرة، حصص مباشرة، ومنصّة تتدرب عليها كل يوم. سجّل بياناتك ونتواصل معك خلال 24 ساعة، بدون أي التزام.",
    noindex: true,
  },

  // «الصعود» — scroll-driven mountain ascent preview. Prerendered (the hero is
  // in the first paint) but noindex, unlinked, and absent from the sitemap.
  "/ascent": {
    title: "أكاديمية طلاقة | دورات إنجليزي أونلاين مع مدربين ومدربات سعوديين",
    description:
      `دورات إنجليزي أونلاين للكبار في السعودية مع مدربين ومدربات سعوديين: مجموعات صغيرة (7 طلاب) أو حصص فردية ومتابعة يومية. الحصص المباشرة من ${PRICES.asas} إلى ${fmt(PRICES.fardi_intensive)} ريال شهرياً.`,
    noindex: true,
  },

  // «رحلة صوتك» landing preview. Prerendered (the hero headline is in the first
  // paint) but noindex, unlinked, and deliberately absent from the sitemap.
  // It carries the homepage's own title and description.
  "/journey": {
    title: "أكاديمية طلاقة | دورات إنجليزي أونلاين مع مدربين ومدربات سعوديين",
    description:
      `دورات إنجليزي أونلاين للكبار في السعودية مع مدربين ومدربات سعوديين: مجموعات صغيرة (7 طلاب) أو حصص فردية ومتابعة يومية. الحصص المباشرة من ${PRICES.asas} إلى ${fmt(PRICES.fardi_intensive)} ريال شهرياً.`,
    noindex: true,
  },

  // «الأفعال الشاذة» — the free public irregular-verbs tool. Indexable, in the
  // sitemap; carries its own share image (public/og/verbs.png). The count is
  // read from the data so the snippet can never disagree with the table.
  "/verbs": {
    title: "جدول الأفعال الشاذة في الإنجليزية مع النطق",
    description:
      `جدول الأفعال الشاذة في اللغة الإنجليزية: تصريف الأفعال الثلاثة لـ ${VERB_COUNT} فعلاً مع المعنى بالعربي والنطق والأمثلة، وتدريب مجاني بالبطاقات والاختبار.`,
    ogTitle: "الأفعال الشاذة في اللغة الإنجليزية — مع النطق والتدريب",
    ogDescription:
      `${VERB_COUNT} فعلاً شاذاً بتصريفاتها الثلاثة ومعناها بالعربي ونطقها، مع بطاقات حفظ واختبار سريع. مجاناً وبدون تسجيل.`,
    ogImage: `${SITE}/og/verbs.png`,
    ogImageAlt: "جدول الأفعال الشاذة في اللغة الإنجليزية — أكاديمية طلاقة",
  },

  "/terms": {
    title: "الشروط والأحكام | أكاديمية طلاقة",
    description:
      "الشروط والأحكام لأكاديمية طلاقة (معهد الطلاقة والمعرفة، السجل التجاري 7052299927): الاشتراك الشهري والتجديد التلقائي، الدفع عبر مُيسر، الملكية الفكرية، إنهاء الخدمة.",
    ogTitle: "الشروط والأحكام | أكاديمية طلاقة",
  },
  "/subscription-policy": {
    title: "سياسة الاشتراك والإلغاء والاسترداد",
    description:
      "اشتراك شهري يُدفع مقدماً ويتجدد تلقائياً كل شهر بنفس المبلغ، تلغيه بأي وقت بدون رسوم ويستمر وصولك لين نهاية الفترة المدفوعة. المبالغ المدفوعة غير قابلة للاسترداد. فشل الدفع، تغيير الباقة، ووسائل الدفع: مدى، Visa، Mastercard، Apple Pay عبر مُيسر.",
    ogTitle: "سياسة الاشتراك والإلغاء والاسترداد | أكاديمية طلاقة",
  },
  // 2026-12-10 direct checkout (S3): per-package link previews. noindex, not in the sitemap. The og image is
  // public/og/checkout-<pkg>.png, generated by `npm run og:checkout` (price read from billing at that moment).
  // 2026-12-22 (Ali): the private packages have no seat counter, so they never say «احجز مقعدك»; they say «ابدأ».
  ...Object.fromEntries(Object.entries(CHECKOUT_OG).map(([slug, o]) => [slug, o, slug === "private" || slug === "intensive" ? `ابدأ ${o.name}` : `احجز مقعدك في ${o.name}`]).map(([slug, o, head]) => [`/checkout/${slug}`, {
    title: `${head} | أكاديمية طلاقة`,
    description: `${o.value}. ادفع بأبل باي أو مدى`,
    ogTitle: `${head} | أكاديمية طلاقة`,
    ogDescription: `${o.value}. ادفع بأبل باي أو مدى`,
    ogImage: `${SITE}/og/checkout-${slug}.png?v=${CHECKOUT_OG_VERSION}`,
    ogImageAlt: `${head}، اشتراك شهري من أكاديمية طلاقة`,
    noindex: true,
  }])),
  // 2026-12-10 top tiers (/elite): «الطلاقة الكاملة» + «برنامج النخبة». Indexable + in the sitemap, never advertised.
  // og image = public/og/elite.png, generated by `npm run og:elite` (prices read from the price table at that moment);
  // bump ELITE_OG_VERSION after regenerating (WhatsApp caches a preview per image URL).
  "/elite": {
    title: "برنامج النخبة والطلاقة الكاملة",
    description:
      "أقوى برنامجين في أكاديمية طلاقة: حصة فردية كل يوم، ومنهج مفصّل على شغلك، ود. علي يصمم خطتك ويتابعك بنفسه. مقعد واحد كل شهر في النخبة، ومقعد واحد كل ربع سنة في الطلاقة الكاملة.",
    ogTitle: "برنامج النخبة والطلاقة الكاملة | أكاديمية طلاقة",
    ogDescription:
      "حصة فردية كل يوم، ومنهج على شغلك، ود. علي يتابعك بنفسه. مقعد واحد في كل برنامج.",
    ogImage: `${SITE}/og/elite.png?v=${ELITE_OG_VERSION}`,
    ogImageAlt: "برنامج النخبة والطلاقة الكاملة من أكاديمية طلاقة، مقعد واحد في كل برنامج",
  },
  "/complaints": {
    title: "سياسة الشكاوى والمقترحات | أكاديمية طلاقة",
    description:
      "قدّم شكوى أو اقتراح لأكاديمية طلاقة عبر البريد أو الاتصال. تأكيد الاستلام خلال يوم عمل، والمعالجة خلال 5 أيام عمل، مع حق التصعيد لوزارة التجارة عبر «بلاغ تجاري» أو 1900.",
    ogTitle: "سياسة الشكاوى والمقترحات | أكاديمية طلاقة",
  },
};

/**
 * 2026-12-15 (homepage swap, phase 2): the waiting-list application was removed from the site. /join, /apply and
 * /start now 301 to /#packages, so their SEO entries are parked here (not in PAGE_SEO, so nothing prerenders them
 * and they are not in the sitemap). To bring the application back, spread this object back into PAGE_SEO
 * (see WAITLIST_LIVE in src/App.jsx).
 */
export const WAITLIST_LEGACY_SEO = {
  // «انضم لقائمة الانتظار» — the application (pages/apply/JoinApply). /join is the
  // canonical page and the only one in the sitemap; /start (Google Ads, TikTok bio)
  // and /apply render the same page and point their canonical at /join.
  "/start": {
    title: "انضم لقائمة الانتظار",
    description:
      "قدّم على قائمة انتظار أكاديمية طلاقة في 5 دقائق: أسئلة قصيرة واختبار مستوى سريع، وبعدها نحجز لك مقعد في قروب يناسب مستواك ووقتك، أو تاخذ رقمك الحقيقي في القائمة. حصص إنجليزي مباشرة أونلاين مع مدربين ومدربات سعوديين.",
    ogDescription: "أسئلة قصيرة واختبار مستوى سريع، وبعدها مقعد في قروب يناسبك أو رقمك الحقيقي في القائمة.",
    canonical: "/join",
  },
  "/apply": {
    title: "انضم لقائمة الانتظار",
    description:
      "قدّم على قائمة انتظار أكاديمية طلاقة في 5 دقائق: أسئلة قصيرة واختبار مستوى سريع، وبعدها نحجز لك مقعد في قروب يناسب مستواك ووقتك، أو تاخذ رقمك الحقيقي في القائمة. حصص إنجليزي مباشرة أونلاين مع مدربين ومدربات سعوديين.",
    ogDescription: "أسئلة قصيرة واختبار مستوى سريع، وبعدها مقعد في قروب يناسبك أو رقمك الحقيقي في القائمة.",
    canonical: "/join",
  },

  "/join": {
    title: "انضم لقائمة الانتظار",
    description:
      "قدّم على قائمة انتظار أكاديمية طلاقة في 5 دقائق: أسئلة قصيرة واختبار مستوى سريع، وبعدها نحجز لك مقعد في قروب يناسب مستواك ووقتك، أو تاخذ رقمك الحقيقي في القائمة. حصص إنجليزي مباشرة أونلاين مع مدربين ومدربات سعوديين.",
    ogDescription: "أسئلة قصيرة واختبار مستوى سريع، وبعدها مقعد في قروب يناسبك أو رقمك الحقيقي في القائمة.",
  },
};

/**
 * Routes that get their own static HTML file at build time.
 * Anything not listed still works — it falls through to dist/index.html, which
 * carries the homepage block (a correct brand preview, never a stray comment).
 * Article routes are appended automatically by the prerender script.
 */
export const PRERENDER_ROUTES = Object.keys(PAGE_SEO);

/** Fill the optional fields so both consumers emit an identical tag set. */
export function resolveSeo(path) {
  const raw = PAGE_SEO[path];
  if (!raw) return null;
  return normalizeSeo({ ...raw, path });
}

export function normalizeSeo(entry) {
  const ogTitle = entry.ogTitle || entry.title;
  const ogDescription = entry.ogDescription || entry.description;
  return {
    path: entry.path,
    // `canonical`: a route that renders the same page as another names it here
    // (/start and /apply → /join), so search engines index one URL.
    url: `${SITE}${(entry.canonical || entry.path) === "/" ? "/" : entry.canonical || entry.path}`,
    title: brandTitle(entry.title, entry.lang || "ar", entry.brand),
    description: entry.description,
    ogType: entry.ogType || "website",
    ogTitle,
    ogDescription,
    twTitle: entry.twTitle || ogTitle,
    twDescription: entry.twDescription || ogDescription,
    keywords: entry.keywords || null,
    noindex: entry.noindex === true,
    ogImage: entry.ogImage || null,
    ogImageAlt: entry.ogImageAlt || null,
    lang: entry.lang || "ar",
    alternates: entry.alternates || null,
    // kept so a second normalizeSeo() pass (<Seo entry>) yields the same title
    brand: entry.brand || null,
  };
}

/** A work-English glossary page (data lives in content/work-english/<slug>.js). */
export function workPageSeo(page) {
  return normalizeSeo({
    path: `/work-english/${page.slug}`,
    title: `${page.title} | أكاديمية طلاقة`,
    description: page.description,
    ogType: "article",
    ogTitle: page.h1,
    ogDescription: page.description,
    keywords: page.keywords?.length ? page.keywords.join(", ") : null,
  });
}

/** One student story, /stories/<slug> (content/stories/<slug>.md). */
export function storySeo(story) {
  const who = story.job || story.kindLabel;
  return normalizeSeo({
    path: `/stories/${story.slug}`,
    title: `قصة ${story.name}: ${story.headline} | أكاديمية طلاقة`,
    brand: "short",
    description: `قصة ${story.name}، ${who}، مع أكاديمية طلاقة: ${story.headline}.${story.excerpt ? ` ${story.excerpt}` : ""}`,
    ogType: "article",
    ogTitle: `قصة ${story.name}: ${story.headline}`,
  });
}

/** Build a normalized entry for an article (data lives in content/articles.js). */
export function articleSeo(article) {
  return normalizeSeo({
    path: `/articles/${article.slug}`,
    title: `${article.seoTitle || article.title} | أكاديمية طلاقة`,
    brand: "short",
    description: article.description,
    ogType: "article",
    ogTitle: article.seoTitle || article.title,
    ogDescription: article.description,
    keywords: article.keywords?.length ? article.keywords.join(", ") : null,
  });
}

/** A «مجلة طلاقة» article (data lives in src/content/journal/<slug>.js). */
export function journalSeo(article) {
  return normalizeSeo({
    path: `/journal/${article.slug}`,
    title: `${article.title} | مجلة طلاقة`,
    brand: "short",
    description: article.description,
    ogType: "article",
    ogTitle: article.title,
    ogDescription: article.description,
    ogImage: `${SITE}/og/journal/gallery/${article.slug}.jpg`,
    ogImageAlt: article.title,
  });
}

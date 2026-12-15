/**
 * The only copy /next adds. Everything else on the page is imported from the
 * homepage's own content (landing-v2/content.js) or rendered by its components.
 *
 * CTA_LABEL is the one label for the primary action on the public site
 * (2026-12-15: «شوف الباقات», it was «انضم لقائمة الانتظار» before the waiting list
 * was removed): every one leads to the packages. The frozen /join-v1 campaign shares it.
 */
export const CTA_LABEL = "شوف الباقات";

// `mbreak`: on a phone each line breaks after that many words. Fixed breaks, so
// the layout never depends on which font has loaded (no re-wrap, no shift).
/** The homepage's last call (join system): what the application is, in one line. */
export const FINAL_SUB_HOME = "تختار باقتك وتشترك الحين، وبعد الدفع تكمّل بياناتك ويتواصل معك فريقنا لتسكينك على مستواك ووقتك.";

export const HERO_LINES = [
  { text: "نُزيل ما يمنعك", tone: "cream", mbreak: 2 },
  { text: "من امتلاك الإنجليزية", tone: "ice", mbreak: 2 },
];
// The homepage's phone headline: three lines, the first held whole (it fits at 360 px).
export const HERO_LINES_HOME = [
  { text: "نُزيل ما يمنعك", tone: "cream" },
  { text: "من امتلاك الإنجليزية", tone: "ice", mbreak: 2 },
];
export const SEE_INSIDE = "شاهد المنصة من الداخل";

// The quiet line under the hero's call (2026-11-12): what the call costs — nothing.
export const HERO_TRUST = "بدون التزام · دفع شهري";
// The descriptive line under the H1 (SEO/GEO phase 3 B, docs/seo/FACTS.md §00): says what the
// academy IS in plain words, so the poetic H1 is never the only heading text a crawler reads.
export const HERO_DESCRIPTOR = "أكاديمية طلاقة: دورات إنجليزي أونلاين مع مدربين ومدربات سعوديين للموظفين والكبار";

export const TITLES = {
  pains: [
    { text: "العائق", tone: "cream" },
    { text: "ليس أنت", tone: "ice" },
  ],
  how: [
    { text: "كيف", tone: "cream" },
    { text: "نُزيله", tone: "sky" },
  ],
  stats: [
    { text: "الأرقام", tone: "cream" },
    { text: "كما هي", tone: "gold" },
  ],
  between: [
    { text: "بين", tone: "cream" },
    { text: "الحصص", tone: "sky" },
  ],
  pricing: [
    { text: "اختر", tone: "cream" },
    { text: "مسارك", tone: "gold" },
  ],
  faq: [
    { text: "أسئلة", tone: "cream" },
    { text: "صريحة", tone: "ice" },
  ],
  steps: [
    { text: "كيف", tone: "cream" },
    { text: "تبدأ", tone: "ice" },
  ],
  stories: [
    { text: "قصص", tone: "cream" },
    { text: "طلابنا", tone: "ice" },
  ],
  final: [
    { text: "لنبدأ", tone: "cream" },
    { text: "الآن", tone: "sky" },
  ],
};

/* «العائق ليس أنت» (2026-11-16): one problem → answer section replaces the old
   pains list + «كيف نُزيله» accordion on the homepage. Ali's copy, verbatim. */
export const BARRIER_TITLE = [
  { text: "العائق", tone: "cream" },
  { text: "ليس أنت", tone: "ice" },
];
export const BARRIER_HEADS = { pain: "اللي صار معك قبل", answer: "اللي يصير عندنا" };
export const BARRIER_ROWS = [
  { pain: "حفظت قواعد… وما تكلّمت", key: "الحاجز", answer: "نعالج الخوف والتوتر قبل القواعد، وتتكلّم من أول حصة" },
  { pain: "كلاس واحد لـ 20 طالب", key: "المسار", answer: "أنت مشروع مستقل، لا مقعد في قاعة" },
  { pain: "بدون متابعة… تنسى وترجع تبدأ", key: "المدرّب", answer: "مدرّب سعودي مختار بعناية يتابع معك بشكل دائم" },
];

export const STORIES_SUB = "تجارب حقيقية من طلاب طلاقة، بكلامهم.";

// Under the final call: the free placement test (/level-test) — the meta
// description promises it, so the page names it too.
export const LEVEL_TEST_LINK = "أو اعرف مستواك الآن: اختبار تحديد المستوى المجاني";

// «كيف نُزيله»: how classes actually happen (facts: docs/seo/FACTS.md).
export const LIVE_NOTE = "الحصص مباشرة عبر Google Meet، في مجموعة صغيرة (7 طلاب كحد أقصى) أو فردية مع مدرّبك.";

export const PERF_LABEL = "وضع الأداء:";
export const PERF_OPTIONS = [
  { value: "auto", label: "تلقائي" },
  { value: "high", label: "كامل" },
  { value: "low", label: "خفيف" },
];

/* ── /join (campaign mode) only ── */

// «كيف تبدأ» — Ali's locked copy from the /join brief (2026-09-26).
export const STEPS = [
  { title: "سجّل بياناتك", body: "اسمك ورقمك، 30 ثانية." },
  { title: "نتواصل معك", body: "فريقنا يتواصل معك على واتساب، يعرف هدفك ومستواك ووقتك، ويرشّح لك المسار والباقة المناسبة." },
  { title: "تبدأ رحلتك", body: "في مجموعة صغيرة بمستواك أو حصص فردية مع مدرّبك، وتدخل المنصّة من أول يوم." },
];
export const STEPS_LEDE = "وقبل أي دفع، فريقنا يتواصل معك ويوضح لك كل التفاصيل، وبدون التزام.";

// The homepage's platform tagline ends in an English word; paid traffic reads Arabic.
export const CAMPAIGN_PLATFORM_TAGLINE = "بُنيت من الصفر: تقييم فوري بالذكاء الاصطناعي، متابعة لتقدّمك، وتحديات تحمّسك.";
// The homepage pricing footer names Dr. Ali, who no longer teaches (2026-09-21).
export const CAMPAIGN_PRICING_FOOT = "محتار بين الباقات؟ نرشّح لك الأنسب بعد ما نتواصل معك.";
export const STICKY_NOTE = "مجاني وبدون التزام";

/**
 * «/preview» — the cinematic homepage candidate. Every word on the page lives here.
 *
 * Rules this copy keeps (docs/higgsfield-rebuild/AUDIT.md + the rebuild prompt):
 *  - Saudi spoken Arabic, SINGULAR address (Ali, 2026-11-24): the reader is «أنت», masculine as the
 *    generic Saudi form, gender-neutral where it reads naturally, never «احجز/ي». «نحن» = طلاقة.
 *    Every line passes «would a Saudi say this out loud?». Line-by-line log: docs/higgsfield-rebuild/COPY-REVIEW.md
 *  - One term per thing: «نتواصل معك» (no meetings, 2026-11-25), «المدرّب», «المرشد الأكاديمي», «المنصّة»,
 *    «مكتبة طلاقة», «بودكاست طلاقة», «مشاهد», «المحادثة مع ليلى». One CTA string per action.
 *  - Multi-line headings are arrays rendered as block spans; CinemaPreview.jsx puts a real space
 *    between them so extracted text never glues words. «\u00A0» glues a last word to its neighbour (no orphans).
 *  - No prices, no refunds, no guarantees, no Telegram, no invented numbers or quotes.
 *  - Feature claims are taken from the live platform copy (next/showcase.js,
 *    landing-v2/content.js); nothing here describes a feature that does not exist.
 *  - The one action is «ابدأ الآن» (send your details; the team replies on WhatsApp). WhatsApp is the quiet alternative.
 */

export const CTA = "ابدأ الآن";
export const CTA_SHORT = "ابدأ الآن";
export const WA_LABEL = "أو كلّمنا على واتساب";

export const HERO = {
  eyebrow: "أكاديمية طلاقة · أونلاين من السعودية",
  lines: ["تكلّم إنجليزي", "بدون ما تركّب", "الجملة في راسك."],
  sub: "حصص مباشرة مع مدرّب يسمعك ويصحّح لك، وتمرين يومي على المنصّة، ومرشد أكاديمي يتابعك أول بأول.",
  note: "بدون أي التزام.",
};

/**
 * One plain, quotable sentence that says what طلاقة is (SEO: matches the title's
 * «مدربين ومدربات سعوديين»; GEO: the line an answer engine lifts). «{from}» = the
 * lowest PRICING price, filled in by the component so it can never drift.
 */
export const DEF = {
  line: "طلاقة أكاديمية سعودية تعلّم الكبار الإنجليزي أونلاين: حصص مباشرة على Google Meet مع مدرّبين ومدرّبات سعوديين، في مجموعة 7 طلاب بالكثير أو فردي، ومنهج من 6 مستويات من Pre-A1 إلى C1. الباقات من {from} ر.س شهرياً.",
};

export const BEFORE_AFTER = {
  kicker: "01",
  title: "الفرق اللي تبيه",
  /** Mirrored on purpose: same words, one verb changes. The «…» is the hesitation; «،» is none. */
  before: { tag: "قبل", line: "تعرف الجواب… وتسكت." },
  after: { tag: "بعد", line: "تعرف الجواب، وتقوله." },
  body: "الكلمات غالباً مو ناقصتك. اللي ينقصك تمرين كل يوم، وأحد يسمعك ويصحّح لك، لين يصير الكلام عندك عادة.",
};

export const HOW = {
  kicker: "02",
  title: "ثلاثة أشياء تشتغل مع\u00A0بعض",
  items: [
    {
      key: "class",
      n: "1",
      title: "حصص مباشرة مع مدرّب",
      body: "في مجموعة صغيرة، أو حصص فردية لك وحدك، أو تدريب مكثّف. والمدرّب يسمعك ويصحّح لك وأنت تتكلّم.",
    },
    {
      key: "daily",
      n: "2",
      title: "تمرين يومي على المنصّة",
      body: "خطة يومية بدقائق محدّدة لكل مهارة: قراءة، واستماع، ومفردات، ومحادثة. والحصة نفسها مسجّلة، ترجع لها متى\u00A0ما\u00A0بغيت.",
    },
    {
      key: "coach",
      n: "3",
      title: "مرشد أكاديمي يتابعك",
      body: "يعرف وين وصلت، ويشتغل معك على نقاط ضعفك، ويعدّل خطتك إذا تغيّر جدولك.",
    },
  ],
};

/** The platform, once. Lines are the live platform's own descriptions, shortened. */
export const PLATFORM = {
  kicker: "03",
  title: "المنصّة اللي تتدرّب عليها كل\u00A0يوم",
  sub: "كل شي على مستواك، وتحت كل جملة ترجمتها.",
  items: [
    { key: "novel", name: "مكتبة طلاقة", line: "روايات أصلية بإنجليزي متدرّج على مستواك. اضغط أي جملة وتطلع لك ترجمتها، أو اسمع الفصل بصوت الراوي." },
    { key: "podcast", name: "بودكاست طلاقة", line: "حلقات من إنتاج طلاقة. النص يمشي مع الصوت كلمة كلمة، وتحت كل جملة ترجمتها." },
    { key: "scenes", name: "مشاهد", line: "مقاطع قصيرة من أفلام ومسلسلات حقيقية، وترجمة عربية تمشي معها سطر بسطر." },
    { key: "speak", name: "المحادثة مع ليلى", line: "تكلّم بالإنجليزي مع ليلى، مدرّبة بالذكاء الاصطناعي، بصوتك. وفي الآخر تعطيك درجة، وتصحّح أخطاءك وتشرحها لك بالعربي." },
    { key: "plan", name: "خطة اليوم", line: "دقائق محدّدة لكل مهارة كل يوم، وعدّاد يحسب وقت مذاكرتك." },
    { key: "recordings", name: "تسجيل الحصة", line: "حصتك المباشرة مسجّلة داخل الوحدة، وتكمّل من المكان اللي وقفت عنده." },
  ],
  moreLabel: "وكمان على المنصّة",
  more: [
    "تقييم فوري بالذكاء الاصطناعي لنطقك وكتابتك.",
    "مفردات مستواك كلمة كلمة، بمعنى ومثال ونطق، ومراجعة متباعدة ترجّعها لك قبل ما تنساها.",
    "الترديد بصوتك: تردّد جملة الراوي، وتعرف نسبة التطابق والكلمات اللي فاتتك.",
    "مكتبة بودكاست فيها VOA Learning English و6 Minute English وAll Ears English وغيرها.",
  ],
  tour: "شوف المنصّة من الداخل ←",
};

export const WHO = {
  kicker: "06",
  title: "لمين طلاقة؟",
  items: [
    { key: "employee", title: "موظفين", line: "تبي تتكلّم في الاجتماعات والمقابلات، وتكتب إيميلاتك بدون\u00A0توتر." },
    { key: "owner", title: "أصحاب أعمال", line: "تتعامل مع عملاء وموردين برّا، وتبي تفاوض بنفسك." },
    { key: "student", title: "طلاب", line: "تستعدّ للجامعة أو للابتعاث، وتبي أساس قوي من البداية." },
  ],
};

export const PROOF = {
  kicker: "07",
  title: "من طلابنا",
  logosLead: "طلابنا من كبرى الجهات والجامعات",
  storyCta: "شاهد القصة كاملة",
  statsNote: "أرقام حقيقية من منصّة طلاقة، ونحدّثها كل فترة.",
  /** Shown only while a slot has no approved story. Never fill with invented quotes. */
};

/** The live homepage's platform counters (IMPACT_STATS in src/pages/next/Acts.jsx) — real, rounded down. Keep in step. */
export const STATS = [
  { value: 12000, label: "دقيقة مذاكرة على المنصّة" },
  { value: 8700, label: "سؤال أجاب عليه طلابنا" },
  { value: 7900, label: "كلمة تعلّمها طلابنا" },
  { value: 500, label: "تسجيل صوتي من طلابنا" },
];

export const STEPS = {
  kicker: "12",
  title: "كيف تبدأ؟",
  items: [
    { n: "1", title: "ابدأ الآن", body: "محادثة قصيرة مع «مستشار طلاقة»، تعطينا فيها هدفك وبياناتك." },
    { n: "2", title: "نتواصل معك", body: "فريقنا يتواصل معك على واتساب، يعرف هدفك ومستواك ووقتك، ويرشّح لك المسار والباقة المناسبة." },
    { n: "3", title: "قرّر براحتك", body: "بدون أي التزام. وإذا ناسبتك طلاقة، تبدأ بخطة على مقاسك." },
  ],
};

export const FINAL = {
  title: ["أول خطوة؟", "ابدأ\u00A0الآن."],
  sub: "نسمعك، ونقول لك بصراحة وين واقف إنجليزيك ووش\u00A0يحتاج.",
};

export const NAV = [
  { href: "#how", label: "كيف نشتغل" },
  { href: "#platform", label: "المنصّة" },
  { href: "#stories", label: "من طلابنا" },
];

export const FOOTER = {
  line: "أكاديمية طلاقة: تعليم الإنجليزي أونلاين للكبار، من السعودية.",
  links: [
    { href: "/stories", label: "قصص طلابنا" },
    { href: "/journal", label: "مجلة طلاقة" },
    { href: "/privacy", label: "الخصوصية" },
    { href: "/terms", label: "الشروط" },
  ],
};

/* ───────────────── v2 (2026-11-29): everything the homepage carried, plus play ─────────────────
 * Same voice rules as above. Prices are NOT written here: Packages reads PRICING
 * (src/pages/landing-v2/content.js), the one source the live homepage uses.
 */

/** Real English the platform teaches, scrolling under the hero. Decorative (aria-hidden). */
export const TICKER = [
  "Could you walk me through it?",
  "Let me get back to you on that.",
  "I'd like to follow up on our call.",
  "That works for me.",
  "Can we push it to Thursday?",
  "Here's what I have in mind.",
  "I see your point, but…",
  "Let's keep it simple.",
];

/** 04 · try it: three tiny, honest demos of what the platform does. */
export const TRY = {
  kicker: "04",
  label: "جرّبها",
  title: "لا تصدّق الكلام. جرّب.",
  sub: "ثلاث لمحات صغيرة من اللي تسويه كل يوم على المنصّة.",
  tour: "جرّبها في الجولة ←",
  read: {
    tag: "مكتبة طلاقة",
    hint: "اضغط أي جملة",
    lines: [
      { en: "Sara opened her laptop and took a deep breath.", ar: "فتحت سارة لابتوبها وأخذت نفس عميق." },
      { en: "The meeting was in English, and she was ready.", ar: "الاجتماع كان بالإنجليزي، وهي كانت جاهزة." },
      { en: "For the first time, she didn't translate in her head.", ar: "لأول مرة، ما ترجمت في راسها." },
    ],
  },
  listen: {
    tag: "بودكاست طلاقة",
    hint: "اضغط وتابع الكلمة",
    line: "Small steps every day beat one big push once a month.",
    ar: "خطوات صغيرة كل يوم أحسن من دفعة كبيرة مرة في الشهر.",
    play: "شغّل",
    stop: "وقّف",
    slow: "أبطأ",
    note: "بصوت راوي المنصّة، نفس الصوت اللي تسمعه في القراءة.",
    src: "/media/preview/listen-small-steps.mp3",
    // [start_ms, end_ms] per word, from the narrator recording's own alignment.
    timings: [[0, 313], [360, 685], [743, 940], [987, 1161], [1231, 1440], [1521, 1707], [1753, 1939], [2020, 2299], [2380, 2612], [2647, 2682], [2740, 3390]],
  },
  speak: {
    tag: "المحادثة مع ليلى",
    hint: "اختر ردّك",
    laila: "So, what do you do for work?",
    options: [
      {
        say: "I am work in marketing.",
        ok: false,
        fix: "I work in marketing.",
        why: "ما نحط am قبل فعل زي work. قل «I work in marketing».",
      },
      {
        say: "I work in marketing, mostly on campaigns.",
        ok: true,
        fix: "",
        why: "ممتاز. جملة طبيعية، وزدت تفصيلة تفتح الكلام.",
      },
      {
        say: "My work is marketing.",
        ok: false,
        fix: "I work in marketing.",
        why: "مفهومة، بس الأقرب للطبيعي إنك تقول «I work in marketing».",
      },
    ],
    note: "مثال مكتوب للتوضيح. في المنصّة تتكلّم بصوتك، وليلى تردّ عليك.",
  },
};

/** 05 · levels: the curriculum as a staircase + a 3-question quick check. */
export const LEVELS = {
  kicker: "05",
  label: "المستويات",
  title: "ست درجات. وين أنت؟",
  sub: "منهج من 6 مستويات، 72 وحدة، وأكثر من 12,000 كلمة. تبدأ من مستواك، مو من الصفر.",
  steps: [
    { code: "Pre-A1", line: "أول كلماتك وجملك." },
    { code: "A1", line: "تعرّف بنفسك وتسأل أسئلة بسيطة." },
    { code: "A2", line: "مواقف يومية: حجز، طلب، سؤال عن طريق." },
    { code: "B1", line: "تتكلّم عن شغلك وتعبّر عن رأيك." },
    { code: "B2", line: "اجتماعات ونقاشات بثقة." },
    { code: "C1", line: "تتكلّم بطلاقة ودقّة في أغلب المواقف." },
  ],
  quiz: {
    title: "تقدير سريع: 3 أسئلة",
    note: "هذا تقدير سريع، مو نتيجة. الاختبار الكامل مجاني، 10 دقائق تقريباً.",
    items: [
      { q: "She ___ to work every day.", options: ["go", "goes", "going"], a: 1 },
      { q: "If I ___ more time, I'd travel more.", options: ["had", "have", "will have"], a: 0 },
      { q: "We need to ___ the meeting until next week.", options: ["put off", "put on", "put up"], a: 0 },
    ],
    result: ["غالباً تبدأ من الأساس (A1).", "غالباً في بداية الطريق (A2).", "غالباً في المستوى المتوسّط (B1).", "غالباً فوق المتوسّط (B2)."],
    /** index into steps for each score 0..3 */
    stepFor: [1, 2, 3, 4],
    again: "جرّب من جديد",
    cta: "اختبار المستوى الكامل",
    testLink: "أو ابدأ اختبار المستوى المجاني مباشرة ←",
  },
};

/** 08 · honest fit (facts from landing-v2 WHO_FOR, said the Saudi way). */
export const FIT = {
  kicker: "08",
  label: "بصراحة",
  title: "طلاقة مو لكل أحد.",
  yes: {
    title: "تناسبك إذا",
    items: [
      "تبي تطوّر إنجليزيك فعلاً، مو بس تعبّي وقت.",
      "تقدر تعطيها من 3 إلى 5 ساعات في الأسبوع.",
      "تحب أحد يتابعك أكثر من إنك تتعلّم لحالك.",
      "تنوي تكمّل 3 شهور على الأقل.",
    ],
  },
  no: {
    title: "ما تناسبك إذا",
    items: [
      "تدوّر طريق مختصر بدون تمرين.",
      "ميزانيتك ضيّقة. التطبيقات المجانية بداية ممتازة.",
      "تبي شهادة بسرعة، مو طلاقة.",
    ],
  },
};

/** 09 · packages: headings only. Every name, price and feature comes from PRICING. */
export const PACKAGES = {
  kicker: "09",
  label: "الباقات",
  title: "اختر اللي يناسبك.",
  sub: "ما تدفع شي قبل ما يتواصل معك فريقنا وتتأكّد إن الباقة تناسبك.",
  groupLabel: "حصص جماعية",
  soloLabel: "حصص فردية",
  soloMore: "كل شي عن التدريب الفردي ←",
  platformLabel: "المنصّة فقط",
  recommended: "ننصح فيها",
  perMonth: "ر.س / شهرياً",
  help: "ما عرفت أي باقة تناسبك؟ فريقنا يرشّح لك الأنسب بعد ما يتواصل معك.",
};

/** 10 · the app. */
export const APP = {
  kicker: "10",
  label: "التطبيق",
  title: "المنصّة في جيبك.",
  body: "تطبيق طلاقة على الآيفون: خطة يومك، والحصص، والتمارين، والتنبيهات، في مكان واحد. وعلى الويب من أي جهاز.",
  badge: "حمّله من App Store",
  url: "https://apps.apple.com/sa/app/fluentia-academy/id6830312311",
  shotAlt: "شاشة «خطة اليوم» في تطبيق طلاقة",
};

/**
 * 11 · FAQ. The page shows landing-v2 FAQ.items FIRST and VERBATIM: index.html's FAQPage
 * JSON-LD describes exactly those five, and Google wants marked-up Q&As visible on the page.
 * `items` below are extra questions shown after them (not in the schema, which is allowed).
 */
export const FAQ = {
  kicker: "11",
  label: "أسئلة",
  title: "أسئلة شائعة عن طلاقة.",
  items: [
    {
      q: "كيف تنقسم الحصص؟",
      a: "حسب باقتك: حصص جماعية في مجموعة صغيرة (7 طلاب بالكثير)، أو حصص فردية لك وحدك، أو تدريب فردي مكثّف. وكل الحصص مباشرة مع مدرّب، ومسجّلة ترجع لها متى ما بغيت.",
    },
    {
      q: "ما أعرف مستواي. من وين أبدأ؟",
      a: "سوّ اختبار المستوى المجاني (10 دقائق تقريباً)، أو ابدأ الآن وفريقنا يحدّد مستواك معك.",
    },
    {
      q: "أقدر أتعلّم من الجوال؟",
      a: "إيه. المنصّة تشتغل على الويب من أي جهاز، وفيه تطبيق طلاقة على الآيفون.",
    },
  ],
};

export const NAV_V2 = [
  { href: "#how", label: "كيف نشتغل" },
  { href: "#platform", label: "المنصّة" },
  { href: "#levels", label: "المستويات" },
  { href: "#packages", label: "الباقات" },
  { href: "#faq", label: "أسئلة" },
];

export const FOOTER_V2 = {
  line: "أكاديمية طلاقة: تعليم الإنجليزي أونلاين للكبار، من السعودية.",
  disamb: "موقعنا fluentia.academy، وما لنا علاقة بأي جهة ثانية اسمها Fluentia.",
  contact: {
    title: "تواصل",
    wa: "+966 55 866 9974",
    email: "hi@fluentia.academy",
    social: [
      { href: "https://www.instagram.com/fluentia__", label: "Instagram" },
      { href: "https://www.tiktok.com/@fluentia_", label: "TikTok" },
    ],
    login: { href: "https://app.fluentia.academy", label: "دخول الطلاب" },
  },
  cols: [
    {
      title: "ابدأ",
      links: [
        { href: "/start?src=site_home", label: "ابدأ الآن" },
        { href: "/level-test", label: "اختبار المستوى المجاني" },
        { href: "https://apps.apple.com/sa/app/fluentia-academy/id6830312311", label: "تطبيق الآيفون", ext: true },
      ],
    },
    {
      title: "اقرأ",
      links: [
        { href: "/stories", label: "قصص طلابنا" },
        { href: "/journal", label: "مجلة طلاقة" },
        { href: "/work-english", label: "إنجليزي الشغل" },
        { href: "/verbs", label: "الأفعال الشاذة" },
        { href: "/articles", label: "مقالات" },
      ],
    },
    {
      title: "دليل طلاقة",
      links: [
        { href: "/guide/", label: "دليل طلاقة" },
        { href: "/guide/how-it-works", label: "كيف تبدأ" },
        { href: "/guide/pricing", label: "الأسعار" },
        { href: "/guide/private-training", label: "التدريب الفردي" },
        { href: "/guide/faq", label: "الأسئلة الشائعة" },
        { href: "/guide/about", label: "عن الأكاديمية" },
      ],
    },
    {
      title: "طلاقة",
      links: [
        { href: "/about", label: "عن طلاقة" },
        { href: "/partners", label: "الشركاء" },
        { href: "/careers", label: "الوظائف" },
        { href: "/privacy", label: "الخصوصية" },
        { href: "/terms", label: "الشروط" },
        { href: "/en/about", label: "English", lang: "en" },
      ],
    },
  ],
};

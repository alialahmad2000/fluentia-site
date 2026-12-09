/**
 * LandingV2 content — Arabic copy lives here.
 * Ali edits this file when iterating on copy without touching component logic.
 */
import { LEGAL } from "../../content/legal.js";
import { PRICES, fmt } from "../../content/prices.js";


export const HERO = {
  eyebrow: "أكاديمية طلاقة · دورات إنجليزي أونلاين",
  headline: "تعلّم إنجليزي تتكلّمه — لا تحفظه.",
  // The cinematic hero's line (/ and /join) — Ali's wording, 2026-09-28. `sub`
  // below is still read in full by the older heroes, /private and /ascent.
  // «بمعايير عالمية» / «بحجم منتج عالمي» removed 2026-12-09 (SEO/GEO war plan §2.6: unsupported).
  lead: "انجلش يبيض وجهك. أكاديمية سعودية بمنهج علمي ومنصة تعلّم متكاملة.",
  sub: "أكاديمية أونلاين للكبار في السعودية، مبنية على منهج علمي ومنصة تعلّم متكاملة. مدرّبون أكاديميون · متابعة شخصية · لن نعدك بنتائج معجزة، لكن سنعطيك كل ما يلزم.",
  primaryCTA: "ابدأ الآن",
  secondaryCTA: "جرّب درساً عن شغلك",
  trustRow: [
    "منذ 2021",
    "نتواصل معك على واتساب",
    "إلغاء بأي وقت",
    "بدون التزام طويل",
  ],
};

export const MOCKUP = {
  greeting: "أهلاً، علي 👋",
  weekProgress: { label: "تقدّمك هذا الأسبوع", value: 78 },
  nextUnit: {
    label: "وحدتك التالية",
    title: "Daily Routines",
    chapter: "الوحدة ٣ من ١٢",
    progress: 40,
  },
  vocab: {
    label: "للمراجعة اليوم",
    count: 12,
    sample: ["routine", "commute", "schedule"],
  },
  liveClass: {
    label: "حصتك القادمة",
    when: "الأحد ٧:٠٠م",
    trainer: "د. محمد شربط",
  },
  feedback: {
    title: "تقييم AI لتسجيلك الأخير",
    score: 88,
    improvement: "+22%",
    note: "تحسّن ملحوظ في نطق /θ/",
  },
  xp: { value: 1240, rank: 3 },
};

export const SOCIAL_PROOF = {
  eyebrow: "بيانات الأكاديمية",
  headline: "الأرقام كما هي — لا أكثر، لا أقل.",
  stats: [
    { value: "72", label: "وحدة تعليمية" },
    { value: "144", label: "نص قراءة" },
    { value: "+12K", label: "كلمة في المنهج" },
    { value: "6", label: "مستويات (Pre-A1 → C1)" },
  ],
  badges: [
    "AI Feedback",
    "Whisper transcription",
    "مختبر IELTS",
    "Mobile-first",
  ],
  quote: {
    text: "أول مرة أحس إن فيه أحد فعلاً يتابعني، مو بس يحطّني في كلاس وينسى.",
    author: "هوازن ع.",
    role: "طالبة من المجموعة الأولى",
  },
};

export const PROBLEM = {
  eyebrow: "المشكلة",
  headline: "لماذا تفشل معاهد الإنجليزي مع البالغين السعوديين؟",
  intro: "تعلّم اللغة للراشد مختلف جذرياً عن تعلّمها للطفل — والمعاهد التقليدية تتجاهل هذا. الناتج: سنوات من المحاولات، وآلاف الريالات، وبعدها نفس الإحساس بالعجز عن المحادثة.",
  cards: [
    {
      icon: "memory",
      title: "حفظنا قواعد — ولم نتكلّم",
      body: "ثلاث سنوات من تكرار «am/is/are» في الكلية، ولا محادثة واحدة حقيقية. السبب: التعلّم مرّكز على القواعد بدلاً من الاستخدام.",
    },
    {
      icon: "crowd",
      title: "كلاس واحد لـ 20 طالب",
      body: "في معظم المعاهد، تتكلّم 10 دقائق أسبوعياً إذا كنت محظوظاً. الباقي = استماع للمدرّب أو لطالب أفضل منك. النتيجة: لا تطوّر فعلي.",
    },
    {
      icon: "isolation",
      title: "بدون متابعة — تنسى وترجع تبدأ",
      body: "بعد كل كورس: انقطاع، نسيان، ثم نبدأ من الصفر مرة أخرى. التعلّم بدون نظام مراجعة مدروس = مسرّب.",
    },
    {
      icon: "doubt",
      title: "بعد كل محاولة فاشلة — تشكّ في نفسك",
      body: "عندما تجرّب وتخسر ثلاث مرّات، تبدأ تصدّق أن المشكلة فيك. «الإنجليزي ليس لي». هذي كذبة، لكن كل فشل يزيد قوّتها. والنتيجة: تستسلم قبل المحاولة الرابعة.",
    },
  ],
  bridge: "بنينا طلاقة تحديداً لمواجهة هذي الأربع. تابع للأسفل لترى كيف ←",
};

export const SOLUTION = {
  eyebrow: "الحل",
  headline: "ثلاث ركائز تصنع الفرق.",
  intro: "طلاقة مبنية على ثلاث ركائز — تعمل معاً كنظام، لا كميزات منفصلة.",
  pillars: [
    {
      num: "01",
      icon: "method",
      title: "منهج علمي",
      tagline: "مبني على ما تعلّمناه من طلابنا منذ 2021.",
      points: [
        "6 مستويات (Pre-A1 → C1) · 72 وحدة · أكثر من 12,000 كلمة",
        "يركّز على التحدّث الفعلي قبل القواعد",
      ],
    },
    {
      num: "02",
      icon: "trainer",
      title: "مدرّبون أكاديميون",
      tagline: "مدرّبون مدرّبون على منهج طلاقة خصيصاً.",
      points: [
        "حد أقصى 7 طلاب في الكلاس",
        "متابعة شخصية عبر WhatsApp والمنصة",
      ],
    },
    {
      num: "03",
      icon: "platform",
      title: "منصة تعليمية متكاملة",
      tagline: "بُنيت من الصفر: تقييم فوري بالذكاء الاصطناعي، متابعة لتقدّمك، وتحديات تحمّسك.",
      points: [
        "تقييم AI فوري للنطق والكتابة",
        "نظام تكرار متباعد لحفظ المفردات",
      ],
    },
  ],
};

export const PRODUCT = {
  eyebrow: "المنصة",
  headline: "كيف يعمل النظام.",
  intro: "كل ميزة وُلدت من ملاحظة طالب حقيقي. هذي أربع منها — التي نراها الأكثر فائدة.",
  cards: [
    {
      size: "big",
      title: "تقييم AI فوري للنطق",
      tagline: "سجّل ردك، احصل على تقييم رقمي + ملاحظات نصّية خلال ثوانٍ.",
      bullet: "Whisper transcription + Claude analysis = feedback أعمق من أي تطبيق آخر.",
      mockup: "speaking",
    },
    {
      size: "big",
      title: "إتقان المفردات",
      tagline: "نظام Anki مدمج — كل كلمة تراها في الوقت المناسب لتحفظها للأبد.",
      bullet: "+12,000 كلمة منظّمة عبر 6 مستويات، مع spaced repetition.",
      mockup: "vocab",
    },
    {
      size: "small",
      icon: "recording",
      title: "تسجيلات الحصص",
      tagline: "حصصك المباشرة تُسجَّل تلقائياً — راجع متى شئت.",
    },
    {
      size: "small",
      icon: "curriculum",
      title: "منهجك الشخصي",
      tagline: "بعد ما نتعرّف على هدفك، نحدّد لك مساراً يخصّك أنت.",
    },
  ],
};

export const METHOD = {
  eyebrow: "المنهجية",
  headline: "ثلاثة مبادئ تشكّل منهجنا.",
  intro: "مبادئ مأخوذة من علم اللغة وعلم الأعصاب. ليست أسراراً — لكن قلّ من يطبّقها بانضباط.",
  pillars: [
    {
      num: "01",
      title: "التحدّث أولاً",
      body: "أول لقاء = محادثة حقيقية، لا قواعد. الدماغ يتعلّم اللغة عبر الاستخدام، لا عبر الحفظ. كل وحدة تبدأ بـ Speaking Task، ثم تُبنى القواعد حولها.",
    },
    {
      num: "02",
      title: "تكرار متباعد",
      body: "تنسى 70% من اللغة خلال 24 ساعة إذا لم تراجع. نظامنا يعرف متى يُعيد لك الكلمة بالضبط قبل أن تنساها — مبنياً على Anki SRS.",
    },
    {
      num: "03",
      title: "AI + إنسان",
      body: "AI يعطيك تقييم نطق فوري بعد كل تسجيل. المدرّب يعطيك العمق الذي لا يستطيع AI تقديمه — السياق الثقافي، الاستراتيجية، التحفيز. الاثنان معاً = نتائج مضاعفة.",
    },
  ],
};

// ────────────────────────────────────────────────────────────
// WORTH — the value manifesto. Reframes Fluentia as "not a course"
// and justifies the premium HONESTLY (no hype, no "miracle" claims).
// Sits between Method and WhoFor, right before the price reveal.
// ────────────────────────────────────────────────────────────
export const WORTH = {
  eyebrow: "لماذا طلاقة",
  headline: "ما تشترك فيه ليس كورس إنجليزي.",
  deck: "بل التزام فريقٍ كامل بأن تصل — مهما كان الحاجز الذي أوقفك سابقاً.",
  intro:
    "معظم المعاهد تبيعك حصصاً: ادفع، احضر، اخرج، والباقي عليك. نحن نعمل بطريقة مختلفة تماماً — نتعامل مع كل طالب كمشروع مستقل، له ظروفه وحاجزه وهدفه. مهمّتنا ليست أن نلقّنك قواعد، بل أن نزيل ما يقف بينك وبين الإنجليزي. هذا ليس كورساً ينتهي، بل بيئة كاملة تدخلها.",
  pillars: [
    {
      num: "01",
      essence: "المدرّب",
      title: "لا يوجد عندنا «مدرّب عادي»",
      body: "اختيار المدرّب عندنا يمرّ بفلترٍ صعب — لا نوظّف على إتقان الإنجليزي وحده. نختبر القدرة على التدريس، وفهم نفسية المتعلّم البالغ، والصبر، والقدرة على بناء الثقة. ومن ينجح، نُدرّبه على منهج طلاقة قبل أول حصة. النتيجة: مدرّبون قليلون ومنتقَون، لكن كلٌّ منهم مؤهَّل ليتعامل معك كحالة، لا كرقمٍ في قاعة.",
    },
    {
      num: "02",
      essence: "المسار",
      title: "أنت مشروع مستقل — لا مقعد في قاعة",
      body: "نبدأ بفهمك أنت: أين وصلت، أين تعثّرت سابقاً، وما الذي تحتاجه فعلاً. ثم نبني مساراً يخصّك، ونتابعه ونعدّله معك على الطريق. الخبرة التي تشتغل على حالتك ليست عشوائية — هي خبرة متراكمة من تخصصات مختلفة، تُطبَّق عليك أنت وحدك.",
    },
    {
      num: "03",
      essence: "الحاجز",
      title: "نعالج الحاجز، لا اللغة وحدها",
      body: "أكبر ما يمنع البالغ من الإنجليزي ليس القواعد، بل حاجزٌ داخلي: «الإنجليزي مو لي»، والخوف من الخطأ، وسنوات من المحاولات المتعثّرة. نتعامل مع هذا مباشرة، ونشتغل على طريقة تفكيرك تجاه اللغة بقدر ما نشتغل على اللغة نفسها — لأن الثقة عندنا جزء من المنهج، لا أمنية تأتي بعده.",
    },
    {
      num: "04",
      essence: "الانغماس",
      title: "بيئة إنجليزية كاملة — دون أن تغادر",
      body: "ما نقدّمه أقرب إلى الانغماس الكامل منه إلى الكورس: محتوى، وممارسة، ومجتمع، ومتابعة يومية تعيش فيها الإنجليزي لا تذاكره. كثيرون سافروا للخارج ورجعوا دون تطوّرٍ حقيقي، لأن لا أحد كان يتابعهم. هنا تجتمع لك الثلاثة معاً: الانغماس، والنظام، والمتابعة — وهذا ما يصنع الفرق.",
    },
  ],
  closing: {
    lead: "لهذا لسنا الأرخص — ولا نسعى أن نكون.",
    body: "ما تدفع مقابله ليس عدد الحصص، بل أن يأخذ فريقٌ كامل مسؤولية وصولك إلى الإنجليزي على عاتقه. إن كان هذا ما تبحث عنه، فالباقات في الأسفل.",
    ctaLabel: "شاهد الباقات",
    ctaHref: "#pricing",
  },
};

export const PRICING = {
  eyebrow: "الباقات",
  headline: "باقات شهرية. ابدأ من حيث يناسبك.", // «طلاقة» sits in hiddenTiers
  // The /join flow, verbatim facts (src/pages/apply/JoinApply.jsx) — 2026-12-09.
  intro: `الحصص المباشرة من ${fmt(PRICES.asas)} إلى ${fmt(PRICES.fardi_intensive)} ريال شهرياً. تبدأ بطلب الانضمام لقائمة الانتظار: في القروبات ما فيه أي دفع خلال الطلب، وتدفع لما ينفتح لك مقعد. والفردي يبدأ بلقاء مبدئي رسومه ${PRICES.meeting} ريال تُخصم من أول شهر.`,
  trust: "اشتراك شهري · بدون التزام طويل · إلغاء بأي وقت",

  // Wide entry card (sits ABOVE the 3-tier grid) — platform only; access starts after a short call (the button opens the advisor chat).
  // UNLISTED 2026-12-10 (Ali): exactly four public packages. The tier, its route and its code stay
  // working (hide, don't delete); every public renderer skips an `unlisted` entry tier, and the
  // guide build (scripts/guide/org.mjs packages()) leaves it out of the JSON-LD and llms.
  entryTier: {
    unlisted: true,
    id: "self_study",
    badge: "ابدأ بنفسك · تفعيل بعد مكالمة قصيرة",
    name: "التعلم الذاتي",
    tagline: "المنصة الذكية كاملة، تتعلّم بوتيرتك الخاصة — بدون حصص مباشرة.",
    price: PRICES.self_study,
    originalPrice: 700,
    savings: 200,
    priceSuffix: "ر.س / شهرياً",
    features: [
      "وصول كامل للمنصة الذكية",
      "منهج 6 مستويات (Pre-A1 → C1) · 72 وحدة · +12,000 كلمة",
      "تمارين قواعد + مفردات + قراءة + استماع",
      "مساعد AI للتدريب على المحادثة والنطق",
      "تقدّمك بنظام نقاط ومكافآت",
    ],
    whoFor: {
      title: "لمن هذي الباقة؟",
      body: "للي عنده انضباط ذاتي ويبي يتعلّم بمفرده على المنصة — بدون حصص مباشرة أو متابعة من مدرب.",
      note: "تبي كلاسات مباشرة ومتابعة؟ ابدأ من باقة «أساس».",
    },
    ctaLabel: "اشترك الآن",
  },

  // 3-tier grid — every tier here includes live group classes.
  // originalPrice/savings are kept as history but NOT rendered anywhere (2026-09-14): a struck-through
  // "before" price is a standing discount claim, and it made the premium tiers read as clearance stock.
  // glance feeds the identical comparison rows; features marked inGlance are not repeated under them.
  tiers: [
    {
      id: "asas",
      name: "أساس",
      variant: "standard",
      tagline: "ابدأ مع مجموعة صغيرة وكلاسات مباشرة.",
      price: PRICES.asas,
      originalPrice: 1050,
      savings: 300,
      priceSuffix: "ر.س / شهرياً",
      ctaLabel: "اختر أساس",
      glance: { group: "8", solo: "—", followUp: "شهرية" },
      features: [
        { text: "8 حصص جماعية شهرياً", bold: true, inGlance: true },
        { text: "حد أقصى 7 طلاب في الكلاس", bold: false },
        { text: "المنصة التعليمية كاملة", bold: false },
        { text: "تقييم شهري + متابعة من المدرّب", bold: false },
        { text: "مجتمع طلاب داعم داخل المنصة والتطبيق", bold: false },
      ],
    },
    {
      id: "tamayuz",
      name: "تميّز",
      variant: "hero",
      isHero: true,
      tagline: "أسرع تقدّم — متابعة مكثفة و4 حصص فردية شهرياً.",
      price: PRICES.tamayuz,
      originalPrice: 2200,
      savings: 700,
      priceSuffix: "ر.س / شهرياً",
      ctaLabel: "اختر تميّز",
      glance: { group: "8", solo: "4", followUp: "يومية مكثّفة" },
      features: [
        { text: "كل مزايا أساس", bold: false },
        { text: "4 حصص فردية شهرياً (حصة كل أسبوع)", bold: true },
        { text: "متابعة يومية مكثفة", bold: false, inGlance: true },
        { text: "تقييم أسبوعي + خطة تطوير شخصية", bold: false },
        { text: "بنك أسئلة حصري + مكتبة دروس كاملة", bold: false },
        { text: "محتوى مسجّل ترجع له أي وقت", bold: false },
      ],
    },
  ],

  // Hidden 2026-10-04 (Ali): «طلاقة» is off sale; «تميّز» is the recommended
  // package now. Kept here, unrendered — move it back into `tiers` to restore.
  hiddenTiers: [
    {
      id: "talaqa",
      name: "طلاقة",
      variant: "hero",
      isHero: true,
      tagline: "الأنسب للتأسيس والتطوير — متابعة يومية وحصة فردية.",
      price: 1200,
      originalPrice: 1600,
      savings: 400,
      priceSuffix: "ر.س / شهرياً",
      ctaLabel: "اختر طلاقة",
      glance: { group: "8", solo: "1", followUp: "يومية" },
      features: [
        { text: "كل مزايا أساس", bold: false },
        { text: "متابعة يومية مع المدرّب", bold: true, inGlance: true },
        { text: "حصة فردية شهرية مع مدربك", bold: true, inGlance: true },
        { text: "تقييم كل أسبوعين + تقرير شهري", bold: false },
        { text: "محتوى مسجّل ترجع له أي وقت", bold: false },
      ],
    },
  ],

  // 1:1 programmes (sit BELOW the grid) — two cards side by side (2026-09-15):
  // the regular programme is priced by the weekly classes agreed in the first
  // contact with the team; the intensive one is a fixed monthly schedule. Counts are MONTHLY,
  // like every other package (3 classes + 2 practice sessions a week).
  vipTier: {
    id: "fardi",
    badge: "VIP · مرن",
    name: "التدريب الفردي",
    audienceLabel: "للمهنيين ومن يريد منهجاً على مقاسه",
    tagline: "حصص فردية كاملة — أنت ومدربك فقط. منهج مخصّص، وتركيز كامل على هدفك.",
    price: PRICES.fardi,
    priceSuffix: "ر.س / شهرياً",
    priceNote: `${fmt(PRICES.fardi)} ر.س شهرياً ثابتة: حصتان فرديتان + جلسة ممارسة واحدة مع المرشد الأكاديمي أسبوعياً.`,
    features: [
      "حصتان فرديتان أسبوعياً (أنت ومدربك)",
      "جلسة ممارسة أسبوعية مع المرشد الأكاديمي (متابعة أخف من المكثّف)",
      "منهج مخصّص يتكيّف معك ومع هدفك",
      "متابعة يومية مباشرة + تصحيح كتابي ونطق غير محدود",
      "تدريب على مقابلات العمل والعروض التقديمية والإلقاء",
      "أولوية في الرد + تواصل مباشر مع مدربك",
    ],
    howPriced: {
      title: "كم السعر؟",
      body: `${fmt(PRICES.fardi)} ر.س شهرياً، ثابتة: حصتان فرديتان وجلسة ممارسة واحدة مع المرشد الأكاديمي كل أسبوع.`,
      note: "تبي برنامجاً أكثف بجلسات ممارسة أكثر ومتابعة أوسع من المرشد؟ اختر التدريب الفردي المكثّف.",
    },
    ctaLabel: "اطلب التفاصيل",
    // Homepage 1:1 card (2026-09-27): one-line promise + «داخل الباقة» rows,
    // every row restating a feature above — nothing the list doesn't already say.
    promise: "حصص فردية كاملة — أنت ومدربك فقط. منهج مخصّص، وتركيز كامل على هدفك.",
    inside: [
      { icon: "teacher", label: "حصتان فرديتان + جلسة ممارسة أسبوعياً", detail: "الحصتان مع مدربك، والجلسة مع المرشد الأكاديمي بمتابعة أخف من المكثّف" },
      { icon: "curriculum", label: "منهج مخصّص", detail: "يتكيّف معك ومع هدفك" },
      { icon: "followup", label: "متابعة يومية مباشرة", detail: "تصحيح كتابي ونطق غير محدود" },
      { icon: "career", label: "تدريب مهني", detail: "مقابلات العمل والعروض التقديمية والإلقاء" },
    ],
  },

  intensiveTier: {
    id: "fardi_intensive",
    badge: "VIP · مكثّف",
    name: "التدريب الفردي المكثّف",
    audienceLabel: "لمن يريد أسرع تقدّم ممكن",
    tagline: "5 لقاءات كل أسبوع — تتكلّم الإنجليزي تقريباً كل يوم.",
    price: PRICES.fardi_intensive,
    priceSuffix: "ر.س / شهرياً",
    glance: [
      { value: "12", label: "حصة فردية", sub: "في الشهر · 3 أسبوعياً" },
      { value: "8", label: "جلسات ممارسة", sub: "في الشهر · 2 أسبوعياً" },
    ],
    features: [
      "كل مزايا التدريب الفردي",
      "جلسات الممارسة مع مرشد أكاديمي يتابع تقدّمك",
      "كل جلسة ممارسة مخصّصة لتقوية نقاط ضعفك",
    ],
    priceNote: "12 حصة فردية + 8 جلسات ممارسة كل شهر.",
    ctaLabel: "اطلب التفاصيل",
    // Homepage 1:1 card (2026-09-27) — facts from Ali's package spec.
    promise: "أسرع تقدّم ممكن — تتكلم إنجليزي تقريباً كل يوم.",
    inside: [
      { icon: "teacher", label: "معلم خاص", detail: "12 حصة فردية في الشهر" },
      { icon: "mentor", label: "مرشد أكاديمي", detail: "8 جلسات ممارسة على نقاط ضعفك" },
      { icon: "curriculum", label: "منهج مصمم لمجالك", detail: "يبدأ بجلسة تشخيص مطوّلة" },
      { icon: "platform", label: "المنصّة كاملة", detail: "طوال اشتراكك" },
    ],
  },

  footer: {
    line: "تساؤل عن الباقة المناسبة؟ تكلّم مع د. علي مباشرة.",
    waLabel: "تواصل عبر WhatsApp",
  },
};

export const STORIES = {
  eyebrow: "قصص نجاح",
  headline: "أرقام، نتائج، إنسان واحد في كل مرة.",
  intro: "كل قصة هنا من طالبة حقيقية، بكلامها هي. لا نقول إن النتائج مضمونة لكل أحد — هذي قصص نجاح طالبات التزمن.",
  // HIDDEN from every landing (2026-09-14): these are stand-in templates, not real quotes, and the
  // intro above claims they are real. Re-mount <V1Stories /> only with verbatim quotes + consent.
  cards: [
    {
      initial: "ه",
      name: "هوازن",
      role: "طالبة · المجموعة الأولى",
      level: "A1 → A2",
      duration: "خلال ٤ أشهر",
      quote: "أول مرة أحس إن فيه أحد فعلاً يتابعني، مو بس يحطّني في كلاس وينسى. د. علي والمدرّب يعرفونني باسمي ويعرفون وين قاعدة أعاني — وهذا فرق هائل عن أي معهد جربته.",
      tag: "متابعة شخصية",
    },
    {
      initial: "ج",
      name: "الجوهرة",
      role: "طالبة · باقة تميّز",
      level: "ثقة المحادثة ٢ → ٧",
      duration: "خلال ٣ أشهر",
      quote: "كنت أدفع لمعاهد كبيرة أكثر بمرات وأطلع منها ما أتكلم. هنا تعلّمت إن المشكلة ما كانت فيّ — كانت في الطريقة. النظام يوصّل الفكرة بدون ما تحس إنك تدرس.",
      tag: "ثقة وطلاقة",
    },
    {
      initial: "م",
      name: "منار",
      role: "طالبة · برنامج IELTS",
      level: "حصلت 7.5",
      duration: "هدفها كان 7.0",
      quote: "كان عندي رهبة من امتحان IELTS، كأنه جبل. د. علي شرحه لي كقطع صغيرة، وكل أسبوع نتقدّم. اليوم حصلت ٧.٥ — والأهم إني صرت أتكلم إنجليزي بدون توتّر.",
      tag: "IELTS",
    },
  ],
};

export const NAV = {
  brand: { en: "Fluentia", ar: "طلاقة" },
  links: [
    { label: "المنهج", href: "#solution" },
    { label: "جرّب درساً", href: "#trial" },
    { label: "جولة المنصة", href: "/tour" },
    { label: "اختبر مستواك", href: "/level-test" },
    { label: "الباقات", href: "#pricing" },
  ],
  studentLogin: { label: "دخول الطلاب", href: "https://app.fluentia.academy" },
  primaryCTA: { label: "ابدأ الآن" },
};

export const FOUNDER = {
  eyebrow: "كلمة المؤسس",
  headline: "بنيت هذه الأكاديمية لأنني كنت طالباً سيئاً جداً في الإنجليزي.",
  paragraphs: [
    "أنا د. علي الأحمد. طبيب ممارس، ومؤسس طلاقة منذ 2021.",
    "تعلّمت الإنجليزي مرّتين: مرة في المدرسة وفشلت، ومرة وأنا أدرس الطب وأحتاجها فعلياً للحياة. لم أغادر المملكة لاكتسابها — ما حصلت عليه كان نتيجة منهج علمي وممارسة منضبطة. هذي التجربة، ثم سنتان من تدريس الأصدقاء، تحوّلت إلى ملاحظات تراكمية: أين يعاني البالغ السعودي، وما الذي يجعل التعلّم يلتصق، ولماذا تفشل المعاهد التقليدية مع هذي الفئة. هذي الملاحظات صارت نواة طلاقة.",
    "في الطب تعلّمت أن الفهم يأتي من ثلاثة: نموذج واضح، ممارسة منظّمة، ومتابعة شخصية. هذي الثلاثة غائبة في معظم معاهد الإنجليزي. بنيت طلاقة لتعامل اللغة كما يعامل الطبّ الجسد: بمنهجية، بدقّة، وبشخصية.",
    "إن قرّرت تجرّب، سجّل بياناتك ويتواصل معك فريقنا. لن نبيعك شيئاً. نفهم أين أنت، ونقول لك بأمانة هل طلاقة تناسبك أو لا.",
  ],
  signature: {
    name: "د. علي الأحمد",
    title: "مؤسس طلاقة · طبيب ممارس · مدرّب معتمد في القيادة والتطوير",
  },
};

export const FINAL_CTA = {
  eyebrow: "الخطوة التالية",
  headline: "ابدأ الآن. قرّر بعدها.",
  sub: "فريقنا يتواصل معك على واتساب · بدون التزام · وبعدها تقرر إن كانت طلاقة تناسبك أو لا.",
  primaryCTA: "ابدأ الآن",
};

export const FORM = {
  title: "سجّل بياناتك",
  sub: "أكمل النموذج · سننتقل بك إلى محادثة WhatsApp مع فريقنا · بدون التزام.",
  fields: {
    name: { label: "اسمك", placeholder: "مثال: علي الأحمد" },
    phone: { label: "جوّالك", placeholder: "5XXXXXXXX", prefix: "+966" },
    tier: { label: "ما الذي يهمّك؟" },
    goal: { label: "هدفك (اختياري)", placeholder: "مثال: تطوير الإنجليزي للعمل / IELTS / السفر" },
  },
  tierOptions: [
    // «التعلم الذاتي» unlisted 2026-12-10 (see PRICING.entryTier.unlisted):
    // { value: "self_study", label: `التعلم الذاتي · ${fmt(PRICES.self_study)} ر.س / شهر`, price: PRICES.self_study },
    { value: "asas", label: `أساس · ${fmt(PRICES.asas)} ر.س / شهر`, price: PRICES.asas },
    // «طلاقة» hidden 2026-10-04 (see PRICING.hiddenTiers):
    // { value: "talaqa", label: "طلاقة · 1,200 ر.س / شهر", price: 1200 },
    { value: "tamayuz", label: `تميّز · ${fmt(PRICES.tamayuz)} ر.س / شهر`, price: PRICES.tamayuz, recommended: true },
    { value: "fardi", label: `التدريب الفردي · ${fmt(PRICES.fardi)} ر.س / شهر`, price: PRICES.fardi },
    { value: "fardi_intensive", label: `التدريب الفردي المكثّف · ${fmt(PRICES.fardi_intensive)} ر.س / شهر`, price: PRICES.fardi_intensive },
    { value: "unsure", label: "غير متأكد — ساعدوني أختار", price: 0 },
  ],
  submitLabel: "أرسل وانتقل إلى WhatsApp ←",
  privacy: "نستخدم بياناتك للتواصل معك بخصوص طلبك فقط، ولا نبيعها لأحد.",
  errors: {
    nameRequired: "الاسم مطلوب",
    phoneRequired: "الجوّال مطلوب",
    phoneInvalid: "صيغة الجوّال غير صحيحة. مثال: 5XXXXXXXX",
  },
};

export const FOOTER = {
  tagline: "أكاديمية إنجليزي للكبار في السعودية، مبنية على منهج علمي ومنصة تعلّم متكاملة.",
  contact: {
    whatsapp: "+966 55 866 9974",
    waLink: "https://wa.me/966558669974",
    email: "hi@fluentia.academy",
  },
  social: [
    { label: "TikTok", href: "https://www.tiktok.com/@fluentia_" },
    { label: "Instagram", href: "https://www.instagram.com/fluentia__" },
  ],
  links: [
    { label: "المنهج", href: "/#fx-platform" },
    { label: "الباقات", href: "/#fx-pricing" },
    { label: "مقالات", href: "/articles" },
    { label: "مجلة طلاقة", href: "/journal" },
    { label: "أسئلة صريحة", href: "/#fx-faq" },
    { label: "دليل طلاقة", href: "/guide/" },
    { label: "الإنجليزي للعمل", href: "/work-english" },
    { label: "دخول الطلاب", href: "https://app.fluentia.academy" },
    { label: "برنامج الشركاء", href: "/partners" },
    { label: "الأسعار", href: "/prices" },
    { label: "للشركات", href: "/business" },
    { label: "للإعلام", href: "/press" },
    { label: "معلومات للذكاء الاصطناعي والصحافة", href: "/ai" },
  ],
  copyright: "© 2026 Fluentia Academy · طلاقة. كل الحقوق محفوظة.",
  // The registered entity, as printed on every student invoice and payment
  // voucher (fluentia-lms scripts/vouchers/template.mjs → ISSUER). An empty
  // value hides its part of the line — never fill these with a guess.
  // Facts come from src/content/legal.js (the one source for every legal surface).
  legal: {
    name: LEGAL.nameAr,
    crLabel: LEGAL.crLabelAr,
    cr: LEGAL.cr,
    place: LEGAL.addressShortAr,
  },
};

// ────────────────────────────────────────────────────────────
// Registration / cohort scarcity system
// All scarcity state lives here. Edit dates + seat counts here only.
// Status is computed AUTOMATICALLY from `nextWindow` dates — no manual flipping.
// ────────────────────────────────────────────────────────────
export const REGISTRATION = {
  nextWindow: {
    opens: "2026-05-23T08:00:00+03:00",
    closes: "2026-05-27T23:59:59+03:00",
    cohortStartLabel: "يونيو ٢٠٢٦",
    windowLabel: "فترة التسجيل القادمة",
    shortLabel: "الفترة القادمة",
  },

  tiers: {
    asas:    { available: 10, total: 10, label: "أساس" },
    talaqa:  { available: 10, total: 10, label: "طلاقة" },
    tamayuz: { available: 6,  total: 6,  label: "تميّز" },
    fardi:   { available: 3,  total: 3,  label: "التدريب الفردي" },
    fardi_intensive: { available: 3, total: 3, label: "التدريب الفردي المكثّف" },
  },

  history: [],

  whyClose: "مقاعد محدودة لكل فترة تسجيل · لضمان متابعة شخصية حقيقية لكل طالب.",
};

export function getRegistrationStatus() {
  // Rolling enrollment — registration is always open (no fixed cohort window).
  return "open";
}

export function getTotalAvailable() {
  const t = REGISTRATION.tiers;
  return t.asas.available + t.talaqa.available + t.tamayuz.available + t.fardi.available + t.fardi_intensive.available;
}

export const TRUSTED_BY = {
  label: "بين طلابنا",
  items: [
    "وزارة الداخلية",
    "وزارة التجارة",
    "وزارة العدل",
    "القطاع الخاص",
    "القطاع الطبي",
  ],
};

// The homepage logo band. Only entities the site already names: the three
// ministries above, plus the two universities in the student testimonials.
// `h` is the optical height in px — emblems sit taller than wide lockups.
export const TRUSTED_LOGOS = {
  // Neutral label (2026-12-09, war plan §2.6: «طلابنا من كبرى الجهات والجامعات» was unsupported).
  lead: "بعض طلابنا يعملون أو يدرسون في",
  emphasis: "هذه الجهات",
  items: [
    { name: "وزارة الداخلية", src: "/brand/entities/moi.svg", h: 74 },
    { name: "وزارة التجارة", src: "/brand/entities/mc.svg", h: 62 },
    { name: "جامعة الملك سعود", src: "/brand/entities/ksu.svg", h: 46 },
    { name: "وزارة العدل", src: "/brand/entities/moj.png", h: 54 },
    { name: "جامعة الملك عبدالعزيز", src: "/brand/entities/kau.png", h: 86 },
  ],
};

// ────────────────────────────────────────────────────────────
// Honest qualification filter — Naval's 'steer them away' move
// ────────────────────────────────────────────────────────────
export const WHO_FOR = {
  eyebrow: "قبل تتواصل",
  headline: "هل طلاقة مناسبة لك؟",
  intro: "نبني علاقة طويلة، لا بيع سريع. اقرأ هذا القسم بصراحة — وإذا شعرت أن النموذج لا يناسبك، هذا اختيار محترم. الأكاديمية ليست لكل أحد، وهذا قصدنا.",
  forYou: {
    title: "طلاقة مناسبة لك إذا...",
    items: [
      "تبحث عن تطوير حقيقي في الإنجليزي، لا مجرد امتلاء وقت",
      "يمكنك تخصيص 3-5 ساعات أسبوعياً (داخل + خارج الكلاسات)",
      "تقدّر المتابعة الشخصية على التعلّم الذاتي العشوائي",
      "تبحث عن منهج علمي مبني على أساس، لا منهج عشوائي",
      "تنوي الاستمرار 3 أشهر على الأقل لترى فرقاً حقيقياً",
    ],
  },
  notForYou: {
    title: "ليست مناسبة لك إذا...",
    items: [
      "تبحث عن طريقة مختصرة بدون التزام يومي",
      "ميزانيتك ضيقة — Duolingo + YouTube + ChatGPT بدائل مجانية ممتازة",
      "تحب الكلاسات الكبيرة (20+ طالب) لتشعر بطاقة المجموعة",
      "تتوقع تعلّم الإنجليزي بدون ممارسة منتظمة",
      "تبحث عن شهادة سريعة، لا عن طلاقة حقيقية",
    ],
  },
};

// ────────────────────────────────────────────────────────────
// Honest FAQ — answers acknowledge alternatives, no false promises
// ────────────────────────────────────────────────────────────
export const FAQ = {
  eyebrow: "أسئلة صريحة",
  headline: "أسئلة سمعناها — وأجوبتنا الصريحة.",
  intro: "هذي الأسئلة التي يسألها الناس قبل أن يدفعوا. أجبنا عليها بصدق، حتى إن كان الجواب يضرّ بصفقة محتملة.",
  items: [
    {
      q: "هل أحتاج أكاديمية طلاقة فعلاً؟ ألا توجد طرق مجانية؟",
      a: "نعم، توجد طرق مجانية ممتازة — Duolingo للمفردات، YouTube للاستماع، ChatGPT للممارسة الكتابية. إذا كنت تستطيع التعلّم بنظام بنفسك، فالأرجح أنك لا تحتاج طلاقة. الفرق أن طلاقة توفّر الثلاثة معاً: نموذج علمي + ممارسة منظّمة + متابعة شخصية. اختر ما يناسبك، لا تحت الضغط.",
    },
    {
      q: "ليش أدفع أكثر بدل كورس أرخص أو السفر أتعلّم برّا؟",
      a: "لأنك لا تدفع مقابل حصص — تدفع مقابل أن يتولّى فريقٌ كامل مسؤولية وصولك: مدرّب اجتاز تصفية صارمة، منهج مبني على حالتك أنت، متابعة يومية، ومنصة تقيس تقدّمك. الكورس الأرخص يعطيك مادة ثم ينساك؛ والسفر بلا متابعة كثيراً ما يرجع بصاحبه دون تطوّرٍ حقيقي. الفرق هنا أن هناك من يتابعك — ويصحّح المسار معك أسبوعاً بعد أسبوع. إن كانت البدائل المجانية تكفيك، فقرارك محترم.",
    },
    {
      q: "لماذا الأسعار بهذا الشكل؟",
      a: "السعر يغطّي تكلفة حقيقية: مدرّب مؤهَّل ومتفرّغ، منصة تعلّم متكاملة، تكلفة تقييم الذكاء الاصطناعي لنطقك وكتابتك، تطوير المنهج، والمتابعة الشخصية اليومية. ولا نختصر الطريق على حساب الجودة. إذا كان السعر أكثر مما تستطيع، فقرارك محترم.",
    },
    {
      q: "هل تضمنون نتيجة؟",
      a: "لا نضمن نتيجة في أي باقة — لأن النتيجة تعتمد على ممارستك، ولا نستطيع التحكم بها. الذي نلتزم به: مدرّب يعرفك ويتابعك، منهج ومسار مبني على مستواك وهدفك، وجودة الحصص والمتابعة. والذي نطلبه منك بالمقابل: 3-5 ساعات أسبوعياً (داخل الحصص وخارجها)، والاستمرار 3 أشهر على الأقل حتى ترى فرقاً حقيقياً.",
    },
    {
      q: "ماذا لو لم يناسبني بعد الاشتراك؟",
      a: "الاشتراك شهري بلا التزام طويل؛ إذا قررت التوقف، توقف في نهاية الشهر ولن يتجدد. وفي التدريب الفردي، اللقاء المبدئي يوضّح لك قبل الاشتراك إذا كان البرنامج يناسبك أو لا.",
    },
  ],
};

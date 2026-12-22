/**
 * /private copy + data. Two sources only, and nothing invented:
 *   - PRICING (landing-v2/content.js) — both 1:1 packages: ids, names, prices,
 *     the 2,000 plan's features and pricing note.
 *   - Ali's spec for the intensive plan (FLUENTIA-PRIVATE-PAGE-AND-CARDS, §2):
 *     12 private classes + 8 practice sessions a month, the academic mentor
 *     (a different person from the teacher), the long diagnostic session, the
 *     full platform. 2026-12-09 (SEO/GEO phase 3 A): the «usually a native
 *     speaker» and «one month ≈ 3 months of a traditional course» claims were
 *     removed until Ali confirms them (docs/seo/NEEDS-ALI.md #57).
 * Items the repo does NOT state for the 2,000 plan (mentor, platform access)
 * are tagged «في التدريب الفردي المكثّف» rather than claimed for both.
 *
 * Prices are monthly only — no per-day figure anywhere (owner's call, 2026-09-27).
 */
import { faqFor, faqAnchor } from "../../content/faq.js";
import { PRICING } from "../landing-v2/content";
import { PRICES } from "../../content/prices.js";

const vip = PRICING.vipTier;
const intensive = PRICING.intensiveTier;

export const fmt = (n) => n.toLocaleString("en-US");

/** The two packages the form and the comparison offer. Intensive first: it is the default. */
export const PACKAGES = [
  { id: intensive.id, name: intensive.name, short: "التدريب الفردي المكثّف", price: intensive.price, priceFrom: false },
  { id: vip.id, name: vip.name, short: "التدريب الفردي", price: vip.price, priceFrom: false },
];
export const DEFAULT_PKG = intensive.id;

export const CTA = "اطلب التفاصيل";
export const INTENSIVE_TAG = "في التدريب الفردي المكثّف";

/**
 * The answer-first paragraph under the hero (SEO/GEO phase 3 B, war plan §3.5): brand +
 * both prices in one quotable paragraph, then the waiting-list line and the date the
 * facts were last checked against docs/seo/FACTS.md (hand-set; bump when they change).
 */
export const ANSWER = {
  text: `باختصار: التدريب الفردي في أكاديمية طلاقة (Fluentia Academy) بـ ${fmt(vip.price)} ريال شهرياً (8 حصص فردية و4 جلسات ممارسة)، والتدريب الفردي المكثّف بـ ${fmt(intensive.price)} ريال شهرياً (12 حصة فردية و8 جلسات ممارسة)، أونلاين عبر Google Meet مع مدربين ومدربات سعوديين.`,
  waitlist: "تشترك مباشرة، أو تبدأ بلقاء مبدئي مع د. علي.",
  updated: { iso: "2026-12-09", ar: "9 ديسمبر 2026" },
};

/**
 * The four plain questions under the hero (2026-12-17, ChatGPT feedback §3). Facts only from /prices
 * (content/guide/pricing.md): classes ≥ 60 min, practice sessions ≥ 30 min, the two monthly prices, the 53 SAR meeting.
 */
export const QUICK = {
  h2: "باختصار",
  items: [
    { q: "لمين؟", a: "للموظف والمهني اللي يبي يتدرب على مواقف شغله بمعلم خاص ومنهج مبني على مجاله." },
    {
      q: "كم حصة ومدتها؟",
      a: "التدريب الفردي: 8 حصص فردية و4 جلسات ممارسة شهرياً. المكثّف: 12 حصة فردية و8 جلسات ممارسة. الحصة 60 دقيقة على الأقل، وجلسة الممارسة 30 دقيقة على الأقل.",
    },
    { q: "كم السعر؟", a: `التدريب الفردي للموظفين: 8 حصص فردية و4 جلسات ممارسة شهرياً بـ ${fmt(vip.price)} ريال، والمكثّف 12 حصة فردية و8 جلسات ممارسة بـ ${fmt(intensive.price)} ريال.` },
    { q: "يشرح بالعربي؟", a: "المدرب يشرح لك بالعربي وقت ما تحتاج، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي بس." },
    { q: "للموظفين في الرياض", a: "الحصص أونلاين على Google Meet، فما تحتاج مشوار ولا زحمة. مواعيد حصصك الفردية نتفق عليها معك حسب دوامك، وحصص القروبات بعد الساعة 8 مساءً. نخدم الرياض وكل المملكة." },
    { q: "كيف تبدأ؟", a: `تشترك مباشرة من هذي الصفحة، أو تبدأ بلقاء مبدئي مع د. علي رسومه ${PRICES.meeting} ريال وتنخصم من أول شهر.` },
  ],
};

export const HERO = {
  badge: "التدريب الفردي",
  h1: "تدريب إنجليزي فردي مع مدرب سعودي، على مواقف شغلك",
  line: "برنامج إنجليزي مبني عليك أنت.",
  sub: "معلم سعودي يشرح لك بالعربي وقت ما تحتاج، ومرشد أكاديمي يتابعك بالإنجليزي، ومنهج نصممه لمجالك من الصفر.",
  secondary: "قارن الباقتين",
};

/** The orbit around «أنت». Angles are degrees clockwise from 12 o'clock. */
export const ORBIT = [
  { id: "teacher", label: "معلمك الخاص", angle: -50, tone: "sky" },
  { id: "mentor", label: "مرشدك الأكاديمي", angle: 50, tone: "gold" },
  { id: "curriculum", label: "منهجك المصمم", angle: 130, tone: "gold" },
  { id: "platform", label: "المنصّة", angle: 230, tone: "sky" },
];

export const TEAM = {
  label: "فريقك",
  h2: "فريق كامل حولك",
  intro: "ما تتعلم لحالك، ولا يتعلم معك أحد. يشتغل عليك اثنين، كل واحد بدوره، على منهج مبني لك.",
  items: [
    {
      icon: "teacher",
      title: "معلمك الخاص",
      body: "حصص فردية أنت ومعلمك فقط، بمعلم مخصّص لك طوال اشتراكك.",
    },
    {
      icon: "mentor",
      title: "مرشدك الأكاديمي",
      body: "يوجّهك ويتابعك، ويعطيك جلسات ممارسة خاصة تستهدف نقاط ضعفك بالذات.",
      note: "وهو شخص مختلف عن معلمك، عشان يشتغل عليك اثنين كل واحد بدوره.",
      tag: INTENSIVE_TAG,
    },
    {
      icon: "platform",
      title: "منصّة طلاقة كاملة",
      body: "كل المنصّة التعليمية مفتوحة لك طوال اشتراكك.",
      tag: INTENSIVE_TAG,
    },
  ],
};

export const CURRICULUM = {
  label: "المنهج",
  h2: "منهج نصممه لك، مو كتاب جاهز",
  intro: "تصميم منهجك شغل دقيق: يبدأ منك أنت، من مجالك ومواقفك الحقيقية، ويتعدّل معك أول بأول.",
  steps: [
    {
      title: "جلسة تشخيص مطوّلة",
      body: "نجلس معك ونحدد بالضبط: وش تحتاج الإنجليزي فيه، وين تتعثر اليوم، ووش النتيجة اللي تبيها.",
    },
    {
      title: "تصميم منهجك",
      body: "نبني منهج على مجالك ومواقفك الحقيقية، عشان أثر التعلم يبان بسرعة في شغلك أو دراستك.",
    },
    {
      title: "تعديل مستمر",
      body: "مرشدك يتابع تقدمك ويعدّل الخطة على نقاط ضعفك أول بأول.",
    },
  ],
};

/** «في هذه الصفحة»: the old chapter labels (فريقك، أسبوعك، المنهج، قارن، أسئلة) live on here. */
export const JUMP = {
  label: "في هذه الصفحة",
  items: [
    { href: "#whofor", text: "لمين" },
    { href: "#team", text: "فريقك" },
    { href: "#week", text: "أسبوعك" },
    { href: "#curriculum", text: "المنهج" },
    { href: "#compare", text: "قارن" },
    { href: "#after", text: "بعد الاشتراك" },
    { href: "#faq", text: "أسئلة" },
  ],
};

export const WEEK = {
  label: "أسبوعك",
  h2: "شكل أسبوعك",
  intro: "في التدريب الفردي المكثّف.",
  days: [
    { day: "الأحد", kind: "class" },
    { day: "الإثنين", kind: "practice" },
    { day: "الثلاثاء", kind: "class" },
    { day: "الأربعاء", kind: "practice" },
    { day: "الخميس", kind: "class" },
  ],
  chips: {
    class: { title: "حصة فردية", who: "معلمك" },
    practice: { title: "جلسة ممارسة", who: "مرشدك" },
  },
  // FACTS: التدريب الفردي = 2 classes + 1 practice session a week (days illustrative, like the intensive's).
  fardiDays: ["class", null, "practice", null, "class"],
  lead: "التدريب الفردي فيه 3 لقاءات كل أسبوع، والمكثّف 5.",
  perWeek: { int: "5 لقاءات", vip: "3 لقاءات" },
  free: "بدون لقاء",
  line: "5 لقاءات كل أسبوع — تتكلم إنجليزي تقريباً كل يوم.",
  note: "الأيام توضيحية، والمواعيد نتفق عليها معك.",
  stats: [
    { value: "12", label: "حصة فردية في الشهر" },
    { value: "8", label: "جلسات ممارسة في الشهر" },
    { value: "5", label: "لقاءات كل أسبوع" },
  ],
};

/**
 * Comparison rows. `vip` / `int`: a string, or true (included) / false (not
 * included). The 2,000 plan = 2 private classes + 1 practice session a week with
 * the academic mentor (lighter mentor involvement than the intensive) — Ali, 2026-11-17.
 * Dropped (not stated for the 2,000 plan anywhere): «المنصّة التعليمية كاملة» as a row.
 */
/** The goals the academy asks about (same list as FORM.goals). */
export const GOALS_LINE = "وهدفك يحدد وش نركّز عليه:";

/** After checkout. Facts: the start-card paragraph, FAQ 7, packagesSection (renew line, «ننسّق مواعيدك»), FACTS §000 (payment methods). */
export const AFTER = {
  h2: "وش يصير بعد ما تشترك؟",
  steps: [
    { title: "تشترك مباشرة", body: "تختار باقتك وتدفع بمدى أو Apple\u00a0Pay أو البطاقة عبر صفحة آمنة من مُيسّر، والتحويل البنكي خيار ثاني." },
    { title: "تكمّل بياناتك وهدفك", body: "تعرّفنا على مجالك وش تحتاج الإنجليزي فيه." },
    { title: "نرتّب معك أول حصة", body: "ننسّق مواعيدك حسب وقتك وجدول دوامك." },
    { title: "تبدأ برنامجك", body: "حصصك مع معلمك، وجلسات الممارسة مع مرشدك اللي يعدّل الخطة على نقاط ضعفك." },
  ],
};

export const COMPARE = {
  label: "قارن",
  h2: "قارن الباقتين",
  intro: "الباقتين فرديتين بالكامل. الفرق في الإيقاع، وفي جلسات الممارسة مع المرشد الأكاديمي.",
  rows: [
    // no-break spaces keep «3,100 ر.س» and «/ شهرياً» whole when a phone column wraps
    { label: "السعر الشهري", vip: `${fmt(vip.price)}\u00a0ر.س /\u00a0شهرياً`, int: `${fmt(intensive.price)}\u00a0ر.س /\u00a0شهرياً`, strong: true },
    { label: "حصص فردية مع معلمك", vip: "8 في الشهر · حصتان أسبوعياً", int: "12 في الشهر · 3 أسبوعياً" },
    { label: "جلسات ممارسة مع المرشد الأكاديمي", vip: "4 في الشهر · جلسة أسبوعياً",  int: "8 في الشهر · 2 أسبوعياً" },
    { label: "المنهج", vip: "منهج مخصّص يتكيّف معك ومع هدفك", int: "جلسة تشخيص مطوّلة + منهج مصمم لمجالك" },
    { label: "متابعة يومية + تصحيح كتابي ونطق", vip: true, int: true },
    { label: "تدريب على المقابلات والعروض والإلقاء", vip: true, int: true },
    { label: "الإيقاع الأسبوعي", vip: "3 لقاءات كل أسبوع", int: "5 لقاءات كل أسبوع" },
  ],
  vipNote: vip.priceNote,
};

export const FIT = {
  eyebrow: "قبل ما تبدأ",
  headline: "لمن هذا البرنامج",
  intro: "برنامج مكثّف، ويطلب منك التزام. نقولها بوضوح من البداية.",
  forYou: {
    title: "مناسب لك إذا",
    items: [
      "تحتاج تدريباً مكثفاً على مجال محدد",
      "تقدر تلتزم بـ 5 لقاءات أسبوعياً",
      "تبي متابعة شخصية كاملة",
    ],
  },
  notForYou: {
    title: "مو مناسب لك إذا",
    items: [
      "تبي تتعلم على راحتك بدون جدول",
      "تدور على أرخص خيار",
    ],
  },
  groupLink: { label: "شوف باقات المجموعات", href: "/#pricing" },
};

export const FORM = {
  title: "اطلب التفاصيل",
  sub: "نراجع طلبك ونتواصل معك خلال 24 ساعة.",
  fieldPlaceholder: "مثال: تمريض، هندسة مدنية، مبيعات",
  goals: [
    { id: "work", label: "شغلي", path: "" },
    { id: "study", label: "الدراسة أو الابتعاث", path: "" },
    { id: "ielts", label: "IELTS", path: "IELTS" },
    { id: "life", label: "السفر والحياة", path: "" },
  ],
};

// Big update, Phase 3: the private FAQ is the shared single-source FAQ (src/content/faq.js, faqFor("private")).
// The FAQPage JSON-LD in PrivatePage.jsx is built from the same list.
export const FAQ_PRIVATE = {
  eyebrow: "أسئلة",
  headline: "قبل ما تسأل",
  intro: "",
  items: faqFor("private").map((x) => ({ q: x.q, a: x.a, anchor: faqAnchor(x.id), ...(x.id === 22 ? { more: { href: "/guide/ielts-preparation-online-saudi", label: "تفاصيل التحضير للآيلتس" } } : {}) })),
};

export const FINAL = {
  eyebrow: "الخطوة الأولى",
  headline: "ابدأ الآن، ونبني برنامجك عليك.",
  sub: "اشترك مباشرة، أو ابدأ بلقاء مبدئي رسومه 53 ريال تُخصم من أول شهر.",
};

export const STICKY = { title: "التدريب الفردي المكثّف", sub: "اشتراك شهري" };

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
 * are tagged «في الفردي المكثّف» rather than claimed for both.
 *
 * Prices are monthly only — no per-day figure anywhere (owner's call, 2026-09-27).
 */
import { PRICING } from "../landing-v2/content";

const vip = PRICING.vipTier;
const intensive = PRICING.intensiveTier;

export const fmt = (n) => n.toLocaleString("en-US");

/** The two packages the form and the comparison offer. Intensive first: it is the default. */
export const PACKAGES = [
  { id: intensive.id, name: intensive.name, short: "الفردي المكثّف", price: intensive.price, priceFrom: false },
  { id: vip.id, name: vip.name, short: "الفردي", price: vip.price, priceFrom: false },
];
export const DEFAULT_PKG = intensive.id;

export const CTA = "اطلب التفاصيل";
export const INTENSIVE_TAG = "في الفردي المكثّف";

/**
 * The answer-first paragraph under the hero (SEO/GEO phase 3 B, war plan §3.5): brand +
 * both prices in one quotable paragraph, then the waiting-list line and the date the
 * facts were last checked against docs/seo/FACTS.md (hand-set; bump when they change).
 */
export const ANSWER = {
  text: `باختصار: التدريب الفردي في أكاديمية طلاقة (Fluentia Academy) بـ ${fmt(vip.price)} ريال شهرياً (حصتان فرديتان وجلسة ممارسة واحدة أسبوعياً)، والتدريب الفردي المكثّف بـ ${fmt(intensive.price)} ريال شهرياً (12 حصة فردية و8 جلسات ممارسة)، أونلاين عبر Google Meet مع مدربين ومدربات سعوديين.`,
  waitlist: "نستقبل طلاب جدد باستمرار، والمقاعد محدودة فنرتّب الانضمام بالدور.",
  updated: { iso: "2026-12-09", ar: "9 ديسمبر 2026" },
};

export const HERO = {
  badge: "التدريب الفردي · VIP",
  h1: "برنامج إنجليزي مبني عليك أنت.",
  sub: "معلم خاص، مرشد أكاديمي يتابعك، ومنهج نصممه لمجالك من الصفر. لمن يبي أسرع تقدّم ممكن.",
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

export const WEEK = {
  label: "أسبوعك",
  h2: "شكل أسبوعك",
  intro: "في الفردي المكثّف.",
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
export const COMPARE = {
  label: "قارن",
  h2: "قارن الباقتين",
  intro: "الباقتين فرديتين بالكامل. الفرق في الإيقاع، وفي جلسات الممارسة مع المرشد الأكاديمي.",
  rows: [
    // no-break spaces keep «3,100 ر.س» and «/ شهرياً» whole when a phone column wraps
    { label: "السعر الشهري", vip: `${fmt(vip.price)}\u00a0ر.س /\u00a0شهرياً`, int: `${fmt(intensive.price)}\u00a0ر.س /\u00a0شهرياً`, strong: true },
    { label: "حصص فردية مع معلمك", vip: "حصتان أسبوعياً", int: "12 في الشهر · 3 أسبوعياً" },
    { label: "جلسات ممارسة مع المرشد الأكاديمي", vip: "جلسة واحدة أسبوعياً · متابعة أخف",  int: "8 في الشهر · 2 أسبوعياً" },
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
      "تحتاج نتيجة سريعة في مجال محدد",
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
  sub: "نراجع طلبك ونتواصل معك على واتساب خلال ساعات.",
  fieldPlaceholder: "مثال: تمريض، هندسة مدنية، مبيعات",
  goals: [
    { id: "work", label: "شغلي", path: "" },
    { id: "study", label: "الدراسة أو الابتعاث", path: "" },
    { id: "ielts", label: "IELTS", path: "IELTS" },
    { id: "life", label: "السفر والحياة", path: "" },
  ],
};

export const FAQ_PRIVATE = {
  eyebrow: "أسئلة",
  headline: "قبل ما تسأل",
  intro: "",
  items: [
    {
      q: "وش الفرق بين المعلم والمرشد الأكاديمي؟",
      a: "معلمك الخاص يعطيك الحصص الفردية على منهجك. مرشدك الأكاديمي شخص ثاني: يوجّهك ويتابع تقدمك، ويعطيك جلسات ممارسة خاصة تستهدف نقاط ضعفك بالذات. في الفردي عندك جلسة ممارسة أسبوعية مع المرشد، وفي الفردي المكثّف يشتغل عليك الاثنين بإيقاع أوسع: 3 حصص وجلستين ممارسة كل أسبوع.",
    },
    {
      q: "وش يصير في جلسة التشخيص؟",
      a: "جلسة مطوّلة في البداية، نحدد فيها بالضبط أهدافك من الإنجليزي: وين تحتاجه، وين تتعثر اليوم، ووش النتيجة اللي تبيها. منها نصمم منهجك على مجالك، عشان يبان أثر التعلم بسرعة في المكان اللي يهمك.",
    },
    {
      q: "هل المنصّة مشمولة؟",
      a: "نعم. في الفردي المكثّف المنصّة التعليمية كاملة مفتوحة لك طوال اشتراكك.",
    },
    // Phase 3 B: the price, start, cancel and scope answers (facts: docs/seo/FACTS.md).
    // The FAQPage JSON-LD in PrivatePage.jsx is built from these same strings.
    {
      q: "كم سعر التدريب الفردي في أكاديمية طلاقة؟",
      a: `التدريب الفردي ${fmt(vip.price)} ريال شهرياً: حصتان فرديتان وجلسة ممارسة واحدة أسبوعياً مع المرشد الأكاديمي. والتدريب الفردي المكثّف ${fmt(intensive.price)} ريال شهرياً: 12 حصة فردية و8 جلسات ممارسة. الاشتراك شهري بلا التزام طويل.`,
    },
    {
      q: "كيف أبدأ التدريب الفردي؟",
      a: "تقدّم طلب الانضمام لقائمة الانتظار في نحو 5 دقائق، وبعده لقاء مبدئي مع د. علي الأحمد، مؤسس أكاديمية طلاقة، رسومه 53 ريال تُخصم من أول شهر. نستقبل طلاب جدد باستمرار، والمقاعد محدودة فنرتّب الانضمام بالدور.",
    },
    {
      q: "هل أقدر أجرّب قبل ما أشترك؟",
      a: "ما عندنا حصة تجريبية مجانية، والاشتراك شهري، فأول شهر هو تجربتك الحقيقية. وتقدر تلغي التجديد بأي وقت، ويستمر وصولك لين نهاية الشهر المدفوع.",
    },
    {
      q: "هل يشمل التدريب الفردي تحضير IELTS؟",
      a: "نعم، تحضير IELTS متاح ضمن التدريب الفردي والمكثّف فقط. ولاختبار STEP عندنا دورة مستقلة خارج الباقات الفردية، تفاصيلها وسعرها عند التواصل، وما نقدّم تحضير التوفل. ولا نضمن درجة معيّنة: النتيجة تعتمد على التزامك وممارستك.",
    },
  ],
};

export const FINAL = {
  eyebrow: "الخطوة الأولى",
  headline: "ابدأ الآن، ونبني برنامجك عليك.",
  sub: "الطلب ياخذ 5 دقائق تقريباً، وبعده لقاء مبدئي رسومه 53 ريال تُخصم من أول شهر.",
};

export const STICKY = { title: "التدريب الفردي", sub: "بدون التزام" };

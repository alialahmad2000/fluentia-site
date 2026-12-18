/**
 * /elite — the two top tiers («الطلاقة الكاملة» full_fluency, «برنامج النخبة» elite). Copy = the facts of
 * ~/Downloads/FLUENTIA-TOP-TIERS-AND-PRICING-LADDER.md, nothing added: no results, testimonials or numbers beyond it.
 * NO PRICE in this file: prices come from the price table (PRICES via scripts/sync-prices.mjs for the prerendered
 * HTML, then the live site-checkout config). The saving line is computed from those two prices.
 * No outcome promise anywhere on this page (the 4th-month-free line was removed 2026-12-17).
 * Shown, never advertised: not in ads, WhatsApp templates, the wave writer or bot price lists.
 */

export const ELITE_HERO = {
  title: "أقوى ما في طلاقة، لمقعد واحد.",
  titleLines: ["أقوى ما في طلاقة،", "لمقعد واحد."], // the same line, broken where it reads
  forWho: "لأصحاب الأعمال والمدراء واللي يبي أقوى نتيجة بأسرع وقت.",
};

/**
 * The invitation that opens the top-tier band on every packages section (TopTiers.jsx) and the /elite experience block.
 * Order of the read (REDESIGN §3): who it's for + what changes → the experience → the seat → the price → one button.
 * Facts only, all from the spec: daily 1:1, a plan built on their work, daily follow-up from د. علي.
 */
export const TOP_INVITE = {
  title: "إنجليزي على مقاس شغلك.",
  titleLines: ["إنجليزي على", "مقاس شغلك."], // the same line, broken where it reads
  forWho: "لأصحاب الأعمال والمدراء. اجتماعاتك ومقابلاتك وترقيتك الجاية، هي المنهج.",
};

/** Not a sequence (no numbers): three facts of the experience, each a short title + one line. */
export const TOP_EXPERIENCE = [
  { title: "حصة فردية كل يوم", text: "5 أيام في الأسبوع، على وقتك، حتى في الويكند." },
  { title: "خطة مبنية على شغلك", text: "اجتماعاتك، عروضك، إيميلاتك، مقابلاتك." },
  { title: "متابعة يومية من د. علي", text: "يصمم خطتك ويتابعك بنفسه كل يوم، ويرد عليك على الواتساب في نفس اليوم." },
];

/** The founder's signature under the experience (Aref Ruqaa, the site's signature face). */
export const FOUNDER_SIGN = { name: "د. علي الأحمد", role: "مدرّب معتمد في القيادة والتطوير" };

/** Order = the price ladder (most expensive first). `slug` = the checkout slug, `priceKey` = PRICES key. */
export const ELITE_TIERS = [
  {
    slug: "full-fluency",
    priceKey: "full_fluency",
    name: "الطلاقة الكاملة",
    term: "3 شهور، تدفعها مرة وحدة",
    months: 3, // fallback before the server answers (config prices[slug].months)
    oneTime: true,
    unit: "دفعة وحدة لـ 3 شهور، بدون تجديد تلقائي",
    capacity: "مقعد واحد كل ربع سنة",
    // one paragraph in the top-tier band (no outcome promise: Ali 2026-12-17 removed the 4th-month-free line)
    brief: ["التجربة كاملة لـ 3 شهور، بهدف واضح من أول يوم.", "نتابع تقدمك أول بأول، وتتحدّث الخطة حسب مستواك وهدفك."],
    points: [
      { text: "كل ما في «برنامج النخبة» لمدة 3 شهور.", link: "#elite" },
      { text: "نحدد معك هدف واضح من أول يوم: اجتماعاتك بالإنجليزي، أو مقابلتك، أو ابتعاثك." },
      { text: "نتابع تقدمك أول بأول، وتتحدّث الخطة حسب مستواك وهدفك." },
      { saving: true }, // «تدفع مرة وحدة وتوفر <elite×3 − full_fluency> ريال مقارنة بالنخبة 3 شهور.»
    ],
    transferNote: "تقدر تدفع بمدى أو Apple Pay أو البطاقة، أو بتحويل بنكي.",
  },
  {
    slug: "elite",
    priceKey: "elite",
    name: "برنامج النخبة",
    term: "اشتراك شهري",
    months: 1,
    oneTime: false,
    unit: "شهرياً",
    capacity: "مقعد واحد كل شهر",
    brief: ["التجربة كاملة، شهر بشهر.", "اشتراك شهري بدون التزام."],
    points: [
      { text: "حصة فردية كل يوم، 5 أيام في الأسبوع، وعلى وقتك حتى في الويكند." },
      { text: "منهج مفصّل على شغلك أنت: اجتماعاتك، عروضك، إيميلاتك، مقابلاتك." },
      { text: "د. علي يصمم خطتك ويتابعك بنفسه كل يوم." },
      { text: "رد على الواتساب في نفس اليوم." },
      { text: "محاكاة اجتماعات ومقابلات حقيقية مع المرشد الأكاديمي." },
      { text: "تقرير تقدّم كل أسبوع يوضح وين كنت ووين وصلت." },
      { text: "اشتراك شهري بدون التزام." },
    ],
  },
];

export const ELITE_AFTER = {
  title: "بعد الدفع",
  text: "د. علي بيتواصل معك بنفسه خلال ساعات عشان نبني خطتك.",
  ask: "عندك سؤال قبل ما تحجز؟",
  askLink: "كلّمنا على واتساب",
  waText: "السلام عليكم، عندي سؤال عن برنامج النخبة والطلاقة الكاملة",
};

/**
 * /elite — the two top tiers («الطلاقة الكاملة» full_fluency, «برنامج النخبة» elite). Copy = the facts of
 * ~/Downloads/FLUENTIA-TOP-TIERS-AND-PRICING-LADDER.md, nothing added: no results, testimonials or numbers beyond it.
 * NO PRICE in this file: prices come from the price table (PRICES via scripts/sync-prices.mjs for the prerendered
 * HTML, then the live site-checkout config). The saving line is computed from those two prices.
 * The 4th-month line is the ONLY guarantee allowed, and only under full_fluency.
 * Shown, never advertised: not in ads, WhatsApp templates, the wave writer or bot price lists.
 */

export const ELITE_HERO = {
  title: "أقوى ما في طلاقة، لمقعد واحد.",
  titleLines: ["أقوى ما في طلاقة،", "لمقعد واحد."], // the same line, broken where it reads
  forWho: "لأصحاب الأعمال والمدراء واللي يبي أقوى نتيجة بأسرع وقت.",
};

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
    points: [
      { text: "كل ما في «برنامج النخبة» لمدة 3 شهور.", link: "#elite" },
      { text: "نحدد معك هدف واضح من أول يوم: اجتماعاتك بالإنجليزي، أو مقابلتك، أو ابتعاثك." },
      { text: "إذا ما وصلت لهدفك خلال 3 شهور، نكمل معك الشهر الرابع مجاناً." },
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
    points: [
      { text: "حصة فردية كل يوم، 5 أيام في الأسبوع، وعلى وقتك حتى في الويكند." },
      { text: "منهج مفصّل على شغلك أنت: اجتماعاتك، عروضك، إيميلاتك، مقابلاتك." },
      { text: "د. علي الأحمد، مؤسس طلاقة، يصمم خطتك ويتابعك بنفسه كل يوم." },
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

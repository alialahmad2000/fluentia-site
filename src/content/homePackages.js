/**
 * The four packages as the homepage shows them: name, one line, and the «داخل الباقة» rows.
 *
 * ONE source for the visible cards (src/pages/preview-light/sections/PreviewPackages.jsx) and for the structured data
 * (scripts/guide/org.mjs packages() -> the homepage Course JSON-LD in index.html, llms.txt, the pricing guide page), so the
 * JSON-LD can never describe a package differently from the page. Prices are NOT here: src/content/prices.js.
 * Approved copy (round 2): change a word here only with Ali's approval. Plain data, no imports (Node reads it at build time).
 */
export const HOME_PACKAGES = {
  fardi: {
    name: "التدريب الفردي",
    short: "التدريب الفردي",
    desc: "8 حصص فردية + 4 جلسات ممارسة بالشهر",
    inside: [
      "حصتين فرديتين بالأسبوع مع مدربك السعودي",
      "جلسة ممارسة بالأسبوع مع مرشد أكاديمي، تتكلم فيها إنجليزي بس",
      "منهج مخصّص على هدفك",
      "تصحيح لكتابتك وتسجيلات نطقك",
      "تدريب على المقابلات والعروض والاجتماعات",
      "تحضير الآيلتس داخل الباقة بنفس السعر",
      "المنصة كاملة طول اشتراكك",
    ],
  },
  intensive: {
    name: "التدريب الفردي المكثّف",
    short: "التدريب الفردي المكثّف",
    desc: "12 حصة فردية + 8 جلسات ممارسة بالشهر",
    inside: [
      "12 حصة فردية بالشهر مع مدربك السعودي",
      "8 جلسات ممارسة مع مرشد أكاديمي على نقاط ضعفك",
      "منهج مصمم لمجالك، يبدأ بجلسة تشخيص مطوّلة",
      "متابعة يومية وتصحيح لكتابتك ونطقك",
      "تحضير الآيلتس داخل الباقة بنفس السعر",
      "المنصة كاملة طول اشتراكك",
    ],
  },
  tamayuz: {
    name: "تميّز · قروب وحصص خاصة",
    short: "تميّز",
    desc: "8 حصص جماعية + 4 حصص فردية بالشهر",
    inside: [
      "كل مزايا أساس",
      "4 حصص فردية شهرياً (حصة كل أسبوع)",
      "تقييم أسبوعي + خطة تطوير شخصية",
      "بنك أسئلة حصري + مكتبة دروس كاملة",
      "محتوى مسجّل ترجع له أي وقت",
    ],
  },
  asas: {
    name: "أساس · القروب الصغير",
    short: "أساس",
    desc: "8 حصص جماعية بالشهر · 7 طلاب كحد أقصى",
    inside: [
      "8 حصص جماعية شهرياً",
      "حد أقصى 7 طلاب في الكلاس",
      "المنصة التعليمية كاملة",
      "تقييم شهري + متابعة من المدرّب",
      "مجتمع طلاب داعم داخل المنصة",
    ],
  },
};

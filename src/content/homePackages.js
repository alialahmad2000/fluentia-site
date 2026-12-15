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
    name: "الفردي العادي",
    desc: "تدريب خاص بوتيرة ثابتة، أنت ومدربك فقط.",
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
    name: "الفردي المكثّف",
    desc: "أكثر ممارسة بالأسبوع وأسرع تقدّم، بجدول يمشي على وقتك.",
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
    name: "تميّز",
    desc: "قروب صغير، ومعه حصة خاصة كل أسبوع.",
    inside: [
      "كل مزايا أساس",
      "4 حصص فردية شهرياً (حصة كل أسبوع)",
      "تقييم أسبوعي + خطة تطوير شخصية",
      "بنك أسئلة حصري + مكتبة دروس كاملة",
      "محتوى مسجّل ترجع له أي وقت",
    ],
  },
  asas: {
    name: "أساس",
    desc: "ابدأ مع قروب صغير وحصص مباشرة.",
    inside: [
      "8 حصص جماعية شهرياً",
      "حد أقصى 7 طلاب في الكلاس",
      "المنصة التعليمية كاملة",
      "تقييم شهري + متابعة من المدرّب",
      "مجتمع طلاب داعم داخل المنصة",
    ],
  },
};

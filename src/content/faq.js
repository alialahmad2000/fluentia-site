/**
 * THE FAQ: one data source for every page that shows questions (big update, Phase 3).
 * The 32 Q&As are the approved copy, word for word (Q32 «هل المدرب يشرح بالعربي؟» approved by Ali 2026-12-17). Do not edit a string here without Ali's approval.
 *
 * Consumers:
 *   /guide/faq  -> scripts/guide/faq-html.mjs ({{faq_g1}}..{{faq_g7}} slots in content/guide/faq.md)
 *   /prices     -> scripts/guide/faq-html.mjs ({{faq_prices}} slot in content/guide/pricing.md)
 *   /           -> src/pages/preview-light/PreviewLight.jsx (faqFor("home")) via NextLanding HomeFaq
 *   /private    -> src/pages/private/PrivatePage.jsx (faqFor("private"))
 *   /meeting    -> src/pages/meeting/MeetingExplainer.jsx (faqFor("meeting"))
 * The FAQPage JSON-LD of each page is built from faqFor(page), and scripts/check-faq-jsonld.mjs fails the build
 * when the JSON-LD in a built page differs from the Q&As visible on it.
 * Plain data (no JSX, no imports) so Node build scripts and the React bundle can both read it.
 * Q22 carries a «تفاصيل التحضير للآيلتس» link to /guide/ielts-preparation-online-saudi, rendered OUTSIDE the answer text (faq-html.mjs, privateContent.js).
 */

export const FAQ_GROUPS = [
  { id: "g1", title: "الأسعار والباقات" },
  { id: "g2", title: "الأوقات والحصص" },
  { id: "g3", title: "التجربة وتحديد المستوى" },
  { id: "g4", title: "المدربين والمرشدين" },
  { id: "g5", title: "الآيلتس والاختبارات والشهادة" },
  { id: "g6", title: "الدراسة والمنصة" },
  { id: "g7", title: "العمر والتسجيل" },
];

/** The three meeting-specific questions (only on /meeting). ids m1..m3. */
export const MEETING_ONLY = [
  { id: "m1", q: "وش يصير في اللقاء المبدئي؟", a: "15 إلى 20 دقيقة مع د. علي على Google Meet. نفهم هدفك ومستواك، ونقول لك وش الباقة الفردية اللي تناسبك." },
  { id: "m2", q: "اللقاء إلزامي؟", a: "لا، اختياري. تقدر تشترك في التدريب الفردي مباشرة بدونه." },
  { id: "m3", q: "الـ 53 ريال تنخصم؟", a: "إيه، تنخصم من أول شهر لما تشترك." },
];

/** Which questions each page shows, in the page's order (numbers = the 31; "m1".. = MEETING_ONLY). */
export const PAGE_ORDER = {
  // Q32 belongs to g4 (المدربين والمرشدين), so on /guide/faq it is shown right after Q21.
  guide: [...Array.from({ length: 21 }, (_, i) => i + 1), 32, ...Array.from({ length: 10 }, (_, i) => i + 22)],
  home: [1, 2, 7, 10, 15, 28, 32, 25, 6],
  prices: [1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 32],
  private: [19, 32, 20, 21, 14, 9, 22, 15, 16],
  meeting: [15, "m1", "m2", "m3"],
};

/** Every Q&A, tagged with the pages it appears on (derived from PAGE_ORDER). */
export const FAQ = [
  { id: 1, group: "g1", home: true, q: "كم سعر الدورة؟ وهل الأسعار شهرية؟", a: "أسعارنا شهرية، وعندنا أربع باقات: أساس 780 ريال، تميّز 1,555 ريال، التدريب الفردي 2,070 ريال، والتدريب الفردي المكثّف 3,100 ريال. كل باقة تختلف في عدد الحصص ونوع التدريب والمتابعة." },
  { id: 2, group: "g1", home: true, q: "وش الفرق بين الباقات؟", a: "أساس: 8 حصص جماعية بالشهر. تميّز: 8 حصص جماعية + 4 حصص فردية بالشهر. التدريب الفردي: 8 حصص فردية + 4 جلسات ممارسة بالشهر. التدريب الفردي المكثّف: 12 حصة فردية + 8 جلسات ممارسة بالشهر. القروب بحد أقصى 7 طلاب، والحصص الفردية لك وحدك مع مدربك، وجلسات الممارسة فردية مع مرشد أكاديمي." },
  { id: 3, group: "g1", home: false, q: "الاشتراك شهري ولا بالترم؟", a: "شهري، وما فيه عقد ترم أو سنة. يتجدد تلقائياً كل شهر، وتقدر توقف التجديد متى ما قررت." },
  { id: 4, group: "g1", home: false, q: "عندكم تابي أو تمارا؟ وش طرق الدفع؟", a: "حالياً ما عندنا تابي ولا تمارا. تقدر تدفع بمدى أو Apple Pay أو البطاقة، أو بالتحويل البنكي بنفس السعر." },
  { id: 5, group: "g1", home: false, q: "فيه خصم إذا اشتركت كم شهر مقدم؟", a: "الاشتراك شهري، وما عندنا خصم على الدفع لعدة أشهر مقدماً." },
  { id: 6, group: "g1", home: true, q: "وإذا ما ناسبتني الباقة؟", a: "اشتراكك شهري. تقدر توقف التجديد أي وقت، ويستمر اشتراكك لين نهاية الشهر اللي دفعته، وما يتجدد عليك الشهر اللي بعده." },
  { id: 7, group: "g2", home: true, q: "متى أبدأ بعد الاشتراك؟", a: "القروب يبدأ عند اكتماله، بلا تاريخ بدء ثابت. والتدريب الفردي ننسّق معك موعد أول حصة حسب جدولك." },
  { id: 8, group: "g2", home: false, q: "متى أوقات القروبات؟", a: "القروب حصتين بالأسبوع، بعد الساعة 8 بالليل. الأيام والوقت بالضبط حسب القروب المتاح." },
  { id: 9, group: "g2", home: false, q: "أنا موظف، أقدر أختار وقت يناسب دوامي؟", a: "القروبات بعد الساعة 8 بالليل. والتدريب الفردي نرتّب مواعيده معك حسب جدولك." },
  { id: 10, group: "g2", home: true, q: "كم مدة الحصة؟", a: "الحصة الجماعية أو الفردية ما تقل عن 60 دقيقة، وغالباً تزيد حسب الدرس. وجلسة الممارسة مع المرشد الأكاديمي ما تقل عن 30 دقيقة." },
  { id: 11, group: "g2", home: false, q: "كم حصة عندي بالأسبوع؟", a: "أساس: حصتين جماعية. تميّز: حصتين جماعية وحصة فردية. التدريب الفردي: حصتين فردية وجلسة ممارسة. المكثّف: 3 حصص فردية وجلستين ممارسة." },
  { id: 12, group: "g2", home: false, q: "الحصص مباشرة ولا مسجلة؟", a: "مباشرة على Google Meet مع مدربك، مو فيديوهات مسجلة. وتقدر ترجع لتسجيل حصتك داخل المنصة." },
  { id: 13, group: "g2", home: false, q: "كم طالب في القروب؟", a: "7 طلاب كحد أقصى، وكلهم على مستوى قريب من مستواك." },
  { id: 14, group: "g2", home: false, q: "جلسات الممارسة مع مجموعة ولا فردية؟", a: "فردية، أنت والمرشد الأكاديمي بس. المرشد شخص غير مدربك، والجلسة كلها بالإنجليزي." },
  { id: 15, group: "g3", home: true, q: "عندكم حصة تجريبية مجانية؟", a: "ما عندنا حصة تجريبية، بس عندنا اختبار تحديد مستوى مجاني يعرّفك وين مستواك ومن وين تبدأ. وللتدريب الفردي تقدر تحجز لقاء مبدئي اختياري مع د. علي (15 إلى 20 دقيقة) بـ 53 ريال تنخصم من أول شهر لما تشترك." },
  { id: 16, group: "g3", home: false, q: "أقدر أبدأ من الصفر؟ حتى الحروف؟", a: "أكيد. نبدأ معك من الصفر حتى الحروف، وما تحتاج أي معرفة سابقة." },
  { id: 17, group: "g3", home: false, q: "كيف تحددون مستواي؟", a: "ابدأ باختبار تحديد المستوى المجاني، ومنه نعرف نقطة البداية المناسبة لك ونوجّهك للمسار اللي يناسب هدفك." },
  { id: 18, group: "g3", home: false, q: "كم شهر أحتاج عشان أتكلم؟", a: "ما فيه مدة وحدة تناسب الكل، وما نقدر نحدد لك موعد مضمون. يعتمد على مستواك، وانتظامك في الحصص، وكم تمارس برا الحصص. ونتابع تقدمك أول بأول." },
  { id: 19, group: "g4", home: false, q: "وش جنسية المدربين؟ وعندكم مدربات؟", a: "كل المدربين والمدربات في طلاقة سعوديين، رجال ونساء." },
  { id: 20, group: "g4", home: false, q: "أقدر أطلب مدرب أو مدربة؟", a: "قل لنا تفضيلك وقت التسجيل، ونتأكد لك من التوفر قبل ما نثبت الجدول." },
  { id: 21, group: "g4", home: false, q: "المرشد الأكاديمي هو نفسه المدرب؟", a: "لا، شخص ثاني. مدربك السعودي يعطيك الحصص، والمرشد الأكاديمي يمارس معك المحادثة بالإنجليزي بس." },
  { id: 22, group: "g5", home: false, q: "عندكم تحضير آيلتس IELTS؟", a: "إيه، بطريقتين. مع مدرب: داخل باقتي التدريب الفردي والمكثّف بنفس السعر، بدون رسوم زيادة، وباقات القروب ما تشمله. وبدون مدرب: برنامج آيلتس للدراسة الذاتية، خطة 12 أسبوع مستقلة عن الباقات الشهرية. تفاصيله وتجربته في صفحة آيلتس fluentia.academy/ielts." },
  { id: 23, group: "g5", home: false, q: "عندكم تحضير ستيب أو توفل؟", a: "عندنا برنامج ستيب للدراسة الذاتية، مستقل عن الباقات الشهرية: خطة 12 أسبوع بدون مدرب وبدون حصص مباشرة. تفاصيله وتجربته في صفحة ستيب fluentia.academy/step. والتوفل غير متاح حالياً." },
  { id: 24, group: "g5", home: false, q: "هل طلاقة معتمدة من IELTS؟", a: "لا، ما نقول إننا جهة معتمدة من IELTS ولا ننظّم الاختبار. نجهزك له في الباقات الفردية مع مدرب، أو ببرنامج للدراسة الذاتية، والاختبار الرسمي تسجل فيه عن طريق جهته." },
  { id: 25, group: "g5", home: true, q: "هل تضمنون نتيجة أو درجة؟", a: "ما نضمن درجة أو مستوى معيّن. اللي نلتزم فيه هو التدريب والمتابعة وخطة على مستواك وهدفك، والنتيجة تعتمد كمان على التزامك وممارستك." },
  { id: 26, group: "g5", home: false, q: "تعطون شهادة؟", a: "إيه، شهادة اجتياز مستوى من أكاديمية طلاقة لما تخلص متطلبات المستوى. الشهادة من الأكاديمية، مو شهادة حكومية." },
  { id: 27, group: "g5", home: false, q: "طلاقة مرخصة؟", a: "معهد الطلاقة والمعرفة منشأة مسجلة في السعودية بسجل تجاري. والسجل التجاري مو اعتماد تعليمي حكومي، وشهادة المستوى تصدر من أكاديمية طلاقة." },
  { id: 28, group: "g6", home: true, q: "الدراسة أونلاين ولا حضوري؟", a: "أونلاين بالكامل، والحصص مباشرة على Google Meet. ما عندنا مركز حضوري." },
  { id: 29, group: "g6", home: false, q: "وش فيه في منصة طلاقة؟", a: "دروسك وتمارينك وتسجيلات حصصك وتقدّمك في مكان واحد، وفيها أدوات للمفردات والقراءة والاستماع وتقييم نطقك وكتابتك بين الحصص." },
  { id: 30, group: "g6", home: false, q: "المنصة مجانية؟", a: "المنصة داخلة في باقتك بدون أي رسوم زيادة، وتدخلها من الجوال أو الكمبيوتر طول اشتراكك." },
  { id: 31, group: "g7", home: false, q: "من أي عمر تقبلون؟", a: "من 12 إلى 17 سنة تسجل بنفسك بموافقة ولي أمرك، ومن 18 سنة وفوق تسجل بنفسك مباشرة. واللي أصغر من 12 سنة يسجله ولي أمره." },
  { id: 32, group: "g4", home: true, q: "هل المدرب يشرح بالعربي؟", a: "إيه، المدرب يشرح لك بالعربي وقت ما تحتاج، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي بس." },
].map((x) => ({ ...x, pages: Object.keys(PAGE_ORDER).filter((p) => PAGE_ORDER[p].includes(x.id)) }));

const BY_ID = new Map([...FAQ, ...MEETING_ONLY].map((x) => [x.id, x]));

/** The Q&As of a page, in its order: [{ id, q, a, group? }]. */
export function faqFor(page) {
  const ids = PAGE_ORDER[page];
  if (!ids) throw new Error(`faq: unknown page «${page}»`);
  return ids.map((id) => BY_ID.get(id));
}

/** Anchor id of a question: `faq-q15`, `faq-m1`. Same on every page, so a link to /guide/faq#faq-q15 lands on it. */
export const faqAnchor = (id) => `faq-${typeof id === "number" ? "q" + id : id}`;

/** Questions of one group on /guide/faq. */
export const faqGroup = (groupId) => FAQ.filter((x) => x.group === groupId);

/** FAQPage JSON-LD for a page: exactly its visible Q&As, same order, same strings. */
export function faqLd(page) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqFor(page).map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
  };
}

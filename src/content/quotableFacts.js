/**
 * «طلاقة باختصار»: six sentences that each stand alone when quoted (Ali, 2026-12-17,
 * FLUENTIA-RIYADH-AND-ARABIC-FACTS §3). Plain data so the React pages and the Node build
 * (llms.txt head, scripts/build-guide.mjs) read the same text. Prices come from prices.js.
 * The same six sentences are written out in content/guide/ai.md (with {{price:…}} tokens): keep them in step.
 * Riyadh is the market we serve, not a location: no Riyadh branch, office or centre. The legal address is Madinah.
 */
import { PRICES, fmt } from "./prices.js";

export const QUOTABLE_TITLE = "طلاقة باختصار";

export const QUOTABLE = [
  "أكاديمية طلاقة (Fluentia Academy) أكاديمية سعودية تعلّم الإنجليزي للكبار بحصص مباشرة أونلاين على Google Meet، وتخدم الموظفين في الرياض وكل مناطق المملكة.",
  "المدرب يشرح بالعربي وقت ما يحتاج المتعلّم، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي فقط.",
  `التدريب الفردي للموظفين: 8 حصص فردية و4 جلسات ممارسة شهرياً بـ ${fmt(PRICES.fardi)} ريال، والمكثّف 12 حصة فردية و8 جلسات ممارسة بـ ${fmt(PRICES.fardi_intensive)} ريال.`,
  `القروب الصغير حتى 7 متعلّمين بعد الساعة 8 مساءً: أساس ${fmt(PRICES.asas)} ريال شهرياً، وتميّز ${fmt(PRICES.tamayuz)} ريال ومعه 4 حصص فردية.`,
  "تحضير الآيلتس في طلاقة فردي فقط، وداخل باقتي التدريب الفردي والمكثّف بنفس السعر، بدون ضمان درجة.",
  "الاسم النظامي معهد الطلاقة والمعرفة، الرقم الوطني الموحد 7052299927، والعنوان النظامي المدينة المنورة، والدراسة أونلاين بالكامل بدون مراكز حضورية.",
];

/**
 * The packages section as `/` (React: src/pages/preview-light/sections/PreviewPackages.jsx) and `/prices`
 * (static HTML: scripts/guide/packages-html.mjs) show it. ONE source for the copy, the card data, the two tables and the
 * picker rules, so the two pages cannot drift. Big update, Phase 2. Plain data and pure functions, no JSX (Node reads it at build time).
 * Names + one-liners come from homePackages.js, prices from prices.js. Never a start date, never a seat number: seats are live
 * (src/inner-light/seats.js reads them from the server; the HTML only carries an empty, height-reserved line).
 *
 * Hierarchy (Round 2, N4): المكثّف is the flagship of the private track. It is `highlight: true` (the one navy card), comes first
 * in its track and in the private comparison, and is the only card with `label` and `result`. Group cards stay as they were.
 */
import { HOME_PACKAGES as HP } from "./homePackages.js";
import { PRICES } from "./prices.js";

export const fmtPrice = (n) => Number(n).toLocaleString("en-US");

export const COPY = {
  heading: "وش طريقة التعلّم اللي تناسبك؟",
  renew: "اشتراك شهري يتجدد تلقائياً، وتقدر تلغي التجديد أي وقت.",
  policyLabel: "سياسة الاشتراك والإلغاء والاسترداد",
  policyHref: "/subscription-policy",
  /* Ali 2026-12-17 (FLUENTIA-RIYADH-AND-ARABIC-FACTS): two plain facts shown under the renew line on / and /prices. */
  arabicLine: "المدرب يشرح لك بالعربي وقت ما تحتاج، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي بس.",
  riyadhLine: "أكاديمية سعودية أونلاين، نخدم الرياض وكل المملكة.",
  groupStart: "المجموعة تبدأ عند اكتمالها، بلا تاريخ بدء ثابت",
  privateAvail: "ننسّق مواعيدك حسب وقتك بعد الاشتراك",
  liveDur: "الحصص المباشرة: 60 دقيقة على الأقل",
  practiceDur: "جلسات الممارسة: 30 دقيقة على الأقل",
  tamayuzNote: "بدل القروب بس، تاخذ 4 حصص فردية زيادة كل شهر، مع تقييم أسبوعي وخطة تطوير خاصة فيك.",
  who: "لمين هذي الباقة؟",
  inside: "داخل الباقة",
  perMonth: "ريال شهرياً",
  compareHeading: "الفرق بين باقتي التدريب الفردي",
  fitHeading: "وش الباقة اللي تناسبك؟",
  pickerHeading: "ساعدني أختار",
  pathsStart: "مستعد تبدأ؟ اختر باقتك واشترك.",
  pathsUnsure: `مو واضح من وين البداية؟ اختبار المستوى مجاني، واللقاء القصير مع د. علي بـ ${fmtPrice(PRICES.meeting)} ريال (للتدريب الفردي).`,
};

export const TRACKS = [
  { id: "group", anchor: "rp-track-group", name: "القروب الصغير", priceLine: `من ${fmtPrice(PRICES.asas)} ريال شهرياً`, blurb: "تتعلم مباشرة مع مجموعة بحد أقصى 7 طلاب.", cards: ["asas", "tamayuz"] },
  { id: "private", anchor: "rp-track-private", name: "التدريب الفردي", priceLine: `من ${fmtPrice(PRICES.fardi)} ريال شهرياً`, blurb: "مدرب خاص ومنهج على هدفك وجدولك.", cards: ["intensive", "fardi"] },
];

/** id → card. `pkg` = the key in prices.js, `slug` = the checkout slug (and the seat counter's key), `cta` = the button label.
 *  `sessions` (private only) = [classes, practice sessions] a month; the value line is computed from it and the price below. */
export const CARDS = {
  asas: {
    id: "asas", slug: "asas", pkg: "asas", name: HP.asas.name, short: HP.asas.short, desc: HP.asas.desc, price: PRICES.asas, group: true,
    cta: "اشترك في أساس",
    nums: [["2", "حصة جماعية بالأسبوع"], ["7", "طلاب كحد أقصى"]],
    who: ["للطلاب واللي يبي يبدأ بقروب صغير وميزانية أخف.", "للي يبي يبني أساسه خطوة خطوة مع مجموعة على مستواه."],
    inside: HP.asas.inside,
  },
  tamayuz: {
    id: "tamayuz", slug: "tamayuz", pkg: "tamayuz", name: HP.tamayuz.name, short: HP.tamayuz.short, desc: HP.tamayuz.desc, price: PRICES.tamayuz, group: true,
    cta: "اشترك في تميّز",
    priceNote: COPY.tamayuzNote,
    nums: [["2", "حصة جماعية بالأسبوع"], ["1", "حصة فردية بالأسبوع"]],
    who: ["للي يحب جو القروب، ويبي معه حصة خاصة على أصعب شي عليه.", "للي يبي متابعة أقرب من القروب العادي."],
    inside: HP.tamayuz.inside,
  },
  fardi: {
    id: "fardi", slug: "private", pkg: "fardi", name: HP.fardi.name, short: HP.fardi.short, desc: HP.fardi.desc, price: PRICES.fardi, sessions: [8, 4],
    cta: "ابدأ التدريب الفردي",
    nums: [["2", "حصة فردية بالأسبوع"], ["1", "جلسة ممارسة بالأسبوع"]],
    numsNote: "8 حصص فردية و4 جلسات ممارسة بالشهر",
    who: ["للموظف اللي يبي يقوّي إنجليزيه للشغل والمحادثة بجدول ثابت.", "للي يحضّر للآيلتس ويبي مدرب خاص.", "للي جدوله ما يسمح بأكثر من حصتين بالأسبوع."],
    inside: HP.fardi.inside,
  },
  intensive: {
    id: "intensive", slug: "intensive", pkg: "fardi_intensive", name: HP.intensive.name, short: HP.intensive.short, desc: HP.intensive.desc, price: PRICES.fardi_intensive, highlight: true, sessions: [12, 8],
    label: "البرنامج الأقوى",
    // past students' experience, never a promise (no «نضمن», no number)
    result: "من تجربة طلابنا السابقين: أثر المكثّف يبان من أول شهر.",
    cta: "ابدأ التدريب الفردي المكثّف",
    nums: [["3", "حصص فردية بالأسبوع"], ["2", "جلسة ممارسة بالأسبوع"]],
    numsNote: "12 حصة فردية و8 جلسات ممارسة بالشهر",
    who: ["لأصحاب المناصب وأصحاب الأعمال اللي الإنجليزي جزء من شغلهم اليومي.", "للي يبي يتكلم إنجليزي تقريباً كل يوم، مو مرتين بالأسبوع.", "للي يبي منهج مبني على مجاله بالضبط، وجدول مرن حسب وقته."],
    inside: HP.intensive.inside,
  },
};
for (const c of Object.values(CARDS)) {
  c.priceUnder = `${fmtPrice(c.price)} ${COPY.perMonth}`;
  c.durLines = c.group ? [COPY.liveDur] : [COPY.liveDur, COPY.practiceDur];
  // the value line: every live meeting of the month (classes + practice) and what one costs. Rounded down, hence «حوالي».
  if (c.sessions) {
    const total = c.sessions[0] + c.sessions[1];
    const at = c.numsNote.indexOf(` و${c.sessions[1]} `); // «12 حصة فردية» | «و8 جلسات ممارسة بالشهر»: the legend of the marks
    if (at < 0) throw new Error(`packagesSection: ${c.id}: numsNote does not match sessions`);
    c.numsParts = [c.numsNote.slice(0, at), c.numsNote.slice(at + 1)];
    c.value = { total, each: Math.floor(c.price / total) };
    c.valueLine = [`${total} جلسة مباشرة بالشهر`, `حوالي ${fmtPrice(c.value.each)} ريال للجلسة`];
  }
  // availability: group = the live seat line (never in this file) + the start line; private = no counter
  c.availLine = c.group ? COPY.groupStart : COPY.privateAvail;
}

export const COMPARE = {
  head: ["", "التدريب الفردي المكثّف", "التدريب الفردي"],
  top: 1, // the flagship column, highlighted in every rendering
  rows: [
    ["الحصص الفردية بالشهر", "12", "8"],
    ["جلسات الممارسة بالشهر", "8", "4"],
    ["المنهج", "مصمم لمجالك ويبدأ بجلسة تشخيص", "مخصص على هدفك"],
    ["المتابعة", "يومية", "شخصية"],
  ],
};

export const FIT = [
  { need: "أبي أبدأ بميزانية أخف", card: "asas", answer: "أساس" },
  { need: "أبي قروب ومعه حصص خاصة", card: "tamayuz", answer: "تميّز" },
  { need: "أبي أقوّي إنجليزي الشغل أو أستعد للآيلتس", card: "fardi", answer: "التدريب الفردي" },
  { need: "أحتاج تدريب مكثف على مجالي", card: "intensive", answer: "التدريب الفردي المكثّف" },
];

export const MALAK = {
  // the student's own words (src/data/stories.js), not paraphrased
  quote: "سووا لي منهج خاص بمجالي",
  line: "حتى الكلمات اللي أتعلمها هي نفسها اللي أحتاجها بشغلي.",
  who: "ملاك، قائدة فريق تسويق بإحدى الشركات، تدريب فردي",
  linkLabel: "شوف قصتها كاملة",
  href: "/stories?s=malak",
};

export const PICKER = {
  questions: [
    { id: "goal", label: "هدفك", options: [["work", "الشغل"], ["talk", "المحادثة"], ["study", "الدراسة أو الآيلتس"]] },
    { id: "mode", label: "تفضّل قروب ولا فردي؟", options: [["group", "قروب"], ["private", "فردي"]] },
    { id: "budget", label: "ميزانيتك الشهرية", options: [["low", "أقل من 1,000"], ["mid", "1,000 إلى 1,999"], ["high", "2,000 إلى 3,099"], ["top", "3,100 أو أكثر"]] },
  ],
  result: (name) => `حسب إجاباتك، نرشّح لك باقة ${name}`,
  notes: {
    over: `التدريب الفردي يبدأ من ${fmtPrice(PRICES.fardi)} ريال شهرياً، فالأقرب لميزانيتك أساس.`,
    ielts: "تحضير الآيلتس مع مدرب داخل باقتي التدريب الفردي فقط.",
    fast: `وإذا تبي الأسرع، التدريب الفردي المكثّف فيه ${CARDS.intensive.sessions[0] + CARDS.intensive.sessions[1]} جلسة بالشهر بدل ${CARDS.fardi.sessions[0] + CARDS.fardi.sessions[1]}.`,
  },
};

/**
 * answers {goal, mode, budget} → { id, note? }. Pure and self-contained: scripts/guide/packages-html.mjs inlines this
 * function (Function.prototype.toString) into /prices, so it must not reference anything outside itself.
 * Rules: mode picks the track; budget picks the card inside it (a private pick with under 1,000 falls back to أساس, with a note);
 * Ali 2026-12-22: private + 3,100 or more → المكثّف for every goal (IELTS included); private + 2,000–3,099 → التدريب الفردي with a
 * one-line note that المكثّف is the fastest. Group logic unchanged; goal «الدراسة أو الآيلتس» + group → IELTS note.
 */
export function recommend(a) {
  if (a.mode === "group") {
    return { id: a.budget === "low" ? "asas" : "tamayuz", note: a.goal === "study" ? "ielts" : "" };
  }
  if (a.budget === "low") return { id: "asas", note: "over" };
  if (a.budget === "top") return { id: "intensive", note: "" };
  if (a.budget === "high") return { id: "fardi", note: "fast" };
  return { id: "fardi", note: "" };
}

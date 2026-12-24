/**
 * /careers?preview=1 — «وضع المعاينة». Answers every hiring-interview action
 * locally, with the same wording the edge function uses (fluentia-lms
 * supabase/functions/hiring-interview/index.ts), so the whole applicant journey
 * can be walked through without saving anything or calling the server.
 * The screening steps and the end-of-interview pay block are the real ones
 * (verbatim); the free chat questions are a fixed sample (the real assistant
 * writes them from the applicant's answers).
 */

import { GEN_FIELDS } from "./general";
// the job wording is ~80 KB and only the preview needs it, so it loads on demand
let PREVIEW_JOBS = {}, PREVIEW_SHARED = {}, KSA_ONLY = [];

const G = (g, m, f) => (g === "f" ? f : m);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const VOICE_KEY_LINE = (g) => G(g,
  "ترى التسجيلات الصوتية هي أهم جزء في طلبك، وعليها نعتمد بشكل أساسي في الاختيار — خذ وقتك، اختار مكان هادي، وتكلم بطبيعتك كأنك في مكالمة حقيقية.",
  "ترى التسجيلات الصوتية هي أهم جزء في طلبك، وعليها نعتمد بشكل أساسي في الاختيار — خذي وقتك، اختاري مكان هادي، وتكلمي بطبيعتك كأنك في مكالمة حقيقية.");
// Sales screening since 2026-11-16 (flow 4): nothing about pay at the start, our hours are never named.
const OTHER = { id: "other", label: "غير ذلك / أكتب" };
const EMP_Q = "وش وضعك الحين؟";
const EMP_OPTS = (g) => [{ id: "full_time", label: G(g, "موظف دوام كامل", "موظفة دوام كامل") }, { id: "part_time", label: G(g, "موظف دوام جزئي", "موظفة دوام جزئي") },
  { id: "student", label: G(g, "طالب", "طالبة") }, { id: "not_working", label: "ما أشتغل حاليًا" }, OTHER];
const SLOTS_Q = (g) => G(g, "وش الأوقات اللي تقدر تتفرغ فيها للمكالمات؟ (تقدر تختار أكثر من وقت)", "وش الأوقات اللي تقدرين تتفرغين فيها للمكالمات؟ (تقدرين تختارين أكثر من وقت)");
const SLOT_OPTS = [{ id: "morning", label: "الصبح" }, { id: "noon", label: "الظهر" }, { id: "afternoon", label: "العصر" },
  { id: "evening", label: "المغرب والليل" }, { id: "flexible", label: "أوقاتي مرنة" }, OTHER];
const eveningFit = (ids) => ids.includes("flexible") || (ids.includes("afternoon") && ids.includes("evening"));
// The pay block: the LAST thing before the result, sent verbatim (gender adaptation only)
const PP_INTRO = "آخر شي، كم سؤال سريع عن الراتب عشان نعرف وش يناسبك.";
const PP_Q1 = (g) => G(g, 'آخر راتب استلمته كم كان تقريبًا؟ وكم تتوقع راتبك معنا؟ (لو ما اشتغلت قبل، اكتب "أول وظيفة")',
  'آخر راتب استلمتيه كم كان تقريبًا؟ وكم تتوقعين راتبك معنا؟ (لو ما اشتغلتي قبل، اكتبي "أول وظيفة")');
const PP_Q2 = "خلنا نفترض إن الوظيفة هذي نظامها عمولة فقط على كل تسجيل، بدون أي راتب ثابت. تناسبك؟";
const PP_Q2_OPTS = [{ id: "yes", label: "إيه، تناسبني" }, { id: "conditional", label: "تناسبني لو العمولة مجزية" }, { id: "no", label: "لا، لازم يكون فيه راتب ثابت" }, OTHER];
const PP_Q3A = (g) => G(g, "حلو. لو دخلك كله عمولة، كم تسجيل تتوقع تجيب في الشهر؟", "حلو. لو دخلك كله عمولة، كم تسجيل تتوقعين تجيبين في الشهر؟");
const PP_Q3B = "طيب لو كان فيه ثابت بسيط + عمولة على كل تسجيل، تناسبك؟";
const PP_Q3B_OPTS = [{ id: "yes", label: "إيه تناسبني" }, { id: "no", label: "لا، أبي راتب ثابت كامل" }, OTHER];
const PP_Q4 = "ليش؟ بكلمتين.";
const PP_SKIP = { id: "skip", label: "أتخطى" };
const PP_DONE = (g) => G(g, "شكرًا لك! خلصنا كل الأسئلة — لحظات ونطلع لك النتيجة.", "شكرًا لكِ! خلصنا كل الأسئلة — لحظات ونطلع لكِ النتيجة.");
const APPETITE_AR = { commission_only: "عمولة فقط ✅", commission_conditional: "عمولة فقط (بشرط)", hybrid: "هجين", fixed_only: "ثابت فقط" };
const appetiteOf = (q2, q3b) => (q2 === "yes" ? "commission_only" : q2 === "conditional" ? "commission_conditional"
  : q2 === "no" ? (q3b === "yes" ? "hybrid" : q3b === "no" ? "fixed_only" : null) : null);
const FIRST_SALES_Q = "أول سؤال عن خبرتك: وش خبرتك في المكالمات؟ سواء مبيعات بالهاتف، كول سنتر، قبول وتسجيل، أو خدمة عملاء.";

/** A sample of what the assistant asks after the screening (it adapts these to each answer). */
const SALES_CHAT = (g) => [
  G(g, "حلو. اعطني مثال واحد: آخر مرة أقنعت فيها شخص متردد — وش كان متردد فيه، ووش قلت له؟", "حلو. اعطيني مثال واحد: آخر مرة أقنعتي فيها شخص متردد — وش كان متردد فيه، ووش قلتي له؟"),
  G(g, "تمام. كيف ترتاح مع إنك تسوي مكالمات كثيرة في اليوم، وتدير لقاءات صوت وفيديو على Google Meet؟", "تمام. كيف ترتاحين مع إنك تسوين مكالمات كثيرة في اليوم، وتديرين لقاءات صوت وفيديو على Google Meet؟"),
  G(g, "متى تقدر تبدأ؟", "متى تقدرين تبدئين؟"),
  G(g, "ليش هالوظيفة بالذات؟ وليش مبيعات مع أكاديمية؟", "ليش هالوظيفة بالذات؟ وليش مبيعات مع أكاديمية؟"),
  G(g, "آخر مرة أحد رفضك أو قفّل المكالمة في وجهك، وش سويت بعدها؟", "آخر مرة أحد رفضك أو قفّل المكالمة في وجهك، وش سويتي بعدها؟"),
  G(g, "وش الشي اللي طلب منك مديرك أو زملاؤك تحسّنه؟", "وش الشي اللي طلب منك مديرك أو زملاؤك تحسّنينه؟"),
];
const TRAINER_CHAT = (g) => [
  G(g, "تمام. عندك شهادة CELTA أو TESOL أو TEFL، أو تخصص قريب؟", "تمام. عندك شهادة CELTA أو TESOL أو TEFL، أو تخصص قريب؟"),
  "الحين بالإنجليزي لو سمحت: A student understands English well but freezes when it's time to speak. What would you do in your first two classes with them?",
  "And one more in English: How do you keep a shy adult learner talking in a group class?",
  G(g, "كم ساعة في الأسبوع تقدر تدرّس؟ وتقدر تلتزم بساعات مسائية ثابتة؟", "كم ساعة في الأسبوع تقدرين تدرّسين؟ وتقدرين تلتزمين بساعات مسائية ثابتة؟"),
  G(g, "متى تقدر تبدأ؟", "متى تقدرين تبدئين؟"),
  G(g, "كيف بيوصفك طلابك أو آخر مدير لك في ثلاث كلمات؟ ووش الشي الوحيد اللي طلبوا منك تحسّنه؟", "كيف بيوصفك طلابك أو آخر مدير لك في ثلاث كلمات؟ ووش الشي الوحيد اللي طلبوا منك تحسّنينه؟"),
  G(g, "حدّثني عن حصة مشت بشكل سيئ أو متعلم صعب — وش صار، ووش سويت؟", "حدّثيني عن حصة مشت بشكل سيئ أو متعلمة صعبة — وش صار، ووش سويتي؟"),
  G(g, "سؤال تنظيمي بسيط: كم كان أجرك في التدريس قبل تقريبًا (بالساعة أو بالشهر، بالريال)؟ ولو هذي أول تجربة، قل «أول تجربة».", "سؤال تنظيمي بسيط: كم كان أجرك في التدريس قبل تقريبًا (بالساعة أو بالشهر، بالريال)؟ ولو هذي أول تجربة، قولي «أول تجربة»."),
  G(g, "وكم تتوقع أجر الساعة عندنا؟", "وكم تتوقعين أجر الساعة عندنا؟"),
];

const RP3 = [
  { kind: "voice_opening", title_ar: "مكالمة تمثيلية 1 من 2: افتتاح المكالمة",
    m: "تخيّل إنك تتصل الحين على شخص سجّل اهتمامه بتعلّم الإنجليزي في أكاديمية طلاقة. افتح المكالمة كأنها حقيقية.",
    f: "تخيّلي إنك تتصلين الحين على شخص سجّل اهتمامه بتعلّم الإنجليزي في أكاديمية طلاقة. افتحي المكالمة كأنها حقيقية." },
  { kind: "voice_objection", title_ar: "مكالمة تمثيلية 2 من 2: «السعر غالي»",
    m: "العميل قال لك: \"السعر غالي\" — رد عليه كأنك في المكالمة.",
    f: "العميل قال لك: \"السعر غالي\" — ردّي عليه كأنك في المكالمة." },
];

function voiceTasks(s) {
  const { role, g, done, attempts } = s;
  if (role === "general") return genVoiceTasks(s);
  if (role === "sales") {
    return [
      { kind: "voice_ar", title_ar: "تعريف بنفسك (تسجيل صوتي)", min_s: 30, max_s: 60, done: !!done.voice_ar, key: true, note_ar: VOICE_KEY_LINE(g),
        prompt_ar: G(g, "عرّف بنفسك في 30 إلى 60 ثانية، وتكلّم كأنك في مكالمة مع شخص مهتم: ليش تشوف نفسك مناسب لهذا الدور؟",
          "عرّفي بنفسك في 30 إلى 60 ثانية، وتكلّمي كأنك في مكالمة مع شخص مهتم: ليش تشوفين نفسك مناسبة لهذا الدور؟") },
      ...RP3.map((r) => {
        const n = attempts[r.kind] || 0;
        return { kind: r.kind, title_ar: r.title_ar, min_s: 30, max_s: 45, done: !!done[r.kind], key: true, scenario: true,
          attempts: n, max_attempts: 2, can_retry: !done[r.kind] || n < 2,
          prompt_ar: G(g, "الموقف ما يظهر إلا لما تضغط «ابدأ التسجيل»: بعدها عدّ تنازلي 3 ثواني، ويظهر الموقف ويبدأ التسجيل. رد بصوتك كأنك في مكالمة حقيقية (30 إلى 45 ثانية). عندك محاولتين بالكثير.",
            "الموقف ما يظهر إلا لما تضغطين «ابدأ التسجيل»: بعدها عدّ تنازلي 3 ثواني، ويظهر الموقف ويبدأ التسجيل. ردّي بصوتك كأنك في مكالمة حقيقية (30 إلى 45 ثانية). عندك محاولتين بالكثير.") };
      }),
    ];
  }
  return [
    { kind: "voice_en", title_ar: "تسجيل صوتي بالإنجليزي", min_s: 45, max_s: 75, done: !!done.voice_en,
      prompt_ar: G(g, "عرّف بنفسك بالإنجليزي لمدة دقيقة تقريبًا: خبرتك في التدريس، وكيف تحب تدير الحصة.",
        "عرّفي بنفسك بالإنجليزي لمدة دقيقة تقريبًا: خبرتك في التدريس، وكيف تحبين تديرين الحصة.") },
    { kind: "voice_ar", title_ar: "شرح قاعدة بالعربي", min_s: 15, max_s: 35, done: !!done.voice_ar,
      prompt_ar: G(g, "اشرح بالعربي في 20 ثانية تقريبًا قاعدة بسيطة لطالب مبتدئ — مثلًا الفرق بين is و are.",
        "اشرحي بالعربي في 20 ثانية تقريبًا قاعدة بسيطة لطالبة مبتدئة — مثلًا الفرق بين is و are.") },
  ];
}

const handoff = (s) => (s.role === "general" ? genText(s).handoff : s.role === "sales"
  ? `باقي الخطوة الأهم: ثلاث تسجيلات صوتية قصيرة — تعريف بنفسك، ومكالمتين تمثيليتين.\n\n${VOICE_KEY_LINE(s.g)}`
  : G(s.g, "باقي خطوة أخيرة: تسجيلين صوتيين قصيرين — دقيقة بالإنجليزي، و20 ثانية بالعربي تشرح فيها قاعدة بسيطة.",
    "باقي خطوة أخيرة: تسجيلين صوتيين قصيرين — دقيقة بالإنجليزي، و20 ثانية بالعربي تشرحين فيها قاعدة بسيطة."));

const koLine = (g) => G(g, "شكرًا على وضوحك. حفظنا طلبك، وبنتواصل معك إذا فتحنا فرصة تناسبك.", "شكرًا على وضوحكِ. حفظنا طلبك، وبنتواصل معكِ إذا فتحنا فرصة تناسبك.");

/* ── a sample booked interview (the legacy «booked» screen; nobody books from the page since 2026-11-25) ── */
function sampleSlots() {
  const dayFmt = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { timeZone: "Asia/Riyadh", weekday: "long", day: "numeric", month: "long" });
  const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Riyadh", hour: "numeric", minute: "2-digit", hour12: true });
  const now = new Date(Date.now() + 3 * 3600_000); // Riyadh wall clock
  const out = [];
  for (let i = 1, days = 0; days < 3 && i < 8; i += 1) {
    const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + i);
    if (new Date(base).getUTCDay() === 5) continue; // no Friday slots
    days += 1;
    for (const [h, m] of [[16, 0], [16, 30], [17, 30], [19, 0], [20, 30]]) {
      const start = new Date(base + (h - 3) * 3600_000 + m * 60_000);
      out.push({ start: start.toISOString(), end: new Date(start.getTime() + 15 * 60_000).toISOString(), day_ar: dayFmt.format(start),
        time_ar: timeFmt.format(start).replace(/[\s ]*AM$/, " ص").replace(/[\s ]*PM$/, " م") });
    }
  }
  return out;
}
function whenAr(iso) {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { timeZone: "Asia/Riyadh", weekday: "long" }).format(d);
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const t = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Riyadh", hour: "numeric", minute: "2-digit", hour12: true }).format(d)
    .replace(/[\s ]*AM$/, " ص").replace(/[\s ]*PM$/, " م");
  return `${day} ${ymd} — ${t}`;
}
function sampleBooking(name, iso) {
  const start = iso || sampleSlots()[1].start;
  const when = whenAr(start);
  const end = new Date(new Date(start).getTime() + 15 * 60_000);
  const z = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const first = String(name || "").trim().split(/\s+/)[0] || "";
  return {
    when_ar: when, start, end: end.toISOString(), meet_link: "https://meet.google.com/",
    gcal: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("مقابلة توظيف — أكاديمية طلاقة")}&dates=${z(start)}/${z(end)}`,
  };
}

/** Every outcome screen an applicant can land on. */
export function previewOutcome(kind, gender, name) {
  const g = gender === "f" ? "f" : "m";
  if (kind === "booked") {
    const booking = sampleBooking(name);
    return { kind: "booked", title_ar: "تم حجز موعدك", booking,
      body_ar: `موعد مكالمتك مع الفريق: ${booking.when_ar} بتوقيت الرياض (15 دقيقة). ${G(g, "بنرسل لك التفاصيل، وإذا احتجت تغيّر الموعد اتصل بنا.", "بنرسل لك التفاصيل، وإذا احتجتي تغيّرين الموعد اتصلي بنا.")}` };
  }
  if (kind === "received" || kind === "received_noemail" || kind === "thanks") return receivedOutcome(g, kind === "received_noemail");
  if (kind === "withdrew") { const c = JP_CLOSE(g); return { kind: "withdrew", title_ar: c.title, body_ar: c.body }; }
  if (kind === "ko") return { kind: "thanks", title_ar: "شكرًا على وضوحك", body_ar: "حفظنا طلبك، وبنتواصل معك إذا فتحنا فرصة تناسبك." };
  if (kind === "under18") return { kind: "thanks", title_ar: "شكرًا لاهتمامك", body_ar: "حاليًا نستقبل طلبات من عمرهم 18 سنة وفوق. حفظنا طلبك، وبنتواصل معك إذا فتحنا فرصة تناسبك." };
  if (kind === "already") return { kind: "thanks", title_ar: "وصلنا طلبك، شكرًا لك", body_ar: "وصلنا طلبك ونراجعه بعناية. إذا تم ترشيحك للمقابلة بيوصلك إيميل فيه الدعوة والموعد." };
  return receivedOutcome(g, false);
}
/** Same wording as hiring-interview receivedOutcome (2026-11-25: nobody books a time; Ali invites by email). */
function receivedOutcome(g, noEmail) {
  return { kind: "received", title_ar: "تم استلام طلبك بنجاح", need_email: !!noEmail, email_hint: noEmail ? "" : "pr•••••@example.com",
    body_ar: G(g, "شكرًا لك! نراجع الطلبات بعناية.", "شكرًا لكِ! نراجع الطلبات بعناية."),
    points: [G(g, "إذا تم ترشيحك للمقابلة بيوصلك إيميل فيه الدعوة والموعد.", "إذا تم ترشيحكِ للمقابلة بيوصلكِ إيميل فيه الدعوة والموعد."),
      G(g, "لا داعي ترسل لنا للاستفسار عن الطلب.", "لا داعي ترسلين لنا للاستفسار عن الطلب.")] };
}

/* ── v5 (2026-11-22): the honest job preview + seriousness + strengths, and the formal pledge last.
 * Same wording as hiring-interview previewText / JP_OPTS / STR_Q / pledgeText, with the default trial config. ── */
const TRIAL = { days: 3, pay: 100, min: 30, stretch: 50 };
function previewText(role, g) {
  if (role === "trainer") return [
    G(g, "قبل ما نبدأ، خلني أكون صريح معك عن الوظيفة:", "قبل ما نبدأ، خليني أكون صريح معك عن الوظيفة:"),
    "• التدريس عندنا التزام حقيقي: مواعيد ثابتة وطلاب ينتظرونك.",
    G(g, "• فيه فترة تجريبية قبل القبول النهائي، ولازم تلتزم فيها كاملة إذا قدّمت.", "• فيه فترة تجريبية قبل القبول النهائي، ولازم تلتزمين فيها كاملة إذا قدّمتي."),
  ].join("\n");
  return [
    G(g, "قبل ما نبدأ، خلني أكون صريح معك عن الوظيفة:", "قبل ما نبدأ، خليني أكون صريح معك عن الوظيفة:"),
    "• الوظيفة مو سهلة: اتصالات مباشرة كثيرة كل يوم مع عملاء مهتمين بتعلّم الإنجليزي.",
    G(g, "• فيها ضغط، وفيها رفض كثير — بتسمع «لا» كثير وتكمّل عادي.", "• فيها ضغط، وفيها رفض كثير — بتسمعين «لا» كثير وتكمّلين عادي."),
    G(g, "• تحتاج شخص صبور وقوي، ما ياخذ الرفض بشكل شخصي، ويحب يقنع ويتابع.", "• تحتاج شخصية صبورة وقوية، ما تاخذ الرفض بشكل شخصي، وتحب تقنع وتتابع."),
    `• قبل أي قبول نهائي فيه فترة تجريبية ${TRIAL.days} أيام، مدفوعة (${TRIAL.pay} ريال لليوم).`,
    G(g, `• خلال التجربة: ${TRIAL.min} اتصال يوميًا كحد أدنى (والطموح توصل ${TRIAL.stretch})، وكل عميل لازم تحدّث وضعه بدقة: وش صار معه بالضبط.`,
      `• خلال التجربة: ${TRIAL.min} اتصال يوميًا كحد أدنى (والطموح توصلين ${TRIAL.stretch})، وكل عميل لازم تحدّثين وضعه بدقة: وش صار معه بالضبط.`),
    "• بعد التجربة نشوف نتيجتك ونتفق معك على التفاصيل بناءً على أدائك.",
  ].join("\n");
}
const JP_OPTS = (g) => [{ id: "yes", label: G(g, "فاهم طبيعة الوظيفة وجاد إني أكمل", "فاهمة طبيعة الوظيفة وجادة إني أكمل") }, { id: "no", label: "لا، مو مناسبة لي" }];
const STR_Q = (role, g) => (role === "sales"
  ? G(g, "إيش نقاط قوتك اللي تخليك تتحمّل ضغط الوظيفة والرفض؟ اذكر أمثلة من حياتك أو شغلك.", "إيش نقاط قوتك اللي تخليك تتحمّلين ضغط الوظيفة والرفض؟ اذكري أمثلة من حياتك أو شغلك.")
  : G(g, "إيش نقاط قوتك اللي تخليك تتحمّل ضغط الوظيفة وتلتزم بمواعيدها؟ اذكر أمثلة من حياتك أو شغلك.", "إيش نقاط قوتك اللي تخليك تتحمّلين ضغط الوظيفة وتلتزمين بمواعيدها؟ اذكري أمثلة من حياتك أو شغلك."));
const JP_CLOSE = (g) => ({ title: "شكرًا على صراحتك", body: G(g, "وهذا بالضبط ليش نوضّح طبيعة الوظيفة من البداية — هي فعلًا ما تناسب الكل. حفظنا بياناتك، وإذا تغيّر وضعك مستقبلًا، حيّاك تقدّم من جديد.",
  "وهذا بالضبط ليش نوضّح طبيعة الوظيفة من البداية — هي فعلًا ما تناسب الكل. حفظنا بياناتك، وإذا تغيّر وضعك مستقبلًا، حيّاكِ تقدّمين من جديد.") });
function pledgeText(role, g, name) {
  const roleAr = role === "sales" ? G(g, "مستشار قبول", "مستشارة قبول") : G(g, "مدرّب لغة إنجليزية", "مدرّبة لغة إنجليزية");
  const items = role === "sales" ? [
    `1. إكمال الفترة التجريبية كاملة (${TRIAL.days} أيام) دون انسحاب أو اعتذار، إلا لظرف طارئ حقيقي مع إبلاغ الأكاديمية فورًا.`,
    `2. إجراء ${TRIAL.min} اتصالًا يوميًا كحدّ أدنى، وتسجيل حالة كل عميل بدقة وأمانة.`,
    "3. الالتزام بتعليمات الفريق، والمحافظة على سرّية بيانات العملاء.",
  ] : [
    "1. إكمال الفترة التجريبية كاملة حسب ما تحدده الأكاديمية، دون انسحاب أو اعتذار، إلا لظرف طارئ حقيقي مع إبلاغ الأكاديمية فورًا.",
    "2. الالتزام بمواعيد الحصص والتحضير لها.",
    "3. الالتزام بتعليمات الفريق، والمحافظة على سرّية بيانات الطلاب.",
  ];
  return [`أنا ${name}، ${G(g, "المتقدّم", "المتقدّمة")} لوظيفة «${roleAr}» في أكاديمية طلاقة، أقرّ بأني اطّلعت على طبيعة الوظيفة و${role === "sales" ? "تحدياتها" : "متطلباتها"}، وأتعهّد في حال قبولي للفترة التجريبية بما يلي:`,
    ...items, "وأعلم أن هذا التعهّد يُعدّ التزامًا رسميًا لدى الأكاديمية، وأن الإخلال به يُسجَّل في ملفي."].join("\n");
}
const todayAr = () => new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { timeZone: "Asia/Riyadh", day: "numeric", month: "long", year: "numeric" }).format(new Date());
function pledgeView(s) {
  if (s.role === "general") {
    const signed = s.pledge === "signed";
    const en = s.lang === "en";
    return { ref: "FL-P-0000", status: s.pledge || "pending", title: en ? "Trial-period commitment pledge" : "تعهّد الالتزام بالفترة التجريبية", text: genPledgeText(s),
      name: s.name, applicant_code: "A-0000", date: en ? new Date().toISOString().slice(0, 10) : todayAr(), version: "v1", lang: s.lang, role: s.role, gender: s.g,
      signed_name: signed ? s.signedName : null, signed_at: signed ? new Date().toISOString() : null, signed, declined: s.pledge === "declined" };
  }
  const signed = s.pledge === "signed";
  return { ref: "FL-P-0000", status: s.pledge || "pending", title: "تعهّد الالتزام بالفترة التجريبية", text: pledgeText(s.role, s.g, s.name),
    name: s.name, applicant_code: "A-0000", date: todayAr(), version: "v1", lang: "ar", role: s.role, gender: s.g,
    signed_name: signed ? s.signedName : null, signed_at: signed ? new Date().toISOString() : null, signed, declined: s.pledge === "declined" };
}
const normName = (x) => String(x || "").toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, "")
  .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
  .replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

/* ── «تقديم عام» (role general): same wording as hiring-interview general.ts, in the page's language ── */
/** first question and field task, each as [masculine, feminine, English] */
const GEN_CFG = {
  marketing_content: { first: ["حدّثني عن خبرتك في التسويق أو كتابة المحتوى: وش اشتغلت عليه، ولمين، وكم سنة تقريبًا؟", "حدّثيني عن خبرتك في التسويق أو كتابة المحتوى: وش اشتغلتي عليه، ولمين، وكم سنة تقريبًا؟", "Tell me about your experience in marketing or content: what have you worked on, for whom, and for roughly how many years?"],
    task: ["تخيّل إن عندك 15 ثانية فيديو تعرّف فيها بأكاديمية طلاقة لشخص يستحي يتكلم إنجليزي. قل لنا الفكرة: وش أول جملة، وليش بتوقف الشخص عندها؟", "تخيّلي إن عندك 15 ثانية فيديو تعرّفين فيها بأكاديمية طلاقة لشخص يستحي يتكلم إنجليزي. قولي لنا الفكرة: وش أول جملة، وليش بتوقف الشخص عندها؟", "Imagine you have a 15-second video to introduce Fluentia Academy to someone who is shy about speaking English. Tell us the idea: what is the first line, and why would it make them stop?"] },
  design: { first: ["حدّثني عن خبرتك في التصميم: وش نوع التصاميم اللي تسويها، وبأي برامج، وكم سنة تقريبًا؟", "حدّثيني عن خبرتك في التصميم: وش نوع التصاميم اللي تسوينها، وبأي برامج، وكم سنة تقريبًا؟", "Tell me about your design experience: what kind of design do you do, with which tools, and for roughly how many years?"],
    task: ["اختر تصميم سوّيته أنت، واشرحه لنا كأننا ما نشوفه: وش كان المطلوب، ووش أهم قرار أخذته فيه، وليش؟", "اختاري تصميم سوّيتيه أنتِ، واشرحيه لنا كأننا ما نشوفه: وش كان المطلوب، ووش أهم قرار أخذتيه فيه، وليش؟", "Pick one design you made yourself and explain it as if we can't see it: what was the brief, what was the most important decision you made, and why?"] },
  video: { first: ["حدّثني عن خبرتك في المونتاج أو التصوير: وش نوع الفيديوهات اللي اشتغلت عليها، وبأي برامج، وكم سنة تقريبًا؟", "حدّثيني عن خبرتك في المونتاج أو التصوير: وش نوع الفيديوهات اللي اشتغلتي عليها، وبأي برامج، وكم سنة تقريبًا؟", "Tell me about your experience in video or editing: what kind of videos have you worked on, with which software, and for roughly how many years?"],
    task: ["عندك تسجيل درس مدته عشر دقايق، والمطلوب مقطع 30 ثانية للجوال. قل لنا كيف تختار اللقطة، وكيف تبدأ المقطع، وكيف تقفله؟", "عندك تسجيل درس مدته عشر دقايق، والمطلوب مقطع 30 ثانية للجوال. قولي لنا كيف تختارين اللقطة، وكيف تبدئين المقطع، وكيف تقفلينه؟", "You have a ten-minute lesson recording and need a 30-second vertical clip. Tell us how you choose the moment, how you open the clip, and how you end it."] },
  programming: { first: ["حدّثني عن خبرتك في البرمجة أو التقنية: وش المشاريع اللي اشتغلت عليها، وبأي لغات أو أدوات، وكم سنة تقريبًا؟", "حدّثيني عن خبرتك في البرمجة أو التقنية: وش المشاريع اللي اشتغلتي عليها، وبأي لغات أو أدوات، وكم سنة تقريبًا؟", "Tell me about your experience in programming or tech: what projects have you worked on, with which languages or tools, and for roughly how many years?"],
    task: ["اشرح لشخص ما يعرف بالتقنية مشكلة تقنية حلّيتها بنفسك: وش كان الخلل، وكيف عرفت سببه، وكيف تأكدت إنه انحل؟", "اشرحي لشخص ما يعرف بالتقنية مشكلة تقنية حلّيتيها بنفسك: وش كان الخلل، وكيف عرفتي سببه، وكيف تأكدتي إنه انحل؟", "Explain to someone who isn't technical a technical problem you solved yourself: what was wrong, how did you find the cause, and how did you make sure it was fixed?"] },
  sales: { first: ["حدّثني عن خبرتك في المبيعات: وش كنت تبيع، ولمين، وكيف (مكالمات، لقاءات، رسائل)، وكم سنة تقريبًا؟", "حدّثيني عن خبرتك في المبيعات: وش كنتي تبيعين، ولمين، وكيف (مكالمات، لقاءات، رسائل)، وكم سنة تقريبًا؟", "Tell me about your sales experience: what did you sell, to whom, how (calls, meetings, messages), and for roughly how many years?"],
    task: ["تخيّل إنك تكلم شخص مهتم، وقال لك: «بفكّر وأرجع لك». رد عليه بصوتك الحين كأنك معه في المكالمة. ما تحتاج تذكر أسعار.", "تخيّلي إنك تكلمين شخص مهتم، وقال لك: «بفكّر وأرجع لك». ردّي عليه بصوتك الحين كأنك معه في المكالمة. ما تحتاجين تذكرين أسعار.", "Imagine you are talking to an interested customer and they say: \"I'll think about it and get back to you.\" Reply out loud as if you were on the call. No need to mention prices."] },
  customer_service: { first: ["حدّثني عن خبرتك في خدمة العملاء: وين اشتغلت، وكيف كنت تتواصل معهم (مكالمات، محادثات، إيميل)، وكم سنة تقريبًا؟", "حدّثيني عن خبرتك في خدمة العملاء: وين اشتغلتي، وكيف كنتي تتواصلين معهم (مكالمات، محادثات، إيميل)، وكم سنة تقريبًا؟", "Tell me about your customer service experience: where did you work, how did you talk to customers (calls, chat, email), and for roughly how many years?"],
    task: ["طالبة تقول لك وهي زعلانة: «حصتي تغيّر وقتها مرتين وما أحد قال لي». ردّ عليها بصوتك الحين كأنك تكلمها.", "طالبة تقول لك وهي زعلانة: «حصتي تغيّر وقتها مرتين وما أحد قال لي». ردّي عليها بصوتك الحين كأنك تكلمينها.", "An upset student tells you: \"My class time changed twice and nobody told me.\" Reply out loud as if you were talking to them."] },
  operations: { first: ["حدّثني عن خبرتك في الإدارة أو العمليات: وش كنت مسؤول عنه، ومع كم شخص، وكم سنة تقريبًا؟", "حدّثيني عن خبرتك في الإدارة أو العمليات: وش كنتي مسؤولة عنه، ومع كم شخص، وكم سنة تقريبًا؟", "Tell me about your experience in management or operations: what were you responsible for, with how many people, and for roughly how many years?"],
    task: ["صارت ثلاث أشياء في نفس الساعة: مدرّب اعتذر عن حصة قريبة، وطالب ما يقدر يدخل حسابه، ومديرك يبغى تقرير اليوم. قل لنا وش تسوي أول، وثاني، وثالث، وليش؟", "صارت ثلاث أشياء في نفس الساعة: مدرّب اعتذر عن حصة قريبة، وطالب ما يقدر يدخل حسابه، ومديرك يبغى تقرير اليوم. قولي لنا وش تسوين أول، وثاني، وثالث، وليش؟", "Three things happen in the same hour: a trainer cancels a class that starts soon, a student can't log in, and your manager wants a report today. Tell us what you do first, second and third, and why."] },
  other: { first: ["حدّثني عن خبرتك في مجالك: وش اشتغلت عليه بالضبط، ووين، وكم سنة تقريبًا؟", "حدّثيني عن خبرتك في مجالك: وش اشتغلتي عليه بالضبط، ووين، وكم سنة تقريبًا؟", "Tell me about your experience in your field: what exactly have you worked on, where, and for roughly how many years?"],
    task: ["اختر موقف حقيقي صعب من شغلك في مجالك، وقل لنا: وش صار، ووش سويت أنت بالضبط، ووش كانت النتيجة؟", "اختاري موقف حقيقي صعب من شغلك في مجالك، وقولي لنا: وش صار، ووش سويتي أنتِ بالضبط، ووش كانت النتيجة؟", "Pick a real, difficult situation from your work in your field and tell us: what happened, what exactly did you do, and what was the result?"] },
};
const pickL = (s, v) => (s.lang === "en" ? v[2] : G(s.g, v[0], v[1]));
const genText = (s) => (s.lang === "en" ? {
  hi: `Hi ${s.first}! I'm the hiring assistant at Fluentia Academy.`,
  open: ["Before we start, let me be straight with you about this application:",
    "• This is an open application, not a specific vacancy. We keep it on file, and we go back to it when we need someone in your field.",
    "• Our team is small and works online, so each person owns their work and its deadlines.",
    "• There's a trial period before any final offer, and if you reach it you need to complete all of it."].join("\n"),
  q: "Would you like to go ahead?",
  opts: [{ id: "yes", label: "I understand, and I'm serious about continuing" }, { id: "no", label: "No, it's not for me" }],
  str: "What are your strengths that help you handle work pressure and keep to deadlines? Give examples from your life or your work.",
  ack: "Thank you.", first: "First question: ",
  chat: ["Can you give me one concrete example of work you're proud of, and your part in it?", "When could you start?"],
  thanks: "Thank you for your time and your answers.",
  handoff: "One last step: two short voice recordings — introduce yourself, then a short task from your field (30 to 60 seconds each).",
} : {
  hi: `أهلًا ${s.first}! أنا مساعد التوظيف في أكاديمية طلاقة.`,
  open: [G(s.g, "قبل ما نبدأ، خلني أكون صريح معك عن هذا التقديم:", "قبل ما نبدأ، خليني أكون صريح معك عن هذا التقديم:"),
    "• هذا تقديم مفتوح، مو على وظيفة محددة. نحتفظ بطلبك، ونرجع له لما نحتاج أحد في مجالك.",
    "• فريقنا صغير وشغلنا أونلاين، فكل شخص مسؤول عن شغله ومواعيد تسليمه.",
    G(s.g, "• فيه فترة تجريبية قبل القبول النهائي، ولازم تلتزم فيها كاملة إذا وصلت لها.", "• فيه فترة تجريبية قبل القبول النهائي، ولازم تلتزمين فيها كاملة إذا وصلتي لها.")].join("\n"),
  q: "وش قرارك؟",
  opts: [{ id: "yes", label: G(s.g, "فاهم طبيعة التقديم وجاد إني أكمل", "فاهمة طبيعة التقديم وجادة إني أكمل") }, { id: "no", label: "لا، مو مناسب لي" }],
  str: G(s.g, "إيش نقاط قوتك اللي تخليك تتحمّل ضغط الشغل وتلتزم بمواعيده؟ اذكر أمثلة من حياتك أو شغلك.", "إيش نقاط قوتك اللي تخليك تتحمّلين ضغط الشغل وتلتزمين بمواعيده؟ اذكري أمثلة من حياتك أو شغلك."),
  ack: G(s.g, "شكرًا لك.", "شكرًا لكِ."), first: "أول سؤال: ",
  chat: [G(s.g, "اعطني مثال واحد على شغل تفتخر فيه، ووش كان دورك فيه؟", "اعطيني مثال واحد على شغل تفتخرين فيه، ووش كان دورك فيه؟"),
    G(s.g, "متى تقدر تبدأ؟", "متى تقدرين تبدئين؟")],
  thanks: G(s.g, "شكرًا لك على وقتك وإجاباتك.", "شكرًا لكِ على وقتك وإجاباتك."),
  handoff: "باقي خطوة أخيرة: تسجيلين صوتيين قصيرين — تعرّف بنفسك، وبعدها مهمة قصيرة من مجالك (30 إلى 60 ثانية لكل وحدة).",
});
function genVoiceTasks(s) {
  const en = s.lang === "en";
  const intro = en ? "voice_en" : "voice_ar";
  return [
    { kind: intro, title_ar: en ? "Introduce yourself (voice note)" : "تعريف بنفسك (تسجيل صوتي)", min_s: 30, max_s: 60, done: !!s.done[intro],
      prompt_ar: en ? "Introduce yourself in 30 to 60 seconds: what you do, and the piece of work that best shows your level."
        : G(s.g, "عرّف بنفسك في 30 إلى 60 ثانية: وش مجالك، ووش أكثر شغل يبيّن مستواك؟", "عرّفي بنفسك في 30 إلى 60 ثانية: وش مجالك، ووش أكثر شغل يبيّن مستواك؟") },
    { kind: "voice_task", title_ar: en ? "A short task from your field" : "مهمة قصيرة من مجالك", min_s: 30, max_s: 60, done: !!s.done.voice_task,
      prompt_ar: pickL(s, GEN_CFG[s.field].task) },
  ];
}
function genReceived(s) {
  if (s.lang !== "en") return previewOutcome("received", s.g, s.name);
  return { kind: "received", title_ar: "Your application has been received", need_email: false, email_hint: "pr•••••@example.com",
    body_ar: "Thank you! We review every application carefully.",
    points: ["If you're shortlisted for an interview, you'll receive an email with the invitation and the time.",
      "There's no need to contact us about your application; we'll write to you by email."] };
}
function genPledgeText(s) {
  const n = s.name;
  const f = s.field === "other" ? "" : GEN_NAMES[s.field][s.lang === "en" ? 1 : 0];
  if (s.lang === "en") return [
    `I, ${n}, submitting a general application${f ? ` (${f})` : ""} to Fluentia Academy, confirm that I have read about the nature of this application and its requirements. If I am accepted for the trial period, I commit to the following:`,
    "1. Completing the full trial period as set by the Academy, without withdrawing or excusing myself, except for a genuine emergency, in which case I will inform the Academy immediately.",
    "2. Keeping to the agreed deadlines and meeting times.",
    "3. Following the team's instructions and keeping all Academy and student data strictly confidential.",
    "I understand that the Academy treats this pledge as a formal commitment, and that any breach of it will be recorded on my file."].join("\n");
  return [`أنا ${n}، ${G(s.g, "المتقدّم", "المتقدّمة")} بتقديم عام${f ? ` في مجال «${f}»` : ""} لدى أكاديمية طلاقة، أقرّ بأني اطّلعت على طبيعة هذا التقديم ومتطلباته، وأتعهّد في حال قبولي للفترة التجريبية بما يلي:`,
    "1. إكمال الفترة التجريبية كاملة حسب ما تحدده الأكاديمية، دون انسحاب أو اعتذار، إلا لظرف طارئ حقيقي مع إبلاغ الأكاديمية فورًا.",
    "2. الالتزام بمواعيد التسليم والاجتماعات المتفق عليها.",
    "3. الالتزام بتعليمات الفريق، والمحافظة على سرّية بيانات الأكاديمية وطلابها.",
    "وأعلم أن هذا التعهّد يُعدّ التزامًا رسميًا لدى الأكاديمية، وأن الإخلال به يُسجَّل في ملفي."].join("\n");
}
/** message / finish / pledge for a general preview session. */
function genStep(s, choice, text) {
  const t = genText(s);
  if (s.pending === "jp_ok") {
    if (choice === "no" || /^(لا|no\b)/i.test(String(text || "").trim())) {
      s.step = "done"; s.pending = null;
      const c = s.lang === "en"
        ? { title: "Thank you for being honest", body: "We've saved your details, and you're welcome to apply again later." }
        : { title: "شكرًا على صراحتك", body: "حفظنا بياناتك، وإذا تغيّر وضعك مستقبلًا، حيّاك تقدّم من جديد." };
      return { reply: c.body, step: "done", options: null, outcome: { kind: "withdrew", title_ar: c.title, body_ar: c.body } };
    }
    s.pending = "jp_str";
    return { reply: t.str, step: "chat", options: null, multi: false };
  }
  if (s.pending === "jp_str") {
    s.pending = null;
    return { reply: `${t.ack}\n\n${t.first}${pickL(s, GEN_CFG[s.field].first)}`, step: "chat", options: null, multi: false };
  }
  const q = t.chat[s.turn];
  s.turn += 1;
  return q ? { reply: q, step: "chat", options: null } : toVoice(s, t.thanks);
}
const GEN_NAMES = Object.fromEntries(GEN_FIELDS.map(([id, ar, en]) => [id, [ar, en]]));

/* ── named leadership job (role «position»): the order and wording of hiring-interview; the case and the job task
 * are assessment items, so they are placeholders here. ── */
const posKey = (s) => (s.lang === "en" ? "en" : s.g === "f" ? "f" : "m");
const posT = (s) => PREVIEW_JOBS[s.slug][posKey(s)];
const posS = (s) => PREVIEW_SHARED[posKey(s)];
const posNote = (s, ar, en) => (s.lang === "en" ? en : ar);
function posTasks(s) {
  const t = posT(s);
  return [
    { ...t.intro, done: !!s.done[t.intro.kind] },
    { kind: "voice_task", title_ar: t.taskTitle, min_s: 30, max_s: 60, done: !!s.done.voice_task,
      prompt_ar: posNote(s, "(معاينة) هنا تظهر مهمة قصيرة من الوظيفة نفسها، وتجاوبها بصوتك.", "(Preview) A short task from the job itself appears here, and you answer it by voice.") },
  ];
}
const posJpOpts = (s) => (s.lang === "en"
  ? [{ id: "yes", label: "I understand, and I'm serious about continuing" }, { id: "no", label: "No, it's not for me" }]
  : [{ id: "yes", label: G(s.g, "فاهم طبيعة الوظيفة وجاد إني أكمل", "فاهمة طبيعة الوظيفة وجادة إني أكمل") }, { id: "no", label: "لا، مو مناسبة لي" }]);
const posPayOpts = (s) => posS(s).pay[s.pending]?.opts || null;
function posStep(s, choice, text) {
  const t = posT(s);
  const say = (reply, extra) => ({ reply, step: "chat", options: null, multi: false, ...extra });
  if (s.pending === "jp_ok") {
    if (choice === "no" || /^(لا|no\b)/i.test(String(text || "").trim())) {
      s.step = "done"; s.pending = null;
      const body = posS(s).jpClose;
      return { reply: body, step: "done", options: null, outcome: { kind: "withdrew", title_ar: posNote(s, "شكرًا على صراحتك", "Thank you for being honest"), body_ar: body } };
    }
    s.pending = "btn"; s.turn = 0;
    return say(t.buttons[0].q, { options: t.buttons[0].opts, multi: t.buttons[0].multi });
  }
  if (s.pending === "btn") {
    s.turn += 1;
    const b = t.buttons[s.turn];
    if (b) return say(b.q, { options: b.opts, multi: b.multi });
    s.pending = "jp_str";
    return say(t.strQ);
  }
  if (s.pending === "jp_str") { s.pending = "first"; return say(t.firstQ); }
  if (s.pending === "first") {
    s.pending = "case";
    return say(posNote(s, "(معاينة) هنا يجيك موقف حقيقي من الشغل، وتكتب كيف تتصرف.", "(Preview) A real situation from the job appears here, and you write how you would handle it."));
  }
  s.pending = null; s.step = "voice";
  return { reply: posS(s).handoff, step: "voice", voice_tasks: posTasks(s), options: null };
}
function posPayStep(s) {
  const order = ["pj_1", "pj_2", "pj_3", ...(KSA_ONLY.includes(s.slug) ? ["pj_4"] : []), "pj_5"];
  const next = order[order.indexOf(s.pending) + 1];
  if (!next) { s.pending = null; s.pulse.done = true; return { reply: posS(s).payDone, step: "finish", options: null }; }
  s.pending = next;
  return { reply: posS(s).pay[next].q, step: "pay", options: posPayOpts(s), multi: false };
}
function posPledgeView(s) {
  const en = s.lang === "en";
  const signed = s.pledge === "signed";
  return { ref: "FL-P-0000", status: s.pledge || "pending", title: en ? "Trial-period commitment pledge" : "تعهّد الالتزام بالفترة التجريبية", text: posT(s).pledge.replace("{name}", s.name),
    name: s.name, applicant_code: "A-0000", date: en ? new Date().toISOString().slice(0, 10) : todayAr(), version: "v1", lang: s.lang, role: "position", gender: s.g,
    signed_name: signed ? s.signedName : null, signed_at: signed ? new Date().toISOString() : null, signed, declined: s.pledge === "declined" };
}

/* ── the session (memory only; a reload starts over) ── */
let S = null;
const ageOf = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return null;
  const now = new Date();
  let a = now.getFullYear() - Number(m[1]);
  if (now.getMonth() + 1 < Number(m[2]) || (now.getMonth() + 1 === Number(m[2]) && now.getDate() < Number(m[3]))) a -= 1;
  return a;
};
const optionsFor = (s) => {
  if (s.step === "chat" && s.pending === "jp_ok") return JP_OPTS(s.g);
  if (s.role !== "sales") return null;
  if (s.step === "pay") return s.pending === "pp_q2" ? PP_Q2_OPTS : s.pending === "pp_q3b" ? PP_Q3B_OPTS : s.pending === "pp_q4" ? [PP_SKIP] : null;
  return s.pending === "emp" ? EMP_OPTS(s.g) : s.pending === "slots" ? SLOT_OPTS : null;
};
const multiFor = (s) => s.role === "sales" && s.step === "chat" && s.pending === "slots";
const toVoice = (s, line) => { s.step = "voice"; return { reply: line ? `${line}\n\n${handoff(s)}` : handoff(s), step: "voice", voice_tasks: voiceTasks(s), options: null }; };

function screening(s, choice, text) {
  const g = s.g;
  if (s.pending === "emp") {
    s.pending = "slots";
    return { reply: `تمام.\n\n${SLOTS_Q(g)}`, step: "chat", options: optionsFor(s), multi: true };
  }
  // slots: comma-joined ids from the chips
  const ids = String(choice || "").split(",").filter((x) => x && x !== "other");
  s.pending = null;
  if (!eveningFit(ids)) { s.step = "done"; return { reply: koLine(g), step: "done", options: null, outcome: previewOutcome("ko", g) }; }
  return { reply: `ممتاز.\n\n${FIRST_SALES_Q}`, step: "chat", options: null, multi: false };
}

/** v5: the seriousness buttons, then the strengths answer, then the existing flow from its first step. */
function previewStep(s, choice, text) {
  const g = s.g;
  if (s.pending === "jp_ok") {
    if (choice === "no" || /^لا/.test(String(text || "").trim())) {
      s.step = "done"; s.pending = null;
      const c = JP_CLOSE(g);
      return { reply: c.body, step: "done", options: null, outcome: { kind: "withdrew", title_ar: c.title, body_ar: c.body } };
    }
    s.pending = "jp_str";
    return { reply: STR_Q(s.role, g), step: "chat", options: null, multi: false };
  }
  const ack = G(g, "شكرًا لك.", "شكرًا لكِ.");
  if (s.role === "sales") {
    s.pending = "emp";
    return { reply: `${ack}\n\n${G(g, "بسألك كم سؤال قصير، جاوب براحتك وبأسلوبك.", "بسألك كم سؤال قصير، جاوبي براحتك وبأسلوبك.")}\n\n${VOICE_KEY_LINE(g)}\n\nنبدأ بسؤالين سريعين.\n\n${EMP_Q}`, step: "chat", options: optionsFor(s), multi: false };
  }
  s.pending = null;
  return { reply: `${ack}${G(g, " بسألك كم سؤال قصير، جاوب براحتك وبأسلوبك.", " بسألك كم سؤال قصير، جاوبي براحتك وبأسلوبك.")}\n\n${G(g, "أول سؤال: حدّثني عن خبرتك في تدريس الإنجليزي — درّست كبار؟ أونلاين؟ وكم سنة تقريبًا؟", "أول سؤال: حدّثيني عن خبرتك في تدريس الإنجليزي — درّستي كبار؟ أونلاين؟ وكم سنة تقريبًا؟")}`, step: "chat", options: null, multi: false };
}

/** The end-of-interview pay block (same order and wording as the edge function). */
function pulse(s, choice, text) {
  const g = s.g;
  const p = s.pulse;
  let reply = "";
  switch (s.pending) {
    case "pp_q1": s.pending = "pp_q2"; reply = PP_Q2; break;
    case "pp_q2": {
      p.q2 = PP_Q2_OPTS.find((o) => o.id === choice)?.id || "other";
      if (p.q2 === "yes" || p.q2 === "conditional") { s.pending = "pp_q3a"; reply = PP_Q3A(g); } else { s.pending = "pp_q3b"; reply = PP_Q3B; }
      break;
    }
    case "pp_q3a": s.pending = "pp_q4"; reply = PP_Q4; break;
    case "pp_q3b": p.q3b = PP_Q3B_OPTS.find((o) => o.id === choice)?.id || "other"; s.pending = "pp_q4"; reply = PP_Q4; break;
    default: // pp_q4
      s.pending = null; p.done = true; p.tag = appetiteOf(p.q2, p.q3b);
      return { reply: PP_DONE(g), step: "finish", options: null };
  }
  return { reply, step: "pay", options: optionsFor(s), multi: false };
}

/** «شهية العمولة» the preview walk produced (shown on the result screen, preview only). */
export function previewTag() {
  if (!S?.pulse?.done) return null;
  return S.pulse.tag ? APPETITE_AR[S.pulse.tag] : "غير محدد (إجابة مكتوبة)";
}

/** A believable answer for «تخطي هذا السؤال». */
export function previewSample() {
  if (!S) return { text: "تمام" };
  if (S.role === "position") {
    const opts = S.pending === "jp_ok" ? posJpOpts(S) : S.pending === "btn" ? posT(S).buttons[S.turn]?.opts : S.step === "pay" && S.pending !== "pj_5" ? posPayOpts(S) : null;
    if (opts) return { text: opts[0].label, choice: opts[0].id };
    if (S.pending === "pj_5") return { text: posPayOpts(S)[0].label, choice: "skip" };
    if (S.pending === "pj_1") return { text: "8000" };
    if (S.pending === "pj_2") return { text: "6000" };
    return { text: posNote(S, "قدت مشروع صغير من الفكرة إلى التسليم والتزمت بالموعد.", "I led a small project from the first idea to delivery and kept to the deadline.") };
  }
  if (S.role === "general") {
    const t = genText(S);
    if (S.pending === "jp_ok") return { text: t.opts[0].label, choice: t.opts[0].id };
    return { text: S.lang === "en" ? "I led a small project from the first idea to delivery and kept to the deadline." : "قدت مشروع صغير من الفكرة إلى التسليم والتزمت بالموعد." };
  }
  if (S.pending === "slots") return { text: "العصر، المغرب والليل", choice: "afternoon,evening" };
  const opts = optionsFor(S);
  if (opts && S.pending !== "pp_q4") return { text: opts[0].label, choice: opts[0].id };
  if (S.pending === "jp_str") return { text: "صبور، واشتغلت سنة في خدمة عملاء بالهاتف وتعودت أسمع «لا» وأكمل." };
  const byStep = { pp_q1: "آخر راتب 4000، وأتوقع 6000", pp_q3a: "تقريبًا 20 تسجيل", pp_q4: "لأن الدخل يزيد مع الجهد" };
  return { text: byStep[S.pending] || "إجابة نموذجية للمعاينة." };
}

export async function mockCall(action, p = {}) {
  await wait(action === "finish" ? ((S?.role === "sales" || S?.role === "position") && !S.pulse?.done ? 400 : 2500) : action === "message" ? 700 : 350);
  if (action === "start" && p.role === "position") ({ PREVIEW_JOBS, PREVIEW_SHARED, KSA_ONLY } = await import("./careersPreviewJobs"));
  if (action === "start" && p.role === "position" && PREVIEW_JOBS[p.job_slug]) {
    const g = p.basics?.gender === "f" ? "f" : "m";
    S = { role: "position", slug: p.job_slug, g, lang: p.lang === "en" ? "en" : "ar", name: p.basics?.name || "", step: "chat", pending: "jp_ok", turn: 0, done: {}, attempts: {}, pulse: {}, pledge: null };
    const base = { application_id: "preview", token: "preview", resumed: false, needs_cv: false, has_cv: false, job_slug: S.slug };
    const age = ageOf(p.birth_date);
    if (age !== null && age < 18) { S.step = "done"; return { ...base, step: "done", messages: [], voice_tasks: [], outcome: previewOutcome("under18", g) }; }
    const q = S.lang === "en" ? "Would you like to go ahead?" : "وش قرارك؟";
    return { ...base, step: "chat", messages: [{ role: "bot", content: `${posT(S).preview}\n\n${q}` }], options: posJpOpts(S), multi: false, voice_tasks: posTasks(S) };
  }
  if (action === "start") {
    const role = p.role === "trainer" ? "trainer" : p.role === "general" ? "general" : "sales";
    const g = p.basics?.gender === "f" ? "f" : "m";
    S = { role, g, lang: p.lang === "en" ? "en" : "ar", field: GEN_CFG[p.field] ? p.field : "other", name: p.basics?.name || "", step: "chat", pending: "jp_ok", turn: 0, done: {}, attempts: {}, pulse: {}, pledge: null };
    const base = { application_id: "preview", token: "preview", resumed: false, needs_cv: false, has_cv: false };
    const age = ageOf(p.birth_date);
    if (age !== null && age < 18) { S.step = "done"; return { ...base, step: "done", messages: [], voice_tasks: [], outcome: previewOutcome("under18", g) }; }
    const first = String(S.name).trim().split(/\s+/)[0] || "";
    if (role === "general") {
      S.first = first;
      const t = genText(S);
      return { ...base, step: "chat", messages: [{ role: "bot", content: `${t.hi}\n\n${t.open}\n\n${t.q}` }], options: t.opts, multi: false, voice_tasks: voiceTasks(S) };
    }
    const hi = `أهلًا ${first}! أنا مساعد التوظيف في أكاديمية طلاقة.`.replace("أهلًا !", "أهلًا!");
    const open = `${hi}\n\n${previewText(role, g)}\n\nوش قرارك؟`;
    return { ...base, step: "chat", messages: [{ role: "bot", content: open }], options: optionsFor(S), multi: multiFor(S), voice_tasks: voiceTasks(S) };
  }
  if (!S) throw Object.assign(new Error("preview"), { code: "AUTH", messageAr: "ابدأ المعاينة من جديد." });
  if (S.role === "position") {
    switch (action) {
      case "message": return S.step === "pay" ? posPayStep(S) : posStep(S, p.choice, p.text);
      case "preview_skip_chat": S.pending = null; S.step = "voice"; return { reply: posS(S).handoff, step: "voice", voice_tasks: posTasks(S), options: null };
      case "preview_skip_voice": S.done[p.kind] = true; return { voice_tasks: posTasks(S) };
      case "finish":
        if (!S.pulse.done) {
          if (S.step !== "pay") { S.step = "pay"; S.pending = "pj_1"; }
          return { step: "pay", reply: posS(S).pay[S.pending].q, options: posPayOpts(S), multi: false };
        }
        if (S.pledge !== "signed") return { step: "pledge", pledge: posPledgeView(S) };
        S.step = "done";
        return { outcome: { ...(S.lang === "en" ? genReceived(S) : previewOutcome("received", S.g, S.name)), pledge: { ref: "FL-P-0000", copy_url: null } } };
      case "pledge_get": return { pledge: posPledgeView(S), copy_url: null };
      case "pledge_sign": {
        if (normName(p.name) !== normName(S.name)) throw Object.assign(new Error("name"), { code: "NAME_MISMATCH", messageAr: "الاسم ما يطابق الاسم المكتوب في طلبك. نرجو كتابته مرة ثانية بنفس الشكل." });
        S.pledge = "signed"; S.signedName = p.name; return { pledge: posPledgeView(S), copy_url: null };
      }
      case "pledge_decline": S.pledge = "declined"; return { message: "نقدّر صراحتك، الالتزام بالتجربة شرط أساسي للتقديم عندنا.", pledge: posPledgeView(S) };
      case "set_email": return { ok: true, email_hint: "pr•••••@example.com" };
      default: return {};
    }
  }
  switch (action) {
    case "message": {
      if (S.role === "general") return genStep(S, p.choice, p.text);
      if (S.pending === "jp_ok" || S.pending === "jp_str") return previewStep(S, p.choice, p.text);
      if (S.role === "sales" && S.step === "pay") return pulse(S, p.choice, p.text);
      if (S.role === "sales" && S.pending) return screening(S, p.choice, p.text);
      const qs = (S.role === "sales" ? SALES_CHAT : TRAINER_CHAT)(S.g);
      const q = qs[S.turn];
      S.turn += 1;
      if (!q) return toVoice(S, G(S.g, "شكرًا لك على وقتك وإجاباتك.", "شكرًا لكِ على وقتك وإجاباتك."));
      return { reply: q, step: "chat", options: null };
    }
    case "preview_skip_chat": S.pending = null; return toVoice(S, "");
    case "preview_skip_voice": S.done[p.kind] = true; return { voice_tasks: voiceTasks(S) };
    case "voice_begin": {
      const r = RP3.find((x) => x.kind === p.kind);
      S.attempts[p.kind] = (S.attempts[p.kind] || 0) + 1;
      return { kind: p.kind, scenario_ar: r ? G(S.g, r.m, r.f) : "", attempts: S.attempts[p.kind], max_attempts: 2, countdown_s: 3, min_s: 30, max_s: 45 };
    }
    case "finish":
      // sales: the pay block comes after the recordings, right before the result
      if (S.role === "sales" && !S.pulse.done) {
        if (S.step !== "pay") { S.step = "pay"; S.pending = "pp_q1"; }
        return { step: "pay", reply: `${PP_INTRO}\n\n${PP_Q1(S.g)}`, options: null, multi: false };
      }
      if (S.pledge !== "signed") return { step: "pledge", pledge: pledgeView(S) };
      S.step = "done"; return { outcome: { ...(S.role === "general" ? genReceived(S) : previewOutcome("received", S.g, S.name)), pledge: { ref: "FL-P-0000", copy_url: null } } };
    case "pledge_get": return { pledge: pledgeView(S), copy_url: null };
    case "pledge_sign": {
      if (normName(p.name) !== normName(S.name)) throw Object.assign(new Error("name"), { code: "NAME_MISMATCH", messageAr: "الاسم ما يطابق الاسم المكتوب في طلبك. نرجو كتابته مرة ثانية بنفس الشكل." });
      S.pledge = "signed"; S.signedName = p.name; return { pledge: pledgeView(S), copy_url: null };
    }
    case "pledge_decline": S.pledge = "declined"; return { message: "نقدّر صراحتك، الالتزام بالتجربة شرط أساسي للتقديم عندنا.", pledge: pledgeView(S) };
    case "slots": return { slots: [], closed: true };
    case "set_email": return { ok: true, email_hint: "pr•••••@example.com" };
    default: return {};
  }
}

/** upload_url → attach, without uploading. */
export async function mockAttach({ kind }) {
  await wait(600);
  const tasks = () => (!S ? [] : S.role === "position" ? posTasks(S) : voiceTasks(S));
  if (kind === "cv") return { kind, has_cv: true, voice_tasks: tasks() };
  if (S) S.done[kind] = true;
  return { kind, voice_tasks: tasks() };
}

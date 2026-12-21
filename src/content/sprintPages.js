import { PRICES, fmt } from "./prices.js";
/**
 * Copy + helpers for /waves (القروب القادم، بلا تاريخ بداية ثابت) and /executive (برنامج التنفيذيين) — Sprint 100K P5, 2026-12-09.
 * Rules: facts only (no testimonials, no urgency, no refund talk), Western numerals, brand «طلاقة».
 * P9 (Ali 2026-12-10): there is NO fixed start date. The group starts as soon as it is full and has a trainer.
 * The seat sentence comes live from the sprint-public edge function (text_ar, from the same seat_counters row as every other page);
 * FALLBACK_WAVES is only shown, without seat numbers, if that call fails.
 */
export const SPRINT_ENDPOINT =
  (import.meta.env && import.meta.env.VITE_SPRINT_ENDPOINT) ||
  'https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/sprint-public';

export const CLASS_TIME_AR = 'بعد الساعة 8 مساءً';
export const WAVE_PACKAGES = [
  { id: 'asas', name: 'أساس · القروب الصغير', price: PRICES.asas, note: 'شهرياً' },
  { id: 'tamayuz', name: 'تميّز · قروب وحصص خاصة', price: PRICES.tamayuz, note: 'شهرياً' },
];
export const START_LINE_AR = 'القروب يبدأ أول ما يكتمل';
export const FALLBACK_WAVES = [
  { key: 'next', label_ar: 'القروب القادم' },
];

export async function sprintPost(body) {
  try {
    const r = await fetch(SPRINT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => null);
    if (j && typeof j === 'object') return j;
    return { ok: false, error: 'server' };
  } catch {
    return { ok: false, error: 'network' };
  }
}

export const WAVES_FAQ = [
  { q: 'متى يبدأ القروب؟', a: 'القروب يبدأ أول ما يكتمل ويكون فيه مدرب. الحصص بعد الساعة 8 مساءً، وجدول قروبك نرسله لك بعد قبول مقعدك.' },
  { q: 'من أين أعرف مستواي قبل الاشتراك؟', a: 'اختبار المستوى مجاني وقصير، ونتيجته تحدد القروب الأنسب لك. تجده في صفحة اختبار المستوى.' },
  { q: 'هل أرى عدد المقاعد الحقيقي؟', a: 'نعم. الرقم يُقرأ مباشرة من نظامنا عند فتح الصفحة، وينقص مع كل اشتراك مدفوع، وهو نفس الرقم في صفحة الباقات وصفحة الدفع.' },
  { q: 'ما الفرق بين أساس وتميّز؟', a: `أساس ${PRICES.asas} ريال شهرياً، وتميّز ${fmt(PRICES.tamayuz)} ريال شهرياً. التفاصيل الكاملة للباقتين في صفحة الباقات، ونشرحها لك أيضاً بعد الاشتراك.` },
];

// Ali 2026-12-10 (answer 10): no price or company figure on /executive that is not in docs/seo/FACTS.md.
// The fee is sent after the request; kept here (unpublished) so nothing that imports it breaks.
export const EXEC_PRICE_SAR = 7000;
export const EXEC_FEE_LINE = 'نرسل لك الرسوم بعد ما توصلنا رسالتك';
export const EXEC_DAYS = 30;

export const EXEC_FACTS = [
  { k: 'المدة', v: `${EXEC_DAYS} يوماً` },
  { k: 'الجلسات', v: 'جلسة خاصة كل يوم' },
  { k: 'الرسوم', v: 'عند الطلب' },
];

export const EXEC_WEEKS = [
  {
    n: 1, title: 'الاجتماعات',
    points: [
      'افتتاح الاجتماع وإدارته: ترتيب الأجندة، وإعطاء الكلمة، وإنهاء النقاش.',
      'المقاطعة المهذّبة، وطلب التوضيح، والاتفاق والاعتراض بلباقة.',
      'تلخيص ما تقرّر وتوزيع المهام قبل نهاية الاجتماع.',
    ],
  },
  {
    n: 2, title: 'الإيميلات والمراسلات',
    points: [
      'كتابة إيميل واضح من أول سطر: الطلب، والموعد، والمطلوب من القارئ.',
      'المتابعة والتذكير والرد على الشكاوى بنبرة مهنية.',
      'الفرق بين الرسمي وشبه الرسمي في اختيار الكلمات.',
    ],
  },
  {
    n: 3, title: 'العروض التقديمية',
    points: [
      'بناء عرض في 5 أجزاء: الافتتاح، والمشكلة، والحل، والأرقام، والطلب.',
      'شرح الشرائح والأرقام والرسوم البيانية بجمل قصيرة.',
      'الإجابة عن الأسئلة الصعبة، والتعامل مع سؤال لا تتوفر إجابته لديك.',
    ],
  },
  {
    n: 4, title: 'التفاوض ومفردات مجالك',
    points: [
      'التفاوض على السعر والموعد والشروط، وصياغة العرض المضاد.',
      'قول لا بطريقة تحفظ العلاقة، وإغلاق الاتفاق وتأكيده كتابةً.',
      'مفردات مجال عملك ومصطلحاته، ويتكرر التدرب عليها طوال الأسابيع الأربعة، وفي الأسبوع الأخير تجربة كاملة على موقف من واقع عملك.',
    ],
  },
];

export const EXEC_INCLUDES = [
  { k: 'جلسة خاصة كل يوم', t: 'جلسة فردية يومية على مدى 30 يوماً، كلها مبنية على احتياجك.' },
  { k: 'مرشد أكاديمي', t: 'مرشد أكاديمي يتابع تقدمك طوال البرنامج ويعدّل الخطة عند الحاجة.' },
  { k: 'منهج مخصص من تشخيص', t: 'تبدأ بتشخيص لمستواك ومجال عملك، ومنه يُبنى المنهج. ما فيه محتوى عام لا يخصّك.' },
  { k: 'تطبيق على عملك', t: 'التدريب على إيميلاتك واجتماعاتك وعروضك الفعلية، لا على نصوص جاهزة.' },
];

export const EXEC_FAQ = [
  { q: 'لمن هذا البرنامج؟', a: 'لكل من يستخدم الإنجليزية في اجتماعاته ومراسلاته وعروضه ويريد رفع مستواه المهني خلال شهر.' },
  { q: 'كم مدة البرنامج وكم سعره؟', a: `${EXEC_DAYS} يوماً بجلسة خاصة كل يوم. الرسوم نرسلها لك بعد ما ترسل طلبك من النموذج.` },
  { q: 'كيف يُحدَّد المنهج؟', a: 'نبدأ بتشخيص لمستواك ومجال عملك، ونبني عليه منهجاً مخصصاً لك مع مرشد أكاديمي يتابعك.' },
  { q: 'كيف تشترك شركة بعدة موظفين؟', a: 'للشركات عرض حسب عدد الموظفين، والفاتورة باسم الشركة. أرسل طلبك من النموذج وسنتواصل معك لترتيب التفاصيل.' },
  { q: 'متى تكون الجلسات؟', a: 'نحدد مواعيد الجلسات اليومية معك حسب جدول عملك.' },
];

export function execFaqLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: EXEC_FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}
export function wavesFaqLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: WAVES_FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

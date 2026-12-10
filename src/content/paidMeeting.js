/**
 * «اللقاء المبدئي» for the private lane (2026-12-06, paid-meeting flow).
 * One source for the public copy: the /meeting page, its FAQPage JSON-LD, and the
 * homepage strip under «قروب أو فردي». The fee an applicant actually pays comes from
 * their application (join_applications.price_sar); this is the public figure.
 *
 * Rules (Ali): no self-booking — we set the time; the fee is «رسوم تأكيد الجدية» and is
 * always said together with «تُخصم من أول شهر عند اشتراكك»; paid by card (mada / Apple Pay / Visa / Mastercard) through Moyasar OR by bank transfer with a receipt upload on the
 * meeting link (/join/meeting/<token>), side by side (Ali 2026-12-10); no
 * refund talk, no guarantees, no scarcity.
 */
import { PRICES } from "./prices.js";

/** Gross SAR from the price table (src/content/prices.js, synced by scripts/sync-prices.mjs). */
export const MEETING_FEE_SAR = PRICES.meeting;
export const MEETING_HOST = "د. علي";
export const MEETING_MINUTES = "15 إلى 20 دقيقة";

export const MEETING_STEPS = [
  { k: "الطلب", t: "تقدّم على قائمة الانتظار في 5 دقائق. إذا كان التدريب الفردي هو الأنسب لك، يوصلك رابط اللقاء المبدئي." },
  { k: "رسوم تأكيد الجدية", t: `تكتب بياناتك والأوقات اللي تناسبك، وتدفع ${MEETING_FEE_SAR} ريال بالبطاقة (مدى أو Apple Pay أو فيزا وماستركارد) أو بتحويل بنكي ترفع إيصاله من نفس الرابط.` },
  { k: "نراجع طلبك", t: "نتأكد من الدفع، ونراجع الأوقات اللي كتبتها." },
  { k: "يوصلك الموعد من د. علي", t: "يوصلك موعد اللقاء على الإيميل والواتساب مع ملف يضيفه لتقويمك." },
  { k: "تأكيد أو وقت ثاني", t: "تؤكد حضورك بضغطة، وإذا الوقت ما يناسبك تطلب وقت ثاني من نفس الرابط." },
  { k: "اللقاء", t: `${MEETING_MINUTES} مع ${MEETING_HOST} على Google Meet، وتطلع بخطة واضحة لمستواك وهدفك.` },
];

export const MEETING_FAQ = [
  {
    q: "وش يصير في اللقاء المبدئي؟",
    a: `لقاء أونلاين ${MEETING_MINUTES} مع ${MEETING_HOST} على Google Meet: يسمع إنجليزيك، ويفهم هدفك ووقتك، ويقترح عليك خطة التدريب الفردي اللي تناسبك، وعدد الحصص والمدة.`,
  },
  {
    q: "ليش فيه رسوم قبل اللقاء؟",
    a: `هي رسوم تأكيد الجدية، ${MEETING_FEE_SAR} ريال، تُخصم من أول شهر عند اشتراكك. وقت اللقاء محجوز لك أنت، والرسوم تخلي الموعد جدي للطرفين.`,
  },
  {
    q: "كيف أدفع؟",
    a: "بالبطاقة أو بالتحويل البنكي، بنفس المبلغ. البطاقة (مدى أو Apple Pay أو فيزا وماستركارد) عبر صفحة آمنة من مُيسّر، ويوصلك الإيصال على إيميلك. والتحويل البنكي على حساب الأكاديمية، وترفع صورة الإيصال من رابط اللقاء اللي يوصلك بعد طلب الانضمام، أو كلمنا على واتساب ونرسل لك البيانات.",
  },
  {
    q: "هل أختار موعد اللقاء بنفسي؟",
    a: "لا. تكتب لنا الأوقات اللي تناسبك، ونحن نحدد الموعد ونرسله لك على الإيميل والواتساب. إذا ما ناسبك، تطلب وقت ثاني من نفس الرابط.",
  },
  {
    q: "هل لازم أشترك بعد اللقاء؟",
    a: `لا، القرار لك بعد ما تشوف الخطة. وإذا اشتركت، تُخصم الـ ${MEETING_FEE_SAR} ريال من أول شهر.`,
  },
  {
    q: "هل اللقاء المبدئي للقروبات بعد؟",
    a: "لا، القروبات ما تحتاج لقاء مبدئي ولا رسوم. اللقاء المبدئي للتدريب الفردي فقط، لأن الخطة تنبني عليك من البداية.",
  },
];

/** FAQPage JSON-LD for /meeting (the visible FAQ on the page is the same list). */
export function meetingFaqLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: MEETING_FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

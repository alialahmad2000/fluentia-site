/**
 * «اللقاء المبدئي» for the private lane (2026-12-06, paid-meeting flow).
 * One source for the public copy: the /meeting page, its FAQPage JSON-LD, and the
 * homepage strip under «قروب أو فردي». The fee an applicant actually pays comes from
 * their application (join_applications.price_sar); this is the public figure.
 *
 * Rules (Ali): no self-booking — we set the time; the fee is «رسوم اللقاء المبدئي» and is
 * always said together with «تُخصم من أول شهر عند اشتراكك»; paid by card (mada / Apple Pay / Visa / Mastercard) through Moyasar OR by bank transfer with a receipt upload on the
 * meeting link (/join/meeting/<token>), side by side (Ali 2026-12-10); no
 * refund talk, no guarantees, no scarcity.
 */
import { PRICES } from "./prices.js";
import { faqFor, faqAnchor, faqLd } from "./faq.js";

/** Gross SAR from the price table (src/content/prices.js, synced by scripts/sync-prices.mjs). */
export const MEETING_FEE_SAR = PRICES.meeting;
export const MEETING_HOST = "د. علي";
export const MEETING_MINUTES = "15 إلى 20 دقيقة";

export const MEETING_STEPS = [
  { k: "الطلب", t: "اطلب اللقاء المبدئي في دقائق، ويوصلك رابطه. وتقدر بدله تشترك في التدريب الفردي مباشرة." },
  { k: "رسوم اللقاء المبدئي", t: `تكتب بياناتك والأوقات اللي تناسبك، وتدفع ${MEETING_FEE_SAR} ريال بالبطاقة (مدى أو Apple Pay أو فيزا وماستركارد) أو بتحويل بنكي ترفع إيصاله من نفس الرابط.` },
  { k: "نراجع طلبك", t: "نتأكد من الدفع، ونراجع الأوقات اللي كتبتها." },
  { k: "يوصلك الموعد من د. علي", t: "يوصلك موعد اللقاء على الإيميل والواتساب مع ملف يضيفه لتقويمك." },
  { k: "تأكيد أو وقت ثاني", t: "تؤكد حضورك بضغطة، وإذا الوقت ما يناسبك تطلب وقت ثاني من نفس الرابط." },
  { k: "اللقاء", t: `${MEETING_MINUTES} مع ${MEETING_HOST} على Google Meet، وتطلع بخطة واضحة لمستواك وهدفك.` },
];

/** /meeting FAQ (Phase 3): the shared single-source list (src/content/faq.js, faqFor("meeting")): Q15 + the three meeting ones. */
export const MEETING_FAQ = faqFor("meeting").map((x) => ({ id: x.id, anchor: faqAnchor(x.id), q: x.q, a: x.a }));

/** FAQPage JSON-LD for /meeting (the visible FAQ on the page is the same list). */
export function meetingFaqLd() {
  return faqLd("meeting");
}

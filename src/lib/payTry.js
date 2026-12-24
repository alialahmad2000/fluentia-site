/**
 * The last try to pay, kept in this browser tab only (sessionStorage, one hour): what the person typed and why the bank said no.
 * After a declined card, or the back button on the bank's page, nothing has to be typed again. It is never put in an address, never
 * sent anywhere, and it is dropped once the payment is confirmed. `kind`: 'checkout' (packages) or 'meeting'.
 */
const KEEP = 60 * 60_000;
const key = (kind) => `fl_pay_try_${kind}`;

export function lastTry(kind) {
  try {
    const v = JSON.parse(sessionStorage.getItem(key(kind)) || 'null');
    return v && Date.now() - v.t < KEEP ? v : {};
  } catch { return {}; }
}
export function keepTry(kind, patch) {
  try { sessionStorage.setItem(key(kind), JSON.stringify({ ...lastTry(kind), ...patch, t: Date.now() })); } catch { /* storage can be missing */ }
}
export function dropTry(kind) {
  try { sessionStorage.removeItem(key(kind)); } catch { /* none */ }
}

/**
 * The bank's reason in plain Arabic, or '' when we do not know it (then the page says nothing about why; the English text is never shown).
 * The messages: docs.moyasar.com/guides/references/payment-errors. The order matters: a wrong number or code also arrives inside a
 * «3-D Secure … failed (…)» text. A card reported lost or stolen is only «البنك رفض العملية».
 */
const WHY = [
  [/insufficient/i, 'الرصيد في البطاقة ما يكفي.'],
  [/expired[ _]card/i, 'البطاقة منتهية الصلاحية.'],
  [/exceed|limit/i, 'المبلغ أعلى من الحد المسموح لبطاقتك.'],
  [/secure code|cvv|cvc/i, 'رمز الأمان (CVC) غير صحيح.'],
  [/card brand|determine card|invalid card|card number/i, 'رقم البطاقة غير صحيح.'],
  [/session has expired|time frame/i, 'انتهى وقت التحقق قبل ما يكتمل.'],
  [/not[ _]enrolled/i, 'البطاقة غير مفعّلة للدفع عبر الإنترنت عند البنك.'],
  [/3-?d|authentication/i, 'ما اكتمل التحقق من البنك.'],
  [/timed? ?out|unavailable/i, 'البنك ما رد في الوقت المطلوب.'],
  [/declined|blocked|referred|unspecified|honou?r/i, 'البنك رفض العملية.'],
];
export function declineReason(message) {
  const hit = WHY.find(([re]) => re.test(String(message || '')));
  return hit ? hit[1] : '';
}

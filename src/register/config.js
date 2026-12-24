// Everything the form says and sends to. Copy comes from the official facts only.
export const ENDPOINT =
  import.meta.env.VITE_REGISTER_ENDPOINT ||
  "https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/register-interest";
export const FALLBACK_ENDPOINT = "/api/register-fallback";
export const TIMEOUT_MS = 8000;

export const PACKAGES = [
  ["asas", "أساس"],
  ["tamayuz", "تميّز"],
  ["private", "التدريب الفردي"],
  ["intensive", "الفردي المكثّف"],
  ["ielts", "الآيلتس"],
  ["unsure", "ما أدري، ساعدوني أختار"],
];
export const GOALS = [
  ["work", "الشغل والاجتماعات"],
  ["ielts", "الآيلتس أو الابتعاث"],
  ["step", "ستيب"],
  ["conversation", "أتكلم في حياتي اليومية"],
  ["other", "غير ذلك"],
];
export const TIMES = [
  ["morning", "الصباح"],
  ["noon", "الظهر"],
  ["evening", "المساء"],
];
export const PREFS = [
  ["call", "اتصال"],
  ["sms", "رسالة نصية"],
  ["email", "إيميل"],
];
export const PRICE_KEYS = { asas: 780, tamayuz: 1555, private: 2070, intensive: 3100 };

export const COPY = {
  title: "سجّل اهتمامك",
  lead: "اترك بياناتك وبنتواصل معك خلال 24 ساعة.",
  submit: "أرسل طلبي",
  sending: "جاري الإرسال…",
  close: "إغلاق",
  retry: "حاول مرة ثانية",
  errName: "اكتب اسمك (حرفين على الأقل).",
  errPhone: "رقم الجوال غير صحيح. مثال: 0551234567",
  errPackage: "اختر الباقة اللي تهمّك.",
  errGoal: "اختر هدفك.",
  errEmail: "الإيميل غير صحيح.",
  errEmailNeeded: "اكتب إيميلك لأنك اخترت التواصل بالإيميل.",
  limited: "وصلنا عدد كبير من الطلبات من جهازك. جرّب بعد قليل.",
  failedTitle: "ما قدرنا نستلم طلبك الآن",
  failedBody: "بياناتك محفوظة هنا، جرّب مرة ثانية، أو اتصل فينا مباشرة.",
};

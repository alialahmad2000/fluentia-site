/* Short filter-chip names per field, in the order of the field's groups. Kept here, not in src/content/work-english/*.js:
 * editing that data means rebuilding the 11 PDFs. A missing name falls back to the group's full title. */
export const GROUP_LABELS = {
  medical: ["الأقسام والطاقم", "الاستقبال", "الأعراض", "الفحوصات والأشعة", "التشخيص والعلاج", "المريض وأهله", "الخروج"],
  nursing: ["تسليم المناوبة", "العلامات الحيوية", "جولة الأدوية", "رعاية المريض", "مكافحة العدوى", "التوثيق", "الطوارئ"],
  pharmacy: ["صرف الوصفة", "أشكال الأدوية", "ملصق الدواء", "الإرشاد الدوائي", "المخزون", "التأمين والفواتير"],
  "medical-lab": ["سحب العينات", "استلام العينات", "التحاليل", "النتائج", "ضبط الجودة", "السلامة والعدوى"],
  accounting: ["القيود", "إقفال الشهر", "الذمم", "القوائم المالية", "المراجعة", "الضريبة والزكاة"],
  banking: ["خدمة الفرع", "التحويلات", "البطاقات", "التمويل", "الامتثال"],
  engineering: ["الموقع", "المخططات", "الجودة", "السلامة", "الجدول الزمني", "العقود", "التسليم"],
  it: ["الدعم الفني", "الأعطال", "الشبكات", "السحابة", "الأمن السيبراني", "البرمجة", "المشاريع"],
  marketing: ["الحملات", "أرقام الأداء", "المحتوى", "العلامة التجارية", "أبحاث السوق", "المبيعات"],
  hr: ["التوظيف", "التعيين", "الرواتب", "الإجازات والدوام", "الأداء", "السياسات", "إنهاء الخدمة"],
  legal: ["أطراف العقد", "بنود العقد", "النزاعات", "الامتثال", "الحوكمة", "الصياغة"],
};

/** The H1 in two visual parts, its text unchanged: the search phrase large, the rest of the sentence under it. */
export function splitTitle(h1) {
  const colon = h1.indexOf(": ");
  const at = colon > 0 ? colon + 1 : h1.indexOf(" مع ");
  return at > 0 ? [h1.slice(0, at), h1.slice(at + 1)] : [h1, ""];
}

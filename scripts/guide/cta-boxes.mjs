// P5 (2026-12-18): page-matched CTA boxes for the high-traffic info guides.
//   {{cta_top}}  placed about a third of the way down the page
//   {{cta_end}}  placed after the last section
// Each box links to the level test + the most relevant money page. Flat solid colours only
// (no gradient, glow, blur or shadow). Prices come from PRICES, never typed.
import { PRICES, fmt } from "../../src/content/prices.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const LT = "/level-test";
const LABEL_LT = "اختبر مستواك مجاناً";

// money = { href, label } ; top/end = { h, p }
export const CTA_BOXES = {
  "cefr-levels": {
    money: { href: "/english-course-online", label: "شوف كورس إنجليزي أونلاين" },
    top: { h: "ما تدري وين مستواك بين A1 وC2؟", p: "اختبار تحديد المستوى يعطيك مستواك على مقياس CEFR في قرابة 15 دقيقة." },
    end: { h: "عرفت مستواك؟ الخطوة الجاية خطة تناسبه", p: `مع مدربين ومدربات سعوديين يشرحون بالعربي عند الحاجة، وباقات من ${fmt(PRICES.asas)} ر.س شهرياً.` },
  },
  "english-for-job-interviews": {
    money: { href: "/private", label: "تدريب إنجليزي فردي على المقابلة" },
    top: { h: "عندك مقابلة؟ تدرّب عليها مع مدرب سعودي", p: "تجاوب على أسئلة المقابلة بصوت مرتفع وتاخذ تصحيحاً فورياً، بدل ما تقرأ الإجابات وتتمنى إنها تنفع." },
    end: { h: "لا تدخل المقابلة بإجابات محفوظة بس", p: `التدريب الفردي (${fmt(PRICES.fardi)} ر.س شهرياً) يبني إجاباتك من خبرتك أنت، مع مدرب يشرح بالعربي لما تحتاج.` },
  },
  "english-work-emails": {
    money: { href: "/guide/english-for-employees", label: "إنجليزي للموظفين أونلاين" },
    top: { h: "تكتب الإيميل وتعيد قراءته عشر مرات؟", p: "نصحّح إيميلاتك الحقيقية مع مدرب سعودي، وتتعلّم الصيغة اللي تناسب مديرك وعميلك." },
    end: { h: "خلّ إيميلات الشغل تطلع من أول مرة", p: "تدريب على مواقف عملك أنت، بعد الدوام، مع مدربين ومدربات سعوديين يشرحون بالعربي عند الحاجة." },
  },
  "ielts": {
    money: { href: "/guide/ielts-private-training", label: "تدريب IELTS فردي أونلاين" },
    top: { h: "قررت تختبر IELTS؟ اعرف نقطة بدايتك", p: "اختبار تحديد المستوى المجاني يوضّح وين أنت تقريباً قبل ما تحدد موعد الاختبار وخطة التحضير." },
    end: { h: "التحضير لـ IELTS داخل التدريب الفردي", p: `IELTS ضمن التدريب الفردي بنفس السعر: ${fmt(PRICES.fardi)} ر.س شهرياً، مع مدرب سعودي يشرح بالعربي وتمارين على المهارات الأربع.` },
  },
  "ielts-test-fee-saudi": {
    money: { href: "/guide/ielts-private-training", label: "تدريب IELTS فردي أونلاين" },
    top: { h: "دفعت رسوم الاختبار؟ لا تدخله بدون تحضير", p: "الرسوم تدفعها لجهة الاختبار مرة لكل محاولة. قبل الحجز اعرف مستواك الحالي، وبعدها حدد كم أسبوع تحتاج." },
    end: { h: "كل محاولة جديدة تعني رسوم جديدة", p: `التحضير في طلاقة داخل التدريب الفردي (${fmt(PRICES.fardi)} ر.س شهرياً)، بخطة من 4 إلى 8 أسابيع واختبارات تجريبية قبل يوم الاختبار.` },
  },
  "ielts-test-sections": {
    money: { href: "/guide/ielts-private-training", label: "تدريب IELTS فردي أونلاين" },
    top: { h: "عرفت الأقسام، طيب وين مستواك؟", p: "اختبار تحديد المستوى المجاني يوضّح وين أنت تقريباً قبل ما تحدد موعد الاختبار وخطة التحضير." },
    end: { h: "تدرّب على الأقسام الأربعة مع مدرب", p: `التحضير للآيلتس ضمن التدريب الفردي (${fmt(PRICES.fardi)} ر.س شهرياً)، مع مدرب سعودي يشرح بالعربي.` },
  },
  "step": {
    money: { href: "/english-course-online", label: "كورس إنجليزي أونلاين" },
    top: { h: "تبي تعرف وين مستواك قبل ستيب؟", p: "اختبار تحديد المستوى المجاني يعطيك تقديراً على مقياس CEFR، ومنه تعرف كم تحتاج من وقت للتحضير." },
    end: { h: "ستيب يحتاج لغة أقوى من مجرد حفظ", p: "إذا مستواك يحتاج بناء أساس قبل التحضير للاختبار، ابدأ بباقة مناسبة مع مدربين ومدربات سعوديين يشرحون بالعربي." },
  },
  "step-score-masters": {
    money: { href: "/guide/step", label: "دليل اختبار ستيب" },
    top: { h: "عرفت الرقم المطلوب، طيب وين مستواك؟", p: "اختبار تحديد المستوى المجاني يعطيك تقديراً على مقياس CEFR قبل ما تحدد موعد ستيب. وهو ما يتوقع لك درجة." },
    end: { h: "مستواك يحتاج بناء قبل الماجستير؟", p: `باقات مع مدربين ومدربات سعوديين يشرحون بالعربي عند الحاجة، من ${fmt(PRICES.asas)} ر.س شهرياً.` },
  },
  "english-meetings-calls": {
    money: { href: "/business", label: "تدريب إنجليزي للشركات والموظفين" },
    top: { h: "تسكت في الاجتماع وأنت عندك الفكرة؟", p: "نتدرّب على اجتماعاتك ومكالماتك الفعلية مع مدرب سعودي، بعد الدوام، لين تتكلم بلا تردد." },
    end: { h: "اجتماعك الجاي يكون بالإنجليزي بثقة", p: "تدريب على مواقف شغلك مع مدربين ومدربات سعوديين يشرحون بالعربي عند الحاجة، بمواعيد تناسب دوامك." },
  },
  "scholarship-english-requirements": {
    money: { href: "/guide/ielts-private-training", label: "تدريب IELTS فردي أونلاين" },
    top: { h: "درجة الابتعاث ثابتة، فكم باقي لك عليها؟", p: "اختبار المستوى المجاني يعطيك تقديراً مبدئياً قبل ما تحجز IELTS، فتعرف الفجوة بين مستواك والدرجة المطلوبة." },
    end: { h: "جهّز درجتك قبل موعد الابتعاث", p: `التدريب الفردي (${fmt(PRICES.fardi)} ر.س شهرياً) يشمل التحضير لـ IELTS مع مدرب سعودي يشرح بالعربي.` },
  },
};

export const hasCtaBox = (slug) => Object.hasOwn(CTA_BOXES, slug);
export const isCtaBoxSlot = (n) => n === "cta_top" || n === "cta_end";

export function ctaBoxHtml(slug, pos) {
  const c = CTA_BOXES[slug];
  if (!c) throw new Error(`cta-boxes: no box defined for ${slug}`);
  const b = pos === "top" ? c.top : c.end;
  const src = `guide_${encodeURIComponent(slug)}_${pos}`;
  return `<aside class="cbx" aria-label="${esc(b.h)}"><p class="cbx-h">${esc(b.h)}</p><p class="cbx-p">${esc(b.p)}</p><div class="cbx-row"><a class="btn" href="${LT}?src=${src}" data-cta="cbx_level_${pos}">${LABEL_LT}</a><a class="btn btn--ghost" href="${esc(c.money.href)}" data-cta="cbx_money_${pos}">${esc(c.money.label)}</a></div></aside>`;
}

export function ctaBoxMd(slug, pos) {
  const c = CTA_BOXES[slug];
  const b = pos === "top" ? c.top : c.end;
  return `> **${b.h}** ${b.p} [${LABEL_LT}](https://fluentia.academy${LT}) · [${c.money.label}](https://fluentia.academy${c.money.href})`;
}

export const ctaBoxCss = `
.cbx{margin:30px 0;padding:20px 22px;border:1px solid var(--line-2);border-inline-start:4px solid var(--gold);border-radius:16px;background:var(--panel-2)}
.cbx-h{margin:0;font-family:"Kufam","Readex Pro",sans-serif;font-weight:800;font-size:clamp(19px,2.8vw,23px);line-height:1.5;color:var(--cream)}
.cbx-p{margin:8px 0 0;color:var(--text-2);font-size:16.5px;line-height:1.85}
.cbx-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
@media (max-width:560px){.cbx{padding:18px 16px}}
`;

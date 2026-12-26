// The self-study programs on the static pages (programs W2). Two things, both from src/programs-block:
//   programsSection()   «برامج ذاتية» under the packages of /prices, the same block as the homepage
//   {{step_program}} {{ielts_program}}   one small box per page, with words that fit THAT page (BOXES below), never one banner everywhere
// Price and sale state come from the data; menu-static.js refreshes them from the live row (enhancePrograms).
import { readFileSync } from "node:fs";
import { committed, priceHtml, programsHtml, SCREENS } from "../../src/programs-block/block.js";

const css = (f) => `<style>${readFileSync(new URL(`../../src/programs-block/${f}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*([{};:,>])\s+/g, "$1")}</style>`;

export const programsSection = () => `${css("block.css")}<section class="pgb" id="programs" aria-labelledby="programs-h"><div class="pgb-in">${programsHtml("prices")}</div></section>`;

const step = committed("step");
const weeks = step.facts.weeks || 12;
const ielts = committed("ielts");
const mocks = ielts.facts.mocks || 6;

// Per page slug: at = the ?src= of its links · go = the first button, more = the quiet link: [label, anchor on the program's page]
const STEP_BOX = {
  "step": {
    at: "guide_step", h: `خطة جاهزة على ${weeks} أسبوع`,
    p: "برنامج ستيب للدراسة الذاتية يرتّب هذا الطريق أسبوع بأسبوع: القواعد من أولها، ثم القراءة والاستماع، ثم اختبارات تجريبية بالوقت. ولو موعد الاختبار أقرب تقصر الخطة. بدون مدرب وبدون حصص مباشرة.",
    go: ["محتوى كل أسبوع", "#weeks"], more: ["تجربة 5 أسئلة ودرس كامل", "#try"],
  },
  "tools-step-to-ielts": {
    at: "tools_step_to_ielts", h: "درجة ستيب أقل من المطلوب؟",
    p: "القراءة 40% من ستيب والتراكيب 40%، بحسب صفحة الهيئة. برنامجنا للدراسة الذاتية يبدأ بالتراكيب من الأساس، ثم القراءة والاستماع، وكل سؤال فيه مشروح بالعربي. بدون مدرب وبدون حصص مباشرة.",
    go: ["تجربة 5 أسئلة بدون تسجيل", "#try"], more: ["تفاصيل البرنامج", ""],
  },
  "ielts-requirements-saudi-universities": {
    at: "guide_universities", h: "شرط البرنامج يقبل ستيب؟",
    p: `إذا كانت صفحة القبول تذكر STEP ضمن الاختبارات المقبولة، فعندنا له برنامج دراسة ذاتية على ${weeks} أسبوع، يبدأ من أساسيات القواعد. بدون مدرب وبدون حصص مباشرة، ولا نضمن درجة.`,
    go: ["تفاصيل برنامج ستيب", ""], more: ["كم المدة لو الموعد قريب", "#weeks"],
  },
  "scholarship-english-requirements": {
    at: "guide_scholarship", h: "الجهة طلبت ستيب؟",
    p: "بعض الجهات داخل السعودية تقبل ستيب، والمرجع شرط الجهة المكتوب. وللتحضير له عندنا برنامج دراسة ذاتية من الجوال أو اللابتوب، بدون مدرب وبدون حصص مباشرة.",
    go: ["تفاصيل برنامج ستيب", ""], more: ["تجربة قبل الاشتراك", "#try"],
  },
};

const IELTS_BOX = {
  "ielts": {
    at: "guide_ielts", h: `خطة جاهزة على ${ielts.facts.weeks || 12} أسبوع`,
    p: "برنامج آيلتس للدراسة الذاتية يمشي بهذا الترتيب: اختبار تشخيصي، ثم تأسيس، ثم الأقسام الأربعة، ثم اختبارات تجريبية كاملة بالوقت. وبعد كل مهمة كتابة تظهر نماذج للمقارنة، وما فيه تصحيح من شخص. بدون مدرب وبدون حصص مباشرة.",
    go: ["محتوى كل أسبوع", "#weeks"], more: ["تجربة سؤال من كل قسم", "#try"],
  },
  "ielts-academic-vs-general": {
    at: "guide_academic_general", h: "بعد تحديد النوع",
    p: "برنامجنا للدراسة الذاتية يبدأ بنفس السؤال: Academic أو General Training؟ والخطة تترتب على الجواب. في Academic نصوص أكاديمية ووصف الرسوم والجداول، وفي General Training قراءة خاصة به ورسائل Task 1 بنماذجها. والاستماع والمحادثة ومقال Task 2 نفسها في النوعين. بدون مدرب وبدون حصص مباشرة.",
    go: ["تجربة سؤال من كل قسم", "#try"], more: ["تفاصيل البرنامج", ""],
  },
  "ielts-test-fee-saudi": {
    at: "guide_ielts_fee", h: "تجربة بالوقت قبل دفع رسوم الاختبار",
    p: `الاختبار التجريبي يوضّح القسم اللي يحتاج شغل قبل الحجز. وفي برنامجنا للدراسة الذاتية ${mocks} اختبارات تجريبية على نمط آيلتس Academic، وتمارين على كل نوع سؤال مع شرح بالعربي. بدون مدرب وبدون حصص مباشرة، ولا نضمن درجة.`,
    go: ["تفاصيل برنامج آيلتس", ""], more: ["كم المدة لو الموعد قريب", "#weeks"],
  },
  "ielts-for-nurses-health-saudi": {
    at: "guide_ielts_nurses", h: "المطلوب حد أدنى في كل مهارة؟",
    p: "برنامج آيلتس للدراسة الذاتية على نمط Academic، ولكل مهارة فيه دروسها وتمارينها. الكتابة والمحادثة فيه بنماذج للمقارنة وبدون تصحيح من شخص، فمن يحتاج ملاحظات على كتابته يناسبه التدريب الفردي مع مدرب.",
    go: ["تفاصيل برنامج آيلتس", ""], more: ["تجربة قبل الاشتراك", "#try"],
  },
  "tools-ielts-band-calculator": {
    at: "tools_ielts_band", h: "بعد معرفة المهارة الأضعف",
    p: "برنامجنا للدراسة الذاتية يبدأ بالدرجة المطلوبة وتاريخ الاختبار واختبار تشخيصي، ويرتّب منها مهمة لكل يوم في المهارات الأربع. للنوعين Academic وGeneral Training، بدون مدرب وبدون حصص مباشرة. وأي مستوى يظهر داخله تقدير تدريبي.",
    go: ["تجربة سؤال من كل قسم", "#try"], more: ["تفاصيل البرنامج", ""],
  },
};

const BOXES = { step_program: ["step", STEP_BOX], ielts_program: ["ielts", IELTS_BOX] };
export const isProgramSlot = (n) => n in BOXES;
const box = (name, slug) => {
  const [key, boxes] = BOXES[name];
  if (!boxes[slug]) throw new Error(`program-slots: no ${key} box written for ${slug}`);
  return { key, page: SCREENS[key].page, ...boxes[slug] };
};

export function programSlotHtml(name, slug) {
  const b = box(name, slug);
  const href = (hash) => `${b.page}?src=${b.at}${hash}`;
  return `${css("box.css")}<aside class="pgx" aria-label="${b.h}"><p class="pgx-h">${b.h}</p><p class="pgx-p">${b.p}</p><p class="pgb-price" data-program-price="${b.key}" data-at="${b.at}">${priceHtml(committed(b.key), b.at)}</p><p class="pgx-do"><a class="pgx-btn" href="${href(b.go[1])}" data-cta="${b.key}_box_go">${b.go[0]}</a><a href="${href(b.more[1])}" data-cta="${b.key}_box_more">${b.more[0]}</a></p></aside>`;
}

export function programSlotMd(name, slug) {
  const b = box(name, slug);
  return `> **${b.h}** ${b.p} [${b.go[0]}](https://fluentia.academy${b.page})`;
}

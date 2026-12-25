// The self-study programs on the static pages (programs W2). Two things, both from src/programs-block:
//   programsSection()   «برامج ذاتية» under the packages of /prices, the same block as the homepage
//   {{step_program}}    one small STEP box per page, with words that fit THAT page (STEP_BOX below), never one banner everywhere
// Price and sale state come from the data; menu-static.js refreshes them from the live row (enhancePrograms).
import { readFileSync } from "node:fs";
import { committed, priceHtml, programsHtml } from "../../src/programs-block/block.js";

const css = (f) => `<style>${readFileSync(new URL(`../../src/programs-block/${f}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*([{};:,>])\s+/g, "$1")}</style>`;

export const programsSection = () => `${css("block.css")}<section class="pgb" id="programs" aria-labelledby="programs-h"><div class="pgb-in">${programsHtml("prices")}</div></section>`;

const step = committed("step");
const weeks = step.facts.weeks || 12;

// Per page slug: at = the ?src= of its links · go = the first button, more = the quiet link: [label, anchor on /step]
export const STEP_BOX = {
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

export const isProgramSlot = (n) => n === "step_program";
const box = (slug) => {
  const b = STEP_BOX[slug];
  if (!b) throw new Error(`program-slots: no STEP box written for ${slug}`);
  return b;
};

export function programSlotHtml(slug) {
  const b = box(slug);
  const href = (hash) => `/step?src=${b.at}${hash}`;
  return `${css("box.css")}<aside class="pgx" aria-label="${b.h}"><p class="pgx-h">${b.h}</p><p class="pgx-p">${b.p}</p><p class="pgb-price" data-program-price="step" data-at="${b.at}">${priceHtml(step, b.at)}</p><p class="pgx-do"><a class="pgx-btn" href="${href(b.go[1])}" data-cta="step_box_go">${b.go[0]}</a><a href="${href(b.more[1])}" data-cta="step_box_more">${b.more[0]}</a></p></aside>`;
}

export function programSlotMd(slug) {
  const b = box(slug);
  return `> **${b.h}** ${b.p} [${b.go[0]}](https://fluentia.academy/step)`;
}

/**
 * «برامج ذاتية»: the self-study programs under the monthly packages (homepage, /prices) and the small box of the guides.
 * Plain module (no React, no Node). One HTML string for the homepage (ProgramsBlock.jsx) and the static pages
 * (scripts/guide/program-slots.mjs), one stylesheet (block.css), one live pass (enhancePrograms).
 *
 * To add a program: give it a page in SCREENS below. A tab per program appears by itself once there are two.
 * The price and the sale state are never written here: they come from programsLive.js, then from the live row.
 */
import { PROGRAMS } from "../content/programsLive.js";
import { committedList, fetchPrograms } from "../lib/programFacts.js";

const n = (v) => Number(v).toLocaleString("en-US");
const count = (v, few, lot) => `${n(v)} ${v % 100 >= 3 && v % 100 <= 10 ? few : lot}`;

export const SCREENS = {
  step: {
    page: "/step",
    tab: "ستيب",
    img: "/images/programs/step-question-v1.webp",
    alt: "شاشة سؤال من برنامج ستيب على الجوال: الجواب الصحيح بالأخضر، وتحته شرح بالعربي لسبب الغلط",
    line: "يبدأ من تركيب الجملة ويوصل إلى اختبارات تجريبية بالوقت. أسئلة تدريبية على نمط ستيب، وكل سؤال مشروح بالعربي.",
    facts: (f) => [
      f.weeks && `خطة ${count(f.weeks, "أسابيع", "أسبوع")}، أو أقل حسب تاريخ الاختبار`,
      f.lessons && f.questions && `${count(f.lessons, "دروس قصيرة", "درس قصير")}، وأكثر من ${n(f.questions)} سؤال مشروح`,
      f.mocks && `${count(f.mocks, "اختبارات تجريبية", "اختبار تجريبي")} بالوقت`,
    ].filter(Boolean),
  },
  ielts: {
    page: "/ielts",
    tab: "آيلتس",
    img: "/images/programs/ielts-question-v1.webp",
    alt: "شاشة سؤال قراءة من برنامج آيلتس على الجوال: السؤال بالإنجليزي، وتحته الجواب الصحيح وشرحه بالعربي مع الجملة اللي تثبته",
    line: "يبدأ من الجملة الصحيحة ويوصل إلى اختبارات تجريبية كاملة بالوقت. تدريب على نمط آيلتس Academic في الأقسام الأربعة، والشرح بالعربي.",
    facts: (f) => [
      f.weeks && `خطة ${count(f.weeks, "أسابيع", "أسبوع")}، أو أقل حسب تاريخ الاختبار`,
      f.lessons && f.questions && `${count(f.lessons, "دروس قصيرة", "درس قصير")}، وأكثر من ${n(f.questions)} سؤال تدريبي`,
      "مهام كتابة ومحادثة مع نماذج بأكثر من مستوى",
      f.mocks && `${count(f.mocks, "اختبارات تجريبية", "اختبار تجريبي")} بالوقت`,
    ].filter(Boolean),
  },
};

export const COPY = {
  title: "برامج ذاتية",
  lead: "غير الباقات الشهرية: دراسة ذاتية من الجوال أو اللابتوب، والدفع مرة وحدة. ما فيها مدرب، ولا حصص مباشرة، ولا تصحيح بشري.",
  tabs: "البرامج الذاتية",
  tryIt: "تجربة بدون تسجيل",
  details: "تفاصيل البرنامج",
};

const sells = (p) => p.state === "on" && p.price_sar > 0;
// Tab order = the order of SCREENS, not of the data.
const list = () => Object.keys(SCREENS).map((key) => committedList(PROGRAMS).find((p) => p.key === key)).filter(Boolean);
export const committed = (key) => list().find((p) => p.key === key);

/** « (يفتح قريباً)» after a program's name in running text, nothing once it is on sale (the {{soon:key}} token of the guides). */
export const soon = (key, en = false) => (sells(committed(key)) ? "" : en ? " (opening soon)" : " (يفتح قريباً)");

/** The price line. Off or ready: «يفتح قريباً» and the interest form. On: the price from the data. */
export function priceHtml(p, at) {
  const page = SCREENS[p.key].page;
  if (!sells(p)) return `<b>يفتح قريباً</b> <a href="${page}?src=${at}#join" data-cta="program_${p.key}_interest">سجّل اهتمامك</a>`;
  return `<b><bdi>${n(p.price_sar)}</bdi> ريال</b> <span>دفعة وحدة${p.access_days ? `، والوصول ${count(p.access_days, "أيام", "يوم")}` : ""}</span>`;
}
const price = (p, at) => `<p class="pgb-price" data-program-price="${p.key}" data-at="${at}">${priceHtml(p, at)}</p>`;

const panel = (p, at, many) => {
  const s = SCREENS[p.key];
  return `<div class="pgb-one" id="program-${p.key}"${many ? ` role="tabpanel" aria-labelledby="program-tab-${p.key}"` : ""}>
<div class="pgb-text">
<h3 class="pgb-name">${p.title}</h3>
<p class="pgb-line">${s.line}</p>
<ul class="pgb-facts">${s.facts(p.facts).map((t) => `<li>${t}</li>`).join("")}</ul>
${price(p, at)}
<p class="pgb-do"><a class="pgb-btn" href="${s.page}?src=${at}#try" data-cta="program_${p.key}_try">${COPY.tryIt}</a><a class="pgb-btn is-line" href="${s.page}?src=${at}" data-cta="program_${p.key}_details">${COPY.details}</a></p>
</div>
<div class="pgb-screen"><img src="${s.img}" width="640" height="1385" alt="${s.alt}" loading="lazy" decoding="async"></div>
</div>`;
};

/** The inside of the section (the caller gives the <section> and its wrapper). `at` names the place in the links (?src=). */
export function programsHtml(at, programs = list()) {
  const many = programs.length > 1;
  const tabs = many
    ? `<div class="pgb-tabs" role="tablist" aria-label="${COPY.tabs}" hidden>${programs.map((p, i) => `<button type="button" role="tab" id="program-tab-${p.key}" aria-controls="program-${p.key}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ""}>${SCREENS[p.key].tab}</button>`).join("")}</div>`
    : "";
  return `<h2 class="pgb-h" id="programs-h">${COPY.title}</h2>
<p class="pgb-lead">${COPY.lead}</p>
${tabs}${programs.map((p) => panel(p, at, many)).join("\n")}`;
}

/** Tabs (all panels stay open without JS) and the live price line, read when the first one comes near the screen. Returns a cleanup. */
export function enhancePrograms(root = document) {
  if (!root) return () => {};
  for (const bar of root.querySelectorAll(".pgb-tabs")) {
    const tabs = [...bar.querySelectorAll('[role="tab"]')];
    const show = (tab, focus) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      }
      if (focus) tab.focus();
    };
    bar.hidden = false;
    show(tabs[0]);
    bar.onclick = (e) => { const t = e.target.closest('[role="tab"]'); if (t) show(t); };
    bar.onkeydown = (e) => {
      const i = tabs.indexOf(document.activeElement);
      const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; // the page is right to left
      if (i >= 0 && step) { e.preventDefault(); show(tabs[(i + step + tabs.length) % tabs.length], true); }
    };
  }
  const els = [...root.querySelectorAll("[data-program-price]")];
  if (!els.length) return () => {};
  let off = false;
  const load = () => fetchPrograms({ timeoutMs: 8000 }).then((live) => {
    if (off) return;
    for (const el of els) {
      const p = live.find((x) => x.key === el.dataset.programPrice);
      const html = p && SCREENS[p.key] && priceHtml(p, el.dataset.at);
      if (html && html !== priceHtml(committed(p.key), el.dataset.at)) el.innerHTML = html;
    }
  }).catch(() => { /* the printed line stays */ });
  if (!("IntersectionObserver" in window)) { load(); return () => { off = true; }; }
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    load();
  }, { rootMargin: "800px 0px" });
  io.observe(els[0]);
  return () => { off = true; io.disconnect(); };
}

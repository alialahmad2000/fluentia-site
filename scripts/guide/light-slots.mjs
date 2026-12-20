/**
 * inner-light, P2: the light versions of everything the dark template builds from slots and ::: blocks.
 *
 * The markup of the copy cards (.em-*), the intro helper (.ih-*), the CTA boxes (.cbx), the charts and the press kit
 * keeps its class names (the inline scripts in emails.mjs / faq-html.mjs / track-inline.mjs hook on them), and
 * the look comes from `src/inner-light/il.css` («guide slots» section). What changes here is only what has to change
 * structurally: buttons become il-btn, the FAQ becomes the shared accordion, the hub becomes link cards, and the
 * page-end CTAs of the email / intro pages become the navy CTA band. Words, links, ?src= and data-cta are the
 * dark template's, copied verbatim.
 */
import { ICON } from "../../src/inner-light/shell.js";
import { faq as faqAccordion, linkCards, ctaBand, button } from "../../src/inner-light/components.js";
import { faqSlotItems } from "./faq-html.mjs";
import { EMAIL_GROUPS } from "./emails.mjs";
import { faqAnchor } from "../../src/content/faq.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Dark `.btn` / `.btn--ghost` links → il-btn primary / secondary. Everything else in the string is untouched. */
export function lightBtn(html) {
  return html
    .replace(/class="btn btn--ghost"/g, 'class="il-btn il-btn--secondary"')
    .replace(/class="btn"/g, 'class="il-btn il-btn--primary"');
}

/** {{faq_gN}}: the shared accordion, same anchors (#faq-q15) and the same extra link as the dark list. */
export function faqLight(name) {
  const items = faqSlotItems(name).map((x) => {
    const id = faqAnchor(x.id);
    const more = x.id === 22 ? `<p class="faq-more"><a href="/guide/ielts-preparation-online-saudi">تفاصيل التحضير للآيلتس</a></p>` : "";
    return { id: id.replace(/^faq-/, ""), q: x.q, aHtml: `<p>${esc(x.a)}</p>${more}<a class="faq-perma" href="#${id}" aria-label="رابط مباشر لهذا السؤال">رابط السؤال</a>` };
  });
  return faqAccordion(items);
}

/** The guide hub (/guide/): one block per section, each page a link card. */
export function hubLight(pages, current, SECTIONS) {
  return Object.entries(SECTIONS)
    .map(([key, name]) => {
      const items = pages.filter((p) => p.section === key && p.slug !== "index" && p.lang === "ar").sort((a, b) => a.order - b.order);
      if (!items.length) return "";
      return `<section class="il-hub-group" aria-labelledby="g-${key}"><h2 id="g-${key}">${esc(name)}</h2>${linkCards(items.map((p) => ({ href: p.path, title: p.h1, text: p.summary, current: p === current })))}</section>`;
    })
    .join("\n");
}

/** {{email_hub}}: the search box (shown by emails.mjs's script) and the six situations as link cards. li[data-t] feeds the filter. */
export function emailHubLight(emailPages) {
  const groups = EMAIL_GROUPS.map((g) => ({ ...g, items: emailPages.filter((p) => p.group === g.key).sort((a, b) => a.order - b.order) })).filter((g) => g.items.length);
  const body = groups
    .map((g) => `<section class="il-hub-group em-g" aria-labelledby="eg-${g.key}"><h2 id="eg-${g.key}">${esc(g.ar)}</h2><ul class="il-links">${g.items
      .map((p) => `<li data-t="${esc(`${p.crumb} ${p.summary} ${p.h1}`.toLowerCase())}"><a class="il-linkcard" href="${p.path}"><span class="il-linkcard-t">${esc(p.crumb)}</span><span class="il-linkcard-s">${esc(p.summary)}</span>${ICON.chev(18)}</a></li>`)
      .join("")}</ul></section>`)
    .join("\n");
  return `<div class="em-hub">
<div class="em-search" hidden><label for="em-q">ابحث عن نموذج</label><input id="em-q" type="search" autocomplete="off" placeholder="مثال: إجازة، اعتذار، استقالة"><p class="em-none" role="status" aria-live="polite" hidden>لا يوجد نموذج بهذا الاسم. جرّب كلمة أخرى.</p></div>
${body}
</div>`;
}

/** Page-end CTA of the email pages and the hub (the dark `.cbx--em` box), as the navy band. */
export function emailCtaLight(page) {
  const s = encodeURIComponent(page.slug.replace("/", "-"));
  return ctaBand({
    id: "cta-h",
    title: "تقدر تنسخ الإيميل، بس الاجتماع والمكالمة ما فيها نسخ",
    text: "في أكاديمية طلاقة مدرّبون ومدرّبات سعوديون يدرّبونك على إنجليزي العمل: إيميلات، اجتماعات، ومقابلات، ويشرحون لك بالعربي أولاً.",
    actionsHtml: button({ href: `/level-test?src=${s}`, label: "اختبر مستواك مجاناً", cta: "email_level_test" }) + button({ href: `/english-course-online?src=${s}`, label: "دورة طلاقة أونلاين", variant: "secondary", cta: "email_course" }),
    subHtml: `<a href="/business?src=${s}" data-cta="email_business">لتدريب فريق كامل</a>`,
  });
}

/** Page-end CTA of /guide/self-introduction-interview (`cta: intro`). */
export function introCtaLight(page) {
  const s = encodeURIComponent(page.slug.replace("/", "-"));
  return ctaBand({
    id: "cta-h",
    title: "تعريفك المكتوب جاهز، فتدرّب على قوله بصوتك",
    text: "في أكاديمية طلاقة مدرّبون ومدرّبات سعوديون يدرّبونك على مقابلات العمل بالإنجليزي، ويشرحون لك بالعربي أولاً، فتدخل المقابلة وأنت قلتها بصوت مرتفع أكثر من مرة.",
    actionsHtml: button({ href: `/level-test?src=${s}`, label: "اختبر مستواك مجاناً", cta: "intro_level_test" }) + button({ href: `/english-course-online?src=${s}`, label: "دورة طلاقة أونلاين", variant: "secondary", cta: "intro_course" }),
    subHtml: `<a href="/guide/english-for-job-interviews" data-cta="intro_interview_guide">أسئلة المقابلة الأخرى وإجاباتها</a>`,
  });
}

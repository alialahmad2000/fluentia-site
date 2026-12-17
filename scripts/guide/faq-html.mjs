// The single-source FAQ (src/content/faq.js) as static HTML for the guide-built pages (/guide/faq, /prices).
// Big update, Phase 3. Slots in content/guide/*.md: {{faq_g1}}..{{faq_g7}} (one group of /guide/faq) and {{faq_prices}}.
// Native <details>/<summary>: closed by default, keyboard + screen-reader operable without JS; one anchor id per
// question (#faq-q15) shared by every page; a #hash on load opens that question (tiny script below).
import { FAQ_GROUPS, faqFor, faqGroup, faqAnchor } from "../../src/content/faq.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Items for a slot name: faq_g<n> = one group of the 31, faq_prices = the /prices subset. */
export function faqSlotItems(name) {
  if (name === "faq_prices") return faqFor("prices");
  const g = /^faq_(g\d+)$/.exec(name);
  if (g && FAQ_GROUPS.some((x) => x.id === g[1])) return faqGroup(g[1]);
  throw new Error(`unknown FAQ slot {{${name}}}`);
}
export const isFaqSlot = (name) => /^faq_(g\d+|prices)$/.test(name);

/** Every FAQ item a page shows through its slots, in order (feeds the page's FAQPage JSON-LD). */
export function faqItemsOfBody(body) {
  const out = [];
  for (const m of body.matchAll(/^\{\{(faq_\w+)\}\}\s*$/gm)) out.push(...faqSlotItems(m[1]));
  return out;
}

export function faqHtml(name) {
  const items = faqSlotItems(name);
  return `<div class="faq-list">${items
    .map((x) => {
      const id = faqAnchor(x.id);
      return `<details class="faq-item" id="${id}"><summary>${esc(x.q)}</summary><div class="faq-a"><p>${esc(x.a)}</p>${x.id === 22 ? `<p class="faq-more"><a href="/guide/ielts-preparation-online-saudi">تفاصيل التحضير للآيلتس</a></p>` : ""}<a class="faq-perma" href="#${id}" aria-label="رابط مباشر لهذا السؤال">رابط السؤال</a></div></details>`;
    })
    .join("")}</div>`;
}

export function faqMd(name) {
  return faqSlotItems(name).map((x) => `### ${x.q}\n${x.a}`).join("\n\n");
}

export const faqScript = `<script>(function(){function o(){var h=decodeURIComponent(location.hash.slice(1));if(!h)return;var e=document.getElementById(h);if(e&&e.tagName==="DETAILS"){if(!e.open)window.__flAuto=e;e.open=true;e.scrollIntoView();}}o();addEventListener("hashchange",o);})();</script>`;

export const faqCss = `
.faq-list{margin-top:14px;display:flex;flex-direction:column;gap:10px}
.faq-item{border:1px solid var(--line-2);border-radius:14px;background:var(--panel)}
.faq-item[open]{border-color:#3a5282}
.faq-item summary{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:52px;padding:12px 18px;cursor:pointer;list-style:none;font-size:17px;font-weight:600;line-height:1.7;color:var(--text)}
.faq-item summary::-webkit-details-marker{display:none}
.faq-item summary::after{content:"+";flex:none;width:28px;height:28px;border:1px solid var(--line-2);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:19px;font-weight:300;line-height:1;color:var(--text-2)}
.faq-item[open] summary::after{content:"\\2212"}
.faq-item summary:focus-visible{outline:2px solid #F2B544;outline-offset:2px;border-radius:12px}
.faq-a{padding:2px 18px 16px}
.faq-a p{margin:0;font-size:16px;line-height:1.95;color:var(--text-2)}
.faq-more{margin-top:8px!important}.faq-more a{text-decoration:underline;text-underline-offset:3px}
.faq-perma{display:inline-block;margin-top:8px;font-size:13px;color:var(--text-3);text-decoration:underline;text-underline-offset:3px}
.faq-item{scroll-margin-top:16px}
`;

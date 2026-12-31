/**
 * inner-light — the page shell (header with the phone menu, footer) as plain HTML strings.
 * ONE source for both systems: React pages render it through src/inner-light/index.jsx, the static
 * guide pages through scripts/guide/light-template.mjs. Pure functions, Node-safe (no React, no DOM).
 * Usage: docs/inner-light/COMPONENTS.md
 *
 * Same nav, labels and links as the homepage header (src/pages/next/Header.jsx) and footer
 * (src/pages/v1/V1Closing.jsx V1Footer), plus the links that inner-page footers carried before
 * (the core guide pages, the free tools, English, the disambiguation note) so none disappear.
 */
import { SITE_NAV, STUDENT_LOGIN } from "../content/siteNav.js";
import { FOOTER, NAV } from "../pages/landing-v2/content.js";
import { LEGAL_LINE_AR, LEGAL_LINE_EN, LEGAL_LINKS } from "../content/legal.js";
import { PAYMENT_MARKS } from "../content/paymentMarks.js";
import { GUIDE_CORE } from "../content/guideCore.js";
import { registerAttrs } from "../register/attrs.js";
import { CONTACT, telHref } from "../lib/contact.js";

export const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** «اشترك الحين» goes to the packages on the homepage from every inner page (as Header.jsx does off `/`). */
export const SUBSCRIBE = { href: "/#fx-pricing", ar: "اشترك الحين", en: "Subscribe now" };
/** The phone menu's second row: «سجّل اهتمامك» (opens the registration sheet; /register is the no-JS link). WhatsApp is gone from
 *  the site while CONTACT.whatsapp is null (src/lib/contact.js). */
const MENU_REGISTER = registerAttrs({ from: "menu" });

/** The same disambiguation note the static guide footer prints (scripts/guide/org.mjs). */
export const DISAMBIGUATION_AR =
  "أكاديمية سعودية لتعليم اللغة الإنجليزية أونلاين للبالغين، موقعها fluentia.academy، ليست مرتبطة بأي جهة أخرى تحمل اسم Fluentia، مثل fluentia.us أو fluentiaacademy.com (نيو دلهي، الهند) أو fluentlyacadmic.com أو fluentia-academy.com.";
export const DISAMBIGUATION_EN =
  "A Saudi online English academy for adults at fluentia.academy. Not affiliated with any other organisation named Fluentia, such as fluentia.us, fluentiaacademy.com (New Delhi, India), fluentlyacadmic.com or fluentia-academy.com.";

const EN_NAV = {
  "/prices": "Prices",
  "/private": "Private training",
  "/business": "For business",
  "/level-test": "Level test",
  "/stories": "Student stories",
  "/about": "About us",
};

// English pages link to the English version of a page where one exists
const EN_HREF = { "/business": "/en/business" };

// ── icons (stroke = currentColor, aria-hidden) ──────────────────────────────
export const ICON = {
  wa: (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>`,
  chev: (s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  tick: (s = 14) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  arrow: (s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M13 8H3m4-4L3 8l4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  burger: () => `<svg class="il-burger" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="M2 6h14M2 12h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  x: () => `<svg class="il-x" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
};

const mark = (size, alt = "شعار أكاديمية طلاقة Fluentia Academy") =>
  `<img src="/brand/fluentia-mark.svg" width="${size}" height="${size}" alt="${esc(alt)}" loading="eager" decoding="async">`;

const samePath = (a, b) => String(a || "").replace(/\/+$/, "") === String(b || "").replace(/\/+$/, "");

/**
 * The header. `path` marks the current page (aria-current); `lang: "en"` gives English labels (LTR page).
 * The phone menu is a native <details>: it opens and closes with no JavaScript; menu.js adds the rest.
 */
export function headerHtml({ path = "", lang = "ar" } = {}) {
  const en = lang === "en";
  const brandLabel = en ? "Fluentia Academy, home" : `${NAV.brand.ar}، الصفحة الرئيسية`;
  const brandText = en ? "Fluentia" : NAV.brand.ar;
  const label = (l) => (en ? EN_NAV[l.href] || l.label : l.label); // an EN_HREF link carries its English label
  const cur = (l) => (samePath(l.href, path) ? ' aria-current="page"' : "");
  const login = en ? "Student login" : STUDENT_LOGIN.label;
  const sub = en ? SUBSCRIBE.en : SUBSCRIBE.ar;
  const nav = SITE_NAV.map((l) => (en && EN_HREF[l.href] ? { ...l, label: EN_NAV[l.href], href: EN_HREF[l.href] } : l));
  const links = nav.map((l) => `<a href="${l.href}"${cur(l)}>${esc(label(l))}</a>`).join("");
  const rows = nav.map((l) => `<li><a href="${l.href}"${cur(l)}><span>${esc(label(l))}</span>${ICON.chev()}</a></li>`).join("");
  return `<a class="il-skip" href="#il-main">${en ? "Skip to content" : "تخطَّ إلى المحتوى"}</a>
<header class="il-header" data-il-header>
  <div class="il-header-in">
    <a class="il-brand" href="/" aria-label="${esc(brandLabel)}">${mark(30)}<span>${esc(brandText)}</span></a>
    <nav class="il-nav" aria-label="${en ? "Main pages" : "الصفحات الرئيسية"}">${links}<span class="il-nav-sep" aria-hidden="true"></span><a class="il-nav-login" href="${STUDENT_LOGIN.href}" target="_blank" rel="noopener noreferrer">${esc(login)}</a></nav>
    <div class="il-header-end">
      <a class="il-btn il-btn--primary il-btn--sm" href="${SUBSCRIBE.href}" data-cta="nav_subscribe">${esc(sub)}</a>
      <details class="il-menu" data-il-menu>
        <summary aria-label="${en ? "Menu" : "القائمة"}">${ICON.burger()}${ICON.x()}<span class="il-menu-l">${en ? "Menu" : "القائمة"}</span></summary>
        <div class="il-sheet" role="group" aria-label="${en ? "Menu" : "القائمة"}">
          <div class="il-sheet-top"><a class="il-brand" href="/" aria-label="${esc(brandLabel)}">${mark(28)}<span>${esc(brandText)}</span></a></div>
          <nav class="il-sheet-nav" aria-labelledby="il-sheet-h"><h2 class="il-sheet-h" id="il-sheet-h">${en ? "Browse Fluentia Academy" : "تصفّح أكاديمية طلاقة"}</h2><ul>${rows}</ul></nav>
          <div class="il-sheet-foot">
            <a class="il-btn il-btn--primary il-btn--block" href="${SUBSCRIBE.href}">${esc(sub)}</a>
            <div class="il-sheet-minor"><a${MENU_REGISTER} data-cta="menu_register">${en ? "Register your interest" : "سجّل اهتمامك"}</a><span aria-hidden="true">·</span><a href="${STUDENT_LOGIN.href}" target="_blank" rel="noopener noreferrer">${esc(login)}</a></div>
          </div>
        </div>
      </details>
    </div>
  </div>
</header>`;
}

function legalBlock(en) {
  const links = LEGAL_LINKS.map((l) => `<a href="${l.href}">${esc(en ? l.en : l.ar)}</a>`).join("");
  const payLabel = en ? "We accept" : "وسائل الدفع المقبولة";
  const marks = PAYMENT_MARKS.map((m) => `<li${m.className ? ` class="${m.className}"` : ""}>${m.svg}</li>`).join("");
  return `<div class="il-foot-legal">
    <div class="il-foot-legal-top">
      <span class="il-foot-copy">${esc(FOOTER.copyright)}</span>
      <nav class="il-foot-inline" aria-label="${en ? "Policies" : "السياسات"}">${links}<a href="/careers">${en ? "Careers" : "انضم لفريقنا"}</a></nav>
    </div>
    <p class="il-foot-entity">${esc(en ? LEGAL_LINE_EN : LEGAL_LINE_AR)}</p>
    <div class="il-foot-pay"><span>${payLabel}</span><ul aria-label="${payLabel}" dir="ltr">${marks}</ul></div>
  </div>`;
}

/** The footer: the homepage footer, then the guide/tools/English row every inner page has today, then the legal row. */
export function footerHtml({ lang = "ar" } = {}) {
  const en = lang === "en";
  const contact = `<ul class="il-foot-list">
        <li><a href="${telHref()}" data-cta="footer_call">${en ? "Call" : "اتصال"}: <bdi dir="ltr">${esc(CONTACT.phoneDisplay)}</bdi></a></li>
        <li><a${registerAttrs({ from: "footer" })} data-cta="footer_register">${en ? "Register your interest" : "سجّل اهتمامك"}</a></li>
        <li><a href="#chat" data-chat-open>${en ? "Message us" : "راسلنا"}</a></li>
        <li><a href="mailto:${FOOTER.contact.email}" dir="ltr">${esc(FOOTER.contact.email)}</a></li>
        ${FOOTER.social.map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↖</a></li>`).join("")}
      </ul>`;
  const links = en
    ? [...SITE_NAV.map((l) => ({ href: EN_HREF[l.href] || l.href, label: EN_NAV[l.href] || l.label })), { href: STUDENT_LOGIN.href, label: "Student login" }, { href: "/press", label: "Press" }, { href: "/ai", label: "For AI assistants and the press" }]
    : FOOTER.links;
  const guide = GUIDE_CORE.map((p) => `<li><a href="${p.href}">${esc(p.label)}</a></li>`).join("");
  return `<footer class="il-footer il-navy"${en ? ' dir="ltr"' : ""}>
  <div class="il-wrap">
    <div class="il-foot-grid">
      <div>
        <a class="il-foot-brand" href="/" aria-label="${en ? "Fluentia Academy, home" : `${NAV.brand.ar}، الصفحة الرئيسية`}">${mark(30)}<span>${esc(NAV.brand.ar)}</span><small>${esc(NAV.brand.en)}</small></a>
        <p class="il-foot-tag">${esc(en ? DISAMBIGUATION_EN.split(". ")[0] + "." : FOOTER.tagline)}</p>
      </div>
      <nav aria-labelledby="il-f-links"><p class="il-foot-h" id="il-f-links">${en ? "Links" : "روابط"}</p><ul class="il-foot-list il-foot-list--cols">${links
        .map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`)
        .join("")}</ul></nav>
      <div><p class="il-foot-h">${en ? "Contact" : "تواصل"}</p>${contact}</div>
    </div>
    <div class="il-foot-row">
      <div class="il-foot-more" lang="ar" dir="rtl">
        <nav aria-labelledby="il-f-guide"><p class="il-foot-h" id="il-f-guide"><a href="/guide/">دليل طلاقة</a></p><ul class="il-foot-inline">${guide}<li><a href="/business">للشركات</a></li><li><a href="/en/about" lang="en" dir="ltr">English</a></li></ul></nav>
        <nav aria-labelledby="il-f-tools"><p class="il-foot-h" id="il-f-tools"><a href="/tools">أدوات مجانية</a></p><ul class="il-foot-inline"><li><a href="/level-test">اختبار تحديد المستوى</a></li><li><a href="/verbs">الأفعال الشاذة</a></li><li><a href="/work-english">الإنجليزي للعمل</a></li><li><a href="https://app.fluentia.academy/free/stories">قصص إنجليزية مجانية</a></li></ul></nav>
      </div>
      <p class="il-foot-note">${esc(en ? DISAMBIGUATION_EN : DISAMBIGUATION_AR)}</p>
    </div>
    ${legalBlock(en)}
  </div>
</footer>`;
}

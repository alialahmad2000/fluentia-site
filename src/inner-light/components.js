/**
 * inner-light — page components as plain HTML strings, for both systems (React through index.jsx,
 * static pages through scripts/guide/light-template.mjs). Pure and Node-safe.
 *
 * Text fields are escaped. Fields whose name ends in `Html` (and `html`) are inserted as they are: pass
 * only trusted, already-escaped markup (our own content, never user input).
 * Usage + examples: docs/inner-light/COMPONENTS.md
 */
import { esc, ICON } from "./shell.js";
import { registerAttrs } from "../register/attrs.js";

const attrs = (o = {}) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`))
    .join("");

const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "2026-12-18" → «18 ديسمبر 2026» / "December 18, 2026" (Gregorian, Western digits). */
export function dateText(iso, lang = "ar") {
  const [y, m, d] = String(iso).split("-").map(Number);
  return lang === "en" ? `${EN_MONTHS[m - 1]} ${d}, ${y}` : `${d} ${AR_MONTHS[m - 1]} ${y}`;
}

/** A section band. tone: "page" (default) | "sunken" | "surface" | "navy". width: "wide" (1180) | "read" (740). */
export function section(html, { id, tone = "page", tight = false, flush = false, width = "wide", labelledby, label, tag = "section" } = {}) {
  const cls = ["il-section", tight && "il-section--tight", flush && "il-section--flush", tone !== "page" && `il-${tone}`].filter(Boolean).join(" ");
  return `<${tag} class="${cls}"${attrs({ id, "aria-labelledby": labelledby, "aria-label": label })}><div class="il-wrap${width === "read" ? " il-wrap--read" : ""}">${html}</div></${tag}>`;
}

/** Eyebrow + title + one line, above a section's content. */
export function sectionHead({ id, eyebrow, title, titleHtml, lead, leadHtml, level = 2, center = false } = {}) {
  return `<div class="il-sec-head${center ? " il-sec-head--center" : ""}">${eyebrow ? `<p class="il-eyebrow">${esc(eyebrow)}</p>` : ""}<h${level} class="il-h2"${attrs({ id })}>${titleHtml ?? esc(title)}</h${level}>${leadHtml || lead ? `<p class="il-lead">${leadHtml ?? esc(lead)}</p>` : ""}</div>`;
}

/** Breadcrumb. items: [{ href, label }]; the last item is the current page (no href needed). */
export function crumbs(items, { lang = "ar", sep: sepChar } = {}) {
  const sep = `<span aria-hidden="true">${sepChar || (lang === "en" ? "›" : "‹")}</span>`;
  const parts = items.map((it, i) =>
    i === items.length - 1 ? `<span aria-current="page">${esc(it.label)}</span>` : `<a href="${esc(it.href)}">${esc(it.label)}</a>`,
  );
  return `<nav class="il-crumbs" aria-label="${lang === "en" ? "Breadcrumb" : "مسار التنقل"}">${parts.join(sep)}</nav>`;
}

/** «آخر تحديث: 18 ديسمبر 2026» with a <time>. */
export function updated(iso, { lang = "ar", label } = {}) {
  const l = label ?? (lang === "en" ? "Last updated:" : "آخر تحديث:");
  return `<p class="il-updated">${esc(l)} <time datetime="${esc(iso)}">${dateText(iso, lang)}</time></p>`;
}

/** A button or a link styled as one. variant: primary | secondary | quiet. */
export function button({ href, label, labelHtml, variant = "primary", size, block = false, cta, external = false, arrow = false, attrs: extra = {} } = {}) {
  const cls = ["il-btn", `il-btn--${variant}`, size === "sm" && "il-btn--sm", block && "il-btn--block"].filter(Boolean).join(" ");
  const inner = `<span>${labelHtml ?? esc(label)}</span>${arrow ? ICON.arrow(18) : ""}`;
  const ext = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  if (!href) return `<button type="button" class="${cls}"${attrs({ "data-cta": cta, ...extra })}>${inner}</button>`;
  return `<a class="${cls}" href="${esc(href)}"${attrs({ "data-cta": cta, ...ext, ...extra })}>${inner}</a>`;
}

/** «سجّل اهتمامك»: a real link to /register?… that opens the registration sheet in place (src/register/attrs.js).
 *  `ctx` = { pkg, goal, from, level, detail, kind, plan }, the pre-fill. */
export function registerButton({ ctx = {}, label = "سجّل اهتمامك", labelHtml, cta, variant = "primary", size, block } = {}) {
  const cls = ["il-btn", `il-btn--${variant}`, size === "sm" && "il-btn--sm", block && "il-btn--block"].filter(Boolean).join(" ");
  return `<a class="${cls}"${registerAttrs(ctx)}${cta ? ` data-cta="${esc(cta)}"` : ""}><span>${labelHtml ?? esc(label)}</span></a>`;
}

/** A row of buttons. */
export const actions = (html, { center = false } = {}) => `<div class="il-actions"${center ? ' style="justify-content:center"' : ""}>${html}</div>`;

/**
 * The hero standard: crumbs, the H1 (`land: true` = the larger landing size), «آخر تحديث», a short lead, ONE primary and
 * ONE secondary action, then optionally one stat strip (`factsHtml` = facts([...])) and one designed visual (`visualHtml`).
 */
export function pageHead({ crumbsHtml = "", eyebrow, h1, h1Html, lead, leadHtml, updatedHtml = "", actionsHtml = "", factsHtml = "", visualHtml = "", land = false, center = false, id = "il-h1" } = {}) {
  return `${crumbsHtml}<header class="il-head${center ? " il-head--center" : ""}${visualHtml ? " il-head--visual" : ""}">
  <div class="il-head-in">
    ${eyebrow ? `<p class="il-eyebrow">${esc(eyebrow)}</p>` : ""}
    <h1 class="il-h1${land ? " il-h1--land" : ""}" id="${esc(id)}">${h1Html ?? esc(h1)}</h1>
    ${updatedHtml}
    ${leadHtml || lead ? `<p class="il-lead">${leadHtml ?? esc(lead)}</p>` : ""}
    ${actionsHtml ? `<div class="il-actions">${actionsHtml}</div>` : ""}
  </div>
  ${visualHtml ? `<div class="il-head-visual">${visualHtml}</div>` : ""}
  ${factsHtml}
</header>`.replace(/^\s*\n/gm, "");
}

/**
 * Text → sentences (". ", "؟ ", "! "), never inside **bold**, a [link](…), (…) or «…», and never after a short
 * abbreviation («د. علي», "Dr. ", "1. "). Used to give long paragraphs a rhythm without touching a word.
 */
export function sentences(text) {
  const out = [];
  let from = 0;
  const re = /[.؟!?]\s+/g;
  const count = (s, ch) => s.split(ch).length - 1;
  for (let m; (m = re.exec(text)); ) {
    const s = text.slice(from, m.index + 1);
    const word = s.slice(0, -1).split(/\s/).pop() || "";
    if (m[0][0] === "." && word.replace(/[^\p{L}\p{N}]/gu, "").length < 3) continue;
    if (count(s, "**") % 2 || count(s, "`") % 2 || count(s, "[") !== count(s, "]") || count(s, "(") !== count(s, ")") || count(s, "«") !== count(s, "»") || count(s, "\"") % 2) continue;
    out.push(s);
    from = m.index + m[0].length;
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

/** A wall of text → 2–3 shorter paragraphs, cut only between sentences. Short paragraphs come back as they are. */
export function paragraphs(text, { over = 300, target = 170, len = (s) => s.length } = {}) {
  if (len(text) <= over) return [text];
  const out = [];
  let cur = "";
  for (const s of sentences(text)) {
    if (cur && len(cur) >= target) { out.push(cur); cur = s; }
    else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur) { if (out.length && len(cur) < 70) out[out.length - 1] += ` ${cur}`; else out.push(cur); }
  return out;
}

/**
 * The inside of a «باختصار» box from one answer paragraph: the first sentence is the answer (larger), the rest is detail.
 * A first sentence that is too long to be a headline answer stays at reading size. `fmt` = markdown inline → HTML.
 */
export function answerHtml(text, fmt = esc, len = (s) => s.length) {
  const [first, ...rest] = sentences(text);
  const tail = rest.join(" ");
  if (!tail || len(first) > 190) return paragraphs(text, { len }).map((p) => `<p>${fmt(p)}</p>`).join("");
  return `<p class="il-summary-a">${fmt(first)}</p>${paragraphs(tail, { over: 240, len }).map((p) => `<p>${fmt(p)}</p>`).join("")}`;
}

/** A hero intro from one long paragraph: the first sentence is the lead, the rest is smaller text under it. */
export function heroLead(text, fmt = esc, len = (s) => s.length, className = "") {
  const [first, ...rest] = sentences(text);
  const cls = `il-lead${className ? ` ${className}` : ""}`;
  if (!rest.length || len(text) < 150) return `<p class="${cls}">${fmt(text)}</p>`;
  return `<p class="${cls}">${fmt(first)}</p>${paragraphs(rest.join(" "), { len }).map((p) => `<p class="il-lead-more">${fmt(p)}</p>`).join("")}`;
}

/** The answer first, on a flat gold tint. */
export const summaryCard = ({ title, html, id } = {}) =>
  `<div class="il-summary"${attrs({ id })}>${title ? `<p class="il-summary-h">${esc(title)}</p>` : ""}${html}</div>`;

/** A plain card. tone: "" | "sunken" | "navy". */
export const card = ({ html, tone = "", tag = "div", id, labelledby } = {}) =>
  `<${tag} class="il-card${tone ? ` il-card--${tone}` : ""}"${attrs({ id, "aria-labelledby": labelledby })}>${html}</${tag}>`;

/** Cards that are one link each. items: [{ href, title, text, current }]. */
export function linkCards(items, { label } = {}) {
  return `<ul class="il-links"${attrs({ "aria-label": label })}>${items
    .map((it) => `<li><a class="il-linkcard" href="${esc(it.href)}"${it.current ? ' aria-current="page"' : ""}${attrs({ "data-cta": it.cta })}><span class="il-linkcard-t">${esc(it.title)}</span>${it.text ? `<span class="il-linkcard-s">${esc(it.text)}</span>` : ""}${ICON.chev(18)}</a></li>`)
    .join("")}</ul>`;
}

/** Numbered steps. items: [{ title, text | html }]. row: side by side on wide screens. */
export function steps(items, { row = false, level = 3 } = {}) {
  const tag = level ? `h${level}` : "p"; // level 0: the titles are not headings (a list inside a section)
  return `<ol class="il-steps${row ? " il-steps--row" : ""}">${items
    .map((s) => `<li>${s.title || s.titleHtml ? `<${tag} class="il-steps-t">${s.titleHtml ?? esc(s.title)}</${tag}>` : ""}${s.html ?? (s.text ? `<p class="il-steps-d">${esc(s.text)}</p>` : "")}</li>`)
    .join("")}</ol>`;
}

/** Facts = the stat strip: one frame, 3–6 numbers and what each counts. items: [{ value, unit, label }]. Facts only from docs/seo/FACTS.md. */
export function facts(items) {
  return `<dl class="il-facts">${items
    .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}${f.unit ? `<small>${esc(f.unit)}</small>` : ""}</dd></div>`)
    .join("")}</dl>`;
}

/** Tick list. */
export const ticks = (items) => `<ul class="il-ticks">${items.map((t) => `<li>${ICON.tick(16)}<span>${typeof t === "string" ? esc(t) : t.html}</span></li>`).join("")}</ul>`;

/** Key/value rows (legal identity, fact sheets). rows: [[label, valueHtml]]. */
export const rows = (list) => `<dl class="il-rows">${list.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;

/** A quote: the person's own words, never paraphrased. */
export function quote({ text, name, role, large = false, cite } = {}) {
  return `<figure class="il-quote${large ? " il-quote--lg" : ""}"><blockquote${attrs({ cite })}><p>${esc(text)}</p></blockquote>${name || role ? `<figcaption>${name ? `<b>${esc(name)}</b>` : ""}${role ? esc(role) : ""}</figcaption>` : ""}</figure>`;
}

/** A quiet remark inside an article (markdown `>`). */
export const note = (html) => `<aside class="il-note">${html}</aside>`;

export const CALLOUT_LABELS = { summary: { ar: "باختصار", en: "In short" }, important: { ar: "مهم", en: "Important" }, tip: { ar: "نصيحة", en: "Tip" } };
/** A labelled note. kind: "summary" (restates its section, nothing new) | "important" (navy, once or twice a page) | "tip". */
export function callout({ kind = "tip", html, title, lang = "ar" } = {}) {
  const label = title ?? CALLOUT_LABELS[kind]?.[lang];
  if (!label) throw new Error(`callout: unknown kind «${kind}»`);
  return `<aside class="il-note il-note--${kind}"><p class="il-note-h">${esc(label)}</p>${html}</aside>`;
}

/** The ONE sentence to remember, under a highlighter. One per section at most. */
export const keyPoint = (html) => `<p class="il-key"><mark>${html}</mark></p>`;

/** A larger intro paragraph (first lines of a section or a page). */
export const lead = (html) => `<p class="il-lead">${html}</p>`;

/** A secondary remark, smaller and muted. */
export const aside = (html) => `<div class="il-aside">${html}</div>`;

/** A sentence set large: a real quote (`by` = who said it) or a line that is already on the page. */
export const pullQuote = ({ text, html, by } = {}) => `<figure class="il-pull"><blockquote><p>${html ?? esc(text)}</p></blockquote>${by ? `<figcaption>${esc(by)}</figcaption>` : ""}</figure>`;

/** Two (or three) options side by side in one frame. columns: [{ title | titleHtml, html }]. level: heading level of the titles, 0 = plain text. */
export function compare(columns, { level = 3, label } = {}) {
  const tag = level ? `h${level}` : "p";
  return `<div class="il-compare"${attrs({ role: label ? "group" : undefined, "aria-label": label })}${columns.length > 2 ? ` style="--n:${columns.length}"` : ""}>${columns
    .map((c) => `<div class="il-compare-c"><${tag} class="il-compare-t">${c.titleHtml ?? esc(c.title)}</${tag}>${c.html}</div>`)
    .join("")}</div>`;
}

/**
 * A table that never breaks the page: it scrolls inside its frame on phones with the first column pinned,
 * or with `stack: true` turns each row into a card (each cell gets its column name).
 * head: ["", "col 1", …]; rows: [[rowHead, cellHtml, …]] (cells are HTML); us: index of the column to highlight.
 */
export function table({ head, rows: body, label, stack = false, us } = {}) {
  const hi = (i) => (us !== undefined && i === us ? ' class="is-us"' : "");
  const thead = head ? `<thead><tr>${head.map((h, i) => `<th scope="col"${hi(i)}>${esc(h)}</th>`).join("")}</tr></thead>` : "";
  const tbody = body
    .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td${hi(i)}${head && stack ? ` data-label="${esc(head[i])}"` : ""}>${c}</td>`)).join("")}</tr>`)
    .join("");
  return `<div class="il-table${stack ? " il-table--stack" : ""}" tabindex="0" role="region" aria-label="${esc(label || "جدول")}"><table>${thead}<tbody>${tbody}</tbody></table></div>`;
}

/**
 * FAQ: native <details>, the answer is in the HTML. items: [{ id, q, a | aHtml }]. `id` keeps the page's
 * existing anchors and the faq_open event (class faq-item + id faq-<id>, read by scripts/guide/track-inline.mjs
 * and by index.jsx on React pages). `level` wraps the question in a heading when the page needs it.
 */
export function faq(items, { level, label } = {}) {
  return `<div class="il-faq"${attrs({ "aria-label": label })}>${items
    .map((f) => {
      const q = level ? `<h${level}>${esc(f.q)}</h${level}>` : `<span>${esc(f.q)}</span>`;
      const a = f.aHtml ?? `<p>${esc(f.a)}</p>`;
      return `<details class="il-faq-item faq-item"${attrs({ id: f.id ? `faq-${f.id}` : undefined, open: f.open })}><summary>${q}</summary><div class="il-faq-a">${a}</div></details>`;
    })
    .join("")}</div>`;
}

// ── in-page navigation (N15). Behaviour: ./nav.js · docs/review-round2/SYSTEM.md "In-page navigation" ──
/** A long page gets the navigation: 3 or more sections, or 2 when the text runs past about three screens. */
export const needsNav = (sections, words = 0) => sections >= 3 || (sections >= 2 && words > 600);

/** Words → «9 دقائق قراءة» (180 words a minute, like the journal). */
export function readTime(words, lang = "ar") {
  const n = Math.max(1, Math.round(words / 180));
  return minutesText(n, lang);
}
export function minutesText(n, lang = "ar") {
  if (lang === "en") return `${n} min read`;
  return n === 1 ? "دقيقة قراءة" : n === 2 ? "دقيقتان للقراءة" : n <= 10 ? `${n} دقائق قراءة` : `${n} دقيقة قراءة`;
}

/** The hero's «الأقسام (11)» button on phones: a link to the contents list, and the sheet once nav.js runs. */
export function sectionsLink(count, { lang = "ar", href = "#toc-h" } = {}) {
  return `<a class="il-meta-jump" href="${esc(href)}" data-il-sections>${ICON_LIST}${lang === "en" ? `Sections (${count})` : `الأقسام (${count})`}</a>`;
}
const ICON_LIST = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 5.5h14M3 10h14M3 14.5h14"/></svg>';

/**
 * InPageNav: «في هذه الصفحة». items: [{ id, text, label, sub: [{ id, text, label }] }] (label = a shorter name for the
 * list, the bar and the sheet). A rail beside the text from 1080px, a list under the answer below that.
 * nav.js turns it into the scroll-spy, the phone bar, the sheet and the progress line. Without JS it is a list of links.
 */
export function toc(items, { lang = "ar", cards = false, bar, progress, id = "toc-h", className = "il-toc" } = {}) {
  const li = (t) => `<li><a href="#${esc(t.id)}">${esc(t.label || t.text)}</a>${t.sub && t.sub.length ? `<ol>${t.sub.map(li).join("")}</ol>` : ""}</li>`;
  return `<nav class="${esc(className)}${cards ? " il-toc--cards" : ""}" aria-labelledby="${esc(id)}" data-il-toc${attrs({ "data-bar": bar, "data-progress": progress })}><h2 id="${esc(id)}">${lang === "en" ? "On this page" : "في هذه الصفحة"}</h2><ol>${items.map(li).join("")}</ol></nav>`;
}

/** TopicCards: a hub page's topics, all in the first screen. items: [{ id, label, sub }] (sub = a second line from 700px). */
export function topicCards(items, { label = "اختر الموضوع", lang = "ar" } = {}) {
  const ltr = (s) => (/[A-Za-z]/.test(s) && !/[\u0600-\u06FF]/.test(s) ? ' dir="ltr" lang="en"' : "");
  return `<nav class="il-topics" aria-label="${esc(label)}"><p class="il-topics-h">${esc(label)}</p><ul>${items.map((t) => `<li><a href="#${esc(t.id)}"><span class="il-topics-t"${lang === "ar" ? ltr(t.label) : ""}>${esc(t.label)}</span>${t.sub ? `<span class="il-topics-s"${ltr(t.sub)}>${esc(t.sub)}</span>` : ""}</a></li>`).join("")}</ul></nav>`;
}

/** NextSection: the end of a section: «التالي: …» and back to the top. No `next` = the last section. */
export function nextSection({ next, lang = "ar" } = {}) {
  const en = lang === "en";
  return `<p class="il-next">${next ? `<a class="il-next-go" href="#${esc(next.id)}"><span>${en ? "Next:" : "التالي:"}</span> ${esc(next.label || next.text)}</a>` : ""}<a class="il-next-up" href="#il-main">${en ? "Back to top" : "إلى الأعلى"}</a></p>`;
}

/** «باختصار: …» under a section's heading. Hand-written, one or two sentences, only what the section says. */
export function brief({ html, text, lang = "ar" } = {}) {
  return `<p class="il-brief"><strong>${lang === "en" ? "In short:" : "باختصار:"}</strong> ${html ?? esc(text)}</p>`;
}

/** The «#» a mouse finds beside a heading. Hidden from assistive tech and the tab order: the contents list has the same links. */
export const hashLink = (id) => `<a class="il-hash" href="#${esc(id)}" aria-hidden="true" tabindex="-1"></a>`;

/** A quiet CTA between two sections of a long page: one line and the page's own CTA links. */
export function midCta({ text, actionsHtml, label = "الخطوة التالية" } = {}) {
  return `<aside class="il-mid" aria-label="${esc(label)}"><p>${esc(text)}</p><div class="il-actions">${actionsHtml}</div></aside>`;
}

/** The navy CTA band. `actionsHtml` = buttons; `subHtml` = small links under them. */
export function ctaBand({ id = "il-cta-h", title, titleHtml, text, textHtml, actionsHtml = "", subHtml = "", level = 2 } = {}) {
  return `<section class="il-cta il-navy" aria-labelledby="${esc(id)}"><h${level} class="il-h2" id="${esc(id)}">${titleHtml ?? esc(title)}</h${level}>${textHtml || text ? `<p>${textHtml ?? esc(text)}</p>` : ""}${actionsHtml ? `<div class="il-actions">${actionsHtml}</div>` : ""}${subHtml ? `<p class="il-cta-sub">${subHtml}</p>` : ""}</section>`;
}

/** A form field. type: text | email | tel | textarea | select (options: [[value, label]]). */
export function field({ id, name, label, type = "text", hint, error, required = false, options = [], placeholder, autocomplete, dir, value } = {}) {
  const describedby = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") || undefined;
  const common = attrs({ id, name: name || id, required, placeholder, autocomplete, dir, "aria-describedby": describedby, "aria-invalid": error ? "true" : undefined });
  const control =
    type === "textarea"
      ? `<textarea class="il-input"${common}>${esc(value ?? "")}</textarea>`
      : type === "select"
        ? `<select class="il-input"${common}>${options.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>`
        : `<input class="il-input" type="${esc(type)}"${common}${attrs({ value })}>`;
  return `<div class="il-field"><label for="${esc(id)}">${esc(label)}</label>${control}${hint ? `<p class="il-hint" id="${esc(id)}-hint">${esc(hint)}</p>` : ""}${error ? `<p class="il-error" id="${esc(id)}-err">${esc(error)}</p>` : ""}</div>`;
}

// ── institution logos (the homepage's ink marks + its exact disclaimer) ─────
export const LOGOS = [
  { name: "وزارة الداخلية", slug: "moi", h: 40, w: 29 },
  { name: "وزارة التجارة", slug: "mc", h: 30, w: 90 },
  { name: "جامعة الملك سعود", slug: "ksu", h: 34, w: 92 },
  { name: "وزارة العدل", slug: "moj", h: 34, w: 91 },
  { name: "جامعة الملك عبدالعزيز", slug: "kau", h: 40, w: 33 },
];
export const LOGO_CAPTION = "طلابنا يعملون ويدرسون في:";
export const LOGO_DISCLAIMER = "بعض طلابنا يعملون أو يدرسون في هذه الجهات، ولا يعني ذلك وجود شراكة أو اعتماد منها.";
/** The five marks, the caption and the disclaimer (never shown without it). Images are lazy below the fold. */
export function logoStrip({ center = false, caption = LOGO_CAPTION, eager = false } = {}) {
  const imgs = LOGOS.map(
    (l) => `<li><img src="/brand/entities/ink/${l.slug}.webp" srcset="/brand/entities/ink/${l.slug}.webp 1x, /brand/entities/ink/${l.slug}@2x.webp 2x" width="${l.w}" height="${l.h}" style="height:${l.h}px;width:auto" alt="${esc(l.name)}" loading="${eager ? "eager" : "lazy"}" decoding="async"></li>`,
  ).join("");
  return `<div class="il-logos${center ? " il-logos--center" : ""}"><p class="il-logos-h">${esc(caption)}</p><ul class="il-logos-row">${imgs}</ul><p class="il-logos-note">${esc(LOGO_DISCLAIMER)}</p></div>`;
}

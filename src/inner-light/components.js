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
 * Page head: crumbs (optional), eyebrow, the H1, «آخر تحديث», the lead, actions.
 * `h1Html` allows one emphasised word: `كيف <span class="il-accent">تبدأ</span>`.
 */
export function pageHead({ crumbsHtml = "", eyebrow, h1, h1Html, lead, leadHtml, updatedHtml = "", actionsHtml = "", center = false, id = "il-h1" } = {}) {
  return `${crumbsHtml}<header class="il-head${center ? " il-head--center" : ""}">
  <div class="il-head-in">
    ${eyebrow ? `<p class="il-eyebrow">${esc(eyebrow)}</p>` : ""}
    <h1 class="il-h1" id="${esc(id)}">${h1Html ?? esc(h1)}</h1>
    ${updatedHtml}
    ${leadHtml || lead ? `<p class="il-lead">${leadHtml ?? esc(lead)}</p>` : ""}
    ${actionsHtml ? `<div class="il-actions">${actionsHtml}</div>` : ""}
  </div>
</header>`.replace(/^\s*\n/gm, "");
}

/** The answer first: a white card with a gold edge. */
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
  return `<ol class="il-steps${row ? " il-steps--row" : ""}">${items
    .map((s) => `<li><h${level} class="il-steps-t">${esc(s.title)}</h${level}>${s.html ?? (s.text ? `<p class="il-steps-d">${esc(s.text)}</p>` : "")}</li>`)
    .join("")}</ol>`;
}

/** Facts: a number and what it counts. items: [{ value, unit, label }]. Facts only from docs/seo/FACTS.md. */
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

/** A note inside an article. */
export const note = (html) => `<aside class="il-note">${html}</aside>`;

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

/** Contents list for long articles. items: [{ id, text }]. Sits beside the text on wide screens inside .il-doc. */
export function toc(items, { lang = "ar" } = {}) {
  return `<nav class="il-toc" aria-labelledby="il-toc-h"><h2 id="il-toc-h">${lang === "en" ? "On this page" : "في هذه الصفحة"}</h2><ol>${items
    .map((t) => `<li><a href="#${esc(t.id)}">${esc(t.text)}</a></li>`)
    .join("")}</ol></nav>`;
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
export const LOGO_DISCLAIMER = "بعض طلابنا يعملون أو يدرسون في هذه الجهات، وهذا ما يعني شراكة أو اعتماد منها.";
/** The five marks, the caption and the disclaimer (never shown without it). Images are lazy below the fold. */
export function logoStrip({ center = false, caption = LOGO_CAPTION, eager = false } = {}) {
  const imgs = LOGOS.map(
    (l) => `<li><img src="/brand/entities/ink/${l.slug}.webp" srcset="/brand/entities/ink/${l.slug}.webp 1x, /brand/entities/ink/${l.slug}@2x.webp 2x" width="${l.w}" height="${l.h}" style="height:${l.h}px;width:auto" alt="${esc(l.name)}" loading="${eager ? "eager" : "lazy"}" decoding="async"></li>`,
  ).join("");
  return `<div class="il-logos${center ? " il-logos--center" : ""}"><p class="il-logos-h">${esc(caption)}</p><ul class="il-logos-row">${imgs}</ul><p class="il-logos-note">${esc(LOGO_DISCLAIMER)}</p></div>`;
}

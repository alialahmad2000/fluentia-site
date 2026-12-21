/**
 * inner-light — THE package cards and the private comparison, for every page except `/` (which renders the same data from
 * src/content/packagesSection.js with its own section, src/pages/preview-light/sections/PreviewPackages.jsx). Change the look in
 * both: here + il.css "package cards", and there + sections.css "Packages". HTML strings for React and the static pages.
 *
 *   packageCards({ src: "privacy" })                              all four in two rows, checkout links ?src=privacy
 *   packageCards({ first: "private", src: "guide_x" })            the private row on top (pages that sell private training)
 *   packageCards({ only: ["intensive", "fardi"], src: "x" })      a subset (ids: asas, tamayuz, intensive, fardi)
 *   packageCards({ who: false })                                  without the «لمين هذي الباقة؟» block
 *   packageCards({ fit: { fardi: ["…"] } })                       replace a card's «who it fits» lines on this page
 *   packageCompare()                                              المكثّف against التدريب الفردي
 *
 * Hierarchy (Round 2, N4): المكثّف is the flagship: the one navy card, wider, first in its row, the only one with a label.
 * التدريب الفردي sits beside it as the lighter choice, with an outlined button. The group row is first by default (cheapest first).
 * Phones: each row swipes sideways and opens on its first card, so four tall cards are two rows, not eight screens.
 *
 * Phones keep the first 4 rows of «داخل الباقة» when a card has more than 5, behind «شوف كل التفاصيل»
 * (a CSS checkbox, so it works with no JavaScript).
 * The seat line is live: an empty, height-reserved <p data-seats> that seats.js fills. Never print a number here.
 * The wrapper carries class `pk` (one per call), so the static pages' tracker (scripts/guide/track-inline.mjs) sends
 * view_packages and package_cta_click; React pages get the same events from index.jsx <LightPage>.
 */
import { CARDS, COMPARE, COPY, TRACKS, fmtPrice } from "../content/packagesSection.js";
import { esc, ICON } from "./shell.js";
import { table } from "./components.js";
import { registerAttrs } from "../register/attrs.js";

export const PACKAGE_IDS = TRACKS.flatMap((t) => t.cards);
const COLLAPSE_AFTER = 4;

function privateHref(pkg, src) {
  const p = new URLSearchParams();
  if (src) p.set("src", src);
  p.set("pkg", pkg);
  return `/private?${p.toString()}`;
}

/** The month at a glance: one mark per meeting (solid = a private class, ring = a practice session), then what one costs. */
function monthHtml(c) {
  const [cls, prac] = c.sessions;
  const [classes, practice] = c.numsParts;
  return `<div class="il-pk-month">
  <p class="il-pk-value"><b>${esc(c.valueLine[0])}</b><span class="il-sr">، </span><span>${esc(c.valueLine[1])}</span></p>
  <span class="il-pk-marks" aria-hidden="true">${"<i></i>".repeat(cls)}${'<i class="is-o"></i>'.repeat(prac)}</span>
  <p class="il-pk-numsnote"><span><i aria-hidden="true"></i>${esc(classes)}</span> <span><i class="is-o" aria-hidden="true"></i>${esc(practice)}</span></p>
  </div>`;
}

export function packageCard(c, { src = "", who = true, fit, level = 3, more = true, registerLink = "" } = {}) {
  const collapsible = c.inside.length > COLLAPSE_AFTER + 1;
  const nameId = `ilpk-${c.id}-n`;
  const tg = `ilpk-${c.id}-tg`;
  const whoLines = fit && fit[c.id] ? fit[c.id] : c.who;
  const h = `h${level}`;
  const hs = `h${Math.min(level + 1, 6)}`;
  const qs = src ? `?src=${encodeURIComponent(src)}` : "";
  return `<article id="ilpk-${c.id}" class="il-pk${c.highlight ? " is-navy is-top" : ""}${c.group ? "" : " is-private"}" aria-labelledby="${nameId}">
  ${c.label ? `<p class="il-pk-label">${esc(c.label)}</p>` : ""}
  <${h} id="${nameId}" class="il-pk-name">${esc(c.name)}</${h}>
  <p class="il-pk-desc">${esc(c.desc)}</p>
  <p class="il-pk-price"><b>${fmtPrice(c.price)}</b> <span>ر.س</span> <span class="il-pk-per">/ شهرياً</span></p>
  ${c.priceNote ? `<p class="il-pk-note">${esc(c.priceNote)}</p>` : ""}
  <ul class="il-pk-nums">${c.nums.map(([n, l]) => `<li><b>${esc(n)}</b><span>${esc(l)}</span></li>`).join("")}</ul>
  ${c.sessions ? monthHtml(c) : ""}
  ${who && whoLines?.length ? `<div class="il-pk-who"><${hs} class="il-pk-h">${esc(COPY.who)}</${hs}><ul>${whoLines.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>` : ""}
  <${hs} class="il-pk-h il-pk-in-h">${esc(COPY.inside)}</${hs}>
  ${collapsible ? `<input type="checkbox" class="il-pk-tg" id="${tg}" aria-controls="ilpk-${c.id}-in">` : ""}
  <ul class="il-pk-in" id="ilpk-${c.id}-in">${c.inside.map((t, i) => `<li${collapsible && i >= COLLAPSE_AFTER ? ' class="il-pk-x"' : ""}>${ICON.tick(14)}<span>${esc(t)}</span></li>`).join("")}</ul>
  ${collapsible ? `<label class="il-pk-more" for="${tg}"><span class="il-off">شوف كل التفاصيل</span><span class="il-on">إخفاء التفاصيل</span></label>` : ""}
  <div class="il-pk-dur">${c.durLines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
  ${c.result ? `<p class="il-pk-result">${esc(c.result)}</p>` : ""}
  <a class="il-pk-buy" href="/checkout/${c.slug}${qs}" data-cta="buy_${c.slug}" data-pkg="${c.slug}" data-pkg-name="${esc(c.short)}">${esc(c.cta)}</a>
  ${registerLink ? `<a class="il-pk-reg"${registerAttrs({ pkg: c.id === "fardi" ? "private" : c.id, from: registerLink })}>محتار؟ سجّل اهتمامك ونتواصل معك</a>` : ""}
  <p class="il-pk-under">${esc(c.priceUnder)}</p>
  <p class="il-pk-avail">${esc(c.availLine)}</p>
  ${c.group ? `<p class="il-pk-seats" data-seats="${c.slug}"></p>` : ""}
  ${!c.group && more ? `<a class="il-pk-link" href="${esc(privateHref(c.pkg, src))}" data-cta="pricing_private_${c.id}">اكتشف التجربة كاملة <span aria-hidden="true">←</span></a>` : ""}
</article>`.replace(/^\s*\n/gm, "");
}

/**
 * The cards. `only` keeps a subset; cards are grouped by track (group / private), one row each, in the tracks' own order.
 * With both tracks each row gets a small label, and phones a two-link jump; the wrapper stays ONE element (tracking).
 */
export function packageCards({ only = PACKAGE_IDS, first, src = "", who = true, fit, level = 3, more = true, label, registerLink = "" } = {}) {
  const rows = TRACKS.map((t) => ({ t, list: t.cards.filter((id) => only.includes(id)).map((id) => CARDS[id]) })).filter((r) => r.list.length);
  if (first) rows.sort((a, b) => (b.t.id === first) - (a.t.id === first));
  const two = rows.length > 1;
  const row = ({ t, list }) => `<div class="il-pk-row il-pk-row--${t.id}${list.length === 1 ? " il-pk-row--one" : ""}">
${list.map((c) => packageCard(c, { src, who, fit, level, more, registerLink })).join("\n")}
</div>`;
  const track = (r) => `<div class="il-pk-track" id="ilpk-${r.t.id}" role="group" aria-label="${esc(r.t.name)}"><p class="il-pk-track-h"><b>${esc(r.t.name)}</b> <span>${esc(r.t.priceLine)}</span></p>
${row(r)}</div>`;
  const jump = two ? `<nav class="il-pk-jump" aria-label="${esc(COPY.heading)}">${rows.map((r) => `<a href="#ilpk-${r.t.id}"><b>${esc(r.t.name)}</b> <span>${esc(r.t.priceLine)}</span></a>`).join("")}</nav>\n` : "";
  return `<div class="il-packages pk"${label ? ` role="group" aria-label="${esc(label)}"` : ""}>
${jump}${rows.map(two ? track : row).join("\n")}
</div>`;
}

/** المكثّف against التدريب الفردي: the flagship column first and highlighted, both values side by side on phones. */
export function packageCompare() {
  return table({ head: COMPARE.head, rows: COMPARE.rows.map((r) => r.map(esc)), label: COPY.compareHeading, us: COMPARE.top }).replace('class="il-table"', 'class="il-table il-table--vs"');
}

/**
 * inner-light — the package cards, the same design and data as the homepage cards
 * (src/pages/preview-light/sections/PreviewPackages.jsx): names, copy and prices from
 * src/content/packagesSection.js (homePackages.js + prices.js + seats.js). HTML strings for both systems.
 *
 *   packageCards({ src: "privacy" })                              all four, checkout links ?src=privacy
 *   packageCards({ only: ["fardi", "intensive"], src: "private" }) a subset (ids: asas, tamayuz, fardi, intensive)
 *   packageCards({ who: false })                                   without the «لمين هذي الباقة؟» block
 *   packageCards({ fit: { fardi: ["…"] } })                        replace a card's «who it fits» lines on this page
 *
 * Phones keep the first 4 rows of «داخل الباقة» when a card has more than 5, behind «شوف كل التفاصيل»
 * (a CSS checkbox, so it works with no JavaScript). The التدريب الفردي card is the navy one, as on `/`.
 * The wrapper carries class `pk`, so the static pages' tracker (scripts/guide/track-inline.mjs) sends
 * view_packages and package_cta_click; React pages get the same events from index.jsx <PackageCards>.
 */
import { CARDS, COPY, fmtPrice } from "../content/packagesSection.js";
import { esc, ICON } from "./shell.js";
import { registerAttrs } from "../register/attrs.js";

export const PACKAGE_IDS = ["asas", "tamayuz", "fardi", "intensive"];
const COLLAPSE_AFTER = 4;

function privateHref(pkg, src) {
  const p = new URLSearchParams();
  if (src) p.set("src", src);
  p.set("pkg", pkg);
  return `/private?${p.toString()}`;
}

export function packageCard(c, { src = "", who = true, fit, level = 3, more = true, registerLink = "" } = {}) {
  const collapsible = c.inside.length > COLLAPSE_AFTER + 1;
  const nameId = `ilpk-${c.id}-n`;
  const tg = `ilpk-${c.id}-tg`;
  const whoLines = fit && fit[c.id] ? fit[c.id] : c.who;
  const h = `h${level}`;
  const hs = `h${Math.min(level + 1, 6)}`;
  const qs = src ? `?src=${encodeURIComponent(src)}` : "";
  return `<article id="ilpk-${c.id}" class="il-pk${c.highlight ? " is-navy" : ""}" aria-labelledby="${nameId}">
  <${h} id="${nameId}" class="il-pk-name">${esc(c.name)}</${h}>
  <p class="il-pk-desc">${esc(c.desc)}</p>
  <p class="il-pk-price"><b>${fmtPrice(c.price)}</b> <span>ر.س</span> <span class="il-pk-per">/ شهرياً</span></p>
  ${c.priceNote ? `<p class="il-pk-note">${esc(c.priceNote)}</p>` : ""}
  <ul class="il-pk-nums">${c.nums.map(([n, l]) => `<li><b>${esc(n)}</b><span>${esc(l)}</span></li>`).join("")}</ul>
  ${c.numsNote ? `<p class="il-pk-numsnote">${esc(c.numsNote)}</p>` : ""}
  ${who && whoLines?.length ? `<div class="il-pk-who"><${hs} class="il-pk-h">${esc(COPY.who)}</${hs}><ul>${whoLines.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>` : ""}
  <${hs} class="il-pk-h il-pk-in-h">${esc(COPY.inside)}</${hs}>
  ${collapsible ? `<input type="checkbox" class="il-pk-tg" id="${tg}" aria-controls="ilpk-${c.id}-in">` : ""}
  <ul class="il-pk-in" id="ilpk-${c.id}-in">${c.inside.map((t, i) => `<li${collapsible && i >= COLLAPSE_AFTER ? ' class="il-pk-x"' : ""}>${ICON.tick(14)}<span>${esc(t)}</span></li>`).join("")}</ul>
  ${collapsible ? `<label class="il-pk-more" for="${tg}"><span class="il-off">شوف كل التفاصيل</span><span class="il-on">إخفاء التفاصيل</span></label>` : ""}
  <div class="il-pk-dur">${c.durLines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
  <a class="il-pk-buy" href="/checkout/${c.slug}${qs}" data-cta="buy_${c.slug}" data-pkg="${c.slug}" data-pkg-name="${esc(c.short)}">${esc(c.cta)}</a>
  ${registerLink ? `<a class="il-pk-reg"${registerAttrs({ pkg: c.id === "fardi" ? "private" : c.id, from: registerLink })}>محتار؟ سجّل اهتمامك ونتواصل معك</a>` : ""}
  <p class="il-pk-under">${esc(c.priceUnder)}</p>
  ${c.seatLine ? `<p class="il-pk-seats">${esc(c.seatLine)}</p>` : ""}
  <p class="il-pk-avail">${esc(c.availLine)}</p>
  ${!c.group && more ? `<a class="il-pk-link" href="${esc(privateHref(c.pkg, src))}" data-cta="pricing_private_${c.id}">اكتشف التجربة كاملة <span aria-hidden="true">←</span></a>` : ""}
</article>`.replace(/^\s*\n/gm, "");
}

/** The cards in a grid. `only` keeps a subset in the given order. */
export function packageCards({ only = PACKAGE_IDS, src = "", who = true, fit, level = 3, more = true, label, registerLink = "" } = {}) {
  const list = only.map((id) => CARDS[id]).filter(Boolean);
  return `<div class="il-packages pk${list.length === 1 ? " il-packages--one" : ""}"${label ? ` role="group" aria-label="${esc(label)}"` : ""}>
${list.map((c) => packageCard(c, { src, who, fit, level, more, registerLink })).join("\n")}
</div>`;
}

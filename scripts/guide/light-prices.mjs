/**
 * /prices on the light system (frontmatter `layout: prices`). Bespoke pricing page built from the page's own
 * markdown blocks plus the shared package data (src/content/packagesSection.js). It orders and dresses the existing
 * text; it adds no claim. Sections are found by their H2 in the order of content/guide/pricing.md.
 * Classes: il-pr-* (see il.css, "/prices" block).
 *
 * The four packages are the homepage package cards (src/inner-light/packages.js), shown ONCE, in the two tracks the
 * old page had (القروب الصغير / التدريب الفردي). The old slot's other parts (track chooser, «الفرق بين باقتي التدريب
 * الفردي», the student story, «وش الباقة اللي تناسبك؟», the picker, the two paths) keep their words and links.
 * The markdown «جدول الأسعار» (which repeated each package) becomes the one comparison table.
 *
 * Round 2 P5 (N13): the lead's own «أربع باقات …» sentence IS the price board of the hero (its commas and «و» stay in the text,
 * hidden from the eye), and everything after the table sits on one grid: heading column, then the content (`il-pr-split`).
 */
import * as IL from "../../src/inner-light/components.js";
import { ICON, esc } from "../../src/inner-light/shell.js";
import { packageCards, packageCompare } from "../../src/inner-light/packages.js";
import { COPY, TRACKS, CARDS, FIT, MALAK, PICKER, fmtPrice } from "../../src/content/packagesSection.js";
import { script as pickerScript } from "./packages-html.mjs";
import { programsSection } from "./program-slots.mjs";

const H2_COUNT = 12;
const IDX = { table: 0, asas: 1, tamayuz: 2, fardi: 3, intensive: 4, start: 5, terms: 6, business: 7, free: 8, choose: 9, sources: 10, faq: 11 };

function split(rest) {
  const secs = [];
  const pre = [];
  let cur = null;
  for (const b of rest) {
    if (b.type === "h2") { cur = { h2: b, blocks: [] }; secs.push(cur); } else if (cur) cur.blocks.push(b); else pre.push(b);
  }
  return { pre, secs };
}

const picker = () => `<div class="il-pr-picker" id="rp-picker"><h3 class="il-pr-h3">${esc(COPY.pickerHeading)}</h3>
${PICKER.questions.map((q, i) => `<fieldset><legend><span class="il-pr-qn" aria-hidden="true">${i + 1}</span>${esc(q.label)}</legend><div class="il-pr-opts">${q.options
    .map(([v, l]) => `<label><input type="radio" name="q-${q.id}" value="${v}"><span${/[\u0600-\u06FF]/.test(l) ? "" : ' dir="ltr"'}>${esc(l)}</span></label>`)
    .join("")}</div></fieldset>`).join("\n")}
<div class="il-pr-result pk-result" id="pk-result" aria-live="polite"></div></div>`;

export function pricesMain({ page, crumbHtml, eyebrow, updatedHtml, lead, rest, inline, plain, gen, lightTable, src, ctaHtml, relatedHtml, tocOut }) {
  const { pre, secs } = split(rest);
  if (secs.length !== H2_COUNT) throw new Error(`prices: expected ${H2_COUNT} H2 sections, found ${secs.length} in ${page.file}`);
  const S = (k) => secs[IDX[k]];
  const slotAt = pre.findIndex((b) => b.type === "slot" && b.name === "packages");
  if (slotAt < 0) throw new Error("prices: the {{packages}} slot is missing");
  const introP = pre.filter((b) => b.type === "p");
  const h2 = (k) => gen([S(k).h2]).replace("<h2 ", '<h2 class="il-h2" ');
  const paras = (blocks) => blocks.filter((b) => b.type === "p").map((b) => `<p>${inline(b.text)}</p>`).join("");

  // ── hero ──
  // lead = «باختصار: …سعوديين.» + «أربع باقات …: name price، وname price، ….» + «الاشتراك شهري …». The middle sentence is the price board.
  const m = lead.text.match(/^(باختصار: .+?\.) (أربع باقات [^:]+:) (.+?ر\.س)\. (\**الاشتراك شهري .+)$/);
  if (!m) throw new Error("prices: the lead no longer reads «باختصار: … . أربع باقات …: … ر.س. الاشتراك شهري …»");
  const board = m[3].split("، ").map((t, i, all) => {
    const r = t.match(/^(و?)(.+?) ([\d,]+) ر\.س$/);
    const card = r && Object.values(CARDS).find((c) => c.short === r[2]);
    if (!card || fmtPrice(card.price) !== r[3]) throw new Error(`prices: «${t}» in the lead is not a package and its price`);
    return `<a class="il-pr-row${card.highlight ? " is-top" : ""}" href="#rp-${card.id}" data-cta="prices_hero_${card.id}"><span class="il-pr-row-n">${r[1] ? '<span class="il-sr">و</span>' : ""}${esc(r[2])}</span> <span class="il-pr-row-p"><bdi>${r[3]}</bdi> <small>ر.س</small></span><span class="il-sr">${i === all.length - 1 ? "." : "،"}</span></a>`;
  }).join(" ");
  const lo = fmtPrice(CARDS.asas.price);
  const hi = fmtPrice(CARDS.intensive.price);
  const strip = [m[4], ...introP.flatMap((b) => IL.sentences(b.text)).flatMap((t) => t.replace("بس. ", "بس.\n").split("\n"))];  // «بس.» is too short for sentences()
  if (strip.length !== 4) throw new Error(`prices: the four facts under the hero are now ${strip.length} sentences`);
  const hero = `<div class="il-pr-top">
  <div class="il-wrap">
    <nav class="il-crumbs" aria-label="مسار التنقل">${crumbHtml}</nav>
    <header class="il-pr-hero">
      <div class="il-pr-copy">
        ${eyebrow ? `<p class="il-eyebrow">${eyebrow}</p>` : ""}
        <h1 class="il-h1 il-pr-h1">${esc(page.h1)}</h1>
        <p class="il-updated">${updatedHtml}</p>
        <p class="il-lead il-pr-lead">${inline(m[1]).replace(/^باختصار:/, "<strong>باختصار:</strong>")}</p>
        <div class="il-actions"><a class="il-btn il-btn--primary" href="#packages" data-cta="prices_hero_packages"><span>شوف الباقات</span></a><a class="il-btn il-btn--secondary" href="/level-test?src=prices" data-cta="prices_hero_level"><span>اختبر مستواك مجاناً</span></a></div>
      </div>
      <aside class="il-pr-glance il-navy" aria-label="${esc(COPY.heading)}">
        <p class="il-pr-glance-p"><bdi class="il-pr-glance-n">${lo} – ${hi}</bdi> <span>ر.س</span> <span class="il-pr-glance-per">/ شهرياً</span></p>
        <p class="il-pr-board"><span class="il-pr-board-h">${inline(m[2]).replace("Google Meet:", '<span class="il-nw">Google Meet:</span>')}</span> ${board}</p>
        <ul>
          <li>${ICON.tick(16)}<span>${esc(COPY.renew)}</span></li>
          <li>${ICON.tick(16)}<span>${esc(COPY.liveDur)}</span></li>
        </ul>
      </aside>
    </header>
    <ul class="il-pr-strip">${strip.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>
  </div>
</div>`;

  // ── packages ──
  const trackHtml = (t) => {
    const cards = packageCards({ only: t.cards, src, level: 4, registerLink: "prices_card_secondary" }).replace(/<article id="ilpk-(\w+)"/g, '<span class="il-pr-anchor" id="rp-$1"></span><article id="ilpk-$1"');
    const extra = t.id === "private"
      ? `<div class="il-pr-compare"><h4 class="il-pr-h4">${esc(COPY.compareHeading)}</h4>${packageCompare()}</div>
<aside class="il-pr-story" aria-label="قصة طالبة في التدريب الفردي"><blockquote><p class="il-pr-sq">«${esc(MALAK.quote)}»</p><p>${esc(MALAK.line)}</p></blockquote><p class="il-pr-sw">${esc(MALAK.who)}</p><a class="il-link" href="${MALAK.href}" data-cta="packages_malak">${esc(MALAK.linkLabel)} ←</a></aside>`
      : "";
    return `<div class="il-pr-track" id="${t.anchor}"><div class="il-pr-track-h"><h3 class="il-h3">${esc(t.name)}</h3><p>${esc(t.blurb)}</p></div>${cards}${extra}</div>`;
  };
  const chooser = `<nav class="il-pr-choose" aria-label="${esc(COPY.heading)}">${TRACKS.map((t) => `<a href="#${t.anchor}" data-cta="track_${t.id}"><b>${esc(t.name)}</b><span class="il-pr-cp">${esc(t.priceLine)}</span><span class="il-pr-cb">${esc(t.blurb)}</span></a>`).join("")}</nav>`;
  const fit = `<div class="il-pr-fit" id="rp-fit"><h3 class="il-pr-h3">${esc(COPY.fitHeading)}</h3><ul>${FIT.map((f) => `<li><span class="il-pr-need">${esc(f.need)}</span><a href="#rp-${f.card}">${esc(f.answer)}${ICON.chev(16)}</a></li>`).join("")}</ul></div>`;
  const paths = `<div class="il-pr-paths"><div><p>${esc(COPY.pathsStart)}</p><a class="il-btn il-btn--primary" href="#rp-track-group" data-cta="packages_path_start"><span>شوف الباقات</span></a></div><div><p>${esc(COPY.pathsUnsure)}</p><p class="il-pr-pl"><a class="il-btn il-btn--secondary" href="/level-test?src=prices" data-cta="packages_path_level"><span>اختبر مستواك مجاناً</span></a><a class="il-btn il-btn--secondary" href="/meeting?src=prices" data-cta="packages_path_meeting"><span>احجز لقاء مبدئي</span></a></p></div></div>`;
  const secPackages = `<section class="il-section il-sunken il-pr-pk" id="packages" aria-labelledby="pk-h"><div class="il-wrap">
${IL.sectionHead({ id: "pk-h", title: COPY.heading, leadHtml: `${esc(COPY.renew)} <a href="${COPY.policyHref}">${esc(COPY.policyLabel)}</a>`, center: true })}
${chooser}
${TRACKS.map(trackHtml).join("\n")}
<ul class="il-pr-facts"><li>${ICON.tick(16)}<span>${esc(COPY.arabicLine)}</span></li><li>${ICON.tick(16)}<span>${esc(COPY.riyadhLine)}</span></li></ul>
<div class="il-pr-decide">${fit}${picker()}</div>
${paths}
</div></section>`;

  // ── comparison table (the markdown «جدول الأسعار», transposed so the four packages are columns) ──
  const tb = S("table").blocks.find((b) => b.type === "table");
  const order = ["أساس", "تميّز", "التدريب الفردي", "التدريب الفردي المكثّف"];
  const rows = order.map((n) => tb.rows.find((r) => plain(r[0]) === n));
  const cls = (i) => (order[i] === CARDS.intensive.name ? "is-p is-top" : i < 2 ? "is-g" : "is-p"); // the flagship is the one highlighted column
  if (rows.some((r) => !r)) throw new Error("prices: the comparison table lost a package row");
  const cmpHtml = `<div class="il-pr-cmp" tabindex="0" role="region" aria-label="مقارنة الباقات"><table><thead><tr><th scope="col" class="il-pr-corner">${inline(tb.head[0])}</th>${rows.map((r, i) => `<th scope="col" class="${cls(i)}">${inline(r[0])}</th>`).join("")}</tr></thead><tbody>${tb.head.slice(1).map((h, ci) => `<tr><th scope="row">${inline(h)}</th>${rows.map((r, i) => `<td data-label="${esc(plain(r[0]))}" class="${cls(i)}${ci === 0 ? " is-price" : ""}"><div>${inline(r[ci + 1])}</div></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const tPs = S("table").blocks.filter((b) => b.type === "p");
  const secTable = `<section class="il-section" aria-labelledby="s1"><div class="il-wrap"><div class="il-pr-in">
<div class="il-sec-head">${h2("table")}</div>
${cmpHtml}
<div class="il-pr-after">${tPs.map((b, i) => (i === tPs.length - 1 ? `<aside class="il-note"><p>${inline(b.text)}</p></aside>` : `<p>${inline(b.text)}</p>`)).join("")}</div>
</div></div></section>`;

  // ── from here on: one grid, the heading column beside its content ──
  const splitRow = (k, html, { cls = "", head = "" } = {}) => `<div class="il-pr-split${cls}"><div class="il-pr-split-h">${h2(k)}${head}</div><div class="il-pr-split-b">${html}</div></div>`;
  const wrap = (html) => `<div class="il-wrap"><div class="il-pr-in">${html}</div></div>`;
  const prose = (bl) => `<div class="il-prose">${gen(bl)}</div>`;

  // ── what each package includes: one row per package, the list in ticks ──
  const detailBody = (k) => S(k).blocks.map((b) => (b.type === "ul"
    ? `<ul class="il-pr-ticks">${b.items.map((t) => `<li>${ICON.tick(16)}<span>${inline(t)}</span></li>`).join("")}</ul>`
    : `<p>${inline(b.text)}</p>`)).join("");
  const secDetail = `<section class="il-section il-surface il-pr-details" aria-label="ماذا تشمل كل باقة"><div class="il-wrap"><div class="il-pr-in">${["asas", "tamayuz", "intensive", "fardi"].map((k) => splitRow(k, detailBody(k), {
    cls: k === "intensive" ? " is-top" : "",
    head: `<a class="il-pr-up" href="#rp-${k}">شوف الباقة${ICON.chev(16)}</a>`,
  })).join("")}</div></div></section>`;

  // ── start: what everyone does, then the two tracks side by side (the paragraph's own sentences) ──
  const st = S("start").blocks;
  const stS = st.length === 1 && st[0].type === "p" ? IL.sentences(st[0].text) : [];
  if (stS.length !== 3 || !/في القروبات/.test(stS[1]) || !/التدريب الفردي/.test(stS[2])) throw new Error("prices: «كيف تبدأ ومتى تدفع؟» is no longer: everyone. groups. private.");
  const startHtml = `<p class="il-lead">${inline(stS[0])}</p>${IL.compare([
    { title: TRACKS[0].name, html: `<p>${inline(stS[1])}</p>` },
    { title: TRACKS[1].name, html: `<p>${inline(stS[2])}</p>` },
  ], { level: 0 })}`;

  // ── terms: label and rule on one line, stacked on phones ──
  const tt = S("terms").blocks.find((b) => b.type === "table");
  const termsHtml = `<table class="il-pr-terms"><thead><tr>${tt.head.map((h) => `<th scope="col">${inline(h)}</th>`).join("")}</tr></thead><tbody>${tt.rows.map((r) => `<tr><th scope="row">${inline(r[0])}</th><td>${inline(r[1])}</td></tr>`).join("")}</tbody></table>
<aside class="il-note">${paras(S("terms").blocks)}</aside>`;
  const secTerms = `<section class="il-section">${wrap(splitRow("start", startHtml) + splitRow("terms", termsHtml))}</section>`;

  // ── business (one line) + free (three things, side by side) ──
  const freeUl = S("free").blocks.find((b) => b.type === "ul");
  const freeHtml = `<ul class="il-pr-free">${freeUl.items.map((t) => `<li>${inline(t)}</li>`).join("")}</ul><div class="il-pr-free-n">${paras(S("free").blocks)}</div>`;
  const secMore = `<section class="il-section il-sunken">${wrap(splitRow("business", paras(S("business").blocks), { cls: " il-pr-biz" }) + `<div class="il-pr-freebox"><div class="il-sec-head">${h2("free")}</div>${freeHtml}</div>`)}</section>`;

  // ── choose: «لو تبي …: package.» as need → package ──
  const chUl = S("choose").blocks.find((b) => b.type === "ul");
  const chooseHtml = `<ul class="il-pr-need-l">${chUl.items.map((t) => {
    const at = t.lastIndexOf(": ");
    const name = plain(t.slice(at + 2)).replace(/\.$/, "");
    const card = Object.values(CARDS).find((c) => c.short === name);
    if (at < 0 || !card) throw new Error(`prices: «${t}» does not end with a package name`);
    return `<li><span>${inline(t.slice(0, at + 1))}</span> <a href="#rp-${card.id}">${esc(name)}<span class="il-sr">.</span>${ICON.chev(16)}</a></li>`;
  }).join("")}</ul>${paras(S("choose").blocks)}`;
  const secChoose = `<section class="il-section">${wrap(splitRow("choose", chooseHtml))}</section>`;
  const secSources = `<section class="il-section il-section--tight il-surface">${wrap(splitRow("sources", prose(S("sources").blocks), { cls: " il-pr-src" }))}</section>`;
  const secFaq = `<section class="il-section il-sunken">${wrap(splitRow("faq", prose(S("faq").blocks)))}</section>`;

  const toc = `<nav class="il-jump il-pr-jump" aria-labelledby="toc-h" data-il-toc><h2 id="toc-h">في هذه الصفحة</h2><ol>${tocOut().map((t) => `<li><a href="#${t.id}">${esc(t.label || t.text)}</a></li>`).join("")}</ol></nav>`;

  return `${hero}
<div class="il-wrap il-pr-toc">${toc}</div>
${secPackages}
${programsSection()}
${secTable}
${secDetail}
${secTerms}
${secMore}
${secChoose}
${secSources}
${secFaq}
<div class="il-wrap il-guide-end il-guide-end--pr">
  ${ctaHtml}
  ${relatedHtml}
</div>
${pickerScript()}`;
}

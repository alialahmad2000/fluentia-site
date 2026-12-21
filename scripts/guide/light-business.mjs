/**
 * /business on the light system (frontmatter `layout: business`). Bespoke B2B sales layout built from the page's own
 * markdown blocks: nothing here adds a claim; it only orders and dresses the existing text.
 * Sections are found by their H2 (in the order of content/guide/business.md) and shown in the order a company reads them. Classes: il-bz-* (see il.css).
 */
import * as IL from "../../src/inner-light/components.js";
import { ICON, esc } from "../../src/inner-light/shell.js";
import { registerAttrs } from "../../src/register/attrs.js";
import { CONTACT, telHref } from "../../src/lib/contact.js";
import { PRICES, fmt } from "../../src/content/prices.js";

// position of each H2 in the markdown
const IDX = { why: 0, steps: 1, hr: 2, price: 3, learn: 4, report: 5, sched: 6, measure: 7, quote: 8, faq: 9 };
// anchors are fixed by name, not by position: #s1…#s9 are older than «ليش طلاقة» and links to them exist outside the site
const ANCHOR = { steps: "s1", hr: "s2", price: "s3", learn: "s4", report: "s5", sched: "s6", measure: "s7", quote: "s8", faq: "s9", why: "s10" };

// the short hero (the long answer paragraph sits lower, above the registration steps). Facts: docs/seo/FACTS.md and this page.
const HERO_LINE = "حصص إنجليزي مباشرة أونلاين لموظفيكم، والحضور والتقدّم واضحين للموارد البشرية.";
const HERO_POINTS = [
  "مدربين ومدربات سعوديين يشرحون بالعربي",
  "قروب لين 7 طلاب، أو تدريب فردي",
  "حصص القروبات بعد الدوام، من بعد 8 مساءً",
  "اشتراك شهري لكل موظف بلا التزام طويل",
];
// one large real figure or word per «ليش طلاقة» card, in the order of the list
const WHY_MARKS = ["7", "8 م", "عربي", "تقرير", "شهري", "قبل وبعد", "11", "شهادة"];

const VH = (c) => `<span class="il-bz-vh">${c}</span>`;

// trailing colon of a bold lead / leading comma of its text stay in the HTML (parity), hidden visually
const tT = (t) => { const m = String(t).match(/^([\s\S]*?)(\s*[:：])$/); return m ? `${inline0(m[1])}${VH(m[2])}` : inline0(t); };
const tD = (d) => { const m = String(d).match(/^(\s*[،,]\s*)([\s\S]*)$/); return m ? `${VH(m[1])}${inline0(m[2])}` : inline0(d); };
let inline0 = (x) => x;
const num = (s) => Number(String(s).replace(/[^\d]/g, "")) || 0;

/** blocks between H2 number `k` and the next H2 */
function split(rest) {
  const secs = [];
  let cur = null;
  const pre = [];
  for (const b of rest) {
    if (b.type === "h2") { cur = { h2: b, blocks: [] }; secs.push(cur); } else if (cur) cur.blocks.push(b); else pre.push(b);
  }
  return { pre, secs };
}

export function businessMain({ page, crumbHtml, eyebrow, updatedHtml, leadHtml, rest, inline, plain, splitLead, lightTable, faqHtml, packagesHtml, ctaHtml, relatedHtml }) {
  inline0 = inline;
  const { pre, secs } = split(rest);
  const S = (k) => secs[IDX[k]];
  for (const k of Object.keys(IDX)) if (!S(k)) throw new Error(`business: section «${k}» (H2 #${IDX[k] + 1}) is missing in ${page.file}`);
  const id = (k) => ANCHOR[k];
  const head = (k, { eyebrowText, center = false, leadHtml } = {}) => IL.sectionHead({ id: id(k), titleHtml: inline(S(k).h2.text), eyebrow: eyebrowText, center, leadHtml });
  const para = (b) => `<p>${inline(b.text)}</p>`;
  const paras = (k) => S(k).blocks.filter((b) => b.type === "p").map(para).join("");

  // the quote section carries the two real links (form + the prefilled WhatsApp message)
  const quoteMd = S("quote").blocks.filter((b) => b.type === "p").map((b) => b.text).join(" ");
  // register-first (phase 3): the quote request is the registration sheet in its business form (company + team size);
  // the second button is the call line (the number is never a WhatsApp link).
  if (!/\]\(\/register\?kind=business/.test(quoteMd)) throw new Error("business: the quote section lost its register link");
  const waBtn = (cta) => `<a class="il-btn il-btn--secondary" href="${telHref()}" data-cta="${cta}"><span>اتصال: <bdi dir="ltr">${CONTACT.phoneDisplay}</bdi></span></a>`;
  const formBtn = (cta, extra = "") => `<a class="il-btn il-btn--primary${extra}"${registerAttrs({ kind: "business", from: "business_page" })} data-cta="${cta}"><span>سجّل اهتمام جهتك</span></a>`;

  // ── report sample (also feeds the hero mockup) ──
  const repTable = S("report").blocks.find((b) => b.type === "table");
  const repNote = S("report").blocks.find((b) => b.type === "p");
  const UNITS = 72; // the curriculum has 72 units (stated in the page)
  const repRows = repTable.rows.map((r) => {
    const m = String(r[1]).match(/(\d+)\s*من\s*(\d+)/);
    return { name: r[0], att: r[1], got: m ? Number(m[1]) : 0, of: m ? Number(m[2]) : 0, lvl: r[2], unit: r[3], pct: Math.min(100, Math.round((num(r[3]) / UNITS) * 100)) };
  });
  const dots = (got, of) => `<span class="il-bz-dots" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i${i < got ? ' class="on"' : ""}></i>`).join("")}</span>`;
  const bar = (pct) => `<span class="il-bz-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>`;

  const mock = `<figure class="il-bz-mock" aria-hidden="true">
  <div class="il-bz-mock-bar"><span class="il-bz-mock-dots"><i></i><i></i><i></i></span><span class="il-bz-mock-t">تقرير التقدّم</span><span class="il-bz-tag">مثال</span></div>
  <div class="il-bz-mock-body">
    <div class="il-bz-mrow il-bz-mrow--h"><span>${inline(repTable.head[0])}</span><span>${inline(repTable.head[1])}</span><span>${inline(repTable.head[2])}</span><span>${inline(repTable.head[3])}</span></div>
    ${repRows.map((r) => `<div class="il-bz-mrow"><b>${inline(r.name)}</b><span class="il-bz-att">${dots(r.got, r.of)}<small>${inline(r.att)}</small></span><span class="il-bz-lvl"><em>${inline(r.lvl)}</em></span><span class="il-bz-unit"><small>${inline(r.unit)}</small>${bar(r.pct)}</span></div>`).join("")}
  </div>
  <figcaption>${inline(plain(repNote.text).split(".")[0] + ".")}</figcaption>
</figure>`;

  // ── hero ──
  const hero = `<div class="il-bz-top">
  <div class="il-wrap">
    <nav class="il-crumbs" aria-label="مسار التنقل">${crumbHtml}</nav>
    <header class="il-bz-hero">
      <div class="il-bz-copy">
        ${eyebrow ? `<p class="il-eyebrow">${eyebrow}</p>` : ""}
        <h1 class="il-h1 il-bz-h1">${esc(page.h1)}</h1>
        <p class="il-lead il-bz-lead">${HERO_LINE}</p>
        <ul class="il-bz-points">${HERO_POINTS.map((t) => `<li>${t}</li>`).join("")}</ul>
        <div class="il-actions il-bz-actions">${formBtn("business_hero_quote")}${waBtn("business_hero_wa")}</div>
        <p class="il-bz-price">من ${fmt(PRICES.asas)} ريال شهرياً للموظف، وللشركات عرض حسب عدد الموظفين.</p>
        <p class="il-updated">${updatedHtml}</p>
      </div>
      <div class="il-bz-side">${mock}</div>
    </header>
  </div>
</div>`;

  // ── «ليش طلاقة» ──
  const wU = S("why").blocks.find((b) => b.type === "ul");
  const whyHtml = `<ul class="il-bz-why">${wU.items.map((t, i) => {
    const p = splitLead(t);
    return `<li${i === 3 ? ' class="il-navy"' : ""}><span class="il-bz-mark" aria-hidden="true">${WHY_MARKS[i] || ""}</span><strong class="il-bz-why-t">${tT(p.t)}</strong><span class="il-bz-why-d">${tD(p.d)}</span></li>`;
  }).join("")}</ul>`;
  const secWhy = IL.section(head("why") + whyHtml, { labelledby: id("why") });

  const trust = `<div class="il-wrap il-bz-trust">${IL.logoStrip({ center: true })}</div>`;
  const jump = (items) => `<nav class="il-jump il-bz-jump" aria-labelledby="toc-h" data-il-toc><h2 id="toc-h">في هذه الصفحة</h2><ol>${items.map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join("")}</ol></nav>`;
  const tocOrder = ["why", "hr", "report", "learn", "sched", "measure", "price", "steps", "quote", "faq"];
  const toc = jump(tocOrder.map((k) => ({ id: id(k), text: plain(S(k).h2.text) })));

  // ── 1. timeline ──
  const olB = S("steps").blocks.find((b) => b.type === "ol");
  const stepsHtml = `<ol class="il-bz-tl">${olB.items.map((t) => {
    const p = splitLead(t);
    return `<li class="il-bz-rv">${p && p.d ? `<strong class="il-bz-tl-t">${tT(p.t)}</strong><span class="il-bz-tl-d">${tD(p.d)}</span>` : `<span class="il-bz-tl-d">${inline(t)}</span>`}</li>`;
  }).join("")}</ol>`;
  const answer = `<div class="il-summary il-bz-answer"><p class="il-summary-h">باختصار</p>${leadHtml}</div>`;
  const sec1 = IL.section(head("steps", { eyebrowText: "للموارد البشرية" }) + answer + stepsHtml + S("steps").blocks.filter((b) => b.type !== "ol").map((b) => (b.type === "p" ? para(b) : "")).join(""), { tone: "surface", labelledby: id("steps") });

  // ── 2. what HR receives ──
  const ulB = S("hr").blocks.find((b) => b.type === "ul");
  const hrCards = `<ul class="il-bz-cols">${ulB.items.map((t) => {
    const p = splitLead(t);
    return `<li><strong class="il-bz-card-t">${tT(p.t)}</strong><span class="il-bz-card-d">${tD(p.d)}</span></li>`;
  }).join("")}</ul>`;
  const hrLeadP = S("hr").blocks.filter((b) => b.type === "p");
  const sec2 = IL.section(head("hr", { leadHtml: hrLeadP[0] ? inline(hrLeadP[0].text) : undefined }) + hrCards + hrLeadP.slice(1).map((b) => `<p class="il-bz-after">${inline(b.text)}</p>`).join(""), { tone: "surface", labelledby: id("hr") });

  // ── 3. the sample report as a product table ──
  const repTableHtml = `<div class="il-bz-rep il-bz-rv"><div class="il-bz-rep-bar"><span class="il-bz-rep-t">${inline(plain(S("report").h2.text).replace(/^مثال:\s*/, ""))}</span><span class="il-bz-tag">مثال</span></div><div class="il-table il-table--stack il-bz-rep-tbl" tabindex="0" role="region" aria-label="مثال لتقرير التقدّم"><table><thead><tr>${repTable.head.map((c) => `<th scope="col" dir="auto">${inline(c)}</th>`).join("")}</tr></thead><tbody>${repRows.map((r) => `<tr><th scope="row" dir="auto">${inline(r.name)}</th><td dir="auto" data-label="${esc(plain(repTable.head[1]))}"><span class="il-bz-cell">${dots(r.got, r.of)}<span>${inline(r.att)}</span></span></td><td dir="auto" data-label="${esc(plain(repTable.head[2]))}"><span class="il-bz-cell"><span class="il-bz-pill">${inline(r.lvl)}</span></span></td><td dir="auto" data-label="${esc(plain(repTable.head[3]))}"><span class="il-bz-cell"><span>${inline(r.unit)}</span>${bar(r.pct)}</span></td></tr>`).join("")}</tbody></table></div></div>`;
  const sec3 = IL.section(head("report") + `<div class="il-bz-sample">${S("report").blocks.filter((b) => b.type === "p").map((b) => `<p class="il-bz-sample-n">${inline(b.text)}</p>`).join("")}</div>` + repTableHtml, { flush: false, labelledby: id("report") });

  // ── 4. pricing: the shared homepage cards, then the comparison table and the lines ──
  const priceBlocks = S("price").blocks;
  const pTable = priceBlocks.find((b) => b.type === "table");
  const pParas = priceBlocks.filter((b) => b.type === "p");
  const sec4 = IL.section(
    head("price", { leadHtml: inline(pParas[0].text) }) + packagesHtml +
    `<div class="il-bz-cmp">${lightTable(pTable)}</div>` + pParas.slice(1).map((b) => `<p class="il-bz-after">${inline(b.text)}</p>`).join(""),
    { tone: "sunken", labelledby: id("price") },
  );

  // ── 5. what staff learn ──
  const lU = S("learn").blocks.find((b) => b.type === "ul");
  const learnHtml = `<ul class="il-bz-dl">${lU.items.map((t) => {
    const p = splitLead(t);
    return `<li><strong class="il-bz-card-t">${tT(p.t)}</strong><span class="il-bz-card-d">${tD(p.d)}</span></li>`;
  }).join("")}</ul>`;
  const introP = pre.filter((b) => b.type === "p").map((b) => `<p class="il-bz-after">${inline(b.text)}</p>`).join("");
  const sec5 = IL.section(head("learn") + learnHtml + S("learn").blocks.filter((b) => b.type === "p").map((b) => `<p class="il-bz-after">${inline(b.text)}</p>`).join("") + introP, { labelledby: id("learn") });

  // ── 6. the sample team schedule ──
  const sT = S("sched").blocks.find((b) => b.type === "table");
  const chip = (c) => `<span class="il-bz-chip">${inline(c)}</span>`;
  const schedHtml = `<div class="il-bz-sched il-bz-rv"><div class="il-table il-table--stack" tabindex="0" role="region" aria-label="مثال لجدول تدريب فريق"><table><thead><tr>${sT.head.map((c) => `<th scope="col" dir="auto">${inline(c)}</th>`).join("")}</tr></thead><tbody>${sT.rows.map((r) => `<tr>${r.map((c, ci) => (ci === 0 ? `<th scope="row" dir="auto">${inline(c)}</th>` : `<td dir="auto" data-label="${esc(plain(sT.head[ci]))}">${chip(c)}</td>`)).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  const sPs = S("sched").blocks.filter((b) => b.type === "p");
  const sec6 = IL.section(head("sched") + (sPs[0] ? `<p class="il-bz-sample-n">${inline(sPs[0].text)}</p>` : "") + schedHtml + sPs.slice(1).map((b) => `<p class="il-bz-after">${inline(b.text)}</p>`).join(""), { tone: "surface", labelledby: id("sched") });

  // ── 7. before / during / after ──
  const mU = S("measure").blocks.find((b) => b.type === "ul");
  const mHtml = `<ol class="il-bz-ba">${mU.items.map((t) => {
    const p = splitLead(t);
    return `<li class="il-bz-rv"><strong class="il-bz-card-t">${tT(p.t)}</strong><span class="il-bz-card-d">${tD(p.d)}</span></li>`;
  }).join("")}</ol>`;
  const mP = S("measure").blocks.filter((b) => b.type === "p");
  const sec7 = IL.section(head("measure") + mHtml + mP.map((b) => `<aside class="il-note il-bz-guar"><p>${inline(b.text)}</p></aside>`).join(""), { labelledby: id("measure") });

  // ── 8. quote request panel ──
  const qOl = S("quote").blocks.find((b) => b.type === "ol");
  const qPs = S("quote").blocks.filter((b) => b.type === "p");
  const qItems = `<ol class="il-bz-need">${qOl.items.map((t) => { const p = splitLead(t); return `<li>${p ? `<strong>${tT(p.t)}</strong>${p.d ? `<span>${tD(p.d)}</span>` : ""}` : inline(t)}</li>`; }).join("")}</ol>`;
  const sec8 = `<section class="il-section il-bz-quote-s" aria-labelledby="${id("quote")}"><div class="il-wrap"><div class="il-bz-quote il-navy">
    <div class="il-bz-quote-h"><h2 class="il-h2" id="${id("quote")}">${inline(S("quote").h2.text)}</h2>${qPs[0] ? `<p class="il-bz-quote-l">${inline(qPs[0].text)}</p>` : ""}<div class="il-actions">${formBtn("business_quote_form")}${waBtn("business_quote_wa")}</div></div>
    <div class="il-bz-quote-b">${qItems}</div>
    <div class="il-bz-quote-f">${qPs.slice(1).map((b) => `<p>${inline(b.text)}</p>`).join("")}</div>
  </div></div></section>`;

  // ── 9. FAQ ──
  const sec9 = IL.section(head("faq") + faqHtml, { tone: "sunken", labelledby: id("faq") });

  const out = `${hero}
${trust}
<div class="il-wrap il-bz-toc">${toc}</div>
${secWhy}
${sec2}
${sec3}
${sec5}
${sec6}
${sec7}
${sec4}
${sec1}
${sec8}
${sec9}
<div class="il-wrap il-guide-end">
  ${ctaHtml}
  ${relatedHtml}
</div>`;
  return out.replace(/Pre-A1/g, '<bdi class="il-bz-nw">Pre-A1</bdi>');
}

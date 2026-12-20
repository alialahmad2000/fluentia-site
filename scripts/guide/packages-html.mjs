// The packages section on /prices (static HTML, no React): same copy, cards, tables and picker rules as `/`,
// from src/content/packagesSection.js. Big update, Phase 2. Used by scripts/build-guide.mjs for the {{packages}} slot.
import { COPY, TRACKS, CARDS, COMPARE, FIT, MALAK, PICKER, fmtPrice, recommend } from "../../src/content/packagesSection.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function card(c) {
  const more = c.inside.length > 5;
  return `<article id="rp-${c.id}" class="pk-card${c.highlight ? " is-hi" : ""}${c.id === "intensive" ? " is-top" : ""}" aria-labelledby="rp-${c.id}-n">
  <h4 id="rp-${c.id}-n" class="pk-name">${esc(c.name)}</h4>
  <p class="pk-desc">${esc(c.desc)}</p>
  <p class="pk-price"><b>${fmtPrice(c.price)}</b> <span>ر.س</span> <span class="pk-per">/ شهرياً</span></p>
  ${c.priceNote ? `<p class="pk-pnote">${esc(c.priceNote)}</p>` : ""}
  <ul class="pk-nums">${c.nums.map(([n, l]) => `<li><b>${n}</b><span>${esc(l)}</span></li>`).join("")}</ul>
  ${c.numsNote ? `<p class="pk-nnote">${esc(c.numsNote)}</p>` : ""}
  <h5>${COPY.who}</h5>
  <ul class="pk-who">${c.who.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>
  <h5>${COPY.inside}</h5>
  ${more ? `<details class="pk-inside"><summary>شوف كل التفاصيل</summary><ul>${c.inside.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></details>` : `<ul class="pk-in">${c.inside.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`}
  <div class="pk-dur">${c.durLines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
  <a class="pk-buy" href="/checkout/${c.slug}?src=prices" data-cta="buy_${c.slug}" data-pkg="${c.slug}" data-pkg-name="${esc(c.short)}">${esc(c.cta)}</a>
  <p class="pk-bp">${esc(c.priceUnder)}</p>
  ${c.seatLine ? `<p class="pk-seats">${esc(c.seatLine)}</p>` : ""}
  <p class="pk-start">${esc(c.availLine)}</p>
</article>`;
}

const table = (head, rows, cls = "") =>
  `<div class="pk-tw${cls}" tabindex="0" role="region" aria-label="${esc(head ? COPY.compareHeading : COPY.fitHeading)}"><table>${head ? `<thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${c}</td>`)).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

function picker() {
  return `<div class="pk-picker" id="rp-picker"><h3>${COPY.pickerHeading}</h3>
${PICKER.questions
  .map((q, i) => `<fieldset><legend><span class="pk-qn" aria-hidden="true">${i + 1}</span>${esc(q.label)}</legend><div class="pk-opts">${q.options
    .map(([v, l]) => `<label><input type="radio" name="q-${q.id}" value="${v}"><span${/[\u0600-\u06FF]/.test(l) ? "" : ' dir="ltr"'}>${esc(l)}</span></label>`)
    .join("")}</div></fieldset>`)
  .join("\n")}
<div class="pk-result" id="pk-result" aria-live="polite"></div></div>`;
}

// the picker script: recommend() is inlined from the shared module so both pages use the same rules
export function script() {
  const data = JSON.stringify({
    cards: Object.fromEntries(Object.values(CARDS).map((c) => [c.id, { short: c.short, cta: c.cta, slug: c.slug }])),
    notes: PICKER.notes,
    resultPrefix: PICKER.result("\u0000").split("\u0000")[0],
    qs: PICKER.questions.map((q) => q.id),
  });
  return `<script>(function(){
${recommend.toString()}
var D=${data},box=document.getElementById("pk-result"),root=document.getElementById("rp-picker");if(!box||!root)return;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
root.addEventListener("change",function(){var a={},i;for(i=0;i<D.qs.length;i++){var r=root.querySelector('input[name="q-'+D.qs[i]+'"]:checked');if(!r)return;a[D.qs[i]]=r.value}
var rec=recommend(a),c=D.cards[rec.id];box.textContent="";
box.appendChild(el("p","pk-rl",D.resultPrefix+c.short));
if(rec.note)box.appendChild(el("p","pk-rn",D.notes[rec.note]));
var b=el("a","pk-buy",c.cta);b.href="/checkout/"+c.slug+"?src=prices_picker";b.setAttribute("data-cta","picker_"+c.slug);b.setAttribute("data-pkg",c.slug);b.setAttribute("data-pkg-name",c.short);box.appendChild(b);
var l=el("a","pk-rk","شوف تفاصيل الباقة");l.href="#rp-"+rec.id;box.appendChild(l);
try{window.flTrack("package_picker_result",{package:c.short,goal:a.goal,mode:a.mode,budget:a.budget,page_path:location.pathname},"ClickButton",{content_id:"fluentia_picker_"+c.slug,content_name:"Package picker result",package:c.slug})}catch(e){}
})})();</script>`;
}

export function packagesHtml() {
  const tracks = TRACKS.map((t) => {
    const cards = t.cards.map((id) => card(CARDS[id])).join("\n");
    const extra =
      t.id === "private"
        ? `<div class="pk-compare"><h4>${COPY.compareHeading}</h4>${table(COMPARE.head, COMPARE.rows, " pk-cmp")}</div>
<aside class="pk-malak" aria-label="قصة طالبة في التدريب الفردي"><blockquote><p class="pk-mq">«${esc(MALAK.quote)}»</p><p class="pk-ml">${esc(MALAK.line)}</p></blockquote><p class="pk-mw">${esc(MALAK.who)}</p><a href="${MALAK.href}" data-cta="packages_malak">${esc(MALAK.linkLabel)} ←</a></aside>`
        : "";
    return `<div class="pk-track" id="${t.anchor}"><h3>${esc(t.name)}</h3><div class="pk-grid">${cards}</div>${extra}</div>`;
  }).join("\n");
  return `<section class="pk" id="fx-pricing" aria-labelledby="pk-h">
<h2 id="pk-h" class="pk-h">${COPY.heading}</h2>
<p class="pk-renew">${COPY.renew} <a href="${COPY.policyHref}">${COPY.policyLabel}</a></p>
<p class="pk-renew pk-facts">${COPY.arabicLine}</p>
<p class="pk-renew pk-facts">${COPY.riyadhLine}</p>
<nav class="pk-choose" aria-label="${COPY.heading}">${TRACKS.map((t) => `<a href="#${t.anchor}" data-cta="track_${t.id}"><b>${esc(t.name)}</b><span class="pk-cp">${esc(t.priceLine)}</span><span>${esc(t.blurb)}</span></a>`).join("")}</nav>
${tracks}
<div class="pk-fit" id="rp-fit"><h3>${COPY.fitHeading}</h3>${table(null, FIT.map((f) => [f.need, `<a href="#rp-${f.card}">${esc(f.answer)}</a>`]))}</div>
${picker()}
<div class="pk-paths"><div><p>${COPY.pathsStart}</p><a class="pk-buy" href="#rp-track-group" data-cta="packages_path_start">شوف الباقات</a></div><div><p>${COPY.pathsUnsure}</p><p class="pk-pl"><a href="/level-test?src=prices" data-cta="packages_path_level">اختبر مستواك مجاناً</a><a href="/meeting?src=prices" data-cta="packages_path_meeting">احجز لقاء مبدئي</a></p></div></div>
</section>
${script()}`;
}

export function packagesMd() {
  const out = [`## ${COPY.heading}`, "", `${COPY.renew} (${COPY.policyLabel}: ${COPY.policyHref})`, "", COPY.arabicLine, "", COPY.riyadhLine, ""];
  for (const t of TRACKS) {
    out.push(`### ${t.name} (${t.priceLine})`, "", t.blurb, "");
    for (const id of t.cards) {
      const c = CARDS[id];
      out.push(`#### ${c.name}: ${fmtPrice(c.price)} ريال شهرياً`, "", c.desc + ".", ...(c.priceNote ? [c.priceNote] : []), "", ...c.durLines.map((l) => `- ${l}`), ...(c.seatLine ? [`- ${c.seatLine}`] : []), `- ${c.availLine}`, "");
    }
  }
  out.push(`### ${COPY.compareHeading}`, "", `| ${COMPARE.head.join(" | ")} |`, `|${COMPARE.head.map(() => "---").join("|")}|`, ...COMPARE.rows.map((r) => `| ${r.join(" | ")} |`), "");
  out.push(`### ${COPY.fitHeading}`, "", ...FIT.map((f) => `- ${f.need}: ${f.answer}`), "");
  return out.join("\n").trim();
}

export const packagesCss = `
.pk{margin-top:34px}
.prose .pk h2.pk-h{margin-top:0;text-align:center}
.pk h3{margin:0;font-size:clamp(22px,3vw,26px);line-height:1.4;font-weight:700;color:var(--cream)}
.pk h4,.pk h5{margin:0;color:var(--cream)}
.pk p{margin:0}
.pk-renew{margin-top:10px!important;text-align:center;font-size:15.5px;color:var(--text-2)}
.pk-renew a,.pk-fit a,.pk-malak a,.pk-pl a{display:inline-flex;align-items:center;min-height:44px}
.pk-choose{display:grid;grid-template-columns:1fr;gap:12px;margin-top:22px}
@media(min-width:620px){.pk-choose{grid-template-columns:1fr 1fr;gap:16px}}
.pk-choose a{display:flex;flex-direction:column;gap:3px;padding:16px 18px;border:1px solid var(--line-2);border-radius:14px;background:var(--panel);text-decoration:none;color:var(--text-2);font-size:15px;line-height:1.7}
.pk-choose a:hover{border-color:#F2B544}
.pk-choose b{font-size:20px;font-weight:700;color:var(--cream)}
.pk-choose .pk-cp{font-weight:700;color:#F2B544}
.pk-track{margin-top:42px;scroll-margin-top:24px}
.pk-track>h3{text-align:center}
.pk-grid{display:grid;grid-template-columns:1fr;gap:16px;margin-top:18px}
@media(min-width:760px){.pk-grid{grid-template-columns:1fr 1fr;gap:20px}}
.pk-card{display:flex;flex-direction:column;min-width:0;padding:22px 20px;border:1px solid var(--line-2);border-radius:14px;background:var(--panel);scroll-margin-top:24px}
.pk-card.is-hi{border:2px solid #F2B544;background:var(--panel-2)}
.pk-card.is-top{border-top:4px solid #F2B544}
.pk-name{font-size:24px;line-height:1.3;font-weight:700}
.pk-desc{margin-top:6px!important;font-size:15px;line-height:1.8;color:var(--text-2)}
.pk-price{margin-top:16px!important;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;color:var(--cream)}
.pk-price b{font-size:42px;line-height:1;font-weight:800;font-variant-numeric:tabular-nums}
.pk-per{font-size:14px;color:var(--text-3)}
.pk-pnote{margin-top:12px!important;padding:10px 14px;border-radius:10px;background:var(--panel-2);font-size:14.5px;line-height:1.75;font-weight:600;color:var(--cream)}
.pk-nums{list-style:none;margin:16px 0 0!important;padding:0!important;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pk-nums li{margin:0!important;display:flex;flex-direction:column;gap:2px;padding:12px;border-radius:10px;background:var(--panel-2)}
.pk-nums b{font-size:32px;line-height:1;font-weight:800;color:#F2B544;font-variant-numeric:tabular-nums}
.pk-nums span{font-size:13.5px;line-height:1.5;color:var(--text-2)}
.pk-nnote{margin-top:8px!important;font-size:13px;color:var(--text-2)}
.pk-card h5{margin-top:18px;font-size:15px;font-weight:700}
.pk-who,.pk-in,.pk-inside ul{list-style:none;margin:8px 0 0!important;padding:0!important;display:flex;flex-direction:column;gap:7px}
.pk-who li,.pk-in li,.pk-inside li{margin:0!important;position:relative;padding-inline-start:16px;font-size:14.5px;line-height:1.75;color:var(--text-2)}
.pk-who li::before,.pk-in li::before,.pk-inside li::before{content:"";position:absolute;inset-inline-start:0;top:.78em;width:6px;height:6px;border-radius:50%;background:#F2B544}
.pk-inside summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-size:15px;font-weight:600;color:var(--cream);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
.pk-dur{margin-top:16px;font-size:14px;color:var(--text-2)}
.pk-buy{display:flex;align-items:center;justify-content:center;min-height:52px;margin-top:14px;padding:10px 20px;border-radius:12px;background:#F2B544;color:#0F1B2D!important;font-size:17px;font-weight:700;text-align:center;text-decoration:none}
.pk-buy:hover{background:#E9A92E}
.pk-bp{margin-top:8px!important;text-align:center;font-size:14px;font-weight:600;color:var(--text-2)}
.pk-seats{margin-top:8px!important;text-align:center;font-size:14px;font-weight:600;color:var(--cream)}
.pk-start{margin-top:4px!important;text-align:center;font-size:13px;color:var(--text-3)}
.pk-card.is-hi .pk-start{color:var(--text-2)}
.pk-compare,.pk-fit{margin-top:26px}
.pk-fit{margin-top:50px}
.pk-compare h4,.pk-fit h3,.pk-picker h3{margin-bottom:12px!important}
.pk-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:14px;background:var(--panel)}
.pk-tw table{width:100%;border-collapse:collapse;font-size:15px;line-height:1.7}
.pk-tw th,.pk-tw td{padding:12px 14px;text-align:start;vertical-align:top;border-bottom:1px solid var(--line);color:var(--text)}
.pk-tw thead th{background:var(--panel-2);color:var(--cream);font-weight:700}
.pk-tw tbody th{color:var(--cream);font-weight:600}
.pk-tw tr:last-child th,.pk-tw tr:last-child td{border-bottom:0}
@media(max-width:560px){.pk-cmp table{table-layout:fixed}.pk-cmp th,.pk-cmp td,.pk-cmp thead th{padding:10px 8px;font-size:14px;overflow-wrap:anywhere;white-space:normal}}
.pk-fit td a{font-weight:700;color:var(--cream)}
.pk-malak{margin-top:20px;padding:18px 20px;border:1px solid var(--line-2);border-inline-start:4px solid #F2B544;border-radius:14px;background:var(--panel)}
.pk-malak blockquote{margin:0}
.pk-mq{font-size:19px;line-height:1.6;font-weight:700;color:var(--cream)}
.pk-ml{margin-top:6px!important;font-size:15px;line-height:1.8;color:var(--text-2)}
.pk-mw{margin-top:10px!important;font-size:14px;color:var(--text-3)}
.pk-malak a{font-weight:600}
.pk-picker{margin-top:44px;padding:20px;border:1px solid var(--line-2);border-radius:14px;background:var(--panel)}
.pk-picker fieldset{margin:0 0 16px;padding:0;border:0;min-width:0}
.pk-picker legend{display:flex;align-items:center;gap:10px;padding:0;margin-bottom:10px;font-size:16px;font-weight:700;color:var(--cream)}
.pk-qn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#F2B544;color:#0F1B2D;font-size:14px}
.pk-opts{display:flex;flex-wrap:wrap;gap:8px}
.pk-opts label{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:8px 18px;border:1px solid var(--line-2);border-radius:999px;font-size:15.5px;font-weight:600;color:var(--text);cursor:pointer}
.pk-opts label:has(input:checked){background:#F2B544;border-color:#F2B544;color:#0F1B2D}
.pk-opts label:focus-within{outline:2px solid var(--sky);outline-offset:3px}
.pk-opts input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.pk-rl{margin-top:4px!important;font-size:19px;line-height:1.6;font-weight:700;color:var(--cream)}
.pk-rn{margin-top:6px!important;font-size:14.5px;line-height:1.75;color:var(--text-2)}
.pk-rk{display:flex;align-items:center;justify-content:center;min-height:44px;font-size:15px}
.pk-paths{display:grid;grid-template-columns:1fr;gap:12px;margin-top:36px}
@media(min-width:760px){.pk-paths{grid-template-columns:1fr 1fr;gap:20px}}
.pk-paths>div{display:flex;flex-direction:column;justify-content:space-between;gap:6px;padding:20px;border:1px solid var(--line-2);border-radius:14px;background:var(--panel)}
.pk-paths p{font-size:17px;line-height:1.75;font-weight:600;color:var(--cream)}
.pk-paths .pk-pl{display:flex;flex-wrap:wrap;gap:4px 20px}
.pk-paths .pk-pl a{font-size:16px;font-weight:700}
`;

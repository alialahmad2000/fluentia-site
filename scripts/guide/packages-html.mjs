// /prices, two leftovers of the old static packages section: the picker's script (light-prices.mjs) and the {{packages}} slot
// in the .md copy. The cards themselves are src/inner-light/packages.js. All words come from src/content/packagesSection.js.
import { COPY, TRACKS, CARDS, COMPARE, FIT, PICKER, fmtPrice, recommend } from "../../src/content/packagesSection.js";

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

export function packagesMd() {
  const out = [`## ${COPY.heading}`, "", `${COPY.renew} (${COPY.policyLabel}: ${COPY.policyHref})`, "", COPY.arabicLine, "", COPY.riyadhLine, ""];
  for (const t of TRACKS) {
    out.push(`### ${t.name} (${t.priceLine})`, "", t.blurb, "");
    for (const id of t.cards) {
      const c = CARDS[id];
      out.push(`#### ${c.name}: ${fmtPrice(c.price)} ريال شهرياً`, "", c.desc + ".", ...(c.priceNote ? [c.priceNote] : []), "", ...c.durLines.map((l) => `- ${l}`), ...(c.valueLine ? [`- ${c.valueLine.join("، ")}`] : []), ...(c.result ? [`- ${c.result}`] : []), `- ${c.availLine}`, "");
    }
  }
  out.push(`### ${COPY.compareHeading}`, "", `| ${COMPARE.head.join(" | ")} |`, `|${COMPARE.head.map(() => "---").join("|")}|`, ...COMPARE.rows.map((r) => `| ${r.join(" | ")} |`), "");
  out.push(`### ${COPY.fitHeading}`, "", ...FIT.map((f) => `- ${f.need}: ${f.answer}`), "");
  return out.join("\n").trim();
}

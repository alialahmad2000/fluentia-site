/**
 * The /emails index (Round 2, N9): hero, search + situation chips, and one card per template page.
 * Server HTML holds every card with no filter applied; the chips are plain #eg-<group> links without JS and the search
 * box appears only with JS. Template titles are deep links (#tN) inside each card, shown when a search matches them.
 * The search and the filter run in the browser only: nothing typed is stored or sent.
 */
import { EMAIL_GROUPS } from "./emails.mjs";
import { ICON } from "../../src/inner-light/shell.js";
import * as IL from "../../src/inner-light/components.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** «نموذج واحد / نموذجان / 4 نماذج / 16 نموذجاً». The client script has the same rule. */
const templatesText = (n) => (n === 1 ? "نموذج واحد" : n === 2 ? "نموذجان" : n <= 10 ? `${n} نماذج` : `${n} نموذجاً`);
const pagesText = (n) => (n === 1 ? "صفحة واحدة" : n === 2 ? "صفحتين" : n <= 10 ? `${n} صفحات` : `${n} صفحة`);

/** Template titles and subjects of one page, read from its :::email blocks. */
function templatesOf(page) {
  return [...page.body.matchAll(/^:::email\s*\n([\s\S]*?)\n:::\s*$/gm)].map((m) => {
    const head = m[1].split(/^---\s*en\s*$/m)[0];
    const get = (k) => (head.match(new RegExp(`^${k}:\\s*(.*)$`, "m")) || [])[1] || "";
    return { title: get("title"), use: get("use"), subject: get("subject") };
  });
}

function groupsOf(emailPages) {
  return EMAIL_GROUPS.map((g) => ({
    ...g,
    items: emailPages.filter((p) => p.group === g.key).sort((a, b) => a.order - b.order).map((p) => ({ p, tpl: templatesOf(p) })),
  })).filter((g) => g.items.length);
}

const count = (items) => items.reduce((n, x) => n + x.tpl.length, 0);

export function emailHubGrid(emailPages) {
  const groups = groupsOf(emailPages);
  const total = groups.reduce((n, g) => n + count(g.items), 0);
  const pages = groups.reduce((n, g) => n + g.items.length, 0);
  const chips = [{ key: "", ar: "الكل", href: "#s1", n: total }, ...groups.map((g) => ({ key: g.key, ar: g.ar, href: `#eg-${g.key}`, n: count(g.items) }))]
    .map((c) => `<li><a class="eh-chip" href="${c.href}" data-g="${c.key}" data-filter="group" data-value="${c.key || "all"}" data-where="emails"${c.key ? "" : ' aria-current="true"'}><span>${esc(c.ar)}</span> <span class="eh-chip-n">${c.n}</span></a></li>`)
    .join("");

  const card = (g, { p, tpl }, wide) => {
    const hay = `${g.ar} ${p.crumb} ${p.summary} ${p.h1} ${p.slug.replace(/[^a-z]+/gi, " ")} ${tpl.map((t) => t.use).join(" ")}`;
    const rows = tpl
      .map((t, i) => `<li data-t="${esc(`${t.title} ${t.subject} ${t.use}`)}"><a href="${p.path}#t${i + 1}"><span>${esc(t.title)}</span>${ICON.chev(16)}</a></li>`)
      .join("");
    const head = `${g.ar} ${p.crumb} ${p.slug.replace(/[^a-z]+/gi, " ")}`; // what the page is about: a match here means all of it
    return `<li class="eh-card${wide ? " is-wide" : ""}" data-t="${esc(hay)}" data-h="${esc(head)}" data-n="${tpl.length}">
<a class="eh-main" href="${p.path}"><span class="eh-t">${esc(p.crumb)}</span><span class="eh-go" aria-hidden="true">${ICON.chev(18)}</span><span class="eh-s">${esc(p.summary)}</span></a>
<ul class="eh-rows" aria-label="النماذج المطابقة" hidden>${rows}</ul>
</li>`;
  };

  const body = groups
    .map((g) => `<section class="eh-group" data-g="${g.key}" aria-labelledby="eg-${g.key}">
<div class="eh-group-h"><h2 id="eg-${g.key}">${esc(g.ar)}</h2><p>${templatesText(count(g.items))}</p></div>
<ul class="eh-cards">${g.items.map((x, i) => card(g, x, i === g.items.length - 1 && g.items.length % 2 === 1)).join("\n")}</ul>
</section>`)
    .join("\n");

  return `<div class="eh">
<div class="eh-tools">
<div class="eh-search" hidden><label for="eh-q">ابحث عن نموذج</label><div class="eh-field"><input id="eh-q" data-search="emails" type="search" autocomplete="off" enterkeyhint="search" placeholder="مثال: إجازة، اعتذار، استقالة"><button type="button" class="eh-x" hidden>مسح</button></div></div>
<nav aria-label="تصنيف النماذج حسب الموقف"><ul class="eh-chips">${chips}</ul></nav>
<p class="eh-status" role="status" aria-live="polite">${templatesText(total)} في ${pagesText(pages)}</p>
</div>
<div class="eh-none" hidden>
<p class="eh-none-h">ما لقينا نموذجاً يطابق <bdi class="eh-none-q"></bdi></p>
<p class="eh-none-p">كلمات تساعد في البحث:</p>
<p class="eh-try">${["إجازة", "اعتذار", "شكر", "وظيفة", "استقالة"].map((w) => `<button type="button" class="eh-chip">${w}</button>`).join("")}</p>
<p><button type="button" class="il-btn il-btn--secondary eh-all">اعرض كل النماذج</button></p>
<p class="eh-none-p"><a class="il-link" href="/guide/english-work-emails">أو تعلّم كتابة الإيميل من الصفر</a></p>
</div>
${body}
</div>`;
}

/** The hero's drawn sample: the first lines of the first leave template, one blank filled and one still open. */
const SAMPLE = `<div class="eh-visual" aria-hidden="true">
<div class="eh-mail" dir="ltr" lang="en">
<p class="eh-mail-bar"><span>Email</span><bdi dir="rtl" lang="ar">مثال</bdi></p>
<p class="eh-mail-subj"><span>Subject:</span> Annual leave request: <i class="eh-full">5 May</i> to <i class="eh-full">9 May</i></p>
<p>Dear <i class="eh-empty">[Manager's name]</i>,</p>
<p>I hope you are well. I would like to request annual leave from <i class="eh-full">5 May</i> to <i class="eh-full">9 May</i>, and I plan to return to the office on <i class="eh-empty">[return date]</i>.</p>
<p>Kind regards,<br><i class="eh-full">Sara</i></p>
</div>
</div>`;

export function emailHubMain({ page, crumbHtml, eyebrow, updatedHtml, leadHtml, gridHeadHtml, gridHtml, proseHtml, ctaHtml, relatedHtml, emailPages }) {
  const groups = groupsOf(emailPages);
  const total = groups.reduce((n, g) => n + count(g.items), 0);
  return `${emailHubCss}
<div class="il-wrap">
  <nav class="il-crumbs" aria-label="مسار التنقل">${crumbHtml}</nav>
  <article>
    <header class="eh-hero">
      <div class="eh-copy">
        <h1 class="il-h1 il-h1--land">${esc(page.h1)}</h1>
        <p class="il-meta"><span>${eyebrow}</span> <span>${updatedHtml}</span></p>
        ${leadHtml}
        <div class="il-actions">${IL.button({ href: "#s1", label: "انتقل للنماذج الجاهزة" })}${IL.button({ href: "#s2", label: "كيف أختار الصيغة؟", variant: "secondary" })}</div>
        ${IL.facts([{ value: String(emailPages.length), label: "موقفاً في العمل" }, { value: String(total), label: "نموذجاً مع الترجمة" }, { value: "مجاناً", label: "بدون تسجيل" }])}
      </div>
      ${SAMPLE}
    </header>
    <div class="eh-lib">
      ${gridHeadHtml}
      ${gridHtml}
    </div>
    <div class="il-prose eh-prose">
${proseHtml}
    </div>
  </article>
</div>
<div class="il-wrap il-guide-end">
  ${ctaHtml}
  ${relatedHtml}
</div>${emailHubScript}`;
}

export const emailHubCss = `<style>
.eh-hero{display:grid;grid-template-columns:minmax(0,1fr);gap:32px;align-items:center;padding-block:4px clamp(36px,5vw,64px)}
.eh-copy>.il-meta{margin-top:8px}
.eh-copy>.il-lead{margin-top:16px}
.eh-copy>.il-lead-more{margin-top:8px}
.eh-copy>.il-actions{margin-top:24px}
.eh-copy>.il-facts{margin-top:28px}
.eh-copy>.il-facts>div{flex:1 1 0;padding:14px 12px 12px}
.eh-visual{display:none}
@media (min-width:1000px){
.eh-hero{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:48px}
.eh-visual{display:block;padding:28px;border-radius:var(--il-r-l);background:var(--il-sunken)}
}
.eh-mail{border:1px solid var(--il-line-2);border-radius:var(--il-r);background:var(--il-surface);text-align:left;font-size:15.5px;line-height:1.85;overflow:hidden}
.eh-mail p{margin:14px 20px 0}
.eh-mail p:last-child{margin-bottom:20px}
.eh-mail .eh-mail-bar{display:flex;justify-content:space-between;gap:12px;margin:0;padding:10px 20px;border-bottom:1px solid var(--il-line);font-size:13px;font-weight:700;color:var(--il-ink-3)}
.eh-mail .eh-mail-subj{margin:0;padding:12px 20px;border-bottom:1px solid var(--il-line);font-weight:600}
.eh-mail-subj span{font-weight:400;color:var(--il-ink-3)}
.eh-mail i{font-style:normal}
.eh-full{font-weight:600;border-bottom:2px solid var(--il-gold)}
.eh-empty{padding:0 3px;border-radius:4px;background:var(--il-mark);outline:1px dashed var(--il-gold-ink);outline-offset:-1px}
.eh-lib{padding-top:clamp(28px,4vw,44px);border-top:1px solid var(--il-line-2)}
.il .eh-lib>h2{margin:0;font-family:var(--il-display);font-weight:var(--il-display-w);font-size:clamp(24px,3vw,32px);line-height:1.5;text-wrap:balance}
.eh{margin-top:18px}
.eh-tools{scroll-margin-top:var(--il-anchor)}
.eh-search[hidden],.eh-x[hidden],.eh-none[hidden],.eh-rows[hidden],.eh-rows li[hidden],.eh-card[hidden],.eh-group[hidden]{display:none}
.eh-search{max-width:560px;margin-bottom:14px}
.eh-search label{display:block;margin-bottom:6px;font-weight:600}
.eh-field{display:flex;gap:8px}
.eh-field input{flex:1;min-width:0;min-height:52px;padding:10px 16px;border:1px solid #8F887A;border-radius:var(--il-r);background:var(--il-surface);color:var(--il-ink);font:inherit;font-size:16px;-webkit-appearance:none;appearance:none}
.eh-field input::-webkit-search-cancel-button{display:none}
.eh-field input:focus-visible{outline:3px solid var(--il-ink);outline-offset:1px}
.eh-x{min-width:64px;min-height:52px;border:1px solid var(--il-line-2);border-radius:var(--il-r);background:var(--il-surface);color:var(--il-ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.eh-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.il .eh-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:6px 16px;border:1px solid var(--il-line-2);border-radius:var(--il-pill);background:var(--il-surface);color:var(--il-ink);font:inherit;font-size:15px;font-weight:600;line-height:1.5;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.eh-chip-n{font-size:13px;font-weight:600;color:var(--il-ink-3);font-variant-numeric:tabular-nums}
.il .eh-chip[aria-current="true"]{background:var(--il-navy);border-color:var(--il-navy);color:#fff}
.il .eh-chip[aria-current="true"] .eh-chip-n{color:var(--il-gold)}
@media (hover:hover){.il .eh-chip:not([aria-current="true"]):hover{border-color:var(--il-ink)}}
.eh-status{margin-top:14px;font-size:14.5px;color:var(--il-ink-3)}
.eh-none{margin-top:18px;padding:24px 22px;border:1px solid var(--il-line-2);border-radius:var(--il-r-l);background:var(--il-surface)}
.eh-none-h{font-family:var(--il-display);font-weight:var(--il-display-w);font-size:20px;line-height:1.6;overflow-wrap:anywhere}
.eh-none-p{margin-top:12px;color:var(--il-ink-2)}
.eh-try{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;margin-bottom:18px}
.eh-group{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:28px;padding-top:24px;border-top:1px solid var(--il-line)}
.eh-group-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.eh-group-h h2{margin:0;font-family:var(--il-display);font-weight:var(--il-display-w);font-size:21px;line-height:1.5}
.eh-group-h p{font-size:14px;color:var(--il-ink-3)}
.eh-cards{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:0;padding:0;list-style:none}
.eh-card{display:flex;flex-direction:column;min-width:0;border:1px solid var(--il-line-2);border-radius:var(--il-r);background:var(--il-surface);overflow:hidden}
.il .eh-main{display:grid;grid-template-columns:minmax(0,1fr) auto;align-content:start;gap:4px 12px;flex:1;padding:18px 20px;color:var(--il-ink);text-decoration:none}
.eh-t{font-size:17.5px;font-weight:700;line-height:1.6}
.eh-s{grid-column:1/-1;font-size:14.5px;line-height:1.8;color:var(--il-ink-2);text-wrap:pretty}
.eh-go{align-self:center;line-height:0;color:var(--il-ink-3)}
@media (hover:hover){.eh-card:hover{border-color:var(--il-ink)}.il .eh-main:hover .eh-go{color:var(--il-ink)}}
.eh-rows{margin:0;padding:0;list-style:none;border-top:1px solid var(--il-line)}
.eh-rows li+li{border-top:1px solid var(--il-line)}
.il .eh-rows a{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:8px 20px;background:var(--il-tint);color:var(--il-ink);font-size:15px;font-weight:600;line-height:1.6;text-decoration:none}
.eh-rows svg{flex:none}
@media (min-width:700px){
.eh-cards{grid-template-columns:repeat(2,minmax(0,1fr))}
.eh-card.is-wide{grid-column:1/-1}
}
@media (min-width:1000px){.eh-group{grid-template-columns:190px minmax(0,1fr);gap:28px;align-items:start}.eh-group-h{display:block}.eh-group-h p{margin-top:4px}}
.il .eh-prose{max-width:var(--il-read);margin:var(--il-gap-sec) auto 0}
.eh-prose>:first-child{margin-top:0}
</style>`;

/* Arabic-tolerant search: hamza forms, ة/ه, ى/ي, diacritics and tatweel fold together; «ايميل»-style filler words and a
   leading «ال» are ignored. No regex lookbehind (old Safari). Events: email_search (once), email_filter {group}. */
const emailHubScript = `<script>(function(){
var root=document.querySelector(".eh");if(!root)return;
var q=document.getElementById("eh-q"),x=root.querySelector(".eh-x"),status=root.querySelector(".eh-status"),none=root.querySelector(".eh-none");
var chips=root.querySelectorAll("a.eh-chip"),groups=root.querySelectorAll(".eh-group"),group="",searched=false;
function fold(s){return s.toLowerCase().replace(/[\\u064B-\\u065F\\u0670\\u0640]/g,"").replace(/[\\u0623\\u0625\\u0622\\u0671]/g,"\\u0627").replace(/\\u0629/g,"\\u0647").replace(/\\u0649/g,"\\u064A").replace(/\\u0624/g,"\\u0648").replace(/\\u0626/g,"\\u064A").replace(/\\u0621/g,"").replace(/\\u2019/g,"'")}
var STOP={};"ايميل الايميل ايميلات نموذج النموذج نماذج رساله رسايل email emails mail e-mail بالانجليزي بالانجليزيه انجليزي".split(" ").forEach(function(w){STOP[fold(w)]=1});
function words(v){return fold(v).split(/[\\s,،.؟?!:]+/).filter(function(w){return w&&!STOP[w]}).map(function(w){return w.length>3&&w.indexOf("\\u0627\\u0644")===0?w.slice(2):w})}
function has(h,w){for(var i=0;i<w.length;i++)if(h.indexOf(w[i])<0)return false;return true}
function any(h,w){for(var i=0;i<w.length;i++)if(h.indexOf(w[i])>-1)return true;return false}
function templates(n){return n===1?"نموذج واحد":n===2?"نموذجان":n<11?n+" نماذج":n+" نموذجاً"}
function pages(n){return n===1?"صفحة واحدة":n===2?"صفحتين":n<11?n+" صفحات":n+" صفحة"}
var data=[];for(var g=0;g<groups.length;g++){var cs=groups[g].querySelectorAll(".eh-card");for(var c=0;c<cs.length;c++){var rows=cs[c].querySelectorAll(".eh-rows li"),r=[];for(var k=0;k<rows.length;k++)r.push({el:rows[k],h:fold(rows[k].getAttribute("data-t"))});data.push({el:cs[c],g:groups[g],h:fold(cs[c].getAttribute("data-t")),head:fold(cs[c].getAttribute("data-h")),n:+cs[c].getAttribute("data-n"),rows:r})}}
function apply(){var w=words(q.value),total=0,cards=0,elsewhere=0;
data.forEach(function(d){
/* a template is shown when it holds more of the query than its siblings; if they all tie, the page matched, not a template */
var about=w.length>0&&has(d.head,w),sc=d.rows.map(function(r){if(about||!w.length||!has(d.h+" "+r.h,w))return 0;return w.filter(function(v){return r.h.indexOf(v)>-1}).length}),top=Math.max.apply(null,sc.concat(0));
var all=top>0&&sc.every(function(v){return v===top}),hits=0;
d.rows.forEach(function(r,i){var on=!all&&top>0&&sc[i]===top;r.el.hidden=!on;if(on)hits++});
var match=!w.length||hits>0||has(d.h,w),inGroup=!group||d.g.getAttribute("data-g")===group;
d.el.hidden=!(match&&inGroup);d.el.querySelector(".eh-rows").hidden=!hits;
if(match&&inGroup){cards++;total+=hits||d.n}else if(match)elsewhere++});
for(var i=0;i<groups.length;i++){var vis=groups[i].querySelectorAll(".eh-card:not([hidden])");groups[i].hidden=!vis.length;
var every=groups[i].querySelectorAll(".eh-card");for(var j=0;j<every.length;j++)every[j].classList.remove("is-wide");
if(vis.length%2)vis[vis.length-1].classList.add("is-wide")}
for(var k=0;k<chips.length;k++){if(chips[k].getAttribute("data-g")===group)chips[k].setAttribute("aria-current","true");else chips[k].removeAttribute("aria-current")}
x.hidden=!q.value;
none.hidden=cards>0;status.hidden=!cards;
if(!cards){none.querySelector(".eh-none-q").textContent="«"+q.value.trim()+"»";none.querySelector(".eh-all").textContent=group&&elsewhere?"ابحث في كل التصنيفات":"اعرض كل النماذج"}
q.setAttribute("data-results",cards?total:0);status.textContent=templates(total)+" في "+pages(cards)}
function url(){try{history.replaceState(history.state,"",group?"#eg-"+group:location.pathname+location.search)}catch(e){}}
function track(n,p){try{p.page_path=location.pathname;if(window.flTrack)window.flTrack(n,p,"ClickButton",{content_id:"email_hub",content_name:n})}catch(e){}}
function fromHash(){var m=/^#eg-([a-z]+)$/.exec(location.hash);if(!m)return"";for(var i=0;i<groups.length;i++)if(groups[i].getAttribute("data-g")===m[1])return m[1];return""}
/* bring the results back into view only when the reader has scrolled past their start */
function reveal(){var t=root.querySelector(".eh-tools");if(t.getBoundingClientRect().top<0)t.scrollIntoView({block:"start"})}
for(var i=0;i<chips.length;i++)chips[i].addEventListener("click",function(e){e.preventDefault();var k=this.getAttribute("data-g");if(k===group)return;group=k;apply();url();reveal();track("email_filter",{group:k||"all"})});
q.addEventListener("input",function(){apply();if(!searched&&q.value.trim()){searched=true;track("email_search",{})}});
q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();q.blur()}if(e.key==="Escape"){q.value="";apply()}});
x.addEventListener("click",function(){q.value="";apply();q.focus()});
var tries=root.querySelectorAll(".eh-try button");for(var t=0;t<tries.length;t++)tries[t].addEventListener("click",function(){q.value=this.textContent;group="";apply();url();reveal()});
root.querySelector(".eh-all").addEventListener("click",function(){if(!(group&&this.textContent==="ابحث في كل التصنيفات"))q.value="";group="";apply();url();reveal()});
window.addEventListener("hashchange",function(){var k=fromHash();if(k){group=k;apply()}});
root.querySelector(".eh-search").hidden=false;
group=fromHash();apply();
if(group){var h=document.getElementById("eg-"+group);if(h)h.scrollIntoView({block:"start"})}
})();</script>`;

/**
 * The tool on the /emails/<slug> pages (Round 2, N9): a switcher of situations, a fill panel whose values appear in the
 * email while you type, and card styling for the phrases and mistakes tables. Server HTML carries every template and
 * its translation; without JS they all show, one under the other, with the switcher as plain #tN links.
 *
 * Typed values stay in the browser (memory + localStorage). They reach the page through textContent/value only and are
 * never sent anywhere: no event carries them.
 */
import { resolveTemplate } from "./email-fields.mjs";
import { emailCardHtml } from "./emails.mjs";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Short names for the contents list and the phone bar (the headings themselves are unchanged). */
export function emailNavLabel(heading) {
  if (/^كيف تستخدم/.test(heading)) return "طريقة الاستخدام";
  if (/النماذج/.test(heading)) return "النماذج";
  if (/^عبارات/.test(heading)) return "العبارات";
  if (/^أخطاء/.test(heading)) return "الأخطاء";
  if (/بيئة العمل/.test(heading)) return "ملاحظات العمل السعودي";
  return undefined;
}

/** The page's run of :::email blocks → switcher + panel + templates. */
export function emailWorkspace(blocks, startN, slug) {
  const data = blocks.map((b, i) => resolveTemplate(slug, startN + i, b));
  const tabs = blocks.map((b, i) => `<a class="ew-tab" href="#t${startN + i}" data-n="${startN + i}"><span class="ew-tab-n" aria-hidden="true">${startN + i}</span><span>${esc(b.title)}</span></a>`).join("");
  const json = JSON.stringify({ first: startN, t: data }).replace(/</g, "\\u003c");
  return `<div class="ew">
<nav class="ew-tabs" data-count="${blocks.length}" aria-label="اختر الموقف">${tabs}</nav>
<div class="ew-grid">
<aside class="ew-panel" aria-labelledby="ew-ph" hidden></aside>
<div class="ew-main">
${blocks.map((b, i) => emailCardHtml(b, startN + i, slug, { tool: true })).join("\n")}
</div>
</div>
<script type="application/json" class="ew-data">${json}</script>
</div>`;
}

/** Phrases and mistakes tables keep their markup; this class turns the rows into cards. */
export function emailTableClass(head) {
  const h = head.join("|");
  if (/المعنى/.test(h) && /^English/i.test(h)) return "ew-cards ew-cards--phr";
  if (/^الخطأ/.test(h)) return "ew-cards ew-cards--fix";
  return "";
}

export const emailPageCss = `<style>
.ew-hero{margin-top:18px}
@media (min-width:1280px){
.il-doc.ew-doc{grid-template-columns:minmax(0,880px) 260px}
.ew-doc .il-prose>:not(.ew):not(.ew-cards),.ew-doc .il-guide-sum,.ew-doc>.il-guide-sum~.il-guide-sum{max-width:var(--il-read)}
.il.il .ew-doc .il-prose>:is(.ew,.ew-cards)+.il-next{max-width:none}
.il.il .ew-doc .il-prose>h2:is(:has(+.ew),:has(+.ew-cards),:has(+p+.ew-cards)){max-width:none}
}
.ew{margin-top:20px}
.ew-tabs{display:grid;gap:8px;margin-bottom:16px}
.ew-tab{display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 14px;border:1px solid var(--il-line-2);border-radius:var(--il-r);background:var(--il-surface);color:var(--il-ink);font-size:15.5px;line-height:1.5;font-weight:600;text-decoration:none;-webkit-tap-highlight-color:transparent}
.ew-tab-n{display:inline-flex;align-items:center;justify-content:center;flex:none;width:26px;height:26px;border-radius:50%;background:var(--il-sunken);font-size:13.5px}
.ew-tab[aria-current="true"]{background:var(--il-navy);border-color:var(--il-navy);color:#fff}
.ew-tab[aria-current="true"] .ew-tab-n{background:var(--il-gold);color:var(--il-ink)}
@media (hover:hover){.ew-tab:not([aria-current="true"]):hover{border-color:var(--il-ink)}}
@media (min-width:700px){.ew-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:1280px){.ew-tabs:not([data-count="4"]){grid-template-columns:repeat(3,minmax(0,1fr))}}
.ew-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}
.ew.is-on .ew-main>.em:not(.is-cur){display:none}
.il-prose .ew .em{margin-top:0}
.il-prose .ew .ew-main>.em+.em{margin-top:36px}
.il-prose .ew.is-on .ew-main>.em+.em{margin-top:0}
.ew.is-on .em>h3{font-size:19px}
.ew-panel{padding:18px;border:1px solid var(--il-line-2);border-radius:var(--il-r);background:var(--il-sunken)}
.ew-panel[hidden]{display:none}
.ew-panel .ew-h{font-family:var(--il-display);font-weight:var(--il-display-w);font-size:19px;line-height:1.5;color:var(--il-ink)}
.il-prose .ew-panel .ew-note{margin-top:4px;font-size:14px;line-height:1.7;color:var(--il-ink-2)}
.ew-f{margin-top:14px}
.ew-f label{display:block;margin-bottom:5px;font-size:14.5px;line-height:1.6;font-weight:600;color:var(--il-ink)}
.ew-f :is(input,textarea,select){display:block;width:100%;min-height:46px;padding:9px 12px;border:1px solid #8F887A;border-radius:10px;background:var(--il-surface);color:var(--il-ink);font:inherit;font-size:16px;line-height:1.5}
.ew-f select{-webkit-appearance:none;appearance:none;height:46px;padding-right:36px;background:var(--il-surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%230F1B2D' stroke-width='2'/%3E%3C/svg%3E") no-repeat right 14px center}
.ew-f textarea{min-height:84px;resize:vertical}
.ew-f :is(input,textarea,select):focus-visible{outline:3px solid var(--il-ink);outline-offset:1px}
.ew-f select+input{margin-top:8px}
.ew-f [hidden]{display:none}
.il-prose .ew-f .ew-hint{margin-top:4px;font-size:13px;line-height:1.6;color:var(--il-ink-2)}
.il-prose .ew-panel .ew-ctx{margin-top:6px;font-size:13.5px;line-height:1.7;color:var(--il-ink-2);text-align:left;overflow-wrap:anywhere}
.ew-ctx .ew-ph{padding:0 3px}
.ew-ctx .ew-ph.is-empty{-webkit-box-decoration-break:clone;box-decoration-break:clone}
.ew-panel-end{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.ew-mini{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:6px 18px;border:1px solid var(--il-line-2);border-radius:var(--il-pill);background:var(--il-surface);color:var(--il-ink);font:inherit;font-size:14.5px;font-weight:600;text-decoration:none;cursor:pointer}
.il-prose .ew-panel .ew-said{flex-basis:100%;font-size:13.5px;line-height:1.6;color:var(--il-ink-2);min-height:1.6em}
@media (min-width:900px) and (max-width:1079.98px),(min-width:1180px){
.ew.is-on .ew-grid{grid-template-columns:290px minmax(0,1fr)}
.ew-panel{position:sticky;top:var(--il-anchor);max-height:calc(100vh - var(--il-anchor) - 16px);overflow-y:auto;overscroll-behavior:contain}
.ew-go,.il-prose .ew-panel .ew-ctx{display:none}
}
@media (min-width:700px) and (max-width:899.98px),(min-width:1080px) and (max-width:1179.98px){
.ew-panel{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:14px;align-items:start}
.ew-panel>:not(.ew-f){grid-column:1/-1}
}
.ew-left{font-size:13.5px;line-height:1.5;font-weight:600;color:var(--il-ink-2)}
.em-card .ew-ph{font-style:normal;border-radius:4px;padding:0 3px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.em-ar .ew-ph{border-radius:4px;padding:0 3px}
.ew-ph.is-empty{background:var(--il-mark);color:var(--il-ink);outline:1px dashed var(--il-gold-ink);outline-offset:-1px;cursor:pointer}
.ew-ph.is-full{font-weight:600;color:var(--il-ink);border-bottom:2px solid var(--il-gold);border-radius:0;padding:0}
.ew-act{display:flex;flex-wrap:wrap;gap:8px;padding:14px 16px;border-top:1px solid var(--il-line);text-align:right}
.ew-act button{min-height:46px}
.ew-act button[hidden]{display:none}
.ew-act .em-copy{flex:1 1 100%}
.ew-act .ew-mini{flex:1 1 0;white-space:nowrap;padding-inline:10px}
.il-prose .ew-act .em-ok{flex-basis:100%;margin:0;font-size:14px;line-height:1.7}
.ew-act .em-ok:empty{display:none}
@media (min-width:700px){.ew-act .em-copy,.ew-act .ew-mini{flex:0 0 auto;padding-inline:22px}}
/* the translation is a disclosure: say so, the flex summary drops the native marker */
.il .ew .em-ar>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;list-style:none}
.ew .em-ar>summary::-webkit-details-marker{display:none}
.ew .em-ar>summary::after{content:"إظهار";flex:none;padding:2px 14px;border:1px solid var(--il-line-2);border-radius:var(--il-pill);background:var(--il-surface);color:var(--il-ink);font-size:13.5px;font-weight:600;line-height:1.8}
.ew .em-ar[open]>summary::after{content:"إخفاء"}
/* phrases and mistakes: the same table, drawn as cards */
.il-prose .ew-cards .il-table{border:0;background:none;overflow:visible;border-radius:0}
.il-prose .ew-cards table{display:block;width:100%;min-width:0;border:0;background:none;font-size:16px}
.il-prose .ew-cards thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.il-prose .ew-cards tbody{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:12px}
.il-prose .ew-cards tbody tr{display:flex;flex-direction:column;gap:6px;margin:0;padding:16px;border:1px solid var(--il-line-2);border-radius:var(--il-r);background:var(--il-surface)}
.il-prose .ew-cards tbody tr :is(th,td){display:block;width:auto;margin:0;padding:0;border:0!important;background:none;line-height:1.7;text-align:start}
.il-prose .ew-cards tbody tr>th{font-size:16.5px;font-weight:700}
.il-prose .ew-cards tbody td::before{content:none}
.il-prose .ew-cards--phr tbody tr>th{direction:ltr;text-align:left}
.il-prose .ew-cards--phr td:last-child{align-self:flex-start;margin-top:auto;padding:2px 12px;border-radius:var(--il-pill);background:var(--il-sunken);font-size:13.5px}
.il-prose .ew-cards--fix tbody th::before{content:"✕ الخطأ";display:block;margin-bottom:2px;font-size:13px;font-weight:700;color:#A32020;direction:rtl;text-align:right}
.il-prose .ew-cards--fix tbody th,.il-prose .ew-cards--fix td:nth-child(2){direction:ltr;text-align:left}
.il-prose .ew-cards--fix tbody tr>th{font-weight:600;color:var(--il-ink-2)}
.il-prose .ew-cards--fix tbody tr>td:nth-child(2){margin-top:6px;font-weight:700;color:var(--il-ink)}
.il-prose .ew-cards--fix td:nth-child(2)::before{content:"✓ الصواب";display:block;margin-bottom:2px;font-size:13px;font-weight:700;color:var(--il-ok);direction:rtl;text-align:right}
.il-prose .ew-cards--fix tbody tr td:last-child{margin-top:6px;padding-top:8px;border-top:1px solid var(--il-line)!important;font-size:14.5px;color:var(--il-ink-2)}
@media print{.ew.is-on .ew-main>.em:not(.is-cur){display:block}.ew-panel,.ew-tabs,.ew-act{display:none}}
</style>`;

export const emailPageScript = `<script>(function(){
var root=document.querySelector(".ew");if(!root)return;
var D=JSON.parse(root.querySelector(".ew-data").textContent),slug=location.pathname.replace(/^\\/emails\\//,"").replace(/\\/$/,""),KEY="fl_email_fields";
var store={},kept=true,started=false,cur=D.first,full={};
try{if(window.flTrack)window.flTrack("email_template_open",{slug:slug})}catch(e){}
try{var raw=localStorage.getItem(KEY);if(raw){var o=JSON.parse(raw);if(o&&typeof o==="object")store=o}localStorage.setItem(KEY+"_t","1");localStorage.removeItem(KEY+"_t")}catch(e){kept=false}
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){kept=false}}
function tr(n,p){p.page_path=location.pathname;p.slug=slug;try{if(window.flTrack)window.flTrack(n,p,"ClickButton",{content_id:"email_"+slug,content_name:n})}catch(e){}}
function key(id,n){return id.indexOf("g.")===0?id:id.indexOf("p.")===0?slug+"/"+id:slug+"#"+n+"/"+id}
function val(id,n){var v=store[key(id,n)];return typeof v==="string"?v:""}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
var secs=root.querySelectorAll(".ew-main>.em"),tabs=root.querySelectorAll(".ew-tab"),panel=root.querySelector(".ew-panel");
/* every [bracket] in the text becomes a span that carries its field */
function wrap(nodes,ids){var k=0;
for(var i=0;i<nodes.length;i++){var w=document.createTreeWalker(nodes[i],4,null),list=[],t;while((t=w.nextNode()))list.push(t);
for(var j=0;j<list.length;j++){var s=list[j].nodeValue,re=/\\[[^\\]\\n]+\\]/g,m,last=0,f=null;
while((m=re.exec(s))){f=f||document.createDocumentFragment();f.appendChild(document.createTextNode(s.slice(last,m.index)));var id=ids[k++],sp=el("bdi",id?"ew-ph is-empty":"ew-ph is-empty",m[0]);if(id)sp.setAttribute("data-f",id);sp.setAttribute("data-raw",m[0]);f.appendChild(sp);last=m.index+m[0].length}
if(f){f.appendChild(document.createTextNode(s.slice(last)));list[j].parentNode.replaceChild(f,list[j])}}}}
for(var i=0;i<secs.length;i++){var d=D.t[i];wrap(secs[i].querySelectorAll(".em-s,.em-body"),d.en);wrap(secs[i].querySelectorAll(".em-ar-body"),d.ar)}
function leftText(n){return n===0?"كل الخانات معبّأة":n===1?"باقي خانة واحدة":n===2?"باقي خانتين":n<11?"باقي "+n+" خانات":"باقي "+n+" خانة"}
function paint(){for(var i=0;i<secs.length;i++){var n=D.first+i,all=secs[i].querySelectorAll(".ew-ph"),miss={},c=0;
for(var j=0;j<all.length;j++){var p=all[j],id=p.getAttribute("data-f"),v=id?val(id,n).trim():"";
p.textContent=v||p.getAttribute("data-raw");p.className=v?"ew-ph is-full":"ew-ph is-empty";
if(!v&&!p.closest(".em-ar")){var mk=id||p.getAttribute("data-raw");if(!miss[mk]){miss[mk]=1;c++}}}
var card=secs[i].querySelector(".em-card");card.setAttribute("data-left",c);card.querySelector(".ew-left").textContent=leftText(c)}}
/* on a phone the email is below the panel: show the line the field lands in, right under it */
function context(){var sec=secs[cur-D.first],out=panel.querySelectorAll(".ew-ctx");
for(var i=0;i<out.length;i++){var id=out[i].getAttribute("data-c"),ph=sec.querySelector('.em-body .ew-ph[data-f="'+id+'"]')||sec.querySelector('.em-s .ew-ph[data-f="'+id+'"]');out[i].textContent="";if(!ph)continue;
var side=function(dir){var t="",n=ph[dir];while(n&&t.length<60){t=dir==="previousSibling"?n.textContent+t:t+n.textContent;n=n[dir]}return t};
var a=side("previousSibling").split("\\n").pop(),z=side("nextSibling").split("\\n")[0];
if(a.length>34)a="…"+a.slice(-34).replace(/^\\S*\\s/,"");if(z.length>26)z=z.slice(0,26).replace(/\\s\\S*$/,"")+"…";
out[i].appendChild(document.createTextNode(a));out[i].appendChild(ph.cloneNode(true));out[i].appendChild(document.createTextNode(z))}}
function typed(id,v){if(v)store[key(id,cur)]=v;else delete store[key(id,cur)];save();paint();context();if(!started&&v){started=true;tr("email_fill_start",{variant:cur})}
if(v&&!full[cur]&&secs[cur-D.first].querySelector(".em-card").getAttribute("data-left")==="0"){full[cur]=1;tr("email_fields_complete",{variant:cur})}}
function build(){var d=D.t[cur-D.first],seen={},ids=[];d.en.forEach(function(id){if(!seen[id]){seen[id]=1;ids.push(id)}});
panel.textContent="";var h=el("p","ew-h","عبّي بياناتك");h.id="ew-ph";panel.appendChild(h);
panel.appendChild(el("p","ew-note","اكتب بالإنجليزي ويتعبّى الإيميل وأنت تكتب. "+(kept?"بياناتك تبقى في متصفحك وما تنرسل لأي جهة.":"متصفحك ما يسمح بالحفظ، فتبقى بياناتك لين تقفل الصفحة.")));
ids.forEach(function(id,k){var f=d.fields[id],box=el("div","ew-f"),fid="ew-"+cur+"-"+k,lab=el("label",null,f.label);lab.htmlFor=fid;box.appendChild(lab);
var input=el(f.type==="long"?"textarea":"input");if(f.type!=="long")input.type="text";input.dir="ltr";input.lang="en";input.autocomplete="off";input.setAttribute("data-f",id);input.setAttribute("enterkeyhint",k===ids.length-1?"done":"next");
if(f.ex)input.placeholder=f.ex;var v=val(id,cur);
if(f.type==="choice"){var sel=el("select");sel.id=fid;sel.dir="ltr";sel.setAttribute("data-f",id);
var add=function(value,text){var o=el("option",null,text);o.value=value;sel.appendChild(o)};add("","اختر…");f.options.forEach(function(x){add(x,x)});add("__other","أكتبها بنفسي");
var own=v&&f.options.indexOf(v)<0;sel.value=own?"__other":v;input.value=own?v:"";input.hidden=!own;input.setAttribute("aria-label",f.label);
sel.addEventListener("change",function(){var other=sel.value==="__other";input.hidden=!other;typed(id,other?input.value:sel.value);if(other)input.focus()});box.appendChild(sel)}
else{input.id=fid;input.value=v}
input.addEventListener("input",function(){typed(id,input.value)});
input.addEventListener("keydown",function(e){if(e.key!=="Enter"||input.tagName!=="INPUT")return;e.preventDefault();var all=Array.prototype.filter.call(panel.querySelectorAll("input,textarea,select"),function(x){return!x.hidden}),next=all[all.indexOf(input)+1];if(next)next.focus();else input.blur()});
box.appendChild(input);
if(f.hint){var hi=el("p","ew-hint",f.hint);hi.id=fid+"-h";input.setAttribute("aria-describedby",hi.id);box.appendChild(hi)}
var ctx=el("p","ew-ctx");ctx.dir="ltr";ctx.lang="en";ctx.setAttribute("data-c",id);ctx.setAttribute("aria-hidden","true");box.appendChild(ctx);
panel.appendChild(box)});
var end=el("div","ew-panel-end"),go=el("a","ew-mini ew-go","شوف الإيميل");go.href="#t"+cur;var clr=el("button","ew-mini","مسح بياناتي");clr.type="button";var said=el("p","ew-said");said.setAttribute("role","status");
go.addEventListener("click",function(e){e.preventDefault();if(document.activeElement)document.activeElement.blur();secs[cur-D.first].scrollIntoView({block:"start"})});
clr.addEventListener("click",function(){store={};try{localStorage.removeItem(KEY)}catch(e){}paint();build();panel.querySelector(".ew-said").textContent="انمسحت بياناتك من هذا المتصفح";panel.querySelector(".ew-clr").focus();tr("email_data_clear",{variant:cur})});
clr.classList.add("ew-clr");end.appendChild(go);end.appendChild(clr);end.appendChild(said);panel.appendChild(end);context()}
function show(n){cur=n;for(var i=0;i<secs.length;i++)secs[i].classList.toggle("is-cur",D.first+i===n);
for(var j=0;j<tabs.length;j++){if(+tabs[j].getAttribute("data-n")===n)tabs[j].setAttribute("aria-current","true");else tabs[j].removeAttribute("aria-current")}
build();panel.scrollTop=0}
function fromHash(){var m=/^#t(\\d+)h?$/.exec(location.hash),n=m?+m[1]:0;return n>=D.first&&n<D.first+secs.length?n:0}
root.classList.add("is-on");panel.hidden=false;
paint();show(fromHash()||D.first);
/* the templates above the fold just collapsed: put a deep link back on its target */
if(location.hash.length>1){var goal=fromHash()?secs[cur-D.first]:document.getElementById(location.hash.slice(1));if(goal)goal.scrollIntoView({block:"start"})}
window.addEventListener("hashchange",function(){var n=fromHash();if(n){show(n);secs[cur-D.first].scrollIntoView({block:"start"})}});
for(var t=0;t<tabs.length;t++)tabs[t].addEventListener("click",function(e){e.preventDefault();var n=+this.getAttribute("data-n");if(n===cur)return;show(n);try{history.replaceState(history.state,"","#t"+n)}catch(x){}tr("email_template_switch",{variant:n})});
root.addEventListener("click",function(e){var p=e.target.closest&&e.target.closest(".ew-ph.is-empty[data-f]");if(!p||p.closest(".em-ar"))return;var x=panel.querySelector('[data-f="'+p.getAttribute("data-f")+'"]:not([hidden])');if(x){x.focus({preventScroll:true});x.scrollIntoView({block:"center"})}});
})();</script>`;

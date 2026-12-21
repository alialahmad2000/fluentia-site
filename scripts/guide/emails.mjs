// «مكتبة نماذج الإيميلات» — /emails (hub) and /emails/<slug> (one page per situation).
// Built by scripts/build-guide.mjs from content/emails/*.md, through the SAME pipeline as the guide pages
// (JSON-LD, .md mirror, sitemap, llms files). This module owns only what is specific to emails:
//   - the :::email block (one copy-ready template card)      parseEmailBlock / emailCardHtml / emailCardMd
//   - the hub slot {{email_hub}} (filter + cards by situation)  emailHubHtml / emailHubMd
//   - the per-page CTA box, the CSS and the copy/filter/track script.
// Flat solid colours only (no gradient, glow, blur or shadow). No third-party script.

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The six situations of the hub, in display order. `group:` in a template's front matter uses the key. */
export const EMAIL_GROUPS = [
  { key: "leave", ar: "إجازات" },
  { key: "apology", ar: "اعتذار" },
  { key: "thanks", ar: "شكر" },
  { key: "jobs", ar: "وظائف ومقابلات" },
  { key: "followup", ar: "متابعة وردود" },
  { key: "resignation", ar: "استقالة" },
];

/** The 16 planned template slugs (spec §B). A `related:` entry that is planned but not written yet is skipped, not an error. */
export const EMAIL_PLAN = [
  "leave-request", "sick-leave", "apology-late", "apology-absence", "apology-late-reply", "decline-job-offer",
  "thank-you-manager", "thank-you-employee", "reply-thank-you", "resignation", "job-application",
  "reply-interview-invitation", "accept-job-offer", "follow-up", "meeting-request", "formal-company-email",
];

export const EMAIL_HUB_PATH = "/emails";
export const EMAIL_HUB_CRUMB = "نماذج إيميلات العمل";

/**
 * :::email block → { title, use, subject, en, ar }.
 *   title: / use: / subject:   single-line fields (before the first `---` line)
 *   --- en                     the English email body (everything until the next separator)
 *   --- ar                     the Arabic translation (first line may be «الموضوع: …»)
 */
export function parseEmailBlock(lines, where, kind = "email") {
  const f = { title: "", use: "", subject: "", en: [], ar: [] };
  let mode = "head";
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, "");
    const sep = line.match(/^---\s*(en|ar)\s*$/);
    if (sep) { mode = sep[1]; continue; }
    if (mode === "head") {
      const m = line.match(/^(title|use|subject):\s*(.*)$/);
      if (m) f[m[1]] = m[2].trim();
      else if (line.trim()) throw new Error(`${where}: unexpected line in :::email header «${line}»`);
    } else f[mode].push(line);
  }
  const trim = (a) => a.join("\n").replace(/^\n+|\n+$/g, "");
  const out = { kind, title: f.title, use: f.use, subject: f.subject, en: trim(f.en), ar: trim(f.ar) };
  for (const k of kind === "intro" ? ["title", "use", "en", "ar"] : ["title", "use", "subject", "en", "ar"]) if (!out[k]) throw new Error(`${where}: :::email block is missing «${k}»`);
  return out;
}

const arParas = (ar) =>
  ar.split(/\n{2,}/).map((p) => `<p>${p.split("\n").map(esc).join("<br>")}</p>`).join("");

export function emailCardHtml(b, n, slug, { tool = false } = {}) {
  const id = `t${n}`;
  // `tool` (the /emails/<slug> pages, scripts/guide/email-page.mjs): the actions sit under the email, every translation opens
  return `<section class="em" id="${id}" aria-labelledby="${id}h">
<h3 id="${id}h">نموذج ${n}: ${esc(b.title)}</h3>
<p class="em-use"><strong>${b.kind === "intro" ? "لمن يناسب" : "متى تستخدم هذا النموذج"}:</strong> ${esc(b.use)}</p>
<div class="em-card" dir="ltr" lang="en" data-v="${n}">
${tool ? `<div class="em-bar"><span class="em-lab">Email ${n}</span><span class="ew-left" dir="rtl" lang="ar"></span></div>` : `<div class="em-bar"><span class="em-lab">${b.kind === "intro" ? "Introduction" : "Email"} ${n}</span><span class="em-act"><span class="em-ok" role="status" aria-live="polite"></span><button type="button" class="em-copy" hidden dir="rtl" lang="ar" aria-label="${b.kind === "intro" ? "نسخ التعريف" : "نسخ الإيميل"}: ${esc(b.title)}">${b.kind === "intro" ? "نسخ التعريف" : "نسخ الإيميل"}</button></span></div>`}
${b.kind === "intro" ? "" : `<p class="em-subj"><span class="em-k">Subject:</span> <span class="em-s">${esc(b.subject)}</span></p>\n`}<pre class="em-body" tabindex="0">${esc(b.en)}</pre>
${tool ? `<div class="ew-act" dir="rtl" lang="ar"><button type="button" class="em-copy" hidden aria-label="نسخ الإيميل: ${esc(b.title)}">نسخ الإيميل</button><button type="button" class="ew-mini em-subcopy" hidden>نسخ الموضوع</button><button type="button" class="ew-mini em-mail" hidden>فتح في البريد</button><p class="em-ok" role="status" aria-live="polite"></p></div>\n` : ""}</div>
<details class="em-ar"${tool || n === 1 ? " open" : ""}><summary>الترجمة بالعربي</summary><div class="em-ar-body" dir="rtl" lang="ar">${arParas(b.ar)}</div></details>
</section>`;
}

export function emailCardMd(b, n) {
  const intro = b.kind === "intro";
  return `### نموذج ${n}: ${b.title}\n\n**${intro ? "لمن يناسب" : "متى تستخدم هذا النموذج"}:** ${b.use}\n\n${intro ? "" : `Subject: ${b.subject}\n\n`}${b.en.split("\n").map((l) => `    ${l}`.replace(/\s+$/, "")).join("\n")}\n\n**الترجمة بالعربي:**\n\n${b.ar}`;
}

/** Hub cards: only the template pages that exist (the plan fills in as phases land). */
function hubGroups(emailPages) {
  return EMAIL_GROUPS.map((g) => ({ ...g, items: emailPages.filter((p) => p.group === g.key).sort((a, b) => a.order - b.order) })).filter((g) => g.items.length);
}

export function emailHubHtml(emailPages) {
  const groups = hubGroups(emailPages);
  const body = groups
    .map((g) => `<section class="hub-group em-g" aria-labelledby="eg-${g.key}"><h2 id="eg-${g.key}">${esc(g.ar)}</h2><ul class="cards">${g.items
      .map((p) => `<li data-t="${esc(`${p.crumb} ${p.summary} ${p.h1}`.toLowerCase())}"><a class="card" href="${p.path}"><span class="card-t">${esc(p.crumb)}</span><span class="card-s">${esc(p.summary)}</span></a></li>`)
      .join("")}</ul></section>`)
    .join("\n");
  return `<div class="em-hub">
<div class="em-search" hidden><label for="em-q">ابحث عن نموذج</label><input id="em-q" type="search" autocomplete="off" placeholder="مثال: إجازة، اعتذار، استقالة"><p class="em-none" role="status" aria-live="polite" hidden>لا يوجد نموذج بهذا الاسم. جرّب كلمة أخرى.</p></div>
${body}
</div>`;
}

export function emailHubMd(emailPages) {
  return hubGroups(emailPages)
    .map((g) => `### ${g.ar}\n${g.items.map((p) => `- [${p.crumb}](${p.url}): ${p.summary}`).join("\n")}`)
    .join("\n\n");
}

/** CTA box at the end of every template page and the hub (spec §B.9). Reuses the guide's .cbx box. */
export function emailCtaHtml(page) {
  const s = encodeURIComponent(page.slug.replace("/", "-"));
  return `<aside class="cbx cbx--em" aria-label="التدريب على إنجليزي العمل"><p class="cbx-h">تقدر تنسخ الإيميل، بس الاجتماع والمكالمة ما فيها نسخ</p><p class="cbx-p">في أكاديمية طلاقة مدرّبون ومدرّبات سعوديون يدرّبونك على إنجليزي العمل: إيميلات، اجتماعات، ومقابلات، ويشرحون لك بالعربي أولاً.</p><div class="cbx-row"><a class="btn" href="/level-test?src=${s}" data-cta="email_level_test">اختبر مستواك مجاناً</a><a class="btn btn--ghost" href="/english-course-online?src=${s}" data-cta="email_course">دورة طلاقة أونلاين</a></div><p class="cbx-sub"><a href="/business?src=${s}" data-cta="email_business">لتدريب فريق كامل</a></p></aside>`;
}

export const emailCss = `
.em{margin-top:30px}
.em h3{margin-top:0}
.em-use{margin-top:8px!important;color:var(--text-2)!important;font-size:16px}
.em-card{margin-top:12px;border:1px solid var(--line-2);border-radius:16px;background:var(--panel);overflow:hidden;text-align:left}
.em-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px 8px 16px;border-bottom:1px solid var(--line);background:var(--panel-2)}
.em-lab{font-size:13px;letter-spacing:.04em;color:var(--text-3);text-transform:uppercase}
.em-act{display:inline-flex;align-items:center;gap:10px}
.em-ok{font-size:14px;color:var(--gold)}
.em-copy{min-height:44px;padding:8px 18px;border-radius:999px;border:0;background:var(--cta);color:var(--cta-ink);font:inherit;font-weight:700;font-size:15.5px;cursor:pointer}
.em-copy:hover{background:#5ccafa}
.em-copy:focus-visible{outline:2px solid var(--sky);outline-offset:3px}
.em-subj{margin:0;padding:12px 16px 0;font-size:16px;line-height:1.7;color:var(--cream)}
.em-k{color:var(--text-3)}
.em-body{margin:0;padding:10px 16px 16px;font-family:"Readex Pro",system-ui,sans-serif;font-size:16.5px;line-height:1.8;color:var(--text);white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal}
.em-ar{margin-top:10px;border:1px solid var(--line);border-radius:14px;background:rgba(16,28,56,.55)}
.em-ar summary{min-height:48px;display:flex;align-items:center;padding:8px 16px;cursor:pointer;font-weight:600;color:var(--cream)}
.em-ar summary:focus-visible{outline:2px solid var(--sky);outline-offset:2px;border-radius:12px}
.em-ar-body{padding:0 16px 14px}
.em-ar-body p{margin-top:10px;font-size:16px;line-height:1.95;color:var(--text-2)}
.em-search{margin-top:20px}
.em-search label{display:block;font-weight:600;color:var(--cream)}
.em-search input{margin-top:8px;width:100%;min-height:48px;padding:10px 16px;border:1px solid var(--line-2);border-radius:14px;background:var(--panel);color:var(--text);font:inherit;font-size:16px}
.em-search input:focus-visible{outline:2px solid var(--sky);outline-offset:2px}
.em-none{margin-top:10px;color:var(--text-2)}
.em-g[hidden],.em-hub li[hidden]{display:none}
.cbx-sub{margin:12px 0 0;font-size:15.5px}
@media (max-width:560px){.em-body{font-size:15.5px;padding:8px 14px 14px}.em-bar{padding-inline:10px}}
`;

// One inline script per email page: unhide the copy buttons and the filter (they do nothing without JS), copy, filter, track.
// iOS Safari: execCommand("copy") on a selected readonly textarea runs INSIDE the tap (clipboard.writeText is the fallback);
// the textarea is 16px so Safari does not zoom. Events (through window.flTrack from track-inline.mjs, GA4 + TikTok):
//   email_template_copy {slug, variant}   cta_click {source_page, cta_id, destination}
export const emailScript = `<script>(function(){
var path=location.pathname,slug=path.replace(/^\\/(emails|guide)\\/?/,"")||"index";
function tr(n,p,id){p.page_path=path;try{if(window.flTrack)window.flTrack(n,p,"ClickButton",{content_id:id,content_name:n});else if(window.gtag)window.gtag("event",n,p)}catch(e){}}
var bs=document.querySelectorAll(".em-copy,.em-subcopy,.em-mail");for(var i=0;i<bs.length;i++)bs[i].hidden=false;
var sb=document.querySelector(".em-search");if(sb)sb.hidden=false;
function fb(t){var a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px";document.body.appendChild(a);a.focus({preventScroll:true});a.select();a.setSelectionRange(0,t.length);var ok=false;try{ok=document.execCommand("copy")}catch(e){}document.body.removeChild(a);return ok}
function put(t,done){if(fb(t))done(true);else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(false)});else done(false)}
function say(c,b,msg,ms){var s=c.querySelector(".em-ok");s.textContent=msg;clearTimeout(c._t);c._t=setTimeout(function(){s.textContent=""},ms||2400)}
function left(c){var n=+c.getAttribute("data-left")||0;return!n?"":n===1?"، وباقي خانة واحدة بين قوسين":n===2?"، وباقي خانتين بين قوسين":"، وباقي "+n+(n<11?" خانات":" خانة")+" بين قوسين"}
var NO="تعذّر النسخ: حدّد النص وانسخه يدوياً";
document.addEventListener("click",function(ev){
var t=ev.target,b=t&&t.closest&&t.closest(".em-copy,.em-subcopy,.em-mail");
if(b){var c=b.closest(".em-card"),se=c.querySelector(".em-s"),v=Number(c.getAttribute("data-v")),p=function(){return{slug:slug,variant:v}},id="email_"+slug+"_"+v,body=c.querySelector(".em-body").textContent,f=b.focus&&function(){try{b.focus({preventScroll:true})}catch(e){}};
if(b.classList.contains("em-mail")){tr("email_mailto_open",p(),id);say(c,b,"إذا ما انفتح تطبيق البريد، انسخ الإيميل والصقه فيه"+left(c),9000);location.href="mailto:?subject="+encodeURIComponent(se?se.textContent:"")+"&body="+encodeURIComponent(body.replace(/\\r?\\n/g,"\\r\\n"));return}
if(b.classList.contains("em-subcopy")){put(se.textContent,function(ok){say(c,b,ok?"تم نسخ الموضوع":NO);if(ok)tr("email_subject_copy",p(),id);f&&f()});return}
put((se?"Subject: "+se.textContent+"\\n\\n":"")+body,function(ok){say(c,b,ok?"تم النسخ"+left(c):NO,left(c)?6000:2400);if(ok)tr("email_template_copy",p(),id);f&&f()});
return}
var a=t&&t.closest&&t.closest("a[data-cta]");if(a)tr("cta_click",{source_page:path,cta_id:a.getAttribute("data-cta"),destination:a.getAttribute("href")||""},"cta_"+a.getAttribute("data-cta"));
},true);
var q=document.getElementById("em-q");
if(q){q.addEventListener("input",function(){var v=q.value.trim().toLowerCase(),shown=0;
var gs=document.querySelectorAll(".em-g");for(var g=0;g<gs.length;g++){var li=gs[g].querySelectorAll("li"),n=0;for(var k=0;k<li.length;k++){var hit=!v||li[k].getAttribute("data-t").indexOf(v)>-1;li[k].hidden=!hit;if(hit)n++}gs[g].hidden=!n;shown+=n}
var none=document.querySelector(".em-none");if(none)none.hidden=shown>0})}
})();</script>`;

// ── «جهّز تعريفك» (page /guide/self-introduction-interview) ──────────────────────────────────────────────
// Client-side only: no fetch, no AI call, no storage, no cookie. The draft is assembled from the vetted sentence
// templates below; brackets mark what the visitor must add (a real achievement, their name). The form is hidden
// until JS runs; without JS the page keeps a <noscript> note and the 8 complete introductions stay readable.
export const isIntroSlot = (n) => n === "intro_helper";

const IH_ROLES = [["خريج جديد", "a recent graduate"], ["مهندس / مهندسة", "an engineer"], ["محاسب / محاسبة", "an accountant"], ["تمريض", "a nurse"], ["مبيعات وخدمة عملاء", "a sales and customer service professional"], ["موارد بشرية", "an HR specialist"], ["تقنية معلومات", "an IT specialist"], ["سكرتارية وأعمال إدارية", "an administrative assistant"]];
const IH_YEARS = [["سنة واحدة", "one year"], ["سنتان", "two years"], ["3 سنوات", "three years"], ["5 سنوات", "five years"], ["8 سنوات", "eight years"], ["أكثر من 10 سنوات", "more than ten years"]];
const IH_STR = [
  ["الدقة والانتباه للتفاصيل", "attention to detail", "I pay close attention to detail and I check my work before I send it"],
  ["وضوح التواصل", "clear communication", "I explain things clearly, in writing and in person"],
  ["تنظيم الوقت", "time management", "I plan my day so that deadlines are met"],
  ["حل المشكلات", "problem solving", "when something goes wrong, I look for the cause and a practical fix"],
  ["العمل ضمن فريق", "teamwork", "I work well with colleagues and share information early"],
  ["الالتزام والاعتماد عليّ", "reliability", "people can count on me to do what I said I would do"],
  ["العمل تحت الضغط", "working under pressure", "I stay calm when the workload gets heavy"],
  ["سرعة التعلّم", "learning quickly", "I learn new systems and tasks quickly"],
  ["الاهتمام بالعميل", "customer focus", "I listen to the customer first and then look for the right solution"],
  ["التنظيم والترتيب", "organisation", "I keep my files and tasks organised"],
];

export function introHelperHtml() {
  const opt = (arr, i, sel) => arr.map((r, k) => `<option value="${k}"${k === sel ? " selected" : ""}>${esc(r[0])}</option>`).join("");
  const field = (id, lab, ph, hint) => `<div class="ih-f"><label for="${id}">${lab}</label><input id="${id}" type="text" dir="ltr" lang="en" autocomplete="off" placeholder="${esc(ph)}"${hint ? ` aria-describedby="${id}-h"` : ""}>${hint ? `<span id="${id}-h" class="ih-h">${hint}</span>` : ""}</div>`;
  return `<div class="ih">
<noscript><p class="ih-ns">هذه الأداة تحتاج تفعيل JavaScript في المتصفح. بدونها ما زالت النماذج الثمانية أعلاه كاملة ومترجمة، وبإمكانك نسخ أقربها إلى وظيفتك وتعديلها.</p></noscript>
<form id="ih" hidden>
<div class="ih-grid">
<div class="ih-f"><label for="ih-role">وظيفتك الحالية أو المجال</label><select id="ih-role">${opt(IH_ROLES, 0, 1)}</select></div>
<div class="ih-f"><label for="ih-yrs">سنوات الخبرة</label><select id="ih-yrs">${opt(IH_YEARS, 0, 2)}</select><span class="ih-h">لا تُستخدم لخريج جديد.</span></div>
<div class="ih-f"><label for="ih-s1">نقطة القوة الأولى</label><select id="ih-s1">${opt(IH_STR, 0, 0)}</select></div>
<div class="ih-f"><label for="ih-s2">نقطة القوة الثانية</label><select id="ih-s2">${opt(IH_STR, 0, 2)}</select></div>
${field("ih-job", "الوظيفة التي تتقدم لها (بالإنجليزي)", "Operations Coordinator")}
${field("ih-co", "اسم الجهة (اختياري)", "your company name")}
${field("ih-fld", "تخصصك (للخريج الجديد فقط)", "Business Administration")}
</div>
<button type="submit" class="btn">جهّز تعريفك</button>
<p class="ih-err" role="alert" hidden>اختر نقطتي قوة مختلفتين.</p>
</form>
<div class="em-card ih-out" dir="ltr" lang="en" data-v="0" hidden>
<div class="em-bar"><span class="em-lab">Your draft</span><span class="em-act"><span class="em-ok" role="status" aria-live="polite"></span><button type="button" class="em-copy" hidden dir="rtl" lang="ar" aria-label="نسخ المسودة">نسخ المسودة</button></span></div>
<pre class="em-body" tabindex="0" id="ih-res"></pre>
</div>
</div>
<script>(function(){var f=document.getElementById("ih");if(!f)return;f.hidden=false;
var R=${JSON.stringify(IH_ROLES.map((r) => r[1]))},Y=${JSON.stringify(IH_YEARS.map((r) => r[1]))},S=${JSON.stringify(IH_STR.map((r) => [r[1], r[2]]))};
function v(i){return document.getElementById(i).value.replace(/\\s+/g," ").trim()}
f.addEventListener("submit",function(e){e.preventDefault();var a=+v("ih-s1"),b=+v("ih-s2"),r=+v("ih-role"),er=f.querySelector(".ih-err");
if(a===b){er.hidden=false;return}er.hidden=true;
var job=v("ih-job")||"[job title]",co=v("ih-co"),at=co?" at "+co:"",c1=S[a][1];
var st="My main strengths are "+S[a][0]+" and "+S[b][0]+". "+c1.charAt(0).toUpperCase()+c1.slice(1)+", and "+S[b][1]+".";
var t="Hello, my name is [Your name]. "+(r===0?"I recently graduated with a degree in "+(v("ih-fld")||"[your major]")+", and I'm now looking for my first full-time role. [Add one real project, training period or achievement from your studies.] ":"I'm "+R[r]+" with "+Y[+v("ih-yrs")]+" of experience. [Add one real responsibility or achievement from your current or last job.] ")+st+" I'm applying for the "+job+" position"+at+" because "+(r===0?"it matches what I studied and I want to start building my career in this field.":"it's a natural next step for me, and I believe my experience fits what you're looking for.")+" Thank you for the opportunity to introduce myself.";
var o=document.getElementById("ih-res");o.textContent=t;o.closest(".ih-out").hidden=false;o.focus()})})();</script>`;
}

export function introHelperMd() {
  return "«جهّز تعريفك»: أداة تفاعلية في الصفحة تركّب مسودة تعريف بالإنجليزي من قوالب جمل جاهزة بعد اختيار الوظيفة وسنوات الخبرة ونقطتي قوة والوظيفة المستهدفة. تعمل في متصفحك فقط، بلا ذكاء اصطناعي وبلا تخزين أي بيانات.";
}

/** CTA box of the self-introduction page (same .cbx box as the email pages). */
export function introCtaHtml(page) {
  const s = encodeURIComponent(page.slug.replace("/", "-"));
  return `<aside class="cbx cbx--em" aria-label="التدريب على المقابلة بالإنجليزي"><p class="cbx-h">تعريفك المكتوب جاهز، فتدرّب على قوله بصوتك</p><p class="cbx-p">في أكاديمية طلاقة مدرّبون ومدرّبات سعوديون يدرّبونك على مقابلات العمل بالإنجليزي، ويشرحون لك بالعربي أولاً، فتدخل المقابلة وأنت قلتها بصوت مرتفع أكثر من مرة.</p><div class="cbx-row"><a class="btn" href="/level-test?src=${s}" data-cta="intro_level_test">اختبر مستواك مجاناً</a><a class="btn btn--ghost" href="/english-course-online?src=${s}" data-cta="intro_course">دورة طلاقة أونلاين</a></div><p class="cbx-sub"><a href="/guide/english-for-job-interviews" data-cta="intro_interview_guide">أسئلة المقابلة الأخرى وإجاباتها</a></p></aside>`;
}

export const introCss = `
.ih{margin-top:14px}
.ih-ns{padding:12px 16px;border:1px solid var(--line-2);border-radius:14px;background:var(--panel);color:var(--text-2)}
.ih-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.ih-f{display:flex;flex-direction:column;gap:6px}
.ih-f label{font-weight:600;color:var(--cream);font-size:16px}
.ih-f select,.ih-f input{min-height:48px;padding:10px 14px;border:1px solid var(--line-2);border-radius:14px;background:var(--panel);color:var(--text);font:inherit;font-size:16px}
.ih-f select:focus-visible,.ih-f input:focus-visible{outline:2px solid var(--sky);outline-offset:2px}
.ih-h{font-size:14px;color:var(--text-3)}
.ih form .btn{margin-top:16px;border:0;cursor:pointer;font:inherit;font-weight:700}
.ih-err{margin-top:10px;color:var(--gold)}
.ih-out{margin-top:18px}
@media (max-width:560px){.ih-grid{grid-template-columns:1fr}}
`;

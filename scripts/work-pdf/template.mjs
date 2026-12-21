/**
 * The HTML of one field's PDF: a cover with the contents, then terms, phrases, mistakes and the dialogue, from the same
 * data the web page prints (src/content/work-english/<slug>.js). Flat colours only; words are never cut here.
 */
import { termCount } from "../../src/content/workEnglish.js";

export const SITE = "https://fluentia.academy";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isArabic = (c) => /[\u0600-\u06FF]/.test(c);
/** Latin runs inside Arabic text are isolated, so brackets and full stops stay where they belong. */
const ar = (s) => esc(s).replace(/[A-Za-z\u0250-\u02FF][A-Za-z\u0250-\u02FF0-9&+'’./ -]*[A-Za-z\u0250-\u02FF0-9+]|[A-Za-z]/g, (m) => `<bdi dir="ltr">${m}</bdi>`);
const en = (s) => `<span class="en" dir="${isArabic(String(s)[0] || "") ? "rtl" : "ltr"}" lang="en">${esc(s)}</span>`;

/** 1 مصطلح · 2 مصطلحان · 3–10 مصطلحات · 11+ مصطلحاً */
const count = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`);
/** A «common mistake» line: English, or (a pronunciation note) an Arabic sentence that happens to start in English. */
const said = (s) =>
  isArabic(s.replace(/\([^()]*\)\s*$/, ""))
    ? `<span class="en" dir="rtl">${ar(s)}</span>`
    : `<span class="en" dir="ltr" lang="en">${esc(s)}</span>`;
const terms = (n) => count(n, "مصطلح واحد", "مصطلحان", "مصطلحات", "مصطلحاً");

export function renderPdfHtml(page, { css, mark }) {
  const n = termCount(page);
  const url = `${SITE}/work-english/${page.slug}`;
  const parts = [
    ...page.groups.map((g, i) => ({ id: `g${i}`, title: g.title, note: terms(g.terms.length) })),
    { id: "phrases", title: "جمل جاهزة للعمل", note: count(page.phrases.length, "جملة واحدة", "جملتان", "جمل", "جملة") },
    { id: "mistakes", title: "أخطاء شائعة", note: count(page.mistakes.length, "خطأ واحد", "خطآن", "أخطاء", "خطأ") },
    ...(page.dialogue ? [{ id: "dialogue", title: "حوار من العمل", note: page.dialogue.title }] : []),
  ];

  const term = (t) => `<li class="term">
      <div class="row head"><p class="a">${ar(t.ar)}</p><p class="e">${en(t.en)}</p></div>
      ${t.ex ? `<div class="row ex"><p class="a">${ar(t.exAr || "")}</p><p class="e">${en(t.ex)}</p></div>` : ""}
    </li>`;
  const phrase = (p) => `<li class="term">
      <div class="row head"><p class="a">${ar(p.ar)}</p><p class="e">${en(p.en)}</p></div>
      ${p.when ? `<p class="when">${ar(p.when)}</p>` : ""}
    </li>`;
  const mistake = (m) => `<li class="mistake">
      <div class="pair"><p class="bad"><b>خطأ</b>${said(m.wrong)}</p>
      <p class="good"><b>الصحيح</b>${said(m.right)}</p></div>
      <p class="why">${ar(m.why)}</p>
    </li>`;
  const line = (l) => `<li class="line">
      <p class="who" dir="ltr" lang="en">${esc(l.who)}</p>
      <div class="row head"><p class="a">${ar(l.ar)}</p><p class="e">${en(l.en)}</p></div>
    </li>`;

  /* A heading is never alone at the foot of a page: it is held together with the first items of its list. The last
     section also holds its last items together with `tail` (the closing box), so that box never gets a page to itself. */
  const section = (id, title, note, items, render, cls, lead = "", keep = 2, tail = "") => {
    const first = items.slice(0, keep);
    const rest = items.slice(keep);
    const held = tail ? rest.splice(Math.max(rest.length - 2, 0)) : [];
    const list = (some, more = "") => (some.length ? `<ul class="list${more}">${some.map(render).join("")}</ul>` : "");
    return `<section class="sec ${cls}" id="${id}">
    <div class="keep">
      <header class="sec-head"><h2>${ar(title)}</h2>${note ? `<p>${ar(note)}</p>` : ""}</header>
      ${lead}${list(first)}
    </div>
    ${list(rest, " rest")}
    ${tail ? `<div class="keep">${list(held, " rest")}${tail}</div>` : ""}
  </section>`;
  };
  const end = `<aside class="end">
    <h2>القائمة تُحفظ… والطلاقة تُبنى بالاستخدام</h2>
    <p>في صفحة المجال نموذج وحدة على نص من العمل، بالتصحيح بالعربية وبدون حساب. ولمعرفة المستوى: اختبار تحديد المستوى المجاني.</p>
    <p class="links"><a href="${url}" dir="ltr">fluentia.academy/work-english/${page.slug}</a><a href="${SITE}/level-test" dir="ltr">fluentia.academy/level-test</a></p>
  </aside>`;

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>${esc(page.title)} | أكاديمية طلاقة</title>
<style>${css}
@page {
  @top-right { content: "أكاديمية طلاقة · ${page.field}"; }
  @top-left { content: "fluentia.academy"; }
  @bottom-right { content: "مصطلحات ${page.field} بالإنجليزي"; }
}
</style>
</head>
<body>
<div class="cover">
  <div class="top">
    <div class="brand">${mark}<p><b>طلاقة</b><span dir="ltr" lang="en">Fluentia Academy</span></p></div>
    <p class="series">الإنجليزي للعمل</p>
    <h1>${ar(page.h1)}</h1>
    <ul class="facts">
      <li><b>${n}</b><span>مصطلحاً مع مثال</span></li>
      <li><b>${page.phrases.length}</b><span>جملة جاهزة</span></li>
      <li><b>${page.mistakes.length}</b><span>أخطاء شائعة</span></li>
    </ul>
  </div>
  <div class="contents">
    <h2>في هذه القائمة</h2>
    <ol>${parts.map((p) => `<li><a href="#${p.id}"><b>${ar(p.title)}</b><span>${ar(p.note)}</span></a></li>`).join("")}</ol>
  </div>
  <p class="cover-foot"><span>آخر تحديث <bdi dir="ltr">${page.dateModified}</bdi></span><a href="${url}" dir="ltr">fluentia.academy/work-english/${page.slug}</a></p>
</div>

<main>
  <div class="about">${page.intro.map((p) => `<p>${ar(p)}</p>`).join("")}</div>
  ${page.groups.map((g, i) => section(`g${i}`, g.title, terms(g.terms.length), g.terms, term, "terms")).join("\n")}
  ${section("phrases", "جمل جاهزة للعمل", `عبارات تُقال كما هي في مواقف ${page.field} اليومية`, page.phrases, phrase, "terms")}
  ${section("mistakes", "أخطاء شائعة عند المتحدثين بالعربية", "", page.mistakes, mistake, "mistakes", "", 1, page.dialogue ? "" : end)}
  ${page.dialogue ? section("dialogue", page.dialogue.title, "", page.dialogue.lines, line, "dialogue", page.dialogue.context ? `<p class="ctx">${ar(page.dialogue.context)}</p>` : "", 2, end) : ""}
</main>
</body>
</html>`;
}

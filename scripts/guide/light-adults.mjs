/**
 * /adults on the light system (frontmatter `layout: landing`). The main landing page for adults, reached from the homepage hero.
 * Order: hero · who it is for · three steps · what you get · packages · stories · the long guide · FAQ · CTA.
 * The guide text, the comparison table and the FAQ are the page's own markdown; the short blocks above them only restate
 * facts the page and docs/seo/FACTS.md already publish. Classes: il-ad-* (see il.css).
 */
import * as IL from "../../src/inner-light/components.js";
import { esc } from "../../src/inner-light/shell.js";
import { PRICES, fmt } from "../../src/content/prices.js";
import { STORIES, storyPath, durationLabel } from "../../src/data/stories.js";
import { TESTIMONIALS } from "../../src/pages/preview-light/sections/testimonials.js";

/** A phone holding a real platform screenshot (public/next/shot-*.webp, 1170×2532). */
const phone = (name, alt, extra = "", load = 'loading="lazy"') =>
  `<span class="il-ad-phone${extra}"><img src="/next/${name}.webp" alt="${esc(alt)}" width="1170" height="2532" ${load} decoding="async"></span>`;
const seats = () => `<span class="il-ad-seats" aria-hidden="true">${"<i></i>".repeat(7)}</span>`;

export function adultsMain({ page, crumbHtml, eyebrow, updatedHtml, leadHtml, actionsHtml, tocItems, guideHtml, pkgHead, packagesHtml, compareHtml, faqHead, faqHtml, ctaHtml, relatedHtml }) {
  // «تعلم …: من الصفر …» — same H1 text, the second half set smaller on its own line
  const at = page.h1.indexOf(":");
  const h1 = at < 0 ? esc(page.h1) : `<span class="il-ad-h1-a">${esc(page.h1.slice(0, at + 1))}</span> <span class="il-ad-h1-b">${esc(page.h1.slice(at + 1).trim())}</span>`;

  const hero = `<div class="il-ad-top">
  <div class="il-wrap">
    <nav class="il-crumbs" aria-label="مسار التنقل">${crumbHtml}</nav>
    <header class="il-ad-hero">
      <div class="il-ad-copy">
        <h1 class="il-h1 il-ad-h1">${h1}</h1>
        <p class="il-lead il-ad-sub">حصص مباشرة أونلاين مع مدربين ومدربات سعوديين، بعد دوامك.</p>
        <div class="il-actions il-ad-actions">${actionsHtml}</div>
        <p class="il-meta il-ad-meta"><span>${eyebrow}</span> <span>${updatedHtml}</span></p>
      </div>
      <div class="il-ad-stage">
        <span class="il-ad-motif" aria-hidden="true"></span>
        <p class="il-ad-cap">مثال من المنصة: خطة اليوم</p>
        ${phone("shot-plan", "شاشة خطة اليوم في منصة طلاقة: القواعد والقراءة والاستماع والمحادثة ووقت كل واحدة", " il-ad-phone--hero", 'fetchpriority="high"')}
        <div class="il-ad-word" aria-hidden="true">
          <p class="il-ad-word-k">من المفردات</p>
          <p class="il-ad-word-w" lang="en" dir="ltr">identifiable</p>
          <p class="il-ad-word-m">قابل للتعرّف على صاحبه</p>
        </div>
        <div class="il-ad-ticket">
          <p class="il-ad-ticket-k">حصة القروب</p>
          <p class="il-ad-ticket-v">بعد 8 مساءً</p>
          <p class="il-ad-ticket-s">مباشرة على <bdi>Google Meet</bdi></p>
          <p class="il-ad-ticket-n">${seats()}<span>لين 7 طلاب</span></p>
        </div>
      </div>
    </header>
    <dl class="il-ad-facts">
      <div><dt>تبدأ الباقات من</dt><dd><b>${fmt(PRICES.asas)}</b> <span>ر.س شهرياً</span></dd></div>
      <div><dt>طلاب كحد أقصى في المجموعة</dt><dd><b>7</b></dd></div>
      <div><dt>وحدة على المنصّة بين الحصص</dt><dd><b>72</b></dd></div>
      <div><dt>حصص المجموعات بعد الساعة</dt><dd><b>8</b> <span>مساءً</span></dd></div>
    </dl>
  </div>
</div>`;

  const trust = `<div class="il-wrap il-ad-trust">${IL.logoStrip({ center: true })}</div>`;

  // ── 1. who it is for ──
  const who = IL.section(`${IL.sectionHead({ id: "who", title: "لمن هذي الحصص؟", lead: "حصص موجّهة للكبار." })}
<div class="il-ad-who">
  <div class="il-ad-emp il-navy">
    <h3 class="il-h3">الموظفين والموظفات</h3>
    <p>دوامك ما يتغيّر. حصص المجموعات بعد الساعة 8 مساءً، وبينها تتمرّن من جوالك في الوقت اللي يناسبك.</p>
    <p class="il-ad-day" aria-hidden="true"><span class="il-ad-day-a">دوامك</span><span class="il-ad-day-b">8 م · حصتك</span></p>
    <p class="il-ad-emp-l"><a href="/emails">تحتاج إيميل بالإنجليزي اليوم؟ نماذج جاهزة</a></p>
  </div>
  <div class="il-ad-who-row">
    <h3 class="il-h3">طلاب وطالبات الجامعة</h3>
    <p>مجموعة صغيرة تتكلم فيها، وتسكين على مستواك. وتحضير <bdi>IELTS</bdi> داخل سعر التدريب الفردي.</p>
  </div>
  <div class="il-ad-who-row">
    <h3 class="il-h3">أصحاب الأعمال</h3>
    <p>جدولك يتغيّر؟ في التدريب الفردي تتفق على المواعيد حسب وقتك.</p>
  </div>
</div>`, { labelledby: "who" });

  // ── 2. three steps (a real sequence, so numbered) ──
  const how = IL.section(`${IL.sectionHead({ id: "how", title: "كيف تبدأ؟", lead: "ثلاث خطوات." })}
<ol class="il-ad-steps">
  <li>
    <span class="il-ad-n" aria-hidden="true">1</span>
    <h3 class="il-h3">اختبر مستواك</h3>
    <p>مجاني، قرابة 15 دقيقة، ويحدد نقطة بدايتك.</p>
    <p class="il-ad-levels" aria-label="المستويات من Pre-A1 إلى C1"><span><bdi>Pre-A1</bdi></span><span><bdi>A1</bdi></span><span><bdi>A2</bdi></span><span><bdi>B1</bdi></span><span><bdi>B2</bdi></span><span><bdi>C1</bdi></span></p>
  </li>
  <li>
    <span class="il-ad-n" aria-hidden="true">2</span>
    <h3 class="il-h3">اختر باقتك</h3>
    <p>تدفع مباشرة. اشتراك شهري بلا التزام طويل.</p>
    <p class="il-ad-from">من <b>${fmt(PRICES.asas)}</b> ر.س شهرياً</p>
  </li>
  <li>
    <span class="il-ad-n" aria-hidden="true">3</span>
    <h3 class="il-h3">احضر وتمرّن</h3>
    <p>حصص مباشرة مع مدربك، وبين الحصص تمارين على المنصّة.</p>
    <p class="il-ad-from"><bdi>Google Meet</bdi> + المنصّة</p>
  </li>
</ol>`, { tone: "surface", labelledby: "how" });

  // ── 3. what you get ──
  const shot = (name, alt, t, d) => `<li>${phone(name, alt)}<p class="il-ad-shot-t">${t}</p><p class="il-ad-shot-d">${d}</p></li>`;
  const get = IL.section(`${IL.sectionHead({ id: "get", title: "وش تحصل عليه؟", lead: "حصص مع مدرب، ومنصّة بينها." })}
<ul class="il-ad-shots" tabindex="0" aria-label="شاشات من المنصة">
  ${shot("shot-curriculum", "شاشة المنهج: رحلة المستوى B1 ونسبة التقدّم", "منهج 72 وحدة", "من <bdi>Pre-A1</bdi> إلى <bdi>C1</bdi>، تشوف فيه وين وصلت.")}
  ${shot("shot-vocab", "شاشة المفردات: بطاقة كلمة مع معناها ومثال", "المفردات", "كلمات الوحدة بمعناها ونطقها، ومراجعة متباعدة.")}
  ${shot("shot-recordings", "شاشة تسجيلات الحصص داخل الوحدة", "تسجيل الحصة", "فاتك شي؟ ترجع للتسجيل داخل الوحدة.")}
</ul>
<ul class="il-ad-gets">
  <li><h3 class="il-h3">مدربين ومدربات سعوديين</h3><p>يشرحون بالعربي وقت ما تحتاج، ثم ترجع تتكلم بالإنجليزي.</p></li>
  <li><h3 class="il-h3">قروب لين 7 طلاب</h3><p>كل واحد يتكلم، وكل واحد يتصحّح.</p></li>
  <li><h3 class="il-h3">حصص مسائية بعد الدوام</h3><p>حصص المجموعات بعد الساعة 8 مساءً.</p></li>
  <li><h3 class="il-h3">ممارسة بالإنجليزي فقط</h3><p>في باقات التدريب الفردي: جلسات ممارسة مع مرشدين أكاديميين.</p></li>
</ul>`, { labelledby: "get" });

  // ── 4. packages: the shared cards once, then the page's own comparison ──
  const pk = IL.section(`<div class="il-sec-head"><h2 class="il-h2" id="${pkgHead.id}">${pkgHead.html}</h2></div>${packagesHtml}<div class="il-prose il-ad-compare">${compareHtml}</div>`, { tone: "sunken", labelledby: pkgHead.id });

  // ── 5. stories (real ones only: content/stories and the homepage testimonials) ──
  const s = STORIES[0];
  const video = s ? `<article class="il-ad-story">
    <a class="il-ad-story-v" href="${storyPath(s)}" aria-label="شاهد قصة ${esc(s.name)} (${esc(durationLabel(s.duration))})"><img src="${s.poster}" alt="" width="1080" height="1920" loading="lazy" decoding="async"><span class="il-ad-play" aria-hidden="true"></span></a>
    <div class="il-ad-story-t">
      <h3 class="il-h3">«${esc(s.headline)}»</h3>
      <p class="il-ad-story-q">${esc(s.excerpt)}</p>
      <p class="il-ad-who-l"><b>${esc(s.name)}</b> ${esc(s.job || s.kindLabel)} · ${esc(s.packageLabel)}</p>
      <p><a class="il-ad-link" href="${storyPath(s)}">شاهد واقرأ القصة</a></p>
    </div>
  </article>` : "";
  const quotes = TESTIMONIALS.filter((t) => ["الهنوف", "لمى"].includes(t.name))
    .map((t) => `<figure class="il-ad-q"><blockquote><p>${esc(t.quote)}</p></blockquote><figcaption><b>${esc(t.name)}</b> <bdi>${esc(t.context)}</bdi></figcaption></figure>`).join("");
  const stories = IL.section(`${IL.sectionHead({ id: "stories", title: "من طلابنا", leadHtml: `<a class="il-ad-link" href="/stories">كل القصص</a>` })}<div class="il-ad-stories">${video}<div class="il-ad-quotes">${quotes}</div></div>`, { tone: "surface", labelledby: "stories" });

  // ── the long guide: the page's own text, with its contents list beside it ──
  const toc = `<nav class="il-jump il-ad-toc" aria-labelledby="toc-h" data-il-toc><h2 id="toc-h">في هذه الصفحة</h2><ol>${tocItems.map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join("")}</ol></nav>`;
  const guide = `<div class="il-wrap il-ad-guide">
  ${toc}
  <div class="il-prose il-ad-prose" data-il-read>
    <div class="il-summary"><p class="il-summary-h">باختصار</p>${leadHtml}</div>
${guideHtml}
  </div>
</div>`;

  const faq = IL.section(`<div class="il-sec-head"><h2 class="il-h2" id="${faqHead.id}">${faqHead.html}</h2></div>${faqHtml}`, { tone: "sunken", labelledby: faqHead.id, width: "read" });

  return `${hero}
${trust}
${who}
${how}
${get}
${pk}
${stories}
${guide}
${faq}
<div class="il-wrap il-guide-end il-ad-end">
  ${ctaHtml}
  ${relatedHtml}
</div>`.replace(/(<(?:p|td)[^>]*>(?:(?!<\/(?:p|td)>)[^<])*?)Pre-A1/g, '$1<bdi class="il-nw">Pre-A1</bdi>');
}

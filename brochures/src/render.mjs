// HTML template for one package brochure. Pure function: data in, HTML out.
// Fonts and the logo are inlined by build.mjs so the HTML is self-contained.

const ICONS = {
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c0-3.1 2.5-5.3 5.5-5.3s5.5 2.2 5.5 5.3"/><circle cx="17" cy="9" r="2.5"/><path d="M15.8 13.9c2.6.2 4.7 2.2 4.7 4.9"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.7 3.1-6.3 7-6.3s7 2.6 7 6.3"/>',
  layers: '<path d="M12 3.5 3 8l9 4.5L21 8z"/><path d="m3 12.2 9 4.5 9-4.5"/><path d="m3 16.4 9 4.5 9-4.5"/>',
  check: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="m8 12.3 2.7 2.7L16.2 9.5"/>',
  device: '<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.4"/><path d="M10.5 17.8h3"/>',
  chat: '<path d="M4 5.5h16v10.2H10l-4.6 3.8v-3.8H4z"/><path d="M8 9.5h8M8 12.3h5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.6h17M8 3v4M16 3v4"/><path d="m9.2 14.6 2 2 3.8-3.9"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.3V12l3.3 2.2"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.6 8.4-2 5.2-5.2 2 2-5.2z"/>',
  award: '<circle cx="12" cy="9" r="5.5"/><path d="m8.8 13.4-1.6 7.1L12 18l4.8 2.5-1.6-7.1"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
  map: '<path d="M3.5 6.2 9 4l6 2.3 5.5-2.2v13.7L15 20l-6-2.3-5.5 2.2z"/><path d="M9 4v13.7M15 6.3V20"/>',
  book: '<path d="M4 5.2c2.9-.9 5.6-.6 8 1.1v13.2c-2.4-1.7-5.1-2-8-1.1z"/><path d="M20 5.2c-2.9-.9-5.6-.6-8 1.1v13.2c2.4-1.7 5.1-2 8-1.1z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.2a6.5 6.5 0 0 0 13 0M12 17.8V21"/>',
  pen: '<path d="M4 20l1-4.6L15.6 4.8a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L8.6 19z"/><path d="m13.8 6.6 3.6 3.6"/>',
  cards: '<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M7.5 3.8H19a2 2 0 0 1 2 2v11.4"/>',
  play: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m10 9 5 3-5 3z"/>',
  bolt: '<path d="M13.2 3 5.5 13.4h6L10.8 21l7.7-10.4h-6z"/>',
  trophy: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5h-5z"/>',
};

const icon = (name) =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ""}</svg>`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Text with \n → <br>, and Latin runs (IELTS, URLs) isolated LTR so they never re-order the line.
const txt = (s) =>
  esc(s)
    .replace(/([A-Za-z][A-Za-z.\-]*[A-Za-z])/g, '<bdi class="lat" dir="ltr">$1</bdi>')
    .replace(/\n/g, "<br>");
const pad2 = (n) => String(n).padStart(2, "0");

function header(p, n, mark) {
  return `
  <header class="hd">
    <div class="lockup">${mark}<span class="lockup-word">طلاقة</span></div>
    <div class="hd-meta"><span class="hd-pkg">${esc(p.name.replace(/\n/g, " "))}</span><span class="hd-num">${pad2(n)}</span></div>
  </header>`;
}

function footer() {
  return `
  <footer class="ft">
    <span>أكاديمية طلاقة</span>
    <span class="ft-url" dir="ltr">fluentia.academy</span>
  </footer>`;
}

function sectionTitle(kicker, title, lead) {
  return `
    <div class="st">
      <div class="st-kicker">${esc(kicker)}</div>
      <h2 class="st-title">${txt(title)}</h2>
      ${lead ? `<p class="st-lead">${txt(lead)}</p>` : ""}
    </div>`;
}

function cover(p, mark, markFlat) {
  return `
<section class="page cover">
  <div class="wm">${markFlat}</div>
  <div class="cover-top">
    <span class="tag">${esc(p.kind)}</span>
    <span class="cover-top-note">باقة شهرية</span>
  </div>
  <div class="cover-body">
    <div class="cover-eyebrow eb-${p.nameSize}">باقة</div>
    <h1 class="pkg-name size-${p.nameSize}">${txt(p.name)}</h1>
    <p class="promise">${txt(p.promise)}</p>
    <div class="cover-stats">
      ${p.coverStats
        .map((s) => `<div class="cs"><div class="cs-n">${esc(s.n)}</div><div class="cs-l">${txt(s.label)}</div></div>`)
        .join("")}
    </div>
  </div>
  <div class="cover-band">
    <div class="lockup lockup-lg">${mark}<span class="lockup-word">طلاقة</span></div>
    <div class="band-meta">
      <span>أكاديمية طلاقة</span>
      <span class="ft-url" dir="ltr">fluentia.academy</span>
    </div>
  </div>
</section>`;
}

function paceBlock(pace) {
  const cell = (k) => `<span class="pc pc-${k}"></span>`;
  return `
    <div class="pace">
      <div class="pace-head">
        <div class="pace-title">${esc(pace.title)}</div>
        <div class="pace-note">${txt(pace.note)}</div>
      </div>
      <div class="pace-weeks">
        ${pace.weeks
          .map(
            (w, i) => `<div class="pw"><div class="pw-cells">${w.map(cell).join("")}</div><div class="pw-l">الأسبوع ${i + 1}</div></div>`
          )
          .join("")}
      </div>
      <div class="pace-legend">${pace.legend.map(([k, l]) => `<span>${cell(k)}${esc(l)}</span>`).join("")}</div>
    </div>`;
}

function whoPage(p, n, mark) {
  return `
<section class="page inner">
  ${header(p, n, mark)}
  <main class="body">
    ${sectionTitle("لمن هذه الباقة؟", "لمن صُمّمت\n" + p.name.replace(/\n/g, " ") + "؟", p.who.lead)}
    <ol class="who">
      ${p.who.items
        .map(
          (it, i) => `<li><span class="who-n">${pad2(i + 1)}</span><div><div class="who-t">${txt(it.title)}</div><div class="who-b">${txt(it.body)}</div></div></li>`
        )
        .join("")}
    </ol>
    ${paceBlock(p.pace)}
  </main>
  ${footer()}
</section>`;
}

function expertsBlock(e, cls = "") {
  return `
    <div class="experts ${cls}">
      <div class="ex-title">${esc(e.title)}</div>
      <div class="ex-row">
        <div class="ex-card"><div class="ex-ic">${icon("user")}</div><div class="ex-role">${esc(e.a.role)}</div><div class="ex-b">${txt(e.a.body)}</div></div>
        <div class="ex-mid"><span class="ex-dot"></span><span class="ex-lbl">المتعلّم</span></div>
        <div class="ex-card"><div class="ex-ic">${icon("compass")}</div><div class="ex-role">${esc(e.b.role)}</div><div class="ex-b">${txt(e.b.body)}</div></div>
      </div>
    </div>`;
}

function outcomesBlock(o) {
  return `
    <div class="outcomes">
      <div class="ex-title">${esc(o.title)}</div>
      <div class="oc-row">
        ${o.items.map((x) => `<div class="oc"><div class="oc-n" dir="ltr">${esc(x.n)}</div><div class="oc-l">${txt(x.label)}</div></div>`).join("")}
      </div>
    </div>`;
}

function monthPage(p, n, mark) {
  const m = p.month;
  const experts = m.experts ? expertsBlock(m.experts) : "";
  return `
<section class="page inner">
  ${header(p, n, mark)}
  <main class="body">
    ${sectionTitle("كل شهر", "ماذا يشمل\nاشتراكك كل شهر؟", m.lead)}
    <div class="nums${m.experts ? "" : " nums-2"}">
      ${m.numbers.map((x) => `<div class="num"><div class="num-n">${esc(x.n)}</div><div class="num-l">${txt(x.label)}</div></div>`).join("")}
    </div>
    ${experts}
    ${m.experts ? "" : `<div class="inc-head">ويشمل الاشتراك أيضاً</div>`}
    <ul class="inc${m.experts ? " inc-tight" : ""}">
      ${m.included
        .map((x) => `<li><span class="inc-ic">${icon(x.icon)}</span><div><div class="inc-t">${txt(x.title)}</div><div class="inc-b">${txt(x.body)}</div></div></li>`)
        .join("")}
    </ul>
  </main>
  ${footer()}
</section>`;
}

function journeyBlock(j) {
  return `
    <ol class="tl">
      ${j.steps
        .map(
          (s, i) => `<li><span class="tl-node">${i + 1}</span><div class="tl-text"><div class="tl-t">${txt(s.title)}</div><div class="tl-b">${txt(s.body)}</div></div></li>`
        )
        .join("")}
    </ol>`;
}

function platformGrid(items, compact) {
  return `
    <ul class="pf${compact ? " pf-compact" : ""}">
      ${items
        .map((x) => `<li><span class="pf-ic">${icon(x.icon)}</span><div class="pf-t">${txt(x.title)}</div><div class="pf-b">${txt(x.body)}</div></li>`)
        .join("")}
    </ul>`;
}

function journeyPage(p, n, mark) {
  // Group packages fold the platform onto this page (4–5 pages total).
  const pf = p.platform.compact
    ? `
    <div class="sub">
      <div class="sub-head"><h3 class="sub-title">المنصة معك كل يوم</h3><p class="sub-lead">${txt(p.platform.lead)}</p></div>
      ${platformGrid(p.platform.items, true)}
    </div>`
    : "";
  return `
<section class="page inner${p.platform.compact ? " journey-compact" : ""}">
  ${header(p, n, mark)}
  <main class="body">
    ${sectionTitle("رحلتك", "كيف تسير رحلتك", p.journey.lead)}
    ${journeyBlock(p.journey)}
    ${p.journey.people ? expertsBlock(p.journey.people, "ex-foot") : ""}
    ${p.journey.outcomes ? outcomesBlock(p.journey.outcomes) : ""}
    ${pf}
  </main>
  ${footer()}
</section>`;
}

function platformPage(p, n, mark) {
  return `
<section class="page inner">
  ${header(p, n, mark)}
  <main class="body">
    ${sectionTitle("بين الحصص", "المنصة معك كل يوم", p.platform.lead)}
    ${platformGrid(p.platform.items, false)}
    <div class="app-strip">
      <span class="app-ic">${icon("device")}</span>
      <span>على الويب وتطبيق الجوال، بحساب واحد طوال شهر الاشتراك.</span>
    </div>
  </main>
  ${footer()}
</section>`;
}

function closingPage(p, mark, markFlat) {
  const c = p.closing;
  return `
<section class="page closing">
  <div class="wm wm-close">${markFlat}</div>
  <div class="cl-top"></div>
  <div class="cl-body">
    <p class="cl-line">${txt(c.line)}</p>
    <div class="cl-facts">
      <div class="cl-fact"><span class="cl-fact-k">المقاعد محدودة</span><span class="cl-fact-v">${txt(c.seats)}</span></div>
      <div class="cl-fact"><span class="cl-fact-k">اشتراك شهري</span><span class="cl-fact-v">${txt(c.monthly)}</span></div>
      ${c.next ? `<div class="cl-fact"><span class="cl-fact-k">الخطوة التالية</span><span class="cl-fact-v">${txt(c.next.replace(/^الخطوة التالية:\s*/, ""))}</span></div>` : ""}
    </div>
  </div>
  <div class="cl-cta">
    <div class="cta-k">للتواصل وحجز مقعدك</div>
    <div class="cta-url" dir="ltr">fluentia.academy</div>
    <div class="cta-row">
      <div class="lockup lockup-lg">${mark}<span class="lockup-word">طلاقة</span></div>
      <div class="cta-sub">أكاديمية طلاقة · باقة ${esc(p.name.replace(/\n/g, " "))}</div>
    </div>
  </div>
</section>`;
}

export function renderBrochure(p, { css, fontCss, mark, markFlat }) {
  const pages = [cover(p, mark, markFlat), whoPage(p, 2, mark), monthPage(p, 3, mark), journeyPage(p, 4, mark)];
  if (!p.platform.compact) pages.push(platformPage(p, 5, mark));
  pages.push(closingPage(p, mark, markFlat));
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>${esc(p.name.replace(/\n/g, " "))} · أكاديمية طلاقة</title>
<style>
${fontCss}
${css}
</style>
</head>
<body class="t-${p.theme}">
${pages.join("\n")}
</body>
</html>`;
}

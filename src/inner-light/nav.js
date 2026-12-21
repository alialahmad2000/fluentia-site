/**
 * inner-light — in-page navigation for long pages (Round 2, N15). One vanilla module for both systems.
 *
 * It reads the page's own contents list (`<nav data-il-toc>`, plain links that work without JavaScript) and adds:
 *   · scroll-spy: `aria-current="true"` on the link of the section being read (the desktop rail highlights it);
 *   · a bar under the site header with the current section's name, «القسم 3 من 11», and a «الأقسام» button.
 *     It slides in once the contents list has scrolled away, and out again after the article. It overlays the page,
 *     so nothing moves (its height is already in `--il-anchor`, see `.il-nav-on` in il.css);
 *   · a sheet with every section (Esc, focus trap, focus returned, the phone's back gesture closes it);
 *   · a reading-progress line.
 * No scroll-jacking: jumps are ordinary #anchors.
 *
 * React: <InPageNav> calls enhanceNav(nav) in an effect and runs the returned cleanup.
 * Static: menu-static.js calls enhanceAllNavs().
 *
 * Attributes on the nav: data-bar="phone" (default: the bar shows below 1080px, where there is no rail) or "all";
 * data-progress="off" when the page has its own progress line. `[data-il-read]` marks what counts as the article
 * (progress runs over it); default <main>.
 */
import { lockScroll, unlockScroll, popOverlayEntry } from "../lib/scrollLock.js";

const KEY = "ilnav";
const DUR = 320;
const WIDE = "(min-width: 1080px)"; // the rail's breakpoint in il.css
const TEXT = {
  ar: { btn: "الأقسام", title: "أقسام الصفحة", close: "إغلاق", top: "إلى أعلى الصفحة", now: "القسم الحالي", of: (a, b) => `القسم ${a} من ${b}` },
  en: { btn: "Sections", title: "On this page", close: "Close", top: "Back to top", now: "Current section", of: (a, b) => `Section ${a} of ${b}` },
};
const LIST_ICON = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 5.5h14M3 10h14M3 14.5h14"/></svg>';

const make = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
};
const mq = (q) => (window.matchMedia ? window.matchMedia(q) : { matches: false });

export function enhanceNav(nav) {
  if (!nav || nav.__ilnav) return () => {};
  const byId = (a) => document.getElementById(decodeURIComponent((a.getAttribute("href") || "").slice(1)));
  const items = [...nav.querySelectorAll('a[href^="#"]')]
    .map((a) => ({ a, el: byId(a), sub: !!a.closest("li li") }))
    .filter((x) => x.el);
  if (items.length < 2) return () => {};
  nav.__ilnav = true;

  const root = nav.closest(".il") || document.body;
  const read = document.querySelector("[data-il-read]") || nav.closest("main") || root;
  // tocAfter pages split the article in two [data-il-read] blocks around the contents box: progress runs first → last
  const reads = [...document.querySelectorAll("[data-il-read]")];
  const readRect = () => { const a = read.getBoundingClientRect(); if (reads.length < 2) return a; const z = reads[reads.length - 1].getBoundingClientRect(); return { top: a.top, bottom: z.bottom, height: z.bottom - a.top }; };
  const header = root.querySelector("[data-il-header]");
  const t = TEXT[nav.closest('[lang="en"]') ? "en" : "ar"];
  const always = nav.getAttribute("data-bar") === "all";
  const wide = mq(WIDE);
  const tops = items.filter((x) => !x.sub);
  items.forEach((x, i) => { x.top = x.sub ? items.slice(0, i).reverse().find((y) => !y.sub) || x : x; });
  const off = [];
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); off.push(() => el.removeEventListener(ev, fn, opt)); };

  // ── the bar ──
  const bar = make("div", `il-spy${always ? " il-spy--all" : ""}`);
  const btn = make("button", "il-spy-btn", { type: "button", "aria-haspopup": "dialog", "aria-expanded": "false" });
  const now = make("span", "il-spy-now", { dir: "auto" });
  const step = make("span", "il-spy-step");
  const pill = make("span", "il-spy-pill");
  pill.innerHTML = `${LIST_ICON}<span>${t.btn}</span>`;
  const txt = make("span", "il-spy-txt");
  txt.append(step, now);
  btn.append(txt, pill);
  bar.append(btn);
  let line = null;
  if (nav.getAttribute("data-progress") !== "off") {
    const p = make("div", "il-progress", { "aria-hidden": "true" });
    line = make("i");
    p.append(line);
    root.append(p);
    off.push(() => p.remove());
  }
  root.append(bar);
  off.push(() => bar.remove());

  // ── spy + progress, one rAF per frame of scrolling; positions are read live, so late images, fonts and opened answers cannot stale them ──
  let cur = null;
  let shown = false;
  let raf = 0;
  let aimed = null; // the section a link was just aimed at: it wins when the page is too short to bring it to the top
  const headH = () => (header ? header.offsetHeight : 0);
  const mark = (x) => {
    if (x === cur) return;
    cur = x;
    items.forEach((y) => {
      if (y === x) y.a.setAttribute("aria-current", "true");
      else y.a.removeAttribute("aria-current");
    });
    const name = x ? x.a.textContent.trim() : "";
    now.textContent = name;
    step.textContent = x ? t.of(tops.indexOf(x.top) + 1, tops.length) : "";
    btn.setAttribute("aria-label", x ? `${t.btn}. ${t.now}: ${name}` : t.btn);
    // keep the marked line in sight inside a rail that scrolls on its own (never the page)
    if (x && nav.scrollHeight > nav.clientHeight + 2) {
      const r = x.a.getBoundingClientRect();
      const n = nav.getBoundingClientRect();
      if (r.top < n.top + 40 || r.bottom > n.bottom - 40) nav.scrollTop += r.top - n.top - n.height / 3;
    }
  };
  const update = () => {
    raf = 0;
    const vh = window.innerHeight;
    const hh = headH();
    const land = (parseFloat(getComputedStyle(items[0].el).scrollMarginTop) || hh) + 28;
    // two sections side by side share a top: the one a link was aimed at, else the first. The aimed one also gets 90px of
    // slack, for a page that settles (fonts, images) after the jump
    let x = null;
    let xt = -1e9;
    for (const y of items) {
      const yt = y.el.getBoundingClientRect().top;
      if (yt <= (y === aimed ? land + 90 : land) && (yt - xt > 4 || y === aimed)) { x = y; xt = yt; }
    }
    const doc = document.documentElement;
    const end = !document.body.style.top && window.scrollY + vh >= doc.scrollHeight - 2;
    if (end && aimed && aimed.el.getBoundingClientRect().top < vh) x = aimed;
    mark(x);
    const r = readRect();
    if (line) {
      const total = r.height - (vh - hh);
      const v = total > 0 ? Math.min(1, Math.max(0, (hh - r.top) / total)) : 0;
      line.style.transform = `scaleX(${v.toFixed(4)})`;
    }
    const listGone = nav.offsetParent === null || nav.getBoundingClientRect().bottom < hh + 8 || (always && !!x);
    const show = !!x && r.bottom > hh + 120 && (always || (!wide.matches && listGone));
    if (show !== shown) {
      shown = show;
      bar.classList.toggle("is-on", show);
    }
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
  on(window, "scroll", ask, { passive: true });
  on(window, "resize", ask);
  on(window, "load", ask);
  on(window, "hashchange", ask);
  on(document, "toggle", ask, true); // an opened answer moves what is under it
  on(document, "click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) { aimed = items.find((x) => `#${x.el.id}` === a.getAttribute("href")) || null; ask(); }
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ask).catch(() => {});
  aimed = items.find((x) => `#${x.el.id}` === decodeURIComponent(window.location.hash || "")) || null;

  // ── the sheet ──
  let sheet = null;
  let from = null; // what opened it: focus goes back there
  let timer = 0;
  const reduce = () => mq("(prefers-reduced-motion: reduce)").matches;
  const close = ({ then, fromPop = false, focus = true, now: atOnce = false } = {}) => {
    const s = sheet;
    if (!s || s.__closing) return;
    s.__closing = true;
    const done = () => {
      s.remove();
      sheet = null;
      btn.setAttribute("aria-expanded", "false");
      unlockScroll();
      if (focus && from) from.focus({ preventScroll: true });
      if (fromPop) { if (then) then(); }
      else popOverlayEntry(KEY, then);
      ask();
    };
    if (atOnce || reduce()) return done();
    s.classList.remove("is-on");
    timer = window.setTimeout(done, DUR);
  };
  const open = (opener) => {
    if (sheet) return;
    from = opener;
    sheet = make("div", "il-sec");
    const card = make("div", "il-sec-card", { role: "dialog", "aria-modal": "true", "aria-labelledby": "il-sec-h", tabindex: "-1" });
    const head = make("div", "il-sec-top");
    const h = make("p", "il-sec-h", { id: "il-sec-h" });
    h.textContent = t.title;
    const x = make("button", "il-sec-x", { type: "button" });
    x.textContent = t.close;
    head.append(h, x);
    const list = (nav.querySelector("ol") || nav.querySelector("ul") || nav).cloneNode(true);
    list.className = "il-sec-list";
    const topLink = make("a", "il-sec-up", { href: "#il-main" });
    topLink.textContent = t.top;
    const scroll = make("div", "il-sec-scroll");
    scroll.append(list, topLink);
    card.append(head, scroll);
    sheet.append(card);
    root.append(sheet);
    btn.setAttribute("aria-expanded", "true");
    lockScroll();
    window.history.pushState({ ...(window.history.state || {}), [KEY]: 1 }, "");
    const mine = sheet.querySelector('[aria-current="true"]');
    if (mine) scroll.scrollTop = Math.max(0, mine.offsetTop - scroll.clientHeight / 3);
    void sheet.offsetWidth; // start the slide from the closed position
    sheet.classList.add("is-on");
    card.focus({ preventScroll: true });
    sheet.addEventListener("click", (e) => {
      if (e.target === sheet || e.target === x) { close(); return; }
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      const href = a.getAttribute("href");
      // close first; then the browser's own jump, once the history entry is gone and the page scrolls again
      close({ focus: false, then: () => jump(href) });
    });
  };
  const jump = (href) => {
    const a = make("a", "", { href });
    a.hidden = true;
    root.append(a);
    a.click();
    a.remove();
  };
  on(btn, "click", () => open(btn));
  // «الأقسام» in the hero: a plain link to the list without JS, the sheet with it (on wide screens the link just works)
  document.querySelectorAll("[data-il-sections]").forEach((a) => on(a, "click", (e) => {
    if (!always && wide.matches) return;
    e.preventDefault();
    open(a);
  }));
  on(document, "keydown", (e) => {
    if (!sheet) return;
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    const f = [...sheet.querySelectorAll("button, a[href]")];
    const first = f[0];
    const last = f[f.length - 1];
    const at = document.activeElement;
    if (!sheet.contains(at) || at.classList.contains("il-sec-card")) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  });
  on(window, "popstate", () => {
    if (sheet && !(window.history.state && window.history.state[KEY])) close({ fromPop: true });
  });
  const onWide = () => {
    if (wide.matches && sheet && !always) close({ focus: false, now: true });
    ask();
  };
  if (wide.addEventListener) on(wide, "change", onWide);
  else if (wide.addListener) { wide.addListener(onWide); off.push(() => wide.removeListener(onWide)); }

  update();
  return () => {
    window.clearTimeout(timer);
    if (raf) cancelAnimationFrame(raf);
    if (sheet) { sheet.remove(); sheet = null; unlockScroll(); }
    off.forEach((f) => f());
    items.forEach((x) => x.a.removeAttribute("aria-current"));
    nav.__ilnav = false;
  };
}

/** Static pages: one contents list per page. */
export function enhanceAllNavs() {
  document.querySelectorAll("nav[data-il-toc]").forEach((n) => enhanceNav(n));
}

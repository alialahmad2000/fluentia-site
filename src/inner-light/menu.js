/**
 * inner-light — header behaviour, for both systems. The phone menu is a native <details> and already
 * opens and closes without JavaScript; this adds what the homepage menu does: the slide out, Esc,
 * focus kept inside and returned to the button, the page frozen behind it, the phone's back gesture
 * closing it (one history entry), close-then-navigate on a link, the referral code on the WhatsApp row,
 * and the white header once the page scrolls.
 *
 * React: index.jsx calls enhanceHeader(root) in an effect and runs the returned cleanup.
 * Static: scripts/build-guide.mjs bundles this file (esbuild, IIFE) into dist/assets/inner-light-<hash>.js,
 * loaded with `defer`; it enhances every [data-il-header] on the page.
 */
import { lockScroll, unlockScroll, popOverlayEntry } from "../lib/scrollLock.js";

const KEY = "ilmenu";
const DUR = 200;

/** Smooth #jumps, but only after the page has settled (il.css, html[data-il-smooth]). */
function smoothAfterLoad() {
  const set = () => window.setTimeout(() => document.documentElement.setAttribute("data-il-smooth", ""), 600);
  if (document.readyState === "complete") set();
  else window.addEventListener("load", set, { once: true });
}

export function enhanceHeader(header) {
  if (!header || header.__il) return () => {};
  header.__il = true;
  smoothAfterLoad();
  const menu = header.querySelector("[data-il-menu]");
  const summary = menu && menu.querySelector("summary");
  const off = [];
  const on = (el, ev, fn, opt) => {
    el.addEventListener(ev, fn, opt);
    off.push(() => el.removeEventListener(ev, fn, opt));
  };

  // white header once the page has scrolled (the homepage turns solid past its hero)
  const solid = () => header.toggleAttribute("data-solid", window.scrollY > 24);
  solid();
  on(window, "scroll", solid, { passive: true });

  if (!menu || !summary) return () => off.forEach((f) => f());

  let locked = false;
  let timer = 0;
  const reduce = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const focusables = () => [summary, ...menu.querySelectorAll(".il-sheet a[href], .il-sheet button")];

  const opened = () => {
    if (locked) return;
    locked = true;
    header.classList.add("is-open");
    lockScroll();
    window.history.pushState({ ...(window.history.state || {}), [KEY]: 1 }, "");
  };
  const released = () => {
    if (!locked) return;
    locked = false;
    header.classList.remove("is-open");
    unlockScroll();
  };

  /** Slide out, then close. `fromPop`: the back gesture already removed the history entry. */
  const close = ({ then, fromPop = false, focus = true } = {}) => {
    if (!menu.open || menu.classList.contains("is-closing")) return;
    const done = () => {
      menu.classList.remove("is-closing");
      menu.open = false;
      released();
      if (focus) summary.focus({ preventScroll: true });
      if (fromPop) then && then();
      else popOverlayEntry(KEY, then);
    };
    if (reduce()) return done();
    menu.classList.add("is-closing");
    timer = window.setTimeout(done, DUR);
  };

  on(menu, "toggle", () => {
    if (menu.open) opened();
    else released(); // closed without us (no-JS path cannot reach here, but a script or find-in-page can)
  });
  on(summary, "click", (e) => {
    if (menu.open) {
      e.preventDefault();
      close();
    }
  });
  on(document, "keydown", (e) => {
    if (!menu.open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab") return;
    const f = focusables();
    const first = f[0];
    const last = f[f.length - 1];
    if (!menu.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  on(window, "popstate", () => {
    if (menu.open && !(window.history.state && window.history.state[KEY])) close({ fromPop: true });
  });
  // a link in the sheet: close first, navigate once the history entry is gone (as the homepage does)
  on(menu, "click", (e) => {
    const a = e.target.closest && e.target.closest(".il-sheet a[href]");
    if (!a || a.__regGo || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (a.hasAttribute("data-register")) {
      // «سجّل اهتمامك»: close the menu, then let the page's registration opener take the same tap (the sheet opens in place)
      close({ focus: false, then: () => { a.__regGo = true; a.click(); a.__regGo = false; } });
      return;
    }
    const href = a.href;
    close({ focus: false, then: () => window.location.assign(href) });
  });
  // the wide layout has no menu: close it if the window grows past it
  const mq = window.matchMedia ? window.matchMedia("(min-width: 1024px)") : null;
  const onMq = () => mq.matches && menu.open && close({ focus: false });
  if (mq) {
    if (mq.addEventListener) on(mq, "change", onMq);
    else if (mq.addListener) { mq.addListener(onMq); off.push(() => mq.removeListener(onMq)); }
  }

  return () => {
    window.clearTimeout(timer);
    off.forEach((f) => f());
    if (locked) released();
    header.__il = false;
  };
}

/** Static pages: enhance every header once the DOM is there. */
export function enhanceAll() {
  document.querySelectorAll("[data-il-header]").forEach((h) => enhanceHeader(h));
}

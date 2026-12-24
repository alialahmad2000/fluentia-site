// The «راسلنا» button: the only part of the chat that ships with a page. It opens the panel (loaded on demand), keeps
// out of the way of everything fixed or clickable, and asks the server one question per page load — only when this
// browser already has a thread.
import { ENDPOINT, STORE_KEY, load, save } from "./config";

const HIDDEN_ROUTES = /^\/(checkout|start|start-v1|join\/meeting|level-test-v1|(en\/)?careers\/(pledge|invite))(\/|$)/;
// never covered, however big:
const HARD = "input,select,textarea,button,label,summary,[type=submit],[data-register],[data-chat-avoid],.il-btn,[class*=btn],[class*=cta] a,footer a,.fx-footer a,a[data-cta]";
// not covered when the button would hide a quarter of it or its middle (a large link card may pass under a corner):
const SOFT = "a[href],[role=button]";
const WIDE = "(min-width: 760px)"; // the panel's own breakpoint: below it, 16px from the edges; from it, 24px
const PHONE_RAISE = 144; // on a phone, how far the button may rise to find blank space before it shrinks or steps aside
const CSS = `.fc-launch{position:fixed;z-index:9990;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translate(var(--fc-x,0px),calc(-1 * var(--fc-lift,0px)));display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 18px;border:1.5px solid #0F1B2D;border-radius:999px;background:#FFFFFF;color:#0F1B2D;font:600 15px/1 "Readex Pro Variable","Readex Pro",Tajawal,system-ui,-apple-system,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .18s ease}
.fc-launch:hover{background:#F1F3F6}.fc-launch.fc-launch:focus-visible{border-radius:999px;outline:3px solid #F2B544;outline-offset:2px;box-shadow:0 0 0 2px #0F1B2D}
@media ${WIDE}{.fc-launch{bottom:calc(24px + env(safe-area-inset-bottom,0px));gap:10px;height:52px;padding:0 22px;font-size:16px}}
@media ${WIDE} and (max-height:739px){.fc-launch{bottom:calc(16px + env(safe-area-inset-bottom,0px));height:48px}}
.fc-launch.fc-launch[data-compact]{bottom:calc(16px + env(safe-area-inset-bottom,0px));gap:8px;height:48px;padding:0 18px;font-size:15px}
.fc-launch[data-off]{visibility:hidden;opacity:0;pointer-events:none}
@media not all and ${WIDE}{.fc-launch.fc-launch[data-compact]{width:48px;padding:0;justify-content:center;gap:0}.fc-launch[data-compact] span{display:none}}
.fc-launch svg{width:20px;height:20px;flex:none}
.fc-dot{position:absolute;top:-2px;inset-inline-end:2px;width:12px;height:12px;border-radius:50%;background:#F2B544;border:2px solid #0F1B2D}.fc-dot[hidden]{display:none}
@media (prefers-reduced-motion:reduce){.fc-launch{transition:none}}
@media print{.fc-launch{display:none}}`;

export function installChatLauncher(loadPanel) {
  if (typeof document === "undefined" || window.__fcLauncher) return;
  window.__fcLauncher = true;
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "fc-launch";
  btn.setAttribute("data-off", "");
  btn.setAttribute("aria-haspopup", "dialog");
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg><span></span><i class="fc-dot" hidden></i>';
  const label = btn.querySelector("span");
  const dot = btn.querySelector("i");
  document.body.appendChild(btn);

  let open = false, unread = false, en = false, flip = false; // flip: moved to the other side
  const edge = () => (matchMedia(WIDE).matches && !btn.hasAttribute("data-compact") ? 24 : 16);
  const phone = () => !matchMedia(WIDE).matches;
  const paintLabel = () => {
    en = /^\/en(\/|$)/.test(location.pathname);
    const text = en ? "Message us" : "راسلنا";
    btn.dir = en ? "ltr" : "rtl";
    const onRight = en; // the home side; the other one is reached by transform, which is not a layout shift
    btn.style.right = onRight ? `${edge()}px` : "auto";
    btn.style.left = onRight ? "auto" : `${edge()}px`;
    if (label.textContent !== text) label.textContent = text;
    btn.setAttribute("aria-label", unread ? (en ? "Message us, new reply" : "راسلنا، وصلك رد") : text);
  };
  const setDot = (v) => { unread = v; dot.hidden = !v; paintLabel(); };

  function openPanel(trigger, linkToken) {
    open = true;
    place();
    loadPanel().then((panel) => {
      panel.open({
        trigger: trigger || btn,
        linkToken,
        setDot,
        onClose(back) { open = false; place(); (back && back !== btn && back.isConnected ? back : btn).focus({ preventScroll: true }); },
      });
    }).catch(() => {
      open = false;
      place();
      label.textContent = en ? "Could not open. Try again" : "تعذّر الفتح، جرّب مرة ثانية";
      setTimeout(paintLabel, 3000);
    });
  }

  // ---- keeping out of the way ----
  const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  const fixedBox = (el) => {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      const p = getComputedStyle(el).position;
      if (p === "fixed" || p === "sticky") return el;
    }
    return null;
  };
  function blocked() {
    if (open || HIDDEN_ROUTES.test(location.pathname)) return true;
    if (document.querySelector("[data-chat-hide],.rg-layer,.il-menu[open],.il-sec")) return true;
    for (const el of document.querySelectorAll('[aria-modal="true"]')) if (!el.closest(".fc-layer") && visible(el)) return true;
    const a = document.activeElement;
    return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && matchMedia("(pointer: coarse)").matches;
  }
  /** px to move up so the button sits above bars stuck to the bottom (cookie banner, sticky CTA, toasts). */
  function barLift(x0, w, h, vw, vh, gap) {
    let lift = 0;
    for (let pass = 0; pass < 3; pass++) {
      const bottom = vh - gap - lift;
      let next = lift;
      for (const y of [bottom - 2, bottom - h / 2, bottom - h + 2, vh - 4]) {
        for (const x of [x0 + 4, x0 + w / 2, x0 + w - 4, vw / 2]) {
          const top = document.elementsFromPoint(x, Math.min(vh - 1, Math.max(0, y))).find((el) => el !== btn && !btn.contains(el));
          const box = top && fixedBox(top);
          if (!box) continue;
          const r = box.getBoundingClientRect();
          const overlapsUs = r.left < x0 + w && r.right > x0;
          if (overlapsUs && r.height < vh * 0.6 && r.bottom > bottom - h && r.top > vh * 0.3) next = Math.max(next, vh - r.top + 8 - gap);
        }
      }
      if (next === lift) break;
      lift = next;
    }
    return lift;
  }
  const hits = (r, box) => r.left < box.r && r.right > box.l && r.top < box.b && r.bottom > box.t;
  /** Is the thing at this rectangle really what the person sees there (not under a closed drawer or an overlay)? */
  function onTop(el, r, box) {
    const x = (Math.max(r.left, box.l) + Math.min(r.right, box.r)) / 2, y = (Math.max(r.top, box.t) + Math.min(r.bottom, box.b)) / 2;
    const top = document.elementsFromPoint(Math.min(document.documentElement.clientWidth - 1, Math.max(0, x)), Math.min(window.innerHeight - 1, Math.max(0, y)))
      .find((n) => n !== btn && !btn.contains(n));
    return !!top && (el === top || el.contains(top) || top.contains(el));
  }
  function covers(controls, box) {
    for (const c of controls) {
      const r = c.r;
      if (!hits(r, box)) continue;
      if (!c.hard) {
        const shared = (Math.min(r.right, box.r) - Math.max(r.left, box.l)) * (Math.min(r.bottom, box.b) - Math.max(r.top, box.t));
        const mx = r.left + r.width / 2, my = r.top + r.height / 2;
        if (shared < r.width * r.height * 0.25 && !(mx > box.l && mx < box.r && my > box.t && my < box.b)) continue;
      }
      if (onTop(c.el, r, box)) return true;
    }
    return false;
  }
  /** Rectangles of the text lines on screen: the button rests on blank space only, never on a price or a sentence. */
  function textRects(vh) {
    const out = [], range = document.createRange();
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const p = n.parentElement;
      if (!p || btn.contains(p) || !n.data.trim() || p.closest(".il-sr,.il-skip,.rg-hp")) continue;
      const pr = p.getBoundingClientRect();
      if (pr.bottom < vh * 0.3 || pr.top > vh || !pr.width || !visible(p)) continue;
      range.selectNodeContents(n);
      out.push(...range.getClientRects());
    }
    return out;
  }
  /** → {lift, flip}: where nothing to press or type in is covered, or null to hide. */
  function freeSpot() {
    const w = btn.offsetWidth, h = btn.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const gap = parseFloat(getComputedStyle(btn).bottom), side = edge();
    const controls = [];
    for (const el of document.querySelectorAll(`${HARD},${SOFT}`)) {
      if (el === btn) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom < vh * 0.3 || r.top > vh || !visible(el)) continue;
      controls.push({ el, r, hard: el.matches(HARD) });
    }
    // home side first; on a phone the other side is allowed too
    const sides = (matchMedia(WIDE).matches ? [false] : [false, true]).map((f) => {
      const x0 = en !== f ? vw - side - w : side;
      return { flip: f, x0, base: barLift(x0, w, h, vw, vh, gap) };
    });
    const boxAt = (s, lift) => ({ l: s.x0 - 2, r: s.x0 + w + 2, t: vh - gap - lift - h - 2, b: vh - gap - lift + 2 });
    const lines = textRects(vh);
    const max = (s) => (phone() ? s.base + PHONE_RAISE : vh * 0.45);
    const free = (s, lift) => {
      if (lift > max(s)) return false;
      const box = boxAt(s, lift);
      return !lines.some((r) => hits(r, box)) && !covers(controls, box);
    };
    for (const s of sides) if (free(s, s.base)) return { lift: s.base, flip: s.flip };
    // stay where it is when that is still free, so it does not wander from one stop to the next
    const now = parseFloat(btn.style.getPropertyValue("--fc-lift")) || 0;
    const here = sides.find((s) => s.flip === flip);
    if (here && !btn.hasAttribute("data-off") && now >= here.base && free(here, now)) return { lift: now, flip };
    for (let up = 8; up <= vh * 0.45; up += 8) for (const s of sides) if (free(s, s.base + up)) return { lift: s.base + up, flip: s.flip };
    return null;
  }
  function place() {
    btn.removeAttribute("data-compact");
    paintLabel(); // language and width first
    const off = blocked();
    let spot = off ? null : freeSpot();
    // no room for the labelled button: try the small one (a round icon on phones) before stepping aside
    if (!off && !spot) {
      btn.setAttribute("data-compact", "");
      paintLabel();
      spot = freeSpot();
    }
    if (!spot) btn.setAttribute("data-off", "");
    else {
      flip = spot.flip;
      btn.style.setProperty("--fc-lift", `${Math.round(spot.lift)}px`);
      const across = document.documentElement.clientWidth - 2 * edge() - btn.offsetWidth;
      btn.style.setProperty("--fc-x", `${flip ? (en ? -across : across) : 0}px`);
      btn.removeAttribute("data-off");
    }
    paintLabel();
  }
  let timer = 0, tail = 0;
  const later = () => {
    if (!timer) timer = setTimeout(() => { timer = 0; if (Date.now() - scrolled > 150) place(); }, 120);
    clearTimeout(tail); // once more after entrance animations settle
    tail = setTimeout(place, 700);
  };
  let scrolled = 0, rest = 0;
  const onScroll = () => {
    scrolled = Date.now();
    if (phone() && !open) btn.setAttribute("data-off", "");
    clearTimeout(rest);
    rest = setTimeout(place, 180);
    clearTimeout(tail);
    tail = setTimeout(place, 700);
  };
  addEventListener("scroll", onScroll, { passive: true, capture: true });
  addEventListener("resize", later);
  addEventListener("focusin", later);
  addEventListener("focusout", later);
  addEventListener("click", later);
  // text that fades or slides in after a scroll is not there when the button picks its spot: look again when it lands
  const landed = (e) => { if (e.target !== btn && (!e.propertyName || e.propertyName === "opacity" || e.propertyName === "transform")) later(); };
  addEventListener("transitionend", landed, true);
  addEventListener("animationend", landed, true);
  new MutationObserver((list) => { if (list.some((m) => m.target !== btn && !btn.contains(m.target))) later(); })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "hidden", "data-chat-hide"] });
  setTimeout(place, 300);
  setTimeout(place, 1600);

  // ---- ways in ----
  btn.addEventListener("click", () => openPanel(btn));
  document.addEventListener("click", (e) => {
    const el = e.target && e.target.closest && e.target.closest("[data-chat-open]");
    if (!el || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    openPanel(el);
  }, true);
  function fromAddress() {
    const h = /^#chat(?:=(.*))?$/.exec(location.hash);
    const linkToken = window.__chatLink || (h && h[1]);
    if (!h && !linkToken) return;
    window.__chatLink = null;
    history.replaceState(history.state, "", location.pathname + location.search);
    openPanel(btn, linkToken || undefined);
  }
  addEventListener("hashchange", fromAddress);
  addEventListener("popstate", fromAddress);
  fromAddress();

  // ---- the one check per page load ----
  const st = load();
  if (st.token && st.phase === "live" && !open) {
    fetch(ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "fetch", token: st.token }) })
      .then((r) => r.json())
      .then((r) => {
        if (r.ok) setDot(r.unread > 0);
        else if (r.error === "invalid_token") {
          const now = load();
          if (now.token === st.token) save({ contact: now.contact, leads: now.leads });
        }
      })
      .catch(() => {});
  }
  addEventListener("storage", (e) => { if (e.key === STORE_KEY && !load().token) setDot(false); });
}

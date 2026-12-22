// The «راسلنا» button: the only part of the chat that ships with a page. It opens the panel (loaded on demand), keeps
// out of the way of everything fixed or clickable, and asks the server one question per page load — only when this
// browser already has a thread.
import { ENDPOINT, STORE_KEY, load, save } from "./config";

const HIDDEN_ROUTES = /^\/(checkout|start|start-v1|join\/meeting|level-test-v1|(en\/)?careers\/(pledge|invite))(\/|$)/;
const AVOID = "input,select,textarea,button,summary,[type=submit],[data-register],.il-btn,[class*=btn],[class*=cta] a,footer a,a[data-cta]";
const CSS = `.fc-launch{position:fixed;z-index:9990;bottom:calc(16px + env(safe-area-inset-bottom,0px) + var(--fc-lift,0px));display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 18px;border:1.5px solid #FAF8F4;border-radius:999px;background:#0F1B2D;color:#FAF8F4;font:600 15px/1 "Readex Pro Variable","Readex Pro",Tajawal,system-ui,-apple-system,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .18s ease}
.fc-launch:hover{background:#16253B}.fc-launch:focus-visible{outline:3px solid #F2B544;outline-offset:2px}
.fc-launch[data-off]{visibility:hidden;opacity:0;pointer-events:none}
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
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h16v11H11l-4.5 3.5v-3.5H4z"/></svg><span></span><i class="fc-dot" hidden></i>';
  const label = btn.querySelector("span");
  const dot = btn.querySelector("i");
  document.body.appendChild(btn);

  let open = false, unread = false, en = false;
  const paintLabel = () => {
    en = /^\/en(\/|$)/.test(location.pathname);
    const text = en ? "Message us" : "راسلنا";
    btn.dir = en ? "ltr" : "rtl";
    btn.style.right = en ? "16px" : "auto";
    btn.style.left = en ? "auto" : "16px";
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
  /** → px to move up so nothing is covered, or -1 to hide. */
  function liftNeeded() {
    const w = btn.offsetWidth, h = btn.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const x0 = en ? vw - 16 - w : 16;
    const gap = parseFloat(getComputedStyle(btn).bottom) - (parseFloat(btn.style.getPropertyValue("--fc-lift")) || 0);
    const under = (x, y) => document.elementsFromPoint(x, y).filter((el) => el !== btn && !btn.contains(el));
    let lift = 0;
    // 1) sit above bars that are stuck to the bottom (cookie banner, sticky CTA, toasts)
    for (let pass = 0; pass < 3; pass++) {
      const bottom = vh - gap - lift;
      let next = lift;
      for (const y of [bottom - 2, bottom - h / 2, bottom - h + 2, vh - 4]) {
        for (const x of [x0 + 4, x0 + w / 2, x0 + w - 4, vw / 2]) {
          const top = under(x, Math.min(vh - 1, Math.max(0, y)))[0];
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
    if (lift > vh * 0.45) return -1;
    // 2) never sit on a button, a field or a last-line link
    const top = vh - gap - lift - h;
    // dense enough that a small round button (44px) cannot sit between two probes
    for (const x of [x0 - 2, x0 + w * 0.25, x0 + w * 0.5, x0 + w * 0.75, x0 + w + 2]) {
      for (const y of [top - 2, top + h / 2, top + h + 2]) {
        for (const el of under(x, Math.min(vh - 1, y))) {
          if (el.closest(AVOID) && visible(el)) return -1;
        }
      }
    }
    return lift;
  }
  function place() {
    paintLabel();
    let lift = -1;
    if (!blocked()) lift = liftNeeded();
    if (lift < 0) btn.setAttribute("data-off", "");
    else {
      btn.style.setProperty("--fc-lift", `${Math.round(lift)}px`);
      btn.removeAttribute("data-off");
    }
  }
  let timer = 0, tail = 0;
  const later = () => {
    if (!timer) timer = setTimeout(() => { timer = 0; place(); }, 120);
    clearTimeout(tail); // once more after entrance animations settle
    tail = setTimeout(place, 700);
  };
  addEventListener("scroll", later, { passive: true, capture: true });
  addEventListener("resize", later);
  addEventListener("focusin", later);
  addEventListener("focusout", later);
  addEventListener("click", later);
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

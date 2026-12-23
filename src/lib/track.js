/**
 * track — the one place custom analytics events leave the site.
 *
 * GA4 gets every event (snake_case names, snake_case params — Google's
 * convention, and what the existing generate_lead calls use). TikTok only gets
 * its STANDARD events, and only through src/lib/tiktokPixel.js, which keeps
 * src/ free of raw ttq.track calls. If a Snap or Meta pixel is ever added to
 * index.html, fan it out from here rather than from call sites.
 *
 * Never throws: an ad blocker or a missing tag must not break a click.
 */
import { fireTikTokContact, fireTikTokClickButton, fireTikTokStandard } from "./tiktokPixel";
import { experimentParams } from "./experiment";
import { trackOpenAILead } from "./openaiPixel";
import { getAttribution } from "./attribution";
import { sourceLabel } from "../utils/tracking";
import { cleanProps, isPrivateAddress } from "./cleanUrl";

export function track(event, params = {}) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, { ...cleanProps(params), ...experimentParams() });
  } catch { /* analytics only */ }
}

/* ── Measurement events (big update, Phase 7) ────────────────────────────
   Each goes to GA4 (through track(): hero_variant attached) and to TikTok as a STANDARD event with the GA4 name in
   `fluentia_event`. The static /prices page has the same events from an inline helper (scripts/guide/track-inline.mjs).
   view_packages -> ViewContent · package_cta_click -> ClickButton · faq_open -> ClickButton · package_picker_result ->
   ClickButton · begin_checkout -> InitiateCheckout (CheckoutPage) · purchase -> CompletePayment (WelcomePage). */
export function trackView(name, params, tt) {
  track(name, params);
  fireTikTokStandard("ViewContent", { content_id: tt.id, content_name: tt.name, fluentia_event: name });
}
export function trackClick(name, params, tt) {
  track(name, params);
  fireTikTokStandard("ClickButton", { content_id: tt.id, content_name: tt.name, fluentia_event: name, ...(tt.extra || {}) });
}

/** Fires `fn` once when `el` is >= 50% visible, or when it fills >= 50% of the viewport (a tall section can never reach
 *  50% of its own height on a phone). Returns the cleanup. */
export function onceHalfVisible(el, fn) {
  if (!el || typeof IntersectionObserver === "undefined") return () => {};
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const vh = (e.rootBounds && e.rootBounds.height) || window.innerHeight;
      if (e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= vh * 0.5)) {
        io.disconnect();
        fn();
        return;
      }
    }
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
  io.observe(el);
  return () => io.disconnect();
}

/* ── WhatsApp clicks ───────────────────────────────────────────────────────
   Most prospects convert by tapping a wa.me link, and none of those links sent
   an event: pricing, footer, the level-test result, /about, /terms. 144 of 156
   CRM leads arrive by DM, so the main conversion path was invisible.

   One delegated listener covers every such link, present and future, without
   touching each component. It also gives a BARE wa.me link (no ?text=) a
   message that says it came from the site, so the conversation in WhatsApp
   carries its source too. */

const WA_HREF = /^(https?:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\/|whatsapp:\/\/)/i;
/** A link that opens a chat WITH someone (our number), as opposed to a share sheet. */
const TO_A_NUMBER = /(wa\.me\/\+?\d|[?&]phone=\+?\d)/i;

function ctaOf(a) {
  const tagged = a.closest("[data-cta]");
  if (tagged) return tagged.getAttribute("data-cta");
  const section = a.closest("section[id], [data-section], footer, header, nav");
  if (!section) return "page";
  return section.getAttribute("data-section") || section.id || section.tagName.toLowerCase();
}

function withSourceText(href) {
  try {
    const url = new URL(href);
    if (!/wa\.me|api\.whatsapp\.com/i.test(url.hostname) || url.searchParams.get("text")) return href;
    const attr = getAttribution();
    const lines = ["السلام عليكم، وصلت لكم من موقع طلاقة وأبي أستفسر."];
    if (attr.utm_source) lines.push(`(المصدر: ${sourceLabel(attr)})`);
    url.searchParams.set("text", lines.join("\n"));
    return url.toString();
  } catch {
    return href;
  }
}

/* ── Call-to-action clicks (homepage swap phase 3) ────────────────────────
   The old `/` fired no event for its CTAs (only whatsapp_click). `cta_click` is NEW: GA4 `cta_click` + TikTok `ClickButton`,
   same `cta_id` vocabulary as whatsapp_click (the nearest [data-cta], else the section id). A link counts as a CTA when it sits
   inside a [data-cta] element or points at the package list, the level test, the meeting page, checkout or /private.
   WhatsApp links are NOT repeated here: whatsapp_click (+ TikTok Contact + OpenAI lead) already covers them.
   Homepage (`/`) only. Documented in docs/homepage-swap/TRACKING-AFTER.md. Phase 4 adds hero_variant to all of it through src/lib/experiment.js. */
const CTA_HREF = /^(\/(level-test|meeting|checkout|private)(\/|\?|#|$)|#(fx-pricing|packages)$)/;

function onCtaClick(a, href, e) {
  if (window.location.pathname !== "/") return; // the homepage only: other pages keep their old (event-free) CTAs
  if (!a.closest("[data-cta]") && !CTA_HREF.test(href)) return;
  const cta = ctaOf(a);
  const { utm_source, utm_medium, utm_campaign } = getAttribution();
  let destination = href;
  try {
    const u = new URL(href, window.location.origin);
    destination = u.pathname + u.hash; // no query string: it can carry click ids
  } catch { /* keep the raw href */ }
  // One shared hold for both pixels: a navigating tap that comes before gtag.js (loads after `load` + first touch) or the
  // TikTok SDK (loads at `load`) would leave the page with its event still in the queue, and the queue dies with the page.
  const hold = prepareHold(a, href, e);
  // A package buy button (data-pkg="<slug>", data-pkg-name="<short name>"): package_cta_click goes first so it is already in
  // the queue when cta_click's callback releases the held navigation.
  const pk = a.closest("[data-pkg]");
  const pkgSlug = pk ? pk.getAttribute("data-pkg") : null;
  if (pkgSlug) {
    const pkgName = pk.getAttribute("data-pkg-name") || pkgSlug;
    track("package_cta_click", { package: pkgSlug, package_name: pkgName, cta_id: cta, destination, page_path: window.location.pathname });
  }
  track("cta_click", {
    cta_id: cta,
    cta_text: (a.textContent || "").trim().slice(0, 60),
    destination,
    page_path: window.location.pathname,
    source: utm_source || "direct",
    medium: utm_medium || undefined,
    campaign: utm_campaign || undefined,
    ...(hold ? { event_callback: hold.gaDone, event_timeout: 2000 } : {}),
  });
  if (pkgSlug) {
    // ONE TikTok ClickButton for a package click (not two): it carries the package.
    fireTikTokClickButton({ contentId: `fluentia_pkg_${pkgSlug}`.slice(0, 64), contentName: pk.getAttribute("data-pkg-name") || pkgSlug, extra: { fluentia_event: "package_cta_click", package: pkgSlug } });
  } else {
    fireTikTokClickButton({ contentId: `fluentia_cta_${cta}`.slice(0, 64) });
  }
  if (hold) hold.start();
}

/* A tap on a navigating CTA before the pixels have arrived. In that one situation the navigation waits until GA4 has sent
   the event (gtag `event_callback`, after gtag.js is pulled in at once) and, with marketing consent, until the TikTok SDK
   has flushed its queue (+450 ms): at most ~2.2 s, then it goes anyway. Nothing changes when both are already up, for hash /
   new-tab / modified clicks, or on pages that suppress tracking. */
function prepareHold(a, href, e) {
  try {
    if (!e || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
    if (a.hasAttribute("data-register")) return null; // opens the sheet in place: nothing to hold, and a held tap would swallow the opener
    if (!href || href.startsWith("#") || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
    if (window.__previewNoTrack) return null;
    const tt = window.ttq;
    const gaPending = !window.google_tag_manager?.["G-19G2SJ1WYL"];
    const ttPending = !!tt && !tt._env && !!window.__consent?.marketing && !isPrivateAddress(); // never loaded on a private address
    if (!gaPending && !ttPending) return null;
    let gaFinished = !gaPending;
    const dest = a.href;
    return {
      gaDone: () => { gaFinished = true; },
      start: () => {
        e.preventDefault();
        if (gaPending) window.__loadGtagNow?.();
        const t0 = Date.now();
        let seen = 0;
        const tick = () => {
          if (ttPending && !seen && tt._env) seen = Date.now();
          const ttOk = !ttPending || (seen && Date.now() - seen > 450);
          if ((gaFinished && ttOk) || Date.now() - t0 > 2200) { window.location.assign(dest); return; }
          setTimeout(tick, 50);
        };
        tick();
      },
    };
  } catch { return null; /* analytics only: never block a tap */ }
}

function onDocumentClick(e) {
  const a = e.target?.closest?.("a[href]");
  if (!a) return;
  const href = a.getAttribute("href") || "";
  if (!WA_HREF.test(href)) {
    try { onCtaClick(a, href, e); } catch { /* analytics only */ }
    return;
  }

  const next = withSourceText(a.href);
  if (next !== a.href) a.href = next; // runs before the default navigation

  const cta = ctaOf(a);
  const { utm_source, utm_medium, utm_campaign } = getAttribution();
  track("whatsapp_click", {
    cta_id: cta,
    page_path: window.location.pathname,
    link_text: (a.textContent || "").trim().slice(0, 60),
    source: utm_source || "direct",
    medium: utm_medium || undefined,
    campaign: utm_campaign || undefined,
  });
  fireTikTokContact({ contentId: `fluentia_wa_${cta}`.slice(0, 64) });
  // OpenAI Ads «Website Lead». Synchronous: the pixel only queues, so the tap's
  // navigation is never held up. A double tap counts once (debounced inside).
  // A share link (wa.me/?text=…, no number) sends the page to a friend — not a lead.
  if (TO_A_NUMBER.test(a.href)) trackOpenAILead();
}

let installed = false;
export function installWhatsAppClickTracking() {
  if (installed || typeof document === "undefined") return;
  installed = true;
  // Capture phase: some links stopPropagation in their own handlers.
  document.addEventListener("click", onDocumentClick, { capture: true });
}

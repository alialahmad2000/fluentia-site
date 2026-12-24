/**
 * track — the React pages' helpers over the one measurement layer (public/t/fl-track.js, window.FL).
 *
 * track(name, props) goes to GA4 and PostHog, each only with the consent it needs, with the common properties (page_path,
 * page_type, lang, utm_*, hero_variant …) added there and every value checked against the allow-list there. A new property
 * name must be added to that list, or it is dropped (the console says so outside production). TikTok only gets its STANDARD
 * events, through src/lib/tiktokPixel.js; OpenAI Ads through src/lib/openaiPixel.js. Never call gtag / ttq / oaiq / posthog.
 *
 * Never throws: a blocked file or a refused consent must not break a click.
 */
import { fl } from "./fl";
import { fireTikTokContact, fireTikTokStandard } from "./tiktokPixel";
import { trackOpenAILead } from "./openaiPixel";
import { getAttribution } from "./attribution";
import { sourceLabel } from "../utils/tracking";

export function track(event, params = {}) {
  try { fl()?.track(event, params); } catch { /* analytics only */ }
}

/* ── Measurement events (big update, Phase 7) ────────────────────────────
   Each goes to GA4 (through track(): hero_variant attached) and to TikTok as a STANDARD event with the GA4 name in
   `fluentia_event`. Clicks, FAQ opens, scrolls, forms, downloads: fl-track.js («Site events»), never here. The static /prices page has the same events from an inline helper (scripts/guide/track-inline.mjs).
   view_packages -> ViewContent · package_picker_result -> ClickButton · begin_checkout -> InitiateCheckout (CheckoutPage) · purchase -> CompletePayment (WelcomePage). */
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

function onDocumentClick(e) {
  const a = e.target?.closest?.("a[href]");
  if (!a) return;
  const href = a.getAttribute("href") || "";
  if (!WA_HREF.test(href)) return; // every other click (cta_click, package_cta_click ...) is fl-track.js's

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

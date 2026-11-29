/**
 * openaiPixel — the one place OpenAI Ads (ChatGPT Ads) measurement events leave the site.
 *
 * The pixel itself is bootstrapped in the <head> of index.html / tour.html (and the
 * static /guide pages, scripts/build-guide.mjs): it defines the `oaiq` queue, runs
 * `oaiq("init", { pixelId })` once, and downloads the SDK only with marketing consent
 * (same rule as the TikTok pixel). The Pixel ID lives in ONE place: VITE_OPENAI_PIXEL_ID
 * in .env. Calls made here before the SDK arrives wait in the queue.
 *
 * Events (OpenAI's documented names, see the brief in the commit):
 *   page_viewed            — initial load + every SPA route change (App.jsx)
 *   lead_created           — every WhatsApp CTA tap (lib/track.js) and every lead form
 *                            that resolves (utils/tracking.js fireLeadTracking + the
 *                            level test, the landing modals, the trial band, /start)
 *   appointment_scheduled  — a visitor confirms the meeting time Ali proposed (/m/:token)
 *
 * Payloads never carry personal data. Each conversion gets a fresh event_id
 * (crypto.randomUUID) that is also sent to the CRM with the lead (lead-intake →
 * crm_events.meta.ad.oai_event_id) so a later Conversions API call can dedupe.
 *
 * Never throws, and is a no-op when the pixel is missing (blocked, or not on the page).
 */

export const OPENAI_PIXEL_ID = import.meta.env.VITE_OPENAI_PIXEL_ID || "";

export function newEventId() {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch { /* insecure context */ }
  // RFC 4122 v4 from getRandomValues, for browsers without randomUUID (Safari < 15.4).
  try {
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  } catch {
    return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
  }
}

/**
 * oaiq("measure", eventName, eventData, options). Returns the event_id it sent
 * (options.event_id, or a fresh one), or null when nothing was queued.
 */
export function trackOpenAI(eventName, eventData = {}, options = {}) {
  if (typeof window === "undefined" || typeof window.oaiq !== "function") return null;
  try {
    const opts = { ...options };
    if (!opts.event_id) opts.event_id = newEventId();
    window.oaiq("measure", eventName, eventData, opts);
    return opts.event_id;
  } catch {
    return null;
  }
}

/* One lead_created per user action: a double tap on a WhatsApp button, or a form
   that both resolves and opens WhatsApp, must count once. Within the window the
   first event_id is returned again so the CRM still gets the id that was sent. */
const LEAD_DEBOUNCE_MS = 1500;
let lastLead = { at: 0, id: null };

export function trackOpenAILead() {
  const now = Date.now();
  if (lastLead.id && now - lastLead.at < LEAD_DEBOUNCE_MS) {
    lastLead.at = now;
    return lastLead.id;
  }
  const id = trackOpenAI("lead_created", { type: "customer_action" });
  if (id) lastLead = { at: now, id };
  return id;
}

export function trackOpenAIAppointment() {
  return trackOpenAI("appointment_scheduled", { type: "customer_action" });
}

export function trackOpenAIRegistration() {
  return trackOpenAI("registration_completed", { type: "customer_action" });
}

export function trackOpenAIPageView(path, title) {
  return trackOpenAI("page_viewed", {
    type: "contents",
    contents: [{
      id: String(path || "/").slice(0, 200),
      name: String(title || "").slice(0, 200) || String(path || "/"),
      content_type: "page",
    }],
  });
}

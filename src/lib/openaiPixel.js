/**
 * openaiPixel — the one place OpenAI Ads (ChatGPT Ads) measurement events leave the site.
 *
 * The SDK itself is loaded by public/t/fl-track.js (window.FL): only with marketing consent, never on a private address.
 * The Pixel ID lives in ONE place: VITE_OPENAI_PIXEL_ID in .env (scripts/track-asset.mjs hands it over). Page views are sent
 * by that file too.
 *
 * Events (OpenAI's documented names, see the brief in the commit):
 *   page_viewed            — initial load + every SPA route change (FL.page)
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

import { fl } from "./fl";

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
 * One event. Returns the event_id it sent (options.event_id, or a fresh one), or null when nothing was or will be sent
 * (refused, blocked, private address).
 */
export function trackOpenAI(eventName, eventData = {}, options = {}) {
  try {
    return fl()?.oa(eventName, eventData, { ...options, event_id: options.event_id || newEventId() }) || null;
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

/**
 * Shared ad-tracking + lead-persistence helpers.
 * Extracted from App.jsx so /start (StartPage.jsx) and / (HomePage)
 * can both call exactly the same code path — never duplicate tracking logic.
 */
import { getStoredRef, getVisitorId } from './affiliateTracking';
import { fireTikTokLeadEvents, normalizePhoneE164 } from '../lib/tiktokPixel';
import { getAttribution, getLeadSource, getOppref, touchPayload } from '../lib/attribution';
import { trackOpenAILead } from '../lib/openaiPixel';
import { cleanUrl } from '../lib/cleanUrl';
import { SUPABASE_URL, SUPABASE_ANON } from '../lib/supabasePublic';
import { allowed, fl } from '../lib/fl';

export const UTM_MAP = {
  tiktok:    'تيك توك',
  google:    'إعلان جوجل',
  instagram: 'انستقرام',
  twitter:   'تويتر',
  snapchat:  'سناب شات',
  facebook:  'فيسبوك',
  whatsapp:  'واتساب',
  organic:   'بحث مباشر',
  bing:      'إعلان Bing',
};

// AI assistants, matched on utm_source (ChatGPT appends ?utm_source=chatgpt.com)
// or on the referrer host that lib/attribution.js stored in its place.
const AI_SOURCES = [
  // ChatGPT ADS (utm_source=chatgpt_ads, our OpenAI Ads campaigns) is its own channel
  // and must never read as organic ChatGPT: it is matched first, and the organic
  // pattern below is anchored, so «chatgpt_ads» can only land here.
  [/^chatgpt_ads$/, 'إعلانات ChatGPT'],
  [/^(chatgpt(\.com)?|chat\.openai\.com|openai(\.com)?)$/, 'ChatGPT'],
  [/^perplexity(\.ai)?$/, 'Perplexity'],
  [/^gemini(\.google\.com)?$/, 'Gemini'],
  [/^(copilot(\.microsoft\.com)?|bing\.com\/chat)$/, 'Copilot'],
  [/^claude(\.ai)?$/, 'Claude'],
];

/**
 * The readable «المصدر:» label for a WhatsApp booking message. «دليل طلاقة»
 * (the /guide hub) carries its page slug, because each page is its own entry.
 */
export function sourceLabel({ utm_source, utm_medium, utm_campaign } = {}) {
  const s = String(utm_source || '').trim().toLowerCase();
  if (!s) return 'مباشر';
  const ai = AI_SOURCES.find(([re]) => re.test(s));
  if (ai) return ai[1];
  if (s === 'guide') return utm_campaign ? `دليل طلاقة · ${utm_campaign}` : 'دليل طلاقة';
  if (s === 'journal') return utm_campaign && utm_campaign !== 'index' ? `مجلة طلاقة · ${utm_campaign}` : 'مجلة طلاقة';
  const organic = String(utm_medium || '').toLowerCase() === 'organic';
  if (organic && s === 'google') return 'بحث جوجل';
  if (organic && s === 'bing') return 'بحث Bing';
  return UTM_MAP[s] || s;
}

/** Label for this visit: URL → this session's landing touch → the stored first touch. */
export function getSource() {
  return sourceLabel(getAttribution());
}

export const TT_URL = 'https://www.tiktok.com/@fluentia_';
export const IG_URL = 'https://www.instagram.com/fluentia__';

export { SUPABASE_URL, SUPABASE_ANON };

// Resolves affiliate attribution and builds the exact `leads` row that the
// REST insert has always sent. Shared by saveLead and submitLeadIntake so the
// CRM function and the fallback carry identical values.
async function buildLeadRow({ name, phone, email, path, pkg, goal, source }) {
  const refCode = getStoredRef();
  let affiliateId = null;
  if (refCode) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/affiliates?ref_code=eq.${refCode}&status=eq.approved&select=id&limit=1`, {
        headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` },
      });
      const affs = await res.json();
      if (affs?.[0]?.id) affiliateId = affs[0].id;
    } catch (e) { /* attribution is best-effort — the lead still saves */ }
  }
  const p = new URLSearchParams(window.location.search);
  const attr = getAttribution();
  return {
    name: name || null,
    phone: phone || null,
    email: email || null,
    path: path || null,
    pkg: pkg || null,
    goal: goal || null,
    source: source || null,
    // URL first (unchanged behaviour), then the touch remembered at landing.
    utm_source: p.get('utm_source') || attr.utm_source,
    utm_medium: p.get('utm_medium') || attr.utm_medium,
    utm_campaign: p.get('utm_campaign') || attr.utm_campaign,
    // Not a `leads` column: stripped before the REST fallback insert, sent to lead-intake only.
    utm_content: p.get('utm_content') || attr.utm_content,
    ref_code: refCode || null,
    affiliate_id: affiliateId,
    first_click_at: refCode ? new Date().toISOString() : null,
    visitor_id: getVisitorId(),
    touch: touchPayload(), // not a `leads` column: insertLeadRow maps it
  };
}

async function insertLeadRow(fullRow) {
  const row = { ...fullRow };
  delete row.utm_content; // `leads` has no utm_content column (it goes to lead-intake only)
  delete row.touch;
  const { now, first, last } = fullRow.touch || {};
  if (first || now || last) row.first_touch = first || now || last;
  if (now || last || first) row.last_touch = now || last || first;
  await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON,
      Authorization: `Bearer ${SUPABASE_ANON}`,
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(row),
  });
}

export async function saveLead({ name, phone, email, path, pkg, goal, source }) {
  try {
    const row = await buildLeadRow({ name, phone, email, path, pkg, goal, source });
    await insertLeadRow(row);
  } catch (e) { /* silent — don't break the form */ }
}

const LEAD_INTAKE_TIMEOUT_MS = 6000;

/**
 * Sends the lead to the CRM `lead-intake` edge function, which writes the
 * `leads` row itself. Falls back to the direct REST insert (saveLead's path)
 * on network error, timeout, non-2xx or ok:false — so no lead is ever lost.
 * The one exception: a 400 while the honeypot is filled is a bot, dropped.
 * `consent` goes to lead-intake only — `leads` has no such column.
 */
export async function submitLeadIntake({ name, phone, email, path, pkg, goal, source, consent = false, hp = '', oaiEventId = null }) {
  let row;
  try {
    row = await buildLeadRow({ name, phone, email, path, pkg, goal, source });
  } catch (e) { return; }

  const honeypot = typeof hp === 'string' ? hp : '';
  let delivered = false;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), LEAD_INTAKE_TIMEOUT_MS) : null;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/lead-intake`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON,
        Authorization: `Bearer ${SUPABASE_ANON}`,
      },
      body: JSON.stringify({
        name: row.name,
        phone: row.phone,
        goal: row.goal,
        level: row.path,
        pkg: row.pkg,
        source: row.source,
        utm_source: row.utm_source || null,
        utm_medium: row.utm_medium || null,
        utm_campaign: row.utm_campaign || null,
        // Ad detail for the CRM (crm_events.meta.ad): the ad id, the OpenAI Ads click
        // id, and the event_id the pixel's lead_created carried (future CAPI dedupe).
        ad: {
          utm_content: row.utm_content || null,
          oppref: getOppref(),
          oai_event_id: oaiEventId || null,
        },
        ref_code: row.ref_code,
        affiliate_id: row.affiliate_id,
        visitor_id: row.visitor_id,
        touch: row.touch,
        page: window.location.pathname,
        consent: consent === true,
        hp: honeypot,
      }),
      keepalive: true,
      signal: ctrl ? ctrl.signal : undefined,
    });
    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data && data.ok === true) delivered = true;
    } else if (res.status === 400 && honeypot.trim() !== '') {
      delivered = true; // honeypot tripped — a bot; never write it via the fallback
    }
  } catch (e) {
    /* network error or timeout — fall through to the REST insert */
  } finally {
    if (timer) clearTimeout(timer);
  }

  if (delivered) return;
  try { await insertLeadRow(row); } catch (e) { /* silent — don't break the form */ }
}

/**
 * Fires the full tracking cascade for a submitted lead:
 *  1. GA4 + PostHog generate_lead, Google Ads conversion (through window.FL, each with its own consent)
 *  2. TikTok Pixel: identify (EMQ) → SubmitForm → Lead → CompleteRegistration
 *  3. TikTok Events API server-side (Lead + CompleteRegistration)
 *  4. Lead → CRM lead-intake edge function (REST `leads` insert as fallback)
 *  + OpenAI Ads pixel lead_created (src/lib/openaiPixel.js), first, synchronously
 *
 * @param {object} data
 * @param {string} data.name     — full name
 * @param {string} data.phone    — Saudi local 05XXXXXXXX (10 digits)
 * @param {string} data.path     — 'تأسيس' | 'تطوير' | 'IELTS'
 * @param {string} data.pkg      — display name of package
 * @param {number} data.pkgPrice — numeric value in SAR for pixel value
 * @param {string} [data.goal]
 * @param {object} [data.utm]    — { source, medium, campaign }
 * @param {boolean} [data.consent] — WhatsApp-contact consent (lead-intake only)
 * @param {string} [data.hp]     — honeypot field value (empty for humans)
 * @param {string} [data.defaultSource] — leads.source when utm.source is empty
 */
export async function fireLeadTracking({ name, phone, path, pkg, pkgPrice, goal, utm = {}, consent = false, hp = '', defaultSource = 'start_page', intake = true }) {
  const eventId = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  // 0. OpenAI Ads pixel lead_created (no personal data; its event_id goes to the CRM below).
  //    A bot that filled the honeypot is not a lead.
  const oaiEventId = (typeof hp === 'string' && hp.trim() !== '') ? null : trackOpenAILead();

  // 1. GA4
  try {
    fl()?.track('generate_lead', {
      event_category: 'form',
      event_label: 'start_page_form',
      path,
      package: pkg,
      source: getLeadSource(utm.source),
      value: pkgPrice,
      currency: 'SAR',
    });
    fl()?.adsConversion({ value: 1.0, currency: 'SAR' });
  } catch { /* analytics only */ }

  // 2. TikTok Pixel (client-side) — via shared helper (src/lib/tiktokPixel.js).
  //    SHA-256 hashes phone/email/external_id, calls identify() BEFORE track(),
  //    injects context.user on every event. Fire-and-forget — must never block form.
  const phoneE164 = normalizePhoneE164(phone);
  const phoneValid = phoneE164 !== '';

  // fire-and-forget — internal try/catch returns null on failure
  fireTikTokLeadEvents({
    phone,
    externalId: phoneValid ? phoneE164 : phone,
    value: pkgPrice,
    currency: 'SAR',
    contentName: 'Fluentia Registration',
    contentCategory: path || 'general',
    contentId: 'fluentia_lead_form',
    eventIdBase: eventId,
  });

  // 3. TikTok Events API (server-side, non-blocking): the same consent as the pixel. The function requires `consent: true`.
  if (allowed('marketing')) try {
    ['Lead', 'CompleteRegistration'].forEach(ev =>
      fetch(`${SUPABASE_URL}/functions/v1/tiktok-events-api`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` }, // the gateway refuses a call without a key
        body: JSON.stringify({
          event_name:  ev,
          event_id:    eventId,
          consent:     true,
          phone:       phoneValid ? phoneE164 : phone,
          external_id: phoneValid ? phoneE164 : phone,
          url:         cleanUrl(window.location.href),
          user_agent:  navigator.userAgent,
          value:       pkgPrice,
          currency:    'SAR',
        }),
      }).catch(() => {})
    );
  } catch (e) { /* silent */ }

  // 4. Lead → CRM lead-intake (falls back to the direct `leads` insert).
  //    intake:false — the caller's own backend already writes the CRM lead
  //    (join-apply does, CONTRACT §3), so only the ad/analytics events fire here.
  if (intake) submitLeadIntake({ name, phone, email: null, path, pkg, goal, source: utm.source || defaultSource, consent, hp, oaiEventId });

  return eventId;
}

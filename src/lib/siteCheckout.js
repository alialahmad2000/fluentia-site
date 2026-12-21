/**
 * Direct "Buy now" checkout (fluentia.academy/checkout/<pkg>) — talks to the `site-checkout` edge function
 * (verify_jwt off, CORS allows this origin). The server owns the price, the consent text and the seat line;
 * this module only fetches and caches them. Never throws: a failure is { ok:false, error }.
 */
import { getAttribution } from './attribution';
import { timedFetch } from './timedFetch';
import { PRICES, fmt } from '../content/prices.js';
import { registerAttrObj } from '../register/attrs';
export { loadMoyasar } from './guestCheckout';

export const SITE_CHECKOUT_ENDPOINT = 'https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/site-checkout';

/** checkout slug → what the page needs before the server answers (labels only, never a price). */
export const CHECKOUT_PACKAGES = {
  asas: {
    kind: 'group', label: 'أساس · القروب الصغير',
    lines: ['8 حصص جماعية مباشرة شهرياً، 7 طلاب كحد أقصى', 'مدرب سعودي يشرح بالعربي والإنجليزي', 'المنصة (من الجوال أو الكمبيوتر) وتقرير بعد كل حصة'],
  },
  tamayuz: {
    kind: 'group', label: 'تميّز · قروب وحصص خاصة',
    lines: ['كل ما في أساس، مع 4 حصص فردية شهرياً', 'تقييم أسبوعي', 'خطة تطوير شخصية لهدفك'],
  },
  private: {
    kind: 'private', label: 'التدريب الفردي',
    lines: ['8 حصص فردية شهرياً مع مدربك', '4 جلسات ممارسة شهرياً مع مرشد أكاديمي', 'منهج على مقاسك ومتابعة يومية'],
  },
  intensive: {
    kind: 'private', label: 'التدريب الفردي المكثّف',
    lines: ['12 حصة فردية شهرياً مع مدربك', '8 جلسات ممارسة مع مرشد أكاديمي', 'منهج مصمم لمجالك ويبدأ بجلسة تشخيص'],
  },
  // 2026-12-10 top tiers: shown, never advertised (private price rows, not in billing_public_prices). One seat each; the
  // server owns price, seats, one_time/months and the bank-transfer option (config prices[slug].top/one_time/transfer).
  elite: {
    kind: 'private', label: 'برنامج النخبة', top: true,
    lines: [
      'حصة فردية كل يوم، 5 أيام في الأسبوع، وعلى وقتك حتى في الويكند',
      'د. علي يصمم خطتك ويتابعك بنفسه كل يوم',
      'منهج مفصّل على شغلك أنت: اجتماعاتك، عروضك، إيميلاتك، مقابلاتك',
      'تقرير تقدّم كل أسبوع، ورد شخصي في نفس اليوم',
    ],
  },
  'full-fluency': {
    kind: 'private', label: 'الطلاقة الكاملة', top: true, oneTime: true, compareWith: 'elite',
    lines: [
      'كل ما في برنامج النخبة لمدة 3 شهور',
      'نحدد معك هدف واضح من أول يوم: اجتماعاتك بالإنجليزي، أو مقابلتك، أو ابتعاثك',
      'نتابع تقدمك أول بأول، وتتحدّث الخطة حسب مستواك وهدفك',
    ],
  },
};

/** One-time tier? Server flag first (config prices[slug].one_time), the label map as the fallback before it answers. */
export const isOneTime = (slug, price) => (price && typeof price.one_time === 'boolean' ? price.one_time : !!(CHECKOUT_PACKAGES[slug] || {}).oneTime);

/** «ر.س / شهرياً», or for a one-time tier «ر.س · دفعة وحدة لـ 3 شهور» (months from the server). */
export function priceUnit(slug, price) {
  if (!isOneTime(slug, price)) return 'ر.س / شهرياً';
  const m = Number(price && price.months) || 0;
  return m > 1 ? `ر.س · دفعة وحدة لـ ${m} شهور` : 'ر.س · دفعة وحدة';
}

/** A top tier with no seat left (admin set seats to 0): the button becomes «المقعد محجوز» + the priority form. */
export const soldOut = (slug, cfg) => {
  const m = CHECKOUT_PACKAGES[slug];
  const p = cfg && cfg.prices && cfg.prices[slug];
  const seat = cfg && cfg.scarcity && cfg.scarcity[slug];
  return !!((p && p.top) || (m && m.top)) && !!seat && Number(seat.seats) === 0;
};
export const CHECKOUT_SLUGS = Object.keys(CHECKOUT_PACKAGES);
export const checkoutPath = (slug) => `/checkout/${slug}`;

/* ── backend down (2026-12-17): the price + «سجّل اهتمامك» fallback. Prices are the SAME constants /prices is built from
 * (src/content/prices.js, synced from the DB price table) — never a second list. ── */
const STATIC_PRICE_KEY = { asas: 'asas', tamayuz: 'tamayuz', private: 'fardi', intensive: 'fardi_intensive', elite: 'elite', 'full-fluency': 'full_fluency' };
/** Official gross SAR for a checkout slug from the /prices constants, or null. */
export const staticPriceSar = (slug) => {
  const n = Number(PRICES[STATIC_PRICE_KEY[slug]]);
  return Number.isFinite(n) && n > 0 ? n : null;
};
export const fmtSar = (n) => fmt(n);
/** «أساس · القروب الصغير» → «أساس» (the package name a person would say). */
export const packageName = (label) => String(label || '').split(' · ')[0].trim();
/** The «سجّل اهتمامك» fallback (replaces the old WhatsApp one): the registration sheet with the package being bought already chosen.
 *  `slug` is the checkout slug; a tier the sheet has no chip for (elite, full-fluency) goes in as `plan`. Spread on an <a>. */
export const checkoutRegisterProps = (slug, from = 'checkout_fallback') => {
  const known = ['asas', 'tamayuz', 'private', 'intensive'];
  const ctx = known.includes(slug) ? { pkg: slug, from } : { pkg: 'unsure', from, plan: slug };
  return registerAttrObj(ctx);
};
/** How long the first config call may take before the page switches to the fallback. */
export const CONFIG_TIMEOUT_MS = 6000;

export async function checkoutCall(body, { timeout = 20000 } = {}) {
  try {
    const res = await timedFetch(SITE_CHECKOUT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }, timeout);
    return await res.json();
  } catch {
    return { ok: false, error: 'network' };
  }
}

/* ── config: one round trip (key, consent text, prices, seat lines), cached 60 s in memory + sessionStorage ── */
const CFG_KEY = 'dc_cfg_v1';
const CFG_TTL = 60_000;
let mem = null; // { t, data }
let inflight = null;

function readStored() {
  if (mem && Date.now() - mem.t < CFG_TTL) return mem;
  try {
    const s = JSON.parse(sessionStorage.getItem(CFG_KEY) || 'null');
    if (s && s.data && Date.now() - s.t < CFG_TTL) { mem = s; return s; }
  } catch { /* none */ }
  return null;
}

/** Cached config if fresh, else null (sync — lets the first paint already carry the price when the visitor came from a card). */
export function cachedCheckoutConfig() {
  const s = readStored();
  return s ? s.data : null;
}

/** → the config, or null when the server failed / did not answer within `timeout` ms (failures are never cached). */
export function fetchCheckoutConfig({ timeout = CONFIG_TIMEOUT_MS } = {}) {
  const s = readStored();
  if (s) return Promise.resolve(s.data);
  if (inflight) return inflight;
  inflight = checkoutCall({ action: 'config' }, { timeout }).then((r) => {
    inflight = null;
    if (r && r.ok) {
      mem = { t: Date.now(), data: r };
      try { sessionStorage.setItem(CFG_KEY, JSON.stringify(mem)); } catch { /* none */ }
      return r;
    }
    return null;
  });
  return inflight;
}

/** Warm the cache from a card (idle, never blocks). */
export function prefetchCheckoutConfig() {
  if (typeof window === 'undefined') return;
  const go = () => { fetchCheckoutConfig(); };
  (window.requestIdleCallback || ((f) => setTimeout(f, 800)))(go);
}

/** digits from halalas — digits only, Western numerals. */
export const sarFromHalalas = (h) => {
  const n = Number(h) / 100;
  return Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '';
};

/** Attribution sent with `start` (short plain strings; the server whitelists the keys). */
export function checkoutSrc(extra = {}) {
  let a = {};
  try { a = getAttribution() || {}; } catch { /* none */ }
  const q = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const out = { ...extra };
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const v = q.get(k) || a[k];
    if (v) out[k] = String(v).slice(0, 120);
  }
  if (q.get('src')) out.ref = String(q.get('src')).slice(0, 120); // which card/button sent the visitor
  for (const k of ['ttclid', 'fbclid', 'gclid']) {
    const v = q.get(k);
    if (v) out[k] = String(v).slice(0, 120);
  }
  return out;
}

export const toWestern = (s) => String(s || '')
  .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
  .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0));

/** Saudi mobile → "05xxxxxxxx", or null. */
export function saudiPhone(raw) {
  let d = toWestern(raw).replace(/\D/g, '');
  if (d.startsWith('00966')) d = d.slice(5);
  else if (d.startsWith('966')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  return /^5\d{8}$/.test(d) ? `0${d}` : null;
}

/* ── invite codes (attribution only, no discount). The server answers valid/invalid and nothing else about the code. ── */
/** letters + digits only, uppercase, max 12 (same cleaning as ?ref=). */
export const cleanInviteCode = (s) => toWestern(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);

/** → 'valid' | 'invalid' | 'throttled' | 'error'. Gives up after 5 s ('error') so the page never waits on it. */
export async function validateInviteCode(raw) {
  const code = cleanInviteCode(raw);
  if (code.length < 3) return 'invalid';
  const r = await Promise.race([
    checkoutCall({ action: 'validate_code', code }),
    new Promise((res) => setTimeout(() => res({ ok: false, error: 'network' }), 5000)),
  ]);
  if (r && r.ok) return r.valid ? 'valid' : 'invalid';
  return r && r.error === 'too_many' ? 'throttled' : 'error';
}

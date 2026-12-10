/**
 * Direct "Buy now" checkout (fluentia.academy/checkout/<pkg>) — talks to the `site-checkout` edge function
 * (verify_jwt off, CORS allows this origin). The server owns the price, the consent text and the seat line;
 * this module only fetches and caches them. Never throws: a failure is { ok:false, error }.
 */
import { getAttribution } from './attribution';
export { loadMoyasar } from './guestCheckout';

export const SITE_CHECKOUT_ENDPOINT = 'https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/site-checkout';

/** checkout slug → what the page needs before the server answers (labels only, never a price). */
export const CHECKOUT_PACKAGES = {
  asas: {
    kind: 'group', label: 'أساس',
    lines: ['8 حصص جماعية مباشرة شهرياً، 7 طلاب كحد أقصى', 'مدرب سعودي يشرح بالعربي والإنجليزي', 'المنصة والتطبيق وتقرير بعد كل حصة'],
  },
  tamayuz: {
    kind: 'group', label: 'تميّز',
    lines: ['كل ما في أساس، مع 4 حصص فردية شهرياً', 'متابعة يومية وتقييم أسبوعي', 'خطة تطوير شخصية لهدفك'],
  },
  private: {
    kind: 'private', label: 'التدريب الفردي',
    lines: ['حصتان فرديتان أسبوعياً مع مدربك', 'جلسة ممارسة أسبوعية مع مرشد أكاديمي', 'منهج على مقاسك ومتابعة يومية'],
  },
  intensive: {
    kind: 'private', label: 'التدريب الفردي المكثّف',
    lines: ['12 حصة فردية شهرياً مع مدربك', '8 جلسات ممارسة مع مرشد أكاديمي', 'منهج لمجالك وأسرع تقدّم ممكن'],
  },
};
export const CHECKOUT_SLUGS = Object.keys(CHECKOUT_PACKAGES);
export const checkoutPath = (slug) => `/checkout/${slug}`;

export async function checkoutCall(body) {
  try {
    const res = await fetch(SITE_CHECKOUT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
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

export function fetchCheckoutConfig() {
  const s = readStored();
  if (s) return Promise.resolve(s.data);
  if (inflight) return inflight;
  inflight = checkoutCall({ action: 'config' }).then((r) => {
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

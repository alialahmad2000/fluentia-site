/**
 * The server config of the direct checkout (`site-checkout` edge function): prices, consent text and the live seat lines.
 * Kept apart from siteCheckout.js, with one tiny import, because the static pages bundle it too (src/inner-light/seats.js).
 * Never throws: a failure is { ok:false, error } / null.
 */
import { timedFetch } from './timedFetch.js';

export const SITE_CHECKOUT_ENDPOINT = 'https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/site-checkout';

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

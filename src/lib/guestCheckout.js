/**
 * Moyasar P2 flow A — «اللقاء المبدئي» card checkout on fluentia.academy/meeting.
 * Talks to the guest-checkout edge function (verify_jwt off, CORS allows this origin). Amounts come from the server;
 * the page only shows them. Never throws: a failure is { ok:false, error }.
 */
import { timedFetch } from './timedFetch';

export const GUEST_ENDPOINT = 'https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/guest-checkout';

export async function guestCall(body, { timeout = 15000 } = {}) {
  try {
    const res = await timedFetch(GUEST_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }, timeout);
    return await res.json();
  } catch {
    return { ok: false, error: 'network' };
  }
}

// Pinned official Moyasar form (same version the app uses). cdn.moyasar.com serves only 1.x, so jsDelivr.
const V = '2.3.1';
const JS = `https://cdn.jsdelivr.net/npm/moyasar-payment-form@${V}/dist/moyasar.umd.min.js`;
const CSS = `https://cdn.jsdelivr.net/npm/moyasar-payment-form@${V}/dist/moyasar.css`;
let loading = null;
export function loadMoyasar() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no_window'));
  if (window.Moyasar && window.Moyasar.init) return Promise.resolve(window.Moyasar);
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-moyasar]')) {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = CSS; l.setAttribute('data-moyasar', '1');
      document.head.appendChild(l);
    }
    const s = document.createElement('script');
    s.src = JS; s.async = true;
    s.onload = () => (window.Moyasar && window.Moyasar.init ? resolve(window.Moyasar) : reject(new Error('moyasar_missing')));
    s.onerror = () => { loading = null; s.remove(); reject(new Error('moyasar_load_failed')); };
    document.head.appendChild(s);
  });
  return loading;
}

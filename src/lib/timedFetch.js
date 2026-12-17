/**
 * fetch() that gives up after `ms` (rejects like a network error). A backend that never answers must not leave a
 * visitor on «لحظات…» forever: callers turn the rejection into { ok:false, error:'network' } and show the WhatsApp
 * way forward. AbortController + setTimeout (not AbortSignal.timeout) so Safari < 16 works too.
 */
export function timedFetch(url, opts = {}, ms = 20000) {
  if (!ms || typeof AbortController === 'undefined') return fetch(url, opts);
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  return fetch(url, { ...opts, signal: ctl.signal }).finally(() => clearTimeout(t));
}

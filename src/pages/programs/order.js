/**
 * Buying a self-study program: the small client pieces shared by /checkout/<key> and /checkout/welcome.
 * Server: `site-checkout` (start, verify, get, register) and `program-provision` (enter). Docs: fluentia-lms docs/programs/ENGINE.md.
 */
import { checkoutCall } from '../../lib/siteCheckout';
import { SITE_CHECKOUT_ENDPOINT } from '../../lib/checkoutConfig';
import { timedFetch } from '../../lib/timedFetch.js';

export const PROGRAM_APP_URL = 'https://app.fluentia.academy/student/programs';
const PROVISION_URL = SITE_CHECKOUT_ENDPOINT.replace(/site-checkout$/, 'program-provision');
const KEY = 'fl_prog_order_v1';
const KEEP = 14 * 86400_000;

/* The opened order stays on this device, so a closed tab after paying can come back to it from the checkout page. */
export function rememberOrder(slug, ref) {
  if (!ref) return;
  try { localStorage.setItem(KEY, JSON.stringify({ slug, ref, t: Date.now() })); } catch { /* storage can be missing */ }
}
export function forgetOrder(ref) {
  try { if ((JSON.parse(localStorage.getItem(KEY) || 'null') || {}).ref === ref) localStorage.removeItem(KEY); } catch { /* none */ }
}
/** → the welcome address of an order that is paid but not finished, or ''. The server decides, never the stored value. */
export async function unfinishedOrder(slug) {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* none */ }
  if (!s || s.slug !== slug || !/^[0-9a-f]{32,80}$/.test(s.ref || '') || Date.now() - s.t > KEEP) return '';
  const g = await checkoutCall({ action: 'get', ref: s.ref });
  if (!g || !g.ok || !g.found) return '';
  if (g.paid && !g.done) return `/checkout/welcome?ref=${s.ref}`;
  if (g.done) forgetOrder(s.ref);
  return '';
}

/** The buyer's way in: a set-password address for an account this order opened, else the sign-in page. */
export async function enterProgram(ref) {
  try {
    const res = await timedFetch(PROVISION_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'enter', ref }) }, 20000);
    return await res.json();
  } catch {
    return { ok: false, error: 'network' };
  }
}

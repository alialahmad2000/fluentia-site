/**
 * The self-study programs, as facts a page, a build script or a Pages Function can print (2026-12-24, programs E2).
 * Plain module: no React, no browser, no Node. The source is the anon RPC program_products_public(): it answers a
 * price only while the program is on sale, so nothing here can publish a price before Ali opens the sale.
 *
 *   liveList(rows)            the RPC's rows → [{key,title,state,price_sar,access_days,facts}]
 *   committedList(PROGRAMS)   src/content/programsLive.js → the same shape
 *   fetchPrograms(opts)       reads the RPC (GET, cacheable). Throws on any failure: the caller keeps what it has.
 *   programsMd(list, site)    the «البرامج الذاتية» section of llms.txt, '' while nothing is on sale
 *   withPrograms(md, section) puts that section in llms.txt, replacing an older one
 */
import { SUPABASE_ANON, SUPABASE_URL } from './supabasePublic.js';

const HEAD = '## البرامج الذاتية (دفعة وحدة)';

const clean = (p) => ({
  key: p.key, title: p.title, state: p.state,
  price_sar: p.state === 'on' && Number(p.price_sar) > 0 ? Number(p.price_sar) : null,
  access_days: Number(p.access_days) > 0 ? Number(p.access_days) : null,
  facts: p.facts || {},
});

export const liveList = (rows) => (Array.isArray(rows) ? rows : []).map((r) => clean({
  key: r.key, title: r.title_ar, state: r.sale_state, price_sar: Number(r.price_halalas || 0) / 100, access_days: r.access_days, facts: r.facts,
}));

export const committedList = (programs) => Object.entries(programs || {}).map(([key, p]) => clean({ key, ...p }));

export async function fetchPrograms({ timeoutMs = 2500, cf } = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/program_products_public`, {
    headers: { apikey: SUPABASE_ANON, Accept: 'application/json' }, signal: AbortSignal.timeout(timeoutMs), ...(cf ? { cf } : {}),
  });
  if (!r.ok) throw new Error(`programs ${r.status}`);
  const rows = await r.json();
  if (!Array.isArray(rows)) throw new Error('programs: not a list');
  return liveList(rows);
}

export function programsMd(list, site) {
  const on = list.filter((p) => p.state === 'on' && p.price_sar);
  if (!on.length) return '';
  return `${HEAD}\n${on.map((p) => `- ${p.title}: ${p.price_sar.toLocaleString('en-US')} ر.س دفعة وحدة، بدون تجديد تلقائي${p.access_days ? `، والوصول ${p.access_days} يوم` : ''}. دراسة ذاتية بدون مدرب، وبدون حصص مباشرة، وبدون تصحيح بشري. الاشتراك: ${site}/checkout/${p.key}`).join('\n')}\n`;
}

export function withPrograms(md, section) {
  let out = md;
  const at = out.indexOf(`${HEAD}\n`);
  if (at !== -1) {
    const next = out.indexOf('\n## ', at + HEAD.length);
    out = out.slice(0, at) + (next === -1 ? '' : out.slice(next + 1));
  }
  if (!section) return out;
  const before = out.indexOf('\n## Other pages on fluentia.academy');
  return before === -1 ? `${out.trimEnd()}\n\n${section}` : `${out.slice(0, before + 1)}${section}\n${out.slice(before + 1)}`;
}

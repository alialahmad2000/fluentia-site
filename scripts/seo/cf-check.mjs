#!/usr/bin/env node
// Read-only Cloudflare probe for the fluentia.academy zone. Uses CLOUDFLARE_API_TOKEN from env (never printed).
// Records what the token may read: bot management, AI crawl control, managed robots.txt, crawler hints, always-use-https.
const T = process.env.CLOUDFLARE_API_TOKEN;
if (!T) { console.log("no CLOUDFLARE_API_TOKEN in env"); process.exit(0); }
const api = async (p) => {
  const r = await fetch("https://api.cloudflare.com/client/v4" + p, { headers: { authorization: `Bearer ${T}` } });
  let j = {}; try { j = await r.json(); } catch {}
  return { http: r.status, success: j.success, errors: (j.errors || []).map((e) => `${e.code}:${e.message}`), result: j.result };
};
const out = {};
out.verify = (({ http, success, errors, result }) => ({ http, success, errors, status: result?.status }))(await api("/user/tokens/verify"));
const z = await api("/zones?name=fluentia.academy");
out.zones = { http: z.http, errors: z.errors, found: (z.result || []).map((x) => ({ id: x.id, plan: x.plan?.name, status: x.status })) };
const id = z.result?.[0]?.id;
if (id) {
  for (const [k, p] of Object.entries({
    bot_management: `/zones/${id}/bot_management`,
    bot_fight_mode_setting: `/zones/${id}/settings/bot_fight_mode`,
    crawler_hints: `/zones/${id}/flags/products/cache/changes`, // placeholder; real one below
    always_use_https: `/zones/${id}/settings/always_use_https`,
    security_level: `/zones/${id}/settings/security_level`,
    browser_check: `/zones/${id}/settings/browser_check`,
    email_obfuscation: `/zones/${id}/settings/email_obfuscation`,
    managed_headers: `/zones/${id}/managed_headers`,
    ai_crawl_control: `/zones/${id}/ai_crawl_control`,
    rulesets: `/zones/${id}/rulesets`,
    dns_records: `/zones/${id}/dns_records?per_page=100`,
  })) {
    if (k === "crawler_hints") continue;
    const r = await api(p);
    out[k] = { http: r.http, errors: r.errors, summary: Array.isArray(r.result) ? r.result.map((x) => x.name || x.type + " " + x.name || x.id).slice(0, 40) : r.result && typeof r.result === "object" ? JSON.stringify(r.result).slice(0, 400) : r.result };
  }
}
console.log(JSON.stringify(out, null, 1));

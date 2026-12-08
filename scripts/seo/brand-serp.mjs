#!/usr/bin/env node
// Free brand-SERP probe via DuckDuckGo HTML (Bing-backed results) — an approximation of Google, may be rate-limited.
// CLI: node scripts/seo/brand-serp.mjs     Module: import { brandSerp } from "./brand-serp.mjs"
import { fileURLToPath } from "node:url";
export const BRAND_QUERIES = ["أكاديمية طلاقة", "أكاديمية طلاقة انجليزي", "طلاقة اكاديمية", "Fluentia Academy", "fluentia.academy", "فلونتيا"];

export async function brandSerp(queries = BRAND_QUERIES, delayMs = 2500) {
  const out = [];
  for (const q of queries) {
    try {
      const r = await fetch("https://html.duckduckgo.com/html/?kl=sa-ar&q=" + encodeURIComponent(q), { headers: { "user-agent": "Mozilla/5.0 (Macintosh) AppleWebKit/605 Safari/605", "accept-language": "ar-SA,ar;q=0.9,en;q=0.5" } });
      const h = await r.text();
      const urls = [...h.matchAll(/class="result__a"[^>]*href="([^"]+)"/g)].map((m) => { try { const u = new URL(m[1], "https://duckduckgo.com"); return decodeURIComponent(u.searchParams.get("uddg") || m[1]); } catch { return m[1]; } });
      const pos = urls.findIndex((u) => /fluentia\.academy/.test(u));
      out.push({ q, http: r.status, results: urls.length, fluentiaPosition: pos < 0 ? null : pos + 1, top5: urls.slice(0, 5).map((u) => u.slice(0, 90)) });
    } catch (e) {
      out.push({ q, http: 0, results: 0, fluentiaPosition: null, top5: [], error: String(e.message || e) });
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const row of await brandSerp()) console.log(JSON.stringify(row));
}

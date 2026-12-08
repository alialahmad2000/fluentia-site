#!/usr/bin/env node
// Free brand-SERP probe via DuckDuckGo HTML (Bing-backed results) — an approximation of Google, may be rate-limited.
const Q = ["أكاديمية طلاقة", "أكاديمية طلاقة انجليزي", "طلاقة اكاديمية", "Fluentia Academy", "fluentia.academy", "فلونتيا"];
for (const q of Q) {
  const r = await fetch("https://html.duckduckgo.com/html/?kl=sa-ar&q=" + encodeURIComponent(q), { headers: { "user-agent": "Mozilla/5.0 (Macintosh) AppleWebKit/605 Safari/605", "accept-language": "ar-SA,ar;q=0.9,en;q=0.5" } });
  const h = await r.text();
  const urls = [...h.matchAll(/class="result__a"[^>]*href="([^"]+)"/g)].map((m) => { try { const u = new URL(m[1], "https://duckduckgo.com"); return decodeURIComponent(u.searchParams.get("uddg") || m[1]); } catch { return m[1]; } });
  const pos = urls.findIndex((u) => /fluentia\.academy/.test(u));
  console.log(JSON.stringify({ q, http: r.status, results: urls.length, fluentiaPosition: pos < 0 ? null : pos + 1, top5: urls.slice(0, 5).map((u) => u.slice(0, 90)) }));
  await new Promise((r) => setTimeout(r, 2500));
}

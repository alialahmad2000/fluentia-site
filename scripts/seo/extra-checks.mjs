#!/usr/bin/env node
// Site-wide derived checks from crawl.json + live sitemap/llms files. Prints a report (also saved to extra-checks.txt by the caller).
import fs from "node:fs";
import path from "node:path";
import { SITE, BOTS, fetchChain } from "./lib.mjs";
const OUT = process.argv[2] || "docs/seo/audit-2026-12";
const c = JSON.parse(fs.readFileSync(path.join(OUT, "crawl.json"), "utf8"));
const R = c.records, P = (r) => decodeURIComponent(new URL(r.url).pathname);
const say = (...a) => console.log(...a);
say("## sitemap lastmod");
const lm = {}; for (const r of R) if (r.inSitemap) lm[r.lastmodSitemap || "none"] = (lm[r.lastmodSitemap || "none"] || 0) + 1;
say(JSON.stringify(lm));
say("## non-200 / redirecting crawled URLs"); for (const r of R) if (r.status !== 200 || r.redirectHops) say(r.status, r.redirectHops, P(r));
say("## sitemap URLs that redirect or aren't canonical-self");
for (const r of R.filter((r) => r.inSitemap && r.canonical)) if (new URL(r.canonical).href !== new URL(r.finalUrl || r.url).href) say("canonical differs:", r.url, "->", r.canonical);
say("## canonical host/slash form"); for (const r of R) if (r.canonical && !r.canonical.startsWith(SITE + "/")) say("off-site canonical", r.url, r.canonical);
say("## titles: brand suffix patterns, length, duplicates");
const suf = {}; const tl = {};
for (const r of R.filter((r) => r.title)) { const m = r.title.match(/[|—-]\s*([^|—-]+)$/); const s = m ? m[1].trim() : "(none)"; suf[s] = (suf[s] || 0) + 1; (tl[r.title] ||= []).push(P(r)); }
say(JSON.stringify(suf, null, 1));
for (const [t, ps] of Object.entries(tl)) if (ps.length > 1) say("DUP TITLE", t, ps.join(" "));
say("titles >60 chars:", R.filter((r) => (r.title || "").length > 60).map((r) => `${P(r)}(${r.title.length})`).join(", "));
say("desc <110 or >165:", R.filter((r) => r.description && (r.description.length < 110 || r.description.length > 165)).map((r) => `${P(r)}(${r.description.length})`).join(", "));
const dd = {}; for (const r of R) if (r.description) (dd[r.description] ||= []).push(P(r)); for (const [d, ps] of Object.entries(dd)) if (ps.length > 1) say("DUP DESC", ps.join(" "));
say("## pages w/o first-mention brand «أكاديمية طلاقة (Fluentia Academy)» in <title> or h1 — count with 'Fluentia' in title:", R.filter((r) => /fluentia/i.test(r.title || "")).length, "/", R.length);
say("## orphan-ish (<=1 internal inlink) indexable pages"); for (const r of R.filter((r) => r.inSitemap && r.inlinkCount <= 1)) say(r.inlinkCount, P(r));
say("## hreflang"); for (const r of R.filter((r) => r.hreflang?.length)) say(P(r), r.hreflang.map((h) => `${h.lang}=${h.href}`).join(" "));
say("## noindex/robots-meta oddities"); for (const r of R) if (!r.robotsMeta || /noindex/i.test(r.robotsMeta) || r.xRobots) say(P(r), r.robotsMeta, r.xRobots);
say("## og:image fetchable?");
const og = [...new Set(R.map((r) => r.ogImage).filter(Boolean))];
for (const u of og) { const { final } = await fetchChain(new URL(u, SITE).href, BOTS.Googlebot); if (!final || final.status !== 200) say("BAD og:image", u, final?.status); }
say("og images checked:", og.length);
say("## links with query-string variants (tracking) found on pages: sample"); 
say("## llms.txt / llms-full.txt");
for (const f of ["/llms.txt", "/llms-full.txt"]) {
  const { final } = await fetchChain(SITE + f, BOTS.GPTBot); const t = final.body;
  say(f, t.length, "bytes; lines", t.split("\n").length);
  for (const k of ["2021", "fluentia.us", "7052299927", "معهد الطلاقة", "500", "750", "1,500", "2,000", "3,000", "STEP", "TOEFL", "IELTS", "Telegram", "تيليجرام", "Moyasar", "مدا", "mada", "Apple Pay", "50 ر", "meeting", "/meeting", "hreflang", "tiktok", "instagram", "x.com", "app store", "qxsali", "المدينة"]) say("   ", k, (t.match(new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length);
}
say("## urls in llms.txt not in sitemap / vice versa");
const lt = (await fetchChain(SITE + "/llms.txt", BOTS.GPTBot)).final.body;
const lurls = new Set([...lt.matchAll(/https:\/\/fluentia\.academy[^\s)>\]]*/g)].map((m) => m[0].replace(/[.,;]+$/, "").replace(/\.md$/, "")));
const smset = new Set(c.records.filter((r) => r.inSitemap).map((r) => r.url.replace(/\/$/, "")));
for (const u of lurls) { const k = decodeURIComponent(u).replace(/\/$/, ""); if (![...smset].some((s) => decodeURIComponent(s) === k) && !/llms|\.md|app\.|wa\.me/.test(u)) say("in llms not sitemap:", u); }
for (const s of smset) if (![...lurls].some((u) => decodeURIComponent(u).replace(/\/$/, "") === decodeURIComponent(s))) say("in sitemap not llms.txt:", decodeURIComponent(s));

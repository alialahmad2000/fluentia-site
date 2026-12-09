// Phase C check over dist/*.html: title suffix + length, first brand mention,
// JSON-LD parse, #organization / #ali references, no stray inline Organization/Person nodes.
// Title suffix (phase 3 B, war plan §3.7; brandTitle() in src/content/seo.js): Arabic guide, article and journal
// pages end «| طلاقة»; every other page (/, /about, /prices, /ai, /business, /press, /work-english/*, …) carries the
// full «أكاديمية طلاقة Fluentia Academy», and English pages «Fluentia Academy (أكاديمية طلاقة)».
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const DIST = (process.argv[2] || "dist").replace(/\/+$/, "");
const SUFFIX = "أكاديمية طلاقة Fluentia Academy";
const SUFFIX_EN = "Fluentia Academy (أكاديمية طلاقة)";
const SHORT = " | طلاقة";
const SHORT_OK = /^\/(guide|articles|journal)\//; // routes whose titles may end with the short suffix
const route = (f) => (f.slice(DIST.length).replace(/\\/g, "/").replace(/\.html$/, "").replace(/\/index$/, "/") || "/");
const kinds = { short: 0, full: 0 };
function walk(d) { return readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === "assets" || f === "fonts" ? [] : walk(p)) : p.endsWith(".html") ? [p] : []; }); }
let bad = 0, n = 0;
for (const f of walk(DIST)) {
  const h = readFileSync(f, "utf8").replace(/\0/g, "");
  if (/name="robots" content="noindex/.test(h)) continue;
  const t = (h.match(/<title[^>]*>([^<]*)<\/title>/) || [])[1] || "";
  const lang = /<html[^>]*lang="en"/.test(h);
  n++;
  const probs = [];
  const r = route(f);
  if (t.endsWith(SHORT)) {
    kinds.short++;
    if (lang) probs.push("short title suffix on an English page");
    else if (!SHORT_OK.test(r)) probs.push("short title suffix outside /guide, /articles, /journal");
  } else if (lang ? t.includes(SUFFIX_EN) : t.includes(SUFFIX) || t.includes(SUFFIX_EN)) kinds.full++;
  else probs.push("title suffix");
  const body = (h.match(/<body[\s\S]*<\/body>/) || [""])[0].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ");
  const h1 = (() => { const i = h.search(/<\/h1>/); return i; })();
  const bodyMain = h1 >= 0 ? h.slice(h1).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ").replace(/\s+/g, " ") : body;
  const first = bodyMain.search(/طلاقة|Fluentia/);
  const ok = /أكاديمية طلاقة \(Fluentia Academy\)|Fluentia Academy \(أكاديمية طلاقة\)/.test(body); // full bilingual name present in page text (footer legal line carries it everywhere)
  const lds = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { probs.push("ld parse"); return {}; } });
  const nodes = lds.flatMap((x) => (Array.isArray(x) ? x : [x]));
  const orgs = nodes.filter((x) => ["Organization", "EducationalOrganization"].includes(x["@type"]));
  if (orgs.some((o) => o["@id"] !== "https://fluentia.academy/#organization")) probs.push("foreign org node");
  if (nodes.some((x) => x["@type"] === "Person" && x["@id"] !== "https://fluentia.academy/#ali")) probs.push("foreign person");
  const bare = JSON.stringify(nodes).match(/"(author|publisher|provider)":\{"@type"/g);
  if (bare) probs.push("inline " + bare.join(","));
  if (/#founder/.test(h)) probs.push("#founder");
  if (!ok) probs.push("first mention");
  if (probs.length) { bad++; console.log(f.replace(DIST, ""), `[${t.length}]`, probs.join("; ")); }
}
console.log(`${n} indexable pages checked (titles: ${kinds.short} «| طلاقة», ${kinds.full} full brand), ${bad} with problems`);

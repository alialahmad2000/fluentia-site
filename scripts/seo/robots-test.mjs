#!/usr/bin/env node
// Evaluates live robots.txt with Google semantics (prefix match, * and $, longest rule wins, Allow wins ties).
// Usage: node scripts/seo/robots-test.mjs [path ...]  (default: every URL path in crawl.json)
import fs from "node:fs";
const SITE = process.env.SEO_SITE || "https://fluentia.academy";
const txt = await (await fetch(SITE + "/robots.txt")).text();
// group parsing: consecutive UA lines share the rule block
const groups = []; let cur = null, lastWasUA = false;
for (const raw of txt.split("\n")) {
  const l = raw.replace(/#.*/, "").trim(); if (!l) continue;
  const [k, ...v] = l.split(":"); const key = k.toLowerCase(), val = v.join(":").trim();
  if (key === "user-agent") { if (!lastWasUA) { cur = { uas: [], rules: [] }; groups.push(cur); } cur.uas.push(val.toLowerCase()); lastWasUA = true; }
  else if (key === "allow" || key === "disallow") { cur.rules.push({ allow: key === "allow", path: val }); lastWasUA = false; }
  else lastWasUA = false;
}
const toRe = (p) => new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
export function allowed(ua, path) {
  const g = groups.find((g) => g.uas.includes(ua.toLowerCase())) || groups.find((g) => g.uas.includes("*"));
  let best = null;
  for (const r of g.rules) { if (!r.path) continue; if (toRe(r.path).test(path)) { if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r; } }
  return { ok: !best || best.allow, rule: best ? (best.allow ? "Allow: " : "Disallow: ") + best.path : null };
}
let paths = process.argv.slice(2);
if (!paths.length) { const c = JSON.parse(fs.readFileSync("docs/seo/audit-2026-12/crawl.json", "utf8")); paths = c.records.map((r) => new URL(r.url).pathname); }
const blocked = paths.map((p) => [p, allowed("Googlebot", p)]).filter(([, a]) => !a.ok);
console.log(`checked ${paths.length} paths as Googlebot; blocked: ${blocked.length}`);
for (const [p, a] of blocked) console.log("  BLOCKED", decodeURIComponent(p), "by", a.rule);

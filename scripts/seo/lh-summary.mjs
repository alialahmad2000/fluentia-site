#!/usr/bin/env node
import fs from "node:fs"; import path from "node:path";
const dir = (process.argv[2] || "docs/seo/audit-2026-12") + "/lighthouse";
const rows = ["| Page | Perf | A11y | BP | SEO | LCP | CLS | TBT (INP proxy) | FCP | Total JS KB | Image KB | Total KB |", "|---|---|---|---|---|---|---|---|---|---|---|---|"];
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const a = j.audits, c = j.categories, rt = a["resource-summary"].details.items;
  const kb = (t) => Math.round(((rt.find((i) => i.resourceType === t) || {}).transferSize || 0) / 1024);
  rows.push(`| ${new URL(j.finalDisplayedUrl || j.finalUrl).pathname} | ${Math.round(c.performance.score * 100)} | ${Math.round(c.accessibility.score * 100)} | ${Math.round(c["best-practices"].score * 100)} | ${Math.round(c.seo.score * 100)} | ${a["largest-contentful-paint"].displayValue} | ${a["cumulative-layout-shift"].displayValue} | ${a["total-blocking-time"].displayValue} | ${a["first-contentful-paint"].displayValue} | ${kb("script")} | ${kb("image")} | ${kb("total")} |`);
}
fs.writeFileSync(path.join(dir, "..", "lighthouse.md"), `# Lighthouse mobile baseline (${new Date().toISOString().slice(0, 10)})\n\nDefault mobile emulation, simulated 4G throttling, production fluentia.academy, from one residential Mac (single run each; expect +-10% noise). INP is a field metric Lighthouse cannot measure; Total Blocking Time is the lab proxy. Raw JSON in \`lighthouse/\`.\n\n${rows.join("\n")}\n`);
console.log(rows.join("\n"));

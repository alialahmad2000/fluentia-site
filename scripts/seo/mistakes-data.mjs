#!/usr/bin/env node
// Re-runnable: SELECT-only aggregates -> docs/seo/data/saudi-mistakes.json
// Token: env SUPABASE_ACCESS_TOKEN or SUPABASE_ACCESS_TOKEN=... in ~/fluentia-autopilot/.env (never printed).
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const PROJECT = "nmjexpuycmqcxuxljier";
let token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  const env = readFileSync(join(homedir(), "fluentia-autopilot/.env"), "utf8");
  token = env.match(/^SUPABASE_ACCESS_TOKEN=(.+)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "");
}
if (!token) { console.error("no token"); process.exit(1); }
const sql = readFileSync(join(here, "mistakes-data.sql"), "utf8");
const blocks = sql.split(/^-- name: /m).slice(1).map((b) => { const i = b.indexOf("\n"); return [b.slice(0, i).trim(), b.slice(i + 1).replace(/^--.*$/gm, "").trim()]; });
const out = { project: PROJECT, ran_at: new Date().toISOString().slice(0, 10), source: "student_mistake_occurrences + mistake_rules (aggregates only)" };
for (const [name, q] of blocks) {
  if (!/^\s*select\b/i.test(q) || /;\s*\S/.test(q)) throw new Error("only a single SELECT per block: " + name);
  const r = await fetch(`https://api.supabase.com/v1/projects/${PROJECT}/database/query`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ query: q }) });
  if (!r.ok) throw new Error(name + " HTTP " + r.status + " " + (await r.text()).slice(0, 200));
  out[name] = await r.json();
}
writeFileSync(join(here, "../../docs/seo/data/saudi-mistakes.json"), JSON.stringify(out, null, 2) + "\n");
console.log("ok", Object.keys(out).join(","));

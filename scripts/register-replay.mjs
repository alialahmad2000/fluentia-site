#!/usr/bin/env node
/**
 * Replay registrations that were caught by the outage fallback (functions/api/register-fallback.js) into the real
 * system (Supabase edge function register-interest). DRY-RUN by default: it only lists.
 *
 *   node scripts/register-replay.mjs --namespace-id <KV id>                 # list pending entries
 *   node scripts/register-replay.mjs --namespace-id <KV id> --send          # replay them
 *   (local test: --namespace-id REGISTER_FALLBACK --local --persist-to <dir>)
 *
 * Safe to run twice: the same submission_id is sent, register-interest is idempotent on it (no second lead, no second
 * alert), and each entry is MARKED (status "replayed" / "rejected", kept 90 days) rather than deleted.
 * Pacing: the endpoint allows 5 requests / 10 min per IP. With SUPABASE_SERVICE_ROLE_KEY in the environment the limit is
 * skipped; without it the script waits ~125 s between sends. 4xx = the endpoint refused the data → marked "rejected" (look at
 * it by hand); 5xx / network = left pending for the next run. It fires no analytics (this is a server-side script).
 * KV access goes through `wrangler` (your own `wrangler login`); this script never reads or prints a token.
 */
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const SEND = flag("--send");
const ENDPOINT = val("--endpoint") || "https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/register-interest";
const kvArgs = val("--namespace-id") ? ["--namespace-id", val("--namespace-id"), ...(flag("--local") ? ["--local", ...(val("--persist-to") ? ["--persist-to", val("--persist-to")] : [])] : ["--remote"])] : null;
if (!kvArgs) { console.error("Need --namespace-id <id> (local test: --namespace-id REGISTER_FALLBACK --local --persist-to <dir>)."); process.exit(2); }

const wr = (sub, extra = []) => execFileSync("npx", ["wrangler", "kv", "key", ...sub, ...kvArgs, ...extra], { encoding: "utf8", env: { ...process.env, WRANGLER_HIDE_BANNER: "true" }, stdio: ["ignore", "pipe", "pipe"] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const keys = JSON.parse(wr(["list"], ["--prefix", "lead:"]));
const entries = [];
for (const k of keys) {
  let e; try { e = JSON.parse(wr(["get", k.name], ["--text"])); } catch { console.log(`? ${k.name}  (unreadable, skipped)`); continue; }
  entries.push({ key: k.name, e });
}
const pending = entries.filter((x) => x.e.status === "pending");
console.log(`${entries.length} entries, ${pending.length} pending${SEND ? "" : "   (dry run: nothing sent; add --send)"}`);
for (const { key, e } of entries) console.log(`${e.status.padEnd(9)} ${key.slice(5, 13)}…  ${e.received_at}  ${e.lead.test ? "[QA] " : ""}${e.lead.name}  ${e.lead.phone}  ${e.lead.form_location}`);
if (!SEND) process.exit(0);

const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
let n = 0;
for (const { key, e } of pending) {
  if (n++ && !service) { console.log("  waiting 125 s (rate limit)…"); await sleep(125000); }
  const headers = { "content-type": "application/json", origin: "https://fluentia.academy" };
  if (service) headers.authorization = `Bearer ${service}`;
  let status = 0, body = null;
  try {
    const res = await fetch(ENDPOINT, { method: "POST", headers, body: JSON.stringify({ ...e.lead, via: "fallback", received_at: e.received_at }) });
    status = res.status; try { body = await res.json(); } catch { /* none */ }
  } catch (err) { console.log(`  ${key.slice(5, 13)}… network error, left pending`); continue; }
  if (status === 200 && body && body.ok) {
    wr(["put", key, JSON.stringify({ ...e, status: "replayed", replayed_at: new Date().toISOString(), result: { repeat: !!body.repeat } })], ["--ttl", String(90 * 86400)]);
    console.log(`  ${key.slice(5, 13)}… replayed (${body.repeat ? "was already in the system" : "new lead"})`);
  } else if (status >= 400 && status < 500 && status !== 429) {
    wr(["put", key, JSON.stringify({ ...e, status: "rejected", replayed_at: new Date().toISOString(), result: { status, error: body && body.error } })], ["--ttl", String(90 * 86400)]);
    console.log(`  ${key.slice(5, 13)}… REJECTED ${status} ${body && body.error} — marked, check by hand`);
  } else {
    console.log(`  ${key.slice(5, 13)}… ${status} — left pending`);
  }
}

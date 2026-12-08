#!/usr/bin/env node
// Rendered-vs-raw text comparison. Needs playwright-core (not a repo dependency):
//   PW_MODULE=/path/to/node_modules/playwright-core node scripts/seo/render-gap.mjs [outDir]
// Reads <outDir>/crawl.json, renders each 200 HTML page with system Chrome (analytics blocked,
// so the audit does not fire pixels), writes <outDir>/render-gap.json.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pool, wordCount } from "./lib.mjs";

const OUT = process.argv[2] || "docs/seo/audit-2026-12";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_MODULE || "playwright-core");
const crawl = JSON.parse(fs.readFileSync(path.join(OUT, "crawl.json"), "utf8"));
const pages = crawl.records.filter((r) => r.status === 200 && r.title !== undefined);
const BLOCK = /(googletagmanager|google-analytics|doubleclick|googleadservices|tiktok|facebook|fbcdn|clarity\.ms|hotjar|analytics|posthog|sentry)/i;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const results = await pool(pages, 3, async (rec) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, userAgent: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html) Chrome/120 Safari/537.36" });
  await ctx.route("**/*", (route) => (BLOCK.test(route.request().url()) ? route.abort() : route.continue()));
  const page = await ctx.newPage();
  let out;
  try {
    await page.goto(rec.url, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(1500);
    const d = await page.evaluate(() => ({ text: document.body.innerText, h1: [...document.querySelectorAll("h1")].map((h) => h.innerText), title: document.title }));
    const rendered = wordCount(d.text);
    out = { url: rec.url, rawWords: rec.rawWords, renderedWords: rendered, ratio: rendered ? +(rec.rawWords / rendered).toFixed(2) : null, renderedH1: d.h1.length, renderedTitle: d.title };
  } catch (e) {
    out = { url: rec.url, rawWords: rec.rawWords, error: String(e.message).slice(0, 120) };
  }
  await ctx.close();
  process.stderr.write(`${out.ratio ?? "ERR"} ${rec.url}\n`);
  return out;
});
await browser.close();
fs.writeFileSync(path.join(OUT, "render-gap.json"), JSON.stringify(results, null, 1));
const bad = results.filter((r) => r.error || r.ratio === null || r.ratio < 0.8);
console.log(`pages: ${results.length}; below 80% raw/rendered or errors: ${bad.length}`);
for (const b of bad) console.log(JSON.stringify(b));

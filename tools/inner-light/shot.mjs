#!/usr/bin/env node
/**
 * shot.mjs — Playwright screenshot + flat-design audit for the inner-pages redesign.
 *
 *   node tools/inner-light/shot.mjs <baseUrl> <outDir> [paths…] [--widths 390,1440] [--no-images]
 *
 * Playwright is NOT a dependency of this repo. It is resolved at run time (first hit wins):
 *   $PLAYWRIGHT_DIR (a node_modules folder or the package folder), ./node_modules, the fluentia-lms checkout
 *   (~/projects/fluentia-lms/node_modules, v1.60, matches the cached chromium-1223 in ~/Library/Caches/ms-playwright),
 *   the npx cache, the global modules. Nothing is installed.
 *
 * Per path and width (default 390 and 1440) it:
 *   - blocks analytics/ad hosts (TikTok, Google tag/analytics, OpenAI oaiq, Meta, Clarity…) so QA never pollutes ads data,
 *   - loads the page, scrolls through it in steps (reveal-on-scroll animations fire), returns to the top,
 *   - saves <outDir>/<slug>-<width>-full.png and -viewport.png (skip with --no-images),
 *   - reports: horizontal overflow (scrollWidth > innerWidth + the widest offenders), console errors, page errors, failed
 *     requests (non-blocked), computed body/html background, theme-color, any background-image gradient, any
 *     box-shadow with a blur (glow), any filter/backdrop-filter blur, the font-family of every heading, h1 font,
 *     serif Latin in headings, and any visible text element with fixed-dark background.
 * A JSON report is written to <outDir>/report.json and a short table to stdout. Images stay out of git: keep outDir outside the repo.
 * Exit code 1 when any page has overflow, errors, a gradient, a glow, a blur or a serif heading.
 */
import { CHROMIUM_ARGS } from "./pages-dev-route.mjs";
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { execSync } from "node:child_process";

function loadPlaywright() {
  const home = homedir();
  const dirs = [process.env.PLAYWRIGHT_DIR, join(process.cwd(), "node_modules"), join(home, "projects/fluentia-lms/node_modules")].filter(Boolean);
  try { dirs.push(execSync("ls -d " + join(home, ".npm/_npx/*/node_modules") + " 2>/dev/null", { encoding: "utf8" }).trim().split("\n")); } catch {}
  try { dirs.push(join(execSync("npm root -g", { encoding: "utf8" }).trim())); } catch {}
  for (const d of dirs.flat().filter(Boolean)) {
    for (const cand of [join(d, "playwright"), d]) {
      if (!existsSync(join(cand, "package.json"))) continue;
      try { return createRequire(join(cand, "package.json"))(cand); } catch {}
    }
  }
  throw new Error("playwright not found. Set PLAYWRIGHT_DIR=<path to a node_modules containing playwright> (e.g. ~/projects/fluentia-lms/node_modules)");
}

const BLOCK = /(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|googleadservices\.com|analytics\.tiktok\.com|business-api\.tiktok\.com|ads\.tiktok\.com|tiktok\.com|bzrcdn\.openai\.com|openai\.com|connect\.facebook\.net|facebook\.com|clarity\.ms|hotjar\.com|snap\.licdn\.com|px\.ads\.linkedin\.com|sentry\.io)$/i;

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const widthsArg = flag("--widths");
const noImages = args.includes("--no-images") && !!args.splice(args.indexOf("--no-images"), 1);
const [baseUrl, outDir, ...paths] = args;
if (!baseUrl || !outDir) { console.error("usage: shot.mjs <baseUrl> <outDir> [paths…] [--widths 390,1440] [--no-images]"); process.exit(2); }
const widths = (widthsArg || "390,1440").split(",").map(Number);
const targets = paths.length ? paths : ["/"];
mkdirSync(outDir, { recursive: true });

/** runs in the page: collects every flat-design violation + facts. */
function audit() {
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const sel = (el) => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const out = { gradients: [], glows: [], blurs: [], overflow: [], headingFonts: {}, serifHeadings: [], darkBlocks: [] };
  const all = document.querySelectorAll("body *");
  const W = window.innerWidth;
  for (const el of all) {
    const cs = getComputedStyle(el);
    const bgi = cs.backgroundImage;
    if (/gradient\(/.test(bgi) && vis(el)) out.gradients.push(sel(el) + " :: " + bgi.slice(0, 90));
    for (const pseudo of ["::before", "::after"]) {
      const pc = getComputedStyle(el, pseudo);
      if (pc.content !== "none" && pc.display !== "none" && +pc.opacity > 0.02 && vis(el) && /gradient\(/.test(pc.backgroundImage)) out.gradients.push(sel(el) + pseudo + " :: " + pc.backgroundImage.slice(0, 90));
    }
    if (cs.boxShadow && cs.boxShadow !== "none" && vis(el)) {
      // a glow = a shadow with blur > 0 and (large blur or non-neutral colour). Plain "0 0 0 1px" rings are fine.
      for (const part of cs.boxShadow.split(/,(?![^(]*\))/)) {
        const nums = part.match(/-?\d+(\.\d+)?px/g) || [];
        const blur = nums[2] ? parseFloat(nums[2]) : 0;
        if (blur > 0) out.glows.push(sel(el) + " :: " + part.trim().slice(0, 80));
      }
    }
    if (cs.textShadow && cs.textShadow !== "none") out.glows.push(sel(el) + " text-shadow :: " + cs.textShadow.slice(0, 60));
    const f = cs.filter, bf = cs.backdropFilter || cs.webkitBackdropFilter;
    if (/blur\(/.test(f || "") && vis(el)) out.blurs.push(sel(el) + " filter :: " + f);
    if (/blur\(/.test(bf || "") && vis(el)) out.blurs.push(sel(el) + " backdrop-filter :: " + bf);
    const r = el.getBoundingClientRect();
    if (r.right > W + 1 && vis(el) && cs.position !== "fixed" && out.overflow.length < 8) {
      let p = el.parentElement, clipped = false; while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o !== "visible") { clipped = true; break; } p = p.parentElement; }
      if (!clipped) out.overflow.push(sel(el) + ` right=${Math.round(r.right)}`);
    }
    if (/^H[1-6]$/.test(el.tagName) && vis(el)) {
      const ff = cs.fontFamily; out.headingFonts[ff] = (out.headingFonts[ff] || 0) + 1;
      const first = ff.split(",")[0].replace(/["']/g, "").trim();
      if (/(serif|georgia|times|playfair|garamond|merriweather|lora|baskerville|cormorant|noto serif|dm serif)/i.test(ff.split(",").slice(0, 2).join(",")) && !/sans/i.test(first)) out.serifHeadings.push(sel(el) + " :: " + ff.slice(0, 60));
    }
    // large visible dark surfaces
    if (r.width > W * 0.6 && r.height > 120 && vis(el)) {
      const m = cs.backgroundColor.match(/\d+(\.\d+)?/g);
      if (m && m.length >= 3 && (m[3] === undefined || +m[3] > 0.5)) { const lum = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; if (lum < 0.25) out.darkBlocks.push(sel(el) + ` ${cs.backgroundColor} ${Math.round(r.width)}x${Math.round(r.height)}`); }
    }
  }
  out.scrollWidth = document.documentElement.scrollWidth; out.innerWidth = W; out.bodyScrollWidth = document.body.scrollWidth;
  out.hOverflow = out.scrollWidth > W + 1 || out.bodyScrollWidth > W + 1;
  out.bodyBg = getComputedStyle(document.body).backgroundColor; out.htmlBg = getComputedStyle(document.documentElement).backgroundColor;
  // effective page ground: first opaque background found climbing from what is painted at the top-centre and mid-page
  const eff = (x, y) => { let el = document.elementFromPoint(x, y); while (el) { const c = getComputedStyle(el).backgroundColor; const m = c.match(/[\d.]+/g); if (m && (m[3] === undefined || +m[3] > 0.9)) return c; el = el.parentElement; } return "transparent"; };
  out.effectiveBg = { top: eff(W / 2, 200), mid: eff(W / 2, Math.round(window.innerHeight / 2)) };
  out.bodyBgImage = getComputedStyle(document.body).backgroundImage;
  out.themeColor = document.querySelector('meta[name="theme-color"]')?.content || null;
  out.h1 = [...document.querySelectorAll("h1")].map((h) => ({ text: h.textContent.trim().replace(/\s+/g, " ").slice(0, 80), font: getComputedStyle(h).fontFamily, size: getComputedStyle(h).fontSize, weight: getComputedStyle(h).fontWeight }));
  out.bodyFont = getComputedStyle(document.body).fontFamily;
  out.docHeight = document.documentElement.scrollHeight;
  out.title = document.title;
  out.hasRoot = !!document.querySelector("#root")?.children.length;
  out.visibleTextLength = document.body.innerText.length;
  return out;
}

const slug = (p) => (p === "/" ? "home" : p.replace(/^\//, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/-+$/, "").slice(0, 50) || "page");
const { chromium } = loadPlaywright();
const browser = await chromium.launch({ args: CHROMIUM_ARGS });
const report = []; let bad = 0;
try {
  for (const p of targets) for (const w of widths) {
    const mobile = w < 700;
    const ctx = await browser.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, locale: "ar-SA",
      userAgent: mobile ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1" : undefined });
    const page = await ctx.newPage();
    const errors = [], pageErrors = [], failed = []; let blocked = 0;
    await page.route("**/*", (route) => { try { if (BLOCK.test(new URL(route.request().url()).hostname)) { blocked++; return route.abort(); } } catch {} return route.continue(); });
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
    page.on("pageerror", (e) => pageErrors.push(String(e.message || e).slice(0, 200)));
    page.on("requestfailed", (r) => { if (!BLOCK.test(new URL(r.url()).hostname)) failed.push(r.url().slice(0, 140) + " " + (r.failure()?.errorText || "")); });
    const url = baseUrl.replace(/\/$/, "") + p;
    let res; try { res = await page.goto(url, { waitUntil: "load", timeout: 45000 }); } catch (e) { pageErrors.push("goto: " + e.message.slice(0, 120)); }
    await page.waitForTimeout(700);
    // scroll through so reveal animations fire, then back to top
    await page.evaluate(async () => {
      // P10: html.il-html has scroll-behavior:smooth, so scrollTo() animated and the viewport shot was taken mid-scroll
      // (the hero looked tucked under the header). Jump instead.
      document.documentElement.style.scrollBehavior = "auto";
      const step = Math.max(200, Math.round(window.innerHeight * 0.6)); const total = () => document.documentElement.scrollHeight;
      for (let y = 0; y < total(); y += step) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
      window.scrollTo(0, total()); await new Promise((r) => setTimeout(r, 300)); window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300));
    });
    await page.waitForTimeout(500);
    const a = await page.evaluate(audit);
    const base = `${slug(p)}-${w}`;
    if (!noImages) {
      await page.screenshot({ path: join(outDir, `${base}-viewport.png`) });
      await page.screenshot({ path: join(outDir, `${base}-full.png`), fullPage: true });
    }
    const issues = [];
    if (a.hOverflow) issues.push(`H-OVERFLOW scrollWidth ${a.scrollWidth}>${a.innerWidth}`);
    if (pageErrors.length) issues.push(`${pageErrors.length} page error(s)`);
    if (errors.length) issues.push(`${errors.length} console error(s)`);
    if (a.gradients.length) issues.push(`${a.gradients.length} gradient(s)`);
    if (a.glows.length) issues.push(`${a.glows.length} glow/shadow(s)`);
    if (a.blurs.length) issues.push(`${a.blurs.length} blur(s)`);
    if (a.serifHeadings.length) issues.push(`${a.serifHeadings.length} serif heading(s)`);
    if (issues.length) bad++;
    report.push({ path: p, width: w, status: res?.status() ?? 0, blockedAnalyticsRequests: blocked, issues, errors, pageErrors, failed: failed.slice(0, 8), ...a });
    console.log(`${p.padEnd(26)} ${String(w).padStart(4)}  ${res?.status() ?? "ERR"}  bg=${a.effectiveBg.mid} theme=${a.themeColor}  ${issues.length ? "ISSUES: " + issues.join(", ") : "ok"}  [${a.darkBlocks.length} dark block(s)]`);
    await ctx.close();
  }
} finally { await browser.close(); }
writeFileSync(join(outDir, "report.json"), JSON.stringify(report, null, 1));
console.log(`\n${report.length} shots, ${bad} with issues. report: ${join(outDir, "report.json")}`);
process.exitCode = bad ? 1 : 0;

#!/usr/bin/env node
/**
 * top.mjs — viewport shot of the TOP of a page (scrollY 0, never scrolled), for hero checks.
 *
 *   node tools/inner-light/top.mjs <baseUrl> <outDir> [paths…] [--widths 390,1440] [--scroll N]
 *
 * Cookie consent is pre-set (essential only) so the banner does not cover the hero, reduced motion is on,
 * analytics hosts are blocked (same list as shot.mjs). For each shot it also prints the gap between the
 * bottom of the fixed header and the first visible text of <main> (the eyebrow/crumbs/H1): the
 * "hero tucked under the header" check. --scroll N takes the shot at scrollY N instead.
 * --el <css selector> screenshots that element (the first match) instead of the viewport, e.g. a CTA band.
 */
import { CHROMIUM_ARGS } from "./pages-dev-route.mjs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { loadPlaywright, BLOCK, slug } from "./lib.mjs";

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const widths = (flag("--widths") || "390,1440").split(",").map(Number);
const scrollY = Number(flag("--scroll") || 0);
const elSel = flag("--el");
const [baseUrl, outDir, ...paths] = args;
if (!baseUrl || !outDir) { console.error("usage: top.mjs <baseUrl> <outDir> [paths…] [--widths 390,1440] [--scroll N]"); process.exit(2); }
mkdirSync(outDir, { recursive: true });

const { chromium } = loadPlaywright();
const browser = await chromium.launch({ args: CHROMIUM_ARGS });
try {
  for (const p of paths.length ? paths : ["/"]) for (const w of widths) {
    const mobile = w < 700;
    const ctx = await browser.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, locale: "ar-SA", reducedMotion: "reduce" });
    await ctx.addInitScript(() => { try { localStorage.setItem("fluentia_cookie_consent_v1", JSON.stringify({ essential: true, analytics: false, marketing: false, decidedAt: new Date().toISOString() })); } catch {} });
    const page = await ctx.newPage();
    await page.route("**/*", (r) => { try { if (BLOCK.test(new URL(r.request().url()).hostname)) return r.abort(); } catch {} return r.continue(); });
    await page.goto(baseUrl.replace(/\/$/, "") + p, { waitUntil: "load", timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(900);
    if (scrollY) { await page.evaluate((y) => window.scrollTo(0, y), scrollY); await page.waitForTimeout(400); }
    const gap = await page.evaluate(() => {
      const head = document.querySelector(".il-header, header");
      const hb = head ? head.getBoundingClientRect().bottom : 0;
      const main = document.querySelector("main") || document.body;
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (!n.textContent.trim()) continue;
        const el = n.parentElement; const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none" || el.closest("[hidden],.il-vh,.il-skip,[aria-hidden=true]")) continue;
        const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
        if (b.width < 1 || b.height < 1) continue;
        return { headerBottom: Math.round(hb), firstTextTop: Math.round(b.top), gap: Math.round(b.top - hb), text: n.textContent.trim().slice(0, 40) };
      }
      return null;
    });
    if (elSel) {
      const loc = page.locator(elSel).first();
      const file = join(outDir, `${slug(p)}-${w}-el-${elSel.replace(/[^A-Za-z0-9]+/g, "_").slice(0, 30)}.png`);
      try { await loc.scrollIntoViewIfNeeded({ timeout: 5000 }); await page.waitForTimeout(300); await loc.screenshot({ path: file, timeout: 10000 }); console.log(`${p} ${w} el ${elSel} -> ${file}`); }
      catch (e) { console.log(`${p} ${w} el ${elSel}: not found (${e.message.split("\n")[0].slice(0, 80)})`); }
      await ctx.close(); continue;
    }
    await page.screenshot({ path: join(outDir, `${slug(p)}-${w}-top${scrollY ? "-" + scrollY : ""}.png`) });
    console.log(`${p.padEnd(28)} ${String(w).padStart(4)}  gap=${gap ? gap.gap : "?"}px  (header ${gap?.headerBottom}, first text ${gap?.firstTextTop} «${gap?.text}»)`);
    await ctx.close();
  }
} finally { await browser.close(); }

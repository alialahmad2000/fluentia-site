/* Shared helpers for the inner-light QA tools (top.mjs, selfcheck.mjs). shot.mjs keeps its own copy. */
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { execSync } from "node:child_process";

/** Playwright is not a dependency of this repo: resolve it at run time (see shot.mjs for the search order). */
export function loadPlaywright() {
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
  throw new Error("playwright not found. Set PLAYWRIGHT_DIR=<node_modules containing playwright>");
}

/** analytics / ad hosts: QA visits must never reach them. */
export const BLOCK = /(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|googleadservices\.com|analytics\.tiktok\.com|business-api\.tiktok\.com|ads\.tiktok\.com|tiktok\.com|bzrcdn\.openai\.com|openai\.com|connect\.facebook\.net|facebook\.com|clarity\.ms|hotjar\.com|snap\.licdn\.com|px\.ads\.linkedin\.com|sentry\.io)$/i;

export const slug = (p) => (p === "/" ? "home" : decodeURIComponent(p).replace(/^\//, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/-+$/, "").slice(0, 50) || "page");

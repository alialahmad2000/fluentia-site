/**
 * lastmod.mjs — compute per-URL lastmod from GIT history and write scripts/seo-lastmod.json.
 *
 * Why a committed file and not git-at-build: Cloudflare Pages builds from a shallow clone, where
 * every file would get the build commit's date (= build time, the thing Google learns to ignore).
 * Run `npm run seo:lastmod` after content commits and commit the JSON; scripts/build-sitemaps.mjs
 * reads it. Articles use their own dateModified (data), everything else the last commit that
 * touched the files behind the URL.
 *
 * Paths listed here are the SOURCE files per URL; a URL with no entry keeps its sitemap lastmod.
 */
import { JOB_SLUGS } from "../../src/pages/careers/jobSlugs.js";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "scripts", "seo-lastmod.json");

const gitDate = (paths) => {
  const ex = paths.filter((p) => existsSync(join(ROOT, p)));
  if (!ex.length) return null;
  // A commit whose message says «byte-identical» changed the source but not the rendered page (e.g. a price
  // written as {{price:*}} instead of the digits): it is not a content change, so it does not move lastmod.
  const d = execFileSync("git", ["log", "-1", "--format=%cs", "--invert-grep", "--grep=byte-identical", "--", ...ex], { cwd: ROOT, encoding: "utf8" }).trim();
  return d || null;
};

const map = {
  "/": ["index.html", "src/pages/landing-preview", "src/pages/next"],
  "/join": ["src/pages/apply/JoinApply.legacy.jsx", "src/content/paidMeeting.js"],
  "/private": ["src/pages/private"],
  "/step": ["src/pages/programs"],
  "/ielts": ["src/pages/programs"],
  "/meeting": ["src/pages/meeting", "src/content/paidMeeting.js"],
  "/stories": ["src/pages/stories", "content/stories"],
  "/level-test": ["src/pages/level-test-v2"],
  "/partners": ["src/pages/partners"],
  "/partners/terms": ["src/pages/partners"],
  "/about": ["src/pages/AboutPage.jsx"],
  "/careers": ["src/pages/careers"],
  "/en/careers": ["src/pages/careers"],
  ...Object.fromEntries(JOB_SLUGS.flatMap((s) => [[`/careers/${s}`, ["src/pages/careers"]], [`/en/careers/${s}`, ["src/pages/careers"]]])),
  "/privacy": ["src/pages/PrivacyPolicy.jsx", "src/content/legal.js"],
  "/terms": ["src/pages/TermsOfService.jsx", "src/content/legal.js"],
  "/subscription-policy": ["src/pages/SubscriptionPolicy.jsx", "src/content/legal.js"],
  "/complaints": ["src/pages/ComplaintsPolicy.jsx", "src/content/legal.js"],
  "/verbs": ["src/pages/verbs", "src/content/irregularVerbs.js"],
  "/work-english": ["src/content/workEnglish.js", "src/pages/work"],
  "/journal": ["src/pages/journal/JournalIndex.jsx", "src/content/journal/index.js"],
  "/articles": ["src/pages/articles/ArticlesIndex.jsx"],
  "/mac": ["public/mac"],
  // Sprint 100K P5 pages (17fa41e)
  "/waves": ["src/pages/sprint/WavesPage.jsx", "src/pages/sprint/SprintShell.jsx", "src/content/sprintPages.js"],
  "/executive": ["src/pages/executive", "src/pages/sprint/ExecutiveForm.jsx", "src/content/sprintPages.js"],
};

/** url -> source files behind it (also used by indexnow.mjs to map a git diff to URLs). */
export async function urlSources() {
  const src = { ...map };
  for (const f of readdirSync(join(ROOT, "content/guide"))) {
    if (!f.endsWith(".md") || f === "README.md") continue;
    const slug = f.replace(/\.md$/, "");
    // a page with `path:` in its frontmatter lives there (/prices, /business, /ai: phase 3 B)
    const fmPath = readFileSync(join(ROOT, "content/guide", f), "utf8").match(/^---\n[\s\S]*?^path:\s*(\S+)\s*$/m)?.[1];
    src[fmPath || (slug === "index" ? "/guide/" : slug === "en-about" ? "/en/about" : slug === "press" ? "/press" : slug === "en-press" ? "/en/press" : `/guide/${slug}`)] = [`content/guide/${f}`];
  }
  for (const f of readdirSync(join(ROOT, "src/content/work-english"))) src[`/work-english/${f.replace(/\.js$/, "")}`] = [`src/content/work-english/${f}`];
  for (const f of readdirSync(join(ROOT, "src/content/journal"))) {
    if (f !== "index.js") src[`/journal/${f.replace(/\.js$/, "")}`] = [`src/content/journal/${f}`];
  }
  const { ARTICLES } = await import(join(ROOT, "src/content/articles.js"));
  for (const a of ARTICLES) src[`/articles/${a.slug}`] = ["src/content/articles.js"];
  return src;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = await urlSources();
  const { ARTICLES } = await import(join(ROOT, "src/content/articles.js"));
  const out = {};
  for (const [url, files] of Object.entries(src)) {
    const key = url.length > 1 ? url.replace(/\/$/, "") : url;
    if (url.startsWith("/articles/")) {
      const a = ARTICLES.find((x) => `/articles/${x.slug}` === url);
      if (a) out[key] = a.dateModified || a.datePublished;
      continue;
    }
    const d = gitDate(files);
    if (d) out[key] = d;
  }
  // Keep entries this script cannot compute (a page added by hand without a mapping above) instead of
  // silently dropping them; add the page to `map` to have git date it.
  if (existsSync(OUT)) {
    const prev = JSON.parse(readFileSync(OUT, "utf8"));
    const kept = Object.keys(prev).filter((k) => !(k in out));
    for (const k of kept) out[k] = prev[k];
    if (kept.length) console.log(`seo-lastmod: kept ${kept.length} unmapped url(s): ${kept.join(", ")}`);
  }
  const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(OUT, JSON.stringify(sorted, null, 2) + "\n");
  console.log(`seo-lastmod: ${Object.keys(sorted).length} urls -> scripts/seo-lastmod.json`);
}

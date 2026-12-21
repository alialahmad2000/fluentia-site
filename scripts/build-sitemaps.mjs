/**
 * build-sitemaps — split the flat dist/sitemap.xml (public/sitemap.xml + the guide hub that
 * scripts/build-guide.mjs appends) into an index and three files:
 *   sitemap.xml          index
 *   sitemap-pages.xml    everything that is not /guide or /journal
 *   sitemap-guide.xml    /guide/* and /en/about
 *   sitemap-journal.xml  /journal/* (with <image:image> entries for the cover plates)
 *
 * lastmod = real last-change date per URL from scripts/seo-lastmod.json (git history, see
 * scripts/seo/lastmod.mjs: refreshed by `npm run seo:lastmod`, never the build time). A URL with no
 * entry keeps the date it already had. Noindex routes (PAGE_SEO noindex) and retired articles are
 * dropped. Runs last in `npm run build`.
 */
import { existsSync, readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { PAGE_SEO } from "../src/content/seo.js";
import { RETIRED_ARTICLES } from "../src/content/articles.js";
import { JOURNAL } from "../src/content/journal/index.js";
import { ALL_STORIES, storyPath } from "../src/data/stories.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const SITE = "https://fluentia.academy";
const lastmods = JSON.parse(readFileSync(join(ROOT, "scripts", "seo-lastmod.json"), "utf8"));

const flat = await readFile(join(DIST, "sitemap.xml"), "utf8");
const dec = (loc) => decodeURI(loc.replace(SITE, ""));
const retired = new Set(Object.keys(RETIRED_ARTICLES).map((s) => `/articles/${s}`));
const noindex = new Set(Object.entries(PAGE_SEO).filter(([, v]) => v.noindex).map(([k]) => k));

const entries = [];
for (const m of flat.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const b = m[1];
  const loc = b.match(/<loc>([^<]+)<\/loc>/)[1];
  const path = dec(loc);
  const key = path.length > 1 ? path.replace(/\/$/, "") : path; // lookup key without trailing slash
  if (retired.has(path) || noindex.has(key)) continue;
  entries.push({
    loc,
    path,
    lastmod: lastmods[key] || b.match(/<lastmod>([^<]+)</)?.[1],
    changefreq: b.match(/<changefreq>([^<]+)</)?.[1],
    priority: b.match(/<priority>([^<]+)</)?.[1],
  });
}

// Student stories are listed from their files, so adding a story never means editing public/sitemap.xml.
for (const s of ALL_STORIES) {
  const path = storyPath(s);
  if (entries.some((e) => e.path === path)) continue;
  entries.push({ loc: `${SITE}${path}`, path, lastmod: s.updated || s.published, changefreq: "monthly", priority: "0.6" });
}

const group = (e) => (e.path.startsWith("/journal") ? "journal" : e.path.startsWith("/guide") || e.path === "/en/about" ? "guide" : "pages");
const slugs = new Set(JOURNAL.map((a) => a.slug));
const images = (e) => {
  const parts = e.path.split("/");
  const file = e.path === "/journal" ? "cover" : slugs.has(parts[2]) ? `plate-${parts[2]}` : null;
  if (!file) return "";
  const rel = `/images/journal/gallery/${file}-w1280.webp`;
  if (!existsSync(join(ROOT, "public", rel))) return "";
  const title = e.path === "/journal" ? "مجلة طلاقة" : JOURNAL.find((a) => a.slug === parts[2])?.title || "";
  return `\n    <image:image>\n      <image:loc>${SITE}${rel}</image:loc>${title ? `\n      <image:title>${title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</image:title>` : ""}\n    </image:image>`;
};
const urlBlock = (e) =>
  `  <url>\n    <loc>${e.loc}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ""}${e.changefreq ? `\n    <changefreq>${e.changefreq}</changefreq>` : ""}${e.priority ? `\n    <priority>${e.priority}</priority>` : ""}${images(e)}\n  </url>`;
const NS = `xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"`;

const names = { pages: "sitemap-pages.xml", guide: "sitemap-guide.xml", journal: "sitemap-journal.xml" };
const index = [];
for (const [g, file] of Object.entries(names)) {
  const list = entries.filter((e) => group(e) === g);
  await writeFile(join(DIST, file), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${NS}>\n${list.map(urlBlock).join("\n")}\n</urlset>\n`, "utf8");
  const newest = list.reduce((a, e) => (e.lastmod > a ? e.lastmod : a), "");
  index.push(`  <sitemap>\n    <loc>${SITE}/${file}</loc>\n    <lastmod>${newest}</lastmod>\n  </sitemap>`);
  console.log(`  ${file}: ${list.length} urls (newest ${newest})`);
}
await writeFile(join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${index.join("\n")}\n</sitemapindex>\n`, "utf8");
console.log(`build-sitemaps: ${entries.length} urls in 3 files + index`);

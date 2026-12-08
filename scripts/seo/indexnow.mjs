/**
 * indexnow.mjs — tell Bing / Yandex / Seznam / Naver (IndexNow) which URLs changed.
 * ChatGPT search leans on Bing's index, so fresh URLs matter.
 *
 *   node scripts/seo/indexnow.mjs --since <sha>   URLs whose source files changed in <sha>..HEAD (dry run)
 *   node scripts/seo/indexnow.mjs --all           every URL in the sitemap files
 *   node scripts/seo/indexnow.mjs --urls a,b      explicit paths or URLs
 *   add --send to actually POST (default is a dry run that prints the list)
 *
 * The key file is public/9a67e4ee55cd5b87ddd68469c337fb71.txt (served at /9a67e4ee55cd5b87ddd68469c337fb71.txt, content = the key).
 * GitHub Action .github/workflows/indexnow.yml runs it with --since <before> --send after each push to main,
 * once production serves the new commit.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SITE = "https://fluentia.academy";
const KEY = "9a67e4ee55cd5b87ddd68469c337fb71";
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);

let urls = [];
if (val("--urls")) {
  urls = val("--urls").split(",").map((u) => (u.startsWith("http") ? u : SITE + u));
} else if (flag("--all")) {
  const idx = await (await fetch(`${SITE}/sitemap.xml`)).text();
  for (const m of idx.matchAll(/<loc>([^<]+sitemap-[^<]+)<\/loc>/g)) {
    const x = await (await fetch(m[1])).text();
    urls.push(...[...x.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((u) => u[1]));
  }
} else if (val("--since")) {
  const since = val("--since");
  const changed = execFileSync("git", ["diff", "--name-only", `${since}`, "HEAD"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
  const { urlSources } = await import(join(ROOT, "scripts/seo/lastmod.mjs"));
  const { RETIRED_ARTICLES } = await import(join(ROOT, "src/content/articles.js"));
  const hit = (files) => files.some((f) => changed.some((c) => c === f || c.startsWith(f.endsWith("/") ? f : f + "/")));
  for (const [path, files] of Object.entries(await urlSources())) if (hit(files)) urls.push(SITE + (path === "/" ? "/" : path));
  // The redirects from retired articles are news too: Bing should drop the old URL.
  if (changed.includes("src/content/articles.js")) for (const s of Object.keys(RETIRED_ARTICLES)) urls.push(`${SITE}/articles/${encodeURIComponent(s)}`);
  if (changed.some((c) => c.startsWith("scripts/seo-lastmod") || c === "public/sitemap.xml")) urls.push(`${SITE}/sitemap.xml`);
} else {
  console.error("usage: indexnow.mjs --since <sha> | --all | --urls a,b  [--send]");
  process.exit(2);
}
urls = [...new Set(urls.map((u) => encodeURI(decodeURI(u))))];
console.log(`indexnow: ${urls.length} url(s)`);
urls.forEach((u) => console.log("  " + u));
if (!urls.length || !flag("--send")) process.exit(0);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: "fluentia.academy", key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls.slice(0, 10000) }),
});
console.log(`indexnow: HTTP ${res.status} ${await res.text().catch(() => "")}`);
process.exit(res.status === 200 || res.status === 202 ? 0 : 1);

/**
 * Regenerates the homepage Course + Service JSON-LD blocks in index.html from the packages the page sells
 * (scripts/guide/org.mjs packages() <- src/content/homePackages.js + src/pages/landing-v2/content.js prices).
 * build-guide.mjs fails the build when the Course blocks drift; run `node scripts/sync-home-jsonld.mjs` to fix.
 * The FAQPage block is NOT generated here: it must mirror the visible FAQ, which scripts/check-home-jsonld.mjs verifies on dist/.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { coursesLd, packages, SITE } from "./guide/org.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = join(ROOT, "index.html");
let html = await readFile(file, "utf8");

const indent = (obj) => JSON.stringify(obj, null, 2).split("\n").map((l) => `    ${l}`).join("\n");
const block = (obj) => `    <script type="application/ld+json">\n${indent(obj)}\n    </script>`;

// Course blocks: the four consecutive blocks after the Course comment.
const start = html.indexOf('<script type="application/ld+json">', html.indexOf("<!-- JSON-LD: Course"));
const serviceMark = html.indexOf("<!-- JSON-LD: Service -->");
if (start < 0 || serviceMark < 0) throw new Error("index.html: Course/Service markers not found");
const courses = coursesLd(`${SITE}/`).map((c) => block(c).replace(/^ {4}/, "")).join("\n    ");
html = html.slice(0, start) + courses + "\n    " + html.slice(serviceMark);

// Service block
const sStart = html.indexOf('<script type="application/ld+json">', html.indexOf("<!-- JSON-LD: Service -->"));
const sEnd = html.indexOf("</script>", sStart) + "</script>".length;
const service = JSON.parse(html.slice(sStart + '<script type="application/ld+json">'.length, sEnd - "</script>".length));
service.hasOfferCatalog.itemListElement = packages().map((p) => ({
  "@type": "Offer",
  name: `${p.name} (${p.en})`,
  price: p.price,
  priceCurrency: "SAR",
}));
html = html.slice(0, sStart) + block(service).replace(/^ {4}/, "") + html.slice(sEnd);
await writeFile(file, html);
console.log("sync-home-jsonld: index.html Course + Service blocks regenerated");

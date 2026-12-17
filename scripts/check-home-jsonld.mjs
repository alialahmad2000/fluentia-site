/**
 * Homepage structured-data gate (homepage swap phase 3). Reads dist/index.html (the prerendered `/`) and checks:
 *   1. every <script type="application/ld+json"> parses, has @context schema.org and a known @type with its required fields;
 *   2. every {"@id": ...} reference resolves to a node declared in the page;
 *   3. the FAQPage mirrors the VISIBLE FAQ (#fx-faq buttons + answers) question for question, word for word;
 *   4. exactly one <h1>, no noindex robots meta, canonical https://fluentia.academy/;
 *   5. the Course / Service prices are the ones on the visible package cards, and no stale phrase survives.
 * `--write` regenerates the FAQPage block in index.html from the visible FAQ (then rebuild). Exit 1 on any failure.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WRITE = process.argv.includes("--write");
const html = await readFile(join(ROOT, "dist", "index.html"), "utf8");
const errors = [];
const fail = (m) => errors.push(m);

const decode = (s) => s
  .replace(/<!--.*?-->/g, "")
  .replace(/<[^>]+>/g, "")
  .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
  .replace(/\s+/g, " ").trim();

// 1. parse
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m, i) => {
  try { return JSON.parse(m[1]); } catch (e) { fail(`JSON-LD block #${i} does not parse: ${e.message}`); return null; }
}).filter(Boolean);
const REQUIRED = {
  EducationalOrganization: ["name", "url", "address"],
  Person: ["name"],
  WebSite: ["url", "name"],
  Course: ["name", "description", "provider", "offers"],
  Service: ["serviceType", "provider"],
  FAQPage: ["mainEntity"],
  BreadcrumbList: ["itemListElement"],
};
const ids = new Set();
for (const b of blocks) {
  if (b["@context"] !== "https://schema.org") fail(`${b["@type"]}: @context must be https://schema.org`);
  const t = b["@type"];
  if (!REQUIRED[t]) fail(`unexpected @type ${t} on the homepage (stale block?)`);
  for (const f of REQUIRED[t] || []) if (b[f] == null) fail(`${t}: missing ${f}`);
  if (b["@id"]) ids.add(b["@id"]);
  if (t === "Course") {
    const o = b.offers;
    if (!o || o["@type"] !== "Offer" || typeof o.price !== "number" || o.priceCurrency !== "SAR") fail(`Course «${b.name}»: offers needs Offer/price(number)/SAR`);
  }
}
// 2. @id references
const refs = [];
(function walk(o) { if (o && typeof o === "object") { if (Object.keys(o).length === 1 && o["@id"]) refs.push(o["@id"]); Object.values(o).forEach(walk); } })(blocks);
for (const r of refs) if (!ids.has(r)) fail(`@id reference ${r} is not declared on the page`);

// 3. FAQ mirror: JSON-LD == src/content/homeFaq.js (the page's own source) == the visible accordion
//    (every question, in order, and the one open answer; the closed answers are not in the HTML: tests/ Playwright expands them).
const { LIGHT_FAQ } = await import(pathToFileURL(join(ROOT, "src", "content", "homeFaq.js")).href);
const visible = LIGHT_FAQ.map((x) => ({ q: x.q, a: x.a }));
const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: visible.map((v) => ({ "@type": "Question", name: v.q, acceptedAnswer: { "@type": "Answer", text: v.a } })),
};
if (WRITE) {
  const file = join(ROOT, "index.html");
  let src = await readFile(file, "utf8");
  const a = src.indexOf('<script type="application/ld+json">', src.indexOf("<!-- JSON-LD: FAQPage"));
  const b = src.indexOf("</script>", a) + "</script>".length;
  const body = JSON.stringify(faqLd, null, 2).split("\n").map((l) => `    ${l}`).join("\n");
  src = src.slice(0, a) + `<script type="application/ld+json">\n${body}\n    </script>` + src.slice(b);
  src = src.replace(/<!-- JSON-LD: FAQPage[^>]*-->/, "<!-- JSON-LD: FAQPage — generated from src/content/homeFaq.js (the visible FAQ on /). Edit that file, then `node scripts/check-home-jsonld.mjs --write`; the build check fails when they differ. -->");
  await writeFile(file, src);
  console.log(`check-home-jsonld: FAQPage rewritten from src/content/homeFaq.js (${visible.length} questions). Rebuild.`);
  process.exit(0);
}
const sec = html.slice(html.indexOf('<section id="fx-faq"'));
const faqHtml = sec.slice(0, sec.indexOf("</section></section>") + 20);
const domQs = [...faqHtml.matchAll(/<button[^>]*id="[^"]*-q\d+"[^>]*>([\s\S]*?)<span aria-hidden/g)].map((m) => decode(m[1]));
if (domQs.length !== visible.length || domQs.some((q, i) => q !== visible[i].q)) fail(`visible FAQ questions differ from src/content/homeFaq.js: [${domQs.join(" | ")}]`);
const open = faqHtml.match(/<div id="[^"]*-a0"[^>]*>\s*<p[^>]*>([\s\S]*?)<\/p>/);
if (open && decode(open[1]) !== visible[0].a) fail("the open FAQ answer differs from src/content/homeFaq.js");
const faq = blocks.find((b) => b["@type"] === "FAQPage");
if (faq) {
  const have = faq.mainEntity.map((e) => ({ q: e.name, a: e.acceptedAnswer?.text }));
  if (have.length !== visible.length) fail(`FAQPage has ${have.length} questions, the page shows ${visible.length}`);
  visible.forEach((v, i) => {
    if (!have[i]) return;
    if (have[i].q !== v.q) fail(`FAQ #${i + 1} question differs: «${have[i].q}» vs visible «${v.q}»`);
    if (have[i].a !== v.a) fail(`FAQ #${i + 1} answer differs from the visible one («${v.q}»)`);
  });
} else fail("no FAQPage block");

// 4. head / h1
const h1 = (html.match(/<h1[\s>]/g) || []).length;
if (h1 !== 1) fail(`expected exactly 1 <h1>, found ${h1}`);
if (/name="robots" content="[^"]*noindex/i.test(html)) fail("noindex robots meta on /");
if (!html.includes('rel="canonical" href="https://fluentia.academy/"')) fail("canonical is not https://fluentia.academy/");

// 5. prices + stale phrases
const priceText = decode(html.slice(html.indexOf('id="fx-pricing"'), html.indexOf('id="fx-pricing"') + 60000));
for (const b of blocks.filter((x) => x["@type"] === "Course")) {
  const p = b.offers.price;
  const shown = p.toLocaleString("en-US");
  if (!priceText.includes(shown)) fail(`Course «${b.name}» price ${shown} is not on the visible package cards`);
}
const ldText = JSON.stringify(blocks);
for (const bad of ["رسوم تأكيد الجدية", "قائمة الانتظار", "تطبيق", "apps.apple.com", "MobileApplication", "الفردي العادي", "فردي عادي"]) {
  if (ldText.includes(bad)) fail(`stale phrase in JSON-LD: «${bad}»`);
}
for (const must of ["أساس · القروب الصغير", "تميّز · قروب وحصص خاصة", "التدريب الفردي المكثّف"]) if (!ldText.includes(must)) fail(`JSON-LD lacks «${must}»`);

if (errors.length) {
  console.error(`check-home-jsonld: ${errors.length} problem(s)`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(`check-home-jsonld: OK — ${blocks.length} JSON-LD blocks valid (${blocks.map((b) => b["@type"]).join(", ")}); FAQPage mirrors the ${visible.length} visible questions; 1 h1; canonical ok`);

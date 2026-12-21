/**
 * FAQ gate (big update, Phase 3). For each page that shows FAQ, reads the BUILT html, extracts the visible Q&As and
 * the FAQPage JSON-LD, and fails the build unless all three agree, question for question, word for word:
 *     src/content/faq.js (faqFor(page))  ==  visible accordion  ==  FAQPage JSON-LD
 * Pages: / (dist/index.html), /prices, /guide/faq, /private, /meeting. Also: exactly one FAQPage per page, every
 * question has a stable anchor id (faq-q<N> / faq-m<N>) and no answer is rendered open by default.
 * Run by `npm run build` after check-home-jsonld.mjs; standalone: `node scripts/check-faq-jsonld.mjs`.
 */
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { faqFor, faqAnchor, FAQ, MEETING_ONLY } = await import(pathToFileURL(join(ROOT, "src", "content", "faq.js")).href);
const errors = [];
const fail = (m) => errors.push(m);

const decode = (s) => s
  .replace(/<!--.*?-->/g, "")
  .replace(/<[^>]+>/g, "")
  .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
  .replace(/\s+/g, " ").trim();

const PAGES = [
  { key: "home", file: "index.html", kind: "react" },
  { key: "prices", file: "prices.html", kind: "details" },
  { key: "guide", file: "guide/faq.html", kind: "details" },
  { key: "private", file: "private.html", kind: "details" }, // light page since inner-light P5 (native <details>)
  { key: "meeting", file: "meeting.html", kind: "details" },
];

/** Visible Q&As of a React V1FAQ page: <section id="faq"> buttons (question) + the answer paragraphs, by index. */
function visibleReact(html) {
  const at = html.indexOf('<section class="v1-section" id="faq"');
  if (at < 0) return null;
  const sec = html.slice(at, html.indexOf("</section>", at));
  const qs = [...sec.matchAll(/<button[^>]*id="([^"]*-q(\d+))"[^>]*aria-expanded="(true|false)"|<button[^>]*aria-expanded="(true|false)"[^>]*id="([^"]*-q(\d+))"/g)];
  const out = [];
  const cards = sec.split(/<div class="v1-card"/).slice(1);
  for (const c of cards) {
    const id = (c.match(/^[^>]*\bid="(faq-[qm]\d+)"/) || [])[1] || null;
    const q = (c.match(/<button[\s\S]*?>([\s\S]*?)<span[^>]*aria-hidden/) || [])[1];
    const open = /aria-expanded="true"/.test(c);
    const a = (c.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [])[1];
    out.push({ id, q: q == null ? null : decode(q), a: a == null ? null : decode(a), open });
  }
  void qs;
  return out;
}

/** Visible Q&As of a details-based page: <details id="faq-q1"><summary>q</summary>…<p>a</p>.
 *  A decorative aria-hidden glyph inside the summary (the «+» on /private) is not part of the question. */
const dropHidden = (s) => s.replace(/<span\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/g, "");
function visibleDetails(html) {
  return [...html.matchAll(/<details\b[^>]*\bid="(faq-[qm]\d+)"([^>]*)>\s*<summary[^>]*>([\s\S]*?)<\/summary>\s*(?:<div[^>]*>)?\s*<p[^>]*>([\s\S]*?)<\/p>/g)]
    .map((m) => ({ id: m[1], q: decode(dropHidden(m[3])), a: decode(m[4]), open: /\bopen\b/.test(m[2]) }));
}

function ldFaq(html, label) {
  const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => {
    try { return JSON.parse(m[1]); } catch (e) { fail(`${label}: JSON-LD does not parse (${e.message})`); return null; }
  }).filter(Boolean);
  const all = blocks.flatMap((b) => (Array.isArray(b["@graph"]) ? b["@graph"] : [b]));
  const f = all.filter((b) => b["@type"] === "FAQPage");
  if (f.length !== 1) { fail(`${label}: expected exactly 1 FAQPage JSON-LD, found ${f.length}`); return null; }
  return f[0].mainEntity.map((e) => ({ q: e.name, a: e.acceptedAnswer?.text }));
}

let checked = 0;
for (const pg of PAGES) {
  const label = `/${pg.file.replace(/\.html$/, "").replace(/^index$/, "")}`;
  let html;
  try { html = await readFile(join(ROOT, "dist", pg.file), "utf8"); } catch { fail(`${label}: dist/${pg.file} is missing`); continue; }
  const want = faqFor(pg.key);
  const vis = pg.kind === "react" ? visibleReact(html) : visibleDetails(html);
  if (!vis) { fail(`${label}: no FAQ section found in the built HTML`); continue; }
  if (vis.length !== want.length) fail(`${label}: shows ${vis.length} questions, src/content/faq.js says ${want.length}`);
  want.forEach((w, i) => {
    const v = vis[i];
    if (!v) return;
    if (v.q !== w.q) fail(`${label} #${i + 1}: visible question «${v.q}» != source «${w.q}»`);
    if (v.a !== w.a) fail(`${label} #${i + 1}: visible answer differs from the source («${w.q}»)`);
    if (v.id !== faqAnchor(w.id)) fail(`${label} #${i + 1}: anchor id «${v.id}» != «${faqAnchor(w.id)}»`);
    if (v.open) fail(`${label} #${i + 1}: «${w.q}» is open by default (all must be closed)`);
  });
  const ld = ldFaq(html, label);
  if (ld) {
    if (ld.length !== vis.length) fail(`${label}: FAQPage has ${ld.length} questions, the page shows ${vis.length}`);
    vis.forEach((v, i) => {
      if (!ld[i]) return;
      if (ld[i].q !== v.q) fail(`${label} JSON-LD #${i + 1}: question «${ld[i].q}» != visible «${v.q}»`);
      if (ld[i].a !== v.a) fail(`${label} JSON-LD #${i + 1}: answer differs from the visible one («${v.q}»)`);
    });
  }
  // stale strings from the retired FAQs must not survive anywhere on these pages
  for (const bad of ["للكبار فقط", "أول شهر هو تجربتك الحقيقية", "قروب على وقتك المفضّل", "وقتك المفضّل"]) {
    if (decode(html).includes(bad)) fail(`${label}: contains removed phrase «${bad}»`);
  }
  checked += 1;
}
if (FAQ.length !== 32 || MEETING_ONLY.length !== 3) fail(`faq.js has ${FAQ.length} + ${MEETING_ONLY.length} Q&As, expected 32 + 3`);

if (errors.length) {
  console.error(`check-faq-jsonld: ${errors.length} problem(s)`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(`check-faq-jsonld: OK — ${checked} pages: source == visible accordion == FAQPage JSON-LD (32 + 3 Q&As, all closed, anchored)`);

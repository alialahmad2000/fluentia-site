/**
 * «قصص طلابنا» — content/stories/<slug>.md is the ONE source of every story.
 * This script checks the files and writes the two modules the site reads:
 *   src/data/stories.generated.js      short fields (homepage, /stories, /private, SEO, sitemap, llms.txt)
 *   src/data/storyBodies.generated.js  the full story (only the /stories/<slug> page loads it)
 * It runs first in `npm run build`; run it by hand (`npm run stories`) after editing a story, so the dev server sees it.
 * Files starting with «_» are ignored. A missing required field or a forbidden word stops the build.
 * How to add a story: docs/stories/HOW-TO-ADD.md
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "content", "stories");

const REQUIRED = ["name", "gender", "kind", "field", "package", "headline", "published", "consent"];
const SHORT = ["name", "gender", "kind", "field", "job", "university", "package", "headline", "excerpt", "published", "updated"];
const LONG = ["period", "level_start", "needed", "duration", "attendance", "progress", "challenges", "why_continued", "quote"];
const LISTS = ["weak_points"];
const OTHER = ["featured", "consent", "video", "video_seconds", "video_date"];
const KNOWN = new Set([...SHORT, ...LONG, ...LISTS, ...OTHER]);
const PACKAGES = ["asas", "tamayuz", "private", "fardi", "intensive", "step"];
const ISO = /^\d{4}-\d{2}-\d{2}$/;

// Never published (brand rules + privacy). Each: [pattern, why].
const FORBIDDEN = [
  [/غير محدد|غير معروف/, "leave the field empty instead"],
  [/معتمد|اعتماد (?:دولي|أكاديمي|رسمي)|accredit/i, "no accreditation claims"],
  [/ضمان|مضمون|نضمن|guarantee/i, "no guarantees"],
  [/حصة تجريبية|تجربة مجانية|free trial/i, "no free trial class"],
  [/واتساب|واتس ?اب|whats ?app|wa\.me/i, "no WhatsApp"],
  [/تيليجرام|تليجرام|تلقرام|telegram/i, "no Telegram"],
  [/(?<![A-Za-z])VIP(?![A-Za-z])|في آي بي/i, "no «VIP»"],
  [/(?<![0-9])(?:208|260|312)(?![0-9])/, "private group amounts are never published"],
  [/(?<![0-9])(?:\+?966|0)5\d{8}(?![0-9])/, "a phone number"],
  [/[\w.+-]+@[\w-]+\.\w+/, "an e-mail address"],
];

const fail = (file, msg) => {
  console.error(`sync-stories: content/stories/${file}: ${msg}`);
  process.exit(1);
};

function parse(file, raw) {
  const m = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) fail(file, "the file must start with a --- fields --- block");
  const data = {};
  let list = null;
  for (const line of m[1].split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item) {
      if (!list) fail(file, `a «- item» line with no list field above it: ${line.trim()}`);
      data[list].push(item[1].trim());
      continue;
    }
    const kv = line.match(/^([a-z_]+):(.*)$/);
    if (!kv) fail(file, `cannot read this line: ${line}`);
    const [, key, value] = kv;
    if (!KNOWN.has(key)) fail(file, `unknown field «${key}»`);
    list = null;
    if (LISTS.includes(key)) {
      data[key] = value.trim() ? [value.trim()] : [];
      list = key;
    } else data[key] = value.trim();
  }
  return { data, body: blocks(m[2]) };
}

/** The body: «## heading», paragraphs, «> quote», «- list». Nothing else. */
function blocks(md) {
  return md
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\n\s*\n/)
    .map((c) => c.trim())
    .filter(Boolean)
    .flatMap((c) => {
      const lines = c.split("\n").map((l) => l.trim());
      if (lines[0].startsWith("## ")) {
        const rest = lines.slice(1).join(" ").trim();
        return [{ t: "h2", v: lines[0].slice(3).trim() }, ...(rest ? [{ t: "p", v: rest }] : [])];
      }
      if (lines.every((l) => l.startsWith("- "))) return [{ t: "ul", v: lines.map((l) => l.slice(2)) }];
      if (lines.every((l) => l.startsWith(">"))) return [{ t: "quote", v: lines.map((l) => l.replace(/^>\s?/, "")).join(" ") }];
      return [{ t: "p", v: lines.join(" ") }];
    });
}

const summaries = [];
const bodies = {};
const files = existsSync(SRC) ? readdirSync(SRC).filter((f) => f.endsWith(".md") && !f.startsWith("_") && f !== "README.md").sort() : [];
for (const file of files) {
  const slug = file.slice(0, -3);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail(file, "the file name is the page address: small English letters, numbers and «-» only");
  const raw = readFileSync(join(SRC, file), "utf8");
  const { data: d, body } = parse(file, raw);
  for (const k of REQUIRED) if (!d[k]) fail(file, `the required field «${k}» is missing or empty`);
  if (!["f", "m"].includes(d.gender)) fail(file, "gender must be f or m");
  if (!["employee", "student"].includes(d.kind)) fail(file, "kind must be employee or student");
  if (!PACKAGES.includes(d.package)) fail(file, `package must be one of: ${PACKAGES.join(", ")}`);
  if (d.consent !== "yes") fail(file, "consent must be «yes»: no story is published without the student's agreement");
  for (const k of ["published", "updated", "video_date"]) if (d[k] && !ISO.test(d[k])) fail(file, `«${k}» must be a date like 2026-12-22`);
  // first name only («عبد الله» is one name)
  const name = d.name.replace(/^عبد\s+/, "عبد");
  if (/\s/.test(name) || /^(?:آل|بن|بنت)$/.test(name)) fail(file, `«name» must be the first name only, without a family name (got «${d.name}»)`);
  // every published word, comments excluded
  const published = JSON.stringify([d, body]);
  for (const [re, why] of FORBIDDEN) {
    const hit = published.match(re);
    if (hit) fail(file, `«${hit[0]}» cannot be published (${why})`);
  }

  const s = { slug };
  for (const k of SHORT) if (d[k]) s[k] = d[k];
  if (d.featured === "yes") s.featured = true;
  if (d.video === "yes") {
    if (!d.video_seconds || !/^\d+$/.test(d.video_seconds) || !d.video_date) fail(file, "a video story needs video_seconds (a number) and video_date");
    for (const tail of ["site.mp4", "preview.mp4", "poster.webp"]) {
      const rel = `public/stories/${slug}/${slug}_${tail}`;
      if (!existsSync(join(ROOT, rel))) fail(file, `video: yes, but ${rel} does not exist`);
    }
    s.seconds = Number(d.video_seconds);
    s.videoDate = d.video_date;
  }
  summaries.push(s);

  const long = {};
  for (const k of LONG) if (d[k]) long[k] = d[k];
  for (const k of LISTS) if (d[k]?.length) long[k] = d[k];
  bodies[slug] = { ...long, body };
}

// featured first, then newest
summaries.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));

const HEAD = "// Generated by scripts/sync-stories.mjs from content/stories/*.md — do not edit by hand.\n";
writeFileSync(join(ROOT, "src", "data", "stories.generated.js"), `${HEAD}export default ${JSON.stringify(summaries, null, 2)};\n`);
writeFileSync(join(ROOT, "src", "data", "storyBodies.generated.js"), `${HEAD}export default ${JSON.stringify(bodies, null, 2)};\n`);
console.log(`sync-stories: ${summaries.length} story file(s) → src/data/*.generated.js`);

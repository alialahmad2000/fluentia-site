/* What leaves the builder: the plain text («انسخ كنص»), the file name, and the text the PDF may print.
 * All of it is made from buildCv()'s document, in this browser. Nothing here sends anything anywhere. */
import { COVERAGE } from "./coverage.js";
import { ARABIC_RE } from "./model.js";

const DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
const PUNCT = { "\u060C": ",", "\u061B": ";", "\u061F": "?", "\u066A": "%", "\u066B": ".", "\u066C": "," };
// invisible marks that ride along with pasted text: dropped without a word
const INVISIBLE = /[\u00AD\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\uFE0F]/g;
const covered = (cp) => COVERAGE.some(([a, b]) => cp >= a && cp <= b);

/** One string as the PDF's fonts can print it. Notes what had to be left out. */
function printable(text, found) {
  let s = String(text).normalize("NFC").replace(INVISIBLE, "").replace(/\s/g, " ");
  s = s.replace(DIGITS, (d) => String(d.charCodeAt(0) & 0xF)).replace(/[\u060C\u061B\u061F\u066A-\u066C]/g, (c) => PUNCT[c]);
  let out = "", lost = false;
  for (const ch of s) {
    if (covered(ch.codePointAt(0))) { out += ch; continue; }
    lost = true;
    if (ARABIC_RE.test(ch)) found.arabic = true;
    else found.odd.add(ch);
  }
  if (!lost) return out.replace(/ {2,}/g, " ").trim();
  out = out.replace(/\(\s*\)/g, "").replace(/ {2,}/g, " ").replace(/^[\s,;:|–-]+|[\s,;:|–-]+$/g, "");
  return /[A-Za-z0-9\u00C0-\u024F]/.test(out) ? out : "";
}

export const SECTION_AR = { name: "الاسم", headline: "المسمى الوظيفي", contacts: "بيانات التواصل", summary: "النبذة", experience: "الخبرة", education: "التعليم", skills: "المهارات", certificates: "الشهادات", languages: "اللغات" };
export const SECTION_STEP = { name: "contact", headline: "contact", contacts: "contact", summary: "summary", experience: "experience", education: "education", skills: "skills", certificates: "certificates", languages: "languages" };

/** → { doc (only printable text, empty lines gone), arabic: [section keys], odd: [characters] } */
export function cleanDoc(doc) {
  const found = { arabic: false, odd: new Set() };
  const arabicIn = [];
  const run = (key, fn) => {
    found.arabic = false;
    const out = fn((s) => printable(s, found));
    if (found.arabic) arabicIn.push(key);
    return out;
  };
  const name = run("name", (p) => p(doc.name));
  const headline = run("headline", (p) => p(doc.headline));
  const contacts = run("contacts", (p) => doc.contacts.map(p).filter(Boolean));
  const sections = doc.sections.map((s) => run(s.key, (p) => ({
    key: s.key,
    title: s.title,
    items: s.items.map((i) => {
      if (i.type === "para") return { ...i, text: p(i.text) };
      if (i.type === "inline") return { ...i, items: i.items.map(p).filter(Boolean) };
      return { ...i, title: p(i.title), org: p(i.org), date: p(i.date), note: p(i.note), bullets: i.bullets.map(p).filter(Boolean) };
    }).filter((i) => (i.type === "para" ? i.text : i.type === "inline" ? i.items.length : i.title || i.org || i.date || i.note || i.bullets.length)),
  }))).filter((s) => s.items.length);
  return { doc: { name, headline, contacts, sections }, arabic: arabicIn, odd: [...found.odd] };
}

export const blankCount = (doc) => (JSON.stringify(doc).match(/\[[^[\]\n"]{1,60}\]/g) || []).length;

/** «انسخ كنص»: what the visitor wrote, in the CV's order. */
export function plainText(doc) {
  const out = [];
  if (doc.name) out.push(doc.name);
  if (doc.headline) out.push(doc.headline);
  if (doc.contacts.length) out.push(doc.contacts.join(" | "));
  for (const s of doc.sections) {
    if (out.length) out.push("");
    out.push(s.title.toUpperCase());
    s.items.forEach((i, n) => {
      if (i.type === "para") out.push(i.text);
      else if (i.type === "inline") out.push(i.items.join(", "));
      else {
        if (n && s.key === "experience") out.push("");
        out.push([i.title || i.org, i.date].filter(Boolean).join(" | "));
        if (i.title && i.org) out.push(i.org);
        if (i.note) out.push(i.note);
        for (const b of i.bullets) out.push(`- ${b}`);
      }
    });
  }
  return out.join("\n");
}

export function fileName(doc) {
  const slug = doc.name.normalize("NFD").replace(/[\u0300-\u036F]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return slug ? `${slug}-CV.pdf` : "CV.pdf";
}

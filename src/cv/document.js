/* data → the CV as an ordered, template-independent document. The preview (render.js) draws it, and P8's PDF and
 * plain text must be built from this same object, so the three can never disagree.
 *   { name, headline, contacts: [string], sections: [{ key, title, items: [item] }] }
 *   item = { type: "para", text } | { type: "entry", title, org, date, note, bullets: [string] } | { type: "inline", items: [string] }
 */
const t = (s) => String(s || "").replace(/\s+/g, " ").trim();
const join = (parts, sep) => parts.map(t).filter(Boolean).join(sep);
export const splitSkills = (s) => String(s || "").split(/[,\n;•]+/).map(t).filter(Boolean);

export function buildCv(data) {
  const c = data.contact;
  const sections = [];
  const add = (key, title, items) => { if (items.length) sections.push({ key, title, items }); };

  add("summary", "Professional Summary", t(data.summary.text) ? [{ type: "para", text: t(data.summary.text) }] : []);
  add("experience", "Work Experience", data.experience.map((x) => ({
    type: "entry",
    title: t(x.title),
    org: join([x.employer, x.city], ", "),
    date: join([x.start, x.current ? "Present" : x.end], " – "),
    note: "",
    bullets: x.bullets.map((b) => t(b).replace(/^[•\-*]\s*/, "")).filter(Boolean),
  })).filter((e) => e.title || e.org || e.bullets.length || t(e.date).replace("Present", "")));
  add("education", "Education", data.education.map((x) => ({
    type: "entry", title: t(x.degree), org: join([x.school, x.city], ", "), date: t(x.year), note: t(x.note), bullets: [],
  })).filter((e) => e.title || e.org || e.date || e.note));
  const skills = splitSkills(data.skills);
  add("skills", "Skills", skills.length ? [{ type: "inline", items: skills }] : []);
  add("certificates", "Certifications", data.certificates.map((x) => ({
    type: "entry", title: t(x.name), org: t(x.issuer) && t(x.issuer) !== t(x.name) ? t(x.issuer) : "", date: t(x.year), note: "", bullets: [],
  })).filter((e) => e.title || e.org || e.date));
  const langs = data.languages.map((x) => (t(x.name) ? `${t(x.name)}${t(x.level) ? `: ${t(x.level)}` : ""}` : "")).filter(Boolean);
  add("languages", "Languages", langs.length ? [{ type: "inline", items: langs }] : []);

  return { name: t(c.name), headline: t(c.title), contacts: [c.city, c.phone, c.email, c.linkedin].map(t).filter(Boolean), sections };
}

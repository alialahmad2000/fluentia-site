/* The CV data: ONE plain, versioned object. Everything (form, preview, and P8's PDF and plain text) reads from it.
 * Stored only in this browser (localStorage, always inside try/catch: private mode and in-app browsers may refuse). */

export const KEY = "fluentia_cv_v1";
export const VERSION = 1;
export const TEMPLATES = [
  { id: "ats", ar: "بسيط (ATS)", note: "عمود واحد بدون جداول ولا رسومات، وأنظمة فرز السير تقراه بسهولة." },
  { id: "classic", ar: "كلاسيكي", note: "خط رسمي وعناوين هادئة، يناسب البنوك والقانون والإدارة." },
  { id: "modern", ar: "عصري", note: "رأس كحلي وعناوين على الجنب، يناسب التسويق والتقنية." },
];
export const LIMITS = { experience: 10, education: 6, certificates: 12, languages: 8, bullets: 12 };

const rand = () => Math.random().toString(36).slice(2, 9);
export const newItem = {
  experience: () => ({ id: rand(), title: "", employer: "", city: "", start: "", end: "", current: false, bullets: [""] }),
  education: () => ({ id: rand(), degree: "", school: "", city: "", year: "", note: "" }),
  certificates: () => ({ id: rand(), name: "", issuer: "", year: "" }),
  languages: () => ({ id: rand(), name: "", level: "" }),
};

export function emptyData() {
  return {
    v: VERSION,
    template: "ats",
    sample: false, // true after «عبّي بمثال»: the page keeps reminding that the facts are not the visitor's
    contact: { name: "", title: "", city: "", phone: "", email: "", linkedin: "" },
    summary: { field: "", text: "" },
    experience: [newItem.experience()],
    education: [newItem.education()],
    skills: "",
    certificates: [],
    languages: [],
  };
}

const str = (x, max) => (typeof x === "string" ? x.slice(0, max) : "");

/** Anything (old, hand-edited or broken storage) → a valid object. */
export function normalize(raw) {
  const d = emptyData();
  if (!raw || typeof raw !== "object" || raw.v !== VERSION) return d;
  if (TEMPLATES.some((t) => t.id === raw.template)) d.template = raw.template;
  d.sample = raw.sample === true;
  for (const k of Object.keys(d.contact)) d.contact[k] = str(raw.contact && raw.contact[k], 120);
  d.summary.field = str(raw.summary && raw.summary.field, 30);
  d.summary.text = str(raw.summary && raw.summary.text, 900);
  d.skills = str(raw.skills, 900);
  for (const list of ["experience", "education", "certificates", "languages"]) {
    if (!Array.isArray(raw[list])) continue;
    d[list] = raw[list].slice(0, LIMITS[list]).filter((x) => x && typeof x === "object").map((x) => {
      const item = newItem[list]();
      for (const k of Object.keys(item)) {
        if (k === "current") item.current = x.current === true;
        else if (k === "bullets") item.bullets = Array.isArray(x.bullets) ? x.bullets.slice(0, LIMITS.bullets).map((b) => str(b, 300)) : [""];
        else item[k] = str(x[k], 160) || (k === "id" ? item.id : "");
      }
      return item;
    });
  }
  return d;
}

export function load() {
  try {
    const s = window.localStorage.getItem(KEY);
    if (!s) return { data: emptyData(), step: 0 };
    const raw = JSON.parse(s);
    return { data: normalize(raw.data), step: Number(raw.step) || 0 };
  } catch (e) {
    return { data: emptyData(), step: 0 };
  }
}

/** → false when the browser refuses to keep it (the page then says so). */
export function save(data, step) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ data, step }));
    return true;
  } catch (e) {
    return false;
  }
}

export function forget() {
  try { window.localStorage.removeItem(KEY); } catch (e) { /* nothing was kept */ }
}

/** Has the visitor written anything at all? (ids, template and checkboxes do not count) */
export function hasContent(d) {
  const any = (o) => Object.entries(o).some(([k, v]) => k !== "id" && k !== "current" && (Array.isArray(v) ? v.some((b) => b.trim()) : String(v).trim()));
  return any(d.contact) || !!d.summary.text.trim() || !!d.skills.trim() || [d.experience, d.education, d.certificates, d.languages].some((l) => l.some(any));
}

export function sampleData(template) {
  const d = emptyData();
  d.template = template;
  d.sample = true;
  d.contact = { name: "Sara Ahmed Alharbi", title: "Accountant", city: "Riyadh, Saudi Arabia", phone: "+966 50 000 0000", email: "sara.alharbi@example.com", linkedin: "linkedin.com/in/sara-example" };
  d.summary = { field: "accounting", text: "Accountant with 3 years of experience in accounts payable and financial reporting. Skilled in SAP and Microsoft Excel, with a focus on accurate month-end closing. Seeking a senior accountant role in a growing company." };
  d.experience = [
    { ...newItem.experience(), title: "Accountant", employer: "Example Trading Company", city: "Riyadh", start: "Mar 2023", end: "", current: true, bullets: ["Process supplier invoices and prepare weekly payment runs", "Reconcile 12 bank accounts each month and follow up on differences", "Reduced month-end closing time from 8 days to 5 by building a shared checklist"] },
    { ...newItem.experience(), title: "Junior Accountant", employer: "Example Services Group", city: "Jeddah", start: "Jan 2022", end: "Feb 2023", bullets: ["Recorded daily journal entries and maintained the fixed asset register", "Prepared VAT return files for review by the finance manager"] },
  ];
  d.education = [{ ...newItem.education(), degree: "Bachelor of Accounting", school: "King Saud University", city: "Riyadh", year: "2021", note: "GPA: 4.5 / 5" }];
  d.skills = "Accounts payable, Bank reconciliation, Month-end closing, Financial reporting, VAT returns, SAP, Microsoft Excel";
  d.certificates = [{ ...newItem.certificates(), name: "SOCPA Fellowship (in progress)", issuer: "Saudi Organization for Chartered and Professional Accountants", year: "2026" }];
  d.languages = [{ ...newItem.languages(), name: "Arabic", level: "Native" }, { ...newItem.languages(), name: "English", level: "Upper intermediate (B2)" }];
  return d;
}

export const BLANK_RE = /\[[^[\]\n]{1,60}\]/g;
export const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** Every [blank] still unfilled, anywhere in the CV. */
export function blanksIn(d) {
  return JSON.stringify([d.contact, d.summary.text, d.experience.map((x) => [x.title, x.employer, x.city, x.start, x.end, x.bullets]), d.education, d.skills, d.certificates, d.languages])
    .match(/\[[^[\]\n"]{1,60}\]/g) || [];
}

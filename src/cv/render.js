/* The ONE function that draws a CV in any template. Visitor text only ever becomes text nodes (never innerHTML).
 * The three templates share this DOM; only cv.css differs (.cvp--ats / --classic / --modern). */
import { BLANK_RE } from "./model.js";

export function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** Text with every unfilled [blank] highlighted. */
function rich(tag, cls, text) {
  const n = el(tag, cls);
  let at = 0;
  String(text).replace(BLANK_RE, (m, i) => {
    n.append(String(text).slice(at, i), el("mark", "cvp-blank", m));
    at = i + m.length;
    return m;
  });
  n.append(String(text).slice(at));
  return n;
}

const GHOST = [
  ["Professional Summary", [92, 100, 64]],
  ["Work Experience", [46, 88, 80, 72]],
  ["Education", [52, 40]],
  ["Skills", [84]],
];

export function renderCv(doc, template) {
  const root = el("div", `cvp cvp--${template}`);
  root.setAttribute("dir", "ltr");
  root.setAttribute("lang", "en");
  const head = el("div", "cvp-head");
  head.append(doc.name ? rich("div", "cvp-name", doc.name) : el("div", "cvp-name is-ghost", "Your Name"));
  if (doc.headline) head.append(rich("div", "cvp-headline", doc.headline));
  if (doc.contacts.length) {
    const row = el("div", "cvp-contacts");
    doc.contacts.forEach((x, i) => {
      if (i) row.append(el("span", "cvp-sep", " | "));
      row.append(rich("span", "cvp-contact", x));
    });
    head.append(row);
  } else head.append(el("div", "cvp-contacts is-ghost", "City  |  Phone  |  Email"));
  root.append(head);

  const body = el("div", "cvp-body");
  const section = (title) => {
    const s = el("div", "cvp-sec");
    s.append(el("div", "cvp-title", title));
    const c = el("div", "cvp-content");
    s.append(c);
    body.append(s);
    return c;
  };
  if (!doc.sections.length) {
    for (const [title, lines] of GHOST) {
      const c = section(title);
      c.parentNode.classList.add("is-ghost");
      for (const w of lines) { const bar = el("div", "cvp-bar"); bar.style.width = `${w}%`; c.append(bar); }
    }
  }
  for (const s of doc.sections) {
    const c = section(s.title);
    for (const item of s.items) {
      if (item.type === "para") c.append(rich("div", "cvp-para", item.text));
      else if (item.type === "inline") c.append(rich("div", "cvp-para", item.items.join(template === "modern" ? "  ·  " : ", ")));
      else {
        const e = el("div", "cvp-entry");
        const top = el("div", "cvp-entry-top");
        top.append(rich("span", "cvp-entry-title", item.title || item.org));
        const under = template === "ats"; // one column, nothing floating: the date is its own line, read in order
        if (item.date && !under) top.append(rich("span", "cvp-date", item.date));
        e.append(top);
        if (item.org && item.title) e.append(rich("div", "cvp-org", item.org));
        if (item.date && under) e.append(rich("div", "cvp-date", item.date));
        if (item.note) e.append(rich("div", "cvp-note", item.note));
        if (item.bullets.length) {
          const ul = el("ul", "cvp-bullets");
          for (const b of item.bullets) ul.append(rich("li", "", b));
          e.append(ul);
        }
        c.append(e);
      }
    }
  }
  root.append(body);
  return root;
}

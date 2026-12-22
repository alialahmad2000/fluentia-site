/* The CV as a real PDF (selectable text), made in the browser with jsPDF (MIT). A separate file, loaded only when the
 * visitor asks for the download (scripts/guide/cv-page.mjs). Fonts: public/cv-fonts (scripts/cv-fonts/build.py).
 * Every measure below is a CSS pixel of the preview (cv.css, A4 = 794 × 1123), so the two look alike: change both.
 * Text is drawn in reading order, which is the order text extractors and ATS read it back in. */
import { jsPDF } from "jspdf";

const S = 0.75; // CSS px → pt
const PW = 794, PH = 1123;
const NAVY = "#0F1B2D";

const THEMES = {
  ats: { font: "arimo", ink: "#111111", x: 60, w: 674, top: 56, bottom: 56 },
  classic: { font: "gelasio", ink: "#161616", x: 60, w: 674, top: 56, bottom: 56 },
  modern: { font: "arimo", ink: "#1B2330", x: 208, w: 538, top: 48, bottom: 48 },
};

const cache = new Map();
async function fontData(name) {
  if (cache.has(name)) return cache.get(name);
  const res = await fetch(`/cv-fonts/${name}.ttf`);
  if (!res.ok) throw new Error(`font ${name}: ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes[0] !== 0 || bytes[1] !== 1) throw new Error(`font ${name}: not a TrueType file`);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  cache.set(name, bin);
  return bin;
}

export async function make(cv, template) {
  const id = THEMES[template] ? template : "ats";
  const T = THEMES[id];
  const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true, putOnlyUsedFonts: true });
  const styles = ["regular", "bold", "italic"];
  const data = await Promise.all(styles.map((s) => fontData(`${T.font}-${s}`)));
  styles.forEach((s, i) => {
    pdf.addFileToVFS(`${T.font}-${s}.ttf`, data[i]);
    pdf.addFont(`${T.font}-${s}.ttf`, T.font, s === "regular" ? "normal" : s);
  });

  // ── text ─────────────────────────────────────────────────────────────────
  const style = (o) => { pdf.setFont(T.font, o.style || "normal"); pdf.setFontSize(o.size * S); };
  const width = (s, o) => { style(o); return pdf.getTextWidth(s) / S + (o.ls || 0) * Math.max(0, s.length - 1); };
  /** Greedy wrap: at spaces, after a hyphen or slash, and inside a word only when it is wider than the line. */
  function wrap(text, o, max, firstMax = max) {
    const lines = [];
    let line = "";
    const room = () => (lines.length ? max : firstMax);
    for (const word of String(text).split(" ").filter(Boolean)) {
      (word.match(/[^-/]*[-/]+|[^-/]+/g) || [word]).forEach((part, i) => {
        const glue = line && i === 0 ? " " : "";
        if (width(line + glue + part, o) <= room()) { line += glue + part; return; }
        if (line) { lines.push(line); line = ""; }
        let rest = part;
        while (width(rest, o) > room() && rest.length > 1) {
          let n = rest.length - 1;
          while (n > 1 && width(rest.slice(0, n), o) > room()) n -= 1;
          lines.push(rest.slice(0, n));
          rest = rest.slice(n);
        }
        line = rest;
      });
    }
    if (line) lines.push(line);
    return lines;
  }
  /** `top` = the top of the line box, `lh` its height. */
  function put(s, x, top, lh, o) {
    style(o);
    pdf.setTextColor(o.color || T.ink);
    const base = top + (lh - o.size * 1.117) / 2 + o.size * 0.905;
    const at = o.align === "center" ? x - width(s, o) / 2 : o.align === "right" ? x - width(s, o) : x;
    pdf.text(s, at * S, base * S, o.ls ? { charSpace: o.ls * S } : undefined);
  }
  const rule = (x, y, w, h, color) => { pdf.setFillColor(color); pdf.rect(x * S, y * S, w * S, h * S, "F"); };
  const link = (s, x, top, lh, o) => {
    const url = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? `mailto:${s}` : /^(https?:\/\/)?([\w-]+\.)*linkedin\.com\/\S+$/i.test(s) ? `https://${s.replace(/^https?:\/\//i, "")}` : "";
    if (url) pdf.link(x * S, top * S, width(s, o) * S, lh * S, { url });
  };

  // ── the flow: rows that may move to the next page; `keep` = never leave this row alone at a page's end ──
  const rows = [];
  const row = (h, draw, opt = {}) => rows.push({ h, draw, gap: opt.gap || 0, keep: !!opt.keep, onBreakSkip: opt.deco });
  /** Lines of one paragraph, never leaving a single line behind or carrying a single line over. */
  function para(lines, lh, drawLine, opt = {}) {
    lines.forEach((l, i) => {
      const orphan = i === 0 && lines.length > 1;
      const widow = i === lines.length - 2;
      row(lh, (y) => drawLine(l, y, i), { gap: i ? 0 : opt.gap, keep: orphan || widow || (i === lines.length - 1 && opt.keep) });
    });
  }

  // ── head ─────────────────────────────────────────────────────────────────
  const modern = id === "modern", classic = id === "classic";
  let y = modern ? 40 : T.top;
  const hx = modern ? 48 : 60, hw = PW - hx * 2, cx = PW / 2;
  const headLines = [];
  const headText = (text, lh, o, gapBefore = 0) => {
    y += gapBefore;
    for (const l of wrap(text, o, hw)) {
      headLines.push(((top) => () => put(l, classic ? cx : hx, top, lh, { ...o, align: classic ? "center" : undefined }))(y));
      y += lh;
    }
  };
  const nameO = modern ? { size: 34, style: "bold", color: "#FAF8F4", ls: -0.34 } : classic ? { size: 32, color: NAVY, ls: 0.64 } : { size: 28, style: "bold" };
  if (cv.name) headText(cv.name, nameO.size * 1.25, nameO);
  if (cv.headline) {
    const o = modern ? { size: 17, color: "#F2B544" } : classic ? { size: 16, style: "italic" } : { size: 16 };
    headText(cv.headline, o.size * 1.5, o, cv.name ? 3 : 0);
  }
  if (cv.contacts.length) {
    y += modern ? 14 : 6;
    const o = { size: 13, color: modern ? "#FAF8F4" : undefined }, lh = 19.5;
    const sep = " | ", sw = width(sep, o);
    // each contact stays whole on a line when it can
    const lines = [[]];
    let used = 0;
    for (const c of cv.contacts) {
      for (const piece of wrap(c, o, hw)) {
        const w = width(piece, o), line = lines[lines.length - 1];
        if (line.length && used + sw + w > hw) { lines.push([piece]); used = w; } else { used += (line.length ? sw : 0) + w; line.push(piece); }
      }
    }
    lines.forEach((items, n) => {
      headLines.push(((top) => () => {
        const total = items.reduce((a, s) => a + width(s, o), 0) + sw * (items.length - 1);
        let x = classic ? cx - total / 2 : hx;
        items.forEach((s, i) => {
          if (i || n) { if (i) { put(sep, x, top, lh, { ...o, color: modern ? "#8D99AE" : "#777777" }); x += sw; } }
          put(s, x, top, lh, o);
          link(s, x, top, lh, o);
          x += width(s, o);
        });
      })(y));
      y += lh;
    });
  }
  if (modern) { y += 32; rule(0, 0, PW, y, NAVY); }
  headLines.forEach((draw) => draw());
  if (classic && headLines.length) {
    y += 14;
    rule(60, y, 674, 1, NAVY);
    rule(60, y + 2, 674, 1, NAVY);
    y += 3;
  }
  let start = modern ? y + 8 : y;

  // ── sections ─────────────────────────────────────────────────────────────
  const { x, w } = T;
  cv.sections.forEach((s, si) => {
    let label = null; // modern: drawn beside the first row of the section
    if (modern) {
      const o = { size: 12, style: "bold", color: "#9A5B0B", ls: 0.72 };
      const lines = wrap(s.title.toUpperCase(), o, 138);
      label = { lines, o, h: lines.length * 21 };
    } else {
      const o = classic ? { size: 15, ls: 2.1, color: NAVY, align: "center" } : { size: 13, style: "bold", ls: 0.78 };
      const lh = classic ? 22.5 : 19.5, pad = classic ? 5 : 3;
      row(lh + pad + 1 + 8, (top) => {
        const t = s.title.toUpperCase();
        put(t, classic ? cx : x, top, lh, o);
        rule(x, top + lh + pad, w, 1, classic ? "#B9BEC7" : "#111111");
      }, { gap: si || headLines.length ? 20 : 0, keep: true });
    }
    const first = rows.length;

    s.items.forEach((item, ii) => {
      if (item.type === "para" || item.type === "inline") {
        const o = { size: 14 };
        const text = item.type === "para" ? item.text : item.items.join(modern ? " · " : ", ");
        // the dot stays with the word before it
        const lines = item.type === "inline" && modern ? wrap(item.items.map((v) => v.replace(/ /g, "\u00A0")).join("\u00A0· "), o, w).map((l) => l.replace(/\u00A0/g, " ")) : wrap(text, o, w);
        para(lines, 21, (l, top) => put(l, x, top, 21, o));
        return;
      }
      const titleO = { size: 14, style: "bold" }, dateO = { size: 13 };
      const under = id === "ats"; // one column, nothing floating: the date is its own line, read in order
      const dates = item.date && !under ? wrap(item.date, dateO, w * 0.45) : [];
      const dateW = dates.reduce((a, d) => Math.max(a, width(d, dateO)), 0);
      const titles = wrap(item.title || item.org, titleO, w, w - (dateW ? dateW + 16 : 0));
      const more = item.note || item.bullets.length || (item.org && item.title) || (under && item.date);
      const headRows = Math.max(titles.length, dates.length);
      for (let i = 0; i < headRows; i += 1) {
        row(21, (top) => {
          if (titles[i]) put(titles[i], x, top, 21, titleO);
          if (dates[i]) put(dates[i], x + w, top, 21, { ...dateO, align: "right" });
        }, { gap: i === 0 && ii ? 12 : 0, keep: i < headRows - 1 || !!more });
      }
      const sub = (text, o) => {
        const lines = wrap(text, o, w);
        lines.forEach((l, i) => row(21, (top) => put(l, x, top, 21, o), { keep: i < lines.length - 1 || item.bullets.length > 0 }));
      };
      if (item.org && item.title) sub(item.org, { size: 14, style: "italic" });
      if (under && item.date) sub(item.date, dateO);
      if (item.note) sub(item.note, { size: 14 });
      item.bullets.forEach((b, i) => {
        const o = { size: 14 };
        const lines = wrap(b, o, w - 18);
        const penultimate = i === item.bullets.length - 2; // the last bullet never goes over alone
        lines.forEach((l, k) => {
          row(21, (top) => {
            if (k === 0) put("•", x + 5, top, 21, o);
            put(l, x + 18, top, 21, o);
          }, { gap: k ? 0 : i ? 2 : 4, keep: (lines.length <= 3 && k < lines.length - 1) || (k === 0 && lines.length > 1) || k === lines.length - 2 || (penultimate && k === lines.length - 1) });
        });
      });
    });

    if (label && rows.length > first) {
      const r = rows[first], draw = r.draw;
      r.gap = si ? 37 : headLines.length ? 18 : 0;
      r.draw = (top, atTop) => {
        if (si && !atTop) rule(48, top - 19, PW - 96, 1, "#E1E4EA");
        label.lines.forEach((l, i) => put(l, 48, top + i * 21, 21, label.o));
        draw(top);
      };
      // a label taller than its content keeps its own room
      const height = rows.slice(first).reduce((a, k, i) => a + k.h + (i ? k.gap : 0), 0);
      if (height < label.h) rows[rows.length - 1].h += label.h - height;
    }
  });

  // ── pages ────────────────────────────────────────────────────────────────
  const bottom = PH - T.bottom;
  let at = start, atTop = false, pages = 1;
  const newPage = () => { pdf.addPage(); pages += 1; at = T.top; atTop = true; };
  for (let i = 0; i < rows.length;) {
    let j = i;
    while (j < rows.length - 1 && rows[j].keep) j += 1;
    let need = 0;
    for (let k = i; k <= j; k += 1) need += rows[k].h + (k === i && atTop ? 0 : rows[k].gap);
    if (at + need > bottom && !atTop && need <= bottom - T.top) newPage();
    for (let k = i; k <= j; k += 1) {
      const r = rows[k];
      if (at + (atTop ? 0 : r.gap) + r.h > bottom && !atTop) newPage();
      if (!atTop) at += r.gap;
      r.draw(at, atTop);
      at += r.h;
      atTop = false;
    }
    i = j + 1;
  }

  const title = cv.name ? `${cv.name} - CV` : "CV";
  pdf.setProperties({ title, subject: cv.headline || "Curriculum vitae", author: cv.name, creator: "fluentia.academy/tools/cv" });
  pdf.setLanguage("en-US");
  const blob = pdf.output("blob");
  return { blob, pages };
}

window.flCvPdf = { make };

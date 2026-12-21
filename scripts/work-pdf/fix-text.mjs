/**
 * fixText(pdf) — keep the harakat of a Chromium (Skia) PDF out of the way of the text layer.
 *
 * Skia wraps a letter and its vowel mark («يُ», «مّ», «ًا») in one /ActualText span. pdftotext (and other readers built
 * on poppler) then reads the pair backwards and, because the mark sits off the baseline, often splits the word:
 * «يوميًا» is copied as «يومًي ا» and cannot be searched. Here each such span is replaced by an empty /ActualText around
 * the mark glyphs only: the mark is still drawn exactly where it was, and the text layer holds the plain word
 * («يوميا»), which is what people type when they search. The file is then rewritten with a fresh cross-reference table.
 * Only handles what Skia writes (one classic xref table, no object streams) and throws on anything else.
 */
import { deflateSync, inflateSync } from "node:zlib";

// a span whose text is letters followed by marks: group 1 the letters, group 2 its drawing operators (marks first)
const MARK_SPAN = /\/Span\s*<<\s*\/ActualText <FEFF((?:(?!06(?:4[B-F]|5[0-5]|70))[0-9A-F]{4})+)(?:06(?:4[B-F]|5[0-5]|70))+>\s*>>\s*BDC\n((?:(?!EMC)[^\n]*\n)*)EMC\n/gi;

const hideMarks = (letters, ops) => {
  const lines = ops.split("\n");
  const shown = lines.flatMap((l, i) => (/T[jJ]\s*$/.test(l) ? [i] : []));
  if (shown.length < 2) return null; // one string holds mark and letter: poppler reads that span correctly
  const say = (i, text) => { lines[i] = lines[i].replace(/(<[0-9A-Fa-f]+> Tj)\s*$/, `\n/Span <</ActualText <FEFF${text}>>> BDC\n$1\nEMC`); };
  for (const i of shown.slice(0, -1)) say(i, "");
  // one letter keeps its own text: the empty alef of a lam-alef is one glyph for ا أ إ آ and cannot say which it is
  if (letters.length === 4) say(shown.at(-1), letters);
  return lines.join("\n");
};

export function fixText(pdf) {
  const text = pdf.toString("latin1");
  const xrefAt = Number(/startxref\s+(\d+)\s+%%EOF\s*$/.exec(text)?.[1]);
  const head = /^xref\s+0 (\d+)\s*\n/.exec(text.slice(xrefAt, xrefAt + 40));
  if (!head) throw new Error("fixText: unexpected PDF layout (no single xref table)");
  const count = Number(head[1]);
  const rows = text.slice(xrefAt + head[0].length).split("\n").slice(0, count);
  const trailer = /trailer\s*(<<[\s\S]*?>>)\s*startxref/.exec(text.slice(xrefAt))[1];
  const objects = rows
    .map((row, n) => ({ n, at: Number(row.slice(0, 10)), used: row[17] === "n" }))
    .filter((o) => o.used)
    .sort((a, b) => a.at - b.at);

  const parts = [pdf.subarray(0, objects[0].at)];
  const offsets = new Map();
  let at = objects[0].at;
  let changed = 0;
  objects.forEach((o, i) => {
    let chunk = pdf.subarray(o.at, i + 1 < objects.length ? objects[i + 1].at : xrefAt);
    const s = chunk.toString("latin1");
    const open = /stream\r?\n/.exec(s);
    if (open && /\/Filter\s*\/FlateDecode/.test(s.slice(0, open.index))) {
      const length = Number(/\/Length (\d+)/.exec(s.slice(0, open.index))[1]);
      const start = open.index + open[0].length;
      let body = null;
      try { body = inflateSync(chunk.subarray(start, start + length)).toString("latin1"); } catch { /* not ours to touch */ }
      if (body) {
        const next = body.replace(MARK_SPAN, (whole, letters, ops) => {
          const out = hideMarks(letters, ops);
          if (out === null) return whole;
          changed++;
          return out;
        });
        if (next !== body) {
          const packed = deflateSync(Buffer.from(next, "latin1"), { level: 9 });
          const dict = s.slice(0, start).replace(/\/Length \d+/, `/Length ${packed.length}`);
          chunk = Buffer.concat([Buffer.from(dict, "latin1"), packed, chunk.subarray(start + length)]);
        }
      }
    }
    offsets.set(o.n, at);
    parts.push(chunk);
    at += chunk.length;
  });

  const table = [`xref\n0 ${count}`, "0000000000 65535 f "];
  for (let n = 1; n < count; n++) table.push(offsets.has(n) ? `${String(offsets.get(n)).padStart(10, "0")} 00000 n ` : "0000000000 65535 f ");
  parts.push(Buffer.from(`${table.join("\n")}\ntrailer\n${trailer}\nstartxref\n${at}\n%%EOF\n`, "latin1"));
  return { pdf: Buffer.concat(parts), changed };
}

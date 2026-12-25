/* What a question shows after answering: the short reason, and the words in the sentence that give the answer away.
   The same rules as the platform's learner pages (fluentia-lms src/programs/pages/exam/step.js). Pure, no screen. */
/** A point of grammar or written analysis: its sentence is worth showing again with the signal lit. */
export const isStructure = (q) => !/^(reading|listening|writing|speaking)(:|$)/.test(q?.skill || "");
const TONES = { reading: "read", listening: "listen", writing: "write", speaking: "speak" };
/** The colour of a skill («reading:main_idea» in STEP, plain «reading» in IELTS); also takes a unit. */
export const toneOf = (q) => TONES[(q?.skill || "").split(":")[0]] || "grammar";
export const skillAr = (q) => ({ read: "القراءة", listen: "الاستماع", write: "الكتابة", speak: "المحادثة", grammar: /^composition:/.test(q?.skill || "") ? "التحليل الكتابي" : "التراكيب" })[toneOf(q)];

// No regex lookbehind: Safari before 16.4 cannot parse one.
const cutAt = (t) => String(t || "").replace(/([.؟!])\s+(?=[\u0600-\u06FF«])/g, "$1\u0000").split("\u0000");
/** The first sentence of the explanation, two when the first is only an opening; and what is left of it. */
export function shortWhy(text) {
  const bits = cutAt(text);
  let n = 1;
  while (n < bits.length && bits.slice(0, n).join(" ").length < 46) n += 1;
  return { line: bits.slice(0, n).join(" "), rest: bits.slice(n).join(" ") };
}

const WEAK = new Set("a an the i you he she it we they me him her us them my your his its our their is are was were am be do does did have has had to of in on at by for with and or so that this these those not no".split(" "));
const LETTER = /[A-Za-z0-9'’]/;
const OPENS = /^(?:who|what|which|where|when|whenever|why|how|while|if|unless|before|after|since|until|once|both|either|neither|never|only|would|could|can|let's|yes|no|open|let|who's|somebody|yesterday|today|tomorrow|shh|most|many|one|all|every|[a-z]+ing)$/i;
/** Where `bit` stands in `text` as whole words, or null. */
function find(text, bit, from = 0) {
  const low = text.toLowerCase(), want = bit.toLowerCase();
  for (let i = low.indexOf(want, from); i >= 0; i = low.indexOf(want, i + 1)) {
    if (!LETTER.test(text[i - 1] || " ") && !LETTER.test(text[i + bit.length] || " ")) return [i, i + bit.length];
  }
  return null;
}
const english = (t) => (String(t || "").match(/[A-Za-z][A-Za-z0-9'’ -]*[A-Za-z0-9]|[A-Za-z]/g) || []).map((x) => x.trim());

/** The explanation names a word only to say that it is NOT the clue: the nearest noun, a word in between, a phrase that only describes. */
const DECOY = /^\s*(?:أقرب|(?:،\s*)?[^.؟!،A-Za-z]{0,24}(?:لا|ما) [تي]غير|تصفه(?=[\s،.])|(?:تصف|تبين)[^.؟!،A-Za-z]{0,14}فقط)/, JOINS = /يربط[^.؟!]{0,14}$/
const decoy = (line, bit) => { const r = find(line, bit); return !!r && (DECOY.test(line.slice(r[1])) || JOINS.test(line.slice(0, r[0]))) }
// The rule of the program itself (fluentia-lms src/programs/learn/exam/step.js). Change both together.
/**
 * What lights up in the sentence after answering: the words the explanation points at that the sentence itself has.
 * Only the first line of it, the one on the screen, and only where the clue is a word: a question on capitals, punctuation or order has none.
 * → [{ s, e, kind: 'sign' | 'wrong' }] in the order of the sentence. `wrong` is the word to repair in «which word is wrong».
 */
export function signals(q, fb) {
  const text = String(q?.prompt || ''), out = [], opts = (q?.options || []).map((o) => o.t.toLowerCase().trim())
  if (!text || !fb?.explanation_ar) return out
  const from = q.qtype === 'error_choice' ? text.indexOf('\n') + 1 : 0, free = (r) => r && !out.some((x) => r[0] < x.e && r[1] > x.s)
  if (q.qtype === 'error_choice') { const a = q.options.find((o) => o.k === fb.answer), r = a && find(text, a.t, from); if (r) out.push({ s: r[0], e: r[1], kind: 'wrong' }) }
  if (!/^(mcq_gap|error_choice)$/.test(q.qtype) || /:(capitalization|punctuation|coherence)$/.test(q.skill || '')) return out
  const line = shortWhy(fb.explanation_ar).line
  for (const bit of english(line)) {
    if (out.filter((x) => x.kind === 'sign').length === 2) break
    if (opts.includes(bit.toLowerCase()) || bit.split(/\s+/).every((w) => WEAK.has(w.toLowerCase())) || decoy(line, bit)) continue
    const r = find(text, bit, from), name = r && !/\s/.test(bit) && /^[A-Z][a-z]/.test(bit) && (/^[:'’]/.test(text.slice(r[1])) || /[a-z,]\s$/.test(text.slice(0, r[0]))) // a person's name says nothing
    const who = r && !name && !/\s/.test(bit) && /^[A-Z][a-z]/.test(bit) && /(?:^|[.?!:\n]\s*)$/.test(text.slice(0, r[0])) && !OPENS.test(bit) && !/:(agreement|reflexive|auxiliary_form|error_identification)$/.test(q.skill || '')
    const cut = r && (/^(?:\.[a-z]|:\d|\.\s?[A-Z][a-z]+ and\b)/.test(text.slice(r[1])) || /[a-z]\.$/.test(text.slice(0, r[0])) || /^(?:Mrs?|Ms|Dr)$/.test(bit)) // half of «3 p.m.», «6:30» or «Mrs. Hill»
    if (!name && !who && !cut && free(r)) out.push({ s: r[0], e: r[1], kind: 'sign' })
  }
  return out.sort((a, b) => a.s - b.s)
}

/** The sentence in pieces: plain, lit, and the gap with the right words in it. */
export function litUp(q, fb) {
  const text = String(q.prompt || ""), marks = signals(q, fb), hole = q.qtype === "mcq_gap" ? /_{2,}/.exec(text) : null, a = q.options?.find((o) => o.k === fb?.answer);
  if (hole && a) marks.push({ s: hole.index, e: hole.index + hole[0].length, kind: "gap", t: a.t });
  marks.sort((x, y) => x.s - y.s);
  const out = [];
  let at = 0;
  for (const m of marks) {
    if (m.s < at) continue;
    if (m.s > at) out.push({ t: text.slice(at, m.s) });
    out.push({ t: m.t ?? text.slice(m.s, m.e), kind: m.kind });
    at = m.e;
  }
  if (at < text.length) out.push({ t: text.slice(at) });
  return out;
}

/** A paragraph in pieces around the quotes found in it. */
export function around(text, quotes) {
  const flat = String(text).replace(/\s+/g, " "), hits = [];
  for (const raw of [].concat(quotes || [])) {
    for (const part of String(raw).split(/\s*(?:\.\.\.|…)\s*/)) {
      const q = part.replace(/\s+/g, " ").trim().replace(/^["“”']|["“”']$/g, "");
      if (q.length < 3) continue;
      const i = flat.toLowerCase().indexOf(q.toLowerCase());
      if (i >= 0) hits.push([i, i + q.length]);
    }
  }
  hits.sort((a, b) => a[0] - b[0]);
  const out = [];
  let at = 0;
  for (const [s, e] of hits) { if (s < at) continue; if (s > at) out.push({ t: flat.slice(at, s) }); out.push({ t: flat.slice(s, e), hit: true }); at = e; }
  if (at < flat.length) out.push({ t: flat.slice(at) });
  return out;
}

/** Written or spoken freely: nothing to mark, models to compare with. */
export const isOpen = (q) => q?.qtype === "free_write" || q?.qtype === "speaking";
const FIXED = { tfng: ["TRUE", "FALSE", "NOT GIVEN"], ynng: ["YES", "NO", "NOT GIVEN"] };
export const optionsOf = (q) => (FIXED[q?.qtype] ? FIXED[q.qtype].map((k) => ({ k, t: k, bare: true })) : q?.options || []);
/** The passage or recording a question stands on: named by the question, or the only one of its kind in the unit (a lesson keeps its own among the blocks). */
export function stimulusOf(u, q) {
  const want = { read: "passage", listen: "recording" }[toneOf(q)];
  if (!want || !u) return null;
  const all = [...(u.stimuli || []), ...(u.blocks || [])].filter((s) => s.type === want && s.id);
  return all.find((s) => s.id === q.of) || (!q.of && all.length === 1 ? all[0] : null);
}

const WITH = ["example", "compare", "recording"];
/** One idea per step: a text with what shows it, then the rest each on its own. */
export function lessonSteps(blocks) {
  const out = [];
  for (const b of blocks || []) {
    const last = out[out.length - 1];
    if (WITH.includes(b.type) && last?.idea && last.list.length < 3) last.list.push(b);
    else out.push({ idea: b.type === "text" || WITH.includes(b.type), list: [b] });
  }
  return out;
}
export const clock = (s) => { const n = Math.max(0, Math.round(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; };

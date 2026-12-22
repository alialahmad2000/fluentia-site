/* Term search: English without case or punctuation, Arabic without diacritics and with the usual spellings folded
 * (أ/إ/آ → ا, ة → ه, ى → ي, ؤ → و, ئ → ي, hamza dropped, a leading «ال» ignored). No regex lookbehind (old Safari). */
export function fold(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
    .replace(/\u0629/g, "\u0647")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0624/g, "\u0648")
    .replace(/\u0626/g, "\u064A")
    .replace(/\u0621/g, "")
    .replace(/[\u2019']/g, "")
    .replace(/[^a-z0-9\u0621-\u06FF]+|[\u060C\u061B\u061F\u06D4]/g, " ")
    .trim();
}

/** «المريض» and «مريض», «والمريض» and «مريض» are the same word to a reader. */
const bare = (w) => (w.length > 4 && w.startsWith("\u0648\u0627\u0644") ? w.slice(3) : w.length > 3 && w.startsWith("\u0627\u0644") ? w.slice(2) : w);

export function queryWords(q) {
  return fold(q).split(" ").filter(Boolean).map(bare);
}

/** The searchable form of some strings: with spaces, and closed up so «xray», «x ray» and «X-ray» meet. */
export function haystack(...parts) {
  const text = fold(parts.filter(Boolean).join(" "));
  return `${text}\n${text.replace(/ /g, "")}`;
}

export const hits = (hay, words) => words.every((w) => hay.includes(w));

/**
 * Which terms of each group match. The term and its Arabic come first; only when nothing at all matches there are the
 * example sentences searched too. Returns { sets: [Set of indexes per group], total, inExamples }.
 */
export function searchTerms(groups, q) {
  const words = queryWords(q);
  const run = (fields) => groups.map((g) => new Set(g.terms.map((t, i) => (hits(haystack(...fields(t)), words) ? i : -1)).filter((i) => i >= 0)));
  const count = (sets) => sets.reduce((n, s) => n + s.size, 0);
  let sets = run((t) => [t.en, t.ar]);
  let inExamples = false;
  if (words.length && !count(sets)) {
    sets = run((t) => [t.ex, t.exAr]);
    inExamples = count(sets) > 0;
  }
  return { sets, total: count(sets), inExamples };
}

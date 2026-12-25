/* Arabic that quotes English: every English run is isolated, so punctuation and order stay where they belong. */
export const cx = (...a) => a.filter(Boolean).join(" ");
export const hasArabic = (s = "") => /[\u0600-\u06FF]/.test(s);
/** Straight quotes have no direction: inside Arabic they become «». */
const quotes = (t) => { const s = String(t ?? ""); return hasArabic(s) ? s.replace(/["“”]([^"“”\n]+)["“”]/g, "«$1»") : s; };
// a run is English words in a row; a title keeps its dot (Mrs. Wilson)
const WORD = "(?:(?:Mrs|Mr|Ms|Dr)\\.|[A-Za-z][A-Za-z0-9'’&/-]*)";
// what stands between « » with no Arabic in it is one run, with its marks and blanks: «Day: ___ · Time: ___»
const QUOTED = "«[^«»\\u0600-\\u06FF\\n]*[A-Za-z][^«»\\u0600-\\u06FF\\n]*»";
const RUN = new RegExp(`${QUOTED}|${WORD}(?:[ ,]+(?:${WORD}|[0-9][A-Za-z0-9'’&/-]*))*`, "g");

export function bi(text) {
  const s = quotes(text), out = [];
  let at = 0;
  for (const m of s.matchAll(RUN)) {
    const q = m[0][0] === "«" ? 1 : 0, from = m.index + q;
    const to = m.index + m[0].length - q, en = <bdi key={from} dir="ltr" lang="en">{s.slice(from, to)}</bdi>;
    // a short quote stays on one line with its marks; a long one may break
    const whole = q === 1 && to - from <= 24;
    if ((whole ? m.index : from) > at) out.push(s.slice(at, whole ? m.index : from));
    out.push(whole ? <span key={from} style={{ whiteSpace: "nowrap" }}>«{en}»</span> : en);
    at = whole ? m.index + m[0].length : to;
  }
  if (at < s.length) out.push(s.slice(at));
  return out;
}

/** One line of Arabic that may quote English. */
export const Line = ({ as: As = "p", children, ...rest }) => <As dir="rtl" {...rest}>{bi(children)}</As>;
/** English, Arabic or both: the direction follows the text. */
export function Words({ as: As = "p", children, className, ...rest }) {
  const s = String(children ?? "");
  return hasArabic(s) ? <As dir="rtl" className={className} {...rest}>{bi(s)}</As> : <As dir="ltr" lang="en" className={cx("sp-en", className)} {...rest}>{s}</As>;
}

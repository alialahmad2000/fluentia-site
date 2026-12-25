/* One question, as the platform shows it: options, then the answer with its reason. Marking belongs to the server. */
import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Line, Words, cx } from "./bi";
import { isStructure, litUp, optionsOf, shortWhy } from "./marks";

export function Options({ q, value, onPick, fb, locked, wait }) {
  const list = optionsOf(q);
  const pick = (k) => { if (!locked) onPick(k); };
  const arrows = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const all = [...e.currentTarget.querySelectorAll("button")], i = all.indexOf(document.activeElement);
    all[(i + step + all.length) % all.length]?.focus();
  };
  return (
    <div className={cx("sp-opts", list.length === 4 && list.every((o) => o.t.length < 22) && "is-short", list.every((o) => o.bare) && "is-bare")} role="group" aria-label="الخيارات" aria-busy={wait || undefined} onKeyDown={arrows}>
      {list.map((o) => {
        const on = value === o.k, ok = fb && fb.answer === o.k, bad = fb && on && !ok;
        return (
          <button key={o.k} type="button" aria-pressed={on} aria-disabled={!!locked || undefined} className={cx(on && "is-on", ok && "is-ok", bad && "is-bad")} onClick={() => pick(o.k)}>
            {!o.bare && <kbd>{o.k}</kbd>}<Words as="span">{o.t}</Words>
            {ok && <Check strokeWidth={3} aria-label="الجواب الصحيح" />}{bad && <X strokeWidth={3} aria-label="اختيار غلط" />}
          </button>
        );
      })}
    </div>
  );
}

/** Words typed into a gap: sent with the button or Enter. */
function Typed({ q, value, onPick, fb, locked, wait }) {
  const [t, setT] = useState(value || ""), box = useRef(null);
  useEffect(() => { if (matchMedia("(hover: hover)").matches) box.current?.focus({ preventScroll: true }); }, []);
  const send = (e) => { e.preventDefault(); if (!locked && t.trim()) onPick(t.trim()); };
  return (
    <form className="sp-type" onSubmit={send} noValidate>
      <input ref={box} type="text" dir="ltr" lang="en" aria-label="الإجابة" className={cx(fb && (fb.right ? "is-ok" : "is-bad"))} value={t} readOnly={!!locked} maxLength={80} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck="false" enterKeyHint="done" onChange={(e) => setT(e.target.value)} />
      {!fb && <button type="submit" className="sp-big" aria-disabled={wait || !t.trim() || undefined}>{wait ? "لحظة" : "الإجابة"}</button>}
    </form>
  );
}

export function Question({ q, value, onPick, fb, locked, wait }) {
  return (
    <div className="sp-question">
      {q.instruction_en && <Words className="sp-ins">{q.instruction_en}</Words>}
      {fb?.answer && isStructure(q) && q.options?.some((o) => q.prompt.includes(o.t) || /_{2,}/.test(q.prompt))
        ? <p className="sp-q sp-en" dir="ltr" lang="en">{litUp(q, fb).map((x, i) => (x.kind ? <mark key={i} className={`is-${x.kind}`}>{x.t}</mark> : x.t))}</p>
        : <Words className="sp-q">{q.prompt}</Words>}
      {optionsOf(q).length ? <Options {...{ q, value, onPick, fb, locked, wait }} /> : <Typed {...{ q, value, onPick, fb, locked, wait }} />}
    </div>
  );
}

/** Right or wrong, why, why the near choice is wrong, and where it is in the text. `brief`: one line, the rest on demand. */
export function Verdict({ q, fb, brief, level = "h3" }) {
  const H = level, { line, rest } = shortWhy(fb.explanation_ar), a = optionsOf(q).find((o) => o.k === fb.answer);
  const answer = a ? (a.bare ? a.t : `${a.k}. ${a.t}`) : [].concat(fb.answer ?? []).join(" / ");
  const proof = [].concat(fb.evidence || []).filter(Boolean);
  return (
    <div className="sp-verdict">
      <H>{fb.right ? <Check strokeWidth={3} aria-hidden="true" /> : <X strokeWidth={3} aria-hidden="true" />}{fb.right ? "صح" : "غلط"}</H>
      {!fb.right && answer && !isStructure(q) && <p className="sp-ans"><span>الجواب</span> <Words as="b">{answer}</Words></p>}
      <Line>{line}</Line>
      {!brief && (rest || fb.trap_ar || fb.why_not_given_ar) && (
        <details className="sp-more" key={q.id} open>
          <summary>الشرح كامل</summary>
          {rest && <Line>{rest}</Line>}
          {fb.why_not_given_ar && <Line>{fb.why_not_given_ar}</Line>}
          {fb.trap_ar && <p className="sp-trap" dir="rtl"><b>الخطأ الشائع:</b> <Line as="span">{fb.trap_ar}</Line></p>}
          {proof.length > 0 && <div className="sp-proof"><b>الدليل</b>{proof.map((p) => <blockquote key={p} dir="ltr" lang="en">{p}</blockquote>)}</div>}
        </details>
      )}
    </div>
  );
}

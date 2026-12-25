/* One question, as the platform shows it: options, then the answer with its reason. Marking belongs to the server. */
import { Check, X } from "lucide-react";
import { Line, Words, cx } from "./bi";
import { isStructure, litUp, shortWhy } from "./marks";

function Options({ q, value, onPick, fb, locked, wait }) {
  const list = q.options || [];
  const pick = (k) => { if (!locked) onPick(k); };
  const arrows = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const all = [...e.currentTarget.querySelectorAll("button")], i = all.indexOf(document.activeElement);
    all[(i + step + all.length) % all.length]?.focus();
  };
  return (
    <div className={cx("sp-opts", list.length === 4 && list.every((o) => o.t.length < 22) && "is-short")} role="group" aria-label="الخيارات" aria-busy={wait || undefined} onKeyDown={arrows}>
      {list.map((o) => {
        const on = value === o.k, ok = fb && fb.answer === o.k, bad = fb && on && !ok;
        return (
          <button key={o.k} type="button" aria-pressed={on} aria-disabled={!!locked || undefined} className={cx(on && "is-on", ok && "is-ok", bad && "is-bad")} onClick={() => pick(o.k)}>
            <kbd>{o.k}</kbd><Words as="span">{o.t}</Words>
            {ok && <Check strokeWidth={3} aria-label="الجواب الصحيح" />}{bad && <X strokeWidth={3} aria-label="اختيار غلط" />}
          </button>
        );
      })}
    </div>
  );
}

export function Question({ q, value, onPick, fb, locked, wait }) {
  return (
    <div className="sp-question">
      {fb?.answer && isStructure(q) && q.options?.some((o) => q.prompt.includes(o.t) || /_{2,}/.test(q.prompt))
        ? <p className="sp-q sp-en" dir="ltr" lang="en">{litUp(q, fb).map((x, i) => (x.kind ? <mark key={i} className={`is-${x.kind}`}>{x.t}</mark> : x.t))}</p>
        : <Words className="sp-q">{q.prompt}</Words>}
      <Options {...{ q, value, onPick, fb, locked, wait }} />
    </div>
  );
}

/** Right or wrong, why, why the near choice is wrong, and where it is in the text. `brief`: one line, the rest on demand. */
export function Verdict({ q, fb, brief, level = "h3" }) {
  const H = level, { line, rest } = shortWhy(fb.explanation_ar), a = q.options.find((o) => o.k === fb.answer);
  const proof = [].concat(fb.evidence || []).filter(Boolean);
  return (
    <div className="sp-verdict">
      <H>{fb.right ? <Check strokeWidth={3} aria-hidden="true" /> : <X strokeWidth={3} aria-hidden="true" />}{fb.right ? "صح" : "غلط"}</H>
      {!fb.right && a && !isStructure(q) && <p className="sp-ans"><span>الجواب</span> <Words as="b">{`${a.k}. ${a.t}`}</Words></p>}
      <Line>{line}</Line>
      {!brief && (rest || fb.trap_ar) && (
        <details className="sp-more" key={q.id} open>
          <summary>الشرح كامل</summary>
          {rest && <Line>{rest}</Line>}
          {fb.trap_ar && <Line className="sp-trap">{fb.trap_ar}</Line>}
          {proof.length > 0 && <div className="sp-proof"><b>الدليل</b>{proof.map((p) => <blockquote key={p} dir="ltr" lang="en">{p}</blockquote>)}</div>}
        </details>
      )}
    </div>
  );
}

/* A writing task or a speaking card: try it if wanted, then compare with models of the same question at different levels. Nothing written here is sent or kept. */
import { useEffect, useState } from "react";
import { Line, Words, cx } from "./bi";
import { clock } from "./marks";

const words = (t) => (String(t || "").match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []).length;
const isBand = (l) => /^[\d.]+$/.test(String(l));

function Clocks({ q }) {
  const [run, setRun] = useState(null), [left, setLeft] = useState(null);
  useEffect(() => {
    if (!run) return undefined;
    const end = Date.now() + (run === "prep" ? q.prep_s : q.talk_s) * 1000;
    const go = () => { const s = Math.max(0, (end - Date.now()) / 1000); setLeft(Math.ceil(s)); if (!s) setRun(null); };
    go();
    const t = setInterval(go, 250);
    return () => clearInterval(t);
  }, [run, q.prep_s, q.talk_s]);
  return (
    <div className="sp-clocks">
      {q.prep_s > 0 && <button type="button" className="sp-link" aria-pressed={run === "prep"} onClick={() => setRun(run === "prep" ? null : "prep")}>دقيقة التحضير</button>}
      {q.talk_s > 0 && <button type="button" className="sp-link" aria-pressed={run === "talk"} onClick={() => setRun(run === "talk" ? null : "talk")}>وقت الكلام <bdi dir="ltr">{clock(q.talk_s)}</bdi></button>}
      {left !== null && <b className="sp-num" role="timer" dir="ltr">{clock(left)}</b>}
    </div>
  );
}

function Models({ q, fb, mine, panel }) {
  const list = fb.models || [], [at, setAt] = useState(0), m = list[at], speak = q.qtype === "speaking";
  if (!m) return null;
  return (
    <section className="sp-models" ref={panel} aria-label="نماذج للمقارنة">
      <h3>{speak ? "نماذج إجابة لنفس البطاقة" : "نماذج لنفس السؤال"}</h3>
      <p className="sp-mut">مستوى كل نموذج تقدير تدريبي.</p>
      <div className="sp-side is-tabs" role="group" aria-label="مستوى النموذج">
        {list.map((x, i) => <button type="button" key={x.level} aria-pressed={i === at} onClick={() => setAt(i)}>{isBand(x.level) ? "مستوى " : ""}<bdi dir="ltr">{x.level}</bdi></button>)}
      </div>
      <div className={cx(mine && "sp-pair")}>
        <div className="sp-model" key={at}>
          <div dir="ltr" lang="en">{m.text.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>
          {m.comment_ar && <Line className="sp-model__c">{m.comment_ar}</Line>}
        </div>
        {mine && <div className="sp-mine"><b>المكتوب هنا</b><div dir="ltr" lang="en">{mine.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</div></div>}
      </div>
      {fb.checklist_ar?.length > 0 && <div className="sp-check"><b>قائمة المقارنة</b><ul>{fb.checklist_ar.map((t) => <li key={t}><Line as="span">{t}</Line></li>)}</ul></div>}
    </section>
  );
}

export function Open({ q, fb, text, busy, onText, onShow, onNext, last, panel }) {
  const speak = q.qtype === "speaking", n = words(text);
  return (
    <div className="sp-question sp-open">
      {q.instruction_en && <Words className="sp-ins">{q.instruction_en}</Words>}
      <Words className="sp-q">{q.prompt}</Words>
      {q.points?.length > 0 && <ul className="sp-points" dir="ltr" lang="en">{q.points.map((p) => <li key={p}>{p}</li>)}</ul>}
      {speak && !fb && <Clocks q={q} />}
      {speak && q.phrases?.length > 0 && <dl className="sp-phrases">{q.phrases.map((p) => <div key={p.en}><dt dir="ltr" lang="en">{p.en}</dt><dd>{p.ar}</dd></div>)}</dl>}
      {!speak && !fb && (
        <label className="sp-write">
          <span>الكتابة هنا اختيارية، وتبقى في هذي الصفحة بس</span>
          <textarea dir="ltr" lang="en" rows={7} value={text || ""} spellCheck="false" autoCorrect="off" maxLength={6000} onChange={(e) => onText(e.target.value)} />
          <small>عدد الكلمات: <bdi dir="ltr">{n}{q.min_words ? ` / ${q.min_words}` : ""}</bdi></small>
        </label>
      )}
      {!fb && <button type="button" className="sp-big" onClick={onShow} aria-disabled={busy || undefined}>{busy ? "لحظة" : speak ? "نماذج الإجابة" : "النماذج الثلاثة"}</button>}
      {fb && <Models q={q} fb={fb} mine={speak ? "" : (text || "").trim()} panel={panel} />}
      {fb && <button type="button" className="sp-big" onClick={onNext}>{last ? "النهاية" : "التالي"}</button>}
    </div>
  );
}

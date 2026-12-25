/* The free sample, played inside the page: five questions or one whole lesson, as inside the program. Loaded only when somebody starts it. */
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, X } from "lucide-react";
import { Line, Words, cx } from "./bi";
import { around, lessonSteps, skillAr, toneOf } from "./marks";
import { Question, Verdict } from "./Question";
import { Clip, Recording } from "./Sound";
import { mark, sample } from "./api";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const isReading = (q) => /^reading:/.test(q?.skill || ""), isListening = (q) => /^listening:/.test(q?.skill || "");

function Marked({ text, marks }) {
  return around(text, marks).map((x, i) => (x.hit ? <mark key={i}>{x.t}</mark> : x.t));
}
/** An example may carry its choices on its last line: «are · is · have · be». */
function Example({ b }) {
  const lines = String(b.en).split("\n"), last = lines[lines.length - 1], choices = lines.length > 1 && last.includes(" · ") ? last.split(" · ") : null;
  return (
    <div className="sp-ex">
      {(choices ? lines.slice(0, -1) : lines).map((l, i) => <p key={i} className="sp-en" dir="ltr" lang="en"><Marked text={l} marks={b.mark} /></p>)}
      {choices && <p className="sp-choices sp-en" dir="ltr" lang="en">{choices.map((c) => <span key={c}>{c}</span>)}</p>}
      {b.ar && <Line className="sp-mut">{b.ar}</Line>}
    </div>
  );
}
function Block({ b, lead, onClip }) {
  if (b.type === "text") return <Line className={lead && b.ar.length < 220 ? "sp-lead" : "sp-text-ar"}>{b.ar}</Line>;
  if (b.type === "example") return <Example b={b} />;
  if (b.type === "compare") return (
    <div className="sp-vs">
      <div className="is-bad"><small>غلط</small><Words>{b.wrong}</Words></div>
      <div className="is-ok"><small>صح</small><Words>{b.right}</Words></div>
      {b.why_ar && <Line>{b.why_ar}</Line>}
    </div>
  );
  if (b.type === "steps") return <ol className="sp-steps">{b.items_ar.map((t, i) => <li key={i}><b>{i + 1}</b><Line as="span">{t}</Line></li>)}</ol>;
  if (b.type === "tip") return <div className="sp-tip"><b>ملاحظة</b><Line>{b.ar}</Line></div>;
  if (b.type === "clip") return <Clip words={b.words || []} seconds={b.seconds} src={b.audio} onPlay={onClip} />;
  return null;
}

function Passage({ s, quotes }) {
  return (
    <article className="sp-passage" dir="ltr" lang="en">
      {s.title && <h4>{s.title}</h4>}
      {s.paragraphs?.map((p, i) => <p key={i}>{p.label && <b>{p.label}</b>}{around(p.text, quotes).map((x, k) => (x.hit ? <mark key={k}>{x.t}</mark> : x.t))}</p>)}
    </article>
  );
}

/** kind: 'set' | 'lesson'. onEvent(name, props) reports to the page; `ending` draws the buttons of the last screen. */
export default function SamplePlayer({ program, kind, onClose, onEvent, ending }) {
  const [data, setData] = useState(null), [err, setErr] = useState(null), [again, setAgain] = useState(0);
  const [at, setAt] = useState(0), [given, setGiven] = useState({}), [fbs, setFbs] = useState({}), [scripts, setScripts] = useState({});
  const [busy, setBusy] = useState(false), [fail, setFail] = useState(null), [side, setSide] = useState("q");
  const box = useRef(null), body = useRef(null), panel = useRef(null), tell = useRef(onEvent), began = useRef(false);
  tell.current = onEvent;

  useEffect(() => {
    let on = true;
    setErr(null);
    sample(program).then((d) => {
      const u = (d.units || []).find((x) => x.kind === kind);
      if (!on) return;
      if (!u) { setErr("هذا الجزء غير متاح الآن."); return; }
      setData(u); setScripts(d.scripts || {});
    }).catch((e) => on && setErr(e.message));
    return () => { on = false; };
  }, [program, kind, again]);

  const steps = useMemo(() => (kind === "lesson" ? lessonSteps(data?.blocks) : []), [data, kind]), qs = data?.questions || [];
  const total = steps.length + qs.length, end = !!data && at >= total;
  const idea = at < steps.length ? steps[at] : null, q = !idea && !end ? qs[at - steps.length] : null, fb = q && fbs[q.id];
  const passage = q && isReading(q) && data.stimuli?.find((s) => s.type === "passage" && s.id === q.of), sound = q && isListening(q) && data.stimuli?.find((s) => s.type === "recording" && s.id === q.of);
  const tone = end ? "navy" : q ? toneOf(q) : "grammar", paper = !data || !!idea || !!passage;

  useEffect(() => {
    if (!began.current) { began.current = true; return; }
    setFail(null); setSide("q");
    body.current?.focus({ preventScroll: true });
    // a long explanation leaves the top of the frame far above: the next step starts at its beginning
    if (box.current && box.current.getBoundingClientRect().top < 0) box.current.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
  }, [at]);
  // show the answer: all of it when it fits, else from its first line (under the header, above a phone's bottom bar)
  useEffect(() => {
    if (!fb || !panel.current) return;
    const r = panel.current.getBoundingClientRect(), by = Math.min(r.bottom - (window.innerHeight - 84), r.top - 170);
    if (by > 0) window.scrollBy({ top: by, behavior: calm() ? "auto" : "smooth" });
  }, [fb]);
  useEffect(() => { if (end) tell.current?.("done", { score: Object.values(fbs).filter((x) => x.right).length, total: qs.length }); }, [end]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = async (k) => {
    if (!q || busy || fb) return;
    const id = q.id;
    setBusy(true); setFail(null); setGiven((g) => ({ ...g, [id]: k }));
    try {
      const r = await mark(program, id, k);
      setFbs((f) => ({ ...f, [id]: r })); if (r.scripts) setScripts((s) => ({ ...s, ...r.scripts }));
      tell.current?.("answer", { question_id: id, result: r.right ? "right" : "wrong" });
    } catch (e) { setFail(e.message); } finally { setBusy(false); }
  };
  const score = Object.values(fbs).filter((x) => x.right).length;

  return (
    <div className={cx("sp-frame", paper && "is-paper", end && "is-end")} data-tone={tone} ref={box} role="group" aria-label={kind === "lesson" ? "درس كامل للتجربة" : "خمسة أسئلة للتجربة"}>
      <div className="sp-top">
        <button type="button" className="sp-ic" onClick={onClose} aria-label="إغلاق التجربة"><X aria-hidden="true" /></button>
        <div className="sp-bar" role="progressbar" aria-label="التقدم" aria-valuemin={0} aria-valuemax={total || 1} aria-valuenow={Math.min(at + 1, total || 1)}><i style={{ transform: `scaleX(${data ? Math.min(1, (at + (fb || end ? 1 : 0)) / total) : 0})` }} /></div>
        <button type="button" className="sp-ic" onClick={() => setAt(at - 1)} aria-label="الخطوة السابقة" disabled={!data || at === 0}><ChevronRight aria-hidden="true" /></button>
      </div>

      <div className={cx("sp-body", passage && "is-wide")} ref={body} tabIndex={-1}>
        {err ? (
          <div className="sp-state" role="alert"><h3>ما فتحت التجربة</h3><p>{err}</p><button type="button" className="sp-big" onClick={() => setAgain(again + 1)}>المحاولة مرة ثانية</button></div>
        ) : !data ? (
          <div className="sp-wait" role="status"><span className="il-sr">جاري التحميل</span><i /><i /><i /><i /></div>
        ) : (
          <div className="sp-step" key={at}>
            {idea && idea.list.map((b, i) => <Block key={i} b={b} lead={i === 0} onClip={() => tell.current?.("clip", {})} />)}
            {idea && <button type="button" className="sp-big" onClick={() => setAt(at + 1)}>{at === steps.length - 1 ? "إلى الأسئلة" : "التالي"}</button>}
            {q && (
              <>
                <p className="sp-where">{skillAr(q)}، سؤال {at - steps.length + 1} من {qs.length}</p>
                {passage && (
                  <div className="sp-side" role="group" aria-label="السؤال والنص">
                    <button type="button" aria-pressed={side === "q"} onClick={() => setSide("q")}>السؤال</button>
                    <button type="button" aria-pressed={side === "text"} onClick={() => setSide("text")}>النص</button>
                  </div>
                )}
                <div className={passage ? "sp-two" : undefined} data-side={side}>
                  {passage && <Passage s={passage} quotes={fb?.evidence} />}
                  <div className="sp-ask">
                    {sound && <Recording s={sound} script={scripts[sound.id]} proof={fb?.evidence} />}
                    <Question q={q} value={given[q.id]} fb={fb} locked={!!fb || busy} wait={busy} onPick={answer} />
                    {fail && <p className="sp-bad" role="alert">{fail}</p>}
                    {fail && <button type="button" className="sp-big" onClick={() => answer(given[q.id])} disabled={busy}>إرسال مرة ثانية</button>}
                  </div>
                </div>
              </>
            )}
            {end && (
              <div className="sp-end">
                <p className="sp-end__n"><bdi dir="ltr">{score} / {qs.length}</bdi></p>
                <h3>{kind === "lesson" ? "انتهى الدرس" : "هذي طريقة الشرح في كل سؤال"}</h3>
                {kind === "lesson" && data.remember_ar ? <Line>{`الخلاصة: ${data.remember_ar}`}</Line> : <p>الجواب، وليش هو الجواب، وليش الخيار القريب منه غلط.</p>}
                <div className="sp-end__go">{ending}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {q && fb && (
        <div className={cx("sp-panel", fb.right ? "is-ok" : "is-bad")} ref={panel} role="status">
          <div><Verdict q={q} fb={fb} /><button type="button" className="sp-big" onClick={() => setAt(at + 1)}>{at === total - 1 ? "النهاية" : "التالي"}</button></div>
        </div>
      )}
    </div>
  );
}

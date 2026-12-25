/* The free sample, played inside the page: a few questions or one whole lesson, as inside the program. Loaded only when somebody starts it. */
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, X } from "lucide-react";
import { Line, Words, cx } from "./bi";
import { around, isOpen, lessonSteps, optionsOf, skillAr, stimulusOf, toneOf } from "./marks";
import { Options, Question, Verdict } from "./Question";
import { Open } from "./Open";
import { Clip, Recording, Say } from "./Sound";
import { mark, sample } from "./api";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Marked({ text, marks }) {
  return around(text, marks).map((x, i) => (x.hit ? <mark key={i}>{x.t}</mark> : x.t));
}
/** An example with choices under it, as inside the program: a tap gives the answer at once, and the idea after it says why. It is not counted. */
function Try({ b }) {
  const [got, setGot] = useState(null), cut = b.en.lastIndexOf("\n"), stem = b.en.slice(0, cut), list = b.en.slice(cut + 1).split(" · ").map((t, i) => ({ k: "ABCDEFGH"[i], t }));
  const hole = /_{2,}/.exec(stem), right = list.find((o) => o.k === b.answer);
  return (
    <div className="sp-ex sp-try">
      <p className="sp-en" dir="ltr" lang="en">{got && hole ? <>{stem.slice(0, hole.index)}<mark>{right?.t}</mark>{stem.slice(hole.index + hole[0].length)}</> : stem}</p>
      {b.ar && (got || !hole) && <Line className="sp-mut">{b.ar}</Line>}
      <Options q={{ options: list }} value={got} fb={got ? { answer: b.answer } : null} locked={!!got} onPick={setGot} />
      <p className="sp-try__say" role="status">{!got ? "الجواب بلمسة، وما ينحسب." : got === b.answer ? "صح." : <>الجواب <bdi dir="ltr">{right?.t}</bdi>.</>}</p>
      {b.audio && <Say src={b.audio} />}
    </div>
  );
}
function Example({ b }) {
  return (
    <div className="sp-ex">
      {String(b.en).split("\n").map((l, i) => <p key={i} className="sp-en" dir="ltr" lang="en"><Marked text={l} marks={b.mark} /></p>)}
      {b.ar && <Line className="sp-mut">{b.ar}</Line>}
      {b.audio && <Say src={b.audio} />}
    </div>
  );
}
function Block({ b, lead, scripts, onClip }) {
  if (b.type === "text") return <Line className={lead && b.ar.length < 220 ? "sp-lead" : "sp-text-ar"}>{b.ar}</Line>;
  if (b.type === "example") return b.answer && / · /.test(b.en) ? <Try b={b} /> : <Example b={b} />;
  if (b.type === "compare") return (
    <div className="sp-vs">
      <div className="is-bad"><small>غلط</small><Words>{b.wrong}</Words></div>
      <div className="is-ok"><small>صح</small><Words>{b.right}</Words></div>
      {b.why_ar && <Line>{b.why_ar}</Line>}
    </div>
  );
  if (b.type === "steps") return <ol className="sp-steps">{b.items_ar.map((t, i) => <li key={i}><b>{i + 1}</b><Line as="span">{t}</Line></li>)}</ol>;
  if (b.type === "tip") return <div className="sp-tip"><b>ملاحظة</b><Line>{b.ar}</Line></div>;
  if (b.type === "recording") return <Recording s={b} script={scripts[b.id]} />;
  if (b.type === "passage") return <Passage s={b} />;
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

/** Every question with its own passage or recording. `parts` ([unit, question ids]) builds the set from several units; without it the set is the program's one set unit. */
function questionsOf(units, kind, parts) {
  if (kind === "set" && parts) return parts.flatMap(([slug, ids]) => { const u = units.find((x) => x.slug === slug); return ids.map((id) => u?.questions?.find((q) => q.id === id)).filter(Boolean).map((q) => ({ q, on: stimulusOf(u, q) })); });
  const u = units.find((x) => x.kind === kind);
  return (u?.questions || []).map((q) => ({ q, on: stimulusOf(u, q) }));
}

/** kind: 'set' | 'lesson'. `first`: the colour before the questions arrive. onEvent(name, props) reports to the page; `ending` draws the buttons of the last screen. */
export default function SamplePlayer({ program, kind, first, parts, say, onClose, onEvent, ending }) {
  const [data, setData] = useState(null), [err, setErr] = useState(null), [again, setAgain] = useState(0);
  const [at, setAt] = useState(0), [given, setGiven] = useState({}), [fbs, setFbs] = useState({}), [scripts, setScripts] = useState({});
  const [busy, setBusy] = useState(false), [fail, setFail] = useState(null), [side, setSide] = useState("q");
  const box = useRef(null), body = useRef(null), panel = useRef(null), tell = useRef(onEvent), began = useRef(false);
  tell.current = onEvent;

  useEffect(() => {
    let on = true;
    setErr(null);
    sample(program).then((d) => {
      const units = d.units || [], u = units.find((x) => x.kind === kind), items = questionsOf(units, kind, parts);
      if (!on) return;
      if (!u || !items.length) { setErr("هذا الجزء غير متاح الآن."); return; }
      const asked = new Set(items.map((x) => x.on?.id)); // the recording of the questions is heard with them, not before
      setData({ ...u, items, blocks: (u.blocks || []).filter((b) => !(b.type === "recording" && asked.has(b.id))) }); setScripts(d.scripts || {});
    }).catch((e) => on && setErr(e.message));
    return () => { on = false; };
  }, [program, kind, parts, again]);

  const steps = useMemo(() => (kind === "lesson" ? lessonSteps(data?.blocks) : []), [data, kind]), items = data?.items || [], marked = items.filter((x) => !isOpen(x.q)).length;
  const total = steps.length + items.length, end = !!data && at >= total;
  const idea = at < steps.length ? steps[at] : null, item = !idea && !end ? items[at - steps.length] : null, q = item?.q, fb = q && fbs[q.id], open = isOpen(q);
  const passage = item?.on?.type === "passage" && item.on, sound = item?.on?.type === "recording" && item.on;
  const tone = end ? "navy" : q ? toneOf(q) : data ? toneOf(data) : first || "grammar", paper = !data || !!idea || !!passage || open;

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
  useEffect(() => { if (end) tell.current?.("done", { score: Object.values(fbs).filter((x) => x.right).length, total: marked }); }, [end]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = async (k) => {
    if (!q || busy || fb) return;
    const id = q.id;
    setBusy(true); setFail(null); setGiven((g) => ({ ...g, [id]: k }));
    try {
      const r = await mark(program, id, open ? "" : k); // what is written freely stays on this page
      setFbs((f) => ({ ...f, [id]: r })); if (r.scripts) setScripts((s) => ({ ...s, ...r.scripts }));
      tell.current?.("answer", { question_id: id, result: r.right === null ? "open" : r.right ? "right" : "wrong" });
    } catch (e) { setFail(e.message); } finally { setBusy(false); }
  };
  const score = Object.values(fbs).filter((x) => x.right).length;

  return (
    <div className={cx("sp-frame", paper && "is-paper", end && "is-end")} data-tone={tone} ref={box} role="group" aria-label={kind === "lesson" ? "درس كامل للتجربة" : "أسئلة للتجربة"}>
      <div className="sp-top">
        <button type="button" className="sp-ic" onClick={onClose} aria-label="إغلاق التجربة"><X aria-hidden="true" /></button>
        <div className="sp-bar" role="progressbar" aria-label="التقدم" aria-valuemin={0} aria-valuemax={total || 1} aria-valuenow={Math.min(at + 1, total || 1)}><i style={{ transform: `scaleX(${data ? Math.min(1, (at + (fb || end ? 1 : 0)) / total) : 0})` }} /></div>
        <button type="button" className="sp-ic" onClick={() => setAt(at - 1)} aria-label="الخطوة السابقة" disabled={!data || at === 0}><ChevronRight aria-hidden="true" /></button>
      </div>

      <div className={cx("sp-body", passage && "is-wide", open && fb && given[q.id] && q.qtype === "free_write" && "is-pair")} ref={body} tabIndex={-1}>
        {err ? (
          <div className="sp-state" role="alert"><h3>ما فتحت التجربة</h3><p>{err}</p><button type="button" className="sp-big" onClick={() => setAgain(again + 1)}>المحاولة مرة ثانية</button></div>
        ) : !data ? (
          <div className="sp-wait" role="status"><span className="il-sr">جاري التحميل</span><i /><i /><i /><i /></div>
        ) : (
          <div className="sp-step" key={sound ? sound.id : at}>{/* one recording for several questions keeps its place */}
            {idea && idea.list.map((b, i) => <Block key={i} b={b} lead={i === 0} scripts={scripts} onClip={() => tell.current?.("clip", {})} />)}
            {idea && <button type="button" className="sp-big" onClick={() => setAt(at + 1)}>{at === steps.length - 1 ? "إلى الأسئلة" : "التالي"}</button>}
            {q && (
              <>
                <p className="sp-where">{skillAr(q)}، سؤال {at - steps.length + 1} من {items.length}</p>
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
                    {open ? <Open key={q.id} q={q} fb={fb} text={given[q.id]} busy={busy} onText={(t) => setGiven((g) => ({ ...g, [q.id]: t }))} onShow={() => answer(given[q.id] || "")} onNext={() => setAt(at + 1)} last={at === total - 1} panel={panel} />
                      : <Question key={q.id} q={q} value={given[q.id]} fb={fb} locked={!!fb || busy} wait={busy} onPick={answer} />}
                    {fail && <p className="sp-bad" role="alert">{fail}</p>}
                    {fail && !open && optionsOf(q).length > 0 && <button type="button" className="sp-big" onClick={() => answer(given[q.id])} disabled={busy}>إرسال مرة ثانية</button>}
                  </div>
                </div>
              </>
            )}
            {end && (
              <div className="sp-end">
                <p className="sp-end__n"><bdi dir="ltr">{score} / {marked}</bdi></p>
                <h3>{kind === "lesson" ? "انتهى الدرس" : "هذي طريقة الشرح في كل سؤال"}</h3>
                {kind === "lesson" && data.remember_ar ? <Line>{`الخلاصة: ${data.remember_ar}`}</Line> : <p>{say || "الجواب، وليش هو الجواب، وليش الخيار القريب منه غلط."}</p>}
                <div className="sp-end__go">{ending}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {q && fb && !open && (
        <div className={cx("sp-panel", fb.right ? "is-ok" : "is-bad")} ref={panel} role="status">
          <div><Verdict q={q} fb={fb} /><button type="button" className="sp-big" onClick={() => setAt(at + 1)}>{at === total - 1 ? "النهاية" : "التالي"}</button></div>
        </div>
      )}
    </div>
  );
}

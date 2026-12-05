import { useEffect, useMemo, useRef, useState } from 'react';
import {
  bOf, buildResult, buildStage1, buildStage3, indexBank, newState, posterior, serve,
} from '../level-test-v2/engine';

/**
 * The quick placement inside the application (D23): the v2 engine and bank,
 * stage 1 (6 items, A1→B2 ladder) plus up to 4 boundary items around the
 * estimate, then buildResult. Ten items cannot be sure, so confidence is capped
 * at "medium" and the full /level-test is offered for anyone who wants precision.
 * Correct answers are in the bank on purpose (same as /level-test): nothing
 * rides on this result except where we start the conversation.
 */
const SEEN_KEY = 'lt2_seen';
function seenIds() {
  try { return JSON.parse(window.localStorage.getItem(SEEN_KEY) || '[]').slice(-400); } catch { return []; }
}
function rememberSeen(ids) {
  try {
    const prev = seenIds();
    window.localStorage.setItem(SEEN_KEY, JSON.stringify([...prev, ...ids].slice(-400)));
  } catch { /* private mode */ }
}

export default function QuickTest({ question, female, onDone, busy }) {
  const [bank, setBank] = useState(null);
  const [failed, setFailed] = useState(false);
  const [items, setItems] = useState([]); // served items, grows after stage 1
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const responses = useRef([]);
  // One answer per item, even on a fast double tap: state updates land after the
  // next render, a ref does not (a double tap once recorded 11 answers for 10 items).
  const answeredIdx = useRef(-1);
  const shownAt = useRef(0);
  const ix = useMemo(() => (bank ? indexBank(bank) : null), [bank]);
  const st = useRef(null);
  const stage = useRef(1);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    let live = true;
    import('../level-test-v2/bank.v2.json')
      .then((m) => { if (live) setBank(m.default || m); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);

  const begin = () => {
    if (!ix) return;
    st.current = newState(seenIds());
    const first = buildStage1(ix, st.current).map((it) => ({ raw: it, s: serve(it) }));
    setItems(first);
    setIdx(0);
    answeredIdx.current = -1;
    setStarted(true);
    shownAt.current = Date.now();
  };

  const finish = () => {
    const r = buildResult({ responses: responses.current });
    const confidence = r.confidence === 'high' ? 'medium' : r.confidence; // D23 cap
    rememberSeen(responses.current.map((x) => x.id));
    onDone({
      level: r.lvl,
      cefr: r.level.cefr,
      score: r.pct,
      confidence,
      answered: r.total,
      correct: r.correct,
      theta: r.theta,
      se: r.se,
      borderline: r.borderline,
      alt_cefr: r.alt ? r.alt.cefr : null,
    });
  };

  const answer = (choice) => {
    if (picked !== null || answeredIdx.current === idx) return;
    answeredIdx.current = idx;
    const cur = items[idx];
    const correct = choice === cur.s.correctIndex;
    responses.current.push({
      id: cur.raw.id, lvl: cur.raw.lvl, skill: cur.raw.skill, b: bOf(cur.raw), correct, ms: Date.now() - shownAt.current,
    });
    setPicked(choice);
    // A short beat so the tap registers, then the next item. No right/wrong colour:
    // this is placement, not a quiz.
    setTimeout(() => {
      setPicked(null);
      let list = items;
      if (stage.current === 1 && idx === items.length - 1) {
        stage.current = 2;
        const { probs } = posterior(responses.current);
        const more = buildStage3(ix, st.current, probs).slice(0, 4).map((it) => ({ raw: it, s: serve(it) }));
        list = [...items, ...more];
        setItems(list);
      }
      if (idx + 1 >= list.length) { finish(); return; }
      setIdx(idx + 1);
      shownAt.current = Date.now();
    }, 220);
  };

  if (failed) {
    return (
      <div className="ja-test">
        <p className="ja-err" role="alert">ما قدرنا نحمّل الأسئلة. {female ? 'تأكدي من الاتصال وحدّثي الصفحة.' : 'تأكد من الاتصال وحدّث الصفحة.'}</p>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="ja-test">
        <ul className="ja-test-facts">
          <li>10 أسئلة قصيرة بالإنجليزي، تقريباً 3 دقائق</li>
          <li>{female ? 'اختاري' : 'اختر'} اللي {female ? 'تشوفينه' : 'تشوفه'} صح، وإذا ما {female ? 'تعرفين' : 'تعرف'} {female ? 'اضغطي' : 'اضغط'} «ما أعرف» بدل التخمين</li>
          <li>النتيجة تقريبية، ونأكّدها مع المدرب</li>
        </ul>
        <button type="button" className="ja-btn ja-btn--primary" onClick={begin} disabled={!ix || busy}>
          {ix ? (female ? 'ابدئي الأسئلة' : 'ابدأ الأسئلة') : 'نجهّز الأسئلة…'}
        </button>
        <a className="ja-link ja-test-full" href="/level-test?src=join" target="_blank" rel="noopener">
          اختبر بدقة أكثر: اختبار المستوى الكامل
        </a>
      </div>
    );
  }

  const cur = items[idx];
  const total = Math.max(items.length, stage.current === 1 ? 10 : items.length);
  return (
    <div className="ja-test" aria-live="polite">
      <div className="ja-test-count">
        <span>سؤال {idx + 1} من {total}</span>
        <span className="ja-test-bar" aria-hidden="true"><span style={{ width: `${((idx) / total) * 100}%` }} /></span>
      </div>
      <p className="ja-test-stem" dir="ltr" lang="en">{cur.s.stem}</p>
      <div className="ja-test-opts" role="group" aria-label="الخيارات">
        {cur.s.options.map((o, i) => (
          <button
            key={`${cur.s.id}-${i}`}
            type="button"
            dir="ltr"
            lang="en"
            className={`ja-opt${picked === i ? ' is-picked' : ''}`}
            onClick={() => answer(i)}
            disabled={picked !== null}
          >
            {o}
          </button>
        ))}
        <button type="button" className="ja-opt ja-opt--idk" onClick={() => answer(-1)} disabled={picked !== null}>
          ما أعرف
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * Level test v2 — the test itself (lazy chunk).
 *   stage 1 (6 routing) → name + gender → stage 2 (11 at the estimate) →
 *   stage 3 (5 on the border) → listening (4 clips, 2 plays, skippable) →
 *   writing (saved, not scored) → voice note (optional) → teaser → phone →
 *   result.
 * One question per screen, no right/wrong feedback, every step saved on the
 * device (resume on refresh) and on the server (partial attempts count).
 * ========================================================================== */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  bOf, buildListening, buildResult, buildStage1, buildStage2, buildStage3, indexBank, newState,
  posterior, rng, serve, writingPromptFor, writingSignals,
} from './engine';
import { GOALS, g } from './content';
import { resultFields, saveProgress, startAttempt, submitContact, uploadVoice } from './api';
import { ltEvent, trackContact } from './events';
import { sendLevelTestFallback } from '../../lib/leads/levelTestFallback';
import { CONSENT_ERROR, CONSENT_ERROR_F, needsGuardianConsent } from '../../lib/minorConsent';
import { makeSaver } from './saver';
import { addSeen, clearRun, hashStr, readRun, readSeen, runKind, writeRun } from './run';
import { newSubmissionId } from '../../register/submit';
import { toWesternDigits } from '../../register/phone';
import { ERR_INTL, ERR_INTL_F, HOME, canonicalPhone, readPhone } from '../../register/phone-intl';
import PhoneField from '../../register/PhoneField';
import MinorConsent from './MinorConsent';
import SunMeter from './SunMeter';
import LoadFailed from './LoadFailed';
import ResultView, { loadNotes } from './ResultView';

/** Minutes left at each break: the median of 37 real finishers (24 Dec 2026) plus one minute for the screens between. No writing, no voice. */
const LEFT = { details: 10, between: 6, listening: 3 };
const BANK_WAIT = 20_000; // the questions are still not here: say it, with a way to try again
const AGE = { min: 4, max: 99 }; // the same limits as level-test-submit (v2.ts)
const STAGE_SIZE = { 1: 6, 2: 11, 3: 5, 4: 8 };
const AUDIO = (id) => `/audio/level-test-v2/${id}.mp3`;

/** Name/phone/age/goal handed over by /checkout/welcome (same-origin localStorage, never in the URL; 3 days). `paid`: they are a student already. */
function readPrefill() {
  try {
    const p = JSON.parse(localStorage.getItem('lt2_prefill') || 'null');
    if (!p || Date.now() - (p.t || 0) > 3 * 86400_000) return {};
    return { name: String(p.name || '').slice(0, 60), phone: String(p.phone || ''), age: p.age ? String(p.age) : '', goal: GOALS.some((x) => x.id === p.goal) ? p.goal : '', paid: p.paid === true };
  } catch { return {}; }
}

function freshRun() {
  const pre = readPrefill();
  return {
    v: 1, seed: (Math.random() * 2 ** 31) >>> 0, att: null, phase: 'q', stage: 1,
    queue: [], idx: 0, responses: [], trail: [],
    name: pre.name || '', gender: '', age: pre.age || '', goal: pre.goal || '', phone: pre.phone || '', minorConsent: false,
    listen: null, listeningSkipped: false, writing: '', writingPasted: false, voice: 'none',
    tabSwitches: 0, startedAt: Date.now(), result: null, contacted: false, contactPending: false, done: false, booked: null, paid: !!pre.paid,
  };
}

/** Paid before the test, or after it on the same phone number: this person is never sold a package. */
function isPaid(run, phone = run.phone) {
  if (run.paid) return true;
  const pre = readPrefill();
  return !!pre.paid && !!localPhone(pre.phone) && localPhone(pre.phone) === localPhone(phone);
}

/** Engine state rebuilt from the saved run (so a resumed attempt never repeats an item). */
function stateFor(run) {
  const st = newState(readSeen());
  run.responses.forEach((r) => st.used.add(r.id));
  run.queue.forEach((id) => st.used.add(id));
  (run.listen?.blocks || []).forEach((b) => { st.used.add(b.clip); b.items.forEach((i) => st.used.add(i)); });
  return st;
}

const wordsIn = (t) => (t || '').trim().split(/\s+/).filter(Boolean).length;

export default function TestApp({ fresh, onExit }) {
  const [bank, setBank] = useState(null);
  const [bankState, setBankState] = useState('loading'); // loading | failed
  const [bankTries, setBankTries] = useState(0);
  const [run, setRun] = useState(() => {
    const saved = !fresh && readRun();
    const kind = runKind(saved);
    if (kind === 'test') return saved;
    if (kind === 'result') return { ...saved, phase: 'result', doneAt: saved.doneAt || saved.updated || Date.now(), paid: isPaid(saved) };
    clearRun();
    return freshRun();
  });
  const [reopened, setReopened] = useState(() => run.done); // the saved result, opened again: nothing is counted or asked for twice
  const [toast, setToast] = useState('');
  const runRef = useRef(run);
  runRef.current = run;
  const ix = useMemo(() => (bank ? indexBank(bank) : null), [bank]);

  /* ─── Load the bank, start the server attempt, build stage 1 ─────────── */
  const needBank = run.phase !== 'result'; // a saved result opens without the questions
  useEffect(() => {
    if (!needBank || bank) return undefined;
    let live = true;
    const slow = setTimeout(() => setBankState('failed'), BANK_WAIT);
    const load = () => import('./bank.v2.json').then((m) => { if (live) setBank(m.default || m); }, () => {
      if (!live) return;
      clearTimeout(slow);
      // Second failure while online: this tab may ask for a file that is gone since a new version. A reload gets the new one.
      if (bankTries > 0 && navigator.onLine) { window.location.reload(); return; }
      setBankState('failed');
    });
    load();
    return () => { live = false; clearTimeout(slow); };
  }, [needBank, bank, bankTries]);
  const retryBank = useCallback(() => { setBankState('loading'); setBankTries((n) => n + 1); }, []);
  useEffect(() => {
    if (bankState !== 'failed' || bank) return undefined;
    window.addEventListener('online', retryBank);
    return () => window.removeEventListener('online', retryBank);
  }, [bankState, bank, retryBank]);

  // One start request at a time: a quick visitor on a slow network used to open two rows for one test.
  const starting = useRef(null);
  const ensureAtt = useCallback(() => {
    if (runRef.current.att) return Promise.resolve(runRef.current.att);
    starting.current ??= startAttempt(bank?.version || 'v2').then((r) => {
      starting.current = null;
      if (!r?.id || !r?.token) return null;
      const att = { id: r.id, token: r.token };
      setRun((s) => ({ ...s, att }));
      runRef.current = { ...runRef.current, att };
      return att;
    });
    return starting.current;
  }, [bank]);

  useEffect(() => {
    if (!ix) return;
    if (run.queue.length === 0 && run.stage === 1 && run.phase === 'q') {
      const items = buildStage1(ix, stateFor(run), rng(run.seed + 1));
      setRun((s) => ({ ...s, queue: items.map((i) => i.id), idx: 0 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ix, run.seed]);

  // The row starts here, once question 1 is on the screen: a row means the question was shown.
  const shown = !!ix && run.queue.length > 0;
  useEffect(() => {
    if (!shown) return;
    ensureAtt().then((att) => {
      if (att && !runRef.current.responses.length) ltEvent('level_test_start', { attempt: att.id });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  /* ─── Persist every change; never lose a step ──────────────────────────── */
  useEffect(() => { writeRun(run); }, [run]);

  const attRef = useRef(ensureAtt);
  attRef.current = ensureAtt;
  const [saver] = useState(() => makeSaver(async (step, patch, opts) => {
    const att = await attRef.current();
    return att ? saveProgress(att, step, patch, opts) : { error: 'network' };
  }));
  const progress = useCallback((step, patch = {}) => {
    const s = runRef.current;
    saver.save(step, {
      answers: s.trail,
      minutes: Math.max(1, Math.round((Date.now() - s.startedAt) / 60000)),
      left_page: s.tabSwitches,
      ...patch,
    });
  }, [saver]);

  /* ─── Integrity: leaving the tab mid-test (counted, never punished loudly) */
  const hiddenAt = useRef(0);
  const hiddenMs = useRef(0);
  useEffect(() => {
    // Leaving the app or the page: what is not saved yet goes out now. On a phone the page may never come back.
    let sent = '';
    const onHide = () => {
      const s = runRef.current;
      const now = `${s.att?.id}:${s.phase}:${s.trail.length}:${s.tabSwitches}`;
      if (!s.att || s.done || !s.trail.length || now === sent) return;
      sent = now;
      saver.now(stepOf(s), { answers: s.trail, left_page: s.tabSwitches });
    };
    const onVis = () => {
      const testing = ['q', 'listen'].includes(runRef.current.phase);
      if (document.visibilityState === 'hidden') {
        hiddenAt.current = Date.now();
        if (testing) {
          runRef.current = { ...runRef.current, tabSwitches: runRef.current.tabSwitches + 1 };
          setRun((s) => ({ ...s, tabSwitches: s.tabSwitches + 1 }));
        }
        onHide();
      } else if (hiddenAt.current) {
        hiddenMs.current += Date.now() - hiddenAt.current;
        hiddenAt.current = 0;
      }
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onHide);
    return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pagehide', onHide); };
  }, [saver]);

  /* ─── Back button: stays on the current question ───────────────────────── */
  useEffect(() => {
    // A result reopened by a reload or the back button already sits on the entry this page pushed.
    if (!(runRef.current.phase === 'result' && window.history.state?.lt2)) window.history.pushState({ lt2: 1 }, '');
    const onPop = () => {
      if (runRef.current.phase === 'result') { onExit?.(); return; }
      window.history.pushState({ lt2: 1 }, '');
      setToast('إجاباتك محفوظة. الاختبار يمشي للأمام فقط حتى تبقى النتيجة دقيقة.');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [onExit]);
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 4200); return () => clearTimeout(t); }, [toast]);

  useEffect(() => { window.scrollTo(0, 0); }, [run.phase, run.stage]);
  useEffect(() => { if (run.phase === 'teaser') loadNotes(); }, [run.phase]); // ready before the result shows, so nothing jumps

  /* ─── Answering ────────────────────────────────────────────────────────── */
  const answer = useCallback((item, served, choice, ms) => {
    const correct = choice === served.correctIndex;
    const at = runRef.current; // which question, never the answer
    ltEvent('level_test_question', { attempt: at.att?.id || 'local', key: `s${at.stage}q${at.idx + 1}`, stage: at.stage, step: at.idx + 1 });
    setRun((s) => {
      const responses = [...s.responses, { id: item.id, lvl: item.lvl, skill: item.skill, b: bOf(item), correct, ms, stage: s.stage }];
      const trail = [...s.trail, {
        id: item.id, lvl: item.lvl, skill: item.skill, stage: s.stage, stem: item.stem.slice(0, 380),
        chosen: served.options[choice], correct_text: served.options[served.correctIndex], correct, ms,
      }];
      return { ...s, responses, trail, idx: s.idx + 1 };
    });
  }, []);

  // Stage boundaries (run after the answer lands in state)
  useEffect(() => {
    if (!ix || run.phase !== 'q' || !run.queue.length || run.idx < run.queue.length) return;
    const s = run;
    ltEvent('level_test_stage_complete', { attempt: s.att?.id || 'local', key: `s${s.stage}`, stage: s.stage });
    if (s.stage === 1) {
      progress('stage1');
      setRun((x) => ({ ...x, phase: 'details' }));
    } else if (s.stage === 2) {
      progress('stage2');
      setRun((x) => ({ ...x, phase: 'between' }));
    } else if (s.stage === 3) {
      progress('stage3');
      setRun((x) => ({ ...x, phase: 'listenIntro' }));
    }
  }, [ix, run, progress]);

  // A partial attempt is worth keeping: after every answer in stage 1, where most people leave, then every 5 answers.
  useEffect(() => {
    const s = runRef.current;
    const inStage1 = s.stage === 1 && s.phase === 'q' && s.idx < s.queue.length; // the last answer is saved by the stage end above
    if (s.trail.length && (inStage1 || s.trail.length % 5 === 0)) progress(stepOf(s));
  }, [run.trail.length, progress]);

  const startStage = (stage) => {
    setRun((s) => {
      const st = stateFor(s);
      const post = posterior(s.responses);
      const rand = rng(s.seed + stage * 7919);
      const items = stage === 2 ? buildStage2(ix, st, post.theta, rand) : buildStage3(ix, st, post.probs, rand);
      return { ...s, phase: 'q', stage, queue: items.map((i) => i.id), idx: 0 };
    });
  };

  const startListening = () => {
    setRun((s) => {
      const st = stateFor(s);
      const post = posterior(s.responses);
      const blocks = buildListening(ix, st, post.theta, rng(s.seed + 4 * 7919))
        .map((b) => ({ clip: b.clip.id, items: b.items.map((i) => i.id) }));
      return { ...s, phase: 'listen', stage: 4, listen: { blocks, bi: 0, ii: 0, plays: {} } };
    });
  };

  const finishListening = (skipped) => {
    ltEvent('level_test_stage_complete', { attempt: run.att?.id || 'local', key: 's4', stage: 4, skipped: !!skipped });
    setRun((s) => ({ ...s, phase: 'writing', listeningSkipped: skipped ? true : s.listeningSkipped }));
    progress('listening');
  };

  const computeResult = (s) => buildResult({ responses: s.responses, listeningSkipped: s.listeningSkipped, tabSwitches: s.tabSwitches });

  const toTeaser = () => {
    const result = computeResult(runRef.current);
    setRun((s) => ({ ...s, phase: 'teaser', result }));
    progress('teaser', resultFields(result));
  };

  /* ─── Render ───────────────────────────────────────────────────────────── */
  if (!ix && needBank && bankState === 'failed') {
    return <div className="lt2-test"><LoadFailed onRetry={retryBank} /></div>;
  }
  if (!ix && needBank) {
    return <div className="lt2-test"><main className="lt2-wrap lt2-step" aria-busy="true"><p>نجهّز الأسئلة…</p></main></div>;
  }

  let body = null;
  if (run.phase === 'q') {
    const id = run.queue[run.idx];
    const item = id && ix.items.get(id);
    body = item ? (
      <Question key={id} item={item} passage={item.passage_id ? ix.passages.get(item.passage_id) : null}
        seed={run.seed} onAnswer={(served, choice, ms) => answer(item, served, choice, ms)} hiddenMs={hiddenMs}
        kicker={item.passage_id ? g(run.gender, 'اقرأ النص، ثم اختر الإجابة.', 'اقرئي النص، ثم اختاري الإجابة.')
          : item.skill === 'use' ? g(run.gender, 'اختر الرد المناسب', 'اختاري الرد المناسب')
          : g(run.gender, 'اختر الإجابة الصحيحة', 'اختاري الإجابة الصحيحة')}
        hint={run.stage !== 1 ? '' : run.idx === 0
          ? 'طبيعي تمر أسئلة صعبة، لأن الاختبار يجرّب أكثر من مستوى. ولو ما عرفت الجواب، اختيار الأقرب يكفي. وما في رجوع للسؤال السابق.'
          : 'ما عرفت الجواب؟ اختيار الأقرب يكفي.'} />
    ) : <main className="lt2-wrap lt2-step" aria-busy="true" />;
  } else if (run.phase === 'details') {
    body = <Details run={run} onDraft={(d) => setRun((s) => ({ ...s, ...d }))} onDone={(name, gender) => {
      setRun((s) => ({ ...s, name, gender }));
      progress('details', { name, gender });
      startStage(2);
    }} />;
  } else if (run.phase === 'between') {
    body = (
      <Between
        title={`خلّصنا مرحلتين، وباقي قرابة ${LEFT.between} دقائق.`}
        text="خمسة أسئلة تفصل بين أقرب مستويين لك، عشان تطلع النتيجة دقيقة، وبعدها مقاطع الاستماع."
        onNext={() => startStage(3)} />
    );
  } else if (run.phase === 'listenIntro') {
    body = <ListenIntro gender={run.gender} onStart={startListening} onSkip={() => finishListening(true)} />;
  } else if (run.phase === 'listen') {
    body = <Listening run={run} ix={ix} setRun={setRun} hiddenMs={hiddenMs}
      onAnswer={(item, served, choice, ms) => {
        const correct = choice === served.correctIndex;
        const step = run.listen.blocks.slice(0, run.listen.bi).reduce((n, b) => n + b.items.length, 0) + run.listen.ii + 1;
        ltEvent('level_test_question', { attempt: run.att?.id || 'local', key: `s4q${step}`, stage: 4, step });
        setRun((s) => {
          const L = s.listen;
          const blk = L.blocks[L.bi];
          const lastInBlock = L.ii + 1 >= blk.items.length;
          const nextBi = lastInBlock ? L.bi + 1 : L.bi;
          return {
            ...s,
            responses: [...s.responses, { id: item.id, lvl: item.lvl, skill: item.skill, b: bOf(item), correct, ms, stage: 4 }],
            trail: [...s.trail, { id: item.id, lvl: item.lvl, skill: item.skill, stage: 4, stem: item.stem.slice(0, 380), chosen: served.options[choice], correct_text: served.options[served.correctIndex], correct, ms }],
            listen: { ...L, bi: nextBi, ii: lastInBlock ? 0 : L.ii + 1 },
          };
        });
      }}
      onSkip={() => finishListening(true)} onDone={() => finishListening(false)} />;
  } else if (run.phase === 'writing') {
    body = <Writing run={run} onDraft={(d) => setRun((s) => ({ ...s, ...d }))} onDone={(text, pasted) => {
      setRun((s) => ({ ...s, writing: text, writingPasted: pasted, phase: canRecord() ? 'voice' : s.phase }));
      const sig = text ? { ...writingSignals(text), pasted } : null;
      progress('writing', { writing: text || null, writing_signals: sig });
      if (!canRecord()) toTeaser();
    }} />;
  } else if (run.phase === 'voice') {
    body = <Voice gender={run.gender} ensureAtt={ensureAtt}
      onDone={(status) => { setRun((s) => ({ ...s, voice: status })); toTeaser(); }} />;
  } else if (run.phase === 'teaser') {
    body = <Teaser run={run} onSubmit={async ({ phone, goal, age, minorConsent }) => {
      const s = runRef.current;
      const att = await ensureAtt();
      const payload = { phone, goal: goal || null, age: age || null, minor_consent: minorConsent, name: s.name, ...resultFields(s.result), answers: s.trail };
      const res = att ? await submitContact(att, payload) : { error: 'network' };
      if (res?.status === 429) return { error: 'too_many' };
      if (res?.error === 'minor_consent_required') return { error: 'consent' };
      if (res?.status === 400) return { error: 'phone' };
      // A lead is counted only once it is really saved: here, or else by the /register outage fallback.
      const saved = !!res?.ok;
      const fallbackId = newSubmissionId();
      const fallbackSent = !saved && await sendLevelTestFallback({ name: s.name, phone, goal, age, minorConsent, cefr: s.result.level.cefr, code: s.result.level.code, submissionId: fallbackId });
      const leadTracked = saved || fallbackSent;
      if (leadTracked) trackContact({ attempt: att?.id || 'local', phone, result: s.result });
      addSeen(s.responses.map((r) => r.id).concat((s.listen?.blocks || []).map((b) => b.clip)));
      setRun((x) => ({ ...x, phone, goal, age, minorConsent, phase: 'result', contacted: saved, contactPending: !saved, fallbackSent, fallbackId, leadTracked, done: true, doneAt: Date.now(), paid: isPaid(x, phone), writing: '', writingPasted: false })); // the typed text does not stay on the device once the test is sent
      return { ok: true };
    }} />;
  } else if (run.phase === 'result') {
    body = <ResultView run={run} setRun={setRun} ensureAtt={ensureAtt} reopened={reopened}
      onRetake={() => { clearRun(); saver.forget(); setReopened(false); setRun(freshRun()); }} />;
  }

  return (
    <div className="lt2-test">
      {run.phase !== 'result' && <Horizon run={run} />}
      {body}
      <div aria-live="polite" className="lt2-sr">{toast}</div>
      {toast && <div className="lt2-toast" role="status">{toast}</div>}
    </div>
  );
}

function stepOf(s) {
  if (s.phase === 'q') return `stage${s.stage}`;
  return { details: 'details', between: 'stage2', listenIntro: 'stage3', listen: 'listening', writing: 'writing', voice: 'voice', teaser: 'teaser', result: 'result' }[s.phase] || 'stage1';
}

function canRecord() {
  return typeof window !== 'undefined' && !!window.MediaRecorder && !!navigator.mediaDevices?.getUserMedia;
}

/* ─── The horizon progress line ──────────────────────────────────────────── */
function Horizon({ run }) {
  const ph = run.phase;
  const doneIn = (stage) => {
    if (run.stage > stage || ['details', 'between', 'listenIntro', 'writing', 'voice', 'teaser'].includes(ph) && stageDone(run, stage)) return 1;
    if (run.stage === stage && ph === 'q') return run.queue.length ? run.idx / run.queue.length : 0;
    if (stage === 4 && ph === 'listen') {
      const L = run.listen; return L ? L.bi / Math.max(1, L.blocks.length) : 0;
    }
    return 0;
  };
  const label = ph === 'q' ? `المرحلة ${run.stage} من 3` : ph === 'listen' || ph === 'listenIntro' ? 'الاستماع' : ph === 'writing' ? 'الكتابة' : ph === 'voice' ? 'رسالة صوتية' : ph === 'teaser' ? 'النتيجة' : 'استراحة قصيرة';
  const count = ph === 'q' && run.queue.length ? `${Math.min(run.idx + 1, run.queue.length)} / ${run.queue.length}` : '';
  return (
    <div className="lt2-horizon">
      <div className="lt2-wrap">
        <div className="lt2-horizon-row">
          <strong>{label}</strong>
          <span dir="ltr">{count}</span>
        </div>
        <div className="lt2-segs" aria-hidden="true">
          {[1, 2, 3, 4].map((st) => <div className="lt2-seg" key={st}><span style={{ width: `${Math.round(doneIn(st) * 100)}%` }} /></div>)}
        </div>
      </div>
    </div>
  );
}
function stageDone(run, stage) {
  const order = { details: 1, between: 2, listenIntro: 3, writing: 4, voice: 4, teaser: 4 };
  return (order[run.phase] || 0) >= stage;
}

/* ─── One question ──────────────────────────────────────────────────────── */
function Question({ item, passage, seed, onAnswer, kicker, hiddenMs, hint = '', disabled = false, children }) {
  const served = useMemo(() => serve(item, rng(hashStr(`${seed}:${item.id}`))), [item, seed]);
  const [sel, setSel] = useState(null);
  const shown = useRef(Date.now());
  const hidden0 = useRef(hiddenMs.current);
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    // A long text leaves the visitor scrolled down: the next question starts from its first line (below the cookie notice, if it still asks).
    const top = document.querySelector('.lt2-test')?.offsetTop || 0;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
  }, []);
  const pick = (i, el) => {
    setSel(i);
    // an answer picked from behind the fixed button comes fully into view (scroll-margin in lt2.css)
    requestAnimationFrame(() => el?.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
  };
  const submit = () => {
    if (sel === null || disabled) return;
    const ms = Math.max(0, Date.now() - shown.current - (hiddenMs.current - hidden0.current));
    onAnswer(served, sel, ms);
  };
  const onKey = (e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= served.options.length && !disabled) { setSel(n - 1); e.preventDefault(); }
    if (e.key === 'Enter' && sel !== null) { submit(); e.preventDefault(); }
  };
  return (
    <main className="lt2-wrap lt2-q lt2-enter" onKeyDown={onKey}>
      {children}
      <p className="lt2-q-kicker">{kicker}</p>
      {passage && (
        <section className="lt2-passage" lang="en" aria-label="Reading text">
          {passage.title && <h3>{passage.title}</h3>}
          <p>{passage.text}</p>
        </section>
      )}
      <h2 className="lt2-stem" lang="en" tabIndex={-1} ref={heading} id={`stem-${item.id}`}>{served.stem}</h2>
      <div className="lt2-opts" role="radiogroup" aria-labelledby={`stem-${item.id}`}>
        {served.options.map((o, i) => (
          <button key={o} type="button" role="radio" aria-checked={sel === i} className="lt2-opt" lang="en"
            disabled={disabled} onClick={(e) => pick(i, e.currentTarget)}>
            <span className="dot" aria-hidden="true" />
            <span>{o}</span>
          </button>
        ))}
      </div>
      <div className="lt2-actions">
        <button type="button" className="lt2-cta is-block" disabled={sel === null || disabled} onClick={submit}>التالي</button>
        {hint && <p className="lt2-hint">{hint}</p>}
      </div>
    </main>
  );
}

/* ─── Name + gender (after stage 1) ──────────────────────────────────────── */
function Details({ run, onDraft, onDone }) {
  const [name, setName] = useState(run.name || '');
  const [gender, setGender] = useState(run.gender || '');
  const [err, setErr] = useState('');
  const ok = name.trim().length >= 2 && gender;
  const go = (e) => {
    e.preventDefault();
    if (!ok) { setErr(!gender ? 'اختيار صيغة المخاطبة مطلوب.' : 'الاسم الأول مطلوب (حرفين على الأقل).'); return; }
    onDone(name.trim().slice(0, 60), gender);
  };
  return (
    <main className="lt2-wrap lt2-step lt2-enter">
      <SunMeter lvl={null} compact title="المرحلة الأولى انتهت" />
      <h2>المرحلة الأولى انتهت.</h2>
      <p>قبل المرحلة الثانية، نبي نعرف كيف نخاطبك. الأسئلة الجاية تقترب أكثر من مستواك، وباقي قرابة {LEFT.details} دقائق.</p>
      <form onSubmit={go} className="lt2-step" style={{ padding: 0 }} noValidate>
        <div className="lt2-field">
          <label htmlFor="lt2-name">الاسم الأول</label>
          <input id="lt2-name" className="lt2-input" value={name} onChange={(e) => { setName(e.target.value); onDraft({ name: e.target.value }); }} autoComplete="given-name" maxLength={60} enterKeyHint="next" />
        </div>
        <div className="lt2-field">
          <span className="lbl" id="lt2-g">نخاطبك بصيغة</span>
          <div className="lt2-seg2" role="radiogroup" aria-labelledby="lt2-g">
            <button type="button" role="radio" aria-checked={gender === 'male'} className="lt2-chip" onClick={() => { setGender('male'); onDraft({ gender: 'male' }); }}>المذكر</button>
            <button type="button" role="radio" aria-checked={gender === 'female'} className="lt2-chip" onClick={() => { setGender('female'); onDraft({ gender: 'female' }); }}>المؤنث</button>
          </div>
        </div>
        {err && <p className="lt2-err" role="alert">{err}</p>}
        <div className="lt2-actions">
          <button type="submit" className="lt2-cta is-block" disabled={!ok}>نكمل للمرحلة الثانية</button>
        </div>
      </form>
    </main>
  );
}

function Between({ title, text, onNext }) {
  return (
    <main className="lt2-wrap lt2-step lt2-enter">
      <SunMeter lvl={null} compact title="المرحلة الثانية انتهت" />
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="lt2-actions"><button type="button" className="lt2-cta is-block" onClick={onNext}>نكمل</button></div>
    </main>
  );
}

function ListenIntro({ gender, onStart, onSkip }) {
  return (
    <main className="lt2-wrap lt2-step lt2-enter">
      <h2>آخر جزء في الأسئلة: الاستماع</h2>
      <p>{g(gender, `الاستماع اختياري وياخذ قرابة ${LEFT.listening} دقائق، ومعه تطلع نتيجتك أدق. لو تخطيته، تنحسب النتيجة من باقي الأقسام.`, `الاستماع اختياري وياخذ قرابة ${LEFT.listening} دقائق، ومعه تطلع نتيجتك أدق. لو تخطيتيه، تنحسب النتيجة من باقي الأقسام.`)}</p>
      <p>{g(gender, '4 مقاطع قصيرة بأصوات أمريكية وبريطانية وأسترالية. كل مقطع تسمعه مرتين كحد أقصى، وبعده سؤال أو سؤالين.', '4 مقاطع قصيرة بأصوات أمريكية وبريطانية وأسترالية. كل مقطع تسمعينه مرتين كحد أقصى، وبعده سؤال أو سؤالين.')}</p>
      <p>{g(gender, 'شغّل الصوت أو البس السماعة.', 'شغّلي الصوت أو البسي السماعة.')}</p>
      <div className="lt2-actions">
        <button type="button" className="lt2-cta is-block" onClick={onStart}>{g(gender, 'ابدأ الاستماع', 'ابدئي الاستماع')}</button>
        <button type="button" className="lt2-link" onClick={onSkip}>ما أقدر أسمع الحين، أتخطى الاستماع</button>
      </div>
    </main>
  );
}

/* ─── Listening: one clip, two plays, its questions one at a time ─────────── */
function Listening({ run, ix, setRun, onAnswer, onSkip, onDone, hiddenMs }) {
  const L = run.listen;
  const blk = L?.blocks[L.bi];
  const finished = useRef(false);
  useEffect(() => {
    if (L && !blk && !finished.current) { finished.current = true; onDone(); }
  }, [L, blk, onDone]);
  if (!blk) return <main className="lt2-wrap lt2-step" aria-busy="true" />;
  const clip = ix.clips.get(blk.clip);
  const item = ix.items.get(blk.items[L.ii]);
  const plays = L.plays[blk.clip] || 0;
  return (
    <Question key={item.id} item={item} seed={run.seed} hiddenMs={hiddenMs} disabled={plays === 0}
      kicker={`المقطع ${L.bi + 1} من ${L.blocks.length}${blk.items.length > 1 ? ` · السؤال ${L.ii + 1} من ${blk.items.length}` : ''}`}
      onAnswer={(served, choice, ms) => onAnswer(item, served, choice, ms)}>
      <Player key={clip.id} clip={clip} plays={plays} gender={run.gender}
        onPlayed={() => setRun((s) => ({ ...s, listen: { ...s.listen, plays: { ...s.listen.plays, [clip.id]: (s.listen.plays[clip.id] || 0) + 1 } } }))}
        onSkip={onSkip} />
    </Question>
  );
}

function Player({ clip, plays, onPlayed, onSkip, gender }) {
  const audio = useRef(null);
  const [on, setOn] = useState(false);
  const [err, setErr] = useState(false);
  const left = Math.max(0, 2 - plays);
  const play = async () => {
    const a = audio.current;
    if (!a || on || left === 0) return;
    try {
      a.currentTime = 0;
      await a.play();
      setOn(true);
      onPlayed();
    } catch {
      setErr(true);
    }
  };
  return (
    <div className="lt2-field">
      <div className="lt2-player">
        <button type="button" className="lt2-play" onClick={play} disabled={on || left === 0}
          aria-label={on ? 'يشتغل الآن' : left === 0 ? 'انتهت مرات الاستماع' : plays ? 'استمع مرة ثانية' : 'شغّل المقطع'}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
        </button>
        <div className="lt2-player-meta">
          <b>{clip.situation_ar}</b>
          <span>{left === 2 ? 'تقدر تسمعه مرتين' : left === 1 ? (on ? 'يشتغل…' : 'باقي مرة وحدة') : (on ? 'يشتغل…' : 'انتهت مرات الاستماع')}</span>
        </div>
        <span className={`lt2-wave ${on ? 'is-on' : ''}`} aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <audio ref={audio} src={AUDIO(clip.id)} preload="auto" playsInline
          onEnded={() => setOn(false)} onPause={() => setOn(false)} onError={() => setErr(true)} />
      </div>
      {plays === 0 && !err && <small>{g(gender, 'شغّل المقطع أول، بعدها تقدر تختار.', 'شغّلي المقطع أول، بعدها تقدرين تختارين.')}</small>}
      {err && (
        <p className="lt2-err" role="alert">
          تعذّر تشغيل الصوت على هذا الجهاز. 
          <button type="button" className="lt2-link" onClick={onSkip}>أتخطى الاستماع</button>
        </p>
      )}
    </div>
  );
}

/* ─── Writing (saved for the trainer, not scored) ────────────────────────── */
function Writing({ run, onDraft, onDone }) {
  const est = posterior(run.responses);
  const lvl = Math.max(0, Math.min(5, [-1.6, -0.8, 0, 0.8, 1.6].filter((c) => est.theta >= c).length));
  const prompt = writingPromptFor(lvl);
  const [text, setText] = useState(run.writing || '');
  const pasted = useRef(run.writingPasted || false);
  const n = wordsIn(text);
  const female = run.gender === 'female';
  return (
    <main className="lt2-wrap lt2-step lt2-enter">
      <h2>{female ? 'اكتبي فقرة قصيرة بالإنجليزي (اختيارية)' : 'اكتب فقرة قصيرة بالإنجليزي (اختيارية)'}</h2>
      <p>الكتابة ما تدخل في الدرجة. المدرب يقرأها عشان يفهم أسلوبك.</p>
      <p lang="en" dir="ltr" className="lt2-prompt-en">{prompt.en}</p>
      <p>{female ? prompt.arF : prompt.ar}</p>
      <div className="lt2-field">
        <label htmlFor="lt2-w" className="lt2-sr">Your answer</label>
        <textarea id="lt2-w" className="lt2-textarea" lang="en" dir="ltr" value={text} rows={7}
          autoCapitalize="sentences" autoCorrect="off" spellCheck={false}
          onPaste={() => { pasted.current = true; }}
          onChange={(e) => { const t = e.target.value.slice(0, 1200); setText(t); onDraft({ writing: t, writingPasted: pasted.current }); }} />
        <span className={`lt2-count ${n >= 40 ? 'is-ok' : ''}`} aria-live="polite">{n} كلمة · المطلوب 40 إلى 80</span>
      </div>
      <div className="lt2-actions is-pair">
        <button type="button" className="lt2-cta" disabled={n < 40} onClick={() => onDone(text.trim(), pasted.current)}>نكمل</button>
        {/* skipping sends nothing: a half-written text leaves the device only with «نكمل» */}
        <button type="button" className="lt2-ghost" data-skip="writing" onClick={() => onDone('', false)}>أتخطى الكتابة</button>
      </div>
    </main>
  );
}

/* ─── Voice note (optional, 30 s, not scored) ────────────────────────────── */
function pickMime() {
  const c = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
  return c.find((m) => window.MediaRecorder?.isTypeSupported?.(m)) || '';
}
function Voice({ gender, ensureAtt, onDone }) {
  const [state, setState] = useState('idle'); // idle | rec | review | sending | error
  const [secs, setSecs] = useState(0);
  const [url, setUrl] = useState('');
  const rec = useRef(null);
  const chunks = useRef([]);
  const blob = useRef(null);
  const timer = useRef(null);
  const female = gender === 'female';

  useEffect(() => () => { clearInterval(timer.current); rec.current?.stream?.getTracks().forEach((t) => t.stop()); if (url) URL.revokeObjectURL(url); }, [url]);

  const stop = () => { clearInterval(timer.current); if (rec.current?.state === 'recording') rec.current.stop(); };
  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = pickMime();
      const r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => { if (e.data?.size) chunks.current.push(e.data); };
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        blob.current = new Blob(chunks.current, { type: (r.mimeType || mime || 'audio/webm').split(';')[0] });
        setUrl(URL.createObjectURL(blob.current));
        setState('review');
      };
      rec.current = r;
      r.start(250);
      setSecs(0);
      setState('rec');
      const t0 = Date.now();
      timer.current = setInterval(() => {
        const s = Math.floor((Date.now() - t0) / 1000);
        setSecs(s);
        if (s >= 30) stop();
      }, 250);
    } catch {
      setState('error');
    }
  };
  const send = async () => {
    setState('sending');
    const att = await ensureAtt();
    const res = att && blob.current ? await uploadVoice(att, blob.current, Math.max(1, secs)) : { ok: false };
    onDone(res.ok ? 'done' : 'failed');
  };
  return (
    <main className="lt2-wrap lt2-step lt2-enter">
      <h2>رسالة صوتية قصيرة (اختيارية)</h2>
      <p>{female ? 'عرّفي عن نفسك بالإنجليزي في 30 ثانية: مين أنتِ، ووش تبين من الإنجليزي. المدرب يسمعها، وما تدخل في الدرجة.' : 'عرّف عن نفسك بالإنجليزي في 30 ثانية: مين أنت، ووش تبي من الإنجليزي. المدرب يسمعها، وما تدخل في الدرجة.'}</p>
      <p lang="en" dir="ltr" className="lt2-prompt-en">Hi, my name is … I want to improve my English because …</p>
      {state !== 'review' && state !== 'sending' && (
        <>
          <button type="button" className={`lt2-rec ${state === 'rec' ? 'is-on' : ''}`} onClick={state === 'rec' ? stop : start}
            aria-label={state === 'rec' ? 'إيقاف التسجيل' : 'ابدأ التسجيل'}>
            {state === 'rec'
              ? <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /></svg>
              : <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2Z" fill="currentColor" /></svg>}
          </button>
          <div className="lt2-timer" aria-live="off">{`0:${String(Math.min(secs, 30)).padStart(2, '0')}`} / 0:30</div>
        </>
      )}
      {state === 'error' && <p className="lt2-err" role="alert">{female ? 'ما قدرنا نوصل للمايك. تقدرين تتخطين هذي الخطوة.' : 'ما قدرنا نوصل للمايك. تقدر تتخطى هذي الخطوة.'}</p>}
      {(state === 'review' || state === 'sending') && (
        <>
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio controls src={url} style={{ width: '100%' }} />
          <div className="lt2-actions">
            <button type="button" className="lt2-cta is-block" onClick={send} disabled={state === 'sending'}>{state === 'sending' ? 'نرسلها…' : female ? 'أرسليها وكمّلي' : 'أرسلها وكمّل'}</button>
            <button type="button" className="lt2-ghost" onClick={() => { setUrl(''); setState('idle'); }} disabled={state === 'sending'}>{female ? 'سجّلي من جديد' : 'سجّل من جديد'}</button>
          </div>
        </>
      )}
      <div className="lt2-actions">
        <button type="button" className="lt2-ghost" data-skip="voice" onClick={() => { stop(); onDone('skipped'); }} disabled={state === 'sending'}>أتخطى، وأشوف النتيجة</button>
      </div>
    </main>
  );
}

/* ─── Teaser + phone gate ────────────────────────────────────────────────── */
export function localPhone(raw) {
  return canonicalPhone(raw) || null; // the same reader as the register form: 05… for a Saudi number, +… for any other country
}
function Teaser({ run, onSubmit }) {
  const female = run.gender === 'female';
  const [phone, setPhone] = useState(() => readPhone(run.phone || '')); // { ok, iso, value }: value is what we send
  const abroad = phone.iso !== HOME;
  const abroadText = female ? ERR_INTL_F : ERR_INTL;
  const [goal, setGoal] = useState(run.goal || '');
  const [age, setAge] = useState(String(run.age || ''));
  const [consent, setConsent] = useState(!!run.minorConsent);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const minor = needsGuardianConsent(age);
  const consentText = female ? CONSENT_ERROR_F : CONSENT_ERROR;
  const ageOk = !age || (Number(age) >= AGE.min && Number(age) <= AGE.max); // never dropped or cut in silence: the age decides what a minor sees
  const sending = useRef(false); // a double tap arrives before `busy` re-renders
  // The button is fixed to the bottom of the phone screen, so the box and this message can both be below it: bring them into view.
  const askConsent = () => {
    setErr(consentText);
    requestAnimationFrame(() => document.getElementById('lt2-teaser-err')?.scrollIntoView({ block: 'center', behavior: 'instant' }));
  };
  const go = async (e) => {
    e.preventDefault();
    if (sending.current) return;
    const p = phone.ok && phone.value;
    if (!p) { setErr(abroad ? abroadText : female ? 'اكتبي رقم جوال سعودي يبدأ بـ 5 (9 أرقام).' : 'اكتب رقم جوال سعودي يبدأ بـ 5 (9 أرقام).'); return; }
    if (!ageOk) { setErr(female ? 'تأكدي من العمر بالسنوات، أو اتركيه فاضي.' : 'تأكد من العمر بالسنوات، أو اتركه فاضي.'); return; }
    if (minor && !consent) { askConsent(); return; }
    setBusy(true); setErr('');
    const a = age ? Number(age) : '';
    sending.current = true;
    const r = await onSubmit({ phone: p, goal, age: a, minorConsent: minor && consent });
    sending.current = false;
    setBusy(false);
    if (r?.error === 'too_many') setErr(female ? 'هذا الرقم أكمل الاختبار 3 مرات اليوم. جرّبي بكرة.' : 'هذا الرقم أكمل الاختبار 3 مرات اليوم. جرّب بكرة.');
    else if (r?.error === 'consent') askConsent();
    else if (r?.error === 'phone') setErr(abroad ? abroadText : female ? 'تأكدي من الرقم وحاولي مرة ثانية.' : 'تأكد من الرقم وحاول مرة ثانية.');
  };
  return (
    <main className="lt2-wrap lt2-step lt2-enter">
      <div className="lt2-card lt2-teaser-card" aria-hidden="true">
        <div className="lt2-muted">
          <SunMeter lvl={null} compact />
          <div className="lt2-level"><span className="lt2-level-name">مستواك</span><span className="lt2-level-code">··</span></div>
          <ul className="lt2-bars">{[62, 48, 40].map((w) => <li key={w}><span>مهارة</span><span className="lt2-track"><span style={{ width: `${w}%` }} /></span><span /></li>)}</ul>
        </div>
        <div className="lt2-teaser-veil"><b>{run.name ? `${run.name}، نتيجتك جاهزة` : 'نتيجتك جاهزة'}</b></div>
      </div>
      <h2>وين نحفظ نتيجتك؟</h2>
      <form onSubmit={go} noValidate className="lt2-step" style={{ padding: 0 }}>
        <div className="lt2-field">
          <label htmlFor="lt2-phone">رقم الجوال</label>
          <PhoneField id="lt2-phone" value={run.phone || ''} describedBy="lt2-phone-note" invalid={!!err && !phone.ok} onChange={setPhone} />
          <small id="lt2-phone-note">الرقم عشان نحفظ نتيجتك ونتواصل معك بخصوصها. ما نشاركه مع أي جهة.</small>
        </div>
        <div className="lt2-field">
          <span className="lbl" id="lt2-goal">وش هدفك من الإنجليزي؟ (اختياري)</span>
          <div className="lt2-chips" role="radiogroup" aria-labelledby="lt2-goal">
            {GOALS.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={goal === x.id} className="lt2-chip" onClick={() => setGoal(goal === x.id ? '' : x.id)}>{x.ar}</button>
            ))}
          </div>
        </div>
        <div className="lt2-field">
          <label htmlFor="lt2-age">العمر (اختياري)</label>
          <input id="lt2-age" className="lt2-input" type="text" inputMode="numeric" autoComplete="off" value={age} aria-invalid={!!err && !ageOk}
            onChange={(e) => {
              const next = toWesternDigits(e.target.value).replace(/\D/g, '').slice(0, 3);
              setAge(next);
              if (!needsGuardianConsent(next)) setConsent(false);
            }} style={{ maxWidth: 140 }} dir="ltr" />
        </div>
        {minor && <MinorConsent checked={consent} onChange={setConsent} invalid={!!err && !consent} errorId="lt2-teaser-err" />}
        {err && <p className="lt2-err" id="lt2-teaser-err" role="alert">{err}</p>}
        <div className="lt2-actions">
          <button type="submit" className="lt2-cta is-block" disabled={busy}>{busy ? 'نجهّز النتيجة…' : female ? 'اعرضي نتيجتي' : 'اعرض نتيجتي'}</button>
        </div>
      </form>
    </main>
  );
}

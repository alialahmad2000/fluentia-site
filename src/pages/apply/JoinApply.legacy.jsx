import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Seo from '../../components/Seo';
import { LegalLine, LegalLinks, LegalStyles } from '../../components/LegalFooter';
import { MARK_BOX, MARK_PATHS } from '../../lib/brandMark';
import { track } from '../../lib/track';
import { fireLeadTracking, SUPABASE_URL, SUPABASE_ANON } from '../../utils/tracking';
import {
  call, clearToken, isTestPhone, pinTokenInUrl, putSigned, readToken, saveToken, startContext, validToken,
} from './api';
import Outcome from './Outcome';
import { PRICES, fmt } from '../../content/prices.js';
import { BuyRow } from '../checkout/BuyButton';
import TopTiers, { SHOW_TOP_TIERS, StudentLine } from '../../components/pricing/TopTiers';
import './apply.css';

import { redirectStartIfFlagged } from '../../lib/portal';
/**
 * «انضم لقائمة الانتظار» — the application (fluentia-lms docs/join-system).
 * ONE component behind /join (canonical), /apply and /start. The edge function
 * join-apply owns the script: which question comes next, its wording (already
 * gendered), lane, seat or queue. This page only renders the question kinds and
 * the outcome view, and keeps the token (localStorage fl_join_token + ?t=) so the
 * same link resumes on any device.
 */
const QuickTest = lazy(() => import('./QuickTest'));
const Voice = lazy(() => import('./Voice'));

const TS_KEY = (import.meta.env && (import.meta.env.VITE_TURNSTILE_SITE_KEY || import.meta.env.VITE_TURNSTILE_SITEKEY)) || '';
const TS_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const WA = '966558669974';
const FEMALE = /^(f|female|أنثى|انثى|بنت|girl)$/i;

const ERRORS = {
  network: 'انقطع الاتصال. تأكد من الإنترنت وجرّب مرة ثانية، وإجاباتك محفوظة.',
  bad_response: 'صار خلل عندنا. جرّب بعد لحظات، وإجاباتك محفوظة.',
};
const errText = (r) => (r && r.message_ar) || ERRORS[r && r.error] || 'صار خلل عندنا. جرّب بعد لحظات، وإجاباتك محفوظة.';

/** ٠١٢٣ / ۰۱۲۳ → 0123 */
// Site-side label overrides for options the join-apply edge function sends (Ali 2026-12-10).
// Only the shown label changes; the stored value (o.v) is untouched. The fluentia-lms
// questions.ts label for 'toefl' is still «TOEFL».
const SITE_LABEL = { toefl: 'التوفل (قريباً)' };
const optLabel = (o) => SITE_LABEL[o.v] || o.label;
const toAscii = (s) => String(s || '').replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

/** Saudi mobile → 05XXXXXXXX; other countries kept as +<digits>. null when it can't be a phone. */
export function normalizePhone(raw) {
  const s = toAscii(raw).replace(/[\s\-().]/g, '');
  let d = s.replace(/^\+/, '').replace(/^00/, '');
  if (/^9665\d{8}$/.test(d)) return `0${d.slice(3)}`;
  if (/^5\d{8}$/.test(d)) return `0${d}`;
  if (/^05\d{8}$/.test(d)) return d;
  if (/^(\+|00)/.test(s) && /^\d{8,15}$/.test(d) && !d.startsWith('966')) return `+${d}`;
  d = null;
  return d;
}

function Mark({ size = 26 }) {
  const [x, y, w, h] = MARK_BOX;
  const tones = ['#7dd3fc', '#38bdf8', '#0ea5e9', '#0369a1'];
  return (
    <svg width={size} height={size * (h / w)} viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true" focusable="false">
      {MARK_PATHS.map(([t, d], i) => <path key={i} d={d} fill={tones[t]} />)}
    </svg>
  );
}

/* ── Turnstile (only when a site key is configured) ───────────────────────── */
function Turnstile({ onToken }) {
  const box = useRef(null);
  useEffect(() => {
    if (!TS_KEY) return undefined;
    let dead = false;
    let id = null;
    const mount = () => {
      if (dead || !box.current || !window.turnstile || id != null) return;
      try {
        id = window.turnstile.render(box.current, {
          sitekey: TS_KEY, theme: 'dark', language: 'ar', 'refresh-expired': 'auto',
          callback: (t) => onToken(t), 'expired-callback': () => onToken(null), 'error-callback': () => { onToken(null); return false; },
        });
      } catch { /* the server decides without it */ }
    };
    let s = document.getElementById('cf-turnstile-api');
    if (window.turnstile) mount();
    else {
      if (!s) {
        s = document.createElement('script');
        s.id = 'cf-turnstile-api'; s.src = TS_SRC; s.async = true;
        document.head.appendChild(s);
      }
      s.addEventListener('load', mount);
    }
    return () => {
      dead = true;
      if (s) s.removeEventListener('load', mount);
      try { if (id != null) window.turnstile.remove(id); } catch { /* gone */ }
    };
  }, [onToken]);
  if (!TS_KEY) return null;
  return <div ref={box} className="ja-ts" />;
}

/* ── one question ─────────────────────────────────────────────────────────── */
function Field({ q, initial, female, busy, onAnswer, onSkip }) {
  const [val, setVal] = useState(() => (initial == null ? '' : String(initial)));
  const [multi, setMulti] = useState(() => (Array.isArray(initial) ? initial : []));
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState('');
  const x = (m, f) => (female ? f : m);
  const id = `ja-in-${q.key}`;
  const describedBy = [q.hint ? `${id}-hint` : '', err ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;

  const submit = (e) => {
    if (e) e.preventDefault();
    if (busy) return;
    setErr('');
    const v = toAscii(val).trim();
    if (q.kind === 'multi') {
      if (!multi.length && !q.optional) { setErr(x('اختر واحد على الأقل.', 'اختاري واحد على الأقل.')); return; }
      onAnswer(multi);
      return;
    }
    if (!v) {
      if (q.optional) { onSkip(); return; }
      setErr('هذي الخانة نحتاجها عشان نكمل.');
      return;
    }
    if (q.kind === 'phone') {
      const p = normalizePhone(v);
      if (!p) { setErr(x('الرقم ما يبدو صحيح. اكتبه مثل 05XXXXXXXX', 'الرقم ما يبدو صحيح. اكتبيه مثل 05XXXXXXXX')); return; }
      if (!consent) { setErr('نحتاج موافقتك على التواصل بالواتساب عشان نرسل لك نتيجة طلبك.'); return; }
      onAnswer(p, { consent: true });
      return;
    }
    if (q.kind === 'number') {
      const n = Number(v.replace(/[^\d.]/g, ''));
      if (!Number.isFinite(n) || v.replace(/[^\d.]/g, '') === '') { setErr(x('اكتب رقم فقط.', 'اكتبي رقم فقط.')); return; }
      if (q.min != null && n < q.min) { setErr(`أقل رقم ممكن ${q.min}.`); return; }
      if (q.max != null && n > q.max) { setErr(`أكبر رقم ممكن ${q.max}.`); return; }
      onAnswer(n);
      return;
    }
    if ((q.kind === 'text' || q.kind === 'textarea') && q.min != null && v.length < q.min) {
      setErr(x(`اكتب ${q.min} أحرف على الأقل.`, `اكتبي ${q.min} أحرف على الأقل.`));
      return;
    }
    onAnswer(v);
  };

  const errEl = err ? <p id={`${id}-err`} className="ja-err" role="alert">{err}</p> : null;

  if (q.kind === 'chips') {
    return (
      <div className="ja-field">
        <div className="ja-chips" role="group" aria-labelledby="ja-q">
          {(q.options || []).map((o) => (
            <button
              key={o.v}
              type="button"
              className={`ja-chip${String(initial) === String(o.v) ? ' is-on' : ''}`}
              aria-pressed={String(initial) === String(o.v)}
              onClick={() => !busy && onAnswer(o.v)}
              disabled={busy}
            >
              {optLabel(o)}
            </button>
          ))}
        </div>
        {q.optional && <button type="button" className="ja-link ja-skip" onClick={onSkip} disabled={busy}>تخطي</button>}
        {errEl}
      </div>
    );
  }

  if (q.kind === 'multi') {
    const toggle = (v) => setMulti((m) => (m.includes(v) ? m.filter((y) => y !== v) : [...m, v]));
    return (
      <form className="ja-field" onSubmit={submit} noValidate>
        <div className="ja-chips" role="group" aria-labelledby="ja-q">
          {(q.options || []).map((o) => {
            const on = multi.includes(o.v);
            return (
              <button key={o.v} type="button" className={`ja-chip ja-chip--multi${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => toggle(o.v)}>
                <span className="ja-tick" aria-hidden="true">{on ? '✓' : ''}</span>{optLabel(o)}
              </button>
            );
          })}
        </div>
        <p className="ja-hint">{x('تقدر تختار أكثر من واحد.', 'تقدرين تختارين أكثر من واحد.')}</p>
        {errEl}
        <button type="submit" className="ja-btn ja-btn--primary ja-btn--wide" disabled={busy}>
          {busy ? 'لحظة…' : 'التالي'}
        </button>
      </form>
    );
  }

  const common = {
    id,
    value: val,
    onChange: (e) => setVal(e.target.value),
    'aria-labelledby': 'ja-q',
    'aria-describedby': describedBy,
    'aria-invalid': err ? true : undefined,
    placeholder: q.placeholder || undefined,
    disabled: busy,
  };

  return (
    <form className="ja-field" onSubmit={submit} noValidate>
      {q.kind === 'textarea' ? (
        <textarea {...common} className="ja-input ja-textarea" rows={4} maxLength={q.max || 1200} />
      ) : q.kind === 'phone' ? (
        <input {...common} className="ja-input" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={20} />
      ) : q.kind === 'number' ? (
        <input {...common} className="ja-input ja-input--num" type="text" inputMode="numeric" dir="ltr" maxLength={6} />
      ) : (
        <input
          {...common}
          className="ja-input"
          type="text"
          autoComplete={/name/.test(q.key) ? 'name' : 'off'}
          maxLength={q.max || 120}
          enterKeyHint="next"
        />
      )}
      {q.kind === 'phone' && (
        <label className="ja-consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} disabled={busy} />
          <span>أوافق إن أكاديمية طلاقة تتواصل معي على واتساب بخصوص طلبي فقط.</span>
        </label>
      )}
      {errEl}
      <div className="ja-actions">
        <button type="submit" className="ja-btn ja-btn--primary ja-btn--wide" disabled={busy}>
          {busy ? 'لحظة…' : 'التالي'}
        </button>
        {q.optional && <button type="button" className="ja-link ja-skip" onClick={onSkip} disabled={busy}>تخطي</button>}
      </div>
    </form>
  );
}

/* ── «عندك سؤال؟» — answered by join-apply from the knowledge base ─────────── */
function AskBox({ token, female }) {
  const [thread, setThread] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef(null);
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [thread]);
  const send = async (e) => {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy || !token) return;
    setBusy(true);
    setText('');
    setThread((t) => [...t, { who: 'me', text: q }]);
    const r = await call('ask', { token, question: q.slice(0, 400) });
    setThread((t) => [...t, { who: 'us', text: r.ok ? (r.answer || 'ما عندي جواب أكيد على هذا. كلمنا على واتساب ونرد عليك.') : errText(r) }]);
    setBusy(false);
    track('join_ask', {});
  };
  return (
    <div className="ja-ask">
      <h2 className="ja-h3" id="ja-ask-h">عندك سؤال؟</h2>
      <p className="ja-hint">{female ? 'اسألي' : 'اسأل'} هنا وطلبك يبقى مثل ما هو.</p>
      {thread.length > 0 && (
        <div className="ja-thread" ref={list} aria-live="polite">
          {thread.map((m, i) => (
            <p key={i} className={`ja-msg ja-msg--${m.who}`}>{m.text}</p>
          ))}
          {busy && <p className="ja-msg ja-msg--us ja-msg--wait">نكتب الجواب…</p>}
        </div>
      )}
      <form className="ja-ask-form" onSubmit={send}>
        <label htmlFor="ja-ask-in" className="ja-sr">سؤالك</label>
        <input
          id="ja-ask-in"
          className="ja-input ja-input--small"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={400}
          placeholder="مثلاً: كم عدد الطلاب في القروب؟"
          disabled={!token}
        />
        <button type="submit" className="ja-btn ja-btn--small" disabled={busy || !text.trim() || !token}>أرسل</button>
      </form>
    </div>
  );
}

/* ── the page ─────────────────────────────────────────────────────────────── */
export default function JoinApply({ seoPath = '/join' }) {
  const [phase, setPhase] = useState('intro'); // intro | loading | q | submitting | out
  const [token, setToken] = useState(null);
  const [ref, setRef] = useState('');
  const [q, setQ] = useState(null);
  const [progress, setProgress] = useState({ index: 0, total: 0 });
  const [view, setView] = useState(null);
  const [prefill, setPrefill] = useState({});
  const [answers, setAnswers] = useState({});
  const [notice, setNotice] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [female, setFemale] = useState(false);
  const [ts, setTs] = useState(null);
  const heading = useRef(null);
  const tracked = useRef(false);

  const focusTop = useCallback(() => {
    requestAnimationFrame(() => {
      const h = document.getElementById('ja-q') || document.getElementById('ja-out-title');
      if (h) {
        try { h.focus({ preventScroll: true }); } catch { h.focus(); }
        const top = h.getBoundingClientRect().top;
        if (top < 70 || top > window.innerHeight * 0.6) window.scrollTo({ top: Math.max(0, window.scrollY + top - 96), behavior: 'auto' });
      }
    });
  }, []);

  const showView = useCallback((v) => {
    setView(v);
    if (v && (v.gender === 'female' || v.gender === 'f')) setFemale(true);
    setPhase('out');
    track('join_outcome', { status: v && v.status, lane: v && v.lane });
    focusTop();
  }, [focusTop]);

  const submit = useCallback(async (tok) => {
    setPhase('submitting');
    setErr('');
    const r = await call('submit', { token: tok });
    if (!r.ok || !r.view) { setErr(errText(r)); setPhase('q'); return; }
    showView(r.view);
  }, [showView]);

  /** Everything that moves the flow forward lands here. */
  const advance = useCallback((r, tok) => {
    if (!r.ok) { setErr(errText(r)); return false; }
    setErr('');
    setNotice(r.notice || '');
    if (r.progress) setProgress(r.progress);
    if (r.view && r.view.status && r.view.status !== 'in_progress') { showView(r.view); return true; }
    if (r.question) {
      setQ(r.question);
      setPhase('q');
      focusTop();
      return true;
    }
    submit(tok);
    return true;
  }, [focusTop, showView, submit]);

  const begin = useCallback(async (resumeToken) => {
    setBusy(true);
    setErr('');
    setPhase('loading');
    const ctx = startContext(window.location.pathname);
    if (resumeToken) ctx.t = resumeToken;
    if (ts) ctx.turnstile = ts;
    const r = await call('start', ctx);
    setBusy(false);
    if (!r.ok) {
      if (resumeToken) { clearToken(); setPhase('intro'); setErr('ما لقينا الطلب من الرابط هذا. تقدر تبدأ طلب جديد.'); return; }
      setPhase('intro');
      setErr(errText(r));
      return;
    }
    if (r.token) { setToken(r.token); saveToken(r.token); pinTokenInUrl(r.token); }
    if (r.ref) setRef(r.ref);
    if (r.prefill) setPrefill(r.prefill);
    if (!resumeToken) track('join_start', { src: ctx.src });
    advance(r, r.token);
  }, [advance, ts]);

  // Resume: ?t= wins over the token this browser remembers.
  useEffect(() => {
    let t = null;
    try { t = new URLSearchParams(window.location.search).get('t'); } catch { /* none */ }
    if (!validToken(t)) t = readToken();
    if (t) begin(t);
    else if (seoPath === '/start') redirectStartIfFlagged(SUPABASE_URL, SUPABASE_ANON); // no-op while the portal switch is off
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const send = useCallback(async (value, extra = {}) => {
    if (!q || !token) return;
    setBusy(true);
    const key = q.key;
    const r = await call('answer', { token, key, value, ...extra });
    setBusy(false);
    if (!r.ok) { setErr(errText(r)); return; }
    setAnswers((a) => ({ ...a, [key]: value }));
    if (/gender|sex/.test(key)) setFemale(FEMALE.test(String(value)));
    track('join_step', { key });
    if (q.kind === 'phone' && !tracked.current) {
      tracked.current = true;
      if (!isTestPhone(value)) {
        const name = answers.name || answers.full_name || prefill.name || '';
        // join-apply already wrote the CRM lead; only the ad/analytics events fire (D61).
        fireLeadTracking({
          name, phone: value, path: window.location.pathname, goal: answers.goal || '', utm: { source: startContext(window.location.pathname).src },
          consent: true, defaultSource: 'join_page', intake: false,
        }).catch(() => {});
      }
    }
    advance(r, token);
  }, [advance, answers, prefill, q, token]);

  const back = useCallback(async () => {
    if (!token || busy) return;
    setBusy(true);
    const r = await call('back', { token });
    setBusy(false);
    advance(r, token);
  }, [advance, busy, token]);

  const levelDone = useCallback(async (result) => {
    setBusy(true);
    const r = await call('level_result', { token, result });
    setBusy(false);
    track('join_level', { cefr: result.cefr });
    advance(r, token);
  }, [advance, token]);

  const voiceUpload = useCallback(async (blob, seconds) => {
    const mime = blob.type || 'audio/mp4';
    const u = await call('voice_url', { token, mime });
    if (!u.ok || !u.upload_url) return false;
    const ok = await putSigned(u.upload_url, blob, mime);
    if (!ok) return false;
    const r = await call('voice_done', { token, path: u.path, seconds });
    if (!r.ok) return false;
    advance(r, token);
    return true;
  }, [advance, token]);

  const skip = useCallback(() => send(null, { skipped: true }), [send]);

  const startOver = useCallback(() => {
    clearToken();
    tracked.current = false;
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete('t');
      window.history.replaceState(window.history.state, '', u.pathname + u.search);
    } catch { /* fine */ }
    setToken(null); setRef(''); setQ(null); setView(null); setAnswers({}); setPrefill({}); setFemale(false);
    setProgress({ index: 0, total: 0 }); setNotice(''); setErr('');
    setPhase('intro');
    window.scrollTo(0, 0);
  }, []);

  const pct = progress.total ? Math.min(100, Math.round(((progress.index - 1) / progress.total) * 100)) : 0;
  const initial = q ? (answers[q.key] ?? prefill[q.key] ?? (q.key === 'full_name' ? prefill.name : undefined)) : undefined;
  const waHelp = `https://wa.me/${WA}?text=${encodeURIComponent(ref ? `مرحباً، عندي سؤال عن طلب الانضمام رقم ${ref}` : 'مرحباً، عندي سؤال قبل ما أقدّم على قائمة الانتظار')}`;

  return (
    <div className="ja" dir="rtl" lang="ar" data-route-chunk="JoinApply">
      <Seo path={seoPath} />
      <LegalStyles />
      <header className="ja-top">
        <div className="ja-wrap ja-top-in">
          <a href="/" className="ja-brand" aria-label="أكاديمية طلاقة، الصفحة الرئيسية">
            <Mark size={24} />
            <span>طلاقة</span>
          </a>
          <a className="ja-top-help" href={waHelp} target="_blank" rel="noopener noreferrer">مساعدة على واتساب</a>
        </div>
      </header>

      <main className="ja-wrap ja-main" id="main">
        <div className="ja-col">
          {phase === 'intro' && (
            <section className="ja-card ja-intro" aria-labelledby="ja-intro-h">
              <p className="ja-kicker">أكاديمية طلاقة</p>
              <h1 className="ja-h1" id="ja-intro-h" ref={heading}>انضم لقائمة الانتظار</h1>
              <p className="ja-lead">
                قروباتنا صغيرة ومقاعدها محدودة، فنرتّب الانضمام بالدور. الطلب ياخذ 5 دقائق تقريباً، وفي آخره تعرف بوضوح وين مكانك.
              </p>
              <section className="ja-prices" aria-labelledby="ja-prices-h">
                <h2 className="ja-h3" id="ja-prices-h">الأسعار والدفع</h2>
                {SHOW_TOP_TIERS && <TopTiers src="join_apply_top" />}
                <div className="ja-price-groups">
                  <div className="ja-price-group">
                    <p className="ja-price-kind">التدريب الفردي</p>
                    <dl className="ja-price-list">
                      <div><dt>التدريب الفردي المكثّف</dt><dd><b>{fmt(PRICES.fardi_intensive)}</b> ريال شهرياً</dd></div>
                      <div><dt>الفردي</dt><dd><b>{fmt(PRICES.fardi)}</b> ريال شهرياً</dd></div>
                    </dl>
                    <p className="ja-price-how">
                      أول خطوة لقاء مبدئي مع د. علي، رسومه <b>{PRICES.meeting} ريال</b> وتُخصم من أول شهر. بعد الطلب تدفع بمدى أو Apple Pay أو البطاقة عبر صفحة آمنة، ونراجع طلبك ويرسل لك د. علي موعد اللقاء. <a href="/meeting">كيف يمشي اللقاء</a>
                    </p>
                    <BuyRow slugs={['intensive', 'private']} recommend="intensive" src="join_apply_prices" />
                  </div>
                  <div className="ja-price-group">
                    <p className="ja-price-kind">القروبات <span>· حد أقصى 7 طلاب</span></p>
                    <dl className="ja-price-list">
                      <div><dt>تميّز <span>القروب + 4 حصص فردية</span></dt><dd><b>{fmt(PRICES.tamayuz)}</b> ريال شهرياً</dd></div>
                      <div><dt>أساس</dt><dd><b>{fmt(PRICES.asas)}</b> ريال شهرياً</dd></div>
                    </dl>
                    <p className="ja-price-how">ما فيه أي دفع خلال الطلب. تدفع لما ينفتح لك مقعد.</p>
                    <BuyRow slugs={['tamayuz', 'asas']} src="join_apply_prices" />
                  </div>
                </div>
                <p className="ja-hint">اشتراك شهري، بدون التزام طويل.</p>
                <StudentLine />
              </section>

              <ol className="ja-steps ja-steps--intro">
                <li><strong>أسئلة قصيرة</strong><span>عنك وعن هدفك من الإنجليزي ووقتك المناسب.</span></li>
                <li><strong>اختبار مستوى سريع</strong><span>10 أسئلة تقريباً، ونأكّد المستوى مع المدرب لاحقاً.</span></li>
                <li><strong>النتيجة على طول</strong><span>للقروب: مقعد محجوز لك أو رقمك في القائمة. للفردي: صفحة الدفع الآمنة على طول.</span></li>
              </ol>
              <Turnstile onToken={setTs} />
              <button type="button" className="ja-btn ja-btn--primary ja-btn--wide ja-btn--big" onClick={() => begin(null)} disabled={busy}>
                ابدأ الطلب
              </button>
              <div className="ja-or">
                <p>عندك سؤال بس وما تبي تقدّم الحين؟</p>
                <a className="ja-btn ja-btn--ghost ja-btn--wide" href={waHelp} target="_blank" rel="noopener noreferrer">كلّمنا على واتساب مباشرة</a>
              </div>
              {err && <p className="ja-err" role="alert">{err}</p>}
            </section>
          )}

          {(phase === 'loading' || phase === 'submitting') && (
            <section className="ja-card ja-wait" aria-live="polite" aria-busy="true">
              <span className="ja-spinner" aria-hidden="true" />
              <p className="ja-lead">{phase === 'submitting' ? 'نراجع إجاباتك ونشوف المكان المناسب لك…' : 'نجهّز طلبك…'}</p>
            </section>
          )}

          {phase === 'q' && q && (
            <section className="ja-card ja-qcard" aria-labelledby="ja-q">
              <div className="ja-progress">
                <span className="ja-progress-txt">
                  {progress.total ? <>سؤال <b>{progress.index}</b> من <b>{progress.total}</b></> : 'طلب الانضمام'}
                  {ref && <span className="ja-progress-ref" dir="ltr">{ref}</span>}
                </span>
                <span className="ja-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="تقدم الطلب">
                  <span style={{ width: `${pct}%` }} />
                </span>
              </div>
              {notice && <p className="ja-notice">{notice}</p>}
              <h1 className="ja-qtext" id="ja-q" tabIndex={-1}>{q.text}</h1>
              {q.hint && <p className="ja-hint" id={`ja-in-${q.key}-hint`}>{q.hint}</p>}

              {q.kind === 'level_test' ? (
                <Suspense fallback={<p className="ja-hint">نجهّز الأسئلة…</p>}>
                  <QuickTest question={q} female={female} onDone={levelDone} busy={busy} />
                </Suspense>
              ) : q.kind === 'voice' ? (
                <Suspense fallback={<p className="ja-hint">لحظة…</p>}>
                  <Voice female={female} onUpload={voiceUpload} onSkip={skip} busy={busy} />
                </Suspense>
              ) : (
                <Field key={q.key} q={q} initial={initial} female={female} busy={busy} onAnswer={send} onSkip={skip} />
              )}

              {q.why && (
                <details className="ja-why">
                  <summary>ليش نسأل؟</summary>
                  <p>{q.why}</p>
                </details>
              )}
              {err && <p className="ja-err" role="alert">{err}</p>}
              {progress.index > 1 && q.kind !== 'level_test' && (
                <button type="button" className="ja-link ja-back" onClick={back} disabled={busy}>
                  <span aria-hidden="true">→</span> السؤال السابق
                </button>
              )}
            </section>
          )}

          {phase === 'out' && view && (
            <div className="ja-card">
              <Outcome view={view} token={token} onView={(v) => { setView(v); }} onNew={startOver} />
            </div>
          )}
        </div>

        <aside className="ja-side" aria-label="معلومات ومساعدة">
          {token && phase !== 'intro' ? (
            <AskBox token={token} female={female} />
          ) : (
            <div className="ja-ask">
              <h2 className="ja-h3">قبل ما تبدأ</h2>
              <ul className="ja-side-list">
                <li>القروب 7 طلاب كحد أقصى، والحصص مباشرة على Google Meet.</li>
                <li>الترتيب في القائمة بالدور، والشي الوحيد اللي يقدّمك فيها رابط الدعوة.</li>
                <li>لما ينفتح مقعد يوصلك واتساب، وعندك 48 ساعة تأكد فيها مقعدك.</li>
              </ul>
              <a className="ja-link" href={waHelp} target="_blank" rel="noopener noreferrer">عندك سؤال قبل تبدأ؟ كلمنا على واتساب</a>
            </div>
          )}
        </aside>
      </main>

      <footer className="ja-foot">
        <div className="ja-wrap">
          <LegalLinks />
          <LegalLine />
        </div>
      </footer>
    </div>
  );
}

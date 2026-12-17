import { useCallback, useEffect, useRef, useState } from 'react';
import Seo from '../../components/Seo';
import { MARK_BOX, MARK_PATHS } from '../../lib/brandMark';
import { call, putSigned, validToken } from './api';
import PayTerms from '../../components/PayTerms';
import './apply.css';

/**
 * «اللقاء المبدئي المدفوع» — /join/meeting/:token (fluentia-lms docs/paid-meeting, D98–).
 * Lane P only. Transfer → receipt + email in one submit (join-apply meeting_submit) → Ali sets the
 * time from the admin → this page shows it, with «أكّد حضورك» and «أحتاج وقت ثاني» (meeting_reply).
 * No slot picker, ever: the applicant writes the times that suit them, a human sets the meeting.
 * Every amount comes from the view (meeting.fee_sar / payment.amount_sar). noindex.
 */
const WA = '966558669974';
const RECEIPT_MAX = 10 * 1024 * 1024;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;

function Mark({ size = 24 }) {
  const [bx, by, bw, bh] = MARK_BOX;
  const tones = ['#7dd3fc', '#38bdf8', '#0ea5e9', '#0369a1'];
  return (
    <svg width={size} height={size * (bh / bw)} viewBox={`${bx} ${by} ${bw} ${bh}`} aria-hidden="true" focusable="false">
      {MARK_PATHS.map(([t, d], i) => <path key={i} d={d} fill={tones[t]} />)}
    </svg>
  );
}

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* fall back */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch { return false; }
}

function CopyRow({ label, value, ltr = true }) {
  const [done, setDone] = useState(false);
  return (
    <div className="ja-copy">
      <span className="ja-copy-label">{label}</span>
      <span className="ja-copy-value" dir={ltr ? 'ltr' : undefined}>{value}</span>
      <button
        type="button"
        className="ja-btn ja-btn--small"
        onClick={async () => { if (await copyText(value)) { setDone(true); setTimeout(() => setDone(false), 1800); } }}
        aria-label={`نسخ ${label}`}
      >
        {done ? 'تم النسخ' : 'نسخ'}
      </button>
    </div>
  );
}

const localPhone = (p) => {
  const d = String(p || '').replace(/\D/g, '');
  return d.startsWith('966') ? `0${d.slice(3)}` : d;
};
const errText = (r, fallback) => (r && r.message_ar) || (r && r.error === 'network' ? 'الاتصال انقطع. تأكد من النت وجرّب مرة ثانية.' : fallback);

/* ── step 1: pay + upload + email ─────────────────────────────────────────── */
function PayForm({ view, token, onView, x }) {
  const c = view.contact || {};
  const [name, setName] = useState(view.name || '');
  const [email, setEmail] = useState(c.email || '');
  const [phone, setPhone] = useState(localPhone(c.phone));
  const [note, setNote] = useState(c.pref_note || '');
  const [file, setFile] = useState(null);
  const [bank, setBank] = useState(view.bank || null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [bad, setBad] = useState({});
  const fileRef = useRef(null);
  const fee = (view.payment && view.payment.amount_sar) || (view.meeting && view.meeting.fee_sar) || view.price_sar;

  // The bank block shows straight away: opening the transfer is idempotent server-side.
  useEffect(() => {
    if (bank && bank.iban) return;
    let live = true;
    call('pay', { token }).then((r) => {
      if (!live || !r.ok) return;
      if (r.payment && r.payment.bank) setBank(r.payment.bank);
      else if (r.view && r.view.bank) setBank(r.view.bank);
    });
    return () => { live = false; };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (f) => {
    setErr('');
    if (!f) { setFile(null); return; }
    if (!/^image\/|^application\/pdf$/.test(f.type || '')) { setErr(`${x('أرسل', 'أرسلي')} صورة الإيصال أو ملف PDF.`); return; }
    if (f.size > RECEIPT_MAX) { setErr(`الملف أكبر من 10 ميغا. لقطة الشاشة تكفي.`); return; }
    setFile(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    const b = {};
    if (!EMAIL_RE.test(email.trim())) b.email = true;
    if (!file) b.file = true;
    setBad(b);
    if (b.email) { setErr(`${x('اكتب', 'اكتبي')} إيميل صحيح، عليه نرسل لك موعد اللقاء.`); return; }
    if (b.file) { setErr(`${x('ارفع', 'ارفعي')} صورة إيصال التحويل.`); return; }
    setBusy(true);
    try {
      const p = await call('pay', { token });
      if (!p.ok) { setErr(errText(p, 'ما قدرنا نجهّز الدفع الآن. جرّب بعد شوي.')); return; }
      const u = await call('receipt_url', { token, mime: file.type, size: file.size });
      if (!u.ok || !u.upload_url) { setErr(errText(u, 'ما قدرنا نجهّز رفع الإيصال. جرّب مرة ثانية.')); return; }
      const ok = await putSigned(u.upload_url, file, file.type);
      if (!ok) { setErr(`ما اكتمل رفع الملف. ${x('تأكد من الاتصال وجرّب', 'تأكدي من الاتصال وجرّبي')} مرة ثانية.`); return; }
      const d = await call('meeting_submit', { token, path: u.path, email: email.trim(), phone: phone.trim(), name: name.trim(), note: note.trim() });
      if (!d.ok) { if (d.view) onView(d.view); setErr(errText(d, `رفعنا الإيصال لكن ما تأكد الاستلام. ${x('كلمنا', 'كلمينا')} على واتساب ونرتبها.`)); return; }
      if (d.view) onView(d.view);
    } finally {
      setBusy(false);
    }
  };

  const bk = bank || {};
  return (
    <form className="jm-form" onSubmit={submit} noValidate>
      <ol className="jm-steps" aria-label="الخطوات">
        <li><strong>1</strong><span>{x('ادفع', 'ادفعي')} {fee} ريال بمدى أو Apple Pay أو البطاقة، أو {x('حوّل', 'حوّلي')} على الحساب.</span></li>
        <li><strong>2</strong><span>{x('ارفع', 'ارفعي')} الإيصال {x('واكتب', 'واكتبي')} إيميلك.</span></li>
        <li><strong>3</strong><span>نراجع طلبك، ويرسل لك د. علي موعد اللقاء على الإيميل والواتساب.</span></li>
      </ol>

      <h2 className="jm-h2">بيانات التحويل البنكي</h2>
      <p className="ja-note">{x('تقدر', 'تقدرين')} الدفع بمدى أو Apple Pay أو البطاقة من <a href="/meeting#pay">صفحة اللقاء الآمنة</a>. التحويل البنكي خيار ثانٍ بنفس المبلغ.</p>
      {(bk.iban || bk.account_name) ? (
        <div className="ja-bank">
          {bk.account_name && <CopyRow label="اسم الحساب" value={bk.account_name} ltr={false} />}
          {bk.bank_name && <CopyRow label="البنك" value={bk.bank_name} ltr={false} />}
          {bk.iban && <CopyRow label="الآيبان" value={bk.iban} />}
          {fee != null && <CopyRow label="المبلغ (ريال)" value={String(fee)} />}
        </div>
      ) : (
        <p className="ja-note">نجهّز بيانات التحويل…</p>
      )}

      {view.last_reject_reason && (
        <p className="ja-note jm-warn">الإيصال السابق ما قدرنا نأكده: {view.last_reject_reason}. {x('ارفع', 'ارفعي')} الإيصال الصحيح.</p>
      )}

      <h2 className="jm-h2">بياناتك</h2>
      <label className="jm-label" htmlFor="jm-name">الاسم</label>
      <input id="jm-name" className="ja-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" />

      <label className="jm-label" htmlFor="jm-email">الإيميل <span className="jm-req">(مطلوب، عليه يوصلك الموعد)</span></label>
      <input id="jm-email" className="ja-input" type="email" inputMode="email" autoComplete="email" dir="ltr" value={email}
        onChange={(e) => setEmail(e.target.value)} maxLength={200} aria-invalid={bad.email ? 'true' : undefined} required />

      <label className="jm-label" htmlFor="jm-phone">جوال الواتساب</label>
      <input id="jm-phone" className="ja-input" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" value={phone}
        onChange={(e) => setPhone(e.target.value)} maxLength={20} />

      <label className="jm-label" htmlFor="jm-note">الأوقات اللي تناسبك للقاء <span className="jm-opt">(اختياري)</span></label>
      <textarea id="jm-note" className="ja-input ja-textarea" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)}
        placeholder="مثال: الأحد أو الاثنين بعد المغرب" />

      <label className="jm-label" htmlFor="jm-file">إيصال التحويل</label>
      <label className={`jm-file${bad.file ? ' is-bad' : ''}${file ? ' is-set' : ''}`}>
        <input id="jm-file" ref={fileRef} type="file" accept="image/*,application/pdf" className="ja-sr"
          onChange={(e) => pick(e.target.files && e.target.files[0])} disabled={busy} />
        <span>{file ? file.name : x('اختر صورة الإيصال أو PDF', 'اختاري صورة الإيصال أو PDF')}</span>
        <span className="jm-file-btn">{file ? 'تغيير' : 'اختيار'}</span>
      </label>
      <p className="ja-hint">صورة أو PDF، حتى 10 ميغا. لقطة شاشة من تطبيق البنك تكفي.</p>

      <button type="submit" className="ja-btn ja-btn--primary ja-btn--wide ja-btn--big" disabled={busy}>
        {busy ? 'نرسل الإيصال…' : x('أرسل الإيصال', 'أرسلي الإيصال')}
      </button>
      <PayTerms />
      {err && <p className="ja-err" role="alert">{err}</p>}
    </form>
  );
}

/* ── scheduled: confirm / another time ────────────────────────────────────── */
function Scheduled({ view, token, onView, x }) {
  const m = view.meeting || {};
  const [mode, setMode] = useState(() => (typeof window !== 'undefined' && window.location.hash === '#reschedule' ? 'resched' : ''));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const reply = useCallback(async (kind, n) => {
    setBusy(true); setErr('');
    const r = await call('meeting_reply', { token, kind, note: n || '' });
    setBusy(false);
    if (r.view) onView(r.view);
    if (!r.ok) { setErr(errText(r, 'ما وصلنا ردك. جرّب مرة ثانية.')); return false; }
    setMsg(kind === 'confirm' ? 'تم، أكدنا حضورك.' : 'وصلنا طلبك، ونرسل لك وقت جديد على الإيميل والواتساب.');
    setMode('');
    return true;
  }, [token, onView]);

  // ?confirm=1 from the email: one tap confirms.
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      if (q.get('confirm') === '1' && !m.confirmed_at) reply('confirm');
    } catch { /* ignore */ }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <dl className="ja-facts">
        <div className="ja-fact"><dt>الموعد</dt><dd>{m.when_ar}</dd></div>
        <div className="ja-fact"><dt>التوقيت</dt><dd>السعودية</dd></div>
        <div className="ja-fact"><dt>المدة</dt><dd>{m.minutes} دقيقة</dd></div>
        {m.host_name && <div className="ja-fact"><dt>مع</dt><dd>{m.host_name}</dd></div>}
        <div className="ja-fact"><dt>المكان</dt><dd>Google Meet</dd></div>
      </dl>
      {m.link && <a className="ja-btn ja-btn--primary ja-btn--wide ja-btn--big" href={m.link} target="_blank" rel="noopener noreferrer">دخول اللقاء</a>}
      <p className="ja-hint">الرابط نفسه وصلك على الإيميل مع ملف يضيف الموعد لتقويمك.</p>

      {m.reschedule_requested_at && !msg && <p className="ja-note">وصلنا طلبك لوقت ثاني، ونرسل لك الموعد الجديد قريب.</p>}
      {msg && <p className="ja-note" role="status">{msg}</p>}

      {mode !== 'resched' && (
        <div className="jm-row">
          {!m.confirmed_at && <button type="button" className="ja-btn" onClick={() => reply('confirm')} disabled={busy}>{x('أكّد', 'أكّدي')} حضورك</button>}
          {m.confirmed_at && <span className="jm-ok">حضورك مؤكد</span>}
          <button type="button" className="ja-btn ja-btn--ghost" onClick={() => setMode('resched')} disabled={busy}>أحتاج وقت ثاني</button>
        </div>
      )}
      {mode === 'resched' && (
        <form id="reschedule" className="jm-form" onSubmit={async (e) => { e.preventDefault(); if (!note.trim()) { setErr(`${x('اكتب', 'اكتبي')} الأوقات اللي تناسبك.`); return; } await reply('reschedule', note.trim()); }}>
          <label className="jm-label" htmlFor="jm-resched">وش الأوقات اللي تناسبك؟</label>
          <textarea id="jm-resched" className="ja-input ja-textarea" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="مثال: الثلاثاء بعد العشاء أو الخميس العصر" />
          <div className="jm-row">
            <button type="submit" className="ja-btn ja-btn--primary" disabled={busy}>{busy ? 'نرسل…' : 'أرسل'}</button>
            <button type="button" className="ja-btn ja-btn--ghost" onClick={() => setMode('')} disabled={busy}>رجوع</button>
          </div>
        </form>
      )}
      {err && <p className="ja-err" role="alert">{err}</p>}
    </>
  );
}

export default function MeetingPay({ token }) {
  const [view, setView] = useState(null);
  const [state, setState] = useState('loading');
  const heading = useRef(null);

  useEffect(() => {
    if (!validToken(token)) { setState('missing'); return; }
    let live = true;
    call('status', { token }).then((r) => {
      if (!live) return;
      if (!r.ok || !r.view) { setState(r.error === 'network' ? 'network' : 'missing'); return; }
      if (r.view.lane !== 'P') { window.location.replace(`/join?t=${encodeURIComponent(token)}`); return; }
      setView(r.view); setState('ready');
    });
    return () => { live = false; };
  }, [token]);

  const onView = useCallback((v) => {
    setView((prev) => {
      if (prev && v && prev.status !== v.status) setTimeout(() => { if (heading.current) heading.current.focus(); window.scrollTo(0, 0); }, 0);
      return v;
    });
  }, []);

  const female = view && !(view.answers && (view.answers.who === 'child' || view.answers.applicant === 'parent'))
    && (view.gender === 'female' || view.gender === 'f');
  const x = (mm, ff) => (female ? ff : mm);
  const first = view ? ((view.name || '').trim().split(/\s+/)[0] || '') : '';
  const hi = first ? `${first}، ` : '';
  const fee = view && ((view.payment && view.payment.amount_sar) || (view.meeting && view.meeting.fee_sar) || view.price_sar);
  const host = (view && view.meeting && view.meeting.host_name) || 'د. علي';

  const kicker = 'اللقاء المبدئي';
  let title = '';
  let lead = '';
  let body = null;
  if (state === 'ready' && view) {
    switch (view.status) {
      case 'fee_pending':
      case 'not_serious':
        title = `${hi}اللقاء المبدئي مع ${host}`;
        lead = `لقاء أونلاين 15 – 20 دقيقة: يسمع إنجليزيك، ويفهم هدفك ووقتك، ويقترح عليك الخطة اللي تناسبك.`;
        body = (
          <>
            <div className="jm-fee">
              <span className="jm-fee-label">رسوم تأكيد الجدية</span>
              <strong>{fee} ريال</strong>
              <span className="jm-fee-note">تُخصم من أول شهر عند اشتراكك.</span>
            </div>
            <PayForm view={view} token={token} onView={onView} x={x} />
          </>
        );
        break;
      case 'payment_review':
        title = 'وصلنا إيصالك';
        lead = 'بنراجعه ونرسل لك موعد اللقاء على الإيميل والواتساب.';
        body = (
          <dl className="ja-facts">
            <div className="ja-fact"><dt>المبلغ</dt><dd>{fee} ريال</dd></div>
            {view.contact && view.contact.email && <div className="ja-fact"><dt>الإيميل</dt><dd dir="ltr">{view.contact.email}</dd></div>}
            <div className="ja-fact"><dt>الخطوة الجاية</dt><dd>تحديد موعد اللقاء</dd></div>
          </dl>
        );
        break;
      case 'paid':
      case 'meeting_pending':
        title = 'تأكد الدفع';
        lead = `شكراً ${first}. نحدد لك موعد اللقاء ونرسله لك على الإيميل والواتساب.`;
        break;
      case 'meeting_scheduled':
        title = `${hi}موعد لقائك المبدئي`;
        lead = '';
        body = <Scheduled view={view} token={token} onView={onView} x={x} />;
        break;
      case 'enrolled':
        title = `${hi}أهلاً فيك في طلاقة`;
        lead = `حسابك جاهز، وبيانات الدخول وصلتك على واتساب. وإذا ما وصلت ${x('كلمنا', 'كلمينا')}.`;
        break;
      default:
        title = 'طلبك عندنا';
        lead = `هذا الطلب ما يحتاج دفع الحين. إذا عندك سؤال ${x('كلمنا', 'كلمينا')} على واتساب.`;
    }
  }

  return (
    <div className="ja jm-page" dir="rtl" lang="ar" data-route-chunk="MeetingPay">
      <Seo noindex />
      <header className="ja-top">
        <div className="ja-wrap ja-top-in">
          <a href="/" className="ja-brand" aria-label="أكاديمية طلاقة، الصفحة الرئيسية"><Mark size={24} /><span>طلاقة</span></a>
          <a className="ja-top-help" href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer">مساعدة على واتساب</a>
        </div>
      </header>
      <main className="ja-wrap ja-main" id="main">
        <div className="ja-col">
          {state === 'loading' && (
            <section className="ja-card ja-wait" aria-live="polite" aria-busy="true">
              <span className="ja-spinner" aria-hidden="true" />
              <p className="ja-lead">نجهّز الصفحة…</p>
            </section>
          )}
          {(state === 'missing' || state === 'network') && (
            <section className="ja-card">
              <h1 className="ja-h1">{state === 'network' ? 'ما قدرنا نفتح الصفحة الحين' : 'الرابط ما اشتغل'}</h1>
              <p className="ja-lead">{state === 'network' ? 'الصفحة متوقفة مؤقتاً. راسلنا على واتساب ونرسل لك رابط الدفع مباشرة، أو حدّث الصفحة بعد شوي.' : 'تأكد إنك فتحت الرابط كامل كما وصلك، أو كلمنا على واتساب ونرسله لك من جديد.'}</p>
              <a className="ja-btn ja-btn--primary" target="_blank" rel="noopener noreferrer"
                href={`https://wa.me/${WA}${state === 'network' ? `?text=${encodeURIComponent('السلام عليكم، أبي أكمل حجز اللقاء المبدئي ورابط الصفحة ما اشتغل. أرسلوا لي رابط الدفع.')}` : ''}`}>
                {state === 'network' ? 'كمّل حجزك على واتساب' : 'واتساب طلاقة'}
              </a>
            </section>
          )}
          {state === 'ready' && view && (
            <section className="ja-card ja-out" aria-labelledby="jm-title">
              <p className="ja-kicker">{kicker} <span dir="ltr">{view.ref}</span></p>
              <h1 id="jm-title" className="ja-h1" tabIndex={-1} ref={heading}>{title}</h1>
              {lead && <p className="ja-lead">{lead}</p>}
              {body}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

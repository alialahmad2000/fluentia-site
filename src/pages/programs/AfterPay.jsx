import { useCallback, useEffect, useRef, useState } from 'react';
import { CONTACT } from '../../lib/contact';
import { checkoutCall, sarFromHalalas, toWestern } from '../../lib/siteCheckout';
import { enterProgram, forgetOrder, PROGRAM_APP_URL } from './order';
import NextSteps from './NextSteps';
import './checkout.css';

/**
 * /checkout/welcome for a self-study program (server answer kind: 'program'). Paid → name + email (test date and target if known) →
 * the server opens the account → «الدخول للبرنامج». The payment is already confirmed by the server when this renders; the state here
 * only mirrors program_orders.state: waiting (paid, no details) · ready (being opened) · failed (retried hourly, staff see it) · done · refunded.
 */
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;
const TARGET = {
  step: { label: 'الدرجة المطلوبة', ph: 'مثل 70', ok: (n) => n >= 1 && n <= 100, err: 'درجة ستيب رقم من 1 إلى 100.' },
  ielts: { label: 'الدرجة المطلوبة', ph: 'مثل 6.5', ok: (n) => n >= 1 && n <= 9 && Number.isInteger(n * 2), err: 'درجة آيلتس من 1 إلى 9، مثل 6.5.' },
};
const ERR = {
  bad_name: 'المطلوب الاسم الأول واسم العائلة.',
  bad_email: 'الإيميل غير مكتمل. عليه ينفتح الحساب.',
  bad_date: 'تاريخ الاختبار لازم يكون اليوم أو بعده.',
  bad_input: 'تاريخ الاختبار أو الدرجة فيه خطأ. تقدر تتركها فاضية.',
  not_paid: 'ما لقينا دفعة مؤكدة على هذا الرابط.',
  too_many: 'كثرت المحاولات، تقدر تجرب بعد دقيقة.',
  network: 'الاتصال انقطع. تقدر تتأكد من النت وتجرب مرة ثانية.',
};
const today = () => new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
const dateAr = (iso) => {
  try {
    const part = (o) => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { ...o, timeZone: 'Asia/Riyadh' }).format(new Date(iso));
    return `${part({ day: 'numeric' })} ${part({ month: 'long' })} ${toWestern(part({ year: 'numeric' })).replace(/\D/g, '')}`;
  } catch { return ''; }
};
const POLL = [2000, 3000, 4000, 6000, 8000, 10000, 15000]; // about 48 s, then the page says the email will come

const Contact = () => (
  <p className="ja-p">أي سؤال: <a className="ja-link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
);

export default function AfterPay({ info: first, refToken, heading }) {
  const [info, setInfo] = useState(first);
  const phase = info.state === 'refunded' ? 'refunded' : info.done ? 'done' : info.registered ? 'opening' : 'form';
  useEffect(() => { if (info.done) forgetOrder(refToken); }, [info.done, refToken]);
  useEffect(() => { if (heading.current) heading.current.focus({ preventScroll: true }); }, [phase, heading]);

  if (phase === 'refunded') {
    return (
      <div>
        <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>المبلغ رجع لك</h1>
        <p className="ja-p">رجّعنا مبلغ {info.label_ar}، والوصول للبرنامج توقف.</p>
        <Contact />
      </div>
    );
  }
  return (
    <div data-testid={`ap-${phase}`}>
      {phase === 'form' && <Details info={info} refToken={refToken} heading={heading} onDone={(r) => setInfo((i) => ({ ...i, ...r, registered: true }))} />}
      {phase === 'opening' && <Opening info={info} refToken={refToken} heading={heading} onChange={(r) => setInfo((i) => ({ ...i, ...r }))} />}
      {phase === 'done' && <Done info={info} refToken={refToken} heading={heading} />}
      <NextSteps key={phase} from={phase === 'done' ? 2 : 1} title={phase === 'done' ? 'أول ما تدخل' : 'وش يصير بعدها؟'} />
      {info.gross_halalas ? <p className="dc-secure" style={{ marginTop: 18 }}>المبلغ المدفوع: {sarFromHalalas(info.gross_halalas)} ر.س، دفعة وحدة بدون تجديد</p> : null}
    </div>
  );
}

function Details({ info, refToken, heading, onDone }) {
  const [f, setF] = useState({ name: info.name || '', email: '', date: '', target: '' });
  const [hp, setHp] = useState('');
  const [bad, setBad] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { const v = e.target.value; setF((x) => ({ ...x, [k]: v })); if (bad === k) { setBad(''); setErr(''); } };
  const goal = TARGET[info.package] || TARGET.step;

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const target = toWestern(f.target).replace('٫', '.').replace(',', '.').trim();
    const [k, m] = f.name.trim().split(/\s+/).length < 2 || f.name.trim().length < 5 ? ['name', ERR.bad_name]
      : !EMAIL_RE.test(f.email.trim()) ? ['email', ERR.bad_email]
        : f.date && f.date < today() ? ['date', ERR.bad_date]
          : target && !goal.ok(Number(target)) ? ['target', goal.err] : ['', ''];
    setBad(k); setErr(m);
    if (k) { const el = document.getElementById(`ap-${k}`); if (el) el.focus(); return; }
    setBusy(true);
    const r = await checkoutCall({ action: 'register', program: true, ref: refToken, name: f.name.trim(), email: f.email.trim(), test_date: f.date || null, target: target || null, hp }, { timeout: 45000 });
    setBusy(false);
    if (!r || !r.ok) { setErr(ERR[r && r.error] || 'صار خلل عندنا. تقدر تجرب بعد لحظات، ودفعتك محفوظة.'); return; }
    onDone(r);
  };
  const inv = (k) => (bad === k ? { 'aria-invalid': 'true', 'aria-describedby': 'ap-err' } : {});

  return (
    <form onSubmit={submit} noValidate>
      <p className="dc-ok"><span aria-hidden="true">✓</span> تم الدفع</p>
      <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>باقي بياناتك عشان ينفتح لك البرنامج</h1>
      <p className="ja-p">{info.label_ar}: بعد هذه الخطوة تدخل مباشرة.</p>
      <div className="dc-fields">
        <label className="dc-label" htmlFor="ap-name">الاسم واسم العائلة</label>
        <input id="ap-name" className="ja-input" autoComplete="name" value={f.name} onChange={set('name')} {...inv('name')} />
        <label className="dc-label" htmlFor="ap-email">الإيميل</label>
        <input id="ap-email" className="ja-input" dir="ltr" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={f.email} onChange={set('email')} {...inv('email')} />
        <p className="dc-note">عليه ينفتح الحساب. لو عندك حساب في منصة طلاقة، المطلوب نفس إيميله، والبرنامج ينضاف له.</p>
        <label className="dc-label" htmlFor="ap-date">تاريخ الاختبار <span className="dc-opt">(اختياري)</span></label>
        <input id="ap-date" className="ja-input ap-date" type="date" min={today()} value={f.date} onChange={set('date')} {...inv('date')} />
        <label className="dc-label" htmlFor="ap-target">{goal.label} <span className="dc-opt">(اختياري)</span></label>
        <input id="ap-target" className="ja-input" dir="ltr" type="text" inputMode="decimal" autoComplete="off" maxLength={5} placeholder={goal.ph} value={f.target} onChange={set('target')} {...inv('target')} />
      </div>
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={{ position: 'absolute', insetInlineStart: '-9999px', width: 1, height: 1, opacity: 0 }} />
      {err && <p className="ja-err" id="ap-err" role="alert">{err}</p>}
      <button type="submit" className="ja-btn ja-btn--primary ja-btn--big dc-submit" disabled={busy}>{busy ? 'نفتح لك البرنامج…' : 'فتح البرنامج'}</button>
    </form>
  );
}

function Opening({ info, refToken, heading, onChange }) {
  const [slow, setSlow] = useState(false);
  const n = useRef(0);
  const change = useRef(onChange);
  change.current = onChange;
  useEffect(() => {
    let off = false;
    let t = 0;
    const tick = async () => {
      if (!document.hidden) {
        const g = await checkoutCall({ action: 'get', ref: refToken });
        if (off) return;
        if (g && g.ok && g.found && (g.done || g.state === 'refunded')) { change.current(g); return; }
        // `enter` opens a paid order that is not open yet, so waiting here moves it forward
        if (g && g.ok && g.paid) await enterProgram(refToken);
        if (off) return;
        n.current += 1;
      }
      if (n.current >= POLL.length) { setSlow(true); return; }
      t = setTimeout(tick, POLL[n.current]);
    };
    t = setTimeout(tick, POLL[0]);
    return () => { off = true; clearTimeout(t); };
  }, [refToken]);

  return slow ? (
    <div role="status">
      <p className="dc-ok"><span aria-hidden="true">✓</span> تم الدفع</p>
      <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>فتح الحساب ياخذ وقت أطول من المعتاد</h1>
      <p className="ja-p">دفعتك محفوظة، والمحاولة تتكرر من نفسها. أول ما ينفتح البرنامج يوصلك رابط الدخول على {info.email_hint ? <bdi dir="ltr">{info.email_hint}</bdi> : 'إيميلك'}، وتقدر تسكّر هذه الصفحة.</p>
      <Contact />
      <div className="dc-actions"><button type="button" className="ja-btn" onClick={() => window.location.reload()}>تحديث الصفحة</button></div>
    </div>
  ) : (
    <div role="status" aria-live="polite">
      <p className="dc-ok"><span aria-hidden="true">✓</span> تم الدفع</p>
      <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>نفتح لك البرنامج</h1>
      <p className="ja-p">لحظات، وتظهر لك بوابة الدخول هنا.</p>
    </div>
  );
}

function Done({ info, refToken, heading }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const fresh = !!info.can_enter;
  const go = useCallback(async () => {
    setBusy(true); setErr('');
    const r = await enterProgram(refToken);
    if (r && r.ok && r.url) { window.location.assign(r.url); return; }
    setBusy(false);
    setErr(ERR[r && r.error] || 'ما انفتح الرابط. تقدر تجرب مرة ثانية، والرابط نفسه في إيميلك.');
  }, [refToken]);
  const until = info.expires_at ? dateAr(info.expires_at) : '';
  return (
    <div>
      <p className="dc-ok"><span aria-hidden="true">✓</span> البرنامج مفتوح لك</p>
      <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>{info.label_ar}</h1>
      <p className="dc-next">{fresh ? 'أول دخول: كلمة مرور من اختيارك، وبعدها يفتح البرنامج.'
        : info.new_account ? 'الدخول بإيميلك وكلمة المرور اللي اخترتها.' : 'انضاف البرنامج لحسابك الحالي في طلاقة. الدخول بنفس الإيميل وكلمة المرور.'}</p>
      {fresh
        ? <button type="button" className="ja-btn ja-btn--primary ja-btn--big" style={{ width: '100%' }} disabled={busy} onClick={go}>{busy ? 'لحظات…' : 'الدخول للبرنامج'}</button>
        : <a className="ja-btn ja-btn--primary ja-btn--big" style={{ width: '100%' }} href={PROGRAM_APP_URL}>الدخول للبرنامج</a>}
      {err && <p className="ja-err" role="alert">{err}</p>}
      <p className="ja-p" style={{ marginTop: 16 }}>
        {until ? <>الوصول حتى {until}. </> : null}البرنامج يفتح من المتصفح، في الجوال أو الكمبيوتر.
        {info.email_hint ? <> أرسلنا رابط الدخول على <bdi dir="ltr">{info.email_hint}</bdi>.</> : null}
      </p>
      <Contact />
    </div>
  );
}

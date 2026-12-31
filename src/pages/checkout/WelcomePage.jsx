import { telHref, CONTACT } from '../../lib/contact';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { fireTikTokCompletePayment } from '../../lib/tiktokPixel';
import { track } from '../../lib/track';
import { hashedId } from '../../lib/cleanUrl';
import { declineReason, dropTry, keepTry } from '../../lib/payTry';
import { CONSENT_ERROR, CONSENT_LABEL, needsGuardianConsent } from '../../lib/minorConsent';
import { checkoutCall, sarFromHalalas, toWestern } from '../../lib/siteCheckout';
import PhoneField from '../../register/PhoneField';
import { ERR_INTL, HOME, canonicalPhone } from '../../register/phone-intl';
import AfterPay from '../programs/AfterPay';
import CoHeader from './CoHeader';
import '../apply/apply.css';
import './checkout.css';
import './co.css';

/**
 * /checkout/welcome — after the card. Two entrances:
 *   ?cid=<checkout>&id=<moyasar payment>&pkg=<slug>&status=…  (Moyasar's return): we ask the SERVER whether it is paid; the URL proves nothing.
 *   ?ref=<opaque token>                                       (after verification, and the link the buyer can come back to).
 * Paid → «تم الدفع»: name, email, age (+ guardian under 12), goal (optional) → success screen.
 * A self-study program (kind 'program') has its own steps after paying: ../programs/AfterPay.jsx.
 * «ما انسحب منك أي مبلغ» is said only when the payment company itself says `failed`. Any other unpaid status (`initiated`, `authorized` …)
 * is not an answer yet: 'pending' says so, checks again by itself a few times, and asks for no second payment.
 * CompletePayment fires here only, once per payment (localStorage guard), only for a server-verified paid checkout.
 */
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;
const GOALS = [
  { id: 'work', ar: 'شغل', server: 'professional', lt: 'work' },
  { id: 'study', ar: 'دراسة', server: 'academic', lt: 'study' },
  { id: 'exam', ar: 'اختبار', server: 'exam', lt: 'ielts' },
  { id: 'travel', ar: 'سفر', server: 'personal', lt: 'travel' },
  { id: 'other', ar: 'ثاني', server: 'personal', lt: '' },
];
const ERR = {
  bad_name: 'اكتب اسمك الثلاثي.',
  bad_email: 'اكتب إيميل صحيح، عليه نرسل لك الإيصال والتفاصيل.',
  bad_age: 'اكتب عمرك بالأرقام.',
  bad_goal: 'اختر هدفك من القائمة أو اتركه فاضي.',
  guardian_required: 'تحت 12 سنة نحتاج اسم ورقم ولي الأمر.',
  minor_consent_required: CONSENT_ERROR,
  not_paid: 'ما لقينا دفعة مؤكدة على هالرابط.',
  too_many: 'حاولت أكثر من مرة. انتظر دقيقة وجرّب.',
  network: 'الاتصال انقطع. تأكد من النت وجرّب مرة ثانية.',
};

const RECHECK_MS = [4000, 8000, 15000]; // a payment not confirmed yet: quiet checks after it, then only on the button

const stripDigits = (s) => toWestern(s).replace(/[^\d]/g, '');

/** Level-test prefill: same-origin localStorage, never in the URL. TestApp's freshRun() reads it (3 days). */
function writeLevelTestPrefill({ name, phone, age, goal }) {
  try {
    const first = String(name || '').trim().split(/\s+/)[0] || '';
    localStorage.setItem('lt2_prefill', JSON.stringify({ name: first.slice(0, 60), phone: phone || '', age: age || '', goal: goal || '', paid: true, t: Date.now() }));
  } catch { /* storage can be missing */ }
}

export default function WelcomePage() {
  const [state, setState] = useState({ phase: 'checking' }); // checking | pending | review | retry | bad | unpaid | form | done | program
  const [info, setInfo] = useState(null);
  const refRef = useRef('');
  const heading = useRef(null);
  const offerRef = useRef(null);
  const run = useRef(0); // only the newest check may answer
  const [rechecks, setRechecks] = useState(0);

  const load = useCallback(async (quiet) => {
    const mine = ++run.current;
    if (quiet !== true) { setState({ phase: 'checking' }); setRechecks(0); }
    const q = new URLSearchParams(window.location.search);
    let ref = q.get('ref') || '';
    const cid = q.get('cid');
    const id = q.get('id');
    const pkg = q.get('pkg') || '';
    // WA-LINK: a per-lead link (?o=<token>) goes back to the same link, so the retry keeps the person's own offer
    const offer = /^[0-9a-f]{32,128}$/.test(q.get('o') || '') ? q.get('o') : '';
    offerRef.current = offer ? { o: offer, pkg: /^[a-z]+(-[a-z]+)?$/.test(pkg) ? pkg : 'pay' } : null;
    const back = (pk) => `/checkout/${/^[a-z]+(-[a-z]+)?$/.test(pk) ? pk : 'asas'}?failed=1${pk === 'test' && /^[0-9a-f]{24,64}$/.test(q.get('k') || '') ? `&k=${q.get('k')}` : ''}${offer ? `&o=${offer}` : ''}`;

    if (!ref && cid) {
      if (!id) { setState({ phase: 'bad' }); return; } // no payment to ask about: we do not know, so we do not say
      const v = await checkoutCall({ action: 'verify', checkout_id: cid, id });
      if (mine !== run.current) return;
      if (v && v.ok && v.paid && v.ref) {
        ref = v.ref;
        try { window.history.replaceState(null, '', `/checkout/welcome?ref=${encodeURIComponent(ref)}`); } catch { /* fine */ }
      } else if (v && v.ok && v.status === 'failed') {
        // a definite "not paid": back to the same checkout with the bank's reason, retry possible, nothing marked paid
        keepTry('checkout', { why: declineReason(v.message) });
        window.location.replace(back(pkg));
        return;
      } else if (v && v.ok) {
        setState({ phase: 'pending' });
        setRechecks((n) => n + 1);
        return;
      } else if (v && (v.error === 'amount_mismatch' || v.error === 'not_your_payment' || v.error === 'payment_not_found' || v.error === 'not_found')) {
        setState({ phase: 'bad' });
        return;
      } else {
        if (quiet === true) { setRechecks((n) => n + 1); return; } // still «pending» on screen
        setState({ phase: 'retry' }); // the answer did not arrive: never claim a failure we have not seen
        return;
      }
    }
    if (!ref) { setState({ phase: 'bad' }); return; }

    const g = await checkoutCall({ action: 'get', ref });
    if (mine !== run.current) return;
    if (!g || !g.ok) { setState({ phase: 'retry' }); return; }
    if (!g.found) { setState({ phase: 'bad' }); return; }
    if (!g.paid && g.state !== 'refunded') { setState({ phase: g.under_review ? 'review' : 'unpaid', pkg: g.package }); return; }
    refRef.current = ref;
    setInfo(g);
    setState({ phase: g.kind === 'program' ? 'program' : g.registered ? 'done' : 'form' });
    if (!g.paid) return;
    dropTry('checkout');

    // CompletePayment: server says paid → once per payment on this device.
    const key = `dc_paid_${ref.slice(0, 24)}`;
    let seen = false;
    try { seen = !!localStorage.getItem(key); } catch { /* none */ }
    if (!seen && g.gross_halalas) {
      try { localStorage.setItem(key, '1'); } catch { /* none */ }
      try {
        const v = Number(g.gross_halalas) / 100;
        const txn = await hashedId(ref); // the ref opens the buyer's receipt page: tools only ever get this one-way id
        track('purchase', { transaction_id: txn, currency: 'SAR', value: v, package: g.package, package_name: g.label_ar, items: [{ item_id: g.package, item_name: g.label_ar, price: v, quantity: 1 }] });
        fireTikTokCompletePayment({ contentId: `fluentia_${g.package}`, contentName: g.label_ar, value: v, phone: g.phone, eventId: `dc_pay_${txn}` });
      } catch { /* analytics only */ }
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (state.phase !== 'pending' || !RECHECK_MS[rechecks - 1]) return undefined;
    const t = setTimeout(() => load(true), RECHECK_MS[rechecks - 1]);
    return () => clearTimeout(t);
  }, [state.phase, rechecks, load]);
  useEffect(() => { if (heading.current) heading.current.focus({ preventScroll: true }); }, [state.phase]);

  return (
    <div className={`ja co dc${state.phase === 'program' ? ' co--prog' : ''}`} dir="rtl" lang="ar" data-route-chunk="WelcomePage">
      <Helmet>
        <title>تم الدفع | أكاديمية طلاقة</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <CoHeader end={<a className="co-top-help" href={telHref()}>اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a>} />
      <main className="dc-main" id="main">
        <section className="dc-card" aria-labelledby="dc-wh">
          {state.phase === 'checking' && (
            <div role="status" aria-live="polite">
              <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>نتأكد من دفعتك</h1>
              <p className="ja-p">لحظات، لا تسكّر الصفحة.</p>
            </div>
          )}
          {state.phase === 'pending' && (
            <div role="alert">
              <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>نتأكد من عملية الدفع</h1>
              <p className="ja-p">ما وصلنا تأكيد البنك إلى الآن. لا داعي للدفع مرة ثانية: إذا انسحب المبلغ، ما راح يضيع.</p>
              <p className="ja-p">إذا ما وصل التأكيد، اتصل بنا أو راسلنا على hi@fluentia.academy ونتأكد لك.</p>
              <div className="dc-actions">
                <button type="button" className="ja-btn ja-btn--primary" onClick={load}>إعادة التأكد</button>
                <a className="ja-btn" href={telHref()}>اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a>
              </div>
            </div>
          )}
          {state.phase === 'retry' && (
            <div role="alert">
              <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>ما قدرنا نؤكد دفعتك الحين</h1>
              <p className="ja-p">إذا انسحب المبلغ، ما راح يضيع. جرّب مرة ثانية، وإذا استمرت المشكلة اتصل بنا أو راسلنا على hi@fluentia.academy ونأكدها لك.</p>
              <div className="dc-actions">
                <button type="button" className="ja-btn ja-btn--primary" onClick={load}>جرّب مرة ثانية</button>
                <a className="ja-btn" href={telHref()}>اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a>
              </div>
            </div>
          )}
          {state.phase === 'bad' && (
            <div role="alert">
              <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>الرابط ما انفتح</h1>
              <p className="ja-p">ما لقينا دفعة مرتبطة بهذا الرابط. إذا دفعت فعلاً، اتصل بنا أو راسلنا على hi@fluentia.academy ونتأكد لك.</p>
              <div className="dc-actions">
                <a className="ja-btn ja-btn--primary" href={telHref()}>اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a>
                <a className="ja-btn" href="/">الصفحة الرئيسية</a>
              </div>
            </div>
          )}
          {state.phase === 'review' && (
            <div role="status">
              <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>وصلنا مبلغ أقل من السعر</h1>
              <p className="ja-p">المبلغ محفوظ، ووصل خبره للفريق للمراجعة. لا داعي للدفع مرة ثانية.</p>
              <p className="ja-p">أي سؤال: <a className="ja-link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
            </div>
          )}
          {state.phase === 'unpaid' && (
            <div role="alert">
              <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>الدفع ما اكتمل</h1>
              <p className="ja-p">ما وصلتنا دفعة على هذا الطلب إلى الآن. تقدر ترجع وتكمل الدفع.</p>
              <p className="ja-p">إذا انسحب المبلغ من بطاقتك، لا داعي للدفع مرة ثانية: اتصل بنا أو راسلنا على hi@fluentia.academy ونتأكد لك.</p>
              <div className="dc-actions">
                <a className="ja-btn ja-btn--primary" href={offerRef.current ? `/checkout/${offerRef.current.pkg}?o=${offerRef.current.o}` : `/checkout/${state.pkg && /^[a-z]+(-[a-z]+)?$/.test(state.pkg) ? state.pkg : 'asas'}`}>رجوع للدفع</a>
                <a className="ja-btn" href={telHref()}>اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a>
              </div>
            </div>
          )}
          {state.phase === 'form' && info && <RegisterForm info={info} refToken={refRef.current} heading={heading} onDone={(patch) => { setInfo((i) => ({ ...i, ...patch })); setState({ phase: 'done' }); }} />}
          {state.phase === 'done' && info && <Success info={info} heading={heading} />}
          {state.phase === 'program' && info && <AfterPay info={info} refToken={refRef.current} heading={heading} />}
        </section>
      </main>
    </div>
  );
}

function RegisterForm({ info, refToken, heading, onDone }) {
  const [name, setName] = useState(info.name || '');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState(info.age ? String(info.age) : '');
  const [goal, setGoal] = useState('');
  const [gName, setGName] = useState('');
  const [gPhone, setGPhone] = useState({ text: '', iso: HOME, ok: false, value: '' }); // the shared field reports here
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState('');
  const [bad, setBad] = useState({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const ageN = Number(stripDigits(age));
  const young = age !== '' && ageN > 0 && ageN < 12;
  const minor = needsGuardianConsent(age);
  const typeAge = (v) => {
    const next = stripDigits(v).slice(0, 2);
    setAge(next);
    if (!needsGuardianConsent(next)) setConsent(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const b = {};
    if (name.trim().split(/\s+/).filter(Boolean).length < 2 || name.trim().length < 5) b.name = 'bad_name';
    if (!EMAIL_RE.test(email.trim())) b.email = 'bad_email';
    if (!(ageN >= 5 && ageN <= 99)) b.age = 'bad_age';
    if (young && (gName.trim().length < 3 || !gPhone.ok)) b.guardian = 'guardian_required';
    if (minor && !consent) b.consent = 'minor_consent_required';
    setBad(b);
    const first = Object.keys(b)[0];
    // a number from abroad that does not read: say that, not «we need a name and a number»
    if (first) { setErr(b[first] === 'guardian_required' && gName.trim().length >= 3 && gPhone.iso !== HOME ? ERR_INTL : ERR[b[first]]); return; }
    setBusy(true); setErr('');
    const g = GOALS.find((x) => x.id === goal);
    const r = await checkoutCall({
      action: 'register', ref: refToken, name: name.trim(), email: email.trim(), age: ageN, goal: g ? g.server : null,
      guardian_name: young ? gName.trim() : null, guardian_phone: young ? gPhone.value : null,
      minor_consent: minor && consent, hp,
    });
    setBusy(false);
    if (!r || !r.ok) { setErr(ERR[r && r.error] || 'صار خلل عندنا. جرّب بعد لحظات، ودفعتك محفوظة.'); return; }
    onDone({ registered: true, name: name.trim(), age: ageN, goalLt: g ? g.lt : '' });
  };

  return (
    <form onSubmit={submit} noValidate>
      <p className="dc-ok"><span aria-hidden="true">✓</span> تم الدفع</p>
      <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>باقي خطوة وحدة عشان نجهز لك مقعدك</h1>
      <p className="ja-p">اكتب بياناتك، وفريقنا يكمل معك.</p>

      <div className="dc-fields">
        <label className="dc-label" htmlFor="dw-name">الاسم الثلاثي</label>
        <input id="dw-name" className="ja-input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={bad.name ? 'true' : undefined} />

        <label className="dc-label" htmlFor="dw-email">الإيميل</label>
        <input id="dw-email" className="ja-input" dir="ltr" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={bad.email ? 'true' : undefined} />

        <label className="dc-label" htmlFor="dw-age">العمر</label>
        <input id="dw-age" className="ja-input ja-input--num" dir="ltr" type="text" inputMode="numeric" autoComplete="off" maxLength={2} value={age} onChange={(e) => typeAge(e.target.value)} aria-invalid={bad.age ? 'true' : undefined} />

        {young && (
          <div className="dc-guard">
            <p>تحت 12 سنة؟ نحتاج بيانات ولي الأمر.</p>
            <label className="dc-label" htmlFor="dw-gname">اسم ولي الأمر</label>
            <input id="dw-gname" className="ja-input" value={gName} onChange={(e) => setGName(e.target.value)} aria-invalid={bad.guardian ? 'true' : undefined} />
            <label className="dc-label" htmlFor="dw-gphone">جوال ولي الأمر</label>
            <PhoneField id="dw-gphone" className="dc-pf" strayPlus value={gPhone.ok ? gPhone.value : gPhone.text} iso={gPhone.iso}
              invalid={!!bad.guardian} onChange={setGPhone} />
          </div>
        )}

        {minor && (
          <label className="ja-consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required aria-invalid={bad.consent && !consent ? 'true' : undefined} aria-describedby={err ? 'dw-err' : undefined} />
            <span>{CONSENT_LABEL}</span>
          </label>
        )}

        <label className="dc-label" htmlFor="dw-goal">وش هدفك من الإنجليزي؟ <span className="dc-opt">(اختياري)</span></label>
        <select id="dw-goal" className="ja-input dc-select" value={goal} onChange={(e) => setGoal(e.target.value)}>
          <option value="">اختر</option>
          {GOALS.map((g) => <option key={g.id} value={g.id}>{g.ar}</option>)}
        </select>
      </div>

      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)}
        style={{ position: 'absolute', insetInlineStart: '-9999px', width: 1, height: 1, opacity: 0 }} />
      {err && <p className="ja-err" id="dw-err" role="alert">{err}</p>}
      <button type="submit" className="ja-btn ja-btn--primary ja-btn--big dc-submit" disabled={busy}>{busy ? 'لحظات…' : 'أكّد التسجيل'}</button>
    </form>
  );
}

function Success({ info, heading }) {
  const group = info.kind === 'group';
  const goLevelTest = () => {
    writeLevelTestPrefill({ name: info.name, phone: canonicalPhone(info.phone), age: info.age || '', goal: info.goalLt || '' });
    window.location.assign('/level-test');
  };
  return (
    <div>
      <p className="dc-ok"><span aria-hidden="true">✓</span> تم التسجيل</p>
      <h1 className="dc-h1" id="dc-wh" ref={heading} tabIndex={-1}>وصلنا طلبك{info.label_ar && !/^custom_/.test(info.package || '') ? `، وباقة ${info.label_ar} لك` : ''}</h1>
      {group ? (
        <>
          <p className="dc-next">القروب يبدأ أول ما يكتمل، ونتواصل معك قبلها.</p>
          <p className="ja-p">وفي الأثناء، خذ اختبار تحديد المستوى المجاني (قرابة 15 دقيقة) عشان نحطك في القروب المناسب.</p>
          <p className="ja-p">إذا عندك أي سؤال، اتصل بنا على <a href={telHref()} style={{ whiteSpace: 'nowrap' }}><bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a> أو راسلنا على <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>
          <div className="dc-actions">
            <button type="button" className="ja-btn ja-btn--primary ja-btn--big" onClick={goLevelTest}>ابدأ اختبار تحديد المستوى</button>
            <a className="ja-btn" href="/">الصفحة الرئيسية</a>
          </div>
        </>
      ) : (
        <>
          {/* top tiers: the server's line («د. علي بيتواصل معك بنفسه خلال ساعات عشان نبني خطتك») + the one-time note */}
          <p className="dc-next">{info.success_ar || 'بنتواصل معك خلال ساعات عشان نرتب أوقات حصصك.'}</p>
          {info.one_time ? <p className="ja-p">دفعتك مرة وحدة وتغطي البرنامج كامل، وما فيه تجديد تلقائي.</p> : null}
          <p className="ja-p">أرسلنا لك التفاصيل على إيميلك. إذا عندك أي سؤال، اتصل بنا أو راسلنا على hi@fluentia.academy.</p>
          <div className="dc-actions">
            <a className="ja-btn ja-btn--primary" href={telHref()}>اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a>
            <a className="ja-btn" href="/">الصفحة الرئيسية</a>
          </div>
        </>
      )}
      {info.gross_halalas ? <p className="dc-secure" style={{ marginTop: 18 }}>المبلغ المدفوع: {sarFromHalalas(info.gross_halalas)} ر.س</p> : null}
    </div>
  );
}

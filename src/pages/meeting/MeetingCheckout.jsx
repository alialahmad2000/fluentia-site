import { useCallback, useEffect, useRef, useState } from 'react';
import { registerAttrObj } from '../../register/attrs';
import { track } from '../../lib/track';
import { telHref, CONTACT } from '../../lib/contact';
import { guestCall, loadMoyasar } from '../../lib/guestCheckout';
import { checkoutTouch } from '../../lib/siteCheckout';
import { declineReason, dropTry, keepTry, lastTry } from '../../lib/payTry';
import { MEETING_FEE_SAR } from '../../content/paidMeeting';
import PayTerms from '../../components/PayTerms';
import PhoneField from '../../register/PhoneField';
import { ERR_INTL, HOME, readPhone } from '../../register/phone-intl';

/**
 * Pay for the initial meeting by card (mada / Visa / Mastercard / Apple Pay) without an account.
 * Name + phone + email + free-text times are collected BEFORE paying; there is no slot picker (Ali sets the time).
 * After the payment Moyasar returns to /meeting?cid=…&id=…&status=… and this component verifies it server-side.
 * Flat: light-system il-* classes only (no gradients, glows or shadows).
 * Backend down (2026-12-17): `meeting_start` failing (network / no answer in 15 s) keeps everything typed and adds a primary
 * «سجّل اهتمامك» button that carries it. A verify that cannot reach the server says «ما قدرنا نتأكد», never «ما تمت» or «وصلتنا».
 * «ما انسحب منك أي مبلغ» only when the payment company says `failed`. Any other unpaid status, or no answer: a box that checks again
 * and asks for no second payment (the form is not shown under it).
 */
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;
const toWestern = (s) => String(s || '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
const ERR = {
  bad_name: 'اكتب اسمك الكامل.',
  bad_phone: 'اكتب رقم جوال سعودي صحيح، مثل 0501234567.',
  bad_email: 'اكتب إيميل صحيح، عليه نرسل لك الإيصال وموعد اللقاء.',
  times_required: 'اكتب الأوقات اللي تناسبك للقاء.',
  too_many: 'حاولت أكثر من مرة. انتظر دقائق وجرّب من جديد.',
  card_unavailable: 'الدفع بالبطاقة غير متاح الآن. اتصل بنا أو راسلنا على البريد ونرتبها.',
  network: 'الاتصال انقطع. تأكد من النت وجرّب مرة ثانية.',
};

const RECHECK_MS = [4000, 8000, 15000]; // quiet checks after a payment that is not confirmed yet

export default function MeetingCheckout() {
  const [live, setLive] = useState(false); // before React owns the page, a press would send the form the browser's way and reload it empty
  const [name, setName] = useState('');
  const [phone, setPhone] = useState({ text: '', iso: HOME, ok: false, value: '' }); // the shared field reports here
  const phoneRef = useRef(null);
  const [email, setEmail] = useState('');
  const [times, setTimes] = useState('');
  const [hp, setHp] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [bad, setBad] = useState({});
  const [co, setCo] = useState(null);
  const [result, setResult] = useState(null); // null | 'checking' | { paid } | { wait: 'pending' | 'unknown' } | { failed, why }
  const [down, setDown] = useState(false); // meeting_start could not reach the server → register button
  const holder = useRef(null);

  // What was typed before React was ready, or before a declined card (this tab only). After mount: the page is prerendered, so the
  // first render must match the HTML.
  useEffect(() => {
    const was = lastTry('meeting'), kept = (k) => (v) => v || document.getElementById(`mc-${k}`)?.value || was[k] || '';
    if (was.phone && phoneRef.current && !phoneRef.current.input.value) phoneRef.current.setValue(was.phone); // «+…» brings its country back
    setLive(true); setName(kept('name')); setEmail(kept('email')); setTimes(kept('times'));
  }, []);

  // Back from Moyasar: verify on the server (never trust the URL).
  const run = useRef(0); // only the newest check may answer
  const check = useCallback(async (quiet) => {
    const q = new URLSearchParams(window.location.search);
    const cid = q.get('cid'); const id = q.get('id');
    if (!cid || !id) return;
    const mine = ++run.current;
    if (quiet !== true) setResult('checking');
    const r = await guestCall({ action: 'verify', checkout_id: cid, id });
    if (mine !== run.current) return;
    if (r && r.ok && r.paid) { dropTry('meeting'); setResult({ paid: true }); }
    else if (r && r.ok && r.status === 'failed') setResult({ failed: true, why: declineReason(r.message) });
    // not an answer yet, or no answer from the server: never claim either way
    else setResult((was) => ({ wait: r && r.ok ? 'pending' : 'unknown', n: ((was && was.n) || 0) + 1 }));
  }, []);
  useEffect(() => { check(); return () => { run.current += 1; }; }, [check]);
  // Back from the bank the page opened at its top, and the answer stood far below: go to it, once while we check and once with the
  // first answer. Later quiet checks change the words in place and never move the person.
  const shown = useRef(0);
  useEffect(() => {
    if (!result || shown.current > 1 || (result === 'checking' && shown.current)) return;
    shown.current = result === 'checking' ? 1 : 2;
    document.getElementById('pay')?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [result]);
  useEffect(() => {
    if (!result || !result.wait || !RECHECK_MS[result.n - 1]) return undefined;
    const t = setTimeout(() => check(true), RECHECK_MS[result.n - 1]);
    return () => clearTimeout(t);
  }, [result, check]);

  useEffect(() => {
    if (!co || !holder.current) return undefined;
    let cancelled = false;
    const el = holder.current;
    loadMoyasar().then((Moyasar) => {
      if (cancelled || !el) return;
      el.innerHTML = '';
      const mount = document.createElement('div');
      el.appendChild(mount);
      Moyasar.init({
        element: mount,
        amount: co.amount_halalas,
        currency: 'SAR',
        description: co.description,
        publishable_api_key: co.publishable_key,
        callback_url: `${window.location.origin}/meeting?cid=${encodeURIComponent(co.checkout_id)}`,
        language: 'ar',
        methods: ['creditcard', 'applepay'],
        supported_networks: ['mada', 'visa', 'mastercard'],
        metadata: { guest_checkout_id: co.checkout_id, purpose: 'meeting' },
        credit_card: { save_card: false },
        apple_pay: { country: 'SA', label: 'Fluentia Academy', validate_merchant_url: 'https://api.moyasar.com/v1/applepay/initiate' },
      });
    }).catch(() => { if (!cancelled) setErr('تعذّر تحميل نموذج الدفع. تأكد من اتصالك وحدّث الصفحة.'); });
    return () => { cancelled = true; el.innerHTML = ''; };
  }, [co]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setErr('');
    // a Saudi number goes as its digits as typed, as it always did; a number from abroad goes with its «+»
    const sa = phone.iso === HOME;
    const ph = sa ? toWestern(phone.text).replace(/\D/g, '') : phone.ok ? phone.value : '';
    const b = {};
    if (name.trim().length < 3) b.name = true;
    if (sa ? !/^(?:966|0)?5\d{8}$/.test(ph) : !ph) b.phone = true;
    if (!EMAIL_RE.test(email.trim())) b.email = true;
    if (times.trim().length < 3) b.times = true;
    setBad(b);
    const first = Object.keys(b)[0];
    if (first) {
      const code = first === 'name' ? 'bad_name' : first === 'phone' ? 'bad_phone' : first === 'email' ? 'bad_email' : 'times_required';
      setErr(code === 'bad_phone' && !sa ? ERR_INTL : ERR[code]);
      return;
    }
    setBusy(true);
    keepTry('meeting', { name: name.trim(), phone: ph, email: email.trim(), times: times.trim() });
    const r = await guestCall({ action: 'meeting_start', name: name.trim(), phone: ph, email: email.trim(), note: times.trim(), hp, ...checkoutTouch() });
    setBusy(false);
    if (!r || !r.ok) {
      const e2 = r && r.error;
      track('form_error', { form_id: 'meeting', reason_code: e2 || 'network' });
      // server unreachable / unknown failure: the «سجّل اهتمامك» way forward, with what was typed
      if (!e2 || e2 === 'network' || !ERR[e2] || e2 === 'card_unavailable') setDown(true);
      setErr(e2 === 'network' || !e2 ? 'الدفع من الصفحة متوقف مؤقتاً. راسلنا ونرسل لك رابط الدفع مباشرة.' : (e2 === 'bad_phone' && readPhone(ph).iso !== HOME && ERR_INTL) || ERR[e2] || 'ما قدرنا نبدأ الدفع. جرّب مرة ثانية أو اتصل بنا أو راسلنا على البريد.');
      return;
    }
    track('form_submit', { form_id: 'meeting' });
    setDown(false);
    // a new try: the words and the address of the last one must not come back with a reload or the back button
    setResult(null);
    if (/[?&]cid=/.test(window.location.search)) window.history.replaceState(window.history.state, '', window.location.pathname);
    setCo(r);
  };

  const regBook = registerAttrObj({ pkg: 'unsure', goal: 'other', from: 'meeting_fallback', detail: [name.trim() && `الاسم: ${name.trim()}`, times.trim() && `الأوقات: ${times.trim()}`].filter(Boolean).join(' | ').slice(0, 280) });
  const telProps = { href: telHref() };
  if (result === 'checking') {
    return <section className="sx-box sx-box--white" id="pay" aria-live="polite"><h2 className="sx-h2">نتأكد من دفعتك</h2><p>لحظات…</p></section>;
  }
  if (result && result.paid) {
    return (
      <section className="sx-box sx-box--white" id="pay" data-testid="meeting-paid">
        <h2 className="sx-h2">وصلتنا دفعتك، شكراً لك</h2>
        <p>أرسلنا لك الإيصال على إيميلك. نراجع الأوقات اللي كتبتها، ونرسل لك موعد اللقاء مع د. علي على الإيميل قريباً.</p>
        <p>تُخصم رسوم اللقاء المبدئي من أول شهر عند اشتراكك.</p>
      </section>
    );
  }
  if (result && result.wait) {
    return (
      <section className="sx-box sx-box--white" id="pay" data-testid="meeting-wait" aria-live="polite">
        <h2 className="sx-h2">نتأكد من عملية الدفع</h2>
        <p>{result.wait === 'pending' ? 'ما وصلنا تأكيد البنك إلى الآن.' : 'ما قدرنا نتأكد من دفعتك الحين.'} لا داعي للدفع مرة ثانية: إذا انسحب المبلغ، ما راح يضيع.</p>
        <p>إذا ما وصل التأكيد، اتصل بنا أو راسلنا على {CONTACT.email} ونتأكد لك.</p>
        <button type="button" className="il-btn il-btn--primary" onClick={check}>إعادة التأكد</button>
        <a className="il-btn il-btn--secondary" {...telProps}>اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a>
      </section>
    );
  }
  return (
    <section className="sx-box sx-box--white" id="pay" aria-labelledby="jx-pay-h">
      <h2 className="sx-h2" id="jx-pay-h">اطلب لقاءك المبدئي</h2>
      {result && result.failed && (
        <p className="sx-warn" role="alert">ما تمت عملية الدفع، وما انسحب منك أي مبلغ. {result.why ? `${result.why} ` : ''}تقدر تعيد المحاولة أو تستخدم بطاقة ثانية. <a {...telProps}>اتصل بنا أو راسلنا على البريد</a> إذا تحتاج مساعدة.</p>
      )}
      {!co ? (
        <form data-form="meeting" className="sx-form" onSubmit={submit} noValidate style={{ width: '100%' }}>
          <p>اكتب بياناتك ثم ادفع رسوم اللقاء بمدى أو Apple Pay أو البطاقة. بعد الدفع نراجع طلبك ويرسل لك د. علي الموعد.</p>
          <label className="sx-label sx-label--bare" htmlFor="mc-name">الاسم</label>
          <input id="mc-name" className="sx-input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={bad.name ? 'true' : undefined} />
          <label className="sx-label sx-label--bare" htmlFor="mc-phone">رقم الجوال</label>
          <PhoneField id="mc-phone" className="dc-pf" strayPlus keepHome apiRef={phoneRef} value={phone.text} iso={phone.iso}
            invalid={!!bad.phone} onChange={setPhone} />
          <label className="sx-label sx-label--bare" htmlFor="mc-email">الإيميل</label>
          <input id="mc-email" className="sx-input" dir="ltr" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={bad.email ? 'true' : undefined} />
          <label className="sx-label sx-label--bare" htmlFor="mc-times">الأوقات اللي تناسبك للقاء</label>
          <textarea id="mc-times" className="sx-input" rows={3} placeholder="مثال: الأحد والثلاثاء بعد العصر" value={times} onChange={(e) => setTimes(e.target.value)} aria-invalid={bad.times ? 'true' : undefined} />
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={{ position: 'absolute', insetInlineStart: '-9999px', width: 1, height: 1, opacity: 0 }} />
          {err && <p className="sx-warn" role="alert">{err}</p>}
          {down && (
            <a className="il-btn il-btn--primary" {...regBook} data-testid="meeting-register">سجّل اهتمامك</a>
          )}
          <button type={live ? 'submit' : 'button'} className={`il-btn il-btn--${down ? 'secondary' : 'primary'}`} disabled={busy}>{busy ? 'لحظات…' : down ? 'إعادة المحاولة' : `ادفع ${MEETING_FEE_SAR} ريال`}</button>
          <PayTerms />
          <small>مدى أو Apple Pay أو البطاقة (فيزا، ماستركارد) عبر صفحة مُيسّر الآمنة. بيانات بطاقتك ما تمر علينا ولا نحفظها.</small>
        </form>
      ) : (
        <div style={{ width: '100%' }}>
          <p>المبلغ: <strong>{co.amount_halalas / 100}</strong> ريال.</p>
          {err && <p className="sx-warn" role="alert">{err}</p>}
          <div ref={holder} className="sx-moy" dir="ltr" lang="ar" />
          <PayTerms />
        </div>
      )}
    </section>
  );
}

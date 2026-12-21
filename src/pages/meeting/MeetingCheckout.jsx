import { useEffect, useRef, useState } from 'react';
import { guestCall, loadMoyasar } from '../../lib/guestCheckout';
import { MEETING_FEE_SAR } from '../../content/paidMeeting';
import PayTerms from '../../components/PayTerms';

/**
 * Pay for the initial meeting by card (mada / Visa / Mastercard / Apple Pay) without an account.
 * Name + phone + email + free-text times are collected BEFORE paying; there is no slot picker (Ali sets the time).
 * After the payment Moyasar returns to /meeting?cid=…&id=…&status=… and this component verifies it server-side.
 * Flat: light-system il-* classes only (no gradients, glows or shadows).
 * Backend down (2026-12-17): `meeting_start` failing (network / no answer in 15 s) keeps everything typed and adds a primary
 * WhatsApp button that carries it. A verify that cannot reach the server says «ما قدرنا نتأكد», never «ما تمت» or «وصلتنا».
 */
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;
const toWestern = (s) => String(s || '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
const ERR = {
  bad_name: 'اكتب اسمك الكامل.',
  bad_phone: 'اكتب رقم جوال سعودي صحيح، مثل 0501234567.',
  bad_email: 'اكتب إيميل صحيح، عليه نرسل لك الإيصال وموعد اللقاء.',
  times_required: 'اكتب الأوقات اللي تناسبك للقاء.',
  too_many: 'حاولت أكثر من مرة. انتظر دقائق وجرّب من جديد.',
  card_unavailable: 'الدفع بالبطاقة غير متاح الآن. راسلنا على واتساب ونرتبها.',
  network: 'الاتصال انقطع. تأكد من النت وجرّب مرة ثانية.',
};
const WA = '966558669974';

export default function MeetingCheckout() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [times, setTimes] = useState('');
  const [hp, setHp] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [bad, setBad] = useState({});
  const [co, setCo] = useState(null);
  const [result, setResult] = useState(null); // null | 'checking' | { paid, unknown?, message }
  const [down, setDown] = useState(false); // meeting_start could not reach the server → WhatsApp button
  const holder = useRef(null);

  // Back from Moyasar: verify on the server (never trust the URL).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const cid = q.get('cid'); const id = q.get('id');
    if (!cid || !id) return undefined;
    let off = false;
    setResult('checking');
    guestCall({ action: 'verify', checkout_id: cid, id }).then((r) => {
      if (off) return;
      // no answer from the server ≠ not paid: say we could not check, never claim either way
      if (!r || !r.ok) { setResult({ paid: false, unknown: true, message: '' }); return; }
      setResult({ paid: !!r.paid, message: r.message || q.get('message') || '' });
    });
    return () => { off = true; };
  }, []);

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
    const ph = toWestern(phone).replace(/\D/g, '');
    const b = {};
    if (name.trim().length < 3) b.name = true;
    if (!/^(?:966|0)?5\d{8}$/.test(ph)) b.phone = true;
    if (!EMAIL_RE.test(email.trim())) b.email = true;
    if (times.trim().length < 3) b.times = true;
    setBad(b);
    const first = Object.keys(b)[0];
    if (first) { setErr(ERR[`${first === 'name' ? 'bad_name' : first === 'phone' ? 'bad_phone' : first === 'email' ? 'bad_email' : 'times_required'}`]); return; }
    setBusy(true);
    const r = await guestCall({ action: 'meeting_start', name: name.trim(), phone: ph, email: email.trim(), note: times.trim(), hp });
    setBusy(false);
    if (!r || !r.ok) {
      const e2 = r && r.error;
      // server unreachable / unknown failure: the WhatsApp way forward, with what was typed
      if (!e2 || e2 === 'network' || !ERR[e2] || e2 === 'card_unavailable') setDown(true);
      setErr(e2 === 'network' || !e2 ? 'الدفع من الصفحة متوقف مؤقتاً. راسلنا ونرسل لك رابط الدفع مباشرة.' : ERR[e2] || 'ما قدرنا نبدأ الدفع. جرّب مرة ثانية أو راسلنا على واتساب.');
      return;
    }
    setDown(false);
    setCo(r);
  };

  const wa = `https://wa.me/${WA}?text=${encodeURIComponent('مرحباً، واجهت مشكلة في دفع رسوم اللقاء المبدئي')}`;
  const waBook = `https://wa.me/${WA}?text=${encodeURIComponent([
    `السلام عليكم، أبي أحجز اللقاء المبدئي (${MEETING_FEE_SAR} ريال). أرسلوا لي رابط الدفع.`,
    name.trim() && `الاسم: ${name.trim()}`,
    email.trim() && `الإيميل: ${email.trim()}`,
    times.trim() && `الأوقات اللي تناسبني: ${times.trim()}`,
  ].filter(Boolean).join('\n'))}`;
  const waCheck = `https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، دفعت رسوم اللقاء المبدئي وأبي أتأكد إن الدفعة وصلت.')}`;
  if (result === 'checking') {
    return <section className="sx-box sx-box--white" id="pay" aria-live="polite"><h2 className="sx-h2">نتأكد من دفعتك</h2><p>لحظات…</p></section>;
  }
  if (result && result.paid) {
    return (
      <section className="sx-box sx-box--white" id="pay" data-testid="meeting-paid">
        <h2 className="sx-h2">وصلتنا دفعتك، شكراً لك</h2>
        <p>أرسلنا لك الإيصال على إيميلك. نراجع الأوقات اللي كتبتها، ونرسل لك موعد اللقاء مع د. علي على الإيميل والواتساب قريباً.</p>
        <p>تُخصم رسوم اللقاء المبدئي من أول شهر عند اشتراكك.</p>
      </section>
    );
  }
  return (
    <section className="sx-box sx-box--white" id="pay" aria-labelledby="jx-pay-h">
      <h2 className="sx-h2" id="jx-pay-h">اطلب لقاءك المبدئي</h2>
      {result && result.unknown && (
        <p className="sx-warn" role="alert">ما قدرنا نتأكد من دفعتك الحين. <a href={waCheck} target="_blank" rel="noopener noreferrer">راسلنا على واتساب</a> ونتأكد لك منها.</p>
      )}
      {result && !result.paid && !result.unknown && (
        <p className="sx-warn" role="alert">{result.message ? `ما تمت عملية الدفع: ${result.message}` : 'ما تمت عملية الدفع، وما انسحب منك أي مبلغ.'} <a href={wa} target="_blank" rel="noopener noreferrer">راسلنا على واتساب</a> إذا تحتاج مساعدة.</p>
      )}
      {!co ? (
        <form className="sx-form" onSubmit={submit} noValidate style={{ width: '100%' }}>
          <p>اكتب بياناتك ثم ادفع رسوم اللقاء بمدى أو Apple Pay أو البطاقة. بعد الدفع نراجع طلبك ويرسل لك د. علي الموعد.</p>
          <label className="sx-label sx-label--bare" htmlFor="mc-name">الاسم</label>
          <input id="mc-name" className="sx-input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={bad.name ? 'true' : undefined} />
          <label className="sx-label sx-label--bare" htmlFor="mc-phone">جوال الواتساب</label>
          <input id="mc-phone" className="sx-input" dir="ltr" inputMode="tel" autoComplete="tel" placeholder="05XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={bad.phone ? 'true' : undefined} />
          <label className="sx-label sx-label--bare" htmlFor="mc-email">الإيميل</label>
          <input id="mc-email" className="sx-input" dir="ltr" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={bad.email ? 'true' : undefined} />
          <label className="sx-label sx-label--bare" htmlFor="mc-times">الأوقات اللي تناسبك للقاء</label>
          <textarea id="mc-times" className="sx-input" rows={3} placeholder="مثال: الأحد والثلاثاء بعد العصر" value={times} onChange={(e) => setTimes(e.target.value)} aria-invalid={bad.times ? 'true' : undefined} />
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={{ position: 'absolute', insetInlineStart: '-9999px', width: 1, height: 1, opacity: 0 }} />
          {err && <p className="sx-warn" role="alert">{err}</p>}
          {down && (
            <a className="il-btn il-btn--primary" href={waBook} target="_blank" rel="noopener noreferrer" data-testid="meeting-wa">كمّل حجزك على واتساب</a>
          )}
          <button type="submit" className={`il-btn il-btn--${down ? 'secondary' : 'primary'}`} disabled={busy}>{busy ? 'لحظات…' : down ? 'إعادة المحاولة' : `ادفع ${MEETING_FEE_SAR} ريال`}</button>
          <PayTerms />
          <small>مدى أو Apple Pay أو البطاقة (فيزا، ماستركارد) عبر صفحة مُيسّر الآمنة. بيانات بطاقتك ما تمر علينا ولا نحفظها.</small>
        </form>
      ) : (
        <div style={{ width: '100%' }}>
          <p>المبلغ: <strong>{co.amount_halalas / 100}</strong> ريال.</p>
          {err && <p className="sx-warn" role="alert">{err}</p>}
          <div ref={holder} dir="ltr" lang="ar" style={{ background: '#fff', borderRadius: 12, padding: 12 }} />
          <PayTerms />
        </div>
      )}
    </section>
  );
}

import { useRef, useState } from 'react';
import { checkoutCall, checkoutSrc, checkoutTouch } from '../../lib/siteCheckout';
import PhoneField from '../../register/PhoneField';
import { ERR_INTL, HOME } from '../../register/phone-intl';
import './checkout.css';

/**
 * «احجز أولويتك للفترة الجاية» — shown when a top tier's seat is taken (admin set seats to 0).
 * Posts edge `site-checkout` action `priority` → CRM lead with package_interest = the package code + a high-priority alert to Ali.
 * Name, phone, one line about the goal. Honeypot `hp`. Rate-limited on the server.
 */
const ERR = {
  bad_name: 'اكتب اسمك.',
  bad_phone: 'اكتب رقم جوال سعودي صحيح، مثل 0501234567.',
  too_many: 'وصلنا طلبك قبل. بنتواصل معك أول ما يفضى مقعد.',
  bad_package: 'صار خلل في الصفحة. حدّثها وجرّب مرة ثانية.',
  network: 'الاتصال انقطع. تأكد من النت وجرّب مرة ثانية.',
};

export default function PriorityForm({ slug, label, src, id }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState({ text: '', iso: HOME, ok: false, value: '' }); // the shared field reports here
  const typed = useRef(phone);
  const [goal, setGoal] = useState('');
  const [hp, setHp] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const fid = id || `priority-${slug}`;
  const badPhone = () => (typed.current.iso === HOME ? ERR.bad_phone : ERR_INTL);
  const onPhone = (s) => {
    const same = s.text === typed.current.text && s.iso === typed.current.iso;
    typed.current = s;
    setPhone(s);
    if (!same) setErr('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (name.trim().length < 2) { setErr(ERR.bad_name); return; }
    const ph = phone.ok ? phone.value : '';
    if (!ph) { setErr(badPhone()); return; }
    setBusy(true); setErr('');
    const r = await checkoutCall({
      action: 'priority', package: slug, name: name.trim(), phone: ph, goal: goal.trim(), hp,
      src: checkoutSrc({ page: src || `priority_${slug}` }), ...checkoutTouch(),
    });
    setBusy(false);
    if (r && r.ok) { setDone(true); return; }
    if (r && r.error === 'too_many') { setDone(true); return; }
    setErr((r && r.error === 'bad_phone' && badPhone()) || ERR[r && r.error] || 'ما وصل طلبك. جرّب مرة ثانية أو سجّل اهتمامك من الباقات.');
  };

  if (done) {
    return (
      <div className="dcp dcp--done" id={fid} role="status" aria-live="polite">
        <p className="dcp-h">وصلنا طلبك</p>
        <p className="dcp-p">أول ما يفضى مقعد في {label} نتواصل معك قبل أي أحد.</p>
      </div>
    );
  }

  return (
    <form className="dcp" id={fid} onSubmit={submit} noValidate aria-labelledby={`${fid}-h`}>
      <p className="dcp-h" id={`${fid}-h`}>احجز أولويتك للفترة الجاية</p>
      <p className="dcp-p">المقعد هالفترة محجوز. اترك اسمك ورقمك، وأول ما يفضى مقعد نتواصل معك قبل أي أحد.</p>
      <label className="dc-label" htmlFor={`${fid}-name`}>الاسم</label>
      <input id={`${fid}-name`} className="ja-input" autoComplete="name" maxLength={120} value={name}
        onChange={(e) => { setName(e.target.value); setErr(''); }} />
      <label className="dc-label" htmlFor={`${fid}-phone`}>رقم الجوال</label>
      <PhoneField id={`${fid}-phone`} className="dc-pf" strayPlus value={phone.ok ? phone.value : phone.text} iso={phone.iso}
        invalid={!!err && !phone.ok && name.trim().length >= 2} onChange={onPhone} />
      <label className="dc-label" htmlFor={`${fid}-goal`}>وش هدفك؟ <span className="dc-opt">(سطر واحد، اختياري)</span></label>
      <input id={`${fid}-goal`} className="ja-input" maxLength={200} value={goal} placeholder="مثال: اجتماعاتي في الشغل"
        onChange={(e) => setGoal(e.target.value)} />
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)}
        style={{ position: 'absolute', insetInlineStart: '-9999px', width: 1, height: 1, opacity: 0 }} />
      {err && <p className="ja-err" role="alert">{err}</p>}
      <button type="submit" className="ja-btn ja-btn--primary ja-btn--big dc-submit" disabled={busy}>{busy ? 'لحظات…' : 'احجز أولويتي'}</button>
    </form>
  );
}

import { useEffect, useRef, useState } from 'react';
import { call, putSigned } from './api';
import PayTerms from '../../components/PayTerms';

import { portalResumeHref, withTouch } from '../../lib/portal';
/**
 * What the applicant sees once the questions are done — one screen per
 * view.status (CONTRACT §1/§2). Every amount comes from the view the edge
 * function returns (price_sar / payment.amount_sar); nothing here knows a price.
 */
const WA = '966558669974';
const TZ = 'Asia/Riyadh';
const LOCALE = 'ar-SA-u-ca-gregory-nu-latn';
const WINDOWS = { morning: 'فترة الصباح', afternoon: 'فترة العصر', evening: 'فترة المساء', night: 'فترة الليل', flexible: 'أي وقت يناسبك' };
/** Each referred friend who pays moves you up this many places (join_config.referral_places, D11). */
const REFERRAL_PLACES = 3;
const RECEIPT_MAX = 10 * 1024 * 1024;

function fmtDate(iso, withTime = false) {
  if (!iso) return '';
  const d = new Date(String(iso).length === 10 ? `${iso}T12:00:00+03:00` : iso);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(LOCALE, {
      timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
    }).format(d);
  } catch { return d.toISOString().slice(0, 10); }
}
const money = (n) => (n == null || n === '' ? '' : `${Number(n).toLocaleString('en-US')} ريال`);
const windowLabel = (w) => WINDOWS[w] || 'أي وقت يناسبك';

/** The real hold / claim expiry, stated once. No ticking clock: the spec rules out timers (D62). */
function Expiry({ until, label }) {
  const when = fmtDate(until, true);
  if (!when) return null;
  return (
    <p className="ja-expiry">
      <span className="ja-expiry-label">{label}</span>
      <strong>{when}</strong>
      <span className="ja-expiry-tz">بتوقيت الرياض</span>
    </p>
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

function Facts({ rows }) {
  const list = rows.filter((r) => r && r[1]);
  if (!list.length) return null;
  return (
    <dl className="ja-facts">
      {list.map(([k, v]) => (
        <div key={k} className="ja-fact"><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}

/* ── payment: transfer (bank + receipt) or Moyasar (redirect) ─────────────── */
function PayBox({ view, token, onView, amount, female, afterPaid }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [bank, setBank] = useState(view.bank || null);
  const fileRef = useRef(null);
  const pay = view.payment || null;
  const method = view.pay_method || (pay && pay.method) || 'transfer';
  const x = (m, f) => (female ? f : m);

  if (pay && pay.status === 'uploaded') {
    return <p className="ja-note">وصلنا الإيصال، ونراجعه خلال ساعات العمل.</p>;
  }

  const openPayment = async () => {
    const r = await call('pay', { token });
    if (!r.ok) { setErr(r.message_ar || `ما قدرنا نفتح الدفع الآن. ${x('جرّب', 'جرّبي')} بعد شوي.`); return null; }
    if (r.view) onView(r.view);
    if (r.payment && r.payment.bank) setBank(r.payment.bank);
    return r.payment || null;
  };

  const moyasar = async () => {
    setBusy(true); setErr('');
    const p = await openPayment();
    if (p && p.pay_url) { window.location.assign(p.pay_url); return; }
    if (p && !p.pay_url) setErr(`رابط الدفع ما جهز. ${x('جرّب بعد دقيقة، أو كلمنا', 'جرّبي بعد دقيقة، أو كلمينا')} على واتساب.`);
    setBusy(false);
  };

  const upload = async (file) => {
    setErr('');
    if (!file) return;
    if (!/^image\/|^application\/pdf$/.test(file.type || '')) { setErr(`${x('أرسل', 'أرسلي')} صورة الإيصال أو ملف PDF.`); return; }
    if (file.size > RECEIPT_MAX) { setErr(`الملف أكبر من 10 ميغا. ${x('أرسل', 'أرسلي')} صورة أصغر، لقطة الشاشة تكفي.`); return; }
    setBusy(true);
    try {
      if (!pay || !['pending', 'rejected'].includes(pay.status)) {
        const p = await openPayment();
        if (!p) return;
      }
      const u = await call('receipt_url', { token, mime: file.type, size: file.size });
      if (!u.ok || !u.upload_url) { setErr(u.message_ar || `ما قدرنا نجهّز الرفع. ${x('جرّب', 'جرّبي')} مرة ثانية.`); return; }
      const ok = await putSigned(u.upload_url, file, file.type);
      if (!ok) { setErr(`ما اكتمل رفع الملف. ${x('تأكد من الاتصال وجرّب', 'تأكدي من الاتصال وجرّبي')} مرة ثانية.`); return; }
      const d = await call('receipt_done', { token, path: u.path });
      if (!d.ok) { setErr(d.message_ar || `رفعنا الملف لكن ما تأكد الاستلام. ${x('كلمنا', 'كلمينا')} على واتساب ونرتبها.`); return; }
      if (d.view) onView(d.view);
      if (afterPaid) afterPaid();
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  if (method === 'moyasar') {
    return (
      <div className="ja-pay">
        <button type="button" className="ja-btn ja-btn--primary ja-btn--wide" onClick={moyasar} disabled={busy}>
          {busy ? 'نجهّز صفحة الدفع…' : `${x('ادفع', 'ادفعي')} ${money(amount)}`}
        </button>
        <PayTerms />
        <p className="ja-hint">الدفع عبر صفحة آمنة من مُيسّر: مدى، فيزا، ماستركارد، Apple Pay.</p>
        {err && <p className="ja-err" role="alert">{err}</p>}
      </div>
    );
  }

  const b = bank || {};
  return (
    <div className="ja-pay">
      <p className="ja-pay-lead">التحويل البنكي بنفس المبلغ: {female ? 'حوّلي' : 'حوّل'} {money(amount)} على الحساب التالي، {female ? 'وارفعي' : 'وارفع'} صورة الإيصال هنا.</p>
      {(b.iban || b.bank_name || b.account_name) ? (
        <div className="ja-bank">
          {b.account_name && <CopyRow label="اسم الحساب" value={b.account_name} ltr={false} />}
          {b.bank_name && <CopyRow label="البنك" value={b.bank_name} ltr={false} />}
          {b.iban && <CopyRow label="الآيبان" value={b.iban} />}
          {amount != null && <CopyRow label="المبلغ" value={String(amount)} />}
        </div>
      ) : (
        <button type="button" className="ja-btn ja-btn--ghost" onClick={async () => { setBusy(true); await openPayment(); setBusy(false); }} disabled={busy}>
          {busy ? 'لحظة…' : 'أظهر بيانات التحويل'}
        </button>
      )}
      <label className={`ja-btn ja-btn--primary ja-btn--wide ja-upload${busy ? ' is-busy' : ''}`}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,application/pdf"
          className="ja-sr"
          onChange={(e) => upload(e.target.files && e.target.files[0])}
          disabled={busy}
        />
        {busy ? 'نرفع الإيصال…' : x('ارفع صورة الإيصال', 'ارفعي صورة الإيصال')}
      </label>
      <PayTerms />
      {pay && pay.status === 'rejected' && <p className="ja-note">الإيصال السابق ما تطابق مع التحويل. {x('ارفع الإيصال الصحيح أو كلمنا.', 'ارفعي الإيصال الصحيح أو كلمينا.')}</p>}
      {err && <p className="ja-err" role="alert">{err}</p>}
    </div>
  );
}

/* ── referral share ───────────────────────────────────────────────────────── */
function Referral({ link, female, queued, gained = 0 }) {
  const x = (m, f) => (female ? f : m);
  const [done, setDone] = useState(false);
  if (!link) return null;
  const share = async () => {
    const text = 'أنا قدّمت على قائمة انتظار أكاديمية طلاقة. هذا رابط التقديم:';
    if (navigator.share) {
      try { await navigator.share({ title: 'أكاديمية طلاقة', text, url: link }); return; } catch { /* cancelled */ }
    }
    if (await copyText(link)) { setDone(true); setTimeout(() => setDone(false), 1800); }
  };
  return (
    <div className="ja-ref">
      <h3 className="ja-h3">رابط الدعوة حقك</h3>
      <p className="ja-p">
        {queued
          ? `كل صديق يقدّم من رابطك ويدفع اشتراكه، ${female ? 'تتقدمين' : 'تتقدم'} ${REFERRAL_PLACES} مراكز في القائمة.`
          : `${female ? 'شاركيه' : 'شاركه'} مع أي أحد يبي يتعلم معنا، ويوصله للتقديم مباشرة. ولو ${female ? 'رجعتِ' : 'رجعت'} للقائمة، كل صديق يقدّم منه ويدفع يقدّمك ${REFERRAL_PLACES} مراكز.`}
        {gained > 0 ? ` ${female ? 'تقدّمتِ' : 'تقدّمت'} لين الآن ${gained} مراكز بفضل دعواتك.` : ''}
      </p>
      <div className="ja-ref-row">
        <span className="ja-ref-link" dir="ltr">{link.replace(/^https?:\/\//, '')}</span>
        <button type="button" className="ja-btn ja-btn--small" onClick={share}>{done ? 'تم النسخ' : x('شارك الرابط', 'شاركي الرابط')}</button>
      </div>
    </div>
  );
}

function Finish({ view, female, onNew }) {
  const msg = `مرحباً، عندي سؤال عن طلب الانضمام رقم ${view.ref || ''}`;
  return (
    <div className="ja-finish">
      <div className="ja-finish-ref">
        <span>رقم طلبك</span>
        <strong dir="ltr">{view.ref}</strong>
      </div>
      {/* On every outcome (D63). The places only move while you are in the queue. */}
      <Referral
        link={view.referral_link}
        female={female}
        queued={view.status === 'waitlisted'}
        gained={Number(view.waitlist && view.waitlist.referral_bonus) || 0}
      />
      <div className="ja-finish-links">
        <a className="ja-btn ja-btn--ghost" href={`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">
          {female ? 'تحتاجين مساعدة؟ كلمينا على واتساب' : 'تحتاج مساعدة؟ كلمنا على واتساب'}
        </a>
        <button type="button" className="ja-link" onClick={onNew}>{female ? 'قدّمي' : 'قدّم'} طلب لشخص ثاني</button>
      </div>
    </div>
  );
}

/* ── one block per status ─────────────────────────────────────────────────── */
export default function Outcome({ view, token, onView, onNew }) {
  const answers = view.answers || {};
  // A parent applying for a child (who=child on join-apply): speak to the parent, name the child (D66).
  const forChild = answers.who === 'child' || answers.applicant === 'parent';
  const childFemale = view.gender === 'female' || view.gender === 'f';
  const female = forChild ? false : childFemale;
  const g = view.group || {};
  const w = view.waitlist || {};
  const pay = view.payment || {};
  const level = view.level_label || view.cefr || '';
  const name = (view.name || '').trim().split(/\s+/)[0] || '';
  const hi = name ? `${name}، ` : '';
  const isP = view.lane === 'P';
  const amount = pay.amount_sar != null ? pay.amount_sar : view.price_sar;
  const x = (m, f) => (female ? f : m);
  const talk = x('كلمنا', 'كلمينا');
  // Lane P lives on its own page from the fee onwards: /join/meeting/:token (paid initial meeting, D98).
  const meetingPage = isP && token && ['fee_pending', 'not_serious', 'payment_review', 'paid', 'meeting_pending', 'meeting_scheduled'].includes(view.status);
  useEffect(() => {
    if (meetingPage) window.location.replace(`/join/meeting/${encodeURIComponent(token)}`);
  }, [meetingPage, token]);

  // Final CTA of /start: the portal picks the application up by its token (switch OFF = null = nothing shown).
  const portalHref = ['seat_held', 'claim_offered', 'claim_expired', 'fee_pending', 'not_serious', 'payment_review', 'paid', 'meeting_pending', 'meeting_scheduled', 'enrolled', 'not_fit', 'cancelled'].includes(view.status) ? null : withTouch(portalResumeHref(token));
  let title = '';
  let lead = '';
  let body = null;
  let tone = 'calm';

  switch (view.status) {
    case 'seat_held':
    case 'claim_offered': {
      tone = 'go';
      title = view.status === 'seat_held' ? `${hi}حجزنا لك مقعد` : `${hi}فيه مقعد ينتظرك`;
      lead = view.status === 'seat_held'
        ? `المقعد محجوز باسمك لين ${fmtDate(view.hold_expires_at, true)}. ${female ? 'أكملي' : 'أكمل'} الدفع قبلها ويصير المقعد لك.`
        : `انفتح مقعد في قروب يناسب مستواك ووقتك. عندك 48 ساعة ${female ? 'تأكدين' : 'تأكد'} فيها، وبعدها يروح للي بعدك في القائمة.`;
      body = (
        <>
          <Expiry until={view.hold_expires_at} label={view.status === 'seat_held' ? 'المقعد محجوز لك لين' : 'المهلة تنتهي'} />
          <Facts rows={[
            ['المستوى', level],
            ['بداية القروب', fmtDate(g.start_date)],
            ['الوقت', g.schedule || windowLabel(g.time_window)],
            ['المدرب', g.trainer_first_name],
            ['الباقة', view.package_name],
            ['المبلغ', money(view.price_sar)],
          ]} />
          <PayBox view={view} token={token} onView={onView} amount={view.price_sar} female={female} />
        </>
      );
      break;
    }
    case 'waitlisted': {
      title = forChild && name
        ? `${name} في قائمة الانتظار`
        : `${hi}${female ? 'أنتِ' : 'أنت'} في قائمة الانتظار`;
      lead = forChild
        ? `ما فيه قروب مفتوح الآن يناسب ${childFemale ? 'مستواها ووقتها، فحفظنا مكانها' : 'مستواه ووقته، فحفظنا مكانه'} بالترتيب.`
        : 'ما فيه قروب مفتوح الآن يناسب مستواك ووقتك، فحفظنا مكانك بالترتيب.';
      body = (
        <>
          <div className="ja-pos" aria-label={`رقمك في القائمة ${w.position} من ${w.total}`}>
            <span className="ja-pos-label">رقمك في القائمة</span>
            <span className="ja-pos-num"><strong>{w.position ?? '—'}</strong><span> من {w.total ?? '—'}</span></span>
            {w.referral_bonus ? <span className="ja-pos-bonus">{x('تقدّمت', 'تقدّمتِ')} {w.referral_bonus} مراكز بالدعوات</span> : null}
          </div>
          <Facts rows={[
            ['المستوى', level],
            ['الوقت المفضل', windowLabel(w.time_window)],
            ['في القائمة من', fmtDate(w.since)],
          ]} />
          <h3 className="ja-h3">وش يصير بعدين؟</h3>
          <ol className="ja-steps">
            <li>أول ما ينفتح مقعد في قروب يناسبك، يوصلك منّا واتساب فيه رابط طلبك.</li>
            <li>عندك 48 ساعة {x('تأكد المقعد وتدفع', 'تأكدين المقعد وتدفعين')}. وإذا ما تأكد، يروح للي بعدك.</li>
            <li>الترتيب حقيقي وبالدور: الطلب الأقدم أولاً، والشي الوحيد اللي يقدّمك هو رابط الدعوة تحت.</li>
          </ol>
        </>
      );
      break;
    }
    case 'claim_expired':
      title = 'انتهت مهلة المقعد';
      lead = `مرّت الـ 48 ساعة وراح المقعد للي بعدك. طلبك محفوظ، وإذا ${x('تبي ترجع', 'تبين ترجعين')} للقائمة ${talk} على واتساب ونرتبها.`;
      break;
    case 'fee_pending': {
      tone = 'go';
      title = `${hi}الخطوة الجاية: اللقاء المبدئي مع د. علي`;
      lead = `لقاء أونلاين 15 – 20 دقيقة يسمع فيه إنجليزيك ويقترح عليك الخطة. رسوم تأكيد الجدية ${money(amount)}، وتُخصم من أول شهر عند اشتراكك.`;
      body = (
        <>
          <Facts rows={[['المستوى', level], ['النوع', 'تدريب فردي'], ['رسوم تأكيد الجدية', money(amount)]]} />
          <PayBox view={view} token={token} onView={onView} amount={amount} female={female} />
        </>
      );
      break;
    }
    case 'not_serious':
      title = 'طلبك محفوظ';
      lead = `ما اكتمل دفع رسوم اللقاء، فوقّفنا الطلب مؤقتاً. متى ما ناسبك ${x('تكمل', 'تكملين')}، ${talk} على واتساب ونكمل من نفس المكان.`;
      break;
    case 'payment_review':
      title = 'وصلنا الإيصال';
      lead = 'نراجع التحويل ونأكده لك على واتساب، عادةً في نفس اليوم خلال ساعات العمل.';
      body = <Facts rows={[['المبلغ', money(amount)], ['المستوى', level], ['بداية القروب', !isP && fmtDate(g.start_date)]]} />;
      break;
    case 'paid':
      tone = 'go';
      title = 'تم الدفع، شكراً لك';
      lead = isP
        ? 'وصلنا، نحدد لك موعد اللقاء المبدئي ونرسله لك على الإيميل والواتساب.'
        : 'مقعدك مؤكد. قبل بداية القروب يوصلك واتساب فيه بيانات الدخول للمنصة.';
      body = !isP ? <Facts rows={[['بداية القروب', fmtDate(g.start_date)], ['الوقت', g.schedule || windowLabel(g.time_window)], ['المدرب', g.trainer_first_name]]} /> : null;
      break;
    case 'meeting_pending':
      title = 'وصلنا، بنتواصل معك لتحديد الموعد';
      lead = 'نحدد لك موعد اللقاء المبدئي ونرسله لك على الإيميل والواتساب.';
      break;
    case 'meeting_scheduled':
      tone = 'go';
      title = 'موعد لقائك المبدئي';
      lead = view.meeting && view.meeting.at
        ? `${fmtDate(view.meeting.at, true)} بتوقيت الرياض. يوصلك رابط اللقاء على واتساب قبلها.`
        : 'حددنا الموعد، وتفاصيله وصلتك على واتساب.';
      break;
    case 'enrolled':
      tone = 'go';
      title = `${hi}أهلاً فيك في طلاقة`;
      lead = `حسابك جاهز. بيانات الدخول وصلتك على واتساب، وإذا ما وصلت ${talk}.`;
      break;
    case 'not_fit': {
      title = 'شكراً لك على وقتك';
      const purpose = String((view.answers && view.answers.purpose) || '').toLowerCase();
      lead = /step/.test(purpose)
        ? `لاختبار STEP عندنا دورة مستقلة، منفصلة عن باقات المجموعات والتدريب الفردي. تفاصيلها وسعرها نرسلها لك لما ${x('تتواصل', 'تتواصلين')} معنا على واتساب.`
        : /toefl/.test(purpose)
        ? `حالياً ما نقدّم تحضير اختبار TOEFL، فما نبي ناخذ وقتك ومالك في شي ما نتقنه. إذا صار هدفك المحادثة أو IELTS أو الإنجليزي للشغل، ${x('ارجع', 'ارجعي')} لنا ويسعدنا نخدمك.`
        : `البرامج اللي عندنا الحين ما تناسب طلبك، وما نبي ناخذ وقتك في شي ما يخدمك. طلبك محفوظ عندنا، وإذا تغيّر شي ${talk} على واتساب.`;
      break;
    }
    case 'cancelled':
      title = 'الطلب مقفل';
      lead = `هذا الطلب ما عاد مفتوح. ${x('تقدر تقدّم', 'تقدرين تقدّمين')} طلب جديد متى ما ${x('حبيت', 'حبيتي')}.`;
      break;
    default:
      title = 'وصلنا طلبك';
      lead = 'نراجعه ونرجع لك على واتساب.';
  }

  return (
    <section className={`ja-out ja-out--${tone}`} aria-labelledby="ja-out-title">
      <p className="ja-kicker">طلب الانضمام <span dir="ltr">{view.ref}</span></p>
      <h1 id="ja-out-title" className="ja-h1" tabIndex={-1}>{title}</h1>
      {lead && <p className="ja-lead">{lead}</p>}
      {body}
      {portalHref && !meetingPage ? (
        <p className="ja-portal"><a className="ja-btn ja-btn--primary" href={portalHref}>{x('كمّل', 'كمّلي')} طلبك في بوابة التسجيل</a></p>
      ) : null}
      <Finish view={view} female={female} onNew={onNew} />
    </section>
  );
}

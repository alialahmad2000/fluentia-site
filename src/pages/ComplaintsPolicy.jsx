import React, { useState } from 'react';
import Seo from '../components/Seo';
import LegalLayout from './_shared/LegalLayout';
import { H1, H2, P, Ul, LINK, Dates, EnglishVersion, LegalIdentity } from './_shared/legalText';
import { LEGAL, LEGAL_DATES } from '../content/legal';

/**
 * /complaints — سياسة الشكاوى والمقترحات (Ministry of Commerce criterion).
 * The form has no backend on purpose: it composes the message and opens
 * WhatsApp or the mail app with it, so every complaint lands in a channel
 * the team already answers. Nothing is stored on this site.
 */

const WA_NUMBER = LEGAL.waLink.replace('https://wa.me/', '');
const WA_DEFAULT = 'مرحباً، عندي شكوى / اقتراح بخصوص أكاديمية طلاقة:';
const MAIL_SUBJECT = 'شكوى / اقتراح — أكاديمية طلاقة';

const field = {
  width: '100%',
  boxSizing: 'border-box',
  minHeight: 48,
  padding: '0.7rem 0.9rem',
  background: '#0b1526',
  border: '1px solid #22324d',
  borderRadius: '0.6rem',
  color: '#f1f5f9',
  font: 'inherit',
  fontSize: '1rem',
};
const label = { display: 'block', fontSize: '0.95rem', color: '#cbd5e1', margin: '0.9rem 0 0.35rem', fontWeight: 600 };
const btn = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 48,
  padding: '0 1.25rem',
  borderRadius: '0.6rem',
  font: 'inherit',
  fontWeight: 700,
  fontSize: '1rem',
  cursor: 'pointer',
  textDecoration: 'none',
};

function composeMessage(f) {
  const kind = f.kind === 'suggestion' ? 'اقتراح' : 'شكوى';
  return [
    `نوع الرسالة: ${kind}`,
    f.name ? `الاسم: ${f.name}` : null,
    f.phone ? `رقم الجوال المسجّل: ${f.phone}` : null,
    f.date ? `تاريخ ما حدث: ${f.date}` : null,
    '',
    f.message || '',
  ]
    .filter((x) => x !== null)
    .join('\n');
}

function ComplaintForm() {
  const [f, setF] = useState({ kind: 'complaint', name: '', phone: '', date: '', message: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const send = (via) => (e) => {
    e.preventDefault();
    if (f.message.trim().length < 5) {
      setError('اكتب تفاصيل رسالتك أولاً.');
      return;
    }
    setError('');
    const body = composeMessage(f);
    const url =
      via === 'wa'
        ? `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(body)}`
        : `mailto:${LEGAL.email}?subject=${encodeURIComponent(MAIL_SUBJECT)}&body=${encodeURIComponent(body)}`;
    if (via === 'wa') window.open(url, '_blank', 'noopener,noreferrer');
    else window.location.href = url;
  };

  return (
    <form
      onSubmit={send('wa')}
      aria-label="نموذج الشكاوى والمقترحات"
      style={{ margin: '1rem 0 1.5rem', padding: '1.1rem 1.25rem 1.3rem', background: '#0b1526', border: '1px solid #16233a', borderRadius: '0.75rem' }}
    >
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ ...label, margin: '0 0 0.4rem' }}>نوع الرسالة</legend>
        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
          {[
            ['complaint', 'شكوى'],
            ['suggestion', 'اقتراح'],
          ].map(([v, t]) => (
            <label key={v} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', minHeight: 44, cursor: 'pointer', color: '#e2e8f0' }}>
              <input type="radio" name="kind" value={v} checked={f.kind === v} onChange={set('kind')} style={{ width: 20, height: 20, accentColor: '#38bdf8' }} />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor="c-name" style={label}>الاسم</label>
      <input id="c-name" type="text" autoComplete="name" value={f.name} onChange={set('name')} style={field} />

      <label htmlFor="c-phone" style={label}>رقم الجوال المسجّل لدينا</label>
      <input id="c-phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" value={f.phone} onChange={set('phone')} style={{ ...field, textAlign: 'right' }} placeholder="05XXXXXXXX" />

      <label htmlFor="c-date" style={label}>تاريخ ما حدث (إن وجد)</label>
      <input id="c-date" type="date" value={f.date} onChange={set('date')} style={field} />

      <label htmlFor="c-msg" style={label}>التفاصيل</label>
      <textarea
        id="c-msg"
        required
        rows={5}
        value={f.message}
        onChange={set('message')}
        aria-describedby={error ? 'c-err' : undefined}
        aria-invalid={error ? 'true' : undefined}
        style={{ ...field, minHeight: 130, resize: 'vertical', lineHeight: 1.8 }}
        placeholder="اكتب ما حدث، أو اقتراحك، وما الحل اللي تتوقعه."
      />
      {error ? (
        <p id="c-err" role="alert" style={{ color: '#fca5a5', margin: '0.5rem 0 0', fontSize: '0.95rem' }}>{error}</p>
      ) : null}

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.1rem' }}>
        <button type="submit" style={{ ...btn, background: '#38bdf8', color: '#04121f', border: '1px solid #38bdf8' }}>
          إرسال عبر واتساب
        </button>
        <button type="button" onClick={send('mail')} style={{ ...btn, background: 'transparent', color: '#38bdf8', border: '1px solid #38bdf8' }}>
          إرسال عبر البريد
        </button>
      </div>
      <p style={{ margin: '0.75rem 0 0', fontSize: '0.875rem', color: '#7e8a9a' }}>
        الزر يفتح واتساب أو تطبيق البريد ورسالتك جاهزة فيه، وما نحفظ شيء في هذي الصفحة.
      </p>
    </form>
  );
}

export default function ComplaintsPolicy() {
  const updated = LEGAL_DATES.complaintsUpdated;
  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_DEFAULT)}`;
  const mailHref = `mailto:${LEGAL.email}?subject=${encodeURIComponent(MAIL_SUBJECT)}`;
  return (
    <LegalLayout>
      <Seo path="/complaints" />

      <H1>سياسة الشكاوى والمقترحات</H1>
      <Dates updated={updated} />

      <P>
        رأيك يهمنا. إذا واجهتك مشكلة في الخدمة أو الدفع أو التعامل، أو عندك فكرة تحسّن تجربتك، هذي الصفحة توضّح كيف
        توصلنا وكيف نتعامل مع رسالتك.
      </P>

      <H2>1. كيف ترسل شكوى أو اقتراح</H2>
      <Ul>
        <li>
          <strong>واتساب:</strong>{' '}
          <a href={waHref} target="_blank" rel="noopener noreferrer" style={LINK}>
            <span dir="ltr">{LEGAL.whatsapp}</span>
          </a>
        </li>
        <li>
          <strong>البريد الإلكتروني:</strong>{' '}
          <a href={mailHref} style={LINK}>{LEGAL.email}</a>
        </li>
        <li><strong>النموذج التالي:</strong> يجهّز رسالتك ويفتحها في واتساب أو البريد.</li>
      </Ul>

      <ComplaintForm />

      <H2>2. وش تكتب في رسالتك</H2>
      <Ul>
        <li>اسمك ورقم الجوال المسجّل لدينا.</li>
        <li>نوع الرسالة: شكوى أو اقتراح.</li>
        <li>وصف واضح لما حدث وتاريخه، ورقم العملية أو الإيصال إذا كانت الشكوى عن الدفع.</li>
        <li>أي صور أو مستندات تساعدنا نفهم المشكلة.</li>
        <li>الحل اللي تتوقعه.</li>
      </Ul>

      <H2>3. مدة الرد والمعالجة</H2>
      <Ul>
        <li><strong>تأكيد الاستلام:</strong> خلال يوم عمل واحد.</li>
        <li><strong>المعالجة:</strong> نهدف لحل الشكوى خلال 5 أيام عمل من استلامها، ونبلغك بالنتيجة بنفس القناة اللي راسلتنا منها.</li>
        <li>إذا احتاجت الشكوى وقت أطول، نبلغك بالسبب والموعد المتوقع.</li>
      </Ul>
      <P>نتعامل مع كل شكوى بسرية، ولا يترتب على تقديمها أي أثر على اشتراكك أو تعاملنا معك.</P>

      <H2>4. التصعيد</H2>
      <P>
        إذا ما وصلت معنا لحل يرضيك، يحق لك التواصل مع <strong>وزارة التجارة</strong> عبر تطبيق «بلاغ تجاري» أو الرقم
        الموحد <span dir="ltr">1900</span>.
      </P>

      <H2>5. سياسات ذات صلة</H2>
      <P>
        <a href="/subscription-policy" style={LINK}>سياسة الاشتراك والإلغاء والاسترداد</a>
        {' · '}
        <a href="/terms" style={LINK}>الشروط والأحكام</a>
        {' · '}
        <a href="/privacy" style={LINK}>سياسة الخصوصية</a>
      </P>

      <H2>6. بيانات المنشأة</H2>
      <LegalIdentity />

      <EnglishVersion title="Complaints & Suggestions Policy — Fluentia Academy">
        <p><strong>Last updated:</strong> <time dateTime={updated.iso}>{updated.en}</time></p>
        <p>We want to hear from you — whether something went wrong with a class, a payment or how you were treated, or
          you have an idea that would make Fluentia better.</p>
        <p><strong>1. How to reach us.</strong> WhatsApp{' '}
          <a href={waHref} target="_blank" rel="noopener noreferrer" style={LINK}>{LEGAL.whatsapp}</a>, email{' '}
          <a href={mailHref} style={LINK}>{LEGAL.email}</a>, or the form above, which prepares your message and opens it in
          WhatsApp or your mail app (nothing is stored on this page).</p>
        <p><strong>2. What to include.</strong> Your name and the phone number registered with us; whether it is a
          complaint or a suggestion; a clear description of what happened and when (with the transaction or receipt
          number for payment issues); any screenshots or documents; and the outcome you expect.</p>
        <p><strong>3. Response times.</strong> We acknowledge every message within 1 business day and aim to resolve
          complaints within 5 business days, replying on the channel you used. If a case needs longer, we tell you why
          and when to expect an answer. Complaints are handled confidentially and never affect your subscription.</p>
        <p><strong>4. Escalation.</strong> If we cannot reach a solution you are satisfied with, you may contact the
          Saudi Ministry of Commerce through the “Balagh Tijari” (بلاغ تجاري) app or the unified number 1900.</p>
        <p><strong>5. Related policies.</strong>{' '}
          <a href="/subscription-policy" style={LINK}>Subscription, Cancellation &amp; Refund Policy</a> ·{' '}
          <a href="/terms" style={LINK}>Terms &amp; Conditions</a> · <a href="/privacy" style={LINK}>Privacy Policy</a></p>
        <LegalIdentity en />
      </EnglishVersion>
    </LegalLayout>
  );
}

import { useState } from 'react';
import { track } from '../../lib/track';

/* Light partner application form — inner-light P8. Same fields, validation, endpoint and redirect as the old components/partners/ApplyForm. */
const HEARD_FROM_OPTIONS = [
  { value: 'صديق', label: 'صديق / معرفة' },
  { value: 'سوشال', label: 'قنوات التواصل الاجتماعي' },
  { value: 'إعلان', label: 'إعلان' },
  { value: 'غير ذلك', label: 'غير ذلك' },
];
const PHONE_RE = /^(\+966|05)\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ id, label, required, error, hint, children }) {
  return (
    <div className="sx-label" style={{ display: 'grid', gap: 6 }}>
      <label htmlFor={id} style={{ fontWeight: 600 }}>
        {label}{required ? <span aria-hidden="true"> *</span> : null}
        {hint ? <span className="pt-hint"> — {hint}</span> : null}
      </label>
      {children}
      {error ? <p className="pt-err" id={`${id}-e`} role="alert">{error}</p> : null}
    </div>
  );
}

export default function PartnerApplyForm() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', city: '', twitter: '', instagram: '', tiktok: '', snapchat: '', audience_size: '', why_join: '', heard_from: '', terms_accepted: false, honeypot: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const set = (k) => (e) => {
    const v = e?.target ? e.target.value : e;
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => ({ ...er, [k]: undefined, _general: undefined }));
  };

  function validate() {
    const er = {};
    if (!form.full_name.trim() || form.full_name.trim().length < 3) er.full_name = 'الاسم الكامل مطلوب (3 أحرف على الأقل)';
    if (!EMAIL_RE.test(form.email.trim())) er.email = 'إيميل غير صحيح';
    if (!PHONE_RE.test(form.phone.trim().replace(/\s+/g, ''))) er.phone = 'رقم الجوال يبدأ بـ 05 أو +966 ويتكون من 10 أرقام';
    if (form.audience_size && isNaN(parseInt(form.audience_size, 10))) er.audience_size = 'أدخل رقماً صحيحاً';
    if (!form.why_join.trim() || form.why_join.trim().length < 10) er.why_join = 'اكتب لنا لماذا تريد الانضمام (10 أحرف على الأقل)';
    if (!form.heard_from) er.heard_from = 'اختر من القائمة';
    if (!form.terms_accepted) er.terms_accepted = 'يجب الموافقة على الشروط';
    setErrors(er);
    return Object.keys(er).length === 0;
  }

  async function handleSubmit(e) {
    e?.preventDefault?.();
    setErrors((er) => ({ ...er, _general: undefined }));
    if (!validate()) return;
    setSubmitting(true);
    try {
      let res, data;
      try {
        res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/submit-affiliate-application`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
          body: JSON.stringify({
            full_name: form.full_name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim().replace(/\s+/g, ''),
            city: form.city.trim() || null,
            audience_size: form.audience_size ? parseInt(form.audience_size, 10) : null,
            heard_from: form.heard_from,
            reason: form.why_join.trim(),
            twitter: form.twitter.trim() || null,
            instagram: form.instagram.trim() || null,
            tiktok: form.tiktok.trim() || null,
            snapchat: form.snapchat.trim() || null,
            honeypot: form.honeypot,
          }),
        });
      } catch (networkErr) {
        throw new Error(`فشل الاتصال بالخادم: ${networkErr.message}`);
      }
      const text = await res.text();
      try { data = JSON.parse(text); } catch { throw new Error(`الخادم رجّع ردًا غير متوقع (HTTP ${res.status}). تواصل مع الدعم.`); }
      if (!res.ok || !data.success) throw new Error(data.error || `فشل الإرسال (HTTP ${res.status})`);
      track('form_submit', { form_id: 'partners' });
      setSuccess(true);
      window.location.href = `/partners/submitted?name=${encodeURIComponent(form.full_name.trim())}&code=${encodeURIComponent(data.ref_code || '')}`;
    } catch (err) {
      track('form_error', { form_id: 'partners', reason_code: 'server' });
      setErrors({ _general: err?.message ? `خطأ: ${err.message}` : 'خطأ غير متوقع، حاول مرة أخرى' });
      setSubmitting(false);
    }
  }

  if (success) return <div className="sx-done" role="status"><p>تم استلام طلبك، جاري التحويل...</p></div>;

  const inp = (k, id, extra = {}) => ({
    id, className: 'sx-input', value: form[k], onChange: set(k),
    'aria-invalid': errors[k] ? 'true' : undefined, 'aria-describedby': errors[k] ? `${id}-e` : undefined, ...extra,
  });

  return (
    <form onSubmit={handleSubmit} noValidate data-form="partners" className="pt-form" dir="rtl">
      <input type="text" name="honeypot" value={form.honeypot} onChange={set('honeypot')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="sx-hp" />

      <fieldset className="pt-fs">
        <legend><h3>معلوماتك الشخصية</h3></legend>
        <p>كيف نتواصل معك</p>
        <Field id="pa-name" label="الاسم الكامل" required error={errors.full_name}><input {...inp('full_name', 'pa-name', { placeholder: 'محمد عبدالله الأحمد', autoComplete: 'name' })} /></Field>
        <Field id="pa-phone" label="رقم الجوال" required error={errors.phone} hint="يبدأ بـ 05"><input {...inp('phone', 'pa-phone', { placeholder: '05xxxxxxxx', type: 'tel', inputMode: 'numeric', autoComplete: 'tel', dir: 'ltr' })} /></Field>
        <Field id="pa-email" label="الإيميل" required error={errors.email}><input {...inp('email', 'pa-email', { placeholder: 'you@example.com', type: 'email', autoComplete: 'email', dir: 'ltr' })} /></Field>
        <Field id="pa-city" label="المدينة"><input {...inp('city', 'pa-city', { placeholder: 'الرياض', autoComplete: 'address-level2' })} /></Field>
      </fieldset>

      <fieldset className="pt-fs">
        <legend><h3>بياناتك التسويقية</h3></legend>
        <p>معلومات عن جمهورك</p>
        <Field id="pa-aud" label="تقريباً كم متابع لديك إجمالاً؟" error={errors.audience_size} hint="اختياري — رقم فقط"><input {...inp('audience_size', 'pa-aud', { placeholder: '5000', type: 'number', inputMode: 'numeric', dir: 'ltr' })} /></Field>
      </fieldset>

      <fieldset className="pt-fs">
        <legend><h3>حساباتك على السوشال</h3></legend>
        <p>اختياري — ساعدنا نفهم قنواتك</p>
        <Field id="pa-tw" label="تويتر / X"><input {...inp('twitter', 'pa-tw', { placeholder: '@handle', dir: 'ltr' })} /></Field>
        <Field id="pa-ig" label="انستغرام"><input {...inp('instagram', 'pa-ig', { placeholder: '@handle', dir: 'ltr' })} /></Field>
        <Field id="pa-tt" label="تيك توك"><input {...inp('tiktok', 'pa-tt', { placeholder: '@handle', dir: 'ltr' })} /></Field>
        <Field id="pa-sc" label="سناب شات"><input {...inp('snapchat', 'pa-sc', { placeholder: '@handle', dir: 'ltr' })} /></Field>
      </fieldset>

      <fieldset className="pt-fs">
        <legend><h3>طلبك للانضمام</h3></legend>
        <p>آخر خطوتين وانتهينا</p>
        <Field id="pa-why" label="لماذا تريد الانضمام لبرنامج الشركاء؟" required error={errors.why_join}>
          <textarea {...inp('why_join', 'pa-why', { rows: 5, placeholder: 'احكي لنا عن جمهورك وكيف تخطط لتسويق طلاقة' })} className="sx-input sx-textarea" />
        </Field>
        <Field id="pa-heard" label="من أين سمعت عنا؟" required error={errors.heard_from}>
          <select {...inp('heard_from', 'pa-heard')}>
            <option value="">اختر...</option>
            {HEARD_FROM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
      </fieldset>

      <div style={{ display: 'grid', gap: 14 }}>
        <label className="pt-check">
          <input type="checkbox" checked={form.terms_accepted} onChange={(e) => { setForm((f) => ({ ...f, terms_accepted: e.target.checked })); setErrors((er) => ({ ...er, terms_accepted: undefined })); }} />
          <span>أوافق على <a href="/partners/terms" target="_blank" rel="noopener">شروط برنامج الشركاء</a></span>
        </label>
        {errors.terms_accepted ? <p className="pt-err" role="alert">{errors.terms_accepted}</p> : null}
        {errors._general ? <p className="sx-warn" role="alert">{errors._general}</p> : null}
        <button type="submit" disabled={submitting} className="il-btn il-btn--primary">{submitting ? 'جاري الإرسال...' : 'إرسال الطلب'}</button>
      </div>
    </form>
  );
}

import { useRef, useState } from 'react';
import { sprintPost } from '../../content/sprintPages';
import { track } from '../../lib/track';
import { touchPayload } from '../../lib/attribution';
import { getVisitorId } from '../../utils/affiliateTracking';
import { stripPhone, toAsciiDigits, toLocalPhone } from '../../lib/leads/submitLead';

/**
 * Contact form of /executive. kind = executive | teams. One POST to sprint-public (executive_lead):
 * a CRM lead (type b2b) + an email to the team. Honeypot field `hp`; the server rate-limits per IP.
 * Nothing is auto-sent to the visitor: a person from the team answers.
 */
const ERR = {
  network: 'تعذّر الاتصال. يرجى التحقق من الإنترنت وإعادة المحاولة.',
  rate_limited: 'تم إرسال عدة طلبات خلال وقت قصير. يرجى الانتظار قليلاً ثم إعادة المحاولة.',
  server: 'حصلت مشكلة عندنا. يرجى المحاولة بعد دقائق، أو مراسلتنا على البريد.',
};
const GOALS = ['اجتماعات العمل', 'الإيميلات والمراسلات', 'العروض التقديمية', 'مقابلات العمل', 'إنجليزي عام للعمل', 'غير ذلك'];
const DURATIONS = ['شهر واحد', '3 أشهر', '6 أشهر', '12 شهراً', 'لم نحدد بعد'];
const KINDS = [['executive', 'لي شخصياً'], ['teams', 'لفريق في شركتي']];
const PRESELECT = "if(/[?&]kind=teams(&|$)/.test(location.search)){var r=document.getElementById('sx-kind-teams');if(r)r.checked=true}";
const FIELD_AR = { name: 'الاسم', phone: 'رقم الجوال', email: 'الإيميل', company: 'اسم الشركة', headcount: 'عدد الموظفين', message: 'الرسالة' };

export default function ExecutiveForm({ kind, setKind }) {
  const [v, setV] = useState({ name: '', company: '', role: '', phone: '', email: '', headcount: '', goal: '', duration: '', message: '', hp: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [err, setErr] = useState('');
  const busy = useRef(false);
  const teams = kind === 'teams';
  const set = (k) => (e) => setV((o) => ({ ...o, [k]: e.target.value }));

  function pickKind(next) {
    if (next !== kind) track('executive_toggle', { value: next });
    setKind(next);
  }

  // Two options, so every arrow goes to the other one (Safari's own radios neither wrap nor mirror in RTL).
  function onArrow(e) {
    if (!/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
    e.preventDefault();
    const next = teams ? 'executive' : 'teams';
    pickKind(next);
    document.getElementById(`sx-kind-${next}`)?.focus();
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (busy.current) return;
    const phone = stripPhone(toAsciiDigits(v.phone));
    const head = toAsciiDigits(v.headcount).replace(/\D/g, '');
    if (v.name.trim().length < 2) return setErr('الاسم مطلوب.');
    if (!(phone.length === 9 && phone.startsWith('5'))) return setErr('رقم الجوال يجب أن يكون سعودياً ويبدأ بـ 5، مثل 5XXXXXXXX.');
    if (teams && !v.company.trim()) return setErr('اسم الشركة مطلوب.');
    // Ali 2026-12-10: no published minimum («من 3 موظفين» removed); the company offer depends on headcount.
    if (teams && !(Number(head) >= 1)) return setErr('اكتب عدد الموظفين.');
    if (teams && !v.goal) return setErr('اختر الهدف من التدريب.');
    if (teams && !v.duration) return setErr('اختر مدة التدريب المطلوبة.');
    setErr('');
    busy.current = true;
    setStatus('sending');
    const p = new URLSearchParams(window.location.search);
    const utm = {};
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign']) { const x = p.get(k); if (x) utm[k] = x; }
    const r = await sprintPost({
      action: 'executive_lead', kind, hp: v.hp,
      name: v.name.trim(), company: v.company.trim(), role: v.role.trim(), phone: toLocalPhone(phone),
      email: v.email.trim(), headcount: teams ? head : '', message: (teams ? `الهدف من التدريب: ${v.goal}\nمدة التدريب المطلوبة: ${v.duration}\n${v.message.trim()}` : v.message.trim()).trim().slice(0, 800), page: '/executive', utm, touch: touchPayload(), visitor_id: getVisitorId() || undefined,
    });
    busy.current = false;
    const form_id = teams ? 'quote' : 'executive';
    if (r && r.ok) { track('form_submit', { form_id }); setStatus('done'); return; }
    track('form_error', { form_id, reason_code: (r && r.error) || 'server' });
    setStatus('idle');
    if (r && r.error === 'invalid') setErr(`يرجى مراجعة حقل «${FIELD_AR[r.field] || 'البيانات'}» وإعادة المحاولة.`);
    else setErr(ERR[r && r.error] || ERR.server);
  }

  if (status === 'done') {
    return (
      <div className="sx-done" role="status">
        <h3>وصل طلبك</h3>
        <p>سيتواصل معك أحد أعضاء فريق طلاقة على الجوال الذي أدخلته، لترتيب التفاصيل.</p>
      </div>
    );
  }

  return (
    <form data-form={teams ? 'quote' : 'executive'} className={`sx-form${teams ? ' is-teams' : ''}`} onSubmit={onSubmit} noValidate>
      {/* Native radios: the selected style follows :checked, so it works before the JS arrives and with arrow keys. */}
      <div className="sx-kind" role="radiogroup" aria-label="نوع الطلب" onKeyDown={onArrow}>
        {KINDS.map(([value, label]) => (
          <label key={value} className="sx-opt">
            <input type="radio" name="kind" id={`sx-kind-${value}`} value={value} checked={kind === value} aria-checked={kind === value} onChange={() => pickKind(value)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {/* Preselect ?kind=teams while the page is still the prerendered HTML. */}
      <script dangerouslySetInnerHTML={{ __html: PRESELECT }} />

      <label className="sx-label">الاسم
        <input className="sx-input" value={v.name} onChange={set('name')} autoComplete="name" maxLength={80} required />
      </label>
      <label className="sx-label">رقم الجوال
        <input className="sx-input" dir="ltr" inputMode="tel" autoComplete="tel" placeholder="5XXXXXXXX" value={v.phone} onChange={set('phone')} maxLength={20} required />
      </label>
      <label className="sx-label">
        <span className="sx-team-only">اسم الشركة</span>
        <span className="sx-solo-only">الشركة (اختياري)</span>
        <input className="sx-input" value={v.company} onChange={set('company')} autoComplete="organization" maxLength={120} />
      </label>
      <label className="sx-label">المنصب (اختياري)
        <input className="sx-input" value={v.role} onChange={set('role')} autoComplete="organization-title" maxLength={80} />
      </label>
      {/* team fields are always in the HTML; CSS shows them when «لفريق في شركتي» is checked */}
      <div className="sx-team-only sx-team">
        <label className="sx-label">عدد الموظفين
          <input className="sx-input sx-input--num" dir="ltr" inputMode="numeric" value={v.headcount} onChange={set('headcount')} maxLength={4} />
        </label>
        <label className="sx-label">الهدف من التدريب
          <select className="sx-input" value={v.goal} onChange={set('goal')}>
            <option value="">اختر</option>
            {GOALS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label className="sx-label">مدة التدريب المطلوبة
          <select className="sx-input" value={v.duration} onChange={set('duration')}>
            <option value="">اختر</option>
            {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
      </div>
      <label className="sx-label">الإيميل (اختياري)
        <input className="sx-input" dir="ltr" type="email" autoComplete="email" value={v.email} onChange={set('email')} maxLength={200} />
      </label>
      <label className="sx-label">رسالتك (اختياري)
        <textarea className="sx-input sx-textarea" value={v.message} onChange={set('message')} maxLength={800} />
      </label>
      {/* honeypot: people never see or fill it */}
      <div className="sx-hp" aria-hidden="true">
        <label>لا تملأ هذا الحقل<input tabIndex={-1} autoComplete="off" value={v.hp} onChange={set('hp')} /></label>
      </div>

      {err && <p className="sx-warn" role="alert">{err}</p>}
      <button type="submit" className="il-btn il-btn--primary" disabled={status === 'sending'}>
        {status === 'sending' ? 'جارٍ الإرسال…' : 'أرسل الطلب'}
      </button>
      <p className="sx-small">نستخدم بياناتك للرد على طلبك فقط، ولا نرسل لك رسائل تسويقية.</p>
    </form>
  );
}

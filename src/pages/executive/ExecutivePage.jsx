import { useEffect, useLayoutEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import SprintShell from '../sprint/SprintShell';
import { Section, Button, Faq } from '../../inner-light';
import { track } from '../../lib/track';
import ExecutiveForm from '../sprint/ExecutiveForm';
import {
  EXEC_DAYS, EXEC_FACTS, EXEC_FAQ, EXEC_FEE_LINE, EXEC_INCLUDES, EXEC_WEEKS, execFaqLd,
} from '../../content/sprintPages';

/**
 * Over the prerendered page the radios are already there and the visitor may have picked one before the JS ran:
 * keep that pick. On a client-side render there is nothing yet, so read the URL.
 */
function initialKind() {
  if (typeof window === 'undefined') return 'executive';
  const teams = document.getElementById('sx-kind-teams');
  if (teams) return teams.checked ? 'teams' : 'executive';
  return new URLSearchParams(window.location.search).get('kind') === 'teams' ? 'teams' : 'executive';
}

/** /executive — «الإنجليزية لبيئة العمل للتنفيذيين»: 30 days, fee on request (no public price, Ali 2026-12-10), plan by week, Teams, contact form. */
export default function ExecutivePage() {
  // /business sends companies here with ?kind=teams#contact (headcount, goal, duration quote request).
  // Hydration never patches a mismatched attribute (aria-checked, the form's class), so React starts from the
  // server's value and applies the pick (URL, or a tap made before the JS arrived) as a normal update.
  const [picked] = useState(initialKind); // read while the server markup is still untouched
  const [kind, setKind] = useState('executive');
  useLayoutEffect(() => setKind(picked), [picked]);
  useEffect(() => {
    if (window.location.hash === '#contact' && new URLSearchParams(window.location.search).get('kind') === 'teams') {
      const t = setTimeout(() => document.getElementById('contact')?.scrollIntoView({ block: 'start' }), 300);
      return () => clearTimeout(t);
    }
  }, []);
  const goForm = (k) => (e) => {
    e.preventDefault();
    if (k !== kind) track('executive_toggle', { value: k });
    setKind(k);
    const el = document.getElementById('contact');
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };
  return (
    <SprintShell path="/executive" chunk="ExecutivePage">
      <Seo path="/executive" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(execFaqLd())}</script>
      </Helmet>

      <Section tight className="sx-hero" labelledby="je-h">
        <p className="il-eyebrow">برنامج التنفيذيين</p>
        <h1 className="il-h1" id="je-h">الإنجليزية لبيئة العمل في {EXEC_DAYS} يوماً</h1>
        <p className="il-lead">
          برنامج فردي لمن يستخدم الإنجليزية في عمله: اجتماعاتك، وإيميلاتك، وعروضك، وتفاوضك. جلسة خاصة كل يوم،
          ومرشد أكاديمي يتابعك، ومنهج يُبنى على تشخيص مستواك ومجال عملك.
        </p>
        <ul className="sx-facts" aria-label="ملخص البرنامج">
          {EXEC_FACTS.map((f) => <li key={f.k}><span>{f.k}</span><strong>{f.v}</strong></li>)}
        </ul>
        <p className="sx-actions">
          <Button href="#contact" cta="executive_details" onClick={goForm('executive')}>طلب التفاصيل</Button>
        </p>
      </Section>

      <Section tight labelledby="je-inc-h" className="sx-sec">
        <h2 className="sx-h2" id="je-inc-h">ماذا يشمل</h2>
        <ul className="sx-steps sx-steps--2">
          {EXEC_INCLUDES.map((s) => (
            <li key={s.k} className="sx-step sx-step--plain">
              <strong>{s.k}</strong>
              <span>{s.t}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section tight labelledby="je-plan-h" className="sx-sec">
        <h2 className="sx-h2" id="je-plan-h">خطة الـ {EXEC_DAYS} يوماً، أسبوعاً بأسبوع</h2>
        <ol className="sx-steps sx-steps--2">
          {EXEC_WEEKS.map((w) => (
            <li key={w.n} className="sx-step">
              <span className="sx-num" aria-hidden="true">{w.n}</span>
              <strong>الأسبوع {w.n}: {w.title}</strong>
              <span>
                <ul className="sx-pts">{w.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </span>
            </li>
          ))}
        </ol>
        <p className="sx-note">تبدأ بتشخيص قبل الأسبوع الأول، وعليه نعدّل ترتيب الأسابيع وتركيزها لتناسب عملك.</p>
      </Section>

      <Section tight labelledby="je-fee-h" className="sx-sec">
        <div className="sx-fee">
          <h2 className="sx-h2" id="je-fee-h">رسوم البرنامج</h2>
          <p className="sx-fee-note">{EXEC_FEE_LINE}. {EXEC_DAYS} يوماً، جلسة خاصة كل يوم، مع مرشد أكاديمي ومنهج مخصص.</p>
        </div>
      </Section>

      <Section tight labelledby="je-teams-h" id="teams" className="sx-sec">
        <div className="sx-teams">
          <p className="il-eyebrow">للشركات</p>
          <h2 className="sx-h2" id="je-teams-h">فرق الشركات</h2>
          <p>
            للشركات عرض حسب عدد الموظفين، والفاتورة باسم الشركة. نرتب مع مسؤول الموارد البشرية
            أو مدير الفريق مواعيد الجلسات وتشخيص كل موظف.
          </p>
          <Button href="#contact" variant="secondary" cta="quote_team" onClick={goForm('teams')}>طلب عرض لفريقك</Button>
        </div>
      </Section>

      <Section tight labelledby="je-faq-h" className="sx-sec">
        <h2 className="sx-h2" id="je-faq-h">أسئلة عن البرنامج</h2>
        <div className="sx-faq">
          <Faq items={EXEC_FAQ.map((f) => ({ q: f.q, a: f.a }))} />
        </div>
      </Section>

      <Section tight labelledby="je-contact-h" id="contact" className="sx-sec">
        <div className="sx-box sx-box--stretch">
          <h2 className="sx-h2" id="je-contact-h">إرسال الطلب</h2>
          <p>بعد إرسال بياناتك يتواصل معك أحد أعضاء فريق طلاقة.</p>
          <ExecutiveForm kind={kind} setKind={setKind} />
        </div>
      </Section>
    </SprintShell>
  );
}

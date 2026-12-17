import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import SprintShell from '../sprint/SprintShell';
import ExecutiveForm from '../sprint/ExecutiveForm';
import {
  EXEC_DAYS, EXEC_FACTS, EXEC_FAQ, EXEC_FEE_LINE, EXEC_INCLUDES, EXEC_WEEKS, execFaqLd,
} from '../../content/sprintPages';

/** /executive — «الإنجليزية لبيئة العمل للتنفيذيين»: 30 days, fee on request (no public price, Ali 2026-12-10), plan by week, Teams, contact form. */
export default function ExecutivePage() {
  // /business sends companies here with ?kind=teams#contact (headcount, goal, duration quote request).
  const [kind, setKind] = useState(() => (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('kind') === 'teams' ? 'teams' : 'executive'));
  useEffect(() => {
    if (window.location.hash === '#contact' && new URLSearchParams(window.location.search).get('kind') === 'teams') {
      const t = setTimeout(() => document.getElementById('contact')?.scrollIntoView({ block: 'start' }), 300);
      return () => clearTimeout(t);
    }
  }, []);
  const goForm = (k) => (e) => {
    e.preventDefault();
    setKind(k);
    const el = document.getElementById('contact');
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };
  return (
    <SprintShell chunk="ExecutivePage" waText="مرحباً، عندي سؤال عن برنامج الإنجليزية للتنفيذيين">
      <Seo path="/executive" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(execFaqLd())}</script>
      </Helmet>

      <section className="jx-hero" aria-labelledby="je-h">
        <p className="ja-kicker">برنامج التنفيذيين</p>
        <h1 className="ja-h1" id="je-h">الإنجليزية لبيئة العمل في {EXEC_DAYS} يوماً</h1>
        <p className="ja-lead">
          برنامج فردي لمن يستخدم الإنجليزية في عمله: اجتماعاتك، وإيميلاتك، وعروضك، وتفاوضك. جلسة خاصة كل يوم،
          ومرشد أكاديمي يتابعك، ومنهج يُبنى على تشخيص مستواك ومجال عملك.
        </p>
        <ul className="jx-facts" aria-label="ملخص البرنامج">
          {EXEC_FACTS.map((f) => <li key={f.k}><span>{f.k}</span><strong>{f.v}</strong></li>)}
        </ul>
        <p className="je-hero-cta">
          <a className="ja-btn ja-btn--primary ja-btn--big" href="#contact" onClick={goForm('executive')}>طلب التفاصيل</a>
        </p>
      </section>

      <section aria-labelledby="je-inc-h">
        <h2 className="jx-h2" id="je-inc-h">ماذا يشمل</h2>
        <ul className="jx-steps">
          {EXEC_INCLUDES.map((s) => (
            <li key={s.k} className="jx-step je-inc">
              <strong>{s.k}</strong>
              <span>{s.t}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="je-plan-h">
        <h2 className="jx-h2" id="je-plan-h">خطة الـ {EXEC_DAYS} يوماً، أسبوعاً بأسبوع</h2>
        <ol className="jx-steps">
          {EXEC_WEEKS.map((w) => (
            <li key={w.n} className="jx-step">
              <span className="jx-num" aria-hidden="true">{w.n}</span>
              <strong>الأسبوع {w.n}: {w.title}</strong>
              <span>
                <ul className="je-pts">{w.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </span>
            </li>
          ))}
        </ol>
        <p className="jx-note">تبدأ بتشخيص قبل الأسبوع الأول، وعليه نعدّل ترتيب الأسابيع وتركيزها لتناسب عملك.</p>
      </section>

      <section className="jx-fee" aria-labelledby="je-fee-h">
        <h2 className="jx-h2" id="je-fee-h">رسوم البرنامج</h2>
        <p className="jx-fee-note">{EXEC_FEE_LINE}. {EXEC_DAYS} يوماً، جلسة خاصة كل يوم، مع مرشد أكاديمي ومنهج مخصص.</p>
      </section>

      <section className="je-teams" aria-labelledby="je-teams-h" id="teams">
        <p className="ja-kicker">للشركات</p>
        <h2 className="jx-h2" id="je-teams-h">فرق الشركات</h2>
        <p>
          للشركات عرض حسب عدد الموظفين، والفاتورة باسم الشركة. نرتب مع مسؤول الموارد البشرية
          أو مدير الفريق مواعيد الجلسات وتشخيص كل موظف.
        </p>
        <a className="ja-btn ja-btn--big jw-ghost" href="#contact" onClick={goForm('teams')}>طلب عرض لفريقك</a>
      </section>

      <section aria-labelledby="je-faq-h">
        <h2 className="jx-h2" id="je-faq-h">أسئلة عن البرنامج</h2>
        <div className="jx-faq">
          {EXEC_FAQ.map((f) => (
            <details key={f.q} className="jx-qa"><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </div>
      </section>

      <section className="jx-cta je-contact" aria-labelledby="je-contact-h" id="contact">
        <h2 className="jx-h2" id="je-contact-h">إرسال الطلب</h2>
        <p>بعد إرسال بياناتك يتواصل معك أحد أعضاء فريق طلاقة.</p>
        <ExecutiveForm kind={kind} setKind={setKind} />
      </section>
    </SprintShell>
  );
}

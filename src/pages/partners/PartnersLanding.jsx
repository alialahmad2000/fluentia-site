import { useState } from 'react';
import Seo from "../../components/Seo";
import { LightPage, Section, Button, Faq } from '../../inner-light';
import PartnerApplyForm from './PartnerApplyForm';
import { faqData } from './_shared/faqData';
import { PRICES, fmt } from "../../content/prices.js";
import './partners.css';
import '../sprint/sprint.css';

function Calculator() {
  const [students, setStudents] = useState(10);
  const clamp = (n) => Math.max(1, Math.min(100, Number(n) || 1));
  return (
    <div className="pt-calc">
      <label className="pt-calc-q" htmlFor="pt-range">كم طالب تقدر تجيب شهرياً؟</label>
      <input id="pt-range" className="pt-range" type="range" min={1} max={100} value={students} onChange={(e) => setStudents(clamp(e.target.value))} />
      <div className="pt-calc-row">
        <input className="sx-input" type="number" inputMode="numeric" min={1} max={100} value={students} onChange={(e) => setStudents(clamp(e.target.value))} aria-label="عدد الطلاب" />
        <span>طالب</span>
      </div>
      <div className="pt-out" aria-live="polite">
        <div><strong>{(students * 100).toLocaleString('en-US')} ريال</strong><span>شهرياً</span></div>
        <div><strong>{(students * 1200).toLocaleString('en-US')} ريال</strong><span>سنوياً</span></div>
      </div>
    </div>
  );
}

export default function PartnersLanding() {
  const steps = [
    { num: '1', title: 'قدّم طلب الانضمام', desc: 'املأ نموذجاً بسيطاً في دقيقتين.' },
    { num: '2', title: 'احصل على رابطك الفريد', desc: 'بعد الموافقة، يصلك رابط خاص + QR.' },
    { num: '3', title: 'شاركه في حساباتك', desc: 'صور، ستوريز، فيديوهات، خاصة.' },
    { num: '4', title: 'اربح 100 ريال لكل طالب', desc: 'دفع شهري مباشر لحسابك البنكي.' },
  ];
  const whyCards = [
    { title: 'منتج مطلوب', desc: 'طلب متزايد على تعلم الإنجليزي في السعودية — سوق ضخم ومتنامي.' },
    { title: 'أسعار تنافسية', desc: `باقات الحصص المباشرة من ${PRICES.asas} إلى ${fmt(PRICES.fardi_intensive)} ريال شهرياً — سهل الإقناع مقارنة بالمعاهد التقليدية.` },
    { title: 'سمعة قوية', desc: 'تقييمات حقيقية وطلاب سعداء — المنتج يبيع نفسه.' },
  ];

  return (
    <LightPage path="/partners" chunk="PartnersLanding" className="pt sx">
      <Seo path="/partners" />

      <Section tight className="sx-hero pt-hero" labelledby="pt-h1">
        <p><span className="pt-badge">برنامج الشركاء مفتوح الآن</span></p>
        <h1 className="il-h1" id="pt-h1">كن شريكاً في<span className="pt-hero-h1-2">أكاديمية طلاقة</span></h1>
        <p className="il-lead pt-lead">اربح <strong>100 ريال</strong> عن كل طالب ينضم عبر رابطك الخاص. دفع شهري. شفافية كاملة.</p>
        <p className="sx-actions">
          <Button href="#apply">قدّم الآن</Button>
          <Button href="#how-it-works" variant="secondary">كيف يعمل البرنامج؟</Button>
        </p>
      </Section>

      <Section tight id="how-it-works" labelledby="pt-how-h" className="sx-sec">
        <p className="il-eyebrow">آلية العمل</p>
        <h2 className="sx-h2" id="pt-how-h">كيف يعمل البرنامج؟</h2>
        <p className="il-lead" style={{ marginBottom: 20 }}>أربع خطوات بسيطة لتبدأ رحلتك كشريك</p>
        <ol className="sx-steps sx-steps--2">
          {steps.map((s) => (
            <li key={s.num} className="sx-step">
              <span className="sx-num" aria-hidden="true">{s.num}</span>
              <small className="pt-stepk">الخطوة {s.num}</small>
              <h3 className="pt-steph">{s.title}</h3>
              <span>{s.desc}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section tight id="calculator" labelledby="pt-calc-h" className="sx-sec">
        <p className="il-eyebrow">حاسبة العمولة</p>
        <h2 className="sx-h2" id="pt-calc-h">احسب دخلك المتوقع</h2>
        <p className="il-lead" style={{ marginBottom: 20 }}>حرّك المؤشر لمعرفة دخلك الشهري والسنوي</p>
        <Calculator />
      </Section>

      <Section tight id="why" labelledby="pt-why-h" className="sx-sec">
        <p className="il-eyebrow">لماذا نحن</p>
        <h2 className="sx-h2" id="pt-why-h">لماذا <bdi>Fluentia</bdi>؟</h2>
        <p className="il-lead" style={{ marginBottom: 20 }}>ثلاثة أسباب تجعل الترويج لطلاقة أسهل</p>
        <ul className="pt-why">
          {whyCards.map((c) => (
            <li key={c.title}><h3>{c.title}</h3><p>{c.desc}</p></li>
          ))}
        </ul>
      </Section>

      <Section tight id="faq" labelledby="pt-faq-h" className="sx-sec">
        <p className="il-eyebrow">أسئلة شائعة</p>
        <p className="il-eyebrow">أسئلة شائعة</p>
        <h2 className="sx-h2" id="pt-faq-h">الأسئلة الشائعة</h2>
        <p className="il-lead" style={{ marginBottom: 16 }}>إجابات على أكثر الأسئلة تكراراً</p>
        <div className="sx-faq">
          <Faq items={faqData.map((f) => ({ q: f.q, a: f.a }))} />
        </div>
      </Section>

      <Section tight id="apply" labelledby="pt-apply-h" className="sx-sec">
        <p className="il-eyebrow">انضم الآن</p>
        <h2 className="sx-h2" id="pt-apply-h">قدّم طلبك الآن</h2>
        <p className="il-lead" style={{ marginBottom: 20 }}>العملية سريعة — دقيقتين فقط</p>
        <PartnerApplyForm />
        <p className="pt-foot">بالانضمام أنت توافق على <a href="/partners/terms">شروط وأحكام برنامج الشركاء</a>.</p>
      </Section>
    </LightPage>
  );
}

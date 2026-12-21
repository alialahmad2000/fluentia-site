import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import { LightPage, Section, Button, Faq } from '../../inner-light';
import {
  MEETING_FEE_SAR, MEETING_HOST, MEETING_MINUTES, MEETING_STEPS, MEETING_FAQ, meetingFaqLd,
} from '../../content/paidMeeting';
import MeetingCheckout from './MeetingCheckout';
import '../sprint/sprint.css';

/**
 * /meeting — «اللقاء المبدئي للتدريب الفردي» explained (2026-12-06).
 * Prerendered + indexable (PAGE_SEO["/meeting"]). There is no booking here on purpose:
 * the applicant's own link (/join/meeting/<token>) arrives after the application, and
 * the time is set by us. /meetings and /meeting/* still show the neutral note.
 * Flat: the .ja shell from apply.css, 1px borders, no shadows or gradients.
 */

export default function MeetingExplainer() {
  // #faq-… in the URL opens that question (the FAQ is closed by default).
  useEffect(() => {
    const open = () => {
      const el = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); }
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);
  return (
    <LightPage path="/meeting" chunk="MeetingExplainer" className="sx">
      <Seo path="/meeting" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(meetingFaqLd())}</script>
      </Helmet>

      <Section tight className="sx-hero" labelledby="jx-h">
        <p className="il-eyebrow">التدريب الفردي</p>
        <h1 className="il-h1" id="jx-h">اللقاء المبدئي</h1>
        <p className="il-lead">
          قبل ما تبدأ التدريب الفردي، تجلس {MEETING_MINUTES} مع {MEETING_HOST} على Google{' '}Meet.
          يسمع إنجليزيك، ويفهم هدفك ووقتك، وتطلع بخطة واضحة مبنية عليك.
        </p>
        <ul className="sx-facts" aria-label="ملخص اللقاء">
          <li><span>المدة</span><strong>{MEETING_MINUTES}</strong></li>
          <li><span>مع</span><strong>{MEETING_HOST}</strong></li>
          <li><span>أين</span><strong>Google Meet</strong></li>
        </ul>
      </Section>

      <Section tight labelledby="jx-fee-h" className="sx-sec">
        <div className="sx-fee">
          <h2 className="sx-h2" id="jx-fee-h">رسوم اللقاء المبدئي</h2>
          <p className="sx-fee-n"><strong>{MEETING_FEE_SAR}</strong> ريال</p>
          <p className="sx-fee-note">تُخصم من أول شهر عند اشتراكك. تدفع بالبطاقة (مدى أو Apple Pay أو فيزا وماستركارد) عبر صفحة آمنة من مُيسّر، أو بتحويل بنكي ترفع إيصاله من رابط اللقاء اللي يوصلك بعد طلب اللقاء.</p>
        </div>
      </Section>

      <Section tight labelledby="jx-steps-h" className="sx-sec">
        <h2 className="sx-h2" id="jx-steps-h">كيف يمشي</h2>
        <ol className="sx-steps sx-steps--2">
          {MEETING_STEPS.map((s, i) => (
            <li key={s.k} className="sx-step">
              <span className="sx-num" aria-hidden="true">{i + 1}</span>
              <strong>{s.k}</strong>
              <span>{s.t}</span>
            </li>
          ))}
        </ol>
        <p className="sx-note">ما تختار الموعد بنفسك: تكتب لنا الأوقات اللي تناسبك، ويرسل لك د. علي الموعد بعد ما نراجع طلبك.</p>
      </Section>

      <Section tight labelledby="jx-faq-h" className="sx-sec">
        <h2 className="sx-h2" id="jx-faq-h">أسئلة عن اللقاء</h2>
        <div className="sx-faq">
          <Faq items={MEETING_FAQ.map((f) => ({ id: f.anchor.replace(/^faq-/, ''), q: f.q, a: f.a }))} />
        </div>
      </Section>

      <Section tight className="sx-sec">
        <MeetingCheckout />
      </Section>

      <Section tight labelledby="jx-cta-h" className="sx-sec">
        <div className="sx-box">
          <h2 className="sx-h2" id="jx-cta-h">أو اشترك مباشرة</h2>
          <p>اللقاء المبدئي اختياري. تقدر تختار باقتك وتدفع مباشرة، وتحدد معنا الخطة بعد الاشتراك.</p>
          <Button href="/prices?src=meeting_page">اشترك الحين</Button>
          <a className="sx-sub" href="/#fx-lanes">قارن القروب والفردي</a>
        </div>
      </Section>
    </LightPage>
  );
}

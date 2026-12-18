import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import { LegalLine, LegalLinks, LegalStyles, SiteLinks } from '../../components/LegalFooter';
import { MARK_BOX, MARK_PATHS } from '../../lib/brandMark';
import {
  MEETING_FEE_SAR, MEETING_HOST, MEETING_MINUTES, MEETING_STEPS, MEETING_FAQ, meetingFaqLd,
} from '../../content/paidMeeting';
import MeetingCheckout from './MeetingCheckout';
import '../apply/apply.css';

/**
 * /meeting — «اللقاء المبدئي للتدريب الفردي» explained (2026-12-06).
 * Prerendered + indexable (PAGE_SEO["/meeting"]). There is no booking here on purpose:
 * the applicant's own link (/join/meeting/<token>) arrives after the application, and
 * the time is set by us. /meetings and /meeting/* still show the neutral note.
 * Flat: the .ja shell from apply.css, 1px borders, no shadows or gradients.
 */
const WA = '966558669974';

function Mark({ size = 24 }) {
  const [bx, by, bw, bh] = MARK_BOX;
  const tones = ['#7dd3fc', '#38bdf8', '#0ea5e9', '#0369a1'];
  return (
    <svg width={size} height={size * (bh / bw)} viewBox={`${bx} ${by} ${bw} ${bh}`} aria-hidden="true" focusable="false">
      {MARK_PATHS.map(([t, d], i) => <path key={i} d={d} fill={tones[t]} />)}
    </svg>
  );
}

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
  const waHelp = `https://wa.me/${WA}?text=${encodeURIComponent('مرحباً، عندي سؤال عن اللقاء المبدئي للتدريب الفردي')}`;
  return (
    <div className="ja jx" dir="rtl" lang="ar" data-route-chunk="MeetingExplainer">
      <Seo path="/meeting" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(meetingFaqLd())}</script>
      </Helmet>
      <LegalStyles />
      <header className="ja-top">
        <div className="ja-wrap ja-top-in">
          <a href="/" className="ja-brand" aria-label="أكاديمية طلاقة، الصفحة الرئيسية">
            <Mark size={24} />
            <span>طلاقة</span>
          </a>
          <a className="ja-top-help" href={waHelp} target="_blank" rel="noopener noreferrer">مساعدة على واتساب</a>
        </div>
      </header>

      <main className="ja-wrap jx-main" id="main">
        <section className="jx-hero" aria-labelledby="jx-h">
          <p className="ja-kicker">التدريب الفردي</p>
          <h1 className="ja-h1" id="jx-h">اللقاء المبدئي</h1>
          <p className="ja-lead">
            قبل ما تبدأ التدريب الفردي، تجلس {MEETING_MINUTES} مع {MEETING_HOST} على Google{' '}Meet.
            يسمع إنجليزيك، ويفهم هدفك ووقتك، وتطلع بخطة واضحة مبنية عليك.
          </p>
          <ul className="jx-facts" aria-label="ملخص اللقاء">
            <li><span>المدة</span><strong>{MEETING_MINUTES}</strong></li>
            <li><span>مع</span><strong>{MEETING_HOST}</strong></li>
            <li><span>أين</span><strong>Google Meet</strong></li>
          </ul>
        </section>

        <section className="jx-fee" aria-labelledby="jx-fee-h">
          <h2 className="jx-h2" id="jx-fee-h">رسوم اللقاء المبدئي</h2>
          <p className="jx-fee-n"><strong>{MEETING_FEE_SAR}</strong> ريال</p>
          <p className="jx-fee-note">تُخصم من أول شهر عند اشتراكك. تدفع بالبطاقة (مدى أو Apple Pay أو فيزا وماستركارد) عبر صفحة آمنة من مُيسّر، أو بتحويل بنكي ترفع إيصاله من رابط اللقاء اللي يوصلك بعد طلب اللقاء.</p>
        </section>

        <section aria-labelledby="jx-steps-h">
          <h2 className="jx-h2" id="jx-steps-h">كيف يمشي</h2>
          <ol className="jx-steps">
            {MEETING_STEPS.map((s, i) => (
              <li key={s.k} className="jx-step">
                <span className="jx-num" aria-hidden="true">{i + 1}</span>
                <strong>{s.k}</strong>
                <span>{s.t}</span>
              </li>
            ))}
          </ol>
          <p className="jx-note">ما تختار الموعد بنفسك: تكتب لنا الأوقات اللي تناسبك، ويرسل لك د. علي الموعد بعد ما نراجع طلبك.</p>
        </section>

        <section aria-labelledby="jx-faq-h">
          <h2 className="jx-h2" id="jx-faq-h">أسئلة عن اللقاء</h2>
          <div className="jx-faq">
            {MEETING_FAQ.map((f) => (
              <details key={f.id} id={f.anchor} className="jx-qa">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <MeetingCheckout />

        <section className="jx-cta" aria-labelledby="jx-cta-h">
          <h2 className="jx-h2" id="jx-cta-h">أو اشترك مباشرة</h2>
          <p>اللقاء المبدئي اختياري. تقدر تختار باقتك وتدفع مباشرة، وتحدد معنا الخطة بعد الاشتراك.</p>
          <a className="ja-btn ja-btn--primary ja-btn--big" href="/prices?src=meeting_page">اشترك الحين</a>
          <a className="jx-sub-link" href="/#fx-lanes">قارن القروب والفردي</a>
        </section>
      </main>

      <footer className="ja-foot">
        <div className="ja-wrap">
          <SiteLinks />
          <LegalLinks />
          <LegalLine />
        </div>
      </footer>
    </div>
  );
}

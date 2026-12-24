/* ============================================================================
 * /level-test — v2 (2026-11-14). The landing is server-rendered (crawlable:
 * intro, how it works, the level descriptors, FAQ). The test itself is a
 * lazy chunk that loads on the first tap, so the landing stays light.
 * Rollback: LEVEL_TEST_VERSION in src/App.jsx. v1 stays at /level-test-v1.
 * ========================================================================== */
import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import { LightPage } from '../../inner-light';
import SunMeter from './SunMeter';
import LoadFailed from './LoadFailed';
import { FAQ, HOW_IT_WORKS, LEVEL_DESCRIPTORS } from './content';
import { ltEvent } from './events';
import { levelName } from '../../lib/levels.js';
import { readRun, runKind } from './run';
import './lt2.css';

const TestApp = lazy(() => import('./TestApp').catch(() => ({ default: LoadFailed })));

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

const LT_SITE = 'https://fluentia.academy';
const appLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'اختبار تحديد مستوى إنجليزي مجاني: أكاديمية طلاقة',
  url: `${LT_SITE}/level-test`,
  inLanguage: 'ar',
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Any',
  isAccessibleForFree: true,
  description: 'اختبار تكيّفي من 26 سؤالاً وقرابة 15 دقيقة، ونتيجته على مقياس CEFR من ما قبل A1 إلى C1.',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' },
  provider: { '@id': `${LT_SITE}/#organization` },
};
const quizLd = {
  '@context': 'https://schema.org',
  '@type': 'Quiz',
  name: 'اختبار تحديد مستوى اللغة الإنجليزية (CEFR)',
  url: `${LT_SITE}/level-test`,
  inLanguage: 'ar',
  educationalLevel: 'Pre-A1 to C1 (CEFR)',
  about: { '@type': 'Thing', name: 'English language proficiency' },
  isAccessibleForFree: true,
  author: { '@id': `${LT_SITE}/#organization` },
  publisher: { '@id': `${LT_SITE}/#organization` },
};

const MOCK_BARS = [
  { ar: 'المفردات', rel: 68, v: 'أقوى' },
  { ar: 'القواعد', rel: 52, v: '' },
  { ar: 'الاستماع', rel: 36, v: 'تحتاج شغل' },
];

/** The test screens: the same light system, with only the test's own minimal progress header (no site header/footer). */
function TestShell({ children }) {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('il-html');
    return () => html.classList.remove('il-html');
  }, []);
  return <div className="il lt2 lt2-testroot" dir="rtl" lang="ar" data-route-chunk="LevelTestV2" data-chat-hide="">{children}</div>;
}

export default function LevelTestV2() {
  const [mode, setMode] = useState('landing'); // landing | test
  const [saved, setSaved] = useState(null); // what this device keeps: { kind: test | result | broken, female }

  const look = () => {
    const r = readRun();
    const kind = runKind(r);
    setSaved(kind && { kind, female: r.gender === 'female' });
    return kind;
  };

  useEffect(() => {
    ltEvent('level_test_view', { attempt: 'page' });
    const now = look();
    // A reload of the result, or the back button from the packages page: straight back to the result.
    if (now === 'result' && window.history.state?.lt2) begin(false);
    // Prefetch the test chunk once the page is idle — the first tap is instant.
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
    idle(() => { import('./TestApp').catch(() => {}); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const begin = (fresh) => {
    setMode(fresh ? 'test-new' : 'test');
    window.scrollTo(0, 0);
  };

  // The start button is on screen before the saved test is read: a quick tap must continue that test (or open that result), never wipe it.
  // A result we cannot draw is not one of those: the message stays until a new test replaces it.
  const start = () => begin(!['test', 'result'].includes(runKind(readRun())));
  const startLabel = saved?.kind === 'test' ? 'نكمل من حيث توقفنا' : saved?.kind === 'result' ? 'نتيجتي الأخيرة' : 'نبدأ الاختبار';

  if (mode !== 'landing') {
    return (
      <TestShell>
        <Seo path="/level-test" />
        <Suspense fallback={<div style={{ minHeight: '100dvh' }} aria-busy="true" />}>
          <TestApp fresh={mode === 'test-new'} onExit={() => { setMode('landing'); look(); }} />
        </Suspense>
      </TestShell>
    );
  }

  return (
    <LightPage path="/level-test" chunk="LevelTestV2" className="lt2">
      <Seo path="/level-test" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
        <script type="application/ld+json">{JSON.stringify(appLd)}</script>
        <script type="application/ld+json">{JSON.stringify(quizLd)}</script>
      </Helmet>

      <div className="lt2-landing">
        <section className="lt2-wrap lt2-wide lt2-hero" aria-labelledby="lt2-h1">
          <div className="lt2-hero-grid">
            <div>
              <p className="lt2-eyebrow">مجاني، بدون تسجيل</p>
              <h1 id="lt2-h1" className="lt2-h1">اختبار تحديد مستوى اللغة الإنجليزية مجاناً</h1>
              <p className="lt2-lede">مو واضح من وين البداية؟ أسئلة تتغير حسب إجاباتك، ومقاطع استماع بأصوات حقيقية، ونتيجة تقول لك وين مستواك وأول خطوة بعده.</p>
              {saved?.kind === 'broken' && (
                <p className="lt2-border" role="status" style={{ marginBottom: 16 }}>ما قدرنا نفتح نتيجتك المحفوظة. {saved.female ? 'تقدرين تعيدين الاختبار.' : 'تقدر تعيد الاختبار.'}</p>
              )}
              <button type="button" className="lt2-cta is-block" onClick={start}>{startLabel}</button>
              {(saved?.kind === 'test' || saved?.kind === 'result') && (
                <div className="lt2-resume">
                  <span>{saved.kind === 'result' ? 'نتيجتك محفوظة على هذا الجهاز.' : 'إجاباتك محفوظة على هذا الجهاز.'}</span>
                  <button type="button" className="lt2-link" onClick={() => begin(true)}>{saved.kind === 'result' ? 'اختبار جديد' : 'بدء اختبار جديد'}</button>
                </div>
              )}
              {saved?.kind !== 'result' && <p className="lt2-length">قبل عرض النتيجة نطلب رقم جوالك، عشان نحفظها ونتواصل معك بخصوصها.</p>}
              <ul className="lt2-trust" aria-label="عن الاختبار">
                <li>بدون حساب</li>
                <li>قرابة 15 دقيقة</li>
                <li>النتيجة في نهاية الاختبار</li>
              </ul>
              <p className="lt2-length">قرابة 15 دقيقة للأسئلة والاستماع. ومع الكتابة والتسجيل الصوتي يصير قرابة 25 دقيقة، والاثنين اختياريين.</p>
            </div>

            <figure className="lt2-card lt2-mock" aria-label="مثال على شكل النتيجة">
              <span className="lt2-mock-tag">مثال على النتيجة</span>
              <SunMeter lvl={3} title="مثال: مستوى B1 على مقياس من ما قبل A1 إلى C1" />
              <div className="lt2-level">
                <span className="lt2-level-name">{levelName(3)}</span>
                <span className="lt2-level-code">B1</span>
              </div>
              <p className="lt2-life">حوار كامل في موضوع مألوف، وفهم الفكرة العامة في اجتماع أو مقطع.</p>
              <ul className="lt2-bars" aria-label="مثال على المهارات">
                {MOCK_BARS.map((b) => (
                  <li key={b.ar}>
                    <span>{b.ar}</span>
                    <span className={`lt2-track${b.v === 'أقوى' ? ' is-strong' : ''}`}><span style={{ width: `${b.rel}%` }} /></span>
                    <span className={`lt2-verdict ${b.v === 'أقوى' ? 'is-strong' : b.v ? 'is-weak' : ''}`}>{b.v || 'متوازنة'}</span>
                  </li>
                ))}
              </ul>
            </figure>
          </div>
        </section>

        <section className="lt2-wrap lt2-wide lt2-section" aria-labelledby="lt2-how">
          <h2 id="lt2-how" className="lt2-h2">كيف يحدد الاختبار مستواك</h2>
          <div className="lt2-how">
            {HOW_IT_WORKS.map((s) => (
              <div key={s.h}>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lt2-wrap lt2-wide lt2-section" aria-labelledby="lt2-levels">
          <h2 id="lt2-levels" className="lt2-h2">المستويات من ما قبل <span className="lt2-h2-code">A1</span> <span className="lt2-nowrap">إلى <span className="lt2-h2-code">C1</span></span></h2>
          <ul className="lt2-levels">
            {LEVEL_DESCRIPTORS.map(([code, , d]) => (
              <li key={code}>
                <b>{code}</b>
                <span><strong className="lt2-lv-name">{levelName(code)}</strong>{d}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lt2-wrap lt2-wide lt2-section lt2-faq" aria-labelledby="lt2-faq">
          <h2 id="lt2-faq" className="lt2-h2">أسئلة شائعة</h2>
          {FAQ.map(({ q, a }) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>

        <section className="lt2-wrap lt2-final">
          <p className="lt2-h2" style={{ marginBottom: 18 }}>ربع ساعة تقريباً، ونقطة بداية واضحة.</p>
          <button type="button" className="lt2-cta" onClick={start}>{startLabel}</button>
        </section>
      </div>
    </LightPage>
  );
}

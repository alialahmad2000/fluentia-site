import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import SprintShell from './SprintShell';
import { Section, Button, Faq } from '../../inner-light';
import { PRICES, fmt } from "../../content/prices.js";
import { toPortal } from "../../lib/portal";
import {
  CLASS_TIME_AR, FALLBACK_WAVES, START_LINE_AR, WAVES_FAQ, WAVE_PACKAGES, sprintPost, wavesFaqLd,
} from '../../content/sprintPages';

/**
 * /waves — the next group: no fixed start date («القروب يبدأ أول ما يكتمل»), the live remaining seats per package
 * (sprint-public → sprint_wave_seats: seats only, no personal data), and the one door: /join.
 */
function WaveCard({ wave, seats, loaded }) {
  const wkey = wave.key || 'next';
  return (
    <article className="sx-wave" aria-label={wave.label_ar}>
      <p className="sx-wave-k">{wave.label_ar}</p>
      <h3 className="sx-wave-d">{START_LINE_AR}</h3>
      <p className="sx-wave-t">ويكون فيه مدرب. الحصص {CLASS_TIME_AR}</p>
      <div className="sx-pk">
        {WAVE_PACKAGES.map((pk) => {
          const s = seats?.[pk.id];
          return (
            <div key={pk.id} className="sx-pk-row">
              <div>
                <strong>{pk.name}</strong>
                <span className="sx-price"><bdi>{pk.price.toLocaleString('en-US')}</bdi> ريال {pk.note}</span>
              </div>
              <div className="sx-seats" aria-live="polite">
                {!loaded ? <span className="sx-muted">جارٍ تحميل المقاعد…</span>
                  : s ? (s.remaining > 0
                    ? <span>المقاعد المتبقية <strong><bdi>{s.remaining}</bdi></strong> من <bdi>{s.seats}</bdi></span>
                    : <span>اكتملت المقاعد لهذه الدفعة.</span>)
                    : <span className="sx-muted">تعذّر عرض المقاعد الآن</span>}
              </div>
              <Button href="/#packages">شوف الباقات</Button>
            </div>
          );
        })}
      </div>
    </article>
  );
}

export default function WavesPage() {
  const [state, setState] = useState({ loaded: false, waves: null });
  useEffect(() => {
    let live = true;
    sprintPost({ action: 'waves' }).then((r) => {
      if (!live) return;
      setState({ loaded: true, waves: r && r.ok && Array.isArray(r.waves) && r.waves.length ? r.waves : null });
    });
    return () => { live = false; };
  }, []);
  const list = state.waves ? state.waves.slice(0, 1) : FALLBACK_WAVES;
  return (
    <SprintShell path="/waves" chunk="WavesPage">
      <Seo path="/waves" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(wavesFaqLd())}</script>
      </Helmet>

      <Section tight className="sx-hero" labelledby="jw-h">
        <p className="il-eyebrow">القروبات الجماعية</p>
        <h1 className="il-h1" id="jw-h">انضم إلى القروب القادم</h1>
        <p className="il-lead">
          قروبات إنجليزي مباشرة أونلاين مع مدربين ومدربات سعوديين، والحصص {CLASS_TIME_AR}.
          يمكنك اختيار الباقة وتقديم طلبك في 5 دقائق تقريباً.
        </p>
      </Section>

      <Section tight labelledby="jw-waves-h" className="sx-sec">
        <h2 className="sx-h2" id="jw-waves-h">المقاعد المتبقية في القروب القادم</h2>
        <div className="sx-waves">
          {list.map((w) => (
            <WaveCard key={w.key || w.date || "next"} wave={w} seats={state.waves ? w.packages : null} loaded={state.loaded} />
          ))}
        </div>
        <p className="sx-note">
          الأسعار شهرية: أساس {PRICES.asas} ريال، وتميّز {fmt(PRICES.tamayuz)} ريال. عدد المقاعد يُقرأ مباشرة من نظام الحجز عند فتح الصفحة.
        </p>
      </Section>

      <Section tight labelledby="jw-lt-h" className="sx-sec">
        <div className="sx-fee">
          <h2 className="sx-h2" id="jw-lt-h">ما مستواك الحالي؟</h2>
          <p className="sx-fee-note">اختبار المستوى مجاني وقصير، ونتيجته تحدد القروب الأنسب لك.</p>
          <p className="sx-actions"><Button href="/level-test" variant="secondary">اختبار المستوى المجاني</Button></p>
        </div>
      </Section>

      <Section tight labelledby="jw-faq-h" className="sx-sec">
        <h2 className="sx-h2" id="jw-faq-h">أسئلة عن القروبات</h2>
        <div className="sx-faq">
          <Faq items={WAVES_FAQ.map((f) => ({ q: f.q, a: f.a }))} />
        </div>
      </Section>

      <Section tight labelledby="jw-cta-h" className="sx-sec">
        <div className="sx-box">
          <h2 className="sx-h2" id="jw-cta-h">ابدأ من الباقات</h2>
          <p>اختر الباقة اللي تناسبك واشترك مباشرة، ونحجز لك مقعداً في القروب المناسب لمستواك ووقتك.</p>
          <Button href="/#packages">شوف الباقات</Button>
        </div>
      </Section>
    </SprintShell>
  );
}

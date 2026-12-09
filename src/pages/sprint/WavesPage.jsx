import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import SprintShell from './SprintShell';
import { PRICES, fmt } from "../../content/prices.js";
import { toPortal } from "../../lib/portal";
import {
  CLASS_TIME_AR, FALLBACK_WAVES, WAVES_FAQ, WAVE_PACKAGES, sprintPost, waveParts, wavesFaqLd,
} from '../../content/sprintPages';

/**
 * /waves — «دفعات ديسمبر»: the two real start dates, the live remaining seats per package
 * (sprint-public → sprint_wave_seats: seats only, no personal data), and the one door: /join.
 */
function WaveCard({ wave, seats, loaded }) {
  const p = waveParts(wave.date);
  return (
    <article className="jw-wave" aria-label={wave.label_ar}>
      <p className="jw-wave-k">{wave.label_ar}</p>
      <h3 className="jw-wave-d">{p.weekday} {p.day} {p.month} {p.year}</h3>
      <p className="jw-wave-t">الحصص {CLASS_TIME_AR}</p>
      <div className="jw-pk">
        {WAVE_PACKAGES.map((pk) => {
          const s = seats?.[pk.id];
          return (
            <div key={pk.id} className="jw-pk-row">
              <div>
                <strong>{pk.name}</strong>
                <span className="jw-price"><bdi>{pk.price.toLocaleString('en-US')}</bdi> ريال {pk.note}</span>
              </div>
              <div className="jw-seats" aria-live="polite">
                {!loaded ? <span className="jw-muted">جارٍ تحميل المقاعد…</span>
                  : s ? (s.remaining > 0
                    ? <span>المقاعد المتبقية <strong><bdi>{s.remaining}</bdi></strong> من <bdi>{s.seats}</bdi></span>
                    : <span>اكتملت المقاعد. التقديم يضعك في قائمة الانتظار.</span>)
                    : <span className="jw-muted">تعذّر عرض المقاعد الآن</span>}
              </div>
              <a className="ja-btn ja-btn--primary jw-btn" href={toPortal(`/join?src=december_waves&wave=${wave.date}&pkg=${pk.id}`)}>
                التقديم على {pk.name}
              </a>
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
  const list = state.waves || FALLBACK_WAVES;
  return (
    <SprintShell chunk="WavesPage" waText="مرحباً، عندي سؤال عن دفعات ديسمبر">
      <Seo path="/waves" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(wavesFaqLd())}</script>
      </Helmet>

      <section className="jx-hero" aria-labelledby="jw-h">
        <p className="ja-kicker">دفعات ديسمبر</p>
        <h1 className="ja-h1" id="jw-h">دفعتان تبدأان في ديسمبر</h1>
        <p className="ja-lead">
          قروبات إنجليزي مباشرة أونلاين مع مدربين ومدربات سعوديين، والحصص {CLASS_TIME_AR}.
          يمكنك اختيار الدفعة والباقة وتقديم طلبك في 5 دقائق تقريباً.
        </p>
      </section>

      <section aria-labelledby="jw-waves-h">
        <h2 className="jx-h2" id="jw-waves-h">مواعيد البداية والمقاعد</h2>
        <div className="jw-waves">
          {list.map((w) => (
            <WaveCard key={w.date} wave={w} seats={state.waves ? w.packages : null} loaded={state.loaded} />
          ))}
        </div>
        <p className="jx-note">
          الأسعار شهرية: أساس {PRICES.asas} ريال، وتميّز {fmt(PRICES.tamayuz)} ريال. عدد المقاعد يُقرأ مباشرة من نظام الحجز عند فتح الصفحة.
        </p>
      </section>

      <section className="jx-fee" aria-labelledby="jw-lt-h">
        <h2 className="jx-h2" id="jw-lt-h">ما مستواك الحالي؟</h2>
        <p className="jx-fee-note">اختبار المستوى مجاني وقصير، ونتيجته تحدد القروب الأنسب لك.</p>
        <p><a className="ja-btn ja-btn--big jw-ghost" href="/level-test">اختبار المستوى المجاني</a></p>
      </section>

      <section aria-labelledby="jw-faq-h">
        <h2 className="jx-h2" id="jw-faq-h">أسئلة عن الدفعات</h2>
        <div className="jx-faq">
          {WAVES_FAQ.map((f) => (
            <details key={f.q} className="jx-qa">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="jx-cta" aria-labelledby="jw-cta-h">
        <h2 className="jx-h2" id="jw-cta-h">تقديم الطلب</h2>
        <p>الطلب يأخذ 5 دقائق تقريباً، وبعده نحجز لك مقعداً في القروب المناسب لمستواك ووقتك إن توفر، أو تأخذ رقمك في قائمة الانتظار.</p>
        <a className="ja-btn ja-btn--primary ja-btn--big" href={toPortal("/join?src=december_waves")}>انضم لقائمة الانتظار</a>
      </section>
    </SprintShell>
  );
}

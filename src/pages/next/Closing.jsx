import { useEffect, useState } from "react";
import V1Pricing from "../v1/V1Pricing";
import { V1WhoFor } from "../v1/V1Worth";
import { V1FAQ, V1Footer } from "../v1/V1Closing";
import { FINAL_CTA } from "../landing-v2/content";
import Giant from "./Giant";
import PackagesAnchor from "../../components/PackagesAnchor";
import Orb from "./Orb";
import DawnSun from "./DawnSun";
import { CTA_LABEL, FINAL_SUB_HOME, LEVEL_TEST_LINK, PERF_LABEL, PERF_OPTIONS, STORIES_SUB, TITLES } from "./copy";
import StoriesFeature from "../../components/stories/StoriesFeature";
import { STORIES } from "../../data/stories";
import { useCta } from "../v1/ctaContext";
import { bookingHref } from "../../lib/booking";
import { PAY_LABEL, PRICING_HASH, onPricingClick, usePayFirst } from "../../lib/payFirst";
import { PRICES, fmt } from "../../content/prices.js";

/**
 * The close: the homepage's pricing, fit and FAQ components, unchanged, inside
 * /next's ground; then the final call with the planet back, small, and the
 * homepage footer with the performance-mode control under it.
 */

/* `tops` (default true): the one packages section on the page opens with the two top tiers. */
export function Pricing({ tops = true } = {}) {
  return (
    <section id="fx-pricing" className="fx-block fx-block--pricing">
      <PackagesAnchor />
      <div className="fx-block-head">
        <Giant lines={TITLES.pricing} className="fx-center-title" />
      </div>
      <V1Pricing tops={tops} />
    </section>
  );
}

/**
 * «قصص طلابنا» — right after the price: the moment a visitor asks «does this
 * actually work?», a student answers in her own voice, before fit and FAQ.
 * Reads src/data/stories.js only; the page wraps it in StoriesProvider.
 */
export function Stories() {
  return (
    <section id="fx-stories" className="fx-block fx-block--stories st-scope" aria-labelledby="fx-stories-h">
      <div className="fx-block-head">
        <Giant id="fx-stories-h" lines={TITLES.stories} className="fx-center-title" />
        <p className="st-sub fx-rv fx-fade">{STORIES_SUB}</p>
      </div>
      <StoriesFeature stories={STORIES} />
    </section>
  );
}

/* `faq` (the homepage): its own waiting-list FAQ in place of the shared one. */
export function FitFaq({ faq, fit } = {}) {
  return (
    <>
      <div className="fx-block fx-block--fit">
        {fit ? <V1WhoFor data={fit} /> : <V1WhoFor />}
      </div>
      {faq || <section id="fx-faq" className="fx-block fx-block--faq">
        <div className="fx-block-head">
          <Giant lines={TITLES.faq} className="fx-center-title" />
        </div>
        <V1FAQ />
      </section>}
    </>
  );
}

/** `children` (/join) replaces the closing button — there it is the lead form itself. */
/* `dawn` (the «الفجر» homepage): the page's full dawn moment — the F sun fully
   risen over a strong horizon glow, in place of the planet. Same title, same call. */
export function Final({ gl, children, dawn = false, sub = null }) {
  const payFirst = usePayFirst();
  return (
    <section className={dawn ? "fx-final fx-final--dawn" : "fx-final"}>
      {dawn ? (
        <div className="fd-sky" aria-hidden="true">
          <div className="fd-glow" />
          <div className="fd-horizon" />
          <DawnSun id="dsf" className="fd-sun" />
        </div>
      ) : (
        <div className="fx-final-orb">
          <Orb variant="planet" gl={gl} scale={0.72} mark="center" />
        </div>
      )}
      <Giant lines={TITLES.final} className="fx-center-title fx-final-title" />
      <p className="fx-final-sub fx-rv fx-fade">{sub || (dawn ? FINAL_SUB_HOME : FINAL_CTA.sub)}</p>
      {children || (
        <div className="fx-rv fx-fade fx-final-actions">
          {payFirst ? (
            <a href={PRICING_HASH} onClick={onPricingClick} data-cta="final_subscribe" className="fx-btn fx-btn--primary fx-btn--lg">
              {PAY_LABEL}
              <span aria-hidden="true">←</span>
            </a>
          ) : (
            <a href={bookingHref()} data-open-form className="fx-btn fx-btn--primary fx-btn--lg">
              {CTA_LABEL}
              <span aria-hidden="true">←</span>
            </a>
          )}
          {/* The free placement test the meta description promises (/level-test). */}
          <a href="/level-test" data-cta="final_level_test" className="fx-quiet fx-final-test">
            {LEVEL_TEST_LINK}
          </a>
        </div>
      )}
    </section>
  );
}

// «آخر تحديث» under the homepage «باختصار» paragraph: the date its facts (prices, packages)
// were last checked against docs/seo/FACTS.md. Hand-set like /about; never the build time.
const HOME_UPDATED = { iso: "2026-12-09", ar: "9 ديسمبر 2026" };

const GUIDE_LINKS = [
  { href: "/prices", label: "الأسعار" },
  { href: "/guide/faq", label: "الأسئلة الشائعة" },
  { href: "/guide/how-it-works", label: "كيف تبدأ" },
  { href: "/guide/private-training", label: "التدريب الفردي" },
  { href: "/guide/about", label: "عن الأكاديمية" },
  { href: "/guide/ielts-preparation-online-saudi", label: "تحضير الآيلتس" },
  { href: "/guide/english-for-work-saudi", label: "إنجليزي الشغل" },
  { href: "/press", label: "للإعلام" },
  { href: "/en/about", label: "English", lang: "en" },
];

export function Footer({ mode, onMode }) {
  // /join (campaign) shares this footer; the free-tools link is homepage-only.
  const campaign = Boolean(useCta());
  // «وضع الأداء» is a testing control, not something a visitor should read:
  // shown only with ?debug=1. The automatic tier (perf.js) and ?tier= still work.
  // Decided after hydration, so the prerendered markup never carries it.
  const [debug, setDebug] = useState(false);
  useEffect(() => {
    try {
      setDebug(new URLSearchParams(window.location.search).get("debug") === "1");
    } catch {
      /* no URL API: stay hidden */
    }
  }, []);
  return (
    <div className="fx-footer">
      <V1Footer />
      {campaign ? null : (
        <>
          {/* «باختصار»: the homepage in one quotable paragraph (facts: docs/seo/FACTS.md). */}
          <p style={{ maxWidth: 760, margin: "0 auto", padding: "0 var(--fx-gut)", textAlign: "center", fontSize: 14, lineHeight: 2, color: "var(--fx-faint)" }}>
            <strong style={{ fontWeight: 600 }}>باختصار:</strong> أكاديمية طلاقة (Fluentia Academy) أكاديمية سعودية لتعليم
            الإنجليزي أونلاين للبالغين: حصص مباشرة عبر Google Meet في مجموعات صغيرة (7 طلاب كحد أقصى) أو تدريب فردي،
            ومنصّة تعلّم من Pre-A1 إلى C1. باقات الحصص المباشرة من {PRICES.asas} إلى {fmt(PRICES.fardi_intensive)} ر.س شهرياً، والاشتراك بالدفع مباشرة.
            {" "}آخر تحديث: <time dateTime={HOME_UPDATED.iso}>{HOME_UPDATED.ar}</time>.
          </p>
          {/* «دليل طلاقة» — the static fact pages at /guide/ (scripts/build-guide.mjs).
              Plain <a>: they are not router routes, so a full load is required. */}
          <nav aria-label="دليل طلاقة" style={{ margin: 0, padding: "0 var(--fx-gut)", textAlign: "center", fontSize: 14, lineHeight: 2.2 }}>
            <a href="/guide/" className="fx-quiet">دليل طلاقة: كل ما تحتاج معرفته</a>
            {GUIDE_LINKS.map((l) => (
              <span key={l.href}>
                <span aria-hidden="true"> · </span>
                <a href={l.href} className="fx-quiet" lang={l.lang}>{l.label}</a>
              </span>
            ))}
          </nav>
          <p style={{ margin: 0, padding: "0 var(--fx-gut)", textAlign: "center", fontSize: 14 }}>
            أدوات مجانية: <a href="/level-test" className="fx-quiet">اختبار تحديد المستوى</a>
            <span aria-hidden="true"> · </span>
            <a href="/verbs" className="fx-quiet">الأفعال الشاذة</a>
            <span aria-hidden="true"> · </span>
            <a href="https://app.fluentia.academy/free/stories" className="fx-quiet">قصص إنجليزية مجانية</a>
          </p>
        </>
      )}
      {debug ? (
      <div className="fx-perf" role="group" aria-label={PERF_LABEL}>
        <span className="fx-perf-label">{PERF_LABEL}</span>
        {PERF_OPTIONS.map((o, i) => (
          <span key={o.value} className="fx-perf-opt">
            {i > 0 ? <span aria-hidden="true"> / </span> : null}
            <button type="button" aria-pressed={mode === o.value} onClick={() => onMode(o.value)}>
              {o.label}
            </button>
          </span>
        ))}
      </div>
      ) : null}
    </div>
  );
}

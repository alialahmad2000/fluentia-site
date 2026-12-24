import { useEffect, useRef, useState } from "react";
import Giant from "../../next/Giant";
import { TITLES, STORIES_SUB } from "../../next/copy";
import StoriesFeature from "../../../components/stories/StoriesFeature";
import { STORIES } from "../../../data/stories";
import { Barrier, IMPACT_STATS, IMPACT_NOTE } from "../../next/Acts";
import { TITLES as NEXT_TITLES } from "../../next/copy";
import { GroupPrivate } from "../../next/JoinHome";
import { Marquee } from "../../next/PhoneSection";
import SceneLive from "../../next/SceneLive";
import { PRICING_HASH, SEE_PACKAGES, onPricingClick } from "../../../lib/payFirst";
import { MEETING_FEE_SAR } from "../../../content/paidMeeting";
import { TESTIMONIALS } from "./testimonials";

/**
 * /preview-light body (round 2, R2): everything between the packages and the fit/FAQ block, in the spec's order
 * (§13): student stories → كيف تبدأ؟ → one platform section → العائق ليس أنت → الأرقام كما هي → قروب أو فردي.
 * Rendered through NextLanding's preview-only `bodySlot`; the live homepage never reaches this file.
 */

/* ── a title in the page's Giant markup, with ONE gold word in the middle of a single line ── */
function GoldTitle({ id, before, gold, after }) {
  const word = (w, i, g) => (
    <span key={`${g ? "g" : "n"}${i}`}>
      <span className={`fx-w${g ? " pp-gold" : ""}`}>{w}</span>{" "}
    </span>
  );
  return (
    <h2 id={id} className="fx-giant fx-center-title pp-title">
      <span className="fx-line">
        {before.split(" ").map((w, i) => word(w, i, false))}
        {gold.split(" ").map((w, i) => word(w, i, true))}
        {after.split(" ").map((w, i) => word(w, i, false))}
      </span>
    </h2>
  );
}

/* ── §8 student stories: Malak's video story (unchanged) + three real text testimonials ── */
function PreviewStories() {
  return (
    <section id="fx-stories" className="fx-block fx-block--stories st-scope" aria-labelledby="fx-stories-h">
      <div className="fx-block-head">
        <Giant id="fx-stories-h" lines={TITLES.stories} className="fx-center-title" />
        <p className="st-sub fx-rv fx-fade">{STORIES_SUB}</p>
      </div>
      <StoriesFeature stories={STORIES} />
      {TESTIMONIALS.length ? (
        <ul className="pt-grid" aria-label="كلام طلابنا">
          {TESTIMONIALS.map((t) => (
            <li key={t.name} className="pt-card">
              <blockquote className="pt-quote">{t.quote}</blockquote>
              <div className="pt-who">
                <span className="pt-initial" aria-hidden="true">{t.name.charAt(0)}</span>
                <p>
                  <b>{t.name}</b>
                  <span>{t.context}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

/* ── §6 كيف تبدأ؟ ── */
const STEPS = [
  { t: "تختار باقتك وتدفع", d: "بمدى أو Apple Pay أو البطاقة، خلال دقيقة." },
  { t: "تكمّل بياناتك", d: "اسمك وهدفك ووقتك المناسب." },
  { t: "نحدد مستواك ونوجّهك للمسار المناسب", d: "ويتواصل معك فريقنا لترتيب أول حصة." },
];
function PreviewSteps() {
  return (
    <section id="fx-steps" className="fx-block ps" aria-labelledby="ps-h">
      <div className="fx-block-head">
        <Giant id="ps-h" lines={[{ text: "كيف", tone: "cream" }, { text: "تبدأ؟", tone: "ice" }]} className="fx-center-title" />
      </div>
      <ol className="ps-list">
        {STEPS.map((s, i) => (
          <li key={s.t} className="ps-step">
            <span className="ps-n" aria-hidden="true">{i + 1}</span>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </li>
        ))}
      </ol>
      <div className="ps-cta">
        <a href={PRICING_HASH} onClick={onPricingClick} data-cta="steps_packages" className="fx-btn fx-btn--primary">
          {SEE_PACKAGES}
          <span aria-hidden="true">←</span>
        </a>
      </div>
    </section>
  );
}

/* ── §7 one platform section: four features, each on its real recording ── */
const FEATURES = [
  { key: "library", title: "مكتبة طلاقة", text: "روايات أصلية على مستواك. تضغط أي جملة وتطلع ترجمتها، أو تسمع الفصل بصوت الراوي.", video: "/next/novel.mp4", poster: "/next/novel.webp" },
  { key: "podcast", title: "بودكاست طلاقة", text: "حلقات بنص يتحرّك مع الصوت، وترجمة كل جملة تحتها.", video: "/next/podcast.mp4", poster: "/next/podcast.webp" },
  { key: "scenes", title: "مشاهد", text: "تتعلّم من مقاطع أفلام ومسلسلات حقيقية، بترجمة عربية سطر بسطر.", scenes: true },
  { key: "speak", title: "المحادثة مع ليلى", text: "محادثة صوتية بالإنجليزي بالذكاء الاصطناعي في موضوع تختاره، وبالنهاية درجتك وتصحيحاتك مشروحة بالعربي.", video: "/next/speak.mp4", poster: "/next/speak.webp" },
];

/* A real screen recording: the poster at once, the clip only while it is on screen (never with reduced motion / low tier) */
function ScreenVideo({ src, poster, still }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || still || !("IntersectionObserver" in window)) return undefined;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!v.getAttribute("src")) { v.setAttribute("src", src); v.load(); }
        const p = v.play();
        if (p && p.catch) p.catch(() => {});
      } else v.pause();
    }, { rootMargin: "150px 0px", threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [src, still]);
  /* Phase 1 (2026-12-15): the poster is a lazy <img> under a transparent <video>, not the video's `poster`
   * attribute. A poster is fetched at once, wherever the video is on the page, so the three posters (~170 KB)
   * competed with the hero image for the first-screen bandwidth. Same pixels: the img fills the screen exactly
   * like the poster did (cover), and the video paints over it from its first frame. */
  return (
    <>
      <img src={poster} alt="" aria-hidden="true" loading="lazy" decoding="async" width="780" height="1688"
        style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
      <video ref={ref} className="fx-dev-video" style={{ position: "relative", background: "transparent" }} muted loop playsInline preload="none" aria-hidden="true" disablePictureInPicture />
    </>
  );
}

function PreviewPlatform({ tier, logos }) {
  const still = tier === "low";
  return (
    <section id="fx-platform" className="fx-block pp" aria-labelledby="pp-h">
      <div className="fx-block-head">
        <GoldTitle id="pp-h" before="تعلّمك" gold="ما يوقف" after="بعد الحصة" />
        <p className="pp-sub">أدوات تساعدك تكمل تعلّمك بين الحصص.</p>
      </div>
      <ul className="pp-grid">
        {FEATURES.map((f) => (
          <li key={f.key} className="pp-feat">
            <div className="pp-dev fx-dev fx-dev--phone" aria-hidden={f.scenes ? undefined : "true"}>
              <div className="fx-dev-body">
                <span className="fx-phone-island" aria-hidden="true" />
                <div className="fx-dev-screen">
                  {f.scenes ? <SceneLive near={false} active={false} still /> : <ScreenVideo src={f.video} poster={f.poster} still={still} />}
                </div>
              </div>
            </div>
            <div className="pp-txt">
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="pp-more">وفيها بعد: تقييم فوري بالذكاء الاصطناعي لنطقك وكتابتك، ومراجعة يومية للمفردات، وتسجيل حصصك داخل كل وحدة.</p>
      <Marquee logos={logos} />
    </section>
  );
}

/* ── §9 العائق ليس أنت: three quick rows, one short line each (no «الحاجز — / المسار — / المدرّب —» prefixes) ── */
const BARRIER_SHORT = [
  { pain: "حفظت قواعد… وما تكلّمت", answer: "نبدأ بالكلام من أول حصة، عشان الكلمات اللي عندك تطلع وقت الحاجة، حتى مع الخوف من الغلط." },
  { pain: "كلاس واحد لـ 20 طالب", answer: "قروب صغير بحد أقصى 7 طلاب، عشان المدرّب يتابع كل طالب." },
  { pain: "بدون متابعة… تنسى وترجع تبدأ", answer: "مدرّب سعودي يتابعك بين الحصص، مو بس وقت الحصة." },
];

/* ── §12 الأرقام كما هي: the real numbers are in the markup (prerender, no-JS, crawlers) and are never
 * zeroed. With JS + motion allowed, a number that scrolls into view counts up from a floor (20 % of its
 * value, so it can never read «+0»); anything not yet seen, a slow scroll, reduced motion, a still tier
 * all keep the real value on screen. ── */
const fmt = (n) => n.toLocaleString("en-US");
const COUNT_MS = 1400;
function PreviewStats({ still = false }) {
  const listRef = useRef(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    if (still || !("IntersectionObserver" in window) || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return undefined;
    const rows = [...list.querySelectorAll("[data-to]")];
    const rafs = new Set();
    const run = (row) => {
      const to = Number(row.dataset.to);
      const out = row.querySelector(".fx-stat-n");
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / COUNT_MS);
        const e = 1 - Math.pow(1 - k, 4);
        out.textContent = fmt(Math.round(to * (0.2 + 0.8 * e)));
        if (k < 1) rafs.add(requestAnimationFrame(step));
        else out.textContent = fmt(to);
      };
      rafs.add(requestAnimationFrame(step));
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        run(e.target);
      });
    }, { threshold: 0.6 });
    rows.forEach((r) => io.observe(r));
    return () => {
      io.disconnect();
      rafs.forEach((id) => cancelAnimationFrame(id));
      rows.forEach((r) => { r.querySelector(".fx-stat-n").textContent = fmt(Number(r.dataset.to)); });
    };
  }, [still]);
  return (
    <section id="fx-stats" className="fx-act fx-act--stats fx-impact" aria-labelledby="fx-stats-h">
      <div className="fx-impact-wrap">
        <Giant id="fx-stats-h" lines={NEXT_TITLES.stats} className="fx-impact-title" />
        <ul ref={listRef} className="fx-stats fx-impact-grid">
          {IMPACT_STATS.map((s, i) => (
            <li key={s.label} className="fx-stat fx-impact-cell fx-rv" data-to={s.to} style={{ "--d": `${i * 120}ms` }}>
              <span className="fx-stat-num" dir="ltr">
                <span className="fx-stat-pre">+</span>
                <span className="fx-stat-n">{fmt(s.to)}</span>
              </span>
              <span className="fx-stat-label">{s.label}</span>
            </li>
          ))}
        </ul>
        <p className="fx-impact-note fx-rv fx-fade">{IMPACT_NOTE}</p>
      </div>
    </section>
  );
}

/* ── §5 the initial meeting is optional (قروب أو فردي block + the FAQ answer) ── */
export const LANES_COPY = {
  lede: "المسار اللي يناسب هدفك ووقتك موجود، ونحدد مستواك ونوجّهك للمسار المناسب بعد الاشتراك.",
  privatePts: [
    "حصص لك وحدك مع مدرّبك",
    "مواعيد حسب جدولك",
    "تقدر تشترك مباشرة، أو تبدأ بلقاء مبدئي مع د. علي إذا حاب تتكلم قبل",
    "يناسب IELTS والإنجليزي للشغل والمحادثة",
  ],
  meet: {
    title: "اللقاء المبدئي للتدريب الفردي",
    lines: [
      "تبي تبدأ مباشرة؟ اختر باقتك الفردية واشترك الحين.",
      `باقي عندك سؤال قبل الاشتراك؟ لقاء مع د. علي من 15 إلى 20 دقيقة على Google Meet، يسمع إنجليزيك ويقول لك وش يناسبك. هو لقاء، مو حصة تجريبية، ورسومه ${MEETING_FEE_SAR} ريال تنخصم من أول شهر.`,
      "اللقاء اختياري، وما يلزمك بالاشتراك.",
    ],
    feeLabel: "رسوم حجز اللقاء",
    feeNote: "تُخصم من أول شهر عند اشتراكك",
  },
};

/** The body, in the spec's final order. `getItems` = «وش تاخذ في الحالتين». */
export function previewBody({ tier, logos, getItems }) {
  return (
    <>
      <PreviewStories />
      <PreviewSteps />
      <PreviewPlatform tier={tier} logos={logos} />
      <Barrier rows={BARRIER_SHORT} />
      <PreviewStats still={tier === "low"} />
      <GroupPrivate getItems={getItems} copy={LANES_COPY} />
    </>
  );
}

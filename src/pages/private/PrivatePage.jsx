/**
 * /private — the 1:1 programmes, lived before the call (indexable; paid ads land here).
 *
 * Inner-light P5 (2026-12-21): the premium page of the light system. Built on <LightPage>
 * (src/inner-light) like every converted page: the shared light header and footer, the
 * homepage tokens, flat solid colours only. The page's own pieces live in private.css
 * (`pv-` classes, scoped under `.pv`): the «أنت» diagram, the plan comparison, the field
 * specimen, the week strip and the closing band.
 *
 * Packages appear ONCE, in the comparison (#compare): the two plans side by side, built on the
 * homepage card data (src/content/packagesSection.js CARDS: names, «لمين هذي الباقة؟», durations,
 * the IELTS line) plus this page's own comparison rows (privateContent.js COMPARE).
 *
 * Kept exactly as before: every heading, text, link, `?src=`, the JSON-LD (built from the same
 * strings), TikTok PageView on mount, the story viewer, trial_band_* events, faq_open (from
 * <LightPage>, same question_id), the FAQ #hash deep link, the sticky bar's rules.
 * The on-page PrivateLeadForm is still not rendered (file kept): 1:1 training starts at checkout.
 * Facts: PRICING + Ali's package spec only — see privateContent.js.
 */
import { useEffect, useRef, useState } from "react";
import { Check, Minus } from "lucide-react";
import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo";
import { LightPage } from "../../inner-light";
import BuyButton from "../checkout/BuyButton";
import { registerAttrObj } from "../../register/attrs";
import { StudentLine } from "../../components/pricing/TopTiers";
import StoriesProvider from "../../components/stories/StoriesProvider";
import StoriesFeature from "../../components/stories/StoriesFeature";
import "../../components/stories/stories.css";
import { storiesFor, storyPath } from "../../data/stories";
import { track } from "../../lib/track";
import { SPECIMENS } from "../v1/trialSpecimens";
import { CARDS, COPY as PK } from "../../content/packagesSection.js";
import {
  PACKAGES, HERO, ORBIT, TEAM, CURRICULUM, WEEK, COMPARE,
  FIT, FAQ_PRIVATE, FINAL, STICKY, ANSWER, QUICK, FORM, JUMP, AFTER, GOALS_LINE,
} from "./privateContent";
import { faqLd } from "../../content/faq.js";
import "./private.css";

// Stories from 1:1 students — beside «منهج مبني على مجالك».
const PRIVATE_STORIES = storiesFor("private");

// JSON-LD (SEO/GEO phase 3 B). The FAQPage is built from the very strings the FAQ shows,
// so schema and visible text can never drift. The Service lists the two real monthly
// prices from PRICING (no «from» price, no rating). Provider = the one Organization node.
const SITE = "https://fluentia.academy";
const ORG = { "@id": `${SITE}/#organization` };
const FAQ_LD = faqLd("private");
const SERVICE_LD = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${SITE}/private#service`,
  name: "التدريب الفردي في الإنجليزي من أكاديمية طلاقة",
  serviceType: "Private online English training",
  description: ANSWER.text.replace(/^باختصار: /, ""),
  url: `${SITE}/private`,
  provider: ORG,
  areaServed: [{ "@type": "City", name: "Riyadh", containedInPlace: { "@type": "Country", name: "Saudi Arabia" } }, { "@type": "Country", name: "Saudi Arabia" }],
  availableLanguage: ["ar", "en"],
  offers: PACKAGES.map((p) => ({
    "@type": "Offer",
    name: p.name,
    price: String(p.price),
    priceCurrency: "SAR",
    priceSpecification: { "@type": "UnitPriceSpecification", price: String(p.price), priceCurrency: "SAR", unitText: "شهرياً", billingDuration: "P1M" },
    url: `${SITE}/private`,
    availability: "https://schema.org/LimitedAvailability",
    seller: ORG,
  })),
};

const CRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "أكاديمية طلاقة", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "تدريب إنجليزي فردي", item: `${SITE}/private` },
  ],
};

const JOIN_LABEL = "ابدأ التدريب الفردي";
const JOIN_LABEL_INT = "ابدأ التدريب الفردي المكثّف";
const MEETING_LINE = "تبي تتكلم معنا قبل؟ احجز لقاء مبدئي بـ 53 ريال تنخصم من أول شهر.";
const joinHref = (pkg) => `/checkout/${pkg === "fardi_intensive" ? "intensive" : "private"}?src=private`;
/** The page's two doors, always in this order: المكثّف is the main button, التدريب الفردي the second choice (N4). */
const JoinPair = () => (
  <>
    <a href={joinHref("fardi_intensive")} className="il-btn il-btn--primary">{JOIN_LABEL_INT} <span aria-hidden="true">←</span></a>
    <a href={joinHref()} className="il-btn il-btn--secondary">{JOIN_LABEL} <span aria-hidden="true">←</span></a>
  </>
);
const COOKIE_DIALOG = '[aria-labelledby="fluentia-cookie-title"]';
const ROTATE_MS = 5200;

/** The two plans of the comparison: this page's data (PACKAGES/COMPARE) joined to the homepage card (CARDS). */
const [INT_PKG, FARDI_PKG] = PACKAGES;
const PLANS = [
  // N4: المكثّف first (the right column) and navy. `short` labels its values on phones, mid-scroll.
  { key: "int", pkg: INT_PKG, card: CARDS.intensive, badge: CARDS.intensive.label, short: "المكثّف", navy: true },
  { key: "vip", pkg: FARDI_PKG, card: CARDS.fardi, badge: "مرن", short: "الفردي", navy: false },
];
const [PRICE_ROW, ...SPEC_ROWS] = COMPARE.rows;
/** Rows the homepage cards state for both plans, in the cards' own words. */
const split = (s) => { const i = s.indexOf(": "); return [s.slice(0, i), s.slice(i + 2)]; };
const IELTS_LINE = "تحضير الآيلتس داخل الباقة بنفس السعر";
const EXTRA_ROWS = [
  { label: split(PK.liveDur)[0], both: split(PK.liveDur)[1] },
  { label: split(PK.practiceDur)[0], both: split(PK.practiceDur)[1] },
  { label: "تحضير الآيلتس", both: "داخل الباقة بنفس السعر" },
];
// guard: the IELTS row repeats the card line verbatim, so it must still be on both cards
const IELTS_ON_BOTH = CARDS.fardi.inside.includes(IELTS_LINE) && CARDS.intensive.inside.includes(IELTS_LINE);

/** «(Fluentia Academy)» inside Arabic text: one unbroken, isolated run so the brackets never flip. */
/** Keep «د. علي» on one line (a lone «د.» at a line end reads as a typo). Text is unchanged. */
function KeepDr({ text }) {
  const parts = String(text).split("د. علي");
  if (parts.length < 2) return text;
  return parts.flatMap((p, i) => (i ? [<span key={i} className="il-nw">د. علي</span>, p] : [p]));
}

function AnswerText({ text }) {
  const BRAND = "(Fluentia Academy)";
  const i = text.indexOf(BRAND);
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <span className="il-nw">(<bdi>Fluentia Academy</bdi>)</span>
      {text.slice(i + BRAND.length)}
    </>
  );
}

/** The shared cookie banner (AppShell) sits where the sticky bar would. */
function useCookieBannerOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const check = () => setOpen(!!document.querySelector(COOKIE_DIALOG));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return open;
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ─── Hero figure: «أنت» with the four around it. Flat: solid hairlines drawn in once (CSS only). ─── */
function TeamFigure() {
  const R = 36; // % of the box, centre to node
  const at = (deg) => {
    const a = (deg * Math.PI) / 180;
    return { x: 50 + R * Math.sin(a), y: 50 - R * Math.cos(a) };
  };
  return (
    <figure className="pv-fig" aria-label="فريقك: معلمك الخاص، مرشدك الأكاديمي، منهجك المصمم، والمنصّة — حولك أنت">
      <div className="pv-fig-box">
        <svg className="pv-fig-svg" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="pv-fig-ring" cx="50" cy="50" r={R} />
          <circle className="pv-fig-ring pv-fig-ring--in" cx="50" cy="50" r="22" />
          {ORBIT.map((n, i) => {
            const p = at(n.angle);
            return (
              <line
                key={n.id}
                className="pv-fig-line"
                x1="50" y1="50" x2={p.x.toFixed(2)} y2={p.y.toFixed(2)}
                pathLength="1"
                style={{ animationDelay: `${150 + i * 110}ms` }}
              />
            );
          })}
          {ORBIT.map((n) => {
            const p = at(n.angle);
            return <circle key={n.id} className={`pv-fig-dot is-${n.tone}`} cx={p.x.toFixed(2)} cy={p.y.toFixed(2)} r="1.1" />;
          })}
        </svg>
        <div className="pv-fig-core"><span>أنت</span></div>
        {ORBIT.map((n, i) => {
          const p = at(n.angle);
          return (
            <div
              key={n.id}
              className={`pv-fig-node is-${n.tone} ${p.y < 50 ? "is-up" : "is-down"}`}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, animationDelay: `${450 + i * 110}ms` }}
            >
              {n.label}
            </div>
          );
        })}
      </div>
    </figure>
  );
}

/** `**word**` → the taught term, marked. */
function MarkedLine({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <mark key={i} className="pv-mark">{part.slice(2, -2)}</mark>
      : <span key={i}>{part}</span>,
  );
}

/* ─── «لكل مهنة إنجليزيتها الخاصة.» — a real lesson specimen per field (same data and events as V1TrialBand) ─── */
function FieldSpecimen() {
  const [i, setI] = useState(0);
  const [touched, setTouched] = useState(false);
  const timer = useRef(null);
  const sectionRef = useRef(null);

  // Rotates on its own until the visitor takes over; never under reduced motion.
  useEffect(() => {
    if (touched || reducedMotion()) return undefined;
    timer.current = setInterval(() => setI((n) => (n + 1) % SPECIMENS.length), ROTATE_MS);
    return () => clearInterval(timer.current);
  }, [touched]);
  const pick = (n) => { setTouched(true); clearInterval(timer.current); setI(n); };

  // trial_band_view: a third of the band on screen, once per session (as on every page with the band).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    try { if (sessionStorage.getItem("flu_trial_band_seen")) return undefined; } catch { /* count it */ }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      try { sessionStorage.setItem("flu_trial_band_seen", "1"); } catch { /* ignore */ }
      track("trial_band_view", { page_path: window.location.pathname });
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const onPickClick = (n) => {
    pick(n);
    track("trial_band_select", { field: SPECIMENS[n].slug });
  };

  const s = SPECIMENS[i];
  return (
    <section id="trial" className="il-section pv-sec pv-field" ref={sectionRef} aria-labelledby="pv-field-h">
      <div className="il-wrap">
        <div className="pv-field-grid">
          <div className="pv-field-say">
            <p className="pv-eyebrow">قبل أن تقرّر</p>
            <h2 id="pv-field-h" className="il-h2">لكل مهنة إنجليزيتها الخاصة.</h2>
            <p className="il-lead">
              لا شيء منها في كتاب عام، ولا في معهد يعطي الجميع نفس الملف.
              اختر مجالاً وانظر بنفسك.
            </p>
            <p className="pv-pickhead" aria-hidden="true">اختر مجالاً</p>
            <div className="pv-chips" role="group" aria-label="اختر مجالاً">
              {SPECIMENS.map((sp, n) => (
                <button
                  key={sp.slug}
                  type="button"
                  className="pv-chip"
                  aria-pressed={n === i}
                  onClick={() => onPickClick(n)}
                  onMouseEnter={() => pick(n)}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pv-field-show">
            <article className="pv-spec" key={s.slug} aria-live="polite">
              <div className="pv-spec-cover">
                <img src={`/worlds/${s.slug}.jpg`} alt="" loading="lazy" decoding="async" width="640" height="300" />
              </div>
              <div className="pv-spec-head">
                <span className="pv-spec-no">01</span>
                <div>
                  <p className="pv-spec-unit">{s.unitAr}</p>
                  <p className="pv-spec-unit-en" dir="ltr">{s.unitEn}</p>
                </div>
              </div>
              <p className="pv-spec-line" dir="ltr" lang="en"><MarkedLine text={s.line} /></p>
              <dl className="pv-spec-terms">
                {s.terms.map(([en, ar]) => (
                  <div className="pv-spec-term" key={en}>
                    <dt dir="ltr" lang="en">{en}</dt><dd>{ar}</dd>
                  </div>
                ))}
              </dl>
              <div className="pv-spec-ask">
                <p className="pv-spec-ask-l">سؤال من الدرس</p>
                <p className="pv-spec-ask-q" dir="ltr" lang="en">{s.q}</p>
                <p className="pv-spec-ask-ar">{s.qAr}</p>
              </div>
            </article>
          </div>

          <div className="pv-field-cta">
            <a href={joinHref("fardi_intensive")} className="il-btn il-btn--primary">{JOIN_LABEL_INT} <span aria-hidden="true">←</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Cell({ v }) {
  if (v === true) return <span className="pv-yes"><Check size={18} strokeWidth={2.2} aria-hidden="true" /><span className="il-sr">مشمول</span></span>;
  if (v === false) return <span className="pv-no"><Minus size={18} aria-hidden="true" /><span className="il-sr">غير مشمول</span></span>;
  return <span>{v}</span>;
}

/* ─── The two plans, side by side: the only place packages appear on this page ─── */
function PlanCompare() {
  const rows = [...SPEC_ROWS.slice(0, 2), ...EXTRA_ROWS.slice(0, 2), ...SPEC_ROWS.slice(2), ...(IELTS_ON_BOTH ? EXTRA_ROWS.slice(2) : [])];
  return (
    <div className="pv-cmp-wrap">
      <table className="pv-cmp">
        <caption className="il-sr">مقارنة بين {INT_PKG.name} و{FARDI_PKG.name}</caption>
        <thead>
          <tr>
            <td className="pv-cmp-corner" />
            {PLANS.map((p) => (
              <th key={p.key} scope="col" className={`pv-plan${p.navy ? " is-navy" : ""}`}>
                <span className="pv-plan-badge">{p.badge}</span>
                <span className="pv-plan-name">{p.pkg.name}</span>
                <span className="pv-plan-desc">{p.card.desc}</span>
                <span className="pv-plan-price">
                  <span className="il-sr">{PRICE_ROW.label}: </span>
                  <b>{p.pkg.price.toLocaleString("en-US")}</b>{"\u00a0"}<span className="pv-plan-cur">ر.س</span>{" "}<span className="pv-plan-per">/{"\u00a0"}شهرياً</span>
                </span>
                <span className="pv-plan-value"><b>{p.card.valueLine[0]}</b> <span>{p.card.valueLine[1]}</span></span>
                <span className="pv-plan-marks" aria-hidden="true">{p.card.sessions.map((n, k) => Array.from({ length: n }, (_, i) => <i key={`${k}-${i}`} className={k ? "is-o" : undefined} />))}</span>
                {p.card.result ? <span className="pv-plan-result">{p.card.result}</span> : null}
                <BuyButton slug={p.card.slug} src="private_compare" />
                <a {...registerAttrObj({ pkg: p.pkg.id === "fardi_intensive" ? "intensive" : "private", from: "private_card_secondary" })} className="pv-plan-reg">محتار؟ سجّل اهتمامك ونتواصل معك</a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className={r.both !== undefined ? "pv-cmp-both" : undefined}>
              <th scope="row">{r.label}</th>
              {PLANS.map((p) => (
                <td key={p.key} className={p.navy ? "is-navy" : undefined} data-plan={p.short}>
                  <Cell v={r.both !== undefined ? r.both : r[p.key]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className="pv-cmp-corner" />
            {PLANS.map((p) => (
              <td key={p.key} className={p.navy ? "is-navy" : undefined}>
                <a href={joinHref(p.pkg.id)} className="pv-plan-start">
                  {p.key === "int" ? JOIN_LABEL_INT : JOIN_LABEL}
                </a>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/** The FAQ: native <details> (works with no JS), the shared light look; a #faq-… hash opens and shows its question. */
function PrivateFaq() {
  useEffect(() => {
    const k = decodeURIComponent(window.location.hash.slice(1));
    if (!k || !FAQ_PRIVATE.items.some((it) => it.anchor === k)) return;
    const d = document.getElementById(k);
    if (d && d.tagName === "DETAILS") {
      d.open = true;
      requestAnimationFrame(() => d.scrollIntoView({ block: "start" }));
    }
  }, []);
  const onToggle = (e, anchor) => {
    if (e.currentTarget.open && anchor) window.history.replaceState(null, "", `#${anchor}`);
  };
  return (
    <section id="faq" className="il-section pv-sec" aria-labelledby="pv-faq-h">
      <div className="il-wrap pv-faq-wrap">
        <div className="pv-sec-head">
          <h2 id="pv-faq-h" className="il-h2">{FAQ_PRIVATE.headline}</h2>
        </div>
        <div className="pv-faq">
          {FAQ_PRIVATE.items.map((it) => (
            <details key={it.q} className="pv-faq-item faq-item" id={it.anchor || undefined} onToggle={(e) => onToggle(e, it.anchor)}>
              <summary>
                <span className="pv-faq-q">{it.q}</span>
                <span className="pv-faq-plus" aria-hidden="true">+</span>
              </summary>
              <div className="pv-faq-a">
                <p>{it.a}</p>
                {it.more ? <p><a href={it.more.href} className="il-link">{it.more.label}</a></p> : null}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── «لمن هذا البرنامج»: each package's people, then who it suits and who it does not ─── */
function WhoFor() {
  return (
    <section id="whofor" className="il-section pv-sec pv-who-sec" aria-labelledby="pv-fit-h">
      <div className="il-wrap">
        <div className="pv-sec-head">
          <p className="pv-eyebrow">{FIT.eyebrow}</p>
          <h2 id="pv-fit-h" className="il-h2">{FIT.headline}</h2>
        </div>
        <div className="pv-who">
          {PLANS.map((p) => (
            <div key={p.key} className={`pv-who-col${p.navy ? " is-top" : ""}`}>
              <h3 className="pv-who-name">{p.pkg.name}</h3>
              <p className="pv-who-nums">{p.card.desc}</p>
              <p className="pv-who-q">{PK.who}</p>
              <ul>{p.card.who.map((w) => <li key={w}>{w}</li>)}</ul>
            </div>
          ))}
        </div>

        <div className="pv-fit">
          <p className="pv-fit-intro">{FIT.intro}</p>
          <div className="pv-fit-col is-yes">
            <h3 className="pv-fit-h">{FIT.forYou.title}</h3>
            <ul>
              {FIT.forYou.items.map((x) => (
                <li key={x}><span className="pv-fit-ic" aria-hidden="true"><Check size={14} strokeWidth={2.6} /></span>{x}</li>
              ))}
            </ul>
          </div>
          <div className="pv-fit-col is-no">
            <h3 className="pv-fit-h">{FIT.notForYou.title}</h3>
            <ul>
              {FIT.notForYou.items.map((x) => (
                <li key={x}><span className="pv-fit-ic" aria-hidden="true"><Minus size={14} strokeWidth={2.6} /></span>{x}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="pv-fit-alt">
          تدور على مجموعة صغيرة بسعر أقل؟{" "}
          <a href={FIT.groupLink.href} className="pv-tlink pv-tlink--strong pv-tap">{FIT.groupLink.label} ←</a>
        </p>
      </div>
    </section>
  );
}

/* ─── The week: both plans on the same five days (the days are an example) ─── */
function WeekCalendar() {
  const plans = [
    { key: "int", name: PLANS[0].short, caption: WEEK.perWeek.int, kinds: WEEK.days.map((d) => d.kind) },
    { key: "vip", name: PLANS[1].short, caption: WEEK.perWeek.vip, kinds: WEEK.fardiDays },
  ];
  return (
    <div className="pv-cal" role="table" aria-label="أسبوع توضيحي في التدريب الفردي المكثّف والتدريب الفردي">
      <div className="pv-cal-row is-head" role="row">
        <span className="pv-cal-corner" role="columnheader"><span className="il-sr">اليوم</span></span>
        {plans.map((p) => (
          <span key={p.key} className="pv-cal-plan" role="columnheader">
            <b>{p.name}</b>
            <span>{p.caption}</span>
          </span>
        ))}
      </div>
      {WEEK.days.map((d, i) => (
        <div key={d.day} className="pv-cal-row" role="row">
          <span className="pv-cal-day" role="rowheader">{d.day}</span>
          {plans.map((p) => {
            const kind = p.kinds[i];
            const c = kind ? WEEK.chips[kind] : null;
            return c ? (
              <span key={p.key} className={`pv-cal-cell is-${kind}`} role="cell">
                <b>{c.title}</b>
                <span>{c.who}</span>
              </span>
            ) : (
              <span key={p.key} className="pv-cal-cell is-free" role="cell"><span aria-hidden="true">—</span><span className="il-sr">{WEEK.free}</span></span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function PrivatePage() {
  const [formInView, setFormInView] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const formRef = useRef(null);
  const cookieOpen = useCookieBannerOpen();

  useEffect(() => {
    // Parity with /join: TikTok PageView for a paid landing.
    if (window.ttq) { try { window.ttq.page(); } catch (e) { /* pixel is best-effort */ } }
  }, []);

  // Sticky bar: only past the hero (its own buttons are the CTA there), never while the start card is on screen.
  useEffect(() => {
    const el = formRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => setFormInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const on = () => setPastHero(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Any `[data-open-form]` trigger (shared pieces) still goes straight to checkout, as before.
  useEffect(() => {
    const onClick = (e) => {
      const trigger = e.target.closest?.("[data-open-form]");
      if (!trigger) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === "number" && e.button !== 0)) return;
      e.preventDefault();
      window.location.assign(joinHref(trigger.getAttribute("data-tier")));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const stickyOn = pastHero && !formInView && !cookieOpen;

  return (
    <StoriesProvider stories={PRIVATE_STORIES}>
      <LightPage path="/private" chunk="PrivatePage" className="pv">
        <Seo path="/private" />
        <Helmet>
          <script type="application/ld+json">{JSON.stringify(SERVICE_LD)}</script>
          <script type="application/ld+json">{JSON.stringify(FAQ_LD)}</script>
          <script type="application/ld+json">{JSON.stringify(CRUMB_LD)}</script>
        </Helmet>

        {/* ── Hero ── */}
        <section id="top" className="pv-hero" aria-labelledby="pv-h1">
          <div className="il-wrap pv-hero-grid">
            <div className="pv-hero-copy">
              <p className="pv-badge">{HERO.badge}</p>
              <h1 id="pv-h1" className="il-h1 pv-h1">{HERO.h1}</h1>
              <p className="pv-line">{HERO.line}</p>
              <p className="il-lead pv-sub">{HERO.sub}</p>
              <div className="pv-ctas">
                <JoinPair />
              </div>
              <p className="pv-hero-links">
                <a href="/meeting?src=private" className="pv-tlink">{MEETING_LINE}</a>
                {" "}
                <a href="#compare" className="pv-tlink pv-tlink--strong">{HERO.secondary}</a>
              </p>
            </div>
            <TeamFigure />
          </div>
        </section>

        {/* ── In this page ── */}
        <nav className="pv-jump" aria-label={JUMP.label}>
          <div className="il-wrap">
            <ul>
              {JUMP.items.map((j) => <li key={j.href}><a href={j.href}>{j.text}</a></li>)}
            </ul>
          </div>
        </nav>

        <WhoFor />

        {/* ── Team ── */}
        <section id="team" className="il-section pv-sec pv-team-sec" aria-labelledby="pv-team-h">
          <div className="il-wrap pv-split">
            <div className="pv-sec-head">
              <h2 id="pv-team-h" className="il-h2">{TEAM.h2}</h2>
              <p className="il-lead">{TEAM.intro}</p>
            </div>
            <ul className="pv-team">
              {TEAM.items.map((t) => (
                <li key={t.title} className={`pv-role is-${t.icon}`}>
                  <span className="pv-role-key" aria-hidden="true" />
                  <div>
                    <h3 className="pv-role-t">{t.title}</h3>
                    {t.tag ? <p className="pv-tag">{t.tag}</p> : null}
                    <p className="pv-role-b">{t.body}</p>
                    {t.note ? <p className="pv-role-note">{t.note}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Week ── */}
        <section id="week" className="il-section pv-sec pv-week-sec" aria-labelledby="pv-week-h">
          <div className="il-wrap">
            <div className="pv-sec-head">
              <h2 id="pv-week-h" className="il-h2">{WEEK.h2}</h2>
              <p className="il-lead">{WEEK.lead}</p>
            </div>
            <WeekCalendar />
            <p className="pv-week-note">{WEEK.note} {PK.liveDur.replace("الحصص المباشرة", "الحصة")}، و{PK.practiceDur.replace("جلسات الممارسة", "جلسة الممارسة")}.</p>
            <div className="pv-week-int">
              <div>
                <p className="pv-week-cap">{WEEK.intro}</p>
                <p className="pv-week-line">{WEEK.line}</p>
              </div>
              <dl className="pv-stats">
              {WEEK.stats.map((s) => (
                <div key={s.label} className="pv-stat">
                  <dt className="pv-stat-v">{s.value}</dt>
                  <dd className="pv-stat-l">{s.label}</dd>
                </div>
              ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ── Curriculum: built from the field and the goal ── */}
        <section id="curriculum" className="il-section pv-sec" aria-labelledby="pv-cur-h">
          <div className="il-wrap">
            <div className="pv-sec-head">
              <h2 id="pv-cur-h" className="il-h2">{CURRICULUM.h2}</h2>
              <p className="il-lead">{CURRICULUM.intro}</p>
            </div>
            <ol className="pv-steps">
              {CURRICULUM.steps.map((s, i) => (
                <li key={s.title} className="pv-step pv-rv">
                  <span className="pv-step-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="pv-step-t">{s.title}</h3>
                  <p className="pv-step-b">{s.body}</p>
                </li>
              ))}
            </ol>
            <div className="pv-goals">
              <p>{GOALS_LINE}</p>
              <ul>{FORM.goals.map((g) => <li key={g.id}>{g.label}</li>)}</ul>
            </div>
          </div>
        </section>

        <FieldSpecimen />

        {/* A 1:1 student, in her own words, right after the curriculum promise. */}
        {PRIVATE_STORIES.length ? (
          <section className="il-section pv-sec pv-stories st-scope" aria-labelledby="pv-stories-h">
            <div className="st-head">
              <p className="pv-eyebrow">من طلاب التدريب الفردي</p>
              <h2 id="pv-stories-h" className="il-h2">منهج على مقاس مجالك، بكلام من جرّبه</h2>
            </div>
            <StoriesFeature stories={PRIVATE_STORIES} allHref={null} />
            <p className="st-all">
              <a href={storyPath(PRIVATE_STORIES[0])}>اقرأ قصة {PRIVATE_STORIES[0].name} كاملة <span aria-hidden="true">←</span></a>
              <a href="/stories">شوف كل قصص طلابنا <span aria-hidden="true">←</span></a>
            </p>
          </section>
        ) : null}

        {/* ── 04 Compare: the two plans ── */}
        <section className="il-section pv-sec pv-compare" id="compare" aria-labelledby="pv-cmp-h">
          <div className="il-wrap">
            <div className="pv-sec-head">
              <h2 id="pv-cmp-h" className="il-h2">{COMPARE.h2}</h2>
              <p className="il-lead">{COMPARE.intro}</p>
            </div>
            <PlanCompare />
            <p className="pv-cmp-note">{FARDI_PKG.name}: {COMPARE.vipNote}</p>
            <StudentLine className="pv-student" />
          </div>
        </section>

        {/* ── After subscribing + the direct checkout ── */}
        <section id="after" className="il-section pv-sec" aria-labelledby="pv-after-h">
          <div className="il-wrap pv-split pv-after">
            <div className="pv-after-head">
              <h2 id="pv-after-h" className="il-h2">{AFTER.h2}</h2>
              <p className="pv-start-t">
                التدريب الفردي تشترك فيه مباشرة، وبعدها تكمّل بياناتك وهدفك ونرتّب معك أول حصة. وإذا تفضّل تبدأ بلقاء مبدئي مع <span className="il-nw">د. علي</span>، رسومه 53 ريال وتُخصم من أول شهر.
              </p>
            </div>
            <div className="pv-after-flow">
              <ol className="pv-after-steps">
                {AFTER.steps.map((s) => (
                  <li key={s.title}>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
              <p className="pv-after-renew">
                {PK.renew} <a href={PK.policyHref} className="pv-tlink pv-tap">{PK.policyLabel}</a>
              </p>
            </div>
            <div className="pv-start" id="private-form" ref={formRef}>
              <div className="pv-ctas">
                <JoinPair />
              </div>
              <p className="pv-hero-links">
                <a href="/meeting?src=private" className="pv-tlink">{MEETING_LINE}</a>
              </p>
            </div>
          </div>
        </section>

        {/* ── Answer-first facts + «باختصار»: the whole page in one place, before the questions ── */}
        <section className="pv-brief" aria-labelledby="pv-quick-h">
          <div className="il-wrap">
            <h2 id="pv-quick-h" className="pv-quick-h">{QUICK.h2}</h2>
            <div className="pv-quick">
              <dl className="pv-quick-list">
                {QUICK.items.map((it) => (
                  <div key={it.q} className="pv-quick-row">
                    <dt>{it.q}</dt>
                    <dd><KeepDr text={it.a} /></dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="pv-answer">
              <AnswerText text={ANSWER.text} /> <KeepDr text={ANSWER.waitlist} />{" "}
              <span className="il-nw pv-updated">آخر تحديث: <time dateTime={ANSWER.updated.iso}>{ANSWER.updated.ar}</time>.</span>
            </p>
          </div>
        </section>

        <PrivateFaq />

        {/* ── Closing ── */}
        <section id="final-cta" className="il-section pv-sec pv-sec--top0" aria-labelledby="pv-final-h">
          <div className="il-wrap">
            <div className="pv-final">
              <span className="pv-final-mark" aria-hidden="true">طلاقة</span>
              <p className="pv-eyebrow">{FINAL.eyebrow}</p>
              <h2 id="pv-final-h" className="il-h2">{FINAL.headline}</h2>
              <p className="pv-final-sub">{FINAL.sub}</p>
              <div className="pv-ctas pv-ctas--center pv-final-ctas"><JoinPair /></div>
            </div>
          </div>
        </section>

        <div className={`pv-sticky${stickyOn ? " is-on" : ""}`} aria-hidden={stickyOn ? undefined : "true"}>
          <div className="pv-sticky-copy">
            <b>{STICKY.title}</b>
            <span>{STICKY.sub}</span>
          </div>
          <a href={joinHref("fardi_intensive")} className="il-btn il-btn--primary il-btn--sm" tabIndex={stickyOn ? undefined : -1}>ابدأ المكثّف</a>
        </div>
      </LightPage>
    </StoriesProvider>
  );
}

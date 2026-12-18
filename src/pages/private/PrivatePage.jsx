/**
 * /private — the 1:1 programmes, lived before the call (indexable; paid ads land here).
 *
 * Built from the homepage's own system, like /join: v1/v5 tokens, chapter
 * dividers, Reveal, card surfaces, the gold VIP accent. Homepage components are
 * reused where one fits (header, «لكل مهنة إنجليزيتها الخاصة», fit/not-fit,
 * FAQ, final CTA, footer), rendered under a CtaContext so every primary button
 * reads «اشترك الحين» and goes straight to checkout
 * (/checkout/<pkg>?src=private). Only the hero orbit, team cards, week strip,
 * comparison and the closing note are this page's own.
 *
 * The on-page PrivateLeadForm is no longer rendered (file kept): private
 * training starts with the same application as everything else.
 * Facts: PRICING + Ali's package spec only — see privateContent.js.
 *
 * Both stylesheets are inlined (?inline → <style>) because the route is
 * prerendered and a lazy chunk's CSS only arrives with its JS. The root carries
 * `join-page` so /join's form, steps and converted-door rules apply as they are.
 */
import BuyButton from "../checkout/BuyButton";
import TopTiers, { SHOW_TOP_TIERS, StudentLine } from "../../components/pricing/TopTiers";
import RecommendBadge from "../../components/pricing/RecommendBadge";
import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import { UserRound, Compass, LayoutGrid, Check, Minus } from "lucide-react";
import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo";
import BrandMark from "../../components/BrandMark";
import "../../styles/v1-tokens.css";
import "../../styles/v5-tokens.css";
import joinCss from "../join/join.css?inline";
import privateCss from "./private.css?inline";
import V1Header from "../v1/V1Header";
import { DawnArc, Chapter } from "../v5/V5Chapters";
import V1TrialBand from "../v1/V1TrialBand";
import { V1WhoFor } from "../v1/V1Worth";
import { V1FAQ, V1FinalCTA, V1Footer } from "../v1/V1Closing";
import { SpotlightController } from "../v1/V1Interactive";
import { Reveal, staggerParent, staggerItem } from "../v1/motion";
import { CtaContext } from "../v1/ctaContext";
import StoriesProvider from "../../components/stories/StoriesProvider";
import StoriesFeature from "../../components/stories/StoriesFeature";
import storiesCss from "../../components/stories/stories.css?inline";
import { storiesFor } from "../../data/stories";

// Stories from 1:1 students — beside «منهج مبني على مجالك».
const PRIVATE_STORIES = storiesFor("private");
import {
  PACKAGES, HERO, ORBIT, TEAM, CURRICULUM, WEEK, COMPARE,
  FIT, FAQ_PRIVATE, FINAL, STICKY, ANSWER, QUICK,
} from "./privateContent";
import { faqLd } from "../../content/faq.js";

// JSON-LD (SEO/GEO phase 3 B). The FAQPage is built from the very strings V1FAQ shows,
// so schema and visible text can never drift. The Service lists the two real monthly
// prices from PRICING (no «from» price, no rating). Provider = the one Organization node.
const SITE = "https://fluentia.academy";
const ORG = { "@id": `${SITE}/#organization` };
const FAQ_LD = faqLd("private"); // the same Q&As V1FAQ shows (src/content/faq.js)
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
const COOKIE_DIALOG = '[aria-labelledby="fluentia-cookie-title"]';
const TEAM_ICONS = { teacher: UserRound, mentor: Compass, platform: LayoutGrid };

/** «(Fluentia Academy)» inside Arabic text: one unbroken, isolated run so the brackets never flip. */
function AnswerText({ text }) {
  const BRAND = "(Fluentia Academy)";
  const i = text.indexOf(BRAND);
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <span style={{ whiteSpace: "nowrap" }}>(<bdi>Fluentia Academy</bdi>)</span>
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

/* ─── Hero signature: «فريقك» — four nodes around «أنت», hairlines drawn in once ─── */
function TeamOrbit() {
  const R = 38; // % of the box, centre to node
  return (
    <figure className="p-orbit" aria-label="فريقك: معلمك الخاص، مرشدك الأكاديمي، منهجك المصمم، والمنصّة — حولك أنت">
      <svg className="p-orbit-svg" viewBox="0 0 100 100" aria-hidden="true">
        <circle className="p-orbit-ring" cx="50" cy="50" r={R} pathLength="1" />
        {ORBIT.map((n, i) => {
          const a = (n.angle * Math.PI) / 180;
          const x = 50 + R * Math.sin(a);
          const y = 50 - R * Math.cos(a);
          return (
            <line
              key={n.id}
              className={`p-orbit-line is-${n.tone}`}
              x1="50" y1="50" x2={x.toFixed(2)} y2={y.toFixed(2)}
              pathLength="1"
              style={{ animationDelay: `${120 + i * 90}ms` }}
            />
          );
        })}
      </svg>
      <div className="p-orbit-core"><span>أنت</span></div>
      {ORBIT.map((n, i) => {
        const a = (n.angle * Math.PI) / 180;
        return (
          <div
            key={n.id}
            className={`p-orbit-node is-${n.tone}`}
            style={{
              left: `${(50 + R * Math.sin(a)).toFixed(2)}%`,
              top: `${(50 - R * Math.cos(a)).toFixed(2)}%`,
              animationDelay: `${520 + i * 110}ms`,
            }}
          >
            {n.label}
          </div>
        );
      })}
    </figure>
  );
}

function Cell({ v }) {
  if (v === true) return <span className="p-cmp-yes"><Check size={18} aria-hidden="true" /><span className="p-sr">مشمول</span></span>;
  if (v === false) return <span className="p-cmp-no"><Minus size={18} aria-hidden="true" /><span className="p-sr">غير مشمول</span></span>;
  return <span className="v1-num">{v}</span>;
}

export default function PrivatePage() {
  const [formInView, setFormInView] = useState(false);
  const formRef = useRef(null);
  const cookieOpen = useCookieBannerOpen();
  const cta = useMemo(() => ({ label: JOIN_LABEL }), []);
  const [intensive, vip] = PACKAGES;

  useEffect(() => {
    // Parity with /join: TikTok PageView for a paid landing.
    if (window.ttq) { try { window.ttq.page(); } catch (e) { /* pixel is best-effort */ } }
  }, []);

  // Sticky bar: only past the hero (its own buttons are the CTA there), never while any of the form is on screen.
  useEffect(() => {
    const el = formRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      setFormInView(entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const on = () => setPastHero(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Buttons owned by the shared homepage sections (header, trial band, final
  // CTA) still carry `[data-open-form]`; here they all go to the application.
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
    <MotionConfig reducedMotion="user">
      <CtaContext.Provider value={cta}>
       <StoriesProvider stories={PRIVATE_STORIES}>
        <div className="v1-scope v5-scope join-page private-page" dir="rtl" lang="ar">
          <Seo path="/private" />
          <Helmet>
            <script type="application/ld+json">{JSON.stringify(SERVICE_LD)}</script>
            <script type="application/ld+json">{JSON.stringify(FAQ_LD)}</script>
            <script type="application/ld+json">{JSON.stringify(CRUMB_LD)}</script>
          </Helmet>
          <style dangerouslySetInnerHTML={{ __html: joinCss }} />
          <style dangerouslySetInnerHTML={{ __html: privateCss }} />
          {PRIVATE_STORIES.length ? <style dangerouslySetInnerHTML={{ __html: storiesCss }} /> : null}
          <DawnArc />
          <div style={{ position: "relative", zIndex: 1 }}>
            <V1Header />
            <main>
              {/* ── Hero ── */}
              <section id="top" className="p-hero">
                <div className="v1-container p-hero-grid">
                  <div className="p-hero-copy">
                    <div className="p-hero-rise">
                      <span className="p-badge">{HERO.badge}</span>
                      <h1 className="p-h1">{HERO.h1}</h1>
                      <p className="p-h1-line">{HERO.line}</p>
                      <p className="p-sub">{HERO.sub}</p>
                      <div className="p-hero-ctas">
                        <a href={joinHref()} className="v1-cta v1-cta-primary">
                          {JOIN_LABEL} <span aria-hidden>←</span>
                        </a>
                        <a href={joinHref("fardi_intensive")} className="v1-cta v1-cta-ghost p-ghost-gold">
                          {JOIN_LABEL_INT} <span aria-hidden>←</span>
                        </a>
                      </div>
                      <p className="p-hero-links">
                        <a href="/meeting?src=private" className="p-textlink">{MEETING_LINE}</a>
                        {" "}
                        <a href="#compare" className="p-textlink">{HERO.secondary}</a>
                      </p>
                    </div>
                  </div>
                  <TeamOrbit />
                </div>
                {/* Answer-first facts (phase 3 B): the first text block after the hero. Kept out of the copy column
                    so the font swap re-wrapping this long paragraph cannot shift the first screen (CLS). */}
                <div className="v1-container">
                  <p className="p-hero-answer">
                    <AnswerText text={ANSWER.text} /> {ANSWER.waitlist}{" "}
                    <span style={{ whiteSpace: "nowrap" }}>آخر تحديث: <time dateTime={ANSWER.updated.iso}>{ANSWER.updated.ar}</time>.</span>
                  </p>
                  <section className="p-quick" aria-labelledby="p-quick-h">
                    <h2 id="p-quick-h" className="p-quick-h">{QUICK.h2}</h2>
                    <dl className="p-quick-list">
                      {QUICK.items.map((it) => (
                        <div key={it.q} className="p-quick-row">
                          <dt>{it.q}</dt>
                          <dd>{it.a}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                </div>
              </section>

              {/* ── 01 Team ── */}
              <Chapter num={1} label={TEAM.label} />
              <section className="v1-section p-sec" aria-labelledby="p-team-h">
                <div className="v1-container">
                  <Reveal>
                    <h2 id="p-team-h" className="v1-headline">{TEAM.h2}</h2>
                    <p className="v1-intro">{TEAM.intro}</p>
                  </Reveal>
                  <motion.ul
                    className="p-team"
                    variants={staggerParent}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: "-8% 0px" }}
                  >
                    {TEAM.items.map((t) => {
                      const Icon = TEAM_ICONS[t.icon];
                      return (
                        <motion.li key={t.title} variants={staggerItem} className="v1-card p-team-card">
                          <div className="p-team-top">
                            <span className={`p-team-icon is-${t.icon}`}><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></span>
                            {t.tag ? <span className="p-tag">{t.tag}</span> : null}
                          </div>
                          <h3 className="p-team-t">{t.title}</h3>
                          <p className="p-team-b">{t.body}</p>
                          {t.note ? <p className="p-team-note">{t.note}</p> : null}
                        </motion.li>
                      );
                    })}
                  </motion.ul>
                </div>
              </section>

              {/* ── 02 Curriculum ── */}
              <Chapter num={2} label={CURRICULUM.label} />
              <section className="v1-section p-sec" aria-labelledby="p-cur-h">
                <div className="v1-container">
                  <Reveal>
                    <h2 id="p-cur-h" className="v1-headline">{CURRICULUM.h2}</h2>
                    <p className="v1-intro">{CURRICULUM.intro}</p>
                  </Reveal>
                  <motion.ol
                    className="j-steps p-steps"
                    variants={staggerParent}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: "-8% 0px" }}
                  >
                    {CURRICULUM.steps.map((s, i) => (
                      <motion.li key={s.title} variants={staggerItem} className="v1-card j-step">
                        <span className="j-step-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                        <h3 className="j-step-t">{s.title}</h3>
                        <p className="j-step-b">{s.body}</p>
                      </motion.li>
                    ))}
                  </motion.ol>
                </div>
              </section>
              {/* A 1:1 student, in her own words, right after the curriculum promise. */}
              {PRIVATE_STORIES.length ? (
                <section className="p-stories st-scope" aria-labelledby="p-stories-h">
                  <div className="st-head">
                    <span className="p-stories-eyebrow">من طلاب التدريب الفردي</span>
                    <h2 id="p-stories-h" className="p-stories-title">منهج على مقاس مجالك، بكلام من جرّبه</h2>
                  </div>
                  <StoriesFeature stories={PRIVATE_STORIES} allHref={null} />
                  <p className="st-all"><a href="/stories">شوف كل قصص طلابنا <span aria-hidden="true">←</span></a></p>
                </section>
              ) : null}
              <V1TrialBand />

              {/* ── 03 Week ── */}
              <Chapter num={3} label={WEEK.label} />
              <section className="v1-section p-sec" aria-labelledby="p-week-h">
                <div className="v1-container">
                  <Reveal>
                    <h2 id="p-week-h" className="v1-headline">{WEEK.h2}</h2>
                    <p className="v1-intro">{WEEK.intro}</p>
                  </Reveal>
                  <Reveal delay={0.05}>
                    <ol className="p-week" tabIndex={0} aria-label="أسبوع توضيحي في التدريب الفردي المكثّف">
                      {WEEK.days.map((d) => {
                        const c = WEEK.chips[d.kind];
                        return (
                          <li key={d.day} className={`p-day is-${d.kind}`}>
                            <span className="p-day-name">{d.day}</span>
                            <span className="p-day-chip">
                              <b>{c.title}</b>
                              <span>{c.who}</span>
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                    <p className="p-week-line">{WEEK.line}</p>
                    <p className="p-week-note">{WEEK.note}</p>
                  </Reveal>
                  <motion.dl
                    className="p-stats"
                    variants={staggerParent}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: "-8% 0px" }}
                  >
                    {WEEK.stats.map((s) => (
                      <motion.div key={s.label} variants={staggerItem} className="p-stat">
                        <dt className="p-stat-v v1-num">{s.value}</dt>
                        <dd className="p-stat-l">{s.label}</dd>
                      </motion.div>
                    ))}
                  </motion.dl>
                </div>
              </section>

              {/* ── 04 Compare ── */}
              <Chapter num={4} label={COMPARE.label} />
              <section className="v1-section p-sec" id="compare" aria-labelledby="p-cmp-h">
                <div className="v1-container">
                  <Reveal>
                    <h2 id="p-cmp-h" className="v1-headline">{COMPARE.h2}</h2>
                    <p className="v1-intro">{COMPARE.intro}</p>
                  </Reveal>
                  {/* the price ladder starts with the two top tiers, then المكثّف and فردي below */}
                  {SHOW_TOP_TIERS && (
                    <div style={{ marginTop: "clamp(32px, 4vw, 48px)" }}>
                      <TopTiers src="private_top" />
                    </div>
                  )}
                  <Reveal delay={0.05}>
                    <table className="p-cmp">
                      <caption className="p-sr">مقارنة بين {intensive.name} و{vip.name}</caption>
                      <thead>
                        <tr>
                          <td className="p-cmp-corner" />
                          <th scope="col" className="is-int">
                            <span className="p-cmp-badge">مكثّف</span>
                            {intensive.name}
                            <RecommendBadge style={{ display: "table", margin: "8px auto 0" }} />
                          </th>
                          <th scope="col" className="is-vip">
                            <span className="p-cmp-badge">مرن</span>
                            {vip.name}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {COMPARE.rows.map((r) => (
                          <tr key={r.label} className={r.strong ? "is-strong" : undefined}>
                            <th scope="row">{r.label}</th>
                            <td className="is-int"><Cell v={r.int} /></td>
                            <td className="is-vip"><Cell v={r.vip} /></td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td className="p-cmp-corner" />
                          <td className="is-int">
                            <BuyButton slug="intensive" src="private_compare" />
                            <a href={joinHref("fardi_intensive")} className="v1-cta v1-cta-gold p-cmp-cta">
                              {JOIN_LABEL_INT}
                            </a>
                          </td>
                          <td className="is-vip">
                            <BuyButton slug="private" src="private_compare" />
                            <a href={joinHref(vip.id)} className="v1-cta v1-cta-ghost p-ghost-gold p-cmp-cta">
                              {JOIN_LABEL}
                            </a>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                    <p className="p-cmp-note">{vip.name}: {COMPARE.vipNote}</p>
                    <StudentLine />
                  </Reveal>
                </div>
              </section>

              <V1WhoFor
                data={FIT}
                after={
                  <Reveal>
                    <p className="p-fit-alt">
                      تدور على مجموعة صغيرة بسعر أقل؟{" "}
                      <a href={FIT.groupLink.href} className="p-textlink">{FIT.groupLink.label} ←</a>
                    </p>
                  </Reveal>
                }
              />

              {/* ── Start: direct checkout ── */}
              <section className="v1-section p-sec p-form-sec" aria-label={JOIN_LABEL}>
                <div className="v1-container">
                  <div className="v1-card j-card p-form-card" id="private-form" ref={formRef} style={{ textAlign: "center" }}>
                    <p className="p-sub" style={{ margin: "0 auto 20px" }}>
                      التدريب الفردي تشترك فيه مباشرة، وبعدها تكمّل بياناتك وهدفك ونرتّب معك أول حصة. وإذا تفضّل تبدأ بلقاء مبدئي مع د. علي، رسومه 53 ريال وتُخصم من أول شهر.
                    </p>
                    <div className="p-hero-ctas" style={{ justifyContent: "center", marginTop: 0 }}>
                      <a href={joinHref()} className="v1-cta v1-cta-primary">
                        {JOIN_LABEL} <span aria-hidden>←</span>
                      </a>
                      <a href={joinHref("fardi_intensive")} className="v1-cta v1-cta-ghost p-ghost-gold">
                        {JOIN_LABEL_INT} <span aria-hidden>←</span>
                      </a>
                    </div>
                    <p className="p-hero-links" style={{ textAlign: "center" }}>
                      <a href="/meeting?src=private" className="p-textlink">{MEETING_LINE}</a>
                    </p>
                  </div>
                </div>
              </section>

              <V1FAQ data={FAQ_PRIVATE} closed />
              <V1FinalCTA data={FINAL} />
            </main>
            <V1Footer siteLinks />
          </div>
          <SpotlightController />

          <AnimatePresence>
            {stickyOn && (
              <motion.div
                className="v1-ctabar"
                initial={{ y: 80 }}
                animate={{ y: 0 }}
                exit={{ y: 90 }}
                transition={{ type: "spring", stiffness: 300, damping: 32 }}
              >
                <BrandMark size={26} />
                <div className="j-sticky-copy">
                  <div className="j-sticky-title">{STICKY.title}</div>
                  <div className="j-sticky-sub">{STICKY.sub}</div>
                </div>
                <a href={joinHref()} className="v1-cta v1-cta-primary j-sticky-btn">
                  {JOIN_LABEL}
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
       </StoriesProvider>
      </CtaContext.Provider>
    </MotionConfig>
  );
}

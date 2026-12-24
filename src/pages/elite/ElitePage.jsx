/**
 * /elite — the two top tiers on one page: «الطلاقة الكاملة» (#full-fluency) then «برنامج النخبة» (#elite),
 * most expensive first (the price ladder). Prerendered + indexable (src/content/seo.js), never advertised.
 *
 * Design (Phase L, 2026-12-10, the same language as the top-tier band on the packages, TopTiers.jsx): a deep solid
 * bottle-green ground, ivory type, ONE brass accent (the drawn frame and rules, the seat mark, the button).
 * Alexandria 300 display, IBM Plex Sans Arabic text, Cormorant Garamond numerals (small, calm), Aref Ruqaa for
 * «د. علي»'s signature only. Depth from 1px rules only. FLAT: no gradient, glow, blur, shadow.
 * Read order: who it's for → the two programmes (seat, price) → the experience + signature → each tier → after payment.
 * Motion: the hero frame drawn once on load + a quiet fade as each block enters; none with reduced motion.
 *
 * Data: prices from the price table (PRICES, synced at build for the prerendered HTML) and then the live
 * site-checkout config (price, months, seat line, transfer flag). Buttons → the existing /checkout/<slug>.
 * Seat 0 (admin) → «المقعد محجوز» + the Phase C PriorityForm (CRM lead, package_interest = code, alert to Ali).
 * The stylesheet is inlined (?inline → <style>) because the route is prerendered: a lazy chunk's CSS
 * would only arrive with its JS.
 */
import { useEffect, useRef, useState } from "react";
import Seo from "../../components/Seo";
import { PRICES, fmt } from "../../content/prices";
import { ELITE_AFTER, ELITE_HERO, ELITE_TIERS, FOUNDER_SIGN, TOP_EXPERIENCE } from "../../content/eliteContent";
import { MARK_BOX, MARK_PATHS } from "../../lib/brandMark";
import { registerAttrObj } from "../../register/attrs";
import { checkoutPath, fetchCheckoutConfig, soldOut } from "../../lib/siteCheckout";
import { SOLD_LABEL } from "../checkout/BuyButton";
import PriorityForm from "../checkout/PriorityForm";
import "../apply/apply.css"; // .ja-input / .ja-btn used by PriorityForm (tokens re-set on .el-prio)
import eliteCss from "./elite.css?inline";
import { Html } from "../../inner-light";
import { headerHtml } from "../../inner-light/shell.js";
import { enhanceHeader } from "../../inner-light/menu.js";

const ELITE_REG = registerAttrObj({ pkg: "unsure", goal: "other", from: "elite_ask", detail: "سؤال عن برنامج النخبة والطلاقة الكاملة" });

/** Live config after mount only: the first client render equals the prerendered HTML (no hydration mismatch). */
function useLiveConfig() {
  const [cfg, setCfg] = useState(null);
  useEffect(() => {
    let off = false;
    fetchCheckoutConfig().then((c) => { if (!off && c) setCfg(c); });
    return () => { off = true; };
  }, []);
  return cfg;
}

/** Reveal once in view (adds .is-in). Without JS or with reduced motion the content is simply there. */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-in");
      return undefined;
    }
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9) { el.classList.add("is-in"); return undefined; }
    el.classList.add("is-wait");
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { el.classList.add("is-in"); io.disconnect(); }
    }, { rootMargin: "200% 0px -12% 0px" }); // already scrolled past (anchor jump, fast flick) counts as seen
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function Mark({ size = 26 }) {
  const [x, y, w, h] = MARK_BOX;
  return (
    <svg className="el-mark" width={size * (w / h)} height={size} viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true" focusable="false">
      {MARK_PATHS.map(([, d], i) => <path key={i} d={d} fill="currentColor" />)}
    </svg>
  );
}

/** Server price (SAR) for a tier, else the synced table value. */
const priceOf = (tier, cfg) => {
  const p = cfg && cfg.prices && cfg.prices[tier.slug];
  if (p && Number.isFinite(Number(p.gross_halalas)) && Number(p.gross_halalas) > 0) return Number(p.gross_halalas) / 100;
  return PRICES[tier.priceKey];
};
const monthsOf = (tier, cfg) => {
  const p = cfg && cfg.prices && cfg.prices[tier.slug];
  return (p && Number(p.months)) || tier.months;
};

/** «كل ما في «برنامج النخبة»…»: the quoted name links to that tier. */
function PointText({ point }) {
  if (!point.link) return point.text;
  const m = point.text.match(/^(.*«)([^»]+)(».*)$/);
  if (!m) return point.text;
  return <>{m[1]}<a className="el-inlink" href={point.link}>{m[2]}</a>{m[3]}</>;
}

function Tier({ tier, cfg, index }) {
  const ref = useReveal();
  const price = priceOf(tier, cfg);
  const elite = ELITE_TIERS.find((t) => t.slug === "elite");
  // «تدفع مرة وحدة وتوفر X ريال مقارنة بالنخبة 3 شهور» — X from the two table prices, never written down.
  const months = monthsOf(tier, cfg);
  const saving = tier.oneTime && elite ? priceOf(elite, cfg) * months - price : 0;
  const points = tier.points
    .map((p) => (p.saving ? (saving > 0 ? { text: `تدفع مرة وحدة وتوفر ${fmt(saving)} ريال مقارنة بالنخبة ${months} شهور.` } : null) : p))
    .filter(Boolean);

  const live = cfg && cfg.prices && cfg.prices[tier.slug];
  const seat = cfg && cfg.scarcity && cfg.scarcity[tier.slug];
  const sold = soldOut(tier.slug, cfg);
  const seatText = sold ? "المقعد محجوز هالفترة" : seat && seat.show && seat.text_ar ? seat.text_ar : tier.capacity;
  const transfer = live ? live.transfer === true : false;
  const href = `${checkoutPath(tier.slug)}?src=elite_page`;
  const hid = `el-h-${tier.slug}`;

  return (
    <section className="el-tier" id={tier.slug} aria-labelledby={hid} ref={ref} style={{ "--el-i": index }}>
      <div className="el-wrap el-tier-grid">
        <header className="el-tier-head">
          <p className="el-term">{tier.term}</p>
          <h2 className="el-h2" id={hid}>{tier.name}</h2>
        </header>

        <ul className="el-points">
          {points.map((p, i) => (
            <li key={i} style={{ "--el-d": i }}>
              <p><PointText point={p} /></p>
            </li>
          ))}
        </ul>

        <div className="el-buy">
          <p className={`el-seat${sold ? " is-sold" : ""}`} data-seats-view={seat && seat.show && seat.text_ar ? tier.slug : undefined} data-seats-left={seat?.seats}>
            <span className="el-seat-box" aria-hidden="true" />
            <span>{seatText}</span>
          </p>
          <p className="el-price"><b dir="ltr">{fmt(price)}</b><span>ر.س</span></p>
          <p className="el-unit">{tier.oneTime ? `دفعة وحدة لـ ${months} شهور، بدون تجديد تلقائي` : tier.unit}</p>
          {sold ? (
            <a className="el-btn el-btn--sold" href={`#priority-${tier.slug}`} data-cta={`priority_${tier.slug}`}>{SOLD_LABEL}</a>
          ) : (
            <a className="el-btn" href={href} data-cta={`buy_${tier.slug}`}>
              احجز المقعد<span className="el-sr"> في {tier.name}</span>
            </a>
          )}
          {transfer && !sold && tier.transferNote ? <p className="el-note">{tier.transferNote}</p> : null}
          {sold ? (
            <div className="el-prio">
              <PriorityForm slug={tier.slug} label={tier.name} src="elite_page" id={`priority-${tier.slug}`} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default function ElitePage() {
  const cfg = useLiveConfig();
  const afterRef = useReveal();
  const expRef = useReveal();
  const head = useRef(null);
  useEffect(() => enhanceHeader(head.current.querySelector("[data-il-header]")), []);

  return (
    <div className="el" dir="rtl" lang="ar" data-route-chunk="ElitePage">
      <Seo path="/elite" />
      <style>{eliteCss}</style>

      {/* the site's one header and phone menu (inner-light), on a navy strip the height of the fixed bar */}
      <div ref={head} className="il el-shared"><Html html={headerHtml({ path: "/elite" })} /></div>

      <main id="il-main">
        <section className="el-hero" aria-labelledby="el-h1">
          <div className="el-frame" aria-hidden="true">
            <i className="el-f el-f--top" /><i className="el-f el-f--start" /><i className="el-f el-f--end" /><i className="el-f el-f--bottom" />
          </div>
          <div className="el-wrap el-hero-in">
            <h1 className="el-h1" id="el-h1" aria-label={ELITE_HERO.title}>
              {ELITE_HERO.titleLines.map((l) => <span className="el-h1-line" aria-hidden="true" key={l}>{l}</span>)}
            </h1>
            <p className="el-for">{ELITE_HERO.forWho}</p>
            <span className="el-rule" aria-hidden="true" />

            <nav className="el-index" aria-label="البرنامجين">
              {ELITE_TIERS.map((t) => {
                const s = soldOut(t.slug, cfg);
                const seat = cfg && cfg.scarcity && cfg.scarcity[t.slug];
                const seatText = s ? "المقعد محجوز هالفترة" : seat && seat.show && seat.text_ar ? seat.text_ar : t.capacity;
                return (
                  <a className="el-index-row" href={`#${t.slug}`} key={t.slug}>
                    <span className="el-index-name">{t.name}</span>
                    <span className={`el-index-seat${s ? " is-sold" : ""}`}><span className="el-seat-box" aria-hidden="true" />{seatText}</span>
                  </a>
                );
              })}
            </nav>
          </div>
        </section>

        <section className="el-exp" aria-label="التجربة" ref={expRef}>
          <div className="el-wrap">
            <ul className="el-exp-list">
              {TOP_EXPERIENCE.map((x, i) => (
                <li key={x.title} style={{ "--el-d": i }}>
                  <p className="el-exp-t">{x.title}</p>
                  <p className="el-exp-d">{x.text}</p>
                </li>
              ))}
            </ul>
            <p className="el-sign">
              <span className="el-sign-name">{FOUNDER_SIGN.name}</span>
              <span className="el-sign-role">{FOUNDER_SIGN.role}</span>
            </p>
          </div>
        </section>

        {ELITE_TIERS.map((t, i) => <Tier key={t.slug} tier={t} cfg={cfg} index={i} />)}

        <section className="el-after" aria-labelledby="el-after-h" ref={afterRef}>
          <div className="el-wrap el-after-grid">
            <h2 className="el-after-h" id="el-after-h">{ELITE_AFTER.title}</h2>
            <p className="el-after-text">{ELITE_AFTER.text}</p>
            <p className="el-ask">{ELITE_AFTER.ask} <a {...ELITE_REG}>{ELITE_AFTER.askLink}</a></p>
          </div>
        </section>
      </main>

      <footer className="el-foot">
        <div className="el-wrap el-foot-in">
          <a className="el-brand el-brand--small" href="/" aria-label="أكاديمية طلاقة">
            <Mark size={20} />
            <span>طلاقة</span>
          </a>
          <nav className="el-foot-links" aria-label="روابط">
            <a href="/subscription-policy">سياسة الاشتراك</a>
            <a href="/privacy">الخصوصية</a>
            <a href="/privacy#cookies">إعدادات الخصوصية</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

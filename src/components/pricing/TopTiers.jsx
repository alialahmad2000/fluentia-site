import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { ELITE_TIERS, FOUNDER_SIGN, TOP_EXPERIENCE, TOP_INVITE } from "../../content/eliteContent";
import { PRICES, fmt } from "../../content/prices.js";
import { checkoutPath, fetchCheckoutConfig, soldOut } from "../../lib/siteCheckout";
import { buildWhatsAppUrl } from "../../lib/whatsapp";
import TT_CSS from "./topTiers.css?inline";

/**
 * The two top tiers («الطلاقة الكاملة», «برنامج النخبة») as ONE invitation above the four regular cards, never as
 * two more cards in their row (REDESIGN §3, 2026-12-10). Read order: who it's for + what changes → the experience
 * → the founder's signature → per tier: the seat (server) → the price, calm and small → one button.
 * Seat 0 (server) → «احجز أولويتك للفترة الجاية» opens the priority form in place (lazy chunk, same palette).
 *
 * The /elite palette, FLAT only: deep green ground, ivory type, ONE brass accent (the drawn frame, the seat mark,
 * the button). Alexandria 300 display (the site's own Arabic display face), IBM Plex Sans Arabic text,
 * Aref Ruqaa for the signature only. Motion: a slow drawn frame + a slow fade as each block enters; none with
 * reduced motion, and without JS everything is simply there.
 *
 * No price is written here: PRICES (synced from the DB price table) for the prerendered HTML, then the live
 * site-checkout config after mount (price, months, seat line, sold out). The config is read after mount only,
 * so the first client render matches the prerendered markup.
 * `bleed`: the band spans the whole section (V1Pricing renders it outside its container); else it sits in
 * the page's column as one framed block.
 */

const Priority = lazy(() => import("./TopTierPriority.jsx"));

function useLiveConfig() {
  const [cfg, setCfg] = useState(null);
  useEffect(() => {
    let off = false;
    fetchCheckoutConfig().then((c) => { if (!off && c) setCfg(c); });
    return () => { off = true; };
  }, []);
  return cfg;
}

/** Reveal once in view (.is-in). Already on screen, no IntersectionObserver or reduced motion → shown at once. */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof IntersectionObserver === "undefined" || reduce) { el.classList.add("is-in"); return undefined; }
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.85 && r.bottom > 0) { el.classList.add("is-in"); return undefined; }
    el.classList.add("is-wait");
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { el.classList.add("is-in"); io.disconnect(); }
    }, { rootMargin: "200% 0px -12% 0px" }); // a block already scrolled past (fast flick, anchor jump) counts as seen
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

const priceOf = (tier, cfg) => {
  const p = cfg && cfg.prices && cfg.prices[tier.slug];
  if (p && Number(p.gross_halalas) > 0) return Number(p.gross_halalas) / 100;
  return PRICES[tier.priceKey];
};
const monthsOf = (tier, cfg) => {
  const p = cfg && cfg.prices && cfg.prices[tier.slug];
  return (p && Number(p.months)) || tier.months;
};

function Tier({ tier, cfg, src }) {
  const [open, setOpen] = useState(false);
  const price = priceOf(tier, cfg);
  const months = monthsOf(tier, cfg);
  const seat = cfg && cfg.scarcity && cfg.scarcity[tier.slug];
  const sold = soldOut(tier.slug, cfg);
  const seatText = sold ? "المقعد محجوز هالفترة" : seat && seat.show && seat.text_ar ? seat.text_ar : tier.capacity;
  const href = `${checkoutPath(tier.slug)}?src=${encodeURIComponent(src)}`;
  const hid = `tt-h-${src}-${tier.slug}`;
  const pid = `tt-prio-${src}-${tier.slug}`;
  return (
    <article className="tt-tier" data-pkg={tier.slug} aria-labelledby={hid}>
      <h3 className="tt-name" id={hid}>{tier.name}</h3>
      <p className="tt-brief">{tier.brief.map((s, i) => <span key={i}>{i ? " " : ""}{s}</span>)}</p>
      <p className={`tt-seat${sold ? " is-sold" : ""}`}>
        <span className="tt-seat-mark" aria-hidden="true" />
        <span>{seatText}</span>
      </p>
      <p className="tt-price">
        <b dir="ltr">{fmt(price)}</b>
        <span className="tt-cur">ر.س</span>
        <span className="tt-unit">{tier.oneTime ? `دفعة وحدة تغطي ${months} شهور` : tier.unit}</span>
      </p>
      {sold ? (
        <>
          <button type="button" className="tt-btn tt-btn--quiet" aria-expanded={open} aria-controls={pid}
            data-cta={`priority_${tier.slug}`} onClick={() => setOpen((v) => !v)}>
            احجز أولويتك للفترة الجاية<span className="tt-sr"> في {tier.name}</span>
          </button>
          <div className="tt-prio" id={pid} hidden={!open}>
            {open ? (
              <Suspense fallback={<p className="tt-prio-wait">لحظات…</p>}>
                <Priority slug={tier.slug} label={tier.name} src={src} />
              </Suspense>
            ) : null}
          </div>
        </>
      ) : (
        <a className="tt-btn" href={href} data-cta={`buy_${tier.slug}`}>احجز المقعد<span className="tt-sr"> في {tier.name}</span></a>
      )}
    </article>
  );
}

/**
 * 2026-12-10 Phase M: the top tiers are HIDDEN next to the regular packages on every page (homepage band, /classic,
 * /private, /start/form, /join, V1Pricing hosts). The panel round did not reach 9 for every member (no real founder
 * photo, tone not decided by Ali), and Ali rejected top tiers as cards in the same row as the regular packages:
 * «A mediocre premium section is worse than none». /elite stays live by direct link (sitemap, llms.txt, og, checkout).
 * Flip to true to bring the band back; every host renders it only behind this flag. Component kept on purpose.
 */
export const SHOW_TOP_TIERS = false;

/** `src` = checkout attribution (?src=), one value per page. */
export default function TopTiers({ src = "pricing", className = "", bleed = false }) {
  const cfg = useLiveConfig();
  const rBand = useReveal();
  const rOpen = useReveal();
  const rExp = useReveal();
  const rTiers = useReveal();
  const hid = `tt-h-${src}`;
  return (
    <section ref={rBand} className={`tt${bleed ? " tt--bleed" : ""} ${className}`.trim()} dir="rtl" lang="ar" aria-labelledby={hid}>
      <style>{TT_CSS}</style>
      <div className="tt-frame" aria-hidden="true">
        <i className="tt-f tt-f--top" /><i className="tt-f tt-f--start" /><i className="tt-f tt-f--end" /><i className="tt-f tt-f--bottom" />
      </div>
      <div className="tt-in">
        <header className="tt-open" ref={rOpen}>
          <h2 className="tt-h" id={hid} aria-label={TOP_INVITE.title}>
            {TOP_INVITE.titleLines.map((l) => <span className="tt-h-line" aria-hidden="true" key={l}>{l}</span>)}
          </h2>
          <p className="tt-for">{TOP_INVITE.forWho}</p>
          <span className="tt-rule" aria-hidden="true" />
        </header>

        <div className="tt-exp-wrap" ref={rExp}>
          <ul className="tt-exp">
            {TOP_EXPERIENCE.map((x) => (
              <li key={x.title}>
                <p className="tt-exp-t">{x.title}</p>
                <p className="tt-exp-d">{x.text}</p>
              </li>
            ))}
          </ul>
          <p className="tt-sign">
            <span className="tt-sign-name">{FOUNDER_SIGN.name}</span>
            <span className="tt-sign-role">{FOUNDER_SIGN.role}</span>
          </p>
        </div>

        <div className="tt-tiers" ref={rTiers}>
          <span className="tt-split" aria-hidden="true" />
          {ELITE_TIERS.map((t) => <Tier key={t.slug} tier={t} cfg={cfg} src={src} />)}
        </div>

        <p className="tt-more"><a href="/elite">كل التفاصيل عن البرنامجين</a></p>
      </div>
    </section>
  );
}

/* ── «طالب وميزانيتك محدودة؟ كلّمنا»: one line under the prices, opens WhatsApp with a short message ── */
const STUDENT_MSG = "السلام عليكم، أدرس حالياً وميزانيتي محدودة. وش الخيار اللي يناسبني؟";
const STUDENT_WA_STATIC = `https://wa.me/966558669974?text=${encodeURIComponent(STUDENT_MSG)}`;

export function StudentLine({ className = "", style }) {
  const [href, setHref] = useState(STUDENT_WA_STATIC);
  useEffect(() => { setHref(buildWhatsAppUrl(STUDENT_MSG)); }, []);
  return (
    <p className={`tt-student ${className}`.trim()} style={{ margin: "18px auto 0", textAlign: "center", fontSize: 16, lineHeight: 1.7, ...style }}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-cta="student_budget"
        style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, color: "inherit", textDecoration: "none" }}
      >
        <span>طالب وميزانيتك محدودة؟</span>
        <span style={{ fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 4 }}>كلّمنا</span>
      </a>
    </p>
  );
}

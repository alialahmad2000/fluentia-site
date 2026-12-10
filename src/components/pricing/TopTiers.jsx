import { useEffect, useState } from "react";
import { ELITE_HERO, ELITE_TIERS } from "../../content/eliteContent";
import { PRICES, fmt } from "../../content/prices.js";
import { checkoutPath, fetchCheckoutConfig, soldOut } from "../../lib/siteCheckout";
import { buildWhatsAppUrl } from "../../lib/whatsapp";
import TT_CSS from "./topTiers.css?inline";

/**
 * The price ladder's first two rungs (2026-12-10): «الطلاقة الكاملة» then «برنامج النخبة», in the /elite style
 * (dark flat ground, brass), shown ABOVE the four regular cards wherever the site lists packages.
 * Shown, never advertised. No price is written here: PRICES (synced from the DB price table) for the prerendered
 * HTML, then the live site-checkout config after mount (server price, months, seat line, sold out).
 * The config is read after mount only, so the first client render matches the prerendered markup.
 */

function useLiveConfig() {
  const [cfg, setCfg] = useState(null);
  useEffect(() => {
    let off = false;
    fetchCheckoutConfig().then((c) => { if (!off && c) setCfg(c); });
    return () => { off = true; };
  }, []);
  return cfg;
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
/** The tier's first point, without the «» link markup: one line under the name. */
const firstLine = (tier) => (tier.points.find((p) => p.text) || {}).text || "";

function TierCard({ tier, cfg, src }) {
  const price = priceOf(tier, cfg);
  const months = monthsOf(tier, cfg);
  const seat = cfg && cfg.scarcity && cfg.scarcity[tier.slug];
  const sold = soldOut(tier.slug, cfg);
  const seatText = sold ? "احجز أولويتك للفترة الجاية" : seat && seat.show && seat.text_ar ? seat.text_ar : tier.capacity;
  const href = `${checkoutPath(tier.slug)}?src=${encodeURIComponent(src)}`;
  const hid = `tt-h-${tier.slug}`;
  return (
    <article className="tt-card" data-pkg={tier.slug} aria-labelledby={hid}>
      <p className="tt-term">{tier.term}</p>
      <h3 className="tt-name" id={hid}>{tier.name}</h3>
      <p className="tt-line">{firstLine(tier)}</p>
      <p className="tt-price"><b dir="ltr">{fmt(price)}</b><span>ر.س</span></p>
      <p className="tt-unit">{tier.oneTime ? `دفعة وحدة لـ ${months} شهور، بدون تجديد تلقائي` : tier.unit}</p>
      <div className="tt-fill" aria-hidden="true" />
      <p className={`tt-seat${sold ? " is-sold" : ""}`}>
        <span className="tt-seat-box" aria-hidden="true" />
        <span>{seatText}</span>
      </p>
      {sold ? (
        <a className="tt-btn tt-btn--sold" href={href} data-cta={`priority_${tier.slug}`}>المقعد محجوز<span className="tt-sr"> في {tier.name}</span></a>
      ) : (
        <a className="tt-btn" href={href} data-cta={`buy_${tier.slug}`}>احجز مقعدك الحين<span className="tt-sr"> في {tier.name}</span></a>
      )}
      <a className="tt-more" href={`/elite#${tier.slug}`}>كل التفاصيل<span className="tt-sr"> عن {tier.name}</span></a>
    </article>
  );
}

/** `src` = checkout attribution (?src=), one value per page. */
export default function TopTiers({ src = "pricing", className = "" }) {
  const cfg = useLiveConfig();
  return (
    <section className={`tt ${className}`.trim()} dir="rtl" lang="ar" aria-label="الطلاقة الكاملة وبرنامج النخبة">
      <style>{TT_CSS}</style>
      <p className="tt-for">{ELITE_HERO.forWho}</p>
      <div className="tt-grid">
        {ELITE_TIERS.map((t) => <TierCard key={t.slug} tier={t} cfg={cfg} src={src} />)}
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

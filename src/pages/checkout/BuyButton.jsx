import { useEffect, useState } from 'react';
import { CHECKOUT_PACKAGES, cachedCheckoutConfig, checkoutPath, fetchCheckoutConfig, priceUnit, sarFromHalalas, soldOut } from '../../lib/siteCheckout';
import RecommendBadge from '../../components/pricing/RecommendBadge';
import './checkout.css';

/**
 * «احجز مقعدك الحين» — the primary buy button on a package card, with the seat line under it.
 * Both the seat line and the price come from the server config (edge `site-checkout` action `config`, cached 60 s);
 * nothing is hard-coded here, and no line renders until the server answers (or if the admin hides it).
 */
export function useCheckoutConfig() {
  const [cfg, setCfg] = useState(() => cachedCheckoutConfig());
  useEffect(() => {
    let off = false;
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
    idle(() => { fetchCheckoutConfig().then((c) => { if (!off && c) setCfg(c); }); });
    return () => { off = true; };
  }, []);
  return cfg;
}

export const BUY_LABEL = 'احجز مقعدك الحين';
/** 2026-12-22 (Ali): the private packages have no seat counter, so their button never says «احجز مقعدك». */
export const START_LABEL = 'ابدأ الحين';
const PRIVATE_SLUGS = new Set(['private', 'intensive']);
export const SOLD_LABEL = 'المقعد محجوز';

export default function BuyButton({ slug, price = false, className = '', src, label: labelProp }) {
  const label = labelProp || (PRIVATE_SLUGS.has(slug) ? START_LABEL : BUY_LABEL);
  const cfg = useCheckoutConfig();
  const meta = CHECKOUT_PACKAGES[slug];
  if (!meta) return null;
  const p = cfg && cfg.prices && cfg.prices[slug];
  const seat = cfg && cfg.scarcity && cfg.scarcity[slug];
  const href = src ? `${checkoutPath(slug)}?src=${encodeURIComponent(src)}` : checkoutPath(slug);
  // a top tier with seats 0: the checkout page itself shows «المقعد محجوز» + «احجز أولويتك للفترة الجاية»
  const sold = soldOut(slug, cfg);
  return (
    <div className={`dcb ${className}`.trim()} data-pkg={slug}>
      {price && p ? <p className="dcb-price"><b dir="ltr">{sarFromHalalas(p.gross_halalas)}</b> {priceUnit(slug, p)}</p> : null}
      {sold ? (
        <a className="dcb-btn dcb-btn--sold" href={href} data-cta={`priority_${slug}`}>{SOLD_LABEL}<span className="dcb-sr"> — {(p && p.label_ar) || meta.label}، احجز أولويتك للفترة الجاية</span></a>
      ) : (
        <a className="dcb-btn" href={href} data-cta={`buy_${slug}`}>{label}<span className="dcb-sr"> — {(p && p.label_ar) || meta.label}</span></a>
      )}
      {sold ? <p className="dcb-seat">احجز أولويتك للفترة الجاية</p> : seat && seat.show && seat.text_ar ? <p className="dcb-seat" data-seats-view={slug} data-seats-left={seat.seats}>{seat.text_ar}</p> : null}
    </div>
  );
}

/** A row of packages (name + price + button + seat line) for a lane. `recommend` = the slug that gets the retired recommend badge. */
export function BuyRow({ slugs, src, recommend }) {
  const cfg = useCheckoutConfig();
  return (
    <div className="dcb-row">
      {slugs.map((s) => {
        const m = CHECKOUT_PACKAGES[s];
        const p = cfg && cfg.prices && cfg.prices[s];
        return (
          <div className="dcb-item" key={s}>
            <p className="dcb-name">{(p && p.label_ar) || m.label}{recommend === s ? <> <RecommendBadge style={{ marginInlineStart: 6 }} /></> : null}</p>
            <BuyButton slug={s} price src={src} />
          </div>
        );
      })}
    </div>
  );
}

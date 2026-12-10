import { useEffect, useState } from 'react';
import { CHECKOUT_PACKAGES, cachedCheckoutConfig, checkoutPath, fetchCheckoutConfig, sarFromHalalas } from '../../lib/siteCheckout';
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

export default function BuyButton({ slug, price = false, className = '', src }) {
  const cfg = useCheckoutConfig();
  const meta = CHECKOUT_PACKAGES[slug];
  if (!meta) return null;
  const p = cfg && cfg.prices && cfg.prices[slug];
  const seat = cfg && cfg.scarcity && cfg.scarcity[slug];
  const href = src ? `${checkoutPath(slug)}?src=${encodeURIComponent(src)}` : checkoutPath(slug);
  return (
    <div className={`dcb ${className}`.trim()} data-pkg={slug}>
      {price && p ? <p className="dcb-price"><b dir="ltr">{sarFromHalalas(p.gross_halalas)}</b> ر.س / شهرياً</p> : null}
      <a className="dcb-btn" href={href} data-cta={`buy_${slug}`}>{BUY_LABEL}<span className="dcb-sr"> — {(p && p.label_ar) || meta.label}</span></a>
      {seat && seat.show && seat.text_ar ? <p className="dcb-seat">{seat.text_ar}</p> : null}
    </div>
  );
}

/** A row of packages (name + price + button + seat line) for a lane. */
export function BuyRow({ slugs, src }) {
  const cfg = useCheckoutConfig();
  return (
    <div className="dcb-row">
      {slugs.map((s) => {
        const m = CHECKOUT_PACKAGES[s];
        const p = cfg && cfg.prices && cfg.prices[s];
        return (
          <div className="dcb-item" key={s}>
            <p className="dcb-name">{(p && p.label_ar) || m.label}</p>
            <BuyButton slug={s} price src={src} />
          </div>
        );
      })}
    </div>
  );
}

import { useEffect, useState } from "react";
import { useCheckoutConfig } from "../checkout/BuyButton";
import { PRICES, fmt } from "../../content/prices.js";
import { PRICING_HASH, PRICING_ID, onPricingClick } from "../../lib/payFirst";

/**
 * The phone's slim bottom bar on the pay-first homepage: «الباقات تبدأ من {lowest} ر.س شهرياً» + «اشترك».
 * Shows once the visitor is past the hero, hides while the packages are on screen (IntersectionObserver),
 * while the menu is open, and rides above the cookie banner. Phones only (CSS, < 900px).
 *
 * The lowest price is computed, never typed: the live checkout config (the same prices the buy buttons and
 * the checkout charge) once it answers, the generated price table (src/content/prices.js) before that.
 */
const SLUGS = { asas: "asas", tamayuz: "tamayuz", private: "fardi", intensive: "fardi_intensive" };

const lowestFromTable = () => Math.min(...Object.values(SLUGS).map((k) => Number(PRICES[k])).filter((n) => n > 0));

function lowestFromConfig(cfg) {
  const prices = cfg && cfg.prices;
  if (!prices) return null;
  const all = Object.keys(SLUGS)
    .map((slug) => Number(prices[slug] && prices[slug].gross_halalas) / 100)
    .filter((n) => Number.isFinite(n) && n > 0);
  return all.length === Object.keys(SLUGS).length ? Math.min(...all) : null;
}

export default function PayBar() {
  const cfg = useCheckoutConfig();
  // Same first render on the server and the client; the live price swaps in after mount.
  const [live, setLive] = useState(null);
  useEffect(() => {
    setLive(lowestFromConfig(cfg));
  }, [cfg]);
  const price = live ?? lowestFromTable();

  const [past, setPast] = useState(false);
  const [overPricing, setOverPricing] = useState(false);
  const [lift, setLift] = useState(0);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const vh = window.innerHeight;
      const hero = document.getElementById("fx-top");
      setPast(hero ? hero.getBoundingClientRect().bottom < vh * 0.4 : window.scrollY > vh);
      // The cookie banner (until the visitor chooses) sits at the bottom too: ride just above it.
      const cookie = document.querySelector("[aria-labelledby=fluentia-cookie-title]");
      setLift(cookie ? Math.max(0, Math.round(vh - cookie.getBoundingClientRect().top)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const el = document.getElementById(PRICING_ID);
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) setOverPricing(e.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const on = past && !overPricing;

  return (
    <div className="pf-bar" data-on={on ? "" : undefined} data-lift={lift ? "" : undefined} aria-hidden={!on} style={lift ? { bottom: lift } : undefined}>
      <p className="pf-bar-text">
        الباقات تبدأ من <b className="pf-bar-price">{fmt(price)}</b> ر.س شهرياً
      </p>
      <a href={PRICING_HASH} className="fx-btn fx-btn--primary pf-bar-btn" onClick={onPricingClick} tabIndex={on ? 0 : -1}>
        اشترك
      </a>
    </div>
  );
}

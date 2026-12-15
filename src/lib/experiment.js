/**
 * experiment — the ONE place extra, experiment-level parameters join every analytics event.
 *
 * Homepage headline A/B test (docs/homepage-swap/AB-TEST.md): returns `{ hero_variant: "a" | "b" }` once the visitor
 * has a variant, and nothing before that (other pages the visitor never saw the test on, bots). It rides on:
 *   - every GA4 event sent through track() (src/lib/track.js: cta_click, whatsapp_click, ...); index.html also sets
 *     hero_variant as a gtag default parameter + user property so page_view and the direct gtag('event', ...) calls
 *     (generate_lead, conversion) carry it too
 *   - every TikTok event sent through src/lib/tiktokPixel.js (ViewContent, Contact, ClickButton, ...)
 * so no call site changes. Keep it synchronous, cheap and exception-free (callers also wrap in try/catch).
 *
 * The variant is decided before first paint by the inline script in index.html (window.__heroVariant, and
 * <html data-hero>), from HERO_TEST in src/content/heroTest.js. localStorage `flu_hero_variant` is the fallback.
 */
export function heroVariant() {
  try {
    const v = typeof window !== "undefined" ? window.__heroVariant : null;
    if (v === "a" || v === "b") return v;
    const s = typeof window !== "undefined" ? window.localStorage.getItem("flu_hero_variant") : null;
    return s === "a" || s === "b" ? s : null;
  } catch {
    return null;
  }
}

export function experimentParams() {
  const v = heroVariant();
  return v ? { hero_variant: v } : {};
}

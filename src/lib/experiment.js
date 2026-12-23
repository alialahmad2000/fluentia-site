/**
 * experiment — which homepage headline this visitor sees (docs/homepage-swap/AB-TEST.md): "a", "b", or null when the test never
 * reached them. Decided before first paint by the inline script in index.html (window.__heroVariant, <html data-hero>) from
 * HERO_TEST in src/content/heroTest.js, and kept on the device (localStorage `flu_hero_variant`) only with analytics consent.
 * The measurement layer (public/t/fl-track.js) adds hero_variant to every event itself.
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

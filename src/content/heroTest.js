/**
 * HERO_TEST — the one switch for the homepage headline A/B test (docs/homepage-swap/AB-TEST.md).
 *
 *   "ab"  50/50 split, sticky per visitor (localStorage `flu_hero_variant`), `?h=a` / `?h=b` force + persist
 *   "a"   pin the winner A: «تكلم إنجليزي بثقة في اجتماعاتك وشغلك» for everyone (also overrides ?h= and old assignments)
 *   "b"   pin the winner B: «انجلش يبيض وجهك» for everyone
 *
 * Read at build time by vite.config.js (written into the inline script in index.html, which decides the
 * variant before first paint) and by src/lib/experiment.js. Change it, push to main, done.
 */
export const HERO_TEST = "ab";

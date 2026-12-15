import NextLanding from "./NextLanding";

/**
 * LEGACY (2026-12-15, homepage swap phase 3): the dark «الفجر» homepage, exactly as `/` rendered it until the light
 * page replaced it. Served at /home-dark: noindex + nofollow (PAGE_SEO + X-Robots-Tag), not linked, not in the
 * sitemap, all tracking suppressed (guard at the top of index.html, ViewContent skip in App.jsx).
 *
 * It is the same NextLanding the light page wraps, with no light props: its pieces (DawnHero, V1Pricing, PayBar, ...)
 * are shared and stay where they are. To make it `/` again, set HOMEPAGE_VERSION = "dawn" in src/App.jsx.
 */
export default function HomeDark() {
  return <NextLanding seoPath="/home-dark" dawn />;
}

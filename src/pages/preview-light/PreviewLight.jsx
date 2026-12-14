import { useEffect, useState } from "react";
import NextLanding from "../next/NextLanding";
import { TRUSTED_LOGOS } from "../landing-v2/content";
import TOKENS_CSS from "./tokens.css?inline";
import SECTIONS_CSS from "./sections.css?inline";
import { useLightA11y } from "./a11y";

/**
 * /preview-light — a private LIGHT skin of today's homepage, for Ali to review.
 *
 * Same component, same copy, same order as `/` (NextLanding dawn): only the
 * colours change. The root gets `.theme-light` and two stylesheets injected
 * after the homepage's own: tokens.css (the light token set + the existing dark
 * variables re-pointed at it) and sections.css (per-section rules for literal
 * colours). Light-only component variants, if ever needed, live in ./sections/.
 *
 * Private: noindex (PAGE_SEO entry in src/content/seo.js + X-Robots-Tag in
 * public/_headers), prerendered like `/` so the hero paints from the HTML, not in
 * the sitemap, robots.txt, llms.txt or any link. Tracking stays wired but never fires: the guard at the
 * top of index.html turns gtag / ttq / oaiq into "[preview] would fire" logs.
 */
const LIGHT_CSS = TOKENS_CSS + SECTIONS_CSS;

/* Hero headline, spec §3 (review only, `?h=a` / `?h=b`; the default is the kept one):
 *   a  whole headline navy, the second line in --gold-text
 *   b  whole headline navy, only the key word «الإنجليزية» in --gold-text */
const HERO_VARIANTS = {
  a: { className: "theme-light hero-a", accentWord: "" },
  b: { className: "theme-light hero-b", accentWord: "الإنجليزية" },
};
const HERO_DEFAULT = "b";
function heroVariant() {
  try {
    const h = new URLSearchParams(window.location.search).get("h");
    return HERO_VARIANTS[h] ? h : HERO_DEFAULT;
  } catch {
    return HERO_DEFAULT;
  }
}

/* PL1 (decision 6): the platform section's trust strip uses the same single-tone ink marks
 * as the hero (transparent WebP, no plate, no greyscale filter), sized from the hero's
 * optical fit (DawnHero LOGO_FIT h × 0.8) so the five read as one even row. KSU is the
 * clean mark rebuilt from the official SVG (docs/light-preview/assets/ksu-ink.svg). */
const MARQUEE_LOGOS = TRUSTED_LOGOS.items.map((it) => {
  const slug = it.src.replace(/^.*\/(\w+)\.\w+$/, "$1");
  const px = { moi: 40, mc: 30, ksu: 34, moj: 34, kau: 40 }[slug] ?? Math.round(it.h * 0.62);
  return {
    name: it.name,
    src: `/brand/entities/ink/${slug}.webp`,
    srcSet: `/brand/entities/ink/${slug}.webp 1x, /brand/entities/ink/${slug}@2x.webp 2x`,
    px,
  };
});

export default function PreviewLight() {
  /* The prerendered HTML is the default variant; `?h=` is applied after hydration,
   * so a review link never mismatches the server markup. */
  const [h, setH] = useState(HERO_DEFAULT);
  useEffect(() => setH(heroVariant()), []);
  const v = HERO_VARIANTS[h];
  useLightA11y();
  /* single-tone trust logos for a light ground (public/brand/entities/ink/, made from mono-lg) */
  const heroProps = { logoDir: "ink", logoColor: false, accentWord: v.accentWord };
  return (
    <>
      {/* seoPath's PAGE_SEO entry (noindex, own title) is emitted by NextLanding's <Seo>. */}
      <NextLanding seoPath="/preview-light" dawn themeClass={v.className} themeCss={LIGHT_CSS} heroProps={heroProps} marqueeLogos={MARQUEE_LOGOS} />
    </>
  );
}

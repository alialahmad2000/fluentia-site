import { useEffect, useState } from "react";
import NextLanding from "../next/NextLanding";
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
      <NextLanding seoPath="/preview-light" dawn themeClass={v.className} themeCss={LIGHT_CSS} heroProps={heroProps} />
    </>
  );
}

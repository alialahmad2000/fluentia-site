import { Helmet } from "react-helmet-async";
import NextLanding from "../next/NextLanding";
import Seo from "../../components/Seo";
import TOKENS_CSS from "./tokens.css?inline";
import SECTIONS_CSS from "./sections.css?inline";

/**
 * /preview-light — a private LIGHT skin of today's homepage, for Ali to review.
 *
 * Same component, same copy, same order as `/` (NextLanding dawn): only the
 * colours change. The root gets `.theme-light` and two stylesheets injected
 * after the homepage's own: tokens.css (the light token set + the existing dark
 * variables re-pointed at it) and sections.css (per-section rules for literal
 * colours). Light-only component variants, if ever needed, live in ./sections/.
 *
 * Private: noindex (here + the app shell + X-Robots-Tag in public/_headers),
 * client-only (scripts/cloudflare-routing.mjs), not in the sitemap, robots.txt,
 * llms.txt or any link. Tracking stays wired but never fires: the guard at the
 * top of index.html turns gtag / ttq / oaiq into "[preview] would fire" logs.
 */
const LIGHT_CSS = TOKENS_CSS + SECTIONS_CSS;

export default function PreviewLight() {
  return (
    <>
      <Seo noindex />
      <Helmet>
        <title>معاينة الصفحة الرئيسية الفاتحة | أكاديمية طلاقة</title>
      </Helmet>
      {/* seoPath has no PAGE_SEO entry on purpose: NextLanding's own <Seo> renders nothing. */}
      <NextLanding seoPath="/preview-light" dawn themeClass="theme-light" themeCss={LIGHT_CSS} />
    </>
  );
}

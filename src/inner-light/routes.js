/**
 * The React routes that are on the light system. A route listed here gets, before any script runs:
 * a light first paint (prerender-meta.mjs: <html class="il-html">, theme-color #FAF8F4, the light stylesheet
 * as a <link>, the font preloads) and a light Suspense fallback (src/App.jsx). Every other route stays exactly
 * as it is. Add a route here in the same commit that converts its page to <LightPage>.
 * The static guide pages opt in with `theme: light` in their frontmatter instead.
 */
export const LIGHT_ROUTES = [
  "/privacy", "/private", "/about", "/stories", "/level-test",
  // P8 (Sweep A)
  "/work-english", "/articles", "/journal", "/verbs", "/meeting", "/executive", "/waves", "/register",
  "/partners", "/partners/terms", "/partners/submitted",
  // self-study programs (src/pages/programs/ProgramPage.jsx)
  "/step", "/ielts",
  // P9 (Sweep B)
  "/terms", "/subscription-policy", "/complaints", "/careers", "/en/careers",
];

/** Whole families (every dynamic slug under the prefix): /articles/<slug>, /journal/<slug>, /work-english/<slug>, /stories/<slug>. */
export const LIGHT_PREFIXES = ["/articles/", "/journal/", "/work-english/", "/stories/", "/careers/", "/en/careers/"];

export const LIGHT_THEME_COLOR = "#FAF8F4";
/** Browser-chrome colour of the pages that carry the navy site header (it meets the status bar). The page stays cream. */
export const HEADER_THEME_COLOR = "#0F1B2D";

/**
 * P9: client-only routes (no prerendered .html, see scripts/cloudflare-routing.mjs) whose page is on the light
 * system. Cloudflare serves them /app-shell-light (the empty shell with the light first paint, written by
 * prerender-meta.mjs) instead of /app-shell, so the browser never flashes the dark shell first. Entries are the
 * exact strings used in CLIENT_ONLY_ROUTES / CLIENT_ONLY_PARAM_ROUTES. 404.html is always the light shell.
 */
export const LIGHT_SHELL_ROUTES = [
  // careers family + the meeting/booking notes (careers.css inside <LightPage>)
  "/careers/pledge/*", "/en/careers/pledge/*", "/careers/invite/*", "/en/careers/invite/*", "/m/*",
  "/book", "/booking", "/meetings", "/interview", "/schedule", "/appointment",
  "/book/*", "/booking/*", "/meeting/*", "/interview/*", "/schedule/*",
  // /i/:code (InvitePage inside <LightPage>), /join/meeting/:token (MeetingPay: own pay header, light tokens)
  "/i/*", "/join/meeting/*",
  // /checkout/* client-only pages (own pay header, light tokens in co.css) and the /w WhatsApp interstitial
  "/checkout/welcome", "/checkout/test", "/checkout/pay", "/checkout/elite", "/checkout/full-fluency", "/checkout/step", "/checkout/ielts", "/w",
  // P10: /partners/submitted is a LIGHT_ROUTES page (P8) but is client-only, so it was still served the dark shell first.
  "/partners/submitted",
];
export const isLightShell = (rule) => LIGHT_SHELL_ROUTES.includes(rule);

/**
 * P9: prerendered pages that paint light but are NOT <LightPage> (they keep their own focused pay header): the
 * /checkout/<pkg> pages. prerender-meta.mjs bakes theme-color #FAF8F4 and the light html/body ground for them,
 * without the il-html class or the light stylesheet. Presentation only.
 */
export const LIGHT_THEME_ONLY_PREFIXES = ["/checkout/"];
export const isLightThemeOnly = (path) => LIGHT_THEME_ONLY_PREFIXES.some((x) => String(path || "").startsWith(x));
export const isLightRoute = (path) => {
  const p = String(path || "").replace(/(.)\/+$/, "$1");
  return LIGHT_ROUTES.includes(p) || LIGHT_PREFIXES.some((x) => p.startsWith(x));
};

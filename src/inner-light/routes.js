/**
 * The React routes that are on the light system. A route listed here gets, before any script runs:
 * a light first paint (prerender-meta.mjs: <html class="il-html">, theme-color #FAF8F4, the light stylesheet
 * as a <link>, the font preloads) and a light Suspense fallback (src/App.jsx). Every other route stays exactly
 * as it is. Add a route here in the same commit that converts its page to <LightPage>.
 * The static guide pages opt in with `theme: light` in their frontmatter instead.
 */
export const LIGHT_ROUTES = [
  "/privacy", "/il-gallery", "/private", "/about", "/stories", "/level-test",
  // P8 (Sweep A)
  "/work-english", "/articles", "/journal", "/verbs", "/meeting", "/executive", "/waves",
  "/partners", "/partners/terms", "/partners/submitted",
];

/** Whole families (every dynamic slug under the prefix): /articles/<slug>, /journal/<slug>, /work-english/<slug>. */
export const LIGHT_PREFIXES = ["/articles/", "/journal/", "/work-english/"];

export const LIGHT_THEME_COLOR = "#FAF8F4";
export const isLightRoute = (path) => {
  const p = String(path || "").replace(/(.)\/+$/, "$1");
  return LIGHT_ROUTES.includes(p) || LIGHT_PREFIXES.some((x) => p.startsWith(x));
};

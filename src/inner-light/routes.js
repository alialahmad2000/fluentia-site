/**
 * The React routes that are on the light system. A route listed here gets, before any script runs:
 * a light first paint (prerender-meta.mjs: <html class="il-html">, theme-color #FAF8F4, the light stylesheet
 * as a <link>, the font preloads) and a light Suspense fallback (src/App.jsx). Every other route stays exactly
 * as it is. Add a route here in the same commit that converts its page to <LightPage>.
 * The static guide pages opt in with `theme: light` in their frontmatter instead.
 */
export const LIGHT_ROUTES = ["/privacy", "/il-gallery", "/private", "/about", "/stories", "/level-test"];

export const LIGHT_THEME_COLOR = "#FAF8F4";
export const isLightRoute = (path) => LIGHT_ROUTES.includes(String(path || "").replace(/(.)\/+$/, "$1"));

# ROUTES-BEFORE — what renders where (origin/main 9c66a57, 2026-12-15)

## Which component renders what

| URL | Element in `src/App.jsx` (`<Routes>` ~line 1276) | Notes |
|---|---|---|
| `/` | `HOMEPAGE_VERSION="dawn"` + `HOME_VARIANT="next"` → `<NextLanding seoPath="/" dawn />` (`src/pages/next/NextLanding.jsx`, lazy) | The **dark** «الفجر» pay-first homepage. `dawn` also switches `PayFirstContext` on (packages under hero, `PayBar`). Hero = `DawnHero.jsx` non-r2 branch (has the waiting-list link `hero_waitlist`). Packages = `MemoPricing` → `V1Pricing` (`src/pages/v1/V1Pricing.jsx`). |
| `/preview-light` | `<PreviewLight />` (`src/pages/preview-light/PreviewLight.jsx`, lazy) | Thin wrapper: renders the **same** `<NextLanding seoPath="/preview-light" dawn …>` and injects the light skin via props: `themeClass`, `themeCss` (tokens.css + sections.css, `?inline`), `heroProps` (r2 hero copy, ink logos), `marqueeLogos`, `pricingSlot={<PreviewPackages/>}` (`sections/PreviewPackages.jsx`, the new 4 cards, **seat lines hardcoded** in `CARDS[].seats`), `getItems`, `faqItems`, `fitData`, `finalSub`, `bodySlot` → `previewBody()` (`sections/PreviewBody.jsx`). Hero variant: `?h=b` read in a `useEffect` after hydration (state default "main"). |
| `/home-v1` | `<NextLanding seoPath="/home-v1" />` (no `dawn`) | Homepage before «الفجر» (2026-11-14). noindex, in `_headers`. **Name clash to watch in Phase 3:** the new "old dark page" route is `/home-dark`; `/home-v1` is an even older page and must stay as is. |
| `/next` | `<NextToHome/>` (client `<Navigate>`) **and** `_redirects`: `/next  /  301` (REDIRECTS in `scripts/cloudflare-routing.mjs`) | Already 301 → `/` (query kept by Pages). |
| `/legacy` | `<HomePage />` (old inline homepage in App.jsx) **and** 308 → `/` in `_redirects` | Redirect wins on prod. |
| `/classic`, `/v5` | `<V5Landing />` | Old V5 homepage, noindex (`/classic` in PAGE_SEO, `/v5` in `_headers`). |
| `/cine`, `/cine2` | `<V5Landing cinematic=…/>` | client-only, noindex. |
| `/v1`, `/v4` | `<V1Landing/>`; `/v2` `<LandingV2/>`; `/aurora` | client-only, noindex. |
| `/preview`, `/preview/{directions,a,b,c}` | `CinemaPreview`, landing-preview A/B/C | noindex, `X-Robots-Tag` in `_headers`. `App.jsx` `fireTikTokViewContent` is skipped for `/^\/preview(\/|$)/`. |
| `/join-v1` | `<NextLanding campaign seoPath="/join-v1" />` | frozen TikTok campaign page, noindex. |
| `/join`, `/apply`, `/start` | `<JoinApply seoPath=…/>` (waiting-list application, `JOIN_VERSION=START_VERSION="apply"`) | **The waitlist.** `/join` is in the sitemap. `/start/form` → `StartPage`; `/start-v1` → `AdvisorChat`. |
| `/join/group*`, `/enroll-b*` | `_redirects` 301 → `https://app.fluentia.academy/...` | keep query. |
| `/join/meeting/:token` | `MeetingPayRoute` | paid initial meeting (client-only param route `/join/meeting/*`). |
| `/private` | `PrivatePage` (prerendered, in sitemap) | linked from the package cards (`pricing_private_*`). |
| `/elite` | `ElitePage` (prerendered, sitemap) | `/checkout/elite`, `/checkout/full-fluency` client-only. |
| `/checkout/:pkg` | `CheckoutPage` (prerendered per package: asas, tamayuz, private, intensive) | `?src=pricing` from the cards. `/checkout/welcome|test|pay` client-only. noindex via `_headers` `/checkout/*`. |
| `/level-test` | `LevelTestV2` (`LEVEL_TEST_VERSION="v2"`); `/test` → 308 `/level-test`; `/level-test-v1` noindex | hero link `/level-test?src=site_home`. |
| `/w` | `WhatsAppRedirect` (client-only, `Disallow: /w$` in robots) | ad hand-off: fires TikTok Lead+SubmitForm, GA4 `generate_lead`, Ads conversion, OpenAI lead, then wa.me after 1.5 s. |
| `/packages` | `_redirects` 301 → `/#fx-lanes` | **`#fx-lanes` is the old waitlist "lanes" section (JoinHome `id="fx-lanes"`), hidden on the pay-first home; the live anchor is `#fx-pricing`.** Phase 2 spec says waitlist route → `/#packages`: no element has `id="packages"` today (`PRICING_ID="fx-pricing"` in `src/lib/payFirst.js`). Decide: add an `id="packages"` alias or redirect to `/#fx-pricing`. |
| `/pricing`, `/guide/pricing` | 301 → `/prices` | |
| `/step`, `/ielts` | 301 → `/guide/step`, `/guide/ielts` | |
| `/invite` | 302 → app.fluentia.academy/invite | |
| `/stories`, `/waves`, `/executive`, `/meeting`, `/journey`, `/ascent`, `/partners*`, `/about`, `/articles*`, `/journal*`, `/work-english*`, `/verbs`, `/privacy`, `/terms`, `/subscription-policy`, `/complaints`, `/careers*` | their own components | n/a |
| `*` | `NotFound` | |

Header/footer/PayBar/sticky/stories on the home all live **inside** `NextLanding` (`Header.jsx`, `Closing.jsx` Footer, `PayBar.jsx`, `StoriesProvider`), so the swap carries them along.

## Where routing, prerender and Cloudflare are defined

* **Router**: `src/App.jsx` (`AppRoutes`, plus the switches `HOME_VARIANT`, `HOMEPAGE_VERSION`, `JOIN_VERSION`, `START_VERSION`, `LEVEL_TEST_VERSION`). `AppShell` is shared by the browser and by `src/entry-server.jsx` (StaticRouter prerender).
* **Classification (build fails on an unclassified route)**: `scripts/cloudflare-routing.mjs`
  * `CLIENT_ONLY_ROUTES` → each gets `<path>  /app-shell  200` in generated `dist/_redirects`. `/preview-light` is **not** listed (it is prerendered through PAGE_SEO). A new `/home-dark` must be either added to `PAGE_SEO` (prerendered, noindex) or to `CLIENT_ONLY_ROUTES`.
  * `REDIRECTS` (status 301/308/302) → also the place for `/preview-light → /` (a 301 here beats the route; query string is carried by Pages).
  * `CLIENT_ONLY_PARAM_ROUTES`, `assertRouterClassified()` (reads `<Route path="…">` with a regex; `:param` routes and `*` are exempt).
  * `public/_redirects` does **not** exist in git: it is generated into `dist/` at build. `vercel.json` is the legacy mirror, kept in sync by `npm run sync:rewrites` (`scripts/sync-vercel-rewrites.mjs`; `prerenderedPaths()` comes from there).
* **Prerender**: `PRERENDER_ROUTES = Object.keys(PAGE_SEO)` in `src/content/seo.js` → `scripts/prerender-meta.mjs` (SSR body via `vite.ssr.config.js` / `src/entry-server.jsx`; writes `dist/<route>.html` with baked meta; removes the `HOME_JSONLD` block from every non-home route; `dist/index.html` = `/`). Build = `vite build` → `vite build --config vite.ssr.config.js` → `scripts/prerender-meta.mjs` (+ `build-guide.mjs`, `build-sitemaps.mjs`).
* **Headers**: `public/_headers` (`/preview-light` and `/home-v1` carry `X-Robots-Tag: noindex, nofollow`; **a `/home-dark` block must be added**, and the `/preview-light` block removed or kept for the 301).
* **Functions**: `functions/tour/`, `functions/status-data.js`; `public/_routes.json` only includes `/tour*` and `/status-data`.
* **Sitemap**: `public/sitemap.xml` (flat source) → `scripts/build-sitemaps.mjs` splits into index + pages/guide/journal and **drops every route whose PAGE_SEO has `noindex`**; `/preview-light` and `/home-v1` are not in the source anyway.

## Link inventory: what ads, bios and messages point at

Paths found in code/config (grep of `utm_`, `/start`, `/w`, `/join`, `/private`, `/next`, `/level-test`, `/apply`):

| Path | Role | Must keep working |
|---|---|---|
| `/?utm_*`, `/?ttclid=`, `/?gclid=`, `/?oppref=`, `/?ref=` | ad/bio landing | `captureAttribution()` (`src/lib/attribution.js`) reads `utm_source/medium/campaign/content/term`, `gclid`, `ttclid` etc. on first load, stores `flu_attr_first` (localStorage) + `flu_attr_last` (sessionStorage); `captureRefFromUrl()` stores `?ref=` affiliate code (`flu_ref`, 60 days); `index.html` stores `oppref` for 30 days (`flu_oppref`). |
| `/next?...` | old preview URL of today's homepage | 301 → `/`, query kept. |
| `/w?utm_source=tiktok…` | TikTok click-to-WhatsApp ad link | client-only 200; reads `utm_source`, `utm_campaign`. |
| `/start`, `/apply`, `/join` (+`?src=`, `?pkg=`, `?lead=`) | waitlist / Google Ads / TikTok bio | `toPortal()` (`src/lib/portal.js`, `PORTAL_LIVE_DEFAULT = true`) rewrites in-site `/join?src=X` links to `https://join.fluentia.academy/?src=site&cta=X`. Phase 2 turns the **route** into a 301 → packages. |
| `/join/group`, `/enroll-b` | Sales links (with `?lead=`) | 301 to app.fluentia.academy, query kept. |
| `/private`, `/elite`, `/executive`, `/waves`, `/meeting` | sales pages | untouched. |
| `/level-test?src=site_home` | hero + bands | untouched. |
| `/checkout/<asas|tamayuz|private|intensive>?src=pricing` | the four package buy buttons | untouched (`src/lib/siteCheckout.js`, `BuyButton.jsx`, `PreviewPackages.jsx`). |
| `/packages`, `/pricing`, `/step`, `/ielts`, `/test`, `/legacy` | typed/shared short URLs | already redirects. |
| WhatsApp `wa.me/966558669974?text=…` | `src/lib/whatsapp.js` `buildWhatsAppUrl()` (adds `رمز الإحالة` if an affiliate code exists), `WA_MESSAGES` | note: `WA_MESSAGES` strings contain emoji and old names («باقة الطلاقة (1200 ريال)», «باقة التميّز») — only used on other pages; check before reuse. |

Outside the repo (not verifiable from here): the exact UTM'd ad URLs live in TikTok/Google Ads accounts. Everything above keeps working as long as the swapped `/` keeps `captureAttribution()` (it is called from `src/main.jsx`, not the page, so it survives the swap).

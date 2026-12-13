# Light preview (`/preview-light`) — LP1 discovery

Branch `light-preview`, cut from origin/main `d2ee093` (2026-12-13). No source edits in this phase.
Screenshots: `before/` (live https://fluentia.academy/, taken 2026-12-13, JPEG q70) and `references/`.
Note: F3 (homepage perf, other session) lands after these shots, so the authoritative "live untouched"
proof in LP4/LP5 is local `origin/main` vs local `light-preview`, not `before/`.

## 1. What renders `/`

- `src/App.jsx` line ~82: `HOMEPAGE_VERSION = "dawn"`; line ~1281 `<Route path="/">` renders
  `<NextLanding seoPath="/" dawn />` (lazy, `src/pages/next/NextLanding.jsx`). `payFirst = dawn` (pay-first since 2026-12-13).
- Same component serves `/home-v1` (dawn off), `/join-v1` (campaign). Prerendered via `PAGE_SEO` (`src/content/seo.js`, `"/"`).
- Root wrapper: `<div class="v1-scope v5-scope fx-next fx-home fx-dawn" dir="rtl">`. All CSS is **inlined as strings**
  (`next.css` + `dawn-tokens.css` + `dawn.css` + `barrier.css` + `impact.css` + `joinhome.css` + `payfirst.css`, plus `stories.css`),
  injected through `<style dangerouslySetInnerHTML>` inside the wrapper (so a preview wrapper class works, but injected CSS
  order = next < dawn-tokens < dawn < barrier < impact < joinhome < payfirst < stories).
- Also imported globally: `styles/v1-tokens.css` (`.v1-scope` vars), `styles/v5-tokens.css`, `pages/v5/V5Hero.css`.

### Section order on `/` (live, measured; heights px at 390 / 1440)

| # | id / class | component | h390 | h1440 |
|---|---|---|---|---|
| nav | `header.fx-head` (fixed) | `Header.jsx` (+`menu.css`), solid after 40px scroll (`MemoHeader solidAt=40`) | | |
| 0 | `#fx-top .dh` | `DawnHero.jsx` + `DawnSun.jsx` (logo sun) | 932 | 900 |
| 1 | `#fx-pricing` | `Closing.jsx Pricing` -> `v1/V1Pricing.jsx` (+`payfirst.css`) | 3416 | 2754 |
| 2 | `#fx-platform` | `PhoneSection.jsx` («من داخل المنصة», plan switch + phone) | 1300 | 986 |
| 3 | `#fx-barrier` | `Acts.jsx Barrier` + `barrier.css` («العائق ليس أنت») | 828 | 771 |
| 4 | `#fx-stats .fx-impact` | `Acts.jsx Stats` + `impact.css` («الأرقام كما هي») | 583 | 868 |
| 5 | `#fx-between .fx-moonrise` | moon-rise intro to the stage («بين الحصص») | 1266 | 1350 |
| 6 | `.fx-stage` (pinned, ~5300px) | `Stage.jsx` + `Demos.jsx` + `SceneLive.jsx` (4 real-footage demos) | 5317 | 4230 |
| 7 | `.fx-rail-sec` | `Rail.jsx` («وأكثر») | 893 | 1053 |
| 8 | `#fx-lanes .jh` | `JoinHome.jsx GroupPrivate` + `joinhome.css` («قروب أو فردي») | 2137 | 1266 |
| 9 | `#fx-stories .st-scope` | `Closing.jsx Stories` -> `components/stories/StoriesFeature` + `stories.css` (**already the "one light sand section"**) | 1107 | 1281 |
| 10 | `.fx-block--fit` | `Closing.jsx FitFaq` -> `v1/V1Worth V1WhoFor` («قبل تتواصل») | 1320 | 758 |
| 11 | `#fx-faq` | `JoinHome.jsx HomeFaq` / `V1Closing V1FAQ` («أسئلة صريحة») | 1095 | 1300 |
| 12 | `.fx-final--dawn` | `Closing.jsx Final dawn` + `DawnSun` («لنبدأ الآن») | 789 | 1145 |
| foot | `footer` | `Closing.jsx Footer` (`V1Footer`) | | |
| fixed | `PayBar.jsx` (payfirst bottom bar), cookie banner `components/CookieBanner.jsx` | | | |

Full-page heights: 390 -> 22,630 px; 1440 -> 19,737 px. Per-section shots: `before/sec-{m390,d1440}-NN.jpg` (NN = index above), `before/full-*.jpg`.
`HowJoin`/`WaitlistHow` are NOT rendered (`SHOW_WAITLIST_SECTIONS` off). `Intro` is off (only `?intro=1`). `Starfield` canvas is NOT rendered on dawn (the hero draws CSS stars).

### Nav / footer content (live)
Nav: طلاقة logo, المنصّة `#fx-platform`, الباقات `#fx-pricing`, قصص طلابنا `#fx-stories`, المجلة `/journal`, دخول الطلاب `https://app.fluentia.academy`, CTA «اشترك الحين» `#fx-pricing`; mobile «القائمة» opens a full menu (`menu.css`).
Footer: المنهج, الباقات, مقالات, مجلة طلاقة, أسئلة صريحة, دليل طلاقة, الإنجليزي للعمل, دخول الطلاب, برنامج الشركاء, الأسعار, للشركات, للإعلام, معلومات للذكاء الاصطناعي, WhatsApp `+966 55 866 9974`, hi@fluentia.academy, TikTok, Instagram, terms/privacy/subscription-policy/complaints/careers.

## 2. Fonts, global CSS, colour definition

- Display: **Kufam 800** self-hosted (`/fonts/kufam-800-arabic.woff2`, preloaded; fallback Alexandria, Tajawal). Latin numerals/figures: **Barlow Condensed 800** (self-hosted latin woff2). Body: Tajawal (`styles/typography.css`, `--font-body`, 17px base). No webfont change needed.
- Tokens: `.fx-dawn` in `styles/dawn-tokens.css` is the single source of the dawn palette (night-950 `#060914`, night-900 `#0b1024`, indigo-800 `#18204a`, sky-400 `#38bdf8`, sky-200, dawn-400 `#ffb547`, dawn-500 `#ff8a4c`, ember-500, cream-50 `#f6f1e8`, sand-100 `#f3ece0`, hairline, glass gradient). `dawn.css` remaps `--fx-void/navy/cream/gold/text/faint/rule` onto them. `next.css` still defines its own `--fx-*` (older navy, gold `#fbbf24`) and layout vars (`--fx-gut`, `--fx-wrap: 1312px`, `--fx-sec: clamp(80px, 8.9vw, 128px)`, `--fx-sec-end`). `v1-tokens.css` defines `--v1-*` (ink, t, line, azure, gold…) under `.v1-scope`.
- **No Tailwind.** Hardcoded colours are almost entirely in CSS files and in `<style>` strings inside the shared `pages/v1/*.jsx`; the `pages/next/*.jsx` files themselves hold no hex (only `DawnSun.jsx`, 14 hex + 4 gradient, SVG).
- Counts (hex / rgba / gradient / blur): `dawn.css` 77/128/72/6, `next.css` 51/58/26/7, `joinhome.css` 36/0/0/0, `menu.css` 7/8/0/2, `payfirst.css` 2/4/1/0, `barrier.css` 0/3/2/0, `stories.css` 17/29/5, `CookieBanner.jsx` 20 hex, `V1Pricing.jsx` 3/25/11, `V1Worth` 0/8/3, `V1Closing` 0/9/4.

## 3. Dark-hardcoded components and the approach for each

General strategy (zero risk to `/`): do **not** edit shared files' default values at all where avoidable. Add `src/pages/preview-light/light.css` (`.theme-light`, applied alongside `fx-dawn` on the wrapper) that (a) re-declares the existing variable sets (`--night-*`, `--indigo-800`, `--cream-50`, `--dawn-400`, `--fx-*`, `--v1-*`) to the light values — everything that already reads a variable flips for free; (b) overrides only the literal hex/rgba/gradient rules, with `.theme-light` specificity. Where a rule must change inside a shared file, do the spec's refactor: a new var whose default equals today's literal. Remove-only decoration uses `display:none` under `.theme-light`.

| Component | Dark mechanism | Approach |
|---|---|---|
| Page ground `.fx-dawn.fx-next` (dawn.css ~501) | 11-stop vertical **gradient** night->plum | `.theme-light.fx-dawn.fx-next { background: var(--bg-page) }` (flat). |
| Header (`.fx-head[data-solid]`, menu.css) | night glass + `backdrop-filter` | light override: off-white -> solid white + 1px border on scroll; kill blur. Mobile menu (`menu.css`, 7 hex) needs a full light pass. |
| DawnHero (`.dh-*`) | CSS stars (`.dh-stars`), `.dh-glow`, `.dh-horizon`, `.dh-grain`, `.dh-sky::after`, `.dsun-bloom`, cards with glass | hide stars/glow/horizon/grain/bloom (`display:none`); phone mockup untouched; `.dh-card` -> white + hairline; headline colours via vars (`.dh-grad` is a gradient text -> solid `--gold-text`). |
| `DawnSun.jsx` (logo sun, SVG gradients) | inline SVG gradients | **light variant**: the sun/logo motif is brand art with gradients; in light, hide it or render the flat single-tone mark (`/brand/fluentia-mark.svg`, `#EFEAE1`) via a small variant component in `preview-light/sections/` (imports nothing but the mark). |
| Trust logos `.dh-logos` | `mono-lg/*.webp` = **cream-baked** monochrome (invisible on light) | switch `src` to `/brand/entities/color/*.webp` (56px high, @2x 112) or the SVG sources (`moi/mc/ksu.svg`); `moj.png` (300x112) and `kau.png` (173x220) are raster-only; single tone via CSS `filter` or `mask-image` (not a gradient). Check sharpness at the rendered ~37px height. Same optical height for all five. |
| Pricing (`V1Pricing.jsx`, `payfirst.css`) | inline `<style>` with `--v1-*` and ~25 rgba + 11 gradients; **shared** with `/private`, `/start`, `/join-v1` | do NOT edit `V1Pricing.jsx`; override under `.theme-light` using the `--v1-*` vars + targeted selector overrides. Recommended card (`ننصح فيه`, 3,100) is the "gold edge" card. |
| `PhoneSection` / `fx-panel` / `fx-card` glass panels | `--glass` gradient, `inset` highlight | `.theme-light .fx-panel{background:#fff;border:1px solid var(--border)}`; phone screens are real app shots, keep dark. |
| Barrier / Stats / Rail | `barrier.css`/`impact.css` mostly `var()`; 3 rgba + 2 gradients | var re-declaration + small overrides; `.fx-stat-num` dawn-400 -> `--gold-text` (AA on light). |
| Stage (pinned, Demos/SceneLive) | `next.css` stage + moonrise gradients; demos are real dark UI footage | keep demo frames dark (contrast on light page, like the phone); flatten surrounding ground, drop `.fx-moonrise` gradients and `.fx-floor`. |
| GroupPrivate/JoinHome lanes | `joinhome.css` 36 hex | **CSS-var refactor candidate** (all in one 89-line file, only used on homepage family): add vars with today's values as defaults, override in `.theme-light`. |
| Stories (`.st-scope`) | already the "one light sand section" in dawn (`dawn.css` 618-643, `#0369a1` links) | already near-light; re-skin onto `--bg-sunken`; story modal/viewer stays dark (video). YouTube embeds present (see tracking). |
| FitFaq (`V1WhoFor`, `V1FAQ`) | `--v1-*` + inline rgba | var overrides. |
| Final (`.fx-final--dawn`, `.fd-sky`) | gradient sky + sun | replace with the **one navy band** (`--bg-inverse`) flat, or flat page ground (decide in LP3: footer or final CTA, not both). |
| Footer | dark `V1Footer` + transparent in dawn | navy band option (if final CTA not navy). |
| PayBar (fixed bottom) | `payfirst.css` rgba + `backdrop-filter` | white, 1px top border, no blur. |
| CookieBanner (`CookieBanner.jsx`, 20 hex inline) | dark card | **leave as is** (functional, shared by every route); optional light variant only if it clashes. |

## 4. Tracking inventory

Everything below loads **globally from `index.html`** before React, so a React route guard alone cannot stop initial fires on a direct visit to `/preview-light`.
- `index.html` (lines ~100-250): GA4 `G-19G2SJ1WYL` + Google Ads `AW-9314838750` via gtag (consent mode, loaded after window `load`, `window.__afterLoad`), `window.__consent` from the cookie banner; TikTok Pixel `D79DFR3C77UA3HU6E70G` (`ttq.load` + `ttq.page()`, consent-gated: `holdConsent`/`grantConsent`; script ~160 KB only with marketing consent); **OpenAI/ChatGPT Ads pixel** (`oaiq`, pid `HbnXJQNEZ5cTpoWPM6vSaN`, same consent rule; not in the spec but must be suppressed too). Cloudflare Web Analytics beacon (`static.cloudflareinsights.com`, injected by Pages), `site-checkout` Supabase function ping on load.
- `src/lib/track.js` `track(event, params)` -> `window.gtag('event', ...)` (single choke point for custom events, used by stories: `story_open`, `story_cta_click`, and WhatsApp clicks). `installWhatsAppClickTracking()` (main.jsx, delegated click listener on every `wa.me` link).
- `src/lib/tiktokPixel.js`: `fireTikTokLeadEvents`, `fireTikTokRedirectEvents`, `fireTikTokContact`, `fireTikTokViewContent`, `fireTikTokInitiateCheckout`, `fireTikTokCompletePayment` (all `window.ttq.track`). `src/lib/openaiPixel.js`: `trackOpenAI*` (`window.oaiq('measure', ...)`). `src/utils/tracking.js`: `fireLeadTracking` (gtag `generate_lead` + `conversion` AW), UTM_MAP/`getSource`, `submitLeadIntake`.
- `App.jsx` line ~1260: fires `fireTikTokViewContent` + `trackOpenAIPageView` on route change and **skips only `/^\/preview(\/|$)/`** — `/preview-light` does NOT match, so the guard must be widened (or the new route added) in LP2.
- Attribution/UTM/ref: `main.jsx` runs `captureRefFromUrl()` (affiliate `?ref=`, `utils/affiliateTracking`) and `captureAttribution()` (`lib/attribution.js`: utm_*, ttclid, referrer to storage) on every load; `lib/whatsapp.js` `getRefCode`/`buildWhatsAppUrl`; `lib/portal.js` `installPortalLinks` (join portal links carry attribution); `lib/booking.js`, `lib/payFirst.js`, `lib/siteCheckout.js` (checkout `?src=` per button: `pricing`).
- Recommended suppression (LP2): (1) a tiny pre-hydration guard in the preview route module that, on `/preview-light`, replaces `window.gtag`, `window.ttq` (with `track/page/identify/...` stubs), `window.oaiq` with functions that `console.log('[preview] would fire: ...')`; (2) because index.html scripts run first for a direct visit, either add a 3-line pathname check at the top of the index.html tracking block (**conflicts with F3 which edits that block** — do it at the end or via `functions/`/_headers-free alternative) or accept that the loaders run but make `window.__consent` read `{marketing:false, analytics:false}` before them (consent default denied already blocks the TikTok/OpenAI script load; gtag consent-denied still sends cookieless pings -> needs the stub/`gtag('config', ..., {send_page_view:false})` override). Decide in LP2 after checking F3's index.html diff. Network proof in LP4/LP5: zero requests to `analytics.tiktok.com`, `googletagmanager.com/gtag`, `doubleclick`, `bzr.openai.com`.
- Live homepage load also pulls YouTube (stories iframes) — not tracking, leave.

## 5. Packages / top-tier facts

- `/` renders **4 package cards** (pay-first, order as on page): intensive 3,100 SAR (badge «ننصح فيه», «VIP · مكثّف», 12 individual sessions), private/«التدريب الفردي» 2,070, tamayuz 1,555, asas 780; intro line «من 780 إلى 3,100 ريال شهرياً»; every CTA «اشترك الحين» -> `/checkout/<slug>?src=pricing` (private/intensive also have `/private?pkg=` links), plus two `wa.me/966558669974` links and `/subscription-policy`. Prices are generated (`src/content/prices.js`).
- `SHOW_TOP_TIERS = false` (`components/pricing/TopTiers.jsx:119`, since 2026-12-10 Phase M): the two top tiers (full_fluency 27,900, elite 9,900) are **not rendered on `/`**; `/elite` direct link only. Packages appear **once** on `/` (`payFirst` puts `Pricing` right after the hero; the later pricing slot is skipped). So the spec's "premium tier set apart at the highest level" applies to the existing premium regular tier (intensive 3,100, the recommended card) — do not resurrect TopTiers; copy must stay identical to live. Flag to Ali in the report.
- Copy has no refund/Telegram/guarantee wording on `/` (the only related string is «إلغاء بأي وقت»); keep it.

## 6. Reference study (screenshots in `references/`, 1440 viewport, taken 2026-12-13)

Files: `{stripe,apple,linear,notion}-01-hero | 02..04-mid | 05-footer.jpg`. Linear's marketing site is dark at the top (light cards only), so its borrowed rules come from its light cards/typography; Stripe's hero art is a colour gradient — **not borrowed** (violates FLAT).

Measured (computed styles):
| Rule | Stripe | Apple | Notion | Linear |
|---|---|---|---|---|
| Page bg | `#FFFFFF`, alt sections off-white/very light blue-grey | `#FFFFFF` and `#F5F5F7` alternating | `#FFFFFF` | white cards on dark |
| Text | navy `#061B31`, secondary `#64748D` | `#1D1D1F`, secondary `#6E6E73`, footer text `rgba(0,0,0,.56)` | `rgba(0,0,0,.95)`, body 18/28 | – |
| H1 | 48/55 w300, ls -0.96px (-2%) | 34-56 w600, ls -0.374 | 80/80 w500 | 44/44 w590, ls -1% |
| H2 | 32/35 and 56/58 w300, ls -2% | – | 54/56 w500, 40/48 w750 | 32/40 w590 |
| Body | 16-20 | 17/25 | 18/28 | 16/24 |
| Nav | 76px tall, transparent, hairline under hero strip; no nav border at top | 44px, `rgba(255,255,255,.8)` | 64px, solid white, border appears on scroll (1px hairline) | 72px, 1px bottom `rgba(255,255,255,.08)` |
| Primary button | h48 (nav 40), radius 4, solid indigo fill, white text, w400, 16px | h44, **pill** (980px), blue fill | h44, **pill**, black fill | h40 pill, light fill (13-15px, w510) |
| Secondary | outlined 1px `#B9B9F9`, same size/radius, transparent | outlined pill | `#F6F5F4` pill fill, no border | `rgba(255,255,255,.05)` |
| Cards | – | tiles, 12px gap, radius 18-28 (product tiles) | **1px `rgba(0,0,0,.1)`, radius 12, white, padding 10-18, near-invisible shadow `0 3px 9px rgba(0,0,0,.03)`** | white cards on dark, radius ~8 |
| Section padding | large; sections 560-4600px; content max ~1232 | 980 content max | ~96-128 vertical; content 1252 | **128px top & bottom** per section |
| Container max | 1232 | 980 / 1024 | 1252 | 1329 |
| Logo strip | one row of 7 logos, each in a 142x34 box, centre-spaced 172px, **single muted grey/own-tone, same optical height**, 73px strip with 1px top hairline `#E5EDF5` | – | small colour app-icon chips | grayscale customer marks in cards |
| Footer | – | `#F5F5F7`, 12px text, 56% black, dense link columns | – | – |

### Borrowed rules (concrete, to apply in LP2/LP3)
1. **Spacing rhythm on an 8px grid; section padding 96px (mobile 64px) top/bottom**, 128px for the hero/closing statement (Linear 128, Notion ~96-128). Gap between cards 16-24px (Apple tiles 12). Content max width **1232px** (Stripe) with 32px gutters desktop / 20px mobile; narrow text columns max ~720px.
2. **Type:** display headlines weight 500-600 (Arabic Kufam 800 is the live face — keep but cap at 700 where possible), tight but Arabic-safe line-height: H1 1.25 (never 1.0 — Arabic marks), H2 clamp 28-44px / 1.3, body 17-18px desktop 16-17 mobile / 1.8 (Arabic), secondary text one step lighter (`#4A5568`), small caps/labels 13-14px. Letter-spacing -1% to -2% on Latin display only; Arabic stays 0.
3. **Borders not shadows:** 1px solid hairline (Notion `rgba(0,0,0,.1)`; ours `#E6E1D8`), radius **12px** cards, 8px inputs/chips, pills for buttons; if a shadow at all: Notion's `0 3px 9px rgba(0,0,0,.03)` (neutral, nearly invisible) — default to none.
4. **Buttons:** primary = solid fill, **48px high (44 min on mobile)**, pill radius 999px (Apple/Notion/Linear; Stripe's 4px square is the alternative, we keep our current pill to stay the same brand), 16px/500-700 text, padding 0 24-28px; secondary = 1px hairline outline or `--bg-sunken` fill, same height; nav CTA 40px. One primary per view.
5. **Nav:** 64-72px, page-coloured and borderless at top, solid white + 1px bottom hairline once scrolled (Notion). No blur (Apple's translucent nav is *not* borrowed: FLAT rule).
6. **Logo strip (Stripe):** one row, hairline above (and below), each logo in an equal-height box (~32-36px optical height), evenly distributed, **one single tone** (navy or neutral grey ~`#718096`), no colour hover, plenty of padding (strip ~72px high). Replace the cream-baked `mono-lg` files.
7. **Alternation:** white / `#F5F5F7`-style sunken bands (Apple) — our `--bg-page #FAF8F4` / `--bg-sunken #F3F0EA`; at most one solid dark band (Stripe has one navy band `#0D1738` before the footer).
8. **Hierarchy through weight + grey, not colour:** headline navy, second sentence grey (Stripe's two-tone H1), accent colour only on primary action and one key word.
9. **No gradient art, no glow, no blur** anywhere (explicitly NOT borrowed: Stripe's gradient hero, Linear's glow, Apple's translucent nav).

## 7. Facts for LP2+

- New route: add `/preview-light` to `CLIENT_ONLY_ROUTES` in `scripts/cloudflare-routing.mjs` (it imports `HOME_PREVIEW_ROUTES` from `src/pages/landing-preview/routes.js` — adding the path there is the existing pattern, but that file is also used for `/preview` family; prefer an explicit new entry), add `X-Robots-Tag: noindex, nofollow` block in `public/_headers` (pattern at line ~104), `<Seo noindex />` (or a `PAGE_SEO` entry with `noindex` like `/home-v1`, `src/content/seo.js:285`) and keep it out of `PRERENDER_ROUTES`, sitemap, `robots.txt`, `llms.txt`.
- Do not put it under `/preview/*` (the `_headers` wildcard and the ViewContent skip regex use that prefix, but `/preview` family files must stay untouched).
- `NextLanding` takes `seoPath`, `campaign`, `dawn`; the cleanest preview is `<NextLanding seoPath="/preview-light" dawn />` inside a wrapper/`className` hook (needs a tiny additive prop e.g. `themeClass`, default undefined -> identical output for `/`) so copy can never drift.
- Existing contrast helper: `scripts/dawn-contrast.mjs`.
- Local-dev gotchas: no `node_modules` in this worktree (copy with `cp -Rc` from another site worktree or `npm ci`); Playwright is available at `/private/tmp/claude-501/s/234200253254/scratchpad/wt/node_modules/playwright` with `channel:'chrome'`.

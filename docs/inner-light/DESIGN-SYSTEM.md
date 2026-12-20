# DESIGN-SYSTEM — the live light homepage, as it really is

Extracted in P0 (2026-12-20) from code and measured on **https://fluentia.academy/** in Chromium at **390** and **1440**
(computed styles, Playwright; screenshots in `~/worktrees/_inner-light-shots/before/`). Numbers below are computed values from the live page, not guesses.
Pointers are `file:line` in this worktree at `09b942c`.

## 0. The key fact: the "light system" is the OLD DARK page re-skinned

`/` = `src/pages/preview-light/PreviewLight.jsx` rendering `src/pages/next/NextLanding.jsx` with
`seoPath="/" dawn themeClass="theme-light" themeCss={LIGHT_CSS}`. There is no light component library. `LIGHT_CSS = tokens.css + sections.css`
(both `?inline`), injected with `<style dangerouslySetInnerHTML>` AFTER the dark CSS (`NEXT_CSS + DAWN_TOKENS + DAWN_CSS + BARRIER_CSS + IMPACT_CSS + JOINHOME_CSS (+PAYFIRST_CSS)` + `STORIES_CSS`). The light file only **re-declares dark variables to light values** and overrides dark rules.

### Why it is hard to reuse outside `/` (P1 must solve all of these)
1. **Scoping.** Every rule in `sections.css` (872 lines) starts with `.theme-light` or `body:has(.theme-light)`, many `.theme-light.v1-scope …`. The root is `div.v1-scope.v5-scope.fx-next.fx-home.fx-dawn.theme-light[dir=rtl]`. A page without that root gets none of it.
2. **Overrides of dark defaults, not a base.** Real values live in `next.css` (dark, sky-blue `--fx-sky`), `v1-tokens.css`, `dawn.css`, `joinhome.css`, `payfirst.css`; `.theme-light` patches them (often with `!important`, e.g. `.theme-light *{backdrop-filter:none!important;text-shadow:none!important}`). Reusing a component means reusing 5 dark CSS files.
3. **Coupling to NextLanding.** Header needs `useCta` (campaign mode), `usePayFirst`, `bookingHref`, scroll-lock, a portal (`.fxm` menu portalled to `body`, styled by `body:has(.theme-light) .fxm`); Footer is `Closing.jsx:130-172` → `V1Footer` (`src/pages/v1/V1Closing.jsx:328`, mostly **inline styles** using `--v1-*` vars); packages need `trackView/trackClick/PackagesAnchor`; FAQ is `HomeFaq` inside `JoinHome`.
4. **Inlined CSS, deferred bundle.** CSS is a string in the JS chunk, not a stylesheet. `PreviewLight` is `React.lazy` in `App.jsx`; `prerender-meta.mjs` `deferMain` defers `main-*.js` for `/` only (`DEFER_MAIN_ROUTES`). Another page importing these gets a second copy of the CSS strings unless they become a real shared `.css`.
5. **Two page systems.** The static guide generator (`scripts/build-guide.mjs`) has its OWN dark CSS (`scripts/guide/guide.css`, `:root{--ground:#0a1020…}`) and re-implements packages (`scripts/guide/packages-html.mjs`), FAQ (`faq-html.mjs`), CTA (`cta-boxes.mjs`), header (`<header class="top wrap">`, a logo + one link) and footer (`<footer class="foot wrap">`, 4 text columns) in plain HTML strings. Anything shared must be plain CSS + plain-HTML-producing functions, not JSX only.
6. **Fonts differ.** `/` uses `Kufam` 800 + `Readex Pro Variable` via npm (`@fontsource-variable/readex-pro` imported in `src/main.jsx`) while the guide uses self-hosted `/fonts/readex-pro-v27-*.woff2` and `/fonts/kufam-800-*.woff2` (`guide.css:1-6`, preloaded by `build-guide.mjs`). Same families, two loading paths.
7. **Latin runs.** No `<bdi>`/`dir=ltr` convention beyond 3 `bdi` and a few `dir="ltr"` spans on `/`; Latin words (Google Meet, IELTS) sit inside RTL `<li>` and render in the Arabic font stack (Readex has Latin glyphs). Barlow Condensed is only for big numerals.

## 1. Tokens (`src/pages/preview-light/tokens.css:11-38`, verified live)

| Token | Value | Role |
|---|---|---|
| `--bg-page` | `#FAF8F4` | page ground (warm cream); also `theme-color` |
| `--bg-surface` | `#FFFFFF` | cards, solid header, FAQ cards, package cards |
| `--bg-sunken` | `#F3F0EA` | alternating bands (pricing, barrier, rail, stories, FAQ) |
| `--bg-inverse` | `#0F1B2D` | the navy band: final CTA + footer; the navy package card |
| `--text-primary` | `#0F1B2D` | headings/body |
| `--text-secondary` | `#4A5568` | sub copy, nav links |
| `--text-muted` | `#5F6B7E` | captions, `.rp-per`, logo label |
| `--text-inverse` | `#FAF8F4` | text on navy |
| `--border` | `#E6E1D8` | hairlines (cards, header solid) |
| `--border-strong` | `#D4CEC2` | package card border, menu toggle |
| `--gold-cta` | `#F2B544` | **fills only**: primary buttons; text on it is navy |
| `--gold-text` | `#9A5B0B` | gold as text/icons on light |
| `--sky` | `#1B6EB0` | defined, unused |
| `--motif` | `#EFEAE1` | flat logo motif |
| `--radius-card` `--radius-pill` `--btn-h` `--wrap` | 12px, 999px, 48px, 1232px | geometry |
| on navy | `#C3CCD8` body, `#94A3B8` meta, `#E3E8EF` list, rules `#26364F`, `#3A4A63`, inner panels `#16253B` | |
| other | `#9A5B0B` gold text, ember `#C2410C`, green `#15803D`, red `#B91C1C` | status |

Rules enforced by the file: no blue, no gradients/glows/blur (`.theme-light *` kills `backdrop-filter`/`text-shadow`), cards are white + 1px border + **no shadow**, exactly two golds, phone mockups stay dark.
Measured: header solid = white + `0 1px 0 #E6E1D8` (a hairline, not a shadow). Hover gold on `.rp-buy` = `#E9A92E` (`sections.css:683`).

**Container widths** (live): `.v1-container` 1180px content + 48px side padding (`--v1-maxw:1180px`, `--v1-gutter: clamp(20px,4.5vw,48px)`); `--wrap` 1232px; `.fx-block-head` side padding `--fx-gut: clamp(32px,4.5vw,72px)` (20px at 390); package grid is 2 columns at 1440 (cards 490px wide), 1 column at 390 (350px).
**Section rhythm** (live): `.fx-block-head` padding-top **128px** (1440) / **80px** (390); stories block 128/63 (1440), 80/40 (390); `--v1-section: clamp(88px,12vw,168px)`; FAQ block bottom = `--fx-sec-end` (`sections.css:522`). Grounds alternate page / sunken / page …: hero page · pricing sunken · platform page · barrier sunken · stats/moonrise/stage page · rail sunken · lanes page · stories sunken · fit page · FAQ sunken · final + footer navy (`sections.css` header comment).

## 2. Fonts, scale, Latin

| Role | Family (live computed) | Where |
|---|---|---|
| Display (H1, giant chapter titles) | **Kufam** 800 → Alexandria → Tajawal (`--fx-display`) | `next.css:9-45` @font-face (self-hosted, preloaded) |
| Headings h2/h3, body, packages, nav links | **Readex Pro Variable** → Readex Pro → Tajawal (`--v1-body`) | `src/main.jsx` fontsource-variable |
| FAQ question, `.v1-eyebrow`, brand «طلاقة» | **Alexandria** 600–800 (`--v1-display`) | `v1-tokens.css:36-60` |
| Numerals (`.fx-nums`, stats) | Barlow Condensed 800 (`--fx-latin`, "Barlow Fallback" Arial size-adjust) | `next.css` |
| Buttons (primary) | Tajawal 700 15px (nav, `dh-cta`) / Kufam 700 18px (`fx-btn--lg`) | computed |
| Body root | `Tajawal, "Segoe UI"` on `<body>`; the `.fx-next` root switches to Readex | |

Measured type scale (1440 / 390): H1 Kufam 800 **63.4px / 38px**, lh 1.22; `.fx-giant` (section titles) Kufam 800 **95px / 44px**, lh .95 (`--fx-h2: clamp(44px,6.6vw,96px)`); hero sub 19/16px lh 1.75; eyebrow 14px 600; nav 15px 500; body 17px/1.8; package name 26px 800; price `.rp-amount` **44px** 800 ls −0.02em; `.rp-nums b` 34px 800; `.rp-inside li` 14.5px; FAQ question 18.4 / 16px Alexandria 600; `.v1-eyebrow` 12.5px ls .14em; logo note 12.5px. Tokens in `v1-tokens.css:45-51`: `--v1-mega clamp(2.4rem,6.5vw,4.6rem)`, `--v1-d1`, `--v1-d2`, `--v1-h3`, `--v1-lead`, `--v1-body-s .9rem`, `--v1-cap .78rem`.
Latin runs inside Arabic render in the same Readex/Tajawal stack; there is no special Latin face except Barlow numerals.

## 3. Buttons (live computed)

| Variant | Class | Look |
|---|---|---|
| Primary | `.fx-btn--primary` (`next.css:119`, light override `sections.css:42`) | `#F2B544` fill, `#0F1B2D` text, pill 999px, no shadow, `:active scale(.97)` (`next.css:123`), transition 500ms soft ease |
| Nav | `.fx-btn--primary.fx-btn--sm.fx-btn--nav` | 15px 700, padding 8×18, h 44, «اشترك الحين» (`PAY_LABEL`, `src/lib/payFirst.js:11`) |
| Hero/large | `.fx-btn--lg` | min-h 60, padding 0×34/40, Kufam 18px 700 |
| Package buy | `.rp-buy` (`sections.css:675`) | gold, radius **12px** (not pill), min-h 52, 17px 700, hover `#E9A92E` |
| Quiet link | `.dh-link--quiet`, `.fx-quiet`, `.rp-more` | text only, 15px 500, secondary colour |
| Secondary outline | `.fx-menu-toggle` | 1px `#D4CEC2`, pill, h 44, Kufam 14px 600 |
Focus: `outline:2px solid var(--text-primary); outline-offset:3px` (`sections.css:39`, `.fx-home .fx-btn:focus-visible` `next.css:1449`); cream on navy (`sections.css:287`). Selection is gold.

## 4. Cards

- **Content card** `.v1-card`: white, 1px `#E6E1D8`, radius **28px**, no shadow; `::before` glow hidden (`sections.css:252-257,436`). Used by FAQ, who-for, fit.
- **Lane card** `.jh-lane`: white, 1px `#E6E1D8`, radius **20px**, padding 32 / 22.
- **Package card** `.rp-card`: white, 1px `#D4CEC2`, radius **12px**, padding 30×28 (≥760px) / 24×20 (`sections.css:603-609`).
- **Navy card** `.rp-card.is-navy` (`sections.css:610-673`): `#0F1B2D`, inner panels `#16253B`, numbers gold.
- **Chooser card** `.rp-choose-card`: white, 1px, 12px, padding 16×18.

## 5. Package cards (the thing P1 shares with `/prices`)

Source: `src/pages/preview-light/sections/PreviewPackages.jsx` (256 lines). Data: `src/content/packagesSection.js` (COPY, TRACKS, CARDS, COMPARE, FIT, MALAK, PICKER, `fmtPrice`, `recommend`), prices from `src/content/prices.js` (generated by `sync-prices.mjs`, do not edit), seats `src/content/seats.js` (0 hides the line). `scripts/guide/packages-html.mjs` renders the same data as static HTML on `/prices`: so the data layer is already shared, markup/CSS is not.
Markup: `<section id="fx-pricing" class="fx-block fx-block--pricing rp">` → giant title «اختر مسارك في / دورة طلاقة» → track heading `.rp-track-h` → cards:
`<article id="rp-{id}" class="rp-card rp-card--{id} [is-navy] [is-group]">` containing `h4.rp-name`, `.rp-desc`, `.rp-price (.rp-amount .rp-cur .rp-per)`, `ul.rp-nums`, `.rp-who`, `ul.rp-inside` (Tick svg; mobile collapses after 4 rows via `.rp-extra` + `.rp-expand`), `.rp-dur`, `a.rp-buy` → `checkoutPath(slug)?src=pricing`, `.rp-buy-price`, `.rp-seats`, `.rp-start`, `a.rp-more` → `/private?pkg=…`. Then `.rp-choose` chooser, `.rp-compare` table, `.rp-picker`.
Cards live: `rp-asas` (is-group), `rp-tamayuz` (is-group), `rp-fardi` (**is-navy**, `highlight:true`, `packagesSection.js:59`), `rp-intensive` (plain).
**Stale comments:** `sections.css:22,133,162,401` say the 3,100 intensive card is the one navy card; that describes the older `v1p` pricing block. Live `PreviewPackages` makes `fardi` (التدريب الفردي) the navy card and `intensive` white (`PreviewPackages.jsx:23`, `packagesSection.js:59`). The `v1p-*` rules (`sections.css:~130-180,401`) look dead for the live page (not verified). Coupled: `trackView`, `trackClick`, `PackagesAnchor`. Table cells measured: `th` 15px 800, padding 12×14; compare table scrolls horizontally on mobile (455px tall at 390).

## 6. FAQ

`faqFor("home")` (`src/content/faq.js:83`, same source as the FAQPage JSON-LD; `scripts/check-faq-jsonld.mjs` fails the build on drift) → `HomeFaq` in `JoinHome` → `V1FAQ` (`src/pages/v1/V1Closing.jsx:~100-190`). Block `#fx-faq.fx-block--faq` on the sunken ground. Each item `.v1-card#faq-q{n}` with a full-width `<button aria-expanded aria-controls>` (padding 22×30 / 22×20, Alexandria 600, a 30px circle "+" at the end) and the answer `<p hidden>`; **closed answers stay in the HTML (hidden attribute)**, important for SEO. Mostly inline styles. Static twin: `scripts/guide/faq-html.mjs`. Link below: `.v1-faq-all`.

## 7. Institution logo strip + disclaimer

`MARQUEE_LOGOS` (`PreviewLight.jsx:51-60`) from `TRUSTED_LOGOS` (`src/pages/landing-v2/content.js:584`): `/brand/entities/ink/{slug}.webp` (2x srcset), heights moi 40 / mc 30 / ksu 34 / moj 34 / kau 40. Markup `.fx-logos > .fx-logos-view > .fx-logos-track > .fx-logo×20 (marquee duplicates)`; label `.fx-logos-label` «بعض طلابنا يعملون أو يدرسون في **هذه الجهات**». CSS `sections.css:197-199, 496-499`: logo plate white/transparent, no mask, no filter, 72px tall plates. Hero also has a mono set `.dh-logos` + `.dh-logo-note#dh-logo-note` (12.5px) carrying the disclaimer, wired by `describedBy` (`DawnHero.jsx:212-213`).
**Disclaimer text (live, copied verbatim):** «بعض طلابنا يعملون أو يدرسون في هذه الجهات، وهذا ما يعني شراكة أو اعتماد منها.»
**⚠ Looks like a typo:** «وهذا ما يعني» should almost certainly be «وهذا لا يعني». As written it claims a partnership/accreditation, the opposite of the intent. Content is frozen, so P0 did NOT change it: needs Ali/orchestrator decision. Source: `logoNote` in `src/pages/preview-light/PreviewLight.jsx:40` (also the `title` attribute).

## 8. Header (`src/pages/next/Header.jsx`)

`Header({page="home", solidAt=80})`; `page !== "home"` turns anchors into real links. `header.fx-head(.fx-head--home)`: transparent cream `#FAF8F4` at top, `data-solid` after 80px scroll → white + hairline (`sections.css:45-47`); height 68, padding 10×(65px at 1440 / 20px at 390). Left→right in RTL: brand (`BrandMark` 30 + «طلاقة» Alexandria 22px 800), `nav.fx-nav` from `SITE_NAV` (`src/content/siteNav.js`): **الأسعار `/prices`, التدريب الفردي `/private`, للشركات `/business`, اختبار المستوى `/level-test`, قصص طلابنا `/stories`, من نحن `/about`**, `.fx-nav-sep`, **دخول الطلاب** → `https://app.fluentia.academy` (`_blank`), then the gold button «اشترك الحين» → `#fx-pricing` (home) or `PRICING_HOME_HREF` (other pages). Nav links 15px 500 `#4A5568`.
Mobile (≤ ~900px, measured at 390): nav hidden; brand + gold button + `.fx-menu-toggle` «القائمة» (outlined pill). Toggle opens `.fxm`, a portalled full sheet (`menu.css`, inlined): group label «تصفّح أكاديمية طلاقة», the same links, minor links WhatsApp + student login, `.fxm-cta` gold, close button, focus trap, history entry, scroll lock. Light overrides `body:has(.theme-light) .fxm` in `sections.css`. There is also a sticky `.pf-bar` pay bar (white, hairline).
Guide generator header today: logo + «أكاديمية طلاقة» + one link «الموقع الرئيسي» (`build-guide.mjs:~700`) — i.e. **not** the full header.

## 9. Footer

`Footer` (`src/pages/next/Closing.jsx:130-172`) = `.fx-footer` wrapping `V1Footer` (`V1Closing.jsx:328`, navy `#0F1B2D`, top rule `#26364F`, padding 72×0×40 at 1440 / 44×0×40 at 390, link text `#C3CCD8` 14.7px) + the «باختصار» paragraph (with `HOME_UPDATED` 9 ديسمبر 2026) + guide links nav (`GUIDE_LINKS`, `Closing.jsx:~115-128`) + free-tools line (`/level-test`, `/verbs`) + `LegalFooter`/`LegalLine`. Data `FOOTER` in `src/pages/landing-v2/content.js:498`: tagline, WhatsApp +966 55 866 9974, `hi@fluentia.academy`, TikTok `@fluentia_`, Instagram `fluentia__`, links = `SITE_FOOTER_LINKS` (`SITE_NAV` + اللقاء المبدئي `/meeting`, المجلة `/journal`, الأسئلة الشائعة `/guide/faq`) + دخول الطلاب, مقالات, دليل طلاقة, الإنجليزي للعمل, برنامج الشركاء, للإعلام, معلومات للذكاء الاصطناعي والصحافة; copyright; legal links. It sits in the same navy band as the final CTA (`.fx-final--dawn`, padding 128×65 at 1440, 80×20 at 390; title Kufam 95/44px cream, last word gold).
Guide generator footer: 4 plain columns built from `SITE_FOOTER_LINKS` + `STUDENT_LOGIN` (`build-guide.mjs:~735-760`) + `legalRow`; shares the data modules, not the markup.

## 10. Motion

framer-motion `MotionConfig reducedMotion="user"`; CSS `html.fx-js .fx-rv` reveal (word rise `.fx-w` + `.fx-fade` opacity 1000ms) toggled to `.is-in` by `src/pages/next/scroll.js` (`next.css:300-307`); ease tokens `--fx-ease: cubic-bezier(0,1,.3,1)`, `--fx-ease-soft: cubic-bezier(.22,1,.36,1)` (`next.css:53-54`); buttons 500ms transform / 300ms colour; header colour 400ms. Hero keyframes `dh-l-in`, `fd-sun`. Everything off under `prefers-reduced-motion` (`next.css:1367`) and on low-tier devices `html[data-fx-tier="low"]` (`next.css:1344`). `Giant.jsx` splits titles into `.fx-line > .fx-w`; the `.fx-giant` line box has asymmetric padding (22.8/7.6/28.5px) to avoid Arabic ascender clipping: keep it.

## 11. Page-level facts to carry into P1

- theme-color `#FAF8F4` for light pages must be added via `LIGHT_THEME_ROUTES` (`prerender-meta.mjs:332`) for React routes and in `build-guide.mjs:~712` for generated pages.
- `/` loads `main-*.js` deferred; guide pages load NO React. A shared header therefore needs a no-JS menu (checkbox/`<details>`) variant for G pages.
- Hero A/B (`html[data-hero]`, `src/content/heroTest.js`): H1 A «تكلم إنجليزي بثقة في اجتماعاتك وشغلك», B «انجلش يبيض وجهك»; trust line «اشتراك شهري · تلغي التجديد أي وقت». Must not change.
- Measured on live `/`: 2 console errors (`site-checkout` call to Supabase `ERR_NAME_NOT_RESOLVED`) appear in this sandbox only: network, not a page defect. "Dark blocks" reported at 390 (6) are the phone mockups and navy band: expected.

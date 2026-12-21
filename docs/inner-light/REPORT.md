# Inner pages on the light homepage system: final report

Project: fluentia-site (fluentia.academy). Phases P0–P10, 2026-12-20 → 2026-12-21.
Branch `feat/inner-light`, shipped to `main` fast-forward after every phase. Final main: see HANDOFF.md P10 log.
Spec: `~/Downloads/fluentia-inner-pages-light-redesign.md`. Working notes: `HANDOFF.md`, `ROUTES.md`, `COMPONENTS.md`, `DESIGN-SYSTEM.md`.

## 1. What changed, in one paragraph

Every public inner page now uses the light homepage system: ground #FAF8F4, navy ink, gold accent, Readex Pro + Kufam,
the homepage header and footer, flat colours (no gradients, glows, blur or backdrop-filter), RTL-first and mobile-first.
There is one source of truth for both page systems (`src/inner-light/`: `il.css`, `shell.js`, `components.js`,
`packages.js`, `routes.js`). It serves the React routes (`<LightPage>` + `LIGHT_ROUTES`) and the static guide generator
(`theme: light` frontmatter, `scripts/guide/light-*.mjs`). Content is frozen and proven by the parity tool against the
2026-12-20 production baseline: titles, meta, canonical, OG, JSON-LD, headings, FAQ wording, body text, links, `?src=`,
checkout URLs and the WhatsApp number. `/` is pixel-identical (390 and 1440, `?h=a`, reduced motion).

## 2. Bespoke pages: per-page changes

| Page | Phase | What changed (layout and styling only; wording frozen) |
|---|---|---|
| `/business` | P3, P10 | New `layout: business` (`scripts/guide/light-business.mjs`). Hero with a sample HR report card (tagged «مثال», data from the page's own sample table), logo strip with the exact disclaimer, contents chips, 5-step timeline (horizontal on desktop, vertical on phones), 3 feature cards, the sample report as a product table (attendance dots + unit bar computed from the table's own numbers), the homepage package cards once + comparison table, 5 learn cards, schedule chips, before/during/after cards, navy quote panel (same form link and prefilled WhatsApp link), FAQ accordion (answers in HTML), shared CTA. **P10:** the stacked report table on phones kept the label column on the right (cells with `dir="auto"` and Latin-first content such as «B1» had flipped to LTR). |
| `/prices` | P4 | New `layout: prices` (`light-prices.mjs`). Hero with «باختصار» summary + navy price-at-a-glance + jump chips; the homepage package cards once, in two tracks (swipe rows on phones); private compare table, Malak story, fit list + picker, paths; «جدول الأسعار» transposed to a 4-column table (stacked on phones); detail cards, terms, FAQ accordion. All `rp-*` anchors kept. The dead dark generator path was removed (all 81 static pages proven byte-identical before/after). |
| `/private` | P5 | Rewritten on `LightPage` (`PrivatePage.jsx`, `private.css`): 59 gradients + 83 shadows → 0. Premium comparison table built from the homepage `CARDS.fardi` / `CARDS.intensive` (navy column = التدريب الفردي, as on the homepage); same checkout links and `src=`. Light hero with a flat SVG «أنت» figure (draw-in motion only without reduced motion). JSON-LD byte-identical; trial specimens, sticky bar, deep links kept. FAQ build gate taught to read `<details>`. |
| `/adults` | P2, P3 | `layout: landing`: poster hero (two actions, facts strip from numbers already in the body), feature cards, numbered flow, jump links (keeps `#sN` anchors), packages band, FAQ accordion, CTA. P3 tightened the hero dead band (~200 → ~75 px) and aligned the body column to the hero edge. |
| `/about` | P6 | 7-fact grid (the page's own wording), identity table, timeline, pillars, English version kept as `<details>`; Latin runs isolated. |
| `/stories` | P6, P10 | Featured poster card opens the existing stories viewer (no file in `src/components/stories/*` changed, so `/` is untouched); the viewer is flattened only on /stories. P10: CTA band padding checked at 390/1440, no change needed. |
| `/level-test` | P7, P10 | Landing on `LightPage`; test and result screens in a light `TestShell`; SunMeter flat. Logic files have zero diff. **P10:** the «نتيجتك جاهزة» teaser chip is now an in-flow first row of the card instead of an overlay on the blurred level (needs a seeded run to see; Supabase is paused). |

## 3. Converted routes (full list)

**React, `LIGHT_ROUTES`** (prerendered with `html.il-html` + theme-color #FAF8F4):
`/privacy /private /about /stories /level-test /work-english /articles /journal /verbs /meeting /executive /waves /partners /partners/terms /partners/submitted /terms /subscription-policy /complaints /careers /en/careers`.

**React, `LIGHT_PREFIXES`** (every slug): `/articles/*` (2), `/journal/*` (6), `/work-english/*` (11).

**Client-only, light shell (`LIGHT_SHELL_ROUTES` → `/app-shell-light`):**
`/careers/pledge/* /en/careers/pledge/* /careers/invite/* /en/careers/invite/* /m/* /book /booking /meetings /interview /schedule /appointment /book/* /booking/* /meeting/* /interview/* /schedule/* /i/* /join/meeting/* /checkout/welcome /checkout/test /checkout/pay /checkout/elite /checkout/full-fluency /w /partners/submitted`. The 404 page is the light shell too.

**Light theme, own focused layout (no site header/footer by design):** `/checkout/asas /checkout/tamayuz /checkout/private /checkout/intensive` (`LIGHT_THEME_ONLY_PREFIXES`; payment JSX has 0 changed lines, CSS tokens only).

**Static guide generator (`theme: light`, 81 files in `content/guide` + `content/emails`):** `/business /prices /adults /riyadh /academy /english-course-online /press /en/press /ai /en/about /guide/` (hub) and every `/guide/*` page (53), `/emails` + 16 `/emails/*`.

**Static files in `public/`:** `/support/`, `/status` (flat dots), `/mac/` (dome and drop shadows removed). These are standalone pages with their own small chrome.

Production theme survey (2026-12-21): 120 pages have `html.il-html` + #FAF8F4. A further 8 are #FAF8F4 on their own layout: `/`, the four `/checkout/<pkg>`, `/status`, `/support/`, `/mac/`.

## 4. Not converted, and why

| URL | Reason |
|---|---|
| `/elite` (+ `/checkout/elite` summary panel, `/checkout/full-fluency` summary panel) | Deliberate bespoke bottle-green/brass identity for the top tier. It is already flat and sold by direct link only, and the brief says to keep exactly what it shows. theme-color stays #060e1c. |
| `/` | Out of scope: it *is* the reference. Proven pixel-identical after every phase. |
| `/tour/*` | Ali's own area (Pages Function), out of scope. |
| Noindex archives: `/home-dark /home-v1 /join-v1 /classic /v1 /v2 /v4 /v5 /cine /cine2 /journey /ascent /aurora /preview* /start-v1 /level-test-v1 /join-classic /start/form` | Hidden archives, not in any sitemap. Out of scope by the spec. |
| Redirects (`/test /legacy /next /preview-light /step /ielts /packages /join /apply /start /pricing /guide/pricing /guide/english-for-work /journal/preview /invite /join/group* /enroll-b*`, retired articles) | They stay redirects. parity.mjs checks status + Location: unchanged. |
| `/llms.txt`, `/guide/index.md`, `.md` mirrors, sitemap | Text files, not pages. Byte-identical. |
| Legacy components no longer rendered (`_shared/LegalLayout.jsx`, `legalText.jsx`, `components/partners/ApplyForm`, `_shared/CommissionCalculator`, `_shared/FAQList`, dead CSS exports in `scripts/guide/*`) | Left in place on purpose (HANDOFF: do not remove unused legacy files unless told). Only `/il-gallery` was removed, as P1 required. |

## 5. Live-data re-check after the Supabase restore (P11, 2026-12-21)

Supabase came back on 2026-12-21 11:52 UTC. Every item that was "pending restore" was re-checked on production with live
data at 390 and 1440. "Mocked" means the browser answered that one call itself, so nothing was written and nobody was
messaged.

| Item | Verified | Not exercised, and why |
|---|---|---|
| `/checkout/asas`, `tamayuz`, `private`, `intensive` | Live config: 780 / 1,555 / 2,070 / 3,100. The real Moyasar form (live publishable key) mounts in `[data-testid=moyasar-holder]`: 4 inputs navy on white, 16 px, 48 px high; card icons, Apple Pay button, card-save line and navy pay button all legible. Chromium 390 + 1440, WebKit 390. | `start` was mocked, so no lead or checkout row. No card entered, no payment, so the return to `/checkout/welcome` was not exercised. Samsung Pay is not offered by the form. |
| `/elite`, `/checkout/elite`, `/checkout/full-fluency` | Live 9,900 and 27,900; same form, own look intact. | Same as above. |
| `/checkout/welcome` | Opened without an id: right light state. | Server verification of a paid session: needs a real payment. |
| `/level-test` | One full real run to the result: 27 questions, 5 audio clips play, writing accepted, teaser chip inside its card at 390, result, 5 skill bars, plan, share card PNG. Result links (`/prices?src=level_test`, WhatsApp) seen and checked in a second run whose server calls were blocked. | Speaking step skipped. |
| `/executive`, `/waves` | `/executive` form (7 fields) loads; `/waves` shows live seat counts. | Submit: it would create a lead. |
| `/meeting` | Form loads; with `meeting_start` mocked the real Moyasar form mounts for 53 SAR (restyled in P11, see below). | Real `meeting_start`, payment and paid-meeting verify. |
| `/join/meeting/:token` | Invalid link live; pay, review and scheduled looks mocked. | Real link: opening one writes a payment row, and there is no test row. Receipt upload. |
| `/partners` | Form loads; `/partners/submitted` renders. | Submit: it would create an application. |
| `/i/:code` | A test account's code opened live without counting an open; invalid code live. | - |
| `/m/:token` | Invalid link live; proposed and confirmed looks mocked. | Real link: belongs to a customer. |
| `/careers` | Live jobs; apply form, chat and voice cards through the built-in `?preview=1` mode, which saves nothing. | Real application. |
| `/careers/pledge/:token`, `/careers/invite/:token` | Invalid link live; pending, signed and confirmed looks mocked. | Real links: they belong to applicants, opening an invite can expire it, and there is no test row. |
| `/book`, `/booking`, `/meetings` | Static note, by design: there are no slots to load. | - |

Submit handlers: the diff against `f8bdcbf` is class names and markup only (`PartnerApplyForm.jsx` is a new file with the same
endpoint, headers, fields and redirect). All 11 edge functions these pages call are deployed and ACTIVE.

Visual defects found with live data, all fixed in P11: the Moyasar form on `/meeting` showed the provider's own periwinkle
skin with near-invisible placeholders; Arabic values in the bank-transfer panel sat away from their labels; the order bar on
`/checkout/full-fluency` broke its label onto two lines at 390; `/partners` showed its FAQ eyebrow twice.

Seen but not a redesign fault, so not changed: `/waves` shows 12 of 12 seats left for أساس and تميّز, while the checkout for the
same packages says «القروب الجاي باقي فيه 3 مقاعد». The two numbers come from different live sources (`sprint-public` and
the `scarcity` block of the `site-checkout` config).

Self-check and parity on production after the fixes: self-check 134 pages, 3,364 checks at 390 and 1440, 0 FAIL; parity 130 URLs, 0 FAILED, 112 clean, 18 known "moved to header/footer" warnings.

## 6. P10 fixes

| Issue (source) | Fix | Verified |
|---|---|---|
| Mobile hero eyebrow "clipped under the sticky header" (P3/P5/P8 reviews) | Root cause: `html.il-html{scroll-behavior:smooth}` made shot.mjs viewport shots land mid-scroll, so the page was never really clipped at scrollY 0. Fixed the tool (instant scroll) and added one shared top offset, `--il-top-air: clamp(10px,1.4vw,20px)` on `.il-main`, so every hero has the same air. | Header→first text gap 39–49 px at 320/390 on /business, /private, /work-english, /journal; 29 px on /careers (chip row) |
| `/il-gallery` (P1) | Route, `Gallery.jsx`, CLIENT_ONLY_ROUTES entry, `_headers` block and LIGHT_ROUTES entry removed | 404 on production |
| Header at 320 px: «اشترك الحين» wrapped | `white-space: nowrap`; below 360 px the menu summary becomes a 44 px icon button (label kept for screen readers) | preview shots |
| `/journal` mega-title glyphs cut at small widths; plate ~664 px tall at 1440 | Masthead padding/line-height; plate 2:1, max 54vh / 520 px on desktop | dev + preview |
| Teaser chip over the blurred level (P7) | In-flow first row of the card | CSS only; seeded run pending Supabase |
| `/stories` CTA padding | Checked at 390/1440: correct, no change | shots |
| `/partners/submitted` first paint was the dark shell (theme #060e1c), found by the new self-check | Added to `LIGHT_SHELL_ROUTES` | theme #FAF8F4 on production |
| `/meeting` facts box at 390: border invisible, square rows over round corners | `--il-line-2` border + `overflow:hidden` | dev |
| `/careers` 1440: «English» chip alone over the grid, hero copy off-centre (P9) | Desktop top bar compacted, hero aligned centre | dev |
| `/work-english` 1440: 11 cards left a hole in the last row (critique) | Fixed column counts per width; the last card spans the remainder | preview shot |
| `/business` 390: stacked report table labels flipped to the left (critique) | `td[dir=auto]` forced RTL inside stacked tables on phones | preview shot |
| Stale "ja-* classes" comment in MeetingCheckout (P8) | Comment corrected | n/a |

## 7. Independent design critique (premium-ui-critic, P10)

Pages: /business, /private, /prices, /adults, /about, /stories, /level-test, a guide article, /work-english, /careers, /checkout/asas, 390 + 1440.
Scores (out of 10): business 6.5, private 7.5, prices 6, adults 6, about 5.5, stories 6.5, level-test 7.5, guide/work-english 6.5, careers 6.5, checkout 5.5.
Each claim was checked against the rendered page before acting:

- **Fixed (real):** the /business stacked-table direction, the /work-english grid hole, and the /careers desktop hero.
- **Rejected (not true on the page):** "/about split leaves a gap" (it is a normal 4/8 split); "faint card text" (already ink-2, AA); "/business learn grid 3+2 is unbalanced" (a deliberate bento).
- **Explained, not a design bug:** /checkout/asas imbalance. Supabase is paused, so the payment-paused fallback shows where the Moyasar form normally fills the column.
- **Left as is (taste, or would need copy changes, which are frozen):** plan cards narrower than the /business table (a shared design-system width with /prices), the /prices hero panel centring, the /stories H1 and CTA size, the /level-test centred CTA, the footer column count, and the FAQ type size.

## 8. Self-check results

Tool: `node tools/inner-light/selfcheck.mjs <baseUrl> [--widths 390,1440] [--home-ref <url>] [--only /a,/b] [--no-render]`
(raw HTML pass + Playwright render pass with analytics hosts blocked + homepage pixel pass). Writes `selfcheck.json`, exits 1 on any FAIL.
Parity: `node tools/inner-light/parity.mjs compare docs/inner-light/baseline <baseUrl> --quiet`.

Run on 2026-12-21. Preview = my P10 deployment `0e325d58` (commit 3ef79b3), 390 px. Production = fluentia.academy after deploy `8f535459` (main 9035caf), 390 + 1440 px.
134 URLs: the 130 baseline URLs (incl. `/checkout/*`, `/status`, `/support/`, `/elite`, text files) + `/partners/submitted` + `/mac/`.

| Check | Preview (390) | Production (390 + 1440) |
|---|---|---|
| HTTP 200 | 132 pass | 132 pass |
| theme-color #FAF8F4 in raw HTML (all except `/elite`, text files) | 129 pass | 129 pass |
| `html.il-html` (all except `/`, `/checkout/<pkg>`, `/status`, `/support/`, `/mac/`) | 120 pass | 120 pass |
| `dir=rtl` (`dir=ltr` for `/en/*`) | 127 + 3 pass | 127 + 3 pass |
| wa.me keeps +966 55 866 9974 | 126 pass | 126 pass |
| FAQPage answers present in raw HTML | 102 pass | 102 pass |
| baseline `?src=` links kept | 99 pass | 99 pass |
| checkout links resolve (200) | 6 pass | 6 pass |
| rendered ground #FAF8F4 | 129 pass | 258 pass |
| homepage header + footer present (il pages) | 120 pass | 240 pass |
| own-layout pages: header/footer as designed | 7 pass | 14 pass |
| no gradient (computed styles, every element) | 129 pass | 258 pass |
| no glow / blurred shadow / text-shadow | 129 pass | 258 pass |
| no `filter: blur` / `backdrop-filter` | 129 pass | 258 pass |
| no serif font on h1–h6 | 130 pass | 260 pass |
| no horizontal scroll | 130 pass | 260 pass |
| wa.me number in the rendered DOM | 128 pass | 256 pass |
| `?src=` links in the rendered DOM | 99 pass | 198 pass |
| `/` pixel-identical (`?h=a`, reduced motion, full page) | 0 px at 390 and 1440 vs pre-P10 production | 0 px at 390 and 1440 vs pre-P10 production deploy `885110f8` |
| **Total** | **2,106 checks, 0 FAIL** | **3,366 checks, 0 FAIL** |
| Parity vs 2026-12-20 baseline (130 URLs) | 0 FAILED, 112 clean, 18 warnings | 0 FAILED, 112 clean, 18 warnings |

The 18 parity warnings are all "moved to header/footer": policy links, payment marks and the entity line that the old pages
had in-page and that now sit in the shared footer. Nothing was removed.
The live-data steps (section 5) are printed by the tool and not counted; P11 re-checked them by hand.

## 9. Live links

- Production: https://fluentia.academy
- Bespoke: https://fluentia.academy/business · https://fluentia.academy/prices · https://fluentia.academy/private · https://fluentia.academy/adults · https://fluentia.academy/about · https://fluentia.academy/stories · https://fluentia.academy/level-test
- Sweeps: https://fluentia.academy/work-english · https://fluentia.academy/journal · https://fluentia.academy/articles · https://fluentia.academy/verbs · https://fluentia.academy/meeting · https://fluentia.academy/executive · https://fluentia.academy/partners · https://fluentia.academy/waves · https://fluentia.academy/careers · https://fluentia.academy/en/careers · https://fluentia.academy/terms · https://fluentia.academy/privacy · https://fluentia.academy/checkout/asas · https://fluentia.academy/guide/how-it-works · https://fluentia.academy/emails · https://fluentia.academy/support/ · https://fluentia.academy/status
- P10 preview deployment: https://0e325d58.fluentia-site.pages.dev (commit 3ef79b3); production deploy https://8f535459.fluentia-site.pages.dev (9035caf)
- Screenshots (not in git): `~/worktrees/_inner-light-shots/` (`p10-critique`, `p10-preview`, `selfcheck-preview`, `selfcheck-prod`)

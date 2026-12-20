# ROUTES — every public URL, its source, system, layout, theme, owner

Written in P0 (2026-12-20). Source of truth for URL set: production sitemaps + `src/App.jsx` + `public/` +
`scripts/cloudflare-routing.mjs`. The 130 indexable/served URLs are snapshotted in `baseline/` (see `tools/inner-light/parity.mjs`).
"Theme" = the `theme-color` meta served in production plus the computed background from `shot.mjs` (`~/worktrees/_inner-light-shots/before/report.json`).

Systems: **G** = static guide generator (`scripts/build-guide.mjs` + `scripts/guide/guide.css`, theme-color `#0a1020`, dark navy `--ground:#0a1020`).
**R** = React route, prerendered by `scripts/prerender-meta.mjs` from `PAGE_SEO` in `src/content/seo.js` (theme-color `#060e1c`).
**S** = static file in `public/`. **L** = already the light homepage system. Only `/` is light today
(`LIGHT_THEME_ROUTES = new Set(["/"])`, `LIGHT_THEME_COLOR = "#FAF8F4"`, `scripts/prerender-meta.mjs:332-333`).

## 1. Light already

| URL | Source | Sys | Layout | Theme | Phase |
|---|---|---|---|---|---|
| `/` | `src/pages/preview-light/PreviewLight.jsx` → `NextLanding` (`seoPath="/" dawn themeClass="theme-light"`) | R/L | next `Header` + `V1Footer` (inside `Closing.jsx` Footer) | `#FAF8F4` | none: must stay byte-identical (P1 proves it) |

## 2. Static guide generator (G) — all dark `#0a1020`, 82 URLs

Generator: `scripts/build-guide.mjs` (`renderPage`, line ~627; `<header class="top wrap">` / `<article class="doc">` / `<footer class="foot wrap">`),
CSS `scripts/guide/guide.css` (dark `:root`). Content `content/guide/*.md`, `content/emails/*.md`.

| URL(s) | Source | Phase |
|---|---|---|
| `/guide/` + every `/guide/<slug>` (55 URLs in `sitemap-guide.xml`, incl. `/guide/faq`, `/guide/how-it-works`, `/guide/ielts`, `/guide/fluentia-vs-*`, `/guide/english-*`) | `content/guide/*.md` | P2 |
| `/en/about` | `content/guide/` (en) | P2 |
| `/emails`, `/emails/<16 slugs>` | `content/emails/*.md`, `scripts/guide/emails.mjs` | P2 |
| `/academy`, `/english-course-online`, `/riyadh` | guide pages, kind `page` | P2 |
| `/adults` | guide page, becomes a landing page (spec 3g) | P2 |
| `/press`, `/en/press`, `/ai` | guide pages (`press` has `body.press`) | P2 |
| `/business` | guide page today → bespoke | P3 |
| `/prices` | guide page with `{{packages}}` (`scripts/guide/packages-html.mjs`) → bespoke | P4 |
| `/guide/index.md`, `/llms.txt` | non-HTML (hash-checked, must not change) | none |

Not in the handoff table but in G: `/riyadh`, `/academy`, `/english-course-online`, `/press`, `/en/press`, `/ai`, `/en/about`, `/emails*` are all covered by P2's "(all `/guide/*`, city, `/emails*`, press, ai, en pages)". OK.

## 3. React routes (R) — all dark `#060e1c` unless noted

| URL | Source file (component) | Layout | Note | Phase |
|---|---|---|---|---|
| `/private` | `src/pages/private/PrivatePage.jsx` | `V1Header`, `private.css`+`join.css`, `V1FAQ/V1FinalCTA/V1Footer` | 59 gradients, 83 glows measured | P5 |
| `/about` | `AboutPage` | `LegalLayout` + `SiteHeader` (`sh-bar`); H1 uses inline Playfair serif | serif heading flagged | P6 |
| `/stories` | `StoriesPage` | next `Header` + `NEXT_CSS` + `STORIES_CSS` + `V1Footer` | shares next.css with `/` | P6 |
| `/level-test` | `LevelTestV2` (`LEVEL_TEST_VERSION="v2"`) | `lt2.css`, `lt2-bar`, `lt2-foot` | visual layer only, run the test live | P7 |
| `/work-english`, `/work-english/<11 slugs>` | `WorkEnglishHub`, `WorkEnglishPage` | own CSS + `LegalFooter` | theme `#060e1c`, fallback `#0a0e1a` | P8 |
| `/articles`, `/articles/<slug>` (2 Arabic slugs) | `ArticlesIndex`, `ArticlePage` | `SiteHeader` + `LegalFooter` | | P8 |
| `/journal`, `/journal/<6 slugs>` | `src/pages/journal/shell.jsx`, `gallery.css` | own | `/journal` fallback `#f4f4f4` but served theme `#060e1c`, article fallback `#0b0b0c`: check computed theme | P8 |
| `/verbs` | `VerbsPage` | own CSS + `LegalFooter` | | P8 |
| `/meeting` | `MeetingExplainer` | `LegalFooter` + `apply.css` | | P8 |
| `/executive`, `/waves` | `ExecutivePage`, `WavesPage` | `SprintShell` | | P8 |
| `/partners`, `/partners/terms`, `/partners/submitted` (noindex) | `PartnersLanding`, `PartnersTerms`, `PartnersSubmitted` | `LegalFooter` + own CSS | | P8 |
| `/careers`, `/en/careers` | `CareersPage` | `careers.css` | dark (`#060914` fallback) | P9 |
| `/privacy`, `/terms`, `/subscription-policy`, `/complaints` | `PrivacyPolicy`, `TermsOfService`, `SubscriptionPolicy`, `ComplaintsPolicy` | `LegalLayout` | | P9 |
| `/elite` | `ElitePage` (`elite.css`, fallback `#0d1f1a` dark green) | own | **not named in the handoff table as a bespoke page, but P9 lists it.** Direct-link only, hidden from packages | P9 |
| `/checkout/asas|tamayuz|private|intensive` (`/checkout/:pkg`) | `CheckoutPage` | `CoHeader` + `co.css`/`checkout.css`/`apply.css` | payment logic untouched | P9 |
| `/checkout/welcome` | `WelcomePage` | same | | P9 |
| `*` (404) | `NotFound` served from `404.html` | `SiteHeader` + `LegalFooter` | status 404 | P9 |
| `/w` | `WhatsAppRedirect` (redirect page) | none | fallback `#0a1225`, no content | P9 |
| `/i/:code` | `InvitePage` (fallback `#0b1024`) | own | client-only, param | P9 |

## 4. Own-light pages (careers.css `#fbf6ee`), client-only, noindex, token/param

These are already light, but with a *different* light (warm `#fbf6ee`), so P9 must re-skin them to the homepage tokens:
`/m/:token` (MeetingConfirmPage), `/book`, `/book/:rest`, `/booking`, `/booking/:rest`, `/meeting/:rest`, `/meetings`,
`/interview`, `/interview/:rest`, `/schedule`, `/schedule/:rest`, `/appointment` (all RequestReceivedPage),
`/careers/pledge/:token`, `/en/careers/pledge/:token`, `/careers/invite/:token`, `/en/careers/invite/:token`.
`/join/meeting/:token` (MeetingPayRoute, own pay layout) is client-only too. All rewrite to `/app-shell` (`CLIENT_ONLY_PARAM_ROUTES`).

## 5. Static files in `public/` (S) — NOT covered by React or the generator

| URL | File | Theme | Phase |
|---|---|---|---|
| `/support/` | `public/support/index.html` | `#0a1020` dark | P9 (named: "static pages in `public/` such as support") |
| `/status` | `public/status.html` (`/status.html` → 308 `/status`) | `#0a0e1a` dark, white card background in CSS | P9 |
| `/mac/` | `public/mac/index.html` (noindex download page) | `#0a1020`, blues | **MISSED by the handoff table → assign to P9** |
| `/stories/malak` | `public/stories/malak/` | check | P9 (not in sitemap) |
| `/tour/*` | Pages Function `functions/tour/[[path]].js` + `public/tour/{expressions,grammar,library,unit}` | owned by Ali, separate | **out of scope**, listed in CLAUDE.md as Ali's; do not touch |
| `/preview/*`, `/next/*` static trees | `public/preview/{b,choose,shots}` | archives, noindex | out of scope |
| `/packages/*.pdf`, `/og/*`, `/brand/*`, `/fonts/*`, `/images/*`, `/home/*`, `/worlds/*`, `/audio/*`, `/media/*`, `/data/*` | assets | n/a | OG images stay as they are (flat rule) |

## 6. Redirects (stay redirects, must not change; parity.mjs checks status + Location)

`/test→/level-test` 308, `/legacy→/` 308, `/next→/` 301, `/preview-light→/` 301, `/step→/guide/step`, `/ielts→/guide/ielts`,
`/packages→/#packages`, `/join /apply /start→/#packages`, `/pricing→/prices`, `/guide/pricing→/prices`,
`/guide/english-for-work→/guide/english-for-employees`, `/journal/preview→/journal`, `/invite`/`/join/group*`/`/enroll-b*` → app host, `RETIRED_ARTICLES`.
Defined in `scripts/cloudflare-routing.mjs`. Adding a route fails the build until classified there (README "Routing").

## 7. Noindex archives (dark, not in any sitemap, out of scope)

`/home-dark /home-v1 /join-v1 /classic /v1 /v2 /v4 /v5 /cine /cine2 /journey /ascent /aurora /preview /preview/{directions,a,b,c} /start-v1 /level-test-v1 /join-classic /start/form`.
`/ascent` is light-ish (`#dfe8f1`) and `/preview/b` is `#f6f1e7`: both archives, hidden, left alone.

## 8. Findings that contradict or extend the handoff

1. **`/mac/` (public/mac/index.html)** is a dark static page the handoff table does not name: add to P9.
2. **`/status`** theme-color is `#0a0e1a`, a third dark value (neither `#0a1020` nor `#060e1c`); `/articles*`, `/work-english*` are `#060e1c` in prod despite `#0a0e1a` React fallbacks.
3. **`/careers/*`, `/m/:token`, booking pages are already light** (`#fbf6ee`), so P9 is a re-skin to the homepage palette, not dark→light.
4. **`/journal*`**: fallback colours are light/near-black but the served `theme-color` is `#060e1c`; P8 must read the computed theme in the browser.
5. Waitlist routes `/join /apply /start` are `WAITLIST_LIVE`-gated: currently redirect to `/#packages`.
6. Preview deploys: see HANDOFF "P0 notes". `*.pages.dev` was unreachable from this Mac (TLS timeout), so `parity.mjs compare` against the preview could not be run here.

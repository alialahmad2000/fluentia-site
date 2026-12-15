# VERIFY-FINAL — production https://fluentia.academy (2026-12-15, Phase 5)

Final state = main `a4c9931` (Phase 5 fixes). Raw outputs and the scripts that produced them: `docs/homepage-swap/verify-final/`
(Playwright from fluentia-lms node_modules + system Chrome, own headless instances, run sequentially).

## Phase 5 fixes shipped first (each proven on production)
| Fix | Change | Production proof |
|---|---|---|
| /meeting wording | «رسوم تأكيد الجدية» -> «رسوم اللقاء المبدئي» (MeetingExplainer, MeetingCheckout, paidMeeting.js, /meeting SEO description). 53 SAR unchanged | live `/meeting`: 0 x «رسوم تأكيد الجدية», 3 x «رسوم اللقاء المبدئي» |
| /private VIP | removed «VIP» from the hero badge and the two comparison badges | live `/private`: 0 x VIP |
| /en/about | "The apps contain no payments." -> "Payments are made only on the secure checkout pages of the website, never inside lessons." | live HTML has the new sentence |
| GA4 early-tap hold | `src/lib/track.js` `prepareHold`: one shared hold for GA4 (`event_callback` after pulling gtag.js in at once via `window.__loadGtagNow`) and TikTok (SDK flush +450 ms), cap 2.2 s, consent rules unchanged. Root cause found while proving it: `wait_for_update: 500` made GA send the hit ~500 ms AFTER its callback, so index.html now sends an identical `consent update` right after the default (default is final until the banner changes it) | live HTML has `__loadGtagNow` + the update; `track-DABsQ67N.js` has `__loadGtagNow` |
| WhatsApp early tap (found by the new test) | `scripts/prerender-meta.mjs` loader: held WhatsApp tap waited only 2 s for hydration to fill `href="#"` (2/10 tracked) and a tap after the bundle ran but before hydration opened a blank popup and lost the event. Now waits up to 10 s and also holds a tap on a still-`#` link | live HTML has `n++<200` and `__fxr`; 10/10 below |

## Results
| # | Check | Method | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|
| 1a | Screenshots `/?h=a` 390x844 | Playwright, reduced motion, 5 s after load | identical to local after/ | 0 differing px of 329,160 | PASS | after/prod-390-a.png |
| 1b | `/?h=b` 390x844 | same | identical | 0 differing px | PASS | after/prod-390-b.png |
| 1c | `/?h=a` 1440x900 | same | identical | 0 differing px of 1,296,000 | PASS | after/prod-1440-a.png |
| 1d | `/?h=b` 1440x900 | same | identical | 0 differing px | PASS | after/prod-1440-b.png |
| 2a | `/home-dark` renders old page | headers + Playwright | 200, old dark page | 200, old dark hero (Phase 3 check, unchanged) | PASS | verify-final/curl.out |
| 2b | `/home-dark` noindex | curl -I + HTML | header + meta | `x-robots-tag: noindex, nofollow`; 1 meta noindex | PASS | curl.out |
| 2c | `/home-dark` zero tracking | Playwright request capture, consent granted, scroll, 9 s, 4 loads (with and without `?h=b&utm_source=tiktok`) | 0 GA/TikTok/OpenAI/doubleclick requests | 0 (the single "hit" in track.out is the page URL itself containing `tiktok`; dk re-run lists only that URL) | PASS | track.out |
| 3a | `/preview-light` | curl -I | 301 `/` | 301 `/` | PASS | curl.out |
| 3b | `/preview-light?h=b&utm_source=tiktok` | curl -I | query kept | 301 `/?h=b&utm_source=tiktok` | PASS | curl.out |
| 3c | `/join` `/apply` `/start` + `?utm_source=tt&ttclid=abc` | curl -I | -> `/?…#packages` | all 301 `/?utm_source=tt&ttclid=abc#packages` | PASS | curl.out |
| 3d | `/next`, `/next?utm_source=x` | curl -I | -> `/` (+query) | 301 `/`, 301 `/?utm_source=x` | PASS | curl.out |
| 3e | `/packages`, `/packages?utm_source=tt&ttclid=abc` | curl -I | `/#packages` (+query) | 301 `/#packages`, `/?utm_source=tt&ttclid=abc#packages` | PASS | curl.out |
| 4 | Rendered-text sweep of `/` + all 96 sitemap URLs: «قائمة الانتظار», «تطبيق الآيفون», «رسوم تأكيد الجدية», «VIP», Telegram | Playwright innerText (details opened, 3 tries/page) | 0 | 0 on all 96 pages, 0 load errors | PASS | sweep.json |
| 4b | App claims (iPhone/iPad/App Store/Google Play/«تطبيق طلاقة»/«تطبيقنا»/native apps/Mac/macOS/«The apps») | same | 0 outside known exception | only `/privacy` (§13 native apps, no session recording) and `/terms` (§12 «تطبيقات طلاقة») = Ali's known exception; `/en/about` hit is gone | PASS (exception listed) | sweep.json |
| 5a | GA4 on load, consent granted, A and B | request capture | page_view + `hero_variant` | A: page_view 1, hero_variant=a on page_view; B: hero_variant=b | PASS | track.out |
| 5b | TikTok on load, consent granted, A and B | same | ViewContent etc. with `hero_variant` | LandingPageView, Pageview, ViewContent; ViewContent carries hero_variant (both variants) | PASS | track.out |
| 5c | No consent | same | same as before: no TikTok/OpenAI, anonymous GA ping only | 1 GA page_view ping, 0 TikTok, 0 OpenAI | PASS | track.out |
| 5d | Early-tap (~200 ms after DOMContentLoaded, fresh context, consent granted, synthetic click, 10 runs alternating `?h=a`/`b`) GA4 `cta_click` / TikTok `ClickButton`, both with `hero_variant` | `early.mjs` | 10/10 each | final_level_test, meeting_info, hero_level_test, buy_asas, buy_tamayuz, buy_private, buy_intensive*, pricing_private_fardi, pricing_private_intensive, hero_see_packages*, nav_subscribe, steps_packages, final_subscribe: **GA4 10/10 and TikTok 10/10, hero_variant 10/10 on both**, navigating CTAs navigated 10/10. (*first pass 9/10 on one metric = network flake; re-run 10/10 / 10/10) | PASS | early-tap-1.out, early-tap-rerun.out |
| 5e | Early-tap on WhatsApp links (`packages_whatsapp` at 200 ms and at 6 s, footer wa.me at 6 s): GA4 `whatsapp_click` + TikTok `Contact` + `hero_variant` | `wa.mjs` | 10/10 | 10/10 on GA4 and TikTok in all three (before the loader fix: 2/10 at 200 ms) | PASS | whatsapp-early-tap.out |
| 5f | Console errors on `/` (A, B; 390 and 1440; plus tracking runs) | Playwright | 0 | 0 | PASS | ldax.out, track.out |
| 6a | Lighthouse mobile `/` x3 (load 7.0-7.7 at start of each run, gate < 8) | local lighthouse, simulated throttling | median perf >= 85, a11y >= 95, LCP < 2.5 s, CLS < 0.1 | perf 97/97/96 (median 97), a11y 100, LCP 2201/2116/2288 ms (median 2201), CLS 0.000, TBT 0 | PASS | lighthouse-summary.txt |
| 6b | Lighthouse mobile `/?h=b` x3 (load 5.7-6.3) | same | same | perf 97/97/97, a11y 100, LCP 2198/2050/2142 ms (median 2142), CLS 0.000, TBT 0-44 ms | PASS | lighthouse-summary.txt |
| 6c | PSI API once | curl | number or note | HTTP 429 (daily quota exceeded for the keyless project); not obtainable | NOT AVAILABLE (open item) | - |
| 6d | axe-core `/` and `/?h=b`, 390 and 1440 | axe 4.x injected | 0 serious/critical | only `region` (moderate, 2 nodes) in all four | PASS | ldax.out |
| 7a | JSON-LD parse | extract + JSON.parse in the page | all parse | 10 blocks, all parse: EducationalOrganization, Person, WebSite, Course x4, Service, FAQPage, BreadcrumbList; `check-home-jsonld` also passes in the build | PASS | ldax.out |
| 7b | FAQPage == visible FAQ | whitespace-normalised compare | 7 = 7 | 7 JSON-LD questions, 7 visible FAQ controls, 7/7 questions and 7/7 answers found in the page text | PASS | ldax.out |
| 8a | `curl -sI /` | headers + HTML | 200, no noindex | 200; no x-robots-tag; 0 "noindex" in HTML | PASS | curl.out |
| 8b | `curl -sI /home-dark` | headers | noindex | `x-robots-tag: noindex, nofollow` | PASS | curl.out |
| 8c | sitemap + robots | curl | `/` listed; no `/home-dark`, `/preview-light`, `/join`, `/mac/`; robots allows `/` with Sitemap line | 96 URLs in 3 child sitemaps; `/` x1, others 0; `Allow: /`, `Sitemap: https://fluentia.academy/sitemap.xml` | PASS | curl.out |

## Notes / open items
- PSI (Google) still unobtainable (429). Local Lighthouse with load < 8 is the recorded gate: all four thresholds met on both variants.
- Lighthouse is a bot for the A/B script (gets A by design), so the `?h=b` runs may measure A markup; both headlines are in the prerendered HTML so the cost is identical.
- Early-tap tests use a synthetic click (no pointerdown), which is the harsher case: on a real tap `pointerdown` already starts the gtag.js load.
- Tested CTA ids are those present in the served markup. `platform_subscribe` and `student_budget` are not in the prerendered HTML of `/` (they share the same handler, `onCtaClick`).
- Known exception for Ali (unchanged): `/privacy` §13 and `/terms` §12 describe the native apps; `/support` not in the sitemap.

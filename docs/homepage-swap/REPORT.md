# Homepage swap: REPORT (light preview is now `/`)

Date: 2026-12-15. Base `9c66a57` (round 2) -> shipped through `1f783de` (Phase 5), 26 commits, all on `main` and `feat/homepage-swap`.
Evidence: `SEO-BEFORE`, `TRACKING-BEFORE`, `TRACKING-AFTER`, `PERF-BEFORE`, `PERF-PHASE1`, `ROUTES-BEFORE`, `AB-TEST`, `VERIFY-PART1`, `VERIFY-FINAL` (same folder; raw outputs in `verify-final/`, screenshots in `after/`).

## 1. What moved where

| Thing | Before | Now |
|---|---|---|
| Homepage `/` | dark «الفجر» page (`NextLanding dawn`) | light page `src/pages/preview-light/PreviewLight.jsx` (`HOMEPAGE_VERSION = "light"` in `src/App.jsx`) |
| Old dark page | `/` | `src/pages/next/HomeDark.legacy.jsx` at `/home-dark` (noindex meta + `X-Robots-Tag`, not in sitemap, not linked, tracking suppressed) |
| `/preview-light` | noindex preview | 301 to `/` (query kept, e.g. `?h=b&utm_source=tiktok`) |
| `/next` | 301 to `/` | unchanged (query kept) |
| Waitlist `/join`, `/apply`, `/start` | `JoinApply` page | 301 to `/#packages` (query kept); code in `src/pages/apply/JoinApply.legacy.jsx`, flag `WAITLIST_LIVE=false` in `App.jsx` |
| `/packages` | dead `#fx-lanes` anchor | 301 to `/#packages` |
| `#packages` anchor | did not exist | `src/components/PackagesAnchor.jsx` on `/` (`#fx-pricing` unchanged) |
| `/join` and `/mac/` | in sitemap | removed from `public/sitemap.xml` |
| Seat numbers | hardcoded in `PreviewPackages.jsx` | `src/content/seats.js` |
| Redirect rules | | `scripts/cloudflare-routing.mjs` `REDIRECTS` (`public/_redirects` is generated at build; `vercel.json` via `npm run sync:rewrites`) |
| Deferred entry bundle | none | `DEFER_MAIN_ROUTES = {"/"}` in `scripts/prerender-meta.mjs` (bundle starts on load / first touch / 8 s; taps held and replayed) |

Untouched on purpose: `/home-v1`, `/classic` and other frozen archives, `/start/form`, `/join/group*`, `/join/meeting/*`, الجوهرة testimonial (keeps «١٠»).

## 2. SEO before / after (`/`)

| Item | Before | After |
|---|---|---|
| title / description / OG / Twitter / OG image | as in SEO-BEFORE | unchanged (they had no waitlist/app text) |
| robots meta / header | `index, follow`, no X-Robots-Tag | same (curl 2026-12-15: 200, no noindex) |
| canonical | `https://fluentia.academy/` | same |
| `theme-color` | `#060e1c` (dark) | `#FAF8F4` on `/` only (`LIGHT_THEME_ROUTES`); `/home-dark` stays dark |
| H1 | 1 | 1 (variant A is the `<h1>`, B is `role=heading aria-level=1`, so crawlers see exactly one) |
| JSON-LD | 11 blocks, incl. `MobileApplication`, App Store in `sameAs`, old names | 10 blocks, all valid: Organization (no App Store link), Person, WebSite, Course x4 (names «أساس», «تميّز», «الفردي العادي», «الفردي المكثّف»; 780 / 1,555 / 2,070 / 3,100), Service+OfferCatalog, FAQPage, BreadcrumbList. `MobileApplication` removed |
| FAQPage | 6 Q&A (old HOME_FAQ, incl. «رسوم تأكيد الجدية») | 7 Q&A mirroring the visible FAQ (incl. «كم مدة الحصة؟»), generated from `src/content/homeFaq.js`; visible accordion uses the same file |
| JSON-LD guard | org.mjs drift check only | plus `scripts/check-home-jsonld.mjs` at the end of `npm run build` (parse, shape, @id refs, FAQ mirror, prices, stale phrases, 1 h1, canonical) |
| sitemap | 48 entries incl. `/join`, `/mac/` | `/` present; `/preview-light`, `/home-dark`, `/join`, `/mac/` absent (96 URLs in 3 child sitemaps) |
| robots.txt | allow `/`, Sitemap line | unchanged (`/home-dark` deliberately not disallowed so its noindex can be read) |
| llms.txt | app lines (iPhone, Mac, «وتطبيقها»), refund wording | app lines rewritten («المنصّة تشتغل من الجوال والكمبيوتر»), refund wording removed, new package names/prices |

## 3. Tracking before / after (event by event)

Consent banner, IDs (GA4 `G-19G2SJ1WYL`, Ads `AW-9314838750`, TikTok `D79DFR3C77UA3HU6E70G`, OpenAI) and consent rules are unchanged. The `[preview]` suppression guard now matches `^/home-dark` (and `/preview*`) instead of `/preview-light`.

| Event | Platform | Before on old `/` | After on new `/` |
|---|---|---|---|
| `page_view` | GA4 | yes | same, now with `hero_variant` |
| `config page_path` (SPA nav) | GA4 | yes | same |
| `ViewContent` (+ `page`) | TikTok | yes | same, + `hero_variant` |
| `page_viewed` | OpenAI | yes | same |
| `whatsapp_click` (`cta_id`, `page_path`, `link_text`, `source`, `medium`, `campaign`) | GA4 | yes | same, + `hero_variant` |
| `Contact` (`fluentia_wa_<cta>`) | TikTok | yes | same, + `hero_variant` |
| `lead_created` on wa.me | OpenAI | yes | same |
| CTA clicks (hero «شوف الباقات», `buy_*`, «اختبر مستواك», meeting, final CTA...) | all | **none** (plain links) | **NEW** `cta_click` (GA4: `cta_id`, `cta_text`, `destination`, `page_path`, `source`, `medium`, `campaign`, `hero_variant`) + TikTok `ClickButton` (`content_id fluentia_cta_<id>`, `hero_variant`). IDs listed in TRACKING-AFTER |
| `hero_variant` `"a"|"b"` | GA4 + TikTok | n/a | **NEW**: GA4 user property + config param (so `page_view` carries it) + every `track()` event; every TikTok event |
| Early-tap hold | n/a | n/a | **NEW**: a tap before the deferred bundle runs is held and replayed; navigating CTAs wait (max 2.2 s, consent rules unchanged) until GA4 `event_callback` and the TikTok SDK flush. Production result, tap ~200 ms after DOMContentLoaded: GA4 `cta_click` 10/10, TikTok `ClickButton` 10/10, `hero_variant` 10/10 on 13 CTA ids; WhatsApp `whatsapp_click`+`Contact` 10/10 |
| `pricing_tier_switch` | GA4 | only on non-pay-first tabs | n/a on the light page (no tier tabs) |
| `InitiateCheckout`, `CompletePayment`, lead events | | on `/checkout/*`, `/w`, forms | unchanged (not on `/`) |
| UTM / click-id capture | | `captureAttribution()` after bundle | same, plus an inline `flu_attr_raw` stash at parse time so a 1 s bounce keeps UTM/ttclid (verified) |
| `/home-dark` | | n/a | zero GA/TikTok/OpenAI requests (verified, 4 loads) |

Side fixes found while proving this: `index.html` now sends an identical `consent update` right after the default (`wait_for_update: 500` had delayed the GA hit past the callback); the WhatsApp hold waits up to 10 s for hydration and also holds taps on a still-`#` href (was 2/10, now 10/10).

## 4. Performance before / after

| Stage | Perf | LCP | CLS | Notes |
|---|---|---|---|---|
| Phase 0 baseline, old dark `/` (median of 3, load 7-16, noisy) | 59 | 4.36 s | 0.001 | TBT 463 ms; 0.97 MB, JS 343 KB |
| Phase 0 baseline, `/preview-light` | 74 | 3.12 s | 0.009 (one 0.16) | TBT 179 ms; 1.05 MB, JS 358 KB, images 239 KB |
| Phase 1 cause of 87 -> 75 | | | | (1) hero sub-line became the LCP element and faded from `opacity:0` (`dh-in` now starts at .01); (2) three `<video poster>` images (172 KB) fetched at page start (now lazy `<img>`). Local interleaved A/B: round 2 = 72 / 7.7 s, shipped = 96 / 1.9 s |
| Phase 1 production | 94-96 | 2.45-2.68 s (median 2.60) | 0.017 | a11y 100; LCP target missed by 0.1 s |
| Phase 1b production (5-run median) | 95 | 2.42 s | 0.017 | hero avif preload + deferred entry bundle. Marginal; single runs 2.54-2.58 s still seen (FCP moves with network) |
| **Final, production `/` (Phase 5, load < 8, median of 3)** | **97** | **2.20 s** | **0** | a11y 100, TBT 0 |
| Final, production `/?h=b` | 97 | 2.14 s | 0 | a11y 100 (see caveat) |

Notes:
- **PSI API returned HTTP 429 (daily quota) all day**, on every attempt (09:50, 10:44, 11:01 and again in Phase 5); no Google-side number exists. Local Lighthouse (mobile, simulated slow-4G / 4x CPU) on production with load < 8 is the recorded gate. Runs taken at load 90-500 were discarded as invalid.
- **Lighthouse is treated as a bot by the A/B script, so it always gets variant A**: the `?h=b` runs may measure A. Both headlines are in the prerendered HTML, so the cost is the same either way.
- axe-core: 0 serious/critical on `/` and `/?h=b` at 390 and 1440 (only a moderate `region`). Console errors: 0. Screenshots of production vs local: 0 differing pixels (390x844 and 1440x900, A and B), and the pre-swap `/preview-light` vs new `/` were pixel-identical.

## 5. A/B test: setup, reading, pinning

- A = «تكلم إنجليزي بثقة في اجتماعاتك وشغلك» (default, crawlers, no-JS). B = «انجلش يبيض وجهك».
- 50/50, sticky in `localStorage.flu_hero_variant` (try/catch), decided in an inline head script before first paint (`<html data-hero="a|b">`); both headlines are in the markup and CSS shows one, so no flicker, no CLS. `?h=a` / `?h=b` force and persist. Bots/Lighthouse/no-JS get A and are not stored.
- **Where Ali reads it in GA4** (one-time setup, not backfilled, ~24 h to appear): Admin -> Data display -> Custom definitions -> create two custom dimensions: `Hero variant` (scope Event, parameter `hero_variant`) and `Hero variant (user)` (scope User, user property `hero_variant`). Then Reports -> Engagement -> Events with secondary dimension `Hero variant` to compare `page_view`, `cta_click`, `whatsapp_click`, `generate_lead`; or Explore -> Free form, rows = `Hero variant`, values = Sessions/Users + those event counts + Key events. Compare rates (event count / page_view) only when each variant has several hundred sessions. TikTok events carry `hero_variant` as a property (Events Manager event details).
- **Pin a winner**: `src/content/heroTest.js`, `export const HERO_TEST = "ab"` -> `"a"` or `"b"`, push to `main`. Everyone then sees that headline (old assignments and `?h=` ignored); events keep carrying `hero_variant`.

## 6. Change seat numbers

Edit `src/content/seats.js` (`SEATS = { fardi: 2, fardi_intensive: 1, tamayuz: 3, asas: 4 }`), push to `main`; Cloudflare builds and deploys. `1` -> «باقي مقعد واحد هالشهر», `2` -> «باقي مقعدين هالشهر», 3-10 -> «باقي N مقاعد هالشهر» (group cards: «القروب الجاي باقي فيه …»). **`0` (or a missing key) hides that seat line.**

## 7. Waitlist / app / VIP / fee-name mentions removed or reworded

| Mention | Where | Change |
|---|---|---|
| «قائمة الانتظار» (waitlist) | DawnHero link, `copy.js` CTA_LABEL (now «شوف الباقات»), `lib/booking.js` (all booking links -> `/#packages`), V1Pricing (JOIN_LABEL, WAITLIST_LINE), StoriesProvider, WavesPage (`/waves` texts+buttons), landing-v2 PricingSection, frozen archives via shared CTA_LABEL; routes `/join` `/apply` `/start` | removed / reworded; routes 301 to `/#packages`. Built dist has 0 occurrences; 96-page sweep 0 |
| App claims (App Store `sameAs`, `MobileApplication`, Course text «والتطبيق») | `index.html`, `scripts/guide/org.mjs` (APP_STORE_URL removed) | removed |
| App claims in llms | `scripts/build-guide.mjs` (2 lines rewritten, press asset label «أيقونة طلاقة») | «المنصّة تشتغل من الجوال والكمبيوتر» |
| App claims in pages | `landing-v2/content.js`, `App.jsx` legacy list, StartPage, siteCheckout, AboutPage, JoinHome (2), `cinema-preview/copy.js`, ~25 `content/guide/*.md` (about, ai, faq, business, pricing, group-vs-private, how-to-choose, fluentia-vs-*, is-fluentia-legit, en-about, en-press ...) | reworded to platform / phone-or-computer |
| `/en/about` "The apps contain no payments." | Phase 5 | "Payments are made only on the secure checkout pages of the website, never inside lessons." |
| «رسوم تأكيد الجدية» | `/meeting` (MeetingExplainer, MeetingCheckout, `paidMeeting.js`, SEO description), stale FAQPage JSON-LD entry | -> «رسوم اللقاء المبدئي»; **53 SAR unchanged** |
| «VIP» | `/private` hero badge + 2 comparison badges | removed, nothing else changed |
| Refund wording | `llms.txt` (subscription line + policy link text) | removed; «لا ضمان» kept |

## 8. Ali's 4 decisions and how each was applied

| # | Decision | Applied |
|---|---|---|
| 1 | Remove refund wording from llms.txt | Done in `115cd97`; `llms-full.txt` keeps the policy page title (see exceptions) |
| 2 | 53 SAR meeting fee stays; only the phrase «رسوم تأكيد الجدية» goes | FAQ/visible copy keeps 53; `/meeting` reworded in `dfabdd6`; removed from FAQPage JSON-LD |
| 3 | Light `theme-color` on `/` | `#FAF8F4` on `/` only; `/home-dark` stays `#060e1c` |
| 4 | Early taps must not lose events | TikTok hold (`40e2ba7`), then shared GA4+TikTok hold, consent-update fix, WhatsApp loader fix (`dfabdd6`..`a4c9931`): 10/10 on production |

## 9. Kept on purpose (exceptions)

- `/privacy` §13-14, `/terms` §12 describe the native apps and in-app account deletion; `/support` is the App Store Support URL (not in sitemap). Apple review needs them while the iOS app exists. Ali's call if they should go.
- `/mac/` stays live (real download page for existing students) but is unlinked from all marketing/guide pages and out of the sitemap.
- `llms-full.txt` (guide content) still names the refund-policy page title («والاسترداد»): the allowed policy-link exception.
- `WAITLIST_LIVE = false` flag and `JoinApply.legacy.jsx` kept so the waitlist can come back.
- `/complaints` («بلاغ تجاري» app) and competitor-app comparison pages mention apps for unrelated reasons.

## 10. Open items for Ali

1. Create the two GA4 custom dimensions (section 5); without them the test cannot be read.
2. No Google PSI number was obtainable (429 all day); run pagespeed.web.dev once in a browser if he wants one. Local Lighthouse says 97.
3. Decide on `/privacy`, `/terms`, `/support` app text and whether `/mac/` should stay.
4. `platform_subscribe` and `student_budget` CTA ids are not in the prerendered markup of `/`, so they were not tested individually (same handler as the other 13 ids).
5. A synthetic early tap lacks `pointerdown`; real taps start the gtag load earlier, so real-world loss should be lower.
6. Decide the A/B winner after several hundred sessions per variant, then pin it.

## 11. Rollback

**Fast (one line, seconds to deploy):** in `src/App.jsx` change `const HOMEPAGE_VERSION = "light";` to `const HOMEPAGE_VERSION = "dawn";`, push to `main`. `/` renders the dark «الفجر» page again (it keeps the deferred loader and the new CTA tracking, so tracking still works). Also recommended with it:
- `src/content/heroTest.js`: `HERO_TEST = "a"` so events stop carrying a misleading `hero_variant` split (the dark page has no B headline).
- Leave the redirects (`/preview-light` -> `/`, waitlist routes -> `/#packages`) and the sitemap as they are: they are correct for the dark page too. `/home-dark` keeps working either way (same component).
- The JSON-LD in `index.html` (new names, no app claim, 7-question FAQ) is shared by both pages; the FAQ no longer matches the dark page's FAQ visually, which is harmless for the rollback window. `check-home-jsonld` asserts the light FAQ/prices, so if it fails the build under `dawn`, run the build with the light check relaxed or revert the Phase 3 JSON-LD commit (`3590ed4`).
- Do not touch the tracking guard: `/home-dark` suppression only matches `^/home-dark`, and `/` is tracked in both modes.

**Full rollback (also restores waitlist, app claims, old tracking):** `git revert --no-commit <hash>` newest first for the commits below, resolve, build (`npm run build` runs the JSON-LD and routing gates), push to `main`. Then `npm run sync:rewrites`. Phase 1/1b (performance) commits are improvements and can stay.

| Phase | Commits (oldest -> newest) | Reverting it brings back |
|---|---|---|
| 1 perf | `519c488`, `18678cb` | opacity-0 LCP fade, eager posters |
| 2 open items | `37f295e`, `2ad0a7b` | waitlist links/routes, app claims, hardcoded seats |
| 1b LCP | `fa5ca77`, `c6dc6d9`, `212beb7` | hero preload, deferred entry bundle |
| 3 swap | `443cfd4`, `1bb1103`, `3590ed4`, `2d5df3b`, `8bb5117`, `eb7415c` | dark `/`, old JSON-LD, no CTA events (revert `1bb1103` = the swap itself) |
| 4 A/B + decisions | `cb55ff3`, `115cd97`, `f5545fc`, `40e2ba7`, `dc925cd` | no A/B, old llms refund line, dark theme-color |
| 5 fixes | `bde59b9`, `dfabdd6`, `f86138b`, `f9e8483`, `a4c9931`, `1f783de` | `/meeting` fee phrase, `/private` VIP, `/en/about` wording, early-tap holds |
| 0 docs | `027c837` | docs only |

Whole thing in one go: `git revert --no-commit 9c66a57..HEAD` (conflicts possible; review). Pre-swap production state is `9c66a57`.

## 12. Final production re-check (2026-12-15, after Phase 5, origin/main = this branch + docs)

| Check | Result |
|---|---|
| `curl -sI https://fluentia.academy/` | 200, no `x-robots-tag`; 0 "noindex" in the HTML; 1 `<h1>` |
| `curl -sI https://fluentia.academy/home-dark` | 200, `x-robots-tag: noindex, nofollow` |
| `curl -sI "https://fluentia.academy/preview-light?h=b&utm_source=tiktok"` | 301, `location: /?h=b&utm_source=tiktok` (query kept) |
| Live `/` HTML: A/B inline script | present (`flu_hero_variant`, `data-hero="a\|b"`, `data-hero="b"` CSS rule) |
| Live `/` HTML: both headlines | `data-hv="a"` and `data-hv="b"` markup present |
| Earlier today (VERIFY-FINAL, same code) | Lighthouse 97 / 100 / 2.20 s / 0; 96-page sweep clean; early tap 10/10; JSON-LD 10 blocks valid; zero console errors |

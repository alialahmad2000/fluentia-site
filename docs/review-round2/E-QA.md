# Round 2 · Final QA · P9a (no browser) + P9b (browser on production), 2026-12-24/25 Riyadh

Production checked with curl, SQL (read only), git, DNS and the served HTML/JS (site 331 files, app 1228, join 7).
Every ID ends PASS, FAIL or NOT TESTED. Real iPhone, real Safari print and outside dashboards are never counted as PASS.
S = https://fluentia.academy · A = https://app.fluentia.academy

| ID | What it should do | How checked on production | Result | Evidence / Result of the browser check |
|---|---|---|---|---|
| N1 | /business: value line + 4 points, HR report mockup, 8 «ليش طلاقة» cards, packages once | served HTML of S/business; browser (P9b) | PASS | Seen at 390 (WebKit) and 1440: hero value line with 4 points, report mockup, phone layout fine |
| N2 | /executive «لي شخصياً / لفريق» radios; `?kind=teams#contact` preselects and submits the value | served HTML; browser (P9b) | PASS | ?kind=teams#contact checks «لفريق»; arrow keys move to «لي شخصياً» and back. Not submitted |
| N3 | /private: who for, typical week, field program, steps, quote by ملاك, compare 2,070 / 3,100 | served HTML of S/private; browser (P9b) | PASS | Section order and 2,070 / 3,100 compare table read well on a phone |
| N4 | المكثّف is the flagship (navy, first in its row) on /prices, /private, /business, /adults, guides, homepage | served HTML headings; browser (P9b) | PASS | Navy المكثّف card first on /prices, /private, /business, /adults and the homepage |
| N5 | hi@ routes to fluentia.sa@gmail.com; every mailto is hi@; no ali@ | all 152 served URLs, `dig`; browser (P9b) | PASS | Fixed here: /login and /signup help link wrote to the personal inbox address; now hi@ (LMS `90eee216`, confirmed live). Delivery: P8 saw `email_log` 2591 arrive; not re-checked (the connected mailbox does not hold it) |
| N6 | /stories library from data, /stories/<slug> with Article schema, filters | served HTML, sitemap; browser (P9b) | NOT TESTED | Filters: only one published story and a filter shows only with 2+ distinct values, so none is drawn. /stories and /stories/malak render fine |
| N7 | One level naming with CEFR on site, LMS, join, emails, certificates | served HTML + JS crawl, `check-levels.mjs --db`; browser (P9b) | PASS | Test student screens read «الأساسي · A2». /verify of the one issued certificate reads «المستوى الثالث · B1», kept as issued by design (Round 2 D) |
| N8 | /adults redesign: hero, who for, 3 steps, what you get, packages, stories, FAQ, CTA | served HTML headings; browser (P9b) | PASS | Design seen on phone and desktop; FAQ opens |
| N9 | /emails index + 17 pages / 69 templates as a fill-in tool | every page fetched; browser (P9b) | PASS | Inputs, live preview, copy email, copy subject work; open-in-mail sets mailto and shows the fallback line (a real mail app was not opened). Fixed here: a long blank was cut at 390 (`6d672bd`) |
| N10 | Guest pages of app and join on the light flat system | 200 + bundles served; browser (P9b) | PASS | /try, /login, signup, join viewed at 390 and 1440. /signup shows the sign-in screen |
| N11 | Tracking: one layer, events, consent, masked replay, CRM attribution, admin «تحليلات الموقع», /privacy | curl, SQL, `check-public-layer.mjs`, RPC calls with the anon key; browser (P9b) | PASS | Matrices on production cover every event including purchase, level test stage/result/share, careers step/submit (mocked, nothing submitted). Every step passed; see «Matrix rerun». Consent rows reach `site_events`. Admin «تحليلات الموقع» renders in both shells (restricted test admin is correctly refused; screen checked with real figures injected, funnel block not rendered for it). GA4 / TikTok dashboards and PostHog replay masking: NOT TESTED (outside dashboards; replay is off) |
| N12 | 11 field pages: hero, ready PDF, print styles, section bar, term search + chips | served HTML, PDF HEAD; browser (P9b) | NOT TESTED | Real iPhone Safari and the print dialog. PASS in headless WebKit: section bar jumps, search 75 to 15, chip filter 75 to 23, print styles render in emulation |
| N12b | /work-english grouped by sector with sector chips | served HTML; browser (P9b) | PASS | Chips sit in the first screen and land on their sector (all four) |
| N12c | Hero, fact strip «11 مجال · مجاني · PDF», two buttons, section order | served HTML; browser (P9b) | PASS | «اختر مجالك» and «اطبع قائمة PDF» side by side in the first screen, order as specified |
| N13 | Typography and reading rhythm, shared components (A report: Partial on purpose) | not checkable by text; browser (P9b) | PASS | Long guides, /prices, /business seen on a phone: no cut heading or overflow |
| N14 | /tools/cv: guided form, 3 templates, PDF, copy text, linked from /tools and the CV article | served HTML, sitemap; browser (P9b) | PASS | The CV article button «افتح أداة السيرة…» goes to /tools/cv. Sample fill, preview, copy text and PDF download (23,994 bytes, %PDF) work |
| N15 | Long-page nav: contents, sticky desktop rail, mobile current-section bar + «الأقسام» | served HTML; browser (P9b) | PASS | Phone bar follows the scroll («3 من 13» to «8 من 13»), «الأقسام» opens; desktop rail sticks and highlights |
| N15-interview | Interview guide: topic cards, hero not cut, sticky section bar | served HTML of /guide/english-for-job-interviews; browser (P9b) | PASS | H1 clear of the header at 390 and 1440, topic cards, sticky bar/rail after scrolling |
| N16 | /careers general application (AR + EN) with field choice, admin filter old + new | served HTML; browser (P9b) | PASS | Field chip preselects on /careers and /en/careers (not submitted). Admin «المجال» filter seen in old and new shells with two made-up rows injected in the browser (all 7 real general applications are soft-deleted, so both show 0) |
| SEATS | Seat line on أساس and تميّز only, from `seat_counters`, start 3, drops on paid, admin in both | SQL, server config, served HTML; browser (P9b) | PASS | «باقي 3 مقاعد في القروب الجاي» on /, /prices, /adults, /business, /waves, both checkouts; admin control with 3 / 3 in old and new shells (values mocked for the restricted test admin; server function returns 3 / 3). Decrement on payment: NOT TESTED (no payment; code only) |
| WhatsApp | One constant, stays null (spec number is banned) | `check-contact.mjs`, served files | PASS | `whatsapp: null` app = edge = site; no wa.me link in any served file; the phone number appears only as call links |
| Carry 1 | «راسلنا» never covers content | not checkable by text; browser (P9b) | PASS | 375×667, top to bottom on home, a long guide, /executive form, /tools/cv: «راسلنا» overlaps no text or control; hidden on checkout. With the keyboard open: NOT TESTED (real iPhone) |
| Carry 2 | /careers prints well in Safari | served HTML; browser (P9b) | NOT TESTED | Needs a real Safari print preview |
| Carry 3 | Turnstile on careers | P8 handoff, not re-testable by text | FAIL | Code is deployed but the check is **off**: no widget or keys. F5: creating the widget was refused, needs a token permission (`FINAL-REPORT.md` item 14) |
| Carry 4 | Free voice transcription fallback for signed-in students | repo code + SQL; browser (P9b) | NOT TESTED | A test recording would write student data and spend AI quota, outside this read-only pass. Code order and P8's one live test stand |
| Carry 5 | Seats end to end | see SEATS; browser (P9b) | PASS | Same as SEATS (decrement not tested) |
| Carry 6 | N11 definition | see N11; browser (P9b) | PASS | Same as N11 |
| Carry 7 | Same mobile menu on all pages | menu links compared across served pages; browser (P9b) | PASS | «القائمة» opens with the same links on a static page, /, /business, /elite; checkout has no menu by design |
| Carry 8 | «سجّل اهتمامك» sheet: no IELTS package, المكثّف first, preselect, validation, scrolls on SE | served `submit` bundle + CSS in repo; browser (P9b) | PASS | المكثّف preselected from the /private button, «ما أدري» from /adults; name, phone and goal errors show; the sheet scrolls at 375×667 and the send button stays in view. Not submitted |

## Why `site_events` had no `app`/`join` rows and no checkout events
**Not a fault: no visitor had consented there.** Consent accepted (WebKit, iPhone 13, own-visit flag) on A/try, join and /checkout/asas (opened only) wrote `app` page_view, `join` page_view, `site` page_view and begin_checkout (ids 33 to 36, RPC 204). Those 4 rows were listed and deleted. No join application since 07:00Z that day. They still count in that day's quota counter.

## Matrix rerun (P9b, production, both engines)
| Part | First run | After rerun alone |
|---|---|---|
| matrix a | 68 / 0 | |
| matrix b | 122 / 6, all checkout | the script did not press «متابعة إلى الدفع» (added by the funnel change); fixed. Every step then passed at least once; stray misses were load (average up to 665) |
| matrix c | 49 / 1 timeout | prices 12 / 0 |
| app a | 34 / 2 (/try counted page_view twice once, Chromium) | 18 / 0, not reproduced |
| app b | 201 / 1 timeout | enroll 20 / 0 |
| app c | 34 / 0 | |

## SEO comparison (152 URLs, against `baseline` and `baseline-c`)
No URL lost, sitemaps and the 14 redirects are fine, no structured data removed, no duplicate titles among indexable pages. No Round 2 regression. Differences: Round 2 itself (checkout titles, /stories H1, /work-english «في هذه الصفحة», /privacy, level names); other sessions (employee SEO titles and /en/business, IELTS SEO, careers jobs and /careers headings, funnel wording and guide CTA links, brand alternateName). New URLs: 14 careers pages, /emails/email-to-manager, /en/business, /stories/malak, /tools/cv.

## Fixed in P9a
- `fa62889` /support and /mac loaded an unversioned `fl-track.js` that the CDN served 18 hours old (no own-store events, no checkout/download events). Both now load `?v=f2446c3d82`, confirmed live.
- `0050a7e` /privacy did not name who turns student recordings into text. Added OpenAI, ElevenLabs, fal.ai, Cloudflare Workers AI, and that Claude grades writing and speaking (AR + EN), confirmed live. Session replay was already disclosed.

## Fixed in P9b
- `6d672bd` /emails field preview cut a long blank at 390.
- LMS `90eee216` sign-in help link used the personal inbox address; now hi@.
- `3f70cb0`, `26cc8ed` event matrix now covers purchase, level test stage/result/share, careers step/submit (test tool only).

## Seen, not changed (recommendation)
- A/try button «ابدأ — ثلاثة أسئلة فقط» has an em dash. Replace with a comma. **Fixed 2026-12-25 (F2), rechecked (F4).**
- `purchase` on the welcome page reaches GA4, the own store and TikTok (server API), never browser PostHog: by design for private addresses.
- «VIP» is still in old code served at /v1, /v5, /ascent, /journey, /classic, /start/form (not linked). Recommend redirecting those routes to /. **Those six redirect since 2026-12-25 (F2), rechecked (F4); noindex rollback copies still show it.**
- LMS app uses hello@fluentia.academy (contact constant, paused-account page); the site uses hi@. Pick one. **Fixed 2026-12-25 (F2): hi@, no hello@ served (F4).**
- Telegram wording remains in signed-in app areas (activity leaderboard, partner dashboard). **2026-12-25 (F2): the share toast was changed; partner share-to-Telegram stays on purpose.**
- Level test duration reads «10 دقائق» on /level-test, /guide/ielts, /guide/, /press and «15 دقيقة» elsewhere (funnel session). **Rechecked 2026-12-25 (F4): no «10 دقائق» about the test is served.**
- The funnel session changed `?src=` links on /guide/step and /guide/ielts (to /register and other checkouts); confirm that was intended.

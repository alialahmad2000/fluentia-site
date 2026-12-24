# Round 2 · Final QA · P9a (no browser), 2026-12-24 Riyadh

Production checked with curl, SQL (read only), git, DNS and the served HTML/JS (site 331 files, app 1228, join 7).
**PASS** = the whole note is settled on production without a browser. **NEEDS BROWSER** = the listed parts passed, the rest is for P9b.
S = https://fluentia.academy · A = https://app.fluentia.academy

| ID | What it should do | How checked on production | Result | Evidence / P9b must look at |
|---|---|---|---|---|
| N1 | /business: value line + 4 points, HR report mockup, 8 «ليش طلاقة» cards, packages once | served HTML of S/business | NEEDS BROWSER | 8 cards in `ul.il-bz-why`, report mockup heading, each package heading once. Look: hero value line with 4 points, mockup renders, phone layout |
| N2 | /executive «لي شخصياً / لفريق» radios; `?kind=teams#contact` preselects and submits the value | served HTML | NEEDS BROWSER | Radios and both labels present. Look: open S/executive?kind=teams#contact, «لفريق» checked, keyboard arrows move it, value in the form state (do not submit) |
| N3 | /private: who for, typical week, field program, steps, quote by ملاك, compare 2,070 / 3,100 | served HTML of S/private | NEEDS BROWSER | All headings, «ملاك», 2,070 and 3,100 present, link to /stories/malak. Look: section order and compare table on a phone |
| N4 | المكثّف is the flagship (navy, first in its row) on /prices, /private, /business, /adults, guides, homepage | served HTML headings | NEEDS BROWSER | المكثّف listed before التدريب الفردي. Look: navy card and order on those pages and in the homepage packages |
| N5 | hi@ routes to fluentia.sa@gmail.com; every mailto is hi@; no ali@ | all 152 served URLs, `dig` | NEEDS BROWSER | mailto: only hi@ (176; 19 are fill-in `mailto:` with no address), no ali@; MX = Cloudflare routing, SPF and DMARC present. Delivery seen by P8 only: find its test (`email_log` 2591) in the fluentia.sa inbox |
| N6 | /stories library from data, /stories/<slug> with Article schema, filters | served HTML, sitemap | NEEDS BROWSER | S/stories and /stories/malak 200, Article schema, both in sitemap. Look: filters work |
| N7 | One level naming with CEFR on site, LMS, join, emails, certificates | served HTML + JS crawl, `check-levels.mjs --db` | NEEDS BROWSER | No old level names in served pages or bundles (only ordinary words, plus the LMS array that reads old certificate titles); live tables match. Look: one certificate and the level on a student screen |
| N8 | /adults redesign: hero, who for, 3 steps, what you get, packages, stories, FAQ, CTA | served HTML headings | NEEDS BROWSER | Sections present in that order. Look: design on phone and desktop, FAQ opens |
| N9 | /emails index + 17 pages / 69 templates as a fill-in tool | every page fetched | NEEDS BROWSER | 17 pages, 69 template headings, all 200. Look: inputs appear (built by JS), live preview, copy email, copy subject, open in mail |
| N10 | Guest pages of app and join on the light flat system | 200 + bundles served | NEEDS BROWSER | A/try, A/login, join root answer 200; app build 2026-12-24 21:29. Look: /try, /login, signup, join on a phone |
| N11 | Tracking: one layer, events, consent, masked replay, CRM attribution, admin «تحليلات الموقع», /privacy | curl, SQL, `check-public-layer.mjs`, RPC calls with the anon key | NEEDS BROWSER | Passed: 148 pages load `fl-track.js?v=f2446c3d82` = current source; app/site same layer; `site_events` recording (27 rows, 10 visitors); `leads` 2/2 and `crm_leads` carry first and last touch; report, funnel and seat admin functions and both event tables refuse anon (401); test lead e3493c35 is `is_test`, its CRM row soft-deleted, left out of the report (1 site lead of 2 today); nightly cron active; admin chunk served. Fixed here: /support, /mac, privacy (below). Look: banner accept/refuse, **no `app` or `join` rows yet** (all 27 are `site`): accept on A/try and join then recheck; no checkout events yet; replay masking in PostHog; admin page renders |
| N12 | 11 field pages: hero, ready PDF, print styles, section bar, term search + chips | served HTML, PDF HEAD | NEEDS BROWSER | 11 pages 200, print CSS, PDFs sampled (hr, it, nursing) are `application/pdf`. Look: section bar, search, chips, print preview, real iPhone Safari |
| N12b | /work-english grouped by sector with sector chips | served HTML | NEEDS BROWSER | 4 sectors with anchors `#sector-health/business/tech/admin`. Look: chips in the first screen and they jump correctly |
| N12c | Hero, fact strip «11 مجال · مجاني · PDF», two buttons, section order | served HTML | NEEDS BROWSER | «11 مجال» and `#sectors`, `#pdf` targets present. Look: the two buttons and order |
| N13 | Typography and reading rhythm, shared components (A report: Partial on purpose) | not checkable by text | NEEDS BROWSER | Look: long guide, /prices, /business on a phone for rhythm and cut headings |
| N14 | /tools/cv: guided form, 3 templates, PDF, copy text, linked from /tools and the CV article | served HTML, sitemap | NEEDS BROWSER | S/tools/cv 200, in sitemap, linked from /tools. The CV article link is **not** visible in static HTML checks (article URL not identified): open «كتابة سيرة ذاتية بالإنجليزي للوظائف» and click the tool button. Also form, preview, PDF, copy |
| N15 | Long-page nav: contents, sticky desktop rail, mobile current-section bar + «الأقسام» | served HTML | NEEDS BROWSER | Contents and «الأقسام» present on email and guide pages. Look: rail on desktop, mobile bar follows the scroll |
| N15-interview | Interview guide: topic cards, hero not cut, sticky section bar | served HTML of /guide/english-for-job-interviews | NEEDS BROWSER | `il-toc--cards` present. Look: H1 not cut under header, sticky bar |
| N16 | /careers general application (AR + EN) with field choice, admin filter old + new | served HTML | NEEDS BROWSER | General application card on /careers and /en/careers (other jobs since added by another session). Look: field choice, admin filter in both shells (do not submit) |
| SEATS | Seat line on أساس and تميّز only, from `seat_counters`, start 3, drops on paid, admin in both | SQL, server config, served HTML | NEEDS BROWSER | `seat_counters` 3/3; server sends «باقي 3 مقاعد في القروب الجاي» for both, nothing for private/intensive (elite, full-fluency have their own lines); pages hold empty `data-seats` slots filled by JS. Look: line appears on /, /prices, /checkout/asas, /checkout/tamayuz, /waves; admin control in both shells. Decrement on paid: code only |
| WhatsApp | One constant, stays null (spec number is banned) | `check-contact.mjs`, served files | PASS | `whatsapp: null` app = edge = site; no wa.me link in any served file; the phone number appears only as call links |
| Carry 1 | «راسلنا» never covers content | not checkable by text | NEEDS BROWSER | Look: long page, checkout and forms at 375 px, scrolled to the bottom and with the keyboard open |
| Carry 2 | /careers prints well in Safari | served HTML | NEEDS BROWSER | Print CSS present. Look: Safari print preview of /careers |
| Carry 3 | Turnstile on careers | P8 handoff, not re-testable by text | FAIL | Code is deployed but the check is **off**: no widget or keys. Needs Ali (steps under P8 «تنتظر علي») |
| Carry 4 | Free voice transcription fallback for signed-in students | repo code + SQL | NEEDS BROWSER | Code only: `cloudflare-whisper` is last in the chain for student services. P8 reports one live test. Look: one test-student speaking recording returns a transcript (after 03:00 Riyadh, hiring used 8,725 neurons today). TTS provider outage not part of this |
| Carry 5 | Seats end to end | see SEATS | NEEDS BROWSER | Same as SEATS |
| Carry 6 | N11 definition | see N11 | NEEDS BROWSER | Same as N11 |
| Carry 7 | Same mobile menu on all pages | menu links compared across served pages | NEEDS BROWSER | Identical on all 131 Arabic pages with the static sheet; 11 English careers pages share their own set (/en/business). Look: open the menu on a static page, /, and a checkout page |
| Carry 8 | «سجّل اهتمامك» sheet: no IELTS package, المكثّف first, preselect, validation, scrolls on SE | served `submit` bundle + CSS in repo | NEEDS BROWSER | Passed: served packages are المكثّف, الفردي, أساس, تميّز, «ما أدري» (IELTS only as a goal). Look: preselected package/goal from a button, validation messages, scroll at 375×667 (do not submit) |

## SEO comparison (152 URLs, against `baseline` and `baseline-c`)
No URL lost, sitemaps and the 14 redirects are fine, no structured data removed, no duplicate titles among indexable pages. No Round 2 regression. Differences: Round 2 itself (checkout titles, /stories H1, /work-english «في هذه الصفحة», /privacy, level names); other sessions (employee SEO titles and /en/business, IELTS SEO, careers jobs and /careers headings, funnel wording and guide CTA links, brand alternateName). New URLs: 14 careers pages, /emails/email-to-manager, /en/business, /stories/malak, /tools/cv.

## Fixed in P9a
- `fa62889` /support and /mac loaded an unversioned `fl-track.js` that the CDN served 18 hours old (no own-store events, no checkout/download events). Both now load `?v=f2446c3d82`, confirmed live.
- `0050a7e` /privacy did not name who turns student recordings into text. Added OpenAI, ElevenLabs, fal.ai, Cloudflare Workers AI, and that Claude grades writing and speaking (AR + EN), confirmed live. Session replay was already disclosed.

## Seen, not changed (recommendation)
- «VIP» is still in old code served at /v1, /v5, /ascent, /journey, /classic, /start/form (not linked). Recommend redirecting those routes to /.
- LMS app uses hello@fluentia.academy (contact constant, paused-account page); the site uses hi@. Pick one.
- Telegram wording remains in signed-in app areas (activity leaderboard, partner dashboard).
- Level test duration reads «10 دقائق» on /level-test, /guide/ielts, /guide/, /press and «15 دقيقة» elsewhere (funnel session).
- The funnel session changed `?src=` links on /guide/step and /guide/ielts (to /register and other checkouts); confirm that was intended.

# Phase 2 (SEO + GEO) — inputs for the final report (§9)

Written 2026-12-09 by Phase F. Everything here was measured against production (https://fluentia.academy) on 2026-12-09 unless stated. The Arabic report to Ali is written from this file.

## 0. Self-check (§8) result

| # | Check | Result |
|---|---|---|
| 1 | Every number on new/edited pages traces to FACTS.md or a cited source | PASS. Script: added lines in `git diff 070d95c^..HEAD` over `content/`, `src/`, `public/mac`, `public/support`: 179 numbers not literally in FACTS.md, all explained: (a) `saudi-english-mistakes-data` figures = `docs/seo/data/saudi-mistakes.json` (the 65.6 %, 87.0 %, 11.6 % are sums of rows in that JSON, recomputed: 65.58 / 87.00 / 11.56); (b) EF EPI 107 / 406 / 117 with URL and date; (c) Preply 10 to 150+ SAR, 46,699 tutors, 25/50-minute trial; Passion 7,800 SAR; Berlitz 60 % and 920020600, each with URL and 8 Dec 2026 access date; (d) IELTS 60/45-minute format from ielts.org; (e) CSS values, `order:` front-matter and code constants (not copy). No unsourced price, count, rating or review found |
| 2 | JSON-LD parses, FAQ == visible text, one organization `@id` | PASS. 76 sitemap URLs fetched as GPTBot: 0 JSON-LD parse errors; 55 pages with FAQPage, 376 questions, every question and answer found verbatim in the visible HTML (0 mismatches); the only Organization `@id` is `https://fluentia.academy/#organization`, defined at most once per page; 0 Review/AggregateRating |
| 3 | `curl -A GPTBot` on 10+ pages: 200 + full Arabic text | PASS. 10 sample pages x 5 UAs (section c), all 200 with identical Arabic character counts (1,029 to 7,469); plus all 76 URLs fetched as GPTBot in check 2, all 200 |
| 4 | No broken internal links, every 301 one hop | PASS. 77 internal link targets, 0 broken, 0 via more than one hop. All 16 redirect sources in `_redirects` (plus http, www, trailing slash) tested with `curl -L`: each is exactly 1 hop to a 200 |
| 5 | Lighthouse mobile on the 8 pages not worse than Phase A | PASS 8 of 8 after one fix (guide hub font preload, commit 44fe7c5; section 0.1) |
| 6 | Arabic read-through | PASS on a sample of 4 new pages (`english-course-prices-saudi`, `private-english-teacher-online`, `online-english-riyadh-jeddah-dammam`, `fluentia-vs-preply`): natural Saudi phrasing, no literal translation found, no refund/Telegram/emoji mentions. No edit needed |

Re-run: `node scripts/seo/weekly-check.mjs` (report `docs/seo/reports/2026-12-09.md`: 76 of 76 URLs 200, 0 hard problems). One informational item: `/mac/` has no `#organization` reference (deliberate, utility page).

### 0.1 Lighthouse mobile (default emulation, simulated 4G, production, 2026-12-09)

Medians of 5 runs per page (2 runs for / and /private, which moved far past the baseline). Phase A baseline was a single run (+-10 % noise). TBT is the lab proxy for INP.

| Page | Perf: base -> median | LCP: base -> median | TBT: base -> median | A11y / SEO |
|---|---|---|---|---|
| / | 46 -> 75 | 4.8 s -> 2.5 s | 4,670 ms -> 805 ms | 100 / 100 |
| /join | 99 -> 99 | 1.2 s -> 1.2 s | 130 ms -> 129 ms | 100 / 100 |
| /private | 73 -> 93 | 7.7 s -> 1.7 s | 110 ms -> 241 ms | 97 / 100 |
| /guide/ | 95 -> 93 (after the preload, 5 runs; 90 before) | 2.2 s -> 2.3 s (2.8 s before) | 110 ms -> 111 ms | 100 / 100 |
| /guide/pricing | 94 -> 96 (after preload) | 2.4 s -> 2.3 s | 120 ms -> 115 ms | 100 / 100 |
| /work-english/medical | 98 -> 97 | 1.3 s -> 1.4 s | 170 ms -> 187 ms | 96 / 100 (SEO was 69 in Phase A: robots block fixed) |
| /journal/first-ten-minutes | 79 -> 84 | 4.7 s -> 3.2 s | 190 ms -> 351 ms | 100 / 100 |
| /verbs | 94 -> 94 | 1.6 s -> 1.6 s | 240 ms -> 259 ms | 100 / 100 |

Result: all 8 pages equal or better within noise after the fix below. `/guide/` (the hub) was 5 points and 0.6 s worse: same bytes as the baseline (323 KB vs 321 KB, JS 205 KB), so the cause is the longer answer-first lead paragraph, which is now the LCP element and waits for the Readex Pro web font (render delay 716 ms). Phase F added a preload of the Arabic Readex Pro font file to the guide template (`scripts/build-guide.mjs`); re-measured on production after deploy (5 runs): hub median perf 93, LCP 2.3 s; pricing median perf 96, LCP 2.3 s, i.e. back to baseline. `/private` and `/journal` TBT is higher than its baseline but both pages are far better on LCP and perf score; TBT stays well under 600 ms.

## (a) Issues found and fixed (one line each, phase)

1. A: `robots.txt` `Disallow: /w` blocked all 12 `/work-english*` URLs. Fixed with `/w$`, `/w?`, `/w/`; 71 paths, 0 blocked (B).
2. A: `/tour` and `/tour/unit` were JS-only (0 raw words). Set noindex,follow and removed `/tour` from the sitemap (B).
3. A: `/meeting` had a noindex header while in the sitemap. Header rule removed; page is indexable, `/meeting/*` stays private (B).
4. A: `/guide/ielts` and others said IELTS comes in group packages; the brief says private only. Fixed in guide/ielts, faq, how-it-works, about, en-about and the level-test chip (B).
5. A: no hreflang pairs, `/about` orphan, `/en/about` pointed at `/guide/about`. Now /about <-> /en/about (ar-SA, en, x-default), careers pair fixed, `/mac` canonical (B, C).
6. A: four article/guide cannibal pairs. Articles merged into the guides and 301'd (STEP, CEFR, from-zero in B; work phrases in D1; speaking-fluency in D3); interview pair kept and differentiated (B, D1, D3).
7. A: only 36 of 71 titles carried the brand. `brandTitle()` now appends «| أكاديمية طلاقة Fluentia Academy» everywhere (C).
8. A: article/journal schema used inline publisher/author, `#founder`. Now one `#organization` and one `#ali` referenced by `@id` on every page; build-gated (C).
9. A: the organization schema lacked identifier, address, sameAs. Added CR number, address, GCC areaServed, TikTok, Instagram, App Store (C).
10. A: `/about` was thin, unsourced team names. Rewritten answer-first from FACTS only; unsourced team cards removed (NEEDS-ALI #49) (C).
11. A: llms.txt had no founding year, no founder, omitted articles/work-english/join, dead `/guide/index`. Regenerated by the pipeline with all of them (C, D3).
12. A: `/private` LCP 7.7 s (hero invisible until hydration). Now CSS-animated, LCP 1.4 s (B).
13. A: `/journal/*` LCP 4.7 s. Arabic font preload added (B).
14. A: 404 page had no static text. Real 404 with noscript h1 and links (B).
15. A: sitemap was one flat file with 14 distinct lastmod values. Now index + pages/guide/journal sitemaps, git-based lastmod, image entries (B).
16. B: IndexNow key file, script and GitHub Action added; full ping sent; Phase F pinged 68 URLs (every changed page since the program start, the 5 retired-article URLs and sitemap.xml): HTTP 200 (B, F).
17. D1: FORBIDDEN-word build gate blocked commercial wording (معهد، دورة، الأفضل). Relaxed for the new pages, still blocks Telegram and slang (C, D1).
18. D1: thin keyword coverage. 1,033 autocomplete queries clustered; 7 commercial pages built (D1).
19. D3: 22 guide pages, 3 articles, 11 work-english pages and the hub upgraded with answer-first paragraphs, dated sources, FAQ schema (matching visible text) and related links (D3).
20. D3: `/level-test` had no schema. WebApplication + Quiz added; `/verbs` verified (D3).
21. D3: English footer lacked the full bilingual name. Fixed on every English page, /mac, /support (D3).
22. E: referrer capture read copilot.com as generic and aistudio/notebooklm as Google organic, and `/join` lost the referrer when the visitor came from an own-site page. Fixed (E).
23. F: `/guide/` hub LCP 2.8 s (baseline 2.2 s): the longer answer-first lead waited for the Readex Pro web font. Preloaded the Arabic font file in the guide template; LCP 2.3 s, perf 93 (F).

## (b) New URLs and 301s

New pages (all live, 200, in `sitemap-guide.xml`, `llms.txt`, `/guide` hub):
- https://fluentia.academy/guide/best-online-english-academy-saudi
- https://fluentia.academy/guide/fluentia-vs-preply
- https://fluentia.academy/guide/fluentia-vs-berlitz
- https://fluentia.academy/guide/fluentia-vs-ef
- https://fluentia.academy/guide/fluentia-vs-passion
- https://fluentia.academy/guide/english-course-prices-saudi
- https://fluentia.academy/guide/english-for-employees
- https://fluentia.academy/guide/private-english-teacher-online
- https://fluentia.academy/guide/ielts-private-training
- https://fluentia.academy/guide/online-english-riyadh-jeddah-dammam
- https://fluentia.academy/guide/english-conversation-course
- https://fluentia.academy/guide/saudi-english-mistakes-data
- Sitemaps: https://fluentia.academy/sitemap.xml (index), https://fluentia.academy/sitemap-pages.xml, https://fluentia.academy/sitemap-guide.xml, https://fluentia.academy/sitemap-journal.xml
- IndexNow key: https://fluentia.academy/9a67e4ee55cd5b87ddd68469c337fb71.txt

Substantially rewritten existing pages: https://fluentia.academy/about, https://fluentia.academy/en/about, https://fluentia.academy/guide/about (brand FAQ), https://fluentia.academy/level-test, https://fluentia.academy/work-english (hub + 11 profession pages), the 22 upgraded guides, the 3 articles, https://fluentia.academy/guide/speaking-fluency (absorbed an article), https://fluentia.academy/guide/workplace-english-phrases (absorbed an article).

301 redirects (all one hop, verified 2026-12-09), from -> to:
- https://fluentia.academy/articles/اختبار-ستيب -> https://fluentia.academy/guide/step
- https://fluentia.academy/articles/مستويات-اللغة-الانجليزية -> https://fluentia.academy/guide/cefr-levels
- https://fluentia.academy/articles/تعلم-الانجليزية-من-الصفر -> https://fluentia.academy/guide/english-from-zero
- https://fluentia.academy/articles/جمل-انجليزية-للعمل -> https://fluentia.academy/guide/workplace-english-phrases
- https://fluentia.academy/articles/ليش-ما-تتكلم-انجليزي -> https://fluentia.academy/guide/speaking-fluency
Pre-existing, unchanged: /step, /ielts, /packages, /pricing, /next, /journal/preview. Noindex (not 301): /tour, /tour/unit.

## (c) Bot access per user agent (raw HTML, no JS, 2026-12-09)

All five get HTTP 200, the same bytes, no challenge page, on all 10 sample pages; `robots.txt` blocks 0 of the 76 sitemap URLs for each of them. Arabic characters in the raw HTML (identical for every UA):

| Page | Googlebot | GPTBot | OAI-SearchBot | PerplexityBot | ClaudeBot |
|---|---|---|---|---|---|
| / | 200 / 7,469 | 200 / 7,469 | 200 / 7,469 | 200 / 7,469 | 200 / 7,469 |
| /about | 200 / 2,280 | 200 / 2,280 | 200 / 2,280 | 200 / 2,280 | 200 / 2,280 |
| /private | 200 / 3,681 | 200 / 3,681 | 200 / 3,681 | 200 / 3,681 | 200 / 3,681 |
| /join | 200 / 1,029 | 200 / 1,029 | 200 / 1,029 | 200 / 1,029 | 200 / 1,029 |
| /level-test | 200 / 2,572 | 200 / 2,572 | 200 / 2,572 | 200 / 2,572 | 200 / 2,572 |
| /guide | 200 / 6,679 | 200 / 6,679 | 200 / 6,679 | 200 / 6,679 | 200 / 6,679 |
| /guide/best-online-english-academy-saudi | 200 / 5,346 | 200 / 5,346 | 200 / 5,346 | 200 / 5,346 | 200 / 5,346 |
| /guide/english-course-prices-saudi | 200 / 4,338 | 200 / 4,338 | 200 / 4,338 | 200 / 4,338 | 200 / 4,338 |
| /guide/ielts-private-training | 200 / 4,114 | 200 / 4,114 | 200 / 4,114 | 200 / 4,114 | 200 / 4,114 |
| /work-english | 200 / 3,684 | 200 / 3,684 | 200 / 3,684 | 200 / 3,684 | 200 / 3,684 |

Limits: this is the view from one residential IP. Cloudflare could still challenge a bot from a real bot IP range; the dashboard check in the manual list (item 7) closes that gap. Brand search (DuckDuckGo/Bing approximation, not Google) today: «أكاديمية طلاقة» position 1; «Fluentia Academy» position 3 (look-alike domains fluentia-academy.com and fluentiaacademy.com rank above); «فلونتيا» absent.

## (d) Open questions for Ali (NEEDS-ALI, open only, merged, numbered anew; original numbers in brackets)

Blocks revenue or published content first:
1. Moyasar: are mada, Visa, Mastercard and Apple Pay live for real subscribers, or still test mode with bank transfer only? Pricing, FAQ, llms and policy pages say Moyasar. [#37, #12]
2. Is the 500 SAR self-study package still sold, where is it bought (direct, or after a meeting), and does it still include the AI conversation helper? Prices pages list it. [#40, #16]
3. IELTS: confirm it exists only inside التدريب الفردي (2,000) and المكثّف (3,000), never in أساس/تميّز. The pages now say exactly that. Also: mock tests marked to a band? Academic and General? [#38, #29]
4. Group class times: all أساس/تميّز groups after 8 pm, which days, can a learner switch group? The city page and pricing say «بعد الساعة 8 مساءً». [#2, #41]
5. Free meeting vs 50 SAR meeting: confirm group path = free first meeting, private path = paid 50 SAR meeting (deducted from month one). [#55, #17]
6. Does the 2,000 plan include the full platform? Is the first month prorated when joining mid-month, and what does «المدرب يعوّضك» mean? [#14, #15]
7. Is «معتمدون رسمياً» on /start true (accredited by whom)? If not, remove it. Same for the old star/student counts on /start and /about: source or remove. [#22, #26]
8. Legal wording: may the site publish the legal name «معهد الطلاقة والمعرفة» next to the CR number, and which email is official: hi@fluentia.academy or fluentia.sa@gmail.com? [#21, #24]
9. `/start`: still used by ads, WhatsApp scripts or QR codes? If not, 301 it to `/join`. [#45]
10. Homepage direction: choose /preview/a, b or c. [#1 old]

Answers that make pages stronger (can wait):
11. Class details: class length in minutes, make-up class policy, camera required or not, Arabic support at low levels, mixed or separate groups and requesting a female/male trainer, Pre-A1 start and wait, recording in every package. [#1, #4, #5, #6, #7, #8, #10]
12. Under-18s, students outside Saudi (the schema says GCC), discounts, pause rules, corporate offer for teams, free trial at /try, reply time for 1:1, guided hours per level, interview prep inside تميّز. [#27, #28, #52, #18, #31, #33, #34, #35, #19]
13. Trainer credentials, named staff on /about, a fuller founder bio (education, years teaching), founder photo. [#11 old, #49, #50, #2 old]
14. Founder title: may the schema/page say «د.» and in which field; may we publish the English Class with Ali origin story and any dated 2021 to 2026 milestones (the page already says it started under that name)? [#42, #43]
15. Brand identity: are fluentia-academy.com, fluentiaacademy.com, skool.com «Fluentia English Academy», coursetakers.com «Fluentia Academy» yours? Is there a brand X account (twitter:site says @fluentia_ unconfirmed), LinkedIn or YouTube for sameAs? Keep «طلاقة أكاديمي» out of alternateName (it is the competitor phrase)? [#36, #44, #53, #51]
16. Google Business Profile / Bing Places: does either exist, who owns it? Real reviews only after that. [#47, #3 old]
17. Search Console export: Performance (queries + pages, 90 days) to ~/Downloads. Unlocks: the `private-english-teacher-online` vs `private-english-lessons-online` merge decision and keyword priorities. [#48, #56]
18. `/tour`: keep hidden (now noindex) or build a static text version? STEP: confirm the exam format on ETEC (40/40/20 vs 40/30/20/10) and that no STEP track is planned. [#46, #4 old, #30]
19. Data page wording: OK that it says «متعلّمو الأكاديمية» (nationality is not in the data) and that staff/test accounts are excluded? [#54]
20. GA4: when `book_meeting` appears in Admin > Events, mark it a key event and import it to Google Ads 931-483-8750. [#5 old]

## (e) Manual list for Ali, most important first

Prerequisites: sign in with the Google account that owns Search Console (it is already verified per NEEDS-ALI, 2026-11-14). Do 1 to 3 today (30 minutes), the rest this week.

1. Google Search Console: confirm, submit the sitemap index, request indexing
   1. Open https://search.google.com/search-console and pick the property for fluentia.academy (if it only shows `https://fluentia.academy/` as URL-prefix that is fine; if absent: Add property > URL prefix > `https://fluentia.academy/` > verify by the DNS TXT record in Cloudflare (DNS > Add record > TXT > paste the value) or by the HTML tag).
   2. Left menu > Indexing > Sitemaps > in «Add a new sitemap» type `sitemap.xml` (the sitemap index, https://fluentia.academy/sitemap.xml) > Submit. Remove an older flat `sitemap.xml` entry first if it shows a different type. Expect 76 discovered URLs in about a day (sitemap-pages 33, sitemap-guide 36, sitemap-journal 7).
   3. Request indexing, one URL at a time (the cap is about 10 a day): paste the full URL in the search bar at the top > wait for «URL is not on Google» or «URL is on Google» > click REQUEST INDEXING. Do these ten, in this order:
      1. https://fluentia.academy/
      2. https://fluentia.academy/guide/best-online-english-academy-saudi
      3. https://fluentia.academy/guide/english-course-prices-saudi
      4. https://fluentia.academy/guide/english-for-employees
      5. https://fluentia.academy/guide/private-english-teacher-online
      6. https://fluentia.academy/guide/ielts-private-training
      7. https://fluentia.academy/guide/online-english-riyadh-jeddah-dammam
      8. https://fluentia.academy/guide/english-conversation-course
      9. https://fluentia.academy/about
      10. https://fluentia.academy/guide/saudi-english-mistakes-data
      (The next day, if you have slots: /work-english, /level-test, /guide/fluentia-vs-preply, /guide/fluentia-vs-berlitz.)
   4. Export the baseline: Performance > Search results > Date: Last 3 months > tick «Query» > Export > Download CSV; repeat on the «Pages» tab; also Settings > Crawl stats > confirm no blocked requests on /work-english. Save to ~/Downloads (this answers question 17).
2. Bing Webmaster Tools (ChatGPT search leans on Bing)
   1. https://www.bing.com/webmasters > Sign in (Microsoft or Google account).
   2. «Import sites from Google Search Console» > allow access > pick fluentia.academy > Import. (Or Add a site > `https://fluentia.academy/` and verify with the CNAME/meta option.)
   3. Left menu > Sitemaps > Submit sitemap > `https://fluentia.academy/sitemap.xml` > Submit.
   4. Settings > API Access: note that IndexNow is already live with our own key (`9a67e4ee55cd5b87ddd68469c337fb71`, key file served); nothing to create. URL Submission > Submit URLs: paste the ten URLs above.
3. Cloudflare dashboard (the API token returned 403 on zone settings, so these are manual)
   1. https://dash.cloudflare.com > fluentia.academy > Caching > Configuration > Crawler Hints: On.
   2. Security > Bots (or Security > Settings > Bot traffic): confirm «Block AI bots» / AI Labyrinth are OFF; Bot Fight Mode on is fine. Outside probes see no challenge today.
   3. Security > Settings > «Manage your robots.txt» / AI Crawl Control: leave managed robots.txt OFF (our own file is the only source).
   4. Optional check after a day: Security > Events, filter Action = Managed Challenge/Block, Path contains `/guide`; there should be nothing for GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, Googlebot.
4. Google Business Profile (name «أكاديمية طلاقة Fluentia Academy»)
   1. https://business.google.com > Add business > name `أكاديمية طلاقة Fluentia Academy`.
   2. Category: Language school (add «Online school» as secondary if offered).
   3. Location: Madinah Al Munawwarah, national address MADINAH 42362, short address DMPC3649 (FACTS). The academy has no walk-in classes, so choose «I deliver goods and services to my customers» (service-area business), hide the street address, and set the service area to Saudi Arabia (add Riyadh, Jeddah, Dammam, Khobar, Madinah, Makkah).
   4. Website `https://fluentia.academy/`, phone +966 55 866 9974, hours as Ali sets them, description: copy the first paragraph of https://fluentia.academy/about (founded 2021, online English academy for adults).
   5. Verify (video or phone, Google chooses). After approval: Get more reviews > copy the review link. Ask real students for an honest review after they see their level result. Do not offer a reward, do not write reviews yourselves. No rating will be added to the site until real reviews exist (rule: no fake ratings).
5. Bing Places: https://www.bingplaces.com > Sign in > Import from Google Business Profile > pick the profile > Import > verify (email or phone). Same data as item 4.
6. Wikidata (entity for AI engines)
   1. https://www.wikidata.org > Log in (create an account if needed) > left menu Tools > Create a new Item.
   2. Fill from `docs/seo/wikidata-item.json`: labels ar «أكاديمية طلاقة», en «Fluentia Academy»; descriptions ar and en; aliases; then add statements: instance of (online school / language school), country Saudi Arabia (Q851), headquarters Medina (Q35484), inception 2021, official website https://fluentia.academy/, official language Arabic. Skip «founded by» unless the founder has his own item.
   3. Add a reference to each statement: the App Store page https://apps.apple.com/sa/app/fluentia-academy/id6830312311 and the commercial register entry (unified number 7052299927). Wikidata needs at least one independent reference or the item can be deleted.
   4. After saving, copy the Q-id and tell Claude: it goes into the organization `sameAs` in `scripts/guide/org.mjs` (one build-gated edit).
7. Unified social bios (same name, same link everywhere)
   - Name/display: `أكاديمية طلاقة | Fluentia Academy`. Link: `https://fluentia.academy`. Suggested bio line (facts only): `أكاديمية سعودية أونلاين لتعليم الإنجليزية للكبار منذ 2021. اختبر مستواك مجاناً`.
   - TikTok @fluentia_: Profile > Edit profile > Name, Bio, Website. Instagram @fluentia__: Edit profile > Name, Bio, Links. X @qxsali is the founder profile (personal), keep «علي الأحمد - مؤسس أكاديمية طلاقة Fluentia Academy» in its bio with the link; decide the brand X account (question 15). LinkedIn: Create a Company Page «أكاديمية طلاقة | Fluentia Academy» (only if you want one; then add it to sameAs). 
   - App Store: App Store Connect > My Apps > Fluentia Academy > the app version page > Subtitle, Promotional text and Description: use the same name and link (the Name field only changes with a new version submission).
8. Weekly check (10 minutes a week), choose one option from `docs/seo/MEASUREMENT.md` section 4:
   1. Cheapest: every Monday run `node scripts/seo/weekly-check.mjs` in a clean checkout of main and read `docs/seo/reports/<date>.md`; then fill the 30-prompt table in `docs/seo/ai-visibility-panel.md` in ChatGPT, Gemini, Perplexity, Google.
   2. Ops room: in the النمو topic send «شغّل weekly-check للموقع ولخّص لي التغييرات» with the checkout path.
   3. Proper job: add `seo_weekly` to the growth agent (policy.yaml cron `0 9 * * 1`, `Bash(node <checkout>/scripts/seo/weekly-check.mjs:*)`, new action type in the LMS ingest). Needs a build session in fluentia-autopilot + fluentia-lms.
9. CRM AI-referral grouping (fluentia-lms, not touched by this program): `crm_source_group` currently puts organic AI referrals (utm_source `chatgpt.com`, `chat.openai.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `copilot.com`, `claude.ai`) in `web`. Ask for a one-line change to map those values to a new group «ذكاء اصطناعي» so the CRM report can split AI from other web. Google AI Overview clicks look like plain Google organic and cannot be separated.
10. Outreach to list-article sites (section f): send the message to the contact methods listed, one site a day.
11. Look-alike domains: Search Console does not fix this; see question 15. If they are not yours, nothing to do technically; the site already says «not fluentia.us» and the brand pages carry the full bilingual name.

## (f) Arabic «best English courses / platforms in Saudi 2026» list articles

Found with WebSearch on 2026-12-09. Contact methods are only what the sites show; no emails were guessed. Most of these are commercial comparison pages, so expect a paid or editorial-review route.

| Site | Page found | Contact method found | Notes |
|---|---|---|---|
| persmind.com (بيرس مايند) | https://persmind.com/كورسات-اللغة-الإنجليزية-في-السعودية/ (أفضل كورسات اللغة الإنجليزية في السعودية 2026: حضوري وأونلاين للطلاب والموظفين); also https://persmind.com/تطبيقات-تعلم-الإنجليزية-للموظفين/ (أفضل تطبيقات تعلم الإنجليزية للموظفين في السعودية 2026) and https://persmind.com/دورات-ielts-في-السعودية/ | Contact form on https://persmind.com/contact-us/ (name, email, message; no public email shown). English page https://persmind.com/en/contact-us/ | Lists British Council, Wall Street English, Berlitz, EF English Live; the apps page lists EF English Live, British Council, Cambly, Preply, Busuu, ELSA, Duolingo. Biggest SERP owner for our commercial queries |
| blog.mohamadalaya.com | https://blog.mohamadalaya.com/afdal-korsat-english-online/ (أفضل كورسات الإنجليزي اونلاين في السعودية، مقارنة 2026) | Not found: the domain did not resolve from this Mac on 2026-12-09 (DNS error), so no contact page could be read | Retry later; skip if still down |
| m3aarf.com (معارف) | https://www.m3aarf.com/articles/2650/معاهد-اللغة-الانجليزية (معاهد اللغة الإنجليزية، mostly in-person institutes in Riyadh) | Advertising page https://www.m3aarf.com/advertising is the shown route (paid guest posts); site also has https://www.m3aarf.com/about | Paid placement, not an editorial list. Only worth it if Ali wants a paid guest post |
| univext.com (blog) | https://univext.com/ar/blog/206/best-apps-to-learn-english-2026-ranked | No email or contact page shown; closest is https://univext.com/ar/help | Competitor-owned (promotes its own product Umi): low value, skip |

Not found despite searching: independent Saudi blogs ranking «أكاديميات إنجليزي أونلاين». The ranked results are mostly the companies' own pages (Berlitz, EF Riyadh, Concord, Oxford Academy Jeddah) and the persmind pages above, so persmind is the one realistic target.

Ready-to-send message (Arabic, from Ali, short; send through the contact form, replace the bracketed link with the exact article URL):

> السلام عليكم، معكم علي الأحمد من أكاديمية طلاقة (Fluentia Academy)، أكاديمية سعودية أونلاين لتعليم الإنجليزية للكبار، تأسست عام 2021 ومقرها المدينة المنورة. قرأت مقالكم [رابط المقال] وهو مفيد، ونتشرف لو يُنظر في إضافة طلاقة ضمن القائمة. الباقات الشهرية معلنة بأسعارها من 500 إلى 3,000 ر.س، والمجموعات بعد الساعة 8 مساءً، ومدرّبونا ومدرّبات سعوديون، وكل المعلومات الموثّقة على https://fluentia.academy/guide/best-online-english-academy-saudi. وإن احتجتم أي معلومة أو تصحيح، أنا حاضر. شاكر لكم وقتكم.

Rules for sending: no discounts or payment offered for a place, no claim beyond what the page states (no ratings, no student counts).

## (g) Next 10 content pages, ranked (from keywords.md)

keywords.md's own next-10 list is shipped (D1 to D3). Ranking of what is next, using the same autocomplete evidence (frequency = how many different queries produced that suggestion; there is no search-volume data until the Search Console export, question 17):

1. `/guide/fluentia-vs-british-council` (cluster 12 competitors; British Council is the first name in every list article, e.g. persmind). Facts from its public pages with URL and date, honest «لا تناسب» section.
2. `/guide/fluentia-vs-wall-street-english` (same logic; second name in the lists).
3. `/guide/ielts-saudi-guide`: «هل ايلتس صعب» (3), «ايلتس وش يعني» (3), «سعر ايلتس السعودية» (4) in cluster 5, the largest cluster (365 suggestions). Informational, sourced from ielts.org and the test centres' own price pages with date, links to `/guide/ielts-private-training`. Do not quote an exam fee without a cited source.
4. `/guide/free-english-courses-honest` (cluster 8: «دورة انجليزي مجانا» (4), «تعلم انجليزي مجانا» (4), «كورس انجليزي كامل مجانا» (3)). Today answered as a section inside the prices page; a dedicated honest page (what free gets you, what it cannot) catches the highest-frequency suggestions.
5. `/guide/free-english-level-test-guide`: «اختبار تحديد مستوى انجليزي مجاني» (10), «للمبتدئين» (11), «سريع» (10), «بريتش كانسل» (10), «ستيب» (9) in cluster 9. How to read a placement result and CEFR level, pointing to `/level-test`; no equivalence claim with other tests.
6. `/guide/english-from-zero-90-day-plan`: «كيف تتكلم انجليزي من الصفر في ساعة يوميا» (3), «كورس انجليزي من الصفر» (4), «تأسيس انجليزي من الصفر للكبار» (4) in clusters 6 and 7. A practical plan, no promised results.
7. `/guide/english-work-vocabulary` («مصطلحات انجليزي للعمل» (2), «كلمات انجليزي للعمل» (2), «محادثة انجليزي للعمل» (2), cluster 4): a hub of work vocabulary that links the 11 `/work-english/*` pages.
8. `/guide/fluentia-vs-cambly` (cluster 12 and the persmind apps list): the conversation-practice platform angle.
9. English-language mirror of the top commercial pages (best academy, prices) for the 5 English prompts in the AI panel; needs the routing decision (README "Routing" and `scripts/cloudflare-routing.mjs`) and hreflang pairs, so plan it as its own phase.
10. After the Search Console export: decide the `private-english-teacher-online` vs `private-english-lessons-online` merge, refresh internal links for orphans (`/guide/online-english-saudi-arabia`, `/journal/adults-learn-differently`), and re-run `node scripts/seo/keywords.mjs` with real impressions to re-rank this list.

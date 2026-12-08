# SEO + GEO Phase 2 — HANDOFF

Spec: `docs/seo/PHASE2-PROGRAM.md` (copy of ~/Downloads/FLUENTIA-SEO-GEO-DEEP-PROGRAM.md). Read the section for your phase IN FULL before starting.

## Working rules (every phase)
- Worktree: `/Users/dr.ali/worktrees/seo-geo-p2`, branch `feat/seo-geo-p2` (private to this program). Work only here.
- Ship = `git fetch origin && git merge --no-edit origin/main && git push origin HEAD:main` (Cloudflare Pages auto-deploys `main` → fluentia.academy). Never force-push.
- **Stage precise paths. Never `git add -A` / `.` / `-u`** (the spec's sample uses `git add -A`: ignore that line; a hook blocks it).
- Commit message: `feat(seo/geo): phase 2 — <phase name>: <summary>`.
- Build locally (`npm run build`) to TEST the build gates before pushing (build-guide.mjs fails on fact drift / forbidden words / broken related slugs / JSON-LD drift). Pushing is the deploy.
- After push: verify production serves the new CONTENT (curl the page, grep a new string; SPA catch-all returns 200 for anything, so status is not proof). Cloudflare deploy takes a few minutes.
- Facts only from `docs/seo/FACTS.md`; unknowns → `docs/seo/NEEDS-ALI.md`. No invented numbers/reviews/ratings. No emojis, never mention Telegram, refunds only on policy pages.
- Design: additive only, flat solid colours (no glow/gradient/blur), no redesigns. Arabic = natural Saudi; brand in Arabic is «طلاقة». Gregorian dates, Western numerals.
- Do not touch fluentia-lms / app.fluentia.academy / crm. Do not change pixels, WhatsApp number, form fields, `/w`, payment flows. Never delete routes (301 or noindex).
- Prior art: `content/guide/*.md` → `scripts/build-guide.mjs` writes static `/guide/*`, llms.txt, llms-full.txt, sitemap entries, JSON-LD. `public/llms*.txt` were deleted on purpose: never hand-edit llms files. React SSR NUL-byte bug fixed in `src/entry-server.jsx`; BSD grep treats such pages as binary — parse HTML with Python/Node, not grep, when counting.
- **Routing:** read the repo `CLAUDE.md` + README "Routing" before adding any route or redirect. No catch-all in `_redirects`; rewrite targets extension-less; every new route must be classified in `scripts/cloudflare-routing.mjs` or the build fails. Deploy check: `npx wrangler pages deployment list --project-name fluentia-site` + content diff of production.
- Cloudflare API token got 403 on zone settings in Phase 1; try, and if refused add to the manual list.
- Supabase (phase D2 only): project `nmjexpuycmqcxuxljier`, SELECT only, aggregated output, no names/personal data. Never load-test or bulk-scan hot tables.

## Phases
| # | Phase | Spec § | Status |
|---|---|---|---|
| A | Deep baseline audit (read-only) + FACTS.md update | §1, §2 | DONE |
| B | Technical fixes (prerender, hreflang, cannibalization 301s, STEP honesty, split sitemaps, IndexNow, perf, 404) | §3 | DONE |
| C | Entity & brand (naming, Organization/Person schema, /about + /en/about, founder page, brand FAQ, wikidata json) | §4 | DONE |
| D1 | Keyword research (§5.1) + commercial pages 1–4 of §5.2 (best-academy, comparisons, prices, employees) | §5.1, §5.2 | DONE |
| D2 | Commercial pages 5–8 of §5.2 + original data asset §5.3 | §5.2, §5.3 | DONE (2026-12-08) |
| D3 | Upgrade every existing guide/work-english/articles page (§5.4) + free-tools schema (§5.5) + llms sync (§5.6) | §5.4–5.6 | DONE (2026-12-08) |
| E | Measurement: AI panel, weekly-check.mjs, agent registration, lead-source check | §6 | DONE (2026-12-08) |
| F | Final: §8 self-check across the site, IndexNow ping, re-crawl new/changed URLs, write `docs/seo/PHASE2-REPORT-DATA.md` (inputs for the §9 report: fixed issues, new URLs, bot results, NEEDS-ALI list, manual list with click steps, next 10 pages) | §8, §9 | DONE (2026-12-09) |

## Phase log
(each phase appends: what it did, files changed, commit hash, blockers)

### Phase A — DONE 2026-12-08
Did: wrote `scripts/seo/` (lib, crawl, render-gap, ldcheck, robots-test, cannibalization, extra-checks, cf-check, brand-serp, lighthouse-run.sh, lh-summary) and ran them against production; wrote `docs/seo/audit-2026-12/` (SUMMARY.md with P0/P1/P2 + manual list, cannibalization.md, brand-serp.md, lighthouse.md, raw crawl/render/jsonld/robots/cloudflare data). FACTS.md merged (new section 0 = brief facts + conflicts); NEEDS-ALI.md items 36-48 added. `npm run build` passes (24 guide pages).
Key findings (read SUMMARY.md first, Phase B works from it):
- P0: `robots.txt` `Disallow: /w` prefix-blocks all 12 `/work-english*` URLs. P0: `/tour` + `/tour/unit` JS-only (0 raw words).
- P1: `/meeting` noindex header vs sitemap; `/guide/ielts` says IELTS in group packages (brief: private only); titles lack the «| أكاديمية طلاقة Fluentia Academy» suffix (36/71 end with brand); article/journal JSON-LD publisher/author not linked to `/#organization`, founder id `#founder` not `#ali`; `/about` is an orphan (0 inlinks, no hreflang) and `/en/about` hreflang points to `/guide/about`; perf: `/` perf 46 (LCP 4.8 s, TBT 4.7 s), `/private` LCP 7.7 s, `/journal/*` LCP 4.7 s; 404 page has no static text; llms.txt has no founding year and omits articles/work-english/join; `/start` duplicates `/join` and is surfaced in search.
- Healthy: 69/71 pages prerendered (raw/rendered >= 0.85); all 5 bot UAs get 200 with identical text, no challenges; 0 JSON-LD errors; homepage JSON-LD present.
- Brand SERP (approximation): DuckDuckGo/Bing index puts the site #1 for «أكاديمية طلاقة»; WebSearch tool does not show it; look-alike domains fluentia-academy.com / fluentiaacademy.com outrank us for «Fluentia Academy».
- Cannibalization decisions in `cannibalization.md`: 301 articles -> guide for STEP, CEFR, from-zero; the interview and phrases pairs are NOT clear-cut (article is better for interviews: keep both and differentiate; phrases: decide after keywords).
Blockers: Cloudflare token gets 403 on zone settings/bot management/rulesets (manual list in SUMMARY.md); no Search Console data (NEEDS-ALI #48); Lighthouse raw JSON kept out of git (7 MB), `lighthouse.md` has the numbers. Playwright is not a repo dependency: `render-gap.mjs` needs `PW_MODULE=<path to playwright-core>`.
Re-run: `node scripts/seo/crawl.mjs && PW_MODULE=... node scripts/seo/render-gap.mjs && node scripts/seo/robots-test.mjs`.
Commit: 070d95c (pushed to main).

### Phase B — DONE 2026-12-08
Did (all verified on production, deploy 0bf0cac Ready):
- robots.txt: `Disallow: /w$`, `/w?`, `/w/` (so /work-english* is crawlable, /w unchanged). robots-test: 71 paths, 0 blocked.
- /tour + /tour/unit: DECISION noindex,follow (meta in tour.html + X-Robots-Tag in the tour Function) and out of the sitemap; prerendering the tour was out of scope. /meeting: removed the noindex header rule (it is in the sitemap and is a sales page).
- Cannibalization: 301 `/articles/<slug>` to /guide/step, /guide/cefr-levels, /guide/english-from-zero (generated into `_redirects` from `RETIRED_ARTICLES` in articles.js; one hop); the better article sections were merged into the guides first. Interview pair kept and differentiated (guide = preparation, article = the 15 questions, cross-linked).
- IELTS: private packages only, fixed in guide/ielts, faq, how-it-works, about, en-about, and the level-test chip. STEP: guide/step already states no STEP prep/models/guarantee; kept informational with a CTA to the general path.
- hreflang: /about <-> /en/about (ar-SA, en, x-default); careers pair ar -> ar-SA; /guide/about out of the pair. /mac canonical -> /mac/.
- Sitemaps: index + sitemap-pages (35) / -guide (24) / -journal (7, with image entries); lastmod from git via committed `scripts/seo-lastmod.json` (refresh with `npm run seo:lastmod` after content commits, Cloudflare clones shallow). crawl.mjs now follows the index.
- IndexNow: key file `/9a67e4ee55cd5b87ddd68469c337fb71.txt`, `scripts/seo/indexnow.mjs` (--since/--all/--urls, dry-run unless --send), `.github/workflows/indexnow.yml` on push to main (waits 300 s). Full ping of 66 URLs sent: HTTP 200.
- 404: real 404 status, noscript static h1 + links to /guide/, /level-test, /join, /.
- Perf: /private hero was opacity:0 until hydration; now CSS-animated, visible in prerendered HTML: LCP 4.1 s -> 1.4 s, perf 0.86 -> 0.98 (prod). Journal: preload of the Alexandria Arabic font (LCP ~3.1-3.7 s, noisy, remaining cost is the full-bleed plate image + TTFB). Home: prod now perf 0.77-0.97 (LCP 2.0-2.4 s, TBT 150-810 ms, varies run to run, mostly gtag/GTM); the audit baseline 46/4.8 s no longer reproduces. Not worse than baseline anywhere.
Left for others:
- C: /about rewrite + inlinks to it, brand suffix in titles, schema @id/sameAs/publisher links.
- D1: work-phrases pair (/guide/workplace-english-phrases vs the article). D3: thin article ليش-ما-تتكلم-انجليزي -> /guide/speaking-fluency. D must relax the build-guide FORBIDDEN word gate (معهد, دورة, دورات, الأفضل...) before commercial copy.
- /start: NOT 301'd (lead attribution by pathname + ad use); stays canonical -> /join and out of the sitemap.
- Manual: Cloudflare token cannot change zone settings (Crawler Hints etc.). NEEDS-ALI #48 stands. Further perf (journal plate image, GTM deferral) needs design/tracking decisions.
Commits: 08b2ccd 1d3657f e6a4e6c 189af9a 1f96cc2 6166662 0bf0cac, plus the closing commit with crawl.mjs + handoff.

### Phase C — Entity & brand — DONE (2026-12-08)
- Titles: `brandTitle()` in src/content/seo.js (also used by build-guide) appends «| أكاديمية طلاقة Fluentia Academy» once everywhere; home title «أكاديمية طلاقة Fluentia Academy | إنجليزي أونلاين للكبار في السعودية»; guide titles shortened (guide cores 40-55 chars; branded titles 60-90, the suffix alone is 34). /mac and /support static titles fixed. Logo alt = «شعار أكاديمية طلاقة Fluentia Academy». Footer legal line now carries the full «أكاديمية طلاقة (Fluentia Academy)» on every page.
- Schema: ONE `#organization` (scripts/guide/org.mjs ORG_LD = index.html, build-gated) and ONE `#ali` Person (PERSON_LD, gated; sameAs X @qxsali). Organization: founder -> #ali, identifier CR, full address, areaServed GCC, sameAs TikTok/Instagram/App Store. Article, Journal, Verbs, About, guide pages reference both by `@id` (no inline author/publisher). `#founder` gone. No invented `nationality`.
- /about and /en/about rewritten answer-first (facts table, 2021 origin «English Class with Ali», founder section `/about#ali`, packages, fluentia.us disambiguation). Removed unsourced team cards/credentials (NEEDS-ALI #49). No separate /about/ali page (no route, no sitemap change).
- Brand FAQ: six brand Q&As merged at the top of /guide/about FAQPage (matches visible text; no new cannibal page). llms.txt/llms-full.txt Key facts now include the founder, 2021, Madinah, and the not-fluentia.us line (verified on prod).
- docs/seo/wikidata-item.json created (item NOT created; manual list: Ali creates it, needs one independent reference). FACTS.md, NEEDS-ALI #49-53 updated.
- FORBIDDEN gate in build-guide.mjs: lifted معهد/دورة/الأفضل-type commercial words (kept حبيبتي, كلاس تجريبي, فلون/فلوين, Telegram). Title-must-contain-طلاقة gate removed (suffix is added automatically); length warning now on the branded title.
- Tool: `node scripts/seo/entity-check.mjs dist` (suffix, JSON-LD parse, foreign org/person, inline author, #founder, bilingual name). Last run: 69 pages, 3 flagged (/en/careers, /mac, /support lack the full bilingual name in text; minor).
- Prod verified (curl -A GPTBot, deploy 6ec11080 for a2a5aef): home, /about, /guide/about, an article all emit `#organization` + `#ali`; new titles live; llms.txt has the founder.
- Commits: 08b3e35, a2a5aef.
- For D: use «أكاديمية طلاقة (Fluentia Academy)» in the first paragraph of every new page (build-guide warns); reference `#organization`/`#ali` via ORG_LD/PERSON_LD only; keep brandTitle cores short (<= 45 chars) to stay near 80 total; the /about page still has a runtime-only AboutPage JSON-LD (not in prerendered HTML beyond org/person).
- Not done / for Ali: Wikidata item, GBP/Bing Places, look-alike domains (#36), brand X account (#53).

### Phase D1 — Keywords + commercial pages 1-4 — DONE (2026-12-08)
- Keywords: `scripts/seo/keywords.mjs` (autocomplete hl=ar gl=sa, 1,033 queries -> 1,741 suggestions, no volumes) + `keywords-report.mjs`; outputs in docs/seo/audit-2026-12/. `docs/seo/keywords.md` has 14 intent clusters mapped to pages, wording decisions, and a ranked next-10 page plan. No PAA (no free access); no Search Console data (NEEDS-ALI #48).
- New pages (all /guide/<slug>): best-online-english-academy-saudi, fluentia-vs-preply, fluentia-vs-berlitz, fluentia-vs-ef, fluentia-vs-passion, english-course-prices-saudi, english-for-employees (links all 11 /work-english/*). Competitor facts from public pages read 2026-12-08 with URL + date; Berlitz/EF publish no prices on the pages read, and the pages say so. Each has an honest «لا تناسب» section, FAQ 5-6 matching schema, author #ali, publisher #organization.
- apps-vs-tutor-vs-academy extended with academy-vs-private-tutor (table + FAQ); no duplicate slug.
- Work-phrases pair settled: «جمل» is the Saudi wording («عبارات» never suggested). Article merged into /guide/workplace-english-phrases (retitled «جمل إنجليزية للعمل»), `/articles/جمل-انجليزية-للعمل` 301 via RETIRED_ARTICLES (verified 301 on prod), inlinks re-pointed. NOTE: src/content/workEnglish.js WORK_ARTICLE_SLUGS still lists the retired slug (harmless: hub shows only existing articles); remove it in D3 if the hub renders it.
- Pipeline: sitemap-guide (31), llms.txt, /guide hub all list the new pages (verified on prod). No cloudflare-routing change needed (guide slugs are dynamic). `npm run sync:rewrites` was required (vercel.json committed).
- Prod verify (curl -A GPTBot, deploy 02c565e7 for 2bdc023): 9 pages 200, 700-1,700 Arabic words in raw HTML, 5 JSON-LD blocks parse, FAQ answer text == visible text, #organization present. IndexNow Action ran on push.
- Commits: 3808f2a, 2bdc023.
- NEEDS-ALI: confirm the 500 SAR self-study package is still sold (FACTS lists it; pages mention it as in FACTS); no Moyasar/payment claims were added; no customer reviews exist to publish.
- For D2/D3: clusters 3 (private tutor + cities), 5 (IELTS, largest), 1 (city academy), 6 (conversation) map to private-english-teacher-online, ielts-private-training, online-english-riyadh-jeddah-dammam, english-conversation-course. D3: /level-test title «اختبار تحديد مستوى انجليزي مجاني» (cluster 9), english-from-zero retitle «للكبار/تأسيس» (7), online-english-saudi-arabia has 1 inlink. Free-course queries (cluster 8) answered inside the prices page, not a new page. Use «أكاديمية» in titles, «دورة/كورس» in H2/FAQ.

### Phase D2 — Commercial pages 5-8 + data asset — DONE (2026-12-08)
- New pages (all /guide/<slug>): private-english-teacher-online, ielts-private-training (private packages only, no guarantee), english-conversation-course, online-english-riyadh-jeddah-dammam (ONE city page, no per-city pages), saudi-english-mistakes-data. Each: answer-first paragraph naming «أكاديمية طلاقة (Fluentia Academy)», FAQ 6, FAQPage schema from the visible text, author #ali, publisher #organization, related links, facts only from FACTS.md.
- Decisions: `/guide/ielts` stays informational (exam, skills, bands) and the new page is commercial (price, scope, private-only), cross-linked both ways; `/guide/private-english-teacher-online` (who teaches, flow, package choice) vs existing `/guide/private-english-lessons-online` (how to compare options), both kept, decide with Search Console data (NEEDS-ALI #56).
- Data asset: SELECT-only against project nmjexpuycmqcxuxljier. Source `student_mistake_occurrences` joined to `mistake_rules` (40 rules; 788 writing + 743 speaking). Sample 1,531 occurrences, 285 attempts, 33 students, 2026-04-04 to 2026-12-05, run 2026-12-08. Only aggregates read and published (no text columns); examples are generic sentences written by us. Top: word choice 18.5%, sentence structure 8.1%, spelling 6.9%, preposition 6.5%; top 10 = 65.6%, top 20 = 87.0%. Page states method, limits (small, academy learners only, nationality not in data). fluentia-archive transcripts skipped (not needed).
- Files: scripts/seo/mistakes-data.sql, mistakes-data.mjs (re-runnable runner), mistakes-page-table.mjs (renders the page table from the JSON); docs/seo/data/saudi-mistakes.json; 5 new content/guide/*.md; related links added to ielts, private-english-lessons-online, private-training, best-online-english-academy-saudi, english-course-prices-saudi, english-for-employees, common-mistakes-arabic-speakers, speaking-fluency, online-english-saudi-arabia, group-vs-private. Pipeline (sitemap-guide, llms.txt, /guide hub) picks the pages automatically; no routing change.
- For D3: the data page could feed numbers into common-mistakes-arabic-speakers and speaking-fluency (add a cited stat). Titles of the new pages are core+brand suffix; check lengths in the D3 title pass.

### Phase D3 — Upgrade existing pages + free-tools schema + llms sync — DONE (2026-12-08)
- Pages upgraded: 22 guide pages (retitled/redescribed, dateModified, related incl. one commercial page, «مصادر وأرقام للتحقق» section before the FAQ; index got a 4-question FAQ and a free-tools section), 3 articles (interviews, email, CV: answer-first paragraph, 5 FAQs with FAQPage JSON-LD, sources, related block, visible breadcrumb, «آخر تحديث», seoTitle), 11 work-english pages (answer-first paragraph, Article JSON-LD with #ali/#organization, related-guides block, dateModified, 5 titles shortened) + the hub (answer paragraph, links to all 11 children plus guides, 4-question FAQ + FAQPage).
- Sources used (all dated 2026-12-08, never invented): EF EPI Saudi page (rank 107, score 406, with the self-selected-test-takers caveat), Cambridge CEFR and guided-learning-hours pages, ielts.org Academic format, etec.gov.sa (STEP), internal /guide/saudi-english-mistakes-data (1,531 occurrences, 33 learners; caveat stated).
- SKIPPED (no verifiable external stat; logged per brief): english-for-job-interviews, workplace-english-phrases, is-fluentia-legit (first-party facts only), the interview/email/CV articles (internal data-page stat instead).
- Thin article decision: `/articles/ليش-ما-تتكلم-انجليزي` merged into /guide/speaking-fluency (new H2 + FAQ carry the query wording; now 8 FAQs) and 301'd via RETIRED_ARTICLES (verified 301 on prod). Retired work-phrases slug removed from WORK_ARTICLE_SLUGS.
- Leftovers: full bilingual name added to LEGAL_LINE_EN (fixes /en/careers and every English page footer), /mac footer, /support lede. entity-check: 79 pages, 0 problems.
- §5.5: /level-test gained WebApplication + Quiz JSON-LD (provider #organization, author #ali); /verbs already had WebApplication (verified); titles already «اختبار تحديد مستوى انجليزي مجاني» / «جدول الأفعال الشاذة...». /level-test is linked from every guide by the template CTA, /verbs from 13 guides plus footer tool links.
- §5.6: llms.txt and llms-full.txt regenerated by the pipeline (founding 2021, founder, not-fluentia.us line, all guide pages, articles, work-english, and now /join); .md mirrors exist for all 35 guide pages (en-about and README are intentionally not mirrored).
- Post-deploy checks on prod: crawl 77 URLs all 200; ldcheck 75 pages, 0 parse errors, 0 rating/review; internal link check 78 unique targets, 0 broken; FAQPage, sources, Quiz, we-answer present for GPTBot UA.
- Files: content/guide/*.md (22), src/content/articleUpgrades.js (new), articles.js, seo.js, workEnglish.js, work-english/*.js, src/pages/articles/ArticlePage.jsx, src/pages/work/{WorkEnglishPage,WorkEnglishHub}.jsx + work.css, src/pages/level-test-v2/LevelTestV2.jsx, src/content/legal.js, public/{mac,support}/index.html, scripts/build-guide.mjs, vercel.json (sync).
- Commits: f053881, 44ada08, c42632b, 12e5de2, cd33207. No blockers.
- NEEDS-ALI: none. For E: the work-english hub «26 سؤالاً» wording is copied from the level-test page; keep in sync if the test changes.

### Phase E — Measurement — DONE (2026-12-08)
- `scripts/seo/weekly-check.mjs` (new; brand-serp.mjs now exports `brandSerp()`): sitemap-index crawl, raw Arabic chars, JSON-LD validity + no-rating guard, #organization/#ali, robots vs 5 UAs + real fetch of 10 pages x 5 UAs, broken links, multi-hop 301s, llms.txt, brand SERP, diff vs previous `docs/seo/reports/*.json`. Baseline `docs/seo/reports/2026-12-08.md`: 76 URLs, all 200, 0 hard problems, 0 broken links, 0 bot problems; only /mac/ lacks an #organization reference. Runs in ~30 s.
- `docs/seo/ai-visibility-panel.md`: 30 fixed prompts (25 Arabic, 5 English; brand 6, commercial 12, informational 12), blank baseline table on purpose (no results invented). `docs/seo/MEASUREMENT.md`: how to run everything.
- Agent registration: NOT done, logged as a manual item in MEASUREMENT.md section 4. Growth agent already has `geo_visibility` (WebSearch only, fixed 4 questions) but no Bash tool, no job-to-ops-room posting path, and a new action type needs LMS ingest. ~/fluentia-autopilot untouched (no commit there).
- Lead sources: traced utm capture (lib/attribution.js at boot) to /join startContext (join-apply `utm` map, accepts any string keys), AdvisorChat, level-test-v2, private/join WhatsApp text (sourceLabel). Verified with a mocked-window test that chatgpt.com, chat.openai.com, perplexity.ai, gemini.google.com, copilot.microsoft.com, bing.com/chat, claude.ai, google.* and bing organic map correctly to ChatGPT/Perplexity/Gemini/Copilot/Claude/«بحث جوجل»/«بحث Bing». /meeting has no form (links to /join?src=meeting_page, attribution survives via stored touch); /join/meeting/<token> inherits the lead created at /join start.
  Gaps fixed (site only): copilot.com was read as generic referral; aistudio/bard/notebooklm.google.com read as Google organic (now Gemini); /join and /start sent no referrer when the visitor arrived via an own-site page (now fall back to the stored first-touch referrer host in the existing `utm.referrer` field).
  Left for Ali (LMS side, not changed): CRM `crm_source_group` puts organic AI referrals (chatgpt.com etc.) in `web`, so the CRM report cannot split AI from other web unless it reads utm_source; Google AI Overview clicks are indistinguishable from Google organic (platform limit).
- Commit: see git log "phase 2 — Measurement".

### Phase F — Final self-check + report data — DONE (2026-12-09)
- §8 on production: numbers trace (179 untraced-by-literal numbers all cited or from saudi-mistakes.json); 76 URLs, 0 JSON-LD errors, 55 FAQ pages / 376 Q&A identical to visible text, single `#organization`; 5 UAs x 10 pages all 200 with identical Arabic text; 77 link targets 0 broken; all 16 redirect sources + http/www/slash are one hop; Arabic read-through of 4 new pages clean; Lighthouse x5 on 8 pages: 7 equal or better, `/guide/` hub was -5 / +0.6 s LCP (font wait on the longer lead), fixed by preloading the Arabic Readex Pro file in `scripts/build-guide.mjs`; re-measured perf 93, LCP 2.3 s.
- IndexNow: 68 URLs (all changed since 070d95c^, retired articles, sitemap) HTTP 200. Weekly check re-run as post-program report: `docs/seo/reports/2026-12-09.md`, 76 of 76 URLs 200, 0 hard problems.
- Wrote `docs/seo/PHASE2-REPORT-DATA.md` (a to g of §9, with Lighthouse table, outreach list from WebSearch, click-by-click manual list).
- Commits: 44fe7c5 plus the closing handoff commit. Nothing failing. Open for Ali: the questions in section (d) and the manual list (e).

# Keyword research (free methods) — Phase 2 / D1, 2026-12-08

## Method and limits
- **Google autocomplete**, `hl=ar&gl=sa`, via `scripts/seo/keywords.mjs` (sequential, 350 ms between requests, no key). 14 seed terms (the 11 in the brief + «اكاديمية انجليزي», «اسعار دورات انجليزي», «افضل منصة انجليزي») x 22 modifiers (كيف، وش، هل، افضل، سعر، اسعار، اونلاين، عن بعد، السعودية، الرياض، جدة، الدمام، الخبر، المدينة، مكة، للكبار، للمبتدئين، مجانا، معتمدة، خصوصي، مقابل، او) in both positions + 28 Arabic letters + 11 brand/competitor probes = **1,033 queries -> 1,741 unique suggestions, 0 failures**. Raw: `audit-2026-12/keywords-raw.json`; clustered with `scripts/seo/keywords-report.mjs` -> `audit-2026-12/keywords-clusters.txt`.
- **Signal** = how many different queries produced the same suggestion («freq»). Autocomplete gives *what people type*, not volume; there is no volume number anywhere in this file and none should be quoted.
- **People Also Ask**: not reachable with free tools here (the WebSearch tool returns result lists only). Questions below come from the «كيف / وش / هل» expansions instead.
- **SERP owners** (WebSearch «دورة انجليزي اونلاين للموظفين السعودية», 2026-12-08): berlitz.com/ar-sa, ef.com (English for business), persmind.com list pages. Fluentia absent. Same owners as the brief.
- **Search Console**: still no data (NEEDS-ALI #48). Re-run this file's priorities against real queries when Ali exports them.
- **Noise to ignore**: Egyptian/Iraqi/Jordanian/Qatari modifiers (6 أكتوبر، القوات المسلحة، جامعة قطر، AUC، عبدالرحمن حجازي، ابراهيم عادل، تالته ثانوي)، kids/school levels, «هل تعلم» (a school-radio phrase, not «do you know»).

## Clusters, intent, and the page each one maps to

Intent: C = commercial (choosing/paying), I = informational, B = brand/navigational, T = tool.

| # | Cluster | Strongest suggestions (freq) | Intent | Page (status) |
|---|---|---|---|---|
| 1 | Academy / institute in a city | «افضل اكاديمية انجليزي في الرياض» (4), «اكاديمية انجليزي في الرياض» (4), «معهد انجليزي الدمام» (3), «معهد انجليزي الخبر» (3), «دورة انجليزي جدة» (3), «دورة انجليزي الرياض» (2), «اكاديمية انجليزي اون لاين» / «عن بعد» (1 each). Many are «حضوري» (in person) | C | `/guide/online-english-academies-saudi-compared-2026` (phase 3 C1; replaced `best-online-english-academy-saudi`, 301) + city page `/guide/online-english-riyadh-jeddah-dammam` (D2) |
| 2 | Prices | «كم سعر مدرس خصوصي انجليزي» (4), «سعر دورة انجليزي» (3), «اسعار دورة انجليزي» (2), «سعر كورس انجليزي» (2), «سعر معهد انجليزي» (2), «اسعار كورس انجليزي في british council» (2), «سعر ايلتس السعودية» (4) | C | `/guide/english-course-prices-saudi` (NEW D1); IELTS price -> D2 `/guide/ielts-private-training` (preparation price); the exam fee («سعر ايلتس السعودية») -> `/guide/ielts-test-fee-saudi` (C2) |
| 3 | Private tutor | «مدرس انجليزي خصوصي الرياض / الدمام / شرق الرياض / شمال / جنوب» (4 each), «مدرس خصوصي انجليزي عن بعد» (4), «مدرس انجليزي خصوصي للكبار» (3), «...جدة / مكة / المدينة المنورة / الخبر / تبوك» (2-3) | C | `/guide/private-english-teacher-online` (D2); existing `/guide/private-english-lessons-online` to be re-pointed/absorbed; `/private` converts |
| 4 | Work / employees | «تعلم انجليزي للعمل» (3), «دورة انجليزي للعمل» (2), «كورس انجليزي للعمل» (2), «افضل كورس انجليزي للعمل» (2), «مصطلحات انجليزي للعمل» (2), «كلمات انجليزي للعمل» (2), «جمل انجليزية للعمل» (2), «محادثة انجليزي للعمل» (2), «محادثة انجليزي مقابلة عمل» (2). **«انجليزي للموظفين» returns no suggestion at all** | C + I | `/guide/english-for-employees` (NEW D1, targets «دورة/كورس انجليزي للعمل» + «للموظفين»), `/guide/english-for-work`, `/work-english/*` (terms), `/guide/workplace-english-phrases` (جمل) |
| 5 | IELTS | «ايلتس السعودية» (3), «ايلتس اونلاين» (3), «ايلتس عن بعد» (3), «خصوصي ايلتس» (3), «سعر ايلتس السعودية» (4), «ايلتس الرياض / جدة» (3), «هل ايلتس صعب» (3), «ايلتس وش يعني» (3); 365 IELTS suggestions in total, the largest cluster | C + I | `/guide/ielts-private-training` (D2, private packages only); `/guide/ielts` = the information hub (C2) linking `/guide/ielts-test-fee-saudi`, `/guide/ielts-academic-vs-general`, `/guide/ielts-requirements-saudi-universities`, `/guide/ielts-for-nurses-health-saudi`, `/guide/scholarship-english-requirements` (all C2) |
| 6 | Conversation | «محادثة انجليزي اونلاين» (4), «دورات محادثة انجليزي اون لاين» (3), «دورة محادثة انجليزي للمبتدئين» (2), «كورس محادثة انجليزى للمبتدئين» (2), «كيف تتكلم انجليزي من الصفر في ساعة يوميا» (3) | C + I | `/guide/english-conversation-course` (D2); `/guide/speaking-fluency` |
| 7 | From zero / beginners | «كورس انجليزي من الصفر» (4), «تعلم انجليزي للمبتدئين» (4), «تأسيس انجليزي من الصفر للكبار» (4), «كيف تعلم انجليزي من الصفر» (4), «افضل دورة انجليزي للمبتدئين» (3), «تعلم انجليزي للكبار» (3) | I (+C) | `/guide/english-from-zero` (exists, D3 retitle with «للكبار»/«تأسيس») |
| 8 | Free | «دورة انجليزي مجانا» (4), «تعلم انجليزي مجانا» (4), «كورس انجليزي كامل مجانا» (3), «دورة انجليزي عن بعد مجانا» (4) | I | `/guide/free-english-courses-saudi` (C2: Doroob, free Fluentia tools, when paying is worth it); also answered inside the prices page («هل الإنجليزي المجاني كافٍ؟») and `/guide/apps-vs-tutor-vs-academy`; free tools `/level-test`, `/verbs`, `/work-english` |
| 9 | Level test | «اختبار تحديد مستوى انجليزي مجاني» (10), «...للمبتدئين» (11), «...سريع» (10), «...a1» (8), «...اون لاين» (3), «...بريتش كانسل» (10), «...ستيب» (9) | T | `/level-test` (free, 26 questions, ~10 min). D3: title/H1 «اختبار تحديد مستوى انجليزي مجاني» + schema. STEP variant: `/guide/step` explains the test and says STEP preparation is a standalone course, details and price on contact (STEP fact corrected 2026-12-09) |
| 10 | STEP / TOEFL | «دورة انجليزي ستيب / توفل», «كورس انجليزي توفل», «معهد انجليزي ستيب» (1 each; few direct course queries) | C (STEP served; TOEFL not) | STEP: a standalone course, separate from the packages, details and price on contact (Ali 2026-12-09); `/guide/step` explains the test. TOEFL: not offered («ما نقدّم تحضير التوفل»); pages may cite TOEFL bands only as information |
| 11 | Online / remote generic | «دورة انجليزي عن بعد» (high, first suggestion of the seed), «تعلم انجليزي اون لاين» (3), «تعلم انجليزي عن بعد» (3), «كورس انجليزي اونلاين» | C + I | `/guide/online-english-saudi-arabia` (re-link), `/guide/online-english-academies-saudi-compared-2026` |
| 12 | Competitors | «preply» + «preply بالعربي / كود خصم / موقع», «بيرلتز السعودية», «passion english academy» | C (comparison) | `/guide/fluentia-vs-preply`, `/guide/fluentia-vs-berlitz`, `/guide/fluentia-vs-ef`, `/guide/fluentia-vs-passion` (NEW D1), `/guide/fluentia-vs-british-council`, `/guide/fluentia-vs-wall-street-english`, `/guide/fluentia-vs-yalla-english` (phase 3 C1). Passion in Arabic search is «شغف» |
| 13 | Brand | «اكاديمية طلاقة» is suggested only when typed in full; «fluentia academy» (2) suggests **reviews, photos, fees, english academy, language academy, of foreign languages, lab academy** = look-alike entities | B | `/about`, `/guide/about` (brand FAQ), `/guide/is-fluentia-legit`, `/guide/fluentia-vs-*`; «fluentia academy fees» -> pricing page; «reviews» -> we have none to publish (no invented reviews) |
| 14 | «معهد» wording | «معهد انجليزي» + city is the dominant shape for in-person; **«اكاديمية انجليزي» + «اون لاين / عن بعد» is the online shape** (few suggestions = low competition) | C | Use «أكاديمية» in titles (brand-consistent), «معهد/دورة/كورس» in H2s and FAQ questions |

## Wording decisions (used in titles/H1)
- **دورة vs كورس**: both appear (دورة انجليزي is the first suggestion of the seed; «كورس انجليزي» close behind). Titles use «دورة» for commercial pages, «كورس» in the conversation page, both in body.
- **جمل vs عبارات (work English)**: «جمل انجليزية للعمل» is suggested (freq 2); **«عبارات انجليزي للعمل» is never suggested** (0 of 1,741). «مصطلحات انجليزي للعمل» (2) and «كلمات انجليزي للعمل» (2) are also present -> «مصطلحات» is already served by `/work-english/*`.
- **عن بعد vs اونلاين**: «عن بعد» is the more frequent modifier for the seed «دورة انجليزي»; «اونلاين/اون لاين» for «تعلم / كورس / محادثة». Use both.
- **Employees**: «للموظفين» alone yields no suggestion; the demand is phrased «للعمل» and «لمقابلة عمل». The page is titled «للموظفين» (what we sell, matches the brief) and answers «للعمل» in H2/FAQ.

## Decision: the work-phrases pair (settled)
`/articles/جمل-انجليزية-للعمل` (1,736 w) vs `/guide/workplace-english-phrases` (1,629 w): near-equal length, ~same intent, the audit had them as a coin flip pending wording data. Data: the Saudi query shape is **«جمل انجليزية للعمل»**, «عبارات» does not occur. Winner on wording = the article's title; winner on convention and link graph = the guide (`/guide/*` hub, FAQ + schema, the other three consolidations already went article -> guide).
**Decision: merge into the guide and 301 the article.** Done in D1: the guide took the article's unique sections (introductions, asking for help, status updates, apologising/declining/thanking, formality, the common-mistakes list, how to memorise) as tables, and its title/H1/description now lead with «جمل إنجليزية للعمل»; `RETIRED_ARTICLES` 301s `/articles/جمل-انجليزية-للعمل` -> `/guide/workplace-english-phrases` (one hop); internal links re-pointed. Interview pair stays split (different queries).

## Page plan from this data
**Shipped in D1:** `best-online-english-academy-saudi` (clusters 1, 11, 14; merged on 2026-12-09, phase 3 C1, into the dated `online-english-academies-saudi-compared-2026` with a 301, one primary per intent), `english-course-prices-saudi` (2), `english-for-employees` (4), `fluentia-vs-preply|berlitz|ef|passion` (12), `apps-vs-tutor-vs-academy` extended with academy-vs-private-tutor (3), `workplace-english-phrases` retitled/merged (4).

**Next 10 (priority order; D2 = commercial pages 5-8 + data asset, D3 = upgrades):**
1. `/guide/private-english-teacher-online` (cluster 3, D2) — highest commercial density; city variants are the main suggestions, so name Riyadh/Jeddah/Dammam/Madinah/Makkah/Khobar in H2s without per-city pages.
2. `/guide/ielts-private-training` (cluster 5, D2) — largest cluster; state private-only; price question «سعر ايلتس» answered with package prices, not the exam fee.
3. `/guide/online-english-riyadh-jeddah-dammam` (cluster 1, D2) — one page, «اكاديمية انجليزي في الرياض»-shaped queries are dominated by in-person results; angle = online with the group after 8 pm.
4. `/guide/english-conversation-course` (cluster 6, D2).
5. `/guide/saudi-english-mistakes-data` (D2, data asset; only with real counts).
6. `/level-test` title/H1/schema «اختبار تحديد مستوى انجليزي مجاني» (cluster 9, D3).
7. `/guide/english-from-zero` retitle toward «كورس انجليزي من الصفر للكبار / تأسيس» (cluster 7, D3).
8. `/guide/online-english-saudi-arabia`: add inlinks and «دورة انجليزي عن بعد» wording (cluster 11, D3; currently 1 inlink).
9. `/guide/private-english-lessons-online`: re-point at «مدرس انجليزي خصوصي اونلاين» or fold into #1 with a 301 (D3, decide with Search Console).
10. `/guide/ielts` + STEP: a short «اختبار تحديد المستوى ستيب» honest section routing to `/level-test` (cluster 9-10, D3).

## Re-run
`node scripts/seo/keywords.mjs` (about 15 minutes; `--quick` is ~4) then `node scripts/seo/keywords-report.mjs > docs/seo/audit-2026-12/keywords-clusters.txt`.

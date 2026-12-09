# Phase 3 (SEO + GEO war plan): inputs for the final report (§8)

Written 2026-12-10 by Phase D. Everything below was measured against production (https://fluentia.academy) on 2026-12-10 between 01:20 and 01:26 (+03), after the deploy of `810905a`, unless stated. The Arabic report to Ali is written from this file.

Phase commits on main: A `e6a97c8` `d29112b` · B `24a8a62` `1e71e45` `c57fe3b` `8f88796` `3c4667a` · C1 `779d20b` · C2 `cfb920b` `d046458` · C3 `bff0648` `07ed634` `cfa23a2` `ec6e279` · C4 `8e4e2f1` `89b29e3` `7008904` `1b591a8` `7704a6b` `112039b` · D `fc1edad` `ebb98b8` `f2ea55c` `fb4f501` `99e8b6a` `810905a` (+ the commit that adds this file). Per-phase details: `docs/seo/PHASE3-HANDOFF.md`.

## 0. Verification (§6): fresh build of `810905a`, then live

| # | Check | Result |
|---|---|---|
| 1 | Forbidden-claim grep (§2.10), whole `dist` (html, md, txt, xml, json, JS) | PASS: 0 unintended hits. Intended residue only: negated «ما عندنا حصة تجريبية مجانية»; «العرض التجريبي» once (work-English vocabulary); «د. علي الأحمد» on React pages and 2 article bylines (#2 below); TOEFL only as «ما نقدّم تحضير التوفل» or requirement facts; the Laila tile on `/` (#13 below); superlatives only in advice or negations; legacy noindex pages (#31 below) |
| 2 | Every number traceable to FACTS.md, `sources-phase3.md` or `prices.js` (28 routes: the 19 new guides, /prices, /business, /ai, /press, /en/press, /executive, /waves, /private, /) | PASS with 6 explained: «29%» and «512 × 512» on /press and /en/press (a screenshot caption and the app-icon size), «89 percent» on /private (inside an English example sentence), «7,000» on /executive (another session's page, NEEDS-ALI #75, not edited) |
| 3 | JSON-LD parses; FAQ schema == visible text | PASS: 465 blocks, 0 parse errors; 58 pages with FAQPage, 420 questions, 0 mismatches |
| 4 | `curl -A GPTBot` returns the full Arabic text | PASS: 133 of 133 live files byte-identical to the local build (Cloudflare beacon removed): all 57 guide-template pages (every new page) and their `.md` mirrors, llms.txt, llms-full.txt, the 4 sitemaps, robots.txt, /, /private, /about, /partners, /executive, /waves, /start, /stories, /work-english, /work-english/it and the 2 articles. Smallest page: 1,003 visible characters; smallest Arabic page: 705 Arabic letters |
| 5 | No broken internal links | PASS: 3,282 links to 198 targets, 0 missing, 0 through a redirect. The 5 `/tour/*` links are a Pages Function (not in `dist`); live they answer 200 |
| 6 | Every 301 single-hop | PASS: all 28 rules in `_redirects` (26 × 301, 2 × 308): one hop, and each target answers 200 directly |
| 7 | llms / sitemaps regenerated with real lastmod | PASS: llms.txt lists /prices, /business, /ai, /press, /en/press and the 2026 comparison page; 97 sitemap URLs (pages 38, guide 52, journal 7), lastmod from git dates (commits whose output was byte-identical are skipped) |
| 8 | Entity check (title suffix, `#organization`) | PASS: 100 pages, 0 problems |
| 9 | Fonts (font-race CLS fix) | PASS: 0 Google Fonts requests on guide pages; `/fonts/readex-pro-v27-*` served `public, max-age=31536000, immutable`, other `/fonts/*` `max-age=2592000` |

### 0.1 Lighthouse mobile (production, default emulation)

Host load during the runs: 6.9 to 19 (other sessions; benchmarkIndex 842 to 1,704). Phase B ran at load 5 to 40, so TBT is noisy in both.

| Page | Phase B | Phase D (5 runs) |
|---|---|---|
| / | 69 (2 runs), LCP 2.5 s, CLS 0 | median **84** (55, 67, 85, 86, 84), LCP 2.62 s, CLS 0 in 5 of 5, TBT median 428 ms |
| /prices | median 91 (74 to 95), LCP 2.06 s, CLS 0 in 4 of 5 (one 0.29) | median **98** (98, 99, 98, 98, 99), LCP 1.34 s, CLS 0 in 4 of 5 (first run 0.061, cold edge cache for the new font files right after the deploy) |
| /private | median 90 (85 to 96), LCP 1.33 to 1.41 s, CLS 0 | median **99** (66, 99, 99, 99, 99), LCP 1.28 s, CLS 0.000 to 0.003 |
| /guide/faq | 96, 95, 78 (CLS 0 in 2 of 3, one 0.27) | **99, 98, 100**, LCP 1.35 s, CLS 0 in 3 of 3 |

No page is worse. The first run of / and of /private were slow on TBT (host CPU, lowest benchmarkIndex); LCP and CLS did not move.

### 0.2 IndexNow

`node scripts/seo/indexnow.mjs --urls … --send` at 01:22 (+03): **95 URLs, HTTP 200**. Key file `/9a67e4ee55cd5b87ddd68469c337fb71.txt` is live (200, text/plain). The 95: every URL changed or added since the FIXES run (`5494433^`), the FIXES carry-overs (/press, /en/press, /start, the FIXES Phase 1 guides, the 11 /work-english field pages) and the 301 sources (/pricing, /guide/pricing, /guide/best-online-english-academy-saudi, /guide/english-for-work, the 6 retired articles). From now on `.github/workflows/indexnow.yml` submits the URLs of every push to main.

## 1. What was wrong and is fixed (one line each)

Before Phase 3 (FIXES run, 2026-12-09, `5494433`, `614d4dd`): free-trial wording removed from guides, articles and /start; /press and /en/press created. Phase A audited both.

**Phase A: corrections**
1. Free trial / free meeting still offered in places: removed; only the negated «ما عندنا حصة تجريبية مجانية» remains, and the build now fails on the retired phrases.
2. The join flow read "contact first, free meeting" («قبل أي دفع يتواصل معك فريقنا»، «لقاء مبدئي مجاني»): now waiting list + quick level test for groups and the paid meeting for private, everywhere.
3. /try was called «تمرين ذاتي» or a free lesson: now «نموذج وحدة».
4. /guide/step: no score promise; STEP is a standalone course, details and price on contact (Ali's correction of 2026-12-09).
5. Unsupported claims removed: «معتمدون», «بمعايير عالمية», the native-speaker sessions (now «المرشد الأكاديمي»), /private «≈ 3 شهور في شهر» (now «5 لقاءات كل أسبوع»). The homepage logo band label now reads «بعض طلابنا يعملون أو يدرسون في هذه الجهات»; the logos were not touched.
6. Competitor figures on the Preply, EF, Berlitz, Passion and course-prices pages re-checked on the live sources and dated (stale EF Black Friday citation replaced).
7. The mistakes-data page was tightened and its aggregate counts published as a JSON file.
8. 23 guides rewritten in Saudi second person; the "auto-renews" sentence replaced by the billing wording in FACTS.
9. Organization schema, llms summary and meta descriptions aligned with FACTS; /partners «باقات تبدأ من 500 ريال» replaced.

**Phase B: money pages and entity**
10. No canonical price page: /prices (answer-first, table, price per class, Course/Offer schema); /pricing, /guide/pricing, its slash form and its .md each 301 there in one hop; every internal price link repointed.
11. No page for companies: /business.
12. Nothing for AI assistants and journalists to quote, and look-alike brands: /ai, with a "who we are not" section (fluentia.us, the Skool community, «Talaqa» apps).
13. /press had the brand twice in its title and old price links: fixed, plus the waiting-list line and a link to /ai.
14. /private had no answer-first paragraph or Service schema: added (Service with 2 Offers, 4 new FAQ items), placed so it causes no layout shift.
15. Homepage: sub-H1 naming «أكاديمية طلاقة», «آخر تحديث», footer links to prices, companies, press and /ai.
16. Guide, article and journal titles now end «| طلاقة» (was inconsistent).
17. The waiting-list line «نستقبل طلاب جدد باستمرار، والمقاعد محدودة…» is on every guide CTA and money page.
18. Organization schema gained slogan and knowsAbout; `wikidata-item.json` updated.
19. `npm run seo:lastmod` dropped every key it did not map: it now keeps them, and maps /waves and /executive.
20. /prices layout shift from late Latin font subsets: preloaded (finished in D, item 39).

**Phase C1 to C3: content**
21. No honest, dated comparison of Saudi options: /guide/online-english-academies-saudi-compared-2026 (9 providers in 11 rows, a price only when the provider's own page shows it, and it says plainly where others are better).
22. /guide/best-online-english-academy-saudi competed with it: merged, 301 in one hop.
23. Female-trainer, British Council, Wall Street English and Yalla questions had no page: 4 new pages (no promise beyond what /join asks).
24. IELTS, scholarship and free-course questions had no page: 6 new pages, every figure from an official page, logged with date and quote.
25. Job-market, EF EPI, ChatGPT, Aramco, pronunciation and workplace (emails, presentations, meetings) had no page: 8 new pages; workplace-english-phrases is their hub.
26. New pages credit the Organization as author (template option).
27. Meeting fee said 50 SAR by transfer on SEO pages while /meeting said 53 by card: 53 by card on every SEO page, and the homepage FAQ schema equals its visible text again (the payment page /join/meeting/<token> is question 3).
28. The cities page now has the EF EPI city scores, from EF's own page.

**Phase C4: quick wins**
29. The interview guide did not match the search wording, and an article duplicated it: retitled «أسئلة مقابلة العمل بالإنجليزي وأجوبتها», the article's 15 model answers moved in, article 301s.
30. speaking-fluency and english-from-zero titles and H1s now use the search wording («تحسين المحادثة…», «كورس إنجليزي من الصفر للكبار (تأسيس)»).
31. The course-prices page lacked verified competitor rows: British Council, EF Riyadh and Al-Faisal added from their own pages (plus a dated note on the engineers' council offer).
32. how-long had no authoritative source: Cambridge guided learning hours.
33. /guide/ielts mixed information and selling: now the information hub; /guide/ielts-private-training is the sales page.
34. The private and "how to choose / cities" clusters competed with each other: each page re-angled to one intent, no 301s.
35. english-for-work duplicated english-for-employees: merged, 301 in one hop.
36. /stories was indexable with 1 story: noindex until it has 3 real stories (switches back by itself).

**Phase D: regenerate and verify**
37. llms.txt, llms-full.txt, the .md mirrors and the 3 sitemaps regenerated; lastmod comes from git and skips commits whose output did not change.
38. IndexNow had never run for the FIXES changes: 95 URLs submitted.
39. Guide-template font race (Google Fonts CSS against the font files) still shifted some loads (Phase B: 1 run in 5 on /prices, 1 in 3 on /guide/faq): Readex Pro self-hosted with same-origin preloads, no Google Fonts, long cache rules for `/fonts/*`.
40. The self-study price was typed as «500» on 15 guide pages: now taken from `prices.js` (output unchanged).
41. The entity check still expected the old title suffix: accepts «| طلاقة» on /guide, /articles and /journal.
42. Arabic-Indic digits on article dates and on /partners (steps, form, commission calculator): Western digits.
43. FACTS.md did not describe what the pages print since the P6 price change (gross prices, card first) or where the homepage impact numbers come from: rows added.

## 2. New URLs

**Money and entity pages (B)**
- https://fluentia.academy/prices («أسعار دورات الإنجليزي أونلاين 2026»)
- https://fluentia.academy/business (للشركات)
- https://fluentia.academy/ai (معلومات للذكاء الاصطناعي والصحافة)

**Guides, C1 (5)**
- https://fluentia.academy/guide/female-english-tutor-online
- https://fluentia.academy/guide/online-english-academies-saudi-compared-2026
- https://fluentia.academy/guide/fluentia-vs-british-council
- https://fluentia.academy/guide/fluentia-vs-wall-street-english
- https://fluentia.academy/guide/fluentia-vs-yalla-english

**Guides, C2 (6)**
- https://fluentia.academy/guide/scholarship-english-requirements
- https://fluentia.academy/guide/ielts-requirements-saudi-universities
- https://fluentia.academy/guide/ielts-for-nurses-health-saudi
- https://fluentia.academy/guide/ielts-test-fee-saudi
- https://fluentia.academy/guide/ielts-academic-vs-general
- https://fluentia.academy/guide/free-english-courses-saudi

**Guides, C3 (8)**
- https://fluentia.academy/guide/english-saudi-job-market-stats
- https://fluentia.academy/guide/saudi-english-proficiency-ef-epi
- https://fluentia.academy/guide/learn-english-with-chatgpt
- https://fluentia.academy/guide/english-work-emails
- https://fluentia.academy/guide/english-presentations
- https://fluentia.academy/guide/english-meetings-calls
- https://fluentia.academy/guide/aramco-english-requirements
- https://fluentia.academy/guide/english-pronunciation-arabic-speakers

**Data (A)**
- https://fluentia.academy/data/fluentia-english-mistakes-2026-12.json (aggregate counts behind /guide/saudi-english-mistakes-data)

Every page has a `.md` twin (append `.md`) and is in llms.txt, llms-full.txt and the sitemap. That is 22 new pages and 1 data file.

**Upgraded, not new:** /press and /en/press (created by the FIXES run), /private, the homepage, /guide/ielts, the interview guide, english-for-employees, english-course-prices-saudi, how-long-to-learn-english.

**301s (one hop each):**
- /pricing, /guide/pricing, /guide/pricing/ → /prices; /guide/pricing.md → /prices.md
- /guide/best-online-english-academy-saudi (bare, `/`, `.md`) → /guide/online-english-academies-saudi-compared-2026
- /guide/english-for-work (bare, `/`, `.md`) → /guide/english-for-employees
- /articles/اسئلة-مقابلة-عمل-بالانجليزي → /guide/english-for-job-interviews

**Added by another session (Sprint 100K P5, `17fa41e`), not by this plan:** /executive and /waves.

## 3. NEEDS-ALI, consolidated

117 numbered items plus some unnumbered ones in `NEEDS-ALI.md`, merged into 32 questions. Refs: `#n` = item in `NEEDS-ALI.md`; `S1`–`S5` = its «Still open» list of 2026-11-14; `FX` = the unnumbered FIXES items. Items 1 to 13 are in the order the orchestrator set; the rest follow by impact.

1. **متحدث أصلي:** شلنا «جلسة مع متحدث أصلي» من كل الصفحات، وصارت «جلسة ممارسة مع المرشد الأكاديمي». فيه فعلاً متحدث أصلي يقدّم جلسات؟ لو فيه، أرسل الصياغة. (#57)
2. **«د.» قبل اسمك:** الأدلة وllms.txt والـschema تقول «علي الأحمد»، وصفحات الموقع (الرئيسية، /private، /meeting) تقول «د. علي الأحمد». أيهم نعتمد في الكل؟ (#42، #58)
3. **الدفع بالبطاقة عبر ميسّر:** الصفحات الحين تقول إن اللقاء والاشتراك يندفعون «بمدى أو Apple Pay أو البطاقة عبر صفحة آمنة من مُيسّر، والتحويل البنكي خيار ثانٍ بنفس السعر». البطاقة شغّالة للمشتركين الحقيقيين؟ والتحويل يبقى خيار ثاني؟ صفحة /join/meeting/<token> لسه تعرض الآيبان ورفع الإيصال جنب رابط البطاقة، و/terms و/subscription-policy تشرح تجديد تلقائي عبر ميسّر: نعدّلها؟ (#12، #37، #59، #106، #107، #117)
4. **التعلّم الذاتي 500:** نخليها في الصفحات العامة؟ تنشرى مباشرة أو «بعد مكالمة قصيرة»؟ مساعد المحادثة والنطق بالذكاء الاصطناعي فيها لسه شغّال؟ وكرتها فوق باقي الباقات في الرئيسية: ننزّله؟ (#16، #40، #63، FX)
5. **الضريبة:** /meeting تقول «شامل الضريبة»، و`legal.js` يقول إن المنشأة غير مسجّلة في الضريبة. أيهم الصحيح؟ ونكتب في /prices إن الأسعار نهائية، أو لا؟ (#70، #107)
6. **أسعار الشركات:** فيه سعر للمقعد أو خصم حسب عدد الموظفين؟ وش يحتوي تقرير الموارد البشرية، وكل كم يوصل؟ تصدرون فاتورة أو عقد باسم الشركة؟ وأرقام /executive (7,000 ريال، 30 يوم بجلسة خاصة كل يوم، الشركات من 3 موظفين) صحيحة ننقلها لـFACTS و/ai؟ (#31، #71، #75)
7. **رابط /try:** نخليه في الرئيسية وصفحات إنجليزي العمل؟ الموقع يسمّيه «نموذج وحدة»، وصفحة المنصّة عنوانها «درسك الأول». أي اسم تبي؟ (#33، #61، FX)
8. **رسوم اللقاء المبدئي:** كل الصفحات تقول 53 ريال بالبطاقة أو Apple Pay، شاملة الضريبة ورسوم الدفع، تنخصم كاملة من أول شهر، وللخاص فقط. صح؟ (#105)
9. **الأسعار الجديدة:** من 9 ديسمبر كل صفحة تطبع الأسعار من جدول الأسعار: أساس 780، تميّز 1,555، الفردي 2,070، المكثّف 3,100 («من 780 إلى 3,100»). أنت أكّدت قبل 750 و1,500 و2,000 و3,000. هذي الأسعار المعلنة النهائية؟ وسعر الحصة في /prices صار 98 و130 و259 و258، و155 للقاء: نعتمده؟ والفردي فعلاً 8 حصص خاصة بالشهر؟ (#69، #116)
10. **طلب مدرّبة:** نموذج /join يسأل «مدرب ولا مدربة؟». لو اختارت «مدربة»، نضمن لها مدرّبة في القروب والخاص؟ فيه انتظار؟ تقدر تطلب مرشدة أكاديمية؟ واللقاء المبدئي معك: ينفع صوت بس أو بحضور موظفة؟ (#5، #76، #78، #80)
11. **قروبات نسائية:** القروبات للنساء فقط، للرجال فقط، أو مختلطة؟ ما نكتب أي شي لين ترسل الجملة. (#5، #77)
12. **التوفل في /join:** سؤال الهدف فيه خيار TOEFL، وكل الصفحات تقول «ما نقدّم تحضير التوفل». نشيله؟ نخليه لقياس الطلب بس، ويقول الرد إننا ما نقدّمه؟ أو صرتوا تقدّمونه؟ (#84)
13. **بطاقة «المحادثة مع ليلى» في الرئيسية:** الميزة مخفية عن الطلاب من 6 أكتوبر، والبطاقة لسه في عرض المنصّة. نشيلها؟ (#68)
14. **بيانات Search Console وBing:** صدّر تقرير الأداء (الاستعلامات والصفحات، آخر 90 يوم) إلى Downloads. بدونه ما نقدر نقيس أثر المرحلة ولا نحسم التداخل الباقي بين الصفحات. (#48، #56)
15. **التقييمات والقصص:** عندكم ملف Google Business Profile أو Bing Places باسم «أكاديمية طلاقة»؟ مين يملكه؟ وأرسل قصص طلاب حقيقية بموافقتهم: /stories مخفية عن البحث لين توصل 3 قصص، وفيها الحين وحدة. (S3، #47، #115)
16. **مدة الحصة بالدقايق** (القروب، الخاص، جلسة الممارسة)؟ صفحات المقارنة تكتب «غير منشورة». (#1، #82)
17. **المواعيد:** «بعد 8 مساءً» لكل القروبات وكل الأيام؟ أي أيام؟ يقدر الطالب ينتقل لقروب ثاني؟ ومواعيد الفردي بالاتفاق؟ (#2، #3، #41)
18. **الصغار:** /join فيه «لابني أو بنتي» ويسأل عن الصف الدراسي، والصفحات كلها تقول «للكبار». تقبلون أقل من 18؟ أطفال؟ (#27، #83)
19. **الشهادة:** فيه شهادة في نهاية المستوى؟ وش مكتوب فيها، ومين يصدرها؟ (#23، #85)
20. **الآيلتس:** التحضير بس في الفردي والمكثّف، مو في أساس وتميّز؟ فيه اختبارات تجريبية كاملة بتقدير الدرجة؟ تجهّزون للـGeneral Training مع الـAcademic؟ وOET؟ (#29، #38، #101، #102)
21. **الكاميرا ولغة الشرح:** الكاميرا اختيارية في الحصص؟ والمدرب يشرح بالعربي للمبتدئين؟ (#6، #7، #79، #81)
22. **الغياب والتسجيل:** الحصة اللي تفوت لها تعويض، أو التسجيل بس؟ وتسجيل الحصة موجود في كل الباقات؟ (#4، #10)
23. **تفاصيل الاشتراك:** الفردي يشمل المنصّة كاملة؟ لو انضم في نص الشهر وش يصير؟ فيه خصومات؟ ننشر عن «التوقف المؤقت»؟ (#14، #15، #18)
24. **الهوية النظامية:** رقم السجل التجاري أو الاسم النظامي اللي ينفع ننشره؟ وأي إيميل للعملاء: hi@fluentia.academy ولا fluentia.sa@gmail.com؟ (#21، #24)
25. **الحسابات:** @fluentia_ حساب حقيقي للأكاديمية؟ نربط @qxsali بصفحتك؟ فيه LinkedIn أو YouTube؟ (#25، #44، #53)
26. **خارج السعودية:** تقبلون طلاب من الخليج ومن برّا؟ الـschema الحين تذكر دول الخليج. (#28، #52)
27. **الأسماء في /ai:** fluentia-academy.com وfluentiaacademy.com وcoursetakers: لكم علاقة فيها؟ ونخلي fluentia.us وSkool «Fluentia English Academy» وتطبيقات «Talaqa» مذكورة كجهات مو تابعة لنا؟ (#36، #72)
28. **عنك:** صورة ونبذة بسطر لـ/about و/press؟ ننشر إن البداية كانت «English Class with Ali» في 2021؟ وتبي أسماء مدربين في /about؟ (S2، #43، #49، #50، FX)
29. **ملف الإعلام:** صور الشاشة في /press فيها صورة بروفايل حقيقية: ننشرها أو نبدّلها؟ وتبي شروط لاستخدام الشعار؟ والنسخة الفاتحة من الشعار تمام؟ (FX)
30. **بيانات الأخطاء:** ملف /data (أرقام مجمّعة بدون أسماء) منشور: موافق؟ وحسابات الاختبار والموظفين مستبعدة من الجدول؟ (#54، #65)
31. **الصفحات القديمة:** الصفحات المخفية عن البحث (/home-v1، /journey، /start/form وغيرها) فيها الكلام القديم: نحوّلها، نخفيها، أو ننظّفها؟ ورابط /start لسه مستخدم في الإعلانات أو QR؟ (#45، #64)
32. **تأكيدات صغيرة:** «5 لقاءات كل أسبوع» في /private (#66)؛ شعار «انجلش يبيض وجهك» في الـschema (#73)؛ عنوان /prices بالاسم الكامل (#74)؛ مدة التقديم «6 إلى 8 دقايق» أو «نحو 5 دقائق» (#88)؛ قروب Pre-A1 كل شهر؟ (#8)؛ متابعة أساس شهرية أو يومية؟ (#9)؛ مؤهلات المدربين (#11)؛ الجلسة التشخيصية في المكثّف ضمن الـ12 حصة؟ (#17)؛ حصص تميّز الخاصة تنفع لتجهيز المقابلات؟ (#19)؛ تطبيقات الجوال (#32)؛ وقت الرد في الفردي (#34)؛ ساعات كل مستوى (#35)؛ عرض هيئة المهندسين مع EF لسه موجود؟ (#114)؛ برنامج إنجليزي مدعوم من هدف أو دروب (#97)؛ مصدر لشرط هيئة التخصصات الصحية (#90)؛ إضافة book_meeting كحدث رئيسي في GA4 (S5).

**FYI, no answer needed:** competitor figures re-checked and dated, re-check by March 2027 (#67, #86, #89); the 3 merges and their 301s (#87, #113); C2/C3 source notes and conflicts kept off the site (#91 to #96, #98 to #100, #103, #104, #108, #109, #111, #112); «معتمدون» is gone and build-blocked, so send an accreditation only if one exists (#22); the old ratings («4.9★», «+50 طالب») are gone from /about and /start (#26); /meeting is indexable and /tour is noindex (#39, #46); STEP is settled as a standalone course (#30); `alternateName` «طلاقة أكاديمي» left out (#51); the pronunciation page uses a study because our log has no sound category (#110); S1 (homepage direction) is probably closed since the «الفجر» homepage went live on 14 November; S4 (STEP format) is handled on /guide/step (40/40/20 from the official page, checked September 2026, with the older 40/30/20/10 noted), so re-check it on the ETEC page when the STEP course details come; #55 is superseded (the group path has no meeting).

**Deliberately not asked:** #62 (logo band). Ali said on 2026-11-14 to keep the band and not flag it again; Phase A changed only the label wording, and the logos were not touched. Leave it out of the report to Ali.

**To-dos outside this repo (no decision needed):** the app.fluentia.academy shell meta still says «احجز لقاءك المبدئي المجاني» (#60, fluentia-lms `index.html`); /start/form still shows Arabic-Indic digits (noindex, another session's `StartPage.jsx`); the homepage impact band (12,000 / 8,700 / 7,900 / 500) is a 2026-11-16 snapshot and needs a refresh before anyone quotes it elsewhere (FACTS row).

## 4. Next 10 page ideas

Evidence is Google autocomplete (`docs/seo/audit-2026-12/keywords-raw.json`, 2026-12-08): the count is how many seed queries returned the suggestion, not search volume. Check each against Search Console (#14 above) before writing.

1. **`/guide/ielts-vs-step`: «آيلتس أو ستيب؟ الفرق وكم يعادل كل واحد».** 13 suggestions («ايلتس او ستيب»، «وش افضل ايلتس ولا ستيب»، «ايلتس كم يعادل ستيب»، «درجات ستيب مقابل ايلتس»). Most ask which one to take or how they differ, not only the equivalence that /guide/step already covers in its short «درجة ستيب كم تعادل آيلتس؟» section: the new page owns «which one», and that section links to it. The sources are already logged (KSU table IELTS 6 = STEP 83, and the 85 conflict in #99). Leads to both real offers: IELTS in the private packages, and the standalone STEP course.
2. **`/guide/ielts-test-centres-riyadh-jeddah-dammam`: «حجز اختبار الآيلتس في الرياض وجدة والدمام».** 31 test and booking suggestions in 10 cities («ايلتس الرياض»، «حجز ايلتس الرياض»، «idp ايلتس الرياض»، «اختبار ايلتس جدة»، «حجز ايلتس الخبر»، «اختبار ايلتس المدينة المنورة»), plus 7 for an IELTS course or teacher in a city. Built from the IDP and British Council centre pages. If Search Console shows the fee page already ranks for these, grow its cities section instead.
3. **`/guide/ielts-study-plan`: «خطة مذاكرة الآيلتس: شهر أو 90 يوم».** Suggestions «خطة ايلتس»، «خطة ايلتس 90 يوم»، «خطة ايلتس شهر», plus «هل ايلتس صعب» (3) as an FAQ. Built on the ielts.org test-format pages already logged in `sources-phase3.md` and the Cambridge guided hours on how-long. CTA: private IELTS.
4. **`/guide/fluentia-vs-al-faisal`: «طلاقة أو أكاديمية الفيصل؟».** 8 suggestions («اكاديمية الفيصل انجليزي»، «اسعار»، «دبلوم»، «نساء»، «رجال»). The figures are already logged in C1 and C4: 748 SAR per online level of 40 hours, 1,495 in person, the TVTC certificate. Say plainly where Al-Faisal is better.
5. **`/guide/english-daily-study-plan`: «خطة تعلم الإنجليزي للكبار: ساعة يومياً».** Suggestions «كيف تتكلم انجليزي من الصفر في ساعة يوميا» (3)، «تعلم محادثه يوميه انجليزي» (2)، «خطة تعلم انجليزي»، «جدول تعلم انجليزي». Uses the Cambridge figure of about 200 hours per level for an honest timeline, and links /level-test and /verbs.
6. **An explicit «اختبار تحديد مستوى ستيب» answer on /guide/step (FAQ + short section).** «اختبار تحديد مستوى انجليزي ستيب» (9) is one of the strongest suggestions in the level-test cluster (cluster 9 in `keywords.md`). /guide/step links /level-test only inside its prep-plan section. Say honestly that /level-test measures CEFR, not a STEP score, and route to /level-test and the STEP course.
7. **`/guide/english-course-for-women-online`: «دورة إنجليزي أونلاين للبنات».** 16 «معهد انجليزي … بنات / للبنات» suggestions, almost all for an in-person institute in a named city. **Only after #10 and #11 are answered**; otherwise extend /guide/female-english-tutor-online.
8. **«كم سعر مدرس الإنجليزي الخصوصي؟»: a section on english-course-prices-saudi, or its own page if Search Console shows demand.** «كم سعر مدرس خصوصي انجليزي» (4) is the strongest suggestion in the price cluster (cluster 2), and no page answers it today. Use only published figures: Fluentia's price per private class from `prices.js` (after #9), the platforms' own pages (Preply: prices vary by tutor; Cambly publishes no one-to-one price), and say plainly where nothing is published.
9. **Mistakes data, release 2:** a dated 2027 JSON and a refreshed /guide/saudi-english-mistakes-data (`scripts/seo/mistakes-data.mjs`). AI assistants cite dated data. Needs #30 answered first (test and staff accounts excluded).
10. **«تجارب طلاب طلاقة» (reviews and stories).** «fluentia academy reviews» is a suggestion. **Blocked** until there are real reviews and 3 consented stories (#15). Never invent reviews or a rating.

Reserves: `/guide/fluentia-vs-cambly` («دورة / تعلم انجليزي كامبلي», 2 suggestions; Cambly rows already in the C1 log); `/en/prices` («fluentia academy fees», 1 suggestion; English prices already sit in the /guide/en-about table, so only after #9); a 12th /work-english field page for tourism and hotels («كورس انجليزي سياحة وفنادق», «تعلم انجليزي للسفر», 1 each).

# HANDOFF — SEO/GEO money-pages strike (fluentia-site)

**Brief (source of truth, read it in full):** `/Users/dr.ali/Downloads/FLUENTIA-SEO-MONEY-PAGES-STRIKE.md`
**Worktree (private to this run):** `/private/tmp/claude-501/s/801215288399/scratchpad/wt`
**Branch:** `feat/seo-money-pages` (cut from origin/main 71dd6f6, 2026-12-18). Push the branch after each phase:
`git push -u origin feat/seo-money-pages`. Only phase 7 ships to `main`.
**Do NOT work in `~/projects/fluentia-site`** (shared tree, 385 behind, other WIP). Don't touch fluentia-lms or Supabase.

## Rules every phase must follow
- Stage precise paths (`git add <paths>`), never `git add -A` / `.` / `-u` (hook blocks it). No `--force` push.
- Read repo `CLAUDE.md` + README "Routing" before adding any route: new routes must be classified in
  `scripts/cloudflare-routing.mjs` or the build fails. Look at how existing pages (e.g. /private, /prices, /guide/*,
  `scripts/build-guide.mjs`, `scripts/prerender-meta.mjs`, `content/`) are built and reuse that pattern.
- Facts (brief §5) apply to every word you write: Saudi trainers (men & women) who explain in Arabic when needed;
  practice with «مرشدون أكاديميون» (English only, never «مدربين», no native-speaker claim); prices monthly:
  أساس 780 · تميّز 1,555 · التدريب الفردي 2,070 (IELTS included) · المكثّف 3,100; initial meeting with «د. علي» 53 SAR
  only for الفردي/المكثّف, never free. Founder is always «د. علي». Never: guarantees, «تجربة مجانية», free meeting,
  refunds, Telegram, «شامل الرسوم», 500 / 1,200 packages, 208/260/312, accreditation claims, fake numbers,
  invented testimonials, a start date, payment fees. Location: «أونلاين، نخدم الرياض وكل المملكة»; legal address
  stays Madinah. Flat solid colours only (no gradients/glow/blur). Natural Saudi Arabic.
- Don't change URL / H1 / title of pages that already rank (brief §3 list, /guide/english-for-employees title words,
  /guide/english-course-prices-saudi title, /guide/private-english-teacher-online URL + H1 keyword).
- Builds are expensive: run at most ONE `npm run build` per phase, only if the phase added routes/pages; otherwise
  run the specific check scripts (`node scripts/check-jsonld-all.mjs` etc.) if they work without a build.
- Record in this file: decisions, files changed, commit hash, blockers, and any "old title → new title" pairs
  (phase 7 needs them for the final report).

## Phases

### P1 — Discovery + remove founder Person schema (brief §1) — DONE (commit 3a992e9)
- Map how pages/routes/guides/sitemaps/llms/IndexNow work; write the map in "Notes" below for later phases
  (where content lives, how to add a root page with prerendered meta + JSON-LD, which sitemap, where checkout
  fallback/WhatsApp fallback for /checkout/asas lives, where /level-test is).
- For each §2 query, grep for an existing page that already targets it; record "create vs strengthen" decision.
- Do all of §1 (Person/founder removal everywhere incl. llms*.txt, about, en/about, press, ai; alternateName;
  disambiguation vs fluentlyacadmic.com and fluentia-academy.com).

### P2 — New money pages A: /english-course-online + /academy (brief §2 rows 1 and 4) — DONE
### P3 — New money pages B: /riyadh + /adults + homepage hero link to /adults + homepage «دورة طلاقة» in title/H2 (brief §2 rows 2, 3, 7) — DONE
### P4 — Strengthen /guide/private-english-teacher-online, /private («تدريب انجليزي فردي»), /guide/ielts-private-training + its inbound links (brief §2 rows 5–6) — DONE
### P5 — Convert existing traffic: CTA boxes + in-text links on the 10 pages (brief §3) + CTR title/meta rewrites (brief §4) + 3–6 inbound links into each new page — DONE
### P6 — Fact consistency sweep (brief §5) + sitemaps lastmod, llms.txt / llms-full.txt, robots.txt check (brief §6, except IndexNow) — DONE
### P7 — Self-check (brief §7), rebase on origin/main, ship to main, verify deploy serves new content, curl every new URL (200, one H1, title, meta, self-canonical, JSON-LD parses), IndexNow ping (print code), write FINAL REPORT section below — TODO

## Notes (decisions, discovery map)

### How pages work (P2/P3 must follow this; NO router/cloudflare-routing change needed for new root pages)
- **New root money pages = ONE markdown file** in `content/guide/<slug>.md` with front-matter `path: /english-course-online`, `kind: page`
  (pattern: `content/guide/business.md`, `pricing.md` -> /prices, `ai.md` -> /ai, `press.md`). `scripts/build-guide.mjs` (in `npm run build`)
  emits `dist/<path>.html` (static HTML, Pages serves it extension-less natively), `.md` mirror, llms.txt/llms-full.txt entries, Article/WebPage + BreadcrumbList
  + FAQPage JSON-LD (the last `## أسئلة شائعة` section = FAQ schema verbatim, `### question` + answer), and appends the URL to `dist/sitemap.xml`.
  Front-matter keys: slug, path, kind: page, order, section (core|intent|decision|learn|trust), title (`titleExact: true` = final <title>, else brand suffix «| طلاقة» added), description (140-160), h1,
  crumb, summary (<=140, goes to llms.txt), datePublished, dateModified, related (>=3 guide slugs), cta (home|private), howto, lang. `{{price:asas|tamayuz|fardi|fardi_intensive|meeting}}` placeholders inject official prices (src/content/prices.js: 780/1555/2070/3100/53).
  Markdown subset: ##/### , lists, tables, **bold**, [t](/p), > callout; no raw HTML. Template adds booking box + related links itself.
- **Course/Service + Offer JSON-LD is NOT produced by md pages** (only Article/WebPage + Breadcrumb + FAQ). For P2/P3 add an extra-JSON-LD hook: see `scripts/guide/extra-slots.mjs` and `coursesLd()` in `scripts/guide/org.mjs` (Course+Offer per package, already used for /prices) - read both before building; extend build-guide for per-page `schema`/extra LD if no hook exists (front-matter `schema:` only changes the WebPage @type).
- **Content gates in build-guide.mjs** that will FAIL the build: `FORBIDDEN` (تيليجرام/telegram, حصة تجريبية, درس مجاني ...) and `RETIRED` (30 ثانية, «لقاء مبدئي مجاني», 500 package, native speaker, معتمدون, bare علي الأحمد, raw 750/1,500/2,000/3,000 SAR amounts, VAT/ضريبة, self-study tier...). Per README voice rules «دورة/معهد» appear only in h2/h3/FAQ questions or the title quoting searches (existing titles do use «دورة» e.g. riyadh page), never in body prose; first mention «أكاديمية طلاقة (Fluentia Academy)».
- **React/SPA routes** (e.g. `/private`, `/level-test`, `/about`, `/`): meta in `src/content/seo.js` `PAGE_SEO` (title/description/og; `PRERENDER_ROUTES = keys`); body in `src/pages/*`. Adding a `<Route>` requires classification in `scripts/cloudflare-routing.mjs` (avoid; use md pages instead). Homepage title today: «تعليم إنجليزي أونلاين للكبار في السعودية | أكاديمية طلاقة» (seo.js "/" AND index.html line 13 AND og/twitter blocks in index.html SOCIAL_META - keep in sync; prerender-meta.mjs checks them). Homepage H2/hero is in `src/pages/landing-v2/*` / homepage components (find via `grep -rn` when P3 starts).
- **Sitemaps:** `public/sitemap.xml` (static list: /private, /level-test ...) + md pages auto-appended by build-guide; `scripts/build-sitemaps.mjs` splits into sitemap-pages.xml / sitemap-guide.xml (/guide/* and /en/about) / sitemap-journal.xml, lastmod = `scripts/seo-lastmod.json` (git-derived; `npm run seo:lastmod`) else the md dateModified. New root md pages land in sitemap-pages automatically; changed React pages need a manual lastmod entry (seo-lastmod.json key = path).
- **llms.txt / llms-full.txt are GENERATED** by build-guide (`llmsHead()` key facts + per-page lists by `section`; "Other pages" list is hard-coded around line 810: add new root pages' line there or via md `section`). No static llms in `public/`.
- **robots.txt** (`public/robots.txt`, updated 2026-12-17): one group, all of OAI-SearchBot, ChatGPT-User, PerplexityBot, Google-Extended, Bingbot, Googlebot `Allow: /`; nothing new blocked. P6 only needs to re-confirm.
- **IndexNow:** `scripts/seo/indexnow.mjs --urls /a,/b --send` (key file `public/9a67e4ee55cd5b87ddd68469c337fb71.txt`; also `.github/workflows/indexnow.yml` runs after pushes to main).
- **Checks:** `node scripts/check-jsonld-all.mjs`, `check-home-jsonld.mjs`, `check-faq-jsonld.mjs` all need `dist/` (a build). `scripts/seo/entity-check.mjs` and `weekly-check.mjs` run against dist/live. node_modules not installed in this worktree (`npm ci` needed before the single build in P2/P3).
- **Level test:** `/level-test` (SPA, `src/pages/level-test-v2`, seo.js entry). **Checkout:** `/checkout/<asas|tamayuz|...>` = `src/pages/checkout/CheckoutPage.jsx`; the payments-paused/backend-down fallback is the `down` branch (~line 350): text «الدفع من الصفحة متوقف مؤقتاً. راسلنا ونرسل لك رابط الدفع مباشرة.» + button «كمّل اشتراكك على واتساب» -> `checkoutWhatsAppUrl(label)` in `src/lib/siteCheckout.js` (wa.me/966558669974, message «السلام عليكم، أبي أشترك في <pkg>. أرسلوا لي رابط الدفع.»). New-page CTA = /level-test button + `/checkout/asas`-style link per package (or the same wa.me message) - in md pages write plain links `/level-test`, `/checkout/asas`, `/checkout/tamayuz`, `/prices`, `/private`.

### P1 §1 result (founder schema)
- Removed: homepage `Person` JSON-LD block + Organization `founder` (index.html, `scripts/guide/org.mjs` PERSON_LD/ALI_ID deleted), `<meta name=author>` -> «Fluentia Academy». All Article/WebPage `author` now `{@id: #organization}` (build-guide + AboutPage, ArticlePage, JournalArticle, LevelTestV2, WorkEnglishPage). build-guide now FAILS if index.html has any Person node / `"founder"` / `#ali`. seo/entity-check + weekly-check updated (no #ali expectations; a Person node is now a problem).
- Org `alternateName` now starts with ["أكاديمية طلاقة","طلاقة","Fluentia","Fluentia Academy", + existing extras]. Disambiguation (AR + EN, in ORG_LD `disambiguatingDescription` and guide FAQ sources) now also names fluentlyacadmic.com and fluentia-academy.com (index.html Org block regenerated from ORG_LD; verified byte-equal).
- Wording stripped from machine-readable/guide sources: "مؤسس / founder / founded by / على يد / أسسها" + «الأحمد» surname removed from content/guide/* (about, en-about, press, en-press, ai, pricing, how-it-works, private-*, ielts-private-training, ...), llms key-facts in build-guide.mjs, seo.js /about title («...وكيف تعمل») + elite meta. Table rows «المؤسس | ...» deleted. Kept: visible «د. علي» in meeting copy; journal byline now «د. علي الأحمد · مدرّب معتمد في القيادة والتطوير».
- NOT changed (visible SPA founder copy, decide in P6 or leave for Ali): homepage founder letter `src/pages/landing-v2/content.js` FOUNDER («أنا د. علي الأحمد... ومؤسس طلاقة منذ 2021»), `src/App.jsx:1010` «مؤسس الأكاديمية», V1/V5/journey founder sections (non-live variants), `src/pages/articles/ArticlePage.jsx` + JournalArticle visible byline «د. علي الأحمد» (name only, no founder word). docs/seo/* historical notes still mention founder (not served).

### §2 create-vs-strengthen decisions (existing content found by grep)
| Query | Existing | Decision |
|---|---|---|
| كورس انجليزي اونلاين | none targets it (pricing.md /prices title has «كورس إنجليزي أونلاين»; `english-conversation-course` = محادثة, different intent) | CREATE `/english-course-online` (md `kind: page`). Link in from /prices, english-conversation-course, online-english-saudi-arabia, pricing. Don't touch /prices title words beyond P5 CTR rewrite. |
| معهد/اكاديمية انجليزي اونلاين الرياض | `/guide/online-english-riyadh-jeddah-dammam` (title «دورة إنجليزي أونلاين في الرياض وجدة والدمام والخبر», 1060 words, multi-city) | CREATE `/riyadh` (Riyadh-first, «أونلاين، نخدم الرياض وكل المملكة», no branch claim). KEEP the multi-city guide (different intent) and link it -> /riyadh in its intro + «الرياض» mentions; link /riyadh -> that guide for Jeddah/Dammam. No redirect. |
| تعلم الانجليزي للكبار اونلاين | none (about.md/english-from-zero only mention «للكبار») ; homepage title has «للكبار» | CREATE `/adults`; homepage hero link -> /adults (P3). |
| اكاديمية انجليزي اونلاين | `how-to-choose-online-english-academy` («كيف تختار...»), `online-english-academies-saudi-compared-2026` (comparison), /about (identity) | CREATE `/academy` as the commercial "about the academy for searchers" page; differentiate from those (they are decision guides, /about is entity/legal). Link academy <-> /about, the 2 guides. |
| مدرس/معلم/دروس خصوصية انجليزي اونلاين | `/guide/private-english-teacher-online` (755 words, title «مدرس إنجليزي خصوصي أونلاين للكبار», h1 keeps «مدرس إنجليزي خصوصي أونلاين»; ranks #7 for ايلتس خصوصي - DO NOT change URL/H1 keyword), plus `private-english-lessons-online` (6 criteria), `female-english-tutor-online` | STRENGTHEN private-english-teacher-online (add «معلم إنجليزي أونلاين» + «دروس خصوصية» naturally, packages 2,070/3,100, grow to 900+ words, FAQ). Link in from private-english-lessons-online/female-english-tutor-online/group-vs-private. |
| تدريب انجليزي فردي | `/private` (seo.js title «مدرب إنجليزي خاص للموظفين أونلاين», page = src/pages/private) and `private-training.md` guide | STRENGTHEN /private: add «تدريب إنجليزي فردي» to its title/desc/H1-or-H2 (keep URL). Check private-training.md for cannibalisation; cross-link only. |
| مدرب ايلتس خصوصي / دورة ايلتس اونلاين | `/guide/ielts-private-training` (746 words, title «دورة IELTS خصوصي أونلاين: السعر والتفاصيل»), `/guide/ielts-preparation-online-saudi` (894 words, «تحضير آيلتس أونلاين بشكل فردي في السعودية» - overlapping), `/guide/ielts`, `ielts-test-fee-saudi`, `ielts-requirements-saudi-universities`, `scholarship-english-requirements` | STRENGTHEN ielts-private-training as THE page (target 1,200+ words: band targets, 4-8 week plan, 4 skills, IELTS inside التدريب الفردي 2,070, mocks, scholarship/university/visa). Make ielts-preparation-online-saudi link to it as the main page (do not duplicate; consider trimming/pointing). Add inbound links from the 4 pages named in the brief. |
| دورة طلاقة / منصة طلاقة | homepage only | P3: add «دورة طلاقة» to title/H2 of `/` (seo.js "/" + index.html <title> + SOCIAL_META + og, keep in sync; hero keeps `انجلش يبيض وجهك`). /en/about untouched. |

### Old title -> new title pairs (for phase 7 report)
**P5 title/meta (old -> new)**
- ielts-test-fee-saudi title: «رسوم اختبار IELTS في السعودية 2026: كم سعر الاختبار؟ | طلاقة» -> «رسوم اختبار IELTS في السعودية 2026: من 1,705 ر.س | طلاقة»; meta now leads with 1,705 ر.س computer / 1,075 ر.س one-skill retake.
- /prices title: «كم سعر كورس إنجليزي أونلاين في السعودية؟ | أسعار طلاقة» -> «سعر كورس إنجليزي أونلاين في السعودية من 780 ر.س | طلاقة»; meta: monthly prices + Saudi trainers who explain in Arabic.
- /business title: «تدريب إنجليزي للموظفين والشركات في السعودية | أكاديمية طلاقة» -> «تدريب إنجليزي للموظفين والشركات: مدربون سعوديون | طلاقة»; meta adds «يشرحون بالعربي».
- english-meetings-calls title -> «الاجتماعات والمكالمات بالإنجليزي: عبارات جاهزة | طلاقة»; meta adds Teams/Zoom + Saudi trainer practice.
- group-vs-private title -> «الحصص الجماعية أم الفردية؟ من 780 إلى 3,100 ر.س | طلاقة»; meta with prices 780 / 2,070.
- english-for-employees: meta only (Saudi trainers who explain in Arabic, groups after 8 pm from 780, individual from 2,070). english-course-prices-saudi: meta only.
- Homepage meta: «...ومنصة تتمرّن فيها بين الحصص. باقات شهرية تبدأ من 780 ريال.» (176) -> «...ومنصة للتمرّن بين الحصص. من 780 ريال شهرياً.» (134).

- (P3) homepage `/` title: «تعليم إنجليزي أونلاين للكبار في السعودية | أكاديمية طلاقة» -> «دورة طلاقة: إنجليزي أونلاين للكبار | أكاديمية طلاقة» (51 chars; index.html + seo.js; og:title unchanged)
- (P4) /guide/private-english-teacher-online <title>: «مدرس إنجليزي خصوصي أونلاين للكبار | طلاقة» -> «مدرس إنجليزي خصوصي أونلاين: دروس فردية بالعربي | طلاقة» (54; URL and H1 unchanged)
- (P4) /guide/ielts-private-training <title>: «دورة IELTS خصوصي أونلاين: السعر والتفاصيل | طلاقة» -> «مدرب IELTS خصوصي أونلاين: خطة 4 إلى 8 أسابيع | طلاقة» (52); H1 -> «دورة IELTS خصوصي أونلاين مع مدرب سعودي: السعر وخطة التحضير»
- (P4) /private <title>: «مدرب إنجليزي خاص للموظفين أونلاين | أكاديمية طلاقة» -> «تدريب إنجليزي فردي أونلاين مع مدرب سعودي | طلاقة» (48); H1 «مدرب إنجليزي خاص للموظفين، يدرّبك على مواقف شغلك» -> «تدريب إنجليزي فردي مع مدرب سعودي، على مواقف شغلك»; meta desc 132
- (P1) /about meta title: «من نحن: ما هي أكاديمية طلاقة ومن مؤسسها» -> «من نحن: ما هي أكاديمية طلاقة وكيف تعمل» (founder wording removal; /about is not in the brief's ranking list).

### Gotchas for later phases
- Worktree has no node_modules and no dist: run `npm ci` once, then ONE `npm run build` (runs build-guide checks incl. the new index.html no-Person assertion + check-jsonld-all). Not run in P1 (no routes added; ORG_LD vs index.html equality verified by script).
- Guide md edits in P1 touched 23 files' text only (founder wording); dateModified NOT bumped. P5/P6 should bump dateModified on pages they really change.

## Phase log

### P1 — DONE
- Did: discovery map + create/strengthen table (Notes above); removed founder Person JSON-LD and Organization.founder everywhere (index.html, org.mjs, build-guide, 5 React pages' Article author -> #organization); stripped founder wording from guide md sources, llms key facts (generated), seo.js /about title, elite/checkout copy; added fluentlyacadmic.com + fluentia-academy.com disambiguation; reordered alternateName; build-guide now asserts no Person/founder in index.html; entity-check/weekly-check updated.
- Files: index.html, scripts/guide/org.mjs, scripts/build-guide.mjs, scripts/seo/{entity-check,weekly-check}.mjs, src/content/{seo,eliteContent}.js, src/lib/siteCheckout.js, src/pages/{AboutPage,articles/ArticlePage,journal/JournalArticle,level-test-v2/LevelTestV2,work/WorkEnglishPage}.jsx, 23x content/guide/*.md (incl. README).
- Commit: 3a992e9 (code) + handoff commit (see git log). Pushed to origin/feat/seo-money-pages.
- Blockers: none. Not verified by full build (no node_modules/dist; deliberately skipped, see gotchas); syntax-checked with node --check and ORG_LD==index.html verified.

### P2 — DONE
- Did: added 2 md money pages (`kind: page`, 1,000-1,050 words each, one H1, FAQ 8Q): `/english-course-online` (title «كورس إنجليزي أونلاين بمدربين سعوديين من 780 ر.س | طلاقة», 55 chars; Course+Offer x4 JSON-LD) and `/academy` (title «أكاديمية إنجليزي أونلاين في السعودية | أكاديمية طلاقة», 53 chars; Service + OfferCatalog with 4 Offers). Both also carry WebPage + BreadcrumbList + FAQPage; built-in CTA box (/checkout/asas + /level-test + WhatsApp) comes from the template.
- Build hook added in scripts/build-guide.mjs: front-matter `ld: course|service` (+ optional `ldPackages: asas,tamayuz,fardi,intensive`) -> moneyCoursesLd / moneyServiceLd. P3 pages (/riyadh, /adults) can reuse it (`ld: service` or `course`).
- Verified in dist after one `npm run build` (exit 0, check-jsonld-all/faq/home OK): 200-able static html, 1 H1, unique title, meta desc (english-course-online shortened afterwards to 150 chars, not rebuilt), self-canonical, all JSON-LD parses, in sitemap-pages.xml + llms.txt; none of the banned strings in the 2 pages (208/312 only appear inside SVG path data).
- Files: content/guide/english-course-online.md, content/guide/academy.md, scripts/build-guide.mjs, this handoff.
- Not done (by design, P5): inbound links from related guides into the 2 new pages; llms "Other pages" needs nothing (md pages auto-listed by section). Note: running `node scripts/build-guide.mjs` alone on an existing dist fails ("no </urlset>"); use full `npm run build`.
- Blockers: none. node_modules now installed in the worktree (gitignored); dist/ exists from this build.

### P3 — DONE
- Did: 2 md money pages with `ld:` hook from P2: `/riyadh` («معهد إنجليزي أونلاين في الرياض | أكاديمية طلاقة», 47 chars, meta 117, `ld: service`, ~1,140 words, FAQ 8Q, «أونلاين، نخدم الرياض وكل المملكة», says plainly no branch; links to the multi-city guide) and `/adults` («تعلم الإنجليزي للكبار أونلاين | أكاديمية طلاقة», 46 chars, meta 123, `ld: course`, ~1,050 words, FAQ 8Q). Homepage: title now contains «دورة طلاقة»; packages H2 (live PreviewPackages) now «اختر مسارك في / دورة طلاقة»; hero got a quiet link «تعلّم الإنجليزي للكبار أونلاين» -> /adults (DawnHero `copy.adultsLink`, set in PreviewLight HERO_COPY).
- Founder wording removed from the live homepage content: landing-v2/content.js FOUNDER (eyebrow «كلمة د. علي», «وأعمل على طلاقة منذ 2021», signature «طبيب ممارس · مدرّب معتمد في القيادة والتطوير») and src/App.jsx:1010 (label + «أسس» sentence). V1/V5/journey left alone (V1Closing reads FOUNDER from content.js so it changed too, harmless). Note: the live `/` (PreviewLight/NextLanding) does not render the FOUNDER block; only /home-v1 and /legacy do. dist/classic.html (non-live, noindex) still has founder text.
- Verified after one `npm run build` (exit 0, check-home/faq/jsonld-all OK): /riyadh and /adults in dist: 1 H1, title <=60, meta <=155, self-canonical, all JSON-LD parses (6 and 9 blocks), none of the banned strings, in sitemap-pages.xml and llms.txt. Homepage: 1 h1, canonical ok, 9 JSON-LD valid, hero href="/adults" present, no «مؤسس»/founder in index.html.
- Files: content/guide/riyadh.md, content/guide/adults.md, index.html, src/content/seo.js, src/pages/next/DawnHero.jsx, src/pages/preview-light/{PreviewLight.jsx,sections/PreviewPackages.jsx}, src/pages/landing-v2/content.js, src/App.jsx, this handoff.
- Blockers: none. Homepage meta description is 176 chars (pre-existing, outside brief's page list; P5 CTR/P6 may trim it in index.html + seo.js together). Inbound links into /riyadh and /adults still P5.

### P4 — DONE
- Did: /guide/private-english-teacher-online strengthened (URL + H1 kept; title/meta reworded, «معلم إنجليزي أونلاين» + «دروس خصوصية» added naturally, sections: how a session runs, comparison table 2,070/3,100, female tutor, 3 more FAQ; 755 -> ~1,100 words; `ld: course` fardi+intensive Offers). /guide/ielts-private-training grown 746 -> ~1,280 words (band/purpose table, how 4 skills are trained, 4-8 week plan, mock tests, 3 more FAQ; `ld: course` with Offers 2,070/3,100; no guarantee). /private: title, meta, H1 now carry «تدريب إنجليزي فردي»; added BreadcrumbList next to its existing Service(2,070/3,100)+FAQPage JSON-LD. Inbound links added: private-training, group-vs-private, female-english-tutor-online -> teacher page; ielts-preparation-online-saudi -> ielts page; teacher page -> /private («تدريب إنجليزي فردي»). The 4 brief-named IELTS inbound pages (ielts, ielts-test-fee-saudi, ielts-requirements-saudi-universities, scholarship-english-requirements) already linked it, unchanged.
- Verified in dist after `npm run build` (exit 0; check-jsonld-all/faq/home OK): 1 H1, self-canonical, JSON-LD parses, Offer prices 2070/3100, no banned strings. (IELTS title was shortened 64->52 after the first build; 2nd build run for the /private breadcrumb, so dist reflects final text.)
- Files: content/guide/{private-english-teacher-online,ielts-private-training,private-training,group-vs-private,female-english-tutor-online,ielts-preparation-online-saudi}.md, src/content/seo.js, src/pages/private/{PrivatePage.jsx,privateContent.js}, this handoff.
- Note for P5/P6: private-english-teacher-online and others still mention old per-week phrasing consistent with 8/12 monthly classes; female-english-tutor table says «حصتان فرديتان وجلسة ممارسة كل أسبوع» (consistent with 8+4/month). dateModified bumped to 2026-12-18 on the 2 strengthened guides only.
- Blockers: none.

### P5 — DONE
- Did: page-matched flat CTA boxes (top ~first third, end; /level-test + the most relevant money page) on all 10 pages: 8 md guides via new `{{cta_top}}`/`{{cta_end}}` slots (scripts/guide/cta-boxes.mjs, wired in build-guide.mjs; money targets: cefr+step -> /english-course-online, interviews -> /private, emails -> /guide/english-for-employees, ielts+fee+scholarship -> /guide/ielts-private-training, meetings -> /business), /verbs (VerbsPage + copy.js CTA_BOX + verbs.css), CV article (ArticlePage CtaBox + RichText [label](href) support + articleUpgrades.js cta). 2-3 keyword-anchor in-text links per page (cefr, step -> /english-course-online + /adults; others -> /private, /guide/ielts-private-training, /business, /guide/english-for-employees ...). Titles/H1s of the §3 pages untouched (only ielts-test-fee-saudi title changed, as §4 requires).
- Inbound links into new pages (one natural-anchor paragraph each, dateModified bumped to 2026-12-18): /english-course-online <- english-conversation-course, online-english-saudi-arabia, pricing, english-course-prices-saudi, free-english-courses-saudi (+cefr, step, verbs); /academy <- how-to-choose-online-english-academy, online-english-academies-saudi-compared-2026, about, is-fluentia-legit, apps-vs-tutor-vs-academy (+verbs); /riyadh <- online-english-riyadh-jeddah-dammam, online-english-saudi-arabia, english-for-work-saudi, business; /adults <- english-from-zero, how-long-to-learn-english, speaking-fluency, group-vs-private (+cefr, step, verbs).
- Homepage meta trimmed 176 -> 134 chars in index.html + seo.js PAGE_SEO["/"] (kept in sync).
- Verified: `npm run build` exit 0 (check-home/faq/jsonld-all OK); CTA boxes present top+end on all 10 pages in dist; new titles <=60 (fee 56, prices 55, business 55, meetings 54, group-vs-private 55), metas <=155; no banned strings in the touched pages. english-for-employees title (61) and english-course-prices-saudi title (65) deliberately left unchanged (meta only, per brief).
- Files: scripts/guide/cta-boxes.mjs (new), scripts/build-guide.mjs, content/guide/*.md (8 CTA pages + 5 meta/title pages + 17 inbound), src/pages/verbs/{VerbsPage.jsx,copy.js,verbs.css}, src/pages/articles/ArticlePage.jsx, src/content/{articles.js,articleUpgrades.js,seo.js}, index.html.
- Blockers: none. Note: brief says "light" CTA design, but these pages are dark themes; boxes use each page's own flat solid tokens (no gradient/glow/shadow).

### P6 — DONE
- Did: (1) Location: every live surface now says «أونلاين، نخدم الرياض وكل المملكة» (dropped «الموظفين في» / «كل مناطق المملكة» in 12 content/guide md, build-guide llms key facts, packagesSection, quotableFacts, AboutPage, privateContent FAQ); legal address stays Madinah (riyadh/about/ai untouched on that). (2) Groups: the ~35 «تبدأ المجموعة عادةً خلال أسبوع أو أسبوعين» lines (guides, faq.js, packagesSection, JoinHome, AboutPage, ArticlePage, WorkEnglishPage, landing-v2, index.html FAQ JSON-LD, llms head, how-it-works meta) -> «تبدأ عند اكتمالها، بلا تاريخ بدء ثابت». (3) TOEFL: every «ما نقدّم / لا نقدّم / غير متوفر» -> «قريباً» across 20 guides + en-press. STEP stays «دورة مستقلة» with no price. (4) /private sub now says Saudi trainer who explains in Arabic + mentor in English; homepage and /prices already carry the arabicLine/riyadhLine (PreviewPackages COPY) and hero says «مدربين سعوديين»; new pages already had both statements. (5) dateModified bumped to 2026-12-18 on every changed guide md; `npm run seo:lastmod` rerun (105 urls; /academy /adults /riyadh /english-course-online /prices /private /guide/ielts-private-training all 2026-12-18). (6) Audit: no live source contains a positive «تجربة مجانية»/free meeting/guarantee/Telegram/شامل الرسوم/500-1,200 packages/208-260-312 amounts/750-1,500-2,000-3,000 ريال/accreditation claim/invented testimonial; remaining hits are explicit negations («ما عندنا حصة تجريبية», «لا نضمن»), kept. «مدرّب معتمد في القيادة والتطوير» for د. علي kept per brief §1.
- Verified (one `npm run build`, exit 0; check-home/faq/jsonld-all OK, 540 JSON-LD blocks parse): dist grep for §7 list: `Dr. Ali Alahmad` 0, `"founder"` 0 (only dist/classic.html, noindex legacy), شامل الرسوم 0, تجربة مجانية 0, تيليجرام 0, 750/1,500/2,000/3,000 ريال 0, 208/260/312 next to ر.س/ريال/SAR 0 (bare 260/312 only CSS/SVG numbers in journal html), 500/1,200 packages 0. «Telegram» appears in ~56 html only inside the inline bot-sniffing user-agent regex (…|whatsapp|telegram|twitterbot|…), not content. llms.txt: 0 founder/Person lines; llms-full.txt hits are the words مؤسسة (institute/foundation) / "different person" only. llms.txt lists /english-course-online /academy /riyadh /adults; sitemap-pages.xml has all 4 new + /prices /private lastmod 2026-12-18; sitemap-guide.xml 45 urls lastmod 2026-12-18. robots.txt: one group with OAI-SearchBot, ChatGPT-User, PerplexityBot, Google-Extended, Bingbot, Googlebot all `Allow: /`; only Disallow: /partners/submitted, /api/, /w exact. 1 H1 + self-canonical confirmed on the 4 new pages, /prices, /private.
- Non-live / legacy left alone (noindex, not edited): dist/classic.html + src/pages/v1/* (V1Pricing GROUP_START_LINE still «خلال أسبوع أو أسبوعين»), src/pages/landing-v2/content.js FOUNDER + «مقاعد محدودة»-style copy, journey/*, cinema-preview, home-v1/home-dark/join-v1/start-v1/level-test-v1 variants, src/pages/apply/Outcome.jsx TOEFL decline message (apply flow, noindex), docs/seo/*.
- Files: ~40 content/guide/*.md, src/content/{faq,packagesSection,quotableFacts,seo}.js, src/pages/{AboutPage.jsx,next/JoinHome.jsx,articles/ArticlePage.jsx,work/WorkEnglishPage.jsx,landing-v2/content.js,private/privateContent.js,preview-light/PreviewLight.jsx}, index.html, scripts/build-guide.mjs, scripts/seo-lastmod.json, this handoff.
- Blockers: none. IndexNow not sent (P7).

## FINAL REPORT

**P7 DONE.** Shipped to main 2026-12-18: fast-forward 71dd6f6 -> 368dc42 (origin/main had not moved, no rebase needed). Production deployment d89042f8 (368dc42) live.

**New URLs (all 200 on production, content = new, not SPA fallback; 1 H1, unique title, meta, self-canonical, all JSON-LD parses):**
/english-course-online, /academy, /riyadh, /adults.

**Strengthened:** /guide/private-english-teacher-online, /guide/ielts-private-training, /private, homepage (/), /prices, /business, /guide/ielts-test-fee-saudi, /guide/english-meetings-calls, /guide/group-vs-private, /guide/english-for-employees (meta), /guide/english-course-prices-saudi (meta), CTA boxes on /verbs, cefr-levels, english-for-job-interviews, سيرة-ذاتية-بالانجليزي, english-work-emails, ielts, ielts-test-fee-saudi, step, english-meetings-calls, scholarship-english-requirements; inbound links to the 4 new pages from ~17 guides.

**Title changes:** see "Old title -> new title pairs" in Notes (home, /prices, /business, fee, meetings, group-vs-private, private-english-teacher-online, ielts-private-training, /private, /about). No URL changed or deleted. Ranking H1s kept; /private H1 and ielts-private-training H1 changed on purpose per brief section 2.

**Grep of dist (section 7):** `Dr. Ali Alahmad` 0; `"founder"` only in non-live bundles (V1Closing/LandingV2 JS section id "founder") and noindex dist/classic.html; شامل الرسوم / تجربة مجانية / 750,1,500,2,000,3,000 ريال 0; 208/260/312 next to a currency 0. «Telegram» in 57 html files only inside the inline bot-detection UA regex (facebookexternalhit|whatsapp|telegram|twitterbot...), acceptable. 0 in llms/md.

**IndexNow:** 69 URLs (all changed + 4 new), HTTP 200.

**يحتاج علي:** request indexing in GSC for the 4 new URLs; legacy founder wording remains on noindex/non-live variants (/classic, /home-v1, V1/V5/journey, src/pages/landing-v2 sections, docs/seo) if he wants it purged.


# SEO + GEO Phase 3 "War Plan" — handoff (started 2026-12-09)

Source prompt (READ IN FULL FIRST): `/Users/dr.ali/Downloads/FLUENTIA-SEO-GEO-PHASE3-WAR-PLAN.md`
Also read: `docs/seo/PHASE2-HANDOFF.md`, `docs/seo/FIXES-PRESS-HANDOFF.md`, `docs/seo/FACTS.md`, `docs/seo/NEEDS-ALI.md`, `docs/seo/keywords.md`, `content/guide/README.md`.

Worktree (private to this task): `/private/tmp/claude-501/s/652930273059/scratchpad/wt`, branch `feat/seo-geo-p3-war`, cut from origin/main 65ae819.

## IMPORTANT context: the FIXES-AND-PRESS-KIT prompt WAS already run (partly)
Its Phase 1 (free-trial removal across guide/articles/work-english/StartPage, 50 SAR meeting private-only, registered-entity line on /start, one 500 SAR self-study description, build gate on trial wording in `scripts/build-guide.mjs` FORBIDDEN) and Phase 2 (`/press` + `/en/press`, logos, screenshots, footer «للإعلام») are DONE on main (5494433, 614d4dd). Its phases 3–4 are superseded by this plan. So:
- Phase A here = AUDIT what is already correct, then fix only what remains (the war plan's list is broader: claims, /guide/step, comparison hardening, mistakes-data page, Arabic quality, joining flow wording, `/try` CTA naming…).
- `/press` exists: Phase B only verifies/upgrades it against the war plan; do not rebuild it.

## Rules for every phase
- **STEP fact corrected by Ali 2026-12-09 (fix/step-fact):** STEP IS offered as a standalone course («دورة تحضير STEP مستقلة»), separate from the packages, no price, details on contact, no score guarantee. TOEFL still not offered. Never reintroduce «ما نقدّم تحضير ستيب». See FACTS.md.
- Work ONLY in the worktree above. Never touch `~/projects/fluentia-site` (shared tree, 228 commits behind main, other sessions' WIP) or any other worktree.
- If `node_modules` is missing in the worktree: `npm ci` (or `cp -Rc` it from `/Users/dr.ali/worktrees/seo-geo-p2/node_modules` if that exists and lockfiles match).
- Ship to `main`: commit on the branch, then `git fetch origin && git merge origin/main` (resolve if needed), then `git push origin HEAD:main`. Never force-push.
- Stage precise paths. NEVER `git add -A` / `.` / `-u` (the prompt's snippet says `-A`; ignore that).
- Local `npm run build` is fine for verifying output and gates. Never use a local build as the deploy step: Cloudflare Pages auto-deploys `main`.
- Verify the deploy by CONTENT: `curl -A GPTBot` the live URL and grep for the new text (the SPA catch-all returns 200 for anything). Wait for the deploy (poll up to ~10 min).
- Facts not confirmable → `docs/seo/NEEDS-ALI.md`, never onto the site. FACTS.md first, then pages. Don't touch DNS, Cloudflare settings, pixels, WhatsApp number, `/w`, form fields, payment flows, fluentia-lms/app/crm.
- Every external number: open the source during the build; log URL + date checked + quoted figure in `docs/seo/sources-phase3.md`. Source fails → drop the figure.
- Arabic copy: brand «طلاقة» / «أكاديمية طلاقة»; Saudi conversational, second person; Western numerals; Gregorian dates; flat design (no glow/gradient/blur); additive blocks only, no redesigns.
- Commit message format: `<phase name>: <summary>` (e.g. `fix(seo/geo): phase 3 A — facts corrections`).
- After your phase: update this file (status → DONE, log entry: what you did, files, commit hash, live-verify result, blockers, NEEDS-ALI additions), commit it, push.

## Carry-overs from the stopped FIXES run (for Phase D)
- IndexNow was never run for the FIXES changes: include /press, /en/press, /start, and every guide listed in the FIXES-PRESS-HANDOFF Phase 1 log.
- `npm run seo:lastmod` (scripts/seo-lastmod.json) was not refreshed. Run it before regenerating sitemaps.
- NEEDS-ALI already holds: keep /try on the homepage + /work-english?, the self-study 500 wording, the founder photo/bio, logo rules. Merge them into the final numbered list; don't duplicate.

## Phases
| # | Phase (war-plan section) | Status |
|---|---|---|
| A | §1 + §2 Corrections: FACTS.md ground truth; audit + finish all 10 items of §2 (free trial leftovers, `/try` CTA naming, join-flow rewrite everywhere, /guide/step, «معتمدون», unsupported claims, comparison hardening, mistakes-data page, Arabic quality); §2.10 grep gate = 0; push + live verify | DONE (e6a97c8, 2026-12-09) |
| B | §3 Money pages & entity: `/prices` (+ `/pricing` 301), `/business`, `/ai`, `/press` check/upgrade, `/private` upgrade, homepage sub-H1 + «آخر تحديث» + meta, title suffix «| طلاقة», waiting-list line, Organization sameAs/knowsAbout/slogan/areaServed + wikidata-item.json; push + verify | DONE (24a8a62 … 3c4667a, 2026-12-09) |
| C1 | §4 content batch 1: items 1–3 (female tutor, comparison 2026, 3 × fluentia-vs pages incl. yalla); sources-phase3.md; push + verify | TODO |
| C2 | §4 content batch 2: items 4–9 (scholarship, IELTS universities, nurses, test fee, academic vs general, free courses); push + verify | TODO |
| C3 | §4 content batch 3: items 10–15 (job-market stats, EF EPI + cities update, Aramco, ChatGPT, emails/presentations/meetings + hub, pronunciation); push + verify | TODO |
| C4 | §4 quick wins: existing-page title/H1 fixes, course-prices rows, how-long Cambridge GLH, IELTS hub vs sales page, de-cannibalise the 3 clusters (301s single-hop), /stories noindex if <3 real stories; push + verify | TODO |
| D | §5 + §6 + §8: regenerate llms/llms-full/.md mirrors + sitemaps with real lastmod; full §6 verification (grep gate, JSON-LD parse, FAQ schema == visible, GPTBot 10 new pages, broken links, 301 single-hop, Lighthouse mobile /, /prices, /private); run `scripts/seo/indexnow.mjs` for every changed/new URL; write `docs/seo/PHASE3-REPORT-DATA.md` (fixed list, new URLs, NEEDS-ALI numbered, next 10 page ideas) | TODO |

## Log
(each phase appends: what was done, files changed, commit hash, live-verify result, blockers)

### Phase A — Corrections (DONE 2026-12-09)
Commits on main: `e6a97c8` fix(seo/geo): phase 3 A — facts corrections (62 files), `d29112b` chore: refreshed `scripts/seo-lastmod.json` (`npm run seo:lastmod`, git dates).

What was done (audit first, then fixed only what was still wrong):
- **FACTS.md** is the ground truth again: price line «الحصص المباشرة من 750 إلى 3,000 ريال شهرياً» with التعلم الذاتي last as «(المنصّة فقط بدون حصص) 500»; billing «الاشتراك شهري ويُدفع مقدماً، ويبدأ شهر الاشتراك من تاريخ الدفع أو تاريخ البداية المتفق عليه»; payment «بالتحويل البنكي حالياً، والبطاقة (مدى، Visa، Apple Pay) قريباً»; founder in guides/llms/schema «علي الأحمد، مؤسس أكاديمية طلاقة»; trainers «مدربون ومدربات سعوديون»; §10 lists the claims we no longer repeat.
- **§2.1 free trial**: §2.10 grep over a fresh `npm run build` (dist html/md/txt/xml/json + JS) leaves only intended hits: negated «ما عندنا حصة تجريبية مجانية» lines and their FAQ questions, mock tests (STEP/IELTS), staff probation (careers) and work-english vocabulary («العرض التجريبي», «نموذج تجريبي»). Scripts: `scratchpad/scripts/dist-residue.py` = 0.
- **§2.2 `/try` naming**: «تمرين ذاتي» → «نموذج وحدة» on /work-english, its 11 field pages and the homepage band (NEEDS-ALI #61).
- **§2.3 join flow** rewritten everywhere it was live: waiting list on /join (~5 minutes, quick level test), no payment in group requests, private starts with the 50 SAR paid meeting deducted from the first month, «ما عندنا حصة تجريبية مجانية». Removed «قبل أي دفع يتواصل معك فريقنا», «مجاني وبدون التزام», «لقاء مبدئي مجاني» from guides, llms, schema, `/`, /private, /stories, /about, articles and metas; /partners «باقات تبدأ من 500 ريال» → the canon price line. `build-guide.mjs` now fails the build on a RETIRED list (30 ثانية, قبل أي دفع, لقاء مبدئي مجاني, من 500, خمس باقات, متحدث أصلي, معتمدون, بداية كل شهر ميلادي, المحادثة مع ليلى, د. علي الأحمد, للراشدين …).
- **§2.4 /guide/step**: says plainly that we do not offer STEP prep now; no score promise; source note dated.
- **§2.5–2.6 unsupported claims**: «معتمدون», «بمعايير عالمية», «طلابنا من كبرى الجهات والجامعات», native-speaker practice sessions (now «المرشد الأكاديمي»), /private «≈ 3 شهور في شهر» (now «5 لقاءات كل أسبوع») removed; logo band label neutralised.
- **§2.7 comparisons**: fluentia-vs-preply/-ef/-berlitz/-passion and english-course-prices-saudi re-checked against the live sources on 2026-12-09 and logged in the new `docs/seo/sources-phase3.md` (EF Black Friday citation replaced with stable EF pages; Preply counter rounded to «أكثر من 40 ألف», price filter reworded; Berlitz 60% deep-linked; Passion 7,800 SAR backed by a Wayback capture). «راجعناها بتاريخ 9 ديسمبر 2026» on each.
- **§2.8 mistakes data**: /guide/saudi-english-mistakes-data tightened; aggregate counts published at `/data/fluentia-english-mistakes-2026-12.json` (no names/IDs).
- **§2.9 Arabic quality**: 23 guides moved to Saudi second person and canon wording (two review passes); «يتجدد الاشتراك تلقائياً» replaced with the billing canon in guides; React /about pricing paragraph rewritten.
- Org schema (`index.html`, `scripts/guide/org.mjs`), llms.txt/llms-full.txt summary line, `src/content/seo.js` metas aligned with the same facts.

Files: `content/guide/` (38: about, apps-vs-tutor-vs-academy, best-online-english-academy-saudi, cefr-levels, common-mistakes-arabic-speakers, en-about, en-press, english-conversation-course, english-course-prices-saudi, english-for-employees, english-for-job-interviews, english-for-work, english-from-zero, faq, fluentia-vs-berlitz, fluentia-vs-ef, fluentia-vs-passion, fluentia-vs-preply, group-vs-private, how-it-works, how-long-to-learn-english, how-to-choose-online-english-academy, ielts-private-training, ielts, index, irregular-verbs, is-fluentia-legit, online-english-riyadh-jeddah-dammam, online-english-saudi-arabia, press, pricing, private-english-lessons-online, private-english-teacher-online, private-training, saudi-english-mistakes-data, speaking-fluency, step, workplace-english-phrases); `docs/seo/FACTS.md`, `NEEDS-ALI.md`, `sources-phase3.md` (new); `index.html`; `public/data/fluentia-english-mistakes-2026-12.json` (new); `scripts/build-guide.mjs`, `scripts/guide/org.mjs`, `scripts/seo-lastmod.json`; `src/App.jsx`, `src/components/stories/StoriesProvider.jsx`, `src/content/articles.js`, `src/content/seo.js`, `src/pages/AboutPage.jsx`, `LandingV2.jsx`, `StartPage.jsx`, `articles/ArticlePage.jsx`, `landing-v2/content.js`, `next/Closing.jsx`, `partners/PartnersLanding.jsx`, `private/PrivatePage.jsx`, `private/privateContent.js`, `stories/StoriesPage.jsx`, `v1/V1TrialBand.jsx`, `work/WorkEnglishHub.jsx`, `work/WorkEnglishPage.jsx`.

Local gates (fresh `npm run build`, exit 0): 38 guide pages, 78 sitemap URLs, no guide title/description warnings; JSON-LD 445 blocks in 91 pages all parse; 58 FAQPage blocks / 394 Q&A equal the visible text (1 whitespace-only artifact on /verbs, untouched); internal links 6,933 checked, 0 missing targets.

Live verify: Cloudflare served the new build at 14:25 (push 14:22, 2026-12-09). `curl -A GPTBot` on 18 URLs (/, /private, /stories, /work-english, /work-english/it, /level-test, /about, /guide/faq, /guide/how-it-works, /guide/pricing, /guide/step, /guide/fluentia-vs-preply, /guide/online-english-riyadh-jeddah-dammam, /guide/saudi-english-mistakes-data, /data/fluentia-english-mistakes-2026-12.json, /llms.txt, /llms-full.txt, /verbs): visible text + JSON-LD equal the local build on 18/18, text files byte-equal. Marker grep: new text present and retired text («يتواصل معك فريقنا», «بمعايير عالمية», «متحدث أصلي», «للراشدين», «الباقات الخمس», «الباقات من 500») absent; the data JSON is served as application/json and parses. Scripts: `scratchpad/scripts/liveverify.py`, `live-grep.sh`.

Left on purpose (legacy, all `noindex, nofollow`): /home-v1, /join-v1, /join-classic, /journey, /classic, /ascent, /preview, /start/form, /legacy, /v2 keep the old copy (NEEDS-ALI #64). /terms and /subscription-policy still describe Moyasar auto-renewal (policy text, NEEDS-ALI #59).

Blockers: none.

NEEDS-ALI added: #57 native-speaker claim removed; #58 founder title split; #59 payment wording vs policy pages; #60 LMS app-shell meta still says «احجز لقاءك المبدئي المجاني» (fix belongs in fluentia-lms); #61 /try naming; #62 logo band; #63 self-study card order; #64 legacy pages; #65 mistakes JSON public; #66 /private stat; #67 FYI comparison figures re-checked; #68 homepage showcase still shows «المحادثة مع ليلى».

### Phase B — Money pages & entity (DONE 2026-12-09)
Commits on main:
- `24a8a62` Phase B: money pages + entity (50 files)
- `7435be9` merge of origin/main (brought in `17fa41e` from another session: Sprint 100K P5, /waves + /executive; clean, no conflicts)
- `1e71e45` /business links to /executive (no numbers); /press title de-duplicated; NEEDS-ALI #75
- `c57fe3b` `/guide/pricing/` 301 (the slash form used to 308 to the old page); `lastmod.mjs` maps /waves + /executive and keeps unmapped keys
- `8f88796` /private answer paragraph moved below the hero grid (CLS fix, see Lighthouse)
- `3c4667a` the latin font subsets (Readex Pro + Kufam) are now preloaded on every guide-template page (CLS fix for /prices, see Lighthouse)
- plus this handoff commit

What was done, by war-plan §3 item:
1. **/prices**: `content/guide/pricing.md` now lives at `path: /prices` («أسعار دورات الإنجليزي أونلاين 2026»).
   - Answer-first lead.
   - Table with sessions per month and a derived price per class (NEEDS-ALI #69).
   - FAQ with FAQPage, plus Course/Offer and WebPage schema; «آخر تحديث».
   - One 301 hop to it from `/pricing`, `/guide/pricing`, `/guide/pricing/` and `/guide/pricing.md` (to `/prices.md`), added through `scripts/cloudflare-routing.mjs`.
   - Every internal price link repointed: 26 guide md files, /about, home Closing, the previews, llms.txt.
   - `english-course-prices-saudi` stays a market comparison that links to /prices. No competing price page.
2. **/business** (new guide page, `kind: page`):
   - How a company enrols staff, what HR can ask for (attendance, level, progress), and the package table per employee from FACTS.
   - «للشركات: عرض حسب عدد الموظفين» with no seat price (NEEDS-ALI #71).
   - Service schema, FAQ, a link to /executive.
3. **/ai** (new): «معلومات للذكاء الاصطناعي والصحافة», a dated facts page.
   - Covers identity, packages, joining, what we don't offer, and a "who we are not" disambiguation: fluentia.us, the Skool «Fluentia English Academy», and apps named «Talaqa» (NEEDS-ALI #72).
   - Linked from the guide footer and the homepage footer.
   - Listed in llms.txt in three places: the header line, the «صفحات مرجعية» bullet and the page list.
4. **/press + /en/press**: checked against §3.4.
   - Added the waiting-list line and a bullet linking to /ai.
   - Price links now go to /prices.
   - /press title fixed from «ملف صحفي أكاديمية طلاقة | أكاديمية طلاقة …» (brand twice) to «للإعلام: الملف الصحفي | أكاديمية طلاقة Fluentia Academy».
5. **/private**:
   - Answer-first paragraph naming the brand: both prices, what each includes, Google Meet, Saudi trainers, the waiting-list line, «آخر تحديث: 9 ديسمبر 2026».
   - 4 new FAQ items: price; how to start, i.e. the 50 SAR meeting with «علي الأحمد، مؤسس أكاديمية طلاقة» deducted from the first month; «هل أقدر أجرّب قبل ما أشترك؟» with the negated free-trial line; IELTS (private only, no STEP/TOEFL, no guarantee).
   - FAQPage, plus Service JSON-LD with two Offers (SAR, UnitPriceSpecification P1M, LimitedAvailability, seller `#organization`).
   - The paragraph sits right after the hero grid, so the CTAs stay in the first screen and it causes no CLS.
6. **Homepage**:
   - Sub-H1 line «أكاديمية طلاقة: دورات إنجليزي أونلاين مع مدربين ومدربات سعوديين للموظفين والكبار».
   - «آخر تحديث: 9 ديسمبر 2026» at the end of the «باختصار» closing paragraph.
   - Footer links الأسعار / للشركات / للإعلام / معلومات للذكاء الاصطناعي والصحافة.
   - The meta description leads with «دورات إنجليزي أونلاين للكبار…»; it did not lead with 500 before and still doesn't.
7. **Titles**: `brandTitle(…, "short")`.
   - Guide, article and journal titles end «| طلاقة».
   - /, /about, /prices, /ai, /press, /business and /private keep «| أكاديمية طلاقة Fluentia Academy» (NEEDS-ALI #74).
8. **Waiting-list line** «نستقبل طلاب جدد باستمرار، والمقاعد محدودة فنرتّب الانضمام بالدور.» appears in:
   - the guide CTA box on every guide page (EN pages get the English line)
   - V1Pricing on the home page
   - /about, /private, /press, /en/press, /business, /prices
9. **Organization**: `slogan` «انجلش يبيض وجهك» and `knowsAbout` added in `scripts/guide/org.mjs` and the `index.html` block (NEEDS-ALI #73). `sameAs` and `areaServed` were already there. `docs/seo/wikidata-item.json` gained P1451 motto and P921, and lists /ai and /press as references.

Also changed:
- FACTS.md: Phase 3 B rows (canonical price page, derived per-class prices, VAT unknown, waiting-list line, companies, disambiguation names, slogan/knowsAbout, homepage sub-H1, title rule).
- `scripts/seo/lastmod.mjs`:
  - Honours a frontmatter `path:`.
  - Maps /waves and /executive.
  - **Keeps keys it cannot compute.** Before this, running `npm run seo:lastmod` silently dropped the hand-added /waves and /executive entries. A new React page should still get a line in its `map`.
- `scripts/seo/crawl.mjs` and `lighthouse-run.sh` now probe /prices.

Files:
- `content/guide/`
  - new: ai.md, business.md
  - edited: README, about, apps-vs-tutor-vs-academy, best-online-english-academy-saudi, en-about, en-press, english-course-prices-saudi, english-for-work, english-from-zero, faq, fluentia-vs-berlitz, fluentia-vs-ef, fluentia-vs-passion, fluentia-vs-preply, group-vs-private, how-it-works, how-to-choose-online-english-academy, ielts, index, is-fluentia-legit, online-english-saudi-arabia, press, pricing, private-english-lessons-online, private-training, step
- `docs/seo/`: FACTS.md, NEEDS-ALI.md, wikidata-item.json, this file
- `index.html`
- `scripts/`: build-guide.mjs, cloudflare-routing.mjs, guide/org.mjs, seo-lastmod.json, seo/crawl.mjs, seo/lastmod.mjs, seo/lighthouse-run.sh
- `src/`:
  - content/seo.js
  - pages/: AboutPage.jsx, cinema-preview/copy.js, landing-preview/shared.jsx, landing-v2/content.js, next/Closing.jsx, next/DawnHero.jsx, next/copy.js, private/PrivatePage.jsx, private/private.css, private/privateContent.js, v1/V1Pricing.jsx

Local gates on the final merged tree (fresh `npm run build`, exit 0; 40 guide pages, 82 sitemap URLs, no build-guide warnings):
- Forbidden-claim residue: 0. The only hit is the negated «ما عندنا حصة تجريبية مجانية».
- Retired-claim grep: only the known hits: «المحادثة مع ليلى» on `/` (#68), the noindex legacy pages (#64), /terms (#59), the negated line in speaking-fluency, a journal citation title.
- JSON-LD: 466 blocks in 95 files, 0 parse failures. 63 FAQPage blocks / 426 Q&A equal the visible text; the one whitespace-only artifact is the known one on /verbs.
- Internal links: 7,412 checked, 0 missing targets. The +40 over the first run is the new same-origin Kufam preload on each of the 40 guide pages.
- Screenshots of /, /private and /prices at 390 and 1440: CTAs stay in the first screen, «(Fluentia Academy)» brackets render the right way round, no horizontal overflow.

Live verify:
- Pushes at 15:52, 15:57, 16:09 and 16:24. Cloudflare served each within 2–6 minutes; `3c4667a` was live at 16:30:34 (GitHub check run "Cloudflare Pages": success).
- After the last deploy, eight pages are byte-identical to the local build (`scratchpad/bytecheck.sh`): /prices, /business, /ai, /press, /en/press, /guide/faq, /guide/ielts, /guide/english-course-prices-saudi.
- `scratchpad/scripts/liveverify-b.py` compares visible text and JSON-LD with the local build, and text files byte for byte. It matched on 20/20 (re-run at 16:31 after `3c4667a`: still 20/20): /, /prices, /prices.md, /business, /business.md, /ai, /ai.md, /press, /en/press, /private, /about, /guide/faq, /guide/ielts, /guide/english-course-prices-saudi, /waves, /executive, /llms.txt, /llms-full.txt, /sitemap-pages.xml, /sitemap-guide.xml.
- `live-grep-b.sh` (GPTBot): every new marker is present: sub-H1, «آخر تحديث», waiting-list line, footer links, titles, /business→/executive link, /ai «Talaqa», /private Service + LimitedAvailability + new FAQ, guide «| طلاقة», llms.txt «صفحات مرجعية». The old /guide/pricing URL is gone from llms.txt. The `"slogan": "انجلش يبيض وجهك"` grep only missed because of the space after the colon.
- Redirects: /pricing, /guide/pricing, /guide/pricing/ and /guide/pricing.md each give one 301 and then 200. The http:// and www. variants add the zone's own scheme/host hop (2 hops), exactly like the older /step redirect. That is zone settings, which this phase does not touch.

Lighthouse mobile (production, `scratchpad/lh/`; the host was heavily loaded, load average 5–40 from other sessions):
- **/**: perf 69 (2 runs) against the Phase 2 median of 75.
  - LCP is the same at 2.5 s, CLS 0, and JS 679 KB is exactly the Phase A baseline.
  - TBT follows host CPU: benchmarkIndex 1304 gave 1,882 ms, 1959 gave 1,276 ms.
  - This phase added no JS to the home page.
- **/prices**: 86 and 98 against 96. LCP 1.9 s against 2.3 s; JS 205 KB, the same as the old /guide/pricing.
- **/private**: first round median 93, equal to its baseline; LCP 1.7 s (equal), TBT 192 ms (better).
  - But CLS was 0.096 and 0.185, caused by the new answer paragraph re-wrapping at font swap inside the first screen.
  - Fixed in `8f88796`. A live CDP trace (4x CPU, slow network) now gives CLS 0.006 per load.
- **Round 2** (16:15, after `8f88796`):
  - /private: 96, 85 and 90 (median 90). LCP 1.33–1.41 s against 1.7 s. **CLS 0.000 in 3 of 3.** TBT 202–557 ms, following benchmarkIndex 1703–2273.
  - /prices: 94, 96 and 87. CLS 0.095 in 2 of 3.
- **/prices CLS: a Phase B effect, now mostly fixed in `3c4667a`.**
  - The Phase 2 baseline had CLS 0 on the old /guide/pricing.
  - Lighthouse blames `p.lead` plus the Readex Pro **latin** subset (`…IwwZEzehiB9.woff2`). Phase 2 preloaded only the Arabic subset.
  - The latin subsets of Readex and Kufam carry spaces, digits, brackets and "Fluentia Academy". They landed after first paint, so the new, longer answer-first lead re-wrapped and gained a line.
- **The A/B behind `3c4667a`:** same local HTML served for the live URL (`scratchpad/pw/cls-fast.cjs`, Lighthouse-like unthrottled mobile load). No preload gave CLS 0.0949 in 6 of 6 runs; both latin preloads gave 0 in 6 of 6. FCP was unchanged.
- **After the deploy** (live 16:30): Lighthouse /prices 74 / 92 / 91 / 87 / 95, median 91.
  - CLS 0 in 4 of 5 runs, one run 0.29. Before the fix it was non-zero in 3 of 5.
  - LCP 1.91–2.53 s, median 2.06 s against 2.3 s. TBT 171–347 ms against 115 ms, which is host load: benchmarkIndex 1037–2136.
  - /guide/faq: 96 / 95 / 78, CLS 0 in 2 of 3, one run 0.27.
  - The live tracer: /prices shifted in 5 of 11 loads, against 5 of 5 before.
  - Why some still shift: the render-blocking Google CSS (fonts.googleapis.com) races the gstatic font files, and a load shifts when a font lands more than about 100 ms after the CSS. See Phase D below.

Blockers: none.

For the next phases:
- **Phase D: finish the guide-template font race. It is a template issue, not just /prices.**
  - What is left after `3c4667a`: a load shifts (CLS 0.05–0.29) when a gstatic font lands more than about 100 ms after the render-blocking Google CSS. That is about 1 in 5 Lighthouse runs on /prices and /guide/faq.
  - Recommended fix: self-host Readex Pro's arabic and latin woff2, as `public/fonts/` already does for Kufam, Alexandria and Plex, and preload them same-origin. Kufam lands in 140–210 ms; the Google CSS takes 380–450 ms or more.
  - Do the cache headers first. `/fonts/*` is served `cache-control: public, max-age=0, must-revalidate`, so a self-hosted font revalidates on every repeat visit. On repeat visits the Google CSS is cached and no longer delays first paint, so the shift would move to returning visitors.
  - So add a long cache rule for `/fonts/*` with versioned file names. Check whether that counts as a Cloudflare setting before doing it.
  - Then re-measure with `scratchpad/pw/cls-fast.cjs` (it can serve a local HTML file for a live URL) and Lighthouse ×5.
  - Rejected for now: `font-display: optional`. On iOS Safari, first-time visitors on slow networks would often get the system Arabic font.
- **Phase D: clean Lighthouse medians.** Take the 5-run medians for /, /prices and /private on a quiet host. Here, TBT followed host load all session.
- **Another session is shipping on main.** Sprint 100K P5 pushed /waves + /executive at 15:48. Fetch and merge before every push. Its /executive numbers are not in FACTS (NEEDS-ALI #75), so Phase D's numbers gate will flag that page.

NEEDS-ALI added:
- #69 derived price per class
- #70 VAT wording
- #71 companies: seat price, report contents, invoices
- #72 names on /ai
- #73 slogan / knowsAbout
- #74 /prices title, short or full brand
- #75 /executive numbers not in FACTS

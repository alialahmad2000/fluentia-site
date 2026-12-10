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

## Orchestrator decisions added mid-run (read before C2+)
- **STEP IS OFFERED** (Ali, 2026-12-09, fixed site-wide in 73a5bd2): STEP prep is a standalone course, separate from the packages. Never give a price or invent details (duration, schedule, format). Use «تفاصيلها وسعرها عند التواصل» and make no score guarantee. The war plan's «ما نقدّم تحضير ستيب حالياً» is WRONG. **TOEFL is still NOT offered.** IELTS is still offered in the private packages only. FACTS.md is the source of truth.
- New guide pages set `author: organization` (opt-in added in C1).
- Disk is tight (about 5.7 GB free at 19:18). Run `df -h /` before a build and delete only your own build copies.

- **Meeting fee = 53 SAR, by card** (orchestrator, 20:45; mirrors live /meeting after Moyasar P2 1757bdf). Source: `src/content/paidMeeting.js`. 53 SAR includes VAT and payment fees. Pay by card (mada, Visa, Mastercard) or Apple Pay on the /meeting page, and a receipt is emailed. It is deducted from the first month. Private path only. This supersedes «50 SAR transfer» everywhere (FACTS.md, guides, /about, /private, /prices, /ai, /press, the homepage FAQ JSON-LD, llms). C3 syncs it FIRST, as its own commit. Keep it listed in NEEDS-ALI as "confirm", not as open.

## Phases
| # | Phase (war-plan section) | Status |
|---|---|---|
| A | §1 + §2 Corrections: FACTS.md ground truth; audit + finish all 10 items of §2 (free trial leftovers, `/try` CTA naming, join-flow rewrite everywhere, /guide/step, «معتمدون», unsupported claims, comparison hardening, mistakes-data page, Arabic quality); §2.10 grep gate = 0; push + live verify | DONE (e6a97c8, 2026-12-09) |
| B | §3 Money pages & entity: `/prices` (+ `/pricing` 301), `/business`, `/ai`, `/press` check/upgrade, `/private` upgrade, homepage sub-H1 + «آخر تحديث» + meta, title suffix «| طلاقة», waiting-list line, Organization sameAs/knowsAbout/slogan/areaServed + wikidata-item.json; push + verify | DONE (24a8a62 … 3c4667a, 2026-12-09) |
| C1 | §4 content batch 1: items 1–3 (female tutor, comparison 2026, 3 × fluentia-vs pages incl. yalla); sources-phase3.md; push + verify | DONE (779d20b, 2026-12-09) |
| C2 | §4 content batch 2: items 4–9 (scholarship, IELTS universities, nurses, test fee, academic vs general, free courses); push + verify | DONE (cfb920b + d046458, 2026-12-09) |
| C3 | §4 content batch 3: items 10–15 (job-market stats, EF EPI + cities update, Aramco, ChatGPT, emails/presentations/meetings + hub, pronunciation); push + verify | DONE (bff0648, 07ed634, cfa23a2, ec6e279 → 320e077, 2026-12-09) |
| C4 | §4 quick wins: existing-page title/H1 fixes, course-prices rows, how-long Cambridge GLH, IELTS hub vs sales page, de-cannibalise the 3 clusters (301s single-hop), /stories noindex if <3 real stories; push + verify | DONE (8e4e2f1, 89b29e3, 7008904, 1b591a8, 7704a6b, 112039b, 2026-12-10) |
| D | §5 + §6 + §8: regenerate llms/llms-full/.md mirrors + sitemaps with real lastmod; full §6 verification (grep gate, JSON-LD parse, FAQ schema == visible, GPTBot 10 new pages, broken links, 301 single-hop, Lighthouse mobile /, /prices, /private); run `scripts/seo/indexnow.mjs` for every changed/new URL; write `docs/seo/PHASE3-REPORT-DATA.md` (fixed list, new URLs, NEEDS-ALI numbered, next 10 page ideas) | DONE (fc1edad … 810905a + report, 2026-12-10) |
| E | Ali's answers (2026-12-10 02:05), see «Ali's answers» below: apply all, push, verify live | DONE (575eb03, 2026-12-10) |

## Ali's answers 2026-12-10 (Phase E applies these; they OVERRIDE FACTS / NEEDS-ALI)
1. Public prices = 780 / 1,555 / 2,070 / 3,100. The figures 750 / 1,500 / 2,000 / 3,000 are INTERNAL ONLY: they must not appear on any public surface (pages, llms, .md mirrors, JSON-LD, sitemap-adjacent text, /press, /ai, brochures served by the site). In FACTS.md, mark them internal and say never publish.
2. Never mention VAT/tax anywhere public: remove «شامل الضريبة» from /meeting (src/content/paidMeeting.js etc.) and every other mention of «الضريبة» / «ضريبة القيمة المضافة» / VAT on public surfaces. Ali allowed touching /meeting for this.
3. Meeting page: card AND bank transfer with receipt upload, side by side. Do not remove the transfer option where it exists, and public pages say card or bank transfer.
4. UNANSWERED (template left blank): the meeting fee stays as live (53, deducted from the first month). Leave it in NEEDS-ALI.
5. No native speaker. Wording: «جلسة ممارسة مع المرشد الأكاديمي». Trainers are Saudi. Make sure no native-speaker claim remains.
6. ANSWERED 2026-12-10: اسم المؤسس يُكتب دائماً د. علي (pages, guides, llms, schema). NEEDS-ALI #42/#58 closed.
7. Remove the 500 self-study tier from ALL public pages: there are exactly 4 public packages. This covers the homepage cards, /prices, guides, llms, JSON-LD Course/Offer, FACTS «public» section, /press, /ai, «من X إلى Y» ranges and comparison tables. Keep the code/route working, only unlisted. Hide, don't delete.
8. UNANSWERED: no promise on female trainer or group gender makeup. Leave it in NEEDS-ALI.
9. TOEFL option in the /join goal question: keep it, labelled «التوفل (قريباً)» (label only, keep the stored value so the backend/CRM keep working). Public pages keep «ما نقدّم تحضير التوفل حالياً».
10. /executive: remove every number or price for companies that is not in FACTS.md (e.g. 7,000 SAR, "from 3 employees"; check each). Keep the page working.

## Log
(each phase appends: what was done, files changed, commit hash, live-verify result, blockers)

### Phase A — Corrections (DONE 2026-12-09)
Commits on main: `e6a97c8` fix(seo/geo): phase 3 A — facts corrections (62 files), `d29112b` chore: refreshed `scripts/seo-lastmod.json` (`npm run seo:lastmod`, git dates).

What was done (audit first, then fixed only what was still wrong):
- **FACTS.md** is the ground truth again: price line «الحصص المباشرة من 750 إلى 3,000 ريال شهرياً» with التعلم الذاتي last as «(المنصّة فقط بدون حصص) 500»; billing «الاشتراك شهري ويُدفع مقدماً، ويبدأ شهر الاشتراك من تاريخ الدفع أو تاريخ البداية المتفق عليه»; payment «بالتحويل البنكي حالياً، والبطاقة (مدى، Visa، Apple Pay) قريباً»; founder everywhere «د. علي الأحمد» (اسم المؤسس يُكتب دائماً د. علي, Ali 2026-12-10); trainers «مدربون ومدربات سعوديون»; §10 lists the claims we no longer repeat.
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

### Phase C1 — Content batch 1 (DONE 2026-12-09)
Commits on main:
- `779d20b` Phase C1: content batch 1 (32 files)
- plus this handoff commit
- main had not moved since `73a5bd2`, so the push needed no merge.

What was done (war-plan §4 items 1–3):
1. **5 new guide pages.** Each one has:
   - an answer-first lead of 42–48 words naming «أكاديمية طلاقة (Fluentia Academy)» with a concrete fact;
   - «آخر تحديث»;
   - 5–6 FAQ items with FAQPage schema;
   - exactly 5 distinct internal links in the body, plus the template's related list and CTA box;
   - sources with «راجعناها بتاريخ 9 ديسمبر 2026».
   - `/guide/female-english-tutor-online` (`cta: private`): how to ask for a female trainer through the required /join question «مدرب ولا مدربة؟» (chips مدرب / مدربة / ما يفرق, from the `join-apply` edge function), group vs private table, prices from FACTS. It makes no promise of availability or a match and no women-only groups (NEEDS-ALI #76–#80). It names no competitor.
   - `/guide/online-english-academies-saudi-compared-2026` (order 25, `cta: home`): a dated table of 9 providers: Fluentia, BC English Online, BC centres, WSE, Berlitz, Al-Faisal, EF English Live, EF Riyadh, Cambly, Preply, Yalla.
     - Columns: format, Saudi teachers?, Arabic-speaking?, class size, published price, per hour or per class where computable, who it suits.
     - A price is shown only when it is on the provider's own page; otherwise «غير منشور».
     - «متى تكون جهة ثانية أنسب من طلاقة؟» names 8 cases plainly:
       - a TVTC-certified certificate: Al-Faisal;
       - sitting IELTS: BC (17 sites) or IDP (20 cities);
       - in-person centres;
       - classes at any hour;
       - the lowest price per hour: Al-Faisal remote 18.7 SAR/h, Yalla about 30 SAR/h;
       - TOEFL;
       - children;
       - paying by card or in instalments today.
     - A section lists who advertises female teachers or women's branches.
     - Detailed comparisons are linked through `related:`.
   - `/guide/fluentia-vs-british-council`, `/guide/fluentia-vs-wall-street-english`, `/guide/fluentia-vs-yalla-english`: fair, cited and dated.
     - The Yalla page quotes Yalla's own llms.txt: no Saudi teacher at present.
     - BC: women's schools, all ages, IELTS testing.
     - WSE: 27 centres incl. women's centres; price is a personal quote, so «غير منشور».
2. **One primary per intent.** `/guide/best-online-english-academy-saudi` merged into the comparison page.
   - The file was deleted.
   - Single-hop 301 for the bare, `/` and `.md` forms (`scripts/cloudflare-routing.mjs`).
   - 17 guides repointed (`related:` plus 2 body links).
   - Its lastmod key was removed. `keywords.md` clusters 1, 11 and 12 were updated, as was the `weekly-check.mjs` sample URL.
3. **Template.** New optional frontmatter `author: organization`, which makes the Article author `#organization` (the war plan §4 rule).
   - Used by the 5 new pages. Every other page keeps `#ali` and builds byte-identical.
   - Documented in `content/guide/README.md`. **C2/C3 pages should set it too.**
4. **Sources.** `docs/seo/sources-phase3.md` gained a «Phase C1» section. Every competitor figure is logged with its URL, the date checked (2026-12-09) and the exact quote:
   - Yalla: llms.txt, pricing, teachers;
   - BC: English Online plans, schools, IELTS;
   - IDP;
   - WSE;
   - Al-Faisal: online and in-person 1,495, TVTC, the course menu;
   - EF Riyadh;
   - Cambly;
   - Preply, re-read; the Phase A note on its 25/50 lessons was corrected (#89).
   - Every quoted fragment on the pages was machine-checked against the saved source text: 138 fragments, 0 bad.
5. **FACTS.md** gained 2 rows:
   - the /join trainer-preference question (what is publishable and what is not);
   - the competitor-facts rule.

Files:
- `content/guide/`
  - new: female-english-tutor-online, online-english-academies-saudi-compared-2026, fluentia-vs-british-council, fluentia-vs-wall-street-english, fluentia-vs-yalla-english
  - deleted: best-online-english-academy-saudi
  - edited: README, about, cefr-levels, english-course-prices-saudi, english-for-employees, faq, fluentia-vs-berlitz, fluentia-vs-ef, fluentia-vs-passion, fluentia-vs-preply, how-it-works, how-to-choose-online-english-academy, index, is-fluentia-legit, online-english-riyadh-jeddah-dammam, online-english-saudi-arabia, private-english-teacher-online, step
- `docs/seo/`: FACTS.md, NEEDS-ALI.md, keywords.md, sources-phase3.md, this file
- `scripts/`: build-guide.mjs, cloudflare-routing.mjs, seo-lastmod.json, seo/weekly-check.mjs

Local gates (fresh `npm run build`, exit 0; 44 guide pages, 86 sitemap URLs, no build-guide warnings):
- Forbidden-claim residue: 0.
- Retired-claim grep: identical to the `73a5bd2` baseline build. Nothing new.
- JSON-LD: 486 blocks in 99 files, 0 parse failures. 67 FAQPage blocks / 447 Q&A equal the visible text; the one mismatch is the known /verbs whitespace artifact.
- Internal links: 7,771 checked, 0 missing targets.
- dist vs the `73a5bd2` baseline:
  - 10 files added (5 pages + .md), 2 removed (best-online).
  - 23 changed: the 18 guide html/md whose related lists or links changed, /guide/, llms.txt, llms-full.txt, sitemap-guide.xml, _redirects.
  - **/, /prices and /private are byte-identical, with the same asset files, so their Lighthouse cannot change from this phase.**
- `scripts/seo/entity-check.mjs` flags the new pages only for "title suffix", like every other guide page in the baseline. That check still expects the Phase 2 full suffix; Phase B moved guide titles to «| طلاقة».

Live verify:
- Pushed 18:45, GitHub check run "Cloudflare Pages" success at 18:46:50 (+03).
- `scratchpad/c1/tools/liveverify-c1.py` (curl -A GPTBot; visible text + JSON-LD vs the local build, text files byte for byte, plus one Arabic phrase per new page in the raw response) went 3/25 at 18:46, 22/25 at 18:47 and **25/25 at 18:48**:
  - the 5 new pages and their .md mirrors;
  - /guide/, about, english-for-employees, online-english-riyadh-jeddah-dammam, private-english-teacher-online, step;
  - /, /prices, /private;
  - llms.txt, llms-full.txt, sitemap-guide.xml.
- Redirects: `/guide/best-online-english-academy-saudi`, `…/` and `….md` each give one 301 straight to the comparison page (or its .md), which answers 200 with the new Arabic text.
- `scratchpad/c1/tools/bytecheck-c1.sh`: 17 of 17 live responses are byte-identical to the local build: /, /prices, /private, /guide/, the 5 pages + .md, llms.txt, llms-full.txt, sitemap-guide.xml.
  - /, /prices and /private were already byte-identical to the pre-C1 build, so production serves them unchanged. No Lighthouse re-run was needed.
- llms.txt lists the 5 new pages and no longer lists best-online.
- Disk note: the Mac's Data volume hit 100% (121 MB free) during this phase. I deleted only my own baseline build copy (`c1/dist-base`, 142 MB). Check `df` before the next phase's build.

Blockers: none.

For the next phases:
- C2/C3: use `author: organization`. Log every external figure in `sources-phase3.md` the same way. Keep 3–5 internal links in the body, with the rest in `related:`.
- Phase D:
  - IndexNow for the 5 new URLs, `/guide/best-online-english-academy-saudi` (now a 301), `/guide/` and the 17 edited guides.
  - Update the entity-check `SUFFIX` to the Phase B «| طلاقة» rule.
- The comparison page is dated. Re-check every competitor figure by March 2027 (#86).

NEEDS-ALI added (#76–#89):
- #76 what we may promise about a female trainer
- #77 women-only or mixed groups
- #78 who hosts the 50 SAR meeting for women
- #79 camera
- #80 mentor gender
- #81 language of explanation
- #82 class length
- #83 children on the join form
- #84 the TOEFL chip on /join vs «ما نقدّم تحضير التوفل»
- #85 certificate
- #86 re-check date
- #87 the merge + 301
- #88 «6 إلى 8 دقايق» vs «نحو 5 دقائق»
- #89 Preply note corrected

### Phase C2 — Content batch 2 (DONE 2026-12-09)
Commits on main:
- `cfb920b` Phase C2: content batch 2 (13 files)
- `d046458` Phase C2: keep 5 internal links in each new page body (4 files).
  - A re-read after the first push found 6 distinct body links on 4 pages, and the brief allows 3–5 plus the CTA.
  - The links that were cut stay in `related:`.
- plus this handoff commit
- `git fetch` + `git merge origin/main` said "Already up to date" both times. The only foreign commit since C1 is `1757bdf` (Moyasar P2, 19:51), and it touches no file of this phase.

What was done (war-plan §4 items 4–9):
1. **6 new guide pages**, orders 45–50. Each one has:
   - `author: organization`, so the Article author is `#organization`;
   - an answer-first lead of 43–54 words naming «أكاديمية طلاقة (Fluentia Academy)» with a concrete fact;
   - «آخر تحديث»;
   - 5–6 FAQ items with FAQPage schema;
   - exactly 5 distinct internal links in the body, plus the template CTA box and 6 `related:` items;
   - sources with «راجعناها بتاريخ 9 ديسمبر 2026».
   - `/guide/scholarship-english-requirements` (`cta: private`):
     - the King Salman scholarship program's IELTS bands (moe.gov.sa conditions and FAQ pages);
     - why unconditional admission matters;
     - the health-specialties track bands;
     - the Ministry of Health external scholarship plan 2025 as an employer example;
     - which IELTS type to take;
     - «IELTS والتوفل وSTEP: وش نقدّم في طلاقة؟».
   - `/guide/ielts-requirements-saudi-universities` (`cta: private`):
     - graduate-study bands at KSU, UQU and KKU, with each source page's date printed;
     - STEP instead of IELTS: the KSU table pairs IELTS 6 with STEP 83;
     - conditions that recur across university pages;
     - what we offer.
   - `/guide/ielts-for-nurses-health-saudi` (`cta: private`):
     - the Ministry of Education nursing track;
     - the language condition in the Ministry of Health scholarship;
     - registration bands abroad from the regulators' own pages: NMC (UK), NMBI (Ireland), Nursing Council NZ, Ahpra;
     - Academic vs General for nursing;
     - OET as information only.
   - `/guide/ielts-test-fee-saudi` (`cta: private`):
     - 1,705 SAR computer-delivered at IDP and the British Council;
     - One Skill Retake, with both British Council figures shown;
     - what the fee covers;
     - the test cities;
     - preparation cost next to the test fee.
   - `/guide/ielts-academic-vs-general` (`cta: private`):
     - the difference between the two;
     - which type each goal needs;
     - IELTS for UKVI;
     - the same fee for both types.
   - `/guide/free-english-courses-saudi` (`cta: home`):
     - what is free on Doroob;
     - Fluentia's free tools: the level test, 191 irregular verbs, work English in 11 fields;
     - whether free apps are enough;
     - when paid learning is worth it, with the price range 750–3,000 SAR, no free trial and a monthly subscription, all from FACTS.
2. **Offer rules on every page.**
   - The 3 pages that mention TOEFL say «ما نقدّم تحضير التوفل»: scholarship, universities, nurses. TOEFL bands appear as information only.
   - The pages that offer STEP use the exact line «لاختبار STEP دورة مستقلة منفصلة عن الباقات، وتفاصيلها وسعرها عند التواصل»: scholarship, universities.
   - IELTS preparation is offered only inside the private packages (2,000 / 3,000 SAR), with no band guarantee.
   - No price or details are given for STEP.
3. **Hub.** `/guide/ielts` gained «## صفحات IELTS المفصّلة في دليل طلاقة», which links the 6 pages and ielts-private-training. Its related list and inline links were also updated.
   - The related lists of `ielts-private-training` and `step` were updated.
   - C4 still owns the hub vs sales split.
4. **Sources.** `docs/seo/sources-phase3.md` gained «## Phase C2 (content batch 2), checked 2026-12-09»:
   - 88 rows, each with URL, date and exact quote, third-party sources labelled as such;
   - notes on the conflicts found (#92, #93, #99).
   - `scratchpad/c2/tools/strictcheck-c2.py` checked every quoted fragment in those rows against the saved page text: 0 bad.
   - Every number on the 6 pages is in that log or in FACTS.md.
   - The MOH PDF's text layer is garbled, so it is quoted verbatim with a readable rendering in brackets.
5. **Other docs.**
   - `docs/seo/keywords.md`: clusters 2, 5, 8, 9 and 10 now point at the new pages. Cluster 10 is «STEP served; TOEFL not».
   - `scripts/seo-lastmod.json`: +6 keys (86 → 92).

Files:
- `content/guide/`
  - new: scholarship-english-requirements, ielts-requirements-saudi-universities, ielts-for-nurses-health-saudi, ielts-test-fee-saudi, ielts-academic-vs-general, free-english-courses-saudi
  - edited: ielts, ielts-private-training, step
- `docs/seo/`: NEEDS-ALI.md, keywords.md, sources-phase3.md, this file
- `scripts/seo-lastmod.json`

Local gates (fresh `npm run build` of the final content, exit 0):
- **build-guide:** 50 pages (was 44), no warnings.
  - Each new page is in html, .md, llms.txt, llms-full.txt and sitemap-guide.xml (45 URLs).
  - Each has FAQPage JSON-LD and a link from the hub.
- **`scratchpad/c2/tools/pagecheck.py`:** 0 errors on the 6 pages. It checks:
  - lead 40–60 words, FAQ 4–6, internal links, related ≥ 3, sources section;
  - length limits for title, description and summary;
  - forbidden strings: معتمد, native, مضمون/نضمن, Arabic-Indic digits, «ما نقدّم تحضير ستيب», `app…/try`.
- **Forbidden-claim residue:** 0.
- **Retired-claim grep:** the same hits as main before C2 (journal, journey, preview, start/form, terms, and one llms-full line from an older guide). None is on a C2 page.
- **JSON-LD:** 516 blocks in 105 files, 0 parse failures; 73 FAQPage blocks with 478 Q&A. The 2 mismatches are not on C2 pages:
  - the known /verbs whitespace artifact;
  - the homepage, new since C1 and caused by `1757bdf`: its visible FAQ says 53 SAR while the static JSON-LD in `index.html` says 50. See #105.
- **Internal links:** 8,338 checked, 0 missing targets.
- **Disk:** about 7.9 GB free after the build. `wt/dist` and `wt/dist-ssr`, my own build output, were deleted after the verify.

Live verify:
- `cfb920b`: pushed 20:31:45. GitHub check "Cloudflare Pages" success at 20:32:56 (+03).
  - `scratchpad/c2/tools/liveverify-c2.py` uses curl -A GPTBot. It compares visible text and JSON-LD with the local build, compares text files byte for byte, and looks for one Arabic phrase per target in the raw response.
  - Result: 1/21 at 20:32:48, **21/21 at 20:33:50**.
- `d046458`: pushed 20:34:58. Check success at 20:36:03.
  - Result: 12/21 at 20:35:25, **21/21 at 20:36:28**.
- Targets:
  - the 6 pages and their .md mirrors;
  - /guide/, /guide/ielts and its .md, /guide/ielts-private-training, /guide/step;
  - llms.txt, llms-full.txt, sitemap-guide.xml, sitemap.xml.
- `scratchpad/c2/tools/bytecheck-c2.sh`: **21/21 live responses byte-identical** to the local build of `d046458`.

Blockers: none. These gaps were kept off the site rather than guessed:
- no SCFHS band found (#90);
- the IRCC page failed, so there are no Canadian bands (#91);
- hrdf.org.sa returned 500 (#97).

For the next phases:
- **C3:** same method as C2:
  - `author: organization`;
  - every external figure logged with URL, date and quote, then strictcheck;
  - 3–5 body links, with the rest in `related:`.
  - Keep the meeting fee at FACTS (50) until #105 is answered, and add no new fee mentions.
- **C4:**
  - the /guide/ielts hub vs sales split: the hub now has the detailed-pages section, and the sales copy still sits in /guide/ielts and /guide/ielts-private-training;
  - sync the meeting fee everywhere once Ali answers #105.
- **Phase D:**
  - IndexNow for the 6 new URLs plus /guide/, /guide/ielts, /guide/ielts-private-training and /guide/step;
  - the §6 "FAQ schema == visible" check will flag the homepage until #105 is synced;
  - re-check the MOE, MOH, KSU, UQU, KKU, British Council, IDP and Doroob figures by March 2027.

NEEDS-ALI added (#90–#105):
- #90 no SCFHS IELTS band found
- #91 Canada/IRCC failed, no bands
- #92 British Council One Skill Retake 1,075 vs 1,099 SAR
- #93 IDP test centres 31 vs 27
- #94 the MOH 2025 plan may be replaced
- #95 the MOE health track is dated 2021
- #96 the MOE age rule contradicts itself (kept off)
- #97 no open English program under HRDF/Doroob
- #98 Doroob's new name
- #99 KSU STEP 83 vs 85
- #100 old KSU pages (2023)
- #101 do we prepare for both Academic and General Training?
- #102 OET
- #103 IDP promo code kept off
- #104 the scholarship site is «تحت التحديث»
- **#105 meeting fee 50 vs 53 SAR** (`1757bdf`; FACTS and all SEO surfaces say 50, /meeting and the homepage's visible FAQ say 53)

### Phase C3 — Content batch 3 (DONE 2026-12-09)
Commits on main (times +03):
- `bff0648` (20:56) part (a): meeting fee synced to /meeting, 53 SAR by card or Apple Pay, deducted from the first month (48 files; details in its commit body).
- `07ed634` (22:50) content batch 3 (1/3): job-market stats, EF EPI 2026, learn English with ChatGPT, EF city scores on the cities page.
- `cfa23a2` (23:11) content batch 3 (2/3): work emails, presentations, meetings and calls, with workplace-english-phrases as their hub. Merged as `653f2b8` with P6 `4011081` + `8e87b7a`.
- `ec6e279` (23:31) content batch 3 (3/3): Aramco, pronunciation. Merged as `320e077` with P6 `40da5f6` + `70343c9`.
- plus this handoff commit.
- Every merge was `git fetch` + `git merge origin/main`, with no conflicts. The P6 commits are another session's join-portal work. They touch none of this phase's new pages. `4011081` only turned price literals into `{{price:…}}` tokens on the 2 edited pages (the cities page and the workplace hub), outside the C3 sections.

Part (a), meeting fee:
- `bff0648` came from the interrupted earlier run. It changed FACTS.md and 37 guide pages, including /prices, /ai, /press and the English pages. It also changed the build-guide CTA box and added a RETIRED gate for the old 50/transfer/receipt wording. The homepage visible FAQ and its JSON-LD match again, and /about, /private, landing-v2, the article pages and the work-English pages were changed too.
- Resume check on the final build (`320e077`): no «50 ريال/50 ر.س» meeting-fee mention and no transfer wording for the meeting anywhere in dist. Guide pages render «رسومه 53 ريال». The remaining "50" and transfer hits are unrelated:
  - the STEP test fee 150/200;
  - a competitor price of 6,950;
  - an accounting example of 3,450;
  - partner payouts by IBAN in /partners/terms.
- After that, P6 `4011081` (another session) made /join card-first. `/join/meeting/<token>` and the outcome screen still offer bank transfer, so #106 is updated and stays open for the payment flow's owner.

What was done (war-plan §4 items 10–15):
1. **8 new guide pages**, orders 51–58. Each one has:
   - `author: organization`, so the Article author is `#organization`;
   - an answer-first lead of 49–57 words naming «أكاديمية طلاقة (Fluentia Academy)» with one concrete fact;
   - «آخر تحديث»;
   - 6 FAQ items with FAQPage schema;
   - 4–5 internal links in the body plus the template CTA box;
   - sources with «راجعناها بتاريخ 9 ديسمبر 2026».
   - `/guide/english-saudi-job-market-stats` (item 10): the ETS Saudi report (May 2026: 42% of employers now require an English test for every new hire, and 43% more expect it within 5 years), plus Pearson and Arab News with sample sizes and dates. It explains why Arab News says 92% where ETS says 90% (#109). It makes no salary claim, because the Pearson PDF is gone (#108).
   - `/guide/saudi-english-proficiency-ef-epi` (item 11): EF EPI 2026, Saudi Arabia 107 of 117, score 406, «very low»; the skill, city, region and job scores from EF's own page; what each band means and the limits of the index. The new EF city section on `/guide/online-english-riyadh-jeddah-dammam` gives the city scores.
   - `/guide/learn-english-with-chatgpt` (item 13): where ChatGPT helps and where it fails, using OpenAI's own caveat, the ETS 83% figure, and how it fits with a trainer.
   - `/guide/english-work-emails`, `/guide/english-presentations` (`cta: private`) and `/guide/english-meetings-calls` (item 14):
     - ready phrases and full models, anchored on the EF EPI band descriptors;
     - learner mistakes taken from our mistakes data, with example sentences labelled as illustrations;
     - `/guide/workplace-english-phrases` is their hub, with links and related entries added.
   - `/guide/aramco-english-requirements` (item 12): "honest" means:
     - no IELTS band appears on the Aramco pages we read;
     - the CDPNE tests come from Aramco's practice PDF: 3 tests in one 280-minute session, a 60-question English placement test, and its sections;
     - the 2026 criteria: GPA 85%, Qudurat 90 or SAT Math 630 or ACT Math 27, age up to 22 Hijri;
     - registration is closed;
     - the CPP year in Dhahran includes IELTS preparation;
     - the British Council listing is labelled as third-party;
     - Fluentia is independent of Aramco and has no Aramco track;
     - IELTS is offered only in the private packages, with no band guarantee;
     - no SABIC.
   - `/guide/english-pronunciation-arabic-speakers` (item 15):
     - every sound figure comes from Rehman et al. 2020, Language Teaching Research (4 advanced speakers, 599 read sentences): p 27.8%, b 13%, v→f one-way, z 23%, r 35.1%, ð 21.7%, θ 16.8%, oʊ 27.5%, eɪ 15.2%, dʒ 40.1%; -ing + g/k 109 insertions (39.8%); 93.6% of inserted vowels in clusters; t/d deletions;
     - the study's own priorities table and its limits;
     - our mistakes log has no sound category (#110), so our data is used only for speech-side grammar endings (plural 42 of 59 in speech, past tense 33 of 60), with no causal claim;
     - minimal pairs, the -ed rule, /verbs and the platform's pronunciation assessment.
2. **Offer rules.**
   - TOEFL is never offered. STEP gets no new mention.
   - IELTS appears only inside the private packages, with no band guarantee.
   - Every price is a `{{price:…}}` token. Since P6 `4011081` (prices from billing_price_points, gross), the tokens render 2,070 / 3,100 like the rest of the site.
   - No new meeting-fee mention.
3. **Sources.** `docs/seo/sources-phase3.md` has a «## Phase C3» section:
   - 85 rows, each with URL, date and exact quote, third-party sources labelled;
   - notes on the absence claims (Aramco), the illustrations, and the /v/ inconsistency in the study (#112).
   - `scratchpad/c3/tools/strictcheck-c3.py` checked every quoted fragment against the saved source text: 185 fragments, 0 bad.
   - The Aramco practice PDF breaks lam-alef in extraction, so the check compares letter skeletons. The study's tables are quoted from a layout-preserving extraction of the same PDF.
4. `scripts/seo-lastmod.json`: +8 keys (92 → 100). The script also moved /join and /meeting to 2026-12-09, because other sessions changed them.

Files:
- `content/guide/`
  - new: english-saudi-job-market-stats, saudi-english-proficiency-ef-epi, learn-english-with-chatgpt, english-work-emails, english-presentations, english-meetings-calls, aramco-english-requirements, english-pronunciation-arabic-speakers
  - edited: online-english-riyadh-jeddah-dammam, workplace-english-phrases, plus the 37 pages of `bff0648`
- `docs/seo/`: FACTS.md (`bff0648`), NEEDS-ALI.md, sources-phase3.md, this file
- `scripts/`: seo-lastmod.json, build-guide.mjs (`bff0648`)
- `bff0648` also changed `index.html` and these files under `src/pages/`: AboutPage, ArticlePage, landing-v2/content.js, JoinHome, PrivatePage + privateContent.js, WorkEnglishPage.

Local gates (fresh `npm run build` of the merged `320e077`, exit 0):
- **build-guide:** 58 pages. sitemap-guide.xml has 53 URLs. Each new page is in html, .md, llms.txt, llms-full.txt and sitemap-guide.xml.
- **pagecheck:** 0 errors on the 8 new pages. On the 2 edited pages, 4 «معهد/دورات» flags sit in older text from `e6a97c8` and `551198b`, which compares physical institutes and links to the course-prices page. That text is not C3 work.
- **distcheck:** on all 10 C3 pages the JSON-LD parses and the FAQPage has 6 items equal to the visible FAQ. The Article author is `#organization` on the 8 new pages. The 2 edited pages keep their existing author.
- **Banned-claim scan of all 10 C3 pages (html + .md):** 0 hits. The only «توفل» is in the Aramco page's related card for the scholarship page, which is information, not an offer.
- **Price literals:** none on any C3 page. The one literal left is self-study 500 on the cities page, which matches `prices.js`.
- `wt/dist` and `wt/dist-ssr`, my own build output, were deleted after the verify.

Live verify (`scratchpad/c3/tools/liveverify.py`, curl -A GPTBot; compares visible text and JSON-LD with the local build, checks the Arabic brand line, the .md mirrors, llms.txt and sitemap-guide.xml):
- Chunk 1 `07ed634`: 8/8 identical.
- Chunk 2: the GitHub check for `653f2b8` stayed "in_progress" because a newer build superseded it. `70343c9`, which contains it, deployed at 23:22:31. At about 23:30, all 4 pages + 4 .md, llms.txt and sitemap-guide.xml were identical: 0 problems.
- Chunk 3 `320e077`: pushed about 23:33. The GitHub check "Cloudflare Pages" succeeded at 23:36:28. A final run then covered all 10 C3 pages, their 10 .md mirrors, llms.txt and sitemap-guide.xml: **22/22 identical, 0 problems**.
  - That run includes chunks 1 and 2 again, now on top of the P6 merges.
- The only difference between live and local is the Web Analytics beacon that Cloudflare injects.

Blockers: none. These were kept off the site rather than guessed:
- no Pearson salary figures, because the PDF is gone (#108);
- no Aramco IELTS band (#111);
- no Fluentia sound-level figures (#110);
- the study's /v/ count (#112).

For the next phases:
- **C4:**
  - the hub vs sales split for /guide/ielts;
  - de-cannibalise. Watch the workplace-english-phrases hub against english-for-work and english-for-employees, and the new EF EPI page against the cities page's EF section.
- **Phase D:**
  - IndexNow for the 8 new URLs plus /guide/online-english-riyadh-jeddah-dammam and /guide/workplace-english-phrases, and the 37 pages of `bff0648`;
  - re-check EF EPI and ETS when the next editions come out;
  - re-check Aramco when CDPNE registration opens.

NEEDS-ALI added in C3 (#106–#112):
- #105 is now "confirm" (53 SAR by card)
- #106 /join/meeting/<token> + outcome screen still by transfer (updated after P6)
- #107 subscription payment line + VAT wording
- #108 the Pearson Saudi PDF is gone
- #109 ETS 90% vs Arab News 92%
- #110 our mistakes log has no sound-level category
- #111 Aramco publishes no IELTS band (FYI; re-check at registration)
- #112 the /v/ count in the pronunciation study does not add up (FYI)

### Phase C4 — Quick wins on existing pages (DONE 2026-12-10)
Commits on main (times +03). Each push was a fast-forward after `git fetch` (origin/main had not moved since `78ef6b1`), so no merge was needed:
- `8e4e2f1` (23:59, 9 Dec) quick wins (1/4): the interview guide is now «أسئلة مقابلة العمل بالإنجليزي وأجوبتها» (H1 «… 15 سؤالاً بإجابات مترجمة وطريقة STAR»). The 15 model answers of `/articles/اسئلة-مقابلة-عمل-بالانجليزي` moved into it, plus a banking-interview section, and the article 301s to it through `RETIRED_ARTICLES` (one hop; its vercel.json rewrite, work-English links and articleUpgrades entry removed). speaking-fluency → «تحسين المحادثة بالإنجليزي: كيف تطوّر الطلاقة في الكلام؟»; english-from-zero → «كورس إنجليزي من الصفر للكبار (تأسيس)», H1 «أبغى أتعلم إنجليزي من الصفر: من أين يبدأ الكبار؟».
- `89b29e3` (00:08) (2/4): course-prices and how-long (details below); `docs/seo/sources-phase3.md` «Phase C4».
- `7008904` (00:16) (3/4): IELTS hub vs sales page, private and choose clusters re-angled, /stories noindex.
- `1b591a8` (00:23) (4/4): english-for-work merged into english-for-employees with a 301; every reference repointed; keywords.md; NEEDS-ALI #113–#115.
- `7704a6b` (00:24) `npm run seo:lastmod` after the content commits (english-for-work key removed in `1b591a8`).
- `112039b` (00:28) `{{price:self_study}}` on the last three C4-edited pages (how-to-choose, english-from-zero, ielts-private-training); rendered output byte-identical, so lastmod was not re-run.
- plus this handoff commit.

What was done, by war-plan §4 item:
1. **Titles/H1** for interviews, speaking-fluency and english-from-zero (above). Existing authors kept (founder `#ali`).
2. **course-prices**: rows for British Council (4 weeks, 24 h, from 2,898 SAR incl. VAT, about 121 SAR an hour; 30 h = 3,795; "from 77 SAR per hour" = the 90-hour package before VAT), EF English Center Riyadh (6 weeks 3,425; 12 weeks 6,530; IELTS 4,183; Business 4,667; no hours published, so no per-hour figure) and Al-Faisal (748 SAR a level online = 40 h, 18.7 SAR an hour; about 12.5 in bundles; 1,495 in person). A dated note on the Saudi Council of Engineers + EF offer (news of 17 Nov 2020, «تبدأ من 299 ريالاً»), presented as old and "ask first" (#114). Fluentia's price per class only from tokens (`{{perclass:*}}`, `{{permeet:fardi_intensive}}`). Every figure re-read on the provider's own page on 2026-12-10.
3. **how-long**: Cambridge English guided learning hours (about 200 h per CEFR level, the cumulative A1 90–100 … C2 1,000–1,200 table, the four factors, "a guideline only"). The help-centre page answers 403 to scripts, so it was read through its public API (logged).
4. **IELTS hub vs sales page**: `/guide/ielts` is the information hub, «دليل اختبار IELTS في السعودية: الرسوم والأنواع والدرجات» (H1 «دليل اختبار IELTS: الرسوم وAcademic أم General والدرجات المطلوبة في السعودية»). New fees section (1,705 / UKVI 1,815 / one-skill retake from 1,075) and required-scores section (scholarship 5.5 / 46 iBT, KSU, KKU, UK nursing) summarised from the C2 detail pages with links; 7 information FAQs; the sales copy is now a 2-line pointer to `/guide/ielts-private-training` (private packages only, no band guarantee), which stays the sales page. Anchors on faq and online-english-saudi-arabia follow the intent.
5. **De-cannibalisation** (one primary per intent; the only 301 is the work page):
   - *Private cluster, no 301*: `/private` is primary. private-training = what each 1:1 programme includes and costs; private-english-lessons-online = «كيف تختار دروس إنجليزي خصوصية أونلاين؟ 6 معايير» (criteria, independent tutor vs booking platform vs academy, questions before paying); private-english-teacher-online = how a 1:1 tutor works and who it suits (its duplicated comparison table became «أي برنامج فردي يناسبك؟»); group-vs-private and female-english-tutor-online unchanged.
   - *Choose/cities cluster, no 301*: how-to-choose = «10 أسئلة قبل أن تدفع»; online-english-saudi-arabia = the overview (its evaluation checklist cut to a summary + link, the guide map re-anchored); the cities page keeps the local data. best-online-english-academy-saudi was already merged in C1.
   - *Work cluster*: `/guide/english-for-work` → `/guide/english-for-employees` (bare, `/` and `.md`, one hop each, in `scripts/cloudflare-routing.mjs` after the C1 block). The unique content moved over: situations table with model sentences, the three things that make work English harder, the weekly plan, field curriculum, interviews/CV with unlimited correction, free materials (no hard-coded verb count), the package table with a "why" column, the EF EPI source (re-read 2026-12-10), and the two unique FAQs. New title «دورة إنجليزي للموظفين أونلاين: إنجليزي العمل والوظيفة», H1 «… ماذا يحتاج عملك وأي مسار يناسبك؟», 8 FAQs. Repointed: 10 guide pages (related lists and body links), the email and CV articles (`articleUpgrades.js`), the work-English page related list, the seo-lastmod key, keywords.md (clusters 1, 3, 4, 5, 6, 7; the interview-pair note is superseded).
   - *Reviewed, kept separate*: the EF EPI page (national) vs the cities page's EF section (city scores), already cross-linked; workplace-english-phrases stays the phrases hub next to english-for-employees.
6. **/stories**: `PAGE_SEO["/stories"].noindex = STORIES.length < 3` (1 story now), so it serves «noindex, nofollow» and leaves the sitemap; it flips back by itself at the third story (#115).
7. **Self-study price**: `{{price:self_study}}` on every C4-edited page.

Files (`78ef6b1..112039b`):
- `content/guide/`: deleted english-for-work; edited business, english-course-prices-saudi, english-for-employees, english-for-job-interviews, english-from-zero, english-presentations, english-saudi-job-market-stats, english-work-emails, faq, fluentia-vs-passion, how-long-to-learn-english, how-to-choose-online-english-academy, ielts, ielts-for-nurses-health-saudi, ielts-private-training, online-english-saudi-arabia, private-english-lessons-online, private-english-teacher-online, private-training, speaking-fluency, workplace-english-phrases
- `src/`: content/articles.js, content/articleUpgrades.js, content/seo.js, content/workEnglish.js, pages/work/WorkEnglishHub.jsx, pages/work/WorkEnglishPage.jsx
- `scripts/`: cloudflare-routing.mjs, seo-lastmod.json; `vercel.json`
- `docs/seo/`: NEEDS-ALI.md, keywords.md, sources-phase3.md, this file

Local gates (fresh `npm run build` of `112039b`, exit 0):
- build-guide 57 pages (58 − english-for-work); build-sitemaps 97 URLs (99 − /stories − english-for-work); `dist/_redirects` has the three new lines; no `{{` left in dist; `english-for-work` appears nowhere outside the 301s and docs history.
- distcheck: JSON-LD parses on every C4 page and the FAQPage equals the visible FAQ (employees 8). Edited pages keep the founder author, as the rules require. `/business` (path `/business`) checked by hand.
- pagecheck: fixed on the way «الأفضل» (employees FAQ) and «نتيجة مضمونة» (employees, fluentia-vs-passion). Accepted flags: «دورة/دورات» outside headings (FACTS line 81 allows them; mostly the official «دورة ستيب مستقلة»); older text in faq («هل في حصة تجريبية مجانية؟» answered «ما عندنا…», «التسجيل المعتمد» = the class recording, «نضمن» inside the STEP answer) and business («هل عندكم حصة تجريبية مجانية للموظفين؟» answered «ما عندنا حصة تجريبية مجانية»).
- bancheck: only TOEFL as requirement facts or «ما نقدّم تحضير التوفل», and «ما عندنا حصة تجريبية».
- `wt/dist` and `wt/dist-ssr` deleted after the verify.

Live verify (curl -A GPTBot, after the "Cloudflare Pages" check succeeded):
- `7704a6b` (check success 00:27): `scratchpad/c3/tools/liveverify.py` on the 20 C4 guide pages + 20 `.md` mirrors: **40/40 byte-identical to the local build** (beacon aside), brand line present, all 20 in llms.txt and sitemap-guide.xml, 0 problems.
- `scratchpad/c4/livecheck.sh`: 4/4 single-hop 301s (english-for-work bare, `/`, `.md`, and the percent-encoded interview article; each target answers 200 directly); /stories serves «noindex, nofollow»; the new text is live on ielts, private-english-lessons-online, how-to-choose, english-for-employees, course-prices, how-long, interviews, speaking-fluency, english-from-zero, /business and /work-english/medical; sitemap-guide.xml and llms.txt no longer list english-for-work: 0 problems.
- `112039b`: check success 00:32; liveverify on the 3 re-tokenised pages + english-for-employees (+ .md): 8/8 byte-identical, 0 problems. livecheck.sh: one run during the cut-over missed one check (not repeatable); the next 3 runs were 0 problems. The email and CV articles no longer link english-for-work (checked live).

Blockers: none. FYI: the branch ref `feat/seo-geo-p3-war` now also exists on origin (pushed once with `1b591a8`); main is the deploy branch.

For Phase D:
- IndexNow for the C4 URLs: /guide/english-for-job-interviews, /guide/speaking-fluency, /guide/english-from-zero, /guide/english-course-prices-saudi, /guide/how-long-to-learn-english, /guide/ielts, /guide/ielts-private-training, /guide/private-english-lessons-online, /guide/private-english-teacher-online, /guide/private-training, /guide/how-to-choose-online-english-academy, /guide/online-english-saudi-arabia, /guide/faq, /guide/english-for-employees, /business, /guide/english-presentations, /guide/english-saudi-job-market-stats, /guide/english-work-emails, /guide/workplace-english-phrases, /guide/fluentia-vs-passion, /guide/ielts-for-nurses-health-saudi, /stories, the email and CV articles, /work-english/*; and the two 301 sources (/guide/english-for-work, the old interview article) so engines pick up the redirects.
- §6 "301 single-hop": include the C1 and C4 redirects.
- A literal «500» self-study price is still typed on 13 pages C4 did not touch (it matches `prices.js` today): apps-vs-tutor-vs-academy, ai, about, fluentia-vs-berlitz, fluentia-vs-ef, fluentia-vs-preply, group-vs-private, how-it-works, is-fluentia-legit, index, press, online-english-riyadh-jeddah-dammam, pricing. Swap in `{{price:self_study}}` in one pass (rendered output stays identical).
- Re-check the British Council, EF Riyadh and Al-Faisal prices and the SCE note when the next price season starts.

NEEDS-ALI added in C4 (#113–#115):
- #113 FYI: the two 301s (interview article, english-for-work); open items #3, #10 and #19 now apply to english-for-employees
- #114 is the Saudi Council of Engineers + EF offer (2020, from 299 SAR) still running?
- #115 /stories is noindex until 3 real stories (1 now)

### Phase D — Regenerate, verify, IndexNow, report data (DONE 2026-12-10)
Commits on main (times +03). Started with `git fetch` + `git merge origin/main` (`7495eee`); origin/main did not move during the phase, so every push was a fast-forward:
- `fc1edad` (01:04) `{{price:self_study}}` on the 15 guide pages that still typed «500» (30 spots: about, ai, apps-vs-tutor-vs-academy, en-about, en-press, fluentia-vs-berlitz, fluentia-vs-ef, fluentia-vs-preply, group-vs-private, how-it-works, index, is-fluentia-legit, online-english-riyadh-jeddah-dammam, press, pricing); rendered output byte-identical. `scripts/seo/entity-check.mjs` accepts the Phase B «| طلاقة» suffix on /guide, /articles and /journal (full brand still required elsewhere).
- `ebb98b8` (01:04) font-race CLS: Readex Pro v27 self-hosted (`public/fonts/readex-pro-v27-{arabic,latin,latin-ext,vietnamese}.woff2`, @font-face in `scripts/guide/guide.css`); `build-guide.mjs` preloads readex-arabic, kufam-800-arabic, readex-latin and kufam-800-latin at the top of `<head>` and no longer loads Google Fonts. `public/_headers`: `/fonts/*` `max-age=2592000`; `/fonts/readex-pro-v27-*` `public, max-age=31536000, immutable` (versioned names). Repo file only, no Cloudflare setting touched.
- `f2ea55c` (01:14) `scripts/seo/lastmod.mjs` skips commits whose message says "byte-identical" (token-only edits no longer move lastmod). FACTS.md: a row for what pages print since P6 (gross prices 780 / 1,555 / 2,070 / 3,100, range, per-class figures, card-first wording) and a row for the homepage impact band (12,000 / 8,700 / 7,900 / 500 = platform counts of 2026-11-16 rounded down, `Acts.jsx` IMPACT_STATS, homepage only). NEEDS-ALI #75 gate result, #116, #117.
- `fb4f501` (01:14) Western digits: article bylines (`ArticlePage.jsx`, `ar-EG-u-nu-latn`), /partners steps (`PartnersLanding.jsx`), form sections (`_shared/ApplicationForm.jsx`), commission calculator (`_shared/CommissionCalculator.jsx`, `en-US`).
- `99e8b6a` (01:15) `npm run seo:lastmod`: /partners and /partners/terms → 2026-12-10.
- `810905a` (01:18) NEEDS-ALI #75 note on its own line.
- plus this commit: `docs/seo/PHASE3-REPORT-DATA.md` (new) and this file.

Regenerated (by the build from the content, no hand edits): llms.txt, llms-full.txt, every `.md` mirror, sitemap.xml + sitemap-pages (38) / sitemap-guide (52) / sitemap-journal (7) = 97 URLs, lastmod from git (`npm run seo:lastmod`). llms.txt lists /prices, /business, /ai, /press, /en/press and the 2026 comparison page.

Verification (§6), fresh `npm run build` of `810905a` (exit 0; sync-prices "prices.js matches the table"; build-guide 57 pages), then live after the deploy (push 01:18:55, GitHub check "Cloudflare Pages" success 01:20:31):

| Check | Local build | Live |
|---|---|---|
| Forbidden-claim grep (§2.10) | 0 unintended; intended residue only (negated free trial, «العرض التجريبي» vocabulary, «د. علي الأحمد» on React pages + 2 article bylines #58, TOEFL negations/requirements, Laila tile #68, superlatives in advice/negations, legacy noindex #64) | same bytes (below) |
| Numbers traceable (28 routes: 19 new guides, /prices, /business, /ai, /press, /en/press, /executive, /waves, /private, /) | 6 untraced, all explained: /press + /en/press «29%» screenshot caption and «512 × 512» icon size; /private «89 percent» in an English example; /executive «7,000» (#75) | same bytes |
| JSON-LD parses / FAQ == visible | 465 blocks, 0 errors / 58 pages, 420 Q, 0 mismatches | same bytes |
| GPTBot full text | n/a | 133/133 files byte-identical to the local build (beacon removed): 57 guide-template pages + 57 `.md`, llms.txt, llms-full.txt, 4 sitemaps, robots.txt, /, /private, /about, /partners, /executive, /waves, /start, /stories, /work-english, /work-english/it, 2 articles; min 1,003 visible chars, min 705 Arabic letters on Arabic pages |
| Internal links | 3,282 links, 198 targets, 0 missing, 0 via redirect (5 `/tour/*` = Pages Function) | /tour/{unit,library,grammar,verbs,expressions} 200 |
| 301s single-hop | 28 rules in `_redirects` | 28/28: one hop (26 × 301, 2 × 308), each target 200 directly |
| entity-check | 100 pages, 0 problems | — |
| Fonts | 57/57 guide pages preload readex-v27-arabic, 0 Google Fonts | readex-v27 `max-age=31536000, immutable`; alexandria `max-age=2592000`; bytes equal; 0 googleapis on live guide pages |
| Arabic-Indic digits | only /start/form (noindex, `StartPage.jsx` belongs to another session) | — |

Lighthouse mobile, production, 01:21–01:25, load average 6.9–19 (other sessions), benchmarkIndex 842–1,704:
- /: median **84** (55, 67, 85, 86, 84) vs Phase B 69; LCP 2.62 s (2.5 s); CLS 0 ×5; TBT median 428 ms.
- /prices: median **98** (98, 99, 98, 98, 99) vs 91; LCP 1.34 s (2.06 s); CLS 0 in 4 of 5, run 1 = 0.061 (the new font files' first fetch from a cold edge right after the deploy; runs 2–5 = 0). Before: one run of 5 at 0.29.
- /private: median **99** (66, 99, 99, 99, 99) vs 90; LCP 1.28 s; CLS ≤ 0.003.
- /guide/faq: 99, 98, 100 vs 96, 95, 78; CLS 0 ×3 (was 0.27 in one of 3).
- No page worse. Runs 1 of / and /private lost on TBT only (host CPU). Scripts: `scratchpad/d/lh.sh`, `lhsum.py`.

IndexNow: `node scripts/seo/indexnow.mjs --urls <95> --send` at 01:22 → **HTTP 200**, 95 URLs: everything changed or added since `5494433^` (FIXES Phase 1 onwards: guides, React pages, the 8 article URLs incl. the 6 retired ones, the data JSON), plus /start, the 11 /work-english field pages, and the 301 sources /pricing, /guide/pricing, /guide/best-online-english-academy-saudi, /guide/english-for-work. Key file live (200, text/plain). Future pushes: `.github/workflows/indexnow.yml` (sleep 300, `--since $BEFORE --send`).

Report data: `docs/seo/PHASE3-REPORT-DATA.md` (verification, 43 fixed items, 22 new pages + 1 JSON + the 301s, NEEDS-ALI merged into 32 questions in the orchestrator's order with refs, next 10 page ideas from the autocomplete data).

Scripts (scratchpad, not committed): `d/gatesD.py`, `d/classifyD.py`, `d/numbersD.py` + `d/routesD.txt`, `d/fontcov.py`, `d/liveD.py` (live byte compare, redirects, font headers, /tour), `d/lh.sh`, `d/lhsum.py`. `wt/dist`, `wt/dist-ssr` and the before/after build copies deleted after the verify.

Blockers: none.

NEEDS-ALI added in D: #116 new gross prices 780 / 1,555 / 2,070 / 3,100 (supersedes the per-class figures of #69); #117 card payment for subscriptions and the IBAN still on /join/meeting/<token> (extends #37, #59, #107; #106 otherwise settled). #75 gained the gate result (/executive is the only indexable page with numbers outside FACTS; not edited).

FYI for whoever comes next:
- /start/form still renders Arabic-Indic digits (noindex; `StartPage.jsx` is another session's).
- The homepage impact band (12,000 / 8,700 / 7,900 / 500) is a 2026-11-16 snapshot: refresh it before quoting it anywhere else.
- Re-check dates: competitor figures by March 2027; MOH plan mid-2027; EF EPI and ETS at their next editions; Aramco CDPNE when registration opens; British Council, EF Riyadh and Al-Faisal prices next season.

---

## Log — Phase E (Ali's answers 2026-12-10), DONE 2026-12-10 02:20

Commit **575eb03** pushed to main 02:20 (no merge needed, main was 0375ebe); live 02:21:54. Build: all gates pass, 57 guide pages, llms, 97 sitemap URLs.

Applied:
- **1 Public prices**: every public surface prints only 780 / 1,555 / 2,070 / 3,100. `/legacy` (`src/App.jsx`) hard-coded 2,000 → `PRICES.fardi`, its "us" comparison row → the live range, and the `privateContent.js` comment → 3,100. A new RETIRED gate in `scripts/build-guide.mjs` blocks 750 / 1,500 / 2,000 / 3,000 written as a price (ر.س / ريال / SAR) in guides. FACTS §000 #1 marks them INTERNAL and says never publish. Brochure PDFs carry no prices (checked).
- **2 No VAT/tax**:
  - Removed from 5 guides, including the British Council «77 ر.س قبل الضريبة» lines and the job-interview example.
  - The 3 VAT example sentences in `src/content/articles.js` were rewritten.
  - The CR example in `work-english/legal.js` was rewritten.
  - A RETIRED gate `/ضريب|VAT|tax/` now runs on guides.
- **3 Meeting payment, card + bank transfer**:
  - The pages changed: `paidMeeting.js` (steps + FAQ), `MeetingExplainer.jsx`, the homepage FAQ in `index.html` and `JoinHome.jsx`, 15 guides and `build-guide.mjs` (the llms meeting lines).
  - The transfer/receipt RETIRED patterns were removed.
  - Checkout logic is untouched.
- **5 No native speaker**: already clean; 0 hits live.
- **7 Self-study unlisted**:
  - `PRICING.entryTier.unlisted = true`. Hide, don't delete: the code, route and `prices.js` data are kept.
  - The tier is skipped in V1Pricing, PricingSection, cinema-preview More, landing-preview, joinContent TIERS, StartPage, the legacy App, the FORM tier options and the `org.mjs` `packages()` Course JSON-LD.
  - The self-study Course block and its 500 Offer were removed from `index.html`.
  - 23 guides updated (rows, sentences, FAQ).
  - `{{price:self_study}}` and the self-study phrases fail the build.
- **9 TOEFL**: `JoinApply.jsx` `SITE_LABEL` shows «التوفل (قريباً)». The stored value `toefl` and lms `questions.ts` are unchanged.
- **10 /executive**:
  - 7,000 and «3 موظفين» are gone from the page, FAQ, `seo.js` description and OG.
  - The fee reads «عند الطلب» and «نرسل لك الرسوم بعد ما توصلنا رسالتك», and companies read «عرض حسب عدد الموظفين».
  - The form label «(3 فأكثر)» and its min-3 check became ≥ 1. The server sprint-public has no minimum.
  - `EXEC_PRICE_SAR` is kept in code, unpublished.
- **4, 8 (unanswered)**: nothing changed; they stay open in NEEDS-ALI (#105 fee, #76–#80). **6** answered 2026-12-10: اسم المؤسس يُكتب دائماً د. علي (#42/#58 closed).
- **Docs**:
  - FACTS.md has a new §000 «Ali's decisions 2026-12-10», which wins over every row.
  - The old rows are patched with superseded/internal notes, and §4 is flagged INTERNAL with self-study UNLISTED.
  - NEEDS-ALI.md marks #40, #57, #69, #70, #75, #84, #105 (payment part), #106 and #116 DECIDED, and adds #118–#123.

Files: 29 `content/guide/*.md`, `index.html`, `scripts/build-guide.mjs`, `scripts/guide/org.mjs`, `src/App.jsx`, `src/content/{articles,paidMeeting,seo,sprintPages}.js`, `src/content/work-english/legal.js`, `src/pages/{AboutPage,StartPage}.jsx`, `src/pages/apply/JoinApply.jsx`, `src/pages/cinema-preview/More.jsx`, `src/pages/executive/ExecutivePage.jsx`, `src/pages/join/joinContent.js`, `src/pages/landing-preview/shared.jsx`, `src/pages/landing-v2/{PricingSection.jsx,content.js}`, `src/pages/meeting/MeetingExplainer.jsx`, `src/pages/next/JoinHome.jsx`, `src/pages/private/privateContent.js`, `src/pages/sprint/ExecutiveForm.jsx`, `src/pages/v1/V1Pricing.jsx`, `docs/seo/{FACTS,NEEDS-ALI}.md`.

Live verify, `curl -A GPTBot` at 02:22:
- Pages checked: /, /prices, /private, /meeting, /executive, /ai, /press, /en/press, /llms.txt, /llms-full.txt.
- Every page: self-study 0, VAT/tax 0, internal price as SAR 0, «500 ر.س» 0, native 0, and only 780 / 1,555 / 2,070 / 3,100 present.
- /: 4 Course JSON-LD blocks.
- /meeting: «بتحويل بنكي» present.
- /executive: «7,000» 0 (the only "7000" is a JS `setTimeout`), «3 موظفين» 0, «عند الطلب» ×2.
- /join chunk `JoinApply-BHzfeSM8.js` contains «التوفل (قريباً)».

IndexNow: 40 URLs sent at 02:23 and got **HTTP 200**: the 29 changed guides (by live path), /, /prices, /private, /meeting, /executive, /join, /about, /work-english, /work-english/legal, the CV article, llms.txt and llms-full.txt.

Not applied, or exceptions (all in NEEDS-ALI #118–#123):
- The VAT vocabulary in the accounting-English lesson `/work-english/accounting` (curriculum, kept).
- The TikTok pixel default `value = 750`.
- The legacy unrendered `pr:500` and the `whatsapp.js` `packageSelfLearn` text.
- The /executive "30 days, daily session" definition.
- lms `questions.ts` still says «TOEFL».
- The /join application copy still says the meeting fee is card only (only the TOEFL label was authorised on /join), and the /meeting guest checkout is card-only by design.

Build output deleted. Scripts are in scratchpad `e/` (not committed).

Blockers: none.

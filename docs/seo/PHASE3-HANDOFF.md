# SEO + GEO Phase 3 "War Plan" — handoff (started 2026-12-09)

Source prompt (READ IN FULL FIRST): `/Users/dr.ali/Downloads/FLUENTIA-SEO-GEO-PHASE3-WAR-PLAN.md`
Also read: `docs/seo/PHASE2-HANDOFF.md`, `docs/seo/FIXES-PRESS-HANDOFF.md`, `docs/seo/FACTS.md`, `docs/seo/NEEDS-ALI.md`, `docs/seo/keywords.md`, `content/guide/README.md`.

Worktree (private to this task): `/private/tmp/claude-501/s/652930273059/scratchpad/wt`, branch `feat/seo-geo-p3-war`, cut from origin/main 65ae819.

## IMPORTANT context: the FIXES-AND-PRESS-KIT prompt WAS already run (partly)
Its Phase 1 (free-trial removal across guide/articles/work-english/StartPage, 50 SAR meeting private-only, registered-entity line on /start, one 500 SAR self-study description, build gate on trial wording in `scripts/build-guide.mjs` FORBIDDEN) and Phase 2 (`/press` + `/en/press`, logos, screenshots, footer «للإعلام») are DONE on main (5494433, 614d4dd). Its phases 3–4 are superseded by this plan. So:
- Phase A here = AUDIT what is already correct, then fix only what remains (the war plan's list is broader: claims, /guide/step, comparison hardening, mistakes-data page, Arabic quality, joining flow wording, `/try` CTA naming…).
- `/press` exists: Phase B only verifies/upgrades it against the war plan; do not rebuild it.

## Rules for every phase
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
| B | §3 Money pages & entity: `/prices` (+ `/pricing` 301), `/business`, `/ai`, `/press` check/upgrade, `/private` upgrade, homepage sub-H1 + «آخر تحديث» + meta, title suffix «| طلاقة», waiting-list line, Organization sameAs/knowsAbout/slogan/areaServed + wikidata-item.json; push + verify | TODO |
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

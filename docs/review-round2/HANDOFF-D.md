# Round 2 · Session D (LMS guest pages + level names): HANDOFF

**Spec (read in full first):** `docs/review-round2/D-SPEC.md` (copy of `~/Downloads/fluentia-r2-D-lms-levels.md`).
Started 2026-12-22. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.
Where this file and the spec differ, this file wins (it carries Ali's standing rules).

## Where to work
- **Site:** worktree `~/projects/fluentia-site-D`, branch `round2-D`. This handoff lives here.
- **LMS:** worktree `~/worktrees/r2-d-lms`, branch `feat/r2-d` (from origin/main 283acaaf).
- Both have a private `node_modules`. Never work in `~/projects/fluentia-lms`, `~/projects/fluentia-site`, or another session's worktree.
- **Sessions B (sales pages) and C (content tools) push to the site main all the time;** B may also touch LMS hiring files; another session was rebuilding LMS student pages (`~/wt/student-pages`, last push 02:17). Edit only what your notes need, fetch and rebase before every push, keep BOTH sides' intent on a conflict. Session A's shared components (`src/inner-light/*`) are used as they are.
- Read first: the repo's `CLAUDE.md`; site `docs/review-round2/SYSTEM.md`; for LMS DB / edge work `docs/claude/security-gate.md`; the phase log below.

## Rules for every phase
- **Never run `vite build` / `npm run build` locally.** Vite DEV server, eslint, `check-imports` and single node scripts are fine. LMS pre-push: eslint AND check-imports.
- **Prove on a Cloudflare branch preview, then ship to main:** commit → push the branch → wait for the preview with YOUR sha (`npx wrangler pages deployment list --project-name fluentia-site` or `fluentia-lms`; this Mac reaches pages.dev only through the site's `tools/inner-light/pages-dev-route.mjs`) → screenshots → `git fetch origin && git rebase origin/main` → `git push origin HEAD:main` (fast-forward, NEVER force; the branch itself may need `--force-with-lease`) → confirm production serves the new CONTENT and `#root` renders. HTTP 200 proves nothing. If previews do not work for the LMS, prove on the dev server and then on production.
- **Stage precise paths. Never `git add -A` / `.` / `-u`** (overrides the spec). Commit message `Round 2 D: <what> (<N10|N7>)`. No bare `git stash`.
- LMS: changelog entry at the TOP of `docs/claude/changelog/2026-12.md`, with the load-cost line. Never bypass predeploy / drift checks with `--no-verify`. A migration applied through MCP makes the drift gate refuse the push: use the repo's own `npm run db:migrate` path, or commit the matching file.
- **DB:** back up first, every UPDATE returns its rows and you count them, soft delete only. New `security definer` functions follow `~/.claude/CLAUDE.md`. When you replace a function, start from the LIVE definition (`pg_get_functiondef`) and keep its owner, grants, volatility and search_path. No locks on hot tables.
- **Edge functions:** read the live `verify_jwt` and keep it; download the live source and assert no origin/main line is missing from what you deploy; keep a rollback copy. A change in `_shared/` means redeploying every function that imports it and shows the changed text.
- **Never** send real emails, pushes or messages to anyone for testing (auth emails never to test or `@fluentia.academy` addresses). Never submit real leads, forms or payments: intercept and check the payload. Where the spec needs one real run (the trial), use the name «اختبار كلود» and a phone 5000009xx, then clean it up (soft).
- **Design:** the bar is "looks as designed as the homepage". Flat solid colours only: no gradients, glows, blurs, blobs, decorative shadows, coloured side stripes, glowing buttons, gradient text. No generic AI look (eyebrow over every heading, icon in a tinted square in a card grid, decorative numbering, pill badges everywhere, emoji as icons). Tokens and fonts: exact values from the site's `src/inner-light/il.css`.
- **Copy:** natural Saudi Arabic, Western numerals, Gregorian dates. No accreditation, guarantees, free trial CLASS, start dates, payment fees, Telegram, WhatsApp, «VIP», volume discounts; never 208/260/312. Always «د. علي». «مرشدين أكاديميين», never «مدربين», for practice sessions. Brand = طلاقة. CEFR: only «متوافق مع مستويات CEFR», never an official CEFR certificate.
- **RTL:** logical properties; isolate Latin runs (CEFR codes, emails, English) so «المتوسط · B1» never flips. iPhone Safari first: 390px, 44px targets, 16px inputs, safe areas, no regex lookbehind, `prefers-reduced-motion`. No horizontal scroll. Contrast ≥ 4.5:1.
- **SEE your work:** screenshot 1440 and 390 (WebKit for the phone), open the PNGs, criticise honestly against the homepage, fix, at least 2 rounds. QA browsers must BLOCK analytics hosts. Screenshots stay out of git, in `~/worktrees/_r2-d-shots/`.
- **Speed:** independent checks run at the same time in one tool call, up to 3 browsers. Never skip a check to save time.
- **Disk is very tight (about 4.6 GB free): check `df -h ~` first,** keep files small, don't delete things you didn't create. Kill your dev servers and browsers when done. Put complex shell in a script file.
- Don't launch subagents. At the end update this file (phase DONE, what was done, files, commits, blockers, decisions, what later phases need) and push it to the site main. Not verified = say so.

## The level system (N7): the ONLY names
| Level | CEFR | Arabic | English |
|---|---|---|---|
| 0 | Pre-A1 | التمهيدي | Foundation |
| 1 | A1 | المبتدئ | Beginner |
| 2 | A2 | الأساسي | Elementary |
| 3 | B1 | المتوسط | Intermediate |
| 4 | B2 | فوق المتوسط | Upper-Intermediate |
| 5 | C1 | المتقدم | Advanced |

Can-do lines are in the spec, verbatim. Format «المتوسط · B1»; test result «مستواك: المتوسط (B1)»; certificate «شهادة اجتياز المستوى المتوسط (B1)».

**Old names to remove** (four sets exist, not two):
1. ما قبل الخطوة الأولى / الخطوة الأولى / بداية الثقة / صار يتكلم / ثقة كاملة / جاهز للعالم (English: First Step, Building Confidence, Finding Voice, Full Confidence, World Ready).
2. تأسيس / أساسيات / تطوير / طلاقة / تمكّن / احتراف (English: Foundation, Basics or Essentials, Development, Fluency, Mastery, Proficiency).
3. SQL `_join_level_label`: التأسيس / الأساسيات / التطوير / الطلاقة / التمكّن / الاحتراف.
4. Certificate ordinals «المستوى التأسيسي / الأول / …» (`_cert_level_ordinal_ar`, `ORDINAL_AR`).

**These words are also ordinary Arabic.** «الخطوة الأولى» as "the first step", «بثقة كاملة», «أساسيات البرمجة», «احترافية», «نتمكّن», the fluency SCORE «الطلاقة», the brand طلاقة, and the TRACK names تأسيس / تطوير all stay. Judge every hit by reading it; never blind-replace.

## What we know
- **DB:** `curriculum_levels` has 6 rows (levels 0–5, values = set 2, `cefr` correct). `_join_level_label` is used by `_join_render, join_staff_get, join_board, join_staff_groups, join_public_cohorts, join_svc_view, join_meeting_list`. `_cert_level_ordinal_ar` by `certificate_prefill, verify_certificate`. `_abot_goal_ar`, `_csw_opener_for`, `_sales_goal_ar`, `crm_recommend_package` contain تطوير/تأسيس as goals or tracks (check, probably stay).
- `certificates`: 1 row, issued with «طلاقة» (level 3). It must render and verify exactly as issued.
- `level_test_results.level_ar`: 162 rows with set-1 names, written by the site's test. History stays as stored; every screen must derive the name from the level code, not from this text. Find who writes and validates it.
- `students.curriculum_level_labels`: 1 student with custom labels, not level names: leave. One group is named «بداية الثقة — المجموعة أ».
- **LMS code, set 1:** `join/lib/config.js`, `src/lib/constants.js:60`, `src/pages/admin/AdminLevelTests.jsx`, `src/staff/pages/sales/LevelTestsView.jsx`, `src/pages/staff/enrollment-b/ActionDialogs.jsx`, `src/i18n/studentEn.json`, `supabase/functions/_shared/portal-mail-templates.ts`, `placement-engine`, `seed-curriculum`, `FLUENTIA-SPEC.md`, `scripts/snapshots/02-extract-l2-content.cjs`.
- **LMS code, set 2:** `scenes/lib/scenesApi.js`, `curriculum/{UnitContent,UnitContentRouter,UnitContentOriginal,StylePreview}.jsx`, `admin/curriculum/CurriculumMap.jsx`, `staff/StaffStudentTracks.jsx`; to judge: `lib/enrollment/labels.js`, `features/join/portal/*`, `features/caller/*`, `features/salesHub/*`, `features/outreach/model.js`, `features/introMeetings/api.js`, `lib/levelDescription.js`, `PlacementTest.jsx`, `PlacementResultsPage.jsx`, `StaffMaterials.jsx`, `StaffSpeakingTopics.jsx`, `AdminRecordings.jsx`, `teacher/pay/*`, `coach-chat`, `generate-task-briefing`, `ai-writing-feedback`, `reply-assistant`. This list came from a quick grep and is NOT complete.
- **Certificates:** one template `src/lib/certificates/template.js`, old + new admin pages in `src/features/certificates/`, public check `/verify/:code`.
- **Site code, set 1:** `src/App.jsx:280-285`, `src/pages/level-test/{engine,bank}.js`, `src/pages/level-test-v2/{engine,shareCard}.js` + `LevelTestV2.jsx:135`, perhaps `src/content/articles.js:192`. The other hits of «الخطوة الأولى» are ordinary wording.
- **Guest pages:** routes in `src/App.jsx` ~1037–1135. The trial is one route `/try` (`src/pages/public/trial/`, 745 + 317 lines, edge `trial-lesson`); the site links to it with `src/lib/trialLink.js` (`?job=`…). `/login`, `/forgot-password`, `/reset-password` and partner login were rebuilt on 12-21 (bb1cf647, `src/features/auth/`): look before changing, keep the logic.
- The iOS / Android / Mac apps show the same web login and pages inside a shell: safe areas and the app's own background colour must still look right.
- `join/` in the LMS repo is a separate app (join.fluentia.academy, `vite.join.config.js`).

## Phases
| # | Phase | Status |
|---|---|---|
| P1 | **N7 data layer** (LMS): backup, `curriculum_levels`, SQL functions, shared modules, certificates, emails, edge functions | DONE (22 Dec 2026) |
| P2 | **N7 LMS screens**: every role, old + new admin, join app | DONE |
| P3 | **N7 site**: levels module, level test, share card, schema, guides, `llms.txt` | DONE |
| P4 | **N10 foundation + `/try`**, every step and field | DONE (22 Dec 2026) |
| P5 | **N10**: login family, `/test`, `/verify`, `/testimonials`, `/unsubscribe`, `/preview/verbs-*` | DONE (22 Dec 2026) |
| P6 | **N10**: `/join/*`, `/enroll/*`, join.fluentia.academy, shared reports, `/parent`, partner public pages | DONE (22 Dec 2026) |
| P7 | **QA on production + `D-REPORT.md`** | DONE (22 Dec 2026) |

### P1 detail
- Backup: `docs/levels-rename-backup.json` in the LMS repo (full rows + old definitions of every function you replace) AND a backup table (RLS on, no grants to anon / authenticated).
- First find everything that COMPARES or keys on a level name (SQL, code, JSON), so the rename breaks nothing.
- One LMS source for hardcoded needs: a small module (`src/lib/levels.js`: names, CEFR, can-do lines, formatters for the three display formats) and its twin for edge functions in `supabase/functions/_shared/`. A check that fails when a module and `curriculum_levels` differ is welcome. SQL labels should read `curriculum_levels` rather than hold another copy.
- Certificates: new ones use «شهادة اجتياز المستوى المتوسط (B1)» in both languages and on `/verify`; the issued one stays byte-identical in its render and on `/verify` (prove it, before and after). The rule that separates them must rest on what is stored in the row, not on a date guess.
- Prompts in edge functions that name levels: change the name, keep the CEFR and the teaching rules.
- The group «بداية الثقة — المجموعة أ»: if active and visible, rename it to the new system with a backup and check that nothing looks it up by name; if inactive, leave it and say so.

### P2 detail
- Replace every local map with the module from P1 or the DB value, and show the CEFR code next to the name in the format above. Walk every `curriculum_levels` consumer (about 46 files in `src`): a place that prints `name_ar` alone needs the CEFR; a place that already prints it must not print it twice.
- Long names («فوق المتوسط · B2») must fit chips, tabs, sidebars and tables at 390px.
- English interface: `studentEn.json` and `content.en.json` map Arabic → English by exact text, so new names need new entries.
- Screens to see: student level / curriculum / journey / certificates, trainer, coach, coordinator and staff views, old + new admin (curriculum levels, level tests, enrolment, certificates). Browse as real roles the way the repo's tools do (magic link → verify, no emails). Read only.
- End with a grep of the LMS for every old name in all sets, with a written verdict for each remaining hit (ordinary wording / track / history).

### P3 detail
- `src/lib/levels.js` (or the closest existing pattern) as the site's one source, used by both level tests, the share card, `App.jsx`, schema and generators. URL values, codes (L0–L5), event names and the payload keys sent to the LMS stay; check with the P1 log what `level_ar` should now carry.
- Result: «مستواك: المتوسط (B1)» + the can-do line + «متوافق مع مستويات CEFR». Share card and OG images: regenerate any that print an old name. Search all pages, guides, `llms.txt`, FACTS.md, JSON-LD and prerender scripts, in Arabic and English. B and C are editing pages right now: touch only the level words.
- Parity: production snapshot before the first ship, compare after (`tools/inner-light/parity.mjs`), only the level names may differ.

### P4 detail
- Build one guest-page light kit in the LMS (scoped, new files, loaded only by guest pages; the logged-in themes must not change): tokens and fonts from the site's `il.css`, a header and footer that feel like the site's, buttons, fields, cards, choices, progress, feedback, notices. P5 and P6 reuse it, so document it briefly in this file.
- `/try`: intro, name, field and goal, preparing, reading, questions, writing, feedback, result, phone / CTA, errors and slow or failed network. H1 «درسك الأول من مجالك انت.» stays. Keep all logic, copy meaning, tracking, storage keys, payloads, pixel, title, description and canonical. Check `?job=` deep links from the site. Bigger ideas about the content go in the log, not in the code.
- Live test end to end for at least 3 fields after the deploy, one real run each, then clean up the test rows.

### P5 / P6 detail
- First list every route reachable without a session (App.jsx, PartnerRoutes, join app, error / not-found / loading screens) and give each a verdict: moved, already light, or not a guest page. Nothing is skipped silently.
- A page that is already light: align tokens, header and footer only. Payment, receipt, token and form logic stays untouched; test with intercepted requests.
- Pages behind tokens (`/enroll/:token`, `/join/:token`, `/r/:token`, `/report/:token`) are personal links real people open: don't write anything through them. Use mocks or the preview modes that exist.
- `/preview/verbs-v1..3` are owner previews of a logged-in design: decide with evidence whether they are a public page at all, and record it.

### P7 detail
- Independent pass on PRODUCTION over every bullet of the spec, not from the logs below. All screenshots listed in the spec's QA section at 1440 and 390, opened and judged. Zero-leftover grep in both repos and in the DB (functions, text columns, templates). SEO parity on every touched site URL. Fix what fails.
- Then `docs/review-round2/D-REPORT.md` in English: table of N10 and N7 with status and live link, bullets that are partial or blocked with the reason, not verified, needs Ali; short Arabic summary at the end.

## Phase log

### P1 · N7 data layer · DONE 22 Dec 2026 (LMS `c9361a30`)

**Shipped**
- Migration `20261221235000_one_level_system` (live, ledger body = file): 6 `curriculum_levels` rows (names, English names, can-do lines), 6 `join_config` `level_copy_N.name`, the active group (now «الأساسي · A2 — المجموعة أ»), one personal curriculum title, one unit description.
- SQL functions now read the table: `_join_level_label` («المتوسط · B1»), `_join_render`, `verify_certificate`, `_register_row`, `lt_attach_lead`, `lt_book`, `lt_request`, `_sprint_level_ar`. New helpers `_level_name_ar(cefr, fallback)` and `_cert_level_is_legacy(name)`, no public execute.
- Backup: LMS `docs/levels-rename-backup.json` (rows + 8 function definitions) and table `levels_rename_backup` (23 rows, RLS on, service role only). To undo: write the rows back from there.
- Certificates (template, admin, student page, `/verify`), portal emails, `placement-engine`, `seed-curriculum`, `level-test-submit`.
- Screens that printed an old map next to the DB name, fixed now: unit page (V1, V3, original), curriculum map, scenes filter, `ACADEMIC_LEVELS` in `src/lib/constants.js`, join app fallback. 17 new strings in `studentEn.json`.
- Edge functions deployed: level-test-submit v25, portal-mail v9, seed-curriculum v29 (all `verify_jwt` false as before), placement-engine v6 (true as before).

**What P2 to P7 use**
- LMS and join app: `src/lib/levels.js`. Edge functions: `supabase/functions/_shared/levels.ts`. Each takes a number 0-5, a CEFR code or `L3`, then `'ar'` (default) or `'en'`:
  - `levelLabel(3)` «المتوسط · B1» · `levelInline(3)` «المتوسط (B1)» · `levelResult(3)` «مستواك: المتوسط (B1)»
  - `levelName(3)` name alone (only where the CEFR is printed beside it) · `levelCanDo(3)` · `levelOf(3)` full row · `LEVELS`
  - LMS module only: `certLevelTitle(3)`, `certTitleFrom(name, cefr, { achievement, lang })`, `isLegacyCertLevel(storedNameAr)`
- `node scripts/check-levels.mjs` runs in `lint:ci` (module against its twin); `--db` compares the live tables. Any change of a name goes in the table (new migration) and both modules together.
- `ACADEMIC_LEVELS[n].name_ar / name_en / cefr` already come from the module, so its users only need the display form (name + CEFR).
- **Certificates, old or new:** decided only by the level name STORED in the row. One of تأسيس, أساسيات, تطوير, طلاقة, تمكّن, احتراف, or empty = old wording for ever. Anything else = new wording. Never decide by date and never look up today's name.
- **`level_ar` (P3):** should carry the plain new name, for example «المتوسط», without CEFR. The server now ignores the text it receives and writes `levelName(level_index)`, so `level_index` is what matters. History rows keep the old text; screens must derive the name from `level_index` / `cefr`, not from `level_ar`.

**For P2: known leftovers (consistent with themselves today, so no clash)**
- Own maps: `pages/admin/AdminLevelTests.jsx`, `staff/pages/sales/LevelTestsView.jsx`, `pages/staff/enrollment-b/ActionDialogs.jsx`, `pages/student/curriculum/StylePreview.jsx`, `pages/student/placement/PlacementResultsPage.jsx`, `pages/public/PlacementTest.jsx`, `pages/public/ParentDashboard.jsx`, `StaffMaterials.jsx`, `StaffStudentTracks.jsx`, `features/join/portal/portalApi.js` + `IncomingStudents.jsx`, `RegisterInbox.jsx`, `studentNavigation.js`, `features/introMeetings/api.js:112`, `tools/sales-wave/lib/signals.mjs`, `scripts/curriculum-generator/config.js`.
- DB name printed without CEFR: LevelUnits, LevelCard, CurriculumBrowser, LevelJourneyMap, VocabularyFlashcards, BriefHero, admin LevelDetail / CurriculumProgress / UnitEditor, `pages/shared/InteractiveCurriculum*`. The list is not complete, search again.
- `level_test_results.level_ar` readers show the stored old name on old rows.
- «المتوسط» also means "average" (speaking practice, teaching tab). Staff screens translate it themselves; do not blind-replace. TRACK names in `constants.js` stay.
- The old names are still keys in `studentEn.json`: remove them in P2 once no screen prints them (تأسيس and تطوير stay as tracks, طلاقة is the brand).

**Decisions**
- New certificate English title is "Certificate of Achievement, Intermediate Level (B1)"; the completion type says «شهادة إتمام المستوى المتوسط (B1)».
- `students.curriculum_level_labels`, `level_test_results.level_ar` and `level_ordinal_ar` left alone.

**Verified on production**
- LMS app: live entry chunk holds the new text (Cloudflare build of `c9361a30` succeeded 00:30 UTC). `join.fluentia.academy`: new names in the bundle, none of the old test names.
- Real browser, test accounts, writes blocked: student home «الأساسي · A2», level page «الأساسي» + Elementary + A2, unit page «المستوى 2 — الأساسي · A2 · الوحدة 1», admin curriculum map (6 names + CEFR), `/admin/certificates` and `/staff/certificates`. 0 page errors. Screenshots in `~/worktrees/_r2-d-shots/p1/` (not in git); scripts beside it: `p1.mjs`, `p1d.mjs`.
- The issued certificate: row, HTML and verify answer have the same SHA-256 before and after; `/verify` still shows «المستوى الثالث · B1». Two sample new certificates rendered and looked at.
- `check-levels --db`, lint, import check and the pre-push drift gate pass. Live `portal-mail` in render mode gives the subject «مستواك: المتوسط (B1)»; nothing was sent.

**Not verified**
- A real level-test submission end to end (it would create a lead). The function boots and its live source equals the repo.
- Issuing a real new certificate. The student `/certificates` page and the English interface were not opened on production.
- The unit page was seen only at level 2, in the Arabic interface.

**Notes**
- The GitHub check `migrations` (predeploy-check) is red on every commit of every session, with no log; it was red before P1. The deploy does not wait for it.
- `npm run security` still exits 1 on old baseline findings; none names a P1 object.
- To check a unit page, use a unit with `owner_student_id is null`; the others are personal and answer "not found".

### P2 · N7 LMS screens · DONE 22 Dec 2026 (LMS `f0985ad5`, `c1e79b0e`)

**Shipped**
- 39 source files plus a `docs/claude/changelog/2026-12.md` entry. Every screen that printed an old level name, its own level map, or a DB name without CEFR now uses `src/lib/levels.js`: old + new admin level tests (incl. the WhatsApp prefill), students, groups, curriculum, progress, content bank, certificates-adjacent labels, enroll-B level picker, register inbox, intro meetings, join app + portal (join list, portal WhatsApp, incoming students), trainer/teacher previews, student curriculum/profile/progress/vocabulary, chat subtitle «حلقة المحادثة · المتوسط · B1», parent page, public testimonials CEFR strip (B2 was wrongly «متقدم»), `/test` (names only; redesign is P5).
- Edge functions: coach-chat v26, generate-task-briefing v23, ai-submission-feedback v47, all `verify_jwt` false as before (live source matched the repo before deploy), ACTIVE, OPTIONS 200.
- `c1e79b0e`: the trainer level picker was cut off on phones; now fits «فوق المتوسط · B2».
- No DB data changed. No DB function or edge function missed by P1 needed a data-layer fix.

**Decisions**
- `src/lib/levelDescription.js` now returns the spec can-do line (third person), replacing the old verbal-noun descriptions; it matches `description_ar` in the DB.
- Narrow spots keep CEFR or name alone where both do not fit (student level tabs on phones show CEFR only).
- Plain «المستوى N» / «م N» number labels are numbers, not names: left.
- `studentEn.json` old-name keys are dead and harmless; they go on the next extract. No new entries needed (the pattern splitter translates «· name · CEFR»).

**Remaining old-word hits, all stay**
- TRACK names تأسيس / تطوير (`TRACKS`, lead openers, recordings, placement path); package and brand «طلاقة»; the fluency score «الطلاقة»; XP rank names «طلاقة» / «مبتدئ»; goal «تطوير عام».
- Ordinary words: «أساسيات» (course titles, curriculum chapter theme «الفصل الأول · أساسيات», can-do line of level 0), «تمكّن/نتمكن», «احتراف», testimonial quote «بثقة كاملة», IELTS «الخطوة الأولى».
- Self-rating intake buckets مبتدئ / متوسط / متقدم and difficulty سهل / متوسط / متقدم: not the level system. HR «متقدّم» = applicant.
- `template.js` and `levels.js` legacy lists: needed for already issued certificates.
- Not shown to users: `docs/`, one-off `scripts/` (provisioning, snapshots), `scripts/curriculum-generator/config.js` (old `name_ar` is read-only config, it does not write level rows), `supabase/seed.sql` (local reseed only, still old names), old migrations.
- Dead code: `pages/student/StudentCertificate.jsx` and `pages/student/StudentCurriculum.jsx` are not routed (the real pages are `features/certificates/MyCertificates.jsx` and `curriculum/CurriculumBrowser.jsx`).

**Verified on production** (test accounts, magic links without email, writes and analytics blocked; 390 and 1440; screenshots in `~/worktrees/_r2-d-shots/p2/`, not in git)
- B2 student: curriculum, level page, journey, profile, progress, certificates. A2 student in the English interface (profile response changed in the browser only): home, curriculum, certificates, profile. Chat subtitle. Trainer curriculum, coach. Admin old: level tests, groups, curriculum, progress, join, register. Admin new: level tests, students.
- New-certificate preview in BOTH admins: «شهادة إتمام المستوى فوق المتوسط (B2)» / "Upper-Intermediate Level (B2)". Nothing issued.
- All 1178 app chunks and the join chunks fetched: none of the old level names (the only «ثقة كاملة» is the testimonial). `join.fluentia.academy` renders.
- `lint:ci`, `check-levels --db`, pre-push gates pass.

**Not verified**
- Signed-in join portal screens (no portal test account); checked by bundle content only.
- Old admin `/admin/students` (the restricted test admin is redirected); the parent page; a real chat for a B1/B2 group.

**For later phases**
- P3 (site): send the plain name in `level_ar`; `level_index` is what counts.
- P5: `/test` and `/testimonials` already use the new names; only the design is left.
- Existing bug, not from this work: in the NEW admin level-test view the funnel labels are white on cream and unreadable (`components/levelTest/LevelTestV2Panels.jsx` uses the dark theme colours).
- Test screenshots of team accounts are covered by the notification gate: hide `.ngate` in the script.
- The pre-push migration-drift gate can refuse for a minute while another session has applied a migration but not yet pushed its file: fetch, rebase, push again.

### P3 · N7 site · DONE 22 Dec 2026 (site `cc07f8b`, `d44ed9a`)

**Done**
- `src/lib/levels.js` is the site's one source (mirrors the LMS table; change both together). Used by both level-test engines, the v2 result, landing example card and level list, the v1 result, `App.jsx` `CEFR_TO_FLUENTIA` and `build-guide.mjs` (llms).
- v2 result: «مستواك: المتوسط (B1)», can-do line, «متوافق مع مستويات CEFR». Share card prints the new name + the CEFR note. Gendered level names removed (`content.js` `LEVEL_NAME_F`).
- `content/guide/cefr-levels.md`: the Pre-A1 row is «تمهيدي (Foundation)», plus one sentence listing the six names. `llms.txt` / `llms-full.txt` list them.
- Files: `src/lib/levels.js` (new), `src/App.jsx`, `level-test-v2/{engine,content}.js`, `level-test-v2/{LevelTestV2,ResultView}.jsx`, `level-test-v2/{shareCard.js,lt2.css}`, `level-test/{engine,bank}.js`, `level-test/ResultScreen.jsx`, `scripts/build-guide.mjs`, `content/guide/cefr-levels.md`.

**Decisions**
- `level_ar` sends the plain new name (the server stores its own from `level_index`). Payload keys, codes, URLs, events unchanged; submit, tracking, fallback and source label not touched.
- The can-do lines are third person masculine, so the result shows «المتعلّم في هذا المستوى …» before them (female learners see it too).
- The big CEFR code beside the name on the v2 result is gone: the result line carries it and the sun meter highlights it.
- OG images print CEFR codes only (`og/level-test-v2.png`); `og/level-test.png` is unreferenced. None regenerated. `docs/seo/FACTS.md` has no old name. Track names kept.

**Verified**
- Level-test engine sim passes (exit 0). Vite dev: full walks with every Supabase and `/api` call intercepted: Pre-A1, B1, B2 at 390 WebKit and 1440, C1 at 1440; result and share-card PNGs opened; payload `level_ar`/`level_index` checked; no page errors or overflow.
- Production after deploy: B2 and B1 (390 WebKit) and Pre-A1 (1440) show the new result, no old name, share card downloads; `llms.txt` and `/guide/cefr-levels` serve the new names. Shots in `~/worktrees/_r2-d-shots/p3/`.
- Parity: preview vs a fresh production snapshot differed only on `/level-test`, `/guide/cefr-levels`, `llms.txt` (all level names; on `/level-test` the level descriptions are still there, now preceded by the name). The final production compare also shows differences from what Employee SEO (`/emails`, meetings and work-emails guides and their links) and session C (`8f60001`, scannable guides) shipped after the snapshot; not from this phase. Their P5 (level-test lead events, register source label) had not landed.

**Remaining old-name hits (all ordinary wording, kept)**
- «الخطوة الأولى» = "the first step" (join/pay/start): `journal/fear-of-mistakes.js`, `articles.js`, `ArticlePage.jsx`, `CareersPage.jsx`, `WorkEnglishPage.jsx`, `privateContent.js`, `light-template.mjs`, guides `how-long-to-learn-english.md`, `about.md`, `en-about.md`.
- «ثقة كاملة» in a testimonial; «تمكّن / أساسيات / احتراف» in ordinary sentences; «المستخدم المتمكّن» is the CEFR term.

**Open (not done): app screenshots on the site still print the old level name «طلاقة / Fluency» for B1**
- `public/next/shot-curriculum.webp`, `shot-recordings.webp`, `shot-vocab.webp` (live on the guide's adults page and `/home-dark`) and `public/preview/shots/curriculum*`, `recordings*`, `vocab*` (preview pages).
- They need a retake from the app (now showing «المتوسط») with a student account that has B1 progress (captions say 3/12 units, 29%). P7 should do it.
- Fixed in this phase: the `/tour` unit snapshot showed the old DB name «تطوير» (A2); `unit.json` and `raw-snapshot.json` now say «الأساسي» / Elementary.

**Not verified**
- The v1 result (`/level-test-v1`, noindex) was parse-checked only, not walked. No eslint config in this repo.

### P4 · N10 foundation + `/try` · DONE 22 Dec 2026 (LMS `67064d84`, live)

**Done**
- New light guest kit in the LMS (guide below). `/try` redesigned on it, step by step: intro, field, goal, name/form of address, preparing, lesson (passage, terms, questions), writing, result + feedback, «what next» + phone, success, and the start / grade / send errors.
- Logic, payloads, storage key, `?vid=` / `?job=` / utm, funnel events, pixel, title, description, canonical, OG: unchanged. Field glyph icons removed. The h1 is «درسك الأول من مجالك أنت.» (as the code had it), one colour.
- Display: the lesson level prints «المتوسط · B1» via `levelLabel()`. Fix: a failed start returned the visitor to step 3 while the error was only drawn on step 1; step 3 now shows it.
- Files: `src/features/guest/*` (new), `src/pages/public/trial/{TrialLesson.jsx,trial.css}`, `src/App.jsx`, `src/design-system/components/AuroraBackground.jsx`, `index.html`, LMS changelog.

**Verified**
- eslint, check-imports, the pre-push gate. Vite dev + Cloudflare preview with the edge function mocked: every step and error state at 390 and 1440 (WebKit for phone on dev; preview in Chromium), three rounds of screenshots, no overflow, no page errors.
- No leak: `/login` keeps the app theme (dark ground, AuroraBackground, its theme-color) before and after a client-side visit to `/try`; `/try` paints cream before the JS loads.
- Production (content of the served `TrialLesson` chunk) + real runs: تمريض (via `?job=nurse`, 390 WebKit), محاسبة (390 WebKit, with a written line), هندسة (1440): `start` and `grade` real, all 200. **The last request (`lead`) was intercepted** and its payload checked (`{action, session_id, name, phone}`): a real lead writes `leads`, and a trigger opens a `crm_leads` row that feeds the sales queue and agents. So lead creation and the OpenAI pixel were not exercised.
- Clean-up: 3 `trial_sessions` + 12 `trial_funnel_events` rows of visitors `v-claudetest122200{1,2,3}`. These tables have no `deleted_at`, so they are marked `utm_source='qa_test_removed'`, `utm_campaign='claude_p4'` (3/3 and 12/12 confirmed), not deleted. No `leads` or `crm_leads` row exists.
- Shots: `~/worktrees/_r2-d-shots/p4/` (`r1`, `r2` dev; `pv` preview; `live-*` production).

**Not verified**
- A real iPhone and the TikTok in-app browser (keyboard over the sticky button, safe areas). A typed (custom) field and a never-seen field (the slow path and its 12s note) were not run for real.

**Ideas / found, not changed**
- `data?.error === 'rate_limited'` can never match (`supabase.functions.invoke` gives `data: null` on a 429), so a rate-limited visitor sees the generic start error.
- Score reads «من خمسة» only when `total` is 5; a skipped writing line gives «3 من 4» (old behaviour).
- Intro could list the fields so one tap starts the lesson. The gate copy says «مدرّب» for the AI voice practice; worth a copy pass against the «مرشدين أكاديميين» rule.

**Kit guide (P5, P6)** · LMS `src/features/guest/`
- `GuestShell.jsx` (default export `GuestPage`): `<GuestPage links footer="full|line|none" motif>`; renders header, `<main>`, footer, loads Kufam + Readex Pro and `guest.css`, sets the cream page + theme-color while mounted. `links={false}` mid-flow (brand is then not a link).
- Page body: `<section className="gx-col">` (640px) or `gx-col gx-col--read` (720px). Wide pages use `gx-wrap`.
- `parts.jsx`: `Button` (`variant="primary|secondary|quiet"`, `block`, `busy`, `href`, `type="submit"`), `Field` (`label`, `hideLabel`, `hint`; put `<input className="gx-input">` inside), `Choice` (`selected`, `mark`, `ltr`), `Progress` (`step`, `total`), `Notice` (`kind="info|tip|bad|ok"`), `ActionBar` (`note`; sticky on phones with safe area, inline on wide), `Icon` (`tick cross dash plus minus back`), `cx`.
- Classes: `gx-h1 gx-h2 gx-h3 gx-lead gx-sub gx-fine gx-kicker`, `gx-card` (`--navy`), `gx-rows` (ruled list), `gx-choices` (`--grid`), `gx-en` (isolated LTR run), `gx-sr`. Tokens `--gx-*` on `.gx` (copied from the site's `il.css`).
- **A page opts in:** wrap it in `GuestPage`; add its path to `GUEST_LIGHT` in `guestPaths.js` **and** to the same regex in `index.html` (pre-paint; also hides AuroraBackground); give its route `<Suspense fallback={<GuestFallback />}>` in `App.jsx`. Page-only CSS goes in its own file, every rule under `.gx`. `AuthMark` (the mark that lights leaf by leaf) is reusable: see `try-mark` in `trial.css`.
- Login family: `src/features/auth/` already has its own light design (21 Dec); P5 decides whether to leave it or align header/buttons.

### P5 · N10 login family, `/test`, `/verify`, `/testimonials`, `/unsubscribe` · DONE 22 Dec 2026 (LMS `4345de10`, live)

**Done**
- `/test`, `/verify/:code`, `/testimonials`, `/unsubscribe` rebuilt on the guest kit. Logic, payloads, wording, quotes and certificate text kept. New: `features/guest/pages.css` (page pieces, all under `.gx`), `features/guest/GuestError.jsx` (light crash screen with the same texts and reload as `PageErrorFallback`, also used by forgot/reset), `GuestFallback` as their loading screen. `GUEST_LIGHT` (and `index.html`) = try, test, testimonials, unsubscribe, verify.
- Login family: kept the 21 Dec design; only `.fa-btn` radius 12px to pill. No auth logic touched.
- Fix: a signed-out visitor on `/verify`, `/unsubscribe`, `/partners*`, `/partner/login`, `/partner/set-password` was thrown to `/login` on tab refocus (`publicPaths` in `App.jsx`).
- `/test` on a failed start now says so in Arabic and links to the site's level test (it printed the raw database error). Stories dates are Gregorian with Western digits; their two «test» buttons now point to the site's level test.
- Files: `index.html`, `src/App.jsx`, `components/ResetPageButton.jsx`, `features/auth/auth.css`, `features/guest/{GuestError.jsx,pages.css,guestPaths.js}`, `pages/public/{PlacementTest,VerifyCertificate,Testimonials,Unsubscribe}.jsx`, LMS changelog.

**Needs Dr. Ali (found, not changed)**
1. `/test` is broken in production and always was for visitors: `adaptive-test` returns 500 (inserts `ability_estimates`, a column `test_sessions` does not have; public mode `placement_public` also breaks the type check and the student FK). `test_sessions` and `test_responses` have 0 rows; name and phone are stored nowhere, so it captures no lead. Choose: redirect `/test` to fluentia.academy/level-test (recommended, the site test works and takes leads), or repair the function.
2. `/testimonials` shows made-up-looking built-in sample stories (the `testimonials` table has 0 rows) with figures nothing backs («200+», «4.9», «5+ دول»). Nothing links to it. Choose: hide/redirect the page, or give real stories.

**Guest-route inventory**
| Route | Verdict |
|---|---|
| `/login`, `/forgot-password`, `/reset-password` | already light (21 Dec), button radius aligned |
| first login (`ForcePasswordChange`, signed-in gate) | same auth family, radius only |
| `/partner/login`, `/partner/set-password` | already light (auth family) |
| `/partner/suspended` | P6 (partner public pages): not looked at |
| `/try` | moved (P4) |
| `/test`, `/verify/:code`, `/testimonials`, `/unsubscribe` | moved (P5) |
| `/preview/verbs-v1..3` | not a public page: owner's noindex preview of a signed-in design on snapshot data, linked nowhere; left |
| `/join/group`, `/join/group/s/:token`, `/join/:token`, `/enroll/:token`, join.fluentia.academy | P6 |
| `/r/:token`, `/report/:token`, `/parent`, `/partners`, `/partners/submitted`, `/partners/terms` | P6 |
| `/offer/:token`, `/pay/thanks`, `/enroll-b/:token`, `/renew/:token` | P6: guest pages the plan did not name |
| `/account/paused` | signed-in students, not a guest page |
| `/download` | external redirect |
| `/`, unknown paths | redirect (no not-found page); signed out, `/` shows the shared dark skeleton for a moment first: shared with signed-in users, left |

**Verified**
- eslint (`lint:ci`), check-imports, pre-push gate. Vite dev with the functions mocked, 390 WebKit and 1440, two rounds: test welcome / question / answer / analysing / result / share image / start error, certificate and not-found, stories, unsubscribe ask / done / error, login, forgot (request intercepted). No page errors; no overflow on guest pages.
- `/test` payload: `{action:'start', test_type:'placement', test_mode:'public', student_name, student_phone, skills}` as before. No lead, email or unsubscribe happened.
- The issued certificate shows the same wording («المستوى الثالث · B1», «شهادة إتمام مستوى»).
- Sign-in through the form with teststudent: a wrong password went to the real server and showed the error; for the right one the password grant was answered with a real session made by the admin link API (no password on this Mac, no email). Then signed-in visits to the four guest pages and back: app theme, theme-color and background identical before and after, no `.gx` left behind. Sign-out returned to the light login with the token cleared.
- Preview `4345de1` and production: all pages render `#root`, light where expected, and a tab refocus no longer leaves them. Shots in `~/worktrees/_r2-d-shots/p5/`.

**Not verified**
- A real password typed and accepted by the server. iOS / Android / Mac shells (safe areas, status bar, autofill, light-to-app hand-off) on a device. First-login screen and partner set-password were not opened. The answer-failed message on `/test` and `GuestError` were not triggered.
- Seen once, not from this work: signed-in `/student` at 1440 is 182px wider than the window (before any guest page was visited). P7 should look.

**For P6 and P7**
- P6: rows marked P6 above. Recipe is in the kit guide; add each path to `GUEST_LIGHT` AND `index.html`, `GuestFallback` + `GuestError` on its route, and keep it in `publicPaths` in `App.jsx` (`/offer`, `/r/`, `/report` are not there yet: check them). `pages.css` has reusable rows (`gp-rows`), verdict marks, centre state (`gp-center`, `gp-mark`, `gp-spinner`).
- P7: judge the items under «Needs Dr. Ali» and «Not verified»; take a real phone / app-shell pass on login.

### P6 · N10 personal-link, payment, report and partner pages + join app · DONE 22 Dec 2026 (LMS `c59ae4d0`, live on both projects)

**Done**
- On the light system: `/enroll/:token`, `/enroll-b/:token`, `/join/:token`, `/join/group(/s/:token)`, `/renew/:token`, `/offer/:token`, `/pay/thanks`, `/parent`, `/r/:token`, `/report/:token`, `/partners(/submitted|/terms)`. Presentation only: wording, prices, bank details, payloads, pixels and storage keys kept. The card-pay sheet (used only by public pages) took light tokens.
- join.fluentia.academy (project `fluentia-join`, `vite.join.config.js`, auto-deploys on push to `main`, no preview environment of its own for `main` work): homepage fonts and tokens, pill gold buttons; the phone country select was widened (`+966` was clipped).
- Fixed on the way: near-invisible headings on `/enroll` (app `h1-h6` colour leaked in), grey text on the gold renew button, IBAN wrapping on renew and join-pay.
- The app's grain and gradient washes (`body::before/::after`) are now off on every guest page, P4 and P5 ones included.
- `publicPaths` now also has `/offer`, `/r/`, `/report/`, `/partner/suspended` (a tab refocus no longer throws a visitor to login).
- Files: `index.html`, `src/App.jsx`, `join/{index.html,styles.css}`, `features/guest/{pageChrome.js,GuestShell.jsx,guestPaths.js}`, `components/payments/card-pay/card-pay.css`, `components/public/SelfStudyClosed.*`, `crm/screens/{PublicOfferPage.jsx,publicOffer.css}`, `pages/partners/*`, `pages/public/**` (the pages above and their css), `pages/shared/StudentActivityReport.jsx` (optional `fmtDate` prop), LMS changelog.

**Needs Dr. Ali (found, not changed)**
1. Start dates still show where the data carries one (`/join/:token` summary «تاريخ البداية»). Your rule says never give a start date: hide it?
2. The join portal shows a package named «التدريب الفردي المكثف (VIP)» (DB content; breaks the no-VIP rule).
3. Partners copy: «تبدأ من 500 ريال», «تقييمات حقيقية من طلاب فعليين», the «فلوينشا» bidding FAQ, payout «أول كل شهر» against day 5 in the terms, social handles «fluaborabia» look wrong.
4. `/renew` keeps its «إرسال عبر واتساب» referral button and referral copy.
5. `/r/:token`: `get_shared_report` returns a table (array) but the page reads one object. `progress_reports` is empty, so no real link is affected; an empty result shows not-found.
6. Enroll, fast-join (and trial) pages load `lib/openaiPixel` as its own chunk: if a blocker refuses that file the whole page shows «تعذر تحميل الصفحة». Older than this work (seen when the test harness blocked it); worth loading it lazily.
7. Staff view of a shared report dates in `ar-SA` (Hijri): unchanged.

**Guest-route inventory (after P6)**
| Route | Verdict |
|---|---|
| `/login`, `/forgot-password`, `/reset-password`, first login, `/partner/login`, `/partner/set-password` | light (auth family) |
| `/partner/suspended` | already light |
| `/try`, `/verify/:code`, `/unsubscribe` | moved (P4, P5) |
| `/test`, `/testimonials` | redirect to the website (`34d20e02`) |
| `/enroll/:token`, `/enroll-b/:token`, `/join/*`, `/renew/:token`, `/offer/:token`, `/pay/thanks` | moved (P6) |
| `/parent`, `/r/:token`, `/report/:token`, `/partners`, `/partners/submitted`, `/partners/terms` | moved (P6) |
| join.fluentia.academy | moved (P6) |
| `/preview/verbs-*`, `/account/paused`, `/download`, `/` | not guest pages / redirects, left |

**Verified**
- `lint:ci`, check-imports, pre-push gate. Vite dev with mocks, 390 WebKit and 1440, two rounds plus an automated contrast pass (the one flag left on `/report` is a hidden chart measuring span).
- Request payloads of renew, card start, group-open card, receipt uploads and report load: identical before and after, both widths (intercepted; nothing was submitted).
- Production with every Supabase call mocked: app pages at 390 and 1440 (enroll / join at 390 and 1440), join app all 11 states at both widths; `#root` renders, served CSS is the new one.
- Signed in (teststudent, admin-test, trainer) on production: app pages identical before and after, including after returning from a guest page; `/parent` and `/report` light.
- Shots in `~/worktrees/_r2-d-shots/p6/` (`before/`, `final/`, `prod/`, `prod3/`, `join-*`, `leak-*`).

**Not verified**
- A real card payment, Apple Pay, a real receipt upload, a real personal link with real data. iOS / Android shells and a real phone. Pixel events at Meta / OpenAI (code unchanged).

**For P7**
- Judge «Needs Dr. Ali» here and in P5 (P5 item 1 and 2 are settled by the redirects). Real phone / app-shell pass on login and one payment page. Signed-in `/student` at 1440 wider than the window (P5 note) is still open.

### P7 · QA on production + `D-REPORT.md` · DONE 22 Dec 2026 (LMS `dba08e81`, site `b9a39e1`, live)

**Verdict:** N10 done, N7 done. Every spec bullet, how it was checked and what was not checked are in `D-REPORT.md`.

**Fixed**
- LMS `8d68c076`: a blocked pixel file no longer stops `/enroll`, `/join`, `/try`; readable funnel in the new admin level-test view; the 429 message on `/try`; `/r/:token` reads its result.
- LMS `6ce70985`, `87e66d80`: login family without grain or hidden blurred shapes; `/partner` signed out goes to `/login`.
- LMS `0675b2d5`: student home no longer wider than the window (its hero background, not the sidebar).
- LMS `5f3201f5`: level label and chart order on `/report/:token`; the label in the register inbox.
- LMS `e16295a5`, `dba08e81`: Western digits on `/try`; CEFR codes on the old admin level-test chart.
- Site `b9a39e1`: 9 app screenshots retaken from the demo account, the tour's unit line, one guide caption.

**Data:** one text value in `trial_lesson_cache` (nurse, question 5, `q_ar`: 60/90 to 90/60). Old row: `~/worktrees/_r2-d-shots/p7/trial-nurse-backup.json`. No migration, no edge deploy, no message, no lead, no certificate.

**Checked from the carried list:** the P5 auth change is safe (protected pages, expired session, session removed elsewhere, sign-out on a shared device). `/test` and `/testimonials` redirect, with and without a trailing slash; the P6 route inventory above is current.

**Open:** six decisions for Dr. Ali, in `D-REPORT.md`. Not tested: real payments and uploads, a physical phone, the app shells, a typed real password, pixel arrival.

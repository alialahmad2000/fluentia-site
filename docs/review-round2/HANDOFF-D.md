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
| P1 | **N7 data layer** (LMS): backup, `curriculum_levels`, SQL functions, shared modules, certificates, emails, edge functions | TODO |
| P2 | **N7 LMS screens**: every role, old + new admin, join app | TODO |
| P3 | **N7 site**: levels module, level test, share card, schema, guides, `llms.txt` | TODO |
| P4 | **N10 foundation + `/try`**, every step and field | TODO |
| P5 | **N10**: login family, `/test`, `/verify`, `/testimonials`, `/unsubscribe`, `/preview/verbs-*` | TODO |
| P6 | **N10**: `/join/*`, `/enroll/*`, join.fluentia.academy, shared reports, `/parent`, partner public pages | TODO |
| P7 | **QA on production + `D-REPORT.md`** | TODO |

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

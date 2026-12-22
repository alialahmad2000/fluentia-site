# Round 2 · Session B (sales pages): HANDOFF

**Spec (source of truth, read in full first):** `docs/review-round2/B-SPEC.md` (copy of `~/Downloads/fluentia-r2-B-sales-pages.md`).
Started 2026-12-22. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.
Where this file and the spec differ, this file wins (it carries Ali's standing rules).

## Where to work
- **Site:** worktree `~/projects/fluentia-site-B`, branch `round2-B` (cut from origin/main b5172cb). `node_modules` is a private clone. Never work in `~/projects/fluentia-site`.
- **LMS (P5 only):** make your own worktree `~/worktrees/r2-b-lms`, branch `feat/r2-b-general-application`, from origin/main. Never work in `~/projects/fluentia-lms`.
- **Sessions C (content tools) and D (LMS, level names) may push to the same mains at any time.** Edit only the files your notes need. Fetch and rebase before every push; on a conflict keep BOTH sides' intent. Don't touch their worktrees.
- Session A shipped. Its shared components (`src/inner-light/*`, `PackageCards`, seat line, nav kit) are used as they are. A new shared component goes in a new file. If a shared file has a real bug that blocks you, make the smallest fix and record it here.

## Read before touching code
`CLAUDE.md`, `README.md` (routing: a new route fails the build until classified in `scripts/cloudflare-routing.mjs`), `docs/review-round2/SYSTEM.md` (components, how to use them), `docs/review-round2/A-REPORT.md` §8, `docs/seo/FACTS.md` (§000 first: a fact that is not there, or already published on the site, is not publishable). The log below, for what earlier phases built.

## Rules for every phase
- **Never run `vite build` / `npm run build` locally.** The Vite DEV server and single node scripts (`node scripts/build-guide.mjs` etc., if they work without a build) are fine.
- **Prove on a Cloudflare branch preview, then ship to main:** commit → `git push origin round2-B` → wait for the preview with YOUR sha (`npx wrangler pages deployment list --project-name fluentia-site`; alias `https://round2-b.fluentia-site.pages.dev`; this Mac reaches pages.dev only through `tools/inner-light/pages-dev-route.mjs`) → screenshots + parity → `git fetch origin && git rebase origin/main` → `git push origin HEAD:main` (fast-forward, NEVER force; the branch itself may need `--force-with-lease` after a rebase) → confirm production serves the new CONTENT and `#root` renders (HTTP 200 proves nothing).
- **Stage precise paths. Never `git add -A` / `.` / `-u`** (overrides the spec). Commit message `Round 2 B: <what> (<IDs>)`, ending with any attribution line your own instructions give.
- **Don't delete content.** Titles, meta, canonicals, JSON-LD, H1/H2/H3 text, FAQ wording, body text, internal links, `?src=`, checkout URLs, pixels, sitemap, `llms.txt` stay. Reorder, split, reformat, add. "Cut visible text" means move it lower on the page, never remove it. `#sN` anchors follow H2 order: search for links to `#sN` before moving sections.
- **Parity:** take a snapshot of production for the URLs you will touch BEFORE your first ship, compare after (`tools/inner-light/parity.mjs`). Added is fine, removed is a failure. List intended differences in the log.
- **Design:** the bar is "looks as designed as the homepage". Flat solid colours only: no gradients, glows, blurs, blobs, shadows as decoration, coloured side stripes. No generic AI look (eyebrow over every heading, icon in a tinted square in a 3-card grid, decorative numbering where there is no sequence, pill badges everywhere). References: Stripe, Linear, Apple, Notion for teams, GOV.UK. Vary the layout from section to section on purpose. A mockup must show things the product really has.
- **Copy:** natural Saudi Arabic, Western numerals, Gregorian dates. No accreditation, guarantees, free trial class, volume discounts, refund wording, start dates, payment fees, VAT, Telegram, WhatsApp links or number, «VIP», native-speaker claims; never 208/260/312. Always «د. علي», never «علي» alone. «مرشدين أكاديميين», never «مدربين», for practice sessions. Brand = طلاقة. No invented numbers, quotes, students or clients.
- **Packages:** the shared `PackageCards`, once per page. Never hand-write a price, a card or a seat number. Private packages now say «ابدأ الحين» (b5172cb).
- **RTL:** logical properties (inline-start is the RIGHT); isolate Latin runs. iPhone Safari first: 390px, 44px targets, safe areas, no regex lookbehind, `prefers-reduced-motion`. Everything readable with no JS. No horizontal scroll. Contrast ≥ 4.5:1.
- **SEE your work:** screenshot 1440 and 390 (WebKit for the phone), open the PNGs, criticise honestly against the homepage, fix, at least 2 rounds. QA browsers must BLOCK analytics hosts. Never submit real leads, forms or payments: intercept the request and check its payload. Screenshots stay out of git, in `~/worktrees/_r2-b-shots/`.
- **Speed:** split slow checks into independent parts and run them at the same time in one tool call (up to about 3 browsers at once, this Mac has little memory). Your own check scripts should finish in about a minute. Never skip a check to save time.
- Kill your dev servers and browsers when done. Put complex shell into a script file. **Disk is very tight (about 5 GB free): check `df -h ~` first, keep screenshots small.** Don't delete things you didn't create.
- Don't launch subagents. At the end update this file (phase DONE, what was done, files, commits, blockers, decisions, what later phases need) and push it with your work.

## What we know
- `/adults` and `/business` are markdown + static generator: `content/guide/adults.md` (`layout: landing`), `content/guide/business.md` + `scripts/guide/light-business.mjs`; template `scripts/guide/light-template.mjs`. `/executive`, `/private`, `/stories`, `/careers` are React (`src/pages/...`).
- `/executive` form = `src/pages/sprint/ExecutiveForm.jsx` in `src/pages/executive/ExecutivePage.jsx`. The markup already has role=radio and aria-checked and `setKind`, so the bug may be the CSS selected state (`.sx-kind .is-on`), the parent state, or hydration. Find the real cause by clicking it on production first. It posts `action: executive_lead` with `kind` to the edge function `sprint-public`; read that function (LMS repo, read-only) to confirm `kind` is stored.
- Stories: one list, `src/data/stories.js`, with ONE student (ملاك: private, marketing team lead, 58 s video, verbatim headline and excerpt). Read by the homepage, `/stories`, `/private`, the viewer (`src/components/stories/*`). Homepage quotes: `src/pages/preview-light/sections/testimonials.js`.
- Careers: site `src/pages/careers/*` (AR `/careers`, EN `/en/careers`, `careersPreview.js` mocks the edge for `?preview=1` and must mirror its wording). Edge `hiring-interview` (LMS, 2,940 lines, contract `docs/hiring-bot/API.md`), tables `hr_applications` and others whose CHECK constraints allow only `sales` / `trainer`. Admin UI `src/features/hr/*`, shared by the old and the new admin.

## Phases
| # | Phase | Status |
|---|---|---|
| P1 | **N6** stories library (first, because N8 and N3 read from it) | DONE (2026-12-22) |
| P2 | **N2** `/executive` form, then **N1** `/business` | DONE (2026-12-22) |
| P3 | **N8** `/adults` full redesign | DONE (2026-12-22) |
| P4 | **N3** `/private` polish | DONE |
| P5 | **N16 backend + admin** (LMS: DB, edge function, both admins) | DONE (2026-12-22); speech-to-text outage needs Ali, see log |
| P6 | **N16 site**: general application on `/careers` and `/en/careers` | DONE |
| P7 | **QA on production + `B-REPORT.md`** | DONE (2026-12-22); report in `B-REPORT.md` |

### P1 detail (N6)
- One content file per story (e.g. `content/stories/<slug>.md` or `.json`). The existing consumers of `src/data/stories.js` must keep working from the same source: no second list.
- A field that is empty in the file is not shown. Never write «غير محدد» and never invent a value. Seed only what the site already publishes about each student (for ملاك, her video words are already public; the captions in the video may be transcribed verbatim, nothing beyond them). A testimonial with no story behind it stays a quote and does not become a thin page.
- With few stories the filters must not look broken or empty: decide what shows when there is one story, and test with temporary fake files locally (never committed) at 1, 3 and 12 stories.
- `/stories/<slug>`: prerendered HTML, routing classified, Article + BreadcrumbList JSON-LD, canonical, OG, sitemap, CTA, `llms.txt` if stories are listed there. A build check that fails with a clear message on a missing required field or a surname-like / forbidden word is welcome.
- `docs/stories/HOW-TO-ADD.md` in simple words, with a template file to copy, including the student's consent as a step.

### P2 detail (N2, N1)
- N2: prove the bug on production before fixing. Arrow keys must move the selection (radio pattern), `?kind=teams#contact` must preselect and land on the form, both with a fresh load and through the link on `/business`. Test in Chromium and WebKit.
- N1: keep the HR report mockup. `/business` takes no `:::` blocks (`layout: business`). «ليش طلاقة لتدريب موظفيكم؟» uses the facts listed in the spec, each checked against FACTS.md; if FACTS.md contradicts one, FACTS wins and you record it.

### P3 detail (N8)
- Section order is fixed by the spec. H1 text stays. Build what the generator lacks as a dedicated layout for this page in a new file (like `light-business.mjs`), not as hacks in the shared template. One FAQ, whose text equals its schema.
- It is the main entry from the homepage hero, so also check its load weight and layout shift.

### P4 detail (N3)
- Hero stays exactly as is. Quotes only from students already on the site. The week shown must match the real package numbers (FACTS.md / `packagesSection.js`).

### P5 detail (N16 backend)
- Follow the LMS `CLAUDE.md`. Role value `general` + a `field` (marketing_content, design, video, programming, sales, customer_service, operations, other + free text). Extend the CHECK constraints that need it, and map EVERY place that branches on role (`role === 'sales' ? … : …` treats anything else as a trainer, so a general applicant would silently be interviewed and graded as a trainer): prompts, criteria, voice tasks, knock-outs, CV rules, pledge, outcome, booking, email, digest, funnel, calibration, invites.
- Questions, voice task and grading criteria tailored per field, in Arabic and English, same mechanism as today. Also "why you're exceptional", links, optional CV. For «أخرى» the questions adapt to the free text (treat it as untrusted input in prompts).
- Existing sales and trainer behaviour must not change: prove it (same prompts and criteria before and after for both roles).
- Nobody self-books Ali: follow what the current flow does after the verdict. Never promise a job, a salary or a reply date.
- Admin: role tab / filter for general + a field filter + the field, links and "why" on the card, in both admins (shared `HrSection`). Check who can see hiring today and keep it that way.
- Edge deploy: read the live `verify_jwt` first and keep it; download the live source and assert it equals origin/main before deploying; keep a copy for rollback. New `security definer` functions follow `~/.claude/CLAUDE.md`.
- Test end to end with personas named «اختبار كلود —» and phones 5000009xx; afterwards soft-delete them and remove their uploads. No emails to test or fluentia.academy addresses. Update `docs/hiring-bot/API.md` with the exact contract for P6.

- **Also in P5 (from N2, small):** the database function behind `executive_lead` (first version in migration `20261209170000_sprint100k_site_forms.sql`, line ~103: `v_head < 3` → invalid) still rejects a team of 1 or 2, while the form accepts 1+ and Ali removed the published minimum on 2026-12-10 (FACTS.md §000 #10). Those leads get an error and are lost. Start from the LIVE function definition, change the minimum to 1 and nothing else, prove it in a rolled-back transaction, and leave no test lead behind.

### P6 detail (N16 site)
- Third card on `/careers` and `/en/careers`, the 2 roles unchanged. Resume from localStorage, `?preview=1` mocks and tracking must also work for general. One real end-to-end run on production with a test persona, then clean it up.

### P7 detail (QA)
- **Another session is changing `/business` on purpose** (employee SEO, branch `feat/employee-seo`, `docs/employee-seo/SPEC.md` parts D and E, status in its `HANDOFF.md`): corrected shared `LOGO_DISCLAIMER`, one new FAQ entry, hreflang pair with a new `/en/business`, a small «إنجليزي العمل» links block at the end. Not regressions: don't revert them. The shared disclaimer may show on other pages too. Before tightening `/business`, fetch and check whether that work has landed, and keep both sides.
- `/adults` hero: the floating cards cover the labels of some rows on the «خطة اليوم» screen (390: «القواعد» and below; 1440: the first letters of «الاستماع» and «المحادثة»). Move or shrink the cards so every visible row reads whole. Also weigh its phone length (about 18,000px) with `/business`.
- `/business` at 390 is about 19,800px long, with the package cards followed by the per-employee table as stacked cards. Check it does not read as the packages twice; tighten the phone layout if it does, without removing text.
- Independent pass on PRODUCTION of every bullet in the spec, not from the logs below. Fix what fails. Parity for every touched URL. Then `docs/review-round2/B-REPORT.md` in English: table of N1, N2, N3, N8, N6, N16 with status and live link, bullets that are partial or blocked with the reason, not verified, needs Ali; short Arabic summary at the end.

## Phase log

### P1 (N6) · DONE · 2026-12-22 · commits f111eee, d2e7d53 (on main, live)
**Live:** https://fluentia.academy/stories · https://fluentia.academy/stories/malak
**Done:** one file per story (`content/stories/<slug>.md`) → `scripts/sync-stories.mjs` (checks + writes `src/data/stories.generated.js` and `storyBodies.generated.js`; first build step; `npm run stories`). Prerendered story pages with Article + BreadcrumbList, canonical, sitemap, llms.txt, CTA. `/stories`: featured video, then (from the 2nd story) «قصص من طلابنا» cards + filters (الحالة، المجال، الباقة; a group shows only with 2+ different values; no filters and no card list with one video story). Guide for Ali: `docs/stories/HOW-TO-ADD.md`, template `content/stories/_template.md`.
**Files:** the above, `src/data/stories.js`, `src/pages/stories/{StoriesPage,StoryPage,StoryList,parts}.jsx` + `stories-page.css`, `App.jsx`, `content/seo.js` (`storySeo`), `inner-light/routes.js`, `scripts/{prerender-meta,build-sitemaps,build-guide,sync-vercel-rewrites,seo/lastmod}.mjs`, `vercel.json`, `public/_headers`, `package.json`.
**Decisions:** only ملاك is seeded, with facts from her published words; her «باختصار» fields are left empty (they would repeat the full text below). The written text is the video captions verbatim (her last sentence is not in the site video, so it is not included). `_headers`: `/stories/*` became `*.mp4` + `*.webp` so story HTML is not cached for a week. Testimonials stay quotes. Tested with 1/3/12 temporary stories (removed, never committed).
**Blockers:** none. **For Ali:** send new stories with written consent (HOW-TO-ADD).

**How P3 (/adults) and P4 (/private) read stories** (never copy story text into a page):
```js
import { ALL_STORIES, STORIES, storiesFor, storyPath } from "../../data/stories";
// ALL_STORIES: every story, featured then newest. STORIES: video stories only. storiesFor("private"): video + private.
// each: id/slug, name, gender, kind, kindLabel, field, job, packageLabel, role, headline, excerpt, video?, poster?, duration?
import { StoryCardLight } from "../stories/StoryList"; // light card linking to storyPath(s); its CSS is stories-page.css scoped under `.sp`
```
Long fields (needed, weak_points, progress, body…): `import BODIES from "../../data/storyBodies.generated.js"` → `BODIES[slug]` (keep out of pages that don't need it). The dark `StoriesProvider` + `StoryCard`/`StoriesFeature` take video stories only. Quotes without a story: `preview-light/sections/testimonials.js`. Always handle an empty list (hide the section).

### P2 (N2, N1) · DONE · 2026-12-22 · commits 5ec8394, ee88c4a (N2), 13e101a (N1), all on main
**Live:** https://fluentia.academy/executive?kind=teams#contact · https://fluentia.academy/business

**N2 root cause.** «Never switches» did NOT reproduce after hydration, neither on production nor on the reviewed build. What did reproduce on production: (a) the prerendered HTML hard-coded «لي شخصياً» and only JS could repaint it, so on a slow phone taps did nothing and `?kind=teams` showed the wrong choice; (b) `role=radio` buttons had no arrow keys; (c) no radio indicator. Fix: native radios styled from `:checked`, a small inline preselect script, team fields always in the HTML, CSS show/hide, and the pick is applied after hydration as a normal update (hydration does not patch mismatched attributes).
**Checked** (production, Chromium + WebKit): default, preselect lands on the form, taps, 4 arrows, pre-JS tap survives hydration, the `/business` link, intercepted payload `kind` = teams / executive. No real lead sent.
**N2 files:** `src/pages/sprint/{ExecutiveForm.jsx,sprint.css}`, `src/pages/executive/ExecutivePage.jsx`.

**N1 done:** hero = one value line + 4 points + price line, report mockup kept, the long answer paragraph moved (verbatim) above the registration steps as «باختصار». New «ليش طلاقة لتدريب موظفيكم؟» (8 cells). Order: why, HR, report, learn, schedule, measure, price, steps, quote, FAQ. Icon tiles and the gold side stripe removed; two-column page list on phones. `dateModified` 2026-12-22 (the only parity differences are that date). Certificate claim taken from the published FAQ (`src/content/faq.js` id 26); FACTS.md has no certificate row.
**N1 files:** `content/guide/business.md`, `scripts/guide/light-business.mjs`, `src/inner-light/il.css` (`il-bz-*` only).

**For later phases**
- `/business` anchors are now fixed by name in `light-business.mjs` (`ANCHOR`): old `#s1`–`#s9` unchanged, the new section is `#s10`.
- To preview a guide page locally without `vite build`: `cp -cR public/. dist/`, copy `src/inner-light/il.css` to `dist/assets/inner-light-local.css`, `node scripts/build-guide.mjs`, serve `dist`, then delete `dist`.
- Wait for the preview deployment to leave «Active» before testing; a building sha URL returns 404.

**Needs Ali / P5 (LMS, not changed here):** the live `executive_lead_intake` RPC (migration `20261209170000_sprint100k_site_forms.sql`) rejects a team with headcount under 3 («يرجى مراجعة حقل «عدد الموظفين»»), while the form accepts 1+ since «من 3 موظفين» was removed on 2026-12-10. A team of 1–2 cannot send the request. Fix in the DB if teams of 1–2 are wanted.

### P3 (N8) · DONE · 2026-12-22 · commit 5afe34f (on main, live)
**Live:** https://fluentia.academy/adults
**Done:** dedicated layout `scripts/guide/light-adults.mjs`: hero (same H1 words, split at the colon; subhead; 2 CTAs; real «خطة اليوم» screenshot + group-class card, word card on desktop) + one ruled stat strip + logo strip → who → 3 steps → what you get (3 real platform screens + 4 points) → packages (shared cards once + the old comparison table) → stories (ملاك video from the P1 source + 2 existing quotes) → long guide text with a side contents list → FAQ → CTA. `#sN` ids keep their old numbers; new anchors `#who #how #get #stories`.
**Files:** `scripts/guide/light-adults.mjs` (new), `scripts/build-guide.mjs` (landing branch), `scripts/guide/light-template.mjs` (`landingMain` removed), `src/inner-light/il.css` (`il-land-*` out, `il-ad-*` in), `content/guide/adults.md` (dateModified), `scripts/seo-lastmod.json`.
**Checked** (production): overflow 0 at 390/1440, CLS 0, about 660 KB on first load, readable with no JS, no gradient/glow/blur, no button under 40px. Parity: the only differences are the modified date 18→22 Dec (meta, JSON-LD, visible line).
**Screenshots:** `~/worktrees/_r2-b-shots/p3-final/`. Right after a deploy the edge can serve the old HTML for a minute: check the image, not only curl.
**Decisions:** long text moved lower, nothing removed. On phone the two hero buttons sit side by side so the visual starts above the fold; the word card is desktop only.
**For later phases:** the page is long on phones (about 18,000px; the shared package cards and related list are most of what is left to tighten). P7 can weigh that together with `/business`.
**Blockers / needs Ali:** none.

### P4 (N3) · DONE · 2026-12-22 · commit 7f4f849 (on main, live)
**Live:** https://fluentia.academy/private
**Order below the hero (hero untouched):** in-page links → «لمن هذا البرنامج» (each private package's people + suits / does not suit) → «فريق كامل حولك» (ruled list, no icon cards) → «شكل أسبوعك» (both packages on one calendar + 12/8/5) → «منهج نصممه لك» (3 steps + goals) → field sample → ملاك story → compare → «وش يصير بعد ما تشترك؟» (4 steps + direct checkout, `#private-form` stays on the buttons) → «باختصار» → FAQ → final CTA.
**Files:** `src/pages/private/{PrivatePage.jsx,privateContent.js,private.css}`, `scripts/seo-lastmod.json`.
**Decisions:** the «لمين هذي الباقة؟» row moved from the compare table to «لمن هذا البرنامج»; the 01–04 section numbers removed (the only parity "missing" items; the labels are now the in-page links); the only private quote on the site is ملاك, so no other quotes were added. No price or card added: package prices appear once, in the compare block.
**Checked** (production): hero pixel-identical at 390 and 1440 (0 differing pixels); overflow 0; no link or button under 44px; phone height 15,420 → 15,304; every old link kept (+ `/stories/malak` and the in-page anchors); JSON-LD, title, description, canonical unchanged; checkout, meeting, story and policy URLs return 200. No form is rendered on this page, none was submitted.
**Screenshots:** `~/worktrees/_r2-b-shots/p4-final/` (before: `p4-before/`).
**For P7:** WebKit on this Mac cannot load `*.pages.dev` (Chromium with `pages-dev-route.mjs` can). The visible «آخر تحديث: 9 ديسمبر 2026» line inside the answer paragraph was left as it was. A Cloudflare build took about 5–8 minutes this session.
**Blockers / needs Ali:** none.

### After P4 (orchestrator)
`/private`, «فريق كامل حولك»: removed the «في التدريب الفردي المكثّف» tag from the mentor and the platform. It was from September; both plans include them (`src/content/homePackages.js`). Disk: cleared `node_modules` and `dist` in four merged, idle worktrees (big-update, homepage-swap, light-preview, seo-geo-p2).

### P5 (N16 backend + admin, small teams) · DONE · 2026-12-22 · LMS commits e26cf762, fa2285f6 (voice-task fix), 32140772 (changelog), all on LMS main
**Live:** role `general` in the careers interview; edge `hiring-interview` **v30**, `hr-interview-prep` **v12** (verify_jwt false on both, unchanged; live source = main, byte for byte). Admin: old `/admin/hr/hiring/bot?role=general` ✓ · new `/staff/hr/bot?role=general` ✓ (`&field=<id>` filters). Nothing on `/careers` changed yet: that is P6.
**Migrations:** `20261222120000_hr_general_application`, `20261222120100_executive_small_teams` (applied, in the ledger, files on main).
**Files (LMS):** `supabase/functions/hiring-interview/{index,general}.ts`, `supabase/functions/hr-interview-prep/{index,general}.ts`, the 2 migrations, `src/features/hr/` (careersModel, CareersView, BotView, CandidatesView, CalibrationView, InterviewsView, PledgePrint, interviewsModel, hrSectionModel, careers.css), `src/features/salesHub/MeetingRequests.jsx`, `docs/hiring-bot/API.md`, `FLUENTIA-SPEC.md`, changelog 2026-12.

**API for P6** (full contract: LMS `docs/hiring-bot/API.md`, section «تقديم عام»):
- `start` with `role:"general"` plus, at the top level: `field` = `marketing_content|design|video|programming|sales|customer_service|operations|other`; `field_other` (required for `other`, max 80); `why` (10–1500 chars); `links` (optional array, max 5, http/https, max 300 each). Bad value → 400 `BAD_INPUT` with `field` = `field` / `field_other` / `why` / `links` and a safe `message` (EN) / `message_ar`. Email is required; the CV is optional (`needs_cv:false`).
- Two clips, 30–60 s: `voice_ar` (or `voice_en` for an English application), then the new kind **`voice_task`**, whose prompt is in the application's language. Today `src/pages/careers/CareersPage.jsx:774` switches to the English UI only on `kind === "voice_en"`: extend it. Mocks: `careersPreview.js` lines 65–93.
- After finish: `pledge` step as for the other roles, then outcome `received`, or `thanks` (under 18). No booking, no price or pay questions.
- Resume: keep the token in `flu_careers:general`; a start with a valid `resume` may omit field/why/links. Same field → the draft continues with the new why/links. Other field → the old draft is withdrawn and a new one starts (`resumed:false`). Finished in the last 30 days → 409 `ALREADY_APPLIED`, whatever the field. General can live beside a sales or trainer application.
- `resume` returns `field`, `field_other`, `why`, `links` for general only. `invite_view.role` can be `general`: show «تقديم عام» / "General application". Render all free text as text, never HTML.

**Every place that branches on role, and what was done:**
- *Edge `hiring-interview`, explicit third branch added:* voice tasks, chat preview, interviewer prompt, job-reality question + options + close, first question, strengths question and its scoring, hand-off text, criteria, evaluation prompt + schema, second reading, CV claims, pledge, allowed upload kinds, CV rule, outcome texts, received/resume/invite emails, invite view, calendar text, admin label. Knock-out for general: under 18 only. Cut-offs 70/55.
- *Edge `hr-interview-prep`:* was "else sales"; a person whose latest application is general now gets a brief for their field.
- *SQL changed:* `hr_careers_tick`, `hr_careers_counts`, `_hr_careers_book2`, `_hr_invite_email_html`, `hr_careers_list`, view `hr_candidate_overview`; role checks on `hr_applications`, `hiring_pledges`, `hr_hire_outcomes`, `hr_interviews`; new helpers `_hr_field_label`, `_hr_general_label` (execute revoked).
- *SQL checked, passes the role through or ignores it, not changed:* `hr_today`, `hr_bot_calibration`, `hr_owner_rating_calibration`, `mr_admin_list`, `mr_admin_propose`, `_hr_invite_send_core`, `hr_careers_messages`, `_hr_invite_view`, `_hr_invite_confirm`, `_hr_invite_json`, `hr_applications_touch`, `hr_outcome_save`, `hr_badge_counts`, `_hr_derive_stage`, `hr_careers_set_status`, `hr_careers_delete`, `hr_applicants_touch`, `_hr_stage_trigger`, `_hr_invite_on_application`, `hr_careers_resume_sweep`, `hr_careers_funnel`, `hr_interviews_before`, `hr_invite_queue`, `hr_invite_enqueue`, `_hr_trainer_in_panel`, `hr_trainer_*`, `hr_pledge_tick`, `hr_trial_*`, `clr_admin_*`, `hr_intake_from_crm`, `hr_radar_rows`, `hr_merge_applicants`.
- *Admin UI changed:* the files above. Real "else" bugs fixed there: `PledgePrint` ("else sales"), the trainer-only fields in the outcome form, WhatsApp and invite texts, voice completeness. *Checked, no change needed:* InviteSheet, DecisionsBoard, SettingsView, HiringWorkspace, FunnelView, InvitesView, RadarView, trainers/*, CareersCounter.
- *Autopilot* (`src/hr/radar.ts`, `hrRoleScore.ts`, `hrDetect.ts`): not changed. It scores everyone for its own closer / trainer / sales roles, so a general applicant also gets those three numbers in the radar.

**Checked:** sales and trainer prompts, criteria, voice tasks, knock-outs and outcomes: 4,394 captured values identical before and after (repeated after the voice fix). Who can read hiring data: 12 roles probed before and after, identical (admin only). 5 full live interviews: design (AR), «أخرى»/accounting with an injection in the form and in the chat (AR), programming (EN), sales (AR), trainer (EN). Each got its own questions, voice tasks, pledge and score; the injection earned nothing and is shown to the reviewer as a warning. Screenshots of both admins at 1440 and 390 looked at. Cleaned up: 6 test people soft-deleted, 5 pledges soft-deleted, 12 files removed, 0 emails sent.
**Bug found by the live runs and fixed:** the reply that moves the chat to the voice step dropped the field, so everyone got the «أخرى» task (fa2285f6; same step re-run live: correct).
**Small teams:** `executive_lead_intake` minimum 3 → 1, nothing else; proven in a rolled-back transaction, no lead left.

**Decisions:** links are never opened, only shown (max 3 points for offering them); the public texts never repeat what someone typed in «أخرى»; no pay, hours or trial length in the general texts; one general application per 30 days whatever the field; `hr_interviews.role = 'general'`.
**Known limits:** no question bank for general (the brief writes its own); the radar note above.
**Not verified:** real speech-to-text on a general clip, because of the outage below. The general voice score was checked live on 2 personas with their known text put in by SQL.

**⛔ Needs Ali**
1. **Speech-to-text is down for ALL roles since 21 Dec 15:59** (not caused by this work): ElevenLabs quota used up, OpenAI and fal have no balance. New voice notes are scored as "not transcribed", which lowers the score (52 of 100 points for sales are voice). Real applications hit so far: `82cb9093` (sales, 55), `e1ff8c7c` (trainer, 58), `99d4023c` (trainer, 50, «not qualified»). Decision: top up one account. Then run `admin_reevaluate` on those three and any later ones: it transcribes and scores again. There is no button for it in the admin. P6's end-to-end run needs this first.
2. Captcha (Turnstile) has no secret on `hiring-interview`, for any role, since before this work: only honeypot, timing and rate limits protect the form.
3. The Supabase access token was printed once into this session's local transcript on the Mac (script error, fixed). Not sent anywhere; rotate it if you want to be strict.
4. GitHub Actions does not start (billing limit), so the CI "migrations" check shows red; the same checks pass locally.

**Rollback:** in the LMS, deploy both functions from `f0985ad5` with `--no-verify-jwt`; `git revert fa2285f6 e26cf762`; re-run the old SQL definitions saved in `~/worktrees/_r2-b-rollback-p5/` (functions with their grants + the view). The new columns and wider checks can stay. Undoing only the small-team rule: `executive_lead_intake` from `20261209170000_sprint100k_site_forms.sql`.

### P6 (N16 site) · DONE · 2026-12-22 · commits 8ef3dd7, 1f1bbc0 (on main, live)
**Live:** https://fluentia.academy/careers and /en/careers: a third path under the two job cards (navy panel «ما لقيت وظيفتك؟ قدّم تقديم عام» / "Don't see your role?"), 8 fields, why, up to 5 links, optional CV, then the usual chat + 2 recordings (`voice_ar`/`voice_en` + `voice_task`) + pledge + outcome. Resume, `?role=general`, invite page and `?preview=1` mocks cover general.
**Files:** `src/pages/careers/{general.jsx (new), CareersPage.jsx, CareersInvitePage.jsx, careersApi.js, careersPreview.js, careers.css}`, `scripts/seo-lastmod.json`.
**Decisions:** hero, title, meta description, OG images and consent wording unchanged; no JobPosting (the page has none); general is a separate panel, not a third entry in the roles list; in the general form the field and work come first, then personal details (the two jobs keep their order).
**Checked:** intercepted-request runs in Chromium and WebKit at 390/1440 (AR+EN form, client and server errors beside their fields, payloads, focus, resume, design / «أخرى» / English walk to the pledge; sales and trainer `start` keys unchanged): 0 failures (Chromium run preceded two small spacing/copy tweaks and the last label change; WebKit run preceded the label change). Parity against the pre-change snapshot passed on the branch preview. Production: page and form screenshots in `~/worktrees/_r2-b-shots/p6-final/`, no page errors, no sideways scroll, 2 job cards, no JobPosting. Live API: a bad field, empty `field_other`, short why and IP link each returned 400 `BAD_INPUT` with the right `field`; no record created.
**Not verified:** a real end-to-end run (speech-to-text outage, see P5 «Needs Ali» 1). No test data was created, nothing to clean up.
**For P7:** in desktop WebKit the date-of-birth selects render 25px high (older CSS, all three application forms); every page, home included, logs one console error there. Both predate P6.

### P7 (QA + report) · DONE · 2026-12-22 · commits fadb867, a3e683f, 67d0258, da12604 (all on main, live)
**Fixed:** careers component margins and consent padding (two over-broad CSS rules), general-applicant result wording, language-bar gap, WebKit select heights (careers + executive), side stripes, `/adults` hero cards over screen labels, compact phone tables on `/business` and `/adults`, story card repeating the status, one Arabic-Indic numeral.
**Files:** `src/pages/careers/{careers.css,CareersPage.jsx}`, `src/inner-light/il.css`, `src/pages/sprint/sprint.css`, `src/pages/stories/StoryList.jsx`, `src/pages/preview-light/sections/testimonials.js`.
**Decisions:** `/stories` H1 kept (framing question left to Ali); shared header/footer 40px targets and the «راسلنا» launcher not touched; no text removed for length.
**Results, not-verified list and needs-Ali:** `docs/review-round2/B-REPORT.md`. Screenshots: `~/worktrees/_r2-b-shots/p7-final/`.

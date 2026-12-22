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
| P5 | **N16 backend + admin** (LMS: DB, edge function, both admins) | TODO |
| P6 | **N16 site**: general application on `/careers` and `/en/careers` | TODO |
| P7 | **QA on production + `B-REPORT.md`** | TODO |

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

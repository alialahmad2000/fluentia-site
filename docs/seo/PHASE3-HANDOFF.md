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
| A | §1 + §2 Corrections: FACTS.md ground truth; audit + finish all 10 items of §2 (free trial leftovers, `/try` CTA naming, join-flow rewrite everywhere, /guide/step, «معتمدون», unsupported claims, comparison hardening, mistakes-data page, Arabic quality); §2.10 grep gate = 0; push + live verify | TODO |
| B | §3 Money pages & entity: `/prices` (+ `/pricing` 301), `/business`, `/ai`, `/press` check/upgrade, `/private` upgrade, homepage sub-H1 + «آخر تحديث» + meta, title suffix «| طلاقة», waiting-list line, Organization sameAs/knowsAbout/slogan/areaServed + wikidata-item.json; push + verify | TODO |
| C1 | §4 content batch 1: items 1–3 (female tutor, comparison 2026, 3 × fluentia-vs pages incl. yalla); sources-phase3.md; push + verify | TODO |
| C2 | §4 content batch 2: items 4–9 (scholarship, IELTS universities, nurses, test fee, academic vs general, free courses); push + verify | TODO |
| C3 | §4 content batch 3: items 10–15 (job-market stats, EF EPI + cities update, Aramco, ChatGPT, emails/presentations/meetings + hub, pronunciation); push + verify | TODO |
| C4 | §4 quick wins: existing-page title/H1 fixes, course-prices rows, how-long Cambridge GLH, IELTS hub vs sales page, de-cannibalise the 3 clusters (301s single-hop), /stories noindex if <3 real stories; push + verify | TODO |
| D | §5 + §6 + §8: regenerate llms/llms-full/.md mirrors + sitemaps with real lastmod; full §6 verification (grep gate, JSON-LD parse, FAQ schema == visible, GPTBot 10 new pages, broken links, 301 single-hop, Lighthouse mobile /, /prices, /private); run `scripts/seo/indexnow.mjs` for every changed/new URL; write `docs/seo/PHASE3-REPORT-DATA.md` (fixed list, new URLs, NEEDS-ALI numbered, next 10 page ideas) | TODO |

## Log
(each phase appends: what was done, files changed, commit hash, live-verify result, blockers)

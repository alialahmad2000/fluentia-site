# Employee SEO + GEO: HANDOFF

**Spec (source of truth, read in full first):** `docs/employee-seo/SPEC.md` (copy of `~/Downloads/FLUENTIA-EMPLOYEE-SEO-GEO.md`).
Started 2026-12-22. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.

## Where to work
- Private worktree `~/worktrees/employee-seo`, branch `feat/employee-seo` (cut from origin/main 36d31be). `node_modules` is a private copy. Never work in `~/projects/fluentia-site` or another session's worktree.
- **Four other sessions push to the same `main` right now**: Round 2 B (`/careers`, QA of `/business`, `/adults`), Round 2 C (will polish `/guide/english-for-job-interviews`, all long guides/articles, build `/tools/cv` and link it from the CV article), Round 2 D (level names inside `/level-test`), site-chat. `git fetch origin && git rebase origin/main` right before every push. On a conflict keep BOTH sides' work. Edit only what the spec asks for, with small local hunks, so rebases stay clean.

## Read before touching code
`CLAUDE.md`, `README.md` (routing), `docs/review-round2/SYSTEM.md`, "Rules for every phase" in `docs/review-round2/HANDOFF-C.md` (they apply here too, except where the spec asks for new titles/H1s/text), `docs/seo/FACTS.md` (facts about Fluentia; the spec's "Facts only" rule), `docs/seo-bundle/REPORT.md`.

## Rules for every phase
- Do ONLY your phase. Existing URLs, anchors, text, FAQ, schema, internal links, `?src=` and tracking stay unless the spec changes them.
- **Never run `vite build` / `npm run build` locally** (the Mac is short on disk and swap). Use the Vite dev server and the single node scripts (generator, `check-*.mjs` gates, eslint). Cloudflare's build is the real check. The spec's "build locally" is replaced by: generate the static pages with the node script, check that HTML, then check the Cloudflare preview deployment.
- **Ship path:** commit → push `feat/employee-seo` → wait for the Cloudflare preview for your sha and check it → fetch + rebase → `git push origin HEAD:main` (never force) → wait for the production deploy → `curl` the live page and confirm the new CONTENT (HTTP 200 proves nothing).
- Stage precise paths, never `git add -A` / `.` / `-u`. One commit per spec part: `Employee SEO <part>: <summary>`, ending with any attribution line your own instructions give.
- See your work: screenshots at 390 and 1440 (at most 1 browser at a time, analytics hosts blocked), open them, fix. Check the first-screen direct answer at 390. Screenshots go in `~/worktrees/_employee-seo-shots/`, not in git.
- Never submit real leads, forms or payments. Test failures with mocked requests.
- Kill dev servers and browsers when done. Complex shell goes in a script file. Don't launch subagents.
- Anything that can't be verified: say so in this file. Real open questions go under "Questions for Ali".

## Phases
| # | Phase | Status |
|---|---|---|
| P1 | Spec Part A (interview page) + Part B (CV article) | TODO |
| P2 | Spec Part C (meetings, work emails, new `/emails/email-to-manager`) | TODO |
| P3 | Spec Part D (`/business` disclaimer + FAQ, new `/en/business`, hreflang) | TODO |
| P4 | Spec Part E («إنجليزي العمل» related-links block) | TODO |
| P5 | Spec Part F (register source label, level-test lead events) | TODO |
| P6 | Spec Part G (full live check of every URL, IndexNow once, `docs/employee-seo/REPORT.md`) | TODO |

## Orchestrator notes
- The disclaimer «ما يعني شراكة» is in `src/inner-light/components.js` (`LOGO_DISCLAIMER`) and `src/pages/preview-light/PreviewLight.jsx`; grep again, C-SPEC says archives stay untouched but the spec here says fix every occurrence in the site code.
- P5: `google_ads` default is in `src/utils/tracking.js`; see also `src/lib/attribution.js`, `src/lib/track.js`. The form posts to the LMS edge function `register-interest` (repo `~/projects/fluentia-lms`, read with `git show origin/main:<path>`): check that it and the `leads` table accept the new source values, and report rather than change them if they don't.
- P2/P3: new static pages need sitemap + llms + (if a React route) `scripts/cloudflare-routing.mjs`.

## Phase log

## Questions for Ali

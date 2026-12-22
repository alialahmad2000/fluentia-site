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
| P1 | Spec Part A (interview page) + Part B (CV article) | DONE (00ad823, 2e869f7; live 2026-12-22) |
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

### P1 (2026-12-22) DONE
Commits on main: `00ad823` (A), `2e869f7` (B). Checked on the branch preview and on fluentia.academy (title, one H1, section anchors, no wa.me).

**Old → new**
- Interview title: «أسئلة مقابلة العمل بالإنجليزي وأجوبتها (STAR)» → «أسئلة مقابلة عمل بالانجليزي مع الإجابة (مترجمة)». H1: «أسئلة مقابلة العمل بالإنجليزي وأجوبتها: 15 سؤالاً بإجابات مترجمة وطريقة STAR» → «أسئلة مقابلة عمل بالانجليزي مع الإجابة: 15 سؤالاً مترجمة وطريقة STAR».
- CV `seoTitle`: «سيرة ذاتية بالإنجليزي: أقسام وصيغ جاهزة» → «سيرة ذاتية بالانجليزي جاهزة وقصيرة: نماذج مترجمة». H1: «كتابة سيرة ذاتية بالإنجليزي للوظائف: أقسام وأفعال وصيغ جاهزة» → «سيرة ذاتية بالانجليزي جاهزة: نماذج قصيرة مترجمة للوظائف».

**Done**
- A: new description and direct answer; 17-line translated dialogue (`#interview-conversation`, before the practice section); 3 FAQ. All existing Q/A kept. «15» is the numbered questions; the page also has 4 unnumbered bank questions.
- B: new description and direct answer; 3 samples with copy buttons (`#cv-samples`), skills (`#cv-skills`), experience with 4 before/after (`#cv-experience`); 3 FAQ (8 total, the old 5 kept).
- Old `#s1…` anchors did not move: new headings carry their own id (`{id: …}` in `scripts/build-guide.mjs`; `id` on an h2 block in `ArticlePage.jsx`). Reusable for later phases. New article block type `sample` (name, text, note).

**Files:** `content/guide/english-for-job-interviews.md`, `scripts/build-guide.mjs`, `scripts/seo-lastmod.json`, `src/content/articles.js`, `src/content/articleUpgrades.js`, `src/pages/articles/ArticlePage.jsx`, `src/pages/articles/articles.css`.

**Not verified / limits**
- Interview page at 390×844: the direct answer only starts at the bottom edge (its first line is partly under the «راسلنا» button), because this hub layout puts the topic buttons above the answer. Layout left as is (Round 2 C does layout on this page).
- Copy button tested in Chromium only (not Safari/iPhone). No eslint in this worktree. `check-faq-jsonld` needs the prerendered build, so not run locally (`check-jsonld-all` and `check-founder-wording` passed; JSON-LD parsed in the browser on the preview).
- Local static preview without vite build: fake `dist/` = `public/` + `index.html` + esbuild-minified `src/inner-light/il.css` as `dist/assets/inner-light-dev0.css`, then `node scripts/build-guide.mjs`.

## Questions for Ali
- (P1) The CV article now has two close pairs of FAQ (the old «…الراتب أو الصورة…» and «…سطراً بسطر؟» plus the spec's «هل أكتب صورتي؟» and «…حرفياً؟»). Merge each pair into one?

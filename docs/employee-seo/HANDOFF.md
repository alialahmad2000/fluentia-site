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
| P2 | Spec Part C (meetings, work emails, new `/emails/email-to-manager`) | DONE (5c3f490, b865f35; live 2026-12-22) |
| P3 | Spec Part D (`/business` disclaimer + FAQ, new `/en/business`, hreflang) | DONE (1af02eb; live 2026-12-22) |
| P4 | Spec Part E («إنجليزي العمل» related-links block) | DONE (5bad48c; live 2026-12-22) |
| P5 | Spec Part F (register source label, level-test lead events) | DONE |
| P6 | Spec Part G (full live check of every URL, IndexNow once, `docs/employee-seo/REPORT.md`) | DONE (453642b; live 2026-12-22) |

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

### P2 (2026-12-22) DONE
Commits on main: `5c3f490` (P1 leftover), `b865f35` (C). Checked on the branch preview (215bcbc, same changes before rebase) and on fluentia.academy (titles, one H1, new content, no wa.me, sitemap, llms.txt).

**Old → new**
- Meetings title: «الاجتماعات والمكالمات بالإنجليزي: عبارات جاهزة» → «الإنجليزية للاجتماعات والمكالمات: عبارات جاهزة». H1: «…بالإنجليزي: من الافتتاح إلى توزيع المهام» → «الإنجليزية للاجتماعات المهنية والمكالمات: من الافتتاح إلى توزيع المهام». Crumb shortened to «الاجتماعات والمكالمات» (one line at 390, keeps the chat button off the direct answer).
- Work emails title: «إيميلات العمل بالإنجليزي: 6 نماذج جاهزة» → «كتابة ايميلات العمل بالانجليزي: 6 نماذج جاهزة وقصيرة» (6 is true; H1 kept).

**New URL:** `/emails/email-to-manager` (4 templates, group «متابعة وردود»; `/emails` now shows 17 pages, 69 templates).

**Done**
- P1 leftover: front matter `answerFirst: true` (interview guide only) puts the direct answer above the topic cards below 700px. At 390×844 and 390×664 the whole sentence is visible.
- Meetings: `#meeting-minutes` (filled example with Arabic labels, action items table).
- Work emails: callout «17 نموذجاً جاهزاً للنسخ» → `/emails`; the old «16 صفحة» is now computed too. New token `{{email_count}}` = number of `content/emails/*.md` pages.

**Files:** `content/guide/english-meetings-calls.md`, `content/guide/english-work-emails.md`, `content/guide/english-for-job-interviews.md`, `content/emails/email-to-manager.md`, `scripts/build-guide.mjs`, `scripts/guide/{emails,email-fields,light-template}.mjs`, `scripts/seo-lastmod.json`, `src/inner-light/il.css`.

**Not verified / limits**
- Phone checks were Chromium at 390 wide, not a real iPhone/Safari. The new page's copy button and fill-in fields use the same component as the other email pages and were not clicked separately.

**Note for P4:** Editing `src/content/work-english/*.js` fails the build until the PDFs are rebuilt with `node scripts/work-pdf/build.mjs <slug>` and committed with stamps.json; a related-links block in the React pages does not trigger this, so avoid those data files.

### P3 (2026-12-22) DONE
Commit on main: `1af02eb` (D). Checked on fluentia.academy (titles, hreflang, lang/dir, new sentence, FAQ, sitemap, llms.txt, no wa.me; all JS chunks of the homepage carry only the new sentence).

**New URL:** `/en/business`, title «Online Corporate English Training for Employees in Saudi Arabia | Fluentia Academy».

**Done**
- Disclaimer sentence «…ولا يعني ذلك وجود شراكة أو اعتماد منها.» (`components.js`, `PreviewLight.jsx`).
- `/business`: one FAQ «كيف نقارن بين جهات تدريب الموظفين على الإنجليزي؟» (six points, page facts only; visible = schema).
- `/en/business`: LTR page from `content/guide/en-business.md`; FAQPage (8), Service (English, no Offer, like `/business`); hreflang en/ar-SA, x-default `/business`; own CTA (`cta: business_en`): register sheet with `kind=business&from=en_business` + `tel:`.
- Linked from `/en/about`; on English pages the header and footer «For business» now go to `/en/business`.
- LTR fix on all English pages: link-card arrows point forward, Arabic card text keeps its punctuation (`il.css`).

**Files:** `content/guide/{business,en-about,en-business}.md`, `scripts/build-guide.mjs`, `scripts/guide/light-template.mjs`, `scripts/seo-lastmod.json`, `src/inner-light/{components.js,shell.js,il.css}`, `src/pages/preview-light/PreviewLight.jsx`.

**Not verified / limits**
- Cloudflare preview content was not checked: `*.pages.dev` timed out from this Mac (deploy status was fine). Checked locally (generator + screenshots 390/1440, Chromium) before the push and by `curl` on production after it; no screenshots of production.
- The register sheet opened from the English page is in Arabic (the page says so). Nothing was submitted. No eslint binary in this worktree. Not tested in Safari/iPhone.
- The shared header button «Subscribe now» and «Message us» on English pages are unchanged. Related cards to `/business` and `/prices` are Arabic (those pages are Arabic).

### P4 (2026-12-22) DONE
Commit on main: `5bad48c` (E). Checked by script on the branch preview (6481d9f, same change before rebase) and on fluentia.academy: on all 10 pages the block is in the served HTML once, 9 links, no self-link, every target 200 with its own title (10 distinct, none the homepage's), no wa.me. Both React pages render on production with no page error at 390 and 1440.

**Done**
- One list: `src/content/workLinks.js` (read by the generator and by the two React pages).
- No second stacked list: each page keeps its related cards/links as they were; the group's pages they do not already link are added as small pills under the heading «إنجليزي العمل» inside the same section (two columns on phones). The nine links are counted over that whole section (`data-work-links`).
- Static pages: `lightRelated` (`scripts/guide/light-template.mjs`); `/work-english`: under «أدلة أكاديمية طلاقة للإنجليزي في العمل»; CV article only: under «صفحات ذات صلة».

**Files:** `src/content/workLinks.js` (new), `scripts/build-guide.mjs`, `scripts/guide/light-template.mjs`, `scripts/seo-lastmod.json` (`/work-english`), `src/inner-light/il.css`, `src/pages/articles/{ArticlePage.jsx,articles.css}`, `src/pages/work/{WorkEnglishHub.jsx,work.css}`.

**Not verified / limits**
- Chromium only (no Safari/iPhone). Screenshots: `~/worktrees/_employee-seo-shots/p4/`. No eslint in this worktree.
- The static pages' `dateModified` («آخر تحديث») was not changed for a links-only edit.
- Seen, not changed: the `/work-english` card for `/emails` still says «16 موضوعاً»; the library now has 17 pages (P6 or Round 2 C can fix).
- For P6 IndexNow: the 10 pages above changed again.

### P5 (2026-12-22) DONE
Commits on main: `7f3fd9a` (source label), `051e629` (level-test events). Preview bundle and then the fluentia.academy bundle checked for the new code; live `/register`, `/level-test` and `/guide/ielts-test-fee-saudi` (sheet opened) render in WebKit with no page error (GET only, nothing submitted).

**Source label.** `getLeadSource()` in `src/lib/attribution.js` now fills GA4 `generate_lead.source` (it was `utm.source || 'google_ads'`, and the register form always passed none, so every register lead read google_ads). Order: current URL utm_source / gclid / gbraid / wbraid → stored first touch → current referrer → last touch → caller's utm_source → `direct`.
- First-touch rule (existing, kept): 90 days in `flu_attr_first`; a direct visit stores nothing, so it never blocks a later source. The label prefers the first touch over a later referrer. The leads payload fields still use the old order (current → last → first).
- Kept from the existing code: `journal` pages label `journal`; `ttclid` / `fbclid` / `ScCid` etc. label their channel. No false `google_ads` was ever stored, so nothing to clean.
- Only the GA4 label changed. The database payload is unchanged: `register-interest` sets `leads.source='register'` itself, and `utm_source` has no check constraint (register ≤120, level test ≤64, fallback ≤80), so no value can block a save. CRM still shows utm_source as before (e.g. `google` + medium `organic`, not `google_organic`). `leads.source` of the other callers is unchanged.
- Static guide pages load no React and stored no first touch: the register opener now stashes the landing in `flu_attr_raw` (only for UTM / click id / outside referrer, never overwriting a fresh stash), and the sheet bundle runs `captureAttribution()`.

**Level test.** `/level-test` (v2) and the still-routed `/level-test-v1` count the lead only after `level-test-submit` returns ok, else after `/api/register-fallback` returns 200 (form_location `level_test`, package `unsure`; goals study→other, travel/confidence→conversation, original in goal_detail). Both fail: the register form's error text + call link, result still shown, no events. v2's quiet retry on the result screen counts it once if it succeeds (`leadTracked` stops a second count). Double tap guarded. v1 finish now has a 15 s timeout.

**What fires together (now all only on a confirmed save)**
- Level test: GA4 `generate_lead` + Google Ads `conversion` (AW-9314838750), TikTok browser events (`fireTikTokLeadEvents`), ChatGPT pixel `lead_created`; v2 also GA4 `level_test_contact_submitted`.
- Register (timing unchanged): GA4 `generate_lead` + `conversion`, TikTok browser + 2 `tiktok-events-api` calls, ChatGPT pixel, `register_success`. No Snap pixel call in either.

**Tests.** `node scripts/test-lead-source.mjs`: 43 passed. Browser, dev server, every non-local request aborted or mocked, Chromium and WebKit (same results). Count = `generate_lead` (conversion and, on v2, `level_test_contact_submitted` matched):

| Flow | Saved | Save fails, fallback 200 | Both fail | Double tap |
|---|---|---|---|---|
| Level test v2 | 1 | 1 | 0 | 1 |
| Level test v1 | 1 | 1 | 0 | 1 |
| Register form | 1 | 1 | 0 | 1 |

No console errors. The fallback payloads were accepted (200) by the real `register-fallback.js` code run in node with a fake KV. Register source from a google.com.sa referrer read `google_organic`.

**Files:** `src/lib/attribution.js`, `src/utils/tracking.js`, `src/register/static-entry.js`, `scripts/guide/light-template.mjs`, `scripts/test-lead-source.mjs` (new), `src/lib/leads/{levelTestFallback.js,LevelTestSaveNotice.jsx}` (new), `src/pages/level-test-v2/{TestApp,ResultView}.jsx`, `src/pages/level-test/{LevelTestPage,ResultScreen}.jsx`, `src/pages/level-test/submit.js`.

**Not verified / limits**
- No real lead was sent, so GA4 / Ads / TikTok reports and the production KV/mail binding were not checked. The guide → `/register` carry-over was tested in pieces (opener script in node, stash in unit tests), not as a built site in a browser. No iPhone device; no eslint in this worktree. Screenshots: `~/worktrees/_employee-seo-shots/p5/`.
- A v2 attempt kept only by the fallback has no result row in `level_test_results` (the lead and level arrive through the fallback mail / replay).

### P6 (2026-12-22) DONE
Commit on main: `453642b` (the `/work-english` card count is computed: `scripts/email-count.mjs` → `__EMAIL_PAGES__` in both vite configs). Checked on production by script (14 pages) and in Chromium + WebKit at 390 and 1440; nothing else needed fixing. IndexNow: one manual ping, 16 URLs, HTTP 200. Full result, limits and open questions: `docs/employee-seo/REPORT.md`. The handoff had only one «Questions for Ali» heading, so nothing to remove.

## Questions for Ali
- (P2) The spec's «<N> نموذج جاهز للنسخ» counts pages (17), while the library holds 69 templates. Show 69 instead?
- (P1) The CV article now has two close pairs of FAQ (the old «…الراتب أو الصورة…» and «…سطراً بسطر؟» plus the spec's «هل أكتب صورتي؟» and «…حرفياً؟»). Merge each pair into one?
- (P3) `/business` says «وتحضير التوفل قريباً», but the spec and FACTS say TOEFL is not offered. `/en/business` leaves TOEFL out; should the Arabic line go too?
- (P3) Should `/en/business` mention the 53 SAR initial meeting? It is not on `/business`, so it was left out.
- (P5) Should the CRM also show the new labels (`google_organic`, `referral:<host>`, `direct`)? Today only GA4 gets them; storing them as `utm_source` would change CRM grouping, so it was left alone.

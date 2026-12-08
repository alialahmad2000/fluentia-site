# SEO/GEO fixes + press kit — handoff (started 2026-12-09)

Source prompt: `/Users/dr.ali/Downloads/FLUENTIA-SEO-GEO-FIXES-AND-PRESS-KIT.md` (read it in full first).
Worktree (private to this task): `/private/tmp/claude-501/s/670546013884/scratchpad/wt`, branch `fix/seo-geo-facts-press`, cut from origin/main bcf47ce.
Also read: `docs/seo/PHASE2-HANDOFF.md`, `docs/seo/FACTS.md`, `docs/seo/NEEDS-ALI.md`.

## Rules for every phase
- Work ONLY in the worktree above. Never touch `~/projects/fluentia-site` (shared tree, behind main, has other sessions' WIP).
- Ship to `main`: commit on the branch, then `git fetch origin && git merge origin/main` (resolve if needed), then `git push origin HEAD:main`. Never force-push.
- Stage precise paths, NEVER `git add -A` / `.` / `-u` (the prompt's snippet says `-A`; ignore that).
- Never run a local `vite build` as a deploy step (a local build to grep/verify output is fine). Cloudflare Pages auto-deploys `main`.
- Verify deploy by CONTENT: curl the live URL and grep for the new text (SPA catch-all returns 200 for anything).
- Facts not confirmable → `docs/seo/NEEDS-ALI.md`, never onto the site. Don't touch DNS.
- Commit message format: `<phase name>: <summary>`.
- Arabic copy: brand = «طلاقة»; no «معهد/دورة/الأفضل/مذهل/مميز»; Western numerals; Gregorian dates; flat design (no glow/gradient/blur).

## Decisions already made by the orchestrator
- `/start` (`src/pages/StartPage.jsx` ~line 504) says «كلاس تجريبي مجاني مع المدرب» — FALSE, remove/replace with a true bullet (e.g. «اختبار تحديد مستوى مجاني» or «اشتراك شهري، وأول شهر هو تجربتك الحقيقية»).
- `app.fluentia.academy/try` («درسك الأول») is a self-guided sample lesson on the platform, no trainer. Gemini paraphrases every «درس تجريبي/أول مجاني» mention as a free trial class. So: remove `/try` and every free-trial/free-first-lesson mention from ALL AI-citable content (content/guide/*.md, llms.txt, llms-full.txt, .md mirrors, FAQ + JSON-LD, FACTS.md "Free trial lesson" row, articles). Replace with the correct line: «ما عندنا حصة تجريبية مجانية، والاشتراك شهري، فأول شهر هو تجربتك الحقيقية» + the free level test. Homepage `V1TrialBand` / `trialLink.js` UI: keep the component, but its copy must not say تجريبي/trial/free lesson; if it does, reword neutrally. Add a NEEDS-ALI item: «هل نبقي رابط /try (درسك الأول) على الصفحة الرئيسية؟».
- Work-English pages («درس مجاني من هذا المجال») — check where it links; if it's /try or implies a free class, reword the same way.
- Not a trial claim (leave alone): IELTS «اختبارات تجريبية» (mock tests), careers «الفترة التجريبية» (staff probation), vocabulary examples (نموذج تجريبي), keyword research data, forbidden-word lint lists, docs history.
- LMS admissions bot (`fluentia-lms` edge `admissions-bot`) already forbids «كلاس/حصة تجريبية» — out of scope.
- Competitor prices: only from the provider's own public page, link + date checked; else «السعر غير منشور».

## Phases
| # | Phase | Status |
|---|---|---|
| 1 | Fact corrections (prompt §1): free trial, meeting = 50 SAR private-only, accreditation line, 500 SAR consistency, FACTS.md, regen llms + mirrors; push + verify live | DONE (2026-12-09) |
| 2 | Press kit `/press` + `/en/press` (prompt §2): boilerplate, logos, real screenshots, key numbers, writers note, schema, footer link «للإعلام», sitemap, llms.txt; push + verify | DONE (2026-12-09) |
| 3 | ~~Citable comparisons (prompt §3): competitor rows in prices + best-academy guides (sourced, dated), new `/guide/fluentia-vs-british-council` + `/guide/fluentia-vs-wall-street-english`; push + verify~~ | SUPERSEDED by PHASE3-WAR-PLAN (docs/seo/PHASE3-HANDOFF.md) |
| 4 | ~~Final verification + IndexNow (prompt §4): grep built output for every free-trial variant = 0, JSON-LD parses, FAQ schema == visible, `curl -A GPTBot` new pages 200 full text, run `scripts/seo/indexnow.mjs` for all changed URLs; write report data for Ali~~ | SUPERSEDED by PHASE3-WAR-PLAN (docs/seo/PHASE3-HANDOFF.md) |

## Log
(each phase appends: what was done, files changed, commit hash, blockers)

### Phase 1 — Fact corrections — DONE (2026-12-09), commit 5494433 (pushed to main, live-verified)
Free-trial mentions found (file: what it said) and replacement. Standard replacement line: «ما عندنا حصة تجريبية مجانية، والاشتراك شهري، فأول شهر هو تجربتك الحقيقية» (+ free level test).
- content/guide/faq.md: Q «هل أقدر أجرّب المنصّة قبل الاشتراك؟» A «درس تجريبي مجاني على /try» -> Q «هل في حصة تجريبية مجانية؟» + standard line (FAQ JSON-LD follows).
- content/guide/about.md + en-about.md: bullet «درس تجريبي مجاني على المنصّة: /try» / "A free trial lesson on the platform" -> standard line (AR/EN) under the free-tools list.
- content/guide/english-from-zero.md: «يوجد درس أول مجاني على /try» -> standard line.
- content/guide/is-fluentia-legit.md: table row, bullet, verify step 3, FAQ answer (all «درس تجريبي/تجربة المنصّة مجاناً على /try») -> row/bullet replaced by monthly-subscription facts, intro + step 3 + FAQ use the standard line.
- content/guide/how-to-choose-online-english-academy.md: table cell + FAQ «درس أول مجاني على /try» -> standard line.
- content/guide/pricing.md: bullet «درس تجريبي على المنصّة: /try» -> removed.
- content/guide/fluentia-vs-preply.md: Preply's own «حصة تجريبية» (competitor fact) -> «حصة أولى» so no trial wording remains; Fluentia cell now says the 50 SAR meeting is private-only and no free trial exists.
- src/pages/StartPage.jsx: bullet «كلاس تجريبي مجاني مع المدرب» -> «اختبار تحديد مستوى مجاني».
- src/content/articles.js: job-interview article (x2) «درس تجريبي مجاني ... على /try» -> pointer to fluentia.academy/work-english; the CV/interview-level article «درس أول مجاني ... /try» -> standard line; «محادثةٍ أولى مجانية» -> team contact before payment.
- src/pages/work/WorkEnglishHub.jsx + WorkEnglishPage.jsx (SSR into all 12 /work-english pages): «درس مجاني من هذا المجال» / «درسك الأول ... مجاناً» -> «تمرين على نص من هذا المجال» (self-guided, no trainer). Links to /try kept.
- src/pages/v1/V1TrialBand.jsx (homepage band, classic): «ادخل على درس من مجالك» / «درس كامل» -> «تمرين». Component and link kept.
- docs/seo/FACTS.md: «Free trial lesson» row -> «NONE» row; new rows No free trial / Accreditation / Self-study one-description; stale «free initial meeting» rows (§3) corrected; paid-meeting row says private-only.
- Not changed on purpose: IELTS mock tests, careers probation, vocabulary «نموذج تجريبي», docs history, brochures (no trial claim), legacy App.jsx.
Other fixes: guide online-english-riyadh-jeddah-dammam said «لقاء مبدئي مجاني ... لمسار المجموعات» (false) -> groups register directly, private path has the paid 50 SAR meeting; english-course-prices-saudi marks the meeting private-only; en-about/how-it-works «that meeting» -> «conversation». /start: accreditation already gone (only a code comment remained); added the provable line «منشأة سعودية مسجّلة رسمياً بسجل تجاري (معهد الطلاقة والمعرفة)». Meeting fact check: `src/content/paidMeeting.js` (the /meeting page source) already says «تُخصم من أول شهر», so that wording was kept. 500 SAR self-study now one description in 14 guide files («المنصّة كاملة، بلا حصص مباشرة وبلا متابعة مدرّب، ويبدأ الوصول بعد مكالمة قصيرة مع الأكاديمية»); price/terms untouched.
Gate added: scripts/build-guide.mjs FORBIDDEN now fails the build on «درس تجريبي/مجاني/أول مجاني», /try link, "free trial lesson", «حصة تجريبية» (except «ما عندنا حصة تجريبية»).
llms.txt, llms-full.txt and .md mirrors are build outputs of `npm run build` (build-guide.mjs, nothing committed); local dist grep for all trial variants: only the negated standard line + the /try href remain.
Live verification (curl -A GPTBot, after deploy of 5494433): llms.txt, llms-full.txt (standard line x9, self-study text x15), guide faq/about/en-about/is-fluentia-legit/how-to-choose/english-from-zero/pricing/riyadh + .md mirrors, /articles interview page, /classic: zero free-trial wording. /work-english* still contain the href to app.fluentia.academy/try (no trial wording, link kept pending Ali). /start is client-rendered: its production StartPage chunk has the new entity line and no «كلاس تجريبي».
NEEDS-ALI additions: /try link on homepage + work-english (keep?), self-study 500 confirmation, homepage Course JSON-LD self-study wording, legacy surfaces note; #55 superseded.
Files: content/guide/{about,apps-vs-tutor-vs-academy,best-online-english-academy-saudi,en-about,english-course-prices-saudi,english-for-work,english-from-zero,faq,fluentia-vs-preply,group-vs-private,how-it-works,how-to-choose-online-english-academy,index,is-fluentia-legit,online-english-riyadh-jeddah-dammam,online-english-saudi-arabia,pricing}.md, docs/seo/{FACTS,NEEDS-ALI}.md, scripts/build-guide.mjs, src/content/articles.js, src/pages/{StartPage,work/WorkEnglishHub,work/WorkEnglishPage,v1/V1TrialBand}.jsx.
Blockers: none. No repo eslint config in this worktree (nothing to run); `npm run build` (with its gates) passes. seo-lastmod.json not refreshed (Phase 4 can run `npm run seo:lastmod`).

### Phase 2 — Press kit — DONE (2026-12-09), commit 614d4dd (pushed to main, live-verified)
Built through the guide generator (static prerendered HTML, no JS needed): `content/guide/press.md` (slug press, `path: /press`) and `content/guide/en-press.md` (/en/press). build-guide.mjs got: `path:` + `kind: press` frontmatter, `{{logos}}`/`{{shots}}` slots (HTML + markdown mirror), WebPage JSON-LD (plus Organization + Person already in every page), ar<->en hreflang pair, flat press CSS (guide.css, body.press), footer link «للإعلام» in the static guide footer; React homepage footer (`src/pages/next/Closing.jsx` GUIDE_LINKS) has it too. Sitemap (sitemap-pages.xml), llms.txt, llms-full.txt, /press.md + /en/press.md come from the generator. lastmod.mjs maps the two URLs.
Assets: `public/brand/press/` fluentia-logo-on-light/dark .svg + .png (from the existing `public/brand/fluentia-mark.svg`; the light version is the same paths recoloured to darker blues, dark = original palette) and fluentia-app-icon-512.png (= public/logo.png). Screenshots = existing `public/next/shot-{curriculum,plan,vocab,shadow}.webp` (real app, 4 used). No founder photo exists in the repo (public/media/higgsfield/who/owner-p.webp looks generated, not used).
Content from FACTS only: boilerplate (short + long), quick-facts table, 5 packages, join flow (paid meeting private-only, no free trial standard line), key numbers dated 8 Dec 2026 (incl. 1,531 mistakes / 33 learners with the small-sample caveat), writers note verbatim, FAQ (JSON-LD follows visible text). Payment-method claims deliberately left out.
Live check (curl -A GPTBot): /press 200 (51 KB), /en/press 200 (46 KB) full text; 5 logo files 200 with correct content types; homepage footer has /press; sitemap-pages + llms.txt list both; /press.md serves.
NEEDS-ALI additions: see "Fixes Phase 2" in NEEDS-ALI.md. Blockers: none. Note for Phase 4: IndexNow should include /press and /en/press.

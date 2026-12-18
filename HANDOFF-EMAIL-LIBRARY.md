# HANDOFF — Employee email library + interview self-introduction page

**Spec (read it fully, it is the source of truth):** `/Users/dr.ali/Downloads/FLUENTIA-EMPLOYEE-EMAIL-LIBRARY.md`
**Repo:** fluentia-site (marketing site, fluentia.academy). NOT the LMS.
**Worktree (private to this task):** `/private/tmp/claude-501/s/402605614913/scratchpad/wt`
**Branch:** `feat/email-library` (cut from origin/main a9eedbc). Push the branch every phase: `git push -u origin feat/email-library`.
Only the LAST phase merges to `main` (Cloudflare Pages auto-deploys main → live site).

## Rules for every phase
- Work ONLY in the worktree above. Never touch `~/projects/fluentia-site` (shared tree, other sessions' WIP).
- Stage precise paths. NEVER `git add -A` / `.` / `-u` (blocked by hook). Never `--force` push.
- Commit message: `<phase name>: <summary>`.
- Reuse the existing guide system (content/guide/*.md + scripts/build-guide.mjs + scripts/guide/*), its CTA, tokens, RTL layout. No new design, no new third-party scripts.
- Read repo `CLAUDE.md` + `README.md` routing section: new routes must be classified in `scripts/cloudflare-routing.mjs` or the build fails.
- Official facts / banned strings: see spec section «Official facts». Banned anywhere in new/changed content: شامل الرسوم · تجربة مجانية · معتمد · ضمان · Telegram/تيليجرام · مؤسس · 208/260/312 · 500 ريال · any person name as founder · Person schema. «مجاني» only for level test and the free templates. No invented statistics. No labour-law numbers without an on-page official citation (prefer «حسب سياسة جهتك ونظام العمل»).
- Brand in Arabic = «أكاديمية طلاقة» / طلاقة. Arabic: clear MSA, light Saudi-friendly tone, Western numerals. Gender-neutral or masculine-default 2nd person consistent with existing guides.
- Quality bar per template page: ≥700 words unique content; 3–5 genuinely different templates; no shared bodies/paragraphs across pages; natural professional English.
- `npm install` is needed once in the worktree (node_modules absent at start). `npm run build` must pass before each commit.

## Phases

| # | Phase | Status |
|---|---|---|
| P1 | Discovery + infrastructure + hub skeleton + first template `leave-request` end-to-end | DONE |
| P2 | Templates: sick-leave, apology-late, apology-absence, apology-late-reply, decline-job-offer | DONE |
| P3 | Templates: thank-you-manager, thank-you-employee, reply-thank-you, resignation, job-application | DONE |
| P4 | Templates: reply-interview-invitation, accept-job-offer, follow-up, meeting-request, formal-company-email | DONE |
| P5 | `/guide/self-introduction-interview` (8 intros + «جهّز تعريفك» client-side helper) + cross-link with `/guide/english-for-job-interviews` | DONE |
| P6 | Internal links (spec D), hub final (all 16 cards + filter), sitemap + llms.txt/llms-full.txt section, full self-check (banned strings, no Person, word-count table, cross-page duplicate check), local preview at mobile width (3 templates + hub + self-intro) | DONE |
| P7 | Merge to main, push, verify Cloudflare deploy serves new content (content check, not HTTP status), IndexNow for the URL list in spec, final report data (live URLs, word counts, commits, IndexNow code) | DONE |

### P1 detail (sets the pattern for P2–P4)
- Discover how guide pages build: content front-matter, `{{…}}` blocks, JSON-LD (Article publisher Organization, BreadcrumbList, FAQPage), `.md` alternates, sitemap generator, llms files, track-inline (analytics), CTA box, `/work-english/*` and `/articles/*` systems. Find the facts file (`FLUENTIA-SOURCE-OF-TRUTH.md`, repo or ~/Downloads).
- Decide how `/emails` and `/emails/<slug>` are produced (likely extend build-guide to a `content/emails/` dir or nested slugs). Add routing classification. Build: copy-button block (accessible label, «تم النسخ», iOS Safari-safe, fires `email_template_copy` {slug, variant} via existing tracker; `cta_click` with source page), collapsible Arabic translation (open on first template only), English cards `dir="ltr" lang="en"`, phrases table, mistakes, FAQ, «نماذج قريبة», CTA box per spec. Hub `/emails` with CollectionPage + ItemList and a no-JS-safe filter.
- Write `leave-request` fully as the reference page. Document in this file the exact content format/conventions so P2–P4 can just write content files.

## Conventions for content files (written by P1; P2–P4 only add content files, no code changes needed)

**How it is built.** Email pages ride the guide pipeline: `scripts/build-guide.mjs` (last-but-few step of `npm run build`) reads `content/emails/*.md` after `content/guide/*.md`, and email-specific rendering lives in `scripts/guide/emails.mjs` (`:::email` card, hub slot, CTA box, CSS, copy/filter/track script). From each file it emits `dist/emails/<slug>.html`, `dist/emails/<slug>.md`, a sitemap entry (`sitemap-pages.xml`), a line in `llms.txt` under «Free English work-email templates (Arabic)», and the full text in `llms-full.txt`. No routing change is needed: `/emails*` is not in the React router; Cloudflare serves `dist/emails.html` at `/emails` and `dist/emails/<slug>.html` at `/emails/<slug>`. JSON-LD per template page = Article (author/publisher = Organization, no Person) + BreadcrumbList (الرئيسية › نماذج إيميلات العمل › page) + FAQPage; hub = CollectionPage + ItemList + BreadcrumbList + FAQPage.

**File:** `content/emails/<slug>.md`, slug = one of the 16 in the spec table (list `EMAIL_PLAN` in `scripts/guide/emails.mjs`; the build fails on any other slug). The reference page to copy is `content/emails/leave-request.md`; the hub is `content/emails/index.md` (do not add cards by hand, see below).

**Front matter** (same parser as guide pages: `key: value`, one line each, no quotes needed):
```
slug: sick-leave                # = file name, must be in EMAIL_PLAN
order: 902                      # 901 + position in the spec table (leave-request=901 … formal-company-email=916); sets card order in the hub
group: leave                    # leave | apology | thanks | jobs | followup | resignation  (hub section; see mapping below)
title: ...                      # <title> WITHOUT suffix; build appends « | أكاديمية طلاقة». Keep ≤ 60 chars before the suffix
description: ...                # 110–170 chars (build warns outside), contains the target query naturally
h1: ...                         # Arabic, matches the spec's main query, e.g. «ايميل طلب إجازة مرضية بالإنجليزي: 4 نماذج جاهزة مع الترجمة»
crumb: ...                      # short name: breadcrumb + hub card title + llms line («ايميل طلب إجازة مرضية»)
summary: ...                    # one line (≤ 140): hub card text + llms line
datePublished: 2026-12-19
dateModified: 2026-12-19
related: apology-absence, leave-request, resignation, english-work-emails   # 3–4 template slugs + english-work-emails. Planned-but-unwritten template slugs are silently skipped, so list the intended ones now; unknown slugs fail the build
cta: home
lang: ar
```
Group mapping: leave = leave-request, sick-leave · apology = apology-late, apology-absence, apology-late-reply, decline-job-offer · thanks = thank-you-manager, thank-you-employee, reply-thank-you · jobs = job-application, reply-interview-invitation, accept-job-offer · followup = follow-up, meeting-request, formal-company-email · resignation = resignation. (Decided in P1 from the spec's hub groups; keep it.)

**Body, in this order** (headings are `##`; the first paragraph is the quick answer and must be a plain paragraph; the page needs ≥ 700 words in total; `node scripts/emails-report.mjs` is the judge):
1. Lead paragraph (2–3 sentences, the «quick answer»): what a good email of this type contains; name «أكاديمية طلاقة (Fluentia Academy)» once.
2. `## كيف تستخدم هذه النماذج؟` (short; brackets rule; Saudi HR-system note if relevant, no law numbers).
3. `## النماذج الجاهزة` followed by 3–5 template blocks (syntax below), one per variant in the spec table.
4. `## عبارات مفيدة …` table, 8–12 rows, 3 columns exactly: `| English | المعنى | النبرة |` (النبرة = رسمي / ودي / ودي ومهذب …). The heading must contain «عبارات» (the report script finds it by that word).
5. `## أخطاء شائعة …` table, 4–6 rows, 3 columns: `| الخطأ | الصواب | السبب |`. Heading must contain «أخطاء».
6. `## ملاحظات على بيئة العمل السعودية` (bullets, general and factual; «حسب سياسة جهتك ونظام العمل»; no labour-law numbers; skip if truly not relevant).
7. `## أسئلة شائعة` with exactly 3 `### question` items, each followed by 1–2 plain paragraphs. This section feeds FAQPage JSON-LD verbatim (must be the LAST h2).
Do NOT write the CTA box, «نماذج قريبة» list, breadcrumb, TOC or date by hand: the template adds them (CTA = «تقدر تنسخ الإيميل…» with اختبر مستواك مجاناً → /level-test, دورة طلاقة أونلاين → /english-course-online, text link /business; `?src=emails-<slug>` is added).

**Template block syntax** (3–5 per page; the build fails outside 3–5). Blocks are numbered automatically («نموذج N: title»), the first translation is open by default, the others collapsed:
```
:::email
title: طلب إجازة سنوية لعدة أيام            # Arabic, becomes «نموذج 1: …» and the button's aria-label
use: متى تستخدم هذا النموذج … (one sentence)   # shown as «متى تستخدم هذا النموذج: …»
subject: Annual leave request: [start date] to [end date]   # English subject line, copied with the email
--- en
Dear [Manager's name],

(English body: blank line = new paragraph; sign-off + [Your name] at the end. Placeholders in [brackets].)
--- ar
الموضوع: … (Arabic translation, starts with the translated subject line; blank line = new paragraph)
:::
```
Rules: header lines are only `title:`, `use:`, `subject:` (single line each) and must come before `--- en`; the two separators are exactly `--- en` and `--- ar`; the block ends with a line that is exactly `:::`. Copy button text = `Subject: <subject>` + blank line + the English body (built by the page script; button is hidden until JS runs; aria-label «نسخ الإيميل: <title>»; feedback «تم النسخ»; fires `email_template_copy` {slug, variant} and `cta_click` through `window.flTrack`). English card is `dir="ltr" lang="en"`, translation is `dir="rtl" lang="ar"`.

**Markdown subset** inside prose: `##`/`###`, paragraphs, `-` lists, tables, `**bold**`, `[text](/path)`, `> callout`, `{{token}}` only on its own line. Prices tokens exist but do not mention prices on these pages. Banned strings (spec + build gates): شامل الرسوم، تجربة مجانية، معتمد/اعتماد claims, ضمان, Telegram/تيليجرام, مؤسس, 208/260/312, 500 ريال, Person schema, VAT/tax words, internal prices (750/1,500/2,000/3,000 SAR). Use «الطريقة المطلوبة», never «المعتمدة». The build itself fails on the FORBIDDEN/RETIRED regexes in `build-guide.mjs` (it scans `:::email` lines too).

**Hub:** `content/emails/index.md` already has `{{email_hub}}`: it renders the filter box (hidden until JS; without JS it is a plain grouped list) and one card per EXISTING template page in the six groups, ordered by `order`. P2–P4 add nothing to it; the cards, ItemList JSON-LD, llms.txt line, llms-full section and sitemap entry appear automatically when a template file exists. P6 should only review the hub copy and add the direct link for the 6 most relevant templates to `/guide/english-work-emails`.

**Verification commands** (run in the worktree after `npm run build`):
- `node scripts/emails-report.mjs --built` → per-page table (total words, English-email words, Arabic words, #templates, phrase rows, mistakes rows, FAQ count, PASS/FAIL), cross-page duplicate lines/paragraphs/email openings (hard fail) and shared table rows (warning), banned strings, and for the built HTML: templates present without JS, JSON-LD types, no Person, canonical. Exit code 1 = something to fix. Without `--built` it only reads the content files (fast, no build needed).
- Word count rule: `total` ≥ 700 counts every word of the page body (English emails + Arabic translations + tables + FAQ); templates of different pages must differ in substance (different situation, structure and wording), not just synonyms: the script catches only verbatim reuse, so also read the openings.
- `grep -nE "شامل الرسوم|تجربة مجانية|معتمد|ضمان|Telegram|تيليجرام|مؤسس|208|260|312|500 ريال" content/emails/*.md` must print nothing.

## Phase log
_(each phase appends: what was done, files changed, commit hash, blockers)_

### P1 — DONE (commit d678aba, pushed to feat/email-library)
- Built the email pipeline INSIDE `scripts/build-guide.mjs` (no new build step; `npm run build` passes): loads `content/emails/*.md`, kinds `email`/`emailhub`, `:::email` block parser, `{{email_hub}}` slot, Article/BreadcrumbList/FAQPage (templates) and CollectionPage+ItemList (hub) JSON-LD, `.md` mirrors, sitemap (+ `sitemap-pages.xml`), llms.txt section «Free English work-email templates (Arabic)» and the same heading inside llms-full.txt, email CTA box (`.cbx`), «نماذج قريبة» heading, no Person node.
- New `scripts/guide/emails.mjs` (card HTML/MD, hub, CSS, inline script: copy button iOS-safe via execCommand then clipboard API, «تم النسخ», no-JS-safe filter, `email_template_copy` + `cta_click` through `window.flTrack`, which the page includes from track-inline.mjs).
- New `scripts/emails-report.mjs` (word counts, structure counts, duplicate lines/openings across pages, banned strings, `--built` checks).
- Content: `content/emails/index.md` (hub, 3 FAQ) and `content/emails/leave-request.md` (5 templates, 1,926 words total, 11 phrases, 6 mistakes, 3 FAQ).
- Verified on the build: `/emails` and `/emails/leave-request` HTML contain all templates/translations without JS (5/5 cards, first `<details>` open), types = Article+BreadcrumbList+FAQPage / CollectionPage+ItemList+BreadcrumbList+FAQPage, no Person, canonical self-referencing, title ends « | أكاديمية طلاقة». Not yet done (P6): visual check at mobile width and a real click test of the copy button in a browser; internal-link blocks (spec D).
- No routing change was needed (`/emails*` is not in the React router; Cloudflare serves dist/emails.html and dist/emails/<slug>.html extensionless).
- Blockers: none. Notes for later phases: `related:` may name template slugs not written yet (skipped until they exist); P7 IndexNow list is in the spec.

### P2 — DONE (pushed to feat/email-library; commit hash in `git log`)
- Wrote 5 content files only (no code changes), 4 templates each, 10-11 phrase rows, 6 mistakes rows, 3 FAQ, Saudi notes without law numbers: `content/emails/sick-leave.md` (1,700 words total), `apology-late.md` (1,559), `apology-absence.md` (1,652), `apology-late-reply.md` (1,577), `decline-job-offer.md` (1,508). All PASS in `emails-report.mjs --built` (visible words without JS 1.8-2.1k), 0 duplicates, banned-string grep clean, templates 4/4 in HTML, no Person.
- Editor pass done: fixed two mistake-table reasons and a typo. Blockers: none. Note for P3/P4: avoid reusing table rows and closing phrases already used (e.g. «شكراً لصبرك», «Thank you for your patience»).

### P3 — DONE (pushed to feat/email-library; commit hash in `git log`)
- Wrote 5 content files only (no code changes), 4 templates each, 10-11 phrase rows, 6 mistakes rows, 3 FAQ: `thank-you-manager.md` (1,569 words total), `thank-you-employee.md` (1,604), `reply-thank-you.md` (1,165), `resignation.md` (1,739; notice period = «حسب عقدك وسياسة جهتك ونظام العمل», placeholder only, no numbers), `job-application.md` (1,757).
- `npm run build` OK; `emails-report.mjs --built`: all 12 pages PASS, 0 duplicates, templates 4/4 in HTML, no Person; banned-string grep clean. Editor pass done (fixed gendered/odd phrasing, an invented-sounding example name, a dead reference to an unwritten page).
- Blockers: none. P4 note: `related:` for P3 pages points to follow-up/reply-interview-invitation etc. (skipped until written). Avoid reusing closings «Kind regards/Best wishes/With thanks» row texts and phrases like «Thank you for your time and consideration» (used in job-application).

### P4 — DONE (commit hash in `git log`, pushed to feat/email-library)
- Wrote 5 content files (no code changes), 4 templates each, 11 phrase rows, 6 mistakes rows, 3 FAQ: `reply-interview-invitation.md` (1,456 words total), `accept-job-offer.md` (1,463), `follow-up.md` (1,467), `meeting-request.md` (1,460), `formal-company-email.md` (1,612). Changed `related:` in `apology-late-reply.md` (reply-thank-you replaced by formal-company-email so every page has an inbound link).
- `npm run build` OK; `emails-report.mjs --built`: all 16 pages (+hub) PASS, 0 duplicates, 0 table warnings, templates 4/4 in HTML, no Person; banned-string grep clean; every `/emails/<slug>` link in all built pages resolves to a real dist page (all 16 template pages now have «نماذج قريبة» with 3 template links + guide; earlier pages' skipped slugs appear automatically).
- follow-up «after interview» is post-interview thanks/next-step; reply-interview-invitation is pre-interview (accept / reschedule / online details / format question). Editor pass done (fixed an overlapping opening vs decline-job-offer, awkward reasons, a banned-substring hit «مؤسسياً»).
- Blockers: none. Still for P6: mobile visual check, copy-button click test.

### P5 — DONE (commit hash in `git log`, pushed to feat/email-library)
- New `content/guide/self-introduction-interview.md` (guide section `learn`, order 59, `cta: intro`): H1 from the spec, 60–90 s structure table, timing tips, 8 intros (fresh graduate, civil engineer, accountant, nurse, sales/customer service, HR, IT support, admin assistant; 153–167 English words each, about 70–77 s at 130 wpm; Arabic translation in a collapsible under each card), «جهّز تعريفك» helper, phrases table, 6-row mistakes table, links to /emails/reply-interview-invitation, /emails/job-application, /emails/follow-up and the interviews guide, 5 FAQ. 3,777 visible words without JS.
- Code: `scripts/guide/emails.mjs` got an `:::intro` block variant (no subject line, «نسخ التعريف»), `{{intro_helper}}` slot (form hidden until JS, `<noscript>` note, 2.4 kB inline JS, no fetch/storage, brackets for what the user must add), `introCtaHtml`, `introCss`. `scripts/build-guide.mjs`: `:::intro` parsing, `hasCards()` so guide pages with cards get the card CSS + copy script + tracker, `cta: intro`. The copy script now derives slug for /guide/ paths too and copies body only when there is no subject.
- Cross-link: one sentence + link added in «السؤال 1» of `content/guide/english-for-job-interviews.md` (title/H1 untouched); the new page links back in two places.
- Built: 8 cards + 8 translations in static HTML, JSON-LD = Article + BreadcrumbList + FAQPage (Organization publisher), no Person, canonical ok; page in sitemap-guide.xml, llms.txt, llms-full.txt and has a `.md` mirror; banned-string grep clean; `emails-report.mjs --built` still OK for all 16 + hub; helper logic tested in node with a DOM stub (grad and experienced variants, duplicate-strength error).
- Blockers: none. P6 still needs a real-browser check (mobile width, copy button, helper form `.btn` button styling).

### P6 — DONE (commit hash in `git log`, pushed to feat/email-library)
- Internal links: `content/guide/english-work-emails.md` got «مكتبة نماذج الإيميلات» block (link to /emails + formal-company-email, meeting-request, follow-up, apology-late-reply, leave-request, thank-you-manager); one contextual link to /emails each in `content/guide/english-for-employees.md`, `english-course-online.md`, `adults.md`, and `/work-english` (React hub `src/pages/work/WorkEnglishHub.jsx`, plain `<a href="/emails">` because /emails is not a router route, in the guides list). Footer has no «روابط مفيدة» list, so nothing added. No titles/H1/nav/pricing touched.
- Hub verified: 16 cards in the 6 groups, links to /guide/english-work-emails and /articles/ايميل-رسمي-بالانجليزي; filter works (16 -> 1 for «استقالة», 0 for nonsense, back to 16); without JS: all 16 cards, search box hidden.
- Sitemap (all 18 URLs) and llms.txt/llms-full.txt «Free English work-email templates (Arabic)» verified; llms-full has all 18.
- Self-check: build OK; banned-string grep clean (content + diff); no Person in any built new page; `emails-report.mjs --built` 0 duplicates, all PASS; internal links of the 18 pages all resolve to dist files.
- Word counts (content words / visible words without JS): accept-job-offer 1463/1865, apology-absence 1652/2050, apology-late-reply 1577/1974, apology-late 1559/1955, decline-job-offer 1508/1911, follow-up 1467/1854, formal-company-email 1596/1983, job-application 1757/2157, leave-request 1926/2329, meeting-request 1460/1850, reply-interview-invitation 1456/1856, reply-thank-you 1165/1560, resignation 1739/2132, sick-leave 1700/2097, thank-you-employee 1604/2002, thank-you-manager 1569/1963, hub 270/929 (hub is not a template page), self-introduction-interview 3777 visible.
- Visual QA (headless Chromium via playwright from the LMS node_modules, static server mimicking Cloudflare extensionless routing, dist served on :4311): 390px on hub + resignation + follow-up + sick-leave + self-intro; 1280px on hub + resignation + self-intro. All RTL ar, English cards LTR, no horizontal overflow, CTA box present, copy button copies «Subject: ...» + body (self-intro copies body only) and the status shows «تم النسخ», translation `<details>` toggle open, helper «جهّز تعريفك» gives sensible drafts for experienced and graduate variants, 0 console errors. No fixes were needed. Screenshots in `/private/tmp/claude-501/s/402605614913/scratchpad/qa/`.
- Blockers: none. Minor note: the helper result card label is the English «Your draft» (inside an LTR card, by design).

### P7 — DONE (merged to main by fast-forward a9eedbc..0bca900, no force)
- origin/main had not moved past a9eedbc, so no rebase. `npm run build` passed before the push. Pushed `feat/email-library:main` at 0bca900; Cloudflare Pages served the new content after ~1 min (3rd poll).
- Production content check (not HTTP status): /emails (CollectionPage+ItemList), /emails/leave-request, /resignation, /follow-up, /guide/self-introduction-interview contain their H1 text, «نسخ الإيميل» (self-intro: «نسخ التعريف») and Article + FAQPage JSON-LD; /guide/english-work-emails has the «مكتبة نماذج الإيميلات» block linking /emails/formal-company-email; /guide/english-for-job-interviews links the self-intro page; all 16 /emails/<slug> return 200 and 5 copy-button labels each (6 on leave-request); / and /guide/english-for-job-interviews render normally (title/H1, #root present).
- sitemap.xml (index) -> sitemap-pages.xml has 17 /emails URLs (hub + 16), sitemap-guide.xml has self-introduction-interview; llms.txt lists 17 /emails URLs.
- IndexNow: 24 URLs (hub, 16 templates, self-intro, english-work-emails, english-for-job-interviews, english-for-employees, english-course-online, adults, work-english) -> HTTP 200. Key file serves 200.
- Commits P1-P7: P0 9757ba0, P1 d678aba (+log c1f8bda), P2 6777b86, P3 7b85245, P4 9203e48, P5 a26b4d7, P6 0bca900, P7 handoff commit (this one).

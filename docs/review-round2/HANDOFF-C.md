# Round 2 · Session C (content pages + free tools): HANDOFF

**Spec (source of truth, read in full first):** `docs/review-round2/C-SPEC.md` (copy of `~/Downloads/fluentia-r2-C-content-tools.md`).
Started 2026-12-22. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.

## Where to work
- Private worktree `~/projects/fluentia-site-C`, branch `round2-C` (cut from origin/main 39af361). `node_modules` is a private copy. There is no `.env.local`: only the partner form needs it, and this session does not touch that form. Never work in `~/projects/fluentia-site` (shared).
- **Sessions B (sales pages) and D (LMS, level names) push to the same `main` at the same time.** `git fetch origin && git rebase origin/main` right before every push. On a conflict keep BOTH sides' work.
- Session A's shared files are off-limits for rewrites: `src/inner-light/*`, `scripts/guide/packages-html.mjs`, `scripts/guide/light-*.mjs`. A truly needed new shared component goes in a NEW file. In `scripts/build-guide.mjs` and other shared build files make only small, local hooks, because B edits near there too.

## Read before touching code
`CLAUDE.md`, `README.md` (routing), **`docs/review-round2/SYSTEM.md` (all of it)**, the "Rules for every phase" of `docs/review-round2/HANDOFF-A.md`, `docs/review-round2/A-REPORT.md` section 8, and `docs/inner-light/HANDOFF.md` (how to preview static pages and React pages without a build).

## Rules for every phase
- **Never run `vite build` / `npm run build` locally.** The Vite DEV server and single node scripts are fine. The build on Cloudflare is the real check: it runs `check-*.mjs` gates, and a new route FAILS the build until it is classified in `scripts/cloudflare-routing.mjs`.
- **Ship path:** commit → `git push origin round2-C` → wait for the preview deployment with YOUR sha (`npx wrangler pages deployment list --project-name fluentia-site`; alias `https://round2-c.fluentia-site.pages.dev`; this Mac reaches pages.dev only through `tools/inner-light/pages-dev-route.mjs` or `curl --connect-to ::104.21.32.1:443`) → test and screenshot there → fetch + rebase → `git push origin HEAD:main` (fast-forward, NEVER force; if a rebased branch must be re-pushed use `--force-with-lease` on `round2-C` only) → confirm production serves the new CONTENT and `#root` renders. HTTP 200 proves nothing.
- **Never `git add -A` / `.` / `-u`**: this overrides the spec; the repo's CLAUDE.md forbids it. Stage precise paths. Message `Round 2 C: <what> (<IDs>)`, ending with any attribution line your own instructions give.
- **Don't delete content.** URLs, titles, meta, canonicals, JSON-LD, H1/H2/H3 text, FAQ wording, body text, internal links, `?src=`, checkout URLs, pixels, sitemap and llms.txt all stay. Existing anchors (`#sN`, `#tN`, `#g-N`, `#phrases`, …) keep working. Text that sits behind a tab, accordion or filter must still be in the served HTML and readable with JS off.
- Flat solid colours only: no gradients, glows, blurs, blobs or gradient buttons. No generic "AI" look (no eyebrow over everything, no icon-in-a-tinted-square grids, no decorative numbers). References: Stripe, Linear, Apple, Notion for teams, GOV.UK.
- Copy: no accreditation, guarantees, free trial class, volume discounts, refund wording, start dates, payment fees, Telegram, WhatsApp links, «VIP»; never 208/260/312. Always «د. علي», never «علي» alone. «مرشدين أكاديميين» for practice sessions. Brand in Arabic = طلاقة. Natural Saudi Arabic, gender-neutral where the reader's gender is unknown, Western numerals. Packages at most once per page, only through the shared component.
- RTL: logical properties (inline-start is the RIGHT); isolate Latin runs with `<bdi>`/`dir`. iPhone Safari first: 390 px, 44 px targets, inputs ≥ 16 px (no zoom), safe areas, no regex lookbehind, `prefers-reduced-motion`. No horizontal scroll. Contrast ≥ 4.5:1. Overlays use `src/lib/scrollLock.js`.
- **Many visitors arrive inside the TikTok / Instagram in-app browser**, where `window.print()`, blob downloads and sometimes the clipboard silently do nothing. A feature must never fail silently: use a real same-origin file URL where possible, detect failure, and offer the visible next step.
- localStorage always in try/catch. User-typed values go to the page through `textContent`/`value`, never `innerHTML`, and are never sent to analytics or to any server.
- **SEE your work:** screenshot 1440 and 390, open the PNGs, criticise honestly, fix, at least 2 rounds. Test in Chromium AND WebKit. QA browsers must BLOCK analytics hosts (`BLOCK` in `tools/inner-light/lib.mjs`). Never submit real leads, forms or payments. Screenshots stay out of git: `~/worktrees/_r2-c-shots/`.
- SEO check of every touched URL before shipping: `tools/inner-light/parity.mjs` against a production baseline (P1 takes a fresh one into `docs/review-round2/baseline-c/`, before any change). Intended differences are listed in this file, with the reason.
- **Keep commands fast, without checking less.** Run every check you normally would, the slow ones too. Split slow ones (page sweeps, the 11 PDFs, the two engines, the two widths) into independent parts and run those at the same time in one tool call, at most 3 browsers together. A measuring script you write should finish in about a minute unless a longer run is needed for a reliable answer. Never at the cost of overloading this Mac (it is short on disk and swap: check `df -h /System/Volumes/Data` before browser runs, want > 5 GB), the project, or the reliability of results.
- Before deleting anything you didn't create, look at what is in it. If it holds anything beyond what the task mentions, leave it and report it.
- No other heavy work next to a sweep (no parallel dev servers, installs or renders); kill your dev servers and browsers when done. Complex shell goes into a script file. Don't launch subagents that build.
- At the end update this file: phase DONE, what was done, files, commits, blockers, decisions, what later phases need. Commit and push that too.

## Decisions already made
- **N11 (tracking) is referenced by the spec but not defined in it, nor in the A or B specs.** We take it as "GA4 + TikTok custom events through the site's existing helpers": `track()` / `trackClick()` in `src/lib/track.js` for React pages, `window.flTrack` (`scripts/guide/track-inline.mjs`) for static pages. snake_case names. Keep every existing event (`email_template_copy`, `work_glossary_print`, `trial_click`, …) firing. List every new event in the table "Events" below. If main gains an N11 convention from B or D, follow it.
- Spec wording wins for button labels and headings it gives in «».

- **Employee SEO session (since 2026-12-22 04:26, branch `feat/employee-seo`, spec `~/Downloads/FLUENTIA-EMPLOYEE-SEO-GEO.md`) changes these on purpose; never revert them or report them as parity regressions:** title, H1, description and new sections/FAQ on `/guide/english-for-job-interviews`, `/articles/سيرة-ذاتية-بالانجليزي`, `/guide/english-meetings-calls`, `/guide/english-work-emails`; new pages `/emails/email-to-manager` (17th) and `/en/business`; one FAQ entry and the logo disclaimer on `/business`; a related-links block on the employee pages, `/work-english` and `/emails` included. We told them: on the interview guide we do layout/navigation fixes only, on the CV article only one link or side card to `/tools/cv`, and `/tools/cv` targets TOOL intent so the article keeps the head term. Keep hunks small in those files. Their status: `docs/employee-seo/HANDOFF.md`.
- The site-chat session added the floating «راسلنا» launcher: don't change it, but make sure our sticky bars and buttons still work next to it.
- **Disk:** it fell to 265 MB once during P5. Check `df` before each browser run, use at most 2 browsers, and stop the run if it drops under 1.5 GB.

## Phases
| # | Phase | Status |
|---|---|---|
| P1 | **N9a:** baseline, then the email tool on the 16 template pages | DONE (2026-12-22) |
| P2 | **N9b:** `/emails` index (hero, search + filters) and a full N9 check in both engines | DONE (2026-12-22) |
| P3 | **N12a:** 11 pre-built branded PDFs, reliable download, print stylesheet | DONE (2026-12-22) |
| P4 | **N12b-pages:** field pages: hero, sticky section bar, term search + category chips | DONE |
| P5 | **N12b + N12c:** `/work-english` index: sectors, hero, order | DONE (2026-12-22) |
| P6 | **N15-interview** + kit check on every other long guide / article | DONE (2026-12-22) |
| P7 | **N14a:** `/tools/cv` builder: form, helpers, templates, live preview, storage | DONE (2026-12-22) |
| P8 | **N14b:** CV PDF + text output, funnel, SEO, links from `/tools` and the CV article, tracking | DONE |
| P9 | **QA on production** (spec "QA") + fixes + `C-REPORT.md` | DONE (2026-12-22) |

### P1 detail (N9, template pages)
- Files: `scripts/guide/emails.mjs` (cards, CSS, inline script), `content/emails/*.md` (16 pages, 4 to 5 templates each; 370 distinct placeholders across EN and AR). `/guide/self-introduction-interview` reuses `.em-card` and the copy script: it must keep working unchanged.
- One template open at a time, chosen from a switcher of situations. All templates stay in the served HTML; with JS off every template shows. `#tN` links open the right template.
- **Fill panel: "same thing, one field".** `[Your name]`/`[your name]`, `[date]`, `[Manager's name]` and so on are typed once and reused in every template and page. Watch for the traps: `[Name]` (recipient) is not `[Your name]`; `[date]` can mean different dates inside one email; `[a / b / c]` is a choice (offer a select plus free text); some brackets are whole sentences to write. Show the fields of the open template first, not 30 inputs at once. Arabic labels, English input. The Arabic translation has its own bracket names: map a value into it only where that is certain, otherwise leave the Arabic placeholder.
- Unfilled placeholders are highlighted in the preview (not by colour alone). Copy with placeholders still empty works, but says how many are left. A «مسح بياناتي» control clears stored values.
- Buttons: «نسخ الإيميل», «نسخ الموضوع», «فتح في البريد» (mailto, `encodeURIComponent`, CRLF line breaks; check long bodies), each with visible confirmation.
- «عبارات مفيدة» and «أخطاء شائعة» → compact cards or accordions. Section nav (N15 kit): النماذج · العبارات · الأخطاء · ملاحظات العمل السعودي · أسئلة شائعة (only the ones the page has).
- Hero per N13 with «انتقل للنماذج الجاهزة».
### P2 detail
- Index: hero per N13, searchable grid with filter chips by situation, no hidden cards without JS, a useful empty state, counts. Search should tolerate Arabic spelling variants (أ/ا, ة/ه, ى/ي, إيميل/ايميل). Filter state in the URL hash or query only if it creates no indexable duplicates.
### P3 detail
- Extend the pattern of `brochures/build.mjs` (Playwright from another checkout, fonts embedded, vector logo). A script such as `scripts/work-pdf/build.mjs` reads `src/content/work-english/*.js`, so PDFs can be rebuilt when content changes. Output `public/work-english/pdf/fluentia-<field>-terms.pdf` or similar (spec example `fluentia-medical-terms.pdf`); check it does not collide with the `/work-english/*` routing and is served as `application/pdf`.
- Correct Arabic shaping and RTL, **selectable text that extracts in the right order** (check with `pdftotext`), sensible page breaks, header/footer with the site address, small files. LOOK at rendered pages of all 11.
- Button: real `<a href download>` with «جاري التحميل» / «تم» feedback that is true, not a timer guess, and a visible fallback link. The existing label «طباعة القائمة أو حفظها PDF» and the FAQ answers that mention printing must stay true. Print stylesheet reviewed too (print to PDF in Chromium, look at it).
- Keep `work_glossary_print` for print; add a download event.
### P4 detail
- `src/pages/work/WorkEnglishPage.jsx`, `work.css`. Hero per N13. Bar: المصطلحات · الجمل الجاهزة · الأخطاء الشائعة · نموذج وحدة · أسئلة. The page's groups are already real work situations: use them as the filter chips, with short labels per field. Search matches English and Arabic (with spelling tolerance). `#g-N` anchors keep working even when a filter is active. The dialogue section stays.
### P5 detail
- `src/pages/work/WorkEnglishHub.jsx`. Every card visible, no dropdowns. Sectors: القطاع الصحي (medical, nursing, pharmacy, medical-lab); المال والأعمال (accounting, banking, …); الهندسة والتقنية (engineering, it); place marketing, hr and legal in the sectors where a Saudi professional would look for them. All sector chips visible in the first screen at 390 too.
- Order: hero → sectors + cards → how to use the lists → sample unit → FAQ → CTA; the two guide-link lists stay (place them sensibly). The secondary «اطبع قائمة PDF» must lead to something that works (e.g. the 11 PDFs from P3).
### P6 detail
- `content/guide/english-for-job-interviews.md` was already tuned by A (topic cards, hero, phone bar). Verify each N15-interview bullet on production at 390 and 1440 in both engines and fix what is not truly good: the H1 must not be cut under the header.
- Then check every other long guide and `/articles/*` page: the kit renders, anchors land right, nothing overflows, no broken component. Fix page-specific problems, and hand-tune the worst walls of text using SYSTEM.md (bold, lists, tables, «باختصار» written by hand, restating only what the section says). B owns the sales guides: check B's spec `~/Downloads/fluentia-r2-B-sales-pages.md` and skip the pages it lists.
### P7 / P8 detail
- Follow how `/tools/*` works today: `content/guide/tools-*.md`, `scripts/guide/tools-slots.mjs`, `src/score-tools/client.js`, routing in `scripts/cloudflare-routing.mjs`, `scripts/build-sitemaps.mjs`, llms files.
- Steps in the spec's order. Arabic labels and hints, English output. Verb bank and phrases come from the CV article (`سيرة-ذاتية-بالانجليزي` in `src/content/articles.js` / `articleUpgrades.js`) plus carefully correct English additions; summary starters for all 11 work-english fields. A visitor can add several jobs, reorder and delete. Warn when Arabic letters are typed in an English field. Do not ask for photo, ID number, religion or marital status.
- 2 to 3 flat templates; ATS = single column, no tables or graphics. Live preview on desktop; on phones a clear switch between form and preview.
- PDF: made in the browser, loaded only when needed, embedded font, real selectable text in reading order (check with `pdftotext`), automatic page breaks, no dangling headings. Works in WebKit. In an in-app browser, where a blob download fails, offer sharing the file or a clear "open in Safari" step, and "copy as text" always works.
- CTA after download is soft, never a gate. **Check that «التدريب الفردي يشمل تصحيح كتابي» is true against the package data (`src/content/packagesSection.js`) before printing it**; if it is not exactly true, say what is.
- SEO: H1 on «سيرة ذاتية بالانجليزي» without cannibalising the article (tool intent vs article intent; keep the article's own title and H1), FAQ, WebApplication schema, sitemap, llms.txt, card on `/tools`, prominent link from the CV article(s).
### P9 detail
- Do the spec's QA list on PRODUCTION, end to end, as an independent check that doesn't trust the phase logs. Run parity over all sitemap URLs. Write `docs/review-round2/C-REPORT.md` in English: table N9, N12, N12b, N12c, N15-interview, N14 with status and live link, partial or blocked items with the reason, what was not verified (a real iPhone), and what needs Ali. Add a short Arabic summary at the end.

## Events
| Event | Where | Params | New? |
|---|---|---|---|
| `work_pdf_download` | PDF button on `/work-english/<slug>`, only after the file is verified (200, `application/pdf`, `%PDF-`) | field, page_path | new |
| `work_glossary_print` | same button, on every click (it used to fire with `window.print()`) | field | kept |
| `email_template_copy` | «نسخ الإيميل» on `/emails/<slug>` (and the intro guide) | slug, variant | kept |
| `email_subject_copy` | «نسخ الموضوع» | slug, variant | new |
| `email_mailto_open` | «فتح في البريد» | slug, variant | new |
| `email_template_switch` | situation switcher | slug, variant, page_path | new |
| `email_fill_start` | first typed value per page view | slug, variant, page_path | new |
| `email_data_clear` | «مسح بياناتي» | slug, variant, page_path | new |
| `email_search` | first search on `/emails`, once per page view | page_path only | new |
| `email_filter` | situation chip on `/emails` | group, page_path | new |

| `work_term_filter` | category chip on `/work-english/<slug>` | field, group (`g-N` or `all`), page_path | new |
| `work_term_search` | first term search on a field page, once per page view | field, page_path | new |
| `work_sector_jump` | sector tile on `/work-english` | sector (`health`, `business`, `tech`, `admin`), page_path | new |
| `cv_start` / `cv_step` | `/tools/cv`: first typed value / each step opened | step | new (GA4 only) |
| `cv_preview`, `cv_finish` | preview opened; «شوف سيرتك» | none | new (GA4 only) |
| `cv_sample`, `cv_clear` | «عبّي بمثال», confirmed «امسح كل شيء» | none | new (GA4 only) |
| `cv_template` | template picked | template | new (GA4 only) |
| `cv_helper_insert` | a writing helper used | type (`summary`/`bullet`/`verb`/`skill`), field or work | new (GA4 only) |
| `cv_pdf_download` | a PDF handed to the browser (also «نزّله مرة ثانية» / «جرّب التنزيل») | template, pages | new (GA4 only) |
| `cv_pdf_inapp` | PDF made inside an app browser (no automatic download) | template | new (GA4 only) |
| `cv_pdf_share` | share sheet completed | template | new (GA4 only) |
| `cv_text_copy` | «انسخ كنص» | result (`copied`/`manual`) | new (GA4 only) |
| `cv_cta_click` | the offer shown after download/copy | target (`private`/`level_test`) | new (GA4 only) |

The CV article button carries `data-cta="article_cv_tool"`.

`work_pdf_download` and `work_glossary_print` now also fire from the 11 PDF links on `/work-english`.

No event carries a typed value (checked in both engines).

## Intended SEO differences
| URL | What | Why |
|---|---|---|
| 16 × `/emails/<slug>` | Added: hero links «انتقل للنماذج الجاهزة» / «العبارات المفيدة», `#tN` switcher links, short contents-list labels (طريقة الاستخدام · النماذج · العبارات · الأخطاء · ملاحظات العمل السعودي). Nothing removed; H1/H2/H3 and «التالي» wording unchanged | N9 hero, switcher, N15 nav |
| `/emails` | Added: hero actions, facts strip, a decorative sample email (aria-hidden), situation chips (`#eg-*`, `#s1`), `#tN` deep links inside the cards. The two intro paragraphs after the lead now follow the grid. Gone: the «باختصار» label (the answer paragraph itself stays, now the hero intro) and the old empty-search sentence «لا يوجد نموذج بهذا الاسم. جرّب كلمة أخرى.» (replaced by a fuller empty state). H1/H2/H3, anchors, related pages and FAQ unchanged | N9 index, N13 hero |
| `/elite` | parity `--expect-light` reports dark theme-color | expected: `/elite` stays dark, not touched |
| `/llms.txt`, `/stories` | differ from baseline-c (`/stories/malak`) | Session B's stories library, shipped between baseline and P1 |
| 11 × `/work-english/<slug>` | «طباعة القائمة أو حفظها PDF» is now a link to the ready PDF; added the line «ملف جاهز بتصميم طلاقة.» and the link «فتح ملف PDF». Nothing removed | N12 |
| 11 × `/work-english/pdf/*.pdf` | new files; `Link: <page>; rel="canonical"` header (`public/_headers`), not in the sitemap | the PDF should not compete with its page |
| 11 × `/work-english/<slug>` (P4) | Gone: the contents list (h2 «في هذه الصفحة», its `#toc-h` anchor) and the «الأقسام (N)» button, replaced by the sticky section bar and the category chips (same `#g-N` links, short labels); the eyebrow «الإنجليزي للعمل» (still in the breadcrumbs). Added: a short hero lead, «باختصار» label, a sample sheet (aria-hidden, data-nosnippet) with the counts, search box texts. The answer and intro paragraphs now sit below the section bar. H1 text unchanged (split visually); H2/H3, FAQ, terms, anchors unchanged | N12 hero, section bar, search and chips |
| `/work-english` (P5) | Added: new lead, facts strip, two hero buttons, four sector tiles, H3 per sector with a short line, H2 «كيف تستخدم القوائم» with three steps, H2 «قوائم مجانية قابلة للطباعة» (the former eyebrow text) with 11 PDF links, navy CTA «الخطوة التالية: معرفة المستوى» (the level-test button moved there from the sample box). Moved: long paragraphs below the cards, guide lists after the final CTA; «التسويق» now sits with «البنوك» and «المحاسبة». H1 text unchanged (split visually); title, meta, canonical, JSON-LD, FAQ unchanged. Parity reports one «text missing»: the two button labels that used to be adjacent; both exist | N12b, N12c |
| 9 pages hand-tuned in P6 (8 guides + `/tools/step-to-ielts`) | Added: hand-written «باختصار» lines, bold phrases, «نصيحة» label (how-long). Paragraphs split into lists/sub-labels (CEFR levels lose the «:» after each level name). Reading time +1 min on some. Words, headings, FAQ, links, anchors unchanged | N15 |
| `/guide/workplace-english-phrases` | The raw `[[quote]] {…json}` text is now a real quote block | was a live bug |
| `/articles/سيرة-ذاتية-بالانجليزي`, related cards pointing at the interview guide | H1, JSON-LD and text differ from baseline-c | employee SEO session, not Round 2 C |
| `/tools/cv` | opened: `noindex` removed, in the sitemap, llms files, `.md` mirror; description, lead and one new FAQ mention PDF and copy. Title and H1 unchanged from P7 | N14 |
| `/tools` | new card «سيرة ذاتية بالانجليزي», ItemList 5 → 6, description/summary/intro name the CV tool, dateModified 2026-12-22 | N14 |
| `/llms.txt` | section heading now «Free tools … English CV builder», new line for `/tools/cv`, hub summary | N14 |
| `/articles/سيرة-ذاتية-بالانجليزي` | one box above the first copyable sample: «تبغى سيرتك ملف PDF بدل النسخ واللصق؟» + button to `/tools/cv`. Nothing else changed (checked against production just before shipping) | N14 |

## Phase log

### P1 (N9a) · DONE 2026-12-22
**Live:** all 16 `/emails/<slug>` pages. One template at a time from a situation switcher; fill panel (Arabic labels, English input) with live preview in the email, subject and, where certain, the Arabic translation; on phones a one-line preview under each field; unfilled blanks marked (colour + dashed outline) and counted; نسخ الإيميل / نسخ الموضوع / فتح في البريد; مسح بياناتي; phrases and mistakes as cards; hero buttons.
**Commits:** `2eb4159` baseline, `3b1609c` tool, `7cabc75` «التالي» wording (main after the P1 push).
**Files:** `scripts/guide/email-fields.mjs` (dictionary + resolver), `scripts/guide/email-page.mjs` (markup, CSS, client script), `scripts/guide/emails.mjs` (card `{tool:true}`, subject copy, mailto, count), `scripts/build-guide.mjs` (small hooks, `emailHero`), `scripts/check-email-fields.mjs`, `docs/review-round2/baseline-c/`.
**Decisions:** only `g.*` values (name, phone, email, company …) are shared across pages and `p.*` within a page; dates, numbers and recipients are stored per template so one date never lands in another. A new bracket in `content/emails/*.md` FAILS the build until it gets a label/mapping: add it to `email-fields.mjs`, check with `node scripts/check-email-fields.mjs` (`--dump` prints the mapping). 42 Arabic brackets stay as written on purpose (long text, choices, uncertain).
**Verified on production:** Chromium + WebKit: fill → preview, value survives template switch / reload / other page, copy and subject read back, `#tN`, every field of all 65 templates drives its blanks, no h-scroll at 390, targets ≥ 44 px, JS off (all templates + translations, no dead controls), localStorage blocked, clear, intro guide unchanged; mailto URL checked in Chromium (longest of all templates 1348 chars); parity 134 URLs.
**Not verified:** real iPhone and keyboard, TikTok/Instagram in-app browser, a mail app actually opening from the mailto, events arriving in GA4/TikTok (hosts blocked in QA).
**Blockers:** none.
**For P2 / later:** `/emails` index was not touched. `emails.mjs` `emailScript` also holds the hub filter. QA against pages.dev in WebKit: route requests through node `fetch` after importing `tools/inner-light/pages-dev-route.mjs`. Local preview without a build: throwaway `dist/` with `dist/assets/inner-light-TEST.css` and a stub `sitemap.xml`, then `node scripts/build-guide.mjs`; delete after.

### P2 (N9b) · DONE 2026-12-22
**Live:** `/emails`: N13 hero (H1, date, intro, «انتقل للنماذج الجاهزة», count strip, a drawn sample email on wide screens), 16 cards grouped by situation, search tolerant of أ/ا, ة/ه, ى/ي, diacritics, «ايميل»/«نموذج» filler and a leading «ال», matching templates listed inside their card as `#tN` links, situation chips with counts, an empty state that offers a way out. Chip state is in the hash only (`#eg-<key>`, via replaceState); the query is never in the URL, stored or sent. Without JS: every card shows, chips are plain anchors, no search box.
**Template pages, second look (fixes):** section headings and «التالي» now share the width of the tool and the phrase/mistake cards (they were narrower on desktop); the translation toggle had no visible control, it now says «إظهار» / «إخفاء»; in the mistake cards the correct sentence now reads stronger than the wrong one; a blank in the phone one-line preview no longer breaks across lines.
**Commits (on main):** `9971fba` index, `9569aae` template fixes, `2407e71` related pages.
**Files:** `scripts/guide/email-hub.mjs` (new), `scripts/build-guide.mjs` (hook for kind `emailhub`), `scripts/guide/emails.mjs` (old filter script removed), `scripts/guide/email-page.mjs`. `emailHubLight` in `light-slots.mjs` is no longer imported (left as it is: A's file).
**Verified:** Chromium + WebKit, all 16 pages / 65 templates at 390: every switcher tab, all fields filled with `& # ? % < " ` and Arabic, copy and subject read back, «تم النسخ» / «تم نسخ الموضوع», mailto URL built in BOTH engines equals the copied text with CRLF (longest 1917 chars with that test input), translation toggle, no h-scroll, no typed value in events; reload / other page / clear / localStorage blocked / JS off. Index: search cases, chips, reload, deep link, JS off (on production in Chromium), screenshots 1440 + 390 in both engines, overflow 0 at 360–1440. Parity 134 URLs on the preview: only `/emails` (table above) and `/llms.txt` (Session B).
**Not verified:** real iPhone and keyboard, in-app browsers, a mail app actually opening, events arriving in GA4/TikTok.
**Blockers:** none.
**For later phases:** the desktop contents-rail links are 37px tall (Session A's shared style, not touched; fine with a mouse).

### P3 (N12a) · DONE 2026-12-22
**Live:** 11 designed A4 PDFs (10–12 pages, 130–155 KB) at `/work-english/pdf/fluentia-<slug>-terms.pdf`: cover with contents, intro, every group, phrases, mistakes, dialogue, closing box. The field-page button downloads the file («جاري التحميل» → «تم تحميل الملف (N كيلوبايت)», only after a real check of the file), with an always-visible «فتح ملف PDF» link; inside in-app browsers it says so and offers open / copy link instead. Printing the web page itself (⌘P) is tidier: FAQ answers print, headings stay with their content.
**The bug (why the old button did nothing in Safari on a Mac):** the click fired and `window.print()` was called. WebKit's `LocalDOMWindow::print()` (safari-7618…7622 source) defers the dialog while the page is loading and, after the first load, drops it silently. Here the first interaction makes `index.html` inject `gtag.js` (and `track()` fires), so a script is loading exactly when print is called. Fixed upstream 2026-11-06 (WebKit `e4c679f466`, bug 136335), not in shipping Safari. This is from reading the source: it could NOT be reproduced under automation, and real Safari was not driven. `src/pages/careers` `PledgeCard.jsx` also calls `window.print()` and may have the same problem (not touched).
**Commits (on main):** `98f39c3` PDFs + button + print CSS, `5e10486` in-app detection after hydration (the prerendered link kept its `download` attribute).
**Files:** `scripts/work-pdf/` (`build.mjs`, `template.mjs`, `pdf.css`, `stamp.mjs`, `stamps.json`, `fonts.py`, `fix-text.mjs`, `fonts/`), `scripts/check-work-pdf.mjs` (now first in the `build` script), `public/work-english/pdf/` (11 files), `public/_headers`, `package.json`, `src/pages/work/PdfDownload.jsx` + `pdf-download.css`, `WorkEnglishPage.jsx`, `work.css`.
**After editing `src/content/work-english/*.js`, `template.mjs` or `pdf.css`:** run `node scripts/work-pdf/build.mjs [slug…]` and commit the PDFs and `stamps.json`, otherwise the site build FAILS on purpose. The fonts are patched copies (no lam-alef ligature glyphs, harakat fix) so copy/search returns correct Arabic; rebuild them only with `fonts.py` (needs fonttools + brotli).
**Verified:** pages of all 11 rendered and looked at, 2 rounds (shaped Arabic, RTL, mixed lines, breaks); text layer with `pdftotext` (all words found except «و» glued to a Latin word); fonts embedded. Production: all 11 return 200 `application/pdf`, byte-identical to the committed files; download in Chromium and WebKit at 1440 and 390 (right name, 133640 bytes, `%PDF-`), in-app user agent path, events in `dataLayer`, `#root` renders. Parity 134 URLs on the preview: the only differences from this phase are in the table above (`/business` is Session B, `/emails` and `/llms.txt` as before).
**Not verified:** real Safari, real iPhone, real TikTok/Instagram browser, events arriving in GA4/TikTok; the PDFs in Preview/Acrobat/Android viewers.
**Blockers:** none.
**For P4:** place `<PdfDownload slug={page.slug} />` (self-contained, own CSS; `label` and `variant` props). **For P5:** link with `pdfHref(slug)` from `PdfDownload.jsx`. The web page's mistake line «debt بنطق…» (Arabic inside an LTR row) reads in the wrong order: pre-existing, worth fixing in P4.

### P4 (N12b-pages) · DONE 2026-12-22
**Live:** all 11 field pages: new hero (H1 in two visual levels, date/read time, short lead, PDF + sample buttons, a sample sheet with the three counts as links), a sticky section bar (المصطلحات · الجمل الجاهزة · الأخطاء الشائعة · الحوار · نموذج وحدة · أسئلة; short labels on phones) that marks the current section, term search (English or Arabic; alef/hamza, ة/ه, ى/ي, diacritics, «ال», hyphens) combined with category chips, empty state, and glossary rows with one left edge for English and one right edge for Arabic. A `#…` address now lands on its section after the page renders; a `#g-N` link clears a filter that hides it; printing prints the full list. The «debt بنطق…» bidi line is fixed.
**Commits:** `af91f10` (hero, section bar, search, chips), `f779327` (the «debt تُنطق…» line reads right to left; sample-sheet terms on one line).
**Files (all in `src/pages/work/`):** new `SectionBar.jsx`, `TermsBrowser.jsx`, `termSearch.js`, `fieldLabels.js` (short chip names, one list per field, in group order: update it when groups change), `field.css`; changed `WorkEnglishPage.jsx`, `work.css` (unused rules removed). Field data and PDFs untouched (`check-work-pdf` green).
**Decisions:** «الحوار» added as a sixth bar item so the dialogue is marked correctly; own section bar instead of the kit's `InPageNav`; filtered items are hidden by CSS on screen only, so the served HTML and print keep everything.
**Verified:** Chromium + WebKit on a local dev server, all 11 pages at 390 and 1440 (1086 checks each, 0 fails: bar landing and marking, every term found by English and Arabic, variants, empty state, chips + search, `#g-N` under a filter, print view, events without typed text). Preview: served HTML of all 11 holds every term and anchor; JS off (all terms, search hidden, links jump); PDF download (Chromium on preview, WebKit on dev server). Parity 134 URLs: only the rows above plus `/business`, `/emails`, `/llms.txt` as before. Screenshots in `~/worktrees/_r2-c-shots/p4/`, several rounds.
**Not verified:** real iPhone/Safari and keyboard, in-app browsers, a physical print, events arriving in GA4/TikTok.
**Blockers:** none.

### P5 (N12b + N12c, `/work-english` index) · DONE 2026-12-22
**Live:** hero («الإنجليزي للعمل» + lead naming all sectors, «اختر مجالك» / «اطبع قائمة PDF») with four sector tiles listing all 11 fields, all in the first screen at 390×750; then the 11 cards grouped by sector, how to use, 11 PDF downloads, sample, FAQ, level-test CTA, guides.
**Commit:** `36d31be` (on main).
**Files (`src/pages/work/`):** new `hubSectors.js`, `HubPdfList.jsx`, `hub.css`; changed `WorkEnglishHub.jsx`, `PdfDownload.jsx` (now also exports `usePdfDownload`, `PdfStatus`), `work.css` (unused hub rules removed).
**A new work-english field:** add its slug and short name to `hubSectors.js`, otherwise it shows under «مجالات أخرى» with no tile.
**Verified:** Chromium + WebKit at 390 and 1440. Preview: 11 cards and 11 PDF links visible, card navigation, sector tiles and both hero buttons land below the header, `#sector-tech` deep link, JS off, FAQ, no page errors, no horizontal scroll, in-app user agent shows its message; no horizontal scroll or small targets at 320/360/768/1024 (local). Production: page served and `#root` renders, tiles land below the header, PDFs download byte-identical to the committed files (WebKit 11 × 2 widths × JS on/off). Screenshots: `~/worktrees/_r2-c-shots/p5/`.
**Not verified:** real iPhone/Safari, real TikTok/Instagram browser, events arriving in GA4/TikTok.
**Blockers:** none. **Watch:** this Mac's data volume was down to 265 MB free during the phase (swap nearly full); check `df -h /System/Volumes/Data` before P6.

### P6 (N15-interview + long guides/articles) · DONE 2026-12-22
**Live:** commit `8f60001` on main (production deployment `db7483c2`).
**Interview guide:** every N15 bullet checked at 390/1440 in Chromium and WebKit (H1 not cut, topic cards land right, section bar works); no change needed. Re-checked after the employee SEO hero change (layout only).
**Fixed:** (1) the raw quote JSON on `/guide/workplace-english-phrases`; (2) the invisible closing heading «الخطوة الأولى: اشترك الحين» (cream on cream) on both `/articles/*` pages (`src/pages/articles/articles.css`).
**Hand-tuned (9):** `/tools/step-to-ielts`, `/guide/{cefr-levels, english-saudi-job-market-stats, how-long-to-learn-english, english-pronunciation-arabic-speakers, aramco-english-requirements, private-english-teacher-online, how-it-works, workplace-english-phrases}`. The per-score paragraphs on step-to-ielts are now lists (`stepParts` in `scoreTools.js`; `stepParagraph` output is byte-identical).
**Not tuned:** all other long guides, `/en/about`, every `/journal/*` (magazine layout reads well), pages already structured (online-english-saudi-arabia, apps-vs-tutor, ielts-test-fee, ielts-private-training, english-for-employees and the rest), the 4 employee-SEO pages, Session B's pages.
**Files:** 9 files in `content/guide/`, `scripts/guide/tools-slots.mjs`, `src/content/scoreTools.js`, `src/score-tools/tools.css`, `src/pages/articles/articles.css`.
**Verified:** sweep of 74 guide/article/journal paths at 390+1440, Chromium+WebKit, on the branch preview (only flags: `/guide/` hub has no contents/next links by design, journal big H1s and marker highlights, checked by eye); contrast + raw-markup pass on the 74 paths at 390 Chromium on production; 11 touched/re-checked URLs on production in both engines at both widths (no page errors, no horizontal scroll); `test-score-tools` 27 groups; parity vs baseline-c differs only as listed above. Screenshots: `~/worktrees/_r2-c-shots/p6/`.
**Not verified:** real iPhone/Safari; `.md` mirrors and `llms-full.txt` not read by eye. Not every one of the 74 pages was viewed by eye (the sweep covers objective faults only).
**Note:** wide 5-column table on how-long-to-learn scrolls sideways inside its frame on phones (kit behaviour, left as is).
**Blockers:** none.

### P7 (N14a, `/tools/cv` builder) · DONE 2026-12-22
**On main, hidden on purpose:** https://fluentia.academy/tools/cv is served with `noindex, nofollow`, is absent from the sitemap, llms.txt, llms-full.txt and /tools, has no `.md` mirror and no link to it. P8 opens it.
**Commit:** `36eecd6`.
**Files:** new `src/cv/{model,phrases,document,render,client}.js`, `src/cv/cv.css`, `scripts/guide/cv-page.mjs`, `content/guide/tools-cv.md` (`layout: cv`, `hidden: true`); changed `scripts/build-guide.mjs` (`hidden` flag, `cv` layout), `scripts/guide/tools-slots.mjs` (JSON-LD category). No routing change: it is a static guide page.
**Built:** 7 short steps (back button works), 11 fields + «general» summary starters, 10 work types of verbs and bullet patterns in past/present, skill chips, several jobs/degrees/certificates/languages with add, delete (two taps), up/down; Arabic-letters warning; unfilled `[blanks]` highlighted and selectable; sample and clear-all; templates «بسيط (ATS)», «كلاسيكي», «عصري»; A4 preview with page-break lines; «كبّر الخط للقراءة» on phones; saved in `localStorage` key `fluentia_cv_v1` (versioned, try/catch).
**Decisions:** GA4 only on this page (`window.gtag`), OpenAI pixel left off and no TikTok events, so no marketing script gets a reason to read the form (check what `guide` pages still load before claiming more). No typed value goes into any event or request.
**Verified:** scripted edge tests (empty, very long name and bullets, 6 jobs, move/delete, Arabic letters, HTML typed shows as text, two-page warning, reload, back, clear, storage blocked, keyboard only, JS off, no typed value in any request) pass in Chromium and WebKit, on a local static build and on the branch preview; screenshots at 390/1440, empty and filled, three templates, 3 rounds. Preview: noindex, not in sitemap/llms/tools; parity on /tools, both score tools and /guide/index.md clean, `llms.txt` identical to production.
**Not verified:** real iPhone and its keyboard, in-app browsers, events arriving in GA4, a physical print.

**What P8 needs to know**
- Build PDF and plain text from `buildCv(data)` (`src/cv/document.js`): `{name, headline, contacts[], sections:[{key,title,items:[para | entry{title,org,date,note,bullets} | inline{items}]}]}`. Screen rendering is `renderCv(doc, template)` in `render.js`; template ids `ats`, `classic`, `modern` (`data.template`).
- Put the download/copy controls in `<div class="cv-export" data-cv-export>` (see `client.js`); add them to the existing `track()` there.
- Unfilled blanks: `blanksIn` / `BLANK_RE` in `model.js`. Decide what the PDF does with them (warn before download), and with `data.sample` (the fictitious example person).
- To open the page: delete `hidden: true` in `content/guide/tools-cv.md` (restores robots, sitemap, llms, `.md`). The `.md` mirror carries only the markdown body, not the tool. Then add the card in `TOOL_CARDS` (`tools-slots.mjs`), its `llms.txt` fact line in `toolsLlms`, and the one link on the CV article. Add a line to the FAQ/lead about the PDF only once it works.
- Local check without `vite build`: `node scripts/build-guide.mjs` into a throwaway `dist/` that already holds `assets/inner-light-*.css` (copy of `src/inner-light/il.css`), `sitemap.xml`, fonts and brand from `public/`; serve with clean URLs; delete `dist/` after. Never stage it.

### P8 (N14b, PDF, copy as text, funnel, tool opened) · DONE 2026-12-22
**Live:** https://fluentia.academy/tools/cv · **Commit:** `78dca23` on main.
**Files:** new `src/cv/{pdf,export,output,coverage}.js`, `scripts/cv-fonts/build.py`, `public/cv-fonts/*` (Arimo + Gelasio subsets, OFL texts); changed `src/cv/{client,render}.js`, `cv.css`, `scripts/guide/cv-page.mjs`, `tools-slots.mjs`, `content/guide/tools{,-cv}.md`, `articleUpgrades.js`, `ArticlePage.jsx`, `articles.css`, `package.json` + lock (`jspdf` 4.2.1 exact; lock diff is jsPDF's tree only).
**Library:** jsPDF 4.2.1 (MIT, maintained, embeds and subsets TTF, real text). Not pdf-lib (last release 2022) or html2pdf (image PDF). Bundle `assets/cv-pdf-<hash>.js`, 425 kB / ~138 kB gzip, loaded only on «نزّل PDF».
**Behaviour:** warns before download about sample data, missing name, unfilled `[blanks]`, Arabic letters and unsupported symbols (those characters are left out of the PDF, never printed broken); «ارجع أصلّحها» or «نزّل على أي حال». In-app browsers: no automatic download, share button when available, «فتح في المتصفح» text (says the data does not move), copy always works with a selectable-text fallback. ATS template now puts dates on their own line (preview too).
**CTA truth:** «التدريب الفردي يشمل تصحيح كتابي» is true: both private packages list writing correction (`homePackages.js`, which feeds `packagesSection.js`). The interview-practice clause is listed on «الفردي», not spelled out on «المكثّف».
**Verified:** Chromium and WebKit, local, preview and production: 3 templates × short CV and 6-job CV (1 and 3 pages), downloads + `pdftotext` + rendered pages looked at; production text equals preview text. Local and preview: warnings, copy, clipboard denied, stale after edit, app-browser user agent, keyboard, 390 without h-scroll, 44px targets, no typed value in any request (analytics blocked; dataLayer inspected locally). Parity: only the intended differences above. Screenshots in `~/worktrees/_r2-c-shots/p8/`.
**Not verified:** real iPhone, real TikTok/Instagram browser, Word or an ATS opening the file, events arriving in GA4, a physical print.
**Blockers:** none. IndexNow not called (the employee SEO session does it once).
**For P9:** the modern template is two-column: check reading order with `pdftotext -raw` (the default layout mode groups the side labels). Fonts are rebuilt with `scripts/cv-fonts/build.py` (needs fonttools and the upstream OFL files).

### P9 (QA on production + report) · DONE 2026-12-22
**Did:** independent check of N9, N12, N12b, N12c, N15-interview and N14 on production (Playwright Chromium + WebKit, 390 + 1440): render sweep, email / field / CV flows, privacy, parity over 134 URLs, copy guardrails, Arabic and English read. Report: `docs/review-round2/C-REPORT.md`.
**Fixed:** one copy bug (the CV in-app warning and FAQ said the opposite of what they meant).
**Commits (on main):** `af81c4d` fix, plus the report and this entry.
**Files:** `src/cv/export.js`, `content/guide/tools-cv.md`, `docs/review-round2/{C-REPORT,HANDOFF-C}.md`.
**Blockers:** none.
**Not verified:** real iPhone and real Safari, real in-app browsers, a mail app opening, events arriving in GA4/TikTok, a physical print.
**Needs Ali:** see «Needs Ali» in the report.

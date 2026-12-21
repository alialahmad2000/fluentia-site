# SEO bundle: HANDOFF

**Spec (source of truth, read your part in full):** `docs/seo-bundle/SPEC.md` (copy of `~/Downloads/FLUENTIA-SEO-BUNDLE.md`).
Started 2026-12-21. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.

## Phases
| # | Phase | Status |
|---|---|---|
| P0 | Spec PART 0: outage backup verify + replay, Resend key check, secondary register link on package cards | DONE (C shipped in 0314081; A partly, B none usable: see log) |
| P1 | Spec PART 1: IELTS fee page retarget, /guide/ielts, alternateName, /about line, lead tracking audit | DONE |
| P2 | Spec PART 2: /tools hub, /tools/step-to-ielts, /tools/ielts-band-calculator, internal links | TODO |
| P3 | Final: independent production QA, fix what fails, IndexNow once for all URLs, `docs/seo-bundle/REPORT.md` | TODO |

## Where to work
- Private worktree `~/worktrees/seo-bundle`, branch `feat/seo-bundle` (cut from origin/main db8317d). `node_modules` is a private copy; `.env.local` is there (never commit or print it).
- Never work in `~/projects/fluentia-site`, `~/projects/fluentia-lms` or another session's worktree. The LMS is read-only for this task (report, env).
- Read first: `CLAUDE.md`, README "Routing", `HANDOFF-SEO-MONEY-PAGES.md` (how md pages, gates, sitemaps, llms, IndexNow work), `HANDOFF-EMAIL-LIBRARY.md` (how /emails was built), `docs/inner-light/COMPONENTS.md`, `docs/review-round2/SYSTEM.md` (markdown blocks, components, build errors).
- Register-first docs: `~/worktrees/register-lms/docs/register-first/{REPORT,CONTRACT}.md`.

## Another session is live in this repo
«Fluentia R2 A foundation» works in `~/worktrees/r2-a-site` (branch `feat/r2-a`) and pushes to main. As of 20:01 on 21 Dec it was in its P3 (page navigation kit). Files it is changing: `scripts/build-guide.mjs`, `scripts/guide/light-{template,prices,business}.mjs`, `src/inner-light/{il.css,components.js,index.jsx,menu-static.js,nav.js}`, article / journal / work pages, `content/guide/{private-training,self-introduction-interview,english-for-job-interviews}.md`. Its next phase (P4) replaces the package cards on `/`, `/prices`, `/private`, `/business`, `/adults`, guides and checkout with one shared component.
- Keep edits to those shared files small and additive; put new code in new files.
- Before each push: `git fetch origin && git rebase origin/main`. In a conflict keep BOTH sides' intent, never revert theirs. After a rebase that brought in changes to files you touched, check your feature again.

## Rules for every phase
- **One commit per part**, with the spec's commit message, then push. Include this file and any docs in that same commit (a commit cannot contain its own hash: give the hash in your reply).
- **Never `git add -A` / `.` / `-u`** (a hook blocks it; this overrides the spec). Stage precise paths. Never force-push main. End commit messages with the attribution line your own instructions give, if any.
- Ship: rebase → `git push origin HEAD:main` (fast-forward) → confirm the Cloudflare deployment for your sha succeeded → confirm production serves the new CONTENT (HTTP 200 proves nothing) and `#root` renders on any React page you touched.
- **Build:** the Mac is short of memory (swap nearly full, about 6 GB disk free) and another session is working. At most one heavy process at a time. Prefer the Cloudflare branch preview, which runs the same `npm run build`: push the branch, wait for the preview of your sha, then run the spec's greps and checks on the fetched HTML. This Mac reaches pages.dev only through `tools/inner-light/pages-dev-route.mjs` or `curl --connect-to ::104.21.32.1:443`. A single local `npm run build` is allowed if you need `dist/` and at least 5 GB of disk is free; delete `dist/` afterwards. Say in your notes which one you used.
- IndexNow: do NOT run it yourself before P3. (`.github/workflows/indexnow.yml` may also ping by itself after a push; that is existing behaviour, leave it.)
- Never print, log or commit a secret value. Do not deploy anything whose purpose is to read a secret out of another service.
- Real leads: only QA phones 0500009xxx, never a real number. Block analytics hosts in QA browsers.
- Nobody types anything during the run. Do not run `wrangler login`.
- Copy: natural Saudi Arabic, Western digits, no WhatsApp links, no Telegram, no guarantees, no accreditation, no free trial, no payment-fee wording, no start dates, no founder name, no Person schema. «مرشدون أكاديميون», never «مدربين», for practice sessions. Practice partners are not native speakers. Never state something in Arabic or about a score that you have not checked against the source.
- Design: existing light system only, flat solid colours, no gradients / glows / blurs. RTL with logical properties, Latin runs isolated, 390 px iPhone Safari first, 44 px targets, no regex lookbehind, no horizontal scroll, everything readable without JS.
- LOOK at your pages: screenshots at 390 and 1440, open them, criticise, fix. Screenshots stay out of git.
- If a step fails, finish the rest of the part, and report the failure plainly.
- Do not launch subagents. Kill dev servers and browsers you started.

## Notes for specific phases
- **P0 C:** cards on `/prices` = `src/inner-light/packages.js` + `scripts/guide/light-prices.mjs`; `/private` = `src/pages/private`. The opener is `openRegister()` / `data-register` (see CONTRACT). Show the link on `/prices` and `/private` only, not wherever the shared card appears. Record here exactly how it is wired, because Round 2 A's P4 must carry it over.
- **P0 B:** the REPORT says both local Resend keys are invalid. Look only in the three places the spec lists. Supabase's secrets list shows digests, not values.
- **P1 A:** the Organization schema lives in `index.html` and `scripts/guide/org.mjs`, checked for equality by the build. The spec lists 5 alternate names; `index.html` may already hold more. Use the spec's list exactly and record what was dropped.
- **P1, 53 SAR:** the wording «تُخصم من أول شهر» appears in many guides, and Ali's own Round 2 spec (`docs/review-round2/A-SPEC.md`, global rules) says "Initial meeting 53 SAR, deducted from the first month". Check the repo's facts file too, then report; change nothing.
- **P2:** `/tools` did not exist on main at the start. `build-guide.mjs` has `FORBIDDEN` / `RETIRED` word gates that fail the build.

## Intended SEO changes (Round 2 A's parity check reads this table)
Every phase adds a row for each title, meta description, H1/H2, canonical, JSON-LD field, FAQ entry, internal link, sitemap or llms entry it changes on purpose.
| Phase | URL | Field | Old | New |
|---|---|---|---|---|
| P0 | /prices | new link under each of the 4 package cards | none | «محتار؟ سجّل اهتمامك ونتواصل معك» (`/register?pkg=…&from=prices_card_secondary`, opens the sheet) |
| P0 | /private | new link under each of the 2 plan buy buttons (compare table head) | none | same text (`from=private_card_secondary`) |
| P1 | /guide/ielts-test-fee-saudi | `<title>` (front matter `title`, now `titleExact: true`) | `رسوم اختبار IELTS في السعودية 2026: من 1,705 ر.س | أكاديمية طلاقة` | `سعر اختبار الآيلتس في السعودية 2026: 1,705 ريال | أكاديمية طلاقة` |
| P1 | /guide/ielts-test-fee-saudi | meta description (+ og/twitter description, llms entry, Article description) | `رسوم IELTS في السعودية 2026: تبدأ من 1,705 ر.س للاختبار على الكمبيوتر، وإعادة مهارة واحدة من 1,075 ر.س، حسب IDP وBritish Council. والتحضير رسومه منفصلة.` | `سعر اختبار الآيلتس (IELTS) في السعودية 1,705 ريال على الكمبيوتر عند IDP وBritish Council، وإعادة مهارة واحدة 1,075 ريال. جدول كامل بالأنواع ومحدّث ديسمبر 2026.` |
| P1 | /guide/ielts-test-fee-saudi | H1 (= og:title, twitter:title, Article headline, BreadcrumbList last name) | `رسوم اختبار IELTS في السعودية: كم سعر الاختبار وإعادة مهارة واحدة؟` | `سعر اختبار الآيلتس في السعودية 2026: كم رسوم IELTS وبكم الإعادة؟` |
| P1 | /guide/ielts-test-fee-saudi | first paragraph (answer, «باختصار» box) | `رسوم اختبار IELTS في السعودية عند IDP وBritish Council تبدأ من 1,705 ر.س للاختبار على الكمبيوتر، Academic أو General Training، حسب صفحاتهما بتاريخ 9 ديسمبر 2026. وهذه رسوم الاختبار فقط،…` | `سعر اختبار الآيلتس (IELTS) في السعودية 1,705 ر.س على الكمبيوتر، وهو نفسه لـ Academic أو General Training، وتحدّده IDP وBritish Council في صفحات الحجز الرسمية، راجعناها بتاريخ 21 ديسمبر 2026. وهذه رسوم الاختبار فقط،…` (rest of the paragraph unchanged) |
| P1 | /guide/ielts-test-fee-saudi | H2 ×3 | `كم رسوم اختبار IELTS في السعودية؟` · `ما هي إعادة مهارة واحدة (One Skill Retake)؟` · `كم تكلفة التحضير مقارنة برسوم الاختبار؟` | `كم سعر اختبار الآيلتس ورسومه في السعودية؟` · `بكم إعادة مهارة واحدة في الآيلتس (One Skill Retake)؟` · `كم تكلفة التحضير مقارنة برسوم اختبار الايلتس؟` |
| P1 | /guide/ielts-test-fee-saudi | FAQ (HTML + FAQPage JSON-LD) | 5 questions | the same 5 (first answer's date now 21 ديسمبر 2026) + 4 new, inserted before «كم يكلّف التحضير…»: `بكم اختبار الايلتس في السعودية؟` · `هل سعر الآيلتس الأكاديمي نفس العام (General)؟` · `ليش بعض المواقع تقول 1,636 ريال؟` · `كم درجة الآيلتس المطلوبة للابتعاث؟` (links `/guide/ielts-academic-vs-general`, `/guide/scholarship-english-requirements`) |
| P1 | /guide/ielts-test-fee-saudi | review date + `dateModified` + sitemap `lastmod` + «آخر تحديث» | `2026-12-18`; fee review `9 ديسمبر 2026` (table intro, FAQ 1, IDP and British Council source lines) | `2026-12-21`; `21 ديسمبر 2026` on those places only (ielts.org source line, our own prices/private source line stay `9 ديسمبر 2026`) |
| P1 | /guide/ielts | `<title>` (`titleExact: true`) | `دليل IELTS في السعودية: الرسوم والأنواع والدرجات | أكاديمية طلاقة` | `دليل اختبار الآيلتس IELTS في السعودية: الرسوم والأنواع والدرجات | أكاديمية طلاقة` |
| P1 | /guide/ielts | H1 (= og:title, Article headline) | `دليل اختبار IELTS: الرسوم وAcademic أم General والدرجات المطلوبة في السعودية` | `دليل اختبار الآيلتس (IELTS): الرسوم وAcademic أم General والدرجات المطلوبة في السعودية` |
| P1 | /guide/ielts | fees section: internal link text → `/guide/ielts-test-fee-saudi` | `رسوم اختبار IELTS في السعودية` (+ review date `9 ديسمبر 2026` in the section, the FAQ answer and the sources line) | `سعر اختبار الآيلتس في السعودية بالتفصيل`; fees review `21 ديسمبر 2026`; `dateModified` `2026-12-18` → `2026-12-21` |
| P1 | every page with the Organization node (index.html + `scripts/guide/org.mjs` ORG_LD, all guide/static/React pages that embed it) | Organization `alternateName` | `["Fluentia Academy","Fluentia"]` | `["Fluentia Academy","Fluentia","طلاقة","منصة طلاقة","أكاديمية الطلاقة"]` (`name` unchanged; WebSite node `alternateName` unchanged: `["Fluentia Academy","Fluentia","طلاقة"]`; nothing dropped) |
| P1 | /about | first paragraph (`il-lead`) | `… ومعها منصّة تعلّم من ستة مستويات. مقرها المدينة المنورة، …` | `… ومعها منصّة تعلّم من ستة مستويات، ولهذا يسمّينا بعض الطلاب «منصة طلاقة» بسبب منصّة التدريب اللي يمارسون عليها بين الحصص. مقرها المدينة المنورة، …` (the AboutPage JSON-LD `dateModified` and visible «آخر تحديث» stay `2026-12-17`) |

## Agreed with Round 2 A (21 Dec)
- P4 will carry the P0 C link into the shared PackageCards. P4 rewrites `src/inner-light/packages.js`: keep our change there small. If P4 is already on main with the link when we get there, do not add it twice.
- P3 is editing `scripts/build-guide.mjs` and `scripts/guide/light-template.mjs`, probably `il.css` and `components.js` too: rebase just before each push.
- Pages with enough sections get the P3 navigation automatically once it lands: check the /tools pages with it.
- Do not use the numbers in `src/content/seats.js`; P4 removes them (source: DB `seat_counters`).
- P5 restyles `/about` and keeps our first paragraph if it is on main by then.

## Phase log

### P0 C: secondary register link, wiring (for Round 2 A's P4)
- Link markup: `<a class="il-pk-reg" href="/register?pkg=<pkg>&from=prices_card_secondary" data-register data-register-pkg="<pkg>" data-register-from="prices_card_secondary">محتار؟ سجّل اهتمامك ونتواصل معك</a>`, built with `registerAttrs()` from `src/register/attrs.js`. Placed right after the buy button `.il-pk-buy`, before `.il-pk-under`. `register_open` carries `form_location` = the `from` value (sheet.js: `formLocation = ctx.formLocation || ctx.from`). No new JS: the existing opener handles `[data-register]`, `href` is the no-JS fallback.
- `/prices`: `packageCard`/`packageCards` in `src/inner-light/packages.js` got an opt-in option `registerLink` (a string = the `from` token). Default off, so `/`, guides, `/business`, etc. do NOT show it. Only `scripts/guide/light-prices.mjs` passes `registerLink: "prices_card_secondary"`. Package token: asas→asas, tamayuz→tamayuz, fardi→private, intensive→intensive. P4: keep this as a prop of the shared component, set only on /prices.
- `/private`: `src/pages/private/PrivatePage.jsx`, under `<BuyButton>` in the compare table head (the 2 plans), `registerAttrObj({ pkg: "private"|"intensive", from: "private_card_secondary" })`, class `pv-plan-reg` (css in `private.css`). `/private` has no other package cards.
- CSS: `.il-pk-reg` in `src/inner-light/il.css` (small text link, 44 px target, navy variant), `.pv-plan-reg` in `private.css`.

### P0 result (21 Dec)
- **C** DONE, commit 0314081 on main, production deploy success. Proven on production: `/prices` has 4 links (hrefs `/register?pkg=asas|tamayuz|private|intensive&from=prices_card_secondary`), `/private` renders (`#root` has children) with 2 links (`private_card_secondary`), `/` has none. On the branch preview at 390 and 1440: look checked in screenshots, no overflow, 44 px targets, click on /prices opens the sheet with the package preselected. Built by Cloudflare branch preview (no local build). Not proven: the `register_open` event reaching analytics (analytics hosts blocked in QA); it uses the existing `trackOpen` with `form_location` = `from`.
- **A** PARTLY. Live outage test (QA phone 0500009681, name «اختبار QA», production, Supabase `register-interest` request aborted): the primary request aborted, `/api/register-fallback` returned **200 `{"ok":true}`** and the thank-you state «وصلنا طلبك…» showed. NOT done: reading KV and the replay. `CLOUDFLARE_API_TOKEN` in env can read the Pages project but gets "Authentication error" (10000) on the KV namespace, and wrangler is not logged in (not to be run). So the entry for 0500009681 is still **pending in KV**, un-replayed, and I did not prove it is stored there or that the replayed lead is marked QA. Needs: a token with Workers KV Storage Read/Edit, or Ali running `node scripts/register-replay.mjs --namespace-id 93c0a39985e646db86567e3f5b486a27` (dry run, then `--send`).
- **B** No usable Resend key. Looked at: Pages env vars of `fluentia-site` (no RESEND/MAIL var in production or preview), LMS `.env.backend` and autopilot `.env` (each holds a short RESEND_API_KEY value, Resend answers HTTP 400 to a read-only GET /domains), Supabase secrets list not usable (digests). Fallback email stays off: **needs a new Resend key**.

### P1 result (21 Dec)
- **Build:** no local build (Cloudflare branch preview e14d88d5 for 445d3dd built green, so every build gate passed). Files: `content/guide/ielts-test-fee-saudi.md`, `content/guide/ielts.md`, `scripts/guide/org.mjs`, `index.html`, `src/pages/AboutPage.jsx`, this file. The table above has every old/new value.
- **Fee re-check 21 Dec 2026** (curl, HTTP 200 on all): British Council book-test and IDP both show computer 1,705 (Academic and General Training), One Skill Retake 1,075, UKVI 1,815, UKVI retake 1,145. IDP paper 1,875 / paper retake 1,180. No number changed. Not re-checked: the ielts.org claim (its date line was confirmed, not its substance, so that source line keeps 9 ديسمبر), our own prices lines, the «1,636» figure (not verifiable; the FAQ says only that it does not match the official booking pages today). One side finding: the British Council `one-skill-retake` page lists 1,099 while its book-test page lists 1,075; the page uses 1,075 (matches IDP and the booking page). Left for Ali to decide if he wants a footnote.
- **390 px:** the «باختصار» answer box is fully visible (y 410 to 779 of 844). The TOC box sits between it and the table, so the fee table starts at y≈1518 (below the fold); `/guide/ielts` table at y≈2662. The template is shared (Round 2 A), so I did not move the TOC. Round 2 A's template was not on origin/main at rebase time, so re-check after their change lands.
- **Section D audit (live site, 130 URLs, mobile, analytics hosts blocked, dataLayer recorder):**
  - 352 «سجّل اهتمامك»/`/register` elements, 0 without `data-register`. 90 distinct from/page taps: 87 gave exactly one `register_open` {form_location, mode} and opened the dialog. No lead event on any page load (only `register_open` on `/register`, which is by design).
  - Taps that did not open: `/academy` and `/riyadh` guide_academy/guide_riyadh, `/home-dark` v1_pricing. Cause: the audit hit a hidden duplicate or a covered link (the visible `/academy` one works: `register_open` fired), not missing markup. `/home-dark` v1_pricing opens the sheet but its `register_open` is not recorded by my recorder because the page replaces the dataLayer push; the `dataLayer` itself holds the `register_open` event. So: no button is missing tracking.
  - 404 on `/en` and `/intensive` (not in sitemaps; not part of this phase).
  - Small touch targets (inline text links under 44 px): `guide_pricing_student` (20 px) and `v1_pricing` (22 px). Not tracking; not changed.
- **Submit proof (production, request to `register-interest` and `level-test-submit` intercepted, no real lead):**
  - Register form (sheet on `/prices` and page `/register`): empty submit = no event and no request; valid non-QA submit = exactly one `generate_lead` and one `register_success`; second tap on the thanks state = no new events. QA phones (0500009xxx) fire neither by design (`isTest`).
  - Level test contact: empty/invalid phone = nothing; valid = one `level_test_contact_submitted` + one `generate_lead` (event_category `level_test`, value 1200 SAR) + `level_test_result_view`. On a server 500 the events still fire (and `v2_contact` is retried once). Report-only.
  - `/start/form`, `/join-classic`, `/i/:code`, `/start-v1`: read in code only (call `fireLeadTracking`/`generate_lead`); not browser-proven.
- **Exact event names:** `register_open` {form_location, mode: sheet|page}; `register_success` {form_location, package_interest, goal}; `generate_lead` from the register form {event_category: form, event_label: start_page_form, path, package, source, value, currency} plus `conversion`; level test: `level_test_view`, `level_test_contact_submitted`, `generate_lead` {event_category: level_test, event_label: <level>, value 1200, currency SAR, event_id}, `level_test_result_view`.
- **Two oddities (shared code, report-only):** (1) the register form's `generate_lead` has `source: "google_ads"` as a hard-coded fallback for every visitor with no utm (`fireLeadTracking` receives `{}`), so organic leads are labelled google_ads in GA4; (2) `generate_lead` carries `package` while the spec's `package_interest`/`goal` exist only on `register_success`. Same event names, no change made.
- **53 SAR (report-only, no wording changed):** «تُخصم من أول شهر» comes from `docs/seo/FACTS.md` (private/intensive only), `src/content/paidMeeting.js` and Ali's own `docs/review-round2/A-SPEC.md`. But `docs/seo/NEEDS-ALI.md` #105 still lists the fee and the deduction as unanswered. The LMS repo has no deduction logic that I could find (billing not audited). The sentence appears in about 35 files (6 in `content/guide/how-it-works.md`, plus guides, `src/pages/*`, `src/content/seo.js`, the guide CTA box). On the fee page it is the existing FAQ «كم يكلّف التحضير…» via `{{price:meeting}}`.
- **Fixed in markup:** nothing needed in Section D.


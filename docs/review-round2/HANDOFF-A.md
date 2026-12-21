# Round 2 · Session A (foundation): HANDOFF

**Spec (source of truth, read in full first):** `docs/review-round2/A-SPEC.md` (copy of `~/Downloads/fluentia-r2-A-foundation.md`).
Started 2026-12-21. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.
Sessions B, C and D start after this one and build on its components, so everything shared must be documented in
`docs/review-round2/SYSTEM.md` (created in P2, extended by P3 and P4): what it is, how to use it in BOTH page systems, copy-paste example.

## Where to work
- **Site:** private worktree `~/worktrees/r2-a-site`, branch `feat/r2-a` (cut from origin/main 2a89218). `node_modules` is a private copy, `.env.local` is there (never commit it).
- **LMS (P1 only):** make your own worktree `~/worktrees/r2-a-lms`, branch `feat/r2-a-seats` from origin/main. Never work in `~/projects/fluentia-lms` or `~/projects/fluentia-site` (shared trees, other sessions' WIP).
- Session «register-first» (`~/worktrees/register-site`, `~/worktrees/register-lms`) is finishing its last phase and may still push small fixes to both mains. Fetch and rebase before every push; when files overlap keep BOTH sides' intent, never revert theirs.
- **Also live tonight:** session «Fluentia SEO bundle» (`~/worktrees/seo-bundle`, branch `feat/seo-bundle`) ships to the same main. Don't touch its worktree. It adds small hooks to `scripts/build-guide.mjs` for new pages `/tools`, `/tools/step-to-ielts`, `/tools/ielts-band-calculator`; a small link under the package cards on `/prices` and `/private`; and edits `content/guide/ielts-test-fee-saudi.md`, `content/guide/ielts.md`, the first paragraph of `/about`, the Organization `alternateName` (`index.html`, `scripts/guide/org.mjs`), a footer link to `/tools`, and one link line in some IELTS / STEP / CEFR guides. Fetch and rebase right before every push and keep both sides. Parity differences that match this list are intended: list them separately, and confirm each one against its `docs/seo-bundle/HANDOFF.md` (table "Intended SEO changes") or its commits.

## Read before touching code
`CLAUDE.md`, `README.md` (routing), `docs/inner-light/HANDOFF.md` (rules + previews), `docs/inner-light/COMPONENTS.md`, `docs/inner-light/DESIGN-SYSTEM.md`, `docs/inner-light/REPORT.md`.

## What we know
- One light system serves two page systems: `src/inner-light/` (`il.css`, `shell.js`, `components.js`, `packages.js`, `routes.js`) is used by React (`index.jsx`, `<LightPage>`) AND the static generator (`scripts/build-guide.mjs` + `scripts/guide/light-*.mjs`, content in `content/guide/*.md`, `content/emails/*.md`). The homepage `/` is separate: `src/pages/preview-light/*` (`tokens.css`, `sections.css`, `sections/PreviewPackages.jsx`).
- Package data: `src/content/packagesSection.js` (`CARDS`, `COMPARE`, `FIT`, `PICKER`, `recommend`), prices generated in `prices.js`, seats hand-written in `src/content/seats.js` (asas 4, tamayuz 3).
- **Three conflicting seat sources today:** (1) `src/content/seats.js` → cards on `/`, `/prices`, guides; (2) LMS DB `crm_settings.direct_checkout_scarcity` → edge `site-checkout` `config.scarcity` → `/checkout/*` + `BuyButton.jsx` (also has private lines, and `elite` / `full-fluency`, whose seats=0 logic marks a top tier as SOLD: that behaviour must survive); (3) LMS DB `sprint_config.waves` minus applications → `sprint_wave_seats()` → edge `sprint-public` → `/waves` («12 من 12»).
- WhatsApp was removed site-wide on 2026-12-21 (register-first): the number is banned. No wa.me links anywhere; secondary contact = `registerButton` / call link.

## Rules for every phase
- **Never run `vite build` / `npm run build` locally.** Vite DEV server and single node scripts are fine.
- **Prove on a Cloudflare branch preview, then ship to main:** commit → `git push origin feat/r2-a` → wait for the preview row with YOUR sha (`npx wrangler pages deployment list --project-name fluentia-site`; alias `https://feat-r2-a.fluentia-site.pages.dev`; this Mac reaches pages.dev only through `tools/inner-light/pages-dev-route.mjs` or `curl --connect-to ::104.21.32.1:443`) → screenshots + parity → `git fetch origin && git rebase origin/main` → `git push origin HEAD:main` (fast-forward, NEVER force) → confirm production serves the new CONTENT and `#root` renders (HTTP 200 proves nothing).
- **Never `git add -A` / `.` / `-u`** (this overrides the spec; a hook blocks it). Stage precise paths. Commit message `Round 2 A: <what> (<IDs>)`, ending with any attribution line your own instructions give.
- **Don't delete content.** Titles, meta, canonicals, JSON-LD, H1/H2/H3 text, FAQ wording, body text, internal links, `?src=`, checkout URLs, pixels, sitemap, llms.txt stay. New labels/captions/summary lines may be ADDED. A «باختصار» line must only restate what its section already says: no new facts, numbers or claims.
- Flat solid colours only: no gradients, glows, blurs, blobs, gradient buttons. No generic "AI" look (no eyebrow-over-everything, no icon-in-a-tinted-square grids, no decorative numbering where there is no sequence). References: Stripe, Linear, Apple, Notion for teams, GOV.UK.
- Copy guardrails: no accreditation, guarantees, free trial class, volume discounts, refund wording, start dates, payment fees, Telegram, «VIP», app claims, WhatsApp; never 208/260/312. Always «د. علي», never «علي» alone. «مرشدين أكاديميين», never «مدربين», for practice sessions. Brand in Arabic = طلاقة. Natural Saudi Arabic, Western numerals.
- RTL: logical properties (inline-start is the RIGHT); isolate Latin runs. iPhone Safari first: 390px, 44px targets, safe areas, no regex lookbehind, `prefers-reduced-motion`. Everything readable with no JS. No horizontal scroll. Contrast ≥ 4.5:1.
- **SEE your work:** screenshot 1440 and 390, open the PNGs, criticise honestly, fix, at least 2 rounds. QA browsers must BLOCK analytics hosts. Never submit real leads, forms or payments. Screenshots stay out of git (`~/worktrees/_r2-a-shots/`).
- One heavy process at a time; kill your dev servers and browsers when done. Put complex shell into a script file. Disk is tight (~11 GB free).
- Don't launch subagents that build. At the end update this file: phase DONE, what was done, files, commits, blockers, decisions, things later phases need.

## Phases
| # | Phase | Status |
|---|---|---|
| P1 | **SEATS backend + LMS admin** (DB, functions, both admins) | DONE 2026-12-21 (LMS `7923c2fd`) |
| P2 | **N13 foundation:** fresh SEO baseline, type scale, reading components, section headings, hero standard, in both page systems | DONE 2026-12-21 (`aae7070`) |
| P3 | **N15 navigation kit** wired into guide / article / journal / emails / glossary / interview pages + interview hero fix | DONE 2026-12-21 |
| P4 | **N4 + SEATS on the site:** one PackageCards / PackageCompare everywhere, live seat line everywhere | DONE 2026-12-21 (`9f2461d`) |
| P5 | **N13 applied** to `/`, `/prices`, `/about` | DONE 2026-12-21 (`68464ba`) |
| P6 | **QA on production + `A-REPORT.md`** | DONE 2026-12-22 (`2668eb9`, report below) |

### P1 detail
- Table `public.seat_counters` (package `asas` | `tamayuz` primary key, remaining int ≥ 0, updated_at, updated_by). Seed both at 3. RLS: public SELECT; no direct writes from anon/authenticated; admin writes through an admin-checked RPC. Follow the SECURITY DEFINER rules of `~/.claude/CLAUDE.md` / LMS `CLAUDE.md`.
- Ledger table for idempotency (one row per payment/subscription reference, unique), so a replayed webhook or a second code path can never decrement twice. Decrement floor 0. Only a NEW subscription to asas/tamayuz takes a seat: **renewals, card-saves, 53 SAR meetings, tests/QA payments and top tiers do not.** First map EVERY path that confirms a paid new subscription (direct site checkout, join portal, enroll-b, invite codes, admin-verified bank transfer…) and hook the narrowest common point(s). A failure in the counter must never break or roll back a payment (guard it, log it).
- Make every existing server source read it: `site_checkout_public_config().scarcity` for asas/tamayuz, `sprint_wave_seats()` for `/waves`, and any join-portal / catalog seat text. Keep response shapes backward compatible, because the live site still reads them until P4. Text: «باقي 3 مقاعد في القروب الجاي» with correct Arabic for 1 / 2 / 3–10 / 11+; at 0 «اكتمل القروب الحالي — سجّل الحين لحجز مقعدك في القروب الجاي» and keep selling. Private packages (private, intensive): show=false. `elite` / `full-fluency` behaviour unchanged.
- Admin can set both numbers in BOTH the old and the new admin (find the existing scarcity editor, if any, and make it write this source, not a second one). The student, trainer and advisor roles must not see or reach it.
- Back up old values before changing data (write them into the migration comment and this file). Every UPDATE verified by reading the row back. Test the decrement inside a transaction that is ROLLED BACK, never with a real payment; test replay, floor at 0, renewal, and anon write denial.
- Edge deploys: read the live `verify_jwt` first and keep it; assert no origin/main line is missing from what you deploy.
- Ship LMS to main and verify production, then record here exactly how the site should read the counter (endpoint, shape, caching).

### P2 detail
- Take a NEW parity baseline from production first (`docs/review-round2/baseline/`), because register-first changed links after the 2026-12-20 one. Reuse the tool; keep it diffable.
- Components in both systems: `Lead`, `Callout` (باختصار / مهم / نصيحة), `KeyPoint`, `Steps`, `StatStrip`, `SectionHeading`, `PullQuote`, `Compare`, plus hero standard (sane H1 size, short intro, one stat strip, primary + secondary action, optional visual). Extend existing il components instead of duplicating them.
- Markdown authors need syntax for each of them in `content/guide/*.md` (document it), because B and C will restructure those pages. Long wall-of-text paragraphs: solve rhythm globally in the template; per-page restructuring is for B/C except the pages of P5.
### P3 detail
- `InPageNav`, `SectionProgress`, `TopicCards`, `NextSection`, `ReadingProgress` as reusable pieces for both systems, tiny vanilla JS, no scroll-jacking, no layout shift. All N15 bullets of the spec apply. Existing `#sN` anchors must keep working.
### P4 detail
- N4 and SEATS sections of the spec in full. Remove `src/content/seats.js` numbers. The seat line is live: never bake a number that can go stale into the HTML; reserve its space; if the fetch fails show no number. Checkout chooser and `/waves` included. The picker's `recommend()` rules stay (flag it in the report if you think they should change).
- Carry the «محتار؟ سجّل اهتمامك ونتواصل معك» link into the shared PackageCards on `/prices` and `/private` (register form, that card's package pre-filled, `form_location` "prices_card_secondary"). It is on main since `0314081`: opt-in option `registerLink` in `src/inner-light/packages.js`, passed by `scripts/guide/light-prices.mjs`; on `/private` it is separate markup in `PrivatePage.jsx` with `private_card_secondary`. Details: `docs/seo-bundle/HANDOFF.md`, "P0 C". Do not add it twice, and only on those two pages.
### P5 / P6 detail
- See spec «Apply the new system to the main pages now», «QA», «Report».

## Phase log

### P1 · SEATS backend + LMS admin · DONE 2026-12-21
**LMS commits on main:** `7923c2fd` (the work), `ca977efa` (only records register-first's migration 20261221220000, already live in production but not pushed by its session, so the drift gate refused every push; byte copy of their file, its four function bodies compared with production and identical). Live on app.fluentia.academy since 18:28.

**How the site reads the counter (P4)**
- **Use the endpoint the site already calls:** `POST https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/site-checkout`, body `{"action":"config"}`, no key → `scarcity.asas` and `scarcity.tamayuz` = `{ "show": true, "seats": 3, "text_ar": "باقي 3 مقاعد في القروب الجاي" }`. Render `text_ar` as it comes; the database writes the correct Arabic for 1 / 2 / 3–10 / 11+ and for 0. `private` and `intensive` are always `{show:false, seats:0, text_ar:""}`. `src/lib/siteCheckout.js` already caches it for 60 s (memory + sessionStorage `dc_cfg_v1`); the function sends no cache header.
- **0 is not "sold" for asas / tamayuz:** keep the button, show «اكتمل القروب الحالي — سجّل الحين لحجز مقعدك في القروب الجاي». Sold at 0 stays for `elite` / `full-fluency` only (`soldOut()` already does this).
- **Lighter read, numbers only:** `GET …/rest/v1/seat_counters?select=package,remaining,updated_at` with the publishable key. Name the columns: `select=*` is refused on purpose. The caller then has to write the text itself.
- **/waves:** `POST …/functions/v1/sprint-public` `{"action":"waves"}` → `waves[0].packages.asas` = `{seats, taken:0, remaining, text_ar}`. `seats` now equals `remaining`, so until P4 the page reads «3 من 3». P4: show `text_ar`, drop «من N», and check the `WAVES_FAQ` sentence about the live number.
- **P4 must remove the hardcoded numbers in `src/content/seats.js`** (asas 4, tamayuz 3, fardi 2, fardi_intensive 1). Until then the cards on `/`, `/prices` and the guides can disagree with checkout (asas shows 4 there, 3 at checkout). Also check seat wording in `src/pages/next/JoinHome.jsx`, `JoinApply.legacy.jsx`, `landing-v2/*`, `App.jsx`, `seo.js`.

**What was built**
- Migration `20261221230000_seat_counters.sql`: `seat_counters` (seeded 3 / 3), `seat_ledger` (one row per payment reference), trigger `seat_on_paid`, admin RPCs `seat_counters_admin()` / `seat_counters_set(jsonb)` (full admin only), and new versions of `site_checkout_public_config`, `site_checkout_scarcity_set`, `sprint_wave_seats`, each built from its live definition.
- Admin: card «مقاعد القروب الجاي» in «مدفوعات الموقع المباشرة». Old: `/admin/direct-checkouts`, `/admin/billing?tab=direct`. New: `/staff/direct-checkouts`, `/staff/billing?tab=direct`. The top tiers keep their own editor below it. The second seat editor in «سباق 100 ألف» is now a read-only line with a link.
- LMS files: `src/features/billingAdmin/{SeatCard.jsx,DirectCheckouts.jsx,api.js,billingAdmin.css}`, `src/features/sprint/{SprintPage.jsx,api.js}`, `docs/claude/changelog/2026-12.md`, `FLUENTIA-SPEC.md`. No edge function was deployed (both pass the database result through).

**Which payments take a seat (first time paid / verified, asas or tamayuz)**
| Path | Table |
|---|---|
| Site checkout (invite codes included) and offer links | `billing_guest_checkouts`, purpose package |
| Group link by card / by transfer | `billing_guest_checkouts`, purpose group / `group_open_applications` approved (asas) |
| Join portal and waitlist | `join_payments` verified, not the meeting fee |
| Enroll-B by card or transfer | `enroll_b_payment_submissions`, first installment |
| Payment links | `billing_payment_links`, package or custom |
| A new student's first in-app payment | `billing_checkouts`, not card_update |

Not counted: renewals, later installments, current students, card saves, 53 SAR meetings, test mode, QA phones, top tiers, private packages, custom amounts that name no package.

**Decisions**
- The same person paying for the same package twice within 45 days, by any path, takes one seat.
- A sale at 0 is still recorded; the number stays 0.
- A refund does not give the seat back, and a payment typed by hand into `payments` does not take one (it carries no reliable package). The admin corrects the number in the card.
- No backfill: no live paid asas / tamayuz sale existed in the checkout tables.
- The admin sprint line says the number shows across the whole site. That becomes true with P4.

**Old values (backup, also in the migration header)**
- `crm_settings.direct_checkout_scarcity` (last changed 2026-12-10 06:25:36 UTC): `{"asas": {"show": true, "seats": 3, "text_ar": "القروب الجاي باقي فيه 3 مقاعد"}, "elite": {"show": true, "seats": 1, "text_ar": "مقعد واحد هالشهر"}, "private": {"show": true, "seats": 1, "text_ar": "باقي مقعد واحد هالشهر"}, "tamayuz": {"show": true, "seats": 3, "text_ar": "القروب الجاي باقي فيه 3 مقاعد"}, "intensive": {"show": true, "seats": 1, "text_ar": "باقي مقعد واحد هالشهر"}, "full-fluency": {"show": true, "seats": 1, "text_ar": "مقعد واحد هالربع"}}`
- `sprint_config.waves`: `[{"key": "next", "seats": {"asas": 12, "tamayuz": 12}, "label_ar": "القروب القادم"}]` (row unchanged, its seats are no longer read).

**Verified**
- 65 checks in one transaction before applying, plus 4 more after, every one rolled back, all passed: each table above took a seat (site checkout through the real `billing_apply_guest_payment`, the others by changing the row's status), webhook replay, second path for the same person, floor at 0, renewal / meeting / card save / test mode (Enroll-B card included) / top tier / private excluded, a forced counter error left the payment paid and was logged, writes and admin RPCs refused for anon, student, trainer, coach, coordinator, sales agent and restricted admin, allowed for a full admin.
- After applying: ledger row equals the file (md5), counters 3 / 3, seat ledger empty, both live endpoints and the anon read return the new values, anon write refused.
- Production bundle has the new code, and both admins render the card at 1280 and 390 plus the sprint line. The full-admin view was drawn with the test admin account: the restriction flag and the money data were simulated in the browser and saves were intercepted there.

**Not verified**
- No real full-admin sign-in was used, so nobody has saved a number through the live screen yet (the same RPC passed as a full admin in the rolled-back test).
- No real sale has moved the counter yet.
- `npm run security` still ends with its older repo-wide findings (they fail its baseline); none names a seat object.

**Blockers:** none.

### P2 · N13 foundation · DONE 2026-12-21
**Commits on main:** `9bce9fb` (parity baseline), `aae7070` (the work), plus the commit that adds this entry. Live on fluentia.academy.
**Read `docs/review-round2/SYSTEM.md` first**: every component with a React and a markdown example, when not to use it, tokens, build errors.

**What was built**
- Fresh production baseline in `docs/review-round2/baseline/` (131 URLs, 14 redirects). Compare with `node tools/inner-light/parity.mjs compare docs/review-round2/baseline <url>`.
- One type scale and spacing set as tokens in `il.css`. H1s are smaller (max 42px, landing 47px), including /verbs, /level-test, /private, /careers, /stories, /work-english, /about.
- Components in both systems: Lead, Callout (باختصار / مهم / نصيحة), KeyPoint, Steps, StatStrip (= Facts), SectionHeading (= SectionHead), PullQuote, Compare, Aside; `PageHead` / `pageHead` take `facts`, `visual`, `land`.
- Markdown blocks `:::lead summary important tip key steps stats quote compare aside`, with build errors for wrong use. The `.md` mirrors and llms-full.txt print them as plain markdown.
- Automatic, on every static page: long paragraphs cut between sentences, answer box with a larger first sentence, two-line bilingual list items, short lists in columns, better phone layouts for tables, H2 bands, English questions isolated in RTL headings.
- `content/guide/private-training.md` is the hand-made reference page for B and C. Its words, headings, FAQ and dates are unchanged.

**Bugs found and fixed on the way**
- Desktop articles with a contents list had about 1,000px of empty space after the FAQ (the rail spanned 40 grid rows with gaps).
- /verbs numbers were gold on white (contrast 1.7). Prices no longer break over two lines in tables. V3 is now visible on phones in the irregular verbs table.

**Files:** `src/inner-light/{il.css,components.js,index.jsx}`, `scripts/build-guide.mjs`, `scripts/guide/{light-template,light-business}.mjs`, `content/guide/{private-training,README}.md`, page CSS for about, articles, careers, level-test, private, sprint (/meeting), stories, verbs, work; docs `SYSTEM.md`, `docs/inner-light/COMPONENTS.md`.

**Decisions**
- No automatic bolding. No buttons in the hero of markdown articles (the call to action stays at the end); landing pages have them.
- The series label moved from above the H1 to a quiet line under it, next to «آخر تحديث».
- No coloured stripe down one side of a box: boxes are flat tints. Removed on work-english, verbs, /meeting too.
- `/journal/*` and `/elite` keep their own identity (the journal still has its gold side rule). `/business` has its own template, so no `:::` blocks there.
- Two-column tables whose second header is only «المعنى / الشرح / المعلومة» drop that label on phones.

**For the next phases**
- P3: the article grid (`.il-doc`) has a 690px reading column and a free rail; use `--il-head-h` and `--il-anchor`, never a number. H2 ids are still `s1, s2…`. On phones the contents list is a long card right after the answer: P3 should replace it. Breadcrumbs with a long last item wrap to 2 lines on phones. The interview guide was deliberately not restructured.
- P4: package cards were not touched. P5: `/about` still has a grid of fact cards, a long intro paragraph and a numbered list that is not a sequence. `/prices` got the global rhythm only.
- `/partners`, `/careers` and the headline of `/verbs` keep small labels above the title, and /partners and /careers colour one phrase of the H1. Worth a look in session C.

**Verified**
- Parity on preview AND production: 131 URLs, 0 failed, 0 warnings (only additions). Selfcheck on the preview: 135 pages, 0 fails.
- `/` full page at 390 and 1440: 0 pixels different from production before the change, on preview and after shipping; it loads no inner-light file.
- Production serves the new HTML and CSS; `#root` renders on /, /about, /private, /verbs, /terms, /checkout/asas with no page errors.
- Text contrast computed on 24 rendered pages at 390: nothing left under 4.5:1 except a decorative word mark on /private. Re-run on production for /verbs, /meeting, /ai, /prices and /work-english/accounting: clean.
- Every markdown example in SYSTEM.md was built and looked at (390 and 1440); the main React components were rendered to HTML.
- Several rounds of screenshots at 390 and 1440 were opened, about 30 pages.

**Not verified**
- No real iPhone; Chromium only. Not every one of the 131 pages was looked at by eye.
- React `PageHead` with `facts` + `visual` together, and `PullQuote` with a real quote, are not used on a live page yet.
- The selfcheck was not repeated on production (parity and the pixel check were).

**Blockers:** none.

### P3 · N15 navigation kit · DONE 2026-12-21
**Commits on main:** `c0cf35a` (the kit), `88f4ed0` + `2db5e8d` (landing on a section opened from a URL), `2c89f50` (fonts, docs), `97989de` (spacing), plus the commit that adds this entry. Live on fluentia.academy.
**Read "In-page navigation (N15)" in `docs/review-round2/SYSTEM.md` first**: what is automatic, the `{nav:}` / `{card:}` / `:::brief` / `topics:` syntax, the React example, the rules, and what sessions B and C still have to write.

| N15 bullet | Status |
|---|---|
| Contents near the top on pages with 3+ sections; skipped on short pages | Done. Rule: 3+ sections, or 2 sections and over 600 words |
| Desktop side rail with scroll-spy | Done (≥1080px), markdown pages, `/articles/*`, `/work-english/<slug>`. `/journal/*` keeps its single column: own-look list at the top, bar at all widths |
| Mobile bar: section name + «الأقسام», 300–400 ms, no scroll-jacking | Done. Bar under the header, sheet with the full list, focus trap, Esc, back gesture, reduced motion |
| Hub topic cards in the first screen | Done on the interview guide (21 cards, all visible at 390×664). The component is ready for other pages |
| «باختصار» per section | Partial on purpose: written by hand on `/guide/english-for-job-interviews` and `/guide/private-training`. Never generated. Sessions B and C write the rest with `:::brief` |
| «التالي: …» + back to top | Done on every page with navigation, except landing / business / prices layouts |
| Progress bar + read time | Done. The journal keeps the progress bar it already had |
| CTA after key sections | Done with a limit: Arabic markdown pages with 6+ sections get one quiet line in the middle, 11+ sections get two; `/articles/*` get one if they have no CTA box of their own. Same destination as the page's CTA, with its `?src=`. None where the author already placed one (`{{cta_…}}`), none on English pages. No extra package cards. `/work-english/*` and `/journal/*`: nothing added (the glossary pages already have one near the top and at the end; the journal has none in its text, and that is its own voice) |
| Accordions only for FAQ and extra examples | Done: no main content is in an accordion |
| Very long pages: hub + sub-pages | Recommendation only, below. No new URLs |
| Anchor on every H2 + `scroll-margin-top` | Done. `#sN` ids unchanged; every H2 has a shareable # link with an Arabic accessible name |
| Interview guide hero | Done: smaller H1 (same text), nothing under the header |
| Reusable components, both systems | Done: `InPageNav`, `SectionProgress`, `TopicCards`, `NextSection`, `ReadingProgress` (`index.jsx` / `components.js`), one vanilla script `src/inner-light/nav.js` |

**Files:** `src/inner-light/{nav.js (new),components.js,index.jsx,il.css,menu.js,menu-static.js}`, `scripts/build-guide.mjs`, `scripts/prerender-meta.mjs`, `scripts/guide/{light-template,light-business,light-prices}.mjs`, `src/pages/{articles,journal,work}`, `content/guide/{english-for-job-interviews,private-training,self-introduction-interview,README}.md`, docs `SYSTEM.md`, `docs/inner-light/COMPONENTS.md`.

**Decisions**
- `/guide/` (index) and `/emails` (index) get no navigation: they are lists of links already.
- Landing, business and prices pages keep their jump list in the hero and gain the bar + sheet; no «التالي» links there, they are selling pages.
- Smooth scrolling starts only after the page has loaded, so a page opened at `#s5` lands on it instead of gliding and missing.
- Long React pages preload the same four fonts as the static guides.
- `#sN` ids follow the order of the sections: inserting an H2 in the middle of a page renumbers the ones after it, and old shared links then open a different section. B and C: add new sections near the end, or check who links to `#sN`.
- The mid-page line on `/guide/private-training` says a private student subscribes directly, or finds their level first with the free test.

**Very long pages: hub + sub-pages (recommendation, nothing created)**
1. `/guide/english-for-job-interviews` (about 4,900 words, 12 sections): strongest case. Keep it as the hub with every question and a short answer; sub-pages for questions about you, motivation, strengths and weaknesses, STAR, salary and start date, bank interviews.
2. `/guide/self-introduction-interview` (about 3,800 words): make it the first sub-page of that hub. Agree which page owns «Tell me about yourself» so the two do not compete.
3. `/guide/workplace-english-phrases` (2,700 words, 16 sections): hub with topic cards first (session B or C); sub-pages only if single topics show search demand.
4. `/guide/english-work-emails` (2,200 words, 13 sections): already has `/emails/*` as sub-pages; turn its sections into cards that link there.
5. `/guide/online-english-academies-saudi-compared-2026` (2,400 words): keep as one page, a comparison loses its point when split.
Before splitting: check Search Console for the queries each section already wins, and keep the hub's text.

**For the next phases**
- `docs/review-round2/baseline/` is now older than the SEO bundle: on production, parity reports 127 of 131 URLs "FAILED" only because of that session's P1 (`e60685f`: Organization `alternateName`, the two IELTS pages, the first paragraph of `/about`, and related cards that show the new IELTS titles). P4: take a new baseline from production before you start.
- `/prices` and `/private` cards now carry the register link; see "P4 detail".

**Verified**
- Parity on the preview, before `e60685f`: 131 URLs, 0 failed, 0 warnings. The only additions not from this phase were the SEO bundle's register links (4 on `/prices`, 2 on `/private`, commit `0314081`).
- Parity on production, after `e60685f`: the failures above, checked one by one: on 127 of 127 pages the Organization node differs only in `alternateName`; every other difference is on a page or title listed in that session's table.
- Behaviour suite (fast scrolling, a section opened directly from a URL, bar under the header, sheet open / close / focus trap / Esc / back gesture / focus return, bar gone at the footer, unique ids, dead anchors, no horizontal scroll, reduced motion). Preview: Chromium 380/380 on the three React templates at 320, 390, 768, 1024, 1440; WebKit 373/373 at 320, 390, 768, 1440. Static templates earlier: Chromium 90/90 and 423/426 (3 failures on `/prices`, fixed, then 45/45), WebKit 182/182. Production: WebKit 224/224 at 390 and 1440.
- No JavaScript (WebKit): lists, cards and all content readable, links land on their section.
- Layout shift at 390, two loads each: article 0.06 and 0.31 before, 0 after; `/work-english/banking` 0.29 and 0.18 before, 0.12 and 0 after; guides and journal about 0.
- Selfcheck on the preview: 135 pages, 0 fails. `/` pixel-identical at 390 and 1440, on the preview and on production.
- `#root` renders with no page errors on production: `/`, `/about`, `/private`, `/articles`, `/work-english`, `/work-english/banking`, `/journal`, `/checkout/asas`.
- Three rounds of screenshots at 390 and 1440, opened and corrected.

**Not verified**
- No real iPhone: WebKit in Playwright does not show Safari's collapsing toolbar or its real scroll momentum.
- The last commit (`97989de`, spacing only) had its spacing measured on the preview, not a second full selfcheck.
- `/work-english/*` can still shift a little on a slow connection. Not every page was looked at by eye.
- No analytics check that the new `data-cta` names (`guide_mid_*`, `article_mid_*`) arrive.

**Blockers:** none.

### P4 · N4 flagship cards + SEATS on the site · DONE 2026-12-21
**Commits on main:** `9f2461d` (the work + `baseline-p4`), `3b9dd6f` (old `/v2` page), plus the commit that adds this entry. Live on fluentia.academy.
**The package files are free again:** `packages.js`, `packagesSection.js`, `light-prices.mjs`, `light-template.mjs`, `build-guide.mjs`, `il.css`. How to use the cards: SYSTEM.md, "Packages and seats".

**What was built**
- **Hierarchy.** المكثّف is the only navy card, wider, first in the private row, label «البرنامج الأقوى», gold button «ابدأ التدريب الفردي المكثّف». التدريب الفردي sits beside it, white, outlined button. Group row first, as before.
- **Value line,** computed from `prices.js`: «20 جلسة مباشرة بالشهر، حوالي 155 ريال للجلسة» against «12 جلسة …، حوالي 172 ريال», with one mark per meeting (solid = class, ring = practice). The numbers are rounded down, so «حوالي».
- **Result line** (المكثّف only): «من تجربة طلابنا السابقين: أثر المكثّف يبان من أول شهر.»
- **Phones, inner pages:** two swipe rows with the next card visible at the edge, two jump links on top. Each row opens on its first card, so المكثّف is the first private card. **`/`** still stacks its cards in one column, as it did before: أساس, تميّز, المكثّف, التدريب الفردي.
- **Same order and tint in every comparison:** `/`, `/prices`, `/private`, and markdown tables that name المكثّف (`tr.is-top` / `.is-us`, added by the build).
- **`/private`:** المكثّف first in the plan table; hero, start card, ending and sticky bar lead with it, التدريب الفردي second. Guide pages with `cta: private` lead with المكثّف the same way.
- **Seats:** `src/inner-light/seats.js` + `src/lib/checkoutConfig.js`; `src/content/seats.js` is deleted. Same sentence on `/`, `/prices`, guides, `/business`, `/adults`, checkout and `/waves` (no more «3 من 3»). Height reserved everywhere; two lines on phones, three at 360px and below.

**Files:** `src/content/packagesSection.js`, `src/inner-light/{packages.js,index.jsx,menu-static.js,seats.js,il.css}`, `src/lib/{checkoutConfig,siteCheckout}.js`, `scripts/build-guide.mjs`, `scripts/guide/{light-template,light-prices,extra-slots,packages-html}.mjs`, `src/pages/preview-light/{sections/PreviewPackages.jsx,sections.css}`, `src/pages/private/{PrivatePage.jsx,private.css,privateContent.js}`, `src/pages/checkout/{CheckoutPage.jsx,co.css}`, `src/pages/sprint/{WavesPage.jsx,sprint.css}`, `src/content/sprintPages.js`, `src/pages/landing-v2/content.js`, `src/App.jsx`.

**Other seat numbers found**
- `/v2` (old, noindex, still reachable) showed invented numbers (10, 6 and 3 seats): removed. `/legacy` had a hardcoded badge in code nobody can open (it redirects to `/`): removed.
- `/waves` FAQ said the number counts reserved seats: corrected, in the page and its FAQ schema. This is the one JSON-LD change of the phase.
- Clean: `seo.js`, llms.txt, all guides, `JoinHome`, `JoinApply.legacy`. The checkout og images carry a price, no seats (asas and intensive opened, the other two share the template, which has no seat text). `en-press.md` says "seats are limited", which is general.

**Decisions**
- `/` keeps its own small renderer of the same data: `il.css` is not loaded there, and its anchors and query-string handling differ.
- The checkout has **no package chooser** (each URL is one package). The places where a buyer chooses are the cards, `/private`, the private slot on guides and the package chips in the registration sheet. The chips keep price order: that is a form, not a sales surface.
- `recommend()` in the homepage picker is unchanged. Consider: private + highest budget + a goal other than work still recommends التدريب الفردي, not المكثّف. **Ali's call.**
- The comparison JSON-LD, prices, checkout links, `?src=` and tracking are unchanged. One new data-cta name, for the new second button on private guides: `buy_guide_private`.

**Parity**
- Before the work, production against `baseline/`: 127 of 131 URLs differed, all explained by the SEO table or by P3. One mismatch in the table itself: P1 lists an "llms entry" change for `/guide/ielts-test-fee-saudi`, but llms.txt had not changed at that time. It is harmless.
- `baseline-p4/`: production at `d6aa2b4`, 134 URLs with the three `/tools` pages, taken before P4 shipped.
- After P4, against `baseline-p4/`: production has 134 URLs, 102 clean, 32 "FAILED", identical to the preview's list, and every one is an intended P4 change. The differences: old seat sentences gone, button labels and order, the `/private` plan order, the `/waves` FAQ sentence. P5 and P6: expect exactly these.

**Verified**
- **Production, Chromium and WebKit, 320 / 390 / 768 / 1024 / 1440:** `/`, `/prices`, `/adults`, `/business`, `/private`, `/waves`, `/checkout/asas`, `/checkout/intensive`, two guides and a tools page (55 checks per engine): right number of cards, cards once, same seat sentence, `#root` rendered, no page error, no sideways scroll, `form_location` links present on `/prices` (4) and `/private` (2). One miss per engine, both explained by a slow answer while this Mac's network was unstable: `/business` was then loaded 12 times and `/waves` 6 times, and the line filled every time (0.4 to 5 s).
- **Seats 0, 1, 2, 3, 11, failed and never answering,** mocked in the browser: Chromium and WebKit at 320 and 390 (248 checks, 0 bad after two fixes), Chromium at 1440 before the last fix. Not mocked: 768, 1024, WebKit desktop.
- **Moyasar form on production** for the four packages, both engines, 390 and 1440, with `start` mocked: mounts with the right amount (16 of 16), nothing posted to Moyasar, no seat line on private packages.
- **`/` outside the packages section:** Chromium, production before against the preview: pixel-identical at the five widths. WebKit, production before and after: same page heights; identical at 390; elsewhere only the rotating hero and the moving logo strip differ.
- Duplicates: 66 static pages have no cards, 14 have them once, `/prices` has two rows of different cards.
- Preview selfcheck: 135 pages, 2,124 checks, 0 failed. Contrast at least 4.5:1. No JS: cards and checkout links are all there, the seat line is empty.

**Not verified**
- No real iPhone, no real payment, no real sale moving the counter. The live server was only seen at 3; the other values were mocked in the browser.
- Not checked that `package_cta_click` arrives in analytics (hosts are blocked in QA). The markup the tracker reads is unchanged.
- Nothing yet shows that buyers choose المكثّف more often. Compare `package_cta_click` by package before and after 21 Dec.

**Blockers:** none.

### P5 · N13 on `/`, `/prices`, `/about` · DONE 2026-12-21
**Commits on main:** `68464ba` (the three pages), `b331b3d` (/about title on Safari), `8d9f40f` (/about fonts), plus the commit that adds this entry. Live on fluentia.academy.

**`/`: spacing and type only.** Same sections, order, copy, images, package cards. All of it is the last block of `sections.css`:
1. «وش طريقة التعلّم اللي تناسبك؟» touched the chapter title above it: 14–24px of air added.
2. The line under «قروب أو فردي» sits as far from its title as in the other chapters (6–12px added).
3. «هل طلاقة مناسبة لك؟» and the FAQ were the only blocks in another typeface: now Readex Pro like the rest. In the fit section: label 14px, intro 17px regular, list text regular weight, 28–44px above the two cards.
4. «أسئلة صريحة» stood about 130px above its first question: the extra top padding is gone.
5. «وش الباقة اللي تناسبك؟»: need and answer aligned on one line, rows 6px padding.
6. «ساعدني أختار»: even padding (20–28px); no empty gap after the last question.
7. The note under the hero logos is 13.5px (it was the smallest reading line on the page).

Left alone on purpose: package cards, the height reserved for the seat line, section rhythm, Malak's card, the final navy band.

**`/prices`** (cards, seat line, register links, `rp-*` anchors, checkout links, FAQ wording unchanged)
- Hero: navy price board with the four prices beside the title; the intro paragraph became four short facts; the jump list has short names and fits one row on desktop.
- «ماذا تشمل…» × 4, payment, terms and «كيف تختار»: heading on one side, content on the other. Benefits are tick lists, terms are a two-column list, the المكثّف block is the only tinted one, each «لو تبي…» line ends in its package.
- Key phrases bolded by hand in `content/guide/pricing.md`. No word changed; `{nav:}` names added.

**`/about`**
- Hero: title, first paragraph (still one paragraph, first sentence larger), two buttons (added: «شوف الباقات», «اختبر مستواك مجاناً»), and «فكرة الأكاديمية بسيطة…» moved up from the story into a navy panel.
- The seven fact cards became one board. The numbered list, which was not a sequence, became three rows beside a real screenshot of the platform. Story timeline beside the «د. علي» card. Identity table as a card. The prices sentence became a board linking to each package on `/prices`.
- Not changed: JSON-LD, alternateName, meta, the first paragraph's words, English version, contact band.
- The scroll fade was removed. Text fonts now load early (`prerender-meta.mjs`): layout shift on first paint was 0.11–0.27 before P5, rose to 0.25 with the new layout, and is now 0.001 in 5 of 6 loads on production. One phone load still gave 0.15, when the text font arrived after the first paint.

**Files:** `src/pages/preview-light/sections.css`, `content/guide/pricing.md`, `scripts/guide/light-prices.mjs`, `scripts/prerender-meta.mjs`, `src/inner-light/il.css` (`il-pr-*` only), `src/pages/AboutPage.{jsx,css}`.

**Decisions**
- Nothing new in the shared system: the `il-pr-*` and `ab-*` classes belong to these two pages. SYSTEM.md is unchanged.
- The hero buttons on `/about` report as `about_hero_packages` and `about_hero_level`.

**Verified**
- **Parity** against `baseline-p4/`: the same 32 differences as before P5, line for line; `/about` clean; no other page changed. `prices.md` and `llms-full.txt` differ from the old ones only by `**bold**`.
- **Production, Chromium and WebKit, 320 / 390 / 768 / 1024 / 1440:** the three pages answer, render, no page error, no sideways scroll, no broken image. No JS (WebKit 390 and 1440, Chromium on the preview): all sections there. The P4 suite with reduced motion: cards, seat line, register links correct on the three pages.
- **Section navigation on `/prices`:** 43 of 43 (WebKit) and 45 of 45 (Chromium).
- Selfcheck on the preview: 135 pages, 2,125 checks, 0 failed. Contrast at least 4.5:1 on the three pages (one false alarm: «مثال من المنصة» is measured against the phone it stands above).
- At least two rounds of screenshots per page, opened and read.

**Not verified**
- No real iPhone. No new independent score for `/prices` and `/about`: the critique was mine.
- Clicks reaching analytics (hosts are blocked in QA).

**For P6**
- WebKit at 1024px: the header logo «طلاقة» touches the first menu item «الأسعار», on every inner page. It is older than P5 and lives in the shared header, so it was not touched here.
- `/waves` twice showed «جارٍ تحميل المقاعد…» after the test's wait, in each engine, as in P4. Loaded 8 more times on production: filled every time, in 1.6 to 2.6 s.

**Blockers:** none.

### P6 · QA on production + `A-REPORT.md` · DONE 2026-12-22
**Commits on main:** `2d892f1`, `6e9c151`, `c7c7a5e`, `2668eb9`, plus the commit that adds `A-REPORT.md` and this entry. Each one was proven on the `feat-r2-a` preview first, then fast-forwarded to main and checked on production by content (new bundle hash, new markup), not by HTTP status.
**Read `docs/review-round2/A-REPORT.md`**: status per ID, partial bullets, what was not verified, what needs Ali, notes for B, C and D, and QA numbers.

**Fixed**
- Shared header at 1024–1199 (WebKit: logo touched «الأسعار», up to −4.4 px on `/`), plus the `/` edge at 320 and the footer gap (`il.css`, `sections.css`, `V1Closing.jsx`).
- Tables: numbers aligned only in numeric cells; numbers and Latin names line up under Arabic headers (`is-rs`). On phones, cell content is wrapped in `<span>`, so "text + link + text" stays one block. That was a live bug on 5 pages (`build-guide.mjs`, `tools-slots.mjs`, `light-prices.mjs`).
- `/private`: gold primary button for المكثّف, tinted column on phones, spacing (`PrivatePage.jsx`, `private.css`). «دقيقتان للقراءة» (`components.js`).
- Student-story viewer flat on light pages (`stories.css`): it was the last gradient and blur.
- **Reading-position bug, live since P3, both engines.** After a contents link, closing the «الأقسام» sheet or the site menu with ✕/Esc threw the reader back to that section. The menu on `/` had the same jump after a `#` link. Cause: `history.back()` onto an entry whose URL has a #fragment, so the browser smooth-scrolls there about 200 ms after popstate. Fix in `src/lib/scrollLock.js` (`popOverlayEntry` holds the position for 900 ms when the close has no `then`; touch, wheel or key ends the hold) and `Header.jsx` (`keep: !then`).

**Verified (production):** 266 page loads (133 × 390/1440): 0 overflow, 0 errors. N15 suite on 12 pages: Chromium 132/132 and WebKit 132/132 after the fix (Chromium 120/132 before). Payment form with `start` mocked: 16/16. Seat line = DB (3/3) everywhere, none on private. Anon can read but not write the seat tables. The LMS bundle has the seat card in the old and the new admin. No-JS reading on 13 key pages. Copy guardrails across all 133 pages. SEO parity against the original baseline: every difference belongs to the SEO bundle's table or to P2–P4 (report, section 6). Selfcheck and header: report, section 7.

**Not verified:** real iPhone, real payment or sale moving the counter, signed-in admin save, analytics arrival.
**Needs Ali:** `recommend()` picker, «احجز مقعدك» on private packages, hub/sub-page split, refund/manual-payment seat handling (report, section 5).
**Blockers:** none.

# Round 2 · Session A (foundation): HANDOFF

**Spec (source of truth, read in full first):** `docs/review-round2/A-SPEC.md` (copy of `~/Downloads/fluentia-r2-A-foundation.md`).
Started 2026-12-21. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.
Sessions B, C and D start after this one and build on its components, so everything shared must be documented in
`docs/review-round2/SYSTEM.md` (created in P2, extended by P3 and P4): what it is, how to use it in BOTH page systems, copy-paste example.

## Where to work
- **Site:** private worktree `~/worktrees/r2-a-site`, branch `feat/r2-a` (cut from origin/main 2a89218). `node_modules` is a private copy, `.env.local` is there (never commit it).
- **LMS (P1 only):** make your own worktree `~/worktrees/r2-a-lms`, branch `feat/r2-a-seats` from origin/main. Never work in `~/projects/fluentia-lms` or `~/projects/fluentia-site` (shared trees, other sessions' WIP).
- Session «register-first» (`~/worktrees/register-site`, `~/worktrees/register-lms`) is finishing its last phase and may still push small fixes to both mains. Fetch and rebase before every push; when files overlap keep BOTH sides' intent, never revert theirs.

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
| P1 | **SEATS backend + LMS admin** (DB, functions, both admins) | TODO |
| P2 | **N13 foundation:** fresh SEO baseline, type scale, reading components, section headings, hero standard, in both page systems | TODO |
| P3 | **N15 navigation kit** wired into guide / article / journal / emails / glossary / interview pages + interview hero fix | TODO |
| P4 | **N4 + SEATS on the site:** one PackageCards / PackageCompare everywhere, live seat line everywhere | TODO |
| P5 | **N13 applied** to `/`, `/prices`, `/about` | TODO |
| P6 | **QA on production + `A-REPORT.md`** | TODO |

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
### P5 / P6 detail
- See spec «Apply the new system to the main pages now», «QA», «Report».

## Phase log

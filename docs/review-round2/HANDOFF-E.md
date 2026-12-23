# Round 2 · Session E (tracking, contact checks, final QA): HANDOFF

**Spec (read in full first):** `docs/review-round2/E-SPEC.md` (copy of `~/Downloads/fluentia-r2-E-tracking-final-qa.md`).
Started 2026-12-24, 01:00 Riyadh. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.
Where this file and the spec differ, this file wins (it carries Ali's standing rules).

## Where to work
- **Site:** `~/worktrees/r2-e-site`, branch `feat/r2-e`. This handoff lives here.
- **LMS:** `~/worktrees/r2-e-lms`, branch `feat/r2-e`.
- Both have a private `node_modules`. Never work in `~/projects/fluentia-site`, `~/projects/fluentia-lms`, or another session's worktree.
- **Other sessions push to the LMS main every few minutes** (platform-2 student pages, sentences, question standard, app 2.0). Edit only what your items need. Fetch and rebase right before every push, and keep BOTH sides' intent on a conflict. The site repo is quiet, but fetch there too.
- Read first: each repo's `CLAUDE.md`; site `docs/review-round2/SYSTEM.md`; for LMS DB or edge work `docs/claude/security-gate.md` and `~/.claude/projects/-Users-dr-ali/memory/index_db_security_gotchas.md`; the phase log below. The A, B, C, D reports are beside this file.

## Rules for every phase
- **Never run `vite build` / `npm run build` locally.** Vite DEV server, eslint, `check-imports` and single node scripts are fine. LMS pre-push: eslint AND check-imports.
- **Git:** stage precise paths, never `git add -A` / `.` / `-u` (the spec's commit block is overridden). Commit as `Round 2 E: <what> (<IDs>)`, then `git push origin HEAD:main`. Never force. Push = deploy: verify that production serves the new CONTENT (a 200 proves nothing), and for the LMS that `#root` renders.
- **DB:** back up first, every UPDATE returns its rows and you count them, soft delete only. New `security definer` functions follow `~/.claude/CLAUDE.md`. When you replace a function, start from the LIVE definition and keep its owner, grants, volatility and search_path. No long locks on hot tables. Never load-test production. Migrations go through the repo's own path, with the file committed (MCP `apply_migration` causes drift).
- **Edge functions:** read the live `verify_jwt` and keep it; download the live source and assert no origin/main line is missing from what you deploy; keep a rollback copy.
- **Never** send real emails, pushes or messages to anyone for testing. Two exceptions the spec asks for: ONE test email to hi@fluentia.academy, and ONE test lead (name «اختبار — احذف», phone 0500000000), soft-deleted afterwards with its id reported. Never pay for or top up anything.
- **Secrets:** never print a key or token in output, logs, commits or this file. Name it only.
- **Checkout is money:** no change to checkout links, `?src=`, the Moyasar flow, prices or pixel IDs. Tracking around it must never throw or delay it.
- **Privacy:** no name, phone, email, free text, link token or typed value in any URL, event property, replay or log. Nothing non-essential leaves the browser before consent.
- **Performance:** the site was tuned for LCP / CLS / INP on phones. No new blocking script; SDKs load lazily after consent.
- **Design:** flat solid colours only: no gradients, glows, blurs, decorative shadows, coloured side stripes. Tokens from `src/inner-light/il.css`. RTL logical properties, 390px first, 44px targets, 16px inputs, safe areas, no regex lookbehind, reduced motion, contrast ≥ 4.5:1.
- **Copy:** natural Saudi Arabic, Western numerals, Gregorian dates. No accreditation, guarantees, free trial CLASS, start dates, payment fees, Telegram, «VIP», volume discounts; never 208/260/312. Always «د. علي». «مرشدين أكاديميين» for practice sessions. Brand = طلاقة. No content is deleted, no SEO field changes.
- **SEE your work:** screenshots at 1440 and 390 (WebKit for the phone), open the PNGs, judge honestly, fix. Screenshots stay out of git, in `~/worktrees/_r2-e-shots/`.
- **QA browsers block analytics hosts** (GA4, TikTok, OpenAI, PostHog) and inspect what the page TRIED to send. When arrival at the destination must be proven, do one clearly marked run and record its time and id here, so the numbers can be cleaned.
- **Speed:** split slow checks into independent parts and run them at the same time in one tool call, up to 3 browsers. Aim for scripts that end in about a minute. Never skip a check to save time.
- **Disk is tight (about 9 GB free):** check `df -h ~`, keep files small, don't delete things you didn't create. Kill your dev servers and browsers when done. Put complex shell in a script file. `timeout` does not exist on this Mac.
- Don't launch subagents. At the end update this file (phase DONE, what was done, files, commits, blockers, decisions, what later phases need) and push it to the site main. Not verified = say so. Reply with at most 10 lines.

## Decisions by the orchestrator
1. **WhatsApp number: the spec's premise is outdated.** +966558669974 was BANNED on WhatsApp on 2026-12-21, and `CONTACT.whatsapp` was set to `null` on purpose in the site, the LMS and `_shared/contact.ts`. Filling it would put dead links in front of customers. So: do NOT fill it. Make every WhatsApp link read the one constant, make site and app agree on one value, prove (locally, not live) that setting a number makes the links appear, count the places, and put it under «تنتظر علي». `/renew` share button stays as it is.
2. **PostHog key exists.** The LMS already ships the public project key (EU) in `src/lib/monitoring.js`, and the join portal sends to the same project. The site uses the SAME project and key, so one person is one identity across site and app. It is a public client key. It stays consent-gated.
3. **First-party numbers for the admin page.** GA4 and PostHog can't be read from the LMS without private keys. P1 decides, with volumes, how «تحليلات الموقع» gets its data (existing tables first; a small consent-aware event store only if needed; watch the Cloudflare Functions 100k/day limit and DB write load).

## What we know
- Site: `src/lib/track.js`, `tiktokPixel.js`, `openaiPixel.js`, `attribution.js`, `experiment.js`, `src/utils/tracking.js`, `src/components/CookieBanner.jsx` (localStorage `fluentia_cookie_consent_v1`, event `fluentia-consent-updated`), inline Consent Mode v2 in `index.html`, static pages use `scripts/guide/track-inline.mjs`. Tags: GA4 `G-19G2SJ1WYL`, Google Ads, TikTok, ChatGPT Ads pixel. Cookie `fluentia_mkt_consent=1` is shared with the app domains.
- LMS: `src/lib/checkoutPixel.js`, `openaiPixel.js`, `join/lib/track.js`, `src/lib/monitoring.js` (PostHog + Sentry, lazy), `src/services/activityTracker.js`, table `analytics_events` (writes only through the `log_events` RPC allow-list), `crm_capi_events`.
- `/privacy` already mentions PostHog for the app. A slim cookie bar shipped on 12-22 (hero stage).
- Lead form: site sheet / `/register` → edge `register-interest` → `leads` → inbox in both admins. KV `ops-fallback-drain` handles outages.
- Voice: OpenAI, fal and ElevenLabs were all out of credit on 12-21 15:59. The shared chain is `_shared/voice-providers.ts`.
- `wrangler` is not signed in on this Mac as far as we could tell. Cloudflare may be reachable through the browser session.

## Phases
| # | Phase | Status |
|---|---|---|
| P1 | **N11 audit + design**: every tracker and event really firing per page type, broken / duplicated / missing; the event contract; identity, attribution and admin data design → `E-TRACKING.md`. No product code | DONE |
| P2 | **N11 site core**: one `track()` layer (GA4 + TikTok + PostHog), identity + UTM carry, consent banner, masked replay, `/privacy` | TODO |
| P3 | **N11 site events**: every event in the contract on every page, incl. what A to D built | TODO |
| P4 | **N11 data**: attribution columns on leads and students, first-touch / last-touch through every intake, data source for the admin page | TODO |
| P5 | **N11 app public pages** (`/try`, `/enroll`, `/join`, join portal, `/partners`…) on the same layer and identity; WhatsApp one-value; `/join` load error after a deploy | TODO |
| P6 | **N11 admin «تحليلات الموقع»**, old + new admin | TODO |
| P7 | **Site carry-over UI**: «راسلنا» position (1), careers print (2), mobile menu (7), «سجّل اهتمامك» sheet (8) | TODO |
| P8 | **Services**: N5 email, careers Turnstile (3), voice transcription (4), seats end to end (5) | TODO |
| P9 | **Final QA on production**, whole round, fix what fails (independent of P1 to P8) | TODO |
| P10 | **`FINAL-REPORT.md`**: every ID of the round re-verified live | TODO |

## Phase log

### P1 · N11 audit + design · DONE (2026-12-24, 01:45 Riyadh)
**Output:** `docs/review-round2/E-TRACKING.md`. Read it in full before P2 to P6; section 6 is the build list with file paths. Commit: @@HASH@@ (docs only, no product code, database only read).

**Done:** 29 pages on the site, app and join portal, each with no choice / refused / accepted, analytics hosts answered locally. Extra runs: body links, accepting and withdrawing by hand, token routes, and a deny-by-default run that found nothing missed. Read-only SQL for columns and volumes.

**Worst findings:**
1. Private link tokens reach Google before consent on `/m/`, `/i/`, `/join/meeting/`, `/careers/invite/` and `/checkout/welcome?ref=`. Sentry gets the token on app `/enroll/` and `/renew/` when an error happens.
2. Static pages (`/prices`, `/business`, guides, emails, tools) have no banner and set GA cookies even after a refusal.
3. On React pages a refusal doesn't stop Google's cookieless pings. App public pages and the join portal start PostHog with no consent.
4. `cta_click` works on `/` and `/start` only. Forms, 404, downloads, scroll, time and video are not tracked.

**Decisions:**
- No request to any analytics or ad host, and no tracking storage, before consent. GA4, PostHog and our own store need the analytics choice; TikTok, Ads and OpenAI the marketing one.
- One plain shared file, `public/t/fl-track.js`, for React and static pages, holding consent, banner and `track()`.
- New shared cookies on `.fluentia.academy`: `fluentia_ana_consent`, `flu_touch` (id + first/last touch), `flu_click`. `fluentia_mkt_consent` and the localStorage key stay.
- No event is renamed. Four mappings change (E-TRACKING 2.2).
- Admin page: existing tables for everything after the visit, plus a small `site_events` store through a database function for visits, CTAs, package interest and downloads. Not a Cloudflare Function.
- Visitor numbers count only people who accepted, and the page must say so.

**For later phases:**
- P2: send GA4 a cleaned `page_location` **and** `page_referrer`. Don't load TikTok on token routes. Confirm no edge function pays partners from `affiliate_clicks`.
- P2 then P4: the site must send `consent:true` before `tiktok-events-api` starts requiring it.
- P3: check that no live TikTok ad group optimises for ClickButton before removing it from `faq_open`.
- P4: `crm_leads` has 18 triggers, one sends ad events. No plain backfill UPDATE before reading them.
- QA filter: Google also uses `pagead2.googlesyndication.com`; name it in the block list.

**Not verified:** arrival inside GA4, TikTok or PostHog; real visit numbers; WebKit; PostHog replay content; items marked *(code)* in the audit.

**«تنتظر علي»:**
- Cloudflare Web Analytics is injected on all three hosts before consent. It is a dashboard switch and Cloudflare isn't signed in here.
- The Google Ads conversion label is missing from the code.
- `crm_capi_events`: 0 of 52 sent in 30 days, cause not investigated.
- Tokens already in GA4's records: delete them or expire old links?
- GA4 numbers will drop on the P2 deploy day, because only people who accept will be counted.

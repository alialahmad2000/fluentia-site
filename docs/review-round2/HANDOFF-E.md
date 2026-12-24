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
| P2 | **N11 site core**: one `track()` layer (GA4 + TikTok + PostHog), identity + UTM carry, consent banner, masked replay, `/privacy` | DONE |
| P3 | **N11 site events**: every event in the contract on every page, incl. what A to D built | DONE |
| P4 | **N11 data**: attribution columns on leads and students, first-touch / last-touch through every intake, data source for the admin page | DONE |
| P5 | **N11 app public pages** (`/try`, `/enroll`, `/join`, join portal, `/partners`…) on the same layer and identity; WhatsApp one-value; `/join` load error after a deploy | DONE |
| P6 | **N11 admin «تحليلات الموقع»**, old + new admin | DONE |
| P7 | **Site carry-over UI**: «راسلنا» position (1), careers print (2), mobile menu (7), «سجّل اهتمامك» sheet (8) | DONE |
| P8 | **Services**: N5 email, careers Turnstile (3), voice transcription (4), seats end to end (5) | DONE |
| P9a | **Final QA without a browser** (curl, SQL, code, text): SEO comparison on all URLs, old level names, contact constants, database arrival, routes, deployed versions, every ID of the round that can be proven this way. Fix what fails | DONE |
| P9b | **Final QA in a browser on production**: screenshots 1440/390, event matrices, the events never browser-tested (`purchase`, level test stage/result/share, careers step/submit), every ID P9a could not prove. Fix what fails. Start only when the Mac is calm (orchestrator decides) | DONE |
| P10 | **`FINAL-REPORT.md`**: every ID of the round re-verified live | DONE |

## Phase log

### P1 · N11 audit + design · DONE (2026-12-24, 01:45 Riyadh)
**Output:** `docs/review-round2/E-TRACKING.md`. Read it in full before P2 to P6; section 6 is the build list with file paths. Commit: ff836a7 (docs only, no product code, database only read).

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

### P2 · N11 site core · DONE (2026-12-24, Riyadh)
**Commits:** `de272f4` (private link tokens, shipped and verified first), `8b0bc6a` (the core), `d33afd1` (`/try` links back to their exact served form), `fdf74ff` (the cookie bar no longer counts as the page's largest paint), `feb326d` (home fetches the tracking file after first paint).

**Done**
- **One file, `public/t/fl-track.js`,** on React pages, `/tour`, `/support`, `/mac` and every static page: consent, the cookie bar, first/last touch, the shared id, and the fan-out to GA4, the Ads tag, TikTok, OpenAI and PostHog. The tag is written by `scripts/track-asset.mjs` (Vite plugin + `build-guide.mjs`). React uses it through `src/lib/fl.js`; the old helpers (`track.js`, `tiktokPixel.js`, `openaiPixel.js`, `attribution.js`, `experiment.js`, `utils/tracking.js`) kept their names and call it. `CookieBanner.jsx` is deleted.
- **Consent:** nothing loads before a choice. Refusing or withdrawing stops the tools and clears their cookies and storage. «إعدادات الخصوصية» / "Privacy settings" in the footers reopens the panel in place.
- **PostHog:** same public project key as the LMS, loaded after the page is idle and only with analytics consent. All inputs masked, personal text masked or blocked, no replay on checkout, private or token pages.
- **`/privacy`:** tools, categories and storage time, Arabic and English.
- `tiktok-events-api` is called only with marketing consent and carries `consent:true`, so P4 may start requiring it.

**Files:** `public/t/fl-track.js`, `scripts/track-asset.mjs`, `src/lib/fl.js` (new); `git show --stat 8b0bc6a` for the other 48.

**API for P3 and P5** (`window.FL`, global after the deferred script runs)
- `flTrack(name, props, std?, stdProps?)` = `FL.track`: GA4 + PostHog; with `std` also TikTok under that standard event. **Before the script has run** push `(window.flq = window.flq || []).push([name, props])`. Static pages: same call, or the `data-` listeners in `scripts/guide/track-inline.mjs`. React: `track()` from `src/lib/track.js`.
- **A new property must be added to `KEYS` in `fl-track.js`, or it is dropped.** That list is the privacy guard: no free text, names, phones or tokens.
- `FL.page()` after a route change (App and /tour already call it) · `FL.tt(event, props, opts)` · `FL.ttIdentify(user)` · `FL.oa(event, data, {event_id})` · `FL.adsConversion({value, currency, transaction_id})`.
- `FL.consent.get() / set({analytics, marketing}) / open() / on(fn)` · React: `allowed(kind)`, `whenAllowed(kind, fn)` from `src/lib/fl.js`.
- `FL.touch()` → `{now, first, last}` · `FL.visitorId()` (empty without analytics consent) · `FL.clickIds()` (marketing only) · `FL.clean(url)`, `FL.cleanPath(path)`, `FL.isPrivate()`.
- Shared cookies on `.fluentia.academy`: `fluentia_ana_consent`, `fluentia_mkt_consent` (180 days), `flu_touch` = `{v, id, f, l}` (90 days), `flu_click` (30 days).

**Checked**
- Production, 11 page types × no choice / refused / accepted: with no choice or a refusal the only outside request is Cloudflare's own beacon (below). After accepting, one page view per tool, and one more per route change. Locally also analytics-only and marketing-only, 20 page types.
- Checkout: phone → `start` → payment form → return page, 6 runs (hosts fine / blocked / failing, accepted / refused / no choice): same request and same form every time. `/register` 5 runs and the `/prices` sheet: one submission, thank-you shown, no name or phone in any analytics request. Payment form and backend writes were stand-ins; nothing real was sent.
- Token pages: 24 cases, 0 leaks. Replay: typed text shows only as asterisks in the decoded recording (project switch simulated on). Screenshots at 390 (WebKit) and 1440: the bar covers no menu, main button or «راسلنا».
- SEO parity, 138 URLs: only `/privacy`'s own text differs.
- Performance, phone size, median of 7: old build (before P2) and new build loaded in turns on the same connection, because this Mac was busy and separate runs were not comparable. LCP: `/` no choice 1784 → 1812 ms, `/` accepted 1848 → 1876 (18 loads each, hero version B; measured on the deployed build with the final home loader swapped in, before it shipped); `/prices` no choice 1580 → 1548 (7 loads each), accepted 1776 → 1760 (20 each). CLS unchanged (about 0.001 on `/`, 0 on `/prices`). Our own JS: `/` 358 → 367 KB, `/prices` 12 → 26 KB; that is the new shared file, about 14 KB compressed.
- Two slowdowns found by this check and fixed: the cookie bar was sometimes measured as the home page's largest paint (5.7 s, hero version B), so its slim text is now laid out word by word (same look, one hidden sentence for screen readers); and `/` fetched `fl-track.js` before its CSS (+0.2 s first paint), so on `/` only it now starts from the `data-defer-main` loader in `scripts/prerender-meta.mjs`, still before React. **P3: on `/`, `FL` exists only after load or the first touch; use `flTrack` / `flq` for anything earlier.**

**Decisions**
- **Who is asked again:** nobody who already chose. Replay and heatmaps are new, so they run only for people who choose from now on (`v:2` in the stored choice); an older "accept" gets page views and events only.
- gtag.js does not load on token pages at all, because it reads the raw address itself. `CompletePayment` goes through the server function with a clean URL.
- Google click ids stay in GA's address only with marketing consent. CV tools run no ad tools. `/status` has no tracker.
- The home test (`hero_variant`) is remembered only with analytics consent; someone who refused always sees version A.
- Partner click counts now include only consenting visitors. Checked: no edge function pays from `affiliate_clicks`.
- `/try` links: `utm_*` hold the real campaign when known, and `surface` then names the entry point. **P5: entry point = `surface`, else `utm_source`.**

**Limits**
- After a withdrawal, an event that was already queued while consent was on can still go out within about 5 seconds. Nothing new is recorded.
- Safari caps cookies set by a script at about 7 days, so first touch is shorter there. Without analytics consent the campaign lives only in the open page.
- `/tour` and `/checkout` have no footer; their choice is changed from `/privacy`.
- Not verified: arrival inside the GA4, TikTok, OpenAI and PostHog dashboards. The production build was not run locally; the live site is what was tested.

**For P3:** drop TikTok from `faq_open` (see P1's note first); `source_page` → `page_path` on static `cta_click`; `appointment_scheduled` on `/m/:token` is not sent, because that page runs no tools.
**For P4:** require `consent` in `tiktok-events-api`, pass `content_id`, `content_name`, `ttp`, `ttclid`, and confirm `TIKTOK_PIXEL_ID_V3` is the same pixel.

**«تنتظر علي»**
- **PostHog replay is switched off in the project settings** (the live project config says so). The site is ready; turn on "Record user sessions" there and recordings start. Heatmaps are turned on from our code and send now.
- **Cloudflare Web Analytics** still loads before consent on all pages: a switch in the Cloudflare dashboard.
- GA4 visitor numbers drop from today: only people who accept are counted.

### P3 · N11 site events · DONE (2026-12-24, Riyadh)
**Done:** the contract's events on fluentia.academy, mostly from one delegated block (section 9 of `public/t/fl-track.js`): time on page, scroll, CTA and package clicks, package and seat views, outbound, downloads, FAQ, form start, search (never the words), filters, story video. Per-page: form submit / error, `/executive` toggle, checkout submit / fail, level test question, 404, email template open and all-fields, CV download (fixed name `cv.pdf`), careers role / step.
**Commits:** `bfaf0dc` (events + matrix), then the matrix fixes and these notes. Live: `fl-track.js` checked for the new names, then the full matrix on production.
**Files:** `public/t/fl-track.js`, `src/lib/track.js`, `src/pages/**` (checkout, careers, executive, meeting, partners, join, level test, verbs, work, stories, elite, NotFound, v1), `src/{register,cv,inner-light,score-tools,components}`, `scripts/guide/{email-hub,email-page,emails,track-inline}.mjs`, `tools/site-events/matrix.mjs`.
**Tests:** coverage table in `E-TRACKING.md` §8 (with what was **not** tested). No real form, payment or message. No visual change, so no screenshots.
**Decisions:**
- One sender of `cta_click` / `package_cta_click` (the layer); the old page listeners were removed.
- `faq_open` no longer sends TikTok ClickButton: 21 ad groups and 19 Smart+ ad groups were read, none optimises for it.
- A choice in a form (the `/executive` radio) counts as `form_start`.
- Bank transfer receipt upload is not counted as `checkout_submit`. Moyasar config and flow untouched (submit is watched from outside).
- `quote_print` and `package_compare` dropped: nothing on the site to fire them.

**«تنتظر علي»:** GA4 Enhanced measurement is on and sends its own copy of some events (measured on production with collect requests answered locally: `file_download`, `form_start`, and `page_view` on a route change each went twice). In GA4 → Admin → Data streams → the web stream → Enhanced measurement, turn off **File downloads**, **Form interactions**, and under Page views **"Page changes based on browser history events"**. PostHog and TikTok are not affected.
**For later phases:** `tools/site-events/matrix.mjs` is ready for P9. On the phone CV page the PDF button is in the preview tab, and a sample CV asks before downloading.

### P4 · N11 data · DONE (2026-12-24, Riyadh)
**Done**
- `leads`, `crm_leads`, `students` have `first_touch` (written once) and `last_touch` (updated): UTM, referrer host, landing page, click id type, `direct`, time. A lead carries both to its CRM lead, and to the student when it converts.
- Every intake sends and saves them: register (and its Cloudflare fallback), lead forms, level test (and fallback), trial lesson, checkout, priority list, executive, meeting, advisor chat, «راسلنا» (and fallback), join application. Careers and partners are not leads: unchanged. The server saves the touch after the form's own row, in the background, 5 s limit, errors swallowed: it cannot fail or delay a form or a payment.
- `site_events`: consented visits, sent by `public/t/fl-track.js` (section 6b) in 1 to 2 small writes per page. 22 event names, fixed fields, no name, phone, email, typed text or IP. Rows are deleted after 30 days, daily totals stay. Limits: 30 events a call, 200 per visitor per hour, 20,000 a day. Nobody can read rows through the API.
- `site_analytics_report(p_from, p_to)`: totals, full admins only (restricted admins refused).
- `tiktok-events-api` needs `consent:true`, and the site now sends it the public key: **before today every site call to it was refused with 401**.
- `/privacy` says we keep this copy, for how long, and that the id and the source are saved with a form.

**Commits:** LMS `255f5a73` (database), `128264f0` (functions), `7199c6ec` (docs). Site: `9ecfcd6`, live in the build of `f35c29f`. (The build of `9ecfcd6` itself failed on another session's careers wording check, not on this work.)
**Migration:** `20261224201500_site_attribution_and_events.sql` (applied, file committed, drift 0 missing).
**Function versions** (`verify_jwt` unchanged): site-chat 5→6, level-test-submit 28→29, admissions-bot 18→19, trial-lesson 26→27, site-checkout 11→12 (another session has since deployed v13, which keeps this work), join-apply 15→16, tiktok-events-api 25→26 (JWT on), lead-intake 14→15, register-interest 6→7, sprint-public 7→8, guest-checkout 9→10.
**Files:** LMS `supabase/functions/_shared/touch.ts` + the 11 functions. Site `public/t/fl-track.js`, `src/lib/{attribution,siteCheckout,supabasePublic,tiktokPixel}.js`, `src/utils/tracking.js`, the form files, `functions/api/{register,chat}-fallback.js`, `src/pages/PrivacyPolicy.jsx`, `tools/site-events/matrix.mjs`, `scripts/test-lead-source.mjs`.

**Checked**
- Database, in transactions that were rolled back: first touch stays, last touch moves, a lead carries both to the student, a touch writes only the lead's own row (no message, notification, ad event or activity entry), limits hold, anon, students and restricted admins are refused.
- Functions: all 11 answered harmless calls after the deploy. No real form, payment or message was sent.
- Production: a visit with consent wrote its rows in Chromium and WebKit; a refused visit made no call. The 4 test rows were then deleted.
- Leaving the page still delivers the last write: tested on a local server in both engines.
- Form payloads on production, with the request caught before it left: register, checkout, meeting and executive carry the touch. Not opened in a browser: lead form, level test contact, advisor chat, «راسلنا», priority list, join application (bundle and server side checked only).
- `matrix.mjs` on production, both engines: 206 of 208 checks passed on the first run. The two misses passed on rerun: a slow click on the PDF button, and a card digit lost by the test's own fast typing (the test now checks what it typed). It also checks our own store now, and it never writes to the real table.
- `app.fluentia.academy` renders.

**Decisions**
- **No backfill.** Old rows have no landing page or time to restore, and `crm_leads` feeds ads, plans and alerts. Reports start on 2026-12-24.
- Without analytics consent a form sends only the source of the page view it was sent from: no first touch from an earlier visit, no visitor id.
- For a lead who first wrote to us in a DM, first touch means their first touch on the site.
- Our own store skips automated browsers. `window.FL_QA_OWN = 1` turns it on for a test.
- **An event or field must be in both lists**: `OWN_EVENTS` in `fl-track.js` and `_site_event_keys` in the database.

**Rollback**
- Site: `git revert` the site commit. The database and the functions work without it.
- Functions: revert `128264f0`, **but take `site-checkout` from the newest main** (another session changed it after), then deploy with the same `verify_jwt`.
- Database: `supabase/rollbacks/20261224201500_site_attribution_and_events.sql` removes the cron, triggers and functions and restores `crm_funnel`; columns and tables stay on purpose.

**«تنتظر علي»**
1. **TikTok server events are off:** the secret `TIKTOK_ACCESS_TOKEN` does not exist, and `TIKTOK_PIXEL_ID_V3` is not the site's pixel. Until both are set the function answers `not_configured`. The browser pixel is not affected, but `CompletePayment` from the welcome page goes only through this function, so **TikTok does not receive purchases today**. Create the token in TikTok Events Manager for pixel `D79DFR3C77UA3HU6E70G`, then set both secrets in Supabase.
2. **Meta server events are blocked on Meta's side:** `crm_capi_events` has 90 failures ("API access blocked", 17 of them purchases, last on 2026-12-15) and none sent.

**Known issue, not from this phase:** `scripts/predeploy-check.sh` stops on 13 old mentions of departed staff, so `npm run db:migrate` refuses. The pre-push hook does not run that part.

**For P5:** the app reads the same cookie: portal → `attribution.touch` and `attribution.visitor_id` on `join_applications` (the triggers are ready); `/try` `TrialLesson.jsx` → `touch` in the `lead` action body. Copy `touchPayload()` from `src/lib/attribution.js`. `site_events_log` already accepts `app.` and `join.fluentia.academy`.
**For P6:** `site_analytics_report` returns `from, to, launch, visitors_exact, min_group, labels, consented{visitors, events, by_day, pages, ctas, packages, downloads, sources, devices}, complete{level_test, leads, lead_sources, landing_pages, test_sources, meetings, checkouts, link}`. `consented` counts only people who accepted; `complete` comes from our own records and counts everyone: label them apart. Visitors are exact inside 30 days only (`visitors_exact`). Rates need at least `min_group` (20) people. Also reuse `lt_funnel`, `abot_admin_funnel`, `hr_careers_funnel`, `portal_staff_numbers`.
**For P7:** the one real test lead should show `first_touch` and `last_touch` on `leads` and `crm_leads`. That last step was not tested end to end with a real form.

### P5 · N11 app public pages, WhatsApp one value, /join load error · DONE (2026-12-24, Riyadh)
**Done**
- **Private links (first commit):** tokens in `/enroll`, `/enroll-b`, `/renew`, `/join`, `/join/group/s`, `/offer`, `/report`, `/r`, `/verify` no longer reach Sentry, PostHog or a pixel through URL, breadcrumb, referrer or title.
- **Same layer on the app's public pages and the portal:** `src/lib/visitorLayer.js` in the LMS is a byte copy of the site's `public/t/fl-track.js`. Same id, consent cookie and source. PostHog, Sentry, GA4, TikTok, OpenAI and replay wait for consent. The consent bar shows there for people who arrive directly; on personal links and in the portal it sits on top and covers nothing. «إعدادات الخصوصية» reopens it.
- **Trial events:** start, each question once, complete, signup. The source goes with the trial lead and the portal application.
- **Signed-in people:** the visitor layer switches off and their analytics run as before.
- **«تعذر تحميل الصفحة»**, three causes, all fixed: (1) an ad blocker stopping an analytics file used up the one allowed reload; (2) the portal's screens had no retry; (3) for a few seconds after a deploy a file can answer with an error, and Safari repeats that error even after a reload. Now the file is fetched again first, then one guarded reload, no loop.
- **WhatsApp:** stays `null` (decision 1). All three constants agree. The number is read in 3 places: site 2 (`src/lib/whatsapp.js`, which nothing calls, and `src/register/form.js`), app 1 (`GuestShell` footer), edge functions 0. With a made-up number on a local server the links appeared on `/register`, `/partners/terms` and `/try`. `/renew` share button untouched.

**Commits:** LMS `4f9554c1` (tokens), `1ad56ea2` and `c71f33b5` (load error), `abb59321` (layer, consent, WhatsApp check). Site `a9b1ba9`. App live 10:00 (`my17kc0u`). Portal live 10:05 with the build of `2e4832d7`, which contains this work: Cloudflare left the portal builds of `abb59321` and `811f4a15` «in progress».
**Files:** LMS `join/{app,main}.jsx`, `join/components/Shell.jsx`, `join/lib/{attribution,track,layer}.js`, `src/App.jsx`, `src/features/guest/*`, `src/lib/{errorTracker,monitoring,openaiPixel,visitor,visitorLayer}.js`, `src/pages/partners/PartnersLanding.jsx`, `src/pages/public/{enroll,enroll-b,join,renew,group-open,trial}/*`, `src/utils/affiliateTracking.js`, `scripts/{check-contact,check-public-layer}.mjs`. Site `public/t/fl-track.js`, `src/pages/PrivacyPolicy.jsx`, `tools/site-events/app-matrix.mjs`.

**Checked on production**
- `app-matrix.mjs`, WebKit 390 and Chromium 1440: 274 of 274. Coverage: `E-TRACKING.md` section 9.
- `/join`, `/join/group`, `/join/:token` and the portal in WebKit iPhone: 10 of 10 each before the work; `/join/group` 8 of 10 after the second commit's deploy, which exposed cause 3; 10 of 10 each after the last deploy. Tabs opened before the deploy: typed text kept, all 5 page moves fine, no error screen.
- The site's own `matrix.mjs` with the new layer, WebKit: 104 of 104.
- No token left 9 app routes or the portal, with and without consent.
- Test student signed in through a generated link (no email): `/student` and the curriculum render, PostHog and Sentry start, no consent bar.
- **Not tested:** a real iPhone; a real trial lead or portal application end to end; later portal steps. Activity metrics were not compared before and after.

**Decisions**
- On personal links the browser no longer sends TikTok `InitiateCheckout` (`/enroll-b`, `/renew`) or OpenAI `registration_completed` (`/enroll`, `/join/:token`).
- `try_view` and `try_step` count only people who accept, so those numbers drop from today. Guest errors reach Sentry only with consent; `client_error_log` still gets them.
- The partner code `flu_ref` is kept without consent because the partner's commission depends on it. The portal keeps the application link in `fj_go` on its own host.
- After sign-out the visitor layer stays off until the next full page load.

**«تنتظر علي»**
1. A working WhatsApp number. Then set it in the three constants and run `node scripts/check-contact.mjs --site <site path>` in the LMS.
2. How long a partner code counts: the site cookie keeps 60 days, the app and the partner terms say 30. Not changed.

**Known issues, not from this phase:** two unit tests fail in the LMS (`duration.test.mjs`, `writingBrief.test.mjs`). The contact email differs: site `hi@`, LMS `hello@`.
**Disclosure:** the public PostHog key and the public Supabase anon key were printed in this session's output by mistake. Both are in every page the site serves; no secret key was printed.

**For everyone:** after changing `public/t/fl-track.js`, copy it to the LMS `src/lib/visitorLayer.js` and run `node scripts/check-public-layer.mjs --site <site path>`.
**For P6:** app and portal visits go to `site_events` with `surface` = `app` or `join`, so the page can separate them from the site. No real app row was written: the tests answer that call locally.
**For P9:** run `app-matrix.mjs` as well as `matrix.mjs`.

### P6 · N11 admin «تحليلات الموقع», old + new admin · DONE (2026-12-24, Riyadh)
**Done** (old admin ✓ `/admin/site-analytics` · new admin ✓ `/staff/sales/site`, both full admins only)
- One shared page `src/features/siteAnalytics/`: consented visitor funnel, level test / leads / meetings / checkouts from our records (shown apart, never divided across), top pages and CTAs, packages, downloads, conversion per source (first and last touch), 7/30/90/custom with the previous period, «البيانات من 24 ديسمبر», no percentage under 20, loading / error / empty states. No duplicate: AdminAnalytics, LeadFunnelWidget and CrmIntelligence show none of this; the stale "2 of 134" note is corrected.
- Migration `20261225020000_site_analytics_admin_page.sql` (rollback beside it): funnel and source conversion in `site_analytics_report`, staff browsers left out (`site_internal_visitors`, `site_visitor_mark_internal`, `src/lib/markInternalVisitor.js`), QA level tests (`test`, `v2_test`) and test-lead checkouts left out, crawlers dropped in `site_events_log`. Applied with psql + history row (`supabase db push` refuses on old remote-only versions). The orchestrator pushed the file alone as `03d60b8a`.

**Commits (LMS main):** `45e859ef` page, `6953ec44` and `7db483d9` keep the open sales tab in sight.

**Figures vs direct SQL** (2026-11-25 to 12-24, as full admin, all equal): visitors 5=5, level test visitors 0=0, paid visitors 0=0, page views 15=15, top pages sum 15=15, CTA clicks 0=0, downloads 0=0, level test started / completed / contact 78 / 36 / 36, site leads 31=31, all leads 328=328, meetings requested / confirmed 42 / 0, checkouts started / paid / refunded 48 / 1 / 1. New traffic since then shows 6 visitors.

**Checked**
- Production, full admin (generated link, no email): old admin 1440 and 390, staff 1440 and 390. No overflow, no target under 44px. Old themes night, aurora, minimal and the staff light theme read well (local, plus made-up rows intercepted in the browser to see full tables; nothing written).
- Refused: test student is sent to `/student` on both addresses and gets 403 from the RPC; trainer, anon and restricted admin refused in SQL.
- eslint, `lint:ci`, check-imports, check-admin-nav, migration drift pass. `npm run security`: standing findings only.
- **Not tested:** a real iPhone; a real staff browser writing its row to `site_internal_visitors` (the call was seen with the right id and intercepted; table has 0 rows).

**Decisions**
- Level tests count `v1` + `v2` over calendar days (`lt_funnel` counts `v2` over rolling days; equal within 30 days).
- A staff browser is only marked once it has an analytics-consented visitor id; without one it sends no visitor events anyway.
- Menu: inside «أدوات المبيعات» and pinned (the sales group was at its size limit).

**For P9:** open both pages again after real traffic: funnel steps above 0 and percentages (from 20 visitors) have only been seen with made-up rows.
**Seen, not from this phase:** both admins showed the red banner «الأوتوبايلوت متوقف» for hours (Mac load average 200 to 900).

### P7 · Site carry-over UI (items 1, 2, 7, 8) · DONE (2026-12-24, Riyadh)
**Done**
- **1 «راسلنا»:** never rests on text now; round icon on phones when space is tight, hides while scrolling, re-checks after fade/slide-ins. Production, WebKit 390x664 / 375x667 / 390x844, four scroll stops on 13 pages (business, prices, private, executive, about, adults, stories, careers, meeting, work-english, emails, tools/cv, elite): the only overlap was /elite (text sliding in after placement), fixed in `e25c68f` and re-run clean on /elite, /private, /business. It steps aside (hidden) where no free spot exists. Not every public page was scanned.
- **2 careers print:** no code change. WebKit, signed pledge (mocked) 390 + 1440: the tap calls `window.print()` with the page fully loaded and starts no request; print view hides chrome, no overflow. A real Safari print dialog cannot be tested headless.
- **7 menu:** 129 AR pages carry the identical shared menu, 11 EN pages the English one (static scan); /elite had none and now has the shared header. «دخول الطلاب» now closes the menu. Open / same items / X, Esc, back / scroll lock / not covered: WebKit iPhone 13 (before `c3c060e`) and Chromium Pixel 7 (after) on the templates. Every item tapped on /, /prices, /private (WebKit) and /prices (Chromium); homepage «اشترك الحين» lands on #fx-pricing in both. Full-screen sheet, so "tap outside" does not apply.
- **8 sheet:** «الآيلتس» package chip gone (old `pkg=ielts` links map to private + goal ielts), الفردي المكثّف first under its full name (one line at 390), pre-selection, inline Arabic errors, short/wrong phones refused, +966 accepted, double tap sends once. iPhone SE 375x667: «أرسل طلبي» reachable at every scroll in the sheet.
- **Events:** `generate_lead`, /register success, `form_error` (429 and both endpoints down) now in `matrix.mjs` (`--only=register`, "register rate", "register down"): 14/14 on WebKit.

**The one real test lead** (2026-12-24 19:28 Riyadh, menu on /prices, `?utm_source=qa_p7`): `leads` `e3493c35-8de3-43c1-849e-4239e6599f96` with pkg intensive, goal work, evening, call, from=menu (in `form_extra`; `source` is `register`), first_touch + last_touch. Attached to `crm_leads` `c18ec987-1f47-4a61-95a8-a68ebea436fc` (old CRM-11 test row, soft-deleted since 2026-10-12) with first/last touch. Staff notification and email: `register_alerts` 14, both sent. Nothing is sent to the lead. "Soft delete": `leads` has no `deleted_at`, so `is_test` false → true on leads, crm_leads and alert 14; the CRM row was already deleted.

**Commits (site main):** `f1a07cc`, `c3c060e`, `e25c68f`. No LMS, DB schema or edge change. `fl-track.js` unchanged.

**Open (needs a decision, not changed)**
- A person whose CRM lead was soft-deleted and who registers again is attached to the deleted row: staff get the alert, but the lead stays hidden in the CRM. Fix would be in the LMS (`register-interest` / lead merge).
- **Not tested:** a real iPhone or Android; the on-screen keyboard over the focused field; Playwright WebKit opens no tab from «دخول الطلاب» even with page JavaScript off (Chromium does), so check that one tap on a real iPhone.

**«تنتظر علي»** (noted before P8)
- Soft-deleted CRM leads stay hidden when the person registers again. Counted 2026-12-24 by phone, forms sent after the deletion: 1 real person, `crm_leads` `e00436ec-1db2-420c-bb45-8114b48f5cca`, deleted 2026-12-05, registered again 2026-12-09, plus our own test row. Nothing restored. Recommendation: a new registration should bring the lead back to the CRM as new.

## P8 · Services (N5, carry-over 3, 4, 5) · DONE (2026-12-24, Riyadh)
**Done**
- **N5 email:** one test from noreply@ through `send-email` (`email_log` id 2591, source `round2-e-n5-delivery-test`). It **arrived in the fluentia.sa@gmail.com Inbox** (seen in Chrome /u/1), so the hi@ route works. MX, SPF, DMARC records intact. Every literal `mailto:` checked on /, /prices, /privacy, /terms, /careers is hi@; no `ali@` there. The routing rule screen itself was not opened (API token gets 403).
- **3 Turnstile:** code ready and live, **check still off** (no widget or keys). Form stays usable if the widget fails; server uses its own secret `HIRING_TURNSTILE_SECRET` and lets applicants through, with a tighter rate limit, when the check cannot run. `hiring-interview` v51, verify_jwt stays false. New careers bundle seen on production.
- **4 Voice transcription:** free fallback to our Workers AI whisper for signed-in students' speaking tools, secret `STT_STUDENT_CF_CAP=5000` (0 = off), 8 functions deployed. Live test with the test student on `library-shadow-score`: 200 with a correct transcript. Hiring had used about 8000 neurons that day, so students get no fallback until 03:00 Riyadh. The other 7 functions were not called live.
- **5 Seats:** `seat_counters` asas 3, tamayuz 3. The same «باقي 3 مقاعد» on /, /prices, /checkout/asas, /checkout/tamayuz, /waves. Admin path proven in a rolled-back transaction (`seat_counters_set` 2 / 0 changed both public sources); live values never changed. The admin button itself was not clicked. No code change.

**Commits:** site `da14edc`, `a63640a`; LMS `fbc9ff5a`, `a14f8fc9` + changelog.

**«تنتظر علي»** (added by P8)
- Cloudflare → Turnstile → add widget (hostnames fluentia.academy, fluentia-site.pages.dev, mode Managed). Site key → Pages project `fluentia-site` variable `VITE_TURNSTILE_SITEKEY` (Production and Preview), redeploy; **then** the secret → Supabase edge secret `HIRING_TURNSTILE_SECRET` (never `TURNSTILE_SECRET`, it is shared with other forms). Or give the API token Turnstile:Edit.
- AI credit: OpenAI, fal, ElevenLabs are still empty; AI voice output (TTS) stays down.

**Seen, not fixed:** `library_shadow_attempts` got no row from the live test (latest row 2026-07-19); `ai_usage` still logs a whisper-1 cost when the free fallback served; `RESEND_API_KEY` in the local `.env.backend` is invalid (production sending works).

## P9a · Final QA without a browser · DONE (2026-12-24, Riyadh)
- Results, one row per ID: `E-QA.md`. PASS: WhatsApp. FAIL: carry-over 3 (Turnstile off, needs Ali's keys). Everything else NEEDS BROWSER with the passed parts and the exact thing to look at (P9b).
- SEO: no Round 2 regression (152 URLs; differences explained in `E-QA.md`).
- Fixed, pushed, confirmed live: `fa62889` (/support, /mac loaded a day-old measurement file), `0050a7e` (privacy names the transcription services).
- P9b first: no `app`/`join` rows in `site_events` yet, and the CV article's tool button was not identified.
- Blocker: Turnstile keys (P8 «تنتظر علي»).

## P9b (browser half of the final QA, production), DONE 2026-12-25
- **site_events:** not a fault, only no consenting visitors. Accepted consent on A/try, join, /checkout/asas: rows 33 to 36 arrived, then deleted (the only DB change).
- **Results:** per ID in `E-QA.md`. NOT TESTED: N6 filters (one story), N12 and Carry 2 (real Safari print), Carry 4, GA4 / TikTok / PostHog dashboards, keyboard-open on a real iPhone, seat decrement on a real payment.
- **Fixed:** site `6d672bd` (/emails long blank, N9), `3f70cb0` + `26cc8ed` + this commit (event matrices); LMS `90eee216` (sign-in help link to hi@, N5), `e6bc1894` (changelog).
- **Blocker (needs Ali):** Carry 3 stays FAIL, Turnstile keys.
- **Security note:** while listing env key names, a script of this phase printed the values of `SUPABASE_DB_URL` and `SECURITY_LINT_DB_URL` (from `~/projects/fluentia-lms/.env.local`, they hold DB passwords) into the local session transcript. Not sent elsewhere. Rotate the DB password (a rotation was already pending).
- **Recommendations:** remove the em dash in the A/try button; a restricted test admin cannot see full-admin figures, so those rest on P6.

## P10 · FINAL-REPORT.md · DONE (2026-12-25, Riyadh)
- **Output:** `docs/review-round2/FINAL-REPORT.md` (29 rows, 18 items under «تنتظر علي», tracking findings, links). Docs only; no code, database or setting changed; nothing submitted or sent.
- **Live recheck:** curl (143 sitemap URLs + JS), app bundle crawl, headless WebKit with analytics and writes blocked. No disagreement with `E-QA.md`. WhatsApp is listed WAITING FOR ALI (stricter than E-QA's PASS for the empty constant).
- **Not rechecked:** email delivery, admin screens (no sign-in), the certificate page, event matrices, screenshots.

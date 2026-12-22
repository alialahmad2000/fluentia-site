# Hero stage, navy header, chat look, outage recovery: handoff

Spec (approved, binding): `docs/hero-stage/SPEC.md`. Its appendix is the approved design source.
Worktree: `~/worktrees/hero-stage`, branch `feat/hero-stage` (this one belongs to this task alone). Site: fluentia.academy, Cloudflare Pages auto-deploys `main`.

## Phases
- [x] P1 DONE (2026-12-22, `2956050`): Part A, hero. See Log.
- [x] P2 DONE (2026-12-22, `dbf4fea` + `64087a9`): Part B, navy header. See Log.
- [x] P3 DONE (2026-12-22, `cadbe7c`): Part C, white chat panel over a navy dim, compact height, white launcher. Pushed to `feat/hero-stage`. See "P3" in the log.
- [x] P4 DONE (2026-12-22, `1842cf7` on `main`): Parts A-C checked, fixed, shipped and verified live by content. See "P4" in the log.
- [x] P5 DONE (2026-12-22, site `c73cbb0`, LMS `35705b32` + `3d6671be`, both on `main`): Part D, outage recovery, live and proven. See "P5" in the log.

## Rules for every phase
- Fully autonomous. Do only your phase. Update this file at the end (done, files, commit, numbers measured, open points) and push.
- Stage exact paths, never `git add -A`. Never force-push (`--force-with-lease` on `feat/hero-stage` only, after a rebase). `main` only in P4 and P5, always `git fetch && git rebase origin/main` first, and check that files you changed were not changed on main meanwhile.
- Never touch other worktrees or `~/projects/fluentia-*`.
- Temporary files, screenshots and scripts go in the session scratchpad; "before" shots that later phases need go in `~/Downloads/fluentia-hero-live/before/`. Disk is tight (about 6 GB free): delete `dist` copies and big traces when done. One build at a time.
- Complex shell goes in a script file, not a long one-liner.
- Look at real screenshots (Read the PNG). Code that "should" work is not evidence. Browser tools: Playwright with Chromium and WebKit; `tools/inner-light/*` has parity, selfcheck and shot scripts.
- Flat solid colours only: no gradient, glow, glass, decorative icon, emoji. Western numerals. Arabic page is RTL: inline-start is the right. No regex lookbehind (old Safari).
- No founder or personal name, no payment fees, no start dates, no new claims or numbers.
- `npm run build` must pass before each push.

## Facts found at setup (2026-12-22 06:40)
- Base: origin/main 0bdbffa. Round 2 A-D and the employee SEO run all marked their last phase done, so nothing is known to be in flight. Re-check with `git log origin/main` anyway.
- `/` = `HOMEPAGE_VERSION = "light"` in `src/App.jsx` -> `PreviewLight.jsx` -> `DawnHero.jsx` with `copy` -> `PreviewHeroView`. Without `copy` the same file still serves `/home-dark` and the older pages: do not break them.
- `/home/dawn/plan-*` is also used by the non-copy hero in `DawnHero.jsx` and by `src/pages/cinema-preview/More.jsx`: remove the homepage's preload and usage, keep the files.
- A/B test: `docs/homepage-swap/AB-TEST.md`, `src/content/heroTest.js`, inline script in `index.html`.
- Header lives in two places: `src/pages/next/Header.jsx` (homepage) and `src/inner-light/shell.js` + `nav.js` + `menu.js` (React inner pages and static guide pages through `scripts/guide/light-template.mjs`). Read `docs/review-round2/SYSTEM.md` for the sticky section bars.
- Chat: `src/chat/*`. The launcher moves by `transform` to avoid buttons (fix `29806ec`) and must keep doing so.
- Part D is NOT done: `docs/site-chat/REPORT.md` (LMS repo) says a message caught in KV waits for a manual run of `scripts/register-replay.mjs`, with no staff alert.

## Notes for P5
- Suggested mechanism (choose a better one if you find it): `pg_cron` in Supabase every 5 min -> `pg_net` -> a Pages Function guarded by a dedicated shared secret, which lists KV once and stops if nothing is pending, else forwards the entries to a Supabase edge function guarded by the same secret. The cron lives in the database, so it starts again by itself exactly when Supabase recovers, and the service role key never leaves Supabase. Check KV free-plan daily list/read limits against 288 runs a day.
- LMS work needs its own worktree from the latest `origin/main` of `~/projects/fluentia-lms` (e.g. `~/worktrees/hero-stage-lms`), its `CLAUDE.md` read first, changelog in `docs/claude/changelog/2026-12.md`.
- Before any edge deploy: read the live `verify_jwt` and keep it (`site-chat` = off), and check that the local file is not missing any line of the live version. New crons use the `_cron_guarded` wrapper. New SECURITY DEFINER functions: guard or revoke from public, anon, authenticated. Migrations applied through MCP create drift: keep the migration file name equal to the ledger version.
- wrangler: `env -u CLOUDFLARE_API_TOKEN npx wrangler ...`. KV namespace id is in REPORT.md. `~/fluentia-autopilot/.env` holds the service key: never `source` it, never print it. A new Pages secret needs a redeploy.
- Do not open, answer or change the real visitor thread. Leave `qa_p0_outage` in KV and out of real data. QA mails only go to the staff address the feature already uses; never to a test or `@fluentia.academy` mailbox that does not exist.
- Nothing in QA may message a real visitor or student. Never load-test production.

## Log

### P1, hero (commit `2956050`, not on `main`)
**Done:** new first screen on `/` (`HeroStage.jsx` + `hero-stage.css`), prerendered as finished scene 1; switch `HOME_HERO` in `src/content/heroView.js` (`README.md` here); A/B entry in `docs/homepage-swap/AB-TEST.md`.
**Files:** those four (plus `README.md`), `PreviewLight.jsx`, `NextLanding.jsx` (`heroSlot`), `DawnHero.jsx` (two `export` words only), `src/chat/launcher.js` (`[data-chat-avoid]`).
Class prefix is `hstg`: `hs-` collides with `dawn.css`.

**Before shots and method:** `~/Downloads/fluentia-hero-live/before/` (`method/measure.mjs <url> 7`; `serve.mjs <dist> <port>`; `pw.mjs` borrows Playwright from `~/projects/fluentia-lms`). After shots: `~/Downloads/fluentia-hero-live/after-p1/` (8 sizes, Chromium + WebKit, 3 scenes, `?h=a|b`).

**LCP / CLS**, local build, 7 runs, median, third parties blocked. Old and new measured the same morning; the machine was shared, so compare within a row only.
| | LCP old -> new (ms) | CLS old -> new |
|---|---|---|
| phone 390, 4x CPU, 1.6 Mbps, A | 936 -> 880 | 0.0175 -> 0.0007 |
| phone B | 932 -> 876 | 0.0181 -> 0.0007 |
| desktop 1440, 10 Mbps, A | 276 -> 256 | 0.0080 -> 0.0107 |
| desktop B | 268 -> 260 | 0.0081 -> 0.0056 |
| phone A at 900 kbps (font arrives late) | - | 0.28 -> 0.052 |

(The first baseline run, under heavier load, read phone LCP 1488: `before/lcp-cls-before.jsonl`.)

**Checked:** no horizontal scroll at the 8 sizes; 1280x720 shows tabs and the whole gold card; B is one line at 390 and 1440; card height equal across scenes at 11 widths (320-1920); autoplay one round then stop, pauses (hover, focus, off screen, hidden tab), tap stops; reduced motion; keyboard; no console or hydration errors (only blocked third parties); text contrast AA (scene 1); `/home-dark`, `/home-v1`, `/join` pixel-identical to before; `HOME_HERO="phone"` pixel-identical to the old hero.

**Open / not matching:**
- **First visit on a phone or tablet, the cookie card covers the tabs or the gold card** until answered (390, 360: first screen; 768: after a small scroll). From 1024 up it is moved to the copy side. `CookieBanner.jsx` was not changed; P4 decides whether to make it slim on `/` below 1024. The chat launcher covers nothing.
- Header is a stopgap (block at the top of `hero-stage.css`): smaller brand than the design, and at 400 px and below no wordmark and no gold CTA; menu button outlined. **P2 replaces it.** Launcher and chat panel look: P3.
- The design was drawn at 1440 and phone width. At 1024-1200 the adults link wraps to a second row. The card is about 25 px taller than the design on phones (room for the two-line explanation of scene 3, so the height never jumps).
- On phones the headline and paragraph reserve their final height (`min-height` near the top of the stage section) against the late-font jump. Re-check if either text changes.
- Not tested on a real iPhone, nor on Safari older than 16.
- `npm install` was needed once in this worktree (`jspdf` missing); lockfile unchanged.
- `origin/main` is 5 commits ahead (none touches P1's files, but `vite.config.js` and `vite.ssr.config.js` changed): after P4's rebase, rebuild and re-look.
- `AB-TEST.md` dates the layout change 2026-12-22; P4 corrects it if the release is later.

### P2, navy header (commits `dbf4fea` WIP + `64087a9`, not on `main`)
**Done:** one flat navy header on the homepage, React inner pages, inner-light shell pages, guide pages and articles; same at top and scrolled; gold 2px underline on the current page; gold focus ring (cream on the gold button). Height 68px below 1024, 84px from 1024, plus safe area (`--il-head-h`, `--hstg-head`). Phone menu keeps its structure, top row matches. P1's stopgap block is gone. Sticky bars and the progress bars sit under the new height. Header text and links unchanged.
**Theme colour (decision):** `#0F1B2D` on every page with the navy header (`HEADER_THEME_COLOR` in `routes.js`, plus both prerender templates and 404). Checkout, `/status`, `/support`, `/mac` and the app shell stay cream. `html`/`body` stay cream; `site.webmanifest` untouched. `parity.mjs` and `selfcheck.mjs` now accept this.
**Files:** `inner-light/{il.css,menu.js,routes.js,index.jsx}`, `preview-light/{sections.css,hero-stage.css}`, `journal/gallery.css`, `scripts/prerender-meta.mjs`, `scripts/guide/light-template.mjs`, `tools/inner-light/{parity,selfcheck}.mjs`, `docs/hero-stage/README.md` ("Header (part B)").

**Checked:** 9 pages x 1440/1024/768/390/360 x top/scrolled/menu, Chromium + WebKit: no horizontal scroll, no console errors, header 68/84. 17 widths for header fit. Anchor jumps on 13 pages: nothing hidden (min 9px). Sticky bars flush. Keyboard (skip link, ring, Enter/Escape). Contrast AA. `HOME_HERO="phone"` still decent. `/checkout`, `/elite`, `/home-dark`, `/home-v1`, the `/join` and `/start` archives, level test running, meeting pay: pixel-identical to the P1 build at 1440 and 390. Parity vs a P1 build: 138 URLs, 0 failed.
**LCP / CLS on `/`,** phone 390, 4x CPU, 1.6 Mbps, 20 alternating pairs, loaded machine: LCP 932 -> 932 ms (paired median -22), FCP 604 -> 610, CLS 0.0007 -> 0.0007. Desktop (7 runs, not paired): LCP 264-272, CLS 0.008-0.010.

**Open / not matching:**
- Not tested on a real iPhone. iOS 26 Safari is reported to ignore `theme-color` and take the fixed header's colour; not verified on a device.
- `/private` at 360 shifts 0.015-0.021 when the fonts arrive late. The P1 build does the same; the higher value came up more often with the new header (7/10 vs 2/10).
- `/careers` uses the site header, so it is navy now. Its own chat row is unchanged; the chat step was not opened (needs a real form submit).
- Phone header is not in the approved design: kept the gold button and the labelled menu. On `/` the button still appears only after scrolling. English pages below 430px show the menu as an icon.
- Local only, same on the old build: `selfcheck` 9 failures (checkout elite / full-fluency links, `/checkout/welcome`, `/partners/submitted` 404 on a static server); `parity` against `baseline-p4` 69 failures (content drift since that baseline).
- P4: `origin/main` has moved further (no file overlap with this branch at P2's end). Rebase, rebuild, look again; new pages there get this header too.

### P3, chat panel and launcher (commit `cadbe7c`, not on `main`)
**Done:** Part C on the React pages and the static guide pages. From 760px: white 372px panel, `#C3CCD8` border, 22px radius, one shadow, navy dim (click, Esc or × closes), height = content up to `min(620px, 100% - 48px)`. White header; visitor bubble navy, team `#F1F3F6`, system note plain grey, send navy. Phones keep the full-height sheet. Launcher white with navy border. No change to copy, storage, network or security code.
**Behaviour changes that came with it:** Tab is trapped at every width and `aria-modal` is always true; Esc is heard on `document`; an overflowing conversation is a Tab stop; the second click of a double-click on the dim does not close.
**Files:** `src/chat/{chat.css,panel.js,launcher.js}`, `docs/hero-stage/README.md` ("Chat (part C)").
**Checked** (Chromium + WebKit, backend mocked in the browser, nothing sent to it): `/`, `/prices`, a guide page, an article at 1440x900, 1280x720, 768x1024, 390x844, 360x740, closed / new / short / long; contact step, bad contact, pending, send error, loading, load failure, closed thread, email form, multiline; `/en/business`. Esc, ×, dim, phone back gesture; focus in, held, returned; no scroll jump; Chromium layout shift 0 on desktop. No console errors, no horizontal scroll, `npm run build` passes. Homepage scroll sweep (Chromium only, 7 sizes): no visible button, tab or the gold card covered.

**Open / not matching:**
- Not tested on a real iPhone.
- Input border `#AAB4C2` (2.1:1) and chip border `#C9D1DB` (1.5:1) follow the design and are under the 3:1 non-text figure. Text pairs pass AA (lowest 5.4:1).
- New conversation shows 4 topic chips (design drawing has 3; copy unchanged). Disabled send looks like enabled, as drawn. The contact step's «أرسل» went gold -> navy.
- Launcher is 48px at 16px (not 52/24) on phones and on screens under 740px tall, so it clears the gold card at 1280x720.
- Launcher hides at the top of the guide page at 1280x720 and of `/en/business` at 1440x900, where the contents column fills its corner (same avoidance logic as before; not compared against the old build).
- At 360x740 it can rest on 15% of one footer text link (the existing under-a-quarter rule for links).
- Desktop page behind the dim still scrolls with the wheel (no scroll lock, to avoid layout shift).
- P4: `origin/main` had no changes in `src/chat`, `scripts/guide`, `src/main.jsx` or `scrollLock.js` at P3's end.

### P4, whole check and release (on `main`: `1842cf7`, 2026-12-22 19:10)
**On main after the rebase** (the hashes above are pre-rebase): spec `79fa78c`, P1 `a365443`, P2 `bd40da9` + `489febc`, P3 `1bba41b`, P4 `1842cf7`. No file overlap with what `main` gained (up to `f0dde40`).
**Fixed:**
- First visit: the cookie card on `/` is a slim bar at the bottom edge (136px on phones, was 259 at 390 and 285 at 360; 116px from tablet up). CSS only, in `hero-stage.css`; `CookieBanner.jsx`, its words, choices and consent logic are unchanged.
- The page behind the chat dim is held still (`panel.js` cancels wheel, touch and scroll keys with nothing to scroll in the panel). No scroll lock, so no jump and no layout shift.
- The seam at the left edge of the F (real) is gone.
- 1024-1239px: the three hero actions stay on one row.
- Launcher: homepage footer links (`.fx-footer a`) are never covered; where the 52px button found no free spot it now tries the 48px one in the corner first (the guide page at 1440x740 had lost the launcher compared with production).

**LCP / CLS on `/`,** same machine, `after/lcp-cls.jsonl` (7 runs, median; before = `main` at `f0dde40`):

| | LCP ms | CLS |
|---|---|---|
| phone A | 916 -> 824 | 0.0176 -> 0.0009 |
| phone B | 920 -> 824 | 0.0181 -> 0.0007 |
| desktop A | 268 -> 260 | 0.0079 -> 0.0101 |
| desktop B | 268 -> 256 | 0.0081 -> 0.0076 |

**Checked before shipping** (local build, Chromium + WebKit): the 8 sizes, both headlines, three scenes, chat closed / new / returning / long (backend mocked, no send); header on `/prices`, `/private`, `/business`, `/stories`, `/about`, a guide page, an article at 1440 and 390, top and scrolled; text contrast AA on hero, header, cookie bar and launcher in three scenes; keyboard (rings, Enter on tabs); reduced motion; no console errors; no horizontal scroll; cookie "customise" view at 360x740 and 1280x720.
**Live:** deployment of `1842cf7` succeeded; `/` is byte-identical to the local build, `/prices`, `/guide/how-it-works`, `/journal/first-ten-minutes` have the same size and asset names. Live screenshots at 1440x900 and 390x844, both engines, chat open (mocked) and closed: `~/Downloads/fluentia-hero-live/after/`. `after-p1/` deleted. `AB-TEST.md` date (2026-12-22) is right.
**Rollback:** `src/content/heroView.js` `HOME_HERO = "phone"`, build, push (hero only; the header stays navy).

**Left open, with the reason:**
- Not tested on a real iPhone or Safari older than 16; the touch half of the chat page-hold was not exercised with real touch input. Dragging the page scrollbar still scrolls behind the dim (by design: no scroll lock).
- First visit on a phone: until answered or scrolled, the slim bar still lies over the top of the stage (the tabs on the first screen at 390 and 360). At 1280x720 it covers the logo row. Smaller would mean changing the words or the choices.
- Desktop A CLS 0.0079 -> 0.0101: web fonts swapping in (header links, a 4px move of the headline). Removing it means preloading more fonts ahead of the headline; not worth it at a tenth of the 0.1 limit.
- The launcher may rest on less than a quarter of a large link card or a text link (on phones up to 22%: "Back to top" on `/en/business`, a footer text link on `/prices`). Existing rule, not changed. It never covered the gold card, tabs or a button in the sweeps.
- It still hides at the top of the guide page at 1280x720 and of `/en/business` at 1440x900: production before this release did the same.
- From P1-P3, unchanged: 4 topic chips (drawing has 3); launcher 48px on phones and screens under 740px tall; input and chip borders follow the design and are under 3:1; phone header is not in the design; `/private` at 360 shifts about 0.02 on late fonts.

### P5, outage recovery (on `main`: site `c73cbb0`; LMS `35705b32`, docs `3d6671be`)
**Done:** chat messages and register leads stored in KV during an outage now reach the platform by themselves within about 5 minutes of recovery, with the normal notification and staff email marked «وصلت أثناء العطل» and the time the visitor wrote. Never twice. Full description: LMS `docs/site-chat/REPORT.md`, "If Supabase is down".
**Mechanism:** cron `ops-fallback-drain` (every 5 min, `_cron_guarded`) → edge `fallback-drain` (service-key bearer only) → Pages Function `/api/fallback-queue` (shared secret `FALLBACK_DRAIN_SECRET`) → replay through `site-chat` / `register-interest`. The service key stays in Supabase. Changed from the suggestion above: the edge function pulls the queue, so nothing is ever pushed with a key from Cloudflare.
**Files (site):** `functions/api/fallback-queue.js` (new), `functions/api/chat-fallback.js` (`received_at` is server time), `register-fallback.js` (comment), `public/_routes.json`, `scripts/register-replay.mjs` (skips the held entry).
**Files (LMS):** `supabase/functions/{fallback-drain,site-chat,register-interest}`, `src/features/siteChat/{SiteChatInbox.jsx,siteChat.css}`, `src/features/registerInbox/RegisterInbox.jsx`, docs.
**Migrations (applied, in the ledger):** `20261222163500_fallback_replay_marks`, `20261222163600_fallback_drain_cron`. Edge: `fallback-drain` v1, `site-chat` v3, `register-interest` v4, `verify_jwt` off.
**Pause:** `select cron.alter_job((select jobid from cron.job where jobname = 'ops-fallback-drain'), active := false);`
**Proof:** QA chat + register entries stored with Supabase blocked in the test browser only; the scheduled 17:47 UTC run delivered both (one thread, one message, one lead, written times, notification + `sent` email with the mark). Re-queued copies added nothing; a refused entry raised one stuck alert. Mark and time seen in old admin, new admin and CRM (register: old and new admin). Live app chunks contain the new strings. QA rows, their email log rows and KV entries removed; the test emails («[اختبار]») are still in the staff inbox. The real visitor thread is unchanged. Real stored entries waiting in KV before the job was enabled: 0.
**Load:** idle run = one edge call, one Pages call, one KV list (288 a day of the free 1,000).
**Open:**
- `lead:271c9e64-b141-48b0-9d84-99391525914d` (`qa_p0_outage`) is still in KV, skipped by name in the job and the script.
- No alert *during* an outage (no `RESEND_API_KEY` on Pages); it arrives on recovery.
- Only the first message of a new thread is stored; a later failed send stays in the visitor's browser.
- An edge crash between store and email leaves the notification without the email. An old register entry replayed after a newer submission would overwrite the answers. A message sent after recovery but before the run lists above the older one.
- The "failing for 60 minutes" alert was proven locally only. A real Supabase outage was not produced (nothing real was taken down). Not tested on a phone.


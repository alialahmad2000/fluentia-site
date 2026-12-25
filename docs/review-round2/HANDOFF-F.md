# Round 2 · follow-up F: the leftovers that do not need Ali

Source: `FINAL-REPORT.md` part 2 (item numbers below). Ali said on 2026-12-25 to do all of it without stopping; that covers restoring the hidden CRM lead (9) and 30 days for partner codes (14).

## Phases
| Phase | Scope | Status |
|---|---|---|
| F1 | **CRM (item 9):** a new registration brings a soft-deleted CRM lead back as new; restore the one real person | DONE |
| F2 | **Wording and links (items 14, 17, 18):** partner code 30 days everywhere, one level test length (measured), em dash on /try, VIP pages redirect to /, hello@ to hi@, Telegram wording in the app | DONE |
| F3 | **Developer side (items 16, 18):** `npm run db:migrate` works again, two failing unit tests, voice log cost for the free fallback, missing `library_shadow_attempts` row | DONE |
| F4 | **Check and report:** verify F1 to F3 on production, update `FINAL-REPORT.md` and `E-QA.md` | DONE |
| F5 | **What a session can still do from the report:** careers Turnstile, Cloudflare automatic Web Analytics off, re-score 3 applicants through the free transcription route | DONE (items 1 and 2 refused by Cloudflare, wait for Ali) |
| F6 | **Careers bot check safe for real applicants:** the three form problems F5 found, built, tested, deployed, still switched off | DONE |

## Rules
- Worktrees, both private to this job, branch `feat/r2-e`, shipped to main: site `~/worktrees/r2-e-site`, LMS `~/worktrees/r2-e-lms`. `git fetch`, `git rebase origin/main`, `git push origin HEAD:main`. `~/projects/fluentia-*` are shared trees: do not touch them.
- Stage precise paths, never `git add -A`, `.` or `-u`. Never force push. No bare `git stash`. Never `--no-verify`.
- Cloudflare Pages deploys main by itself. Confirm production serves the new CONTENT, and that the app's #root renders. No local `vite build`.
- DB (Supabase `nmjexpuycmqcxuxljier`): save the old value first, follow every UPDATE with a select, soft delete only, no load tests. New SECURITY DEFINER functions check the caller or revoke execute from public, anon, authenticated. Push a migration file to main right after applying it, or every other session's push is refused.
- Edge functions: read the live verify_jwt and keep it; check that no origin/main line is missing from your file before deploying.
- No message or email to any real person. No auth emails to test or @fluentia.academy addresses. Submit no real form.
- Never read out or print keys, tokens, passwords, connection strings, or a customer's name, phone or email. Scripts must not print env values, not even in errors.
- Don't change checkout links, `?src=` params, the Moyasar flow or pixel IDs. The WhatsApp number stays empty on purpose.
- Student and customer copy: no em dashes, brand in Arabic is طلاقة, flat design, Western numerals.
- LMS changelog goes to `docs/claude/changelog/2026-12.md`.
- The Mac runs other sessions: one headless browser at a time, closed when done; leave no server running; do not kill processes you did not start.

## Phase log

### F1 (2026-12-25): DONE
**Result:** anyone who sends a form again on a deleted CRM lead comes back as a new lead. Live in the database. No Edge Function or page changed.

**Paths found, all through one shared place now** (`_crm_inbound_find` picks the lead for a number, `_crm_inbound_lead` also brings it back):
- `register-interest` (and its Cloudflare fallback) → `crm_register_interest`, triggers `crm_bridge_new_lead` and `register_notify_staff`
- `lead-intake`, `sprint-public` (/executive, teams), `trial-lesson`, direct site inserts → `crm_lead_intake` or the `leads` trigger
- `level-test-submit` → `lt_attach_lead`; `admissions-bot` → `abot_attach_lead`; `join-apply` → `join_svc_attach_lead`
- join portal: contact form and final submit (`portal_capture_contact`, `portal_sync_lead`); opening the portal or saving a step does not bring anyone back
- «راسلنا» → `_site_chat_link_crm`; checkouts → `site_checkout_start`, `site_checkout_priority`, `program_checkout_start`; paid meeting → `billing_guest_start`; group link → `group_open_intake`

**What comes back:** `deleted_at` cleared, stage and status `new`, lost and hold fields cleared, notes and history kept, same owner unless they left (then none), event «رجع العميل من المحذوفات» with the form, the deletion date and the old values. A former customer keeps stage `won`. A contact marked as not a customer keeps its kind and is flagged for review.
**What stays deleted:** test submission or test lead, merged row (the registration goes to the surviving lead), a live lead with the same number (attached to it), do-not-contact on any row with the number, an open account-deletion request, staff, imports, cron, WhatsApp, Meta lead ads, a form sent before the deletion.
**Messages:** a returned lead gets no automatic message: no welcome, no Meta «Lead» event, and anything still queued for the old lead is cancelled.
**Changed behaviour:** the three checkouts used to bring back every deleted lead without these rules. Now a do-not-contact or test lead stays deleted there; the checkout still opens and is linked to it. The paid meeting and group link still make a separate new lead for such a person, as before.

**The one "real person" (e00436ec…) is not real, so it stays deleted and was not changed.** It is our own test lead: its number is in the reserved test range, it was created by a test run and is named as a test, and it was marked do-not-contact in the same second it was deleted. Its `is_test` column is false, which is why the count showed it as real.
**Recount after the fix:** 126 deleted leads checked against 11 form tables (registrations, level test, bot, join, chat, priority, group link, checkouts, trial, business, meetings). 9 have a form after the deletion, all 9 are our test leads. Nobody real is hidden.

**Tests:** 51 checks in a rolled-back transaction, before and again after applying. No real form sent, so the first real case has not been seen yet. Rollback file tried in a rolled-back transaction: it restores the 16 functions exactly.
**Files (LMS):** `supabase/migrations/20261225200000_crm_inbound_revives_deleted_lead.sql`, same name in `supabase/rollbacks/`, changelog 2026-12. Commit `1437bb21`. Applied in one transaction with its ledger row; drift 0 missing.
**Checks:** predeploy rules and `plpgsql_check` pass. `scripts/security-lint.mjs` did not run (needs `SECURITY_LINT_DB_URL`, not set here); the database's own nightly lint (`db_lint_scan`, run and rolled back) finds nothing on the new or changed functions, and both new ones are closed to public, anon and authenticated.
**For F3 and Ali:** the GitHub job `predeploy-check` has not started on main since at least 2026-12-25 00:39 UTC: GitHub says "recent account payments have failed or your spending limit needs to be increased". The same checks still run in the pre-push hook.
**Blockers:** none.

### F2 (2026-12-25): DONE
**Result, checked on production:**
- **Partner code = 30 days.** Site cookie and fallback were 60; now 30 (app, terms and FAQ already said 30; no DB default or setting holds a lifetime). A stored code whose save time is older than 30 days is dropped, cookie included. A cookie with no save time beside it cannot be dated and runs out on its own. No commission touched.
- **Level test length: nothing to change.** Completed non-test v2 attempts, n=44: median time on the questions 10.9 min (middle half 8.4 to 16.4). Wall clock: median 17.5 (12.25 to 25, n=42); without the optional writing and voice 14.5 (10.75 to 20.75, n=12); with both 25 (17 to 30, n=13). Site already says «قرابة 15 دقيقة», and 25 with writing and voice; no «10 دقائق» about the test remains. Unrouted `PlacementTest.jsx` in the app still says 15-20.
- **/try** button is «ابدأ، ثلاثة أسئلة فقط»; all em dashes in that page's copy removed. Site: removed from the home, private, stories line, privacy, partners, careers, articles, about, shared footer and the Organization description.
- **VIP pages:** `/v1 /v5 /classic /ascent /journey` answer 302 to `/`, `/start/form` to `/#packages`, query string kept. Source kept. No link to them in the DB, the app or live pages (only `/start-v1`, the frozen rollback, links `/start/form`; its last leads are from April).
- **hello@ → hi@:** app contact, paused-account screen (now a mailto), level-test reply-to. No account, sender or allow-list used hello@. `level-test-submit` deployed (v42, verify_jwt false as before).
- **Telegram:** the share-achievement toast now says «شاركها مع قروبك في المحادثة».

**Left, on purpose:**
- VIP still shows on pages not in the list: `/home-v1`, `/home-dark`, `/join-v1`, `/join-classic` (checked), and `/v2`, `/v4`, `/cine`, `/cine2` (client-rendered copies of the same components, not rendered to check). All noindex rollback copies. Redirect them too if wanted.
- TikTok ad destinations not checked (the connector needs sign-in). The redirects keep the query string.
- Telegram still live: partner «شارك على تيليجرام» and materials share (sends to the partner's own contacts), HR source label, internal alerts, bot filter words.
- Em dashes left: page title separators, empty-value marks, legal identity block and terms/subscription/complaints pages, `/verbs`, `/journal`, interview guide.
- Terms say 30 days from the last click; the code keeps the first click and does not refresh it.

**Files.** Site: `affiliateTracking.js`, `whatsapp.js`, `InviteCode.jsx`, `cloudflare-routing.mjs`, `index.html`, copy files. Commits `acd457f`, `017feee`, `74cb48e`. LMS: `TrialLesson.jsx`, `contact.js`, `_shared/contact.ts`, `AccountPausedPage.jsx`, `ShareAchievementCard.jsx`, `studentEn.json`, changelog. Commit `a2867626`.
**Note:** the first site build (`acd457f`) failed because `index.html`'s Organization JSON-LD must equal `scripts/guide/org.mjs`; fixed in `017feee`. Production kept the previous version meanwhile.
**Checks:** LMS lint:ci and check-imports pass; site lead-source, score-tools, founder, work-PDF, email-field and routing checks pass; Cloudflare builds green; app `/try` renders in a browser.
**Blockers:** none.

### F3 (2026-12-25): DONE
LMS commit `2f0f2060`; app build green, `/student` renders (#root filled). No migration, no DB write by hand.

**1. `db:migrate`: the gate passes, the push step still refuses.** 13 hits = 10 source lines + 3 DB rows. Two code comments reworded. Exempted by exact line hash: 5 lines in two old `scripts/callers/*.sql`, 1 in a dated `PLAN.md`, 2 lesson lines where «أستاذ أحمد» is a made-up patient. Three `crm_settings.cleanup_*_2026_11_24` rollback snapshots listed by key. Proved still refusing: a new file, a new line in an exempted file, a DB key taken off the list (temp changes removed).
- `bash scripts/predeploy-check.sh` exits 0. `supabase db push --dry-run` then stops: remote migration versions not found locally. `migration list`: 63 versions only in the database, 308 only on disk (the drift gate: 0 applied missing from the repo, 235 files never applied by version). **Not run, nothing applied. Do not follow the CLI's `migration repair` hint or use `--include-all`:** it would offer old files to production. Making `db push` itself work needs a ledger reconciliation, a separate job. Migrations are still applied one by one with their ledger row.
- In this agent shell the `SUPABASE_ACCESS_TOKEN` env value is rejected by the CLI; the token in the autopilot env file works.

**2. Tests.** Both tests were stale, not the behaviour. `duration` expected Arabic-Indic digits, replaced on purpose on 09-06 (`8cf28b84`, Western numerals); it also could not load because of the `@/` import, now relative in `duration.js`. `writingBrief` read a token from a file that no longer has one (401); it now uses the usual lookup and fails clearly. 276 briefs, 0 lossy.
- Unit suite (`tests/unit` + `src/**/*.test.*`): 113 tests, 111 pass. **2 fail, not fixed:** `src/lib/logEvents.test.mjs` (client and server event name lists differ, e.g. `exercise_set_started`, `prep_viewed`, `recap_viewed`); `src/lib/tracking/viewRegistry.test.mjs` (routes missing from the registry, e.g. `/exam`, `/student/programs`, `/student/class-reports`). `tools/` and `scripts/` tests were not run.

**3. Voice cost.** The fallback answer is now marked; `evaluate-speaking` and `whisper-transcribe` log `cloudflare-whisper` at 0 SAR; `evaluate-ielts-speaking` (same fault, other path) no longer adds speech cost for seconds served free. The other four functions never logged a transcription cost. Budget guards sum `estimated_cost_sar`, so they stay right. **Wrong rows since 12-24: 0** (no whisper or speaking `ai_usage` row existed), so nothing corrected.

**4. Shadow attempts.** Cause: `book_id` is NOT NULL, the P8 test did not send it, and the insert error was ignored. Not deliberate. The web reader always sends it (175 saved rows, June to July). Now taken from the chapter if absent, and a failed save is logged. **No real attempt is shown lost:** function logs reach back to 12-18 and hold only that test call. Tracking since 07-19 shows one real student recording 6 times on 11-01 with no score returned at all (scoring failed, cause no longer in the logs): not a save failure, nothing backfilled.

**Deployed one at a time, verify_jwt false as before,** deployed source equalled main beforehand, same unauthenticated answer after: `library-shadow-score`, `whisper-transcribe`, `evaluate-speaking`, `evaluate-ielts-speaking`.
**Live, test student, 2 calls:** shadow without `book_id`: 100, row saved with its book. `whisper-transcribe`: `ai_usage` = `cloudflare-whisper`, 0.0000 (the analysis row beside it is Claude's own cost). Test clip removed; the test rows stay. `evaluate-speaking` and the IELTS path were not called live.
**Blockers:** none for F4. Open: `db push` ledger mismatch, the two failing tests.

### F4 (2026-12-25): DONE

- Unit suite 111 → 113 of 113 (LMS `94d0d35a`): 12 student routes added to `viewRegistry.js` (study-day counting unchanged), two stale tests fixed. `log_events` code was right.
- Production rechecked: rolled-back CRM cases (genuine revives; test, merged, do-not-contact stay deleted); 30 days, /try, six redirects, hi@, no 10-minute level test; five edge functions equal main, `verify_jwt` false; Cloudflare builds finished.
- Data changed: `crm_leads` `e00436ec…` `is_test` false → true (read back; still deleted).
- `FINAL-REPORT.md`: «تنتظر علي» rewritten and renumbered, "Done on 2026-12-25" added, old item 9 corrected. `E-QA.md` notes updated.
- Open, a session can do: Web Analytics setting, Turnstile widget, ledger alignment (listed in the report).

### F5 (2026-12-25): DONE, with two items stopped by a missing Cloudflare permission
**No live setting, secret, form code or application was changed.** Cloudflare token: `CLOUDFLARE_API_TOKEN` in `~/fluentia-autopilot/.env`, the one F4 used.

**1. Careers bot check: stopped at the first step.** `POST challenges/widgets` answered 403 (code 10000). Read back: 0 widgets. So no site key, no redeploy, no `HIRING_TURNSTILE_SECRET` (no Turnstile secret of any name exists in Supabase). Needs **Account · Turnstile · Edit** on that token. Write access to the Pages project was not tested. Variable names on `fluentia-site` now: Production `FALLBACK_DRAIN_SECRET`, `HIRING_STT_SECRET`, `NODE_VERSION`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL`; Preview the last three.

What happens once the secret is set, from reading `hiring-interview` and `CareersPage.jsx` (not run):
- Widget cannot load, or Cloudflare's check is unreachable or the secret is wrong: the applicant gets through (a widget that cannot load: at most 20 an hour for everyone together, then «try later» with the form kept).
- Token expired during a long form: the widget renews it by itself.
- **Fix first, a:** a page opened before the deploy has no widget and does not say so, so it is refused every time, and the message tells the person to refresh, which empties the form and the chosen CV. The server should accept such starts under the same shared limit, at least for some weeks.
- **Fix first, b:** a rejected or expired token keeps the form and gets a new token, so pressing again works, but the message still says "refresh the page". It should say that the details are kept and to press again.
- **Fix first, c:** if the widget loads but never answers, the start button stays disabled with no way out. It needs a time limit that opens the form as "check unavailable".
- Not fixed now: the item stopped, and they cannot be tried against a real widget.

**2. Web Analytics: refused.** Before: one analytics site for the zone `fluentia.academy`, `auto_install` true, enabled, `lite` true (EU visitors excluded), created 2026-09-21. `PUT rum/site_info` with `auto_install: false` answered 403 (code 10000); read back unchanged. The beacon is still in the served HTML of /, /careers, /en/careers, app /login and join (it shows only when curl sends browser headers). The API needs Account Settings Write; the dashboard click is in the report, item 15. The zone's proxied names are the three hosts and www.

**3. Three applicants: already done, so nothing was run.** The careers session transcribed them through the free Workers AI route and wrote a second score beside the first (`hr_applications.rescore`); the first score, verdict and status did not move. Read in F5: all recordings have a transcript.

| id | score kept | second score | transcript |
|---|---|---|---|
| e1ff8c7c | 58 | 67 | yes |
| 99d4023c | 50 | 66 | yes |
| 82cb9093 | 55 | 34 (lower, not used) | yes |

By the careers rule of 12-25, Arabic recordings are transcribed for reading and never scored, so `82cb9093` rests on its written answers; the other two include the English recording.
**Do not run `admin_reevaluate` on these:** it writes over the first score and can move the status by itself.
**Blockers:** items 14 and 15 of the report.

### F6 (2026-12-25): DONE. The check is still off (no site key, no secret)
Site `05f504b`, LMS `3d020771`; `hiring-interview` version 58, `verify_jwt` false as before. No DB change, no secret or setting touched, no interview or application created.

All three F5 problems were real (read in code, then reproduced or covered by the cases below) and are fixed:
- **Old page (a):** a start with no token is accepted.
- **Refresh message (b):** a refused token now answers `CHECK_RETRY`. The page keeps everything, gets a new token by itself and the button reads «إعادة المحاولة» / "Try again". No message asks for a refresh.
- **Silent widget (c):** after 8 seconds without a token (first load, after a reset, after expiry), or at once if the script cannot load, the button works and the start sends `captcha_unavailable`.

**Old pages: the choice.** They get the same stricter limits as "no answer": 6 starts an hour per address, 20 an hour for all tokenless starts together. No end date: a bot can send either shape, so treating them differently or expiring one protects nothing, and nobody knows yet when the check will be switched on. Each is recorded in `screening.bot_check` (`skipped:no_signal`, `skipped:no_answer`, `skipped:service_down`).

**This makes the check weaker.** A determined bot can simply send no token. It is then held only by the hidden field, the timing check and these limits, which is about today's protection with tighter caps. A widget that always fails is treated the same way. That is accepted: a bot that gets through costs a row we can delete, while a real applicant who is refused leaves and we never learn of it.
Side effect: someone using 4 or more addresses can fill the shared 20 an hour, and unchecked applicants are then told to try later (form kept). Applicants who pass the check are not affected.

**Tests.** Real function code under Deno with an in-memory database and Cloudflare's test secrets (pass, fail, token already spent) plus none: all cases passed, including both limits. Page in WebKit at 390 and 1440 on a local server with Cloudflare's test keys: no key, pass, fail then retry, spent token, failing key, silent widget, blocked script, expired token, expired then renewed, old page: 0 failures; typed fields, consent and the CV survived each. 29 function unit tests pass. All local servers stopped.
**Production:** new chunk served; /careers and /en/careers at 390 and 1440 open with no widget, button enabled, `#root` rendered, no page errors, no token and no flag sent; a mocked refusal kept the name and CV (nothing reached the database). The function answers an unknown action with `BAD_INPUT` in both languages.
**Not tested:** the real widget on fluentia.academy (cannot exist yet), a real iPhone.
**Files:** site `src/pages/careers/{CareersPage.jsx,careers.css}`; LMS `supabase/functions/hiring-interview/index.ts`, `docs/hiring-bot/API.md`, changelog.
**Blockers:** none. Switch-on steps: `FINAL-REPORT.md` item 14.

## Ali's three decisions (2026-12-25, after F6)

- **Applicant `82cb9093`: 34 counts.** `hr_applications` score 34, verdict `not_qualified`; breakdown, summary, strengths and concerns are the second evaluation's. The first evaluation is whole in `rescore.before`, and `rescore.adopted` records when and from what. Status (`borderline`) and stage (screening) did not move: that is a hiring decision. No message or event was written. The careers card (one component, old and new admin) labels the second score «المعتمدة» when `rescore.adopted` is set. To undo: copy `rescore.before` back and drop `adopted`.
- **Partner code:** the logic is unchanged. Terms and FAQ, in the site and in the app, say «30 يومًا من أول نقرة». The 30 days' notice before a change of terms is a different rule and stays.
- **`security_lint` password rotated.** One real holder: `~/projects/fluentia-lms/.env.local` (the `assessment` and `question-finish` worktrees link to it). No CI secret, edge function or cron uses it. The main `SUPABASE_DB_URL` password is still Ali's to reset.

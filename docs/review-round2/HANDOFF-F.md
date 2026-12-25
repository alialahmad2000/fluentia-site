# Round 2 · follow-up F: the leftovers that do not need Ali

Source: `FINAL-REPORT.md` part 2 (item numbers below). Ali said on 2026-12-25 to do all of it without stopping; that covers restoring the hidden CRM lead (9) and 30 days for partner codes (14).

## Phases
| Phase | Scope | Status |
|---|---|---|
| F1 | **CRM (item 9):** a new registration brings a soft-deleted CRM lead back as new; restore the one real person | DONE |
| F2 | **Wording and links (items 14, 17, 18):** partner code 30 days everywhere, one level test length (measured), em dash on /try, VIP pages redirect to /, hello@ to hi@, Telegram wording in the app | DONE |
| F3 | **Developer side (items 16, 18):** `npm run db:migrate` works again, two failing unit tests, voice log cost for the free fallback, missing `library_shadow_attempts` row | TODO |
| F4 | **Check and report:** verify F1 to F3 on production, update `FINAL-REPORT.md` and `E-QA.md` | TODO |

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

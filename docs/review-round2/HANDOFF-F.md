# Round 2 · follow-up F: the leftovers that do not need Ali

Source: `FINAL-REPORT.md` part 2 (item numbers below). Ali said on 2026-12-25 to do all of it without stopping; that covers restoring the hidden CRM lead (9) and 30 days for partner codes (14).

## Phases
| Phase | Scope | Status |
|---|---|---|
| F1 | **CRM (item 9):** a new registration brings a soft-deleted CRM lead back as new; restore the one real person | TODO |
| F2 | **Wording and links (items 14, 17, 18):** partner code 30 days everywhere, one level test length (measured), em dash on /try, VIP pages redirect to /, hello@ to hi@, Telegram wording in the app | TODO |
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

# The funnel, from visitor to payment: what was done on 24 December 2026

Plan and evidence: `PLAN.md`. How to read the numbers and the full list of commits: `MEASURE.md`. Words: `WORDS-APPLIED.md`. Why the test was not shortened: `SHORT-TEST.md`.

**The effect is not known.** Everything went live in one day, and only five people had started the test by 21:40 that evening. This file says what changed, not that it worked.

## 1. What changed and why

| What was wrong | Evidence | Now |
|---|---|---|
| The cookie notice covered «التالي» on question 1 until it was answered. | Seen on all four simulated phones (S1, C1) | It sits above the test and scrolls away |
| The result page gave no way to go on once the number was saved. | Read in the code, seen in the browser | One package for this person, with the reason, one button and one quieter choice, after two of their own mistakes |
| A finished result was lost on reload. «أعيدي الاختبار» opened a blank page. A quick tap on start wiped a saved test (19 of 19). | Reproduced | The result stays three days on the device, the other two are repaired (20 of 20 kept) |
| The page promised 10 minutes. Half of finishers needed over 17. | Rows in the database | «قرابة 15 دقيقة» in the page text. The FAQ still says 10: it waits for Ali |
| Answers were saved every 5 only. | Read in the code, seen in the calls | Saved from the first one, and when the page is left |
| Reading texts were cut in a small box. Writing and voice did not look optional. | Seen | Full text; a skip button as large as the main one |
| A phone number typed ٠٥… was refused at the end of the test. | Reproduced (X1-01) | Accepted, on the test and at the checkout |
| The payment page could say «ما انسحب منك أي مبلغ» when nobody knew. | Reproduced (C5) | Said only when the payment company answers "failed" |
| A declined card lost the number and gave no reason. | Reproduced | Number kept, reason in plain Arabic, one tap to try again |
| Nobody on the team saw who started paying and stopped. | 8 people since 15 Nov, no staff step within 24 hours | A list, «بدأ ولم يدفع», in «مدفوعات الموقع», both admins |
| `/guide/step` and `/guide/ielts` led to the أساس checkout, which has no exam preparation. | X1-03 | STEP opens the register form, IELTS the private packages |
| No single place showed the road from the test to payment. | — | The card «من الاختبار إلى الدفع» in «تحليلات الموقع», both admins |

Also new: the result by email, only if the person asks (C4); the visitors' own words on several pages (C6); a goal of its own for STEP.
The test was **not** shortened: every shorter version placed too many people wrongly (T1). Prices, packages, scoring, FAQ, titles and structured data were not touched.

## 2. Found while closing, and repaired the same evening

Of the five real people who started on 24 December (20:25 to 21:00), four reached the screen that asks for the number. **Three left there.** In the 30 days before, 2 stopped there and 36 went on.
- The server answered normally at those times, so it was not an outage.
- None of the five has a visitor id, which fits a cookie notice that was never answered or was refused. Since the morning it can be left unanswered; it then pushes the page down 152 px (212 on the smallest phone), and on screens of their sizes the phone field stood behind the button. X3 had listed this as small (X1-16).
- **Cause likely, not proven:** nobody watched them, and three people are few.
- Repaired in `da0451f` (`lt2.css` only), live 22:12, measured again on the live site at all of these sizes but 375x553. Field and button measured clear of each other at 360x532 (the field's lower edge touches the bar), 375x553, 375x620, 384x669 and 390x664, with the notice unanswered.
- **Watch this number first.** It is not on the page:

```sql
select count(*) filter (where contact_at is null) stopped_at_the_number, count(contact_at) left_it
  from level_test_results where version = 'v2' and deleted_at is null
   and (last_step = 'teaser' or contact_at is not null) and created_at >= '2026-12-24 19:15+00';
```
Before: 2 against 36. If 3 or more of the first 10 stop there, look at that screen again before 7 January. The other suspect is the line that now says before the start that the number is needed (F1, 21:00). It came after four of these five had begun.

## 3. Before and after

| | Before | After |
|---|---|---|
| Started the test, 10 to 23 Dec | 30 | read 7 and 21 January |
| Left the number and saw the result | 14 of 30 | read 7 and 21 January |
| Own request or payment page within 7 days | 1 of 14 | read 7 and 21 January |
| Opened payment from the site since 15 Nov | 8, of whom 1 paid | read 4 February |

The fall in starters (10, then 3 a week) began before these changes.

## 4. Checked while closing, on the live site
- Two whole journeys with writes and payment answered on the test machine: student from the home page (أساس), IELTS from the guide (التدريب الفردي). Both reached «تم التسجيل» with no page errors.
- A declined card, on an iPhone profile: passes.
- Database: every test row of this job is soft-deleted; result emails are on; 8 unpaid starts in the staff list.

## 5. Not tested
- A real iPhone or Samsung, the real Instagram and TikTok apps, the on-screen keyboard.
- A real card, or the payment company's own test mode: its answers were imitated.
- How the emails look in real mail apps. One real email was delivered, to our own address.
- The unpaid list and the email panels inside a real signed-in admin (drawn with imitated data). The numbers card was checked signed in.
- A real voice recording.

## 6. Still open
**Needs Ali:** the FAQ and structured data that say 10 minutes and that the name is optional; guardian age (checkout asks under 12, the FAQ says under 15); the meeting requests (42 real ones still `pending_review`, though part of these people were contacted); whether staff should also get an alert for an unpaid start; the promises in `WORDS-APPLIED.md` (8, 11, 12, 16, 26, 27); «جرّب» said to a woman when saving fails (X3-03).

**Small, for whoever works there next:** X1-10 no limit on starts without a visitor id; X1-11 the number is asked again at the checkout, and the thank-you page offers the test to someone who just took it; X1-12 the payment row does not say it came from the test; X1-14 the IELTS result opens `/private`, which does not ask for a score or date; X1-15 the recommended button is 2 to 2.5 screens down; X1-21 the test link is far down on `/work-english`; X1-22 «راسلنا» can cover a table label (Round 2 E); X3-01 the label «بدون تسجيل»; X3-02 «محادثة أولى مجانية» on `/journey` and `/v1`.
Also: when the STEP sale opens, `/guide/step` needs the real buy button; `npm run seo:lastmod` was not run; `program_orders_sweep` may email an address nobody verified (C4).

## 7. Taking a change back
`MEASURE.md` section 5 has each commit, whether it reverts cleanly, and what to keep. After C7:

| Change | Commits | Taking it back |
|---|---|---|
| F1 fixes | `2844332`, `50a9f7e`, lms `e8d8a02a` | Not tried. The old function is in lms `docs/funnel/rollback/level-test-submit.before-f1.v2.ts.txt`. Keep the Arabic digits. |
| Z phone field | `da0451f` | `git revert`, one file |

The tag `before-funnel` marks the start in both repos. Do not reset to it: other people's work is on top.

## 8. Test rows, all soft-deleted
- `level_test_results`, 32: C2 cc3eb5da 5c490aee c08aa1d2 · C4 799c3c77 eb084d07 9aeabc4d 2abfd454 · C7 b6042ba9 9c047e3a 9b0843e7 25f71928 40339cdc b92a1594 5e239134 b2d2f84d 08877f55 911d1066 a657e5f2 6e3cffdf 2fa8022c 08960475 3bea43ea 6c4e7c93 19b0b547 a082effa 36ab26ef 16ada279 e6d91d73 1c048a9a b9736135 · X1 cc69c92b · F1 0a08458c
- `level_test_emails`, 3: e32b903e c0ca45af ce34a9ab
- No lead, request or payment row was made by this job. The request `e3493c35` of the same day belongs to Round 2 E and is marked as a test.

## 9. Running the checks again
The tools are in `~/fluentia-funnel/spec` on Ali's machine. They read the question bank from `~/worktrees/funnel-site`, which was removed at the end. Make it again first: `git worktree add ~/worktrees/funnel-site origin/main`, with `node_modules` linked to an installed copy.

# Measuring the funnel: what to read on 7 and 21 January 2027

All changes went live on **24 Dec 2026**. This file holds the numbers from before that day, the two reading dates, and what to take back if a change failed.
Goals and "failed" lines are the ones set in `PLAN.md` section 8, before the changes were built.

## 1. Where to read

«تحليلات الموقع», card «من الاختبار إلى الدفع». Old admin: `/admin/site-analytics`. New admin: `/staff/sales/site`. Press «تاريخ محدد» and write the two dates.
It counts people, not rows, from the test, request and payment tables, so it also has the visitors who refused cookies. Our tests are left out.
Someone who refused cookies, left no phone and started twice counts as two people.

## 2. The numbers before

| Step on the page | 10 to 23 Dec (14 days) | 26 Nov to 23 Dec (28 days) |
|---|---|---|
| بدؤوا الاختبار ورأوا السؤال الأول | 30 (2.1 a day) | 62 (2.2 a day) |
| أجابوا عن 6 أسئلة أو أكثر | 26 (87% of starters) | 45 (73%) |
| كتبوا أسماءهم | 24 | 42 |
| أجابوا عن 10 أسئلة أو أكثر | 16 (67% of named) | 31 (74%) |
| أنهوا كل الأسئلة | 16 | 29 |
| تركوا رقمهم ورأوا النتيجة | 14 (47% of starters) | 27 (44%) |
| ضغطوا على عرض في صفحة النتيجة | no button existed | no button existed |
| أرسلوا طلبًا أو فتحوا الدفع بأنفسهم، within 7 days | 1 | 1 |
| فتحوا صفحة الدفع, team links included, within 7 days | 1 | 2 |
| دفعوا, within 7 days | 0 | 1 (from a link the team sent) |
| Half of finishers needed less than | 17.0 minutes | 18.5 minutes |

- **On the day itself, 24 Dec:** no real person had started the test by 19:05 Riyadh.
- **The week before** (18 to 24 Dec): 3 starters, against 10 the week before that. Traffic was already falling before the changes.
- **Opened the payment page from the site, 15 Nov to 23 Dec:** 8 people, 1 paid. Unpaid starts: 8, and none had a staff step in the CRM within 24 hours.
- **Checked by hand against the rows** (25 Nov to 24 Dec), all equal to the page: 29 finishers, 8 people who opened payment (1 paid), 2 finishers who opened payment within 7 days.

## 3. What to compare

| Read on | Choose on the page | Compare with |
|---|---|---|
| **7 Jan 2027** | 25 Dec to 6 Jan (13 full days) | 10 to 23 Dec, **and** 26 Nov to 23 Dec |
| **21 Jan 2027** | 25 Dec to 20 Jan (27 full days) | 26 Nov to 23 Dec |
| 4 Feb 2027 | 25 Dec to 3 Feb (41 full days) | payment only: 15 Nov to 23 Dec |

Leave 24 Dec out: the changes went live one by one between 07:53 and 18:40.

**Decide like this**
- **7 Jan is for harm only.** Two weeks is about 31 starters and 14 finishers, and luck alone moves a share by about 18 points. Take a change back on this day only if its "harm" line is crossed.
- **21 Jan is for the decision.** A measure on its "failed" line gained nothing: take back what section 4 names. Between "failed" and "good", keep it and read again on 4 Feb.
- If fewer than 20 people started by 7 Jan, or 40 by 21 Jan, do not decide. Move the date.

## 4. Good, failed, and what to take back

| Measure | Good | Failed (21 Jan) | Harm (7 Jan) | Take back |
|---|---|---|---|---|
| 6 answers or more, of starters | 80% | 73% or lower | under 55% | C1 |
| 10 answers or more, of named | 85% | 76% or lower | under 56% | C2 |
| Finished, of starters | 55% | 46% or lower | under 28% | C2, then C1 |
| Half of finishers needed less than | 16 min | 18 min or more | 25 min or more | only at the harm line: C2 |
| Pressed an offer, of finishers | 1 in 4 | 1 in 14 or fewer | none | C3 |
| Own request or payment page within 7 days, of finishers | 2 in 14 | none | none | C3 |
| Asked for the result by email, of finishers | 1 in 5 | under 2 in 14 | none | C4 |
| Starters a day | 2.2 | under 1.4 with the same visits | under 1.4 with the same visits | C1 length line, C6 |
| Opened payment from the site, and paid | read 4 Feb | 1 in 8 or lower on 4 Feb | a customer told something untrue about money | C5 |
| Unpaid starts with a staff step within 24 h | all | under half | none | nothing: it is a work habit, talk to the team |

"Harm: none" means no number of that size can prove harm in two weeks.

**Read with care**
- **6 answers:** the last 14 days before the changes were already at 87%. So 80% proves nothing by itself; it must beat 73% and not fall below 87% by much.
- Before 24 Dec answers were saved every 5, now each of the first ones is saved. So "6 or more" rises a little without anyone behaving differently. "Finished" is not touched by this and is the safer number.
- **Within 7 days:** people who finished in the last 7 days are not complete yet. The page says how many. Read the same dates again a week later.
- **Same visits:** no table counts every visitor. The page's visits are only those who accepted cookies. Check the ads' own click numbers too before blaming a change for fewer starters.
- Offer presses are recorded since 24 Dec, 18:20. A press on a link inside the result email is not in this number.
- All changes went live on one day, so a number tells that the group worked or failed, not which line did it.

## 5. The commits

Undo with `git revert <hash>`, newest first, then push. Never take back the whole day at once.
"Clean" was tried on 24 Dec against the live branch, without saving anything. "By hand" means later commits changed the same lines: change only the part named here.

| Change | Live (24 Dec) | Commits (site, unless it says lms) | Taking it back |
|---|---|---|---|
| C1 first minute | 07:53, 08:20 | `be6a2f7`, `ec66a1c` | By hand. Take back the start page's length line («قرابة 15 دقيقة») and the «طبيعي» line. **Keep** the cookie notice off question 1, early saving and the saved test: they repair proven defects. |
| C2 reading text, optional parts | 08:47 | `198b03c` | By hand (`TestApp.jsx`). Take back how the reading text is shown and the «minutes left» lines. Keep typed text surviving a reload. |
| C3 one next step on the result | 09:46 | `dba6a33`, lms `acc0a2c3` | By hand (`ResultView.jsx`, `LevelTestV2.jsx`, `lt2.css`). Take back the recommendation card. Keep the result surviving a reload, and leave lms as it is. |
| C4 result by email | 10:39 | `5ad0bf3`, lms `d5494097` | No commit needed to stop the sending: `update email_settings set enabled=false where type='level_test_result';` Then revert `5ad0bf3` the same day so the box is not offered (only `docs/review-round2/E-TRACKING.md` conflicts: keep the newer text). |
| C5 payment | 15:28 to 16:58 | `17ca8cf` declined card, `b460de3` what happens next, `51bffe4`, `1983da9` | Clean, each one alone. |
| | | `993c68e` number saved on the button, `be9b26c` group page contacts | By hand, small. |
| | | `b3eab6b`, lms `cc660088` | **Keep.** They stop the page from saying no money was taken when nobody knows. |
| | | lms `7b964dd0` staff list, `c4d4d33b` email line | Clean. |
| C6 their words | 17:15 | `48c6957` | Only `docs/funnel/WORDS-APPLIED.md` conflicts: keep the newer text. |
| C7 these numbers | 18:20, 18:40 | `e78cbba`, lms `5c3a6247` | Site clean. In lms only the changelog conflicts. The database part has its own undo: `supabase/rollbacks/20261225050000_funnel_numbers.sql`. |

**Added at the close (Z):** `da0451f`, live 22:12: the phone field no longer sits behind the button when the cookie notice was never answered. Before it, 3 of the 4 people who reached that screen on 24 Dec left there. Read this number first: `REPORT.md` section 2 has the query.

## 6. The two numbers that are not on the page

Read only. Change the dates in the `values` line. On 10 to 23 Dec, A gives 14 finishers, the same as the page.

```sql
-- A. finishers, and how many asked for the result by email (the first number must equal «أنهى» on the page)
with d(a, b) as (values (date '2026-12-10', date '2026-12-23')),
f as (select coalesce(t.visitor_id, nullif(t.phone, ''), t.id::text) who,
             bool_or(exists (select 1 from level_test_emails e where e.attempt_id = t.id and not e.is_test and e.deleted_at is null)) asked
        from level_test_results t, d
       where t.version = 'v2' and t.deleted_at is null and t.contact_at is not null
         and (t.created_at at time zone 'Asia/Riyadh')::date between d.a and d.b
         and not _site_report_is_test(t.phone, t.name, null, t.lead_id)
         and not exists (select 1 from site_internal_visitors i where i.visitor_id::text = t.visitor_id)
       group by 1)
select count(*) finishers, count(*) filter (where asked) asked from f;
-- B. unpaid starts older than 24 hours, and how many had a staff step in the CRM within 24 hours
with d(a, b) as (values (date '2026-11-15', date '2026-12-23'))
select count(*) starts, count(*) filter (where exists (select 1 from crm_activities c
         where c.lead_id = g.lead_id and c.created_by is not null and c.deleted_at is null
           and c.created_at between g.created_at and g.created_at + interval '24 hours')) with_step
  from billing_guest_checkouts g, d
 where g.purpose in ('package', 'group', 'meeting', 'program') and g.mode = 'live' and g.status = 'created'
   and coalesce(g.package_code, '') <> 'test' and (g.created_at at time zone 'Asia/Riyadh')::date between d.a and d.b
   and g.created_at < now() - interval '24 hours' and not _site_report_is_test(g.phone, g.name, g.email, g.lead_id);
```

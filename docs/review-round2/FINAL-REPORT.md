# Round 2: final report (2026-12-25, Riyadh)

Sites: **S** = https://fluentia.academy · **A** = https://app.fluentia.academy · **J** = https://join.fluentia.academy

**How the live recheck was done.** curl over the 143 sitemap URLs and the JavaScript files they load; a static crawl of the app's JavaScript; one headless WebKit on a Mac at 390, 375 and 1440 wide, one page at a time. Analytics hosts and writes were blocked. No form was submitted and nothing was sent. No screenshot review was done in this pass, so looks and layout rest on `E-QA.md`.

**Status words.** PASS, FAIL, NOT TESTED, WAITING FOR ALI. No status is higher than in `E-QA.md`. "E-QA" in the last column means that part was not rechecked today. A real iPhone, real Safari print and outside dashboards are never counted as passed.

## 1. Every ID

| ID | What it is | Status | Live link | How it was verified |
|---|---|---|---|---|
| N1 | Companies page | PASS | [S/business](https://fluentia.academy/business) | Today: page loads, «ليش طلاقة», report and المكثّف text present, seat line shows, no sideways scroll. E-QA: 8 cards, mockup, phone layout |
| N2 | Executive form: self or team | PASS | [S/executive?kind=teams](https://fluentia.academy/executive?kind=teams#contact) | Today: the team radio is preselected. E-QA: arrow keys. Never submitted |
| N3 | Private training page | PASS | [S/private](https://fluentia.academy/private) | Today: typical week, ملاك's quote, 2,070 and 3,100 present. E-QA: section order, table on a phone |
| N4 | المكثّف is the flagship | PASS | [S/prices](https://fluentia.academy/prices) | Today: present on /, /prices, /private, /business, /adults. Card colour and order: E-QA |
| N5 | Email hi@ works, every mail link is hi@ | PASS | [S/](https://fluentia.academy/) · [A/login](https://app.fluentia.academy/login) | Today: 170 mail links on the 143 URLs and the one on A/login are hi@; no ali@; MX points to Cloudflare. **Delivery not rechecked** (P8 saw the test arrive) |
| N6 | Story library with filters | NOT TESTED | [S/stories](https://fluentia.academy/stories) · [/malak](https://fluentia.academy/stories/malak) | Today: one story, Article data present, no filters drawn. Filters need a second published story |
| N7 | One set of level names with CEFR | PASS | [S/guide/cefr-levels](https://fluentia.academy/guide/cefr-levels) | Today: `check-levels` passes (without the database option), names on the guide. Student screens, certificate page and database: E-QA |
| N8 | Adults page redesign | PASS | [S/adults](https://fluentia.academy/adults) | Today: page loads, المكثّف, stories and FAQ present, seat line shows. Section order and design: E-QA |
| N9 | Fill-in email tool | PASS | [S/emails](https://fluentia.academy/emails) · [example](https://fluentia.academy/emails/sick-leave) | Today: 17 pages, 69 templates; a typed value reaches the preview and not the URL; the mail button shows its fallback line. A real mail app was not opened |
| N10 | Light design on app and join guest pages | PASS | [A/try](https://app.fluentia.academy/try) · [A/login](https://app.fluentia.academy/login) · [J](https://join.fluentia.academy) | Today: all three load. Design at 390 and 1440: E-QA |
| N11 | Tracking, consent, attribution, admin analytics | PASS (part) | [S/privacy](https://fluentia.academy/privacy) · admin links in part 4 | Today: before consent only Cloudflare's beacon was tried on /prices, /try and /login; after consent Google, TikTok, OpenAI and PostHog were tried (/try also Sentry); shared layer check passes; admin page code is in the app. E-QA: event test runs, admin screens. **Not tested: arrival in GA4, TikTok, PostHog; replay (off)** |
| N12 | 11 field pages: PDF, print, search | NOT TESTED | [S/work-english/nursing](https://fluentia.academy/work-english/nursing) | Today: 11 pages, 11 PDFs answer as PDF, search narrows the list. **Real iPhone Safari and print dialog not tested** |
| N12b | Work English grouped by sector | PASS | [S/work-english](https://fluentia.academy/work-english) | Today: the sector links have matching sections. Jump behaviour: E-QA |
| N12c | New hero, fact strip, two buttons | PASS | [S/work-english](https://fluentia.academy/work-english) | Today: «11 مجال» and both buttons side by side in the first screen. Section order: E-QA |
| N13 | Typography and reading rhythm | PASS (shared parts only) | [S/prices](https://fluentia.academy/prices) | Today: pages opened at 390 had no sideways scroll. E-QA: headings. **A-REPORT calls it partial on purpose:** bold key phrases and short paragraphs were not done on every page |
| N14 | CV builder | PASS | [S/tools/cv](https://fluentia.academy/tools/cv) | Today: sample fill, then a PDF download of 23,994 bytes. Three templates, copy text, article link: E-QA |
| N15 | Long-page navigation | PASS | [S/guide/private-training](https://fluentia.academy/guide/private-training) | Today: phone bar moved from «4 من 13» to «8 من 13» on the interview guide; contents shown at 1440; «باختصار» on the private guide. Written on two guides only |
| N15-interview | Interview guide | PASS | [S/guide/english-for-job-interviews](https://fluentia.academy/guide/english-for-job-interviews) | Today: sticky bar at 390 and contents at 1440. Heading not cut and topic cards: E-QA |
| N16 | General job application | PASS (part) | [S/careers](https://fluentia.academy/careers) · [EN](https://fluentia.academy/en/careers) | Today: general option in both languages. E-QA: field preselect, admin filter with made-up rows. **No real application was run end to end** |
| SEATS | Remaining seats on أساس and تميّز | PASS (part) | [S/prices](https://fluentia.academy/prices) · [S/waves](https://fluentia.academy/waves) | Today: «باقي 3 مقاعد» on /, /prices, /adults, /business, /waves and both group checkouts; none on private ones. **Drop on a real payment not tested.** Admin control: E-QA |
| WhatsApp | A working WhatsApp number | WAITING FOR ALI | none | Today: the value is empty on purpose, `check-contact` passes, no wa.me link to the academy on the site. The code part passed in E-QA. No customer can reach you on WhatsApp from these pages |
| Carry 1 | «راسلنا» never covers content | PASS (part) | [S/](https://fluentia.academy/) | Today: no text under the button at 4 scroll points on 6 pages at 375. Not every page; not with the keyboard open |
| Carry 2 | /careers prints well in Safari | NOT TESTED | [S/careers](https://fluentia.academy/careers) | Needs a real Safari print preview |
| Carry 3 | Bot check (Turnstile) on careers | FAIL | [S/careers](https://fluentia.academy/careers) | Today: no widget and no site key. The code is ready; the keys are yours to create |
| Carry 4 | Free voice transcription fallback | NOT TESTED | signed-in students | A test would write student data. P8 ran one live call on one of 8 functions; code read today (shared ceiling 9000) |
| Carry 5 | Seats end to end | PASS (part) | see SEATS | Same evidence and same gap as SEATS |
| Carry 6 | N11 definition | PASS (part) | see N11 | Same evidence and same gaps as N11 |
| Carry 7 | Same mobile menu everywhere | PASS | [S/elite](https://fluentia.academy/elite) | Today: the menu opens on /elite with the shared links. Comparison across pages: E-QA |
| Carry 8 | «سجّل اهتمامك» sheet | PASS | [S/private](https://fluentia.academy/private) | Today: المكثّف preselected from /private at 375, no IELTS package. Errors and scrolling: E-QA. Never submitted |

## 2. تنتظر علي (most important first)

1. **Rotate the database passwords (`SUPABASE_DB_URL`, `SECURITY_LINT_DB_URL`).**
   Wrong: a QA script printed both into a private local transcript on 2026-12-24. Checked by the round's orchestrator: in no commit since 22 December, in no file on main, in no screenshot. An older password in git history was already waiting for rotation.
   Cost: anyone who gets those files can reach the database.
   Do: Supabase dashboard → the project → Project Settings → Database → Reset database password. Put the new values in `.env.local` in `~/projects/fluentia-lms`, then run `node scripts/apply-migrations.cjs --check`.
   Recommend: today.

2. **Ad platforms are not receiving server events.**
   Wrong and cost (as counted on 2026-12-24, not recounted today):
   - Meta: 90 failed, 17 of them purchases, "API access blocked", last on 2026-12-15.
   - TikTok: `TIKTOK_ACCESS_TOKEN` is missing and `TIKTOK_PIXEL_ID_V3` is not the site's pixel. TikTok receives no purchases.
   - Google Ads: the conversion label is not in the code, so conversions may not be credited.
   Do: Meta Events Manager → the dataset → Diagnostics, and check the access of the app or system user that sends. TikTok Events Manager → pixel `D79DFR3C77UA3HU6E70G` → Settings → generate an access token; save it and the pixel ID as those two secrets in Supabase → Edge Functions → Secrets. Google Ads → Goals → Conversions → the purchase action → tag setup, and give the label to a session.
   Recommend: before spending on ads again.

3. **AI voice credit is empty (reported 2026-12-24).**
   Wrong: OpenAI, fal and ElevenLabs have no credit.
   Cost: AI voice output is down. Speech to text runs only on the free fallback, capped at 9000 units a day shared by applicants and students. Three applicants were scored without transcription.
   Do: add credit in the OpenAI, fal and ElevenLabs billing pages. Then have a session re-score `82cb9093`, `e1ff8c7c` and `99d4023c` (action `admin_reevaluate`; there is no button).
   Recommend: top up one provider first, then re-score.

4. **No working WhatsApp number.**
   Wrong: the number in the spec was banned on 2026-12-21, so the value is empty on purpose.
   Cost: WhatsApp links are hidden on the site and app.
   Do: give a session a working number. It sets the three constants and runs `node scripts/check-contact.mjs --site <site path>` in the LMS.

5. **Careers bot check is off.**
   Cost: only a hidden field, timing and rate limits protect the interview, which spends AI credit.
   Do, in this order: Cloudflare → Turnstile → add widget (hostnames `fluentia.academy`, `fluentia-site.pages.dev`, mode Managed) → put the site key in Pages project `fluentia-site` as `VITE_TURNSTILE_SITEKEY` (Production and Preview) and redeploy → **only then** save the secret as Supabase edge secret `HIRING_TURNSTILE_SECRET` (not `TURNSTILE_SECRET`, other forms use it).

6. **Cloudflare Web Analytics loads before consent.**
   Wrong: seen again today on the site and app.
   Cost: "nothing before consent" is not fully true.
   Do: Cloudflare dashboard → Web Analytics → each of the three hosts → Manage site → turn off automatic setup.

7. **GA4 counts some events twice.**
   Cost: downloads, form starts and page views are inflated.
   Do: GA4 → Admin → Data streams → web stream → Enhanced measurement: turn off **File downloads**, **Form interactions**, and under Page views **Page changes based on browser history events**.

8. **Private link tokens are already in GA4 history.**
   Wrong: before 24 December, private addresses (meeting, careers, referral, welcome links) were sent to Google.
   Cost: anyone with access to GA4 can read links that may still open.
   Do: GA4 → Admin → Data deletion requests, for `page_location` on those paths.
   Recommend: delete, and expire old links that are no longer needed.

9. **A soft-deleted CRM lead who registers again stays hidden.**
   Cost: 1 real person so far (`crm_leads` `e00436ec-1db2-420c-bb45-8114b48f5cca`, deleted 2026-12-05, registered again 2026-12-09). Staff got the alert, but the lead is not in the CRM.
   Do: restore that lead and approve the fix.
   Recommend: a new registration brings the lead back as new.

10. **ملاك's consent for her story page.** Her story is public and no written consent is recorded in the round's files. Ask her and keep the reply; unpublish if she says no.

11. **Read the new /privacy text about student recordings.** It now names OpenAI, ElevenLabs, fal.ai and Cloudflare Workers AI for speech to text, and Claude for grading. It is not legal advice. Open [S/privacy](https://fluentia.academy/privacy).

12. **A Supabase access token was printed into a local transcript** (reported by session B, not sent anywhere). Do: Supabase → Account → Access Tokens → revoke it and create a new one. Recommend: do it with item 1.

13. **PostHog screen recording is off** in the project settings. The site is ready. Do: PostHog → Project settings → Replay → turn on **Record user sessions**. After the first recordings, check that typed text is masked (never checked).

14. **Partner code lifetime differs:** 60 days on the site, 30 in the app and terms. Cost: a partner could claim a sale the terms do not cover. Recommend: 30.

15. **Checks on a real iPhone.** Download one field PDF in Safari; make a CV PDF in Safari and inside TikTok or Instagram; tap «فتح في البريد»; tap «دخول الطلاب» once; open the registration sheet and type; open the print preview on /careers.

16. **`npm run db:migrate` refuses** because of 13 old mentions of departed staff found by `scripts/predeploy-check.sh`. Cost: migrations must be applied by another path. Recommend: have a session clear or exempt them.

17. **Level test length reads both «10 دقائق» and «15 دقيقة».** Pick one. Recommend: time it once and use that number everywhere.

18. **Smaller leftovers** (tell a session which to do):
    - The /try button «ابدأ — ثلاثة أسئلة فقط» has an em dash (still there today). Use a comma.
    - Old pages with «VIP» still open at /v1, /v5, /ascent, /journey, /classic, /start/form. Redirect them to /.
    - The app uses hello@ in places, the site uses hi@. Pick one.
    - Telegram wording remains in signed-in app areas.
    - A funnel session changed `?src=` links on /guide/step and /guide/ielts. Confirm that was intended.
    - Two LMS unit tests fail (`duration.test.mjs`, `writingBrief.test.mjs`).
    - The voice usage log still records a paid cost when the free fallback served, and the live test wrote no `library_shadow_attempts` row.
    - GitHub Actions did not start because of a billing limit (reported 2026-12-22, not rechecked).
    - Around 2027-01-05, decide from Search Console whether to split the interview guide. Watch the first real seat sale.

## 3. Tracking audit

Full audit: `E-TRACKING.md` (measured 2026-12-24, before the changes).

| What was wrong | What changed |
|---|---|
| Private link tokens went to Google before consent | Addresses now carry `:token`. Old records remain (item 8) |
| Static pages had no banner and tracked everyone | One shared layer and banner on all pages |
| Refusing did not stop Google | Nothing from Google, TikTok, OpenAI or PostHog is loaded before consent or after refusal |
| App and join pages started PostHog and Sentry without consent; Sentry received tokens | They wait for consent; tokens are removed |
| Lead phone went to TikTok's server function whatever the choice | The function now requires consent |
| `purchase` sent the payment reference token | It sends a one-way hashed ID |
| No click, scroll, form, download or error events on most pages; some counted twice | One event layer across site, app and join |
| Source of a lead was not kept | First and last touch saved on leads, CRM leads and students |
| No analytics page in the admin | «تحليلات الموقع» in both admins |
| Cloudflare beacon before consent | **Not changed** (item 6) |
| CRM server ad events never succeed | **Not changed** (item 2) |

**What the numbers mean from 24 December.**
- Visitor figures count **only people who accept the consent bar**. GA4 visitors and `try_view` / `try_step` **will drop** from before. That drop is not a loss of traffic, and periods before and after cannot be compared.
- Level tests, leads, meetings, checkouts and payments come from the platform's own records and count everyone. Do not divide one kind by the other.

**Still not measured or not verified.**
- Arrival in the GA4, TikTok and PostHog dashboards. Tests only showed what the page tried to send.
- Meta and OpenAI event arrival.
- Screen recording and its masking (off).
- Real visitor numbers before the change.
- Funnel percentages in the admin page with real traffic (seen only with made-up rows).

## 4. Links to check

- Admin analytics, old admin: https://app.fluentia.academy/admin/site-analytics
- Admin analytics, new admin: https://app.fluentia.academy/staff/sales/site
  (both need a full admin sign-in; not opened in this pass)
- https://fluentia.academy/ · /prices · /private · /business · /adults
- https://fluentia.academy/executive?kind=teams#contact
- https://fluentia.academy/stories · /stories/malak
- https://fluentia.academy/emails · /emails/sick-leave
- https://fluentia.academy/work-english · /work-english/nursing
- https://fluentia.academy/tools/cv
- https://fluentia.academy/guide/english-for-job-interviews · /guide/private-training
- https://fluentia.academy/careers · /en/careers
- https://fluentia.academy/privacy · /checkout/asas · /waves
- https://app.fluentia.academy/try · /login
- https://join.fluentia.academy

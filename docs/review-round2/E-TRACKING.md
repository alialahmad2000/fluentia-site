# Round 2 · Session E · N11: tracking audit and design (P1)

Measured on production on 2026-12-24, 01:00 to 01:35 Riyadh. No product code was changed and the database was only read.
P2 to P6 build from this file. Sections: 1 Audit, 2 Event contract, 3 Identity and attribution, 4 Consent, 5 Admin data, 6 Build list, 7 Open points.

**How it was measured.** Playwright Chromium, iPhone user agent, 390×844. 29 pages, each opened three times: no choice made, refused, accepted. Each load went through load → scroll to the end → one CTA click → one form field focused with "QA" typed. The analytics hosts were answered locally, and so were Supabase writes. Nothing was submitted.
A second, deny-by-default run on 9 loads found no analytics host that the first filter had missed.

**What it does not cover.** It shows what the page *tried* to send, not what arrived in GA4, TikTok or PostHog. The CTA step usually hit the header button, so 8 pages got a second run aimed at a body link; `/journal` and `/executive` had none that matched. WebKit was not used. Lines marked *(code)* were read in the source and not seen on the wire.

---

## 1. Audit

### 1.1 The findings that matter, worst first

| # | Finding | Evidence | Fix in |
|---|---|---|---|
| A1 | **Private link tokens go to Google, before consent.** The full address is sent as `page_location` on `/m/:token`, `/join/meeting/:token`, `/careers/invite/:token`, `/i/:code` and `/checkout/welcome?ref=` | Measured on all five: GA4 `page_view` and the Google Ads ping both carry it. `/careers/pledge/:token` uses the same code *(code)* | P2 |
| A2 | **Static pages have no banner and track everyone in full.** `/prices`, `/business`, `/guide/*`, `/emails/*`, `/tools/*` set `_ga` cookies with no choice made, and still do after a refusal | Measured, all three states identical for GA4 | P2 |
| A3 | **On React pages a refusal changes nothing for Google.** `gtag.js` loads for everyone; `page_view` and every event go to GA4 **and** Google Ads as cookieless pings (`gcs=G100`), before a choice, after a refusal and after a withdrawal | Measured on every React page | P2 |
| A4 | **The app's public pages start PostHog and Sentry with no consent check**: `/try`, `/login`, `/partners`, `/enroll/:token`, `/join/:token`, `/renew/:token`. PostHog writes a cookie and localStorage | Measured; the same in all three states (`/renew` opened with no choice only) | P5 |
| A5 | **Sentry receives the private token** on `/enroll/:token` and `/renew/:token` when an error happens (`request.url`) | Measured with a synthetic error, answered locally | P5 |
| A6 | **The join portal starts PostHog with no consent** and writes `fj_attr` before consent. That cookie can hold the applicant's link token (`t`) | Measured; the `t` field is *(code)* | P5 |
| A7 | **Every lead's phone goes to TikTok from the server whatever the choice.** `fireLeadTracking` calls `tiktok-events-api` with phone, full URL and user agent. The function hashes the phone, but has no consent field | *(code)* `src/utils/tracking.js` | P2 |
| A8 | **`purchase` uses the payment reference token as `transaction_id`** | *(code)* `WelcomePage.jsx` | P2 |
| A9 | **Cloudflare Web Analytics** (`static.cloudflareinsights.com/beacon.min.js`) is injected on the site, app and join portal in every state. Cookieless, but it leaves the browser before consent. It isn't in either repo: it is a dashboard switch | Measured | Ali / P8 |
| A10 | **CRM server-side ad events never succeed**: `crm_capi_events` has 52 rows in 30 days (38 Lead, 13 Purchase, 1 SubmitApplication), 0 sent, all failed or skipped | SQL | Listed for Ali |

### 1.2 What loads, by page type

"Google" = `gtag.js` for GA4 `G-19G2SJ1WYL` and Google Ads. Cloudflare's beacon (A9) loads everywhere and isn't repeated.

| Page type | Banner | Before a choice, and after a refusal | After acceptance |
|---|---|---|---|
| React site pages: `/`, `/start`, `/private`, `/executive`, `/meeting`, `/register`, `/checkout/*`, `/stories*`, `/journal*`, `/work-english/*`, `/verbs`, `/careers`, `/partners`, `/level-test`, 404 | Yes | Google GA4 + Ads, cookieless. TikTok and OpenAI not downloaded, calls only queued | + TikTok, OpenAI, Google ad audiences; cookies `_ga`, `_ga_*`, `_gcl_au` |
| Static pages: `/prices`, `/business`, `/guide/*`, `/emails/*`, `/tools/*` | **No** | GA4 in full **with cookies** + Google ad-audience ping | + TikTok, OpenAI (only if accepted earlier on a React page) |
| `/tools/cv` | **No** | GA4 with cookies | Same: no TikTok, no OpenAI |
| `/tour` | **No** | Google cookieless; **TikTok's script is downloaded**, with consent on hold | + OpenAI, cookies |
| App `/try` | No | PostHog, Sentry, plus our own `trial-lesson` funnel event with a visitor id | + OpenAI |
| App `/enroll/:token`, `/join/:token` | No | PostHog, Sentry | + OpenAI |
| App `/login`, `/partners` | No | PostHog, Sentry | Same |
| `join.fluentia.academy` | No | PostHog, `fj_attr` cookie | + TikTok |

### 1.3 Events that fired

| Page | Load | Scroll | CTA click | Form focus / typing |
|---|---|---|---|---|
| `/`, `/start` | `page_view`, `view_packages`; TikTok `ViewContent` **twice** | GA `scroll` (90%) | `cta_click` + TikTok `ClickButton` | n/a |
| `/prices`, `/business` | `page_view`, `view_packages` | `scroll` | **nothing** for header or body links | n/a |
| `/guide/faq` | `page_view` | `scroll` | **nothing** | n/a |
| `/emails/sick-leave` | `page_view` | `scroll` | `cta_click`, **two `ClickButton`** | `email_fill_start` |
| `/tools/ielts-band-calculator` | `page_view` | `scroll` | not a tracked link | nothing |
| `/tools/cv` | `page_view`, `cv_start` | `scroll` | n/a | n/a |
| `/work-english/nursing` | `page_view` | `scroll` | **nothing** | `work_term_search` |
| `/private` | `page_view`, `trial_band_view`; TikTok `page()` **twice** | `scroll` | **nothing**, including the link to `/checkout/intensive` | n/a |
| `/level-test` | `level_test_view` | `scroll` | **nothing** | n/a |
| `/executive`, `/meeting`, `/partners`, `/careers` | `page_view` | `scroll` | **nothing** | **nothing** |
| `/stories`, `/stories/malak`, `/journal*`, `/verbs` | `page_view` | `scroll` | **nothing** | n/a |
| `/register` | `register_open` | `scroll` | **nothing** | nothing |
| `/checkout/asas` | `begin_checkout`, TikTok `ViewContent` + `InitiateCheckout` | `scroll` | `register_open` (help link) | nothing |
| 404 page | `page_view` as if it were a normal page | `scroll` | **nothing** | n/a |
| App `/try` | our own `try_view` | nothing | nothing | n/a |
| App `/login`, `/partners`, `/enroll`, `/join` | no named event | nothing | nothing | n/a |

### 1.4 Duplicated, broken, missing

- **Duplicated:** TikTok `ViewContent` on `/` and `/start` (page mount + `view_packages`); TikTok PageView on `/private`, and in `StartPage.jsx` *(code)*, from a direct `ttq.page()`; two `ClickButton` per CTA on email pages. A lead deliberately sends three TikTok events (`SubmitForm`, `Lead`, `CompleteRegistration`) *(code)*: left alone, because ad optimisation may depend on them.
- **Broken or doubtful:** CTA clicks are tracked on `/` and `/start` only; the static pages send `cta_click` with other property names (`source_page`, `destination`) than the homepage; the Google Ads conversion has no label in `send_to` *(code)*, so Ads may not credit it; every GA4 event is also sent to the Ads tag; `whatsapp_click` can't fire while the number is null (correct).
- **Missing everywhere:** time on page, 25/50/75/100 scroll, outbound clicks, 404, form start and submit on `/executive`, `/meeting`, `/partners` and careers, checkout failure, story filters, video play and complete, the `/executive` toggle, seat counter views, quote and compare clicks, email "template opened" and "fields filled", an event for every download, lesson complete and signup on `/try`. The site has no PostHog, replay or heatmap.
- **Written to the device before consent:** `flu_attr_first`, `flu_attr_last`, `flu_vid`, `flu_hero_variant`; app `fluentia_trial_visitor`; join `fj_attr`.
- **Works:** accepting applies at once without a reload; TikTok and OpenAI scripts stay out until acceptance (except on `/tour`); withdrawing switches Google to denied at once. But withdrawal leaves `_ga`, `_gcl_au` in place, and the re-opened banner has only toggles and «حفظ الخيارات», with no one-tap refusal.

---

## 2. Event contract

**One call:** `track(name, props)`. It adds the common properties, drops anything not on the allow-list, and sends to each destination only if its consent is on: GA4, PostHog and our own store need **analytics**; TikTok, Google Ads and OpenAI need **marketing**.

**Common properties, added automatically:** `page_path` (cleaned, see 2.3), `page_type`, `surface` (`site` / `app` / `join`), `lang`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` (last touch), `first_source`, `hero_variant` when set.

### 2.1 Events
Status: **K** = exists, name kept. **K+** = exists, wider reach or cleaner properties. **N** = new. PostHog gets every event under the same name. "Own" = also stored for the admin page (section 5).

| Event | St. | Trigger | Properties | Pages | TikTok | Own |
|---|---|---|---|---|---|---|
| `page_view` | K+ | Load and route change, once. PostHog name: `$pageview` | `title` | all | PageView | ✓ |
| `time_on_page` | N | Leaving or hiding the page, visible time only | `seconds`, `max_scroll` | all | | |
| `scroll_depth` | N | First time 25, 50, 75, 100% is reached | `percent` | all | | |
| `cta_click` | K+ | Any `[data-cta]`, or a link to checkout, register, meeting, level test, prices, private, `/try` | `cta_id`, `cta_type` (subscribe / register / meeting / quote / compare / level_test / trial / private / other), `section`, `package`, `destination` (path only) | all | ClickButton | ✓ |
| `whatsapp_click` | K | WhatsApp link (none while the number is null) | `cta_id`, `section` | all | Contact | ✓ |
| `outbound_click` | N | Link to a host outside fluentia.academy | `host` | all | | |
| `view_packages` | K | Packages section on screen | `section` | home, prices, business, private | ViewContent, only where the page sent none | ✓ |
| `package_view` | N | One card half visible for 1 s, once per page | `package`, `section` | same | | ✓ |
| `package_cta_click` | K+ | Button on a package card (fires instead of `cta_click`) | `package`, `section`, `cta_id` | same | ClickButton | ✓ |
| `package_picker_result`, `pricing_tier_switch` | K | As today | `package` | home, prices | | |
| `package_compare` | N | Compare table opened or used | `package` | home, prices | | |
| `seat_counter_view` | N | `[data-seats]` visible with a number | `package`, `seats_left` | home, prices, checkout, waves | | |
| `faq_open` | K+ | FAQ item opened | `faq_id` (position or slug, not the text) | all | none (today ClickButton: see 2.2) | |
| `begin_checkout` | K | Checkout page ready | `package`, `value`, `currency` | `/checkout/*` | InitiateCheckout | ✓ |
| `checkout_submit` | N | Pay pressed and accepted by the form | `package`, `value` | same | AddPaymentInfo | ✓ |
| `purchase` | K+ | Welcome page after the server confirms payment | `package`, `value`, `currency`, `transaction_id` = one-way hash of the reference | `/checkout/welcome` | CompletePayment | ✓ |
| `checkout_fail` | N | Return with `failed=1`, or an error shown | `package`, `reason_code` (fixed list) | checkout | | ✓ |
| `checkout_register_fallback` | K | As today | `package` | checkout | | |
| `level_test_view`, `level_test_start`, `level_test_stage_complete` | K | As today | `stage`, `event_id` | `/level-test` | | from table |
| `level_test_question` | N | Each answer submitted | `step`, `stage` (never the answer) | same | | |
| `level_test_contact_submitted`, `level_test_result_view`, `level_test_book_click`, `level_test_share` | K | As today | `level`, `confidence` | same | SubmitForm + Lead / none / Contact / none | from table |
| `generate_lead` | K | A real lead was accepted | `form_location`, `package`, `value`, `currency`, `event_id` | all forms | SubmitForm, Lead, CompleteRegistration, as today | from table |
| `register_open`, `register_success` | K | As today | `form_location`, `package_interest`, `goal` | sheet, `/register` | through `generate_lead` | ✓ |
| `form_start` | N | First input in a form, once | `form_id` | register, executive, meeting, careers, partners, private, waves, quote | | ✓ |
| `form_submit` | N | Server accepted it | `form_id` | same | | ✓ |
| `form_error` | N | Submission refused | `form_id`, `reason_code` | same | | |
| `email_template_open` | N | Template page opened | `slug` | `/emails/*` | | ✓ |
| `email_fill_start` | K | First field touched | `slug`, `variant` | same | | |
| `email_fields_complete` | N | All fields filled, once | `slug`, `variant` | same | | |
| `email_template_copy`, `email_subject_copy`, `email_mailto_open` | K | As today | `slug`, `variant` | same | | ✓ |
| `email_template_switch`, `email_data_clear`, `email_filter` | K | As today | `slug` / `group` | same | | |
| `cv_start`, `cv_step`, `cv_template`, `cv_preview`, `cv_finish`, `cv_sample`, `cv_clear`, `cv_helper_insert`, `cv_cta_click`, `cv_text_copy`, `cv_pdf_share`, `cv_pdf_inapp` | K | As today | `step`, `template` | `/tools/cv` | | start, finish |
| `cv_pdf_download`, `work_pdf_download` | K | As today | `field` | cv, work-english | | through `file_download` |
| `file_download` | N | Every file, **including** the two above | `file_name` (our own file name, never the visitor's) | all | Download | ✓ |
| `tool_use` | K | As today | `tool`, `mode` | `/tools/*` | | |
| `trial_band_view`, `trial_band_select`, `trial_band_click`, `trial_click` | K | As today | `field`, `surface` | private, work-english, home | | |
| `trial_start`, `trial_question`, `trial_complete`, `trial_signup` | N | Lesson on `/try`: started, each answer, finished, lead accepted | `field`, `step` | app `/try` | signup → SubmitForm + Lead | from table |
| `search_use`, `filter_use` | N | Search settled 1 s; filter chosen. Fire **with** `work_term_*` and `email_*`, which stay | `where`, `has_results` / `where`, `filter`, `value` (fixed list) | all lists | | |
| `story_open`, `story_cta_click` | K | As today | `slug` | home, stories | | |
| `video_play`, `video_complete` | N | Story video starts, reaches the end | `slug` | stories, home | | |
| `executive_toggle` | N | Toggle on `/executive` | `value` | `/executive` | | |
| `quote_print` | N | Price quote printed or saved | `package` | `/business`, `/executive` | | ✓ |
| `not_found` | N | 404 page shown | cleaned path | 404 | | ✓ |
| `chat_open`, `chat_first_message`, `chat_reply_seen` | K | As today | `page_type` | all | | open |
| `careers_role_open`, `careers_step` | N | Role chosen, step finished; also the general application | `role`, `step` | `/careers` | | from table |
| `verbs_*`, `speak_demo_*`, `hero_scene_select`, `work_sector_jump`, `work_glossary_*`, `share` | K | As today | as today, minus free text | as today | | |
| Join portal's existing names (`portal_viewed` … `nudge_resumed`) | K | As today | as today | join | `Lead`, `SubmitForm`, `InitiateCheckout` as today, same dedupe ids | from table |

If a page has no compare table, toggle or quote button when P3 gets there, drop the event and say so. Don't build a feature to fit the event.

### 2.2 Changes to existing names and mappings
No event is renamed. Four mappings change:
1. `cta_click` on static pages: `source_page` → `page_path`, `destination` keeps its name. Reason: one report across all pages. Old reports filtered on `source_page` stop at the deploy date.
2. `purchase.transaction_id`: raw token → its hash. Reason: A8. Same payment, same hash, so de-duplication still works.
3. `faq_open` no longer sends TikTok `ClickButton`. Reason: it teaches TikTok that reading an answer is a buying click. **Before shipping, P3 checks that no live ad group optimises for ClickButton.** If one does, leave it.
4. `ViewContent` and PageView go out once per page, not twice. TikTok's `ViewContent` count will drop on `/` and `/start`; that is the correction, not a loss.

Ids added later to `cta_click` (no new event name): `level_test_email`, the button that sends the level-test result by email (`/level-test`, funnel C4). The address is never in the event. `checkout_continue`, «متابعة إلى الدفع» on `/checkout/*` (funnel C5): the number is not in the event. `checkout_chat`, `checkout_call`, `checkout_email`, the three ways to ask before paying on `/checkout/*` (funnel C5).

### 2.3 What may be sent
- **Allowed keys:** the common ones, the properties in 2.1, and `event_id`. Anything else is dropped, with a console warning in dev only. Text values are cut at 80 characters; values that look like an email, a phone number, a UUID or a token of 20+ characters are dropped.
- **Never:** name, phone, email, employer, message, typed search text, answers, file names chosen by visitors, link tokens, payment references, chat text. A SHA-256 hash of the phone goes to TikTok only, with marketing consent only, as advanced matching (already the case in the browser).
- **Clean addresses.** One function, `cleanUrl()`, used by every destination: keeps only `utm_*` in the query, removes the hash, and turns `/m/x`, `/i/x`, `/join/meeting/x`, `/careers/invite/x`, `/careers/pledge/x`, `/enroll/x`, `/enroll-b/x`, `/join/x`, `/join/group/s/x`, `/renew/x`, `/r/x`, `/verify/x` into `/m/:token` and so on. GA4 must get it as `page_location` **and** `page_referrer`, or the next page leaks the token as the referrer. TikTok's PageView reads the address by itself, so the pixel is **not loaded at all** on token routes.

---

## 3. Identity and attribution

### 3.1 Today

| Step | Carries | Lost |
|---|---|---|
| Site, browser | `flu_vid` in localStorage; `flu_attr_first` (90 days), `flu_attr_last` (session) | All limited to `fluentia.academy`; subdomains can't read them |
| Site → app `/try` | `vid`, ref; `utm_source` = the page name | **The real campaign is overwritten** by the page name |
| Site → join portal | utm, click ids | The visitor id. The portal keeps its own first/last touch in `fj_attr` on `.fluentia.academy` |
| Site → checkout | Last-touch utm, ref, `?src=`, click ids still in the address | First touch, visitor id |
| Lead → student | `crm_leads.student_id` (13 rows linked) | utm: `students` has only `ref_code`, `affiliate_id` |

What each intake stores:

| Intake | Stores | Missing |
|---|---|---|
| `lead-intake` | source/medium/campaign, ref, visitor id; `utm_content`, `oppref` in `crm_events.meta` | first touch, landing page |
| `register-interest` | utm ×3, ref, visitor id on `leads` | first touch, landing; a repeat within 24 h doesn't update utm |
| `level-test-submit` | utm ×3, visitor id, click ids, referrer, landing path on `level_test_results` | first touch; not copied to the CRM lead |
| `trial-lesson` | utm ×3 (page names), ref, visitor id | the real campaign, first touch |
| `site-checkout` | `billing_guest_checkouts.src` (utm, click ids, ref, page) | visitor id, first touch. Its CRM lead says `direct_checkout` with no utm |
| `sprint-public` (executive) | utm ×3 + page on `b2b_inquiry.utm` | visitor id, first touch |
| Hiring | `source` jsonb on `hr_applications` | nothing needed: applicants are not customers |
| `submit-affiliate-application`, `site-chat`, `admissions-bot` | utm and visitor id for the last two | first touch |

Columns:
- `leads` has `source`, `utm_source/medium/campaign`, `visitor_id`, `ref_code`, `first_click_at`, `form_location`. **Missing:** content, term, first touch, landing page.
- `crm_leads` has `campaign`, `source_group`, `utm_*_id` (never filled: 0 of 395 in 30 days), `lead_source_id` → `leads.id`. **Missing:** visitor id, both touches.
- `students`: **missing both touches.** `student_acquisition_journeys` (26 rows) already pieces history together from forms by phone.

Real coverage, 30 days: 15 of 46 `leads` carry a utm and 32 of 46 a visitor id. Of 395 `crm_leads`, 272 came from TikTok DMs or ads, not the site; they will never have a site utm, and the admin page shouldn't count that as a gap.

### 3.2 Design
**One cookie, `flu_touch`, on `.fluentia.academy`, 90 days, written only after analytics consent:**

```
{ v:1, id:"v_…", f:{ s,m,c,ct,r,l,at }, l:{ s,m,c,ct,r,l,at } }
```
`id` = the existing `flu_vid` value (reused, so history continues). `f` / `l` = first / last touch: source, medium, campaign, content, referrer **host**, cleaned landing path, time. No link token, no `ref` person code, no click id. Under 1 KB.

- **Click ids** (`ttclid`, `gclid`, `fbclid`, `oppref`) go in `flu_click`, 30 days, only after **marketing** consent.
- **Before any choice**, the touch lives in memory and in the page address only. When the visitor submits a form, the current visit's utm goes with it: it names a campaign, not a person, and the visitor is sending us the request. No visitor id, first touch or click id without consent.
- **PostHog** starts with `id` as its distinct id on all three surfaces, so site → app → join is one person without cross-domain tricks. After sign-in, the app's existing `identify(user.id)` joins that history to the account. The site never identifies anybody.
- **Site → app `/try`:** the page name moves to `surface`; `utm_*` carries the real campaign.
- **Join portal** reads `flu_touch` first, keeps `fj_attr` for its own resume logic, writes it only with consent or as a session cookie, and **stops storing `t` in it** after checking what `getAppToken()` needs.
- **Partner `?ref=`** (`flu_ref`) is kept without consent, because it is how partners get paid and it identifies the partner, not the visitor; `/privacy` must say so. The `track-click` call waits for analytics consent. No SQL function reads `affiliate_clicks` (1 row in total), but P2 must confirm no edge function pays by it.

**Database (P4), nullable columns only, nothing rewritten:**
- `leads`: `first_touch jsonb`, `last_touch jsonb`
- `crm_leads`: `visitor_id text`, `first_touch jsonb`, `last_touch jsonb`
- `students`: `first_touch jsonb`, `last_touch jsonb`

`crm_leads` is filled by the intake functions; `students` when `crm_leads.student_id` is set. Four functions set it: `portal_activate_applicant`, `coord_lead_link_student`, `join_svc_mark_enrolled`, `crm_merge_leads`. One small trigger on `crm_leads.student_id` covers all four and only fills empty values. `crm_leads` already has 18 triggers, one of which sends ad events (`trg_crm_leads_z_capi`): **never backfill it with a plain UPDATE before reading what that trigger and the DNC and touch triggers do.** Fill `first_touch` once, never overwrite it; `last_touch` may change until the lead is won.

---

## 4. Consent (PDPL)

**Decided: nothing non-essential leaves the browser, and nothing non-essential is written to the device, before consent.**

| Today | Change | Phase |
|---|---|---|
| Banner on React pages only | The same banner on static pages and `/tour`, from one shared file | P2 |
| Google loads for everyone | `gtag.js` is not requested until analytics **or** marketing is on. GA4 needs analytics, the Ads tag needs marketing | P2 |
| Refusal still sends pings | Refusal = no request to any analytics or ad host | P2 |
| Only marketing is shared with subdomains (`fluentia_mkt_consent`) | Add `fluentia_ana_consent` = `1` / `0`, same domain, 180 days. Keep the existing cookie and localStorage key, so nobody who already chose is asked again | P2 |
| App and join never ask | Join portal and public app pages read both cookies. No cookie = nothing runs. Whoever lands there directly from an ad sees the same small banner | P5 |
| Withdrawal keeps cookies | Stop every tool at once, then delete `_ga*`, `_gcl*`, `_ttp`, `_tt_*`, `ph_*`, `flu_touch`, `flu_click`, `flu_vid`, `flu_attr_*`, `flu_hero_variant` | P2 |
| Re-opened banner has toggles only | «قبول الكل» and «الضروري فقط» always visible, same size and weight | P2 |
| Text names Google Analytics only | Name PostHog, screen recording with hidden inputs, and TikTok / Google / OpenAI ads | P2 |
| `/privacy` says GA4 gets cookieless pings before consent (lines 41, 267) and lists PostHog for the app only (§13) | Rewrite those lines; list every tool, its purpose, storage time and how to withdraw. Settings link in every footer, static pages included | P2 |
| `tiktok-events-api` ignores consent | The browser doesn't call it without marketing consent, **and** sends `consent:true`, which the function requires. Deploy order: site first, function second, or leads' ad events stop in between | P2, P4 |
| App: Sentry before consent | Signed-out public pages: Sentry and PostHog wait for analytics consent (`client_error_log`, our own table, still records crashes). Signed-in use is unchanged | P5 |

**PostHog replay and heatmaps:** production only, after analytics consent, all inputs masked, plus text masking on every form, the chat, the CV preview and the email preview (they show typed text *outside* inputs). Not started on `/checkout/*`, on token routes, on `/careers` or on `/login`.

**What Ali will notice.** GA4 visitor numbers will **drop on the deploy day**, because it now counts only people who accept. Traffic itself has not dropped. Periods before and after aren't comparable. Google Ads and TikTok will also see fewer conversions.

---

## 5. Data for «تحليلات الموقع»

### 5.1 Volumes (read-only, last 30 days unless stated)

| Source | Count |
|---|---|
| `leads` | 46 (7 test) |
| `crm_leads` | 395 (7 test) |
| `level_test_results` | 80 started, 38 completed |
| `trial_funnel_events` / `trial_sessions` | 37 from 24 visitors / 3 |
| `billing_guest_checkouts` | 52: 35 canceled, 11 created, 3 paid, 3 refunded |
| `hr_applications` | 277 started, 185 submitted |
| `join_applications`, `meeting_requests` | 9, 42 |
| `analytics_events` (signed-in app) | 69,427; whole table 266,017 rows, 180 MB |
| Supabase requests, last 24 h | 175,120 |
| Database size | 1,050 MB |

**Visits to the site are not known**: there is no access from here to GA4, PostHog or Cloudflare. Indirect signs: 26 checkout-config calls from 12 addresses in 24 h, and 480 TikTok ad clicks on the last ad day (12-03). Planning figures below are assumptions, not measurements.

### 5.2 Recommendation
1. **Everything after the visit comes from existing tables**, which are complete whatever the visitor chose: level test, trial, leads, meetings, checkouts, payments, careers.
2. **Only the top of the funnel needs something new**: visits, CTA clicks, package interest, downloads. A small store, `site_events`, fed only with analytics consent and only by the events marked "Own" in 2.1.
3. **Path: browser → one database function, `site_events_log(jsonb)`.** Not a Cloudflare Function: its 100,000/day limit is shared with `/tour`, `/status-data` and the registration fallback, so a busy ad day could break those, and it would still have to write to the database. Not `log_events`: that is for signed-in users.

| | Quiet day (assumed 100 visits) | Stress day (assumed 2,000 visits, all consenting) |
|---|---|---|
| Rows (about 5 per visit) | 500 | 10,000 |
| Writes (batched, up to 3 per visit) | 300 | 6,000 = 3.4% of today's requests |
| Stored at 30 days (0.7 KB per row, as `analytics_events` measures) | 10 MB | 210 MB if every day were like this |

**Rules for the store:** raw rows kept 30 days, then only `site_events_daily` totals (kept for good); 30 events per call, 200 per visitor per hour, 20,000 rows a day in total, then dropped silently; the server repeats the allow-list and address cleaning; no IP, no user agent (device class only); anonymous users may only call the function and can read nothing. It is an open `security definer` function by design, so it needs the `@lint-ok` comment from `CLAUDE.md`. Sending waits for idle or page hide, never blocks a click and ignores failures.

### 5.3 Saying it honestly on the page
People who refuse can't be counted, so visitor numbers are **always lower than reality**, by an unknown amount. The page must:
- label visits, CTA clicks, package interest and downloads: «من وافقوا على التحليلات فقط. العدد الفعلي أعلى.»
- label tests, requests and payments: «العدد كامل، من سجلات المنصة.»
- **never divide a complete number by a partial one.** "Visitor → lead" uses only leads whose `visitor_id` is in `site_events`, and shows both counts. From level test to paid, use the complete tables.
- show «مصدر غير معروف» as its own row, keep TikTok DM leads in a separate row from site leads, exclude `is_test`, and show «يبدأ العدّ من <تاريخ الإطلاق>» instead of zeros for earlier days.
- not show percentages for groups under 20 (only 3 paid checkouts in 30 days), just the counts.

---

## 6. Build list

**P2 · site core**
- New `public/t/fl-track.js`: one plain file, no bundler, deferred, used by React and static pages alike. Holds consent, banner, `cleanUrl`, allow-list, `flu_touch`, `flTrack()` and the loaders for GA4, Ads, TikTok, OpenAI, PostHog. A version in the file name or query, so a cached copy can't outlive a deploy.
- `index.html`, `tour.html`, `scripts/build-guide.mjs`, `scripts/guide/track-inline.mjs`: remove the direct `gtag` / `ttq` loading, include the shared file.
- `src/lib/track.js`, `tiktokPixel.js`, `openaiPixel.js`, `attribution.js`, `experiment.js`, `src/utils/tracking.js`, `src/utils/affiliateTracking.js`, `src/lib/trialLink.js`, `src/lib/portal.js`: keep the exported functions, make them thin calls to the shared file.
- `src/components/CookieBanner.jsx` → opens the shared banner. `src/App.jsx` (route-change `gtag('config')`), `StartPage.jsx:227`, `PrivatePage.jsx:505`: single page view.
- `src/pages/checkout/WelcomePage.jsx`: hashed `transaction_id`. Nothing else in checkout changes.
- `src/pages/PrivacyPolicy.jsx`, footers in `src/inner-light/shell.js` and `scripts/guide/light-template.mjs`.
- Check PostHog's current options in its docs before writing (masking, starting with a given id, opting out).
- **Pass:** with no choice and after refusal, 0 requests to any analytics or ad host on every page type; 0 tokens in any request on the six token routes; LCP / CLS / INP not worse.

**P3 · site events**
- Global listeners in `fl-track.js`: `cta_click`, `outbound_click`, `file_download`, `scroll_depth`, `time_on_page`, `package_view`, `seat_counter_view`, `form_start`, `faq_open`.
- By page: `src/pages/executive/ExecutivePage.jsx`, `src/pages/sprint/ExecutiveForm.jsx`, `src/pages/meeting/*`, `src/pages/partners/PartnerApplyForm.jsx`, `src/pages/careers/{CareersPage,general}.jsx`, `src/pages/private/PrivateLeadForm.jsx`, `src/pages/stories/{StoryList,StoryPage}.jsx`, `src/components/stories/*`, `src/pages/checkout/CheckoutPage.jsx`, `src/pages/NotFound.jsx`, `src/pages/level-test-v2/events.js`, `src/pages/work/*`, `src/register/tracking.js`, `src/cv/*`, `src/score-tools/client.js`, `scripts/guide/{emails,email-page,email-hub,cv-page}.mjs`.
- Give a `data-cta` to body links that have none (measured without: `/guide/faq` → `/prices`, `/private` → `/checkout/intensive`, `/business` → `/level-test`, `/stories/malak` → `/private`).
- **Pass:** each event in 2.1 seen exactly once, on iPhone WebKit too.

**P4 · data (LMS repo)**
- Migration: columns in 3.2, the student trigger, `site_events`, `site_events_daily`, `site_events_log`, nightly roll-up and purge, `site_analytics_report(p_from, p_to)` for admins only.
- `supabase/functions/`: `lead-intake`, `register-interest`, `level-test-submit`, `trial-lesson`, `site-checkout` (stores the touch only; no change to payment), `sprint-public`, `site-chat`, `admissions-bot`, `tiktok-events-api` (consent field). Start from the live source of each and keep its `verify_jwt`.
- SQL: `crm_lead_intake`, `crm_register_interest`, `lt_attach_lead`. Update the line in `crm_funnel()` that says attribution isn't captured from the site, once it is.
- **Pass:** a marked test lead carries both touches from form to `crm_leads`, then is soft-deleted.

**P5 · app public pages (LMS repo)**
- `src/main.jsx`, `src/lib/monitoring.js`: start only if signed in or `fluentia_ana_consent=1`; clean token addresses in Sentry and PostHog, breadcrumbs included.
- New `src/lib/publicTrack.js` (same contract, same cookie). Pages: `src/pages/public/trial/TrialLesson.jsx`, `enroll/EnrollPage.jsx`, `enroll-b/EnrollPage.jsx`, `join/FastJoinPage.jsx`, `group-open/*`, `renew/*`, `LoginPage.jsx`, partners pages; `src/lib/{openaiPixel,checkoutPixel}.js`, `src/utils/affiliateTracking.js` (30-day cookie against 60 on the site: make both 60).
- Join portal: `join/lib/{track,attribution}.js`, `join/app.jsx`.
- The WhatsApp value and the `/join` load error, per the handoff.
- **Pass:** 0 PostHog and Sentry requests on public pages without consent; one id from site to `/try` to join; signed-in tracking unchanged.

**P6 · admin (LMS repo)**
- One shared page, `src/features/siteAnalytics/SiteAnalytics.jsx`, used by both admins, reading `site_analytics_report`.
- Old admin: `src/routes/AdminRoutes.jsx` (`/admin/site-analytics`), `src/config/adminNavigation.js` in the `sales` group, `src/config/navIcons.js` if the icon is new.
- New admin: `src/staff/routes.jsx` (`/staff/sales/site`), `src/staff/pages/sales/SalesPage.jsx` (tab), `src/staff/lib/pageIndex.js`.
- Reuse the figures behind `lt_funnel`, `abot_admin_funnel`, `hr_careers_funnel`, `portal_staff_numbers`; don't recalculate them differently. Correct the "2 of 134" note in `src/components/admin/LeadFunnelWidget.jsx`.

---

## 7. Open points
- **Cloudflare Web Analytics (A9)** needs a switch in the Cloudflare dashboard for the three hosts. Until it is off, "nothing before consent" is not fully true. It is not signed in on this Mac.
- **Google Ads conversion label:** only visible in the Ads account. Without it, conversions may not be credited.
- **`crm_capi_events` (A10):** the reason for the failures was not investigated.
- **Real visit numbers** and arrival in GA4, TikTok and PostHog: not verified.
- **Tokens already sent to Google** (A1) stay in GA4's records. Deleting them, or expiring old links, is Ali's decision.
- **Legal wording:** this follows the spec's reading of PDPL. It is not legal advice.

---

## 8. P3 coverage on fluentia.academy (2026-12-24, production)

Run: `node tools/site-events/matrix.mjs --part=a|b|c --engine=chromium|webkit` (run a, b, c together; 1.5 to 3 min each; `--local-fl`, `--base`, `--only`, `QA_DEBUG=1`). Chromium 1440 and WebKit 390, 84 checks each, all passed. Each action is done with consent (one event per destination) and after a refusal (nothing). Analytics hosts are blocked and Supabase and Moyasar are answered locally, so this shows what the page **tried** to send, not what arrived.

| Event | Page tested | Tested |
|---|---|---|
| `page_view` (load, route change, back, forward) | every page below, 404 | yes |
| `time_on_page` | `/`, 404 route change | yes |
| `scroll_depth` | `/` | yes |
| `cta_click` | `/`, `/executive`, `/partners`, `/business` | yes |
| `outbound_click`, `file_download` (generic link) | `/` | yes |
| `view_packages`, `package_view`, `package_cta_click` | `/`, `/prices` | yes |
| `seat_counter_view` | `/checkout/asas` | yes (home, prices, elite: no) |
| `faq_open` | `/private`, `/prices` | yes |
| `begin_checkout`, `checkout_submit`, `checkout_fail` | `/checkout/asas` (bank refusal, refused start, `?failed=1`) | yes |
| `purchase` | `/checkout/welcome` | no |
| `level_test_view`, `level_test_start`, `level_test_question` | `/level-test` | yes |
| `level_test_stage_complete`, contact, result, share | `/level-test` | no (unchanged code) |
| `form_start` | executive, partners, register, meeting, careers | yes (join, waves, private: no) |
| `form_submit` | executive, partners, meeting | yes (register, careers, join: no) |
| `form_error`, `generate_lead` | forms | no |
| `executive_toggle` | `/executive` | yes |
| `careers_role_open` | `/careers` | yes |
| `careers_step`, general application submit | `/careers` | no |
| `search_use`, `filter_use` | `/verbs`, `/work-english/nursing`, `/emails` | yes (stories has no chips with today's data) |
| `email_template_open`, `email_fill_start`, `email_fields_complete`, copy | `/emails/leave-request` | yes |
| CV `file_download` (`cv.pdf`), `cv_pdf_download` | `/tools/cv` | yes |
| `work_pdf_download` | `/work-english/nursing` | yes |
| `video_play`, `video_complete` | `/stories` (media events dispatched by the script) | yes (home: no) |
| `not_found` | 404 | yes |
| `whatsapp_click` | none: the number is null | no |
| `chat_*`, `story_open`, `story_cta_click`, `trial_band_*`, other kept names | unchanged by P3 | no |
| `trial_*` on `/try` | app | yes, see section 9 |
| `quote_print`, `package_compare` | **dropped**: no quote print button and no compare table or toggle exists | n/a |

---

## 9. P5 coverage on app.fluentia.academy and join.fluentia.academy (2026-12-24, production)

Run: `node tools/site-events/app-matrix.mjs --part=a|b|c [--engine=webkit|chromium] [--app=] [--join=] [--only=] [--shots=dir]`. One browser per part, so all three can run together. Every Supabase call is answered locally and personal links use a made-up token, so nothing is written or read. Each page is checked three ways: no choice yet (nothing sent, nothing kept), refusal (the same), consent (one event per action).

Production result, WebKit 390 and Chromium 1440: **274 of 274** (a 36, b 204, c 34).

| Event or rule | Page tested | Tested |
|---|---|---|
| `page_view` | `/try`, `/partners`, `/partners/terms`, `/partners/submitted`, `/join/group`, `/login`, portal | yes |
| `page_view` without the token, no TikTok, OpenAI or replay | `/join/:t`, `/enroll/:t`, `/enroll-b/:t`, `/renew/:t`, `/offer/:t` | yes (opening the page only) |
| `trial_start`, `trial_question` (once per question), `trial_complete`, `trial_signup` | `/try`, start to phone number | yes |
| Source and the same visitor id sent with the trial lead | `/try` | yes, request caught before it left |
| `form_start`, refused form sends no `form_submit` | `/partners` | yes |
| `form_submit` | `/partners` | yes, on a local server only |
| `portal_viewed`, `start_clicked` (PostHog) | portal | yes |
| Later portal steps, and the source saved on `join_applications` | portal | no |
| One id from the site to the app and the portal | all three hosts | yes |
| Signed-in person: no bar, visitor layer off | app | yes |
| Steps after opening on `/enroll`, `/enroll-b`, `/renew`, `/offer`, `/join/:t` | mocked screens only | looks checked, events no |
| `whatsapp_click` | none: the number is null | no |

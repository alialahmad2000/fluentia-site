# Fluentia — Round 2 · Session E: tracking + contact checks + final QA (RUN LAST, after B, C and D have finished)

Repos:
- Marketing site: `alialahmad2000/fluentia-site` (fluentia.academy)
- LMS: `alialahmad2000/fluentia-lms` (app.fluentia.academy) — only where this prompt says so
- Supabase project: `nmjexpuycmqcxuxljier`

Work fully autonomously from start to finish: no questions, no approval gates, no stop points. Commit and push in small steps and verify on the live site. Don't run a local `vite build` (it is forbidden). Run type checks and lint if the repo has them, and verify on the live deploy.

Context: the previous round (`docs/inner-light/REPORT.md`, commit 2e63098) moved every inner page to the light homepage system. Ali then reviewed the live site page by page. Every note below is his. Each note has an ID. Your report must list every ID in this prompt with a status (done / partial / blocked + why). Nothing may be skipped silently.

Sessions A, B, C and D have finished and each wrote `docs/review-round2/<X>-REPORT.md`. Read all of them first. Work on `main` in both repos.

## Global rules (apply to everything)

- Visual: light homepage system only. **Flat solid colors. No gradients, no glows, no blurred blobs, no glowing/gradient buttons.** A large drawn Fluentia logo in one flat tone as a background motif is allowed.
- Don't invent an "AI-looking" style. Take cues from proven world-class sites (Stripe, Linear, Apple, Notion "for teams", GOV.UK for content pages).
- RTL first, Arabic primary. Mobile must be as polished as desktop (most visitors come from TikTok on iPhone/Safari).
- **Ali's bar for every page:** each page must look designed and organized as if it were the homepage itself. Some pages can be heavier or lighter, but none may look like dumped text.
- **Don't delete content.** Re-order, restructure, reformat. All SEO must stay: URLs, title tags, meta descriptions, canonicals, structured data, H1/H2/H3 text, FAQ text (answers present in HTML), internal links, sitemap, `llms.txt`. Reuse the SEO comparison tool from the previous round (130 URLs) and run it at the end — zero regressions allowed.
- Prices (monthly): أساس 780 · تميّز 1,555 · التدريب الفردي 2,070 · التدريب الفردي المكثّف 3,100. Initial meeting 53 SAR, deducted from the first month. Don't change checkout links, `?src=` params, Moyasar flow, pixel IDs.
- Content guardrails: no accreditation claims, no guarantees, no free trial class (the free offer is the level test), no volume discounts, no Telegram, no "VIP" word, never show private group amounts (208/260/312), packages appear once per page. Keep «د. علي» exactly as written. Always «مرشدين أكاديميين» (never «مدربين») for the practice-session mentors. Arabic copy must sound natural to a Saudi reader, no literal-translation phrasing.
- LMS changes: every admin change goes into BOTH the old and the new admin. Design for all roles (student, trainer, learning coach/academic advisor, admin). DB writes: back up old values first, every UPDATE followed by `.select()` to catch RLS silent failures, soft delete only.

---

## Work in this session
## Phase 5 — N11 Full tracking (site + public app pages)
Known: GA4 `G-19G2SJ1WYL`, TikTok pixel `D79DFR3C77UA3HU6E70G`, UTM source passed into WhatsApp messages. PostHog status unknown. Coverage after the redesign is unverified.

1. **Audit:** list every tracker and event actually firing on each page type, and what's broken or duplicated. Put it in the report.
2. **One `track()` layer** → GA4 + TikTok pixel + PostHog, on fluentia.academy and the public app pages.
   - Cross-domain identity: the same anonymous id and UTM are carried site → app → checkout → student account.
   - PostHog key: use the existing one if present in env or the connected PostHog. If none exists, build everything with PostHog switched off and list "PostHog key" under «تنتظر علي».
3. **Events** (with page, section, package and UTM properties):
   - page view, time on page, scroll depth 25/50/75/100;
   - every CTA click (subscribe, WhatsApp, meeting, quote, compare);
   - package card view and click (which package);
   - checkout start, success, fail;
   - level test start, each step, complete, result level, share;
   - email tool: template opened, fields filled, copy email, copy subject, open in mail;
   - CV tool: each step and download;
   - every file download (file name);
   - field-lesson trial: start, each question, complete, signup;
   - form start and submit (/executive, /meeting, careers, partners);
   - outbound clicks, search/filter use, stories video play/complete, 404s.
4. **Session replay + heatmaps** (PostHog) with **all inputs masked**. Never capture typed text, phone, email, card data or passwords.
5. **Attribution into the CRM:** first-touch and last-touch source/UTM/landing page saved on every lead and student record (`crm_leads`, `students`), via a migration if columns are missing.
6. **Admin «تحليلات الموقع»** (old + new admin): funnel visitors → level test → meeting/checkout → paid; top pages, top CTAs, package interest, downloads, conversion per source.
7. **Saudi PDPL:** a consent banner for analytics/ads cookies (essential always on), an updated /privacy listing the tools, opt-out respected, no PII in URLs or event properties.

  Instrument everything that sessions A–D built as well: the email tool, the CV tool, PDF downloads, the /executive toggle, stories filters, seat-counter views and the general careers application.

## Phase 6 — Contact checks

### N5 — hi@fluentia.academy really works
- Verify the Cloudflare Email Routing rule hi@fluentia.academy → fluentia.sa@gmail.com is Active and the MX/SPF records are intact.
- Send a real test email to hi@fluentia.academy (via Resend from noreply@fluentia.academy) and confirm it arrives in fluentia.sa@gmail.com, not spam. Use Chrome; that inbox is account index `/u/1`.
- Check every `mailto:` on the site is exactly hi@fluentia.academy. No ali@ on public pages.

### WhatsApp number
Another chat says the academy's current WhatsApp number may be out of service. Put the number in ONE config constant used by every WhatsApp link and button on the site and the public app pages, so swapping it is a one-line change. Keep the current number (+966 55 866 9974) until Ali gives a new one. Report how many places now read from the constant.
- Session D found the unified WhatsApp number field in the LMS/app config is **empty**, so the academy's WhatsApp links on the app pages are hidden right now. Fill that field with the same number (back up the row first, `.select()` after the update), confirm the links show again on the public app pages, and make the site and the app read the same value.
- Leave the /renew «share with a friend» WhatsApp button as it is: it opens the student's own WhatsApp to send a link to a friend, with no academy number.
- Session D saw `/join` (app) show «تعذر تحميل الصفحة» once on mobile right after a deploy, then load fine 5 times. Load `/join` on iPhone WebKit at least 10 times, including right after this session's own deploy. If it fails again, find the cause (stale chunk after deploy, missing lazy-load retry) and fix it so a new deploy never shows that error to a visitor.


## Carry-over items from the A–D reports (do these too)
The session reports are in `docs/review-round2/` on `main`. Copies may also sit in the worktrees: `/Users/dr.ali/projects/fluentia-site-B/docs/review-round2/B-REPORT.md`, `/Users/dr.ali/projects/fluentia-site-C/docs/review-round2/C-REPORT.md` and `/Users/dr.ali/projects/fluentia-site-D/docs/review-round2/D-REPORT.md`. Read all of them.

1. **«راسلنا» button:** on mobile it covers part of the price line in the first screen of /business. Fix the button's position or offset site-wide so it never covers content, CTAs or prices on any page.
2. **/careers print in Safari:** check the print button on /careers in WebKit/Safari (it may have the old broken-print problem). Fix it if it's broken.
3. **Careers form spam protection:** add Cloudflare Turnstile (free) to the careers application form, including the general application, without breaking the voice/interview step.
4. **Voice transcription is down since 21 Dec, 3:59 PM** (session B found it: the AI service credits ran out). It also breaks the students' speaking tools.
   - Do not top up or pay anything.
   - Investigate a route that needs no payment: which of the three services still has credit, whether ElevenLabs speech-to-text (Ali has an active ElevenLabs Starter plan; reuse the existing key) can replace the empty one, and whether the browser's built-in speech recognition can cover the students' tools.
   - If a safe no-pay switch exists, implement it behind a config flag and verify it on live with a test recording.
   - Report clearly what works now and what still needs Ali.
5. **Seat counter, end to end:** verify the same seat number on /prices, checkout, /waves and the homepage, and that it reads from `seat_counters`.
6. **N11 definition:** in session C's report, N11 = full site tracking. That is this session's main work (Phase 5 above).
7. **Mobile menu («القائمة») on every page.** Checked live on 23 Dec at phone width. The menu opens and shows: الأسعار، التدريب الفردي، للشركات، اختبار المستوى، قصص طلابنا، من نحن, then the «اشترك الحين» button, «سجّل اهتمامك» (`/register?from=menu`) and «دخول الطلاب». Do this:
   - On real iPhone WebKit (Playwright `iPhone 13`) and Android Chrome, open the menu on **every public page** (not just the homepage). Tap every item and confirm it lands on the right page with no 404, no blank page, no horizontal scroll, and the menu closes after the tap.
   - Confirm the menu is the **same** on all pages (same items, same order, same look). Pages that still carry an old or different menu get the shared one.
   - «اشترك الحين» in the menu: confirm it goes to the pricing section (on the homepage) or `/prices` (elsewhere), never to a dead anchor.
   - Close button, tapping outside, the back gesture and Esc all close it. The page behind doesn't scroll while it is open. It isn't hidden behind the cookie banner or the «راسلنا» button.
8. **«سجّل اهتمامك» sheet (opened from the menu, from `/register?...` links, and from anywhere else that uses it).**
   - Package options: remove **«الآيلتس»** as a package. There is no IELTS package; IELTS goes through التدريب الفردي (it stays in the «هدفك» list as «الآيلتس أو الابتعاث»). Put **الفردي المكثّف** first so it matches the flagship order everywhere. Use the full official name «التدريب الفردي المكثّف» if it fits on one line on a 390px phone.
   - Pre-selection: links that pass `pkg=` or `goal=` (e.g. `/register?pkg=unsure&goal=other&from=student_budget`) must pre-select the matching chips. Test each one.
   - **Submit end to end with test data** (name «اختبار — احذف», phone 0500000000) from the menu on iPhone WebKit. Confirm:
     - the visitor sees a clear Arabic success message;
     - the lead lands where the team actually works (the CRM leads/contacts table, with source = `from` value, package, goal, preferred time and contact method);
     - Ali/the team gets whatever notification the other forms send;
     - the tracking event for a lead fires (GA4 + TikTok `SubmitForm`/`Lead`, consent-aware).
     Then soft-delete the test lead and report its id.
   - Validation: an empty name, a wrong phone (not 05 + 8 digits, accept +966 too) and a missing package/goal show inline Arabic errors and don't submit. No double submit on a double tap.
   - The sheet scrolls on a short phone (iPhone SE 375×667) with the «أرسل طلبي» button always reachable, and the keyboard doesn't cover the field being typed in.

## Final QA for the whole round
1. Run the SEO comparison on every URL: the previous 130 plus all new ones (story pages, /tools/cv). Zero regressions are allowed.
2. Take Playwright screenshots at desktop width and at 390px mobile of: /, /business, /executive, /private, /prices, /adults, /about, /stories + 1 story page, /careers, /emails + 2 templates, /work-english + 2 fields, the interview guide, /tools/cv, /level-test, and the app field-lesson trial.
3. Check every page for:
   - flat light design, no gradients or glows;
   - the homepage header and footer;
   - correct RTL and no horizontal scroll;
   - the sticky navigation working;
   - CTAs and checkout links working;
   - المكثّف showing as the flagship everywhere;
   - the same seat number everywhere;
   - new level names everywhere (grep both repos for the old names: zero left);
   - tracking events firing (check network and console).
4. Fix what fails and push.

## Commit & deploy
```
git add -A
git commit -m "Round 2 E: tracking + final QA (N11, N5, WhatsApp)"
git push origin main
```

## FINAL report (the one Ali reads)
Write `docs/review-round2/FINAL-REPORT.md` in English, then give a short summary in Arabic. It must contain:
1) **ONE table with every note ID from the whole round** and its status and live link: N1, N2, N3, N4, N5, N6, N7, N8, N9, N10, N11, N12, N12b, N12c, N13, N14, N15, N15-interview, N16, SEATS, WhatsApp. Merge the A–D reports and re-verify each ID live yourself.
2) What is blocked and needs Ali («تنتظر علي»), for example the PostHog key.
3) The tracking audit findings.
4) Links to check.

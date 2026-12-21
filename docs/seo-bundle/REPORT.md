# SEO bundle: final report (P3, 21 Dec 2026)

Branch `feat/seo-bundle`, shipped to `main` by fast-forward push. Commits:
`0314081` P0 C (prices/private secondary register link, outage backup storage) ·
`e60685f` P1 (IELTS fee page retarget, alternateName, /about line, lead tracking audit) ·
`0c21a5d` P2 (free score tools) · `7fe3112` P3 (`fix(seo): score tools and IELTS pages final QA`) · docs-only commit after it (this file + handoff).
Deploy of `7fe3112` on Cloudflare Pages: Production, ready; production serves the new H1/meta/rounding text (checked by content, not status).

## Live URLs
- https://fluentia.academy/tools (hub, FAQ 3 Q, CollectionPage + ItemList)
- https://fluentia.academy/tools/step-to-ielts (WebApplication, 5 Q FAQ)
- https://fluentia.academy/tools/ielts-band-calculator (WebApplication, 5 Q FAQ)
- https://fluentia.academy/guide/ielts-test-fee-saudi, /guide/ielts (retargeted in P1)

Word counts (the `.md` mirrors, after P3): /tools 222, step-to-ielts 2,011, band calculator 867 (P2 reported different numbers because they included front matter / slot text; the mirror counts are the stable ones).

## What P3 found and fixed
1. **Owner wording restored** on /tools/step-to-ielts. H1: «تحويل درجة ستيب إلى آيلتس وتوفل: جداول الجامعات السعودية الرسمية». Meta description: «أداة مجانية لتحويل درجة ستيب إلى آيلتس وتوفل، مع جداول رسمية من جامعة الملك سعود وجامعة الملك عبدالعزيز وغيرها، ونتيجة كل جامعة برابط مصدرها.» The scope sentence, the hub FAQ and the calculator note now say «كل جدول رسمي من الجامعة التي نشرته، وليس جدولاً من هيئة تقويم التعليم والتدريب». Only «official from Qiyas/ETEC» is excluded. The quick answer and FAQ keep «لم نجد جدولاً رسمياً واحداً من الهيئة»: an honest unprovable negative, same as /guide/step. `<title>` unchanged («… حسب كل جامعة»).
2. **IELTS .25/.75 rounding: FOUND** on https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail: «If the average of the four sections ends in .25 … rounded up to the next half band, and if it ends in .75 … rounded up to the next whole band». Now stated on /tools/ielts-band-calculator with that link, and in the FAQ «6.25 تصير 6 أو 6.5؟». The calculator already did it (6.25→6.5, 6.75→7; unit tests cover both; checked live in WebKit: 6.5/6.5/5/7→6.5, 7/7/6.5/6.5→7, 6.5/6/6/6→6, 4/3.5/4/4→4). The organisations page on ielts.org only says «nearest half band», so the rule is cited from the test-taker page only.
3. **Fee page, 390×844:** the fee table started at y=1120. Above it: crumbs, H1, meta block (101 px), the «باختصار» answer (189 px), the second answer paragraph (94 px), the H2 and a 4-line intro. I shortened the intro (no fact removed: both bodies and the 21 Dec review date are kept), so the table is now at **y=1087** (no horizontal scroll). It cannot reach the hero without deleting the answer paragraphs, so I left it there.
4. **Unnatural Arabic:** a nonsense sentence about «رقم الدرجة في أي رابط خارجي» replaced; «تبلغ/لا تبلغ الحد» → «تحقق/لا تحقق»; «أعلى صف يساويها أو يقل عنها» → «أعلى صف يكون حدّه الأدنى أقل من درجتك أو يساويها» (md and server slot); the ETEC STEP section list softened (see not proven).

## Source re-check (21 Dec, my own fetches; no number changed)
KSU (table, 3-year STEP / 2-year TOEFL-IELTS validity, last updated 29 Nov 2026), KAU (ranges, executive programs only, 2 years), UQU (STEP 70 / IELTS 5 / iBT 51 / PBT 466, five years), SEU (83 / 5.5, two years), KKU MATEFL (92 / 5.5), IDP raw-score tables and criteria, British Council examples, IDP and British Council fee pages: all match the pages. University tables differing from the spec: none that changed a number.
**Finding, not changed:** the IDP Saudi page shows a promo banner (150 SAR off, valid until 31 Dec, with a code). Our prices are list prices; the code is deliberately not shown. The British Council one-skill-retake page shows 1,099 while the booking page shows 1,075; the fee FAQ already says the amount is confirmed at booking.

## Production behaviour (WebKit, 390 and 1440, analytics hosts blocked)
Pass: STEP 70/83/100/40, 83.5, Arabic-Indic «٨٣», empty, `abc`, -5, 101, 97/52/51 boundaries; reverse mode 6/5.5/٦٫٥/7/9/2/`x`; overall bands incl. 0 and 9; raw Listening 30→7, GT Reading 30→6, 41/39.5/10/0/40; need-mode (6.5 with 6/6/6→7, impossible and already-met cases). JS off: the tables render, the tools stay hidden, `noscript` notes show, all 10 `#step-*` anchors exist, no overflow. Keyboard: tab order sane, Enter toggles the mode (`aria-pressed`), every control has a label, results are `aria-live=polite`. One H1 per page, canonicals correct, JSON-LD parses, no Person node, no banned words (the only hit is «لا يوجد ضمان لدرجة محددة» on the fee page: a disclaimer). Footer «أدوات مجانية» → /tools on every page checked. D-links present on /guide/step, ielts, ielts-private-training, ielts-requirements-saudi-universities, ielts-academic-vs-general, cefr-levels, fee page. /prices has 4 secondary register links (`from=prices_card_secondary`), /private has 2 (`private_card_secondary`): checked only, package files not touched. No WhatsApp/Telegram links on any checked page. sitemap-pages.xml lists the 3 /tools URLs; llms.txt has the section. A local `npm run build` ran green (all gates, 27 test groups) before the push; `dist/` deleted.

## IndexNow
Run once after the deploy: `node scripts/seo/indexnow.mjs --urls … --send` → **HTTP 200**, 14 URLs: `/`, `/about`, `/prices`, `/private`, `/tools`, `/tools/step-to-ielts`, `/tools/ielts-band-calculator`, `/guide/ielts-test-fee-saudi`, `/guide/ielts`, `/guide/step`, `/guide/ielts-private-training`, `/guide/ielts-requirements-saudi-universities`, `/guide/ielts-academic-vs-general`, `/guide/cefr-levels`. (The GitHub Action may also ping on push; existing behaviour.)

## Not proven
- ETEC STEP section weights (40/40/20 in our text): the ETEC page is a JS app that does not render for me; older pages show 40/30/20/10. The text now says «بحسب صفحة الاختبار… وتتغير الأقسام مع الوقت».
- `/start/form`, `/join-classic`, `/i/:code`, `/start-v1` only read in code, not driven; `register_open` analytics delivery not seen in GA4.
- Organization `alternateName` was not verified on every page of the site.
- The `1,636` claim in the fee FAQ cannot be verified from a source.
- Screenshots exist only in the scratchpad.

## Needs Ali (exact steps)
1. **KV replay** (P0 A): the register entry for QA phone 0500009681 is still in KV, because no credential here can read KV. Run `node scripts/register-replay.mjs --namespace-id 93c0a39985e646db86567e3f5b486a27` (dry run), check the list, then add `--send`. Or give a Cloudflare token with Workers KV Storage Read/Edit.
2. **New Resend key**: create one in Resend, then set it where the lead email edge function reads it. The current key is not usable.
3. **GA4**: Admin → Events → mark `level_test_contact_submitted` as a key event.
4. **53 SAR**: the «53 ر.س تُخصم» wording comes from FACTS.md / paidMeeting.js / A-SPEC, but `docs/seo/NEEDS-ALI.md` #105 lists it as unanswered and no deduction logic was found in the LMS. Confirm or remove the line.
5. **`google_ads` default source**: `fireLeadTracking` falls back to `google_ads`, so organic leads are labelled Google Ads. Decide the neutral default.
6. **Level test events** still fire on a server 500 (counted as submitted). Decide whether to gate them on success.

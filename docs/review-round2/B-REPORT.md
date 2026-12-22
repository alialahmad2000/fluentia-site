# Round 2 · Session B (sales pages): report

Date: 2026-12-22. All work is on `main` and live. The QA pass (P7) was done on production by a session that did not build these pages.

## Status

| ID | Page | Status | Live |
|---|---|---|---|
| N1 | For companies | **Done** | https://fluentia.academy/business |
| N2 | Executive form | **Done** | https://fluentia.academy/executive?kind=teams#contact |
| N3 | Private training | **Done** | https://fluentia.academy/private |
| N8 | Adults | **Done** | https://fluentia.academy/adults |
| N6 | Student stories | **Partial**: one real story only, and the H1 framing | https://fluentia.academy/stories · https://fluentia.academy/stories/malak |
| N16 | General application | **Partial**: not verified end to end (speech-to-text is down) | https://fluentia.academy/careers · https://fluentia.academy/en/careers |

## Per ID

**N1.** Every bullet is on the live page: HR report mockup kept, one value line + 4 points, «ليش طلاقة لتدريب موظفيكم؟» with 8 cards, new section order, four package cards once. Note: the guide text below the cards still has the older price table (kept because no text may be deleted), so the prices are listed twice.

**N2.** Done. One choice at a time, clear selected style, arrow keys, `?kind=teams#contact` preselects teams and shows the team fields, and the intercepted payload carries `kind` = `teams`. The original "never switches" bug did not reproduce after page load; the real causes are in the handoff (P2).

**N3.** Done. Hero unchanged; who each package is for, a typical week, the program built on the person's field, steps after subscribing, the one private quote on the site (ملاك), compare block with prices 2,070 and 3,100.

**N8.** Done. Section order as specified, with the long guide text between stories and FAQ. Same note as N1: the guide's price table repeats the package prices.

**N6.**
- Done: one file per story, Article + breadcrumb data, CTA, sitemap, `llms.txt`, `docs/stories/HOW-TO-ADD.md`, featured video on top.
- Only ملاك is seeded (the only full story on the site). Starting level, weak points, attendance and other unknown fields are left empty, not invented.
- With one story, no cards or filters show on the live page. They were checked locally with a temporary second story (not committed): three filter groups, keyboard selection, count text.
- Partial: the H1 is still «قصص طلابنا» (the text before this round, kept for SEO). «قصص من طلابنا» is the heading of the card list, which appears from the second story. The line under the H1 already says «من طلاب طلاقة».

**N16.**
- Done: third card, the 8 fields, "why", links, optional CV, field-tailored questions, `role=general` + field, field filter in the admin.
- Not verified: a real application from start to finish. Speech-to-text is down for all roles (see below).
- Admin: the field filter was checked in the code on LMS `main` (the HR view both admins use), not clicked in the browser in this pass.

## Fixed in the QA pass
- Careers form: one CSS rule was wiping component margins and another the consent box padding. Both fixed.
- Careers, general applicant only: the steps no longer promise a result («الاستلام», «تأكيد استلام طلبك»; "Received", "Confirmation your application arrived"). Sales and trainer texts unchanged.
- Careers: gap under the "Prefer English?" bar; date-of-birth selects were 25px high in desktop WebKit; coloured side stripes removed.
- `/executive`: the two selects of the teams form were 26px high in WebKit, now 52px.
- `/adults`: hero cards no longer cover the labels on the platform screen.
- Phones: tables on `/business` and `/adults` are more compact. The height gain is modest (about 7% and 3% in my measurements) because no text was removed.
- Stories: a card for a student with no job no longer repeats «طالب جامعي»; «١٠ دقايق» → «10 دقايق» in one quote (the same quote also shows on the preview homepage component).

## What was checked
- Production, the 8 pages: WebKit 390 and 1440, Chromium 1440, 1024 and 768. Every page returned 200, no horizontal scroll, one H1, no broken images, no failed requests, no gradient/glow/blur found, inputs 16px or more. The only console errors were analytics that the test browser blocks on purpose.
- Links: 77 unique links, none returned 400 or higher. Checkout links and `?src=` values are present and unchanged.
- Prices shown: 780, 1,555, 2,070, 3,100, 53, plus the per-session figures 155 and 172. No 208/260/312.
- Touch targets under 44px: shared header/footer links and cookie buttons only (40px). These are shared components and were not changed. The other small "input" is the hidden spam trap.
- Keyboard: executive choice, FAQ, story filters.
- SEO against the state before round 2 B (`b5172cb`): no URL left the sitemap; `/stories/malak` was added. Intended differences: `dateModified`, the added sections and links, `/private`'s 01–04 section numbers removed, the general-application wording. The one Arabic-Indic numeral fix shows as a changed quote on `/stories`. Other differences come from parallel sessions (the logo disclaimer sentence on `/business` was corrected by the employee SEO session; seat lines there are now the live counter; level names, employee SEO pages and email pages in `llms.txt`).
- No lead or application was submitted: all writes were intercepted.

## Not verified
- A real end-to-end general (or any) interview with voice.
- The admin screens clicked in a browser (P7 read the code only).
- A real iPhone (WebKit on a Mac stands in).

## Seen, not changed
- The «راسلنا» button (added by the site chat session) covers part of the price line «من 780 ريال شهرياً للموظف…» on the first phone screen of `/business`, and part of the mockup on `/adults`.
- `/private` still shows «آخر تحديث: 9 ديسمبر 2026» inside its summary paragraph.
- Teams of 1–2 are accepted since P5.

## Commits
- Site (`fluentia-site`, `main`): N6 `f111eee`, `d2e7d53` · N2 `5ec8394`, `ee88c4a` · N1 `13e101a` · N8 `5afe34f` · N3 `7f4f849`, `df35c52` · N16 `8ef3dd7`, `1f1bbc0` · QA `fadb867`, `a3e683f`, `67d0258`, `da12604`.
- LMS (`fluentia-lms`, `main`): `e26cf762`, `fa2285f6`, `32140772`.

## Needs Ali
1. **Top up speech-to-text.** It has been down for all roles since 21 Dec 15:59: the ElevenLabs quota is used up, and OpenAI and fal have no balance.
2. After the top-up, **re-score three real applications** scored without transcription: `82cb9093` (sales, 55), `e1ff8c7c` (trainer, 58), `99d4023c` (trainer, 50, "not qualified"), plus any later ones. There is no admin button; it is the `admin_reevaluate` action.
3. **Did ملاك agree to have her story published** with her own page? New stories need written consent.
4. **Supabase access token** was printed once into a local session transcript (not sent anywhere). Rotate it if you want to be strict.
5. **Captcha:** the hiring interview has no Turnstile secret for any role; only the hidden field, timing and rate limits protect it.
6. **GitHub Actions** does not start (billing limit), so the CI "migrations" check is red. The same checks pass locally.
7. Decide: change the `/stories` H1 to «قصص من طلابنا»?
8. Known limit: the autopilot radar also gives general applicants sales/trainer/closer scores.

## الخلاصة
- صفحة الشركات، ونموذج التنفيذيين، وصفحة التدريب الفردي، وصفحة الكبار: خلصت وشغّالة على الموقع.
- القصص: المكتبة جاهزة، لكن فيها قصة وحدة بس (ملاك)، وباقي نتأكد من موافقتها على النشر.
- التقديم العام: الصفحة والنظام جاهزين، لكن ما جرّبنا مقابلة كاملة لأن تحويل الصوت إلى نص متوقف.
- أهم شي مطلوب منك: اشحن رصيد تحويل الصوت، وبعدها نعيد تقييم المتقدمين الثلاثة.

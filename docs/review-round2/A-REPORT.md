# Round 2 · Session A (foundation): report

Spec: `docs/review-round2/A-SPEC.md`. Phase log: `docs/review-round2/HANDOFF-A.md`. How to use what was built: `docs/review-round2/SYSTEM.md`.
Everything below was checked again on **production** (fluentia.academy) on 22 Dec 2026 by an independent QA pass (P6), not taken from the phase logs.

## 1. Status per ID

| ID | Status | Live | What is true on production |
|---|---|---|---|
| **N13** Typography and reading rhythm | **Partial** (on purpose, per the spec's split) | [/prices](https://fluentia.academy/prices) · [/about](https://fluentia.academy/about) · [/](https://fluentia.academy/) · [any guide](https://fluentia.academy/guide/fluentia-vs-berlitz) | One type scale and the reading components (`Lead`, `Callout`, `KeyPoint`, `Steps`, `StatStrip`, `SectionHeading`, `PullQuote`, `Compare`) exist in both page systems and are documented. Section headings, paragraph rhythm and the hero standard apply to every guide-template page. `/`, `/prices` and `/about` got the full pass. **Not done:** hand-bolding the key phrase of every paragraph and restructuring the other pages. The spec gives that work to sessions B and C. |
| **N15** Long-page navigation kit | **Done, with two parts left for B and C** | [/guide/english-for-job-interviews](https://fluentia.academy/guide/english-for-job-interviews) · [/guide/private-training](https://fluentia.academy/guide/private-training) | Contents box, desktop rail with scroll-spy, phone bar «القسم 3 من 12 · <section name> · الأقسام» with a 320 ms sheet, progress bar, read time, «التالي: …» links, H2 anchors with `scroll-margin-top`, mid-page CTAs, hub topic cards on the interview guide, interview hero fixed. **Partial:** «باختصار» lines exist only on the two hand-tuned guides, because they must be written by hand (B and C). Hub plus sub-pages: recommendation only, no new URLs (see section 5). |
| **N4** المكثّف is the flagship | **Done** | [/prices](https://fluentia.academy/prices) · [/private](https://fluentia.academy/private) · [/business](https://fluentia.academy/business) | المكثّف is the only navy card, first in the private row, labelled «البرنامج الأقوى», with honest value lines (20 sessions, about 155 SAR each, against 12 at about 172) and the allowed results line. The primary private CTA points to it, and its column is tinted in every comparison table. One shared component draws the cards on every page. On `/`, only the order and look changed. |
| **SEATS** Remaining-seats line | **Done** | [/prices](https://fluentia.academy/prices) · [/checkout/asas](https://fluentia.academy/checkout/asas) · [/waves](https://fluentia.academy/waves) | One DB source (`seat_counters`, asas 3 / tamayuz 3), auto-decrement per confirmed new paid subscription (idempotent ledger), admin editor in both the old and the new admin, public read only. Every page that shows a group package shows the same «باقي 3 مقاعد في القروب الجاي»; private packages show none. **Never exercised for real:** no real sale and no real admin save yet (section 3). |

## 2. Spec bullets that are partial or not done

| Bullet | Status | Why |
|---|---|---|
| N13: "bold the key phrase of each paragraph" | Partial | Done by hand on `/prices` (`content/guide/pricing.md`), `/about`, and the two N15 showcase guides. Automatic bolding would bold the wrong words. B and C bold page by page. |
| N13: "paragraphs of 2–3 lines max" | Partial | The template sets rhythm and measure (line height 1.85, about 66 characters), but long source paragraphs are still long. Splitting them is content work for B and C. |
| N13: "5-second test on every key page" | Done for the 15 pages reviewed (section 4). Other pages: not judged one by one. |
| N15: «باختصار» per section | Partial | Written on `/guide/english-for-job-interviews` and `/guide/private-training` only. Never generated: the rule is that a summary may only restate what is there. |
| N15: very long pages, hub plus sub-pages | Recommendation only | Splitting creates URLs and moves ranking text. That is a decision for Ali (section 5). |
| N15: "repeat a relevant CTA after key sections" | Partial by design | One or two quiet mid-page lines on Arabic guides with 6+ or 11+ sections, and on articles without their own CTA box. None on `/journal/*`, `/work-english/*` or English pages. |
| N4 on `/`: visual change only | Done | `/` still stacks its cards in one column on phones (أساس, تميّز, المكثّف, التدريب الفردي), as before. Inner pages put المكثّف first in the private row. |
| N4: "checkout chooser" | Not applicable | The checkout has no chooser: each URL is one package. The places where a buyer chooses (cards, `/private`, the private slot on guides) all lead with المكثّف. |
| SEATS: "admin can set the number" | Built, not used live | The card renders in both admins (production bundle checked). No real full-admin save has been made; the RPC passed as a full admin only in a rolled-back test (P1). |
| Global: "no VIP word" | Met on every rendered page | «VIP» survives only in legacy source code that no live route renders (`App.jsx`, `StartPage.jsx`, `V1Pricing.jsx`, `landing-v2/content.js`). |

## 3. Not verified

- **Real iPhone / real Safari.** All tests used Playwright WebKit and Chromium. WebKit does not show Safari's collapsing toolbar, momentum scrolling or the real back swipe.
- **A real payment.** Moyasar was proven only with `start` mocked (16 of 16: four packages × two engines × 390 and 1440; card fields mounted, right price, nothing posted to Moyasar). No sale has moved the seat counter (`seat_ledger` has 0 rows).
- **A signed-in admin save** of the seat number on the live screens.
- **Analytics arrival** of the new `data-cta` names (`guide_mid_*`, `article_mid_*`, `buy_guide_private`, `about_hero_*`): QA blocks analytics hosts.
- **Whether buyers now choose المكثّف more.** Compare `package_cta_click` by package before and after 21 Dec.
- Pages outside the 133-URL sitemap (e.g. `/elite`, `/v2`, `/legacy`) were not part of the visual review. `/elite` is dark on purpose.

## 4. QA results (production)

| Check | Result |
|---|---|
| Full-site scan, 133 sitemap pages × 390 and 1440 (Chromium) | 266/266 HTTP 200, 0 horizontal overflow, 0 page errors, 0 `wa.me` links |
| Selfcheck (`tools/inner-light/selfcheck.mjs`) | Before and after the P6 fixes: 135 pages, 2,125 checks, 0 failed |
| N15 behaviour, 12 pages (guides, `/prices`, `/business`, article, journal, glossary, email, tool) × 390/1440 | **Chromium 132/132, WebKit 132/132** after the fix below. Before it: Chromium 120/132 |
| Anchors land below the header (and below the phone bar) | Every contents link on those 12 pages, both engines, both widths: 0 hidden, scroll-spy marks the right section every time |
| Payment form, `start` mocked | 16/16 mounted, right amount, seat line on asas/tamayuz only |
| Seats | Same sentence on every page that shows a group package (`/`, `/academy`, `/adults`, `/business`, `/english-course-online`, `/prices`, `/riyadh`, guides with cards, `/waves`, `/checkout/asas`, `/checkout/tamayuz`) = DB (3/3). None on `/private`, `/guide/private-training`, `/checkout/intensive`, `/checkout/private`. No hardcoded number in `src`, `scripts`, `content`, `functions` or `public`. |
| Package cards | 15 pages with exactly 4 cards once, 118 with none. `/prices` has two rows of different cards (groups, private). |
| المكثّف highlighted | 45 comparison-table hits tinted. Missing at 390 on 5 pages before P6: fixed in `2d892f1`. On `/guide/female-english-tutor-online` one column holds both private packages, so no tint (correct). |
| Checkout links and `?src=` | Only `/checkout/{asas,tamayuz,intensive,private,full-fluency,elite}`; `?src=` intact on every CTA family checked; `/?src=*#fx-pricing` target exists |
| Flat design | No visible gradient, glow or blur on any scanned page after the story-viewer fix (the old dark-theme elements on `/` and `/careers` are `display:none`) |
| Header 320–1440, `/`, `/about`, `/guide/ielts`, `/tools` (24 widths, both engines) | Before: WebKit 1024 `/about` 1.3 px, `/guide/ielts` −2.2 px, `/` −4.4 px (overlap). After: at least 14 px at 1024–1199, at least 28.8 px from 1200 |
| No JavaScript (WebKit 390, 13 key pages) | All text, headings, contents links, FAQ answers and checkout links present; no overflow. Checkout needs JS to pay (expected). |
| Copy guardrails (rendered text, all 133 pages) | No VIP, Telegram, 208/260/312, or «علي» without «د.». WhatsApp appears only as example wording in `/emails/apology-late-reply`, `/emails/follow-up`, `/work-english/marketing`. «ضمان», «معتمد» and «حصة تجريبية» appear only in negations or vocabulary, except one pre-existing exception: «مدرّب معتمد في القيادة والتطوير» in د. علي's bio. «غير قابلة للاسترداد» appears only as pre-existing legal text. «مدربين» is always used for teachers, never for the mentors. Arabic-Indic digits appear only inside one verbatim student quote. |
| Arabic strings added in P1–P5 | All read as a Saudi reader. One changed: «دقيقتان قراءة» → «دقيقتان للقراءة». |
| LMS: SEATS | `seat_counters` 3/3, RLS on, one policy (public SELECT), anon has column SELECT only. Admin RPCs are `security definer`, guarded by `is_money_admin()`, with no anon EXECUTE. Live anon: read 200; ledger read 401; zero-row PATCH 401; admin RPC 401. Live bundle chunk `DirectCheckouts-*.js` holds «مقاعد القروب الجاي» and the routes `/admin/direct-checkouts` (old) and `/staff/direct-checkouts` (new). |
| SEO parity | Section 6 |

### Fixed in P6 (all on main)

| Commit | What |
|---|---|
| `2d892f1` | Header logo touching «الأسعار» at 1024–1199 in WebKit (shared header, both page systems and `/`); `/` edge at 320; footer column gap; tool tables (numbers aligned only in numeric cells); «Google Meet» no longer breaks; read time «دقيقتان للقراءة»; `/private` gold primary button for المكثّف and tinted column on phones; `/private` «لمن» spacing |
| `6e9c151` | Numbers and Latin names in Arabic tables lined up under their headers (`is-rs` columns) |
| `c7c7a5e` | Phone tables: a cell with "text + link + text" broke into three grid items. This bug was live on 5 pages before Round 2: `english-course-prices-saudi`, `fluentia-vs-berlitz`, `fluentia-vs-passion`, `how-to-choose-online-english-academy`, `is-fluentia-legit`. Also: the student-story video viewer was the last gradient and blur on light pages; it is now flat (navy stage, solid name bar, gold button). |
| `2668eb9` | **Reading-position bug (both engines, live since P3):** after tapping a contents link, closing the «الأقسام» sheet or the site menu with ✕/Esc threw the reader back to that section, thousands of pixels away. The same jump happened with the menu on `/` after any `#` link. Fixed once in `src/lib/scrollLock.js`, which serves every overlay; links that should scroll still do. |

### Five-second test and design review (1440 and 390, full page and first screen)
Pages: `/`, `/prices`, `/about`, `/private`, `/business`, `/adults`, `/waves`, `/guide/english-for-job-interviews`, `/guide/private-training`, `/guide/fluentia-vs-berlitz` (not hand-tuned), an `/articles` page, `/emails/follow-up`, `/tools/step-to-ielts`, `/checkout/intensive`.
Every first screen says what the page offers and has one clear primary action plus a secondary one. Nothing reads as dumped text any more. The weakest are still the long untuned guides: tidy, but long walls on phones (15–21k px). That is B and C's work.

Taste-level items, listed and not changed:
- «احجز مقعدك الحين» on the private package buttons, and «احجز مقعدك» / «تفاصيل مقعدك» on `/checkout/intensive`. "Seat" suggests a group; private buyers book a place, not a seat. Ali's wording call.
- Two styles of chips/contents boxes (guide template vs `/journal`); `/adults` mixes band-heading styles.
- Coloured side stripes on some chips and quotes read slightly "template".
- `/private`: a stat label sits very close to its divider; the asas card on phones leaves an empty gap above the button; the private meeting dots wrap 10+2.
- The interview guide's first «باختصار» nearly repeats the next paragraph.
- The homepage footer's «أدوات مجانية» heading is not a link; a related-links row says «التدريب الفردي» and «صفحة التدريب الفردي» side by side.
- The how-long table scrolls sideways inside its box on phones (by design, but easy to miss).
- The article breadcrumb wraps at 390 with a trailing slash. Article summaries have a tan box but no «باختصار» label.
- English sentence columns stay left-aligned under Arabic headers. This is deliberate: they are English sentences.

## 5. Needs Ali: answered 2026-12-22

| # | Question | Ali's decision | Done |
|---|---|---|---|
| 1 | Homepage picker `recommend()` | Private + budget 3,100 or more → التدريب الفردي المكثّف for every goal, IELTS included. Private + 2,000–3,099 → التدريب الفردي, with one line that المكثّف is the fastest (20 sessions a month instead of 12, computed from the cards). Group logic unchanged. The budget question now has 4 options: أقل من 1,000 · 1,000 إلى 1,999 · 2,000 إلى 3,099 · 3,100 أو أكثر. The picker lives on `/prices` only. | Live (see the follow-up commit) |
| 2 | «احجز مقعدك» on the private packages | Removed everywhere: the shared buy button says «ابدأ الحين» for `private` / `intensive`, the checkout kicker says «ابدأ الحين», and the `/checkout/private` and `/checkout/intensive` titles say «ابدأ …» (noindex pages). Group packages keep «احجز مقعدك». Top tiers unchanged. | Live |
| 3 | Hub plus sub-pages for the interview guide | **Not now.** Keep one page with the topic cards. **Revisit after 2 weeks of Search Console data (around 2027-01-05):** queries, average position and clicks per section of `/guide/english-for-job-interviews` and `/guide/self-introduction-interview`. | Note only |
| 4 | Seat corrections on refunds or hand-typed payments | Understood: corrected by hand in the admin card, nothing to build. The first real sale should still be watched once (`seat_ledger` gets one row, the number drops by 1 everywhere within about a minute). | Nothing to build |

The legal no-refund line on checkout is pre-existing; it was left as it is.

## 6. SEO parity

Tool: `tools/inner-light/parity.mjs` plus a classifier, against `docs/review-round2/baseline/` (the original, 131 URLs).
- **No change** in status, robots, canonical or `lang`; **no internal link lost**; **no URL missing**; sitemap and `llms.txt` present.
- **JSON-LD:** 119 pages differ only in Organization `alternateName` (SEO bundle P1, intended). The other 8 pages: `dateModified` on 7 IELTS/CEFR/STEP guides (SEO bundle P1/P2), and the `/waves` FAQ sentence about seats (Session A, P4, intended).
- **Titles:** 2 changed (`/guide/ielts`, `/guide/ielts-test-fee-saudi`); one description changed (`ielts-test-fee-saudi`). Both are in the SEO bundle's "Intended SEO changes" table, and so are the heading changes on those 2 pages. `article:modified_time` changed on 7 pages (same changes).
- **Headings added, none removed elsewhere:** «في هذه الصفحة» H2 (the N15 contents box) on 19 pages: 2 articles, 6 journal, 11 work-english.
- **New URLs:** `/tools`, `/tools/ielts-band-calculator`, `/tools/step-to-ielts` (SEO bundle).
- **Text groups:** the old seat sentences («باقي 4/3 مقاعد من أصل 7») are gone on 16 pages (P4, intended). Button labels and order in the closing box on 15 private-CTA pages («اشترك الحين» / «شوف الباقات» / «سجّل اهتمامك») changed so المكثّف leads (P4). Related cards carry the new IELTS titles (SEO bundle). `/about` first paragraph (SEO bundle P1). `/private` button order (P4).
- `llms.txt` 30,627 → 31,727 bytes (SEO bundle entries).
- **P6's own fixes:** production against a snapshot taken just before them: 133 of 134 URLs clean. The one "fail" is `/elite` against the light-theme expectation (dark on purpose, unchanged).

## 7. Final production run after the last ship (`2668eb9`)
- **Selfcheck:** 135 pages, 2,125 checks, **0 failed**.
- **Parity against the snapshot taken just before P6's fixes:** 134 URLs, **0 failed, 0 warnings, 134 clean**. The fixes changed no SEO field.
- **Against the original baseline:** the same groups as section 6, and nothing else: alternateName-only JSON-LD on 119 pages; 8 other JSON-LD pages; 2 titles; 1 description; `article:modified_time` on 7; headings gone only on the 2 IELTS pages; 21 new heading entries (19 contents boxes and the 2 IELTS pages); the 3 `/tools` URLs.
- **N15 suite:** Chromium 132/132, WebKit 132/132. Sheet and menu close keep the position on `/`, an article and `/guide/ielts` in both engines.
- **Header** on `/`, `/about`, `/guide/ielts`, `/tools`, `/prices` and `/checkout/asas`, 24 widths from 320 to 1440, both engines: the smallest gap at 1024 and above is 14 px (logo to first menu item). On phones the smallest gap is 10 px (button to button). The only low readings are at 360 px (3.4 / −0.1 px), measured against the wordmark that is visually hidden at that width: a known false alarm of the measuring script, nothing overlaps on screen.

## 8. Notes for sessions B, C and D
- **Start with `docs/review-round2/SYSTEM.md`.** It covers the components, the markdown syntax (`:::brief`, `{nav:}`, `{card:}`, `topics:`), the React examples, `PackageCards` and the seat line, and the rules.
- **«باختصار» lines are yours to write by hand**, one per section, restating only what the section says. Never generate them.
- **`#sN` ids follow section order.** Inserting an H2 in the middle renumbers later anchors and breaks shared links. Add new sections near the end, or search for links to `#sN` first.
- **Packages:** never hand-write a card or a seat number. Use the shared component; it handles order, the المكثّف tint and the seat line. Packages appear once per page.
- **Tables:** the build marks numeric and Latin columns (`is-num`, `is-rs`) and wraps cell content in a `<span>` on phones. A cell with a link now stays one block. Don't fight it with inline styles.
- **Overlays:** anything that opens over the page should use `lockScroll` / `unlockScroll` / `popOverlayEntry` from `src/lib/scrollLock.js`. Without a `then`, it now keeps the reader in place.
- **Hub/sub-page split** (section 5, item 3): do it only after Ali decides. Keep the hub's text and every existing anchor.
- **Session D (or whoever owns copy):** the taste list in section 4 and the «احجز مقعدك» wording are open.
- QA tools that worked here: `tools/inner-light/selfcheck.mjs`, `tools/inner-light/parity.mjs`, and Playwright via `tools/inner-light/lib.mjs` with `BLOCK` for analytics hosts.

## ملخص
الأساس جاهز ومنشور على الموقع. نظام الخطوط والقراءة صار واحد لكل الصفحات، وأدوات التنقل في الصفحات الطويلة شغّالة على الجوال والكمبيوتر. «التدريب الفردي المكثّف» صار الباقة الأبرز في كل مكان تظهر فيه الباقات، وعدد المقاعد يجي من مصدر واحد في قاعدة البيانات ويظهر نفس الرقم (3) في كل الصفحات.
في هذه المرحلة صلّحنا تداخل الشعار مع القائمة على شاشة 1024، وترتيب الأرقام في الجداول، وآخر تدرّج لوني كان باقي في عارض قصص الطلاب، وخلل كان يرجّع القارئ لقسم سابق لما يقفل قائمة الأقسام.
اللي باقي: سطور «باختصار» وتقسيم الصفحات الطويلة تكتبها الجلسات B و C يدوياً. ما جرّبنا دفع حقيقي، ولا حفظ من لوحة الإدارة، ولا جوال آيفون فعلي. وفيه قرارات تنتظر د. علي، وهي في القسم 5.

الأساس جاهز — شغّل الجلسات B و C و D الحين بالتوازي.

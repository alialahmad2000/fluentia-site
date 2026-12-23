# Round 2, Session D: final report (2026-12-22)

QA pass (P7) done on production by an agent that built none of P1 to P6. Per-phase detail is in `HANDOFF-D.md`.

## Status

| ID | What | Status | Live |
|---|---|---|---|
| N10 | Guest pages of app.fluentia.academy and join.fluentia.academy on the homepage's light, flat system | Done | https://app.fluentia.academy/try · https://app.fluentia.academy/login · https://app.fluentia.academy/partners · https://join.fluentia.academy |
| N7 | One set of level names, always with the CEFR code, on the site, the LMS, the join portal, emails and new certificates | Done | https://fluentia.academy/level-test · https://fluentia.academy/guide/cefr-levels |

No item is blocked. Six points need Dr. Ali's decision (below).

## N10, bullet by bullet

| Spec bullet | Result | Note |
|---|---|---|
| Trial for every field and every step in the light system | Done | One set of screens serves every field. Walked step by step for nurse, engineer and sales at 390 and 1440 |
| Public level test | Done | It lives on the site (`/level-test`). The app's old `/test` could never start; it now redirects there |
| Verbs | Nothing to move | There is no public verbs page. `/preview/verbs-*` is an unlinked, noindex preview of a signed-in design |
| Share and result pages | Done | `/r/:token`, `/report/:token`, `/verify/:code` |
| Invite and meeting landings | Done | `/join/*`, `/enroll/*`, `/enroll-b/*`, `/renew/*`, `/offer/*`, `/pay/thanks`, the join portal |
| Login screen's look | Done | Same tokens and fonts, with its own simple layout: no homepage header or footer |
| Signed-in areas untouched | Done, with two small fixes | The student home was 182px too wide at 1440 because of its hero background (one CSS rule), and the new admin level-test view had unreadable labels |
| Logic, tracking, data and lead capture unchanged | Done | Payloads compared in P4 to P6; checked again here for the trial |
| Trial end to end on live for 3 fields | Done | P4 made 3 real runs. This pass used the stored lessons and mocked the function, so no lead was created |

## N7, bullet by bullet

| Spec bullet | Result | Note |
|---|---|---|
| Both old sets replaced, CEFR code beside the name | Done | |
| Result «مستواك: المتوسط (B1)» and «متوافق مع مستويات CEFR» | Done | Test completed on production for B1 and C1, writes intercepted; share card captured |
| Certificate «شهادة اجتياز المستوى المتوسط (B1)» | Done | This wording needs a recorded exam pass. Without one the system says «شهادة إتمام المستوى المتوسط (B1)», and that is what the previews showed |
| One source of truth | Done | Site: the shared levels module. LMS: `curriculum_levels` and `src/lib/levels.js` |
| Rename across the site, schema, `llms.txt`, guides | Done | The tour line and the screenshots that still showed the old name are replaced |
| Rename across the LMS, both admins, reports, emails, functions | Done | |
| Track names stay | Done | |
| Backup, verified UPDATE, zero leftovers | Done | Remaining hits are listed below |
| Issued certificates stay as issued | Done | FL-2026-L3-0001 still reads «المستوى الثالث · B1», 14 November 2026 |

### Old names still found, and why they stay
- Ordinary Arabic words, the brand «طلاقة», and the track names.
- The legacy list that prints the already issued certificate.
- History rows, never rewritten: `level_test_results` 94, `crm_events` 43, `notifications` 34, `notification_log` 32, `meeting_requests` 30, `levels_rename_backup` 7, `class_sessions.notes` 5, `crm_lead_activities` 4, `crm_activities` 1, `audit_log` 1.

## Found and fixed in P7

| Problem | Fix |
|---|---|
| A content blocker that refuses the pixel file stopped `/enroll`, `/join` and `/try` | The page now loads without it; events are unchanged when it loads |
| New admin level-test view: white labels on cream | Readable colours; the old admin was already fine |
| `/try`: the "too many tries" message could never appear | It appears on a 429 |
| `/try`: 5 of 19 stored lessons showed Arabic-Indic digits | Western digits only |
| `/try` nurse lesson: the Arabic hint said 60/90, the English 90/60 | One stored value corrected, old row backed up |
| Old admin level-test chart labelled its bars L0 to L5 | Pre-A1 to C1; the new admin already used the names |
| `/r/:token` misread its function's result | Reads it correctly |
| `/report/:token`: level label and chart order scrambled in RTL | Fixed; the label also in the register inbox |
| Login family: grain texture and hidden blurred shapes | Removed |
| `/partner` signed out stayed on the page | Goes to `/login` |
| Student home wider than the window at 1440 | Fixed; measured at 1440, 1280, 1024 and 390 |
| 9 app screenshots on the site showed «طلاقة / Fluency» as B1 | Retaken from the demo account, no real student in them |
| Tour unit page line and the guide's screenshot caption used old wording | Rewritten |

The P5 auth change (no jump to login on tab refocus) was tested on production and is safe: protected pages, an expired session and a session removed elsewhere all end at `/login`, and sign-out clears the screen for student and staff.

## How it was verified
- Production, 390 in WebKit and 1440 in Chrome, screenshots opened and compared with the homepage. They are in `~/worktrees/_r2-d-shots/p7/` (not in git).
- A script read the computed styles of every visible element on the guest pages: no gradients, glows, blurs or decorative shadows, right-to-left, no sideways scroll.
- Personal-link pages and the 11 join-portal states ran on mocked data.
- Guest to signed-in and back, both widths, `/try` and `/verify`: styles identical to a fresh load.
- 69 links collected from ten guest and site pages; all 50 distinct pages on our own domains open.
- Student level screens, old and new admin level screens, and a certificate preview in both admins. Nothing was issued.
- Old names searched in both repos, database functions and text columns, templates, and the sources of 203 live edge functions.

### SEO
- Our level rename (`cc07f8b`), build before against build after, 135 pages and 14 redirects: only `/level-test`, `/guide/cefr-levels` and `/llms.txt` differ, in level names only.
- Our screenshot change (`b9a39e1`), production before against after, 138 pages: only `/press` and `/en/press` differ, in the screenshot's description. The tool counts those two as failures; the change is intended.
- Differences between this morning's build and production on 21 other pages come from other sessions, by git: Round 2 B, Round 2 C (`8f60001`) and Employee SEO (`b865f35`, `1af02eb`).

## Not verified
- A real card or Apple Pay payment, a real receipt upload, a real personal link with real data.
- A physical phone, and the iOS, Android and Mac app shells.
- A real password typed and accepted by the server.
- Arrival of pixel events at Meta or OpenAI.
- Old names in three large log tables: `analytics_events`, `crm_channel_messages`, `perf_events`.

## Needs Dr. Ali

| # | Exact text | Where, and who sees it | Recommendation |
|---|---|---|---|
| 1 | «تاريخ البداية» and a date | `app.fluentia.academy/join/:token`, summary card before payment. Only the customer holding that private link; 9 links invited, 2 cancelled, all with a date | Hide the row from the customer, keep the date for staff (`FastJoinPage.jsx:149`) |
| 2 | «التدريب الفردي المكثف (VIP)» | join.fluentia.academy: package card, summary and dashboard, and possibly the acceptance email subject. The name comes from `crm_packages`, code `intensive`, 3,000 SAR | Rename to «التدريب الفردي المكثف». Sales screens use the same row and change with it |
| 3 | «تبدأ من 500 ريال» and «تقييمات حقيقية من طلاب فعليين» | `/partners`, public (`PartnersLanding.jsx:18-19`) | Confirm the 500 is a current price, or remove it; remove the reviews line unless it can be backed |
| 4 | «أول كل شهر» against «اليوم الخامس» | Partner payout date: the FAQ on `/partners` says the first, the terms on `/partners/terms` say the 5th. Public | Choose one; the terms are the safer text |
| 5 | `twitter.com/fluaborabia`, `instagram.com/fluaborabia` | `/partners/submitted`, seen after applying | Use the website's accounts: Instagram `fluentia__`, TikTok `@fluentia_`; drop Twitter |
| 6 | «إرسال عبر واتساب» | `/renew/:token` referral card, seen by a renewing student (`RenewPage.jsx:312`). It opens WhatsApp with a ready message | Keep «نسخ الرابط» only, if the no-WhatsApp rule covers students sharing with friends. The same card promises «عن كل صديق يسجل ويدفع في ديسمبر، لك حصة فردية مجانية»: confirm the offer stands and remove it after December |

«فلوينشا» also appears in the partner FAQ and terms, as a keyword partners may not bid on. That use is reasonable and can stay.

## Small things left as they are
- `/level-test-v1` on the site still has the old dark design. It is noindex and nothing links to it; its level names are the new ones.
- The signed-in student report page (`ReportView.jsx`) has the same field mismatch that was fixed on `/r/:token`. Its table is empty, so nobody sees it.
- The staff view of a shared report can show Hijri dates, as before.

## Commits (on `main`)

| Phase | LMS | Site |
|---|---|---|
| P1, P2 (N7) | `c9361a30`, `f0985ad5`, `c1e79b0e` | |
| P3 (N7) | | `cc07f8b`, `d44ed9a`, `e97a22f` |
| P4 (N10) | `67064d84` | |
| P5 (N10) | `4345de10`, `34d20e02` (redirects) | |
| P6 (N10) | `c59ae4d0` | |
| P7 | `8d68c076`, `6ce70985`, `87e66d80`, `0675b2d5`, `5f3201f5`, `e16295a5`, `dba08e81` | `b9a39e1` |

## ملخص بالعربي
- صفحات الزوار في التطبيق وبوابة الانضمام صارت بنفس تصميم الموقع الفاتح، بدون تدرجات ولا توهج، على الجوال والكمبيوتر.
- أسماء المستويات صارت واحدة في كل مكان ومعها الرمز، مثل «المتوسط · B1». الشهادة الصادرة سابقاً بقيت كما هي.
- الفحص الأخير كشف أخطاء وأصلحناها، أهمها أن مانع الإعلانات كان يوقف صفحة التسجيل بالكامل.
- لم نختبر: الدفع الحقيقي، والجوال الفعلي، وتطبيقات الآيفون والأندرويد والماك.
- ننتظر قرارك يا د. علي في ست نقاط: تاريخ البداية في رابط الانضمام، كلمة VIP في اسم الباقة، سعر 500 ريال وجملة التقييمات في صفحة الشركاء، موعد دفع عمولة الشركاء، حسابات التواصل في صفحة الشركاء، وزر الواتساب في صفحة التجديد.

## Update, 23 December 2026: the six decisions are closed

Dr. Ali answered all six. Live in LMS `dd72aa66`, checked on production at 390 (WebKit) and 1440 with mocked customer data.

| # | Decision | Done |
|---|---|---|
| 1 | Start date on `/join/:token` | Hidden from the customer |
| 2 | «(VIP)» in the package name | Removed in `crm_packages`, so every screen that reads it follows |
| 3 | `/partners` claims | «تبدأ من 780 ريال»; the «تقييمات حقيقية» row removed, because the page shows no reviews |
| 4 | Commission payout day | «اليوم الخامس من كل شهر» on `/partners`, same as the terms |
| 5 | Social links on `/partners/submitted` | Instagram `fluentia__`, TikTok `@fluentia_` |
| 6 | `/renew/:token` | WhatsApp button kept. Free class per friend removed from the page, the renewal message and the automatic grant (nobody was sent it, none was granted) |

The WhatsApp button on `/renew` shares a link with the student's own contacts, so it holds no number. The academy's own WhatsApp links still read `CONTACT.whatsapp` and stay hidden while it is empty.

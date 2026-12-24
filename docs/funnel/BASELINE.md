# Funnel baseline

Measured 24 Dec 2026, before any funnel change. Part 1 is the level test (`/level-test`), part 2 the road from the page to payment.
Database reads only: no row was written, and nothing was sent to anyone.
Judgements: **proven** (seen happening), **likely** (fits the evidence, not seen in a real person),
**not shown** (looked for, no evidence).

## Part 1: the level test

### 1. In short

1. The unfinished tests split into two places: the first questions (17 rows with no saved answer), and the first reading text at question 7 (12 rows).
2. On question 1 the cookie bar hides «التالي» on every device tested, until the person answers the bar.
   This was true on 10 Dec, on 23 Dec and on the live site today. The defect is proven. Its share of the leavers is likely, not proven.
3. Question 7 is always a reading text, the first one in the test. 12 people passed the name screen and left there, with 6 to 9 answers.
4. The name screen is not the main leak: 3 rows since launch stopped there.
5. The page promises about 10 minutes. The median finisher took 19.6.
6. A finisher whose contact was saved has nothing to press towards paying. «اشترك الحين» only appears when the save **failed**.
7. Reloading the result page loses the result for good.

### 2. Who starts and who finishes

Source: `level_test_results`, version 2. First row 15 Nov 2026. A "visitor" is one `visitor_id`, so one person on two devices counts twice.

| Window | Rows | Finished rows | Visitors | Visitors who finished |
|---|---|---|---|---|
| Since launch, all | 92 | 44 | | |
| Since launch, our test row removed | 91 | 43 | | |
| Last 30 days, our test row removed | 79 | 37 | 67 | 31 |

- 42 unfinished rows in 30 days are not 42 lost people. **36 visitors** never finished, and 12 of them have no saved answer.
- A burst on 9 and 10 Dec gave 32 of the rows (23 on 10 Dec alone, 12 of those finished). Most have no recorded source, so the 30-day rate leans on two days.
- No finisher's phone belongs to an existing student. Every finisher has a CRM lead.

By visitor, last 30 days (started / finished):

| Device | | Browser | | Source | |
|---|---|---|---|---|---|
| iPhone | 49 / 22 | Safari | 39 / 20 | none recorded | 36 / 19 |
| Android | 11 / 6 | Chrome | 13 / 8 | our own site | 10 / 3 |
| Computer | 4 / 2 | Google app | 4 / 1 | Google | 6 / 2 |
| iPad or desktop mode | 3 / 1 | Instagram | 4 / 1 | TikTok | 4 / 1 (rows) |
| | | TikTok and similar | 5 / 1 | ChatGPT | 3 / 2 (rows) |

- Browser language: Arabic 38 / 18, English 29 / 13. No difference.
- In-app browsers (Google, Instagram, TikTok) finish 3 of 13. Safari and Chrome finish 28 of 52. The in-app group is small, so treat this as a lead and not a result.
- **"10 from Google, 2 finished" is 6 people, 2 finished.** One Android visitor made 8 rows since launch.

### 3. Where they stop (since launch, unfinished rows)

| Place | Rows | How we know |
|---|---|---|
| Question 1 to 5, no saved answer | 17 (15 visitors) | row exists, 0 answers. Most likely question 1, but see section 4 |
| Question 2 to 6, some answers | 10 | 1 to 5 answers saved |
| Name screen | 3 | 6 answers, no name |
| **Question 7, the first reading text (question 10 at the latest)** | **12** | name saved, 6 answers saved, next save is at 10 |
| Later stages | 6 | stage 3, listening, writing, phone screen, late stage 2 |

`last_step` misleads. `details` is written both by leaving on the name screen and by **submitting** it.
All 10 `details` rows have a name and a gender, so those people passed the screen. `lt_funnel` shows them as "finished stage 1".

Repeats, bots and ours:

- One row is ours (21 Dec, computer, under a minute). It is excluded above.
- Bots: no bot user agent. A row needs a tap on «نبدأ الاختبار», so a preload or a plain visit cannot create one. A bot that taps cannot be ruled out.
- 4 unfinished rows are random tapping (for example 15 answers in 38 seconds).
- 2 visitors started again about 2 minutes after finishing, with 0 answers. This fits defect D3 (lost result). It is likely, not proven.

### 4. What the data cannot show

- **Visits to starts.** `page_visits` has no rows in 30 days, so nobody can say how many saw the page and did not tap.
- **The question on screen when they left.** Only answers are saved.
- **1 to 4 answers versus none.** Answers are saved every 5 answers, at stage ends, and when the page closes. Switching to another app saves nothing (tested: 3 answers, app switched, 0 saves sent). "0 answers" can mean up to 4.
- **The cookie choice**, and why anyone left. No one was asked.

### 5. Time

| Finishers since launch, test row removed | Minutes |
|---|---|
| Median (n=43) | 19.6 |
| Middle half | 12.4 to 25.8 |
| Took 10 minutes or less | 2 of 43 |
| Median without writing or voice (n=12) | 16.6 |
| Median with both (n=13) | 25.3 |
| Median spent on questions only (n=42) | 11.4 |

A few rows span days because the person came back later. The median is safe from them, an average is not.

The page says «قرابة 10 دقائق» at the top, «عشر دقائق» at the bottom, «قرابة 28 سؤالاً» in the FAQ and 26 questions in the structured data.
The test header says «المرحلة 1 من 3». After stage 3 come listening, writing, voice and the phone screen, and none of them is announced.

### 6. Reading it as a tired person with weak English

| Question | Level | Right (finishers, n=42) | Median seconds |
|---|---|---|---|
| 1 | A1 | 69% | 19 |
| 2 | A2 | 62% | 29 |
| 3 | A2 | 60% | 19 |
| 4 | B1 | 40% | 18 |
| 5 | B1 | 43% | 24 |
| 6 | B2 | 36% | 34 |
| 7 | by stage 1 | 74% | 48 |
| 8 | by stage 1 | 86% | 18 |

These are people who **finished**. Those who left probably found it harder.

- Question 1 is an A1 item, but often a situation told in English (for example "In a waiting room, you want to sit on the empty chair next to a man. You ask:"). There are 23 possible first questions, so people meet different ones.
- Questions 1 to 6 always climb A1, A2, A2, B1, B1, B2, whatever the answers. A beginner gets three questions above their level in a row, just before the name screen.
- Every question repeats «ما في رجوع للسؤال السابق، وما تظهر الإجابة الصحيحة أثناء الاختبار.»
- The name screen asks for a first name and a gender, and does say why: «نبي نعرف كيف نخاطبك». It does not ask for a phone. The FAQ calls the name «(اختياري)», but the button stays disabled until both are filled.
- Then question 7 is a reading text, 100% of the time in 28,000 simulated tests. Length 16 to 153 words, median 52. It takes the longest of the first 8.

### 7. Defects

Pictures are in `docs/funnel/proof/`.

| # | Defect | Proof |
|---|---|---|
| D1 | The cookie bar hides «التالي» on question 1. Scrolling does not free it. A real tap is blocked by «الضروري فقط». | `a1-cookie-bar.jpg`. Live, iPhone: bar 520 to 656 px, button 543 to 599. Also Samsung, TikTok, Instagram and desktop. In the 10 Dec and 23 Dec versions it also covered answers. On 23 Dec it covered «نبدأ الاختبار» on phones too (the live landing is clear). |
| D2 | A finisher with a saved contact sees only «شاركي نتيجتك» and «أعيدي الاختبار». No price, no package, no booking. | `a1-result.jpg`, section 8. |
| D3 | Reloading the result page loses the result. The page shows «نبدأ الاختبار» and there is no way back to it. | Browser run, iPhone, goal work and no goal. |
| D4 | Back from the result shows «نكمل من حيث توقفنا». Tapping it starts a **new** test at question 1 and creates a second row. | Browser run: question 1 of 6, 2 starts sent. |
| D5 | On question 7 the text sits in its own small scroll box, and the answers are below the fixed button. | `a1-screens.jpg`. Samsung, 157 words: question at 428 px, last answer at 927, button at 539, screen 660. Even with 36 words the last answer ends at 742. |
| D6 | Reloading loses the typed name and the typed writing. | Browser run. |
| D7 | Switching apps does not save answers. | Browser run, 0 saves sent. |
| D8 | Length, question count and «اختياري» on the page do not match the test. | Sections 5 and 6. |
| D9 | The two messages after the result differ: «قريب إن شاء الله» when the save worked, «خلال 24 ساعة» when the first save failed. | `a1-result.jpg`. |

What works: a reload or a closed tab mid-test resumes on the same question. The back button stays in the test and explains. Stage 1 survives losing the network. No sideways scroll, no jumping layout.

Speed on the live site with a slow phone network:

| Browser | Start button visible | Tap to question 1 |
|---|---|---|
| Samsung | 3.8 s | 1.1 s |
| iPhone | 4.1 s | 2.3 s |
| TikTok | 4.75 s | 3.3 s |

The question bank is 59 KB (17 KB with gzip).

### 8. What the finisher sees

| State | Buttons towards us | Message |
|---|---|---|
| Contact saved: work, study, travel, IELTS, confidence, no goal | none | «وصلتنا بياناتك» and «بنراجعها ونتواصل معك قريب إن شاء الله.» |
| Contact save failed, second way worked | «اشترك الحين» to `/prices?src=level_test`, «سجّل اهتمامك» | «وصلنا طلبك» and «بنتواصل معك خلال 24 ساعة.» |
| Both ways failed | the same two, plus a phone link | «ما قدرنا نستلم طلبك الآن» |

- The next-step card starts about 1,700 px down, more than two and a half phone screens.
- The goal changes one plan line and that section's heading. It changes no button and suggests no package.

### 9. Suspected causes

| Cause | Judgement | Why |
|---|---|---|
| The cookie bar blocks «التالي» | **proven** as a defect, **likely** as a cause of the 0-answer leavers | Seen in 3 versions of the site. The choice is not stored, so the number lost is unknown. The bar is visible and can be answered, so many got past it. |
| The first reading text, right after the name | **likely** | 12 rows stop at question 7, or by question 10 at the latest. Longest question, answers hidden below the button. The place is proven, the reason is not. |
| The test is longer than promised | mismatch **proven**, as a cause **likely** at most | Only 6 rows stop in the later stages, where length is felt. |
| Hard early questions | **likely** | The order is proven. 10 rows stop at questions 2 to 6. |
| The name screen | **not shown** | 3 rows since launch. |
| A slow question bank | **not shown** | 1 to 3 seconds on a slow network. |
| A technical break in stage 2 | **not shown** | 28,000 simulated tests, 0 broken. |
| Language of the phone | **not shown** | Same rate. |
| Google visitors are worse | **not shown** | 6 people. |
| In-app browsers are worse | **not shown** yet | 3 of 13, too few. The test runs in all of them in simulation. |
| Nothing to press after the result | **proven** as a defect | Its effect on payment was not measured here. |

### 10. Not tested

- Real phones. iPhone, TikTok and Instagram were simulated (WebKit with their sizes and user agents), Samsung in Chromium.
- The on-screen keyboard over the name, writing and phone fields. The simulation has none. From the code, no field opens it by itself.
- The listening and voice stages. The runs here skipped them.
- Whether a contact really reaches staff. Those calls were mocked, because they notify real people.

## Part 2: from the page to payment

Measured 24 Dec 2026 on the live site. Every write was answered on this computer (`journey.mjs`, test key), so no checkout, request, payment or message was made.
Database figures count from 9 Dec, Riyadh time, up to 24 Dec 04:20. Pictures: `proof/a2-checkout.jpg`, `proof/a2-after.jpg`.

### 1. In short

1. **8 real people** opened a card form since 9 Dec. **1 paid**: 105 SAR, through a link staff made. Nobody paid from a public button on the site.
2. Only **2 of the 8** came from a public button. The numbers are far too small for rates. This part finds defects, not percentages.
3. No real declined card is recorded. The 7 who did not pay left without a trace of why.
4. Staff are never alerted about someone who stopped at the card form. No staff step is recorded in the CRM after any of the 7.
5. Someone whose payment is still being confirmed is told «ما انسحب منك أي مبلغ». That can be false.
6. After paying for the meeting, the confirmation sits 3.7 phone screens below what the person sees.
7. The group buyer learns when classes start only after paying, and then only «أول ما يكتمل».

### 2. Who got how far

**Checkouts** (`billing_guest_checkouts`): 52 rows, of which 11 are real people on this road.

| Rows | How many | Left out because |
|---|---|---|
| All since 9 Dec | 52 | |
| Portal 19, enrolment 6, renewal 6 | 31 | not this road |
| Test mode 2, hidden 1 SAR package 2, test phones 3 | 7 | ours |
| Contact marked `vendor` | 3 | not a customer |
| **Real** | **11 rows, 8 people** | |

| Way in | People | Packages | Status now |
|---|---|---|---|
| Link made by staff (`?o=`) | 4 | أساس, custom 105 and 157 SAR | **1 paid**, 3 unpaid |
| Public button, `?src=pricing` | 1 | الفردي المكثّف 3,100 | unpaid. Had finished the level test the evening before |
| Public button, guide on free courses | 1 | أساس 780 | unpaid. New lead, never contacted |
| Group page | 2 | 208 and 780 SAR | unpaid |

- By row: 1 `paid`, 8 `created`, 2 `canceled` (the same person started again).
- The one buyer came from the level test on 9 Dec, was contacted that day, and paid on 15 Dec. The first try at 19:26 was not paid, the second at 20:06 was paid within a minute or so.
- The last package checkout was on 15 Dec. The last group-page one was on 21 Dec.
- **Device: not stored** on a checkout, so there is no table for it.

**Paid meetings** (53 SAR): **0** real. **Free meeting requests** (`meeting_requests`): 22 since 9 Dec from 22 people, all from the level test.
All 22 still say `pending_review`. None has a proposed time. First contact came after the request for 7 of them (median 16 hours), 14 had been contacted before it, 1 was never contacted.

**Register requests** (the sheet «سجّل اهتمامك», live since 21 Dec): **0** real. All 7 rows are our own tests.

### 3. What the data cannot show

- Device, and how many saw a checkout and typed no phone. Only the analytics tools could show the second.
- Why the 7 stopped. A person who closes the card form leaves the same row as one who never typed a card number.
- Contact made by phone or outside the CRM. "No step recorded" is not proof that nobody called.

### 4. The road, page by page (iPhone 390 px, "screens" are phone heights)

| Page | Length | First button to a checkout | What a stranger still does not know |
|---|---|---|---|
| `/` | 33 screens | screen 4.4 | The start: «تبدأ عند اكتمالها، بلا تاريخ بدء ثابت». Honest, but no usual wait is given |
| `/prices` | 32 | 4.9 | Same. No word that payments are not refundable |
| `/private` | 23 | 0.7 | Which teacher, and how soon the first class can be |
| `/business` | 29 | 13.3 | Whether a company pays the same way. The buttons lead to one person's checkout |
| Register sheet from `/prices` | one form | screen 5 | Nothing important: it says 24 hours and asks how to be reached. The thank-you repeats it |
| `/meeting` | 8.6 | form at 3.7 | When the time will come: «قريباً» only |
| `/checkout/asas`, `/tamayuz`, `/private`, `/intensive` | 1.1 | | See below |
| `/checkout/welcome` | 1 to 1.5 | | See below |

One tap leads from a package button to the checkout. After a valid phone the card form opened by itself in 1.3 s. That is on a fast connection and without our server's own time, because the start was answered here.
No sideways scroll and no WhatsApp on any of them, on iPhone or Samsung size. The cookie bar takes 21% of the iPhone screen and 29% of the Samsung.

**The five questions, on the checkout itself**

| Question | Checkout | After paying |
|---|---|---|
| What happens after I pay? | Not said | A form, then one sentence |
| When do classes start? | Not said. «باقي 3 مقاعد في القروب الجاي» has no date | Group: «أول ما يكتمل، ونتواصل معك قبلها». Private: «خلال ساعات» |
| With whom? | «مدرب سعودي», inside the closed «تفاصيل الطلب» | Not said |
| Help without WhatsApp? | Only the register sheet, answered within 24 hours. No phone number or email | Phone in the header. The private page and the error pages also give the email. The group page body gives neither |
| Can I stop? | Yes: «وتقدر تلغيه متى ما بغيت», but inside the closed «تفاصيل الطلب». The visible line says only that it renews and is not refundable | The email says it, the page does not |

### 5. When something goes wrong

| Case | What happens | Verdict |
|---|---|---|
| Card declined | Back on the checkout with «ما تمت عملية الدفع». The bank's reason is received and not shown. The phone field is empty again, and «إعادة المحاولة» only closes the message | P3 |
| Payment still pending (`initiated`) | The same «ما انسحب منك أي مبلغ» | **P1** |
| Server silent | «نتأكد من دفعتك» for 20 s, then «ما قدرنا نؤكد دفعتك الحين», retry, phone, email | good |
| Tab closed after paying | From the code: the payment notice marks it paid, and staff are alerted after an hour if the form is missing. The buyer has given no email, so gets nothing. Not run | weak |
| Tab closed before paying | Row stays `created`. Nobody is told | P4 |
| Back button | Back to `/prices` at the same place. Forward again: phone empty, no second row until it is retyped | fine |
| Double tap (finger, 80 ms apart) | 1 request on the register sheet, the meeting form and the form after paying | good |
| Old or wrong welcome link | «الرابط ما انفتح», phone and email | good |
| Unpaid welcome link | «الدفع ما اكتمل», one button back, no contact | fine |
| Wrong phone | Short, foreign, landline and too long are refused. Arabic digits and 966 work | good |
| Valid phone, wrong person | The form opens 0.35 s after the last digit, and a lead is made for that number. «تعديل» works, and each correction starts again. That the lead is made at once is from the database function | P7 |
| Payment start fails | Clear message, retry, register link | good |
| Payment service down | Register button, 24 hours | good |
| Same number already paid | Says so, offers the register sheet | good |

### 6. Someone who left at the card form: do staff see them?

- **Where:** «بدأ ولم يدفع» in `/admin/billing?tab=direct` and `/staff/billing?tab=direct`. It is one screen in both, for money admins only.
- **How soon:** at once, but only if they open the page and choose that filter. The page opens on «paid, not registered». There is no count, alert, email or task.
- **With what:** name (often «عميل الموقع»), phone, package, amount, link to the client. **Not** when they started or where they came from.
- **For how long:** 7 days. All package starts are older, so the list is **empty today**, though 5 unpaid people are still open.
- **Who never appears:** the 2 people from the group page, and anyone who leaves the 53 SAR meeting form.
- The CRM gets a quiet note («بدأ الدفع المباشر من الموقع») and, for a new number, a lead. The hourly job alerts only for people who **paid** and did not register.

### 7. Defects

| # | Defect | Proof |
|---|---|---|
| P1 | A payment still being confirmed is reported as failed, with «ما انسحب منك أي مبلغ». The person may pay again. A second payment for the same package is blocked only once the first is marked paid. | Browser run with the answer `initiated`, on the checkout and on `/meeting`. The server code returns `paid: false` for every status but paid. |
| P2 | After the meeting payment the page opens at the top, on the sales text. «وصلتنا دفعتك» is 3.7 screens down. The same for failed and unknown. | `a2-after.jpg` picture 8, three runs. |
| P3 | After a decline the phone must be typed again, the retry button leads nowhere, and the bank's reason is dropped. If the cookie bar was never answered, it also covers the phone field. | `a2-checkout.jpg` picture 4, browser run. |
| P4 | Nobody is alerted about an unpaid start. The list hides itself after 7 days and shows no time or source. | Database function, screen code, 7 of 7 with no staff step recorded. |
| P5 | Group page and meeting starts are in no staff list. | Database function. 2 real people. |
| P6 | The checkout does not answer what happens next, when, or how to reach a person. «تقدر تلغيه» is folded away on a phone. | `a2-checkout.jpg`, section 4. |
| P7 | A mistyped but valid number creates a lead for a stranger before anything is confirmed. | Browser run: the start fires with no tap, and again after «تعديل». Lead: database function. |
| P8 | The group buyer's last page and email give no phone or email in the text, and say «نحو 10 دقائق» for a test that took a median of 19.6. | `a2-after.jpg` picture 6, email template. |
| P9 | The FAQ says under 15 registers through a guardian. The form after paying asks for one only under 12. A 13-year-old was not asked. | Browser run, `faq.js` question 31. |
| P10 | Free meeting requests are never closed or moved on: 22 of 22 still `pending_review`. | Database. |

**What works:** phone rules, double taps, the 20-second limit, the service-down path, the return link after paying, the server decides what is paid.

### 8. Suspected causes of not paying

| Cause | Judgement | Why |
|---|---|---|
| Few people reach the card form at all | **proven** | 2 from public buttons in 15 days |
| Nobody follows up | gap **proven**, as a cause **likely** | No alert, no step recorded |
| The checkout leaves the start date and the way to stop unanswered | gap **proven**, as a cause **likely** | Section 4. Nobody was asked |
| Declined cards | **not shown** | No failed live payment is recorded on these checkouts |
| A technical break at the card form | **not shown** | The form opened in every run |
| Price | **not shown** | Cannot be told from 8 people |

### 9. Not tested

- A real charge, the bank's confirmation page, Apple Pay and the payment notice after a closed tab. The form used a test key.
- How often a payment comes back still pending. No real case is recorded. P1 is what the page does if it happens.
- Real phones and the on-screen keyboard. Samsung size was checked for layout only, and the failure cases ran on iPhone size only.
- `/checkout/elite`, `/checkout/full-fluency`, bank transfer and the register sheet's outage path.
- The staff screen was read in code and its database function, not opened.

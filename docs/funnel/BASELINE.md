# Funnel baseline

Measured 24 Dec 2026, before any funnel change. This is part 1, the level test (`/level-test`).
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

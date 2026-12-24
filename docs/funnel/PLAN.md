# Funnel plan: what we change, and why

Written 24 Dec 2026 from `docs/funnel/BASELINE.md` (parts 1 and 2) and `docs/funnel/SHORT-TEST.md`.
Extra reads for this plan, all read-only: the visitor funnel by question, the goal and level split, groups by level, and what finishers did afterwards.

Every change below has a number, so a later phase can name the line it answers. **No line here, no change.**
«Expected» figures are estimates, and each one says what it assumes. They are not results.

## 1. Where people leave (last 30 days, visitors, our test row removed)

| Step | People | Lost before this step |
|---|---|---|
| Started | 67 | |
| At least 1 saved answer | 55 | 12 |
| At least 6 answers (end of stage 1) | 49 | 6 |
| Gave a name | 46 | 3 |
| At least 10 answers (past the first reading text) | 35 | **11** |
| Finished | 31 (46%) | 4 |
| Finishers offered a button towards a package | **0 of those whose contact was saved** | |

After the result: 22 finishers since 9 Dec. One opened a public checkout within 7 days, one paid (a staff link), none sent a register request.

## 2. The changes, in order of people gained for the effort

| # | Change | Phase | Effort | Expected |
|---|---|---|---|---|
| 1 | A recommendation with a button on the result page | C3 | medium | the ~31 finishers a month go from 0 buttons to 1 |
| 2 | The first reading text (question 7) readable, answers in view | C2 | small | +3 to 5 finishers a month |
| 3 | The cookie bar no longer hides «التالي» on question 1 | C1 | small | +2 to 3 finishers a month |
| 4 | The result survives a reload and the back button | C3 | small | not countable; a proven defect |
| 5 | The true length on the start page | C1 | tiny | honesty first; must not cost starts |
| 6 | Payment: never say «ما انسحب منك أي مبلغ» without knowing | C5 | small | rare, but it is about money |
| 7 | Payment: a declined card keeps the phone, says why, and retries | C5 | small | few people, each one close to paying |
| 8 | Payment: what happens next, and how to reach us | C5 | small | 7 of 8 who opened the card form did not pay |
| 9 | Payment: staff see every unpaid start in time | C5 | medium | the 7 unpaid had no staff step |
| 10 | Answers saved from the first one, and on app switch | C1 | small | gains nobody; makes the numbers true |
| 11 | Writing and voice clearly optional | C2 | tiny | minutes, not people |
| 12 | A line that says hard questions are normal | C1 | tiny | small, unproven alone |
| 13 | The typed name and the writing survive a reload | C2 | small | few people |
| 14 | The result by email | C4 | medium | a promise on the page that is not kept today |
| 15 | Small payment repairs: P2, P7, P8 | C5 | small | few people |
| 16 | Words from customers | C6 | after the voice program | not known yet |

If 2 and 3 both work, finishing goes from 46% to about 55% of starters.

### Change 1. A recommendation with a button (C3)
- **Evidence:** proven. When the contact is saved, the last card is «وصلتنا بياناتك» and nothing to press. The buttons appear only when saving **failed**. The card is about 1,700 px down. Result: 1 of 22 finishers opened a public checkout, 0 registered.
- **What we do:** sections 4 and 5. The card comes right after the level card and its notes, before «وش يعني هذا المستوى».
- **Expected:** about 1 finisher in 4 presses the main button. This is an assumption; there is no earlier number, because there was no button.
- **Measured in two weeks:** `level_test_book_click` with `via` = `rec_…` divided by `level_test_result_view`, and finishers with a public checkout or a register request within 7 days, matched by phone.
- **Failed if:** 1 press or none from the first 14 finishers who saw the card. Then the card or its offer is wrong, not its position.

### Change 2. Question 7 (C2)
- **Evidence:** the place is proven (11 of 46 named people stop between questions 7 and 10; 12 rows since launch stop on question 7 itself). The cause is likely, not proven: the text sits in a small box with its own scroll (`.lt2-passage`, 42vh), and the answers go under the fixed «التالي».
- **What we do:** the text shows in full in the page with no inner scroll; the last answer can always scroll clear of the button; one line above the text says what to do (section 3). Same text, same question, same order, same scoring.
- **Expected:** a third to a half of the 11 stay (assumption). Of those who pass question 10, 89% finish.
- **Measured:** share of named visitors with 10 answers or more. Today 35 of 46, 76%.
- **Failed if:** still 76% or lower after two weeks. Then the layout was not the cause, and the next thing to look at is the difficulty jump. That is the item bank, so it is Ali's decision.

### Change 3. Cookie bar on question 1 (C1)
- **Evidence:** defect proven on every device tested; its share of the 12 who leave with no answer is likely, not proven.
- **What we do:** while the test is open, the bar never covers the answers or «التالي» (top of the screen as on `/start`, or the actions sit above it). The bar still asks, with the same choices, and nothing loads before consent. `public/t/fl-track.js` belongs to Round 2 E: change it only after its P2 to P4 are DONE.
- **Expected:** a third to a half of the 12 go on, and 56% of people who answer once finish.
- **Measured:** share of starters with 6 answers or more. Today 49 of 67, 73%. **Do not use «no saved answer»**: change 10 makes it fall by itself.
- **Failed if:** 73% or lower after two weeks.

### Change 4. The result survives (C3)
- **Evidence:** proven. Reload loses the result for good. Back, then «نكمل من حيث توقفنا», starts a new test and writes a second row.
- **What we do:** the finished result stays on this device for the 3 days the run is already kept. Reload shows it again. The start page offers «نتيجتي الأخيرة» and «اختبار جديد».
- **Measured:** a check in the browser (reload, back, tab closed and opened), and visitors with a second row within an hour of finishing.
- **Failed if:** any of those paths loses the result, writes a second row, or sends the lead or its events twice.

### Change 5. The true length (C1)
- **Evidence:** the page says «قرابة 10 دقائق». Medians: 15.0 minutes with neither writing nor voice (11 people), 16.0 with writing only (13), 25.3 with both (13); all 40 who finished within two hours, 18.1. T1 showed the test cannot be shorter and stay accurate.
- **What we do:** the exact text in section 3.
- **Expected:** no gain in starts, and maybe a small loss. We do it because the present number is untrue.
- **Measured:** starters per day (67 in 30 days, 2.2 a day), beside visits to `/level-test` in GA for the same days.
- **Failed if:** fewer than 20 starters in two weeks while visits did not fall. Then reword the sentence. Never go back to 10.

### Change 6. P1, payment not confirmed yet (C5, do this first in C5)
- **Evidence:** proven in code. Any state but paid, `initiated` included, says «ما انسحب منك أي مبلغ». How often it happens is not known.
- **What we do:** say it only for a state the payment company calls failed. For any other state: «نتأكد من عملية الدفع» with a retry of the check, a warning not to pay twice, and the phone number.
- **Measured:** each status mocked in a browser. **Failed if:** any status except failed shows that sentence.

### Change 7. P3, a declined card (C5)
- **Evidence:** proven. The phone is lost, retry only closes the message, the bank's reason is dropped.
- **Measured:** mocked decline: phone kept, reason shown in plain Arabic, retry opens the card form. In the data: people with a failed payment who try again.
- **Failed if:** a mocked decline still needs the phone typed again.

### Change 8. P6, what happens next (C5)
- **Evidence:** proven missing: no next step, no start, no person to reach, and «تقدر تلغيه» is folded away. That it stops people is likely, not proven.
- **What we do:** use only facts already on the site: the group starts when it is complete with no fixed date, one-to-one times are arranged after subscribing, the phone number.
- **Measured:** paid divided by card forms opened. Today 1 of 8. **Two weeks is about 7 people, so this cannot be proven.** Read it at 6 weeks.
- **Failed if:** at 6 weeks the share is still 1 in 8 or lower.

### Change 9. P4 and P5, unpaid starts in front of staff (C5)
- **Evidence:** proven. 7 of 8 unpaid with no staff step. The list goes back 7 days and shows no time or source. Group and meeting starts are in no list.
- **What we do:** one list with time, source and kind, in `/admin` and `/staff`, plus an alert to staff. Nothing is sent to the customer.
- **Measured:** hours from the unpaid start to the first staff step. Today there is none.
- **Failed if:** after two weeks more than half of the unpaid starts still have no staff step after 24 hours. Then it is a work habit, not a screen.

### Change 10. Save early (C1)
- **Evidence:** proven. Progress is saved at every 5th answer, at stage ends and on `pagehide`; switching app on a phone saves nothing.
- **What we do:** save after the first answer and when the page is hidden, with no extra wait for the visitor.
- **Measured:** rows with no saved answer whose visitor really answered: none, in a phone-size test. **Failed if:** answering gets slower, or one test makes two rows.

### Change 11. Writing and voice clearly optional (C2)
- **Evidence:** both parts cost minutes (6.6 minutes away from the questions with writing, 12.5 with both, against 1.0) and do not count towards the level. The writing button is dead until 40 words, and skipping is a small link. Only 1 row since launch stopped there, so this is about time, not leavers.
- **What we do:** the word «اختيارية» in the writing title too, and a skip button as big as the main one. Both parts stay.
- **Measured:** median minutes from start to finish. Today 18.1. **Expected:** about 16.
- **Failed if:** the median is still 18 or more after two weeks. If fewer than a third of finishers write (today about 7 in 10), show Ali: trainers read those samples.

### Change 12. «طبيعي» line (C1)
- **Evidence:** weak alone. The test starts with a spread of difficulty, and early leavers are at questions 1 to 6. The same warning is repeated under every question. Order and bank are locked, so only the words can help.
- **Measured** together with change 3. **Failed if:** see change 3.

### Change 13. Typed text survives (C2)
- **Evidence:** proven that a reload loses the typed name and the writing. Few people: 4 rows since launch stopped on those screens.
- **Measured:** a check in the browser. **Failed if:** the typed text is kept after the test is sent, or leaves the device before the person sends it.

### Change 14. The result by email (C4)
- **Evidence:** the page's own FAQ says «يوصلك ملخصها», and nothing is sent. No sign yet that people want it.
- **What we do:** one optional email box on the result page, under the recommendation. Never on the phone screen, where it could cost finishers.
- **Measured:** finishers who ask for it, and presses that come from the email. **Expected:** 1 in 5 asks (assumption).
- **Failed if:** fewer than 2 of the first 14 finishers ask. Then keep it, because it is promised, but build nothing more on it.

### Change 15. Small payment repairs (C5)
- **P2:** after paying for a meeting the page opens at the top, 3.7 screens above the result. Open at the result.
- **P7:** the start is saved 0.35 s after a valid phone, so a typo makes a lead for a stranger. Save it on the button.
- **P8:** the group success page and email give no phone or email of ours, and say «نحو 10 دقائق». Add the contact, use «قرابة 15 دقيقة».
- **Measured:** a check in the browser for each. **Failed if:** any one still behaves as before.

### Change 16. Words from customers (C6)
- **Evidence:** none yet. It waits for the voice program. C6 may change only words that program can point to in real conversations.
- The texts in sections 3 to 5 are final and are not C6's to reword, unless that program shows people misread one of them.
- **Measured** per page changed, before and after. **Failed if:** a changed line has no source.

## 3. Start page and test texts (final, neutral: the gender is not known yet)

**The length sentence, exactly:**

> قرابة 15 دقيقة للأسئلة والاستماع. ومع الكتابة والتسجيل الصوتي يصير قرابة 25 دقيقة، والاثنين اختياريين.

| Place | Now | New text |
|---|---|---|
| Short list under the button (`LevelTestV2.jsx:127`) | قرابة 10 دقائق | قرابة 15 دقيقة |
| Under that list | nothing | the length sentence above |
| Closing line (`LevelTestV2.jsx:188`) | عشر دقائق، ونقطة بداية واضحة. | ربع ساعة تقريباً، ونقطة بداية واضحة. |
| Under question 1 only | ما في رجوع للسؤال السابق، وما تظهر الإجابة الصحيحة أثناء الاختبار. | طبيعي تمر أسئلة صعبة، لأن الاختبار يجرّب أكثر من مستوى. وما في رجوع للسؤال السابق. |
| Under the other questions | the same warning each time | nothing |
| Above a reading text, man | nothing | اقرأ النص، ثم اختر الإجابة. |
| Above a reading text, woman | nothing | اقرئي النص، ثم اختاري الإجابة. |
| Writing title | no «اختيارية» | add «(اختيارية)», as the voice title has |
| Skip writing (button) | small link | أتخطى الكتابة |

`/level-test`, WelcomePage and body text of other pages may use «قرابة 15 دقيقة». The other pages with the old number, in body text:
`ArticlePage.jsx:78,318`, `articles.js:192,325,432,446,744,990,1305,1517`, `journey/legs/Road.jsx:31`, `WelcomePage.jsx:257`, `WorkEnglishHub.jsx:194,223`, `WorkEnglishPage.jsx:285`, and about 25 lines in `content/guide/`.
C1 changes the level test and these body lines. FAQ, structured data and SEO fields wait for Ali (section 7).

## 4. The recommendation table for C3

Rules run from the top and **the first match wins**. `recommend.js` is a pure function: goal, level, age, skills and sale flags in; package, reason, link and alternative out.

What we know about a person: the goal (one of five), the level, the age if given (missing in 19 of 44), and which skill came out weaker. We do **not** know the job or how soon the person needs it. So «work or study» is read from the goal, and «how far» from the level.
The test never hears the person speak. The nearest sign is the skill «التواصل» (`use`), and the text says exactly that.

| # | Who | Main | Quiet alternative | `via` |
|---|---|---|---|---|
| 0 | Already paid (came from our welcome page) | none | none | none |
| 1a | Under 18, goal is an exam | سجّل اهتمامك | قارن بين الباقات | `rec_register` |
| 1b | Under 18, any other goal | أساس | سجّل اهتمامك | `rec_asas` |
| 2 | Goal STEP | STEP program if its sale is on, otherwise سجّل اهتمامك | سجّل اهتمامك if the sale is on, otherwise دليل STEP | `rec_step` / `rec_register` |
| 3 | Goal IELTS, any level | التدريب الفردي | self-study IELTS program if its sale is on, otherwise سجّل اهتمامك | `rec_private` |
| 4 | No goal chosen | سجّل اهتمامك | قارن بين الباقات | `rec_register` |
| 5 | Level Pre-A1 | أساس | التدريب الفردي | `rec_asas` |
| 6a | Work, A1 | التدريب الفردي المكثّف | التدريب الفردي | `rec_intensive` |
| 6b | Work, A2 to C1 | التدريب الفردي | التدريب الفردي المكثّف | `rec_private` |
| 7 | Study, travel or confidence, B2 or C1 | التدريب الفردي | سجّل اهتمامك | `rec_private` |
| 8 | Study, travel or confidence, A1 to B1, «التواصل» weaker | تميّز | أساس | `rec_tamayuz` |
| 9 | Study, travel or confidence, A1 to B1, otherwise | أساس | تميّز | `rec_asas` |

The alternative uses the same name with `_alt`, for example `rec_asas_alt`.

- **Why rule 7:** active groups today by level: A1 2, A2 2, B1 6, B2 1, C1 none. We do not send someone to «مجموعة على مستواك» that may not exist.
- **Rule 5, to know:** no active group is at Pre-A1 today either (7 of 43 finishers). أساس stays, as the package made for starting out, but its text promises no level of group. The team settles the group.
- **Rule 6a:** intensive because A1 is the furthest from using English at work, and the package has 12 private classes and 8 practice sessions a month instead of 8 and 4.
- **Low confidence result:** same rule, plus the existing note. No other package because of it.
- **Split the exam goal.** «اختبار مثل IELTS» was chosen by 10 of 43 finishers and mixes two programs. Rename it «اختبار IELTS» and add «اختبار STEP» (id `step`). Order matters: the server first (`level-test-submit/v2.ts` `GOALS`, the goal list in `lt_attach_lead`, labels in `AdminLevelTests.jsx` and `LevelTestsView.jsx`), then the site; an unknown goal is saved as empty. If the server part cannot ship, keep the five goals and leave rule 2 out.
- **Rule 0 needs a flag:** `WelcomePage.jsx` writes `lt2_prefill` for people who have paid. Add `paid: true` there and carry it in the run.

**Links.** Always with `?src=level_test`:
أساس `/prices?src=level_test#rp-asas` · تميّز `/prices?src=level_test#rp-tamayuz` · التدريب الفردي `/private?src=level_test` · التدريب الفردي المكثّف `/prices?src=level_test#rp-intensive` · compare `/prices?src=level_test` · دليل STEP `/guide/step`.
`/intensive` is a 404: do not use it. Programs: today `/ielts` and `/step` redirect to the guides, so **both sales are off**. C3 reads the program's own sale setting from main and takes its name and link from there. No setting found means off.
سجّل اهتمامك opens the register sheet with the name, phone and level filled in, `pkg` `ielts` for rule 3 and `unsure` elsewhere, `goal` `work`, `ielts`, `step` or `conversation`.

## 5. Every text of the result page (final)

No prices, no booking, no hour promise, no emoji. Where only one text is given, it is right for both.

### 5.1 The recommendation card
Heading: **الأنسب لك: {الاسم}** with the names «أساس», «تميّز», «التدريب الفردي», «التدريب الفردي المكثّف».

| Rule | Reason, man | Reason, woman |
|---|---|---|
| 1b under 18 | 8 حصص في الشهر مع قروب صغير، بحد أقصى 7 طلاب، تبني أساسك خطوة خطوة. | 8 حصص في الشهر مع قروب صغير، بحد أقصى 7 طلاب، تبنين أساسك خطوة خطوة. |
| 2 sale on | هدفك STEP، وهذا البرنامج مخصّص له. | the same |
| 3 IELTS, B1 and above | هدفك IELTS، وتحضيره داخل الباقة مع مدرب خاص. | the same |
| 3 IELTS, A2 and below | نقوّي أساسك أول، ثم تحضير IELTS داخل نفس الباقة مع مدرب خاص. | the same |
| 5 Pre-A1 | بدايتك من الأساسيات، وأساس يمشي معك فيها خطوة خطوة. | the same |
| 6a work, A1 | هدفك الشغل، وهنا تاخذ تمرين أكثر: 12 حصة فردية و8 جلسات ممارسة في الشهر، بمنهج مبني على مجالك. | هدفك الشغل، وهنا تاخذين تمرين أكثر: 12 حصة فردية و8 جلسات ممارسة في الشهر، بمنهج مبني على مجالك. |
| 6b work, A2 to C1 | هدفك الشغل، والمنهج هنا مبني عليه، مع تدريب على الاجتماعات والعروض والمقابلات. | the same |
| 7 C1 | مستواك متقدم، واللي باقي يختلف من شخص لشخص. عشان كذا المنهج هنا مخصّص على هدفك. | the same |
| 7 B2 | مستواك فوق المتوسط، واللي باقي يختلف من شخص لشخص. عشان كذا المنهج هنا مخصّص على هدفك. | the same |
| 8 تميّز | «التواصل» طلع أقل من باقي مهاراتك. تميّز يعطيك القروب، ومعه حصة فردية كل أسبوع تشتغل فيها على نقاط ضعفك. | «التواصل» طلع أقل من باقي مهاراتك. تميّز يعطيك القروب، ومعه حصة فردية كل أسبوع تشتغلين فيها على نقاط ضعفك. |
| 9 أساس | 8 حصص في الشهر مع قروب صغير على مستواك، تبني أساسك خطوة خطوة. | 8 حصص في الشهر مع قروب صغير على مستواك، تبنين أساسك خطوة خطوة. |

**Main button**

| Package | Man | Woman |
|---|---|---|
| أساس | شوف باقة أساس | شوفي باقة أساس |
| تميّز | شوف باقة تميّز | شوفي باقة تميّز |
| التدريب الفردي | شوف التدريب الفردي | شوفي التدريب الفردي |
| التدريب الفردي المكثّف | شوف التدريب المكثّف | شوفي التدريب المكثّف |
| STEP program | شوف برنامج STEP | شوفي برنامج STEP |

**Quiet alternative** (one line with a link, under the button)

| Alternative | Man | Woman |
|---|---|---|
| أساس | تبي القروب بدون حصص فردية؟ شوف أساس | تبين القروب بدون حصص فردية؟ شوفي أساس |
| تميّز | تبي مع القروب حصة فردية كل أسبوع؟ شوف تميّز | تبين مع القروب حصة فردية كل أسبوع؟ شوفي تميّز |
| التدريب الفردي, rule 5 | تفضّل مدرب خاص؟ شوف التدريب الفردي | تفضّلين مدرب خاص؟ شوفي التدريب الفردي |
| التدريب الفردي, rule 6a | تبي عدد حصص أقل؟ شوف التدريب الفردي | تبين عدد حصص أقل؟ شوفي التدريب الفردي |
| التدريب الفردي المكثّف | تبي تتكلم إنجليزي تقريباً كل يوم؟ شوف التدريب المكثّف | تبين تتكلمين إنجليزي تقريباً كل يوم؟ شوفي التدريب المكثّف |
| self-study IELTS, sale on | تفضّل تذاكر لحالك؟ شوف برنامج IELTS الذاتي | تفضّلين تذاكرين لحالك؟ شوفي برنامج IELTS الذاتي |
| سجّل اهتمامك | عندك سؤال قبل ما تقرر؟ سجّل اهتمامك | عندك سؤال قبل ما تقررين؟ سجّلي اهتمامك |
| compare | تبي تشوف الكل؟ قارن بين الباقات | تبين تشوفين الكل؟ قارني بين الباقات |
| دليل STEP | تبي تعرف عن اختبار STEP؟ اقرأ دليل STEP | تبين تعرفين عن اختبار STEP؟ اقرئي دليل STEP |

**Under 18, always shown on the card**
- Man: شوف التفاصيل مع ولي أمرك قبل الاشتراك.
- Woman: شوفي التفاصيل مع ولي أمرك قبل الاشتراك.

### 5.2 When the main action is to register

| State | Heading | Text, man | Text, woman | Button |
|---|---|---|---|---|
| Rule 4, no goal | نساعدك تختار (woman: نساعدك تختارين) | طلع مستواك، وباقي نعرف هدفك. سجّل اهتمامك ونتواصل معك ونرشّح لك الأنسب. | طلع مستواك، وباقي نعرف هدفك. سجّلي اهتمامك ونتواصل معك ونرشّح لك الأنسب. | سجّل اهتمامك / سجّلي اهتمامك |
| Rule 4, low confidence result | the same | باقي نعرف هدفك. سجّل اهتمامك ونتواصل معك ونرشّح لك الأنسب. | باقي نعرف هدفك. سجّلي اهتمامك ونتواصل معك ونرشّح لك الأنسب. | the same |
| Rule 2, STEP, sale off | التحضير لاختبار STEP | دورة STEP عندنا مستقلة عن الباقات الشهرية. سجّل اهتمامك ونتواصل معك بتفاصيلها. | دورة STEP عندنا مستقلة عن الباقات الشهرية. سجّلي اهتمامك ونتواصل معك بتفاصيلها. | the same |
| Rule 1a, under 18, exam | نرتّبها معك ومع ولي أمرك | سجّل اهتمامك ونتواصل معكم ونوضّح طريقة التحضير لاختبارك. | سجّلي اهتمامك ونتواصل معكم ونوضّح طريقة التحضير لاختبارك. | the same |
| After the sheet is sent | وصلنا طلبك | بنتواصل معك على جوالك. | the same | none; the quiet link stays |

### 5.3 Already paid (rule 0)
- Heading: **اشتراكك مسجّل عندنا**
- Text: نتيجتك تساعدنا نجهّز بدايتك، وبنتواصل معك على جوالك.
- The saved line of 5.4 is hidden here (it would say the same twice). Saving, trying again and not saved still show.
- No package, no button, no alternative, no email box.

### 5.4 Is the result saved? (one line at the top of the card)

| State | Man | Woman |
|---|---|---|
| Saving or trying again | نحفظ نتيجتك… | the same |
| Saved, either way (normal or fallback), a package is recommended | وصلتنا نتيجتك، وبنتواصل معك على جوالك. | the same |
| Saved, either way, the main action is to register (5.2) | وصلتنا نتيجتك. | the same |
| Not saved, no connection to us | the present `SaveFailed` text with the phone number, plus a button «حاول مرة ثانية» | the same, plus «حاولي مرة ثانية» |
| Saved after a retry | the saved line that fits, from the two above | the same |

The recommendation shows in **all** of these states. A failed save must never hide the way forward, nor be the only way to see it. Do not edit the shared `SaveThanks` and `SaveFailed`.

### 5.5 The result opened again

| Place | Man | Woman |
|---|---|---|
| Start page, main button | نتيجتي الأخيرة | the same |
| Start page, line under it | نتيجتك محفوظة على هذا الجهاز. | the same |
| Start page, link | اختبار جديد | the same |
| Result page, line under the level | هذي نتيجتك المحفوظة على هذا الجهاز. | the same |
| Saved result cannot be read | ما قدرنا نفتح نتيجتك المحفوظة. تقدر تعيد الاختبار. | ما قدرنا نفتح نتيجتك المحفوظة. تقدرين تعيدين الاختبار. |

### 5.6 The email box (C4 builds it, under the recommendation)

| State | Man | Woman |
|---|---|---|
| Label | تبي نسخة من نتيجتك على إيميلك؟ (اختياري) | تبين نسخة من نتيجتك على إيميلك؟ (اختياري) |
| Note | نرسل لك نتيجتك بس، بدون رسائل إعلانية. | the same |
| Button | أرسل نتيجتي | أرسلي نتيجتي |
| Sending | نرسلها… | the same |
| Sent | أرسلنا نتيجتك إلى {email}. إذا ما لقيتها، شوف البريد غير المرغوب. | أرسلنا نتيجتك إلى {email}. إذا ما لقيتيها، شوفي البريد غير المرغوب. |
| Not a valid address | تأكد من الإيميل وحاول مرة ثانية. | تأكدي من الإيميل وحاولي مرة ثانية. |
| Failed | ما قدرنا نرسلها الحين. نتيجتك محفوظة هنا، حاول بعد شوي. | ما قدرنا نرسلها الحين. نتيجتك محفوظة هنا، حاولي بعد شوي. |
| Limit reached | أرسلنا نتيجتك أكثر من مرة اليوم. شوف بريدك، أو حاول بكرة. | أرسلنا نتيجتك أكثر من مرة اليوم. شوفي بريدك، أو حاولي بكرة. |
| Email subject | نتيجتك في اختبار تحديد المستوى | the same |

The email repeats the level, the reason, the same button and the same quiet alternative. The address never goes into a link or an event.

### 5.7 What stays as it is on that page
The level card, the skills, «أول 4 أسابيع», the confidence notes, the note about the border between two levels, the share and retake buttons, and the last line «النتيجة تقدير مبدئي…».

## 6. Dropped: no evidence, so no change

| Idea | Why not |
|---|---|
| A shorter test | T1: every shorter version places people worse. Nobody showed that shorter makes more people finish. |
| Removing the name screen or its fields | 3 rows since launch stopped there. |
| Asking for the phone earlier or later | 2 rows stopped at the phone screen. |
| Another question order, or easier first questions | Locked, and only a guess. See the failure line of change 2. |
| A faster start, a break before stage 2, phone language, Google visitors | Looked for in the baseline, not shown. |
| Prices, discounts, packages | No sign that price stops people, and it is locked. |
| Another card form or bank step | No declined card was seen in the data. |
| Prices, a booking or a slot picker on the result page | Ali's standing decision. |
| A second message to the visitor by phone or a reminder | No evidence, and it would reach real people. |

## 7. Needs Ali's yes (nobody changes these before it)

1. **The old «10 دقائق» in locked places:** the FAQ on `/level-test` and its structured data, `LevelTestV2.jsx:36`, `seo.js:93`, `verbs/copy.js:108`, the FAQ in `WorkEnglishHub.jsx:42`, and FAQ or header lines in guides. Until then the page says 15 at the top and 10 in the FAQ. Proposed:
   - FAQ: «قرابة 15 دقيقة: قرابة 28 سؤالاً…», the rest of the answer as it is.
   - `LevelTestV2.jsx:36`: «26 سؤالاً أو أكثر، ونحو 15 دقيقة».
   - `seo.js:93`: «ربع ساعة تقريباً، أسئلة تتكيّف مع إجاباتك…», the rest as it is.
   - `verbs/copy.js:108`: «…اعرف مستواك مجاناً في ربع ساعة».
2. **FAQ says the name is «(اختياري)»,** and the screen requires it. Proposed: take the word out.
3. **Guardian age (P9):** checkout asks for a guardian under 12, the FAQ says under 15. Which is right?
4. **Free meeting requests (P10):** 22 requests, all still waiting for a decision. A person has to answer them.

## 8. Reading the numbers honestly

- Two weeks is about **31 starters and 14 finishers**. A share of 46% can move by about 18 points either way by luck alone. Only large moves mean something, and nobody should call a small one a success. Look again at 6 weeks.
- No A/B test: there are too few people for one. Before and after also mixes in the tracking work of Round 2 E and any change in the ads. Write down the date each change goes live.
- Count **visitors**, not rows, on version 2. Take out test rows: name «اختبار — احذف», phone 0500000000, `test@fluentia.academy`, and `mode` other than `live` in checkouts.
- Google and TikTok events come only from people who accept cookies, so counts there are too low. The database is the truth for finishing, checkouts and requests.

| Measure (C7 shows these) | Today | Good after two weeks | Failed |
|---|---|---|---|
| Starters with 6 answers or more | 49 of 67, 73% | 80% | 73% or lower |
| Named people with 10 answers or more | 35 of 46, 76% | 85% | 76% or lower |
| Starters who finish | 31 of 67, 46% | 55% | 46% or lower |
| Finishers who press the recommendation | no button | 1 in 4 | 1 or none of 14 |
| Finishers with a public checkout or register request within 7 days | 1 of 22 | 2 of 14 | none of 14 |
| Starters per day | 2.2 | 2.2 or more | under 1.4 with the same visits |
| Median minutes to finish | 18.1 | 16 | 18 or more |
| Card form opened and paid | 1 of 8 | read at 6 weeks | 1 in 8 or lower at 6 weeks |

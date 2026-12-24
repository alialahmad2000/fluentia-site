# Say it in their words: what was applied (C6, change 16, 24 Dec 2026)

Source: `fluentia-lms` `docs/sales/customer-voice-2026-12/OFFER-CHANGES.md` (30 items, numbers below are its numbers).
Titles, H1 to H3, FAQ text, structured data, prices and package names did not change. Tracking names did not change.

## Applied
| # | Where | Now says |
|---|---|---|
| 1 | `/` paragraph under both headlines | الفهم موجود والكلام ما يطلع؟ حصص مباشرة مع مدربين سعوديين… |
| 2 | `/` «العائق ليس أنت», row 1 | …عشان الكلمات اللي عندك تطلع وقت الحاجة، حتى مع الخوف من الغلط. |
| 3 | تميّز card (`/`, `/prices`) | للي يحب جو القروب، ويبي معه حصة خاصة على أصعب شي عليه. |
| 5 | under the cards | مو واضح من وين البداية؟ اختبار المستوى مجاني، واللقاء القصير مع د. علي بـ 53 ريال (للتدريب الفردي). |
| 6 | `/` meeting card | باقي عندك سؤال قبل الاشتراك؟ … هو لقاء، مو حصة تجريبية، ورسومه 53 ريال تنخصم من أول شهر. |
| 7 | budget line (`/`, `/private`, `/prices`, guides) | الميزانية أقل من باقاتنا؟ سجّل اهتمامك |
| 9 | footer of every page | أكاديمية إنجليزي للكبار في السعودية: حصص مباشرة مع مدربين سعوديين، والكلام من أول حصة. |
| 10 | `/prices` first paragraph | adds: ولاختبار STEP (ستيب) دورة تحضير مستقلة عن الباقات (links to `/guide/step`) |
| 13 | `/prices` list, `/business` step 3 | نحو 28 سؤالاً، قرابة 15 دقيقة |
| 14, 15, 17 | `/private` | «الكلام يوقف في الاجتماع أو المقابلة», «وين يوقف الكلام…، ومتى أول موعد يهمك», «على الشي اللي يوقفك» |
| 18 | `/private` meeting line (twice) | ودك بكلمة مع د. علي قبل الاشتراك؟ لقاء من 15 إلى 20 دقيقة بـ 53 ريال، تنخصم من أول شهر. |
| 19 | `/business` private training | للموظف اللي يفهم الإنجليزي ويوقف عنده الكلام… |
| 20 | `/level-test` first paragraph | مو واضح من وين البداية؟ أسئلة تتغير حسب إجاباتك… |
| 28 | register form, goal | أتكلم في حياتي اليومية (stored value still `conversation`) |
| 29 | register form, «غير ذلك» box | وش هدفك بالتحديد؟ وإذا له موعد، متى؟ |
| 30 | register thank-you | names only what the visitor chose: time, way, both, or neither |

Small notes
- 7: staff now see «الميزانية أقل من الباقات» on these requests; the old note called everyone a student.
- 13: checked, not guessed. 3,000 simulated tests: 26 to 30 questions, average about 28, only 8% had 26.
- 14 to 17: two more `/private` lines said «نقاط ضعفك» / «تتعثر»; they were changed the same way so the page has one voice.
- 1: one line longer on phones under 396px; `hero-stage.css` reserves it, so nothing jumps. Logged in `docs/homepage-swap/AB-TEST.md`.
- 29: still shown only for «غير ذلك». Showing it for every goal changes the form, not the words.

## Left out
| # | Why |
|---|---|
| 4 | The same sentence feeds the homepage Course structured data, which is locked. Needs Ali. |
| 8, 11, 12, 16, 26, 27 | A promise the team must keep. The source document itself waits for Ali's yes. |
| 21 | Same, and it is FAQ text. |
| 22, 23, 24 | The old sentence is gone since the new result page (C3). 23 and 24 also put prices there: Ali said no prices on it. |
| 25 | Already done in C3: IELTS and STEP are separate goals. |

## Seen, not changed (for Ali)
- «26 سؤالاً» is still in FAQs, structured data and some guides. True only as a minimum; the usual number is about 28.
- «نقاط ضعفك» is still in the المكثّف card and two guides. Not in the list of 30.

## Checks
- Browser, `fluentia-funnel/spec/c6-words.mjs`: iPhone WebKit 390 and desktop Chromium 1440, 6 pages plus the register form with 4 answers each. New words show, old ones are gone, no sideways scroll.
- SEO comparison (`tools/inner-light/parity.mjs`), live before against live after, 10 pages. The tool prints FAIL on 7 pages because it counts
  every reworded sentence as missing. All of its lines are the sentences replaced above. Nothing else: no title, description, heading, link
  or structured data lost, and `/prices` gained one link (`/guide/step`). CEFR, مقابلات, العروض and الإلقاء are still on their pages.
- Same browser check again on the live site after the deploy: all good.

# Can the level test be shorter and still be right?

Measured 24 Dec 2026 (phase T1). Nothing in the product changed: engine, bank and scoring are untouched.

## Answer: no

**Do not shorten the scored questions.** None of the shorter versions tried passes the gate, not even with learners who
behave exactly as the engine expects. The versions that keep the accuracy save 1 to 2 minutes. The only one that saves
4 minutes misplaces far more people.

The time is better looked for in the optional writing and voice, which do not count towards the level (section 1).

## 1. Where the time goes

From the saved answers of real finishers, our own test row removed. Times are medians, so they do not add up exactly.

| Part | Minutes | People |
|---|---|---|
| Stage 1, 6 questions | 2.6 | 41 |
| Stage 2, 11 questions with one reading text | 4.2 | 41 |
| Stage 3, 5 questions | 1.9 | 41 |
| Listening, 4 to 8 questions, clips included | 2.6 | 37 |
| **All questions** | **11.7** | 39 |
| **Whole test, start to saved contact** | **17.9** | 39 |

42 finishers have usable rows. The 39 leave out three who came back hours or a day later. The 41 leave out one whose
listening answers were not saved.
`BASELINE.md` says 19.6 because it keeps everyone.

Time that is not spent on questions (writing, voice, name, phone, pauses):

| What they did | People | Minutes off the questions | Whole test |
|---|---|---|---|
| No writing, no voice | 10 | 1.0 | 13.7 |
| Voice only | 3 | 1.4 | 12.0 |
| Writing only | 13 | 6.6 | 16.0 |
| Writing and voice | 13 | 12.5 | 25.3 |

So writing goes with about 5 to 6 more minutes, and voice on top of it with about 6 more. These are different people, not
an experiment, and the groups are small. Both steps come before the phone screen and the result, and neither changes the level.

## 2. How it was tested

`scripts/level-test-v2/sim-short.mjs`: the real engine and bank, and the same question choice as the live test.
5,000 learners per level and kind, 180,000 in all. Each learner took every version with the same answers to the same questions.
A learner can stand anywhere inside a level, not only in its middle.

Two views, because the engine's own learners can only agree with it:

- **Friendly:** answers drawn from the engine's own formula. `sim.mjs` does this too.
- **Realistic:** 5% slips, a guessing chance of 20 to 33%, question difficulty that differs from its label, and skills that differ.
  In the mix: 55% ordinary, 15% very uneven, 10% give up on reading and long questions, 10% tap at random on a quarter
  of the questions, 10% tire after question 12.

One part of the realistic view is measured: real finishers find reading and listening easier than labelled, and grammar harder.
The shares and sizes of the other habits are my assumptions, fixed before the first run.

## 3. Results

"Two off" is the share placed two or more levels from the true one. Minutes are question time only.
"+ L" means with listening. The present test is stages 1 to 3 + L.

**Realistic learners**

| Version | Questions | Minutes | Exact | Within one | Two off | Worst level, within one |
|---|---|---|---|---|---|---|
| **Present test** | 27.6 | 13.0 | 50.1% | 92.0% | 8.1% | C1 82.5% |
| Present, no listening | 22.0 | 10.2 | 45.6% | 88.9% | 11.1% | C1 77.7% |
| Stages 1 and 2 + L | 22.6 | 10.9 | 47.1% | 90.2% | 9.8% | C1 78.8% |
| Stages 1 and 2 | 17.0 | 8.1 | 40.7% | 84.3% | 15.7% | C1 68.8% |
| Stop at 85% + L | 24.8 | 11.7 | 49.7% | 91.7% | 8.3% | C1 82.9% |
| Stop at 85%, no listening | 20.3 | 9.4 | 45.3% | 88.8% | 11.2% | C1 78.2% |

**Friendly learners**

| Version | Questions | Minutes | Exact | Within one | Two off | Worst level, within one |
|---|---|---|---|---|---|---|
| **Present test** | 27.7 | 13.0 | 65.6% | 98.9% | 1.1% | A2 98.2% |
| Present, no listening | 22.0 | 10.2 | 61.8% | 98.0% | 2.0% | A2 96.9% |
| Stages 1 and 2 + L | 22.7 | 10.9 | 60.7% | 97.8% | 2.2% | A2 96.5% |
| Stages 1 and 2 | 17.0 | 8.1 | 54.1% | 95.2% | 4.8% | A2 91.0% |
| Stop at 85% + L | 24.7 | 11.7 | 64.3% | 98.8% | 1.2% | A2 98.0% |
| Stop at 85%, no listening | 20.2 | 9.5 | 60.7% | 98.0% | 2.0% | A2 96.6% |

A stop at 85% that also waits for the engine's evidence rule gives the same picture (within 1 point on exact).
The 85% stop saves little because one level rarely reaches 85%. It mostly shortens the test for Pre-A1 and C1.

## 4. The gate

Every level within one at least 95%, the average no more than 3 points under the present test, and 4 minutes saved.

| Version | Minutes saved | Friendly | Realistic |
|---|---|---|---|
| Present, no listening | 2.8 | fails: time | fails: worst level, average (−3.1), time |
| Stages 1 and 2 + L | 2.1 | fails: time | fails: worst level, time |
| Stages 1 and 2 | 4.9 | fails: worst level, average (−3.7) | fails: worst level, average (−7.7) |
| Stop at 85% + L | 1.3 | fails: time | fails: worst level, time |
| Stop at 85%, no listening | 3.5 | **fails: time only** | fails: worst level, average (−3.2), time |

- **The present test does not meet 95% for every level with realistic learners either** (A2, B1, B2 and C1 are under).
  Under those assumptions no version could pass that line, so the answer does not rest on it: every version also fails
  in the friendly view, where the present test passes.
- **The nearest miss** is the 85% stop without listening: 3.5 minutes instead of 4. With realistic learners it also
  loses 3.2 points on average, and it removes the only listening evidence.

## 5. The same cuts on 41 real finishers

Their true level is unknown, so this compares each version with the result they were given. Rescoring their full answers
gave the stored result for all 41, which shows the replay is correct.

| Version | Same level | One level different | Two different |
|---|---|---|---|
| Present, no listening | 31 | 10 | 0 |
| Stages 1 and 2 + L | 31 | 10 | 0 |
| Stages 1 and 2 | 22 | 17 | 2 |
| Stop at 85% + L (6 people stop early) | 40 | 1 | 0 |
| Stop at 85%, no listening | 31 | 10 | 0 |

## 6. For the plan

1. Keep the number of questions and the stopping rule as they are.
2. To shorten the wait for the result, look at writing and voice first: when they are asked, and how clear it is that they are optional.
3. Whatever is decided, the page should state the real time. It promises about 10 minutes.
4. Separate from length: with realistic learners the test tends to place strong people too low, C1 most of all. When it is two
   levels off, it is almost always too low (0.6% of learners land two levels too high). This is a simulated finding.

## Not shown

- Whether a shorter test makes more people finish. This phase measured accuracy and time only.
- The true level of any real person. No teacher's judgement was compared with the test.
- Real use of these versions: no visitor took one.

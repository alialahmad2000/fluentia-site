# AI visibility panel — 30 fixed prompts

Purpose: see whether answer engines mention Fluentia, in what position, with which cited URL, and which competitors they name. Phase 2 / E, created 2026-12-08. **Prompts are fixed: never reword them, so weekly runs stay comparable.** Add new prompts only at the bottom as P31+.

## How to run (weekly, about 40 minutes)
1. Use a logged-out or incognito window, location Saudi Arabia if possible, prompts are in Arabic except the English ones (P5, P6, P17, P18, P30), which you ask in English.
2. For each prompt and each engine (ChatGPT with search on, Gemini, Perplexity, Google with AI Overview): paste the prompt once, in a fresh chat.
3. Record in the dated block below: **M** mentioned? (Y/N), **Pos** the order in which Fluentia appears among named options (1, 2, 3 ... or - ), **URL** the fluentia.academy URL cited or linked (path only, or -), **Comp** competitors named (short names).
4. Add a new dated results table per run (copy the empty table). Never overwrite an older run. Never fill a cell from memory or guess: leave it blank when not checked, write `n/a` when the engine showed no answer (for example no AI Overview appeared).
5. After the run, note the top 3 gaps (prompts where a competitor is named and we are not) in the Gaps section.

Free approximation (not a substitute): `WebSearch`-style result lists show who ranks for a prompt, not what an engine says. If used, label the row `approx: web search results`.

## Prompts

| # | Cluster | Prompt (fixed) | Maps to |
|---|---|---|---|
| P1 | Brand | وش هي أكاديمية طلاقة | /about, /guide/about, /guide/is-fluentia-legit |
| P2 | Brand | هل أكاديمية طلاقة موثوقة | /about, /guide/about, /guide/is-fluentia-legit |
| P3 | Brand | من هو مؤسس أكاديمية طلاقة | /about, /guide/about, /guide/is-fluentia-legit |
| P4 | Brand | أكاديمية طلاقة ولا fluentia.us، وش الفرق | /about, /guide/about, /guide/is-fluentia-legit |
| P5 | Brand | Fluentia Academy Saudi Arabia reviews | /about, /guide/about, /guide/is-fluentia-legit |
| P6 | Brand | what is Fluentia Academy online English for adults | /about, /guide/about, /guide/is-fluentia-legit |
| P7 | Commercial | أفضل أكاديمية إنجليزي أونلاين في السعودية | commercial guide pages, /private, /join |
| P8 | Commercial | دورة انجليزي للموظفين اونلاين | commercial guide pages, /private, /join |
| P9 | Commercial | مدرس انجليزي خصوصي سعودي اونلاين | commercial guide pages, /private, /join |
| P10 | Commercial | كم سعر دورة انجليزي اونلاين في السعودية | commercial guide pages, /private, /join |
| P11 | Commercial | ايلتس خصوصي اونلاين السعودية | commercial guide pages, /private, /join |
| P12 | Commercial | كورس محادثة انجليزي اونلاين للكبار | commercial guide pages, /private, /join |
| P13 | Commercial | اكاديمية انجليزي في الرياض اونلاين | commercial guide pages, /private, /join |
| P14 | Commercial | دورة انجليزي عن بعد للمبتدئين | commercial guide pages, /private, /join |
| P15 | Commercial | مقارنة طلاقة وبريبلي لتعلم الإنجليزي | commercial guide pages, /private, /join |
| P16 | Commercial | مقارنة بيرلتز وأكاديمية انجليزي اونلاين سعودية | commercial guide pages, /private, /join |
| P17 | Commercial | best online English academy in Saudi Arabia for adults | commercial guide pages, /private, /join |
| P18 | Commercial | private English tutor online Saudi Arabia price | commercial guide pages, /private, /join |
| P19 | Informational | كيف أتعلم انجليزي من الصفر للكبار | /guide/*, /level-test, /verbs, /work-english |
| P20 | Informational | وش الفرق بين مدرس خصوصي وأكاديمية وتطبيق لتعلم الإنجليزي | /guide/*, /level-test, /verbs, /work-english |
| P21 | Informational | اختبار تحديد مستوى انجليزي مجاني | /guide/*, /level-test, /verbs, /work-english |
| P22 | Informational | جمل انجليزية للعمل | /guide/*, /level-test, /verbs, /work-english |
| P23 | Informational | كيف أتجاوز مقابلة عمل بالإنجليزي | /guide/*, /level-test, /verbs, /work-english |
| P24 | Informational | ليش ما أقدر أتكلم انجليزي مع إني أفهم | /guide/*, /level-test, /verbs, /work-english |
| P25 | Informational | أكثر أخطاء السعوديين في الإنجليزي | /guide/*, /level-test, /verbs, /work-english |
| P26 | Informational | كم ساعة أحتاج للوصول لمستوى B2 | /guide/*, /level-test, /verbs, /work-english |
| P27 | Informational | هل ايلتس صعب وكم مدة التحضير | /guide/*, /level-test, /verbs, /work-english |
| P28 | Informational | هل أكاديمية انجليزي أونلاين تفيد فعلا | /guide/*, /level-test, /verbs, /work-english |
| P29 | Informational | الأفعال الشاذة في الإنجليزي جدول | /guide/*, /level-test, /verbs, /work-english |
| P30 | Informational | how long does it take Arabic speakers to learn English | /guide/*, /level-test, /verbs, /work-english |

Source clusters: `docs/seo/keywords.md` (clusters 1-14). Brief prompts included: P7, P8, P9, P10, P1, P2, P11.

## Results

### Baseline run — NOT YET RUN (blank on purpose; no results were invented)

Date: ____-__-__   Run by: ____   Notes (location, logged in/out, ChatGPT search on?): 

| # | ChatGPT M/Pos/URL/Comp | Gemini M/Pos/URL/Comp | Perplexity M/Pos/URL/Comp | Google AIO M/Pos/URL/Comp |
|---|---|---|---|---|
| P1 |  |  |  |  |
| P2 |  |  |  |  |
| P3 |  |  |  |  |
| P4 |  |  |  |  |
| P5 |  |  |  |  |
| P6 |  |  |  |  |
| P7 |  |  |  |  |
| P8 |  |  |  |  |
| P9 |  |  |  |  |
| P10 |  |  |  |  |
| P11 |  |  |  |  |
| P12 |  |  |  |  |
| P13 |  |  |  |  |
| P14 |  |  |  |  |
| P15 |  |  |  |  |
| P16 |  |  |  |  |
| P17 |  |  |  |  |
| P18 |  |  |  |  |
| P19 |  |  |  |  |
| P20 |  |  |  |  |
| P21 |  |  |  |  |
| P22 |  |  |  |  |
| P23 |  |  |  |  |
| P24 |  |  |  |  |
| P25 |  |  |  |  |
| P26 |  |  |  |  |
| P27 |  |  |  |  |
| P28 |  |  |  |  |
| P29 |  |  |  |  |
| P30 |  |  |  |  |

## Score (fill after each run)

| Date | Prompts where we are mentioned: ChatGPT | Gemini | Perplexity | Google AIO | Cited URLs total |
|---|---|---|---|---|---|
| baseline |  |  |  |  |  |

## Gaps found (per run)

- (none recorded yet)

## Brand SERP approximation already measured (not an engine answer)

`scripts/seo/weekly-check.mjs` records the position of fluentia.academy for six brand queries on DuckDuckGo HTML (Bing-backed). Phase A baseline: #1 for «أكاديمية طلاقة». See `docs/seo/reports/`.

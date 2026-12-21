# Claude Code prompt — finish register-first + search quick wins + free score tools (one run)

**Model:** Opus · **Effort:** high
**Repos:** `alialahmad2000/fluentia-site` (all parts). Part 0 may read `alialahmad2000/fluentia-lms` for the report and env. No database schema changes.

This file combines three tasks. Do **Part 0**, then **Part 1**, then **Part 2**, in one run, without stopping to ask. Ali does nothing during the run.

- Make **one commit per part**, and push after each commit. Fetch and rebase on `origin/main` before each push. Never force-push.
- If a step in a part fails, finish the rest of that part, report what failed, and continue to the next part.
- Run IndexNow **once at the end** for all changed and new URLs from both parts. Skip the IndexNow lines inside each part.

FLUENTIA-REGISTER-FIRST.md is already live, so Part 1 section D applies.

---

# PART 0 — Finish the register-first work (do this first)

FLUENTIA-REGISTER-FIRST.md is live (site abab220, cda1a88; LMS a5cb095a, 67ed0ee8, 2895da42, b87182f9). Its report is at `/Users/dr.ali/worktrees/register-lms/docs/register-first/REPORT.md`. Read that first. Two items were left open.

**A) Outage backup storage (Cloudflare): already set up, just verify.** On 21 Dec ~20:15 the KV namespace and binding were created in the Cloudflare dashboard. Do not run `wrangler login`.
- KV namespace: `REGISTER_FALLBACK`, id `93c0a39985e646db86567e3f5b486a27`.
- Binding: on Pages project `fluentia-site`, Production only, variable `REGISTER_FALLBACK`.
- Production was redeployed (deployment e81865c5) so the binding is active.

What to do:
1. Verify on the **live** site the same way the report did. Abort the Supabase request in a headless browser, then submit the form. Expect `/api/register-fallback` to return 200 (not 503) and the thank-you state to show.
2. Check the entry exists in KV. Use the dashboard-free route: a Cloudflare API token if one in env can read KV, otherwise the function's own response.
3. Replay it with `scripts/register-replay.mjs --namespace-id 93c0a39985e646db86567e3f5b486a27` (dry run, then `--send`). Mark it as qa so it stays out of reports.
4. If no local credential can read KV, say so in the report; the stored-on-outage behaviour itself is what matters.

**B) Email during an outage (Resend).** Check whether a working Resend API key already exists somewhere it can be used without Ali typing anything:
- Supabase edge function secrets
- Cloudflare / Vercel project env vars
- the LMS `.env` files

If you find one, use it for the fallback email and test it. If none works, leave the email part off (the stored lead is enough) and say in the report: "needs a new Resend key". Don't ask Ali to type a key into the terminal.

**C) `/prices` package cards.** The card buttons stay as they are: direct to payment (Ali's decision). Under each card's main button, add one small secondary text link: «محتار؟ سجّل اهتمامك ونتواصل معك». It opens the «سجّل اهتمامك» form pre-filled with that card's package. Keep it visually secondary (small text link, not a button) and fire `register_open` with `form_location: "prices_card_secondary"`. Do the same under the package cards on `/private` if that page has them.

Commit message for Part 0: `feat(leads): outage backup storage live, prices cards secondary register link`. Push before starting Part 1.

---

# PART 1


## Why this exists

Search Console, Saudi Arabia only, last 28 days (checked 21 Dec 2026): **69 clicks, 5.85K impressions, average position 9.**

The biggest leak is one page:

| Page | Saudi impressions | Clicks | Avg position |
|---|---|---|---|
| `/guide/ielts-test-fee-saudi` | 552 | 0 | 10.6 |
| `/guide/ielts` | 228 | 0 | 25.1 |
| `/verbs` | 156 | 0 | 8.7 |
| `/level-test` | 50 | 2 | 41.8 |

The IELTS-fee queries alone are ~605 impressions with 0 clicks, positions 8–18. People type them in **Arabic script**, and the page title says «IELTS» in Latin letters:

- سعر اختبار الايلتس (59) · بكم اختبار الايلتس (45) · كم سعر اختبار الايلتس (43) · سعر الايلتس (33) · سعر اختبار الآيلتس بالسعودية (32) · سعر اختبار الايلتس في السعودية (30) · سعر اختبار ايلتس (28) · رسوم اختبار الايلتس (24) · كم سعر اختبار الايلتس في السعودية (22) · كم رسوم اختبار الايلتس (21) · رسوم اختبار الايلتس في السعودية (18) · قيمة اختبار الايلتس (18) · سعر الايلتس في السعودية (17) · اختبار ايلتس كم سعره (14) · درجة الايلتس المطلوبة للابتعاث (13)

Our fee data is correct and fresher than most results: the official British Council Saudi booking page and IDP Saudi pages show **1,705 SAR** (computer), 1,875 (paper with IDP), 1,815 (UKVI), 1,075 (One Skill Retake) on 21 Dec 2026. Several third-party pages still say 1,636 SAR.

Brand queries are also weak: «منصة طلاقة» position 6.2, «طلاقه» position 9.2. The Organization JSON-LD `alternateName` only lists "Fluentia Academy" and "Fluentia".

GA4 (property fluentia.academy, last 28 days): Organic Search 141 sessions but only 1 key event. `whatsapp_click` fired just 9 times site-wide. The only key event is `generate_lead`.

## Before writing anything

1. Read the guide system (content file, page component, metadata, JSON-LD, sitemap, `llms.txt`) for `/guide/ielts-test-fee-saudi` and `/guide/ielts`.
2. **Re-check the fees** by fetching https://saudiarabia.britishcouncil.org/en/exam/ielts/book-test and https://ielts.idp.com/saudiarabia/test-dates/en-gb. If any number changed, use the new one everywhere on the page and update «راجعناها بتاريخ».
3. Read the facts file (`FLUENTIA-SOURCE-OF-TRUTH.md` or equivalent).

## What to change

### A) `/guide/ielts-test-fee-saudi` — match how Saudis search

- **Title:** «سعر اختبار الآيلتس في السعودية 2026: 1,705 ريال | أكاديمية طلاقة» (use the re-checked number).
- **Meta description:** start with the answer: «سعر اختبار الآيلتس (IELTS) في السعودية 1,705 ريال على الكمبيوتر عند IDP وBritish Council، وإعادة مهارة واحدة 1,075 ريال. جدول كامل بالأنواع ومحدّث ديسمبر 2026.»
- **H1:** «سعر اختبار الآيلتس في السعودية 2026: كم رسوم IELTS وبكم الإعادة؟»
- **First paragraph (above everything else, server-rendered):** one direct sentence that answers «بكم اختبار الايلتس»: the computer-delivered price, who sets it (IDP and British Council), that Academic and General Training cost the same, and the review date. Then the existing table.
- Use the Arabic spellings naturally in headings and body: «الآيلتس» and «الايلتس» (both appear in searches), alongside «IELTS». Don't stuff; each spelling a few times where it reads naturally.
- **FAQ:** keep the existing 5; add these if missing (FAQPage JSON-LD updated):
  - «بكم اختبار الايلتس في السعودية؟»
  - «هل سعر الآيلتس الأكاديمي نفس العام (General)؟»
  - «ليش بعض المواقع تقول 1,636 ريال؟» → «رقم قديم؛ صفحات الحجز الرسمية تعرض 1,705 ريال بتاريخ المراجعة.»
  - «كم درجة الآيلتس المطلوبة للابتعاث؟» → one line + link to `/guide/scholarship-english-requirements`.
- Make sure «آخر تحديث» is visible near the top and `dateModified` in the Article JSON-LD matches.
- **Do not** change the package cards or the 53 SAR meeting block on this page in this task. But report back whether the sentence «رسومه 53 ريال وتُخصم من أول شهر» comes from the facts file; if the facts file doesn't say the 53 SAR is deducted, list where that wording appears (don't change it; Ali decides).

### B) `/guide/ielts` — Arabic spelling

- Title: «دليل اختبار الآيلتس IELTS في السعودية: الرسوم والأنواع والدرجات | أكاديمية طلاقة».
- H1: «دليل اختبار الآيلتس (IELTS): الرسوم وAcademic أم General والدرجات المطلوبة في السعودية».
- In its fees section: a clear link «سعر اختبار الآيلتس في السعودية بالتفصيل» → `/guide/ielts-test-fee-saudi`. The two pages must not compete: `/guide/ielts` is the overview, the fee page owns «سعر/رسوم».

### C) Brand names in schema

- Organization JSON-LD on every page that has it: `alternateName` = ["Fluentia Academy", "Fluentia", "طلاقة", "منصة طلاقة", "أكاديمية الطلاقة"]. Keep `name` as it is.
- `/about`: in the first paragraph, mention once that students also call it «منصة طلاقة» because of the practice platform between classes (only if the page doesn't already say it). No other wording changes on `/about`.

### D) Lead tracking audit (code only)

- FLUENTIA-REGISTER-FIRST.md runs before this file and replaces WhatsApp CTAs with the «سجّل اهتمامك» form. Check that work is in place. Do not re-add any WhatsApp link. Confirm every «سجّل اهتمامك» button fires `register_open` and every real submit fires `generate_lead` with `{form_location, package_interest, goal}`. Report any button missing them.
- Same check for the level-test contact submit (`level_test_contact_submitted`) and the lead form (`generate_lead`): confirm they fire once per real submit, not on page load or on validation errors.
- Don't add new third-party scripts. Don't change consent behaviour.
- In your report, list the exact event names so Ali can mark `level_test_contact_submitted` as a key event in GA4 (that's a GA4 setting, not code).

## Official facts (only these may appear)

- Prices: أساس 780 · تميّز 1,555 · فردي 2,070 (IELTS included) · فردي مكثّف 3,100 SAR monthly. Initial meeting 53 SAR (فردي and مكثّف only).
- IELTS training is inside the private package; TOEFL not offered; STEP is a separate course with no public price.
- **Never:** «معتمد», guarantees, free trial, Telegram, «شامل الرسوم», 500 package, 208/260/312, any founder name, Person schema.

## Do NOT change

- URLs, other pages' titles/H1s, pricing pages, checkout, `/meeting`, level-test logic, global nav, design tokens.

## Self-check before commit

```bash
npm run build
grep -rnE "شامل الرسوم|تجربة مجانية|معتمد|نضمن|Telegram|تيليجرام|مؤسس|208|260|312|500 ريال" <changed content paths> || echo "clean"
grep -rl '"@type":"Person"' <build output for changed pages> || echo "no Person"
```

Open `/guide/ielts-test-fee-saudi` at mobile width: the answer sentence and the fee table must be visible without scrolling past the hero.

## Commit and push

```bash
git add -A
git commit -m "feat(seo): IELTS fee page Arabic-spelling retarget, brand alternateNames, lead tracking audit"
git push origin main
```

Then run IndexNow for `/guide/ielts-test-fee-saudi`, `/guide/ielts`, `/about`, `/`.

**Report back:** new titles/H1s, fee numbers after re-check, any register buttons missing tracking, the 53 SAR wording finding, commit hash, IndexNow code.


---

# PART 2


## Why this exists

Saudi Google autocomplete (gl=sa, checked 19 Dec 2026) is full of score questions that nobody answers well in Arabic:

- تحويل درجة ستيب الى ايلتس · تحويل درجة ستيب الى توفل · تحويل درجة الايلتس الى ستيب · معادلة درجات ستيب بالايلتس · درجات ستيب وما يعادلها · ستيب كم يعادل ايلتس
- درجة 60 / 65 / 70 / 72 / 73 / 75 / 80 ستيب كم تعادل ايلتس
- حساب درجة الايلتس · حساب درجة الايلتس الكلية · طريقة حساب درجة الايلتس · حساب درجة الايلتس الاستماع · حاسبة الايلتس · حاسبة درجات الايلتس
- ايلتس او ستيب · ايهما اسهل ايلتس او ستيب

The people searching are students, graduates and employees: our audience. A free tool that answers the question properly earns links, Google rankings and AI citations (ChatGPT/AI Overviews like a single page with a clear table and named sources).

**The unique angle:** there is **no official STEP↔IELTS table from ETEC/Qiyas** (our `/guide/step` already says this, correctly). But several Saudi universities publish **their own** equivalence tables, and they disagree. Nobody shows them side by side. We will, with a link to each official page.

## Before writing anything

1. Read how existing guide pages and the `/emails` library are built (content files, page component, metadata, JSON-LD, `.md` alternate, sitemap generator, `llms.txt` / `llms-full.txt`, IndexNow script). **Reuse the same system, components, design tokens and RTL layout.**
2. Read the repo's facts file (`FLUENTIA-SOURCE-OF-TRUTH.md` or equivalent).
3. Check `/tools*` routes don't already exist.
4. **Re-verify every number below against the official URL** (curl the page and parse the table). If a university changed its table, use the current one and note it in your report. If a page no longer shows a table, drop that university rather than keep stale numbers.

## Data (verified 19 Dec 2026 from the official pages)

### STEP → IELTS / TOEFL, by university

**1. King Saud University — Graduate Studies** · https://graduatestudies.ksu.edu.sa/en/node/3009 (page updated 29 Nov 2026)

| STEP | IELTS Academic | TOEFL iBT | TOEFL PBT |
|---|---|---|---|
| 100 | 7 | 94 | 587 |
| 97 | 6.5 | 79 | 550 |
| 83 | 6 | 61 | 500 |
| 75 | 5.5 | 53 | 475 |
| 67 | 5 | 51 | 466 |
| 64 | 4.5 | 48 | 458 |
| 60 | 4 | 45 | 450 |
| 56 | 3.5 | 39 | 425 |
| 52 | 3 | 32 | 400 |

Same page: validity STEP 3 years, TOEFL/IELTS 2 years from the test date.

**2. King Abdulaziz University — Executive / tuition-based graduate programs** · https://kau.edu.sa/en/page-legacy/english-language-requirement-for-specialized-and-tuition-based-programs

| STEP | IELTS | TOEFL iBT |
|---|---|---|
| 83–97 | 6 | 60–78 |
| 69–82 | 5.5 | 46–59 |
| 58–68 | 5 | 35–45 |
| 52–57 | 4.5 | 32–34 |
| 48–51 | 4 | 28–31 |
| 45–47 | 3.5 | 25–27 |

**3. Umm Al-Qura University — Graduate Studies (medical, scientific, engineering and computing programs)** · https://uqu.edu.sa/en/gs/152045
Single minimum: STEP 70 = IELTS Academic 5 = TOEFL iBT 51 = TOEFL PBT 466.

**4. Saudi Electronic University — Common First Year, English course equivalency** · https://seu.edu.sa/cfy/en/courses-equation/equivalence-of-common-first-courses/
Single threshold: STEP 83 = IELTS 5.5.

**5. King Khalid University — MA TEFL admission** · https://clt.kku.edu.sa/en/Graduate-Programs-Conditions-MATEFL
Program requirement: IELTS 5.5 or STEP 92. (Only one program; show it as an example of a program-specific requirement, not as a general table.)

**Headline fact for the page:** STEP 83 = IELTS 6 at KSU and KAU, but IELTS 5.5 at SEU. Same score, different equivalents: always check the table of the place you are applying to.

### IELTS overall band and raw scores

- Overall band = average of Listening, Reading, Writing, Speaking, **rounded to the nearest half band**. An average ending in .25 rounds **up** to the next half band and one ending in .75 rounds **up** to the next whole band. Examples from official IELTS pages: 6.5/6.5/5/7 → 6.25 → **6.5**; 4/3.5/4/4 → 3.875 → **4**; 6.5/6/6/6 → 6.125 → **6**. Sources: https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail and https://takeielts.britishcouncil.org/results/how-is-ielts-assessed
- Raw score (out of 40) → band, from IDP (https://ielts.idp.com/thailand/results/how-ielts-is-marked). IDP and the British Council say the exact marks vary slightly between test versions, so label these «تقريبية».

| Raw /40 | Listening | Academic Reading | General Training Reading |
|---|---|---|---|
| 40 | 9 | 9 | 9 |
| 39 | 9 | 9 | 8.5 |
| 37–38 | 8.5 | 8.5 | 8 |
| 36 | 8 | 8 | 7.5 |
| 35 | 8 | 8 | 7 |
| 34 | 7.5 | 7.5 | 7 |
| 32–33 | 7.5 | 7.5 | 6.5 |
| 30–31 | 7 | 7 | 6 |
| 27–29 | 6.5 | 6.5 | 5.5 |
| 26 | 6.5 | 6.5 | 5 |
| 23–25 | 6 | 6 | 5 |
| 19–22 | 5.5 | 5.5 | 4.5 |
| 18 | 5.5 | 5.5 | 4 |
| 16–17 | 5 | 5 | 4 |
| 15 | 4.5 | 4.5 | 4 |
| 13–14 | 4.5 | 4.5 | below 4 |
| 11–12 | 4 | 4 | below 4 |

(Listening and Academic Reading use the same IDP table: 39–40=9, 37–38=8.5, 35–36=8, 32–34=7.5, 30–31=7, 26–29=6.5, 23–25=6, 18–22=5.5, 16–17=5, 13–15=4.5, 11–12=4. General Training Reading: 40=9, 39=8.5, 37–38=8, 36=7.5, 34–35=7, 32–33=6.5, 30–31=6, 27–29=5.5, 23–26=5, 19–22=4.5, 15–18=4. Re-derive the merged table above from these two lists and double-check every row.) Below 11 (or below 15 for GT Reading) show «أقل من 4 — الجدول الرسمي لا يفصّل هذا النطاق».

## What to build

### A) `/tools/step-to-ielts`

- **H1:** «تحويل درجة ستيب إلى آيلتس وتوفل: جداول الجامعات السعودية الرسمية»
- **Title:** «تحويل درجة ستيب إلى آيلتس وتوفل حسب كل جامعة | أكاديمية طلاقة»
- **Meta description:** mention «جداول رسمية من جامعة الملك سعود وجامعة الملك عبدالعزيز وغيرها» and «أداة مجانية».
- **Quick answer box at the top (server-rendered):** «لا يوجد جدول رسمي واحد من هيئة تقويم التعليم والتدريب يحوّل ستيب إلى آيلتس. كل جامعة تنشر جدولها، والجداول تختلف: درجة ستيب 83 تعادل آيلتس 6 في جامعة الملك سعود وجامعة الملك عبدالعزيز، وتعادل 5.5 في الجامعة السعودية الإلكترونية.»
- **The tool (client-side, no data stored, no API):** a number input «درجتك في ستيب (0–100)» → shows a result card per university:
  - KSU: the highest row whose STEP value ≤ the entered score (explain this rule in one line: «جدول الجامعة يحدد حداً أدنى لكل مستوى»). Show IELTS, TOEFL iBT, TOEFL PBT.
  - KAU: the range the score falls in. Above 97 → «أعلى من آخر صف في جدول الجامعة (83–97 = آيلتس 6)». Below 45 → «أقل من أدنى صف في جدول الجامعة».
  - UQU: «تحقق / لم تحقق الحد الأدنى (ستيب 70 = آيلتس 5)» for its graduate programs.
  - SEU: «تحقق / لم تحقق شرط معادلة مقرر الإنجليزي في السنة الأولى المشتركة (ستيب 83 = آيلتس 5.5)».
  - Each card links to its official source page («المصدر الرسمي») as a normal outbound link (`rel="noopener"`, opens in a new tab).
  - Reverse mode toggle: «عندي آيلتس وأبغى أعرف كم يعادل ستيب» → same per-university logic, inverted.
  - Without JS the page still shows all tables (progressive enhancement).
- **Full tables (server-rendered HTML tables)** for KSU and KAU, plus the UQU, SEU and KKU thresholds, each with university name, program scope, source link and «آخر مراجعة: 19 ديسمبر 2026».
- **Section «درجتك كم تعادل؟» with anchor IDs** `#step-60`, `#step-65`, `#step-67`, `#step-70`, `#step-72`, `#step-75`, `#step-80`, `#step-83`, `#step-90`, `#step-100`: one short paragraph each, answering from the tables (e.g. «درجة 70 ستيب: في جدول جامعة الملك سعود تقع بين صف 67 (آيلتس 5) وصف 75 (آيلتس 5.5)، فتحسب على مستوى آيلتس 5. في جدول جامعة الملك عبدالعزيز تقع في نطاق 69–82 = آيلتس 5.5. وتحقق الحد الأدنى لبرامج الدراسات العليا العلمية في جامعة أم القرى.»). Generate these from the data, then proofread every one by hand. No separate URL per score (no doorway pages).
- **Section «آيلتس أو ستيب: أيهما أنسب لك؟»:** factual differences only (STEP is a Saudi test by ETEC/Qiyas and has no speaking section per the components on the official page; IELTS is international with four skills including speaking and writing; which one is accepted depends on the institution). Link `/guide/step` and `/guide/ielts`. No claim about which is «easier».
- **FAQ (5 questions, FAQPage JSON-LD):** هل يوجد جدول رسمي لتحويل ستيب إلى آيلتس؟ · درجة 83 ستيب كم تعادل آيلتس؟ · كم مدة صلاحية ستيب والآيلتس؟ (KSU: ستيب 3 سنوات، آيلتس وتوفل سنتان — attribute it to KSU) · هل تقبل كل الجامعات ستيب بدل آيلتس؟ · كيف أعرف الدرجة المطلوبة في جهتي؟
- **CTA box** (reuse the guide CTA component). Copy idea: «تحتاج ترفع درجتك في الآيلتس؟ التدريب الفردي في طلاقة يشمل تحضير الآيلتس مع مدرب سعودي يشرح بالعربي.» Buttons: «تدريب الآيلتس الفردي» → `/guide/ielts-private-training` and «اختبر مستواك مجاناً» → `/level-test`. One text line for STEP: «وعندنا دورة تحضير ستيب مستقلة» → `/guide/step` (no price, no guarantee).

### B) `/tools/ielts-band-calculator`

- **H1:** «حساب درجة الآيلتس: حاسبة الدرجة الكلية وتحويل الإجابات الصحيحة إلى Band»
- **Title:** «حساب درجة الآيلتس الكلية وحاسبة الاستماع والقراءة | أكاديمية طلاقة»
- **Tool 1 — overall band:** four selects (0–9 in 0.5 steps) → average and overall band with the official rounding rule, plus a line showing the math (e.g. «المتوسط 6.25 ← يُقرّب إلى 6.5»).
- **Tool 2 — raw score to band:** select Listening / Academic Reading / General Training Reading + number of correct answers (0–40) → band, labelled «تقريبية حسب جدول IDP؛ تختلف قليلاً من نسخة لأخرى».
- **Tool 3 — «كم أحتاج؟»:** user enters target overall and three known section bands → the minimum fourth band that reaches the target (brute-force over 0–9 in 0.5 steps). Say «لا يمكن» if unreachable.
- **Server-rendered content:** the rounding rule with the three official examples, the raw-score table, what Writing and Speaking are marked on (the four criteria each, as listed on official IELTS pages), and a short table of example requirements that link to our existing `/guide/ielts-requirements-saudi-universities` (do not copy its numbers here; link to it).
- **FAQ (5, FAQPage JSON-LD):** كيف تُحسب درجة الآيلتس الكلية؟ · 6.25 تصير 6 أو 6.5؟ · كم إجابة صحيحة أحتاج لـ 7 في الاستماع؟ (30 من 40 حسب الجدول التقريبي) · هل القراءة الأكاديمية مثل العامة في الحساب؟ · كم رسوم اختبار الآيلتس في السعودية؟ (one line + link to `/guide/ielts-test-fee-saudi`, no fee numbers on this page).
- Same CTA box as A.

### C) Hub `/tools`

- **H1:** «أدوات إنجليزي مجانية» · short intro · cards: تحويل ستيب إلى آيلتس، حاسبة الآيلتس، اختبار تحديد المستوى (`/level-test`)، الأفعال الشاذة (`/verbs`)، مكتبة إيميلات العمل (`/emails`).
- `CollectionPage` + `ItemList` JSON-LD.

### D) Internal links

- `/guide/step`: in the section «درجة ستيب كم تعادل آيلتس؟», keep the existing text (it is correct) and add: «لكن عدة جامعات سعودية تنشر جداول معادلة خاصة بها، جمعناها في أداة واحدة» → `/tools/step-to-ielts`.
- `/guide/ielts`, `/guide/ielts-private-training`, `/guide/ielts-test-fee-saudi`, `/guide/ielts-requirements-saudi-universities`, `/guide/ielts-academic-vs-general`, `/guide/cefr-levels`: one contextual link each to the right tool.
- `/level-test` result screen (if it has a static «next steps» area): a text link to `/tools`. Do not change level-test logic.
- Footer «روابط مفيدة» (if it exists): add «أدوات مجانية» → `/tools`. No new header nav items.

## Technical

- Pre-rendered/static HTML like the other guides: all tables, quick answers, per-score paragraphs and FAQs are in the HTML without JS. The calculators are progressive enhancement, small vanilla JS (no new libraries, no third-party scripts).
- Canonical self-referencing, indexable, `lang="ar" dir="rtl"`; numbers and English test names render correctly in RTL (wrap Latin runs in `<bdi>` or `dir="ltr"` spans where needed).
- **JSON-LD:** tool pages: `WebApplication` (name, `applicationCategory: "EducationalApplication"`, `operatingSystem: "Any"`, `offers` price 0 SAR, `inLanguage: "ar"`, publisher Organization «أكاديمية طلاقة»), plus `BreadcrumbList` and `FAQPage`. **No Person, no founder.** The source list stays as visible text; no extra schema for it.
- `.md` alternates if the guide system produces them.
- Sitemap + `llms.txt` / `llms-full.txt`: new section «Free score tools (Arabic): STEP→IELTS by Saudi university, IELTS band calculator», each line with a one-sentence description that includes the headline fact (STEP 83 = IELTS 6 at KSU/KAU, 5.5 at SEU).
- Analytics: if the site has an event tracker, fire `tool_use` with `{tool, mode}` and `cta_click` with the source page. Nothing else.
- Accessibility: labelled inputs, results in an `aria-live="polite"` region, keyboard friendly, works on iOS Safari.
- Unit-test the calculation functions (rounding: 6.125→6, 6.25→6.5, 6.75→7, 3.875→4; KSU lookup for 70→IELTS 5, 83→6, 51→«أقل من أدنى صف»; KAU for 70→5.5, 98→above table; raw Listening 30→7, GT Reading 30→6). Use the repo's test runner if one exists; otherwise a small node script in `scripts/` run in the self-check.

## Official facts (only these may appear)

- Brand: «أكاديمية طلاقة» / Fluentia Academy. Founded 2021. Online, serving Riyadh and all of Saudi Arabia.
- All trainers are Saudi (men and women); explanation in Arabic first. Practice-session mentors are «مرشدون أكاديميون», never «مدربين», no native-speaker claim.
- IELTS training is inside the private (فردي) package. STEP is a standalone course with **no public price**. TOEFL is **not** offered (do not imply we teach TOEFL; TOEFL appears only as a column in university tables).
- Prices, only if needed (prefer not on these pages): فردي 2,070 SAR monthly (IELTS included).
- **Never:** accreditation claims («معتمد»), guarantees of any score, «مجاني» for anything except the level test and these free tools, free trial, Telegram, «شامل الرسوم», the 500 package, 208/260/312, any person's name as founder, Ali's personal accounts. Never present a university table as «رسمي من قياس».

## Do NOT change

- Existing URLs, titles or H1s of other pages (only add the link lines in D).
- Pricing pages, checkout, `/meeting`, `/level-test` logic, global header/nav, design tokens, fonts.

## Self-check before commit

```bash
npm run build
# calculation tests
node scripts/test-score-tools.mjs   # or the repo test runner
# banned strings in new/changed content
grep -rnE "شامل الرسوم|تجربة مجانية|معتمد|نضمن|ضمان|Telegram|تيليجرام|مؤسس|208|260|312|500 ريال|نعلّم التوفل|دورة توفل" <new and changed content paths> || echo "clean"
# no Person schema on the new pages
grep -rl '"@type":"Person"' <build output for /tools*> || echo "no Person"
# word count per new page (print a table); tool pages >= 900 words of server-rendered text, hub any length
```

Open both tools at mobile width in the local preview and try: STEP 70, 83, 100, 40; IELTS 6.5/6/6/6, 6.5/6.5/5/7; raw Listening 30, GT Reading 30; «كم أحتاج» target 6.5 with 6/6/6. Every result must match the tables above.

## Commit and push

```bash
git add -A
git commit -m "feat(seo): free score tools — STEP→IELTS by Saudi university and IELTS band calculator (/tools)"
git push origin main
```

Then run IndexNow for: `/tools`, `/tools/step-to-ielts`, `/tools/ielts-band-calculator`, and every page changed in D.

**Report back:** live URLs, word count per page, commit hashes, IndexNow response code, and any university table that differed from this prompt when you re-checked it.

---

# Final step (after all parts)

Run IndexNow once for every new and changed URL from Parts 0, 1 and 2.

**Final report in short Arabic** — one block per part, covering everything each part asked you to report, plus:
- all commit hashes
- the IndexNow response code

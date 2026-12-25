# FACTS — the single source of truth for every SEO / AI-visibility page

Extracted 2026-10-27 from what fluentia.academy **already publishes** (live HTML +
the source files below); merged 2026-12-08 with the Phase 2 programme brief
(`PHASE2-PROGRAM.md` §1, supplied by Ali) and the Phase A audit (`audit-2026-12/`). Every number, price, and claim in `content/guide/**`,
`llms.txt`, `llms-full.txt`, and JSON-LD must appear here first.

Not here = not publishable. Questions only Ali can answer are in `NEEDS-ALI.md`.

Abbreviations: `content.js` = `src/pages/landing-v2/content.js` (the pricing
source of truth the homepage renders through `V1Pricing.jsx`);
`private` = `src/pages/private/privateContent.js`; `terms` =
`src/pages/TermsOfService.jsx`; `showcase` = `src/pages/next/showcase.js`.

---

## 000. Ali's decisions, 2026-12-10 — win over every row below (incl. §00)

Source: Ali's answers in `docs/seo/PHASE3-HANDOFF.md` «Ali's answers 2026-12-10», applied in Phase E.

| # | Fact | Publishable wording / rule | Status |
|---|---|---|---|
| 1 | **Public prices** | **أساس 780، تميّز 1,555، التدريب الفردي 2,070، المكثّف 3,100** ريال شهرياً (gross, `src/content/prices.js`; meeting 53). Range «من 780 إلى 3,100 ريال شهرياً». Per class: أساس نحو 98، تميّز 130، الفردي 259 للحصة الفردية، المكثّف 258 للحصة الفردية أو 155 لكل لقاء. **750 / 1,500 / 2,000 / 3,000 are INTERNAL prices: NEVER publish them** on any public surface (pages, schema, llms, OG, guides). Every older row below that still shows them is history only | decided by Ali 2026-12-10; gate: `scripts/build-guide.mjs` RETIRED |
| 2 | **VAT / tax** | **Never mention VAT or tax publicly**: no «شامل الضريبة», «ضريبة القيمة المضافة», «قبل/بعد الضريبة» or "VAT", for our prices or for competitors' prices. (Exception kept, flagged to Ali: the accounting-English vocabulary page `/work-english/accounting` teaches the English terms VAT / tax invoice as curriculum, not about our prices) | decided by Ali 2026-12-10; gate: RETIRED `/ضريب|VAT|tax/` on guides |
| 3 | **Initial-meeting payment** | **Card AND bank transfer, side by side**: «بالبطاقة (مدى أو Apple Pay أو فيزا وماستركارد) أو بتحويل بنكي». Card through Moyasar (receipt by email); transfer with a receipt upload on the meeting link (`/join/meeting/<token>`), or details on WhatsApp. Never remove the transfer option where it exists. Public pages say "card or bank transfer". (The guest checkout on `/meeting` itself is card-only; transfer is on the meeting link) | decided by Ali 2026-12-10 |
| 5 | **Practice sessions / trainers** | **No native speaker, anywhere.** Wording: «جلسة ممارسة مع المرشد الأكاديمي». Trainers are Saudi (مدربون ومدربات سعوديون) | decided by Ali 2026-12-10 |
| 7 | **Packages** | **Exactly 4 public packages**: أساس، تميّز، التدريب الفردي، التدريب الفردي المكثّف. **The 500 self-study tier does NOT exist (Ali 2026-12-10, P11): removed from code, content, prices.js, /start, /join, WhatsApp texts, guides, llms, JSON-LD.** Historical rows below that still describe it are history only. **IELTS with a trainer is private only** (since 2026-12-25 there is also a self-study program, `/ielts`, outside the packages): price = the private (فردي) gross, never a separate 2,000. **The first meeting is PAID (53 SAR, with Dr. Ali), private and intensive only; never «مجاني», never offered to group leads.** Never write «التعلم الذاتي (المنصّة فقط بدون حصص)» or `{{price:self_study}}` (the build fails) | decided by Ali 2026-12-10 |
| 9 | **TOEFL** | Not offered. Public pages keep «ما نقدّم تحضير التوفل حالياً». The `/join` option label reads «التوفل (قريباً)» (site-side label only; stored value `toefl` unchanged) | decided by Ali 2026-12-10 |
| 10 | **/executive** | No price and no company figure that is not in this file: no «7,000 ريال», no «من 3 موظفين». Fee line: «الرسوم عند الطلب» / «نرسل لك الرسوم بعد ما توصلنا رسالتك». Companies: «للشركات عرض حسب عدد الموظفين»، والفاتورة باسم الشركة. The 30-day / daily-session programme definition stays (NEEDS-ALI) | decided by Ali 2026-12-10 |

Still open (Ali did not answer, nothing changed): **4**, **6** (answered 2026-12-10: اسم المؤسس يُكتب دائماً د. علي), **8** — see NEEDS-ALI.md.

---

## 00. Phase 3 war plan corrections (2026-12-09) — win over every row below

Source: `~/Downloads/FLUENTIA-SEO-GEO-PHASE3-WAR-PLAN.md` §1, checked against the live site sources named here.

| Fact | Publishable wording | Source / status |
|---|---|---|
| Price range | **Superseded 2026-12-10 (§000 #1, #7):** «من 780 إلى 3,100 ريال شهرياً للحصص المباشرة», four packages only; the 500 tier is unlisted. (Old wording «من 750 إلى 3,000» = internal prices, never publish.) No «الباقات الخمس» headline | war plan §1; Ali 2026-12-10 |
| How to start (= `/join` exactly) | Everyone applies to the **waiting list** at `/join`: short questions about goal and time + a quick level test, about 5 minutes; at the end you know where you stand. **Groups (أساس، تميّز):** no payment during the application and **no meeting**; you pay when a seat opens (WhatsApp message, 48 hours to confirm the seat). **Private (الفردي، المكثّف):** the first step is a paid initial meeting with Ali: **53 SAR** «رسوم تأكيد الجدية», deducted from the first month, **paid by card (mada, Visa, Mastercard) or Apple Pay** on the meeting page, receipt by email. After the application the private applicant gets the meeting link, writes an email and the times that suit them, pays, then the academy sends the meeting time by email and WhatsApp (with a calendar file); the learner confirms or asks for another time from the same link (C3 sync 2026-12-09: mirrors live `/meeting` after Moyasar P2 `1757bdf`). Monthly subscription, no long commitment («بدون التزام طويل») | `src/content/paidMeeting.js` on origin/main (`MEETING_FEE_SAR = 53`, `MEETING_STEPS`, FAQ «كيف أدفع؟»), live `/meeting` read 2026-12-09; `src/pages/apply/JoinApply.jsx` (steps, «ما فيه أي دفع خلال الطلب. تدفع لما ينفتح لك مقعد.») updated in P6 (2026-12-09) to 53 SAR + card via Moyasar; `/join/meeting/<token>` keeps bank transfer as the SECOND option only |
| Retired flow wording | Never again: «تسجيل الاسم ورقم الجوال في نحو 30 ثانية», «قبل أي دفع فريقنا يتواصل معك», «لن تدفع شيئاً قبل أن يتواصل معك فريقنا», «هل أدفع شيئاً قبل…؟ لا», «بلا دفع قبل الاقتناع» | war plan §1, §2.3 |
| Practice sessions | «جلسة ممارسة مع المرشد الأكاديمي». **No native speaker, anywhere** (pages, schema, llms); trainers are Saudi | decided by Ali 2026-12-10 (§000 #5; NEEDS-ALI #57 closed) |
| Founder everywhere (pages, guides, llms files, schema, comparison pages, emails, messages) | اسم المؤسس يُكتب دائماً د. علي: «د. علي الأحمد» (Dr. Ali Alahmad) or «د. علي», never «علي» alone. Person `name` = "Dr. Ali Alahmad", `alternateName` = «د. علي الأحمد». build-guide.mjs fails the build on «علي الأحمد» / "Ali Alahmad" without the title | Ali 2026-12-10 (NEEDS-ALI #42, #58 closed) |
| Payment methods (outside policy pages) | **Meeting fee superseded 2026-12-10 (§000 #3): card OR bank transfer, side by side.** Since C3 (2026-12-09) two separate lines: **initial meeting** «رسوم اللقاء المبدئي تُدفع بالبطاقة (مدى، فيزا، ماستركارد) أو Apple Pay» (live `/meeting`); **monthly subscription** «دفع الاشتراك الشهري حالياً بالتحويل البنكي، والدفع بالبطاقة قريباً». Never write «الدفع حالياً بالتحويل البنكي» for all payments any more | meeting: `src/content/paidMeeting.js` (origin/main); subscription line still pending Ali (NEEDS-ALI #37, #107); policy pages and the footer payment marks unchanged |
| Billing month | Mirror `/terms` and `/subscription-policy`: «الاشتراك شهري ويُدفع مقدماً، ويبدأ شهر الاشتراك من تاريخ الدفع أو تاريخ البداية المتفق عليه». Never «بداية كل شهر ميلادي» | `src/pages/TermsOfService.jsx:102`, `src/pages/SubscriptionPolicy.jsx:31` |
| Apps | Mirror the homepage: «تطبيق الآيفون: كل شي في جوالك: الحصص، الواجبات، وتقدّمك» (App Store link), plus the Mac app at /mac/ and the web platform app.fluentia.academy. Never name the Mac app alone | homepage feature list (dist/index.html), `public/mac/` |
| STEP and TOEFL | **Since 2026-12-25 STEP is a self-study program with its own page, `/step`** («برنامج ستيب للدراسة الذاتية»), separate from the group and private packages: no trainer, no live classes, no human correction, no score guarantee. It replaces the 2026-12-09 «دورة STEP مستقلة، تفاصيلها وسعرها عند التواصل»: do not write that again. Counts, price and access days come only from `src/content/programsLive.js`, never typed; before the sale opens the words are «يفتح قريباً» and «سجّل اهتمامك». Never «official», «real exam» or a promised score. TOEFL is still not offered: «ما نقدّم تحضير التوفل» | `/step`, programs W1 and W2 |
| IELTS self-study | **Since 2026-12-25 IELTS also has a self-study program with its own page, `/ielts`**: Academic style, no trainer, no live classes, no human correction, no score guarantee, any band shown inside is «تقدير تدريبي». IELTS **with a trainer** is still inside the two private packages only. So never write «IELTS ضمن التدريب الفردي فقط» without «مع مدرب». Same data and sale-state rules as STEP: in guides use `{{soon:ielts}}` after the name, it prints «(يفتح قريباً)» until the sale opens |
| Accreditation | «منشأة سعودية مسجّلة رسمياً (معهد الطلاقة والمعرفة)», never «معتمدون» | war plan §2.5 |
| Audience word | «للكبار» (not «للراشدين») | war plan §2.9 |
| Removed claims | «≈ 3 شهور من كورس تقليدي في شهر واحد» (/private), «طلابنا من كبرى الجهات والجامعات» (homepage logo band label), «بمعايير عالمية» (homepage hero), «مجاني وبدون التزام» (/stories), English jargon «gamification», «certificate» on the homepage | war plan §2.6, §2.9 |
| `/try` | `app.fluentia.academy/try` is a no-login, self-guided sample unit on the platform (a short text from the visitor's field, questions, Arabic correction; no trainer, no account). Call it «نموذج وحدة» («شوف نموذج وحدة من مجالك»), never a lesson, trial or free class | fluentia-lms `src/pages/public/trial/TrialLesson.jsx` (read-only); NEEDS-ALI (LMS title «درسك الأول») |
| Canonical price page (Phase 3 B) | **`/prices`** is the one price page («أسعار دورات الإنجليزي أونلاين 2026»). `/pricing`, `/guide/pricing`, `/guide/pricing/` and `/guide/pricing.md` 301 to it (single hop). Every internal price link points to `/prices`. Opening line: «باختصار: حصص الإنجليزي المباشرة في أكاديمية طلاقة من 750 إلى 3,000 ريال شهرياً، مع مدربين ومدربات سعوديين.» (war plan wording + the §1 «men and women» rule) | war plan §3.1; `content/guide/pricing.md` (`path: /prices`) |
| Classes per month and price per class (derived, war plan §3.1) | Computed from §4 on the academy's own 4-week month (the intensive is published as «12 حصة فردية + 8 جلسات ممارسة كل شهر» = 3 + 2 a week): **Superseded 2026-12-10: the figures in this row use the INTERNAL prices (never publish them); the public per-class figures are in §000 #1.** **أساس** 8 group classes → 750 ÷ 8 = 93.75, written «نحو 94 ر.س للحصة». **تميّز** 8 group + 4 private = 12 classes → 1,500 ÷ 12 = **125 ر.س للحصة**. **التدريب الفردي** 2 private a week = 8 private classes + 4 practice sessions → 2,000 ÷ 8 = **250 ر.س للحصة الفردية** (practice sessions on top). **المكثّف** 12 private classes + 8 practice sessions → 3,000 ÷ 12 = **250 ر.س للحصة الفردية**, or 3,000 ÷ 20 = **150 ر.س لكل لقاء**. **التعلم الذاتي** has no classes: no per-class price. Never per-day or per-week prices (§4 rule stands) | war plan §3.1; §4 below; NEEDS-ALI #69 |
| **What the pages print since P6** (consistency note, Phase 3 D, 2026-12-10) | **Prices:** every page prints the GROSS figures from `src/content/prices.js` (synced from `billing_public_prices()` on each build, P6 `4011081`): **أساس 780، تميّز 1,555، التدريب الفردي 2,070، المكثّف 3,100** ريال شهرياً, initial meeting 53 (التعلم الذاتي 500 unlisted since 2026-12-10, §000 #7). Range: «من 780 إلى 3,100 ريال شهرياً». Per class (same 4-week formula as the row above): أساس «نحو 98 ر.س للحصة»، تميّز 130، الفردي 259 للحصة الفردية، المكثّف 258 للحصة الفردية أو 155 لكل لقاء. The 750 / 1,500 / 2,000 / 3,000 in the rows above and in §4 are INTERNAL prices (Ali 2026-12-10: never publish): never type a price by hand, write `{{price:*}}` / `{{perclass:*}}` / `{{permeet:*}}` (guides) or `PRICES` (React) and the build prints the live figure. **Payment:** since P6 the pages say «الدفع بمدى أو Apple Pay أو البطاقة عبر صفحة آمنة من مُيسّر، والتحويل البنكي خيار ثانٍ بنفس السعر» for the meeting fee and the monthly subscription; this replaces the «حالياً بالتحويل البنكي، والدفع بالبطاقة قريباً» wording in the Payment methods row below | P6 `4011081` (another session, 2026-12-09 23:06); 2,070 / 3,100 confirmed by Ali 2026-12-10 (§000 #1); live card payment for subscriptions still NEEDS-ALI #37 |
| VAT | **Decided by Ali 2026-12-10 (§000 #2): never mention VAT or tax publicly.** Package prices: **not stated** (no «شامل الضريبة» / «غير شامل»). `src/content/legal.js` says the entity is not VAT-registered, so there is no VAT number; a public «السعر بدون ضريبة» line waits for Ali. **P6 (2026-12-09):** the phrase «شامل الضريبة ورسوم الدفع» is REMOVED everywhere, including for the 53 SAR meeting fee (Ali: never explain the math to customers) | `src/content/legal.js`; `src/content/paidMeeting.js`; NEEDS-ALI #70, #107 |
| Waiting-list line (war plan §3.8) | Next to every «انضم لقائمة الانتظار» on package cards and price tables: «نستقبل طلاب جدد باستمرار، والمقاعد محدودة فنرتّب الانضمام بالدور» | war plan §3.8 |
| Companies (`/business`, war plan §3.2) | Companies enrol employees in the **same packages and prices** (public: أساس 780، تميّز 1,555، الفردي 2,070، المكثّف 3,100 شهرياً لكل موظف; 750/1,500/2,000/3,000 are internal, never publish). Price line: «للشركات: عرض حسب عدد الموظفين». **No per-seat or discount figure.** The company contacts the academy (WhatsApp +966 55 866 9974 or hi@fluentia.academy) with the number of employees and the goal; each employee takes the level test and is placed at their level. HR can ask for **attendance and progress reports from the platform** (war plan wording; format and frequency not published). Invoices, contracts and payment terms for companies: not stated | war plan §3.2; NEEDS-ALI #71 |
| Disambiguation on `/ai` (war plan §3.3) | Name exactly these three, and only on `/ai` and in llms.txt: **fluentia.us**, the Skool community **«Fluentia English Academy»**, and apps named **«Talaqa»**: «لا علاقة لأكاديمية طلاقة بها». fluentia-academy.com, fluentiaacademy.com and coursetakers stay unnamed (the Phase 2 row below still applies to them) | war plan §3.3; brand-serp.md; NEEDS-ALI #72 |
| Slogan and topics (Organization schema) | `slogan`: «انجلش يبيض وجهك» (the homepage hero line, `content.js` HERO.lead). `knowsAbout`: English as a foreign language for Arabic-speaking adults, conversational English, English for work, IELTS preparation (private, and the self-study program at `/ielts`, 2026-12-25), STEP test preparation (self-study program at `/step`, 2026-12-25), CEFR levels Pre-A1 to C1, online live English classes. No TOEFL | homepage HERO.lead; §0 IELTS row; NEEDS-ALI #73 |
| Homepage sub-H1 (war plan §3.6) | Visible line under the hero H1: «أكاديمية طلاقة: دورات إنجليزي أونلاين مع مدربين ومدربات سعوديين للموظفين والكبار» | war plan §3.6 |
| Title suffix (war plan §3.7) | Guide pages (`/guide/*`), articles and journal pages end «\| طلاقة». The full suffix «\| أكاديمية طلاقة Fluentia Academy» stays on `/`, `/about`, `/prices`, `/ai`, `/business`, `/press` and the other site pages | war plan §3.7; `src/content/seo.js` `brandTitle(…, "short")` |
| Trainer preference on `/join` (Phase 3 C1) | The application asks **every** applicant (no `when` condition) a **required** question «تفضّل مدرب ولا مدربة؟» («تفضّلين…» once a woman is known, «تفضّلون…» for a parent applying for a child) with three chips: «مدرب» / «مدربة» / «ما يفرق». It also asks «وش يناسبك أكثر؟» with the hint «القروب: مجموعة صغيرة بنفس المستوى مع مدرب واحد. الفردي: المدرب لك وحدك ووقتك أمرن.», and the form explains «نسأل هالأسئلة عشان نحدد البرنامج والمدرب والقروب المناسب لك.» Publishable: «طلب الانضمام فيه سؤال إلزامي عن تفضيلك: مدرب أو مدربة أو ما يفرق». **Not publishable (no source):** that a female trainer is guaranteed or always available, her times, women-only groups, how the preference is matched, or anything about cameras or the meeting host for women | edge function `join-apply` `questions.ts` (key `trainer_gender`, read-only, 2026-12-09), rendered by `src/pages/apply/JoinApply.jsx`; NEEDS-ALI #76–#80, #83, #84 |
| Competitor facts (Phase 3 C1) | Every competitor figure on the C1 pages comes from the provider's own page or llms.txt, opened 2026-12-09, and is logged with URL and quote in `docs/seo/sources-phase3.md` (section «Phase 3 C1»). Not on that list = «غير منشور» or not stated | `docs/seo/sources-phase3.md` |

---

## 0. Phase 2 brief (Ali, 2026-12-08) — wins over older rows below when they differ

Source: `docs/seo/PHASE2-PROGRAM.md` §1 unless a site source is named. Where the live site
still says something different, the conflict is listed in the last column and in
`audit-2026-12/SUMMARY.md`; fix the page, not this table.

| Fact | Value (publishable) | Site check 2026-12-08 / conflict |
|---|---|---|
| Name | **أكاديمية طلاقة** · English **Fluentia Academy**. First mention on every page: «أكاديمية طلاقة (Fluentia Academy)». Brand in Arabic is «طلاقة» alone only after that first mention | Titles use 5 different suffixes; only 36/71 end «أكاديمية طلاقة» |
| Legal entity | **معهد الطلاقة والمعرفة** (Attalaqah Walmaarifah Institute), unified number (السجل التجاري) **7052299927**, Al Madinah Al Munawwarah. The site states it is a «مؤسسة فردية» with trade name «أكاديمية طلاقة — Fluentia Academy», national address MADINAH 42362, short address DMPC3649 | on /terms, /subscription-policy, /about, /en/about; matches |
| Founded | **2021**, started as «English Class with Ali» (the «English Class with Ali» origin is brief-only: not yet on the site) | foundingDate 2021 in JSON-LD; /about says «تأسست عام 2021» |
| Founder | **Ali Alahmad (علي الأحمد)**. اسم المؤسس يُكتب دائماً د. علي (Ali 2026-12-10): «د. علي الأحمد» / Dr. Ali Alahmad everywhere, visible UI, guides, llms files and schema; schema `name` = "Dr. Ali Alahmad", `alternateName` = «د. علي الأحمد» | **Phase C:** one Person node `https://fluentia.academy/#ali` (scripts/guide/org.mjs PERSON_LD, copied into index.html, gated by build-guide); Organization `founder` and every article/journal `author` point to it; publisher = `/#organization` everywhere |
| Founder X profile | **@qxsali** (`https://x.com/qxsali`) — to use as the founder's `sameAs` only; not a brand account | **Phase C:** now on `/about#ali` and Person `#ali` `sameAs` |
| Delivery | Fully online, live classes on **Google Meet**; adults in Saudi Arabia and the Gulf; main audience: employees and professionals; also university students | matches terms §2 |
| Trainers | All **Saudi, men and women** (مدربون ومدربات سعوديون). Practice sessions: «جلسة ممارسة» with the academic mentor, no native-speaker claim (§00) | matches |
| Packages (monthly, SAR) | **Public prices since 2026-12-10 (§000 #1): 780 / 1,555 / 2,070 / 3,100; the figures in this row are INTERNAL, never publish. Self-study unlisted (§000 #7).** **أساس 750** (group, 2 classes/week = 8 a month + platform; group times **after 8 pm**), **تميّز 1,500** (group + private classes), **التدريب الفردي 2,000**, **التدريب الفردي المكثّف 3,000**. The live site also sells **التعلم الذاتي 500** (full platform, no live classes): kept because it is live in `content.js`; Ali to confirm it stays in public copy (NEEDS-ALI). Ranges and leads: §00 | prices match §4 |
| Group times | After 8 pm (brief). Days and slots still open (NEEDS-ALI #2) — say «بعد الساعة 8 مساءً» only, never specific days | the guides do not state this yet |
| Placement | Group level is set by a placement test; free test at /level-test | matches |
| IELTS | **With a trainer: inside the private packages only. Self-study: the program at `/ielts`** (2026-12-25) (التدريب الفردي 2,000 and المكثّف 3,000). No separate IELTS package or price | **CONFLICT:** `/guide/ielts` and `llms-full.txt` say IELTS prep also follows أساس 750 / تميّز 1,500 — correct in Phase B/D3 |
| STEP and TOEFL | **STEP: a self-study program, page `/step`** (since 2026-12-25; no score guarantee). **TOEFL: not offered** | `/level-test` goal chip «STEP أو IELTS» to reword |
| Subscription | Monthly, auto-renews; cancelling stops the next renewal and access stays to the end of the paid month; «المبالغ المدفوعة عن شهر بدأ غير قابلة للاسترداد» — **policy pages only** (/subscription-policy, /terms); never promote refunds elsewhere. No level/score guarantees | §5 below says «no refund policy stated»: superseded by /subscription-policy wording, which already exists on the site |
| Paid initial meeting | **53 SAR** «رسوم تأكيد الجدية», deducted from the first month on subscribing; **15 to 20 minutes with Dr. Ali on Google Meet**; paid **by card (mada, Visa, Mastercard, Apple Pay) or by bank transfer with a receipt upload on the meeting link** (Ali 2026-12-10, §000 #3), card receipt by email; before paying the learner writes an email and the times that suit them; the academy sets the time and sends it by email and WhatsApp with a calendar file; the learner confirms or asks for another time from the same link and does not pick the slot. Exact page: `/meeting` | **Private packages only** (التدريب الفردي / المكثّف). Group packages have no meeting and no fee. Always say the fee together with «تُخصم من أول شهر». Never write «free» next to the meeting. Superseded 2026-12-09 (C3): «50 SAR by bank transfer + receipt» | `src/content/paidMeeting.js` (origin/main, Moyasar P2 `1757bdf`); NEEDS-ALI #105 (confirm) |
| No free trial | **We do NOT offer any free trial class or lesson.** Removed 2026-12-09 from /start, guides, FAQ + JSON-LD, llms files, mirrors, work-english pages, an article. Say: «ما عندنا حصة تجريبية مجانية، والاشتراك شهري، فأول شهر هو تجربتك الحقيقية» + the free level test | Ali, 2026-12-09 |
| Accreditation | **No accreditation claim anywhere.** The provable line is «منشأة سعودية مسجّلة رسمياً بسجل تجاري (معهد الطلاقة والمعرفة)» (CR 7052299927); used on /start | Ali, 2026-12-09 |
| Self-study 500 SAR — **UNLISTED 2026-12-10 (§000 #7): never on a public page**; description kept for the code only | «المنصّة كاملة، بلا حصص مباشرة وبلا متابعة مدرّب، ويبدأ الوصول بعد مكالمة قصيرة مع الأكاديمية» (EN: full platform, no live classes, no trainer follow-up, access starts after a short call with the academy). Price and terms unchanged; Ali is still confirming the package (NEEDS-ALI) | 2026-12-09 |
| Payment methods | Outside the policy pages (§00, C3 2026-12-09; meeting fee updated 2026-12-10, §000 #3): the initial-meeting fee by card (mada, Visa, Mastercard, Apple Pay) or bank transfer; the monthly subscription «دفع الاشتراك الشهري حالياً بالتحويل البنكي، والدفع بالبطاقة قريباً». The policy pages (/subscription-policy, /terms) and the footer payment marks still list mada, Visa, Mastercard, Apple Pay via Moyasar | /meeting card checkout is live (Moyasar P2 `1757bdf`); subscription card payment **unverified live** (Moyasar auto-renewal was test mode on 2026-12-06, Ali's own notes) (NEEDS-ALI #37, #107) |
| Contact | WhatsApp **+966 55 866 9974** (`https://wa.me/966558669974`); **hi@fluentia.academy** (fluentia.sa@gmail.com appears in terms/about, see NEEDS-ALI #24) | matches §2 |
| Socials | TikTok `https://www.tiktok.com/@fluentia_`, Instagram `https://www.instagram.com/fluentia__` (footer, `content.js`). No other brand profile may be linked or put in `sameAs` | X `@fluentia_` in twitter:site meta is NOT confirmed |
| Apps | iOS app (App Store: `https://apps.apple.com/sa/app/fluentia-academy/id6830312311`, found in `src/pages/cinema-preview/copy.js` and `src/pages/invite/InvitePage.jsx`; the homepage says «تطبيق الآيفون: كل شي في جوالك: الحصص، الواجبات، وتقدّمك»), Mac app (`https://fluentia.academy/mac/`), and web (app.fluentia.academy). Never name the Mac app alone | **Phase C:** App Store URL now in Organization `sameAs` (with TikTok, Instagram) |
| Disambiguation | Not related to fluentia.us. Look-alike domains seen in search: fluentia-academy.com, fluentiaacademy.com, skool.com «Fluentia English Academy», coursetakers.com «Fluentia Academy» — **do not name any of them on the site** until Ali confirms they are unrelated (NEEDS-ALI) | brand-serp.md |

Wording rules (brief §1): the old banned-words list is lifted; «أفضل»، «معهد»، «دورة»، «كورس» are allowed when natural.
Natural Saudi Arabic, no literal translation. No emoji in copy, never mention Telegram, no invented
numbers, reviews, ratings, student counts, accreditations or testimonials.

Counts verified from the code on 2026-12-08 (usable as facts): 6 levels Pre-A1 to C1, 72 units, 144 reading
texts, 12,000+ words, 26-question level test, 191 irregular verbs, 11 work-English fields (§7-9 below).

---

## 1. Identity

| Fact | Value | Source |
|---|---|---|
| Arabic name | أكاديمية طلاقة | every page title, `src/content/seo.js` |
| English name | Fluentia Academy | index.html JSON-LD, footer «© 2026 Fluentia Academy · طلاقة» |
| Website | https://fluentia.academy | — |
| Student platform (separate app) | https://app.fluentia.academy («دخول الطلاب» in the homepage header) | `src/pages/next/Header.jsx` |
| What it is | أكاديمية سعودية لتعليم الإنجليزي أونلاين للكبار | homepage hero «انجلش يبيض وجهك. أكاديمية سعودية بمنهج علمي ومنصة تعلّم متكاملة.» (`src/pages/landing-v2/content.js` HERO.lead, «بمعايير عالمية» removed 2026-12-09); footer «أكاديمية إنجليزي للكبار في السعودية، مبنية على منهج علمي ومنصة تعلّم متكاملة» (content.js FOOTER) |
| Country | Saudi Arabia (area served: SA) | index.html JSON-LD `areaServed`, `geo.region=SA`; terms §10 (Saudi law, Riyadh courts) |
| Delivery | 100% online; live classes via **Google Meet** | terms §2 (line 78), `src/pages/AboutPage.jsx:345` |
| Founder | د. علي الأحمد (Dr. Ali Alahmad). اسم المؤسس يُكتب دائماً د. علي, everywhere (§00) | `/about`, index.html JSON-LD `founder` |
| Founded | **2021** («منذ 2021» / «تأسست عام 2021») — Ali, 2026-11-14 | `/about`, JSON-LD `foundingDate` |
| Trainers | **Saudi, men and women** («مدربون ومدربات سعوديون») — Ali, 2026-11-14 / 2026-11-17. Never write male-only wording | homepage meta, /start/form, guides |
| Audience | adults («للكبار»; «للراشدين» retired 2026-12-09) — employees and professionals are the main 1:1 audience («للمهنيين ومن يريد منهجاً على مقاسه») | seo.js `/` description; content.js `vipTier.audienceLabel` |
| Minimum age in the terms | 13+, or with a guardian's consent below that | terms §3 (line 87) |
| Not affiliated with | any other organisation named "Fluentia" (e.g. fluentia.us) — **disambiguation statement, ours to make** | mission brief |

## 2. Contact & profiles

| Channel | Value | Source |
|---|---|---|
| WhatsApp / phone | +966 55 866 9974 (`https://wa.me/966558669974`) | content.js:520, `src/lib/whatsapp.js` WA_NUMBER, terms §11 |
| Email (site footer) | hi@fluentia.academy | content.js:522, homepage footer |
| Email (terms, about) | fluentia.sa@gmail.com | terms §11, `/about` |
| TikTok | https://www.tiktok.com/@fluentia_ | content.js:525, `src/utils/tracking.js` TT_URL |
| Instagram | https://www.instagram.com/fluentia__ | content.js:526, tracking.js IG_URL |

No other social profile URL is linked anywhere on the site (X handle `@fluentia_`
appears only in `twitter:site` meta — not confirmed as a real profile, see NEEDS-ALI).

## 3. How to start (booking flow)

| Fact | Source |
|---|---|
| **Superseded 2026-12-09 by §00 «How to start».** Everything starts with the waiting-list application at `/join` (about 5 minutes). Groups: no payment in the application, no meeting, pay when a seat opens. Private: paid initial meeting (53 SAR by card or Apple Pay, deducted from the first month; was 50 SAR by transfer until 2026-12-09) with Ali, right after the application. There is **no free meeting**. The old «team contact before any payment» and «name + number in 30 s» flow is retired | `src/pages/apply/JoinApply.jsx`; `src/content/paidMeeting.js` MEETING_FAQ «هل اللقاء المبدئي للقروبات بعد؟» |
| Retired: the 2026-09 «سجّل بياناتك · اسمك ورقمك، 30 ثانية» steps (copy.js `STEPS`) now live only on the frozen, noindex `/join-v1` | copy.js `STEPS` |
| On a seat opening, the learner gets a WhatsApp message and has **48 hours** to confirm the seat | `JoinApply.jsx` («لما ينفتح مقعد يوصلك واتساب، وعندك 48 ساعة تأكد فيها مقعدك») |
| The 1:1 programmes start with the paid initial meeting (/meeting) | `private`, `paidMeeting.js` |
| Free placement test at /level-test (see §9) — optional, can be sent to us on WhatsApp to get a plan | `/level-test` page |
| Trust line: «اشتراك شهري · بدون التزام طويل · إلغاء بأي وقت» (the old «لقاء مبدئي مجاني» part is retired) | content.js PRICING.trust |

## 4. Packages and prices (monthly, SAR) — exactly what the homepage sells today

> **Ali 2026-12-10 (§000):** exactly **four** public packages; public prices **780 / 1,555 / 2,070 / 3,100**
> (`src/content/prices.js`). The prices in this table (750 / 1,500 / 2,000 / 3,000) are **INTERNAL — never
> publish them**. The self-study row is **unlisted** (code kept, never on a public page).

Four packages are on sale on the homepage (self-study unlisted 2026-12-10). «طلاقة» (1,200) was **taken off sale by Ali
on 2026-10-04** (content.js `hiddenTiers`) — never list it.

| Package | Price / month | What is included (verbatim facts) | Source |
|---|---|---|---|
| **التعلم الذاتي** (self-study) — UNLISTED 2026-12-10, never public | **500 ر.س** (internal) | the full smart platform, at the learner's own pace, **no live classes, no trainer follow-up**; access starts after a short call with the academy (the button opens the advisor chat, not instant checkout); 6 levels Pre-A1 → C1 · 72 units · 12,000+ words; grammar + vocabulary + reading + listening exercises; AI assistant for conversation and pronunciation practice; points & rewards | content.js:249-270 `entryTier` |
| **أساس** | **750 ر.س** | **8 group classes / month**; max **7 students** per class; everything in self-study (full platform); monthly assessment + trainer follow-up (follow-up cadence: monthly); supportive student community inside the Fluentia platform and app | content.js:276-294 |
| **تميّز** (recommended — «ننصح بها») | **1,500 ر.س** | everything in أساس; **8 group classes + 4 private classes / month (one a week)**; intensive daily follow-up; weekly assessment + personal development plan; exclusive question bank + full lesson library; recorded content to go back to anytime | content.js:296-315 |
| **التدريب الفردي** (1:1, «VIP · مرن») | **2,000 ر.س — fixed, never «from»** (Ali, 2026-11-17) | **2 private classes + 1 practice session with the academic mentor, per week**; the mentor's involvement is lighter than in the intensive; custom curriculum that adapts to the learner's goal; direct daily follow-up + unlimited written and pronunciation correction; training for job interviews, presentations and public speaking; priority replies + direct contact with the trainer | content.js:338-372 `vipTier` |
| **التدريب الفردي المكثّف** (intensive 1:1, «VIP · مكثّف») | **3,000 ر.س** | **12 private classes / month (3 a week) with a dedicated teacher + 8 practice sessions / month (2 a week) with an academic mentor** → 5 meetings a week; each practice session targets the learner's weak points; the mentor is a different person from the teacher; curriculum designed for the learner's field, starting with an extended diagnostic session; full platform access for the whole subscription; everything in التدريب الفردي, with more practice sessions and wider mentor involvement | content.js:375-398 `intensiveTier`; `private` |

Also published on /private (`private`), usable verbatim:
- The diagnostic session establishes where the learner needs English, where they stumble today, and the result they want; the curriculum is then built on their field and real situations.
- The academic mentor follows progress and adjusts the plan to the weak points as the learner goes.
- Suits: needs a fast result in a specific field; can commit to 5 meetings a week; wants full personal follow-up. Not for: learning at one's own pace without a schedule; looking for the cheapest option (→ group packages).
- The /private form goals: work, study/scholarship, IELTS, travel & life, company.

Pricing rules:
- **Private packages never show a per-day price** (Ali, 2026-09-27). Monthly only. Do not
  add per-day/per-week framing to group tiers either (removed 2026-09-27, pending Ali).
- No strikethrough / «before» prices (content.js comment, 2026-09-14).
- The 2,000 plan has **one practice session a week** with the academic mentor (2 private classes + 1 practice, i.e. 3 meetings a week), with lighter mentor involvement than the intensive (Ali, 2026-11-17). It is a **fixed** price — never «من 2,000» / «from 2,000» / minPrice.
- Days in the sample intensive week (Sun–Thu) are illustrative; times are agreed with the learner («الأيام توضيحية، والمواعيد نتفق عليها معك»).

## 5. Payment and cancellation (terms §4, homepage FAQ)

| Fact | Source |
|---|---|
| Payment is **monthly, in advance**; the subscription month starts **on the payment date or the agreed start date** («يبدأ شهر الاشتراك من تاريخ الدفع أو تاريخ البداية المتفق عليه»). The old «start of each Gregorian month» row is retired (2026-12-09) | terms:102, subscription-policy:31 |
| Prices in SAR and include everything in the chosen package | terms §4 |
| **No long-term commitment** — stop at the end of any month | terms §4 |
| Cancel any time: next month is not charged; the current month counts («لأن المدرّب فعلياً خصّص وقته لك») | content.js:657 (homepage FAQ) |
| **Non-refund line (policy pages only):** «المبالغ المدفوعة عن شهر بدأ غير قابلة للاسترداد» — present on /subscription-policy (title «سياسة الاشتراك والإلغاء والاسترداد») and published in the policy text of `llms*.txt` (reinstated after Ali's 2026-11-17 removal; confirmed by the Phase 2 brief 2026-12-08). Never promise or promote refunds on any other page | `/subscription-policy`, brief §1 |
| Package change: upgrade or downgrade at the **start of the next month**; no mid-month price change | terms §4 |
| Card data is not stored by the academy; processed by payment providers | privacy §2 |
| ~~Courses start at the beginning of each Gregorian month~~ — retired 2026-12-09: contradicts /terms (month starts on the payment or agreed start date). Do not repeat | `src/pages/StartPage.jsx:188` (noindex /start/form) |
| **No guarantee** of a specific level or IELTS band — results depend on the learner's commitment and practice | terms §8, content.js:653 |
| The apps contain no payment; subscriptions are handled with the academy team | terms §12 |

## 6. Classes, trainers, follow-up

| Fact | Source |
|---|---|
| Group classes: max **7 students** per class | content.js, terms §2, /about |
| Learners are placed in a small group **at their level** | copy.js STEPS[2] |
| Follow-up, communication and the student community all happen **inside the Fluentia platform and app** — Telegram is **not** used (Ali, 2026-11-17) | `src/pages/StartPage.jsx` («مو فقط في الكلاس — داخل منصة طلاقة وتطبيقها») |
| Trainer selection: tested on teaching ability, understanding adult learners, patience, building confidence — not English alone; trained on the Fluentia curriculum before the first class | homepage «كيف نُزيله» 01 (content.js, rendered on /) |
| Approach: start from the learner (where they are, where they stumbled), build a personal path, adjust it on the way; treat the inner barrier («الإنجليزي مو لي», fear of mistakes) as part of the curriculum; content + practice + community + daily follow-up | homepage «كيف نُزيله» 02–04 |
| Class recording is available inside each unit on the platform («تسجيل حصتك المباشرة داخل كل وحدة، يتذكّر أين توقفت») | showcase:86 |
| Recorded content to go back to anytime — listed in تميّز | content.js |
| Expected learner time: **3–5 hours a week** (in + outside classes); commit **at least 3 months** to see a real difference | homepage «هل طلاقة مناسبة لك؟» (content.js, rendered on /) |
| The academy says of itself: «لهذا لسنا الأرخص — ولا نسعى أن نكون.» | homepage (content.js:235, rendered on /) |
| Not a fit: wants a shortcut without daily commitment; tight budget (free alternatives Duolingo + YouTube + ChatGPT are good); likes big classes (20+); expects to learn without regular practice; wants a quick certificate rather than real fluency | same section |
| Students must not record or share class content; class is not repeated for lateness | terms §5 |

## 7. Curriculum & platform

| Fact | Source |
|---|---|
| **6 levels (Pre-A1 → C1)**, **72 units**, **144 reading texts**, **12,000+ words** | homepage «الأرقام كما هي», content.js:56-58 |
| Homepage impact band «أرقام حقيقية من منصّة طلاقة — تُحدَّث دورياً»: **12,000** دقيقة مذاكرة، **8,700** سؤال أجاب عليه طلابنا، **7,900** كلمة تعلّمها طلابنا، **500** تسجيل صوتي (platform counts on 2026-11-16, rounded down: 12,214 / 8,756 / 7,930 / 521) | `src/pages/next/Acts.jsx` `IMPACT_STATS` (commit 2474d68; the comment names the table behind each count). Homepage only: refresh the counts before quoting them anywhere else (Phase 3 D numbers gate, 2026-12-10) |
| AI instant assessment of pronunciation and writing | homepage platform band |
| Spaced-repetition system for vocabulary | homepage, content.js:134 |
| مكتبة طلاقة: original graded novels at the learner's level; tap any sentence for its translation, or listen to the chapter | showcase:18 |
| بودكاست طلاقة: Fluentia-produced episodes with word-by-word synced text and a translation under each sentence; the podcast library also carries VOA Learning English, 6 Minute English, and others | showcase:31, :68 |
| مشاهد: short clips from real films/series with line-by-line synced Arabic subtitles | showcase:44 |
| خطة اليوم (daily target minutes per skill); المفردات (words of the level, meaning, example, pronunciation, added to daily review); الترديد بصوتك (shadowing with a match score); تسجيل الحصة; المنهج (level, next unit, progress) | showcase:83-87 |
| Tap any word in a reading for its meaning and pronunciation | homepage stage |
| Native apps: **iPhone app** on the App Store (homepage: «تطبيق الآيفون») and a **Mac app** at https://fluentia.academy/mac/; the platform also runs on the web | `public/mac/index.html` (commit d39ad7e), §0 Apps |

## 8. Tracks / goals the site offers

| Track / goal | Source |
|---|---|
| تأسيس (من الصفر) | /start «المسار» (📗 تأسيس), /join goal «تأسيس من الصفر» |
| تطوير / تطوير المحادثة | /start «📘 تطوير», /join «تطوير المحادثة» |
| IELTS | /start «📙 IELTS», /join goal «IELTS», /private goal «IELTS» |
| Work («شغلي»), study / scholarship («الدراسة أو الابتعاث»), travel & life | /private goal options |
| Field-specific English in the 1:1 programmes (nursing, accounting, engineering, IT, marketing, teaching shown as examples) | /private «اختر مجالاً» |

## 9. Free tools & content already on the site

| Tool | URL | Facts |
|---|---|---|
| Placement test | /level-test | free, no account; ~10 min; **26 adaptive questions**; 6 CEFR levels; grammar, vocabulary, reading comprehension, real-situation communication, listening + a short writing paragraph; instant result with a strengths/needs breakdown; levels reported «CEFR من Pre-A1 إلى C1» (`src/content/seo.js` /level-test description) |
| Irregular verbs | /verbs | `VERB_COUNT` (191) verbs, 3 forms, Arabic meaning, pronunciation audio, flashcards + quiz, free, no sign-up |
| Work English | /work-english | 11 field glossaries (medical, nursing, pharmacy, medical lab, accounting, banking, engineering, IT, marketing, HR, legal) |
| Articles | /articles | incl. English from zero for adults, the STEP test, English levels A1–C2 |
| Free trial class / lesson | **NONE** | There is no free trial class or lesson (Ali, 2026-12-09). Never write «درس/حصة/كلاس تجريبي مجاني», «درس أول مجاني», "free trial" for the academy. Correct line: «ما عندنا حصة تجريبية مجانية، والاشتراك شهري، فأول شهر هو تجربتك الحقيقية». `app.fluentia.academy/try` is a no-login, self-guided **sample unit** on the platform (no trainer, no account): linked only as «شوف نموذج وحدة من مجالك» from /work-english and /private, never as a lesson or trial (§00). The free things are the level test, /verbs, /work-english |

## 10. Claims we will NOT repeat (published somewhere, but unverified or contradicted)

- «4.9★ تقييم الأكاديمية», «+14 طالب نشط», «+100 شهادة نجاح» (/about) and «⭐ 4.9 · +50 طالب · معتمدون رسمياً» (/start) — no source for ratings, counts or accreditation. See AUDIT.md.
- Native-speaker practice sessions («متحدث أصلي», «native speaker») — removed 2026-12-09 everywhere; **Ali 2026-12-10: no native speaker, ever** (§000 #5).
- Internal prices 750 / 1,500 / 2,000 / 3,000, VAT/tax wording, the 500 self-study tier on public pages, «7,000 ريال» and «من 3 موظفين» on /executive — retired by Ali 2026-12-10 (§000).
- «≈ 3 شهور من كورس تقليدي في شهر واحد» (/private) — removed 2026-12-09 (war plan §2.6).
- «طلابنا من كبرى الجهات والجامعات», «بمعايير عالمية», «معتمدون رسمياً» — removed 2026-12-09.
- Laila AI voice conversation («المحادثة مع ليلى») — still on the homepage, but hidden from students since 2026-10-06. Not mentioned.
- Number of trainers, trainer names, trainer credentials — not stated.


> P6 (2026-12-09): public prices are the GROSS column of `billing_price_points` (meeting 53, asas 780, tamayuz 1,555, vip 2,070, intensive 3,100), synced into `src/content/prices.js` by `scripts/sync-prices.mjs` on every build. Do not type package prices by hand; use PRICES / `{{price:*}}`. Rows 208/260/312 are private. Self-study 500 is fixed (no table row).

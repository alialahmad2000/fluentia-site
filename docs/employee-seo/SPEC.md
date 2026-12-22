# FLUENTIA — Employee SEO + GEO push (titles that match real searches, CV/interview/meetings upgrades, English corporate page)

**Model:** Opus · **Effort:** high
**Repo:** `alialahmad2000/fluentia-site` (Cloudflare Pages project `fluentia-site`). Create a fresh worktree from `origin/main` (e.g. `~/worktrees/employee-seo`), work there, rebase on `origin/main` before every push. Another Claude Code session may be pushing to the same repo at the same time, so always rebase right before pushing and resolve conflicts without dropping anyone else's changes.

Work autonomously from start to finish. Do not ask questions; when something is unclear, take the safer option and list it under "Questions for Ali" in the report.

---

## Why (data from Google Search Console, last 28 days, pulled 22 Dec 2026)

Employee queries already show our pages, but at position 8–20 and with ~0 clicks, mostly because titles don't use the words people type:

| Query (as typed) | Impr. | Pos. | Page that should win |
|---|---|---|---|
| سيرة ذاتية بالانجليزي قصيرة | 79 | 7.5 | CV article |
| سيرة ذاتية بالانجليزي / السيرة الذاتية بالانجليزي | 41 + 42 | 9.0 | CV article |
| المهارات في السيرة الذاتية بالانجليزي | 14 | 8.7 | CV article |
| تدريب لغة انجليزية للموظفين | 73 | 15.0 | /business |
| الانجليزية للاجتماعات / الإنجليزية للاجتماعات المهنية | 66 + 13 | 18.9 / 25.8 | /guide/english-meetings-calls |
| كتابة ايميلات العمل بالانجليزي | 60 | 15.3 | /guide/english-work-emails |
| معهد لتدريب موظفي الشركات على الإنجليزية | 39 | 15.0 | /business |
| مقابلة عمل بالانجليزي مع الإجابة / أسئلة مقابلة عمل بالانجليزي مع الإجابة / مقابلة عمل بالانجليزي | 18 + 16 + 18 | 7–9 | /guide/english-for-job-interviews |
| مقابلة عمل بالانجليزي ترجمة / مترجمة | 4 + 3 | ~9 | /guide/english-for-job-interviews |
| محضر اجتماع بالانجليزي | 3 | 4.3 | /guide/english-meetings-calls |

Google autocomplete (gl=sa) also shows strong demand for: «محادثة مقابلة عمل بالانجليزي بين شخصين», «أسئلة مقابلة عمل بالانجليزي مع الإجابة», «سيرة ذاتية بالانجليزي جاهزة»، «ايميل للمدير بالانجليزي».

**GEO check (22 Dec):**
- Google AI Overview already names Fluentia first for «أفضل معهد انجليزي اونلاين للموظفين في السعودية».
- ChatGPT (logged-out) does not mention Fluentia for corporate training. It lists British Council, Berlitz, Wall Street English, Amideast and International House.
- In English, Google results for "online corporate English training Saudi Arabia" show only big brands, and Fluentia has **no English corporate page**.

---

## Global rules (apply to every change)

- Arabic-first RTL. Follow the existing page patterns, components, schema helpers, breadcrumb and sitemap code. Don't invent a new design.
- **Facts only.** Every claim about Fluentia must already be stated on the live `/business`, `/prices` or `/private` pages, or in `FLUENTIA-SOURCE-OF-TRUTH.md` if it is in the repo. If it isn't stated there, leave it out and put it under "Questions for Ali".
- **Prices** — only these:
  - Fluentia packages: أساس 780 / تميّز 1,555 / فردي 2,070 (IELTS included) / مكثّف 3,100 SAR per month.
  - Initial meeting: 53 SAR, for فردي/مكثّف only.
  - Never write 208, 260, 312 or 500.
  - No volume discounts. Mirror the existing /business wording about companies exactly.
  - The STEP course has no public price.
  - TOEFL is not offered.
- **Forbidden:**
  - «معتمد» about Fluentia;
  - guarantees or promised results;
  - free trial or free meeting;
  - Telegram;
  - «شامل الرسوم»;
  - any WhatsApp link (`wa.me`, `api.whatsapp`). The sign-up path is `/register`; the phone appears only as `tel:`.
- Fluentia is **not VAT-registered**. Never mention VAT, «فاتورة ضريبية», a tax number or tax invoices anywhere. Companies can get a quotation from Fluentia («عرض سعر»); that's fine to say.
- The initial meeting's 53 SAR **is deducted from the first month** when the person subscribes. Keep the existing wording that says so; don't change it.
- Trainers are Saudi (male and female). Mentors are «مرشدون أكاديميون».
- Never mention Ali by name, never describe anyone as founder, no `Person` schema.
- Never mention any review by «سعيد محمد».
- Interview answers, CV samples and email samples must be generic and realistic. They must not show fake people as real Fluentia students or claim real outcomes.
- **Do NOT change:**
  - prices or package contents;
  - `/register` and its tracking, except the two fixes in Part F;
  - the GA4 event names and parameters (Part F only changes *when* two of them fire);
  - `/api/register-fallback` itself (Part F only calls it);
  - the score tools under `/tools`;
  - any page not listed below (except adding internal links where Part E says so).

---

## Part A — Interview page: `/guide/english-for-job-interviews`

1. **Title:** `أسئلة مقابلة عمل بالانجليزي مع الإجابة (مترجمة) | أكاديمية طلاقة`. Keep it under ~60 characters before the brand if possible. If it's too long, drop "(مترجمة)" from the title but keep it in the H1.
2. **H1:** `أسئلة مقابلة عمل بالانجليزي مع الإجابة: 15 سؤالاً مترجمة وطريقة STAR`.
3. **Meta description:** say the page has the questions in English with ready answers and an Arabic translation, plus a full sample interview conversation.
4. **Direct-answer sentence** above the fold (first paragraph): what the most common English interview questions are, and that each one below has an English answer and an Arabic translation.
5. **Add a section** `محادثة مقابلة عمل بالانجليزي بين شخصين (مترجمة)`. Write a realistic 14–18-line interview dialogue (Interviewer / Candidate) for a generic office job in Saudi Arabia, each line with its Arabic translation. Add an `id` anchor and include it in the page's table of contents.
6. Add 2–3 FAQ entries for the typed variants: «كيف أجهز لمقابلة عمل بالانجليزي؟», «هل أقدر أجاوب بجمل بسيطة؟», «وش أقول إذا ما فهمت السؤال؟». Each entry gets an English phrase plus its translation. Use the existing FAQ component and its `FAQPage` schema.
7. Keep every existing question/answer. Don't drop content.

## Part B — CV article: `/articles/سيرة-ذاتية-بالانجليزي`

1. **Title:** `سيرة ذاتية بالانجليزي جاهزة وقصيرة: نماذج مترجمة | أكاديمية طلاقة`.
2. **H1:** `سيرة ذاتية بالانجليزي جاهزة: نماذج قصيرة مترجمة للوظائف`.
3. **Direct-answer sentence** above the fold: what a short English CV contains (sections in order) and that ready samples follow.
4. **Add section** `نماذج سيرة ذاتية بالانجليزي قصيرة (جاهزة للنسخ)`, with 3 short one-page samples:
   - a fresh graduate;
   - an admin/accounting employee;
   - an engineer.

   Each sample is in English, with a short Arabic note on what to change. Use clearly fictional placeholder names like "[Your Name]". Never use a real person.
5. **Add section** `المهارات في السيرة الذاتية بالانجليزي`: soft and technical skills with Arabic meanings.
6. **Add section** `كيف تكتب الخبرات العملية بالانجليزي`: action verbs and 4 before/after bullet examples.
7. Add a **copy button** on each sample if the site already has a copy component (the `/emails` pages use one; reuse it). If no such component exists, skip the button.
8. Add 3 FAQ entries using the existing schema pattern:
   - «كم صفحة السيرة الذاتية؟»
   - «هل أكتب صورتي؟»
   - «هل أترجم سيرتي العربية حرفياً؟»

## Part C — Meetings and emails

### `/guide/english-meetings-calls`

1. **Title:** `الإنجليزية للاجتماعات والمكالمات: عبارات جاهزة | أكاديمية طلاقة`.
2. **H1:** `الإنجليزية للاجتماعات المهنية والمكالمات: من الافتتاح إلى توزيع المهام`.
3. **Add section** `محضر اجتماع بالانجليزي: نموذج جاهز` with a short minutes template:
   - Meeting title, Date, Attendees, Agenda, Discussion, Decisions, Action items (Owner / Due date), Next meeting.
   - Include a filled example and an Arabic label for each part.
   - Give it an anchor and add it to the table of contents.

### `/guide/english-work-emails`

1. **Title:** `كتابة ايميلات العمل بالانجليزي: 6 نماذج جاهزة وقصيرة | أكاديمية طلاقة`.
2. Add a clear callout near the top linking to the `/emails` library: «<N> نموذج جاهز للنسخ», where N is the real count of `/emails/*` pages after Part C (16 live today + the new one = 17).
3. Do not change `/emails` titles. This page targets "كتابة", the library targets "نماذج جاهزة".

### New email page: `/emails/email-to-manager`

- **Title:** `ايميل للمدير بالانجليزي: نماذج جاهزة مترجمة | أكاديمية طلاقة`.
- Build it exactly like the existing `/emails/*` pages: same component, translation, copy button, schema, breadcrumb, and listing on `/emails`.
- Content: 4 short variants (request approval, send an update, ask for a meeting, follow up on a pending request). Each variant has a Subject line, an English body and an Arabic translation.
- Add it to the `/emails` index and the sitemap.

## Part D — `/business` GEO fixes + new English corporate page

1. **Fix a misleading sentence on `/business`** (and anywhere else it appears, e.g. the homepage logo strip). The current text reads «بعض طلابنا يعملون أو يدرسون في هذه الجهات، وهذا ما يعني شراكة أو اعتماد منها.» In formal Arabic this can read as *"which means partnership or accreditation"*. Replace it with: «بعض طلابنا يعملون أو يدرسون في هذه الجهات، ولا يعني ذلك وجود شراكة أو اعتماد منها.» Grep the whole repo for «ما يعني شراكة» and fix every occurrence.
2. **On `/business` only**, add one FAQ entry using the existing FAQ component and schema: «كيف نقارن بين جهات تدريب الموظفين على الإنجليزي؟». The answer is a neutral checklist:
   - CEFR placement test per employee;
   - grouping by level;
   - number of live sessions per week;
   - HR attendance/progress reports;
   - a before/after test;
   - monthly flexibility.

   Then add one sentence on where Fluentia stands on each point, **using only facts already on the page**. Don't name or criticize competitors.
3. **New page `/en/business`.** It's the English version of `/business` for HR/L&D readers and for Bing/ChatGPT.
   - **Title:** `Online Corporate English Training for Employees in Saudi Arabia | Fluentia Academy`.
   - **H1:** `Online English Training for Employees and Companies in Saudi Arabia`.
   - Follow the layout and components of the existing `/en/about` or `/en/careers` pages (LTR, English nav as those pages do).
   - **Content:** a faithful English rendering of `/business` and nothing more:
     - live sessions on Google Meet;
     - Saudi male and female trainers who explain in Arabic;
     - groups of up to 7 or 1:1;
     - group sessions after 8 pm;
     - monthly subscription per employee with no long commitment;
     - CEFR placement test before and after (Pre-A1 to C1), with no promised result;
     - attendance and progress reports HR can request;
     - a 6-level, 72-unit curriculum;
     - field vocabulary in 11 areas, linking to `/work-english`;
     - a Fluentia certificate on level completion that is not a government certificate;
     - prices per employee per month as published, plus the same company wording as the Arabic page;
     - IELTS prep only inside the فردي/مكثّف packages;
     - the STEP course separate, with no public price.
   - Include the same "example report" table, labelled as an illustrative example with fictional data.
   - **CTA:** `/register` (button text "Register your company's interest"). The phone appears only as `tel:`. No WhatsApp.
   - **FAQ** (6–8 entries, English, `FAQPage` schema). Include: "How do you measure employees' progress?", "What do HR teams receive?", "How much does it cost per employee?", "Can employees train after working hours?", "Is Fluentia's certificate government-accredited?" (answer: no, it's issued by Fluentia).
   - **Schema:** reuse the site's existing Organization/EducationalOrganization and Service/Offer patterns from `/business`, with English names. No `Person`.
   - Add `hreflang` pairs between `/business` (ar) and `/en/business` (en), with x-default → `/business`. Follow how `/about` ↔ `/en/about` does it. If those pages have no hreflang, add it only to this pair.
   - Add to the sitemap. Link to it from `/en/about` and from the language switcher if one exists.

## Part E — Employee internal-link block

Add (or reuse, if one already exists) a small «إنجليزي العمل» related-links block. It links to:

- `/business`
- `/guide/english-for-employees`
- `/work-english`
- `/emails`
- `/guide/english-work-emails`
- `/guide/english-for-job-interviews`
- `/guide/self-introduction-interview`
- the CV article
- `/guide/english-meetings-calls`
- `/guide/workplace-english-phrases`

Place it at the end of each of those pages (excluding self-links). Keep it compact and use the site's existing related-links styling.

## Part F — Fix two tracking bugs (found by the SEO-bundle run, 21 Dec; see `docs/seo-bundle/REPORT.md` on `main` if present)

1. **Register source label.** The `/register` form (and the in-page «سجّل اهتمامك» form) labels a lead's source as `google_ads` when the visitor has no UTM/gclid/referrer. That inflates Google Ads numbers.
   - Fix: derive the source in this order:
     1. `utm_source` (plus `utm_medium` / `utm_campaign`);
     2. `gclid` or `gbraid` / `wbraid` → `google_ads`;
     3. referrer host (`google.*` → `google_organic`, `bing.*` → `bing_organic`, `chatgpt.com` / `chat.openai.com` → `chatgpt`, `perplexity.ai` → `perplexity`, `gemini.google.com` → `gemini`, `tiktok.com` → `tiktok`, `instagram.com` → `instagram`, `x.com` / `t.co` → `x`, `snapchat.com` → `snapchat`, `youtube.com` → `youtube`, `linkedin.com` → `linkedin`, any other host → `referral:<host>`);
     4. otherwise `direct`.
   - Persist the first-touch source in `sessionStorage`/`localStorage`, wrapped in try/catch, so a visitor who lands on a guide and registers later keeps the original source. Keep the existing field names in the `leads` insert, don't change the table schema, and keep the GA4 events exactly as they are.
2. **Level test lead on failed save.** The level test counts a lead (GA4 `level_test_contact_submitted` / `generate_lead`) even when the server save fails.
   - Fire those events only after the insert succeeds.
   - On failure, use the same outage fallback `/register` uses (`/api/register-fallback`) and fire the events only if that fallback returns 200.
   - Show the same thank-you or the same error message the register form uses.
3. Test both paths locally: a normal save, and the save failing (mock the Supabase call to throw). Confirm the events fire once on success and never on a full failure.

## Part G — Ship + verify

1. **Build locally. Verify each changed or new page:**
   - title and H1 are as specified;
   - the page has exactly one H1;
   - schema is valid JSON-LD;
   - anchors work;
   - there are no `wa.me` links;
   - mobile width 390px shows the direct-answer sentence without scrolling.
2. **Commit and push:**
   - One commit per part (A–F), with clear messages.
   - `git fetch origin && git rebase origin/main` before every push, then `git push origin HEAD:main`.
3. **Wait for the Cloudflare Pages deploy.** Then confirm on the live site with `curl` that every changed or new URL returns 200 with the new `<title>`.
4. **Ping IndexNow once** with all changed and new URLs, using the same key and endpoint the repo already uses (check `scripts/` and earlier IndexNow usage).
5. **Write `docs/employee-seo/REPORT.md`**, then print a short Arabic summary in the terminal. The report contains:
   - every URL changed, old → new title;
   - new pages;
   - commits;
   - IndexNow status;
   - "Questions for Ali", only if something truly couldn't be decided.

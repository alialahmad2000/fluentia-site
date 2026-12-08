# FLUENTIA — SEO + GEO DEEP PROGRAM (Phase 2)

You are working on **fluentia.academy** (repo `alialahmad2000/fluentia-site`, React + Vite, hosted on **Cloudflare Pages**, auto-deploys on push to `main`). Never run a local `vite build` as a deploy step; push to `main` deploys.

Run this prompt **end to end without stopping to ask Ali anything**. Make sensible decisions, log them in the final report. Anything that needs a fact only Ali can confirm goes into `docs/seo/NEEDS-ALI.md` — never invent it.

---

## 0. CONTEXT — WHAT ALREADY EXISTS (do not rebuild)

Phase 1 (Oct 2026) already shipped:
- `robots.txt` (single group, AI bots allowed, points to llms.txt / llms-full.txt / sitemap)
- `sitemap.xml` with ~71 URLs
- `llms.txt` + `llms-full.txt`
- «دليل طلاقة» hub: `/guide/*` (~22 pages incl. pricing, faq, ielts, step, cefr-levels, is-fluentia-legit, how-to-choose…)
- `/work-english` + 11 profession pages, `/articles/*` (8 SEO articles), `/journal/*` (6 editorial pieces, «معرض» design), `/verbs`, `/level-test`, `/en/about`, legal pages
- AI-referral source tracking in WhatsApp builders

**Phase 2 goal:** go from "technically crawlable" to **ranked on Google + recommended by ChatGPT / Gemini / Perplexity / Google AI Overviews** for Saudi Arabic queries about learning English online, English for work, private English training, IELTS.

### Problems found in a live check (8 Dec 2026)
1. **Brand entity is weak.** A web search for «أكاديمية طلاقة انجليزي» does not return fluentia.academy at all. «طلاقة» is a generic Arabic word (fluency), so the brand collides with generic content. This is priority #1.
2. Generic queries («أكاديمية انجليزي اونلاين السعودية», «دورة انجليزي اونلاين للموظفين») are owned by Preply tutor pages, Berlitz, EF, and Arabic "best courses 2026" list articles (e.g. persmind.com). Fluentia appears nowhere.
3. Likely **keyword cannibalization**: `/articles/اختبار-ستيب` vs `/guide/step`, `/articles/مستويات-اللغة-الانجليزية` vs `/guide/cefr-levels`, `/articles/اسئلة-مقابلة-عمل-بالانجليزي` vs `/guide/english-for-job-interviews`, `/articles/جمل-انجليزية-للعمل` vs `/guide/workplace-english-phrases`, `/articles/تعلم-الانجليزية-من-الصفر` vs `/guide/english-from-zero`.
4. Homepage JSON-LD was not detected by an external fetch (verify).
5. `llms.txt` has no founding year (Fluentia was founded **2021**), no hreflang anywhere, and the site's facts need re-sync with current pricing.
6. STEP pages exist, but **Fluentia does not currently offer STEP prep** (nor TOEFL). IELTS is offered **only inside private packages**.

---

## 1. SOURCE OF TRUTH — FACTS (use only these; anything else → NEEDS-ALI)

Update `docs/seo/FACTS.md` (create if missing) with exactly this, and make every page, schema block, llms file read from it:

- Name: **أكاديمية طلاقة** — English: **Fluentia Academy**. Always write both together the first time on a page: «أكاديمية طلاقة (Fluentia Academy)».
- Legal entity: معهد الطلاقة والمعرفة (Attalaqah Walmaarifah Institute), unified number 7052299927, Al Madinah Al Munawwarah.
- Founded: **2021** (started as "English Class with Ali"). Founder: **Ali Alahmad (علي الأحمد)**.
- Fully online, live classes (Google Meet), for adults in Saudi Arabia/Gulf; main audience: employees and professionals; also university students.
- All trainers are **Saudi** (men and women).
- Packages (monthly, SAR): **أساس 750** (group, 2 classes/week + platform, group times after 8 pm), **تميّز 1,500** (group + private classes), **فردي 2,000**, **فردي مكثّف 3,000**. If the site currently also shows a 500 SAR self-study package, keep it only if it is live in the codebase/pricing page and log it in NEEDS-ALI to confirm.
- Group level set by a placement test. Free level test on the site.
- IELTS: private packages only. STEP and TOEFL prep: **not offered** currently.
- Monthly subscription, auto-renews, cancel stops next renewal; «المبالغ المدفوعة عن شهر بدأ غير قابلة للاسترداد» (only in policy pages — do not promote refunds anywhere else). No level/score guarantees.
- Paid initial meeting with Ali: 50 SAR (`/meeting`) — confirm the current wording on `/meeting` and reuse it exactly.
- Payment: mada, Visa, Mastercard, Apple Pay via Moyasar.
- Contact: WhatsApp +966 55 866 9974, hi@fluentia.academy. Socials: read the exact handles from the current site footer.
- Apps: iOS app + Mac app + web.

**Wording rules:** the old banned-words list is lifted. Use whatever wording real Saudi searchers use («أفضل»، «معهد»، «دورة»، «كورس» are all allowed when natural). Arabic must sound like a normal Saudi speaking — no literal translation, no abstract metaphors. No emojis in copy. Never mention Telegram. No invented numbers, reviews, ratings, student counts, accreditations or testimonials.

---

## 2. PHASE A — DEEP BASELINE AUDIT (read-only, write results to `docs/seo/audit-2026-12/`)

Run everything with scripts you write in `scripts/seo/` (Node or Python). No paid APIs.

1. **Crawl** every URL in the sitemap plus every internal link found (BFS from `/`). For each URL record: status, redirect chain, `<title>`, meta description, canonical, robots meta, `h1` count/text, word count of **raw HTML text without JS** (fetch with `curl -A "GPTBot"`, `-A "Googlebot"`, `-A "PerplexityBot"`, `-A "ClaudeBot"`, `-A "OAI-SearchBot"`), JSON-LD types present + JSON parse validity, hreflang, OG image, internal links in/out, last-modified.
2. **Rendering gap:** flag every indexable page whose raw HTML has < 80% of the rendered text (render with Playwright and compare). Any page that depends on JS for its main content = P0.
3. **Cloudflare:** confirm AI bots get 200 (not challenge pages). Check for Bot Fight Mode / AI Crawl Control / managed robots.txt interference using the Cloudflare tools available to you (Cloudflare MCP or `wrangler`). If you can turn off AI blocking and turn on **Crawler Hints / IndexNow**, do it; otherwise add it to the manual list.
4. **Duplicates & cannibalization:** cluster pages by target query (title + h1 + first paragraph similarity). Output `cannibalization.md` with the winner page per cluster.
5. **Performance:** Lighthouse CLI (mobile) on `/`, `/join`, `/private`, `/guide`, `/guide/pricing`, one `/work-english/*`, one `/journal/*`, `/verbs`. Record LCP, CLS, INP-proxy, total JS, image weight.
6. **Search Console / Bing data:** if a Google Search Console or Bing Webmaster connection/credential exists in the repo env or connected tools, export the last 90 days of queries/pages. If not, skip silently and add setup steps to the manual list.
7. **Brand SERP test:** using whatever web-search capability you have, search these and record whether fluentia.academy appears and at what position: «أكاديمية طلاقة», «أكاديمية طلاقة انجليزي», «طلاقة اكاديمية», «Fluentia Academy», «fluentia.academy», «فلونتيا». Save to `brand-serp.md`.

Output `docs/seo/audit-2026-12/SUMMARY.md` with P0/P1/P2 issues. Then **immediately continue** to Phase B (no stop).

---

## 3. PHASE B — TECHNICAL FIXES (fix every P0/P1 from the audit, plus these)

1. **Prerender guarantee:** every indexable route must ship full Arabic text in static HTML. If any route is client-only, add it to the prerender pipeline already used for `/guide`. Verify after deploy with `curl -A GPTBot`.
2. **Hreflang:** `ar-SA` ↔ `en` pairs where an English counterpart exists (`/about` ↔ `/en/about`, `/careers` ↔ `/en/careers`), plus `x-default`. Self-referencing canonical on every page.
3. **Consolidate cannibalized pages:** for each cluster keep one winner (prefer `/guide/*` unless the `/articles/*` page has clearly better content — then merge its best content into the winner). 301 the losers via Cloudflare `_redirects`. Update internal links, sitemap, llms files.
4. **STEP / TOEFL honesty:** keep STEP pages informational (they bring traffic) but state clearly that Fluentia does not currently run STEP prep, and route the CTA to the general English / level test path. Never imply STEP/TOEFL courses exist.
5. **Sitemap:** real `lastmod` from git history (not build time), split into `sitemap-pages.xml`, `sitemap-guide.xml`, `sitemap-journal.xml` + index. Exclude noindex/preview routes. Add image entries for journal hero images.
6. **IndexNow:** add an IndexNow key file and a post-deploy script (`scripts/seo/indexnow.mjs`) that pings Bing/Yandex with changed URLs (diff of sitemap lastmod). Wire it into the deploy flow if possible (GitHub Action on push to `main`). ChatGPT search leans on Bing; this matters.
7. **Performance:** fix anything with LCP > 2.5s or CLS > 0.1 on the audited pages (image formats/sizes, `width/height`, font preload, defer non-critical JS, lazy-load below fold). Do not change designs.
8. **404 page** returns real 404 status with links to `/guide`, `/join`, `/level-test`.

---

## 4. PHASE C — ENTITY & BRAND (fixes the «طلاقة» collision — top priority)

1. **Consistent naming everywhere on-site:** title tags end with «| أكاديمية طلاقة Fluentia Academy»; first mention on every page «أكاديمية طلاقة (Fluentia Academy)». Logo `alt` = «شعار أكاديمية طلاقة Fluentia Academy».
2. **Organization / EducationalOrganization schema** (one canonical `@id` = `https://fluentia.academy/#organization`, referenced from every page): `name`, `alternateName` [«أكاديمية طلاقة», «Fluentia», «طلاقة أكاديمي», «Fluentia Academy Saudi»], `legalName`, `foundingDate: 2021`, `founder` → Person `@id` `#ali`, `url`, `logo`, `areaServed: SA` (+ GCC), `address` (Madinah), `contactPoint` (WhatsApp), `sameAs` = every real profile (TikTok, Instagram, X, App Store app URL, LinkedIn if exists — read from the codebase/footer; never guess URLs), `identifier` with the unified number, `disambiguatingDescription`: online English academy in Saudi Arabia — not related to fluentia.us.
3. **Person schema for the founder** (`#ali`): Ali Alahmad, founder, `sameAs` X profile (@qxsali). Create `/about/ali` (or a strong founder section on `/about`) — factual: founded Fluentia in 2021, teaches classes himself, writes on X. Keep it factual; no invented credentials. This is the E-E-A-T author for `/journal` and `/guide` (set `author` to `#ali` on journal pieces, `publisher` to `#organization` everywhere).
4. **`/about` rewrite (and `/en/about`):** answer-first block «أكاديمية طلاقة (Fluentia Academy) أكاديمية سعودية أونلاين لتعليم الإنجليزي للموظفين والكبار، تأسست 2021، كل مدربيها سعوديين…» + timeline + how classes work + packages summary + legal entity + contact. This is the page AI tools should quote when asked "what is Fluentia".
5. **Brand FAQ page** `/guide/what-is-fluentia` (if `is-fluentia-legit` doesn't already cover it, merge into it): «وش هي أكاديمية طلاقة؟»، «هل أكاديمية طلاقة موثوقة؟»، «هل طلاقة سعودية؟»، «كم أسعار أكاديمية طلاقة؟»، «وش الفرق بين أكاديمية طلاقة و fluentia.us؟»، «وين مقر أكاديمية طلاقة؟» — each answer 40–60 words, quotable, with FAQPage schema.
6. **Wikidata prep:** generate `docs/seo/wikidata-item.json` (labels ar/en, description, instance of: online school / language school, country: Saudi Arabia, inception 2021, official website, founder, social IDs). Do not create it yourself — add to the manual list.

---

## 5. PHASE D — CONTENT THAT WINS GOOGLE + AI ANSWERS

### 5.1 Keyword research (free methods only)
Build `docs/seo/keywords.md` from: Google autocomplete (Arabic, `gl=sa`, `hl=ar`) for seed terms — «دورة انجليزي»، «كورس انجليزي»، «معهد انجليزي»، «تعلم انجليزي»، «انجليزي للموظفين»، «انجليزي للعمل»، «مدرس انجليزي خصوصي»، «ايلتس»، «محادثة انجليزي»، «انجليزي من الصفر»، «اختبار تحديد مستوى انجليزي» + alphabet/question expansions («كيف»، «وش»، «هل»، «افضل»، «سعر»، «اونلاين»، city names); People-Also-Ask scraping where accessible; Search Console queries if available. Group into clusters with intent (commercial / informational / brand). Map each cluster to an existing page or a new page.

### 5.2 New commercial pages (highest value — these are what convert)
Write each as a real, specific page (not thin, not doorway):
1. `/guide/best-online-english-academy-saudi` — «أفضل أكاديمية إنجليزي أونلاين في السعودية: كيف تختار» — honest criteria table, where Fluentia fits and where it doesn't (e.g. not for STEP), with the packages.
2. **Comparison pages** (very strong for AI "X vs Y" and "alternatives" queries), factual and fair, using only public info about others + our FACTS: `/guide/fluentia-vs-preply`, `/guide/fluentia-vs-berlitz`, `/guide/fluentia-vs-ef`, `/guide/academy-vs-private-tutor` (exists as apps-vs-tutor-vs-academy → extend), `/guide/fluentia-vs-passion` only if public info on passionsa.com allows a fair comparison (prices, format). No disparaging claims; cite their public pages; date-stamp («آخر تحديث»).
3. `/guide/english-course-prices-saudi` — «أسعار دورات الإنجليزي في السعودية 2026» — price ranges by type (apps, private tutors, centers, online academies) from public sources with citations, and Fluentia's exact prices. Competitors with published prices currently dominate AI answers; this page fixes that.
4. `/guide/english-for-employees` — commercial page targeting «دورة انجليزي للموظفين / انجليزي للعمل»; link to all `/work-english/*` pages.
5. `/guide/private-english-teacher-online` — «مدرس انجليزي خصوصي اونلاين سعودي» → فردي / مكثّف.
6. `/guide/ielts-private-training` — IELTS inside private packages only (state this clearly).
7. `/guide/english-conversation-course` — «كورس محادثة انجليزي اونلاين».
8. City intent: **one** page `/guide/online-english-riyadh-jeddah-dammam` answering «دورة انجليزي اونلاين بالرياض/جدة/الدمام/الخبر» — explains online fits any city, group times after 8 pm. Do NOT create one thin page per city.

### 5.3 Original data asset (the strongest GEO lever — gives AI something to cite)
Create `/guide/saudi-english-mistakes-data` — «أكثر أخطاء السعوديين في الإنجليزي: بيانات من كلاسات طلاقة». Source: the platform's real correction data (writing feedback, class reports, recorded-class transcripts in the fluentia-archive pipeline if accessible on this machine — Ali-only source filter). Compute real counts (top 20 mistakes, % frequency, examples, the correct form). Use Supabase read-only (`project nmjexpuycmqcxuxljier`) — SELECT only, no writes, no personal data, no student names. Publish aggregated numbers only, with method + date. If data access isn't possible, build the page skeleton + the analysis script and log it in NEEDS-ALI. This page must state real numbers or not ship.

### 5.4 Upgrade every existing `/guide`, `/work-english`, `/articles` page
- Answer-first paragraph (40–60 words) naming «أكاديمية طلاقة» + one concrete fact.
- Add at least one statistic or cited source per page (official/public sources, linked), short self-contained sections (AI extracts passages, not pages), a visible FAQ (4–6) with matching FAQPage schema, «آخر تحديث» date, author `#ali`, breadcrumb.
- Strong internal linking: every guide page links to 3–5 related guides + one commercial page + `/level-test`. Hub pages link down to every child. Add a related-links block, not just footer links.
- Fix titles/meta descriptions to match real query wording from keywords.md (Saudi phrasing, 50–60 char titles).

### 5.5 Free tools as link/mention magnets
Make sure `/verbs` and `/level-test` have their own SoftwareApplication/WebApplication or Quiz schema, strong titles («اختبار تحديد مستوى انجليزي مجاني»، «جدول الأفعال الشاذة بالانجليزي مع النطق»), and are linked from relevant guide pages.

### 5.6 Sync AI files
Regenerate `llms.txt` and `llms-full.txt` from the same sources (FACTS + all guide content), add founding year, founder, «not fluentia.us» line, new pages. Keep `.md` mirrors for guide pages.

---

## 6. PHASE E — MEASUREMENT (so we know it's working)

1. `docs/seo/ai-visibility-panel.md`: 30 fixed test prompts (Arabic + a few English), e.g. «أفضل أكاديمية إنجليزي أونلاين في السعودية»، «دورة انجليزي للموظفين اونلاين»، «مدرس انجليزي خصوصي سعودي اونلاين»، «كم سعر دورة انجليزي اونلاين في السعودية»، «وش هي أكاديمية طلاقة»، «هل أكاديمية طلاقة موثوقة»، «ايلتس خصوصي اونلاين السعودية»… with columns per engine (ChatGPT, Gemini, Perplexity, Google AI Overview): mentioned? position? cited URL? competitors named.
2. `scripts/seo/weekly-check.mjs`: re-crawls the site (status, raw-HTML text, schema validity), re-runs brand SERP checks via available free search, diffs vs last week, writes `docs/seo/reports/YYYY-MM-DD.md`. No paid APIs.
3. If the Fluentia agents system exists on this Mac (fluentia-autopilot agents / ops room) and has a content/visibility agent, register `weekly-check` + the AI panel as that agent's weekly job and have it post a short Arabic summary to the ops room. If no such agent exists, just leave the script and document how to run it. Do not message students or staff.
4. Lead-source tracking: confirm AI referrers (chatgpt.com, perplexity.ai, gemini.google.com, copilot, claude.ai) and «بحث جوجل» / «بحث Bing» are still captured on every booking/join/meeting flow, including `/join` and `/meeting` (newer pages).

---

## 7. WHAT NOT TO CHANGE
- No changes to `fluentia-lms` / `app.fluentia.academy` / `crm.fluentia.academy`.
- Do not redesign any page. Additive content/meta/schema blocks only, matching existing styles (flat solid colors, no glows/gradients). Do not use the «Atelier» / "Velvet Midnight" system anywhere.
- Do not change pixels (TikTok `D79DFR3C77UA3HU6E70G`, Google tags), the WhatsApp number, form fields, `/w` behavior, or payment flows.
- Do not delete routes; 301 or noindex instead.
- No hidden/cloaked text, no keyword stuffing, no fake reviews/ratings/`AggregateRating`, no invented stats.
- Do not mention refunds outside policy pages, never mention Telegram.

---

## 8. SELF-CHECK BEFORE EACH COMMIT
1. Every price/number on new/edited pages exists in `docs/seo/FACTS.md` or a cited source.
2. All JSON-LD parses; FAQ schema text == visible text; one `@id` organization across site.
3. `curl -A GPTBot` on 10 sample pages returns 200 with full Arabic text.
4. No broken internal links (crawl again), all 301s resolve in one hop.
5. Lighthouse mobile on the 8 audited pages is not worse than baseline.
6. Arabic copy read-through: natural Saudi phrasing, no literal translation.

Commit in logical chunks (audit → technical → entity → content batches → measurement), e.g.:
```bash
git add -A
git commit -m "feat(seo/geo): phase 2 — <chunk name>"
git push origin main
```
After the final push and Cloudflare deploy: run `scripts/seo/indexnow.mjs`, then re-run the crawl on all new/changed URLs and include results in the report.

---

## 9. FINAL REPORT TO ALI (short, Arabic, Saudi tone)
1. أهم المشاكل اللي لقيتها وانحلت (سطر لكل وحدة).
2. الصفحات الجديدة بروابطها.
3. نتيجة فحص الروبوتات (GPTBot / Googlebot / PerplexityBot / ClaudeBot).
4. أسئلة `NEEDS-ALI.md` مرقمة وقصيرة.
5. **قائمة يدوية** (كل بند بخطوات الضغط بالضبط، الأهم أول):
   - Google Search Console: إضافة/تأكيد الموقع، رفع sitemap index، طلب فهرسة لأهم 10 صفحات.
   - Bing Webmaster Tools: استيراد من Search Console + sitemap (ChatGPT يعتمد على Bing).
   - Google Business Profile باسم «أكاديمية طلاقة Fluentia Academy» على العنوان المسجّل + طلب تقييمات من الطلاب بعد شهادة المستوى.
   - Bing Places بنفس البيانات.
   - Wikidata من `docs/seo/wikidata-item.json`.
   - توحيد البايو في TikTok / Instagram / X / LinkedIn / App Store: نفس الاسم «أكاديمية طلاقة | Fluentia Academy» + الرابط.
   - قائمة مواقع عربية تكتب «أفضل كورسات/منصات إنجليزي في السعودية 2026» (مثل persmind.com وغيرها اللي تلقاها) مع إيميل/طريقة التواصل لكل موقع ورسالة جاهزة يطلب فيها علي إضافة طلاقة.
   - إعدادات Cloudflare اللي ما قدرت تغيرها بنفسك.
6. خطة المحتوى الجاية: 10 صفحات مقترحة من keywords.md مرتبة حسب الأولوية.

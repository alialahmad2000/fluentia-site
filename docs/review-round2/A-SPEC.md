# Fluentia — Round 2 · Session A: foundation (RUN THIS FIRST, ALONE)

Repos:
- Marketing site: `alialahmad2000/fluentia-site` (fluentia.academy)
- LMS: `alialahmad2000/fluentia-lms` (app.fluentia.academy) — only where this prompt says so
- Supabase project: `nmjexpuycmqcxuxljier`

Work fully autonomously from start to finish: no questions, no approval gates, no stop points. Commit and push in small steps and verify on the live site. Don't run a local `vite build` (it is forbidden). Run type checks and lint if the repo has them, and verify on the live deploy.

Context: the previous round (`docs/inner-light/REPORT.md`, commit 2e63098) moved every inner page to the light homepage system. Ali then reviewed the live site page by page. Every note below is his. Each note has an ID. Your report must list every ID in this prompt with a status (done / partial / blocked + why). Nothing may be skipped silently.

This session builds the shared design system that sessions B, C and D will use. Ship it completely before they start. Work directly on `main` in `fluentia-site`.

## Global rules (apply to everything)

- Visual: light homepage system only. **Flat solid colors. No gradients, no glows, no blurred blobs, no glowing/gradient buttons.** A large drawn Fluentia logo in one flat tone as a background motif is allowed.
- Don't invent an "AI-looking" style. Take cues from proven world-class sites (Stripe, Linear, Apple, Notion "for teams", GOV.UK for content pages).
- RTL first, Arabic primary. Mobile must be as polished as desktop (most visitors come from TikTok on iPhone/Safari).
- **Ali's bar for every page:** each page must look designed and organized as if it were the homepage itself. Some pages can be heavier or lighter, but none may look like dumped text.
- **Don't delete content.** Re-order, restructure, reformat. All SEO must stay: URLs, title tags, meta descriptions, canonicals, structured data, H1/H2/H3 text, FAQ text (answers present in HTML), internal links, sitemap, `llms.txt`. Reuse the SEO comparison tool from the previous round (130 URLs) and run it at the end — zero regressions allowed.
- Prices (monthly): أساس 780 · تميّز 1,555 · التدريب الفردي 2,070 · التدريب الفردي المكثّف 3,100. Initial meeting 53 SAR, deducted from the first month. Don't change checkout links, `?src=` params, Moyasar flow, pixel IDs.
- Content guardrails: no accreditation claims, no guarantees, no free trial class (the free offer is the level test), no volume discounts, no Telegram, no "VIP" word, never show private group amounts (208/260/312), packages appear once per page. Keep «د. علي» exactly as written. Always «مرشدين أكاديميين» (never «مدربين») for the practice-session mentors. Arabic copy must sound natural to a Saudi reader, no literal-translation phrasing.
- LMS changes: every admin change goes into BOTH the old and the new admin. Design for all roles (student, trainer, learning coach/academic advisor, admin). DB writes: back up old values first, every UPDATE followed by `.select()` to catch RLS silent failures, soft delete only.

---

## Work in this session
### N13 — Typography & reading rhythm (every page)
Ali: people skim; the text stays, but it must be easy and enjoyable to read.
- One typographic scale: H1 / H2 / H3 / lead / body / small. Arabic body line-height ~1.8–1.9, line length ~60–75 characters, generous paragraph spacing, paragraphs of 2–3 lines max, a larger lead paragraph.
- Emphasis: bold the key phrase of each paragraph (the takeaway, numbers, prices, outcomes), never whole sentences. Key numbers larger and heavier. Secondary notes smaller and muted.
- Break long text into bullets, numbered steps, callouts («باختصار», «مهم», «نصيحة»), two-column comparisons, pull-quotes and tables.
- Shared components: `Lead`, `Callout`, `KeyPoint`, `Steps`, `StatStrip`, `SectionHeading`.
- **Section headings (from N12c):** stronger treatment, e.g. a flat tinted band or a numbered section label, so each section visibly starts. Consistent vertical rhythm.
- **5-second test** on every key page: a skimmer understands what the page offers and what to do next.
- **Hero standard for all content pages:** sane H1 size (no 4-line giant headings; the H1 text stays the same), short intro, stats as one neat strip, a clear primary action and a clear secondary action, and a designed visual where relevant instead of loose boxes.

### N15 — Long/deep pages navigation kit (all guide, article, interview, glossary and email pages)
Ali: readers drown in long pages, and people interested in a mid-page topic leave because they can't see it from the top. Based on NN/g, USWDS and Smashing guidance:
- **Table of contents:** keep «في هذه الصفحة» near the top. Use in-page navigation on any page with 3+ sections or longer than about 3 screens, and skip it on short pages.
- **Desktop:** a sticky TOC in the side rail with a clear heading and scroll-spy highlighting the current section.
- **Mobile:** a visible sticky bar under the header showing the **current section name** plus a «الأقسام» button that opens the full list. Never an unlabeled collapsed icon (users miss those). Slide-in animation of 300–400 ms, no scroll-jacking.
- **Hub pages** (e.g. the 15 interview questions): topic cards at the top so every topic is visible in the first screen. Click a card to jump.
- **Each section:** a «باختصار» line, then «التالي: …» and back-to-top links at its end.
- **Reading aids:** a reading progress bar and an estimated read time.
- **CTAs:** repeat a relevant CTA after key sections, not only at the end.
- **Accordions:** only for FAQ and extra examples. Main content is never hidden in them.
- **Very long pages:** consider a hub page plus sub-pages per group, keeping the hub rich for SEO.
- **Anchors:** every H2 gets a shareable anchor, and headings get `scroll-margin-top` so they're never hidden under the sticky header.
- **Interview guide page:** fix the hero there now. Today the H1 is oversized and gets cut under the header.

  Build N15 as reusable components (`InPageNav`, `SectionProgress`, `TopicCards`, `NextSection`, `ReadingProgress`) and wire them into the shared guide/article template. Pages B and C will use them.

### N4 — «التدريب الفردي المكثّف» is the flagship everywhere packages appear
Applies to `/prices`, `/private`, `/business`, `/adults`, guide pages with package cards, the checkout chooser, and the homepage package cards (on `/` this is a visual/order change only).
- Today التدريب الفردي (2,070) gets the dark highlighted card and المكثّف (3,100) looks ordinary. Reverse this. Ali wants the great majority of private buyers to choose المكثّف; it must feel like the top, strongest, most prestigious program.
- **Card design:** المكثّف gets the premium card (solid dark, larger, first in reading order = right side in RTL). التدريب الفردي becomes the lighter secondary card beside it.
- **Label:** a tasteful, true prestige label on المكثّف, e.g. «البرنامج الأقوى» or «الأسرع نتيجة». No "guaranteed", no "VIP".
- **Honest value framing:** المكثّف = 12 private classes + 8 practice sessions = 20 sessions/month (~155 SAR per session). التدريب الفردي = 8 + 4 = 12 sessions (~172 SAR per session). Message: more sessions, lower cost per session.
- **Allowed results line (no guarantee):** from past students, the intensive shows its effect from the first month.
- **CTAs:** the primary CTA in private sections points to المكثّف; التدريب الفردي stays as the secondary choice. In comparison tables, highlight the المكثّف column.
- Group packages (أساس/تميّز) and all prices and links stay unchanged.

  Build a single shared `PackageCards` / `PackageCompare` component with N4 built in, then replace every package display on the site with it: the homepage (visual only), /prices, /private, /business, /adults, the guide pages and the checkout chooser.

### SEATS — "remaining seats" line (Ali's decision)
- Show a small, honest scarcity line on the **group packages only** (أساس and تميّز), e.g. «باقي 3 مقاعد في القروب الجاي». Show no seats line on the private packages.
- One source of truth: a DB table (e.g. `public.seat_counters`: package, remaining, updated_at) read by every page. Remove all the old hard-coded or conflicting numbers (/waves «12 من 12», checkout «3», the package cards «4 / 3»), so the same number shows everywhere.
- Start both group packages at **3**.
- Auto-decrement by 1 on every **confirmed paid** subscription to that package (Moyasar payment success / subscription created). Make it idempotent per payment.
- At 0, show «اكتمل القروب الحالي — سجّل الحين لحجز مقعدك في القروب الجاي» and keep selling.
- Admin can set the number (both the old and the new admin).
- RLS: public can read; only the server/admin can write.

### Apply the new system to the main pages now
Pass N13 (typography, hero standard, section headings) over: / (spacing and type only, layout unchanged), /prices, /about. Sessions B and C do the deeper work on the other pages.

## QA
- After the deploy, take Playwright screenshots of these pages, at desktop width and at 390px mobile: /, /prices, /about, one guide page, the checkout page.
- Check each one for:
  - the light, flat design and the homepage header/footer;
  - no gradients or glows;
  - correct RTL and no horizontal scroll;
  - working CTAs and checkout links;
  - the new features working end to end.
- Fix anything that fails and push again.
- SEO: run the previous round's SEO comparison tool on every URL you touched. Zero regressions are allowed.

## Commit & deploy
```
git add -A
git commit -m "Round 2 A: <what> (N13, N15, N4, SEATS)"
git fetch origin && git rebase origin/main
git push origin HEAD:main
```
For any LMS/Supabase function you changed: `supabase functions deploy <name> --project-ref nmjexpuycmqcxuxljier`.
## Report
Write `docs/review-round2/A-REPORT.md` in the site repo, in English. It must contain a table of N13, N15, N4, SEATS, each with its status and live link, plus what is blocked and anything that needs Ali. Then give a short summary in Arabic.

When you're done, tell Ali in Arabic: «الأساس جاهز — شغّل الجلسات B و C و D الحين بالتوازي».

# Fluentia — Round 2 · Session C: content pages + free tools (run after A, in parallel with B and D)

Repos:
- Marketing site: `alialahmad2000/fluentia-site` (fluentia.academy)
- LMS: `alialahmad2000/fluentia-lms` (app.fluentia.academy) — only where this prompt says so
- Supabase project: `nmjexpuycmqcxuxljier`

Work fully autonomously from start to finish: no questions, no approval gates, no stop points. Commit and push in small steps and verify on the live site. Don't run a local `vite build` (it is forbidden). Run type checks and lint if the repo has them, and verify on the live deploy.

Context: the previous round (`docs/inner-light/REPORT.md`, commit 2e63098) moved every inner page to the light homepage system. Ali then reviewed the live site page by page. Every note below is his. Each note has an ID. Your report must list every ID in this prompt with a status (done / partial / blocked + why). Nothing may be skipped silently.

## Parallel sessions — how to avoid collisions
Other Claude Code sessions are working on `fluentia-site` at the same time:
- B handles the sales pages;
- C handles the content tools;
- D handles the LMS and the level names.

Rules for this session:
- Work in your own worktree: `git worktree add ../fluentia-site-C -b round2-C origin/main`.
- Edit only the files for your notes. The shared design-system components belong to session A, which has already shipped. Use them as they are. If you truly need a new shared component, add it in a new file; don't rewrite A's.
- Before every push, run `git fetch origin && git rebase origin/main`. When you resolve a conflict, keep both sides' work. Then run `git push origin HEAD:main`.
- Commit small and often.

## Global rules (apply to everything)

- Visual: light homepage system only. **Flat solid colors. No gradients, no glows, no blurred blobs, no glowing/gradient buttons.** A large drawn Fluentia logo in one flat tone as a background motif is allowed.
- Don't invent an "AI-looking" style. Take cues from proven world-class sites (Stripe, Linear, Apple, Notion "for teams", GOV.UK for content pages).
- RTL first, Arabic primary. Mobile must be as polished as desktop (most visitors come from TikTok on iPhone/Safari).
- **Ali's bar for every page:** each page must look designed and organized as if it were the homepage itself. Some pages can be heavier or lighter, but none may look like dumped text.
- **Don't delete content.** Re-order, restructure, reformat. All SEO must stay: URLs, title tags, meta descriptions, canonicals, structured data, H1/H2/H3 text, FAQ text (answers present in HTML), internal links, sitemap, `llms.txt`. Reuse the SEO comparison tool from the previous round (130 URLs) and run it at the end — zero regressions allowed.
- Prices (monthly): أساس 780 · تميّز 1,555 · التدريب الفردي 2,070 · التدريب الفردي المكثّف 3,100. Initial meeting 53 SAR, deducted from the first month. Don't change checkout links, `?src=` params, Moyasar flow, pixel IDs.
- Content guardrails: no accreditation claims, no guarantees, no free trial class (the free offer is the level test), no volume discounts, no Telegram, no "VIP" word, never show private group amounts (208/260/312), packages appear once per page. Keep «د. علي» exactly as written. Always «مرشدين أكاديميين» (never «مدربين») for the practice-session mentors. Arabic copy must sound natural to a Saudi reader, no literal-translation phrasing.
- LMS changes: every admin change goes into BOTH the old and the new admin. Design for all roles (student, trainer, learning coach/academic advisor, admin). DB writes: back up old values first, every UPDATE followed by `.select()` to catch RLS silent failures, soft delete only.

Use session A's shared components: the N13 typography and hero standard, the N15 in-page navigation kit and the N4 `PackageCards`. Don't rebuild them.

---

## Work in this session
### N9 — `/emails` index + all 16 template pages → a real tool
Ali loves the idea; it needs to be far more usable and polished.
- **Hero:** better design per N13, a short intro, and a primary button «انتقل للنماذج الجاهزة» at the top.
- **Smart fill-in (key feature):** placeholders like [Manager Name], [Your Name], [Start date], [Job title], [Company] become inputs in a "fill your details" panel. Values are shared across the page and persist when switching templates (in-memory + localStorage wrapped in try/catch).
  - The email preview updates live; unfilled placeholders stay highlighted.
  - Buttons: «نسخ الإيميل» (subject + body, values filled), «نسخ الموضوع», «فتح في البريد» (mailto with subject/body). Each shows a "تم النسخ" confirmation.
  - Arabic translation stays visible with a toggle.
- **Layout:** not one long stack. Templates appear as a switcher (tabs/cards by situation, e.g. سفر، ظرف عائلي، إجازة مرضية، تمديد، إجازة قصيرة) with one template open at a time. The fill panel sits beside it on desktop and stacks on mobile.
  - «عبارات مفيدة» and «أخطاء شائعة» become compact cards or accordions.
  - Sticky in-page nav (N15): النماذج · العبارات · الأخطاء · ملاحظات العمل السعودي · أسئلة شائعة.
- **SEO:** the template text must remain in server-rendered HTML (not JS-only).
- **`/emails` index:** a searchable, filterable grid of all templates.

### N12 — `/work-english/*` field pages (all 11)
- **Hero redesign** per N13: the giant H1, floating stats and unbalanced buttons get fixed.
- **Bug:** «طباعة القائمة أو حفظها PDF» does nothing (tested in Safari on Mac). Make it work reliably in Safari, Chrome and iPhone.
  - Preferred: a pre-built branded PDF per field (flat colors + logo, correct Arabic RTL, selectable text, file names like `fluentia-medical-terms.pdf`), downloaded directly with "جاري التحميل / تم" feedback.
  - Also add a proper print stylesheet.
  - Track the download (N11).
- **Sticky section bar** (N15): المصطلحات · الجمل الجاهزة · الأخطاء الشائعة · نموذج وحدة · أسئلة.
- **Terms list:** a search box plus category filter chips (e.g. استقبال، فحص، أشعة، خروج, adapted per field).

### N12b — `/work-english` index: group fields by professional sector
- Keep every field card visible. No dropdowns or hidden lists (people won't click).
- **Problem today:** one flat grid whose first row is all health, so visitors think the whole page is for health and leave.
- **Fix:** group cards under career-sector headings (not university faculties): القطاع الصحي (المجال الطبي، التمريض، الصيدلة، المختبرات الطبية), المال والأعمال (المحاسبة، البنوك، …), الهندسة والتقنية (الهندسة، تقنية المعلومات، …), and the remaining fields in their correct sectors.
  - Each sector gets a heading, a one-line description and its cards.
  - A sector chip bar at the top shows all sectors in the first screen and jumps to each one.

### N12c — `/work-english` index hero and order
- **Hero:** one clear headline block, a one-line intro, a fact strip «11 مجال · مجاني · PDF قابل للطباعة», a primary button «اختر مجالك» (jumps to the sector chips) and a secondary «اطبع قائمة PDF».
- Move the long paragraphs below, formatted.
- **Section order:** hero → sectors + cards → how to use the lists → sample unit → FAQ → CTA. Nothing removed.


### N15-interview — the interview guide page
Apply the N15 kit to the «أسئلة مقابلة العمل بالإنجليزي: 15 سؤالاً…» page:
- Topic cards for the 15 questions at the top.
- Fix the hero: the H1 is oversized and gets cut under the header.
- Add the sticky current-section bar on mobile.
Then check every other long guide and article page renders the kit correctly (the template is A's; fix any page-specific issues).

## Phase 3 — New free tool: English CV builder (N14)
- **Route and links:** `/tools/cv`, listed on `/tools`. Add a prominent button or side card on the CV article(s) («كتابة سيرة ذاتية بالإنجليزي للوظائف» and any related ones) linking to the tool.
- **Steps:** Arabic-guided form (Arabic labels and hints, English output) in this order: contact → professional summary → experience → education → skills → certifications → languages.
- **Writing helpers:** a verb bank and ready phrases from the article, inserted with one click per bullet. Professional-summary starters per field (reuse the 11 work-english fields).
- **Output:**
  - 2–3 clean templates; the ATS template is single column with no tables or graphics.
  - Live preview.
  - PDF download with correct English layout and selectable text, plus "copy as text".
- **Storage and funnel:**
  - Data stays in the browser (localStorage wrapped in try/catch). No account.
  - After download, show a soft CTA, not a gate: «التدريب الفردي يشمل تصحيح كتابي» / «اختبر مستواك مجاناً».
- **SEO:** H1 targeting «سيرة ذاتية بالانجليزي», FAQ, WebApplication schema, sitemap and `llms.txt` entries.
- No AI generation in v1.
- Track each step (N11).


## QA
- After the deploy, take Playwright screenshots of these pages, at desktop width and at 390px mobile: /emails + 2 template pages (test fill-in, the copy buttons and mailto), /work-english + 2 field pages (test the PDF download in WebKit/Safari and on iPhone, and test search/filters), the interview guide, /tools/cv (complete a CV and download the PDF).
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
git commit -m "Round 2 C: <what> (N9, N12, N12b, N12c, N15-interview, N14)"
git fetch origin && git rebase origin/main
git push origin HEAD:main
```

## Report
Write `docs/review-round2/C-REPORT.md` in the site repo, in English. It must contain a table of N9, N12, N12b, N12c, N15-interview, N14, each with its status and live link, plus what is blocked and anything that needs Ali. Then give a short summary in Arabic.

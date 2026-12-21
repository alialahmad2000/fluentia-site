# Fluentia — Round 2 · Session B: sales pages (run after A, in parallel with C and D)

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
- Work in your own worktree: `git worktree add ../fluentia-site-B -b round2-B origin/main`.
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

Use session A's shared components: the N13 typography and hero standard, the N15 in-page navigation kit, the N4 `PackageCards` (المكثّف as the flagship) and the seat counter. Don't rebuild them.

---

## Work in this session
### N1 — `/business` (للشركات)
- **Keep** the HR progress-report mockup card (Ali likes it).
- **Hero copy:** it is too dense. Replace the long paragraph with a short, sharp value line plus 3–4 supporting points, with better order and hierarchy.
- **New section «ليش طلاقة لتدريب موظفيكم؟»:** clear benefit cards using real facts only: Saudi trainers who explain in Arabic, HR attendance and progress reports, after-work evening times, monthly with no long commitment, small groups of up to 7 or 1:1, level test before and after, work-English focus, a certificate on passing each level.
- Tighter copy and better section order through the whole page.
- Packages follow N4, using real prices per employee.

### N2 — `/executive` form bug
- The «لي شخصياً» / «لفريق في شركتي» choice doesn't switch: only one option ever shows the selected style. Rebuild it as a proper single-select toggle with radio semantics and aria-checked.
- Both options need a clear selected vs unselected style, keyboard access, and the chosen value must actually be submitted.
- `/executive?kind=teams#contact` (the link from /business) must preselect «لفريق في شركتي». Show team fields (headcount etc.) when the team option is chosen, if the form has them.

### N3 — `/private` polish
- Keep the hero as is: headline, «أنت» diagram, two CTAs, the 53-SAR meeting line and «قارن الباقتين».
- Below the hero: better section order and stronger real content:
  - who each package is for;
  - what a typical week looks like (classes + practice sessions with the academic mentor);
  - how the program is built on the person's field and goals;
  - what happens after subscribing (steps);
  - real quotes from private students, only if they already exist on the site.
- Premium feel. Packages follow N4.

### N8 — `/adults` («تعلم الإنجليزي للكبار أونلاين») — Ali's worst page, full redesign
- Today it is a wall of text: a giant 4-line H1, a dense paragraph and 4 floating stat boxes. Rebuild it as a true landing page; it is the main entry from the homepage hero.
- **Hero:** keep the H1 text but set it at a sane size. Add a one-line subhead, 2 CTAs, a designed visual (platform or schedule mockup) and one clean stat strip.
- **Sections, in this order:**
  1. who it's for (employees / university students / business owners);
  2. how it works in 3 steps;
  3. what you get (Saudi trainers explaining in Arabic, groups of up to 7, the 72-unit platform, evening classes after work, English-only practice with academic mentors);
  4. packages (N4);
  5. stories;
  6. FAQ;
  7. final CTA.
- Cut visible text by about half near the top. Move the long guide text lower, well formatted. All SEO text stays.

### N6 — `/stories` → a library of detailed real student stories (structure now, content later)
- **Framing:** «قصص من طلابنا», never implying it's all our students.
- **Data-driven system:** one content file per story (MD/JSON). Fields: first name only, موظف / طالب جامعي, field/job/major, university (if a student), package/track, period, starting level, weak points, what they needed, duration, attendance & commitment, progress, challenges, why they continued, the story body, and an optional quote/video.
- **Index:** the featured video stays at the top, then clean cards with filters (موظف / طالب جامعي · المجال · الباقة).
- **Story pages:** each story gets its own page `/stories/<slug>` with Article schema, breadcrumbs and a CTA. Add pages to the sitemap.
- **Seed** only with stories already on the site. No invented stories.
- Add `docs/stories/HOW-TO-ADD.md` explaining how to add a story by adding one file.

### N16 — `/careers` open/general application (Arabic + English)
- Keep the 2 current roles.
- Add a third card «ما لقيت وظيفتك؟ قدّم تقديم عام». Flow:
  1. Choose a field: التسويق والمحتوى، التصميم، المونتاج والفيديو، البرمجة والتقنية، المبيعات، خدمة العملاء، الإدارة والعمليات، أخرى (free text).
  2. Short "why you're exceptional".
  3. Links/portfolio; CV optional.
  4. The same interview/recording step as the other roles, but with **questions tailored to the chosen field**, using the same mechanism the existing roles use.
- Save into the existing applications system with role = general + field. Show it in admin (old + new) with a field filter.


## QA
- After the deploy, take Playwright screenshots of these pages, at desktop width and at 390px mobile: /business, /executive (test the toggle and the kind=teams preselect), /private, /adults, /stories + 1 story page, /careers in Arabic and English (test the general-application flow).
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
git commit -m "Round 2 B: <what> (N1, N2, N3, N8, N6, N16)"
git fetch origin && git rebase origin/main
git push origin HEAD:main
```

## Report
Write `docs/review-round2/B-REPORT.md` in the site repo, in English. It must contain a table of N1, N2, N3, N8, N6, N16, each with its status and live link, plus what is blocked and anything that needs Ali. Then give a short summary in Arabic.

# Fluentia — Round 2 · Session D: LMS public pages + level names (run after A, in parallel with B and C)

Repos:
- Marketing site: `alialahmad2000/fluentia-site` (fluentia.academy)
- LMS: `alialahmad2000/fluentia-lms` (app.fluentia.academy) — only where this prompt says so
- Supabase project: `nmjexpuycmqcxuxljier`

Work fully autonomously from start to finish: no questions, no approval gates, no stop points. Commit and push in small steps and verify on the live site. Don't run a local `vite build` (it is forbidden). Run type checks and lint if the repo has them, and verify on the live deploy.

Context: the previous round (`docs/inner-light/REPORT.md`, commit 2e63098) moved every inner page to the light homepage system. Ali then reviewed the live site page by page. Every note below is his. Each note has an ID. Your report must list every ID in this prompt with a status (done / partial / blocked + why). Nothing may be skipped silently.

This session works mainly in `fluentia-lms`, plus the level-name changes in `fluentia-site`. In `fluentia-site`, follow these coordination rules:
## Parallel sessions — how to avoid collisions
Other Claude Code sessions are working on `fluentia-site` at the same time:
- B handles the sales pages;
- C handles the content tools;
- D handles the LMS and the level names.

Rules for this session:
- Work in your own worktree: `git worktree add ../fluentia-site-D -b round2-D origin/main`.
- Edit only the files for your notes. The shared design-system components belong to session A, which has already shipped. Use them as they are. If you truly need a new shared component, add it in a new file; don't rewrite A's.
- Before every push, run `git fetch origin && git rebase origin/main`. When you resolve a conflict, keep both sides' work. Then run `git push origin HEAD:main`.
- Commit small and often.

In `fluentia-lms`, work on `main` and push in small commits.

LMS rules:
- Every admin change goes into BOTH the old and the new admin.
- Design for all roles.
- DB writes: back up first, follow every UPDATE with `.select()`, soft delete only.

## Global rules (apply to everything)

- Visual: light homepage system only. **Flat solid colors. No gradients, no glows, no blurred blobs, no glowing/gradient buttons.** A large drawn Fluentia logo in one flat tone as a background motif is allowed.
- Don't invent an "AI-looking" style. Take cues from proven world-class sites (Stripe, Linear, Apple, Notion "for teams", GOV.UK for content pages).
- RTL first, Arabic primary. Mobile must be as polished as desktop (most visitors come from TikTok on iPhone/Safari).
- **Ali's bar for every page:** each page must look designed and organized as if it were the homepage itself. Some pages can be heavier or lighter, but none may look like dumped text.
- **Don't delete content.** Re-order, restructure, reformat. All SEO must stay: URLs, title tags, meta descriptions, canonicals, structured data, H1/H2/H3 text, FAQ text (answers present in HTML), internal links, sitemap, `llms.txt`. Reuse the SEO comparison tool from the previous round (130 URLs) and run it at the end — zero regressions allowed.
- Prices (monthly): أساس 780 · تميّز 1,555 · التدريب الفردي 2,070 · التدريب الفردي المكثّف 3,100. Initial meeting 53 SAR, deducted from the first month. Don't change checkout links, `?src=` params, Moyasar flow, pixel IDs.
- Content guardrails: no accreditation claims, no guarantees, no free trial class (the free offer is the level test), no volume discounts, no Telegram, no "VIP" word, never show private group amounts (208/260/312), packages appear once per page. Keep «د. علي» exactly as written. Always «مرشدين أكاديميين» (never «مدربين») for the practice-session mentors. Arabic copy must sound natural to a Saudi reader, no literal-translation phrasing.
- LMS changes: every admin change goes into BOTH the old and the new admin. Design for all roles (student, trainer, learning coach/academic advisor, admin). DB writes: back up old values first, every UPDATE followed by `.select()` to catch RLS silent failures, soft delete only.

For the light design tokens, copy the exact values from `fluentia-site`'s shared system (built by session A) so the site → app jump feels seamless.

---

## Work in this session
### N10 — Public/guest pages on app.fluentia.academy (repo `fluentia-lms`)
- From the site's field pages, visitors land on the old dark design: «درسك الأول من مجالك انت.» with gradient blue→gold text, a glowing gradient button «ابدأ – ثلاثة أسئلة فقط» and a dark radial background. Ali: clearly AI-looking, unacceptable for outside visitors.
- Move **only the guest-facing pages** to the site's light system (same tokens, fonts, header/footer feel, flat colors):
  - the field-lesson trial for every field and every step: intro, questions, feedback, result, signup/CTA;
  - any other public pages there: public level test, verbs, share/result pages, invite/meeting landings, and the login screen's look.
- Logged-in student/trainer/admin areas: don't touch now.
- Logic, tracking, data saving and lead capture stay unchanged. Test the full trial flow end to end on live for at least 3 fields.

### N7 — One level-naming system everywhere (site + LMS)
- **Problem:** two conflicting sets exist today.
  - Site and level test: ما قبل الخطوة الأولى / الخطوة الأولى / بداية الثقة / صار يتكلم / ثقة كاملة / جاهز للعالم.
  - LMS `curriculum_levels`: تأسيس / أساسيات / تطوير / طلاقة / تمكّن / احتراف («طلاقة» clashes with the brand; تأسيس/تطوير clash with track names).
- **Replace both with this single system.** Always show the CEFR code next to the name:

| Level | CEFR | Arabic | English | Can-do line (Arabic) |
|---|---|---|---|---|
| 0 | Pre-A1 | التمهيدي | Foundation | يتعرّف على أساسيات الإنجليزي: الحروف والكلمات والعبارات اليومية البسيطة. |
| 1 | A1 | المبتدئ | Beginner | يعرّف بنفسه ويسأل ويجاوب عن معلومات واحتياجات يومية بسيطة. |
| 2 | A2 | الأساسي | Elementary | يتعامل مع المواقف اليومية المعتادة ويتكلم عن شغله وروتينه بجمل بسيطة. |
| 3 | B1 | المتوسط | Intermediate | يتصرّف في أغلب مواقف الشغل والسفر المعتادة ويشرح أفكاره وتجاربه. |
| 4 | B2 | فوق المتوسط | Upper-Intermediate | يناقش مواضيع متنوعة ويوضح وجهة نظره بمرونة في الاجتماعات والدراسة. |
| 5 | C1 | المتقدم | Advanced | يستخدم الإنجليزي بدقة ومرونة في المواقف المهنية والأكاديمية المعقدة. |

- **Display format:** «المتوسط · B1»; level test result «مستواك: المتوسط (B1)»; certificate «شهادة اجتياز المستوى المتوسط (B1)».
- **CEFR wording:** say "متوافق مع مستويات CEFR". Never imply an official CEFR certificate.
- **One source of truth:** a shared levels module in the site, and `curriculum_levels` in the LMS.
- **Rename everywhere:**
  - Site: all pages, the level test result + share card, schema, `llms.txt`, guides.
  - LMS: `curriculum_levels` (name_ar, name_en, description_ar, description_en), all roles' screens, the old and new admin, reports, certificate templates, notification/email templates and edge functions that hardcode names.
  - Track names (تأسيس/تطوير) are separate and stay.
- **DB steps:**
  1. Back up the old values to `docs/levels-rename-backup.json` and a backup table.
  2. UPDATE with `.select()` verification.
  3. Grep both repos for every old name and report zero leftovers.
- Already-issued certificates stay as issued; new ones use the new names.


## QA
- After the deploy, take Playwright screenshots of these pages, at desktop width and at 390px mobile: the field-lesson trial on app.fluentia.academy for 3 fields (every step, end to end), the public level test result page, /level-test on the site, an LMS student level screen, a certificate preview, old + new admin level settings.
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
git commit -m "Round 2 D: <what> (N10, N7)"
git fetch origin && git rebase origin/main
git push origin HEAD:main
```
For any edge function you changed: `supabase functions deploy <name> --project-ref nmjexpuycmqcxuxljier`. Also commit and push `fluentia-lms` the same way (`git push origin main`).
## Report
Write `docs/review-round2/D-REPORT.md` in the site repo, in English. It must contain a table of N10, N7, each with its status and live link, plus what is blocked and anything that needs Ali. Then give a short summary in Arabic.

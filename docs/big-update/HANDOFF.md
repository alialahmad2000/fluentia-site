# Big Update — HANDOFF

**Spec (read in full before any phase):** `/Users/dr.ali/Downloads/fluentia-site-big-update-prompt.md`
(Ali-approved; follow its Arabic copy EXACTLY and its Hard rules always.)

- Repo: `alialahmad2000/fluentia-site`
- Private worktree (yours alone): `/Users/dr.ali/worktrees/big-update`, branch `feat/big-update`, cut from `origin/main` @ f33e790
- Do NOT work in `~/projects/fluentia-site` (shared tree, has someone else's WIP) or any other worktree.
- Ship: `git fetch origin && git rebase origin/main` (allowed here — private worktree), `npm run build` must pass, then `git push origin HEAD:main` (never --force; `--force-with-lease` only on feat/big-update if needed). Stage precise paths, never `git add -A`.
- Cloudflare Pages auto-deploys `main` (project `fluentia-site`). After a push: `npx wrangler pages deployment list --project-name fluentia-site` until success, then curl production and confirm the new CONTENT is served (200 alone proves nothing).
- Read `CLAUDE.md` + `README.md` routing section before adding any route (new routes must be classified in `scripts/cloudflare-routing.mjs`).
- The build runs `scripts/check-home-jsonld.mjs` (structured data vs visible content). Keep it; extend it to FAQ blocks (Phase 3).
- Don't touch the hero A/B test (`HERO_TEST`, hero_variant) or hero copy — only the one trust line in Phase 2.11.
- Flat solid colors only. No glow/gradient/blur.
- Founder is always «د. علي».
- Scratch files/screenshots that aren't deliverables → `/private/tmp/claude-501/s/499866052264/scratchpad/`.

## Phases

| # | Phase | Status |
|---|---|---|
| 1 | Package names everywhere (displayed text only) | DONE (1d574dd) |
| 2 | Packages section on `/` and `/prices` | DONE (30a6609) |
| 3 | FAQ single source of truth (3 layers + JSON-LD check) | DONE (4573dad) |
| 4 | Fix outdated / contradictory facts site-wide | DONE |
| 5 | SEO & AI visibility (titles, 2 new pages, data page, JSON-LD, robots, sitemap, links) | TODO |
| 6 | Link preview — new OG image home-v3.png | TODO |
| 7 | Measurement events (GA4 + TikTok) | TODO |
| 8 | Verify (≤3 rounds) + REPORT.md + production checks | TODO |

## Notes / decisions log
(each phase appends: what was done, files changed, commit hash(es), blockers, any connective Arabic lines written that weren't in the spec — those must be listed for the final report)


### Phase 1 — DONE (commit 1d574dd, pushed to main, prod verified)
New names live: `src/content/homePackages.js` is the single source (name + `short` + one-line `desc`); JSON-LD (`index.html` via `node scripts/sync-home-jsonld.mjs`), llms.txt, guide pricing page, homepage cards read from it. Cards' CTA now uses `short` («اشترك في أساس» etc.; Phase 2 sets final CTA labels). `scripts/guide/org.mjs` desc is now `${desc}. يشمل: ...`. `check-home-jsonld.mjs`: dropped the stale-phrase bans on «التدريب الفردي —» / «التدريب الفردي المكثّف —» (they are now the real names), now bans «الفردي العادي»/«فردي عادي» and requires the 3 new names in JSON-LD.
Build passes; prod check: llms.txt, `/`, `/guide/pricing` serve new names, 0 matches for «الفردي العادي» on `/` and llms-full.txt, lazy card chunk contains the new names.
Blockers: none. Not touched (left for later phases): brochure PDFs/sources (already use the new names), shorthand «التدريب الفردي والمكثّف» / «(الفردي والمكثّف)» in guide pages (Phase 4 rewrites many), card «who»/DUR lines (Phase 2), seat labels in REGISTRATION.tiers (internal), payment IDs/slugs.
No connective Arabic lines were written beyond the spec; two small ones: FAQ «الباقتان الفرديتان (التدريب الفردي والتدريب الفردي المكثّف)» in homeFaq (Phase 3 replaces it), and StartPage/landing-v2 lines reused the spec short lines.

Replacements (file: old -> new):
- src/content/homePackages.js: name «الفردي العادي» -> «التدريب الفردي»; «الفردي المكثّف» -> «التدريب الفردي المكثّف»; «تميّز» -> «تميّز · قروب وحصص خاصة»; «أساس» -> «أساس · القروب الصغير». Short lines (desc): «تدريب خاص بوتيرة ثابتة، أنت ومدربك فقط.» -> «8 حصص فردية + 4 جلسات ممارسة بالشهر»; «أكثر ممارسة بالأسبوع وأسرع تقدّم، بجدول يمشي على وقتك.» -> «12 حصة فردية + 8 جلسات ممارسة بالشهر»; «قروب صغير، ومعه حصة خاصة كل أسبوع.» -> «8 حصص جماعية + 4 حصص فردية بالشهر»; «ابدأ مع قروب صغير وحصص مباشرة.» -> «8 حصص جماعية بالشهر · 7 طلاب كحد أقصى». Added `short` field.
- index.html (JSON-LD Course/Service/Offer names+descriptions, regenerated; FAQPage 2 answers): الفردي العادي/الفردي المكثّف/أساس/تميّز -> new names; «أسرع تقدّم» removed.
- src/content/homeFaq.js: «والفردي العادي والفردي المكثّف» -> «والتدريب الفردي والتدريب الفردي المكثّف»; «الفردي (الفردي العادي والفردي المكثّف)» -> «الباقتان الفرديتان (التدريب الفردي والتدريب الفردي المكثّف)».
- src/pages/preview-light/sections/PreviewPackages.jsx: CTA «اشترك في {name}» -> «اشترك في {short}»; comment label.
- src/content/checkoutOg.js: «أساس» -> «أساس · القروب الصغير»; «تميّز» -> «تميّز · قروب وحصص خاصة»; «12 حصة فردية شهرياً لأسرع تقدّم» -> «12 حصة فردية و8 جلسات ممارسة شهرياً».
- src/lib/siteCheckout.js: labels أساس/تميّز -> new names; «منهج لمجالك وأسرع تقدّم ممكن» -> «منهج مصمم لمجالك ويبدأ بجلسة تشخيص».
- src/content/sprintPages.js: أساس/تميّز -> new names.
- src/pages/StartPage.jsx: «فردي مكثّف» -> «التدريب الفردي المكثّف» (sub «أسرع تقدّم ممكن» -> «12 حصة فردية + 8 جلسات ممارسة بالشهر», badge «ننصح فيه» removed); «فردي» -> «التدريب الفردي» (sub -> «8 حصص فردية + 4 جلسات ممارسة بالشهر»); «تميّز» -> «تميّز · قروب وحصص خاصة» (sub «نتائج مكثفة وسريعة» -> «8 حصص جماعية + 4 حصص فردية بالشهر», badge «أسرع تقدّم» removed); «أساس» -> «أساس · القروب الصغير» (sub -> «8 حصص جماعية بالشهر · 7 طلاب كحد أقصى»).
- src/pages/landing-v2/content.js: tier names أساس/تميّز -> new; taglines -> the spec short lines (tamayuz «أسرع تقدّم — متابعة مكثفة…» removed); intensive tagline/promise «5 لقاءات…/أسرع تقدّم ممكن…» -> «12 حصة فردية + 8 جلسات ممارسة بالشهر»; audienceLabel «لمن يريد أسرع تقدّم ممكن» -> «لمن يحتاج تدريباً مكثفاً على مجاله».
- src/pages/private/privateContent.js (+PrivatePage.jsx aria-label): «الفردي المكثّف» -> «التدريب الفردي المكثّف» (short/INTENSIVE_TAG/intro/FAQ/sub), short «الفردي» -> «التدريب الفردي», «أسرع تقدّم ممكن» -> «تدريباً مكثفاً على مجاله».
- src/pages/apply/JoinApply.legacy.jsx, src/pages/cinema-preview/copy.js, src/content/seats.js (comment): old fardi labels -> new.
- scripts/build-guide.mjs (llms.txt text): «الفردي العادي» -> «التدريب الفردي» (x2), «الفردي المكثّف» -> «التدريب الفردي المكثّف»; scripts/guide/org.mjs + scripts/check-home-jsonld.mjs as above.
- content/guide/how-it-works.md: «في الفردي والمكثّف» -> «في التدريب الفردي والمكثّف».


### Phase 2 — DONE (commit 30a6609, pushed to main, prod verified: /prices has 9 pk-card, `/` has chooser + new hero trust line, /prices.md has the section)
All 12 items. Shared source `src/content/packagesSection.js` (copy, card data, compare/fit tables, picker questions + pure `recommend()`), rendered by React on `/` (`PreviewPackages.jsx`, rewritten) and as static HTML on `/prices` (`scripts/guide/packages-html.mjs`, new `{{packages}}` slot in `content/guide/pricing.md`, placed after the lead; CSS only inlined on pages using the slot; md mirror too). Picker inlines `recommend.toString()` on /prices. `package_picker_result` fired via `track()` on `/` (hero_variant attached automatically) and via window.gtag with hero_variant on /prices; verified in browser, params: package (short name), goal, mode, budget, page_path. No data stored.
Seats: `groupSeatsLine()` added to `src/content/seats.js` (asas 4, tamayuz 3 from the existing SEATS; private cards show no counter). Hero: only `trust` -> «اشتراك شهري · تلغي التجديد أي وقت». Order: asas, tamayuz | fardi (the only navy card), intensive (white, flat gold top rule). Removed «(ننصح فيه)» from the pricing.md table row. Screens checked at 390 and 1440 (scratchpad); mobile order fine, no overflow.
Files: src/content/packagesSection.js (new), src/content/seats.js, src/pages/preview-light/PreviewLight.jsx, src/pages/preview-light/sections.css, src/pages/preview-light/sections/PreviewPackages.jsx, scripts/guide/packages-html.mjs (new), scripts/build-guide.mjs, content/guide/pricing.md.
Dropped from the section (not in spec): the old intro paragraph («باقاتنا الشهرية تبدأ من…»), the bottom AutoRenewNote (policy link now sits in the renewal line above the cards), and the «محتار أي باقة… WhatsApp» foot line (replaced by the two paths). StudentLine kept.
Blockers: none. Left for later: /prices still has the per-session price table + «سعر الحصة» text (Phase 4.2), «ساعة إلى ساعتين»-type wording elsewhere; the old DUR string is gone from the cards. Phase 7: `view_packages`, `package_cta_click`, `faq_open` not wired yet; cards' CTAs carry data-cta (`buy_<slug>`) so existing cta_click fires on `/`; /prices has no CTA tracking yet.
Connective Arabic lines NOT in the spec (list in final report): chooser/section nothing extra; «الفرق بين باقتي التدريب الفردي» (compare table heading); «شوف الباقات» (button of path 1); «اختبر مستواك مجاناً» / «احجز لقاء مبدئي» (path-2 link labels, split from the spec sentence); «شوف تفاصيل الباقة» (picker result link); «ميزانيتك الشهرية» (Q3 label); picker notes «التدريب الفردي يبدأ من 2,070 ريال شهرياً، فالأقرب لميزانيتك أساس.» and «تحضير الآيلتس داخل باقتي التدريب الفردي فقط.»; «شوف قصتها كاملة» (Malak link, to /stories?s=malak); Malak attribution line from stories.js («ملاك، قائدة فريق تسويق بإحدى الشركات — تدريب فردي»); «اكتشف التجربة كاملة» and «شوف كل التفاصيل» kept from before. Picker rules (mine): mode picks track; group+<1000 -> أساس else تميّز; private+<1000 -> أساس (with note); private+>2000+goal work -> المكثّف; else التدريب الفردي.


### Phase 3 — DONE (commit 4573dad, pushed to main, prod verified)
One source `src/content/faq.js` (31 Q&As from the spec, generated from the spec text so character-for-character; 7 groups; the 3 meeting Q&As `m1..m3`; `PAGE_ORDER` per page; each item carries a derived `pages` tag; helpers `faqFor(page)`, `faqLd(page)`, `faqAnchor(id)` -> `faq-q15` / `faq-m1`, same anchor on every page). Old `src/content/homeFaq.js` deleted.
- `/guide/faq` and `/prices`: static HTML from `scripts/guide/faq-html.mjs` via slots `{{faq_g1}}..{{faq_g7}}` (faq.md, one `##` per group so the TOC works) and `{{faq_prices}}` (under `## أسئلة شائعة` in pricing.md). Native `<details>`/`<summary>`, closed by default, id per question, small «رابط السؤال» permalink inside each answer, tiny inline script opens `#faq-…` on load; flat CSS inlined only on pages using the slot. Md mirrors + llms-full get the Q&As as `###` + answer. FAQPage JSON-LD of these pages = the slot items (extractFaq prefers the source).
- `/` (8 [H] in order 1,2,7,10,15,28,25,6 + link «كل الأسئلة ←» to /guide/faq), `/private` (19,20,21,14,9,22,15,16), `/meeting` (15 + 3): React `V1FAQ` got `closed`, `footerLink`, per-item `anchor` (+ hash opens it, opening writes the hash); /meeting keeps its `<details class="jx-qa">` with ids + hash-open effect. JSON-LD on private/meeting built from `faqLd()`; home index.html FAQPage regenerated (`node scripts/check-home-jsonld.mjs --write`).
- Gate: new `scripts/check-faq-jsonld.mjs` wired into `npm run build` (after check-home-jsonld): for /, /prices, /guide/faq, /private, /meeting it compares source == visible accordion (question, answer, anchor id, closed) == FAQPage JSON-LD (exactly one block), and bans the removed phrases. Verified it fails on a one-letter drift. `check-home-jsonld.mjs` now reads faq.js and no longer checks the open answer.
- Removals: «أول شهر هو تجربتك الحقيقية» removed from 11 guide pages + articles.js + pricing + the old private FAQ (replaced by «…والاشتراك شهري وتقدر توقف التجديد أي وقت»; the three legacy sentences mentioning it were also rewritten around it); «قروب على مستواك ووقتك المفضّل» (JoinHome.jsx, /home-dark lane card) -> «قروب على مستواك، بعد الساعة 8 بالليل»; «للكبار فقط» did not exist verbatim anywhere (only «للكبار» as descriptor in seo/meta/guide text, left alone; dropped it from the /guide/faq lead only).
- Checked at 390 and 1440 (scratchpad faq-*.png): no overflow, accordions render, open state fine. Prod: `/` 8 Qs + «كل الأسئلة» link + `#faq-q25` opens, `/prices` 10, `/guide/faq` 31, `/private` 8, `/meeting` 4, each with exactly one FAQPage of the same count; 0 occurrences of the old phrase.
Files: src/content/faq.js (new), scripts/guide/faq-html.mjs (new), scripts/check-faq-jsonld.mjs (new), scripts/build-guide.mjs, scripts/check-home-jsonld.mjs, package.json, index.html, content/guide/{faq,pricing}.md (+ phrase fixes in about, ai, business, english-from-zero, female-english-tutor-online, free-english-courses-saudi, how-to-choose-online-english-academy, is-fluentia-legit, online-english-saudi-arabia, press), src/content/{paidMeeting,articles}.js, src/pages/{v1/V1Closing,next/JoinHome,next/NextLanding,preview-light/PreviewLight,private/PrivatePage,private/privateContent,meeting/MeetingExplainer}.jsx.
Blockers: none.
**For Phase 5:** Q22 («عندكم تحضير آيلتس IELTS؟») is NOT linked to `/guide/ielts-preparation-online-saudi` yet (page doesn't exist; would 404, and the JSON-LD text must stay equal to the visible text). When the page exists, add the link (the answer text can stay identical; render a link in `faq-html.mjs` / V1FAQ for id 22 only, or append a separate «التفاصيل» line outside the Q&A text). Also Phase 4: `/guide/pricing` still has per-session price lines elsewhere; other guide pages keep their own page-specific FAQs (not part of the 31).
Phase 7: `faq_open` not wired yet; hook point = `toggle` on `details.faq-item` / `onClick` in V1FAQ; question id = `faqAnchor(id)`.
Connective Arabic lines NOT in the spec: «رابط السؤال» (permalink under each static answer); «كل الأسئلة ←» is from the spec; «قروب على مستواك، بعد الساعة 8 بالليل» (replacement of the removed lane bullet); «وتقدر توقف التجديد أي وقت» (replacement tail where «أول شهر هو تجربتك الحقيقية» was removed, taken from Q3/Q6 wording); the faq.md lead paragraph kept from before minus «للكبار».

### Phase 4 — DONE (commit a2333cf, live on fluentia.academy, verified by curl)
Done: /guide title + «كيف تشترك؟» steps; /guide/about steps; per-class/per-meeting price tokens removed from build-guide (price-only now) and 5 pages rewritten to monthly price + minimums 60/30 min; «متابعة يومية مكثّفة» for tamayuz and «(5 لقاءات أسبوعياً)» removed; fardi = 8 حصص + 4 جلسات ممارسة شهرياً everywhere; shorthand «(الفردي والمكثّف)» replaced by full names; «نستقبل طلاب جدد» lines removed; Ali's X link removed (org.mjs, index.html Person JSON-LD, AboutPage, llms head); /private primary «ابدأ التدريب الفردي» (checkout 2,070) + second «ابدأ التدريب الفردي المكثّف» + secondary text link to /meeting with the 53 SAR line; /elite 4th-month promise replaced; RecommendBadge («ننصح فيه») retired to a no-op, plus guide text; hero label «مثال من المنصة» (above the phone, DawnHero) and logo note under the strip (aria-describedby + title) on `/`.
Files: content/guide/*.md (27), scripts/build-guide.mjs, scripts/guide/org.mjs, index.html, src/pages/{AboutPage,StartPage}.jsx, src/pages/private/*, src/pages/next/{DawnHero.jsx,dawn.css}, src/pages/preview-light/*, src/content/eliteContent.js, src/lib/siteCheckout.js, src/components/pricing/RecommendBadge.jsx, cinema-preview copy.
FLAG FOR ALI: spec item 7 text said «وهذا ما يعني شراكة أو اعتماد»; I shipped «وهذا لا يعني شراكة أو اعتماداً منها» (obvious typo of the spec).
Connective Arabic not in spec: «كيف تشترك؟», «تكمّل بياناتك بعد الدفع», «القروب يبدأ عادةً خلال أسبوع أو أسبوعين…» (about; no specific date), optional-meeting line (15-20 min, Google Meet, deducted from first month), «الاشتراك شهري يتجدد تلقائياً وتقدر توقف التجديد أي وقت», «كم مدة الحصة في أكاديمية طلاقة؟» FAQ, «نتابع تقدمك أول بأول، وتتحدّث الخطة حسب مستواك وهدفك» (elite), «تدريباً مكثفاً» replacing «نتيجة سريعة/أسرع».
Blockers / for Phase 8: dist greps clean (only «750» in font unicode-range/gtag, «تابي» inside «كتابي», «معتمد» in FAQ negations and IELTS-not-accredited text). The guide english-course-prices-saudi title is the Phase-5 title (build passed). Competitor per-hour prices from other academies deliberately kept (sourced). /private sticky header button on mobile unchanged. llms-full still has «متابعة يومية» in one elite/intensive FAQ line (not a forbidden string).

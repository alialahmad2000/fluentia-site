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
| 3 | FAQ single source of truth (3 layers + JSON-LD check) | TODO |
| 4 | Fix outdated / contradictory facts site-wide | TODO |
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

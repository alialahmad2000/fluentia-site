# VERIFY-PART1 — production https://fluentia.academy (2026-12-15, read-only)

Excluded by instruction: hero headline, tracking requests, Lighthouse/perf.

| # | Check | Method | Expected | Actual | Result |
|---|---|---|---|---|---|
| 1a | /preview-light | curl -sI | 301 → / | 301 location: / | PASS |
| 1b | /preview-light?h=b&utm_source=tiktok | curl -sI | → /?h=b&utm_source=tiktok | 301 location: /?h=b&utm_source=tiktok | PASS |
| 1c | /next?utm_source=x | curl -sI | → /?utm_source=x | 301 /?utm_source=x | PASS |
| 1d | /join, /apply, /start ?utm_source=tt&ttclid=abc | curl -sI | → /?…#packages | all 301 /?utm_source=tt&ttclid=abc#packages | PASS |
| 1e | /packages (+?utm_source=tt) | curl -sI | → /#packages (query kept) | 301 /#packages ; /?utm_source=tt#packages | PASS |
| 1f | other aliases: /legacy, /test, /pricing | curl -sI | existing redirects intact | 308 /, 308 /level-test, 301 /prices | PASS |
| 1g | /join/group | curl -sIL | works | 301 → app.fluentia.academy/join/group (200, by design per ROUTES-BEFORE) | PASS |
| 1h | /start/form, /mac/, /private, /level-test, /home-v1 | curl -sL | 200 real content | all 200, real titles/sizes 22-218 KB; /home-v1 has x-robots-tag noindex | PASS |
| 2a | / headers+HTML | curl | 200, no noindex, canonical, 1 h1 | 200; no x-robots-tag; 0 "noindex" in HTML; meta robots index,follow; 1 h1 | PASS |
| 2a2 | / canonical | grep | https://fluentia.academy/ | `<link rel="canonical" href="https://fluentia.academy/">` present | PASS |
| 2b | /home-dark | curl | 200, x-robots-tag noindex,nofollow, meta noindex, old dark content | 200; header `x-robots-tag: noindex, nofollow`; meta robots noindex,nofollow; canonical /home-dark; 1 h1 "نُزيل ما يمنعك من امتلاك الإنجليزية" (old dark hero) | PASS |
| 3a | sitemap.xml (+3 child sitemaps, 96 URLs) | curl | has /, no /preview-light /home-dark /join /mac/ | has https://fluentia.academy/; none of the excluded | PASS |
| 3b | robots.txt | curl | sitemap line, no blocking of / | Allow /, Sitemap: sitemap.xml | PASS |
| 3c | llms.txt | grep | no app claims, no waitlist, 780/1,555/2,070/3,100, الفردي العادي / الفردي المكثّف | all present; no waitlist/iPhone/app claims (only a competitor-apps guide link, and platform = web app.fluentia.academy) | PASS |
| 4a | zero «قائمة الانتظار» (96 pages, real Chrome) | Playwright innerText | 0 | 0 | PASS |
| 4b | zero «تطبيق الآيفون» | same | 0 | 0 | PASS |
| 4c | app-as-product claims | same + extra pattern pass | 0 outside privacy/terms/support | Known exception: /privacy (§13 «تطبيقات طلاقة (ماك، آيفون، آيباد)», no session recording in Mac/iPhone/iPad apps), /terms (§ «تطبيقات طلاقة … أصلية لماك وآيفون وآيباد», delete account from app settings, minimum app version). NEW hit outside the exception: /en/about «The apps contain no payments.» (implies Fluentia apps). Other «تطبيق» hits are generic/competitor/unrelated (apps-vs-tutor guide, work-english dialogues, complaints "بلاغ تجاري" app). /support not in sitemap. | FAIL (/en/about) |
| 4d | zero «رسوم تأكيد الجدية» | same | 0 | 3 hits on /meeting («رسوم تأكيد الجدية 53 ريال تُخصم من أول شهر», FAQ «هي رسوم تأكيد الجدية») | FAIL |
| 4e | zero «VIP» | same | 0 | 3 hits on /private («التدريب الفردي · VIP», «التدريب الفردي VIP · مكثّف / مرن» comparison labels) | FAIL |
| 4f | Telegram | same | 0 | 0 | PASS |
| 4g | «مدربين أجانب» | same | 0 | 0 (only unrelated "non-native speakers" citation in a journal reference) | PASS |
| 4h | free trial classes | same | none offered | only denials («ما عندنا حصة تجريبية مجانية» /guide/about, /guide/faq, …; EN equivalents) | PASS |
| 4i | refunds | same | only policy link | policy links in footer; «المبالغ المدفوعة غير قابلة للاسترداد» on /meeting, /terms, /subscription-policy (policy text) and /llms.txt | PASS (policy statements; informational) |
| 4j | guarantees | same | none | only "no guarantee" disclaimers (faq, ielts, step, terms, ai, press…); work-english vocab (warranty/QA) unrelated | PASS |
| 5a | JSON-LD parse on / | extract + JSON.parse | all parse | 10 blocks all parse: EducationalOrganization, Person, WebSite, Course×4 (Offer price 780/1555/2070/3100 SAR), Service+OfferCatalog, FAQPage, BreadcrumbList | PASS |
| 5b | required props | script | none missing | none missing | PASS |
| 5c | FAQPage == visible FAQ | exact string compare (whitespace-normalised) | 7 Q&A equal | 7 visible questions == 7 JSON-LD questions; all 7 answers match exactly in page text (6 are in collapsed accordion DOM, 1 expanded) | PASS |
| 5d | Console errors on / (390px) | Playwright | 0 | 0 | PASS |
| 6 | axe-core on / 390×844 | axe 4.x injected | 0 serious/critical | only `region` (moderate, 2 nodes); 0 serious/critical | PASS |

## Notes
- Page-load flakiness seen once: `/work-english/it` failed a dynamic import chunk in one run (WorkEnglishPage-*.js), loaded fine on retry; a few other pages hit network drops during the sweep and were re-run clean.
- /meeting and /private are untouched legacy pages but are in the sitemap, so the spec grep fails on them.

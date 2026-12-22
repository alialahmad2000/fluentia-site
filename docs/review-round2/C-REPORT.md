# Round 2, Session C: final report (2026-12-22)

QA pass (P9) done on https://fluentia.academy by an agent that built none of the work. Per-phase detail is in `HANDOFF-C.md`.

## Status

| ID | What | Status | Live |
|---|---|---|---|
| N9 | Fill-in email tool on 17 template pages (69 templates) and the new `/emails` index | Done | https://fluentia.academy/emails · https://fluentia.academy/emails/sick-leave |
| N12 | Field pages: hero, ready PDF, print styles, section bar, term search and chips | Done. "Works in Safari and on iPhone" was checked only in Playwright WebKit, not in real Safari or on a phone | https://fluentia.academy/work-english/nursing |
| N12b | `/work-english` by career sector, every field card visible, sector jumps | Done | https://fluentia.academy/work-english |
| N12c | New hero, fact strip, two buttons, new section order | Done | https://fluentia.academy/work-english |
| N15-interview | Interview guide: topic cards, hero, sticky current-section bar; long-guide kit | Done | https://fluentia.academy/guide/english-for-job-interviews |
| N14 | CV builder: guided form, 3 templates, PDF, copy as text, linked from `/tools` and the CV article | Done | https://fluentia.academy/tools/cv |

No item is blocked.

Small points on those rows:
- The fact strip reads «11 مجال», the spec's own wording. Formal Arabic would be «11 مجالاً».
- The field-page section bar has a sixth item, «الحوار», that the spec did not list.
- On a phone the interview guide's topic cards begin in the first screen and run below it, because the employee SEO session put the direct answer above them.
- The CV tool button on the CV article sits just above the first sample, a few screens down on a phone (higher on desktop).
- **N11** is referenced by the spec but defined in no available file. It was taken to mean GA4 + TikTok events through the site's existing helpers (see the Events table in the handoff).

## Commits (on `main`)

| Item | Commits |
|---|---|
| N9 | `2eb4159` (SEO baseline), `3b1609c`, `7cabc75`, `9971fba`, `9569aae`, `2407e71` |
| N12 | `98f39c3`, `5e10486`, `af91f10`, `f779327` |
| N12b, N12c | `36d31be` |
| N15-interview | `8f60001` |
| N14 | `36eecd6`, `78dca23`, `af81c4d` (QA fix) |

## Bugs found and fixed in this QA pass

| Bug | Fix |
|---|---|
| CV tool, inside an app browser after making the PDF, and in one FAQ answer: «غالباً ما يحفظ الملفات» reads as "often saves files", the opposite of what was meant | `af81c4d`: «غالباً لا يحفظ الملفات» / «غالباً لا تحفظ الملفات» |

Nothing else needing a fix was found.

## What was verified, and where

All on production unless said. Engines: Playwright Chromium and Playwright WebKit on this Mac. Widths 390 and 1440. Analytics hosts were blocked.

- **Render sweep:** the pages in scope in both engines at both widths: content renders, no horizontal scroll, no page or console errors, no raw markup, anchors land. Loads lost to a network drop on this Mac were run again. Screenshots were viewed for a sample of pages, not for every one.
- **Email tool** (both engines, 390): all 17 pages, 69 templates, 492 fields filled, no blank left, typed HTML stays text, copy, subject copy and all 69 mailto links match the preview, shared name carries across pages, reload keeps, clear removes. Translation toggle and desktop side panel checked.
- **`/emails` index** (both engines, both widths): search including spelling variants, every situation chip, empty state, a result opens its exact template.
- **Field pages** (both engines, 390): all 11 PDFs download with the right names and are byte-identical to the repo files; term search in English and Arabic, empty state, chips. One chip click failed once in WebKit and did not recur in a 14-click repeat.
- **Print:** a field page printed from Chromium (12 pages) and viewed in part; two ready PDFs checked with `pdftotext` and their covers rendered.
- **`/work-english`:** all 11 cards visible without a dropdown, sector tiles and both hero buttons land, first screen at 390.
- **Interview guide:** H1 not cut, every topic card lands below the sticky bar, the bar names the current section.
- **CV builder:** empty download refused, sample and blank warnings, every form section, reorder, reload keeps, clear removes (both engines at 390, Chromium also at 1440); PDFs for all three templates are 1 page, contain every typed value (`pdftotext -raw`) and were viewed as images; copy as text; app-browser user agent shows its message and makes no automatic download.
- **Privacy:** no typed value found in any request, URL or `dataLayer` entry in the email, search and CV flows.
- **Links:** 109 internal and app links collected from 7 pages all answered OK. No form was submitted and no payment started.
- **SEO:** parity against `baseline-c`, 134 URLs: 40 differ, 94 are identical. Every difference traced to this session's intended list (handoff table) or to another session's commit (employee SEO, stories and pricing, level test, site chat). No regression found. JSON-LD parses on the pages checked; `/tools/cv` has WebPage, BreadcrumbList, FAQPage and WebApplication, is in the sitemap and `llms.txt`.
- **Copy guardrails:** all lines added by this session searched; no violation.

## Not verified

- A real iPhone, its keyboard, and real Safari (Mac or iPhone).
- The real TikTok, Instagram or Snapchat in-app browsers (only their user agent string).
- A mail app actually opening from «فتح في البريد».
- Events arriving in GA4 or TikTok (hosts were blocked; only what the page tried to record was inspected).
- A physical print; the PDFs in Acrobat, Preview or Android viewers; Word or an ATS opening a CV.

## Seen and left alone

- **The old Safari print button:** the *likely* cause (from reading WebKit source, **not proven**, never reproduced) is that Safari drops `window.print()` silently while a script is still loading, and the first tap loads analytics. Field pages now download a ready file, so they no longer depend on it.
- `PledgeCard.jsx` on `/careers` also calls `window.print()` and may have the same problem. Not reproduced, not touched.
- `/guide/faq` on a phone: at one scroll position the floating «راسلنا» button sits over a question's permalink; scrolling frees it.

## Needs Ali

1. On a real iPhone: download one field PDF in Safari; make a CV PDF in Safari and from inside TikTok or Instagram; tap «فتح في البريد» once.
2. Say what N11 was meant to be, if not the tracking described above.
3. Optional: «11 مجال» or «11 مجالاً»; check the print button on `/careers` in Safari.

---

## ملخص بالعربي

كل البنود منفذة وشغالة على الموقع: أداة تعبئة الإيميلات وصفحة `/emails`، صفحات المجالات وملفات PDF الجاهزة، صفحة `/work-english` بالقطاعات، دليل أسئلة المقابلة، وأداة السيرة الذاتية. الفحص النهائي وجد خطأ واحداً في الصياغة (جملة كانت تعطي عكس المعنى) وتم تصليحه ونشره. ما لقينا أي تراجع في السيو.

**اللي ما انفحص:** آيفون حقيقي، وSafari الحقيقي، ومتصفحات تيك توك وإنستقرام، وفتح تطبيق البريد، ووصول الأحداث لـ GA4 وتيك توك.

**المطلوب منك:** تجربة سريعة على آيفون (تنزيل PDF من صفحة مجال، وعمل سيرة من Safari ومن داخل تيك توك، وزر «فتح في البريد»)، وتوضيح المقصود بالبند N11.

# Employee SEO + GEO: report (2026-12-22)

All of spec Parts A to G are live on fluentia.academy.

## URLs changed (old title → new title)

| URL | Old title | New title | What changed |
|---|---|---|---|
| `/guide/english-for-job-interviews` | أسئلة مقابلة العمل بالإنجليزي وأجوبتها (STAR) | أسئلة مقابلة عمل بالانجليزي مع الإجابة (مترجمة) | New H1, direct answer, 17-line translated interview, 3 FAQ |
| `/articles/سيرة-ذاتية-بالانجليزي` | سيرة ذاتية بالإنجليزي: أقسام وصيغ جاهزة | سيرة ذاتية بالانجليزي جاهزة وقصيرة: نماذج مترجمة | New H1, 3 copyable CV samples, skills, experience, 3 FAQ |
| `/guide/english-meetings-calls` | الاجتماعات والمكالمات بالإنجليزي: عبارات جاهزة | الإنجليزية للاجتماعات والمكالمات: عبارات جاهزة | New H1, meeting-minutes template |
| `/guide/english-work-emails` | إيميلات العمل بالإنجليزي: 6 نماذج جاهزة | كتابة ايميلات العمل بالانجليزي: 6 نماذج جاهزة وقصيرة | Callout «17 نموذجاً» to `/emails` |
| `/emails` | unchanged | unchanged | Lists the new page |
| `/business` | unchanged | unchanged | Disclaimer sentence, comparison FAQ, link to the English page |
| `/en/about` | unchanged | unchanged | Link to `/en/business` |
| `/en/press`, `/en/careers` | unchanged | unchanged | Header and footer «For business» now go to `/en/business` |
| `/work-english` | unchanged | unchanged | Related links; `/emails` card count now computed (17) |
| `/guide/english-for-employees`, `/guide/self-introduction-interview`, `/guide/workplace-english-phrases` | unchanged | unchanged | Related links block |
| `/` | unchanged | unchanged | Disclaimer sentence |

The «إنجليزي العمل» related-links block is on all ten employee pages.
Titles above are shown without the « | أكاديمية طلاقة» brand suffix.

## New pages

- `/emails/email-to-manager`: «ايميل للمدير بالانجليزي: نماذج جاهزة مترجمة | أكاديمية طلاقة», 4 translated templates.
- `/en/business`: «Online Corporate English Training for Employees in Saudi Arabia | Fluentia Academy», English version of `/business`, hreflang paired with it (x-default `/business`).

## Commits (on main)

| Part | Commits |
|---|---|
| A interview page | `00ad823` |
| B CV article | `2e869f7` |
| C meetings and emails | `5c3f490`, `b865f35` |
| D business, Arabic and English | `1af02eb` |
| E related links | `5bad48c` |
| F tracking | `7f3fd9a`, `051e629` |
| G check and card fix | `453642b` |

## Tracking change, in plain words

- A sign-up with no ad tag used to be reported to Google Analytics as coming from Google Ads. It now says where the visitor really came from (campaign tag, ad click, the site they came from, or «direct»), and remembers the first source. Only the Google Analytics label changed: the database and the CRM are as before.
- The level test now counts a lead only when the request is really saved, or saved by the backup route. If both fail, the visitor sees an error with the phone number and nothing is counted.

## Final check (on production)

- 14 pages fetched by script: 200, one H1, JSON-LD parses, FAQ text matches its schema, no duplicate ids, canonical set, in the sitemap, no WhatsApp links, no `Person` schema, `/business` ↔ `/en/business` hreflang reciprocal.
- Chromium and WebKit, 390×844 and 1440: the direct answer is on the first screen (on the CV article, after the cookie banner is closed; on a first visit the banner covers it), no sideways scroll, new anchors land, CV and email copy buttons copy the text, fill-in values reach the copied email.
- The new Arabic and English text was read through, and `/en/business` compared with `/business`. No correction needed.
- The founder's name still appears on some of these pages (article byline, initial-meeting text). It was there before; none of it was added by this work.

## IndexNow

One manual ping of the 16 URLs above after the last deploy: **HTTP 200**. The repo's GitHub Action had also pinged automatically after our earlier pushes (A to E, HTTP 200 in the logs read), and runs again after the `453642b` push. Its URL map does not cover `/emails/*`, so the manual ping is the one that included the email pages.

## Not verified

- No real iPhone or iPad; WebKit on the Mac only.
- Google's Rich Results test was not run (JSON-LD was parsed, not scored).
- No real lead was submitted, so GA4, Google Ads, TikTok and ChatGPT reports and the backup route's production mail/storage were not checked.
- No local build and no eslint (Cloudflare's build is the check).
- Any effect on Google positions or AI answers: too early to measure.

## Questions for Ali

1. The work-emails page says «17 نموذجاً», which counts pages; the library has 69 templates. Recommendation: say 69 templates.
2. The CV article has two pairs of very similar FAQ (photo, literal translation). Recommendation: merge each pair into one.
3. `/business` and `/guide/english-for-employees` say TOEFL is «قريباً», but your facts file says it is not offered. Recommendation: remove the line.
4. `/en/business` does not mention the 53 SAR initial meeting because `/business` does not. Recommendation: leave it out.
5. The CRM does not get the new source labels (`google_organic`, `referral:…`, `direct`). Recommendation: leave it until you want CRM reports by source.
6. The price cards on `/business` say «أثر المكثّف يبان من أول شهر», which can read as a promised result (it was not added by this work). Recommendation: soften or remove it.

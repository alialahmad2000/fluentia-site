# Brand SERP test — 8 Dec 2026

Both probes are APPROXIMATIONS of Google (neither is Google, neither is run from Saudi Arabia, no personalisation). Treat as direction, not truth. Re-check from a Saudi browser in Google Search Console / incognito before deciding anything.

## Probe 1 — Claude WebSearch tool (US-only, unknown engine)

| Query | fluentia.academy in results? | What owned the results |
|---|---|---|
| أكاديمية طلاقة | No | Talkpal, AQRA'A Academy (aqraacademy.com), Talkback Academy app, EPFL graph page |
| أكاديمية طلاقة انجليزي | No | Pearson fluency blog, "تعلم اللغة الانجليزية بطلاقة" iOS app, Speechify, EF blog, italki |
| طلاقة اكاديمية | No | Generic "fluency" pages (EPFL, Wikipedia-style, Pearson, Waseda) |
| Fluentia Academy | No | skool.com "Fluentia English Academy" ($40/month, two teachers, unrelated), coursetakers.com "Fluentia Academy" (German/French/IELTS listing), Trustpilot fluenciaacademy.com, Fluency Academy (Brazil) |
| fluentia.academy | No | Same skool.com page, Crunchbase "Fluency Academy", Fluentify, Fluento |
| فلونتيا | No | Wikipedia pages about Florentia (places), Latin verb "fluentia" |

This matches the programme's claim: the Arabic brand name does not surface the site in this engine.

## Probe 2 — DuckDuckGo HTML (`kl=sa-ar`, Bing-backed index; script `scripts/seo/brand-serp.mjs`)

| Query | Position of fluentia.academy | Top results |
|---|---|---|
| أكاديمية طلاقة | **1** (`/`), also 2 (`/start`) | fluentia.academy/, fluentia.academy/start, fluentlyacadmic.com, talaka.app, eltalaka.com |
| أكاديمية طلاقة انجليزي | **1** (`/`), 3 (`/start`) | fluentia.academy/, talaka.app, fluentia.academy/start, eltalaka.com, app.talaqa.org |
| طلاقة اكاديمية | 4 (`app.fluentia.academy/login` is #1, `/start` #4) | app.fluentia.academy/login, talaka.app, fluentlyacadmic.com, fluentia.academy/start, talaqaa.com |
| Fluentia Academy | **3** (`/`), 5 (`/en/about`) | fluentia-academy.com, fluentiaacademy.com, fluentia.academy/, ... |
| fluentia.academy | 4 (`/`), 5 (`/en/about`) | fluentia-academy.com, fluentiaacademy.com, ... then ours |
| فلونتيا | not found | Wikipedia pages (Florentia, Valentina...), YouTube |

## Reading it honestly
- The two probes disagree. In the Bing-family index the exact brand «أكاديمية طلاقة» already returns the site first. In the WebSearch tool it does not. The programme's «does not return fluentia.academy at all» was observed on the second kind of engine. Google itself was NOT measured; Search Console (Performance, query = brand) is the only real answer. Added to the manual list.
- **Two look-alike domains hold the English brand query**: `fluentia-academy.com` and `fluentiaacademy.com` rank above us for «Fluentia Academy» / «fluentia.academy», plus skool.com «Fluentia English Academy» and coursetakers.com «Fluentia Academy». This is the real disambiguation work for Phase C (the «not fluentia.us» line should also say these are unrelated, but only after Ali confirms they are not his — NEEDS-ALI).
- Wrong URLs are the ones surfacing: `/start` (a duplicate of `/join`, canonical points to `/join`) and `app.fluentia.academy/login` (the LMS, not ours to change) outrank or sit beside the pages we want (`/about`, `/guide/about`). `/about` does not appear at all.
- Generic Arabic collisions («طلاقة أكاديمية» = academic fluency) are owned by talaka.app, eltalaka.com, talaqaa.com, fluentlyacadmic.com — other brands with near-identical names.

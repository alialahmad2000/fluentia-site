# PERF-PHASE1 — performance gate on /preview-light (2026-12-15)

Gate (production, mobile, median of 3 PSI runs): performance >= 85, LCP < 2.5 s, CLS < 0.1, accessibility >= 95.

## Cause of the 87 -> 75 drop (found by building 129fe6a and 9c66a57 side by side and running Lighthouse mobile on both, interleaved, same machine, same minute)

Machine load during all of this was 40-200 (other sessions), so absolute scores are noisy; the **interleaved A/B ordering is what matters**. Old (129fe6a) vs round-2 (9c66a57), 3 runs each:

| | 129fe6a (polish 1) | 9c66a57 (round 2) |
|---|---|---|
| Perf (median) | 95 | 72 |
| LCP (median, simulated) | 2.31 s | 7.71 s |
| LCP element | phone screenshot `<img>` | `p.dh-sub` (hero sub-line) |

Two independent causes, both introduced by round 2:

1. **The LCP element changed to a text block that starts at `opacity:0`.** Round 2's hero (`DawnHero` `copy` branch, R1) made the sub-line `p.dh-sub.dh-after` the largest text node in the first screen. `.dh-after` animates `dh-in` from `opacity: 0` with a 420 ms delay + 800 ms fade, and Chrome does not count an `opacity:0` element as an LCP candidate, so LCP waited for the fade and Lighthouse's simulation turned that into 7.7 s. Fix: keyframe starts at `opacity: 0.01` (invisible, but measured at first paint). `src/pages/next/dawn.css`.
2. **Three below-the-fold `<video poster>` images were fetched at page start.** R2's merged platform section (`PreviewBody.jsx` `ScreenVideo`) put `/next/novel.webp`, `podcast.webp`, `speak.webp` (66 + 52 + 54 KB = 172 KB) in `poster=`; a poster is fetched immediately wherever the video sits, so they competed with the hero phone image for the first-screen bandwidth (images transferred 122 KB -> 239 KB). With only fix 1 the LCP was still 2.84 s (vs 2.2 s old). Fix: poster is now a `loading="lazy"` `<img>` under a transparent `<video>` (same pixels, verified), so they load when scrolled near. `src/pages/preview-light/sections/PreviewBody.jsx`.

Tried and rejected (measured worse, reverted, not in the commit): modulepreload + head CSS for the PreviewLight chunk via `ROUTE_CHUNKS` (FCP 1.38 -> 1.53 s, perf 91 -> 67 under the same load); a `<link rel=preload>` for the hero avif (no LCP gain, delayed the font preloads, added a 0.017 font-swap CLS).

## Local A/B after the fixes (Lighthouse mobile, simulated slow-4G / 4x CPU, localhost, interleaved; load 55-80)

| build | runs | Perf median | LCP median | CLS | TBT median | A11y |
|---|---|---|---|---|---|---|
| 129fe6a (polish 1) | 5 | 94 | 1.55 s | 0.000 | 278 ms | 100 |
| round 2, fix 1 only (opacity) | 5 | 88 | 2.84 s | 0.017 | 322 ms | 100 |
| **round 2 + fix 1 + fix 2 (shipped)** | 4 | **96** | **1.92 s** | 0.017 | 200 ms | 100 |

(CLS 0.017 = the hero copy re-wrapping when Kufam swaps in; far under 0.1; it was 0.16 once in Phase 0 under extreme load.)

## Visual / regression check

Viewport screenshots of `/` and `/preview-light` at 390x844 and 1440x900, new build vs production at 9c66a57, 4 s after load, reduced motion: **0 differing pixels in all four**. Full-page 1440 `/preview-light`: 0 differing px; full-page `/` 1440: identical to a second production capture. (Full-page 390 differs only by fixed header/consent-banner placement, which also differs between two production captures.) Live check after deploy: `#root` renders on `/` and `/preview-light`, one `<h1>` each, no page errors; `/preview-light` chunk `PreviewLight-CkhePSCP.js` served from production and contains the lazy poster img; the live HTML on both routes carries `@keyframes dh-in { from { opacity: 0.01; ...`.

## Production PSI (gate) — see the table below (filled in after the deploy)

## Production re-measure — NOT obtainable today (honest status)

* **PSI API: HTTP 429 "Queries per day" on every call** (keyless shared quota already exhausted, still exhausted after the 11:00 +03 Pacific reset). 3 attempts at 09:50, 10:44 and 11:01. No PSI key exists in the environment. To get the real gate number: put a PSI API key in the URL (`&key=...`) or run PageSpeed Insights in the browser, 3 runs on `https://fluentia.academy/preview-light`.
* Local Lighthouse against production after the deploy, 3 runs: perf 77 / 58 / 74 (median 74), LCP 2.00 / 3.36 / 2.67 s, CLS 0.000 / 0.018 / 0.000, TBT ~880 ms, A11y 100. **Invalid as a gate**: machine load was 89 -> 519 during these runs (other sessions), TBT and FCP are inflated by CPU starvation (FCP 2.8 s in run 2 against 1.38 s in every quiet-ish run). Treat only the interleaved A/B above as evidence.
* Accessibility 100 and CLS <= 0.022 in every run, local and production.

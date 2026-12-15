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


## Phase 1b — LCP tightening (2026-12-15)

Start: production median perf 95 / LCP 2.60 s / FCP ~2.1 s. Method: local production build served over HTTP/2 + brotli/gzip with an added 120-300 ms response delay (closest to production's timing), Lighthouse mobile (simulated slow-4G / 4x CPU), interleaved, 3-5 runs per variant, load recorded (4-8, only run when < 8).

| variant (local) | FCP | LCP | note |
|---|---|---|---|
| base (be4f526), h1 localhost | 1.36 s | 1.8 / 2.4 s (bimodal) | load 4-7 |
| + hero avif preload (h1) | 1.36 s | 1.5 / 1.76 / 2.4 s (5 runs) | |
| base, h2 + delay | 1.9-2.2 s | 2.1-2.6 s | LCP-FCP gap ~0.4-0.6 s |
| + preload, h2 + delay | same | 2.1-2.4 s | ~0 |
| + deferred entry, h2 + delay (shipped) | 1.72-2.06 s | 1.87-2.2 s | median 1.93 vs 2.17 |
| entry JS removed entirely (upper bound) | 1.33 s | 1.48 s | not shippable |
| inline both CSS / drop modulepreload / drop font preloads | no FCP gain | worse CLS (fonts) | rejected |
| remove 100 KB of inline CSS from HTML | -0.15 s | | not done (shared with dark `/`) |

Production after deploy (c6dc6d9), sequential Lighthouse mobile on https://fluentia.academy/preview-light, load 3.9-5.1:

| run | perf | a11y | FCP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|
| 1 | 99 | 100 | 1432 | 1657 | 0.000 | 0 |
| 2 | 95 | 100 | 2125 | 2415 | 0.022 | 0 |
| 3 | 96 | 100 | 2167 | 2319 | 0.000 | 0 |
| 4 | 94 | 100 | 2289 | 2575 | 0.017 | 0 |
| 5 | 94 | 100 | 2392 | 2542 | 0.017 | 0 |

Median of 5: perf 95, LCP 2.42 s (median of runs 1-3: 2.32 s; of runs 3-5: 2.54 s), CLS 0.017. Earlier runs the same hour with the network losing packets (ping loss 66%) gave FCP up to 21 s and are excluded. Before this phase the same measure gave LCP 2.45-2.68 s (median 2.60), FCP 2.07-2.27 s; the LCP-FCP gap is now ~0.2 s instead of ~0.45 s, so the remaining LCP is FCP, which moves with network jitter.

Next lever if it must be lower: shrink the inline `<style>` in the HTML (101 KB dawn/next CSS is shared with live dark `/`; needs a per-rule coverage prune for the light skin only) and split below-the-fold CSS out of the document.

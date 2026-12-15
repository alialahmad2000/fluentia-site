# PERF-BEFORE — Lighthouse mobile, production, 2026-12-15 (Lighthouse 13.8.0, system Chrome, default mobile preset = simulated 4x CPU / slow-4G throttling)

3 sequential runs per URL (`npx lighthouse <url> --form-factor=mobile`), medians below. **The machine was loaded**: 1-min load was 13-23 for the first ~15 min. The script waited 900 s for load < 8 (it never got there), then ran home run 1 at load ~15.8. After that the load dropped and the other 5 runs started at load 6.7-7.5 (after one more process was killed: a duplicate orphan script from an earlier launch was also running, so home-1 may have overlapped another Lighthouse run). Per-run load is in the table. Treat every score as **±15 points of noise**; compare transfer sizes (stable) rather than scores.

## Per-run results

| Run | Load (1 min) at start | Perf | LCP s | FCP s | CLS | TBT ms | SI s | A11y | BP | SEO |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` run 1 | 15.8 (waited out the 900 s cap) | 59 | 4.36 | 1.54 | 0.000 | 1065 | 4.8 | 100 | 96 | 100 |
| `/` run 2 | 7.5 | 79 | 3.13 | 2.11 | 0.001 | 463 | 3.4 | 100 | 100 | 100 |
| `/` run 3 | 7.4 | 46 (SI 30 s, FCP 6.5 s: a stall, outlier) | 7.87 | 6.48 | 0.064 | 393 | 30.1 | 100 | 96 | 100 |
| `/preview-light` run 1 | 6.7 | 67 | 3.12 | 1.94 | 0.009 | 1281 | 3.3 | 100 | 100 | 69 |
| `/preview-light` run 2 | 7.1 | 84 | 2.61 | 2.22 | 0.160 | 179 | 3.2 | 100 | 100 | 69 |
| `/preview-light` run 3 | 6.9 | 74 | 7.22 | 2.04 | 0.000 | 50 | 2.3 | 100 | 100 | 69 |

(SEO 69 on `/preview-light` is only the intended `noindex`.)

## Medians

| | `/` (dark, live) | `/preview-light` |
|---|---|---|
| **Performance score** | **59** | **74** |
| LCP | 4.36 s | 3.12 s |
| FCP | 2.11 s | 2.04 s |
| CLS | 0.001 | 0.009 (run 2 = 0.16: a layout shift worth checking in Phase 1) |
| TBT | 463 ms | 179 ms |
| Speed Index | 4.8 s | 3.2 s |
| TTI | 7.4 s | 6.8 s |
| Accessibility / Best practices / SEO | 100 / 96 / 100 | 100 / 100 / 69 (noindex) |
| **Transferred, total** | 1,018,551 B (0.97 MB), 94 requests | 1,099,779 B (1.05 MB), 91 requests |
| **JS transferred** | 350,922 B (343 KB), 44 files | 366,678 B (358 KB), 45 files |
| JS uncompressed | 981,794 B | 1,038,622 B |
| **Images transferred** | 125,132 B (122 KB), 12 | 245,137 B (239 KB), 10 |
| Fonts transferred | 439,981 B | 376,282 B |
| CSS transferred | 34,280 B | 34,120 B |
| HTML doc | 65,122 B | 69,927 B |

## What this means for Phase 1 (perf gate: new `/` must be >= old `/`, i.e. not worse than a median of 59 here, and ideally >= 75 as the earlier docs recorded)

* Earlier `docs/light-preview/REPORT.md` baselines (quieter machine): `/` median 75, `/preview-light` median 90 at LP4, 87 after polish-1, ~75 in round 2 (blamed on machine load). Today's numbers (59 vs 74) are lower for both pages, consistent with the load, and the **ordering is the same: the light page is ahead of the dark one** on LCP, TBT and Speed Index.
* The light page ships +15 KB JS and +120 KB images, -64 KB fonts versus the dark page: the weight is comparable, so the score gap is run-to-run noise plus the lighter paint, not a regression. Phase 1 should re-measure **both pages on a quiet machine (load < 8 at every run start, >= 5 runs each)** before declaring pass/fail.
* Raw Lighthouse JSON is not committed (800 KB each); the six files live in the orchestrator scratchpad `.../scratchpad/lh/*.json`, with `loads.txt`, `summary.json` and `extract.py`.
* Re-run recipe: `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npx --yes lighthouse https://fluentia.academy/ --form-factor=mobile --output=json --output-path=<file> --chrome-flags="--headless=new --no-sandbox" --quiet` (check `uptime` first; the Arabic locale prints decimals with "٫").

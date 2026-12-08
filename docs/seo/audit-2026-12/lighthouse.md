# Lighthouse mobile baseline (2026-12-08)

Default mobile emulation, simulated 4G throttling, production fluentia.academy, from one residential Mac (single run each; expect +-10% noise). INP is a field metric Lighthouse cannot measure; Total Blocking Time is the lab proxy. Raw JSON in `lighthouse/`.

| Page | Perf | A11y | BP | SEO | LCP | CLS | TBT (INP proxy) | FCP | Total JS KB | Image KB | Total KB |
|---|---|---|---|---|---|---|---|---|---|---|---|
| /guide/ | 95 | 100 | 100 | 100 | 2.2 s | 0 | 110 ms | 2.2 s | 205 | 3 | 321 |
| /guide/pricing | 94 | 100 | 100 | 100 | 2.4 s | 0 | 120 ms | 2.4 s | 205 | 3 | 323 |
| / | 46 | 100 | 96 | 100 | 4.8 s | 0 | 4,670 ms | 1.8 s | 679 | 226 | 1432 |
| /join | 99 | 100 | 100 | 100 | 1.2 s | 0 | 130 ms | 1.2 s | 502 | 0 | 681 |
| /journal/first-ten-minutes | 79 | 100 | 100 | 100 | 4.7 s | 0 | 190 ms | 1.9 s | 634 | 17 | 1108 |
| /private | 73 | 97 | 100 | 100 | 7.7 s | 0 | 110 ms | 1.3 s | 605 | 165 | 1200 |
| /verbs | 94 | 100 | 100 | 100 | 1.6 s | 0 | 240 ms | 1.6 s | 508 | 2 | 819 |
| /work-english/medical | 98 | 96 | 100 | 69 | 1.3 s | 0 | 170 ms | 1.3 s | 574 | 2 | 851 |

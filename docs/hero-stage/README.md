# Homepage hero stage (2026-12-22)

The first screen of `/`. Spec: `SPEC.md` part A.

## Bring the previous hero back (one value)
`src/content/heroView.js`: `export const HOME_HERO = "stage"` -> `"phone"`, `npm run build`, push to `main`.
This restores the hero, its stylesheet and its preload. The header stays navy: it is site-wide (below) and not part of the switch. Checked on 2026-12-22 with the navy header: `"phone"` at 1440, 1024, 390 and 360 px, no gap, no horizontal scroll.
It does not change the headline A/B test (`src/content/heroTest.js`), and no other page reads it (`/home-dark`, `/home-v1`, `/join`).
Two small shared edits stay in either mode and change nothing by themselves: `[data-chat-avoid]` in `src/chat/launcher.js`, and the `heroSlot` prop in `NextLanding.jsx`.

## Files
| File | What |
|---|---|
| `src/pages/preview-light/HeroStage.jsx` | copy column, stage, three scenes, autoplay |
| `src/pages/preview-light/hero-stage.css` | all styles, prefix `hstg` (not `hs-`, which `dawn.css` already uses) |
| `src/pages/preview-light/PreviewLight.jsx` | picks the hero from `HOME_HERO` |

## Behaviour
- Prerendered in its finished first scene. One round meeting -> interview -> travel -> meeting (6.5 s each, the correction appears after 1.3 s), then it stops.
- Waits while the pointer or focus is on the stage, while it is off screen and while the tab is hidden. A tap on a tab or on the phone stops it for good.
- Reduced motion: no autoplay, corrections shown at once.
- Analytics: `hero_scene_select {scene}`, only when the visitor taps.
- The card keeps one height across the three scenes (the three answers share one grid cell).

## Header (part B)
One navy bar on every page of the light system, same before and after scrolling. 68 px high below 1024 px, 84 px from 1024 px (plus the safe area); `--il-head-h` and `--hstg-head` carry it.

| Pages | Style |
|---|---|
| React light pages and static guides/articles (`.il-header`) | `src/inner-light/il.css` |
| Homepage (`Header.jsx` under `.theme-light`) and its phone sheet | `src/pages/preview-light/sections.css` |

`theme-color` is `#0F1B2D` (`HEADER_THEME_COLOR` in `src/inner-light/routes.js`; the static template has its own copy) wherever that header shows, so the phone's status area matches it. The page ground stays cream; `/checkout`, `/status`, `/support/` and `/mac/` have no such header and stay cream. iOS 26 Safari ignores `theme-color` and tints from the fixed bar itself.

## Outside the hero
- From 1024 px up, `hero-stage.css` moves the first-visit cookie card to the copy side so it does not sit on the gold card.

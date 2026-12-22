# Homepage hero stage (2026-12-22)

The first screen of `/`. Spec: `SPEC.md` part A.

## Bring the previous hero back (one value)
`src/content/heroView.js`: `export const HOME_HERO = "stage"` -> `"phone"`, `npm run build`, push to `main`.
This restores the hero, its stylesheet, its preload and the header colours it had. Checked on 2026-12-22: with `"phone"`, `/?h=a` and `/?h=b` at 1440x900 and 390x844 match the unmodified build pixel for pixel.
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

## Outside the hero
- The header colours at the top of `hero-stage.css` are a stopgap for the homepage only; the site-wide navy header (part B) replaces that block.
- From 1024 px up, `hero-stage.css` moves the first-visit cookie card to the copy side so it does not sit on the gold card.

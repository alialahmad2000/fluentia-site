# «مجلة طلاقة» → carousels (TikTok photo mode + Instagram)

Turns journal articles into ready-to-post carousels. Standalone: it never runs the site build.

```bash
cd tools/carousels && npm install        # once: playwright-core (drives the system Chrome)
node tools/carousels/render.mjs          # lint + render all + captions + index.html + 00-POSTING-PLAN.md
node tools/carousels/render.mjs 03       # one carousel (03 07 → several)
node tools/carousels/render.mjs --check  # lint only: forbidden words, prices, slide word counts, captions
node tools/carousels/render.mjs --sheet  # rebuild captions / index.html / plan without rendering
```

Output goes to `~/Downloads/fluentia-carousels/` (override with `--out`). Never into the repo.
Each carousel gets `4x5/` (1080×1350, Instagram), `9x16/` (1080×1920, TikTok) and `caption.txt`.

## Next issue

1. Add `content/NN-<slug>.json`. Copy an existing one; `article` must be a slug in `src/content/journal/index.js`.
2. Slide types: `cover` (variants `photo` / `frame` / `split` / `type`), `text`, `swap`, `phrases`, `myth`,
   `list`, `step`, `punch`, `dialog`, `stress`, `pairs`, `timeline`, `verdict`, `cta`. See `lib/template.mjs`.
3. Inline markup: `{{English}}` → LTR span · `**bold**` · `==lime marker==`.
4. Images: names from `public/images/journal/gallery/` (`plate-<slug>`, `scene-clock`, `cover`).
   The `-post` / `-story` crop is picked per size.
5. Set `issue` / `start` in `plan.json`, then run `node tools/carousels/render.mjs` and fix every `!` warning.

## Rules the linter enforces

- No prices, ever. The CTA wording is fixed in the template.
- Forbidden words: معهد، دورة، مذهل، مميز، استثنائية، الأفضل، حبيبتي، كلاس تجريبي.
- About 25 Arabic words per body slide, and TikTok caption text ≤ 150 characters before hashtags.

## Writing rule (Ali, Nov 2026)

Every Arabic line must be something a normal Saudi would actually say to a colleague.
No literal translation from English, no abstract metaphors that need explaining, no formal/literary phrasing.
(Rejected example: «الصمت الطويل هو اللي يُقرأ غياب». Approved: «تقاطع بأدب؟ عادي. تسكت طول الاجتماع؟ كأنك ما حضرت.»)

## Issue 2 + reels (Dec 2026)

Issue 2 is `content/19…32` (`"issue": "2"`), one a day at 1:00 PM from 5 Dec 2026.
Its settings live in `plan.json → issues["2"]` (start date, daily rhythm, max 5 hashtags) on top of the base plan.
Issue 1 keeps `00-POSTING-PLAN.md` / `index.html`; every other issue writes `00-POSTING-PLAN-issue-N.md` / `index-issue-N.html`.
The angles deliberately don't repeat issue 1, and no two days in a row come from the same article.

Captions now have three parts: TikTok title (`caption.tiktok`), TikTok description (`caption.desc` + the
article line), and the long Instagram caption (`caption.hook` + `lines` + CTA). `captions(c, plan)` in
`lib/package.mjs` returns `{ tiktok, instagram }` as plain text for schedulers.

### Reels

```bash
node tools/carousels/reel.mjs 19                # → ~/Downloads/fluentia-carousels/<folder>/reel-9x16.mp4
node tools/carousels/reel.mjs 19 20 21 --qa DIR  # several, one at a time + a contact sheet per reel
node tools/carousels/reel.mjs --plan 19 20       # timing only (no render)
```

- Which slides go in: the `"reel"` array in the carousel JSON (1-based, must start at 1 and end at the CTA).
  Pick 5–6 so the reel lands at 35–50 s; check with `--plan` first.
- The cover is shown as a type cover (no photo). Text arrives step by step (headlines word by word,
  English runs whole), wrong lines get struck through on screen, slides change with a bottom-up wipe.
- Pacing: each step holds max(2 s, 0.3 s × Arabic words + 1 s); the end card holds ≥ 2.6 s.
- Sound: a soft synthesised pad + UI ticks (`lib/audio.mjs`). No voice. Normalised to −14 LUFS,
  true peak ≤ −1 dBTP (two-pass loudnorm).
- Output: 1080×1920, 30 fps, H.264 High yuv420p, AAC 48 kHz. Frames are piped straight into ffmpeg,
  so nothing piles up on disk. Needs `ffmpeg` on PATH.
- Every slide is checked in the page before encoding: text inside y 190–1590, nothing spilling sideways,
  no shadow / glow / gradient / blur / blend, English runs LTR. Any problem prints as `!` and the reel is marked CHECK.
- Files: `reel.mjs` (driver), `lib/reel-runtime.js` (in-page timeline, seek, checks), `lib/audio.mjs`,
  `lib/assets.mjs` (fonts / logo / images, shared with `render.mjs`).

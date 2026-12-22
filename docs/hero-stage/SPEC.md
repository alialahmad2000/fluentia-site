# Fluentia homepage: new hero left side, navy header, chat look, chat outage recovery

**Run with:** Opus 5.6 · effort **high** · new session
**Repo:** `alialahmad2000/fluentia-site` (fluentia.academy). Part D also touches `alialahmad2000/fluentia-lms` / Supabase `nmjexpuycmqcxuxljier`.
**Mode:** fully autonomous: build, look at it in a real browser, polish, commit, push, verify live, report. Do not stop to ask Ali.

---

## 0. Start

- Read the site `CLAUDE.md` and the README "Routing" section.
- Work in a fresh worktree from the latest `origin/main`. The clone in `~/projects/fluentia-site` is hundreds of commits behind, so don't use it. Other sessions push to this repo: rebase before every push, stage exact paths, never force-push.
- Take before screenshots of `/`, `/prices`, one guide page and one article at 1440x900, 1280x720 and 390x844.
- Files: `src/pages/next/DawnHero.jsx` (`PreviewHeroView`, `Scene`, `Cards`), `src/pages/next/Header.jsx`, `src/pages/next/dawn.css`, `next.css`, `menu.css`, `src/pages/preview-light/PreviewLight.jsx`, `tokens.css`, `sections.css`, `src/inner-light/*`, `scripts/guide/light-template.mjs`, `src/chat/*`.
- **The approved design is in the appendix as working source** (canvas: https://claude.ai/artifact/PZ9RmmWz1ynnxQ2UbfVCD8). Match its proportions, colours, spacing and copy. Rebuild it properly in the site's own components and CSS. Don't paste the `<x-dc>` format into the site.

## Part A. Hero

**Idea.** The headline says «في الاجتماع، والمقابلة، والسفر». The left side now shows exactly that: a person answers in English in one of those three situations and gets the mistake corrected and explained in Arabic. It replaces the dark app screenshot and the three small floating cards.

**Shape**
- The header and the left side are one flat navy shape (`#0F1B2D`). The copy sits on the cream panel (`#FAF8F4`) whose top-left corner is rounded (56 px desktop, 34 px phone) where it meets the navy.
- Desktop (1024 px and up): copy right, stage left at about 46% of the width, running to the left and bottom edges of the hero. Hero height `clamp(640px, 100svh, 900px)`. The phone is cropped by the bottom edge on purpose.
- At 1280x720 the tabs and the whole gold card must be visible without scrolling.
- Above 1440 px the stage grows with the screen, and the copy keeps its present content width.
- Below 1024 px: copy first, then the stage full width, about 640 px high.
- Large Fluentia F behind the phone in one flat tone (`#1A2A43`), using `MARK_PATHS` from `src/lib/brandMark.js`.

**The three scenes** (copy exactly)

| Tab | Asked by | Question | Answer with correction | Explanation |
|---|---|---|---|---|
| في الاجتماع | مديرك يسألك | When will the report be ready? | I ~~am~~ expect it to be ready by tomorrow. | expect فعل، فما نحط قبله am. |
| في المقابلة | مسؤول التوظيف يسألك | Tell me about your experience. | I have 5 years **of** experience in sales. | نقول years of experience، ولا ننسى of. |
| في السفر | موظف الفندق يسألك | Do you have a reservation? | Yes, I booked ~~since~~ two weeks **ago**. | مع الماضي نقول ago بعد المدة، مو since قبلها. |

The phone's title, progress, phrases and the «مثال توضيحي» label are in the appendix. Keep that label visible on every size, because the screen is an illustration.

**Motion**
- On a scene change the waveform settles, the sentence first appears with its mistake on a grey card, then about 1.3 s later the card turns gold, the wrong word is struck, the missing word appears and the explanation fades in. Make it feel precise and calm, with no bounce.
- Plays through the three scenes once on its own (about 6.5 s each), returns to the first and stops. It also stops for good when the visitor taps a tab, and pauses on hover, on focus, when off screen and when the tab is hidden.
- `prefers-reduced-motion`: no autoplay, final state at once.
- The card height never changes between scenes, so nothing jumps.
- Remove the old mouse parallax from this hero.

**Behaviour**
- Tabs are real buttons with `aria-pressed`, 44 px high, keyboard usable.
- The play circle and «قلها مرة ثانية» inside the phone are drawings, not buttons: hide them from assistive technology and give no hover state. Tapping anywhere on the phone moves to the next scene.
- English text has `lang="en" dir="ltr"`. Isolate English words inside the Arabic explanations.
- Event `hero_scene_select` with the scene name, through the existing tracking helper, only on a visitor's tap.

**Performance**
- It is HTML, CSS and SVG. No image, no new dependency.
- Remove the `/home/dawn/plan-*` preload, the inline preview image and the old scene code from the live homepage. Check who else uses them (`/home-v1`, `/join`) before deleting any file.
- Scene 1 in its finished state is in the prerendered HTML, so the hero is complete before JavaScript. No layout shift, no flash.
- LCP must be the same or better than before. Measure both.

**Do not change:** the headline A/B test and its switch, both headlines, the H1 markup, the copy, links, `data-cta` values, trust logos and their note, metadata, JSON-LD, prices. The headline must fit on one line at 390 px and 1440 px for variant B, and wrap well for the longer variant A. Check both with `?h=a` and `?h=b`. Record this layout change and its date in `docs/homepage-swap/AB-TEST.md`, since it affects the reading of the test.

## Part B. Header

- Navy `#0F1B2D`, links `#E3E8EF`, «دخول الطلاب» quieter `#C3CCD8`, wordmark cream, gold «اشترك الحين» with navy text. The same before and after scrolling, with no shadow or blur.
- The current page's link is marked with a thin gold underline. Hover and focus are clearly visible on navy.
- Apply it to every public page that uses the light system: React pages, `inner-light` shell pages and static guide pages, so the site has one header. The rounded cream corner belongs to the homepage hero only.
- Phone menu sheet: keep its structure and make its top row match.
- Leave `/checkout`, `/join`, `/start`, the careers chat and the level test in progress as they are if they have their own header.
- Check every sticky section bar and page progress bar that sits under the header. No gap, no colour clash, no text hidden beneath it.

## Part C. «راسلنا» look

Ali's complaint: the open panel is the same cream as the page, so it blends in and looks messy over the hero.

- Panel solid white, border `1px solid #C3CCD8`, 22 px radius, one soft neutral shadow, no glow.
- Desktop: a flat navy dim (`rgba(15,27,45,.45)`) over the page while it is open. Clicking it, Esc or × closes. No scroll jump when opening or closing. On phones it stays a full-height sheet.
- White header with navy text instead of the navy block. Desktop width about 372 px.
- **Compact height:** the panel is only as tall as its content, up to `min(620px, 100vh - 48px)`, then the messages scroll. No large empty area above a short conversation.
- Visitor bubble navy, team bubble `#F1F3F6`, system note plain small grey text, send button navy.
- Launcher: white with navy text and a 1.5 px navy border, so it reads on the navy stage and on cream pages.
- Check both states: new conversation and a returning conversation with several messages. No change to logic, copy, storage or security.

## Part D. Messages stored during an outage

**First check whether this is already done** (`docs/site-chat/REPORT.md` in the LMS repo and recent commits). If it is, skip it and say so.

- Messages stored in KV (`chat:` prefix) come into the platform by themselves within about 5 minutes of Supabase recovering.
- Each one raises the normal staff notification and staff email, marked «وصلت أثناء العطل», with the time the visitor really wrote it.
- Reuse the replay logic and its idempotency: two runs never make two messages. Cover stored register-form leads too if the same job can do it safely. Keep the QA entry `qa_p0_outage` out of real data.
- Lightest mechanism possible. It must not depend on this Mac, must do almost nothing when nothing is stored, and must never expose the service role key to the browser or the repo. Set needed secrets yourself from keys already on this Mac and never print them.
- Test with QA data in a simulated outage, then clean up.

## Style rules

Flat solid colours only: no gradients, glows, glass, floating stat cards, emoji or decorative icons. No founder or personal name. No claims, numbers or results beyond the copy given here.

## Check before shipping

1. Look at real screenshots, not only code: `/` at 1920x1080, 1440x900, 1440x740, 1280x720, 1024x768, 768x1024, 390x844 and 360x740, in Chromium and WebKit, all three scenes, both headline variants, chat closed and open.
2. Compare with the approved design side by side and fix every visible difference. Then do one more pass on spacing, alignment and type, as this is the most important screen on the site.
3. Launcher never covers the gold card, the tabs or a button.
4. Header on `/prices`, `/private`, `/business`, `/stories`, `/about`, a guide page and an article, at the top and scrolled.
5. Text contrast AA, keyboard only, reduced motion, no console errors, no horizontal scroll.
6. LCP and layout shift before and after.

## Ship

Part A to C first as one visible release, then Part D.

```bash
git fetch origin && git rebase origin/main
git add <exact paths>
git commit -m "feat(home): interactive hero stage, navy header, clearer chat panel"
git push origin HEAD:main
```

Follow each repo's `CLAUDE.md` for build gates and deploys, and confirm the live page by its content. Keep the old hero easy to restore with one switch, and note how in `docs/`. Save after screenshots to `~/Downloads/fluentia-hero-live/`.

**Final message to Ali: short, in simple Saudi Arabic.** What is live, where the screenshots are, and anything that did not work. No tables, no code.

---

# Appendix: approved design source (reference only)

`{{name}}` values come from the script at the bottom of each file. `/_blob/b532…` is `/brand/fluentia-mark.svg`. `/_blob/69ed…` stands for the existing trust logos component, so keep the real one.

## Left side

```html
<!doctype html>
<html lang="ar">
<head>
<meta charset="utf-8">
<title>Hero left side</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kufam:wght@700;800&family=Readex+Pro:wght@400;500;600;700&display=swap">
<style>
body{margin:0}
</style>
</helmet>
<div dir="rtl" style="position: relative; width: {{w}}; height: {{h}}; overflow: hidden; box-sizing: border-box; background: #0F1B2D; color: #FAF8F4; font-family: 'Readex Pro', Tajawal, sans-serif; display: flex; flex-direction: column; align-items: center">
  <svg aria-hidden="true" viewBox="215.68 182.32 154.72 194.56" style="position: absolute; left: {{markLeft}}; top: {{markTop}}; width: {{markW}}; height: auto; fill: #1A2A43">
    <path d="M218.6 265.1C218.6 263 218.5 261.1 218.6 259.1C218.8 248.7 218.1 238.1 219.6 227.8C222.3 208 232.9 193.6 252.1 186.6C256.5 185 261.4 184.5 266.1 184.5C299.3 184.3 332.5 184.4 365.7 184.4L367.6 184.6C369.6 191.5 367.3 197.9 365.2 204C360 218.7 350.1 229 334.7 231.9C325.4 233.7 315.6 233.4 306.1 233.4C291.3 233.5 276.4 232.2 261.6 233.2C241.3 234.6 226.5 244.4 219.8 264.6Z"></path>
    <path d="M320.9 240.4C302.5 240.4 284.1 240.3 265.8 240.4C243 240.8 224 256 219.8 280.9C217.4 294.3 218.3 308.3 217.7 323.1C221 317 223 311.6 226.4 307.2C234.1 297.2 245 290 260.6 289.3C276 289.6 287.4 289.9 298.1 285.5C315.2 278.5 323.7 259.7 324.6 243.2C324.7 240.3 322.9 240.4 320.9 240.4Z"></path>
    <path d="M218.4 375L218.4 347.2C218.5 330.4 225 316.3 237.9 305.6C243.9 300.5 250.9 297.2 259 297L261.6 299.2C261.4 310.2 261.6 321.2 260.5 332.2C259.7 340 253.8 344.7 246.6 347.2C232.9 352 224.2 361.7 218.4 375Z"></path>
  </svg>

  <div role="group" aria-label="اختر الموقف" style="position: relative; display: flex; gap: 6px; margin-top: {{tabsTop}}; padding: 5px; border-radius: 999px; background: #1A2A43">
    <sc-for list="{{tabs}}" as="t" hint-placeholder-count="3">
      <button type="button" onClick="{{t.pick}}" aria-pressed="{{t.on}}" style="min-height: 44px; padding: 0 {{tabPad}}; border: 0; border-radius: 999px; background: {{t.bg}}; color: {{t.fg}}; font: 600 15px 'Readex Pro', sans-serif; cursor: pointer">{{t.label}}</button>
    </sc-for>
  </div>

  <div style="position: relative; margin-top: 30px; width: {{phoneW}}; height: 760px; flex: none; box-sizing: border-box; padding: 9px; border-radius: 50px 50px 0 0; background: #DDE3EA">
    <div style="height: 100%; box-sizing: border-box; border-radius: 41px 41px 0 0; background: #FFFFFF; color: #0F1B2D; padding: 26px 20px 0; display: flex; flex-direction: column">
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 15px"><span style="font-weight: 600">{{s.title}}</span><span style="color: #5F6B7E">{{s.count}}</span></div>
      <div aria-hidden="true" style="height: 5px; border-radius: 9px; background: #E8ECF1; margin-top: 12px"><div style="width: {{s.pct}}; height: 5px; border-radius: 9px; background: #0F1B2D"></div></div>

      <div style="margin-top: 26px; display: flex; justify-content: space-between; font-size: 13.5px; color: #5F6B7E"><span>{{s.who}}</span><span>مثال توضيحي</span></div>
      <p dir="ltr" lang="en" style="margin: 6px 0 0; text-align: left; font-size: 21px; line-height: 1.4; font-weight: 500; min-height: 59px">{{s.q}}</p>

      <div style="margin-top: 20px; display: flex; align-items: center; gap: 12px; direction: ltr">
        <span aria-hidden="true" style="flex: none; width: 44px; height: 44px; border-radius: 50%; background: #0F1B2D; display: grid; place-items: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M8 5v14l11-7z"></path></svg></span>
        <span aria-hidden="true" style="flex: 1; display: flex; align-items: center; gap: 3px; height: 40px">
          <sc-for list="{{bars}}" as="b" hint-placeholder-count="26"><i style="flex: 1; height: {{b.h}}; border-radius: 3px; background: {{b.c}}; transition: height .45s ease"></i></sc-for>
        </span>
        <span style="font-size: 13.5px; color: #5F6B7E">0:04</span>
      </div>

      <div style="position: relative; margin: 24px -{{over}} 0; padding: 22px 26px 22px; border-radius: 22px; background: {{card.bg}}; color: #0F1B2D; transition: background .35s ease">
        <p dir="ltr" lang="en" style="margin: 0; text-align: left; font-size: {{cardFont}}; line-height: 1.38; font-weight: 600; min-height: 2.76em">
          <sc-for list="{{s.parts}}" as="p" hint-placeholder-count="4"><span style="white-space: pre-wrap; text-decoration: {{p.deco}}; text-decoration-thickness: 3px; text-underline-offset: 6px; color: {{p.color}}; display: {{p.show}}">{{p.t}}</span></sc-for>
        </p>
        <p style="margin: 12px 0 0; padding-top: 12px; border-top: 1px solid {{card.line}}; font-size: 16px; line-height: 1.7; opacity: {{card.note}}; transition: opacity .35s ease">{{s.why}}</p>
      </div>

      <div style="margin-top: 22px; display: flex; justify-content: center; align-items: center; gap: 10px; min-height: 52px; border-radius: 999px; background: #0F1B2D; color: #FFFFFF; font-size: 16px; font-weight: 600">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5 11a7 7 0 0 0 14 0M12 18v3"></path></svg>
        قلها مرة ثانية
      </div>
      <p style="margin: 24px 0 4px; font-size: 13.5px; color: #5F6B7E">{{s.next}}</p>
      <sc-for list="{{s.more}}" as="m" hint-placeholder-count="2"><p dir="ltr" lang="en" style="margin: 0; padding: 11px 0; text-align: left; font-size: 16px; font-weight: 500; border-bottom: 1px solid #E8ECF1">{{m}}</p></sc-for>
    </div>
  </div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"compact":{"editor":"boolean","default":false},"$preview":{"width":664,"height":776}}'>
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { i: 0, done: true }; }
  componentDidMount() {
    this.rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
    this.loop = setInterval(() => { if (!(this.rm && this.rm.matches) && !this.touched) this.go((this.state.i + 1) % 3); }, 6500);
  }
  componentWillUnmount() { clearInterval(this.loop); clearTimeout(this.t); }
  go(i) {
    clearTimeout(this.t);
    if (this.rm && this.rm.matches) { this.setState({ i, done: true }); return; }
    this.setState({ i, done: false });
    this.t = setTimeout(() => this.setState({ done: true }), 1300);
  }
  renderVals() {
    const c = this.props.compact === true || this.props.compact === 'true';
    const { i, done } = this.state;
    const S = [
      { tab: 'في الاجتماع', title: 'تدريب الاجتماع', count: '2 من 5', pct: '40%', who: 'مديرك يسألك', q: 'When will the report be ready?', parts: [['I '], ['am', 'x'], [' expect it to be ready by tomorrow.']], why: 'expect فعل، فما نحط قبله am.', next: 'جمل تفيدك في الاجتماع', more: ['Could you walk me through it?', 'Let me get back to you on that.', 'I see your point.'] },
      { tab: 'في المقابلة', title: 'تدريب المقابلة', count: '3 من 5', pct: '60%', who: 'مسؤول التوظيف يسألك', q: 'Tell me about your experience.', parts: [['I have 5 years '], ['of ', 'n'], ['experience in sales.']], why: 'نقول years of experience، ولا ننسى of.', next: 'جمل تفيدك في المقابلة', more: ['I led a team of six people.', 'What does success look like here?', 'I work well under pressure.'] },
      { tab: 'في السفر', title: 'تدريب السفر', count: '4 من 5', pct: '80%', who: 'موظف الفندق يسألك', q: 'Do you have a reservation?', parts: [['Yes, I booked '], ['since', 'x'], [' two weeks '], ['ago', 'n'], ['.']], why: 'مع الماضي نقول ago بعد المدة، مو since قبلها.', next: 'جمل تفيدك في الفندق', more: ['Could I get a late checkout?', 'Is breakfast included?', 'Could you call me a taxi?'] }
    ];
    const s = S[i];
    const hs = [10, 18, 28, 14, 34, 22, 12, 30, 38, 20, 12, 26, 34, 16, 24, 36, 18, 10, 22, 32, 14, 26, 18, 30, 12, 8];
    return {
      w: '100%', h: '100%', tabsTop: c ? '24px' : '34px', tabPad: c ? '15px' : '22px', phoneW: c ? '318px' : '356px', over: c ? '40px' : '92px', cardFont: c ? '22px' : '28px',
      markLeft: c ? '-60px' : '-70px', markTop: c ? '90px' : '110px', markW: c ? '380px' : '620px',
      tabs: S.map((x, k) => ({ label: x.tab, on: k === i, bg: k === i ? '#FAF8F4' : 'transparent', fg: k === i ? '#0F1B2D' : '#D5DCE6', pick: () => { this.touched = true; this.go(k); } })),
      s: { ...s, parts: s.parts.map(([t, k]) => ({ t, show: k === 'n' && !done ? 'none' : 'inline', deco: k === 'x' && done ? 'line-through' : k === 'n' ? 'underline' : 'none', color: k === 'x' && done ? '#8A5A12' : '#0F1B2D' })) },
      bars: hs.map((h, k) => ({ h: hs[(k + i * 5) % 26] + 'px', c: k < 17 ? '#0F1B2D' : '#C9D1DB' })),
      card: { bg: done ? '#F2B544' : '#E8ECF1', line: done ? '#C98F22' : '#CBD3DD', note: done ? 1 : 0 }
    };
  }
}
</script>
</body>
</html>
```

## Whole first screen, with the chat panel

```html
<!doctype html>
<html lang="ar">
<head>
<meta charset="utf-8">
<title>Homepage first screen</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kufam:wght@700;800&family=Readex+Pro:wght@400;500;600;700&display=swap">
<style>
body{margin:0}
a{color:inherit;text-decoration:none}a:hover{color:inherit}
</style>
</helmet>
<div dir="rtl" style="position: relative; width: 1440px; height: 860px; overflow: hidden; background: #0F1B2D; color: #0F1B2D; font-family: 'Readex Pro', Tajawal, sans-serif">
  <header style="height: 84px; box-sizing: border-box; padding: 0 64px 0 48px; display: flex; align-items: center; gap: 34px; color: #FAF8F4">
    <a href="#top" style="display: flex; align-items: center; gap: 12px; margin-left: auto"><img src="/_blob/b53214eba11582cd695a48f2b29ca5dd" alt="" style="width: 30px; height: 38px"><span style="font-family: Kufam, sans-serif; font-weight: 800; font-size: 27px">طلاقة</span></a>
    <nav aria-label="الصفحات" style="display: flex; align-items: center; gap: 32px; font-size: 16px; color: #E3E8EF">
      <a href="#p">الأسعار</a><a href="#v">التدريب الفردي</a><a href="#b">للشركات</a><a href="#l">اختبار المستوى</a><a href="#s">قصص طلابنا</a><a href="#a">من نحن</a>
    </nav>
    <a href="#in" style="margin-right: auto; font-size: 15px; color: #C3CCD8">دخول الطلاب</a>
    <a href="#buy" style="min-height: 46px; padding: 0 24px; display: flex; align-items: center; border-radius: 999px; background: #F2B544; color: #0F1B2D; font-size: 16px; font-weight: 700">اشترك الحين</a>
  </header>

  <main style="position: absolute; top: 84px; bottom: 0; right: 0; left: 0; display: flex">
    <section style="width: 776px; box-sizing: border-box; background: #FAF8F4; border-top-left-radius: 56px; padding: 0 64px 0 48px; display: flex; flex-direction: column; justify-content: center">
      <p style="margin: 0; font-size: 16px; font-weight: 600; color: #4A5568">أكاديمية طلاقة · دورات إنجليزي أونلاين</p>
      <h1 style="margin: 14px 0 0; font-family: Kufam, sans-serif; font-weight: 800; font-size: 66px; line-height: 1.25; white-space: nowrap">انجلش <span style="color: #9A5B0B">يبيض وجهك</span></h1>
      <p style="margin: 10px 0 0; font-size: 25px; line-height: 1.6; font-weight: 600">في الاجتماع، والمقابلة، والسفر.</p>
      <p style="margin: 20px 0 0; max-width: 560px; font-size: 19px; line-height: 1.85; color: #4A5568">حصص مباشرة مع مدربين سعوديين، وممارسة للمحادثة مع مرشدين أكاديميين، ومنصة تتمرّن فيها من جوالك بين الحصص.</p>
      <div style="margin-top: 30px; display: flex; align-items: center; gap: 28px; font-size: 16px">
        <a href="#packages" style="min-height: 60px; padding: 0 34px; display: flex; align-items: center; gap: 12px; border-radius: 999px; background: #F2B544; font-size: 18px; font-weight: 700">شوف الباقات <span aria-hidden="true">←</span></a>
        <a href="#test" style="text-decoration: underline; text-decoration-color: #C9C2B4; text-underline-offset: 7px">اختبر مستواك مجاناً</a>
        <a href="#adults" style="text-decoration: underline; text-decoration-color: #C9C2B4; text-underline-offset: 7px; color: #4A5568">تعلّم الإنجليزي للكبار أونلاين</a>
      </div>
      <p style="margin: 14px 0 0; font-size: 15px; color: #4A5568">اشتراك شهري · تلغي التجديد أي وقت</p>
      <p style="margin: 44px 0 0; font-size: 15px; font-weight: 600; color: #4A5568">طلابنا يعملون ويدرسون في:</p>
      <img src="/_blob/69ed4a5f46f36d4fff99948a0001753f" alt="وزارة الداخلية، وزارة التجارة، جامعة الملك سعود، وزارة العدل، جامعة الملك عبدالعزيز" style="margin-top: 14px; width: 556px; height: auto">
      <p style="margin: 14px 0 0; font-size: 13.5px; color: #5F6B7E">بعض طلابنا يعملون أو يدرسون في هذه الجهات، ولا يعني ذلك وجود شراكة أو اعتماد منها.</p>
    </section>
    <div style="position: relative; width: 664px; height: 776px">
      <dc-import name="Stage" hint-size="664px,776px"></dc-import>
    </div>
  </main>

  <sc-if value="{{closed}}" hint-placeholder-val="{{ true }}">
    <button type="button" onClick="{{toggle}}" style="position: absolute; left: 24px; bottom: 24px; min-height: 52px; padding: 0 22px; display: flex; align-items: center; gap: 10px; border: 0; border-radius: 999px; background: #FFFFFF; color: #0F1B2D; font: 600 16px 'Readex Pro', sans-serif; cursor: pointer"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H11l-5 4v-4H4z"></path></svg>راسلنا</button>
  </sc-if>
  <sc-if value="{{open}}" hint-placeholder-val="{{ false }}">
    <div style="position: absolute; inset: 0; background: rgba(15,27,45,.45)"></div>
    <section aria-label="راسلنا" style="position: absolute; left: 24px; bottom: 24px; width: 372px; border-radius: 22px; overflow: hidden; background: #FFFFFF; border: 1px solid #C3CCD8; box-shadow: 0 18px 44px rgba(8,15,27,.34)">
      <div style="display: flex; align-items: flex-start; padding: 20px 22px 0"><div style="flex: 1"><h2 style="margin: 0; font-size: 21px; font-weight: 700">راسلنا</h2><p style="margin: 4px 0 0; font-size: 15px; color: #4A5568">اكتب سؤالك ونرد عليك خلال 24 ساعة.</p></div>
        <button type="button" onClick="{{toggle}}" aria-label="إغلاق" style="width: 44px; height: 44px; margin: -8px 0 0 -10px; border: 0; background: none; color: #0F1B2D; cursor: pointer"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l12 12M15 3L3 15"></path></svg></button></div>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; padding: 20px 22px">
        <button type="button" style="min-height: 44px; padding: 0 16px; border: 1px solid #C9D1DB; border-radius: 999px; background: #FFFFFF; color: #0F1B2D; font: 500 15px 'Readex Pro', sans-serif">عندي سؤال عن الباقات</button>
        <button type="button" style="min-height: 44px; padding: 0 16px; border: 1px solid #C9D1DB; border-radius: 999px; background: #FFFFFF; color: #0F1B2D; font: 500 15px 'Readex Pro', sans-serif">أنا طالب عندكم</button>
        <button type="button" style="min-height: 44px; padding: 0 16px; border: 1px solid #C9D1DB; border-radius: 999px; background: #FFFFFF; color: #0F1B2D; font: 500 15px 'Readex Pro', sans-serif">راسلتكم قبل وما وصلني رد</button>
      </div>
      <div style="display: flex; gap: 10px; padding: 14px; border-top: 1px solid #E3E8EF"><input aria-label="رسالتك" placeholder="اكتب رسالتك هنا" style="flex: 1; min-width: 0; min-height: 48px; box-sizing: border-box; padding: 0 18px; border: 1px solid #AAB4C2; border-radius: 999px; font: 400 16px 'Readex Pro', sans-serif"><button type="button" aria-label="أرسل" style="width: 48px; height: 48px; border: 0; border-radius: 50%; background: #0F1B2D; color: #FFFFFF"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"></path></svg></button></div>
    </section>
  </sc-if>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"chatOpen":{"editor":"boolean","default":false},"$preview":{"width":1440,"height":860}}'>
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { o: null }; }
  renderVals() {
    const open = this.state.o ?? (this.props.chatOpen === true || this.props.chatOpen === 'true');
    return { open, closed: !open, toggle: () => this.setState({ o: !open }) };
  }
}
</script>
</body>
</html>
```

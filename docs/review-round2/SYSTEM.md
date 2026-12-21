# SYSTEM.md: the reading system (round 2)

For anyone restructuring a page. You can use everything here without reading the source.
Built in P2 (reading). P3 adds navigation and P4 adds packages to this same file.

**The problem it solves:** pages read as dumped text. People skim. A visitor should get the point of any screen in
5 seconds, and enjoy reading the rest.

**The rule that never bends:** nothing is removed. Headings, FAQ wording, links, numbers and body text stay. You may split,
reorder inside a section, turn text into a list / table / steps, emphasise, and add labels.

## The two page systems

| | Where | How you use a component |
|---|---|---|
| **Markdown pages** | `content/guide/*.md`, `content/emails/*.md`, built by `scripts/build-guide.mjs` | a `:::name … :::` block |
| **React pages** | `src/pages/*` inside `<LightPage>` | `import { Callout, … } from "../inner-light"` |

Both print the same HTML and use one stylesheet, `src/inner-light/il.css`. Never style a component from a page's own CSS.
The homepage `/` is separate and does not load any of this.

**The page to copy from:** `content/guide/private-training.md` (live: `/guide/private-training`). Every block it uses is
applied by hand, with the text unchanged.

## How to work through a page

1. Read a section. What is the one thing it says?
2. A paragraph over ~3 lines that lists things → a list, a table, `steps` or `compare`.
3. Numbers buried in a sentence → `stats`, or a table.
4. **Bold the 2–5 words that carry each paragraph.** Never a whole sentence, never a whole paragraph, not in every line.
5. A long section (over ~120 words) may open with a one-line `summary` that repeats what the section already says.
6. Stop. One or two components per section. A page where everything is boxed is as hard to read as one with no boxes.

Bold is always chosen by a person. There is no automatic bolding, on purpose.

## What you get for free on every page

- One type scale (table below), line length of about 60–70 characters, line height 1.9.
- H2s in articles sit on a flat sand band, so the eye lands on them while scrolling.
- **Long paragraphs are cut into 2–3 shorter ones**, only between sentences, never a word changed (over 300 characters).
- The opening answer becomes the «باختصار» box: first sentence larger, the rest under it.
- On landing pages a long hero intro becomes one lead sentence with smaller text under it.
- List items written `English sentence — عربي` print as two lines, the English left to right.
- Lists of 5 or more very short items flow in columns.
- Tables choose their own phone layout: short ones stay tables, others become label and value rows, and wide ones scroll
  with the first column pinned. A cell that is only a number or a price is heavier.
- Every H2 and H3 has an anchor offset under the fixed header (`--il-anchor`).

## Components

### Lead (a larger intro paragraph)
**Use:** the first lines of a section that needs an entrance. **Not:** twice in a section, or for text over 3 lines.
```md
:::lead
البرنامجان فرديان بالكامل. الفرق في **الإيقاع**، وفي **جلسات الممارسة**.
:::
```
```jsx
<Lead>البرنامجان فرديان بالكامل. الفرق في <b>الإيقاع</b>.</Lead>
```

### Callout (باختصار / مهم / نصيحة)
| kind | Label | Use | Not |
|---|---|---|---|
| `summary` | باختصار | one line at the top of a long section | anything the section does not already say |
| `important` | مهم | something the reader loses by missing. Navy, once or twice a page | selling points |
| `tip` | نصيحة | practical advice, or «if this is not you, go there» | general remarks (use `>`) |
```md
:::summary
المعلّم يقدّم الحصص الفردية، والمرشد يتابع التقدّم.
:::
```
```jsx
<Callout kind="summary">المعلّم يقدّم الحصص الفردية، والمرشد يتابع التقدّم.</Callout>
<Callout kind="tip" title="قبل المقابلة"><p>…</p><ul>…</ul></Callout>
```
Labels turn English on `lang: en` pages (React: `lang="en"`). A callout may hold paragraphs and lists.

### KeyPoint (the one sentence to remember)
**Use:** the sentence you would underline. **Not:** more than one per section, or over ~140 characters.
```md
:::key
المنهج يُبنى من مجال المتعلّم ومواقفه الحقيقية.
:::
```
```jsx
<KeyPoint>المنهج يُبنى من مجال المتعلّم ومواقفه الحقيقية.</KeyPoint>
```

### Steps (a real sequence)
**Use:** things done in order. **Not:** a list of features. Numbers mean order.
```md
:::steps
1. **اختبار المستوى** في 10 دقائق تقريباً.
2. **اختيار الباقة** حسب الهدف والوقت.
:::
```
For longer steps, give each a title. `### عنوان` stays a real H3; `**عنوان**` alone on its line is plain text.
```md
:::steps
### الخطوة الأولى
نص الخطوة.

### الخطوة الثانية
نص الخطوة.
:::
```
```jsx
<Steps items={[{ title: "اختبار المستوى", text: "في 10 دقائق تقريباً." }]} />            {/* row = side by side */}
```
If the titles were not headings before, use the `**…**` form (React: `level={0}`), so the page's outline does not change.

### StatStrip (3–6 numbers in one frame)
**Use:** the numbers that decide something. **Not:** 1–2 numbers, or numbers not in `docs/seo/FACTS.md`.
```md
:::stats
- 12 حصة | فردية كل شهر مع معلّم مخصّص
- 8 جلسات | ممارسة كل شهر
- 5 لقاءات | كل أسبوع
:::
```
Each line is `- number unit | what it counts`. The first word is the big number and the unit may be left out.
```jsx
<StatStrip items={[{ value: "12", unit: "حصة", label: "فردية كل شهر" }]} />
```
`StatStrip` is the same component as `Facts`.

### SectionHeading
Markdown: just `## العنوان`. React, in a section: `<SectionHeading title="…" lead="…" />` (same as `SectionHead`).
**Not:** `eyebrow` as a habit. Use it only when it tells the reader something the title does not.

### PullQuote (a line set large)
**Use:** something a real person said, or a strong line that is already on the page. **Not:** invented quotes.
```md
:::quote
النص كما قيل.
— الاسم
:::
```
```jsx
<PullQuote by="الاسم">النص كما قيل.</PullQuote>
```
Leave out the `—` line when nobody is quoted. Student quotes with a role use the existing `<Quote>`.

### Compare (2 or 3 options side by side)
**Use:** يناسب / لا يناسب, before / after, option A / option B. **Not:** more than 3 columns or long rows (use a table).
```md
:::compare
**يناسب من**

- يحتاج تدريباً مكثفاً على مجال محدد

**لا يناسب من**

- يبحث عن أرخص خيار
:::
```
```jsx
<Compare level={0} columns={[{ title: "يناسب من", body: <ul>…</ul> }, { title: "لا يناسب من", body: <ul>…</ul> }]} />
```
Titles follow the same rule as steps: `### …` is a real H3, `**…**` is plain text.

### Aside (a side remark)
**Use:** notes under a table, conditions, sources. Smaller and muted. **Not:** anything the reader must see.
```md
:::aside
الأيام في هذا الجدول توضيحية.
:::
```
```jsx
<Aside>الأيام في هذا الجدول توضيحية.</Aside>
```

### Note
Markdown `> text`, React `<aside className="il-note">`. A plain remark with no label.

### Tables
Markdown tables as usual. The first column is the row title, so put the thing being described there.
React: `<Table head rows label stack us />`.

## The hero standard

H1 (2 lines on desktop, up to 4 short ones on a phone) → «آخر تحديث» if the page has one → one short intro → one primary
and one secondary action → at most one stat strip → optionally one designed visual.
```jsx
<PageHead land
  crumbs={[{ href: "/", label: "الرئيسية" }, { label: "للشركات" }]}
  title="… H1 unchanged …"
  lead="جملة أو جملتان."
  actions={<><Button href="/checkout/asas?src=x">اشترك الحين</Button><Button variant="secondary" href="/level-test">اختبر مستواك</Button></>}
  facts={[{ value: "7", unit: "طلاب", label: "الحد الأقصى في القروب" }]}
  visual={<MyVisual />} />
```
- `land` is the larger landing size. Leave it out on articles.
- No single coloured word in the headline.
- Markdown articles get their hero from the template: H1, series and date, «باختصار». They have no buttons in the hero, on
  purpose: the reader came for an answer and the call to action is at the end. `layout: landing` pages do have the buttons.

## Build errors you may meet (markdown)

The build stops, with the file name or the block name, when: a block is not closed with `:::`; a block name is unknown; a
block is empty; blocks are nested; a `stats` line has no `|`; `compare` has fewer than 2 or more than 3 titles; `key`,
`lead` or `quote` hold a list. Two places take **no blocks**: the «أسئلة شائعة» section (its text is also the schema text)
and `layout: business` pages (`/business`). The first thing in a page must still be the plain answer paragraph.

`.md` mirrors and `llms-full.txt` print blocks as plain markdown, without the fences.

## Tokens (`src/inner-light/il.css`)

| Token | Value | For |
|---|---|---|
| `--il-fs-h1` / `--il-fs-h1-land` | 27–42px / 29–47px | page H1 / landing H1 |
| `--il-fs-h2` / `--il-fs-h2-doc` | 24–36px / 20.5–26px | section heading / heading inside an article |
| `--il-fs-h3`, `--il-fs-lead`, `--il-fs-small` | | H3, lead, secondary notes (14.5px) |
| `--il-fs-read`, `--il-lh-read` | 17px (18px from 1000px), 1.9 | body text |
| `--il-gap-p`, `--il-gap-block`, `--il-gap-sec` | 20px, 30px, 52–72px | between paragraphs, blocks, sections |
| `--il-read` | 690px | the reading column |
| `--il-head-h`, `--il-anchor` | header height, height + 24px | anything sticky or scrolled to. Never hardcode it |
| `--il-band`, `--il-tint`, `--il-mark` | sand, light gold, highlighter | H2 band, «باختصار», KeyPoint |

**Text colours on these backgrounds:** on `--il-band` and `--il-mark` use only `--il-ink` or `--il-ink-2`. `--il-ink-3`,
`--il-gold-ink` and the green fall under 4.5:1 there. `--il-gold` is a background colour, never a text colour on light.

**Flat only:** no gradients, shadows, glows, or coloured stripes down one side of a box.

## Check your page before shipping

1. `node tools/inner-light/parity.mjs compare docs/review-round2/baseline <preview url>`: added is fine, removed is a failure.
   The per-page `.md` mirrors and `llms-full.txt` are not in the baseline, so read the diff of those yourself.
2. Screenshot at 390 and 1440, open the images, scroll at reading speed. Can you say what each screen is about?

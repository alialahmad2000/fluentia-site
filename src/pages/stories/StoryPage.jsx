/**
 * /stories/<slug> — one student story (Round 2 B, N6). Everything comes from content/stories/<slug>.md
 * (summary: src/data/stories.js; long fields: storyBodies.generated.js, loaded only here).
 * An empty field is not shown. Prerendered per story (scripts/prerender-meta.mjs).
 */
import { Helmet } from "react-helmet-async";
import { Navigate, useParams } from "react-router-dom";
import Seo from "../../components/Seo";
import { LightPage, Section, Crumbs, Prose, PullQuote } from "../../inner-light";
import { storySeo } from "../../content/seo";
import StoriesProvider from "../../components/stories/StoriesProvider";
import "../../components/stories/stories.css";
import "./stories-page.css";
import { ALL_STORIES, STORIES, storyPath } from "../../data/stories";
import BODIES from "../../data/storyBodies.generated.js";
import { Player, StoriesCta, useFlatViewer } from "./parts";
import { StoryCardLight } from "./StoryList";

const SITE = "https://fluentia.academy";
const ORG = { "@id": `${SITE}/#organization` };

function structuredData(story) {
  const url = `${SITE}${storyPath(story)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      headline: `قصة ${story.name}: ${story.headline}`,
      datePublished: story.published,
      dateModified: story.updated || story.published,
      inLanguage: "ar",
      mainEntityOfPage: url,
      image: [story.poster ? `${SITE}${story.poster}` : `${SITE}/og-image.png`],
      author: ORG,
      publisher: ORG,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        ["الرئيسية", `${SITE}/`],
        ["قصص طلابنا", `${SITE}/stories`],
        [`قصة ${story.name}`, url],
      ].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
    },
  ];
}

function Blocks({ blocks }) {
  return blocks.map((b, i) => {
    if (b.t === "h2") return <h2 key={i}>{b.v}</h2>;
    if (b.t === "ul") return <ul key={i}>{b.v.map((x) => <li key={x}>{x}</li>)}</ul>;
    if (b.t === "quote") return <blockquote key={i}><p>{b.v}</p></blockquote>;
    return <p key={i}>{b.v}</p>;
  });
}

/** [label, value] rows with a value: an empty field never shows. */
const rows = (list) => list.filter(([, v]) => (Array.isArray(v) ? v.length : v));

export default function StoryPage() {
  useFlatViewer();
  const { slug } = useParams();
  const story = ALL_STORIES.find((s) => s.slug === slug);
  if (!story) return <Navigate to="/stories" replace />;
  const long = BODIES[story.slug] || { body: [] };
  const f = story.gender === "f";
  const facts = rows([
    ["الحالة", story.kindLabel],
    ["المجال", story.field],
    ["الوظيفة", story.job],
    ["الجامعة", story.university],
    ["الباقة", story.packageLabel],
    ["الفترة", long.period],
    ["المستوى في البداية", long.level_start],
    ["المدة", long.duration],
    ["الحضور والالتزام", long.attendance],
  ]);
  const summary = rows([
    [f ? "وش كانت تحتاج" : "وش كان يحتاج", long.needed],
    ["الصعوبة في البداية", long.weak_points],
    ["وش تغيّر", long.progress],
    ["التحديات", long.challenges],
    [f ? "ليش استمرت" : "ليش استمر", long.why_continued],
  ]);
  const others = ALL_STORIES.filter((s) => s.slug !== story.slug).slice(0, 3);
  return (
    <StoriesProvider stories={STORIES}>
      <LightPage path="/stories" chunk="StoryPage" className="sp">
        <Seo entry={storySeo(story)} />
        <Helmet>
          {structuredData(story).map((ld) => (
            <script key={ld["@type"]} type="application/ld+json">{JSON.stringify(ld)}</script>
          ))}
        </Helmet>

        <Section className="sp-story" tight>
          <Crumbs items={[{ href: "/", label: "الرئيسية" }, { href: "/stories", label: "قصص طلابنا" }, { label: `قصة ${story.name}` }]} />
          <header className="sp-story-head">
            <h1 className="il-h1">«{story.headline}»</h1>
            <p className="sp-story-who"><b>{story.name}</b><span>{story.role}</span></p>
          </header>

          <div className={`sp-story-grid${story.video ? " sp-story-grid--video" : ""}`}>
            <aside className="sp-story-side" aria-label={`عن ${story.name}`}>
              {story.video ? <Player story={story} caption={false} /> : null}
              <dl className="sp-facts">
                {facts.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </aside>

            <article className="sp-story-main">
              {summary.length ? (
                <div className="sp-brief">
                  <h2>باختصار</h2>
                  <dl>
                    {summary.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{Array.isArray(v) ? <ul>{v.map((x) => <li key={x}>{x}</li>)}</ul> : v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
              <Prose>
                <Blocks blocks={long.body} />
              </Prose>
              {long.quote ? <PullQuote by={story.name}>{long.quote}</PullQuote> : null}
              {story.video ? <p className="sp-source">النص المكتوب هو كلام {story.name} في الفيديو.</p> : null}
              {story.track === "private" ? <p className="sp-next"><a className="il-link" href="/private">تعرّف على التدريب الفردي</a></p> : null}
              <p className="sp-next"><a className="il-link" href="/stories">كل قصص طلابنا</a></p>
            </article>
          </div>
        </Section>

        {others.length ? (
          <Section tone="sunken" labelledby="st-more-h">
            <h2 id="st-more-h" className="il-h2 sp-testi-h">قصص من طلابنا</h2>
            <ul className="sp-cards">
              {others.map((s) => (
                <li key={s.id}><StoryCardLight story={s} /></li>
              ))}
            </ul>
          </Section>
        ) : null}

        <StoriesCta />
      </LightPage>
    </StoriesProvider>
  );
}

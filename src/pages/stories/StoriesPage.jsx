import { Play } from "lucide-react";
import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo";
import { LightPage, Section, Crumbs } from "../../inner-light";
import { STORIES_SUB } from "../next/copy";
import StoriesProvider, { useStories } from "../../components/stories/StoriesProvider";
import "../../components/stories/stories.css";
import "./stories-page.css";
import { ALL_STORIES, STORIES, formatDuration, storyPath } from "../../data/stories";
import { TESTIMONIALS } from "../preview-light/sections/testimonials";
import { Player, StoriesCta, useFlatViewer } from "./parts";
import StoryList from "./StoryList";

const SITE = "https://fluentia.academy";
const ORG = { "@id": `${SITE}/#organization` };

/** One VideoObject per story video, real values only (repo: stories.js + public/stories/<id>/). No Review / rating markup. */
const VIDEO_LD = STORIES.filter((s) => s.video && s.uploaded).map((s) => ({
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "@id": `${SITE}/stories#video-${s.id}`,
  name: `قصة ${s.name}: ${s.headline}`,
  description: `${s.excerpt} ${s.name}، ${s.role.replace(/\u00A0/g, " ")}.`,
  thumbnailUrl: [`${SITE}${s.poster}`],
  contentUrl: `${SITE}${s.video}`,
  uploadDate: s.uploaded,
  duration: `PT${Math.floor(s.duration / 60) ? `${Math.floor(s.duration / 60)}M` : ""}${s.duration % 60}S`,
  publisher: ORG,
}));

/**
 * /stories — the stories library (Round 2 B, N6). Featured video on top (opens the full-screen viewer:
 * StoriesProvider, ONE persistent <video>, a deep link /stories?s=<id> opens it muted), then — from the second
 * story on — filterable cards linking to /stories/<slug>, then the short quotes and the CTA.
 * Stories: content/stories/*.md through src/data/stories.js (docs/stories/HOW-TO-ADD.md). Quotes without a story
 * behind them stay quotes (preview-light/sections/testimonials.js).
 */
const H1_TEXT = "قصص من طلابنا"; // Ali, round 2 (N6): some of our students, never «all»

function Featured({ story }) {
  const { open } = useStories();
  return (
    <div className="sp-feature">
      <div className="sp-feature-media">
        <Player story={story} />
      </div>
      <figure className="sp-feature-text">
        <blockquote className="sp-feature-quote">
          «{story.headline}»
          <span>{story.excerpt}</span>
        </blockquote>
        <figcaption className="sp-feature-cite">
          <b>{story.name}</b>
          <span>{story.role}</span>
        </figcaption>
        <button type="button" className="il-btn il-btn--primary sp-watch" onClick={() => open(story.id)} aria-haspopup="dialog">
          <Play size={16} fill="currentColor" aria-hidden="true" />
          <span>شاهد القصة كاملة</span>
          <span className="sp-watch-num">{formatDuration(story.duration)}</span>
        </button>
        <a className="sp-read" href={storyPath(story)}>اقرأ القصة مكتوبة</a>
      </figure>
    </div>
  );
}

export default function StoriesPage() {
  useFlatViewer();
  const first = STORIES[0];
  // with one video story the featured panel IS the list; a second card for it would only repeat it
  const showList = ALL_STORIES.length > 1 || (ALL_STORIES.length === 1 && !first);
  return (
    <StoriesProvider stories={STORIES}>
      <LightPage path="/stories" chunk="StoriesPage" className="sp">
        <Seo path="/stories" />
        <Helmet>
          {VIDEO_LD.map((ld) => (
            <script key={ld["@id"]} type="application/ld+json">{JSON.stringify(ld)}</script>
          ))}
        </Helmet>

        <Section className="sp-hero" tight>
          <Crumbs items={[{ href: "/", label: "الرئيسية" }, { label: "قصص طلابنا" }]} />
          <header className="sp-hero-in" id="fx-top">
            <h1 className="il-h1 sp-h1" id="st-page-h">{H1_TEXT}</h1>
            <p className="il-lead sp-sub">{STORIES_SUB}</p>
          </header>
          {first ? <Featured story={first} /> : null}
        </Section>

        {showList ? (
          <Section tight className="sp-list" labelledby="st-list-h">
            <h2 id="st-list-h" className="il-h2 sp-testi-h">كل القصص</h2>
            <StoryList stories={ALL_STORIES} />
          </Section>
        ) : null}

        {TESTIMONIALS.length ? (
          <Section tone="sunken" labelledby="st-testi-h" className="sp-testi">
            <h2 id="st-testi-h" className="il-h2 sp-testi-h">كلام طلابنا</h2>
            <ul className="sp-testi-grid">
              {TESTIMONIALS.map((t) => (
                <li key={t.name} className="sp-testi-card">
                  <span className="sp-testi-mark" aria-hidden="true">«</span>
                  <blockquote className="sp-testi-quote">{t.quote}</blockquote>
                  <p className="sp-testi-who">
                    <b>{t.name}</b>
                    <bdi>{t.context}</bdi>
                  </p>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        <StoriesCta />
      </LightPage>
    </StoriesProvider>
  );
}

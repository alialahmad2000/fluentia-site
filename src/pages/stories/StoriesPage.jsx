import { useEffect } from "react";
import { Play } from "lucide-react";
import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo";
import { LightPage, Section, Button, Crumbs } from "../../inner-light";
import { TITLES, STORIES_SUB } from "../next/copy";
import StoriesProvider, { useStories } from "../../components/stories/StoriesProvider";
import StoryCard from "../../components/stories/StoryCard";
import "../../components/stories/stories.css";
import "./stories-page.css";
import { formatDuration, durationLabel } from "../../data/stories";
import { STORIES } from "../../data/stories";
import { TESTIMONIALS } from "../preview-light/sections/testimonials";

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
 * /stories — inner-light P6 (2026-12-21): the light page of the student stories.
 * The video story is a featured player card (poster, play button, duration) that opens the existing
 * full-screen viewer (StoriesProvider: ONE persistent <video playsInline preload="none" poster>, sound only
 * after a tap, a deep link /stories?s=<id> opens it muted). The quotes are a testimonial grid.
 * Content comes only from src/data/stories.js and preview-light/sections/testimonials.js; nothing is edited.
 * The homepage and /private keep using the dark StoryCard/StoriesFeature untouched: this page only adds
 * its own `sp-` pieces and flattens the viewer while it is mounted (html.sp-html).
 */
const H1_TEXT = TITLES.stories.map((l) => l.text).join(" ");

function Featured({ story }) {
  const { open } = useStories();
  return (
    <div className="sp-feature">
      <div className="sp-feature-media">
        <button type="button" className="sp-player" onClick={() => open(story.id)} aria-haspopup="dialog" aria-label={`شاهد قصة ${story.name} (${durationLabel(story.duration)})`}>
          <img src={story.poster} alt="" width="720" height="1280" loading="eager" decoding="async" />
          <span className="sp-player-chip"><span className="sp-live" aria-hidden="true" />قصة حقيقية</span>
          <span className="sp-player-dur"><bdi>{formatDuration(story.duration)}</bdi></span>
          <span className="sp-player-play" aria-hidden="true"><Play size={30} fill="currentColor" /></span>
          <span className="sp-player-cap">
            <span className="sp-player-title">«{story.headline}»</span>
            <span className="sp-player-who">
              <span className="sp-avatar" aria-hidden="true">{story.name.slice(0, 1)}</span>
              <span className="sp-player-name">{story.name}</span>
              <span className="sp-player-role">{story.role}</span>
            </span>
          </span>
        </button>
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
      </figure>
    </div>
  );
}

export default function StoriesPage() {
  // The viewer is portalled to <body>: flatten it (no blur/gradient/glow) only while this page is open.
  useEffect(() => {
    document.documentElement.classList.add("sp-html");
    return () => document.documentElement.classList.remove("sp-html");
  }, []);
  const [first, ...rest] = STORIES;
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

        {rest.length ? (
          <Section tight className="sp-more" label="القصص">
            <ul className="sp-more-grid">
              {rest.map((s) => (
                <li key={s.id}><StoryCard story={s} /></li>
              ))}
            </ul>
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

        <Section tone="navy" className="sp-cta" label="ابدأ">
          <div className="sp-cta-in">
            <p className="sp-cta-title">{TITLES.final.map((l) => l.text).join(" ")}</p>
            <div className="il-actions">
              <Button href="/#fx-pricing" cta="stories_subscribe">اشترك الحين</Button>
              <Button href="/level-test" variant="secondary" cta="stories_level_test">اختبار تحديد المستوى المجاني</Button>
            </div>
            <p className="sp-cta-sub">اشتراك شهري بدون التزام</p>
          </div>
        </Section>
      </LightPage>
    </StoriesProvider>
  );
}

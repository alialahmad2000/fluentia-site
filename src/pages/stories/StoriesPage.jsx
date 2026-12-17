import "../../styles/v1-tokens.css";
import "../../styles/v5-tokens.css";
// Inlined, as on the homepage: the prerendered page paints styled at once.
import NEXT_CSS from "../next/next.css?inline";
import STORIES_CSS from "../../components/stories/stories.css?inline";
import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo";
import { V1Footer } from "../v1/V1Closing";
import Header from "../next/Header";
import Giant from "../next/Giant";
import { TITLES, STORIES_SUB } from "../next/copy";
import StoriesProvider from "../../components/stories/StoriesProvider";
import StoryCard from "../../components/stories/StoryCard";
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
 * /stories — every student story, a grid of 9:16 cards. A card opens the
 * full-screen viewer; /stories?s=<id> opens it on arrival (StoriesProvider).
 * The call to action is a plain link to the waiting-list application (/join?src=stories).
 * Content comes only from src/data/stories.js.
 */
export default function StoriesPage() {
  return (
    <StoriesProvider stories={STORIES}>
      <div className="v1-scope v5-scope fx-next st-scope" dir="rtl">
        <style dangerouslySetInnerHTML={{ __html: NEXT_CSS + STORIES_CSS }} />
        <Seo path="/stories" />
        <Helmet>
          {VIDEO_LD.map((ld) => (
            <script key={ld["@id"]} type="application/ld+json">{JSON.stringify(ld)}</script>
          ))}
        </Helmet>
        <Header page="/stories" />
        <main>
          <section id="fx-top" className="st-page-hero" aria-labelledby="st-page-h">
            <Giant id="st-page-h" as="h1" reveal="none" lines={TITLES.stories} className="fx-center-title" />
            <p className="st-sub">{STORIES_SUB}</p>
          </section>
          <section className="st-page-grid" aria-label="القصص">
            <ul className={`st-grid${STORIES.length === 1 ? " is-one" : ""}`}>
              {STORIES.map((s, i) => (
                <li key={s.id} style={{ listStyle: "none" }}>
                  <StoryCard story={s} eager={i < 2} />
                </li>
              ))}
            </ul>
          </section>
          {TESTIMONIALS.length ? (
            <section className="st-testi" aria-labelledby="st-testi-h">
              <h2 id="st-testi-h" className="st-testi-h">كلام طلابنا</h2>
              <ul className="st-testi-grid">
                {TESTIMONIALS.map((t) => (
                  <li key={t.name} className="st-testi-card">
                    <blockquote className="st-testi-quote">{t.quote}</blockquote>
                    <p className="st-testi-who">
                      <b>{t.name}</b>
                      <span>{t.context}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <section className="st-page-cta" aria-label="ابدأ">
            <a href="/#fx-pricing" className="fx-btn fx-btn--primary fx-btn--lg">
              اشترك الحين
            </a>
            <p>اشتراك شهري بدون التزام</p>
          </section>
        </main>
        <div className="fx-footer">
          <V1Footer />
        </div>
      </div>
    </StoriesProvider>
  );
}

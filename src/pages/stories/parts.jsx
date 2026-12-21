/** Pieces shared by /stories and /stories/<slug>. Styles: stories-page.css (scoped under `.sp`). */
import { useEffect } from "react";
import { Play } from "lucide-react";
import { Section, Button } from "../../inner-light";
import { TITLES } from "../next/copy";
import { useStories } from "../../components/stories/StoriesProvider";
import { formatDuration, durationLabel } from "../../data/stories";

/** The viewer is portalled to <body>: flatten it (no blur/gradient/glow) only while a stories page is open. */
export function useFlatViewer() {
  useEffect(() => {
    document.documentElement.classList.add("sp-html");
    return () => document.documentElement.classList.remove("sp-html");
  }, []);
}

/** The 9:16 poster button that opens the full-screen viewer. `caption` puts the headline and name on the poster. */
export function Player({ story, caption = true }) {
  const { open } = useStories();
  return (
    <button type="button" className={`sp-player${caption ? "" : " sp-player--bare"}`} onClick={() => open(story.id)} aria-haspopup="dialog" aria-label={`شاهد قصة ${story.name} (${durationLabel(story.duration)})`}>
      <img src={story.poster} alt="" width="720" height="1280" loading="eager" decoding="async" />
      <span className="sp-player-chip"><span className="sp-live" aria-hidden="true" />قصة حقيقية</span>
      <span className="sp-player-dur"><bdi>{formatDuration(story.duration)}</bdi></span>
      <span className="sp-player-play" aria-hidden="true"><Play size={30} fill="currentColor" /></span>
      {caption ? (
        <span className="sp-player-cap">
          <span className="sp-player-title">«{story.headline}»</span>
          <span className="sp-player-who">
            <span className="sp-avatar" aria-hidden="true">{story.name.slice(0, 1)}</span>
            <span className="sp-player-name">{story.name}</span>
            <span className="sp-player-role">{story.role}</span>
          </span>
        </span>
      ) : null}
    </button>
  );
}

export function StoriesCta() {
  return (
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
  );
}

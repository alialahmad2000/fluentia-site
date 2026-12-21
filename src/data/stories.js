/**
 * «قصص طلابنا» — what every story surface reads (the homepage section, /stories,
 * /stories/<slug>, the card on /private, the full-screen viewer, SEO, sitemap, llms.txt).
 *
 * The content is NOT here: one file per story in content/stories/<slug>.md, turned into
 * ./stories.generated.js by scripts/sync-stories.mjs. How to add one: docs/stories/HOW-TO-ADD.md.
 * Do not add a second list anywhere.
 *
 *   ALL_STORIES  every story (featured first, then newest)
 *   STORIES      only the stories with a video (what the video cards and the viewer need)
 */
import RAW from "./stories.generated.js";

const PACKAGE_LABELS = {
  asas: "باقة أساس",
  tamayuz: "باقة تميّز",
  private: "تدريب فردي", // private, package not stated
  fardi: "التدريب الفردي",
  intensive: "التدريب الفردي المكثّف",
  step: "دورة STEP",
};
/** The «الباقة» filter: the two ways of writing «private» are one choice. */
const PACKAGE_FILTER = { ...PACKAGE_LABELS, fardi: "تدريب فردي", asas: "أساس", tamayuz: "تميّز" };
const PRIVATE = new Set(["private", "fardi", "intensive"]);

export const KIND_FILTER = { employee: "موظف", student: "طالب جامعي" };

export const storyPath = (s) => `/stories/${s.slug}`;

function shape(s) {
  const f = s.gender === "f";
  const kindLabel = s.kind === "student" ? (f ? "طالبة جامعية" : "طالب جامعي") : f ? "موظفة" : "موظف";
  const packageLabel = PACKAGE_LABELS[s.package];
  return {
    ...s,
    id: s.slug,
    kindLabel,
    packageLabel,
    packageFilter: PACKAGE_FILTER[s.package],
    track: PRIVATE.has(s.package) ? "private" : "group",
    // NBSPs: «الشركات — تدريب فردي» never splits
    role: `${s.job || kindLabel}\u00A0—\u00A0${packageLabel.replace(/ /g, "\u00A0")}`,
    excerpt: s.excerpt || "",
    ...(s.seconds
      ? {
          video: `/stories/${s.slug}/${s.slug}_site.mp4`,
          preview: `/stories/${s.slug}/${s.slug}_preview.mp4`,
          poster: `/stories/${s.slug}/${s.slug}_poster.webp`,
          duration: s.seconds,
          uploaded: s.videoDate,
        }
      : {}),
  };
}

export const ALL_STORIES = RAW.map(shape);
export const STORIES = ALL_STORIES.filter((s) => s.video);

export const storiesFor = (track) => (track ? STORIES.filter((s) => s.track === track) : STORIES);

export const formatDuration = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/** Spoken duration for labels: «58 ثانية», «دقيقة و12 ثانية». */
export function durationLabel(s) {
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  if (!m) return `${r} ثانية`;
  return r ? `${m === 1 ? "دقيقة" : `${m} دقائق`} و${r} ثانية` : m === 1 ? "دقيقة" : `${m} دقائق`;
}

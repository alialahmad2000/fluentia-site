import { useEffect, useState } from "react";
import { KIND_FILTER, formatDuration, storyPath } from "../../data/stories";

/** The three filters. A group is offered only when the stories have at least two different values in it,
 *  so one or a few similar stories never show a filter that does nothing. */
const GROUPS = [
  { key: "kind", label: "الحالة", value: (s) => s.kind, text: (v) => KIND_FILTER[v] },
  { key: "field", label: "المجال", value: (s) => s.field, text: (v) => v },
  { key: "pkg", label: "الباقة", value: (s) => s.packageFilter, text: (v) => v },
];
const countText = (n) => (n === 1 ? "قصة واحدة" : n === 2 ? "قصتين" : n <= 10 ? `${n} قصص` : `${n} قصة`);

export function StoryCardLight({ story: s, level = 3 }) {
  const H = `h${level}`;
  return (
    <article className={`sp-card${s.poster ? " sp-card--video" : ""}`}>
      {s.poster ? (
        <span className="sp-card-thumb">
          <img src={s.poster} alt="" width="720" height="1280" loading="lazy" decoding="async" />
          <span className="sp-card-dur"><bdi>{formatDuration(s.duration)}</bdi></span>
        </span>
      ) : null}
      <div className="sp-card-text">
        <H className="sp-card-h"><a href={storyPath(s)}>«{s.headline}»</a></H>
        <p className="sp-card-who"><b>{s.name}</b>{s.job ? <span>{s.job}</span> : null}</p>
        <p className="sp-card-meta">{[s.kindLabel, s.field, s.packageLabel].join(" · ")}</p>
        <span className="sp-card-more" aria-hidden="true">{s.video ? "شاهد واقرأ القصة" : "اقرأ القصة"}</span>
      </div>
    </article>
  );
}

export default function StoryList({ stories }) {
  const [picked, setPicked] = useState({});
  // the chips need JavaScript: without it every card is simply listed
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const groups = GROUPS.map((g) => ({ ...g, values: [...new Set(stories.map(g.value))] })).filter((g) => g.values.length > 1);
  const shown = stories.filter((s) => groups.every((g) => !picked[g.key] || g.value(s) === picked[g.key]));
  const filtered = Object.values(picked).some(Boolean);
  const chip = (g, v, text) => {
    const on = (picked[g.key] || "") === v;
    return (
      <button key={v || "all"} type="button" className="sp-chip" data-filter={g.key} data-value={v || "all"} data-where="stories" aria-pressed={on} onClick={() => setPicked((p) => ({ ...p, [g.key]: v }))}>
        {text}
      </button>
    );
  };
  return (
    <>
      {ready && groups.length ? (
        <div className="sp-filters">
          {groups.map((g) => (
            <div key={g.key} className="sp-filter" role="group" aria-label={g.label}>
              <span className="sp-filter-label" aria-hidden="true">{g.label}</span>
              <div className="sp-chips">
                {chip(g, "", "الكل")}
                {g.values.map((v) => chip(g, v, g.text(v)))}
              </div>
            </div>
          ))}
          <p className="sp-count" role="status">{filtered && shown.length ? `${countText(shown.length)} من ${stories.length}` : ""}</p>
        </div>
      ) : null}
      {shown.length ? (
        <ul className="sp-cards">
          {shown.map((s) => (
            <li key={s.id}><StoryCardLight story={s} /></li>
          ))}
        </ul>
      ) : (
        <div className="sp-none">
          <p>ما فيه قصة بهذي الاختيارات.</p>
          <button type="button" className="il-btn il-btn--secondary" onClick={() => setPicked({})}><span>اعرض كل القصص</span></button>
        </div>
      )}
    </>
  );
}

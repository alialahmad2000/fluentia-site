import { useEffect, useRef, useState } from "react";
import { fmt, freshness, initialOf, loadRoster, seatsLine, yearsLine } from "./rosterData";
import "./trainers-live.css";

/**
 * «مدربونا، وطلابهم الآن» — the live trainers section. PREVIEW ONLY (branch preview/trainers-live-section).
 *
 * The idea (v2, after Ali: «التصميم تقليدي»): every trainer is a SUN — the homepage's «الفجر» sun —
 * and their real students ORBIT it. Each ring is a CEFR level: A1 on the outside, C1 closest to the
 * sun, so "closer to the light = more fluent". Each dot is one real student, labelled with what the
 * database lets us show (level + «طالب/طالبة», or a masked name if they opted in).
 *
 * Every trainer and every dot comes from get_public_trainer_roster() (LMS DB, anon, masked in Postgres).
 * No sample data exists anywhere: loading → skeleton orbit, error or nothing public → the whole section
 * is removed (null), a trainer with no students → an empty orbit (rings + sun) and the seats line if set.
 *
 * Flat only: solid discs and 1px solid rings; no gradient, glow or blur. Motion: dots fly out from the
 * sun once on first view, then the system turns very slowly (labels stay upright). Reduced motion →
 * everything static, in place.
 */

/** Rings from the outside in. r = radius as a fraction of the orbit's half-width. */
const RINGS = [
  { level: "A1", r: 0.88 },
  { level: "A2", r: 0.74 },
  { level: "B1", r: 0.6 },
  { level: "B2", r: 0.46 },
  { level: "C1", r: 0.32 },
];
const RING_OF = Object.fromEntries(RINGS.map((x) => [x.level, x.r]));
const LEVEL_RANK = { C2: 6, C1: 5, B2: 4, B1: 3, A2: 2, A1: 1 };
const MAX_DOTS = 14; // past this the orbit stops being readable; the count stays real («+N»)

const isAnon = (s) => s.display_name === "طالب" || s.display_name === "طالبة";
/** Counted-noun agreement under a big number: 3–10 plural, the rest singular. */
const noun = (n, one, few) => (n >= 3 && n <= 10 ? few : one);

function useNow(ms) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

/** One-time reveal + count-up. No IntersectionObserver or reduced motion → everything simply shown. */
function useReveal(ref, ready) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !ready) return undefined;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return undefined;
    root.setAttribute("data-anim", "");
    const counters = new Set(root.querySelectorAll("[data-count]"));
    counters.forEach((el) => {
      el.textContent = "0";
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          e.target.setAttribute("data-in", "");
          e.target.querySelectorAll("[data-count]").forEach((el) => {
            if (!counters.delete(el)) return; // once
            const to = Number(el.getAttribute("data-count"));
            const t0 = performance.now();
            const step = (t) => {
              const p = Math.min(1, (t - t0) / 1400);
              el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3))));
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
        });
      },
      { threshold: 0.3, rootMargin: "0px 0px -6% 0px" },
    );
    root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      counters.forEach((el) => {
        el.textContent = fmt(el.getAttribute("data-count"));
      });
    };
  }, [ref, ready]);
}

function LiveStamp({ at }) {
  const now = useNow(20_000);
  return (
    <p className="tl-live">
      <span className="tl-dot" aria-hidden="true" />
      <span className="tl-live-k">مباشر</span>
      <span className="tl-sep" aria-hidden="true">·</span>
      <time dateTime={new Date(at).toISOString()}>{freshness(at, now)}</time>
    </p>
  );
}

/** Students → dots: sorted by level (highest first), spread evenly round the circle so none overlap. */
function placeDots(students) {
  const list = students
    .map((s, i) => ({ s, i, rank: LEVEL_RANK[s.level] || 0 }))
    .sort((a, b) => b.rank - a.rank || a.i - b.i)
    .slice(0, MAX_DOTS);
  const n = list.length;
  return list.map((x, k) => ({
    ...x.s,
    key: x.i,
    // spread over 300° and leave the 12 o'clock band (where the ring labels sit) clear at rest
    angle: -60 + (300 / n) * (k + 0.5),
    r: RING_OF[x.s.level] ?? (x.s.level?.startsWith("C") ? 0.32 : 0.88),
  }));
}

function Orbit({ t, dots }) {
  const used = new Set(dots.map((d) => d.level));
  return (
    <div className="tl-orbit" aria-hidden="true">
      {RINGS.map((ring) => (
        <span key={ring.level} className={`tl-ring${used.has(ring.level) ? " is-used" : ""}`} style={{ "--r": ring.r }}>
          <span className="tl-ring-k">{ring.level}</span>
        </span>
      ))}
      <span className="tl-sun">
        {t.photo_url ? <img src={t.photo_url} alt="" width="120" height="120" loading="lazy" decoding="async" /> : <span>{initialOf(t.public_full_name)}</span>}
      </span>
      <div className="tl-spin">
        {dots.map((d, k) => (
          <span key={d.key} className="tl-node" style={{ "--a": `${d.angle}deg`, "--r": d.r, "--i": k }}>
            <span className="tl-unspin">
              <span className={`tl-pin${isAnon(d) ? " is-anon" : ""}`}>
                <span className="tl-pin-dot" />
                <span className="tl-pin-tag">
                  {d.level && <b dir="ltr">{d.level}</b>}
                  <span>{d.display_name}</span>
                </span>
              </span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function TrainerSystem({ t, index, at }) {
  const students = t.students || [];
  const n = t.active_students_count || 0;
  const dots = placeDots(students);
  const more = n - dots.length;
  const years = yearsLine(t.years_experience);
  const seats = seatsLine(t.remaining_seats);
  const specialties = (t.specialties || []).filter(Boolean);
  const titleId = `tl-t-${index}`;
  return (
    <article className="tl-sys" aria-labelledby={titleId} data-reveal="" style={{ "--k": index }}>
      <Orbit t={t} dots={dots} />
      {more > 0 && <p className="tl-more">+{fmt(more)}</p>}

      <div className="tl-meta">
        <h3 id={titleId} className="tl-name">
          {t.public_full_name}
        </h3>
        {(t.nationality || years) && (
          <p className="tl-facts">
            {[t.nationality, years].filter(Boolean).join(" · ")}
          </p>
        )}
        {n > 0 && (
          <div className="tl-count">
            <span className="tl-count-n">
              <bdi data-count={n}>{fmt(n)}</bdi>
            </span>
            <span className="tl-count-k">
              {n === 1 ? "طالب يدرس معه الآن" : n === 2 ? "طالبان يدرسان معه الآن" : n <= 10 ? "طلاب يدرسون معه الآن" : "طالبًا يدرسون معه الآن"}
              <LiveStamp at={at} />
            </span>
          </div>
        )}
        {seats && <p className={`tl-seats${t.remaining_seats <= 0 ? " is-full" : ""}`}>{seats}</p>}
        {specialties.length > 0 && (
          <ul className="tl-chips" aria-label="التخصصات">
            {specialties.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
        {t.public_bio && <p className="tl-bio">{t.public_bio}</p>}
      </div>

      {/* the orbit is a picture; this is the same roster for screen readers */}
      {students.length > 0 && (
        <ul className="tl-sr">
          {students.map((s, i) => (
            <li key={i}>{[s.display_name, s.level && `المستوى ${s.level}`, s.package_label].filter(Boolean).join("، ")}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

function Totals({ totals }) {
  if (!totals) return null;
  // «حصة هذا الشهر» only once the month has a real number in it: on the 3rd it reads «3» and undersells
  const items = [
    totals.active_students > 0 && { v: totals.active_students, k: `${noun(totals.active_students, "طالب", "طلاب")} يدرسون معنا الآن` },
    totals.hours_delivered > 0 && { v: totals.hours_delivered, k: `${noun(totals.hours_delivered, "ساعة", "ساعات")} تدريس سجّلتها المنصة` },
    totals.classes_this_month >= 20 && { v: totals.classes_this_month, k: `${noun(totals.classes_this_month, "حصة", "حصص")} هذا الشهر` },
  ].filter(Boolean);
  if (!items.length) return null;
  return (
    <dl className="tl-totals" data-reveal="">
      {items.map((it) => (
        <div key={it.k} className="tl-total">
          <dd>
            <bdi data-count={it.v}>{fmt(it.v)}</bdi>
          </dd>
          <dt>{it.k}</dt>
        </div>
      ))}
    </dl>
  );
}

function Skeleton() {
  return (
    <div className="tl-systems" aria-hidden="true">
      {[0, 1].map((k) => (
        <div key={k} className="tl-sys tl-sys-skel">
          <div className="tl-orbit">
            {RINGS.map((ring) => (
              <span key={ring.level} className="tl-ring" style={{ "--r": ring.r }} />
            ))}
            <span className="tl-sun" />
          </div>
          <div className="tl-meta">
            <span className="tl-sk" style={{ width: "55%" }} />
            <span className="tl-sk" style={{ width: "30%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * @param {{ kicker?: import('react').ReactNode, heading?: import('react').ReactNode, id?: string, className?: string }} props
 *   kicker  — the host page's kicker element; default is a live label.
 *   heading — the host page's own title element (must carry id="tl-title"); default is the section's h2.
 */
export default function TrainersLive({ kicker = null, heading = null, id = "trainers", className = "" }) {
  const [state, setState] = useState({ status: "loading" });
  const ref = useRef(null);

  useEffect(() => {
    let alive = true;
    loadRoster()
      .then((v) => alive && setState({ status: "ready", ...v }))
      .catch(() => alive && setState({ status: "error" }));
    return () => {
      alive = false;
    };
  }, []);

  const trainers = state.status === "ready" ? (state.data.trainers || []).filter((t) => t && t.public_full_name) : [];
  const ready = state.status === "ready" && trainers.length > 0;
  useReveal(ref, ready);

  // Fail silently: an error, or nobody marked public, removes the section entirely.
  if (state.status === "error" || (state.status === "ready" && trainers.length === 0)) return null;

  return (
    <section ref={ref} id={id} className={`tl ${className}`} dir="rtl" lang="ar" aria-labelledby="tl-title" aria-busy={state.status === "loading"} data-section="trainers">
      <div className="tl-wrap">
        <header className="tl-head" data-reveal="">
          {kicker || (
            <p className="tl-kicker">
              <span className="tl-dot" aria-hidden="true" />
              <span>مباشر من منصة طلاقة</span>
            </p>
          )}
          {heading || (
            <h2 id="tl-title" className="tl-title">
              <span>مدربونا،</span> <span className="tl-title-2">وطلابهم الآن</span>
            </h2>
          )}
          <p className="tl-lede">
            كل نقطة هنا طالب حقيقي يدرس معنا هذا الشهر. وكل ما اقتربت النقطة من المدرّب، كان مستواها أعلى.
          </p>
        </header>

        {state.status === "loading" ? (
          <Skeleton />
        ) : (
          <>
            <Totals totals={state.data.totals} />
            <div className={`tl-systems${trainers.length === 1 ? " is-one" : ""}`}>
              {trainers.map((t, i) => (
                <TrainerSystem key={`${t.public_full_name}-${i}`} t={t} index={i} at={state.at} />
              ))}
            </div>
            <p className="tl-foot">
              الأسماء لا تظهر إلا بموافقة صاحبها، وحتى مع الموافقة تظهر مخفية (مثل م***ل). من لم يوافق يظهر «طالب» أو «طالبة» مع مستواه فقط.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

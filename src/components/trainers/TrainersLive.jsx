import { useEffect, useRef, useState } from "react";
import { countStudents, fmt, freshness, initialOf, loadRoster, seatsLine, yearsLine } from "./rosterData";
import "./trainers-live.css";

/**
 * «مدربونا، وطلابهم الآن» — the live trainers section. PREVIEW ONLY (branch preview/trainers-live-section).
 *
 * Every trainer and every row comes from get_public_trainer_roster() (LMS DB, anon, masked in Postgres).
 * No sample data exists anywhere in this file: loading → skeleton, error or nothing public → the whole
 * section is removed (renders null), a trainer with no students → seats line or nothing.
 *
 * Mounted at /preview/trainers (standalone, paper) and inside the real homepage at
 * /preview/home-with-trainers (NextLanding «الفجر», variant="dawn", before «اختر مسارك»).
 * Self-contained tokens (.tl); the dawn variant remaps them to the homepage's colours.
 */

const ROWS_VISIBLE = 8;
/** Counted-noun agreement for a label under a big number: 3–10 take the plural, the rest the singular. */
const noun = (n, one, few) => (n >= 3 && n <= 10 ? few : one);

function useNow(ms) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

/** One-time reveal + count-up. No IntersectionObserver or reduced motion → everything is simply shown. */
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
              const p = Math.min(1, (t - t0) / 1200);
              el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3))));
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
        });
      },
      { threshold: 0.25, rootMargin: "0px 0px -8% 0px" },
    );
    root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      // a remount must never leave a counter stuck at 0
      counters.forEach((el) => {
        el.textContent = fmt(el.getAttribute("data-count"));
      });
    };
  }, [ref, ready]);
}

function LiveStamp({ at }) {
  const now = useNow(20_000);
  const iso = new Date(at).toISOString();
  return (
    <p className="tl-live" aria-live="off">
      <span className="tl-dot" aria-hidden="true" />
      <span>مباشر</span>
      <span className="tl-sep" aria-hidden="true">·</span>
      <time dateTime={iso} title={new Date(at).toLocaleString("ar-SA-u-ca-gregory-nu-latn")}>
        {freshness(at, now)}
      </time>
    </p>
  );
}

function Totals({ totals }) {
  if (!totals) return null;
  const items = [
    totals.active_students > 0 && { v: totals.active_students, k: `${noun(totals.active_students, "طالب", "طلاب")} يدرسون معنا الآن` },
    totals.classes_this_month > 0 && { v: totals.classes_this_month, k: `${noun(totals.classes_this_month, "حصة", "حصص")} هذا الشهر` },
    totals.hours_delivered > 0 && { v: totals.hours_delivered, k: `${noun(totals.hours_delivered, "ساعة", "ساعات")} تدريس سجّلتها المنصة` },
  ].filter(Boolean);
  if (!items.length) return null;
  return (
    <dl className="tl-totals" data-reveal="">
      {items.map((it, i) => (
        <div key={it.k} className="tl-total" style={{ "--i": i }}>
          <dt>{it.k}</dt>
          <dd>
            <bdi data-count={it.v}>{fmt(it.v)}</bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Roster({ students }) {
  const shown = students.slice(0, ROWS_VISIBLE);
  const more = students.length - shown.length;
  return (
    <ol className="tl-roster">
      {shown.map((s, i) => (
        <li key={i} className={`tl-row ${s.display_name === "طالب" || s.display_name === "طالبة" ? "is-anon" : ""}`} style={{ "--i": i }}>
          <span className="tl-row-n" aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="tl-row-name">{s.display_name}</span>
          {s.level && (
            <span className="tl-row-lv">
              <bdi dir="ltr">{s.level}</bdi>
              {s.level_name && <span className="tl-row-lvn"> · {s.level_name}</span>}
            </span>
          )}
          {s.package_label && <span className="tl-row-pk">{s.package_label}</span>}
        </li>
      ))}
      {more > 0 && <li className="tl-row tl-row-more" style={{ "--i": shown.length }}>و{countStudents(more)} غيرهم</li>}
    </ol>
  );
}

function TrainerCard({ t, index, at }) {
  const name = t.public_full_name || "";
  const years = yearsLine(t.years_experience);
  const seats = seatsLine(t.remaining_seats);
  const specialties = (t.specialties || []).filter(Boolean);
  const n = t.active_students_count || 0;
  const titleId = `tl-t-${index}`;
  // Zero students and no capacity set → no roster column at all (never filler rows).
  const solo = n === 0 && !seats;
  return (
    <article className={`tl-card ${solo ? "is-solo" : ""}`} aria-labelledby={titleId} data-reveal="">
      <div className="tl-who">
        <div className="tl-id">
          {t.photo_url ? (
            <img className="tl-photo" src={t.photo_url} alt="" width="112" height="112" loading="lazy" decoding="async" />
          ) : (
            <span className="tl-mono" aria-hidden="true">
              {initialOf(name)}
            </span>
          )}
          <div className="tl-id-text">
            <h3 id={titleId} className="tl-name">
              {name}
            </h3>
            <ul className="tl-facts">
              {t.nationality && <li>{t.nationality}</li>}
              {years && <li>{years}</li>}
            </ul>
          </div>
        </div>
        {specialties.length > 0 && (
          <ul className="tl-chips" aria-label="التخصصات">
            {specialties.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
        {t.public_bio && <p className="tl-bio">{t.public_bio}</p>}
      </div>

      {!solo && (
      <div className="tl-class">
        {n > 0 ? (
          <>
            <div className="tl-class-head">
              <p className="tl-count">
                <span className="tl-count-n">
                  <bdi data-count={n}>{fmt(n)}</bdi>
                </span>
                <span className="tl-count-k">{n === 1 ? "طالب يدرس الآن" : n === 2 ? "طالبان يدرسان الآن" : n <= 10 ? "طلاب يدرسون الآن" : "طالبًا يدرسون الآن"}</span>
              </p>
              <LiveStamp at={at} />
            </div>
            <Roster students={t.students || []} />
          </>
        ) : null}
        {seats && <p className={`tl-seats ${t.remaining_seats <= 0 ? "is-full" : ""}`}>{seats}</p>}
      </div>
      )}
    </article>
  );
}

function Skeleton() {
  return (
    <div className="tl-skel" aria-hidden="true">
      {[0, 1].map((k) => (
        <div key={k} className="tl-card tl-card-skel">
          <div className="tl-who">
            <div className="tl-id">
              <span className="tl-mono tl-sk" />
              <div className="tl-id-text">
                <span className="tl-sk tl-sk-line" style={{ width: "70%" }} />
                <span className="tl-sk tl-sk-line" style={{ width: "30%" }} />
              </div>
            </div>
          </div>
          <div className="tl-class">
            {[0, 1, 2, 3].map((r) => (
              <span key={r} className="tl-sk tl-sk-row" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * @param {{ kicker?: import('react').ReactNode, heading?: import('react').ReactNode, variant?: "paper" | "dawn", id?: string, className?: string }} props
 *   kicker  — the host page's kicker element; default is a live label.
 *   heading — the host page's own title element (must carry id="tl-title"); default is the section's h2.
 *   variant — "paper" (standalone) or "dawn" (dark, on the «الفجر» homepage).
 */
export default function TrainersLive({ kicker = null, heading = null, variant = "paper", id = "trainers", className = "" }) {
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
    <section ref={ref} id={id} className={`tl${variant === "dawn" ? " tl--dawn" : ""} ${className}`} dir="rtl" lang="ar" aria-labelledby="tl-title" aria-busy={state.status === "loading"} data-section="trainers">
      <div className="tl-wrap">
        <header className="tl-head" data-reveal="">
          {kicker || (
            <p className="tl-kicker">
              <span className="tl-dot" aria-hidden="true" />
              <span>الآن، على منصة طلاقة</span>
            </p>
          )}
          {heading || (
            <h2 id="tl-title" className="tl-title">
              مدربونا، وطلابهم الآن
            </h2>
          )}
          <p className="tl-lede">
            كل سطر هنا طالب حقيقي يدرس معنا هذا الشهر، والقائمة تجي مباشرة من المنصة. ما يظهر اسم أحد إلا بموافقته، وحتى لو وافق يظهر مخفي.
          </p>
        </header>

        {state.status === "loading" ? (
          <Skeleton />
        ) : (
          <>
            <Totals totals={state.data.totals} />
            <div className="tl-cards">
              {trainers.map((t, i) => (
                <TrainerCard key={`${t.public_full_name}-${i}`} t={t} index={i} at={state.at} />
              ))}
            </div>
            <p className="tl-foot">
              اللي يظهر «طالب» أو «طالبة» ما اختار إظهار اسمه — محسوب في العدد، وبدون اسم.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

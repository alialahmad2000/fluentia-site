import { useCallback, useEffect, useRef, useState } from "react";
import { PRICING_HASH, onPricingClick } from "../../lib/payFirst";
import { MARK_BOX, MARK_PATHS } from "../../lib/brandMark";
import { track } from "../../lib/track";
import { Line2, TrustLogos } from "../next/DawnHero";

/**
 * The first screen of `/` since 2026-12-22 (docs/hero-stage/SPEC.md, part A): the copy on a cream panel,
 * beside it a navy stage where someone answers in English in one of three situations and gets the mistake
 * corrected and explained in Arabic. HTML, CSS and SVG only; styles in hero-stage.css.
 *
 * The phone is an illustration («مثال توضيحي»): its play button and «قلها مرة ثانية» are drawings.
 * The prerendered HTML holds scene 1 already corrected, so the hero is complete before JavaScript.
 *
 * Motion: a scene first shows its mistake on a grey card; FIX_MS later the card turns gold. It plays the
 * three scenes once, returns to the first and stops; a tap stops it for good. It waits while hovered,
 * focused, off screen or in a hidden tab, and never runs with reduced motion.
 *
 * Restore the previous hero: src/content/heroView.js.
 */
const SCENE_MS = 6500;
const FIX_MS = 1300;

/* parts: [text] | [word, "x"] the wrong word | [word, "n"] the missing word, written with the space before it so that
   the sentence as first said has no double or stray space */
const SCENES = [
  {
    id: "meeting", tab: "في الاجتماع", title: "تدريب الاجتماع", step: 2, who: "مديرك يسألك",
    q: "When will the report be ready?",
    parts: [["I "], ["am", "x"], [" expect it to be ready by tomorrow."]],
    why: "expect فعل، فما نحط قبله am.",
    next: "جمل تفيدك في الاجتماع",
    more: ["Could you walk me through it?", "Let me get back to you on that.", "I see your point."],
  },
  {
    id: "interview", tab: "في المقابلة", title: "تدريب المقابلة", step: 3, who: "مسؤول التوظيف يسألك",
    q: "Tell me about your experience.",
    parts: [["I have 5 years"], ["of", "n"], [" experience in sales."]],
    why: "نقول years of experience، ولا ننسى of.",
    next: "جمل تفيدك في المقابلة",
    more: ["I led a team of six people.", "What does success look like here?", "I work well under pressure."],
  },
  {
    id: "travel", tab: "في السفر", title: "تدريب السفر", step: 4, who: "موظف الفندق يسألك",
    q: "Do you have a reservation?",
    parts: [["Yes, I booked "], ["since", "x"], [" two weeks"], ["ago", "n"], ["."]],
    why: "مع الماضي نقول ago بعد المدة، مو since قبلها.",
    next: "جمل تفيدك في الفندق",
    more: ["Could I get a late checkout?", "Is breakfast included?", "Could you call me a taxi?"],
  },
];
const STEPS = 5;

const BARS = [10, 18, 28, 14, 34, 22, 12, 30, 38, 20, 12, 26, 34, 16, 24, 36, 18, 10, 22, 32, 14, 26, 18, 30, 12, 8];

/** English words inside an Arabic sentence, each run isolated so the punctuation stays where Arabic puts it. */
const isolated = (text) =>
  text.split(/([A-Za-z]+(?: [A-Za-z]+)*)/).map((run, i) => (i % 2 ? <bdi key={i} lang="en" dir="ltr">{run}</bdi> : run));

function Answer({ parts }) {
  return parts.map(([text, kind], i) => {
    if (kind === "n") return <span key={i} className="hstg-add">{" "}<ins>{text}</ins></span>;
    const Tag = kind === "x" ? "del" : "span";
    return <Tag key={i}>{text}</Tag>;
  });
}

/** The answer as it should be said, for the screen-reader announcement. */
const spoken = (s) => `${s.parts.filter(([, k]) => k !== "x").map(([t, k]) => (k === "n" ? ` ${t}` : t)).join("").replace(/\s+/g, " ")} ${s.why}`;

function Stage() {
  const stageRef = useRef(null);
  const fixTimer = useRef(0);
  const stopRound = useRef(() => {});
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(true);
  const [moved, setMoved] = useState(false); // nothing animates until the first scene change
  const [chosen, setChosen] = useState(false); // the visitor is driving: announce what changes

  const show = useCallback((i) => {
    window.clearTimeout(fixTimer.current);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMoved(true);
    setIndex(i);
    setDone(still);
    if (!still) fixTimer.current = window.setTimeout(() => setDone(true), FIX_MS);
  }, []);

  // One round on its own: 1 → 2 → 3 → 1, then it stays.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !window.matchMedia) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wait = { hover: false, focus: false, away: typeof IntersectionObserver !== "undefined", hidden: document.hidden };
    // the pointer or the focus may already be here when this runs (the page hydrates late): no enter event then
    wait.hover = window.matchMedia("(hover: hover)").matches && el.matches(":hover");
    wait.focus = el.contains(document.activeElement);
    let advanced = 0;
    let stopped = false;
    let timer = 0;
    const plan = () => {
      window.clearTimeout(timer);
      if (stopped || advanced >= SCENES.length || reduce.matches || Object.values(wait).some(Boolean)) return;
      timer = window.setTimeout(() => {
        advanced += 1;
        show(advanced % SCENES.length);
        plan();
      }, SCENE_MS);
    };
    const set = (key, value) => {
      if (wait[key] === value) return;
      wait[key] = value;
      plan();
    };
    stopRound.current = () => {
      stopped = true;
      window.clearTimeout(timer);
    };

    const enter = (e) => e.pointerType === "mouse" && set("hover", true);
    const leave = (e) => e.pointerType === "mouse" && set("hover", false);
    const focusIn = () => set("focus", true);
    const focusOut = (e) => !el.contains(e.relatedTarget) && set("focus", false);
    const visibility = () => set("hidden", document.hidden);
    const motion = () => {
      if (reduce.matches) {
        window.clearTimeout(fixTimer.current);
        setDone(true);
      }
      plan();
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", focusIn);
    el.addEventListener("focusout", focusOut);
    document.addEventListener("visibilitychange", visibility);
    reduce.addEventListener?.("change", motion);
    let io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(([e]) => set("away", e.intersectionRatio < 0.35), { threshold: [0, 0.35] });
      io.observe(el);
    }
    plan();
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(fixTimer.current);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", focusIn);
      el.removeEventListener("focusout", focusOut);
      document.removeEventListener("visibilitychange", visibility);
      reduce.removeEventListener?.("change", motion);
      io?.disconnect();
    };
  }, [show]);

  const pick = (i) => {
    stopRound.current();
    setChosen(true);
    show(i);
    track("hero_scene_select", { scene: SCENES[i].id });
  };

  const scene = SCENES[index];
  return (
    <div ref={stageRef} className="hstg-stage" data-moved={moved ? "" : undefined} data-done={done ? "" : undefined} data-scene={scene.id}>
      {/* its own clipping box: the mark starts outside the stage, and must not make the stage scrollable */}
      <div className="hstg-deco" aria-hidden="true">
        <svg className="hstg-mark" viewBox={MARK_BOX.join(" ")} focusable="false">
          {MARK_PATHS.map(([, d], i) => <path key={i} d={d} />)}
        </svg>
      </div>
      <div className="hstg-scene">
        <div className="hstg-tabs" role="group" aria-label="اختر الموقف">
          {SCENES.map((s, i) => (
            <button key={s.id} type="button" className="hstg-tab" aria-pressed={i === index} onClick={() => pick(i)}>
              {s.tab}
            </button>
          ))}
        </div>

        {/* A tap anywhere on the phone moves on; the tabs are the keyboard way to do the same. */}
        <div className="hstg-phone" onClick={() => pick((index + 1) % SCENES.length)}>
          <div className="hstg-screen">
            <div className="hstg-row hstg-titlerow">
              <span className="hstg-name">{scene.title}</span>
              <span className="hstg-quiet">{scene.step} من {STEPS}</span>
            </div>
            <div className="hstg-progress" aria-hidden="true"><i style={{ width: `${(scene.step / STEPS) * 100}%` }} /></div>

            <div key={scene.id} className="hstg-ask">
              <div className="hstg-row hstg-who"><span>{scene.who}</span><span>مثال توضيحي</span></div>
              <p className="hstg-q" dir="ltr" lang="en">{scene.q}</p>
            </div>

            <div className="hstg-player" aria-hidden="true">
              <span className="hstg-play"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
              <span className="hstg-wave">
                {BARS.map((_, k) => <i key={k} style={{ height: BARS[(k + index * 5) % BARS.length] }} />)}
              </span>
              <span className="hstg-quiet hstg-time">0:04</span>
            </div>

            {/* The three answers share one cell, so the card is as tall as the longest at every width. */}
            <div className="hstg-card" data-chat-avoid="">
              {SCENES.map((s, i) => (
                <div key={s.id} className="hstg-answer" data-on={i === index ? "" : undefined}>
                  <p className="hstg-said" dir="ltr" lang="en"><Answer parts={s.parts} /></p>
                  <p className="hstg-why">{isolated(s.why)}</p>
                </div>
              ))}
            </div>

            <div className="hstg-mic" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24">
                <rect x="9" y="3" width="6" height="11" rx="3" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
              قلها مرة ثانية
            </div>
            <p className="hstg-next">{scene.next}</p>
            {scene.more.map((m) => <p key={m} className="hstg-more" dir="ltr" lang="en">{m}</p>)}
          </div>
        </div>
      </div>
      <p className="hstg-sr" role="status">{chosen && done ? isolated(spoken(scene)) : ""}</p>
    </div>
  );
}

export default function HeroStage({ copy, logoDir = "ink", logoColor = false }) {
  return (
    <section id="fx-top" className="hstg">
      <div className="hstg-copy">
        <p className="hstg-eyebrow">{copy.eyebrow}</p>
        {/* Headline A/B test: both headlines are in the markup, CSS (index.html, html[data-hero]) shows one, so the
            variant is right from the prerendered HTML and hydration has nothing to reconcile. Variant A is the
            <h1> (what crawlers and no-JS visitors get); B is a level-1 heading role while it is the visible one. */}
        <h1 className="dh-title" data-hv="a">
          <span className="dh-l"><span className="dh-l-in"><Line2 text={copy.h1} accentWord={copy.key} /></span></span>
        </h1>
        {copy.line ? <p className="dh-line" data-hv="a">{copy.line}</p> : null}
        {copy.alt ? (
          <>
            <p className="dh-title" role="heading" aria-level={1} data-hv="b">
              <span className="dh-l"><span className="dh-l-in"><Line2 text={copy.alt.h1} accentWord={copy.alt.key} /></span></span>
            </p>
            {copy.alt.line ? <p className="dh-line" data-hv="b">{copy.alt.line}</p> : null}
          </>
        ) : null}
        <p className="hstg-sub">{copy.sub}</p>
        <div className="hstg-actions">
          <a href={PRICING_HASH} onClick={onPricingClick} data-cta="hero_see_packages" className="hstg-cta">
            {copy.cta}
            <span aria-hidden="true">←</span>
          </a>
          <a href="/level-test?src=site_home" data-cta="hero_level_test" className="hstg-link">{copy.link}</a>
          {copy.adultsLink ? <a href="/adults" data-cta="hero_adults" className="hstg-link hstg-link--quiet">{copy.adultsLink}</a> : null}
        </div>
        <p className="hstg-trust">{copy.trust}</p>
        <p className="hstg-caption">{copy.caption}</p>
        <TrustLogos dir={logoDir} color={logoColor} describedBy={copy.logoNote ? "dh-logo-note" : undefined} />
        {copy.logoNote ? <p className="hstg-note" id="dh-logo-note" title={copy.logoNote}>{copy.logoNote}</p> : null}
      </div>
      <Stage />
    </section>
  );
}

/* A recording, and a clip of Dr. Ali. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cx } from "./bi";
import { around, clock } from "./marks";

/** play, position, length, and a plain sentence when the sound does not come. */
export function useSound(src, { onPlay } = {}) {
  const a = useRef(null), [on, setOn] = useState(false), [t, setT] = useState(0), [len, setLen] = useState(0), [bad, setBad] = useState(false);
  useEffect(() => { setOn(false); setT(0); setBad(false); }, [src]);
  useEffect(() => {
    if (!on) return undefined;
    let id;
    const go = () => { if (a.current) setT(a.current.currentTime); id = requestAnimationFrame(go); };
    id = requestAnimationFrame(go);
    return () => cancelAnimationFrame(id);
  }, [on]);
  const play = () => {
    const el = a.current;
    if (!el || !src) return;
    if (bad) { setBad(false); el.load(); }
    if (el.paused) el.play().catch((e) => { if (e.name !== "AbortError") setBad(true); }); else el.pause();
  };
  const seek = (v) => { if (a.current) { a.current.currentTime = v; setT(v); } };
  const tag = src ? (
    <audio ref={a} src={src} preload="metadata" onPlay={() => { setOn(true); onPlay?.(); }} onPause={() => setOn(false)} onEnded={() => setOn(false)}
      onLoadedMetadata={(e) => setLen(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)} onError={() => { setBad(true); setOn(false); }} />
  ) : null;
  return { a, on, t, len, bad, play, seek, tag };
}
export const Bad = ({ text }) => <p className="sp-bad" role="alert">{text || "الصوت ما اشتغل. زر التشغيل يحاول مرة ثانية."}</p>;
export const PlayBtn = ({ on, onClick, what = "التسجيل", ...rest }) => (
  <button type="button" className="sp-play" onClick={onClick} aria-label={on ? `إيقاف ${what}` : `تشغيل ${what}`} {...rest}>{on ? <Pause fill="currentColor" aria-hidden="true" /> : <Play fill="currentColor" aria-hidden="true" />}</button>
);

const ACCENT = { uk: "لهجة بريطانية", us: "لهجة أمريكية", au: "لهجة أسترالية", ca: "لهجة كندية", nz: "لهجة نيوزيلندية", british: "لهجة بريطانية", american: "لهجة أمريكية", australian: "لهجة أسترالية", canadian: "لهجة كندية" };
const accentAr = (a) => ACCENT[String(a || "").toLowerCase()];
export function Recording({ s, script, proof }) {
  const p = useSound(s.audio), len = p.len || s.seconds || 0, [slow, setSlow] = useState(false), [text, setText] = useState(false);
  const lines = Array.isArray(script) ? script : script ? [{ text: script }] : [];
  useEffect(() => { if (p.a.current) p.a.current.playbackRate = slow ? 0.8 : 1; }, [slow, p.a, p.on]);
  const at = len ? Math.min(1, p.t / len) : 0;
  return (
    <section className="sp-rec" aria-label="التسجيل">
      {p.tag}
      <div className="sp-rec__row">
        <PlayBtn on={p.on} onClick={p.play} />
        <span className="sp-track"><i style={{ transform: `scaleX(${at})` }} aria-hidden="true" />
          <input type="range" dir="ltr" min={0} max={len || 1} step={0.1} value={Math.min(p.t, len || 1)} aria-label="مكان التشغيل" aria-valuetext={clock(p.t)} onChange={(e) => p.seek(Number(e.target.value))} />
        </span>
        <span className="sp-num" dir="ltr">{len ? clock(len - p.t) : "0:00"}</span>
      </div>
      <div className="sp-rec__more">
        <button type="button" className="sp-link" onClick={() => p.seek(Math.max(0, p.t - 5))}><RotateCcw aria-hidden="true" /> 5 ثواني</button>
        <button type="button" className="sp-link" aria-pressed={slow} onClick={() => setSlow(!slow)}>{slow ? "السرعة العادية" : "أبطأ"}</button>
        {script && <button type="button" className="sp-link" aria-expanded={text} onClick={() => setText(!text)}>{text ? "إخفاء النص" : "نص التسجيل"}</button>}
        {accentAr(s.accent) && <span>{accentAr(s.accent)}</span>}
      </div>
      {p.bad && <Bad />}
      {text && script && (
        <div className="sp-script" dir="ltr" lang="en">
          {lines.map((l, i) => <p key={i}>{l.speaker && <b>{l.speaker} </b>}{around(l.text, proof).map((x, k) => (x.hit ? <mark key={k}>{x.t}</mark> : x.t))}</p>)}
        </div>
      )}
    </section>
  );
}

/** An example that can be heard: one button. */
export function Say({ src }) {
  const p = useSound(src);
  return <>{p.tag}<button type="button" className="sp-link sp-say" onClick={p.play}>{p.on ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}{p.on ? "إيقاف" : "سماع الجملة"}</button>{p.bad && <Bad />}</>;
}

/** Dr. Ali's own words, each lighting up as he says it. `src` may come later than the words. */
export function Clip({ words, seconds, src, bad, onPlay, big }) {
  const p = useSound(src, { onPlay });
  const now = useMemo(() => {
    if (p.t <= 0) return -1;
    let i = -1;
    for (const [n, w] of words.entries()) { if (w.t <= p.t + 0.05) i = n; else break; }
    return i;
  }, [p.t, words]);
  // a word with `p` opens a paragraph, so English and Arabic sentences each read from their own side
  const paras = useMemo(() => words.reduce((out, { w, p: opens }, i) => { if (!i || opens) out.push([]); out[out.length - 1].push({ i, w }); return out; }, []), [words]);
  return (
    <section className={cx("sp-clip", big && "is-big")} aria-label="من شرح د. علي">
      {p.tag}
      <p className="sp-clip__by">من شرح د. علي</p>
      {paras.map((list) => (
        <p key={list[0].i} className="sp-clip__w" dir={paras.length > 1 ? (list.filter((x) => /[\u0600-\u06FF]/.test(x.w)).length * 2 > list.length ? "rtl" : "ltr") : "auto"}>
          {list.map(({ i, w }) => <span key={i} className={now < 0 || i <= now ? "is-said" : undefined}>{w} </span>)}
        </p>
      ))}
      <div className="sp-rec__row">
        <PlayBtn on={p.on} onClick={p.play} what="المقطع" aria-disabled={!src || undefined} />
        <span className="sp-num" dir="ltr">{clock((p.len || seconds || 0) - p.t)}</span>
      </div>
      {(p.bad || bad) && <Bad text={bad} />}
    </section>
  );
}

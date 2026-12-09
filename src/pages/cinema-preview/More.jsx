import { Fragment, useEffect, useRef, useState } from "react";
import { PRICING, FAQ as SITE_FAQ } from "../landing-v2/content";
import { TICKER, TRY, LEVELS, FIT, PACKAGES, APP, FAQ, FOOTER_V2, CTA, DEF } from "./copy";
import { buildWhatsAppUrl } from "../../lib/whatsapp";
import { Mark } from "./Footage";
import LegalFooter from "../../components/LegalFooter";
import { linkCancel, AutoRenewNote } from "../../components/CancelLink";

/**
 * /preview v2 (2026-11-29): the chapters the live homepage carried and the first
 * cut left out (levels, fit, packages, app, FAQ), plus three small hands-on demos.
 * Flat colour only. Every interactive bit works without JS for reading (prerender),
 * and motion stops under prefers-reduced-motion.
 */

const fmt = (n) => n.toLocaleString("en-US");

/** Arabic text with English runs: isolate each Latin run so the bidi order holds on every phone. */
export function Mixed({ text }) {
  return text.split(/((?:[0-9]+ )?[A-Za-z][A-Za-z0-9'’\- ]*[A-Za-z0-9]|[A-Za-z])/).map((part, i) =>
    i % 2 ? (
      <bdi key={i} lang="en" dir="ltr">
        {part}
      </bdi>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function Kicker({ n, children }) {
  return (
    <p className="cv-kicker">
      <span className="cv-kicker-n">{n}</span>
      <span>{children}</span>
    </p>
  );
}

function Book({ id, children = CTA, className = "cv-btn", pkg }) {
  // pkg rides along in the URL; /start stores the full landing URL on the lead.
  const href = pkg ? `/start?src=site_home&pkg=${pkg}` : "/start?src=site_home";
  return (
    <a className={className} href={href} data-open-form="" data-cta={id}>
      {children}
    </a>
  );
}

/** The plain definition band right under the hero (see DEF in copy.js). */
export function Def() {
  const from = Math.min(...(PRICING.entryTier.unlisted ? [] : [PRICING.entryTier.price]), ...PRICING.tiers.map((t) => t.price), PRICING.vipTier.price, PRICING.intensiveTier.price);
  return (
    <section className="cv-def" aria-label="عن أكاديمية طلاقة">
      <p className="cv-wrap cv-def-line">
        <Mixed text={DEF.line.replace("{from}", fmt(from))} />
      </p>
    </section>
  );
}

/** A flat, endless strip of real English phrases under the hero. */
export function Ticker() {
  const row = TICKER.map((t) => (
    <Fragment key={t}>
      <span className="cv-tick-t">{t}</span>
      <Mark className="cv-tick-m" />
    </Fragment>
  ));
  return (
    <div className="cv-tick" aria-hidden="true">
      <div className="cv-tick-row" dir="ltr">
        <div className="cv-tick-run">{row}</div>
        <div className="cv-tick-run">{row}</div>
      </div>
    </div>
  );
}

/* ── 04 · try it ─────────────────────────────────────── */

function TryRead() {
  const { read } = TRY;
  const [open, setOpen] = useState(-1);
  return (
    <div className="cv-try-card is-read">
      <p className="cv-try-tag">{read.tag}</p>
      <p className="cv-try-hint">{read.hint}</p>
      <div className="cv-try-read">
        {read.lines.map((l, i) => (
          <button
            key={l.en}
            type="button"
            className={`cv-try-line ${open === i ? "is-open" : ""}`}
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? -1 : i)}
          >
            <span className="cv-try-en" lang="en" dir="ltr">
              {l.en}
            </span>
            <span className="cv-try-ar">{l.ar}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TryListen() {
  const { listen } = TRY;
  const words = listen.line.split(" ");
  const audio = useRef(null);
  const raf = useRef(0);
  const [at, setAt] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);

  // The highlight reads the audio's own clock, so it stays on the word being said at any speed.
  const tick = () => {
    const el = audio.current;
    if (!el) return;
    const ms = el.currentTime * 1000;
    let k = -1;
    for (let i = 0; i < listen.timings.length; i += 1) if (ms >= listen.timings[i][0] - 40) k = i;
    setAt(k);
    raf.current = window.requestAnimationFrame(tick);
  };
  const halt = () => {
    window.cancelAnimationFrame(raf.current);
    setPlaying(false);
  };
  useEffect(() => () => window.cancelAnimationFrame(raf.current), []);

  const play = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) {
      el.pause();
      el.currentTime = 0;
      halt();
      setAt(-1);
      return;
    }
    el.playbackRate = slow ? 0.75 : 1;
    el.currentTime = 0;
    const p = el.play();
    setPlaying(true);
    raf.current = window.requestAnimationFrame(tick);
    if (p && p.catch) p.catch(() => { halt(); setAt(-1); });
  };
  const toggleSlow = () => {
    const next = !slow;
    setSlow(next);
    if (audio.current) audio.current.playbackRate = next ? 0.75 : 1;
  };

  return (
    <div className="cv-try-card is-listen">
      <p className="cv-try-tag">{listen.tag}</p>
      <p className="cv-try-hint">{listen.hint}</p>
      <p className="cv-try-karaoke" lang="en" dir="ltr" data-playing={playing || at >= 0 ? "" : undefined}>
        {words.map((w, i) => (
          <Fragment key={`${w}-${i}`}>
            {i > 0 && " "}
            <span className={i === at ? "is-now" : i < at ? "is-done" : ""}>{w}</span>
          </Fragment>
        ))}
      </p>
      <p className="cv-try-ar is-shown">{listen.ar}</p>
      <div className="cv-try-ctrl">
        <button type="button" className="cv-try-play" onClick={play} aria-pressed={playing}>
          <span className="cv-try-play-i" aria-hidden="true">
            {playing ? "■" : "▶"}
          </span>
          {playing ? listen.stop : listen.play}
        </button>
        <button type="button" className="cv-try-speed" onClick={toggleSlow} aria-pressed={slow}>
          {listen.slow}
        </button>
      </div>
      <audio
        ref={audio}
        src={listen.src}
        preload="none"
        onEnded={() => {
          halt();
          setAt(words.length);
          window.setTimeout(() => setAt(-1), 900);
        }}
      />
      <p className="cv-try-note">{listen.note}</p>
    </div>
  );
}

function TrySpeak() {
  const { speak } = TRY;
  const [pick, setPick] = useState(-1);
  const o = pick >= 0 ? speak.options[pick] : null;
  return (
    <div className="cv-try-card is-speak">
      <p className="cv-try-tag">{speak.tag}</p>
      <p className="cv-try-hint">{speak.hint}</p>
      <div className="cv-chat" aria-live="polite">
        <p className="cv-bub is-laila" lang="en" dir="ltr">
          {speak.laila}
        </p>
        {o ? (
          <>
            <p className={`cv-bub is-me ${o.ok ? "is-ok" : "is-bad"}`} lang="en" dir="ltr">
              {o.say}
            </p>
            <div className="cv-bub is-fix">
              {o.fix && (
                <p lang="en" dir="ltr" className="cv-fix-en">
                  {o.fix}
                </p>
              )}
              <p>
                <Mixed text={o.why} />
              </p>
            </div>
          </>
        ) : null}
      </div>
      <div className="cv-try-opts">
        {speak.options.map((op, i) => (
          <button
            key={op.say}
            type="button"
            className={`cv-try-opt ${pick === i ? "is-on" : ""}`}
            onClick={() => setPick(i)}
            lang="en"
            dir="ltr"
          >
            {op.say}
          </button>
        ))}
      </div>
      <p className="cv-try-note">{speak.note}</p>
    </div>
  );
}

export function Try() {
  return (
    <section className="cv-sec cv-try" aria-labelledby="cv-try-t" data-section="try">
      <div className="cv-wrap">
        <Kicker n={TRY.kicker}>{TRY.label}</Kicker>
        <h2 id="cv-try-t" className="cv-h2 cv-h2-xl">
          {TRY.title}
        </h2>
        <p className="cv-lede">{TRY.sub}</p>
        <div className="cv-try-grid">
          <TryRead />
          <TryListen />
          <TrySpeak />
        </div>
        <a className="cv-more-link" href="/tour/unit" data-cta="try_tour">
          {TRY.tour}
        </a>
      </div>
    </section>
  );
}

/* ── 05 · levels staircase + quick check ─────────────── */

export function Levels() {
  const { quiz } = LEVELS;
  const [ans, setAns] = useState([]);
  const done = ans.length === quiz.items.length;
  const score = ans.reduce((s, a, i) => s + (a === quiz.items[i].a ? 1 : 0), 0);
  const lit = done ? quiz.stepFor[score] : -1;
  const q = quiz.items[ans.length];

  return (
    <section id="levels" className="cv-sec cv-lv" aria-labelledby="cv-lv-t" data-section="levels">
      <div className="cv-wrap">
        <Kicker n={LEVELS.kicker}>{LEVELS.label}</Kicker>
        <h2 id="cv-lv-t" className="cv-h2">
          {LEVELS.title}
        </h2>
        <p className="cv-lede">{LEVELS.sub}</p>

        <ol className="cv-stair" aria-label="مستويات المنهج">
          {LEVELS.steps.map((s, i) => (
            <li key={s.code} className={`cv-stair-step ${i === lit ? "is-lit" : ""}`} style={{ "--i": i }}>
              <span className="cv-stair-code" lang="en" dir="ltr">
                {s.code}
              </span>
              <span className="cv-stair-line">{s.line}</span>
              {i === lit && <span className="cv-stair-you">أنت هنا تقريباً</span>}
            </li>
          ))}
        </ol>

        <div className="cv-quiz" aria-live="polite">
          <div className="cv-quiz-head">
            <p className="cv-quiz-t">{quiz.title}</p>
            <ol className="cv-quiz-dots" aria-hidden="true">
              {quiz.items.map((_, i) => (
                <li key={i} className={i < ans.length ? "is-done" : i === ans.length ? "is-now" : ""} />
              ))}
            </ol>
          </div>
          {!done ? (
            <div className="cv-quiz-q">
              <p className="cv-quiz-en" lang="en" dir="ltr">
                {q.q}
              </p>
              <div className="cv-quiz-opts">
                {q.options.map((op, i) => (
                  <button key={op} type="button" className="cv-quiz-opt" lang="en" dir="ltr" onClick={() => setAns([...ans, i])}>
                    {op}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="cv-quiz-res">
              <p className="cv-quiz-code" dir="ltr">
                {LEVELS.steps[lit].code}
              </p>
              <p className="cv-quiz-big">{quiz.result[score]}</p>
              <p className="cv-quiz-score">
                <span dir="ltr">
                  {score}/{quiz.items.length}
                </span>{" "}
                إجابات صحيحة
              </p>
              <div className="cv-actions">
                <a className="cv-btn" href="/level-test?src=site_home" data-cta="cv_levels_test">
                  {quiz.cta}
                </a>
                <button type="button" className="cv-link cv-link-btn" onClick={() => setAns([])}>
                  {quiz.again}
                </button>
              </div>
            </div>
          )}
          <p className="cv-quiz-note">{quiz.note}</p>
          {!done && (
            <a className="cv-more-link" href="/level-test?src=site_home" data-cta="cv_levels_test_direct">
              {quiz.testLink}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── 08 · fit ────────────────────────────────────────── */

export function Fit() {
  return (
    <section className="cv-sec cv-fit" aria-labelledby="cv-fit-t" data-section="fit">
      <div className="cv-wrap">
        <Kicker n={FIT.kicker}>{FIT.label}</Kicker>
        <h2 id="cv-fit-t" className="cv-h2 cv-h2-xl">
          {FIT.title}
        </h2>
        <div className="cv-fit-grid">
          {[FIT.yes, FIT.no].map((col, c) => (
            <div key={col.title} className={`cv-fit-col ${c ? "is-no" : "is-yes"}`}>
              <h3 className="cv-fit-h">{col.title}</h3>
              <ul>
                {col.items.map((t) => (
                  <li key={t}>
                    <span className="cv-fit-i" aria-hidden="true">
                      {c ? "×" : "✓"}
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── 09 · packages (data: PRICING) ───────────────────── */

function Price({ n }) {
  return (
    <p className="cv-pk-price">
      <span className="cv-pk-n">{fmt(n)}</span>
      <span className="cv-pk-suf">{PACKAGES.perMonth}</span>
    </p>
  );
}

function featText(f) {
  return typeof f === "string" ? f : f.text;
}

export function Packages() {
  const { entryTier: entry, tiers, vipTier: vip, intensiveTier: intensive } = PRICING;
  const trust = PRICING.trust.split("·").map((s) => s.trim()).filter(Boolean);
  const group = tiers;
  const solo = [vip, intensive].filter(Boolean);
  return (
    <section id="packages" className="cv-sec cv-pk" aria-labelledby="cv-pk-t" data-section="packages">
      <div className="cv-wrap">
        <Kicker n={PACKAGES.kicker}>{PACKAGES.label}</Kicker>
        <h2 id="cv-pk-t" className="cv-h2 cv-h2-xl">
          {PACKAGES.title}
        </h2>
        <p className="cv-lede">{PACKAGES.sub}</p>
        <ul className="cv-pk-trust">
          {trust.map((t) => (
            <li key={t}>{linkCancel(t)}</li>
          ))}
        </ul>

        <p className="cv-pk-group">{PACKAGES.groupLabel}</p>
        <div className="cv-pk-grid">
          {group.map((t) => (
            <article key={t.id} className={`cv-pk-card ${t.isHero ? "is-hero" : ""}`}>
              {t.isHero && <p className="cv-pk-badge">{PACKAGES.recommended}</p>}
              <h3 className="cv-pk-name">{t.name}</h3>
              <p className="cv-pk-tag">{t.tagline}</p>
              <Price n={t.price} />
              <ul className="cv-pk-feats">
                {t.features.map((f) => (
                  <li key={featText(f)}>{featText(f)}</li>
                ))}
              </ul>
              <Book id={`cv_pk_${t.id}`} pkg={t.id} className={t.isHero ? "cv-btn cv-btn-ink" : "cv-btn cv-btn-line"}>
                {t.ctaLabel}
              </Book>
            </article>
          ))}
        </div>

        <div className="cv-pk-group-row">
          <p className="cv-pk-group">{PACKAGES.soloLabel}</p>
          <a className="cv-more-link" href="/private?src=site_home" data-cta="pk_private">
            {PACKAGES.soloMore}
          </a>
        </div>
        <div className="cv-pk-grid is-two">
          {solo.map((t) => (
            <article key={t.id} className="cv-pk-card is-solo">
              <p className="cv-pk-badge is-line">{t.badge}</p>
              <h3 className="cv-pk-name">{t.name}</h3>
              <p className="cv-pk-tag">{t.promise || t.tagline}</p>
              <Price n={t.price} />
              <ul className="cv-pk-feats">
                {(t.inside || []).map((r) => (
                  <li key={r.label}>
                    <strong>{r.label}</strong> <span>{r.detail}</span>
                  </li>
                ))}
              </ul>
              <Book id={`cv_pk_${t.id}`} pkg={t.id} className="cv-btn cv-btn-line">
                {t.ctaLabel}
              </Book>
            </article>
          ))}
        </div>

        {entry && !entry.unlisted && (
          <article className="cv-pk-entry">
            <div>
              <p className="cv-pk-group is-inline">{PACKAGES.platformLabel}</p>
              <h3 className="cv-pk-name">{entry.name}</h3>
              <p className="cv-pk-tag">{entry.tagline}</p>
            </div>
            <Price n={entry.price} />
            <Book id={`cv_pk_${entry.id}`} pkg={entry.id} className="cv-btn cv-btn-line">
              {entry.ctaLabel}
            </Book>
          </article>
        )}
        <AutoRenewNote className="cv-pk-help" />
        <p className="cv-pk-help">{PACKAGES.help}</p>
      </div>
    </section>
  );
}

/* ── 10 · app ────────────────────────────────────────── */

export function App() {
  return (
    <section className="cv-sec cv-app" aria-labelledby="cv-app-t" data-section="app">
      <div className="cv-wrap cv-app-in">
        <div className="cv-app-copy">
          <Kicker n={APP.kicker}>{APP.label}</Kicker>
          <h2 id="cv-app-t" className="cv-h2 cv-h2-xl">
            {APP.title}
          </h2>
          <p className="cv-lede">{APP.body}</p>
          <div className="cv-actions">
            <a className="cv-btn cv-btn-ink" href={APP.url} target="_blank" rel="noopener" data-cta="cv_app_store">
              <svg className="cv-apple" viewBox="0 0 17 20" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2.1-.9-3.4-.9-1.8 0-3.4 1-4.3 2.6-1.8 3.2-.5 7.9 1.3 10.5.9 1.3 1.9 2.7 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.6-1-2.6-4.2zM11.6 3c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"
                />
              </svg>
              {APP.badge}
            </a>
          </div>
        </div>
        <div className="cv-app-phone">
          <div className="cv-phone">
            <picture>
              <source type="image/avif" srcSet="/home/dawn/plan-400.avif 400w, /home/dawn/plan-600.avif 600w" sizes="(min-width: 900px) 300px, 64vw" />
              <img src="/home/dawn/plan-400.webp" srcSet="/home/dawn/plan-400.webp 400w, /home/dawn/plan-600.webp 600w" sizes="(min-width: 900px) 300px, 64vw" alt={APP.shotAlt} loading="lazy" decoding="async" />
            </picture>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── 11 · FAQ ────────────────────────────────────────── */

export function Faq() {
  return (
    <section id="faq" className="cv-sec cv-faq" aria-labelledby="cv-faq-t" data-section="faq">
      <div className="cv-wrap cv-faq-in">
        <div>
          <Kicker n={FAQ.kicker}>{FAQ.label}</Kicker>
          <h2 id="cv-faq-t" className="cv-h2">
            {FAQ.title}
          </h2>
        </div>
        <div className="cv-faq-list">
          {[...SITE_FAQ.items, ...FAQ.items].map((it, i) => (
            <details key={it.q} className="cv-faq-item" open={i === 0}>
              <summary>
                <span>{it.q}</span>
                <span className="cv-faq-x" aria-hidden="true" />
              </summary>
              <p>{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── footer ──────────────────────────────────────────── */

export function FooterV2() {
  return (
    <footer className="cv-foot">
      <div className="cv-wrap cv-foot-v2">
        <div className="cv-foot-brand">
          <a className="cv-brand" href="/">
            <Mark className="cv-brand-mark" />
            <span>طلاقة</span>
          </a>
          <p>{FOOTER_V2.line}</p>
          <p className="cv-foot-small">{FOOTER_V2.disamb}</p>
        </div>
        {FOOTER_V2.cols.map((c) => (
          <nav key={c.title} aria-label={c.title} className="cv-foot-col">
            <p className="cv-foot-h">{c.title}</p>
            <ul>
              {c.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} lang={l.lang} {...(l.ext ? { target: "_blank", rel: "noopener" } : {})}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="cv-foot-col">
          <p className="cv-foot-h">{FOOTER_V2.contact.title}</p>
          <ul>
            <li>
              <a href={buildWhatsAppUrl()} target="_blank" rel="noopener" data-cta="cv_footer_wa" dir="ltr">
                {FOOTER_V2.contact.wa}
              </a>
            </li>
            <li>
              <a href={`mailto:${FOOTER_V2.contact.email}`} dir="ltr">
                {FOOTER_V2.contact.email}
              </a>
            </li>
            {FOOTER_V2.contact.social.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener" lang="en">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a href={FOOTER_V2.contact.login.href} rel="noopener" data-cta="cv_footer_login">
                {FOOTER_V2.contact.login.label}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <LegalFooter style={{ marginTop: 32 }} />
    </footer>
  );
}

/** Count a number up once it scrolls into view (static under reduced motion / no IO). */
export function useCountUp(ref) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window)) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const els = [...root.querySelectorAll("[data-count]")];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          const el = e.target;
          const to = Number(el.getAttribute("data-count"));
          const t0 = performance.now();
          const step = (t) => {
            const p = Math.min(1, (t - t0) / 1400);
            const v = Math.round(to * (1 - Math.pow(1 - p, 3)));
            el.textContent = `+${fmt(v)}`;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.6 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ref]);
}

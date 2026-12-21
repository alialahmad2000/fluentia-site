import { useEffect, useRef, useState } from "react";
import Giant from "../../next/Giant";
import { StudentLine } from "../../../components/pricing/TopTiers";
import { checkoutPath } from "../../../lib/siteCheckout";
import { trackView, trackClick, onceHalfVisible } from "../../../lib/track";
import { enhanceSeats } from "../../../inner-light/seats.js";
import PackagesAnchor from "../../../components/PackagesAnchor";
import { COPY, TRACKS, CARDS, COMPARE, FIT, MALAK, PICKER, fmtPrice, recommend } from "../../../content/packagesSection.js";

/* the packages H2 carries the brand-course name (SEO: «دورة طلاقة»); same two-line Giant markup as TITLES.pricing */
const PRICING_TITLE = [
  { text: "اختر مسارك في", tone: "cream" },
  { text: "دورة طلاقة", tone: "gold" },
];

/**
 * Packages section (big update, Phase 2): the two-track layout of the spec. All copy, card data, tables and the picker
 * rules live in src/content/packagesSection.js; every other page renders the same cards with src/inner-light/packages.js.
 * A change to the card belongs in both (this file has its own CSS, sections.css "Packages", because `/` does not load il.css).
 *
 *   chooser → track 1 «القروب الصغير» (أساس, تميّز) → track 2 «التدريب الفردي» (المكثّف, التدريب الفردي) → private comparison
 *   → Malak → «وش الباقة اللي تناسبك؟» → «ساعدني أختار» → two paths.
 *
 * Card: name → short line → price → numbers strip → «لمين هذي الباقة؟» → «داخل الباقة» → duration → CTA → availability.
 * المكثّف is the flagship (N4): the one navy card, wider, first in its row. The seat line is live (src/inner-light/seats.js).
 */
const PRICE_LINES = Object.fromEntries(Object.values(CARDS).map((c) => [c.id, `${c.short}`]));

/* /private for one package, keeping the visitor's query string (UTM survives the hop) */
function privateHref(pkg, search) {
  const p = new URLSearchParams(search || "");
  p.set("pkg", pkg);
  return `/private?${p.toString()}`;
}

const COLLAPSE_AFTER = 4; // phones: «داخل الباقة» keeps its first 4 rows when a card has more than 5

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="rp-tick">
      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The month at a glance: one mark per meeting (solid = private class, ring = practice session), then what one costs. */
function Month({ c }) {
  const [classes, practice] = c.sessions;
  return (
    <div className="rp-month">
      <p className="rp-value"><b>{c.valueLine[0]}</b> <span>{c.valueLine[1]}</span></p>
      <span className="rp-marks" aria-hidden="true">
        {Array.from({ length: classes + practice }, (_, i) => <i key={i} className={i < classes ? undefined : "is-o"} />)}
      </span>
      <p className="rp-nums-note"><span><i aria-hidden="true" />{c.numsParts[0]}</span> <span><i className="is-o" aria-hidden="true" />{c.numsParts[1]}</span></p>
    </div>
  );
}

function Card({ c, qs }) {
  const [open, setOpen] = useState(false);
  const collapsible = c.inside.length > COLLAPSE_AFTER + 1;
  const nameId = `rp-${c.id}-name`;
  const moreId = `rp-${c.id}-more`;
  return (
    <article
      id={`rp-${c.id}`}
      className={`rp-card rp-card--${c.id}${c.highlight ? " is-navy is-top" : ""}${c.group ? " is-group" : " is-private"}${open ? " is-open" : ""}`}
      aria-labelledby={nameId}
    >
      {c.label ? <p className="rp-label">{c.label}</p> : null}
      <h4 id={nameId} className="rp-name">{c.name}</h4>
      <p className="rp-desc">{c.desc}</p>

      <div className="rp-price">
        <span className="rp-amount">{fmtPrice(c.price)}</span>
        <span className="rp-cur">ر.س</span>
        <span className="rp-per">/ شهرياً</span>
      </div>
      {c.priceNote ? <p className="rp-price-note">{c.priceNote}</p> : null}

      <ul className="rp-nums">
        {c.nums.map(([n, label]) => (
          <li key={label}><b>{n}</b><span>{label}</span></li>
        ))}
      </ul>
      {c.sessions ? <Month c={c} /> : null}

      <div className="rp-who">
        <h5>{COPY.who}</h5>
        <ul>{c.who.map((w) => <li key={w}>{w}</li>)}</ul>
      </div>

      <h5 className="rp-inside-h">{COPY.inside}</h5>
      <ul className="rp-inside" id={moreId}>
        {c.inside.map((t, i) => (
          <li key={t} className={collapsible && i >= COLLAPSE_AFTER ? "rp-extra" : undefined}><Tick /><span>{t}</span></li>
        ))}
      </ul>
      {collapsible ? (
        <button type="button" className="rp-expand" aria-expanded={open} aria-controls={moreId} onClick={() => setOpen((v) => !v)}>
          {open ? "إخفاء التفاصيل" : "شوف كل التفاصيل"}
        </button>
      ) : null}

      <div className="rp-dur">{c.durLines.map((l) => <p key={l}>{l}</p>)}</div>

      {c.result ? <p className="rp-result-past">{c.result}</p> : null}
      <a href={`${checkoutPath(c.slug)}?src=pricing`} className="rp-buy" data-cta={`buy_${c.slug}`} data-pkg={c.slug} data-pkg-name={c.short}>{c.cta}</a>
      <p className="rp-buy-price">{c.priceUnder}</p>
      <p className="rp-start">{c.availLine}</p>
      {c.group ? <p className="rp-seats" data-seats={c.slug} /> : null}
      {!c.group ? (
        <a href={privateHref(c.pkg, qs)} className="rp-more" data-cta={`pricing_private_${c.id}`}>
          اكتشف التجربة كاملة <span aria-hidden="true">←</span>
        </a>
      ) : null}
    </article>
  );
}

function Picker() {
  const [ans, setAns] = useState({});
  const done = PICKER.questions.every((q) => ans[q.id]);
  const rec = done ? recommend(ans) : null;
  const card = rec ? CARDS[rec.id] : null;
  const pick = (qid, val) => {
    const next = { ...ans, [qid]: val };
    setAns(next);
    if (PICKER.questions.every((q) => next[q.id])) {
      const r = recommend(next);
      // client-side only, nothing stored; hero_variant is added by track()
      trackClick("package_picker_result", { package: CARDS[r.id].short, goal: next.goal, mode: next.mode, budget: next.budget, page_path: window.location.pathname },
        { id: `fluentia_picker_${CARDS[r.id].slug}`, name: "Package picker result", extra: { package: CARDS[r.id].slug } });
    }
  };
  return (
    <div className="rp-picker" id="rp-picker">
      <h3 className="rp-sub-h">{COPY.pickerHeading}</h3>
      {PICKER.questions.map((q, qi) => (
        <fieldset key={q.id} className="rp-q">
          <legend><span className="rp-qn" aria-hidden="true">{qi + 1}</span>{q.label}</legend>
          <div className="rp-opts">
            {q.options.map(([val, label]) => (
              <label key={val} className={ans[q.id] === val ? "is-on" : undefined}>
                <input type="radio" name={`rp-q-${q.id}`} value={val} checked={ans[q.id] === val} onChange={() => pick(q.id, val)} />
                <span dir={/[\u0600-\u06FF]/.test(label) ? undefined : "ltr"}>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="rp-result" aria-live="polite">
        {card ? (
          <>
            <p className="rp-result-line">{PICKER.result(card.short)}</p>
            {rec.note ? <p className="rp-result-note">{PICKER.notes[rec.note]}</p> : null}
            <a href={`${checkoutPath(card.slug)}?src=pricing_picker`} className="rp-buy" data-cta={`picker_${card.slug}`} data-pkg={card.slug} data-pkg-name={card.short}>{card.cta}</a>
            <a href={`#rp-${card.id}`} className="rp-result-link">شوف تفاصيل الباقة</a>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default function PreviewPackages() {
  const [qs, setQs] = useState("");
  useEffect(() => { setQs(window.location.search); }, []);
  // view_packages: once per page view, when the section is >= 50% visible (or fills half the screen)
  const secRef = useRef(null);
  useEffect(() => onceHalfVisible(secRef.current, () => trackView("view_packages", { page_path: window.location.pathname }, { id: "fluentia_packages", name: "Packages section" })), []);
  useEffect(() => enhanceSeats(secRef.current), []);
  return (
    <section id="fx-pricing" ref={secRef} className="fx-block fx-block--pricing rp">
      <PackagesAnchor />
      <div className="fx-block-head">
        <Giant lines={PRICING_TITLE} className="fx-center-title" />
      </div>
      <div className="v1-container">
        <header className="rp-head">
          <h3 className="rp-choose-h">{COPY.heading}</h3>
          <p className="rp-renew">
            {COPY.renew}{" "}
            <a href={COPY.policyHref} className="rp-policy-link">{COPY.policyLabel}</a>
          </p>
          <p className="rp-facts">{COPY.arabicLine}</p>
          <p className="rp-facts">{COPY.riyadhLine}</p>
        </header>

        <nav className="rp-choose" aria-label={COPY.heading}>
          {TRACKS.map((t) => (
            <a key={t.id} href={`#${t.anchor}`} className="rp-choose-card" data-cta={`track_${t.id}`}>
              <b>{t.name}</b>
              <span className="rp-choose-price">{t.priceLine}</span>
              <span className="rp-choose-blurb">{t.blurb}</span>
            </a>
          ))}
        </nav>

        {TRACKS.map((t) => (
          <div key={t.id} className="rp-track" id={t.anchor}>
            <h3 className="rp-track-h">{t.name}</h3>
            <div className={`rp-grid rp-grid--${t.id}`}>
              {t.cards.map((id) => <Card key={id} c={CARDS[id]} qs={qs} />)}
            </div>
            {t.id === "private" ? (
              <>
                <div className="rp-compare">
                  <h4 className="rp-sub-h">{COPY.compareHeading}</h4>
                  <div className="rp-table-wrap" tabIndex={0} role="region" aria-label={COPY.compareHeading}>
                    <table>
                      <thead>
                        <tr>{COMPARE.head.map((h, i) => <th key={i} scope="col" className={i === COMPARE.top ? "is-top" : undefined}>{h}</th>)}</tr>
                      </thead>
                      <tbody>
                        {COMPARE.rows.map((r) => (
                          <tr key={r[0]}>
                            <th scope="row">{r[0]}</th>
                            {r.slice(1).map((v, i) => <td key={v} className={i + 1 === COMPARE.top ? "is-top" : undefined}>{v}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <aside className="rp-malak" aria-label="قصة طالبة في التدريب الفردي">
                  <blockquote>
                    <p className="rp-malak-q">«{MALAK.quote}»</p>
                    <p className="rp-malak-line">{MALAK.line}</p>
                  </blockquote>
                  <p className="rp-malak-who">{MALAK.who}</p>
                  <a href={MALAK.href} className="rp-malak-link" data-cta="packages_malak">{MALAK.linkLabel} <span aria-hidden="true">←</span></a>
                </aside>
              </>
            ) : null}
          </div>
        ))}

        <div className="rp-fit" id="rp-fit">
          <h3 className="rp-sub-h">{COPY.fitHeading}</h3>
          <div className="rp-table-wrap">
            <table>
              <tbody>
                {FIT.map((f) => (
                  <tr key={f.card}>
                    <th scope="row">{f.need}</th>
                    <td><a href={`#rp-${f.card}`}>{f.answer}</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <Picker />

        <div className="rp-paths">
          <div className="rp-path">
            <p>{COPY.pathsStart}</p>
            <a href="#rp-track-group" className="rp-buy" data-cta="packages_path_start">شوف الباقات</a>
          </div>
          <div className="rp-path">
            <p>{COPY.pathsUnsure}</p>
            <div className="rp-path-links">
              <a href="/level-test?src=pricing" data-cta="packages_path_level">اختبر مستواك مجاناً</a>
              <a href="/meeting?src=pricing" data-cta="packages_path_meeting">احجز لقاء مبدئي</a>
            </div>
          </div>
        </div>
        <StudentLine style={{ color: "var(--text-secondary)" }} />
      </div>
    </section>
  );
}

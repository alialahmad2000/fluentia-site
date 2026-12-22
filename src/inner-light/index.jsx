/**
 * inner-light — the React side. Pages on the light system render inside <LightPage>, which brings the
 * stylesheet (./il.css → one cacheable assets/inner-light-<hash>.css, see vite.config.js), the header with the
 * homepage's nav and phone menu, the footer, and the page events (package_cta_click, view_packages, faq_open).
 * Header, footer, packages, logos and the other data components are the SAME HTML strings the static guide
 * pages use (./shell.js, ./components.js, ./packages.js), so the two systems cannot drift.
 *
 *   <LightPage path="/privacy" chunk="PrivacyPolicy">…</LightPage>
 *
 * Opt a route in: add it to LIGHT_ROUTES in ./routes.js (light first paint + fallback). Usage: docs/inner-light/COMPONENTS.md
 */
import { useEffect, useRef } from "react";
import "./il.css";
import { headerHtml, footerHtml } from "./shell.js";
import * as C from "./components.js";
import { packageCards, packageCompare } from "./packages.js";
import { enhanceHeader } from "./menu.js";
import { enhanceNav } from "./nav.js";
import { enhanceSeats } from "./seats.js";
import { HEADER_THEME_COLOR, LIGHT_THEME_COLOR } from "./routes.js";
import { trackClick, trackView, onceHalfVisible } from "../lib/track.js";

/** Static markup from the shared builders. Same string on the server and in the browser, so hydration is a no-op. */
export function Html({ html, as: Tag = "div", className = "il-html-host", ...rest }) {
  return <Tag className={className} {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * The page frame. `path` marks the current nav item; `lang="en"` gives an LTR English page; `chunk` is the
 * lazy() component's name (the file's basename) so the prerender puts its CSS in the <head> (no unstyled flash).
 * `nav`: the page has an <InPageNav>, so anchors land under the phone bar (nav="all" when its bar shows at every width).
 */
export function LightPage({ path, lang = "ar", chunk, nav, children, className = "" }) {
  const root = useRef(null);
  const en = lang === "en";
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("il-html");
    // browser chrome colour = the navy header (prerender-meta.mjs bakes the same for LIGHT_ROUTES; this covers in-app navigation)
    const meta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = meta ? meta.getAttribute("content") : null;
    if (meta) meta.setAttribute("content", HEADER_THEME_COLOR);
    const el = root.current;
    const off = enhanceHeader(el && el.querySelector("[data-il-header]"));

    // package buy buttons (a[data-pkg]) and FAQ opens, like the homepage and the static pages
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest("a[data-pkg]");
      if (!a || !el.contains(a)) return;
      const slug = a.getAttribute("data-pkg");
      const name = a.getAttribute("data-pkg-name") || slug;
      let destination = a.getAttribute("href") || "";
      try {
        const u = new URL(destination, window.location.origin);
        destination = u.pathname + u.hash;
      } catch { /* keep the raw href */ }
      trackClick(
        "package_cta_click",
        { package: slug, package_name: name, cta_id: a.getAttribute("data-cta") || "page", destination, page_path: window.location.pathname },
        { id: `fluentia_pkg_${slug}`.slice(0, 64), name, extra: { package: slug } },
      );
    };
    const onToggle = (e) => {
      const d = e.target;
      if (!d || d.tagName !== "DETAILS" || !d.open || !d.classList.contains("faq-item")) return;
      const qid = (d.id || "").replace(/^faq-/, "") || "q";
      trackClick("faq_open", { question_id: qid, page_path: window.location.pathname }, { id: `fluentia_faq_${qid}`, name: "FAQ open" });
    };
    el.addEventListener("click", onClick);
    el.addEventListener("toggle", onToggle, true);
    const pk = el.querySelector(".il-packages");
    const offPk = pk ? onceHalfVisible(pk, () => trackView("view_packages", { page_path: window.location.pathname }, { id: "fluentia_packages", name: "Packages section" })) : null;
    const offSeats = enhanceSeats(el);
    return () => {
      off();
      offSeats();
      if (typeof offPk === "function") offPk();
      el.removeEventListener("click", onClick);
      el.removeEventListener("toggle", onToggle, true);
      html.classList.remove("il-html");
      // leaving for a view without this header (the level test in progress) must not keep the navy
      if (meta && prevTheme) meta.setAttribute("content", prevTheme === HEADER_THEME_COLOR ? LIGHT_THEME_COLOR : prevTheme);
    };
  }, []);
  return (
    <div ref={root} className={`il ${className}`.trim()} dir={en ? "ltr" : "rtl"} lang={en ? "en" : "ar"} data-route-chunk={chunk}>
      <Html html={headerHtml({ path, lang })} />
      <main id="il-main" className={`il-main${nav ? " il-nav-on" : ""}${nav === "all" ? " il-nav-on--all" : ""}`} tabIndex={-1}>
        {children}
      </main>
      <Html html={footerHtml({ lang })} />
    </div>
  );
}

/* ── layout ───────────────────────────────────────────────────────────── */

/** tone: "page" | "sunken" | "surface" | "navy"; width: "wide" | "read". */
export function Section({ id, tone = "page", tight, flush, width = "wide", labelledby, label, as: Tag = "section", className = "", children }) {
  const cls = ["il-section", tight && "il-section--tight", flush && "il-section--flush", tone !== "page" && `il-${tone}`, className].filter(Boolean).join(" ");
  return (
    <Tag id={id} className={cls} aria-labelledby={labelledby} aria-label={label}>
      <div className={width === "read" ? "il-wrap il-wrap--read" : "il-wrap"}>{children}</div>
    </Tag>
  );
}

export function SectionHead({ id, eyebrow, title, lead, level = 2, center }) {
  const H = `h${level}`;
  return (
    <div className={`il-sec-head${center ? " il-sec-head--center" : ""}`}>
      {eyebrow ? <p className="il-eyebrow">{eyebrow}</p> : null}
      <H className="il-h2" id={id}>{title}</H>
      {lead ? <p className="il-lead">{lead}</p> : null}
    </div>
  );
}

/** The hero standard: crumbs + H1 + «آخر تحديث» + a short lead + ONE primary and ONE secondary action, then optionally `facts`
 *  (one stat strip: [{ value, unit, label }]) and `visual` (one designed node beside the text on wide screens).
 *  `land` = the larger landing H1. `crumbs`: [{ href, label }] (last = this page). */
export function PageHead({ crumbs, eyebrow, title, updated, lead, actions, facts, visual, land, center, lang = "ar", id = "il-h1", children }) {
  return (
    <>
      {crumbs ? <Html html={C.crumbs(crumbs, { lang })} /> : null}
      <header className={`il-head${center ? " il-head--center" : ""}${visual ? " il-head--visual" : ""}`}>
        <div className="il-head-in">
          {eyebrow ? <p className="il-eyebrow">{eyebrow}</p> : null}
          <h1 className={`il-h1${land ? " il-h1--land" : ""}`} id={id}>{title}</h1>
          {updated ? <Html html={C.updated(updated, { lang })} /> : null}
          {lead ? <p className="il-lead">{lead}</p> : null}
          {children}
          {actions ? <div className="il-actions">{actions}</div> : null}
        </div>
        {visual ? <div className="il-head-visual">{visual}</div> : null}
        {facts ? <Html html={C.facts(facts)} /> : null}
      </header>
    </>
  );
}

/* ── content ──────────────────────────────────────────────────────────── */

export const Card = ({ tone = "", as: Tag = "div", className = "", children, ...rest }) => (
  <Tag className={`il-card${tone ? ` il-card--${tone}` : ""} ${className}`.trim()} {...rest}>{children}</Tag>
);

export const Summary = ({ title, children, id }) => (
  <div className="il-summary" id={id}>
    {title ? <p className="il-summary-h">{title}</p> : null}
    {children}
  </div>
);

/* Reading components (docs/review-round2/SYSTEM.md). A string child becomes a paragraph; JSX passes through. */
const para = (children) => (typeof children === "string" ? <p>{children}</p> : children);

/** A larger intro paragraph. */
export const Lead = ({ children }) => <p className="il-lead">{children}</p>;

/** A labelled note. kind: "summary" (باختصار) | "important" (مهم) | "tip" (نصيحة); `title` replaces the label. */
export const Callout = ({ kind = "tip", title, lang = "ar", children }) => (
  <aside className={`il-note il-note--${kind}`}>
    <p className="il-note-h">{title ?? C.CALLOUT_LABELS[kind][lang]}</p>
    {para(children)}
  </aside>
);

/** The ONE sentence to remember, under a highlighter. */
export const KeyPoint = ({ children }) => <p className="il-key"><mark>{children}</mark></p>;

/** A secondary remark, smaller and muted. */
export const Aside = ({ children }) => <div className="il-aside">{para(children)}</div>;

/** A sentence set large; `by` = who said it. */
export const PullQuote = ({ by, children }) => (
  <figure className="il-pull">
    <blockquote>{para(children)}</blockquote>
    {by ? <figcaption>{by}</figcaption> : null}
  </figure>
);

/** Two or three options side by side. columns: [{ title, body }] (body = node). level: heading level of the titles, 0 = plain text. */
export function Compare({ columns, level = 3, label }) {
  const T = level ? `h${level}` : "p";
  return (
    <div className="il-compare" role={label ? "group" : undefined} aria-label={label} style={columns.length > 2 ? { "--n": columns.length } : undefined}>
      {columns.map((c, i) => (
        <div className="il-compare-c" key={i}>
          <T className="il-compare-t">{c.title}</T>
          {para(c.body)}
        </div>
      ))}
    </div>
  );
}

/** variant: primary | secondary | quiet. `href` makes it a link. For «سجّل اهتمامك» spread registerAttrObj({…}) (src/register/attrs.js). */
export function Button({ href, variant = "primary", size, block, cta, external, children, ...rest }) {
  const cls = ["il-btn", `il-btn--${variant}`, size === "sm" && "il-btn--sm", block && "il-btn--block"].filter(Boolean).join(" ");
  const icon = null;
  if (!href) return <button type="button" className={cls} data-cta={cta} {...rest}>{icon}<span>{children}</span></button>;
  return (
    <a className={cls} href={href} data-cta={cta} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {icon}<span>{children}</span>
    </a>
  );
}

/** FAQ with JSX answers. items: [{ id, q, a }] — `a` is a node; `id` keeps the anchor (faq-<id>) and the faq_open event. */
export function Faq({ items, level, label }) {
  return (
    <div className="il-faq" aria-label={label}>
      {items.map((f, i) => {
        const H = level ? `h${level}` : "span";
        return (
          <details key={f.id || i} className="il-faq-item faq-item" id={f.id ? `faq-${f.id}` : undefined} open={f.open}>
            <summary><H>{f.q}</H></summary>
            <div className="il-faq-a">{typeof f.a === "string" ? <p>{f.a}</p> : f.a}</div>
          </details>
        );
      })}
    </div>
  );
}

export function CtaBand({ id = "il-cta-h", title, text, actions, sub, level = 2 }) {
  const H = `h${level}`;
  return (
    <section className="il-cta il-navy" aria-labelledby={id}>
      <H className="il-h2" id={id}>{title}</H>
      {text ? <p>{text}</p> : null}
      {actions ? <div className="il-actions">{actions}</div> : null}
      {sub ? <p className="il-cta-sub">{sub}</p> : null}
    </section>
  );
}

/** Article body: plain h2/h3/p/ul/ol/table/blockquote get the reading styles. */
export const Prose = ({ as: Tag = "div", className = "", children, ...rest }) => (
  <Tag className={`il-prose ${className}`.trim()} {...rest}>{children}</Tag>
);

/** A Latin run inside Arabic text (isolated, never flips punctuation). */
export const Lat = ({ children }) => <bdi className="il-lat" dir="ltr">{children}</bdi>;

/* ── data components: the shared HTML builders ────────────────────────── */

/** Package cards. Props: only (["asas","tamayuz","intensive","fardi"]), first ("private" puts that track on top), src (checkout ?src=), who, fit, level, more. */
export const PackageCards = (props) => <Html html={packageCards(props)} />;
/** المكثّف against التدريب الفردي, the flagship column first. */
export const PackageCompare = () => <Html html={packageCompare()} />;
export const LogoStrip = (props) => <Html html={C.logoStrip(props)} />;
export const Crumbs = ({ items, lang, sep }) => <Html html={C.crumbs(items, { lang, sep })} />;
export const Updated = ({ iso, lang }) => <Html html={C.updated(iso, { lang })} />;
export const LinkCards = ({ items, label }) => <Html html={C.linkCards(items, { label })} />;
export const Steps = ({ items, row, level }) => <Html html={C.steps(items, { row, level })} />;
export const Facts = ({ items }) => <Html html={C.facts(items)} />;
/** The spec's names for two components that already existed. */
export const StatStrip = Facts;
export const SectionHeading = SectionHead;
export const Ticks = ({ items }) => <Html html={C.ticks(items)} />;
export const Quote = (props) => <Html html={C.quote(props)} />;
export const Table = (props) => <Html html={C.table(props)} />;

/* ── in-page navigation (N15): docs/review-round2/SYSTEM.md "In-page navigation" ───────── */

/**
 * «في هذه الصفحة» + scroll-spy, phone bar, sheet and progress line. items: [{ id, text, label }].
 * The page sets `nav` on <LightPage> (anchors then land under the bar) and `data-il-read` on the article body.
 * className "il-toc" = rail + phone list; pass another class to style the list yourself. bar="all" keeps the bar on wide screens.
 */
export function InPageNav({ items, lang, className, bar, progress, hostClass = "il-toc-host", id }) {
  const ref = useRef(null);
  const key = items.map((t) => t.id).join(" ");
  useEffect(() => {
    const undo = enhanceNav(ref.current && ref.current.querySelector("nav[data-il-toc]"));
    // a page rendered in the browser (not from the prerendered HTML) gets its sections after the browser looked for #id
    const target = window.location.hash.length > 1 && window.scrollY < 4 && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (target) target.scrollIntoView({ behavior: "instant" });
    return undo;
  }, [key]);
  return <div ref={ref} className={hostClass} dangerouslySetInnerHTML={{ __html: C.toc(items, { lang, className, bar, progress, id }) }} />;
}
export const Toc = InPageNav;
export const TopicCards = ({ items, label }) => <Html html={C.topicCards(items, { label })} />;
/** «التالي: …» + back to top, at the end of a section. next: { id, text, label } or nothing for the last one. */
export const NextSection = ({ next, lang }) => <Html html={C.nextSection({ next, lang })} />;
/** «باختصار: …» under a section heading (hand-written). */
export const Brief = ({ text }) => <p className="il-brief"><strong>باختصار:</strong> {text}</p>;
export const HashLink = ({ id }) => <a className="il-hash" href={`#${id}`} aria-hidden="true" tabIndex={-1} />;
/** «6 دقائق قراءة» from a word count or from minutes. */
export const { readTime, minutesText } = C;
/** «الأقسام (11)» for the hero of a long page (phones). */
export const SectionsLink = ({ count }) => <Html as="span" className="il-meta-jump-host" html={C.sectionsLink(count)} />;

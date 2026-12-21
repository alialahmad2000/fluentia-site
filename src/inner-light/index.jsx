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
import { packageCards } from "./packages.js";
import { enhanceHeader } from "./menu.js";
import { LIGHT_THEME_COLOR } from "./routes.js";
import { trackClick, trackView, onceHalfVisible } from "../lib/track.js";

/** Static markup from the shared builders. Same string on the server and in the browser, so hydration is a no-op. */
export function Html({ html, as: Tag = "div", className = "il-html-host", ...rest }) {
  return <Tag className={className} {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * The page frame. `path` marks the current nav item; `lang="en"` gives an LTR English page; `chunk` is the
 * lazy() component's name (the file's basename) so the prerender puts its CSS in the <head> (no unstyled flash).
 */
export function LightPage({ path, lang = "ar", chunk, children, className = "" }) {
  const root = useRef(null);
  const en = lang === "en";
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("il-html");
    // browser chrome colour = the page (prerender-meta.mjs bakes the same for LIGHT_ROUTES; this covers in-app navigation)
    const meta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = meta ? meta.getAttribute("content") : null;
    if (meta) meta.setAttribute("content", LIGHT_THEME_COLOR);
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
    return () => {
      off();
      if (typeof offPk === "function") offPk();
      el.removeEventListener("click", onClick);
      el.removeEventListener("toggle", onToggle, true);
      html.classList.remove("il-html");
      if (meta && prevTheme) meta.setAttribute("content", prevTheme);
    };
  }, []);
  return (
    <div ref={root} className={`il ${className}`.trim()} dir={en ? "ltr" : "rtl"} lang={en ? "en" : "ar"} data-route-chunk={chunk}>
      <Html html={headerHtml({ path, lang })} />
      <main id="il-main" className="il-main" tabIndex={-1}>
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

/** Crumbs + eyebrow + H1 + «آخر تحديث» + lead + actions. `crumbs`: [{ href, label }] (last = this page). */
export function PageHead({ crumbs, eyebrow, title, updated, lead, actions, center, lang = "ar", id = "il-h1", children }) {
  return (
    <>
      {crumbs ? <Html html={C.crumbs(crumbs, { lang })} /> : null}
      <header className={`il-head${center ? " il-head--center" : ""}`}>
        <div className="il-head-in">
          {eyebrow ? <p className="il-eyebrow">{eyebrow}</p> : null}
          <h1 className="il-h1" id={id}>{title}</h1>
          {updated ? <Html html={C.updated(updated, { lang })} /> : null}
          {lead ? <p className="il-lead">{lead}</p> : null}
          {children}
          {actions ? <div className="il-actions">{actions}</div> : null}
        </div>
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

/** variant: primary | secondary | quiet | wa. `href` makes it a link. */
export function Button({ href, variant = "primary", size, block, cta, external, children, ...rest }) {
  const cls = ["il-btn", `il-btn--${variant}`, size === "sm" && "il-btn--sm", block && "il-btn--block"].filter(Boolean).join(" ");
  const icon = variant === "wa" ? <span className="il-html-host" aria-hidden="true" dangerouslySetInnerHTML={{ __html: WA_SVG }} /> : null;
  if (!href) return <button type="button" className={cls} data-cta={cta} {...rest}>{icon}<span>{children}</span></button>;
  return (
    <a className={cls} href={href} data-cta={cta} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {icon}<span>{children}</span>
    </a>
  );
}
const WA_SVG = C.waButton({ text: "" }).match(/<svg[\s\S]*?<\/svg>/)[0];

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

/** Package cards. Props: only (["asas","tamayuz","fardi","intensive"]), src (checkout ?src=), who, fit, level, more. */
export const PackageCards = (props) => <Html html={packageCards(props)} />;
export const LogoStrip = (props) => <Html html={C.logoStrip(props)} />;
export const Crumbs = ({ items, lang, sep }) => <Html html={C.crumbs(items, { lang, sep })} />;
export const Updated = ({ iso, lang }) => <Html html={C.updated(iso, { lang })} />;
export const LinkCards = ({ items, label }) => <Html html={C.linkCards(items, { label })} />;
export const Steps = ({ items, row, level }) => <Html html={C.steps(items, { row, level })} />;
export const Facts = ({ items }) => <Html html={C.facts(items)} />;
export const Ticks = ({ items }) => <Html html={C.ticks(items)} />;
export const Quote = (props) => <Html html={C.quote(props)} />;
export const Table = (props) => <Html html={C.table(props)} />;
export const Toc = ({ items, lang }) => <Html html={C.toc(items, { lang })} />;



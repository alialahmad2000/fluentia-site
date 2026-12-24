import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { HashLink } from "../../inner-light";
import { track } from "../../lib/track";
import { searchTerms } from "./termSearch";

/* ============================================================================
 * The terms of a field, with search and one chip per work situation (N12).
 *
 * Every term is always in the HTML; a filter only adds `is-off`, which hides on screen and never in print. The chips are
 * ordinary #g-N links, so with scripts off they are a contents list and the search box is not shown.
 * The typed text never leaves the page: not to analytics, not to the address bar.
 * ========================================================================== */
export default function TermsBrowser({ slug, field, groups, labels, renderTerm, renderNext }) {
  const [q, setQ] = useState("");
  const [only, setOnly] = useState(null);
  const input = useRef(null);
  const top = useRef(null);
  const searched = useRef(false);

  const total = groups.reduce((n, g) => n + g.terms.length, 0);
  const { sets, inExamples } = useMemo(() => searchTerms(groups, q), [groups, q]);
  const active = q.trim() !== "" || only !== null;
  const groupOn = (i) => (only === null || only === i) && sets[i].size > 0;
  const shown = sets.reduce((n, s, i) => n + (only === null || only === i ? s.size : 0), 0);
  const elsewhere = sets.reduce((n, s) => n + s.size, 0);

  const latest = useRef({});
  latest.current = { groupOn };

  const reset = () => {
    setQ("");
    setOnly(null);
    if (input.current) input.current.value = "";
  };

  // a field already typed into before the script arrived
  useEffect(() => { if (input.current && input.current.value) setQ(input.current.value); }, []);
  // another field's page reuses this component
  useEffect(() => { reset(); searched.current = false; }, [slug]);

  // a page opened on an address with #…: the content is rendered by script, so jump once the fonts have settled
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    let live = true;
    const y = window.scrollY;
    (document.fonts?.ready || Promise.resolve()).then(() => {
      // only if the visitor has not scrolled meanwhile
      if (live && Math.abs(window.scrollY - y) < 4) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    });
    return () => { live = false; };
  }, []);

  // a link or an address aimed at a group that the filter hides: show everything first, then the browser jumps
  useEffect(() => {
    const free = (hash) => {
      const m = /^#g-(\d+)$/.exec(hash || "");
      if (!m || latest.current.groupOn(Number(m[1]))) return false;
      flushSync(reset);
      return true;
    };
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && !a.hasAttribute("data-chip")) free(a.getAttribute("href"));
    };
    const onHash = () => {
      if (free(window.location.hash)) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  // after a filter change, a reader who is far down the list is brought back to its start
  const backToTop = () => {
    const el = top.current;
    if (!el) return;
    const want = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (el.getBoundingClientRect().top < want - 2) el.scrollIntoView({ behavior: "instant", block: "start" });
  };

  const onChip = (i) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    e.preventDefault();
    const next = i === only ? null : i;
    flushSync(() => setOnly(next));
    backToTop();
    track("work_term_filter", { field: slug, group: next === null ? "all" : `g-${next}`, page_path: window.location.pathname });
  };

  const onType = (value) => {
    flushSync(() => setQ(value));
    backToTop();
    if (!searched.current && value.trim()) {
      searched.current = true;
      track("work_term_search", { field: slug, page_path: window.location.pathname });
    }
  };

  const clearSearch = () => {
    if (input.current) input.current.value = "";
    setQ("");
    input.current?.focus({ preventScroll: true });
  };

  return (
    <div id="terms" className={`we-browse${active ? " is-filtering" : ""}`}>
      <div className="we-tools">
        <noscript><style>{".we .we-search{display:none}"}</style></noscript>
        <form className="we-search" role="search" onSubmit={(e) => { e.preventDefault(); input.current?.blur(); }}>
          <label htmlFor="we-q">ابحث في المصطلحات</label>
          <div className="we-search-box">
            <input
              id="we-q"
              data-search="work_terms"
              data-results={shown}
              ref={input}
              type="search"
              dir="auto"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              placeholder="بالعربي أو بالإنجليزي"
              onChange={(e) => onType(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); clearSearch(); } }}
            />
            {q ? <button type="button" className="we-search-x" onClick={clearSearch}>مسح</button> : null}
          </div>
        </form>
        <ul className="we-chips" aria-label="مواقف العمل">
          <li>
            <a href="#terms" data-chip="" data-filter="group" data-value="all" data-where="work_terms" aria-current={only === null ? "true" : undefined} onClick={onChip(null)}>
              <span>الكل</span><small>{q.trim() ? elsewhere : total}</small>
            </a>
          </li>
          {groups.map((g, i) => (
            <li key={g.title}>
              <a
                href={`#g-${i}`}
                data-chip=""
                data-filter="group"
                data-value={`g-${i}`}
                data-where="work_terms"
                data-toggle=""
                title={g.title}
                className={q.trim() && !sets[i].size ? "is-none" : undefined}
                aria-current={only === i ? "true" : undefined}
                onClick={onChip(i)}
              >
                <span>{labels[i] || g.title}</span><small>{q.trim() ? sets[i].size : g.terms.length}</small>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="we-results" ref={top}>
        <p className="we-count" role="status">
          {active && shown ? (
            <>
              <span>المعروض {shown} من {total}{inExamples ? "، من جمل الأمثلة" : ""}</span>
              <button type="button" onClick={() => { reset(); }}>عرض الكل</button>
            </>
          ) : null}
        </p>
        {active && !shown ? (
          <div className="we-none">
            <p className="h">
              {q.trim() ? <>لا توجد نتيجة لـ «<bdi>{q.trim()}</bdi>»</> : "لا توجد مصطلحات هنا"}
              {only !== null ? <> في {labels[only] || groups[only].title}</> : <> في مصطلحات {field}</>}
            </p>
            <p>{only !== null && elsewhere ? `توجد ${elsewhere} نتيجة في بقية الأقسام.` : "يمكن تجربة كلمة أقصر، أو كتابتها باللغة الأخرى."}</p>
            <div className="we-none-actions">
              {only !== null && elsewhere ? <button type="button" onClick={() => setOnly(null)}>البحث في كل الأقسام</button> : null}
              <button type="button" onClick={() => { reset(); input.current?.focus({ preventScroll: true }); }}>امسح البحث</button>
            </div>
          </div>
        ) : null}

        {groups.map((g, i) => (
          <section key={g.title} id={`g-${i}`} className={`we-sec we-group${groupOn(i) ? "" : " is-off"}`}>
            <h2 className="we-h2">{g.title}<HashLink id={`g-${i}`} /></h2>
            <ul className="we-terms">
              {g.terms.map((t, j) => (
                <li key={t.en} className={`we-term${sets[i].has(j) ? "" : " is-off"}`}>{renderTerm(t)}</li>
              ))}
            </ul>
            {renderNext(`g-${i}`)}
          </section>
        ))}
      </div>
    </div>
  );
}

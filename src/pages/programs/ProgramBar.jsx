/* The slim bar of a long program page: its sections and the button. Under the header on a laptop, at the bottom on a phone.
   Hidden on the first screen, while the price card is on screen, and while the cookie question is open (it sits in the same place). */
import { useEffect, useRef, useState } from "react";

const COOKIE = '[aria-labelledby="fluentia-cookie-title"]';

export default function ProgramBar({ hero, form, title, sections, go }) {
  const [past, setPast] = useState(false), [atForm, setAtForm] = useState(false), [cookie, setCookie] = useState(false);
  const [open, setOpen] = useState(false), [now, setNow] = useState(null), bar = useRef(null);
  const on = past && !atForm && !cookie;

  useEffect(() => {
    const check = () => setCookie(!!document.querySelector(COOKIE)), mo = new MutationObserver(check);
    check();
    mo.observe(document.body, { childList: true, subtree: true });
    if (typeof IntersectionObserver === "undefined") return () => mo.disconnect();
    const a = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < 0)), b = new IntersectionObserver(([e]) => setAtForm(e.isIntersecting), { threshold: 0.25 });
    const s = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) setNow(`#${e.target.id}`); }), { rootMargin: "-40% 0px -55% 0px" });
    a.observe(hero.current); b.observe(form.current);
    sections.forEach(([h]) => { const el = document.querySelector(h); if (el) s.observe(el); });
    return () => { mo.disconnect(); a.disconnect(); b.disconnect(); s.disconnect(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!on) setOpen(false); }, [on]);
  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => { if (e.key === "Escape") { setOpen(false); bar.current?.querySelector("button")?.focus(); } }, out = (e) => { if (!bar.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", out);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", out); };
  }, [open]);

  const tab = on ? undefined : -1;
  return (
    <nav className={`prg-bar${on ? " is-on" : ""}${open ? " is-open" : ""}`} aria-label="أقسام الصفحة" aria-hidden={on ? undefined : "true"} ref={bar}>
      <ul id="prg-bar-l">{sections.map(([h, t]) => <li key={h}><a href={h} tabIndex={tab} aria-current={now === h ? "true" : undefined} onClick={() => setOpen(false)}>{t}</a></li>)}</ul>
      <div>
        <b>{title}</b>
        <button type="button" aria-expanded={open} aria-controls="prg-bar-l" tabIndex={tab} onClick={() => setOpen(!open)}>الأقسام</button>
        {go(tab)}
      </div>
    </nav>
  );
}

import { useEffect, useRef, useState } from "react";

/* The field page's section bar (N12): every section named, always under the header. Plain #links, so it works with
 * scripts off; the script only marks the section being read. `short` is the phone label where the full one cannot fit. */
export default function SectionBar({ items }) {
  const nav = useRef(null);
  const [current, setCurrent] = useState("");
  const ids = items.map((s) => s.id).join(" ");

  useEffect(() => {
    const list = ids.split(" ");
    let raf = 0;
    let aimed = ""; // the section a link pointed at: it wins when the page is too short to bring it to the top
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      aimed = list.includes(h) ? h : /^g-\d+$/.test(h) ? "terms" : "";
    };
    const update = () => {
      raf = 0;
      const line = (nav.current ? nav.current.getBoundingClientRect().bottom : 0) + 56;
      let found = "";
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) found = id;
      }
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const el = end && aimed && document.getElementById(aimed);
      if (el && el.getBoundingClientRect().top < window.innerHeight) found = aimed;
      setCurrent(found);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      const h = a.getAttribute("href").slice(1);
      if (list.includes(h)) aimed = h;
      ask();
    };
    const onHash = () => { fromHash(); ask(); };
    fromHash();
    update();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("load", ask);
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      window.removeEventListener("load", ask);
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, [ids]);

  // on a very narrow phone the row scrolls sideways: keep the current name in sight (the row only, never the page)
  useEffect(() => {
    const row = nav.current && nav.current.firstElementChild;
    const a = row && row.querySelector('[aria-current="true"]');
    if (!a || row.scrollWidth <= row.clientWidth) return;
    const r = a.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    row.scrollBy({ left: r.left - box.left - (box.width - r.width) / 2 });
  }, [current]);

  return (
    <nav ref={nav} className="we-bar" aria-label="أقسام الصفحة">
      <ul>
        {items.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-current={current === s.id ? "true" : undefined}>
              <span>{s.label}{s.rest ? <span className="we-bar-rest"> {s.rest}</span> : null}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

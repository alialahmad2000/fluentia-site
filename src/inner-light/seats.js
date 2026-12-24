/**
 * The live seat line of the group packages: ONE number everywhere, read from the server (`seat_counters`, edited by the admin,
 * lowered by a paid subscription) through the checkout's own config call. Plain DOM, used by the static pages (menu-static.js),
 * by <LightPage> and by the homepage's packages section.
 *
 * Markup: <p data-seats="asas"></p> — empty in the HTML, with its height reserved in CSS, so nothing moves when it fills and a
 * number can never go stale in a page. The sentence (1 / 2 / 3–10 / 11+ and 0) is written by the server: print `text_ar` as it is.
 * No answer, or `show: false` (the private packages): the line stays empty.
 */
import { cachedCheckoutConfig, fetchCheckoutConfig } from "../lib/checkoutConfig.js";

export function seatText(cfg, slug) {
  const s = cfg && cfg.scarcity && cfg.scarcity[slug];
  return (s && s.show && s.text_ar) || "";
}

/** Fill every [data-seats] inside `root`. Asks the server only when the first one comes near the screen. Returns a cleanup. */
export function enhanceSeats(root = document) {
  const els = root ? [...root.querySelectorAll("[data-seats]")] : [];
  if (!els.length) return () => {};
  let off = false;
  const paint = (cfg) => {
    if (off || !cfg) return;
    for (const el of els) {
      const slug = el.getAttribute("data-seats");
      const left = cfg.scarcity && cfg.scarcity[slug] && cfg.scarcity[slug].seats;
      if (left != null) el.dataset.seatsLeft = left; // seat_counter_view (public/t/fl-track.js)
      el.textContent = seatText(cfg, slug);
    }
  };
  const cached = cachedCheckoutConfig();
  if (cached) { paint(cached); return () => { off = true; }; }
  const load = () => fetchCheckoutConfig().then(paint);
  if (!("IntersectionObserver" in window)) { load(); return () => { off = true; }; }
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    load();
  }, { rootMargin: "1200px 0px" });
  // the card, not the line: a line in the second card of a swipe row can sit off screen sideways
  io.observe(els[0].closest("article") || els[0]);
  return () => { off = true; io.disconnect(); };
}

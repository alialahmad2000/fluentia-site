// Runs INSIDE the headless page. Builds the reel timeline from the slides on the page
// and exposes window.REEL = { plan, seek(t), check(i) }. Deterministic: seek(t) only.
(() => {
  const P = window.REEL_PARAMS;
  const secs = [...document.querySelectorAll("section.s")];
  const q = (root, sel) => [...root.querySelectorAll(sel)];
  const one = (root, sel) => q(root, sel).slice(0, 1);
  const words = (els) => els.reduce((n, el) => n + (el.textContent.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || []).length, 0);
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const easeOut = (x) => 1 - (1 - clamp(x)) ** 3;
  const easeInOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };

  /* the reveal steps of each slide type: arrays of element groups */
  function stepsFor(sec) {
    const t = [...sec.classList].find((c) => c.startsWith("t-")).slice(2);
    const ct = sec.querySelector(".ct");
    const kids = (sel) => q(sec, sel).map((el) => [el]);
    switch (t) {
      case "cover": return [[...one(sec, ".ct > .lbl"), ...one(sec, ".pre")], one(sec, ".hook"), one(sec, ".sub")];
      case "text": return [[...one(sec, ".ct > .lbl"), ...one(sec, ".big")], [...one(sec, ".ct > .body"), ...one(sec, ".ct > .src")]];
      case "swap": {
        const out = [one(sec, ".ct > .lbl")];
        for (const sw of q(sec, ".sw")) { out.push(one(sw, ".row.no")); out.push([...one(sw, ".row.yes"), ...one(sw, ".why")]); }
        out.push([...one(sec, ".ct > .body"), ...one(sec, ".ct > .src")]);
        return out;
      }
      case "phrases": return [one(sec, ".ct > .lbl"), ...kids(".phr > .enb"), one(sec, ".ct > .body")];
      case "myth": return [q(sec, ".myth .m > *"), q(sec, ".myth .tr > *")];
      case "list": return [[...one(sec, ".ct > .lbl"), ...one(sec, ".big")], ...kids(".lst > div"), [...one(sec, ".ct > .body"), ...one(sec, ".ct > .src")]];
      case "step": return [[...one(sec, ".ct > .lbl"), ...one(sec, ".num"), ...one(sec, "h3")], one(sec, ".ct > .body"), [...one(sec, ".ct > .enb"), ...one(sec, ".ct > .src")]];
      case "punch": return [one(sec, ".big"), one(sec, ".after")];
      case "verdict": return [[...one(sec, ".ct > .lbl"), ...one(sec, ".vd > .enb")], [...one(sec, ".vd > .tag"), ...one(sec, ".vd > .body")], one(sec, ".vd > .sw")];
      case "dialog": return [one(sec, ".ct > .lbl"), ...kids(".dlg > div")];
      case "stress": return [one(sec, ".ct > .lbl"), ...kids(".str > div"), one(sec, ".ct > .body")];
      case "pairs": return [one(sec, ".ct > .lbl"), ...kids(".prs > div"), one(sec, ".ct > .body")];
      case "timeline": return [[...one(sec, ".ct > .lbl"), ...one(sec, ".ct > .enb")], one(sec, ".tl"), one(sec, ".ct > .body")];
      case "cta": return [[...one(sec, ".ct > .lbl"), ...one(sec, ".save")], [...one(sec, ".read"), ...one(sec, ".btn"), ...one(sec, ".url")]];
      default: return ct ? [[ct]] : [];
    }
  }

  /* headline text revealed unit by unit. A unit is an Arabic word, OR a whole English run (.en),
     OR a whole <mark>/<b>. English is never split, so a run's word order can't be reshuffled by bidi
     (the «light the open» bug of reel 01). Units are plain inline spans: no inline-block. */
  const WORDY = ".hook, .t-text .big, .pn .big, .t-cta .save, .t-list .big";
  function unitize(el) {
    const units = [];
    for (const node of [...el.childNodes]) {
      if (node.nodeType === 3) {
        const parts = node.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        for (const p of parts) {
          if (!p) continue;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); continue; }
          const sp = document.createElement("span");
          sp.className = "u"; sp.textContent = p; frag.appendChild(sp); units.push(sp);
        }
        node.replaceWith(frag);
      } else if (node.nodeType === 1) {
        node.classList.add("u"); units.push(node);
      }
    }
    return units;
  }

  /* strike-throughs drawn left → right as flat bars over each line box */
  function strikeBars(el, sec) {
    const host = sec.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.width > 4);
    // merge rects on the same line
    const lines = [];
    for (const r of rects) {
      const ln = lines.find((l) => Math.abs(l.top - r.top) < r.height / 2);
      if (ln) { ln.left = Math.min(ln.left, r.left); ln.right = Math.max(ln.right, r.right); }
      else lines.push({ top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height });
    }
    const thick = el.closest(".pre") ? 7 : 5;
    const color = el.closest(".pre") && !sec.matches(".lime") ? "var(--lime)" : "var(--fg)";
    return lines.map((l) => {
      const b = document.createElement("i");
      b.className = "strike";
      b.style.cssText = `position:absolute;z-index:6;left:${l.left - host.left}px;top:${l.top - host.top + l.h * 0.56 - thick / 2}px;width:${l.right - l.left}px;height:${thick}px;background:${color};transform-origin:left center;transform:scaleX(0)`;
      sec.appendChild(b);
      return b;
    });
  }

  /* ── build the timeline ── */
  document.body.classList.add("all");
  const plan = { slides: [], cues: [], changes: [] };
  let T = 0;
  secs.forEach((sec, i) => {
    sec.style.cssText += ";position:absolute;left:0;top:0;margin:0";
    const raw = stepsFor(sec).map((g) => g.filter(Boolean)).filter((g) => g.length && words(g) > 0);
    // a lone label is too thin to hold the screen: fold it into the next step
    // a lone label (or a two-word scrap) is too thin to hold the screen: fold it into the next step.
    // A wrong line that gets struck through keeps its own beat: show it, strike it, then the fix.
    const groups = [];
    const thin = (g) => g.every((el) => el.matches(".lbl")) || (words(g) < 3 && !g.some((el) => el.matches(".row.no, .pre.x")));
    for (const g of raw) {
      if (groups.length && thin(groups[groups.length - 1])) groups[groups.length - 1].push(...g);
      else groups.push(g);
    }
    const start = T;
    const first = i === 0 ? 0.25 : start + P.lead;
    if (i > 0) { plan.cues.push({ t: start - 0.6, kind: "whoosh" }); plan.changes.push(start); }
    let at = first;
    const steps = groups.map((g, k) => {
      const w = words(g);
      const wordy = g.filter((el) => el.matches(WORDY));
      const units = wordy.flatMap(unitize);
      const stagger = units.length ? Math.min(0.2, 1.4 / units.length) : 0;
      const strikes = [...new Set(g.flatMap((el) => q(el, ".row.no .t").concat(el.matches(".row.no") ? one(el, ".t") : []).concat(el.matches(".pre.x") ? [el] : [])))];
      let dur = Math.max(P.min, P.perWord * w + P.base);
      dur = Math.max(dur, units.length * stagger + 1.4);
      const last = i === secs.length - 1 && k === groups.length - 1;
      if (last) dur = Math.max(dur, P.endHold + 0.6);
      const st = { at, dur, els: g, units, stagger, strikes, strikeAt: at + 0.5, words: w };
      plan.cues.push({ t: at, kind: sec.matches(".pn") && k === 0 ? "thump" : "tick" });
      if (strikes.length) plan.cues.push({ t: st.strikeAt, kind: "scratch" });
      if (g.some((el) => el.matches(".btn"))) plan.cues.push({ t: at + 0.05, kind: "thump" });
      at += dur;
      return st;
    });
    T = at;
    plan.slides.push({ i, start, end: T, steps: steps.map(({ at, dur, words }) => ({ at, dur, words })) });
    sec._steps = steps;
    sec._start = start;
  });
  // strike bars need final layout: measure once everything is unitized
  for (const sec of secs) for (const st of sec._steps) st.bars = st.strikes.flatMap((el) => strikeBars(el, sec));
  plan.duration = T + 0.3;
  document.body.classList.remove("all");

  function seek(t) {
    const sig = [];
    secs.forEach((sec, i) => {
      const s0 = sec._start;
      const next = secs[i + 1];
      const visible = t >= s0 && !(next && t >= next._start + P.wipe + 0.05);
      sec.style.display = visible ? "block" : "none";
      sec.style.zIndex = String(i + 1);
      if (!visible) return sig.push(0);
      const p = i === 0 ? 1 : easeInOut((t - s0) / P.wipe);
      sec.style.clipPath = p >= 1 ? "none" : `inset(${((1 - p) * 100).toFixed(3)}% 0 0 0)`;
      sig.push(i, p.toFixed(3));
      for (const st of sec._steps) {
        const x = easeOut((t - st.at) / P.rise);
        for (const el of st.els) {
          const wordy = el.matches(WORDY);
          el.style.opacity = wordy ? (t >= st.at ? "1" : "0") : x.toFixed(3);
          el.style.transform = wordy || x >= 1 ? "none" : `translateY(${((1 - x) * P.lift).toFixed(1)}px)`;
          sig.push(wordy ? +(t >= st.at) : x.toFixed(3));
        }
        st.units.forEach((u, k) => {
          const y = easeOut((t - st.at - k * st.stagger) / 0.28);
          u.style.opacity = y.toFixed(3);
          sig.push(y.toFixed(3));
        });
        const d = easeOut((t - st.strikeAt) / 0.35);
        for (const b of st.bars) { b.style.transform = `scaleX(${d.toFixed(4)})`; sig.push(d.toFixed(3)); }
      }
    });
    return sig.join(",");
  }

  /* QA on a fully revealed slide: text inside the safe band, nothing but flat fills */
  function check(i) {
    const sec = secs[i];
    seek(sec._steps.length ? sec._steps[sec._steps.length - 1].at + 3 : sec._start + 3);
    const out = [];
    const box = sec.getBoundingClientRect();
    const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let top = 1e9, bottom = -1;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim() || n.parentElement.closest(".ghost")) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (!r.width) continue;
        top = Math.min(top, r.top - box.top); bottom = Math.max(bottom, r.bottom - box.top);
        if (r.top - box.top < P.safeTop || r.bottom - box.top > P.safeBottom) out.push(`text "${n.textContent.trim().slice(0, 24)}" at y ${Math.round(r.top - box.top)}–${Math.round(r.bottom - box.top)}`);
        if (r.left < box.left - 1 || r.right > box.right + 1) out.push(`text "${n.textContent.trim().slice(0, 24)}" spills sideways`);
      }
    }
    for (const el of [sec, ...sec.querySelectorAll("*")]) {
      const cs = getComputedStyle(el, null);
      if (cs.display === "none") continue;
      for (const pe of [null, "::before", "::after"]) {
        const s = pe ? getComputedStyle(el, pe) : cs;
        if (pe && (s.content === "none" || s.content === "normal")) continue;
        if (s.boxShadow !== "none") out.push(`box-shadow on ${el.className}`);
        if (s.textShadow !== "none") out.push(`text-shadow on ${el.className}`);
        if (s.filter !== "none") out.push(`filter on ${el.className}`);
        if (s.backdropFilter && s.backdropFilter !== "none") out.push(`backdrop-filter on ${el.className}`);
        if (/gradient/.test(s.backgroundImage)) out.push(`gradient on ${el.className}`);
        if (s.mixBlendMode !== "normal") out.push(`blend mode on ${el.className}`);
      }
    }
    // an English run must still be one unit, laid out left-to-right
    for (const e of sec.querySelectorAll(".en")) if (getComputedStyle(e).direction !== "ltr") out.push(`.en not LTR: ${e.textContent.slice(0, 24)}`);
    return { issues: [...new Set(out)], top: Math.round(top), bottom: Math.round(bottom) };
  }

  window.REEL = { plan, seek, check };
})();

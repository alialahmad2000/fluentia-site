#!/usr/bin/env node
// Can the level test be shorter and still be right? (funnel phase T1, docs/funnel/SHORT-TEST.md)
//   node scripts/level-test-v2/sim-short.mjs [learners per level, default 500; the report used 5000]
//   node scripts/level-test-v2/sim-short.mjs --replay <file>   (real finishers, "k|level|theta|ga101+vb102-…" per line)
//
// Uses the REAL engine and bank, changes neither. sim.mjs draws its answers from the engine's own formula,
// so it can only agree with itself. Here the learners also slip, guess, are uneven, tire or give up reading.
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import {
  indexBank, newState, rng, bOf, p3pl, posterior, buildStage1, buildStage2, buildStage3,
  buildListening, buildResult, evidenceGate, bandOf, LEVELS, BAND_LO, BAND_HI,
} from '../../src/pages/level-test-v2/engine.js';

const bank = JSON.parse(fs.readFileSync(new URL('../../src/pages/level-test-v2/bank.v2.json', import.meta.url), 'utf8'));
const ix = indexBank(bank);
const STOP = 0.85;

/* Seconds per answer: mean of real answers in finished tests, each capped at 180 s (24 Dec 2026, n = 1,130, our test row excluded).
   Listening time already contains the playing of the clip. */
const SEC = {
  1: { grammar: 24.7, use: 33.6, vocab: 21.8 }, 2: { grammar: 21.8, reading: 48.8, use: 30.8, vocab: 22.2 },
  3: { grammar: 19.7, use: 35.4, vocab: 22.1 }, 4: { listening: 30 },
};

/* ─── Learners ───────────────────────────────────────────────────────────── */
/* Measured in 41 real finishers: reading and listening items come out easier than their tag, grammar and use harder. */
const MISFIT = { reading: -0.5, listening: -0.5, grammar: 0.34, use: 0.2, vocab: 0 };
/* share = weight in the mixed population. Shares and sizes are assumptions, set before the first run. */
export const KINDS = {
  model: { share: 0 },                                             // the engine's own formula, for reference
  ordinary: { share: 0.55, real: true, slip: 0.05, skillSd: 0.4 },
  uneven: { share: 0.15, real: true, slip: 0.05, skillSd: 0.8 },   // one skill a level above or below another
  quitsReading: { share: 0.1, real: true, slip: 0.05, skillSd: 0.4, quits: true },
  tapper: { share: 0.1, real: true, slip: 0.05, skillSd: 0.4, tap: 0.25 },
  tired: { share: 0.1, real: true, slip: 0.05, skillSd: 0.4, tiredSlip: 0.2 }, // from question 13 on
};
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

function makeLearner(level, kind, seed) {
  const K = KINDS[kind];
  const r = rng(seed);
  const theta = BAND_LO[level] + r() * (BAND_HI[level] - BAND_LO[level]); // anywhere in the band, not only its middle
  const skills = Object.keys(MISFIT);
  const off = skills.map(() => normal(r) * (K.skillSd || 0));
  const mean = off.reduce((a, b) => a + b, 0) / off.length;
  const skill = Object.fromEntries(skills.map((s, i) => [s, off[i] - mean]));
  const floor = K.real ? 0.2 + r() * 0.13 : 0.25;
  const memo = new Map(); // the same person gives the same answer to the same item in every design
  return (it, n) => {
    if (memo.has(it.id)) return memo.get(it.id);
    let p;
    if (!K.real) p = p3pl(theta, bOf(it));
    else {
      const b = bOf(it) + MISFIT[it.skill] + normal(r) * 0.4; // the writer's difficulty is an estimate
      const know = 1 / (1 + Math.exp(-1.5 * (theta + skill[it.skill] - b)));
      p = floor + (1 - floor) * know;
      p *= 1 - K.slip - (K.tiredSlip && n > 12 ? K.tiredSlip : 0);
      if (K.quits && (it.passage_id || it.stem.split(/\s+/).length > 20)) p = floor;
      if (K.tap && r() < K.tap) p = 0.25;
    }
    const ok = r() < p;
    memo.set(it.id, ok);
    return ok;
  };
}

/* ─── Designs ────────────────────────────────────────────────────────────── */
export const DESIGNS = ['full+L', 'full', '1+2+L', '1+2', 'stop85+L', 'stop85', 'stop85safe+L', 'stop85safe'];

/* The engine's posterior with its logarithms kept per item: same grid, same prior, same formula, many times faster.
   `selfCheck` compares it with the engine itself before every run. */
const GRID = []; for (let t = -3.6; t <= 3.6001; t += 0.02) GRID.push(Math.round(t * 100) / 100);
const BAND = GRID.map(bandOf);
const PRIOR = GRID.map((t) => -((t + 0.2) ** 2) / (2 * 1.6 * 1.6));
const LOGS = new Map(bank.items.map((it) => [it.id, [false, true].map((ok) => Float64Array.from(GRID, (t) => { const p = p3pl(t, bOf(it)); return Math.log(ok ? p : 1 - p); }))]));
const add = (ll, r) => { const l = LOGS.get(r.id)[+r.correct]; return ll.map((x, i) => x + l[i]); };
function read(ll) {
  let max = -Infinity; for (const x of ll) if (x > max) max = x;
  const probs = [0, 0, 0, 0, 0, 0]; let total = 0; let theta = 0;
  for (let i = 0; i < ll.length; i++) { const w = Math.exp(ll[i] - max); total += w; theta += w * GRID[i]; probs[BAND[i]] += w; }
  return { theta: theta / total, probs: probs.map((x) => x / total) };
}
/** For each length n of the test: the level the engine would give, and the largest probability. */
function track(rs) {
  let ll = Float64Array.from(PRIOR); const out = [null];
  rs.forEach((r, i) => {
    ll = add(ll, r); const { theta, probs } = read(ll); const top = Math.max(...probs); const irt = probs.indexOf(top);
    out.push({ theta, probs, top, irt, lvl: evidenceGate(rs.slice(0, i + 1), irt) });
  });
  return out;
}
/** stop85 = the literal rule. stop85safe = the same, but only when the engine's evidence rule agrees with that level. */
function lengthOf(base, rs, tr) {
  if (!base.startsWith('stop85')) return rs.length;
  for (let n = 1; n < rs.length; n++) {
    if (rs[n - 1].clip && rs[n].clip === rs[n - 1].clip) continue; // a clip is never cut in the middle
    if (tr[n].top >= STOP && (base === 'stop85' || tr[n].lvl === tr[n].irt)) return n;
  }
  return rs.length;
}

/** One learner, every design. All designs are cuts of the same path, with the seeds TestApp.jsx uses. */
function takeAll(answer, seed) {
  const st = newState();
  const ask = (rs, items, stage) => items.reduce((l, it) => [...l, { id: it.id, lvl: it.lvl, skill: it.skill, clip: it.clip_id, b: bOf(it), correct: answer(it, l.length + 1), ms: 9000, stage }], rs);
  const now = (rs) => read(rs.reduce(add, Float64Array.from(PRIOR)));
  const listen = (rs) => buildListening(ix, st, now(rs).theta, rng(seed + 4 * 7919)).reduce((l, blk) => ask(l, blk.items, 4), rs);
  const s1 = ask([], buildStage1(ix, st, rng(seed + 1)), 1);
  const s2 = ask(s1, buildStage2(ix, st, now(s1).theta, rng(seed + 2 * 7919)), 2);
  const s3 = ask(s2, buildStage3(ix, st, now(s2).probs, rng(seed + 3 * 7919)), 3);
  const paths = { 'full+L': listen(s3), full: s3, '1+2+L': listen(s2), '1+2': s2 };
  const tracks = Object.fromEntries(Object.entries(paths).map(([k, rs]) => [k, track(rs)]));
  return Object.fromEntries(DESIGNS.map((d) => {
    const from = d.replace(/stop85(safe)?/, 'full'); const rs = paths[from]; const n = lengthOf(d.replace('+L', ''), rs, tracks[from]);
    return [d, { rs: rs.slice(0, n), lvl: tracks[from][n].lvl }];
  }));
}
function selfCheck() {
  let n = 0;
  for (let s = 0; s < 60; s++) for (const { rs, lvl } of Object.values(takeAll(makeLearner(s % 6, 'ordinary', 42 + s), 42 + s))) {
    if (buildResult({ responses: rs }).lvl !== lvl || Math.abs(posterior(rs).theta - track(rs).at(-1).theta) > 1e-9) throw new Error('the fast scoring differs from the engine'); n++;
  }
  console.log(`Fast scoring equals engine.js on ${n} simulated tests.`);
}

/* ─── Worker ─────────────────────────────────────────────────────────────── */
if (!isMainThread) {
  const { kind, level, from, to } = workerData;
  const out = {};
  for (const d of DESIGNS) out[d] = { n: 0, exact: 0, w1: 0, off2: 0, up2: 0, items: 0, sec: 0 };
  for (let s = from; s < to; s++) {
    const seed = 7_000_000 + Object.keys(KINDS).indexOf(kind) * 1_000_000 + level * 100_000 + s;
    const answer = makeLearner(level, kind, seed);
    const all = takeAll(answer, seed);
    for (const d of DESIGNS) {
      const { rs, lvl } = all[d];
      const o = out[d]; const gap = lvl - level;
      o.n++; o.items += rs.length;
      if (gap === 0) o.exact++;
      if (Math.abs(gap) <= 1) o.w1++; else o.off2++;
      if (gap >= 2) o.up2++;
      for (const r of rs) o.sec += SEC[r.stage][r.skill] ?? 25;
    }
  }
  parentPort.postMessage(out);
} else if (process.argv[2] === '--replay') replay(process.argv[3]);
else if (process.argv[1] === fileURLToPath(import.meta.url)) await main();

/* ─── Main ───────────────────────────────────────────────────────────────── */
async function main() {
  const N = Number(process.argv[2] || 500);
  selfCheck();
  const jobs = [];
  const step = 500;
  for (const kind of Object.keys(KINDS)) for (let level = 0; level < 6; level++) for (let f = 0; f < N; f += step) jobs.push({ kind, level, from: f, to: Math.min(N, f + step) });
  const sum = {};
  const collect = (j, out) => {
    for (const d of DESIGNS) {
      const t = ((sum[j.kind] ??= {})[d] ??= Array.from({ length: 6 }, () => ({ n: 0, exact: 0, w1: 0, off2: 0, up2: 0, items: 0, sec: 0 })))[j.level];
      for (const k in t) t[k] += out[d][k];
    }
  };
  const next = async () => { for (let j; (j = jobs.shift());) collect(j, await new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: j }); w.once('message', ok); w.once('error', no); })); };
  await Promise.all(Array.from({ length: 4 }, next));

  const rate = (d, kinds, k) => Array.from({ length: 6 }, (_, L) => {
    let a = 0; let w = 0;
    for (const [kind, share] of kinds) { a += share * sum[kind][d][L][k] / sum[kind][d][L].n; w += share; }
    return a / w;
  });
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const pc = (x) => Math.round(x * 1000) / 10;
  const views = { 'MIXED (the verdict)': Object.entries(KINDS).filter(([, k]) => k.share).map(([n, k]) => [n, k.share]) };
  for (const k of Object.keys(KINDS)) views[k] = [[k, 1]];
  const all = {};
  for (const [name, kinds] of Object.entries(views)) {
    console.log(`\n${name}, ${N} learners per level${kinds.length > 1 ? ' and kind' : ''}`);
    const rows = {};
    for (const d of DESIGNS) {
      const w1 = rate(d, kinds, 'w1'); const worst = w1.indexOf(Math.min(...w1));
      rows[d] = {
        questions: Math.round(avg(rate(d, kinds, 'items')) * 10) / 10, minutes: Math.round(avg(rate(d, kinds, 'sec')) / 6) / 10,
        exact: pc(avg(rate(d, kinds, 'exact'))), within1: pc(avg(w1)), off2: pc(avg(rate(d, kinds, 'off2'))), up2: pc(avg(rate(d, kinds, 'up2'))),
        worst: `${LEVELS[worst].cefr} ${pc(w1[worst])}`, perLevel: w1.map(pc).join(' / '), exactPerLevel: rate(d, kinds, 'exact').map((x) => Math.round(x * 100)).join('/'),
        minutesPerLevel: rate(d, kinds, 'sec').map((x) => (x / 60).toFixed(1)).join('/'), questionsPerLevel: rate(d, kinds, 'items').map((x) => Math.round(x)).join('/'),
      };
    }
    console.table(rows);
    all[name] = rows;
  }
  console.log('\nGate: every level ≥ 95% within one, average within-one no more than 3 points under the present test, 4 minutes saved');
  for (const view of ['MIXED (the verdict)', 'model']) {
    const M = all[view]; const now = M['full+L'];
    console.log(view);
    for (const d of DESIGNS) {
      const worst = Number(M[d].worst.split(' ').pop()); const drop = now.within1 - M[d].within1; const save = Math.round((now.minutes - M[d].minutes) * 10) / 10;
      const ok = worst >= 95 && drop <= 3 && save >= 4;
      console.log(`${d === 'full+L' ? 'now ' : ok ? 'PASS' : 'FAIL'}  ${d.padEnd(13)} worst level ${worst}%  average ${(-drop).toFixed(1)}  exact ${(M[d].exact - now.exact).toFixed(1)}  minutes saved ${save.toFixed(1)}`);
    }
  }
}

/** The same rules on what real finishers answered. Their true level is unknown: this compares with the full test's verdict. */
function replay(file) {
  const byKey = new Map(bank.items.map((i) => [i.id.replace(/-/g, ''), i]));
  const people = fs.readFileSync(file, 'utf8').trim().split('\n').map((l) => {
    const [k, lvl, theta, s] = l.split('|');
    const rs = [...s.matchAll(/([a-z0-9]+)([+-])/g)].map(([, id, ok], i) => {
      const it = byKey.get(id); if (!it) throw new Error(`${k}: ${id} is not in the bank`);
      return { id: it.id, lvl: it.lvl, skill: it.skill, b: bOf(it), correct: ok === '+', ms: 9000, clip: it.clip_id, stage: it.clip_id ? 4 : i < 6 ? 1 : i < 17 ? 2 : 3 };
    });
    return { k, lvl: +lvl, theta: +theta, rs };
  });
  const bad = people.filter((p) => { const r = buildResult({ responses: p.rs }); return r.lvl !== p.lvl || Math.abs(r.theta - p.theta) > 0.011; });
  console.log(`${people.length} people. Full rescoring equals the stored result for ${people.length - bad.length}.${bad.length ? ` Different: ${bad.map((p) => p.k)}` : ''}`);
  const whole = people.filter((p) => !bad.includes(p)); // an incomplete trail cannot be cut
  const cut = (d, rs) => {
    const base = d.replace('+L', ''); const mine = rs.filter((r) => (r.stage < 4 || d.endsWith('+L')) && (base !== '1+2' || r.stage !== 3));
    return mine.slice(0, lengthOf(base, mine, track(mine)));
  };
  const rows = {};
  for (const d of DESIGNS) {
    const r = whole.map((p) => { const x = cut(d, p.rs); return { gap: buildResult({ responses: x }).lvl - p.lvl, n: x.length, stopped: x.length < cut(d.replace(/stop85(safe)?/, 'full'), p.rs).length }; });
    rows[d] = { same: r.filter((x) => !x.gap).length, oneOff: r.filter((x) => Math.abs(x.gap) === 1).length, twoOff: r.filter((x) => Math.abs(x.gap) > 1).length, higher: r.filter((x) => x.gap > 0).length, lower: r.filter((x) => x.gap < 0).length, questions: Math.round(r.reduce((a, x) => a + x.n, 0) / r.length * 10) / 10, stoppedEarly: r.filter((x) => x.stopped).length };
  }
  console.table(rows);
}

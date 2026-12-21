#!/usr/bin/env node
/** Unit tests for the score tools (src/content/scoreTools.js). `node scripts/test-score-tools.mjs` */
import assert from "node:assert/strict";
import * as T from "../src/content/scoreTools.js";

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const ov = (...b) => T.overallBand(b.map((x) => x * 2));
const card = (res, id) => res.cards.find((c) => c.id === id);

// ── overall band (official examples + the spec) ──
t("rounding 6.125 → 6", () => assert.equal(ov(6.5, 6, 6, 6).overallText, "6"));
t("rounding 6.25 → 6.5", () => assert.equal(ov(6.5, 6.5, 5, 7).overallText, "6.5"));
t("rounding 6.75 → 7", () => assert.equal(ov(7, 7, 6.5, 6.5).overallText, "7"));
t("rounding 3.875 → 4", () => assert.equal(ov(4, 3.5, 4, 4).overallText, "4"));
t("average text is exact", () => { assert.equal(ov(6.5, 6, 6, 6).avgText, "6.125"); assert.equal(ov(6.5, 6.5, 5, 7).avgText, "6.25"); assert.equal(ov(3.5, 4, 4, 4).avgText, "3.875"); });
t("bc examples", () => T.BC_EXAMPLES.forEach((e) => assert.equal(T.overallBand(e.bands).overall, e.overall)));
t("every possible sum rounds to the nearest half, ties up (no float)", () => {
  for (let sum = 0; sum <= 72; sum += 1) {
    const bands = [0, 1, 2, 3].map((i) => Math.min(18, Math.max(0, sum - 18 * i)));
    const avgBands = sum / 8;
    const down = Math.floor(avgBands * 2) / 2;
    const frac = avgBands - down; // 0, .125, .25, .375
    const want = frac < 0.25 ? down : down + 0.5; // .25 is a tie, it goes up
    assert.equal(T.overallBand(bands).overall / 2, want, `sum ${sum}`);
  }
});
t("floating point: 5.5 5.5 6 6 = 5.75 → 6", () => assert.equal(ov(5.5, 5.5, 6, 6).overallText, "6"));
t("0 and 9", () => { assert.equal(ov(9, 9, 9, 9).overallText, "9"); assert.equal(ov(0, 0, 0, 0).overallText, "0"); });
t("overall rejects bad input", () => { assert.equal(T.overallBand([1, 2, 3]), null); assert.equal(T.overallBand([1, 2, 3, 19]), null); assert.equal(T.overallBand([1, 2, 3, 1.5]), null); });

// ── parsing ──
t("Arabic-Indic digits and decimal marks", () => {
  assert.equal(T.parseNumber("٨٣").value, 83);
  assert.equal(T.parseNumber("۸۳").value, 83);
  assert.equal(T.parseNumber("٦٫٥").value, 6.5);
  assert.equal(T.parseNumber("6,5").value, 6.5);
  assert.equal(T.parseNumber("٦،٥").value, 6.5);
  assert.equal(T.parseNumber(" 83 ").value, 83);
  assert.equal(T.parseNumber("").reason, "empty");
  assert.equal(T.parseNumber("   ").reason, "empty");
  assert.equal(T.parseNumber(null).reason, "empty");
  assert.equal(T.parseNumber("abc").reason, "invalid");
  assert.equal(T.parseNumber("8e3").reason, "invalid");
  assert.equal(T.parseNumber("-5").reason, "invalid");
  assert.equal(T.parseNumber("1.2.3").reason, "invalid");
});
t("parseBand", () => {
  assert.equal(T.parseBand("6.5").halves, 13);
  assert.equal(T.parseBand("٦٫٥").halves, 13);
  assert.equal(T.parseBand("6").halves, 12);
  assert.equal(T.parseBand("6.3").reason, "invalid");
  assert.equal(T.parseBand("9.5").reason, "invalid");
  assert.equal(T.parseBand("").reason, "empty");
});

// ── STEP → IELTS (spec self-check) ──
t("KSU 70 → 5, 83 → 6, 100 → 7, 51 → below", () => {
  assert.equal(card(T.stepToIelts("70"), "ksu").band, 10);
  assert.equal(card(T.stepToIelts("83"), "ksu").band, 12);
  assert.equal(card(T.stepToIelts("100"), "ksu").band, 14);
  assert.equal(card(T.stepToIelts("51"), "ksu").kind, "below");
  assert.match(card(T.stepToIelts("51"), "ksu").title, /أقل من أدنى صف/);
  assert.equal(card(T.stepToIelts("82.9"), "ksu").band, 11); // between rows: the highest row ≤ score
  assert.equal(card(T.stepToIelts("52"), "ksu").band, 6);
});
t("KAU 70 → 5.5, 98 → above, 40 → below, 97 → 6, 45 → 3.5", () => {
  assert.equal(card(T.stepToIelts("70"), "kau").band, 11);
  assert.equal(card(T.stepToIelts("98"), "kau").kind, "above");
  assert.match(card(T.stepToIelts("98"), "kau").title, /أعلى من آخر صف في جدول الجامعة \(83–97 = آيلتس 6\)/);
  assert.equal(card(T.stepToIelts("40"), "kau").kind, "below");
  assert.equal(card(T.stepToIelts("97"), "kau").band, 12);
  assert.equal(card(T.stepToIelts("83"), "kau").band, 12);
  assert.equal(card(T.stepToIelts("45"), "kau").band, 7);
  assert.equal(card(T.stepToIelts("82.5"), "kau").kind, "gap"); // a decimal between two ranges is never guessed
});
t("UQU/SEU/KKU thresholds", () => {
  assert.equal(card(T.stepToIelts("70"), "uqu").kind, "pass");
  assert.equal(card(T.stepToIelts("69"), "uqu").kind, "fail");
  assert.equal(card(T.stepToIelts("83"), "seu").kind, "pass");
  assert.equal(card(T.stepToIelts("82"), "seu").kind, "fail");
  assert.equal(card(T.stepToIelts("92"), "kku").kind, "pass");
  assert.equal(card(T.stepToIelts("91.9"), "kku").kind, "fail");
});
t("STEP input edge cases", () => {
  assert.equal(T.stepToIelts("").status, "empty");
  assert.equal(T.stepToIelts("abc").status, "invalid");
  assert.equal(T.stepToIelts("101").status, "range");
  assert.equal(T.stepToIelts("-1").status, "invalid");
  assert.equal(T.stepToIelts("0").status, "ok");
  assert.equal(T.stepToIelts("٨٣").score, 83);
  assert.equal(T.stepToIelts("٨٣٫٠").score, 83);
  assert.equal(card(T.stepToIelts("0"), "ksu").kind, "below");
});
t("tables are contiguous and ordered", () => {
  for (let i = 1; i < T.KSU.rows.length; i += 1) { assert.ok(T.KSU.rows[i - 1].step > T.KSU.rows[i].step); assert.ok(T.KSU.rows[i - 1].ielts > T.KSU.rows[i].ielts); }
  for (let i = 1; i < T.KAU.rows.length; i += 1) assert.equal(T.KAU.rows[i - 1].from - 1, T.KAU.rows[i].to);
  for (let s = 45; s <= 97; s += 1) assert.ok(T.stepToIelts(String(s)).cards.find((c) => c.id === "kau").kind === "ok", `KAU ${s}`);
});
t("every score 0–100: card kinds are sane", () => {
  for (let s = 0; s <= 100; s += 1) { const r = T.stepToIelts(String(s)); assert.equal(r.cards.length, 5); r.cards.forEach((c) => assert.ok(c.title && c.source.startsWith("https://"))); }
});

// ── reverse: IELTS → STEP ──
t("reverse mode", () => {
  const rv = (b) => T.bandToStep(b);
  assert.match(card(rv("6"), "ksu").title, /ستيب 83 – 96/);
  assert.equal(card(rv("7"), "ksu").title, "ستيب 100");
  assert.equal(card(rv("8"), "ksu").kind, "above"); // a band the table does not have
  assert.match(card(rv("8"), "ksu").title, /آيلتس 7 = ستيب 100/);
  assert.equal(card(rv("2.5"), "ksu").kind, "below");
  assert.equal(card(rv("0"), "kau").kind, "below");
  assert.equal(card(rv("6.5"), "kau").kind, "above");
  assert.equal(card(rv("6"), "kau").title, "ستيب 83–97");
  assert.equal(card(rv("3.5"), "kau").title, "ستيب 45–47");
  assert.equal(card(rv("3"), "kau").kind, "below");
  assert.equal(card(rv("5"), "uqu").kind, "pass");
  assert.equal(card(rv("4.5"), "uqu").kind, "fail");
  assert.equal(card(rv("5.5"), "seu").kind, "pass");
  assert.equal(card(rv("5"), "seu").kind, "fail");
  assert.equal(card(rv("5.5"), "kku").kind, "pass");
  assert.equal(rv("6.3").status, "invalid");
  assert.equal(rv("").status, "empty");
  assert.equal(card(rv("٦٫٥"), "ksu").band === undefined, true);
});
t("reverse and forward agree on the KSU table", () => {
  for (const r of T.KSU.rows) assert.equal(card(T.bandToStep(T.fmtBand(r.ielts)), "ksu").title.startsWith(`ستيب ${r.step}`), true);
});

// ── raw scores (IDP) ──
t("raw → band", () => {
  assert.equal(T.rawToBand("listening", "30").bandText, "7");
  assert.equal(T.rawToBand("general", "30").bandText, "6");
  assert.equal(T.rawToBand("academic", "30").bandText, "7");
  assert.equal(T.rawToBand("listening", "40").bandText, "9");
  assert.equal(T.rawToBand("general", "40").bandText, "9");
  assert.equal(T.rawToBand("general", "39").bandText, "8.5");
  assert.equal(T.rawToBand("listening", "11").bandText, "4");
  assert.equal(T.rawToBand("listening", "10").status, "below");
  assert.equal(T.rawToBand("general", "14").status, "below");
  assert.equal(T.rawToBand("listening", "0").status, "below");
  assert.equal(T.rawToBand("listening", "41").status, "range");
  assert.equal(T.rawToBand("listening", "-1").status, "invalid");
  assert.equal(T.rawToBand("listening", "30.5").status, "invalid");
  assert.equal(T.rawToBand("listening", "").status, "empty");
  assert.equal(T.rawToBand("listening", "٣٠").bandText, "7");
});
t("raw tables cover every score from the lowest row to 40, with no overlap", () => {
  for (const k of ["listening", "academic", "general"]) {
    const rows = T.IDP[k];
    const seen = new Set();
    for (const [lo, hi, b] of rows) { assert.ok(lo <= hi); for (let x = lo; x <= hi; x += 1) { assert.ok(!seen.has(x), `${k} ${x} twice`); seen.add(x); } assert.ok(b >= 8 && b <= 18); }
    const low = rows[rows.length - 1][0];
    for (let x = low; x <= 40; x += 1) assert.ok(seen.has(x), `${k} ${x} missing`);
    for (let i = 1; i < rows.length; i += 1) assert.ok(rows[i - 1][2] > rows[i][2]);
  }
  assert.deepEqual(T.IDP.listening, T.IDP.academic); // IDP prints the same ranges for Listening and Academic Reading
});

// ── «كم أحتاج؟» ──
t("needed fourth band", () => {
  const nd = (target, ...k) => T.neededFourth(target * 2, k.map((x) => x * 2));
  assert.equal(nd(6.5, 6, 6, 6).neededText, "7");
  assert.equal(nd(6, 6, 6, 6).neededText, "5"); // 6, 6, 6, 5 = 5.75 → 6
  assert.equal(nd(9, 6, 6, 6).status, "unreachable");
  assert.equal(nd(9, 9, 9, 9).neededText, "8");
  assert.equal(nd(0, 6, 6, 6).already, true);
  assert.equal(nd(7, 9, 9, 9).already, true); // 9,9,9 already averages 6.75 with a 0 → 7
});
t("needed fourth band is always the minimum that works", () => {
  for (let target = 0; target <= 18; target += 1) for (const k of [[12, 12, 12], [8, 10, 14], [0, 0, 0], [18, 18, 18], [13, 11, 9]]) {
    const r = T.neededFourth(target, k);
    if (r.status === "ok") {
      assert.ok(T.overallBand([...k, r.needed]).overall >= target);
      if (r.needed > 0) assert.ok(T.overallBand([...k, r.needed - 1]).overall < target);
    } else assert.ok(T.overallBand([...k, 18]).overall < target);
  }
});

// ── paragraphs and facts ──
t("the 10 anchors have a paragraph and agree with the cards", () => {
  assert.deepEqual(T.ANCHORS, [60, 65, 67, 70, 72, 75, 80, 83, 90, 100]);
  for (const s of T.ANCHORS) {
    const p = T.stepParagraph(s);
    const cards = T.stepToIelts(String(s)).cards;
    assert.ok(p.includes(`ستيب ${s}`));
    assert.ok(p.includes(`آيلتس ${T.fmtBand(cards.find((c) => c.id === "ksu").band)}`));
    assert.ok(!/NaN|undefined/.test(p));
  }
});
t("headline fact", () => { assert.equal(T.FACTS.ksuRowFor83.ielts, 12); assert.equal(T.FACTS.kauRowFor83.ielts, 12); assert.equal(T.SEU.step, 83); assert.equal(T.SEU.ielts, 11); });
t("UQU/KKU numbers", () => { assert.equal(T.UQU.step, 70); assert.equal(T.UQU.ielts, 10); assert.equal(T.KKU.step, 92); assert.equal(T.KKU.ielts, 11); });

console.log(`test-score-tools: ${n} test groups passed`);

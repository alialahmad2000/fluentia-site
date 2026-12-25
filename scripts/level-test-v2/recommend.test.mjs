#!/usr/bin/env node
// Every row of the recommendation table (src/pages/level-test-v2/recommend.js), plus the rules that must never break.
//   node scripts/level-test-v2/recommend.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { PROGRAM_PAGES, pickMistakes, programOffer, recommend } from '../../src/pages/level-test-v2/recommend.js';
import { REDIRECTS } from '../cloudflare-routing.mjs';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const S = (use, others = 50) => [{ skill: 'grammar', rel: others, verdict: 'even' }, { skill: 'vocab', rel: others, verdict: 'even' }, { skill: 'use', rel: use, verdict: use <= 31 ? 'weak' : 'even' }];
const STEP = { key: 'step', title: 'برنامج STEP', href: '/step?src=level_test' };
const IELTS = { key: 'ielts', title: 'برنامج IELTS', href: '/ielts?src=level_test' };
const LV = { 'Pre-A1': 0, A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };

// [rule, who, input, main, via, alternative]
const ROWS = [
  ['0', 'already paid', { goal: 'work', lvl: 2, paid: true }, null],
  ['1a', 'under 18, IELTS', { goal: 'ielts', lvl: 2, age: 16 }, 'register', 'rec_register', 'compare'],
  ['1a', 'under 18, STEP, sale on', { goal: 'step', lvl: 3, age: 17, offer: STEP }, 'register', 'rec_register', 'compare'],
  ['1b', 'under 18, study', { goal: 'study', lvl: 4, age: 15 }, 'asas', 'rec_asas', 'register'],
  ['1b', 'under 18, no goal', { lvl: 1, age: 15 }, 'asas', 'rec_asas', 'register'],
  ['2', 'STEP, sale off', { goal: 'step', lvl: 2 }, 'register', 'rec_register', 'step_guide'],
  ['2', 'STEP, sale on', { goal: 'step', lvl: 2, offer: STEP }, 'step', 'rec_step', 'register'],
  ['3', 'IELTS, Pre-A1', { goal: 'ielts', lvl: 0 }, 'private', 'rec_private', 'register'],
  ['3', 'IELTS, C1', { goal: 'ielts', lvl: 5 }, 'private', 'rec_private', 'register'],
  ['3', 'IELTS, sale on', { goal: 'ielts', lvl: 3, offer: IELTS }, 'private', 'rec_private', 'ielts_program'],
  ['4', 'no goal', { lvl: 0 }, 'register', 'rec_register', 'compare'],
  ['5', 'work, Pre-A1', { goal: 'work', lvl: 0 }, 'asas', 'rec_asas', 'private_start'],
  ['5', 'confidence, Pre-A1', { goal: 'confidence', lvl: 0 }, 'asas', 'rec_asas', 'private_start'],
  ['6a', 'work, A1', { goal: 'work', lvl: 1 }, 'intensive', 'rec_intensive', 'private_less'],
  ['6b', 'work, A2', { goal: 'work', lvl: 2 }, 'private', 'rec_private', 'intensive'],
  ['6b', 'work, C1', { goal: 'work', lvl: 5 }, 'private', 'rec_private', 'intensive'],
  ['7', 'study, B2', { goal: 'study', lvl: 4, skills: S(20) }, 'private', 'rec_private', 'register'],
  ['7', 'travel, C1', { goal: 'travel', lvl: 5 }, 'private', 'rec_private', 'register'],
  ['8', 'confidence, A2, «التواصل» lowest', { goal: 'confidence', lvl: 2, skills: S(20) }, 'tamayuz', 'rec_tamayuz', 'asas'],
  ['8', 'travel, B1, «التواصل» lowest', { goal: 'travel', lvl: 3, skills: S(10) }, 'tamayuz', 'rec_tamayuz', 'asas'],
  ['9', 'study, B1', { goal: 'study', lvl: 3, skills: S(50) }, 'asas', 'rec_asas', 'tamayuz'],
  ['9', 'travel, A1, «التواصل» weak but not the lowest', { goal: 'travel', lvl: 1, skills: S(25, 20) }, 'asas', 'rec_asas', 'tamayuz'],
];
for (const [rule, who, input, main, via, alt] of ROWS) {
  test(`rule ${rule}: ${who}`, () => {
    for (const gender of ['male', 'female']) {
      const r = recommend({ ...input, gender });
      assert.equal(r.rule, rule);
      assert.equal(r.main?.id ?? null, main);
      if (!main) { assert.equal(r.alternative, null); continue; }
      assert.equal(r.main.via, via);
      assert.equal(r.alternative.id, alt);
      assert.equal(r.alternative.via, `${via}_alt`);
    }
  });
}

const everyone = [];
for (const goal of ['', 'work', 'study', 'travel', 'ielts', 'step', 'confidence', 'unknown'])
  for (const lvl of Object.values(LV)) for (const age of [null, 10, 17, 18, 40]) for (const gender of ['', 'male', 'female'])
    for (const skills of [[], S(20), S(50)]) for (const offer of [null, STEP, IELTS]) for (const confidence of ['high', 'low'])
      everyone.push([{ goal, lvl, age, gender, skills, offer, confidence }, recommend({ goal, lvl, age, gender, skills, offer, confidence })]);

test('everybody gets one main action with a reason and one alternative', () => {
  for (const [who, r] of everyone) {
    const at = JSON.stringify(who);
    assert.ok(r.main?.heading && r.main.button && r.reason, at);
    assert.ok(!!r.main.href !== !!r.main.register, at);
    assert.ok(r.alternative && !!r.alternative.href !== !!r.alternative.register, at);
    assert.notEqual(r.main.href || 'register', r.alternative.href || 'register', at);
  }
});
test('no price, no emoji, no missing word, no man/woman mix', () => {
  const womanOnly = /شوفي|سجّلي|تبين |تبنين|تفضّلين|تقررين|تختارين|تاخذين|تتكلمين|قارني|اقرئي/;
  for (const [who, r] of everyone) {
    const text = [r.main.heading, r.main.button, r.reason, r.note, r.alternative.lead, r.alternative.link].join(' | ');
    assert.doesNotMatch(text, /undefined|null|ريال|ر\.س|\p{Extended_Pictographic}|[٠-٩]/u, text);
    if (who.gender === 'female') assert.doesNotMatch(text, /(^|[\s|])(شوف|سجّل|تبي|تبني|قارن|اقرأ) /, text);
    else assert.doesNotMatch(text, womanOnly, text);
  }
});
test('the guardian line shows under 12 and only there', () => {
  for (const [who, r] of everyone) assert.equal(!!r.note, who.age !== null && who.age < 12, JSON.stringify(who));
  for (const goal of ['', 'ielts', 'step']) {
    assert.ok(recommend({ goal, lvl: 1, age: 11 }).note, `11 ${goal}`);
    assert.equal(recommend({ goal, lvl: 1, age: 12 }).note, '', `12 ${goal}`);
    assert.doesNotMatch(JSON.stringify(recommend({ goal, lvl: 1, age: 12 })), /ولي أمر/);
  }
});
test('links carry the source, and the register form gets a package and a goal it knows', () => {
  for (const [, r] of everyone) for (const x of [r.main, r.alternative]) {
    if (x.href) assert.ok(x.href === '/guide/step' || /^\/[a-z]+\?src=level_test(#rp-(asas|tamayuz|intensive))?$/.test(x.href), x.href);
    else { assert.ok(['ielts', 'unsure'].includes(x.register.pkg)); assert.ok(['work', 'ielts', 'step', 'conversation'].includes(x.register.goal)); }
  }
});
test('an offer for another exam is ignored', () => {
  assert.equal(recommend({ goal: 'step', lvl: 2, offer: IELTS }).main.id, 'register');
  assert.equal(recommend({ goal: 'ielts', lvl: 2, offer: STEP }).alternative.id, 'register');
});

test('programOffer: needs a live page and an open sale, and a failed read means no program', async () => {
  const pages = { step: '/step' };
  const list = (state) => async () => [{ key: 'step', title: 'برنامج STEP', state }];
  assert.deepEqual(await programOffer('step', { pages, read: list('on') }), STEP);
  assert.equal(await programOffer('step', { pages, read: list('ready') }), null);
  assert.equal(await programOffer('step', { pages, read: list('off') }), null);
  assert.equal(await programOffer('step', { pages: {}, read: list('on') }), null);
  assert.equal(await programOffer('ielts', { pages, read: list('on') }), null);
  assert.equal(await programOffer('step', { pages, read: async () => { throw new Error('down'); } }), null);
  assert.equal(await programOffer('', { pages, read: list('on') }), null);
});
test('PROGRAM_PAGES says the same as the routes: a page is listed when it is no longer a redirect', () => {
  for (const key of ['step', 'ielts']) {
    const redirected = REDIRECTS.some((r) => r.from === `/${key}`);
    assert.equal(!!PROGRAM_PAGES[key], !redirected, `/${key}: ${redirected ? 'still a redirect, take it out of' : 'is live, add it to'} PROGRAM_PAGES in recommend.js`);
  }
});

test('two mistakes: real ones, close to the level, from two skills, readable on their own', () => {
  const notes = { a: '1', b: '2', c: '3', d: '4', e: '5', f: '6' };
  const q = (id, lvl, skill, correct = false, stem = 'x') => ({ id, lvl, skill, correct, stem, chosen: 'no', correct_text: 'yes' });
  const trail = [q('a', 5, 'grammar'), q('b', 2, 'reading'), q('c', 2, 'grammar'), q('d', 2, 'grammar'), q('e', 3, 'vocab'), q('f', 2, 'use', true)];
  assert.deepEqual(pickMistakes(trail, 2, notes).map((x) => x.id), ['c', 'e']);
  assert.deepEqual(pickMistakes([q('b', 2, 'reading')], 2, notes).map((x) => x.id), ['b']);
  assert.deepEqual(pickMistakes([q('f', 2, 'use', true)], 2, notes), []);
  assert.deepEqual(pickMistakes([q('zz', 2, 'use')], 2, notes), []);
  assert.deepEqual(pickMistakes([q('a', 2, 'use', false, 'x'.repeat(380))], 2, notes), []);
  assert.deepEqual(pickMistakes(null, 2, notes), []);
});
test('every question of the bank has its explanation, and only those', () => {
  const bank = read('../../src/pages/level-test-v2/bank.v2.json');
  const notes = read('../../src/pages/level-test-v2/rationales.v2.json');
  assert.deepEqual(Object.keys(notes).sort(), bank.items.map((i) => i.id).sort());
  for (const [id, t] of Object.entries(notes)) assert.ok(t.length > 5 && t.length < 160, id);
});

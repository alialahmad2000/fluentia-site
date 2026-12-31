#!/usr/bin/env node
// The phone field: Saudi numbers read exactly as before, every other country as E.164, and the outage fallback agrees.
//   node scripts/phone-intl.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { normalizePhone } from '../src/register/phone.js';
import { FIRST, canonicalPhone, dialOf, isMain, readPhone, searchCountries, splitIntl } from '../src/register/phone-intl.js';
import { validate } from '../functions/api/register-fallback.js';

const rows = JSON.parse(fs.readFileSync(new URL('../public/data/phone-countries.json', import.meta.url), 'utf8'));
const sent = (raw, iso) => readPhone(raw, iso).value;

/* The Saudi reader as it was before the country code (27 December 2026, commit f1ce1af), kept here to compare with. */
function before(raw) {
  let d = String(raw || '').replace(/[٠-٩۰-۹]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.includes(c) ? '٠١٢٣٤٥٦٧٨٩'.indexOf(c) : '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[^\d+]/g, '').replace(/^\+/, '').replace(/\+/g, '');
  if (d.startsWith('00966')) d = d.slice(5); else if (d.startsWith('966')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  return /^5\d{8}$/.test(d) ? { ok: true, value: '0' + d, e164: '+966' + d } : { ok: false, value: '', e164: '' };
}
const same = (raw) => {
  const was = before(raw), now = readPhone(raw, 'SA'), old = normalizePhone(raw);
  assert.equal(old.ok, was.ok, raw);
  if (now.iso !== 'SA') { assert.equal(was.ok, false, raw); return; } // a foreign «+code»: it was refused before
  assert.deepEqual({ ok: now.ok, value: now.value, e164: now.e164 }, was, raw);
};

test('Saudi: every way of typing it gives today’s 05…', () => {
  for (const raw of ['0551234567', '551234567', '+966551234567', '00966551234567', '966551234567', '+9660551234567', '055 123 4567', '055-123-4567', '٠٥٥١٢٣٤٥٦٧', '۰۵۵۱۲۳۴۵۶۷', '+٩٦٦٥٥١٢٣٤٥٦٧', '+551234567', ' 0551234567 ']) {
    assert.equal(sent(raw, 'SA'), '0551234567', raw);
    same(raw);
  }
});

test('Saudi: what was refused is still refused, and +966 never goes out as a foreign number', () => {
  for (const raw of ['', null, undefined, '05512345', '05512345678', '0451234567', 'abc', '+96655123456', '+966 5512345', '00966 1 234 5678', '+966112345678', '96651234', '0112345678']) {
    assert.equal(sent(raw, 'SA'), '', String(raw));
    same(raw);
  }
  for (const iso of ['EG', 'AE', 'GB']) for (const raw of ['+96655123456', '+966112345678', '0096611234567']) assert.deepEqual(readPhone(raw, iso), { ok: false, iso: 'SA', value: '', e164: '' });
});

test('Saudi: 200,000 random inputs, old reader and new reader side by side', () => {
  let seed = 7;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); };
  const heads = ['', '0', '05', '5', '966', '9665', '00966', '009665', '+966', '+9665', '+96605', '00', '٠٥', '٥', '9', '+5', ' 05', 'a5'];
  const chars = '0123456789012345678901234567890123456789٠١٢٣٤٥٦٧٨٩ -+x';
  let ok = 0;
  for (let i = 0; i < 200000; i++) {
    let s = heads[rnd(heads.length)];
    for (let n = 5 + rnd(6); n > 0; n--) s += rnd(4) ? String(rnd(10)) : chars[rnd(chars.length)];
    same(s);
    if (before(s).ok) ok++;
  }
  assert.ok(ok > 5000, `only ${ok} valid ones were compared`);
});

test('other countries are sent as +, code, number; the 0 used inside the country is dropped', () => {
  for (const [raw, iso, want] of [
    ['+20 10 1234 5678', 'SA', '+201012345678'], ['01012345678', 'EG', '+201012345678'], ['1012345678', 'EG', '+201012345678'], ['٠١٠١٢٣٤٥٦٧٨', 'EG', '+201012345678'],
    ['+971 50 123 4567', 'SA', '+971501234567'], ['00971501234567', 'SA', '+971501234567'], ['+00971501234567', 'SA', '+971501234567'], ['050 123 4567', 'AE', '+971501234567'], ['971501234567', 'AE', '+971501234567'], ['+٩٧١٥٠١٢٣٤٥٦٧', 'SA', '+971501234567'],
    ['+967 712 345 678', 'SA', '+967712345678'], ['0712345678', 'YE', '+967712345678'],
    ['07400 123456', 'GB', '+447400123456'], ['+4407400123456', 'SA', '+447400123456'], ['+44 (0) 7400 123456', 'SA', '+447400123456'], ['004407400123456', 'EG', '+447400123456'],
    ['(201) 555-0123', 'US', '+12015550123'], ['+1 201 555 0123', 'SA', '+12015550123'], ['+1 416 555 0123', 'CA', '+14165550123'],
    ['06 12 34 56 78', 'FR', '+33612345678'], ['0791234567', 'JO', '+962791234567'], ['0912345678', 'SD', '+249912345678'], ['0501234567', 'IL', '+972501234567'],
  ]) assert.equal(sent(raw, iso), want, `${raw} (${iso})`);
});

test('the 0 stays where it is part of the number', () => {
  for (const [raw, iso, want] of [['0612345678', 'IT', '+390612345678'], ['+39 06 1234 5678', 'SA', '+390612345678'], ['0549123456', 'SM', '+3780549123456'], ['0612345678', 'VA', '+390612345678'],
    ['0195012345', 'BJ', '+2290195012345'], ['0123456789', 'CI', '+2250123456789'], ['061234567', 'CG', '+242061234567']]) assert.equal(sent(raw, iso), want, `${raw} (${iso})`);
});

test('wrong foreign numbers are refused', () => {
  for (const [raw, iso] of [['12345', 'EG'], ['+97150', 'SA'], ['', 'EG'], ['abc', 'EG'], ['10123x5678', 'EG'], ['+20 ten', 'SA'], ['0000000000', 'EG'], ['1234567890123456', 'GB'], ['+999123456789', 'EG'], ['+999123456789', 'SA'], ['00', 'EG'], ['+', 'EG'], ['1234567', 'PE']]) {
    assert.equal(readPhone(raw, iso).ok, false, `${raw} (${iso})`);
  }
  assert.equal(readPhone('12345678', 'PE').value, '+5112345678');
  assert.equal(readPhone('1012345678', 'ZZ').ok, false); // an unknown country is Saudi, and this is not a Saudi number
});

test('a typed code finds its country; a shared code keeps the one already chosen', () => {
  assert.deepEqual(splitIntl('+971'), { iso: 'AE', rest: '' });
  assert.deepEqual(splitIntl('00971 50'), { iso: 'AE', rest: '50' });
  assert.deepEqual(splitIntl('+٢٠ ١٠'), { iso: 'EG', rest: '10' });
  for (const s of ['+97', '+', '00', '0551234567', '971501234567', '', '+999']) assert.equal(splitIntl(s), null, s);
  for (const [dial, main] of Object.entries({ 1: 'US', 7: 'RU', 39: 'IT', 44: 'GB', 47: 'NO', 61: 'AU', 212: 'MA', 262: 'RE', 358: 'FI', 590: 'GP', 599: 'CW' })) assert.equal(splitIntl('+' + dial).iso, main);
  assert.equal(splitIntl('+1416', 'CA').iso, 'CA');
  assert.equal(splitIntl('+7', 'KZ').iso, 'KZ');
});

test('a stored number is read back as it was sent', () => {
  for (const p of ['0551234567', '+201012345678', '+447400123456', '+14165550123', '+390612345678', '+2290195012345']) assert.equal(canonicalPhone(p), p);
  for (const [a, b] of [['+966551234567', '0551234567'], ['551234567', '0551234567'], ['', ''], [undefined, '']]) assert.equal(canonicalPhone(a), b);
});

test('the list: 245 rows, the ten first in the asked order, codes agree with the table in the code', () => {
  assert.equal(rows.length, 245);
  assert.equal(new Set(rows.map((r) => r[0])).size, 245);
  assert.equal(new Set(rows.map((r) => r[1])).size, 245);
  assert.deepEqual(rows.slice(0, 10).map((r) => r.slice(0, 4)), FIRST.map((r) => r.slice(0, 4)));
  assert.deepEqual(FIRST.map((r) => r[0]), ['SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'YE', 'EG', 'JO', 'SD']);
  for (const [iso, ar, en, dial] of rows) { assert.equal(dialOf(iso), dial, iso); assert.ok(/^[\u0600-\u06ff ()]+$/.test(ar), ar); assert.ok(en, iso); }
  const rest = rows.slice(10).map((r) => r[1]);
  assert.deepEqual(rest, [...rest].sort(new Intl.Collator('ar').compare));
  // no code is the beginning of another, so reading a typed «+code» can never stop too early
  const codes = [...new Set(rows.map((r) => r[3]))];
  for (const a of codes) for (const b of codes) assert.ok(a === b || !b.startsWith(a), `${a} ${b}`);
});

test('search: Arabic, English, code, common other names', () => {
  const first = (q) => searchCountries(rows, q)[0]?.[0];
  for (const [q, iso] of Object.entries({ مصر: 'EG', Egypt: 'EG', egy: 'EG', '+20': 'EG', '0020': 'EG', '٢٠': 'EG', امارات: 'AE', الامارات: 'AE', uae: 'AE', '971': 'AE', اردن: 'JO', عمان: 'OM', المانيا: 'DE', بريطانيا: 'GB', انجلترا: 'GB', uk: 'GB', امريكا: 'US', 'الولايات المتحدة': 'US', usa: 'US', '1': 'US', '+1': 'US', '44': 'GB', '7': 'RU', turkey: 'TR', تركيا: 'TR', سوريا: 'SY', سعوديه: 'SA' })) assert.equal(first(q), iso, q);
  assert.ok(searchCountries(rows, '20').every((r) => r[3].startsWith('20')));
  assert.equal(searchCountries(rows, 'zzz').length, 0);
  assert.equal(searchCountries(rows, '  ').length, 245);
  assert.ok(isMain('US') && !isMain('CA'));
});

const lead = (phone, more) => ({ submission_id: '11111111-1111-4111-8111-111111111111', form_location: 'register_page', name: 'TEST', phone, ...more });
test('the outage fallback takes the same numbers', () => {
  for (const [p, want] of [['0551234567', '0551234567'], ['+966551234567', '0551234567'], ['00966551234567', '0551234567'], ['551234567', '0551234567'], ['٠٥٥١٢٣٤٥٦٧', '0551234567'],
    ['+201012345678', '+201012345678'], ['+971 50 123 4567', '+971501234567'], ['+967712345678', '+967712345678'], ['+447400123456', '+447400123456'], ['+12015550123', '+12015550123'], ['+390612345678', '+390612345678']]) assert.equal(validate(lead(p)).value?.phone, want, p);
  for (const p of ['', '+96655123456', '+966112345678', '+2010', '+20abc1012345', '+20x1012345678', '201012345678', '00201012345678', '+0201012345678', '+1234567890123456', '+551234567', '05512345', '=+201012345678']) assert.equal(validate(lead(p)).error, 'invalid_phone', p);
  assert.equal(validate(lead('0500009001', { test: true })).value.test, true);
  assert.equal(validate(lead('+201012345678', { test: true })).value.test, false);
});

test('whatever the field sends, the fallback accepts unchanged: one number for each of the 245 regions', () => {
  for (const [iso] of rows) {
    if (iso === 'SA') continue;
    const r = readPhone('71234567', iso);
    assert.equal(r.ok, true, iso);
    assert.equal(validate(lead(r.value)).value?.phone, r.value, iso);
    assert.equal(canonicalPhone(r.value), r.value, iso);
  }
});

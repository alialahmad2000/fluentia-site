#!/usr/bin/env node
// «ولي أمري موافق على تسجيلي»: ages 12 to 17 only, on the page and in the outage fallback.
//   node scripts/level-test-v2/minor-consent.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { CONSENT_LABEL, needsGuardianConsent } from '../../src/lib/minorConsent.js';
import { validate } from '../../functions/api/register-fallback.js';

test('the box shows from 12 to 17, typed or number', () => {
  for (const a of ['12', 12, '15', '17', 17]) assert.equal(needsGuardianConsent(a), true, String(a));
  for (const a of ['', null, undefined, '1', '5', 11, '11', 18, '18', '99', 'x', 12.5]) assert.equal(needsGuardianConsent(a), false, String(a));
  assert.equal(CONSENT_LABEL, 'ولي أمري موافق على تسجيلي');
});

const lead = (extra) => ({ submission_id: '11111111-1111-4111-8111-111111111111', form_location: 'level_test', name: 'TEST', phone: '0500009001', extra: { level: 'A1', from: 'level_test', ...extra } });

test('the outage fallback refuses 12 to 17 without the approval and writes its own time with it', () => {
  for (const age of ['12', '17']) {
    assert.equal(validate(lead({ age })).error, 'minor_consent_required');
    assert.equal(validate(lead({ age, minor_consent: 'true' })).error, 'minor_consent_required');
    const ex = validate(lead({ age, minor_consent: true, guardian_consent_at: '2001-01-01' })).value.extra;
    assert.equal(ex.age, age);
    assert.ok(Math.abs(Date.parse(ex.guardian_consent_at) - Date.now()) < 5000);
  }
});

test('other ages, and pages that send no age, pass and hold no approval time', () => {
  for (const extra of [{}, { age: '11', minor_consent: true }, { age: '18', minor_consent: true }]) {
    const r = validate(lead(extra));
    assert.equal(r.error, undefined);
    assert.deepEqual(r.value.extra, { level: 'A1', from: 'level_test' });
  }
});

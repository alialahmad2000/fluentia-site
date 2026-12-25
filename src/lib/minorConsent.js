/* Ages 12 to 17: one required box, «ولي أمري موافق على تسجيلي» (Ali 2026-12-25), only on forms that already know the age.
 * Under 12 the guardian gives name and phone instead; from 18 nothing. The server checks the same ages and keeps its own time. */
export const CONSENT_LABEL = 'ولي أمري موافق على تسجيلي';
export const CONSENT_ERROR = 'نحتاج موافقة ولي الأمر قبل ما نكمّل. علّم المربع وأرسل مرة ثانية.';
export const CONSENT_ERROR_F = 'نحتاج موافقة ولي الأمر قبل ما نكمّل. علّمي المربع وأرسلي مرة ثانية.';

/** Takes the age as typed (a string) or a number. */
export function needsGuardianConsent(age) {
  if (age === '' || age == null) return false;
  const n = Number(age);
  return Number.isInteger(n) && n >= 12 && n <= 17;
}

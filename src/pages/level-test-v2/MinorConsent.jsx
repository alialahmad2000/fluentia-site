/* «ولي أمري موافق على تسجيلي»: the box for ages 12 to 17, on the phone step and on a saved result that was never sent. */
import React from 'react';
import { CONSENT_LABEL } from '../../lib/minorConsent';

export default function MinorConsent({ checked, onChange, invalid = false, errorId }) {
  return (
    <label className="lt2-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} required
        aria-invalid={invalid || undefined} aria-describedby={invalid ? errorId : undefined} />
      <span>{CONSENT_LABEL}</span>
    </label>
  );
}

/* The shared country code + phone field (src/register/phone-field.js) inside React. Uncontrolled: it reports what was typed. */
import React, { useLayoutEffect, useRef } from 'react';
import { createPhoneField } from '../../register/phone-field';

export default function PhoneField({ id, value, describedBy, invalid = false, onChange }) {
  const host = useRef(null);
  const field = useRef(null);
  const report = useRef(onChange);
  report.current = onChange;
  useLayoutEffect(() => {
    const f = createPhoneField({ id, value, attrs: { 'aria-describedby': describedBy }, onChange: (s) => report.current(s) });
    field.current = f;
    host.current.replaceChildren(f.el);
    return () => f.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { field.current.setInvalid(invalid); }, [invalid]);
  return <div ref={host} />;
}

/* The shared phone field with its country code (phone-field.js) inside React: the level test and the checkout forms.
 * The DOM in the box belongs to the field, so `value` and `iso` are read once, when it is created. To put a number in
 * later (a stored try), call apiRef.current.setValue(). */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPhoneField } from './phone-field';

// prerendered pages: a layout effect does nothing on the server
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function PhoneField({ id, value, iso, describedBy, invalid = false, readOnly = false, keepHome, strayPlus, className, apiRef, onChange, onBlur }) {
  const host = useRef(null);
  const field = useRef(null);
  const report = useRef(onChange);
  report.current = onChange;
  const left = useRef(onBlur);
  left.current = onBlur;

  useBrowserLayoutEffect(() => {
    const f = createPhoneField({
      id, value, iso, keepHome, strayPlus, attrs: { 'aria-describedby': describedBy },
      onChange: (s) => report.current?.(s), onBlur: () => left.current?.(),
    });
    field.current = f;
    if (apiRef) apiRef.current = f;
    host.current.replaceChildren(f.el);
    return () => { f.destroy(); if (apiRef) apiRef.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useBrowserLayoutEffect(() => { field.current.setInvalid(invalid); }, [invalid]);
  useBrowserLayoutEffect(() => { field.current.setReadOnly(readOnly); }, [readOnly]);
  useBrowserLayoutEffect(() => { // the line under the field changes its id on some forms
    if (describedBy) field.current.input.setAttribute('aria-describedby', describedBy); else field.current.input.removeAttribute('aria-describedby');
  }, [describedBy]);

  return <div ref={host} className={className} />;
}

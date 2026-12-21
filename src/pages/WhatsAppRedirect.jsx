import { useEffect } from 'react';
import { registerHref } from '../register/open';

/**
 * Old «Click-to-WhatsApp» ad redirect, route /w (TikTok ads still point here).
 * WhatsApp is no longer a way to register (register-first, phase 3): the visitor lands on the registration
 * page, with the same UTM parameters kept in the address so attribution still works.
 */
export default function WhatsAppRedirect() {
  useEffect(() => {
    const keep = new URLSearchParams(window.location.search);
    const target = registerHref({ from: 'ads_w' });
    const u = new URL(target, window.location.origin);
    for (const [k, v] of keep) if (k !== 'from' && !u.searchParams.has(k)) u.searchParams.set(k, v);
    window.location.replace(u.pathname + u.search);
  }, []);
  return (
    <main style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', fontFamily: 'inherit' }}>
      <p>جارٍ تحويلك إلى صفحة التسجيل…</p>
    </main>
  );
}

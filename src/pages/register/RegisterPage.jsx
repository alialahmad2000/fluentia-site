import { useEffect, useRef } from "react";
import Seo from "../../components/Seo";
import CookieRoom from "../../components/CookieRoom";
import { LightPage, Section } from "../../inner-light";
import { CONTACT } from "../../lib/contact";
import "../../register/register.css";

/** /register — the registration form as a page (the same code as the sheet). Prerendered shell; the form mounts after hydration so
 *  nothing from localStorage/sessionStorage is read during render. */
export default function RegisterPage() {
  const host = useRef(null);
  useEffect(() => {
    let form = null;
    let dead = false;
    Promise.all([import("../../register/sheet"), import("../../register/open")]).then(([{ mountPage }, { inferContext, contextFromQuery }]) => {
      if (dead || !host.current) return;
      form = mountPage(host.current, { ...inferContext(location.pathname), ...contextFromQuery(location.search) });
    });
    return () => { dead = true; if (form) form.destroy(); };
  }, []);
  return (
    <LightPage path="/register" chunk="RegisterPage">
      <Seo path="/register" />
      <CookieRoom />
      <Section tight width="read" labelledby="rg-page-h">
        <p className="il-eyebrow">التسجيل</p>
        <h1 className="il-h1" id="rg-page-h">سجّل اهتمامك في طلاقة</h1>
        <p className="il-lead">اترك بياناتك، وبنتواصل معك خلال 24 ساعة ونساعدك تختار الباقة المناسبة لهدفك.</p>
        <div className="rg-page-card">
          <div ref={host} className="rg-page-host" aria-live="polite">
            <p className="rg-page-wait">جاري تجهيز النموذج…</p>
            <noscript>
              <p>لتسجيل طلبك، فعّل JavaScript أو اتصل بنا على <a href={`tel:${CONTACT.phone}`} dir="ltr">{CONTACT.phoneDisplay}</a>.</p>
            </noscript>
          </div>
        </div>
        <p className="rg-page-alt">
          عندك سؤال قبل ما تسجّل؟ <a href="#chat" data-chat-open>راسلنا</a>
        </p>
        <p className="rg-page-alt">
          تبي تجرّب أول؟ <a href="/level-test">اختبر مستواك مجاناً</a> أو <a href="/prices">شوف الباقات</a>.
        </p>
      </Section>
    </LightPage>
  );
}

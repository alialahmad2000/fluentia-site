import { useEffect } from "react";

/**
 * Phones, first visit: the cookie bar used to sit on top of the page's own content (/register: the goal answers and the send
 * button; an article: its first answer). While this is on the page the bar takes its own place under the header instead, and the page
 * starts below it. The bar itself, its words and its choices stay in public/t/fl-track.js: it already sits in the page when it finds
 * [data-flu-flow], and says how tall it is in --flu-room. The CSS is in src/inner-light/il.css («cookie bar in the page»).
 *
 * The inline script marks <html> before the first paint, so the page does not jump when the bar arrives a second later.
 */
const HTML = "data-flu-flow", VALUE = "page";
const BOOT = `(function(w,d){var h=d.documentElement;try{if(!w.matchMedia("(max-width:640px)").matches||w.localStorage.getItem("fluentia_cookie_consent_v1")||/fluentia_ana_consent=[01]/.test(d.cookie))return}catch(e){return}h.setAttribute("${HTML}","${VALUE}");w.addEventListener("load",function(){setTimeout(function(){if(!w.FL)h.removeAttribute("${HTML}")},4000)})})(window,document)`;

const off = () => document.documentElement.removeAttribute(HTML);

export default function CookieRoom() {
  useEffect(() => {
    const fl = window.FL;
    if (fl && !fl.consent.get() && window.matchMedia("(max-width: 640px)").matches) document.documentElement.setAttribute(HTML, VALUE); // in-app navigation
    // «إعدادات الخصوصية» at the page's foot: the bar opens where the person is, not at the top
    const settings = (e) => { if (e.target?.closest?.('[data-cookie-settings],a[href$="/privacy#cookies"]')) off(); };
    window.addEventListener("fluentia-consent-updated", off);
    window.addEventListener("click", settings, true);
    return () => {
      off();
      window.removeEventListener("fluentia-consent-updated", off);
      window.removeEventListener("click", settings, true);
    };
  }, []);
  return <script dangerouslySetInnerHTML={{ __html: BOOT }} />;
}

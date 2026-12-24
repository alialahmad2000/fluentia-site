// «بعد الدفع» and how to reach us, beside the button (C5, change 8). Every line is something the site already says: the home page
// (what happens after paying), FAQ 7 and the package cards (start of a group, private times, renewal), eliteContent.js ELITE_AFTER.
// No date, no number of days and no guarantee: a group has no fixed start.
import { CONTACT, telHref } from '../../lib/contact';

const WE_CALL = 'تكمّل بياناتك، ويتواصل معك فريقنا عشان نحدد مستواك ونرتب أول حصة.';
const LINES = {
  group: [WE_CALL, 'القروب مع مدرب سعودي، ويبدأ عند اكتماله بلا تاريخ بدء ثابت.'],
  private: [WE_CALL, 'الحصص مع مدرب سعودي، وننسّق مواعيدها حسب وقتك.'],
  top: ['د. علي بيتواصل معك بنفسه خلال ساعات عشان نبني خطتك.'],
};

/** kind: group | private | top. Nothing for a program, a custom payment or the test page. */
export function AfterPay({ kind, monthly }) {
  const lines = LINES[kind];
  if (!lines) return null;
  return (
    <div className="co-after" data-testid="co-after">
      <p className="co-after-h">بعد الدفع</p>
      <ul className="co-after-l">
        {lines.map((l) => <li key={l}>{l}</li>)}
        {monthly && <li>الاشتراك شهري، وتقدر تلغي التجديد أي وقت.</li>}
      </ul>
    </div>
  );
}

/** «راسلنا» opens the site chat: the floating button is hidden on the checkout, the panel is not (src/chat/launcher.js). */
export function AskUs() {
  return (
    <p className="co-ask">
      <span className="co-ask-q">عندك سؤال قبل الدفع؟</span>
      <a href="#chat" data-chat-open data-cta="checkout_chat">راسلنا</a>
      <a href={telHref()} data-cta="checkout_call">اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi></a>
      <a href={`mailto:${CONTACT.email}`} data-cta="checkout_email" dir="ltr">{CONTACT.email}</a>
    </p>
  );
}

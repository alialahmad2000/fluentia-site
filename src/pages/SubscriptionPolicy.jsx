import React from 'react';
import Seo from '../components/Seo';
// inner-light P9: same text, headings, ids and links as before; only the frame and the styling changed.
import { LegalPage, Dates, LegalIdentity, EnglishVersion } from '../inner-light/legal';

const H2 = (props) => <h2 {...props} />;
const P = (props) => <p {...props} />;
const Ul = (props) => <ul {...props} />;
import { LEGAL, LEGAL_DATES } from '../content/legal';

/**
 * /subscription-policy — سياسة الاشتراك والإلغاء والاسترداد.
 * Required for Moyasar activation (monthly auto-renewing card subscriptions)
 * and the Ministry of Commerce returns/refund criterion.
 * 2026-12-10 (top tiers Phase I): the wording matches the one line under every pay button (PayTerms, site + LMS):
 * «المبالغ المدفوعة غير قابلة للاسترداد» + «يتجدد الاشتراك تلقائياً كل شهر بنفس المبلغ». No consent checkbox exists any
 * more: paying is the agreement, and a monthly card payment always saves the card with Moyasar for the renewal.
 * Keep §5's exceptions in step with /terms «إنهاء الخدمة».
 */
export default function SubscriptionPolicy() {
  const updated = LEGAL_DATES.subscriptionUpdated;
  return (
    <LegalPage path="/subscription-policy" chunk="SubscriptionPolicy" title="سياسة الاشتراك والإلغاء والاسترداد" dates={<Dates updated={updated} />}>
      <Seo path="/subscription-policy" />

      <P>
        هذي السياسة توضّح لك كيف يشتغل اشتراكك في {LEGAL.brandAr}: متى تدفع، كيف يتجدد، وكيف تلغيه. هي جزء من{' '}
        <a href="/terms">الشروط والأحكام</a>، وإتمام الدفع يعني موافقتك عليها وعلى الشروط و
        <a href="/privacy">سياسة الخصوصية</a>.
      </P>

      <H2>باختصار</H2>
      <Ul>
        <li><strong>المبالغ المدفوعة غير قابلة للاسترداد.</strong></li>
        <li>
          <strong>الاشتراك الشهري يتجدد تلقائياً كل شهر بنفس المبلغ</strong>، على بطاقتك المحفوظة بأمان لدى بوابة الدفع
          مُيسر (Moyasar).
        </li>
        <li>
          تقدر <strong>تلغي التجديد بأي وقت</strong> من صفحة «الاشتراك والدفع» في حسابك، أو برسالة واتساب أو بريد، ويستمر
          وصولك لين نهاية الفترة المدفوعة.
        </li>
      </Ul>

      <H2>1. طبيعة الاشتراك</H2>
      <Ul>
        <li>الاشتراك <strong>شهري</strong>، ويُدفع <strong>مقدماً</strong> بالريال السعودي.</li>
        <li>يبدأ شهر الاشتراك من تاريخ الدفع، أو من تاريخ البداية اللي نتفق عليه معك.</li>
        <li>
          بعض الباقات تُدفع <strong>دفعة وحدة لمدة محددة</strong> (مثلاً 3 شهور)، وتوضّح صفحة الدفع ذلك. الدفعة الوحدة ما
          تتجدد تلقائياً، إلا إذا ذكرت صفحة الدفع إن الاشتراك يتجدد بعدها شهرياً.
        </li>
        <li>الأسعار المعلنة في الموقع هي المبلغ اللي تدفعه، بدون رسوم مخفية.</li>
      </Ul>

      <H2>2. التجديد التلقائي وحفظ البطاقة</H2>
      <P>
        <strong>الاشتراك الشهري يتجدد تلقائياً كل شهر بنفس المبلغ</strong>، في تاريخ التجديد، لين تلغي التجديد.
      </P>
      <P>
        لما تدفع اشتراكاً شهرياً بالبطاقة، تُحفظ بطاقتك لدى بوابة الدفع مُيسر (Moyasar) للتجديد الشهري، وإتمام الدفع يعني
        موافقتك على ذلك. البطاقة تُحفظ بشكل آمن بتقنية الترميز (Tokenization)؛ نحن ما نشوف ولا نخزّن بيانات بطاقتك
        الكاملة، ونحتفظ فقط برمز الدفع وآخر 4 أرقام من البطاقة لإتمام التجديد وإصدار الإيصالات.
      </P>
      <P>الدفع بالتحويل البنكي، والدفعة الوحدة اللي ما يتبعها تجديد شهري، ما تُحفظ فيها بطاقة ولا تتجدد تلقائياً.</P>

      <H2>3. إذا تعذّر الدفع</H2>
      <P>
        إذا فشلت عملية التجديد (مثلاً رصيد غير كافٍ أو بطاقة منتهية)، نعيد المحاولة تلقائياً بعد يوم، ثم بعد 3 أيام، ثم
        بعد 5 أيام، ونبلغك في كل مرة عشان تحدّث بطاقتك. إذا فشلت كل المحاولات يُعلَّق الحساب مؤقتاً لين يكتمل الدفع؛
        ما يضيع شيء من بياناتك أو تقدّمك، ويرجع وصولك أول ما تنجح عملية الدفع.
      </P>

      <H2>4. الإلغاء</H2>
      <Ul>
        <li>
          تقدر تلغي التجديد <strong>بأي وقت</strong> من حسابك في منصة طلاقة على الويب: صفحة{' '}
          <a href="https://app.fluentia.academy/student/billing">«الاشتراك والدفع»</a> ثم زر «إلغاء التجديد
          التلقائي». أو برسالة على{' '}
          <a href={LEGAL.waLink} target="_blank" rel="noopener noreferrer">واتساب</a> أو{' '}
          <a href={`mailto:${LEGAL.email}`}>البريد الإلكتروني</a>، ونلغيه لك.
        </li>
        <li>الإلغاء يوقف التجديد القادم، ويستمر وصولك لين نهاية الفترة اللي دفعتها. وتقدر ترجّع التجديد قبل نهايتها.</li>
        <li>الإلغاء ما يرجّع مبلغ الفترة المدفوعة.</li>
        <li>ما فيه رسوم إلغاء، ولا التزام طويل المدة.</li>
      </Ul>

      <H2>5. الاسترداد</H2>
      <P>
        <strong>المبالغ المدفوعة غير قابلة للاسترداد.</strong> يشمل هذا الاشتراك الشهري والتجديد التلقائي والدفعة الوحدة
        واللقاء المبدئي المدفوع، سواء دفعت بالبطاقة أو بالتحويل البنكي.
      </P>
      <P>ويُستثنى من ذلك فقط:</P>
      <Ul>
        <li><strong>الخصم المكرر أو الخاطئ:</strong> أي مبلغ خُصم مرتين أو بسبب خطأ تقني يُعاد كاملاً إلى وسيلة الدفع نفسها.</li>
        <li>
          <strong>الإنهاء الإداري:</strong> إذا أنهت الأكاديمية اشتراكك إدارياً (كما في المادة «إنهاء الخدمة» في{' '}
          <a href="/terms">الشروط والأحكام</a>)، يُعاد لك المبلغ النسبي عن الفترة غير المستخدمة.
        </li>
      </Ul>
      <P>
        في هذي الحالتين يُعاد المبلغ إلى وسيلة الدفع الأصلية نفسها. مدة وصوله تعتمد على البنك المصدر للبطاقة، وغالباً خلال
        مدة تصل إلى 14 يوم عمل من اعتماد الاسترداد.
      </P>

      <H2>6. تغيير الباقة</H2>
      <P>الترقية أو التخفيض بين الباقات يسري من تاريخ التجديد القادم، ولا يتغير السعر في منتصف الشهر.</P>

      <H2>7. تغيير الأسعار</H2>
      <P>
        أي تغيير في سعر باقتك نبلغك فيه قبل تاريخ تجديدك القادم، ولك الحق تلغي التجديد قبل ما يطبّق السعر الجديد.
      </P>

      <H2>8. وسائل الدفع</H2>
      <P>
        نقبل الدفع بـ <strong>مدى</strong> و<strong>Visa</strong> و<strong>Mastercard</strong> و<strong>Apple Pay</strong>،
        عبر بوابة الدفع {LEGAL.processorAr}. وفي بعض صفحات الدفع يتوفر التحويل البنكي خياراً ثانياً بنفس المبلغ.
      </P>

      <H2>9. التواصل</H2>
      <P>
        لأي سؤال عن اشتراكك أو الدفع:{' '}
        <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
        {' · '}
        <a href={LEGAL.waLink} target="_blank" rel="noopener noreferrer">
          واتساب <span dir="ltr">{LEGAL.whatsapp}</span>
        </a>
        . وإذا عندك شكوى أو اقتراح، شوف <a href="/complaints">سياسة الشكاوى والمقترحات</a>.
      </P>

      <H2>10. بيانات المنشأة</H2>
      <LegalIdentity />

      <EnglishVersion title="Subscription, Cancellation & Refund Policy — Fluentia Academy">
        <p><strong>Last updated:</strong> <time dateTime={updated.iso}>{updated.en}</time></p>
        <p>
          This policy explains how your Fluentia Academy subscription works: when you pay, how it renews and how to cancel.
          It forms part of our <a href="/terms">Terms &amp; Conditions</a>; completing a payment means you
          agree to it, to the Terms and to the <a href="/privacy">Privacy Policy</a>.
        </p>
        <p><strong>In short:</strong> payments are non-refundable. Monthly subscriptions renew automatically every month
          for the same amount, on your card saved securely with Moyasar. You can cancel renewal at any time from the
          «Subscription &amp; payment» page in your account, or by WhatsApp or email; access continues until the end of
          the paid period.</p>
        <p><strong>1. The subscription.</strong> Subscriptions are monthly and paid in advance in Saudi Riyals (SAR). The
          subscription month starts on the payment date, or on the start date we agree with you. Some packages are paid
          once for a fixed period (for example 3 months), as the payment page states; a one-time payment does not renew
          unless the payment page says the subscription renews monthly afterwards. Prices shown on the site are what you
          pay, with no hidden fees.</p>
        <p><strong>2. Automatic renewal and card saving.</strong> Monthly subscriptions renew automatically every month
          for the same amount on the renewal date, until you cancel. When you pay a monthly subscription by card, the
          card is saved with our payment gateway, Moyasar, for the monthly renewal; completing the payment means you agree
          to this. Cards are stored using tokenization; we never see or store your full card details — we keep only a
          payment token and the last 4 digits for renewals and receipts. Bank transfers, and one-time payments that are
          not followed by a monthly renewal, save no card and do not renew.</p>
        <p><strong>3. Failed payments.</strong> If a renewal charge fails, we retry automatically after 1 day, then 3 days,
          then 5 days, and notify you each time so you can update your card. If every retry fails, the account is paused
          until payment is completed; nothing is lost, and access returns as soon as the payment succeeds.</p>
        <p><strong>4. Cancellation.</strong> You can cancel renewal at any time from your account on the Fluentia web
          platform (app.fluentia.academy → «Subscription &amp; payment» → «Cancel auto-renewal»), or by WhatsApp or email.
          Cancelling stops the next renewal; your access continues until the end of the period you have already paid for,
          and you can turn renewal back on before then. Cancelling does not refund the paid period. There are no
          cancellation fees and no long-term commitment.</p>
        <p><strong>5. Refunds.</strong> Payments are non-refundable. This covers monthly subscriptions, automatic
          renewals, one-time payments and the paid intro meeting, whether paid by card or bank transfer. The only
          exceptions: (a) a duplicate charge, or a charge caused by a technical error, is refunded in full to the same
          payment method; (b) if the academy ends a subscription administratively (see “Termination” in the Terms), the
          unused portion is refunded pro rata. Such refunds go back to the original payment method; timing depends on the
          card-issuing bank, typically up to 14 business days after the refund is approved.</p>
        <p><strong>6. Changing package.</strong> Upgrades and downgrades take effect from the next renewal date.</p>
        <p><strong>7. Price changes.</strong> Any change to your package price is announced to you before your next
          renewal, and you may cancel before it applies.</p>
        <p><strong>8. Payment methods.</strong> mada, Visa, Mastercard and Apple Pay, processed by {LEGAL.processorEn}. Some
          payment pages also offer a bank transfer for the same amount.</p>
        <p><strong>9. Contact.</strong>{' '}
          <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> · WhatsApp {LEGAL.whatsapp} · complaints and
          suggestions: <a href="/complaints">/complaints</a>.</p>
        <LegalIdentity en />
      </EnglishVersion>
    </LegalPage>
  );
}

import React from 'react';
import Seo from '../components/Seo';
import LegalLayout from './_shared/LegalLayout';
import { H1, H2, P, Ul, LINK, Dates, EnglishVersion, LegalIdentity } from './_shared/legalText';
import { LEGAL, LEGAL_DATES } from '../content/legal';

/**
 * /subscription-policy — سياسة الاشتراك والإلغاء والاسترداد.
 * Required for Moyasar activation (monthly auto-renewing card subscriptions)
 * and the Ministry of Commerce returns/refund criterion. Keep the refund
 * sentence in §5 verbatim, and keep §5's administrative refund in step with
 * /terms «إنهاء الخدمة».
 */
export default function SubscriptionPolicy() {
  const updated = LEGAL_DATES.subscriptionUpdated;
  return (
    <LegalLayout>
      <Seo path="/subscription-policy" />

      <H1>سياسة الاشتراك والإلغاء والاسترداد</H1>
      <Dates updated={updated} />

      <P>
        هذي السياسة توضّح لك كيف يشتغل اشتراكك في {LEGAL.brandAr}: متى تدفع، كيف يتجدد، كيف تلغيه، ومتى يحق لك
        استرداد المبلغ. هي جزء من <a href="/terms" style={LINK}>الشروط والأحكام</a>.
      </P>

      <H2>1. طبيعة الاشتراك</H2>
      <Ul>
        <li>الاشتراك <strong>شهري</strong>، ويُدفع <strong>مقدماً</strong> بالريال السعودي.</li>
        <li>يبدأ شهر الاشتراك من تاريخ الدفع، أو من تاريخ البداية اللي نتفق عليه معك.</li>
        <li>الأسعار المعلنة في الموقع هي المبلغ اللي تدفعه، بدون رسوم مخفية.</li>
      </Ul>

      <H2>2. التجديد التلقائي</H2>
      <P>
        يتجدد اشتراكك تلقائياً كل شهر في تاريخ التجديد، على البطاقة اللي حفظتها عند أول دفعة وبموافقتك.
        بطاقتك تُحفظ بشكل آمن لدى بوابة الدفع مُيسر (Moyasar) بتقنية الترميز (Tokenization)؛ نحن ما نشوف
        ولا نخزّن بيانات بطاقتك الكاملة، ونحتفظ فقط برمز الدفع وآخر 4 أرقام من البطاقة لإتمام التجديد وإصدار الإيصالات.
      </P>

      <H2>3. إذا تعذّر الدفع</H2>
      <P>
        إذا فشلت عملية التجديد (مثلاً رصيد غير كافٍ أو بطاقة منتهية)، نعيد المحاولة تلقائياً بعد يوم، ثم بعد 3 أيام، ثم
        بعد 5 أيام، ونبلغك في كل مرة عشان تحدّث بطاقتك. إذا فشلت كل المحاولات يُعلَّق الحساب مؤقتاً لين يكتمل الدفع؛
        ما يضيع شيء من بياناتك أو تقدّمك، ويرجع وصولك أول ما تنجح عملية الدفع.
      </P>

      <H2>4. الإلغاء</H2>
      <Ul>
        <li>
          تقدر تلغي التجديد <strong>بأي وقت</strong> من حسابك في منصة طلاقة على الويب (app.fluentia.academy)، أو برسالة
          على{' '}
          <a href={LEGAL.waLink} target="_blank" rel="noopener noreferrer" style={LINK}>واتساب</a> أو{' '}
          <a href={`mailto:${LEGAL.email}`} style={LINK}>البريد الإلكتروني</a>.
        </li>
        <li>الإلغاء يوقف التجديد القادم، ويستمر وصولك لين نهاية الشهر اللي دفعته.</li>
        <li>ما فيه رسوم إلغاء، ولا التزام طويل المدة.</li>
      </Ul>

      <H2>5. الاسترداد</H2>
      <P>
        <strong>المبالغ المدفوعة عن شهر بدأ غير قابلة للاسترداد.</strong>
      </P>
      <P>ويُستثنى من ذلك:</P>
      <Ul>
        <li><strong>الخصم المكرر أو الخاطئ:</strong> أي مبلغ خُصم مرتين أو بسبب خطأ تقني يُعاد كاملاً إلى وسيلة الدفع نفسها.</li>
        <li>
          <strong>الإنهاء الإداري:</strong> إذا أنهت الأكاديمية اشتراكك إدارياً (كما في المادة «إنهاء الخدمة» في{' '}
          <a href="/terms" style={LINK}>الشروط والأحكام</a>)، يُعاد لك المبلغ النسبي عن الفترة غير المستخدمة.
        </li>
      </Ul>
      <P>
        يُعاد المبلغ إلى وسيلة الدفع الأصلية نفسها. مدة وصوله تعتمد على البنك المصدر للبطاقة، وغالباً خلال مدة تصل إلى 14
        يوم عمل من اعتماد الاسترداد.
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
        عبر بوابة الدفع {LEGAL.processorAr}.
      </P>

      <H2>9. التواصل</H2>
      <P>
        لأي سؤال عن اشتراكك أو الدفع:{' '}
        <a href={`mailto:${LEGAL.email}`} style={LINK}>{LEGAL.email}</a>
        {' · '}
        <a href={LEGAL.waLink} target="_blank" rel="noopener noreferrer" style={LINK}>
          واتساب <span dir="ltr">{LEGAL.whatsapp}</span>
        </a>
        . وإذا عندك شكوى أو اقتراح، شوف <a href="/complaints" style={LINK}>سياسة الشكاوى والمقترحات</a>.
      </P>

      <H2>10. بيانات المنشأة</H2>
      <LegalIdentity />

      <EnglishVersion title="Subscription, Cancellation & Refund Policy — Fluentia Academy">
        <p><strong>Last updated:</strong> <time dateTime={updated.iso}>{updated.en}</time></p>
        <p>
          This policy explains how your Fluentia Academy subscription works: when you pay, how it renews, how to cancel
          and when you are entitled to a refund. It forms part of our <a href="/terms" style={LINK}>Terms &amp; Conditions</a>.
        </p>
        <p><strong>1. The subscription.</strong> Subscriptions are monthly and paid in advance in Saudi Riyals (SAR). The
          subscription month starts on the payment date, or on the start date we agree with you. Prices shown on the site
          are what you pay, with no hidden fees.</p>
        <p><strong>2. Automatic renewal.</strong> Your subscription renews automatically every month on the renewal date,
          charged to the card you saved at your first payment, with your consent. Cards
          are stored securely by our payment gateway, Moyasar, using tokenization; we never see or store your full card
          details — we keep only a payment token and the last 4 digits for renewals and receipts.</p>
        <p><strong>3. Failed payments.</strong> If a renewal charge fails, we retry automatically after 1 day, then 3 days,
          then 5 days, and notify you each time so you can update your card. If every retry fails, the account is paused
          until payment is completed; nothing is lost, and access returns as soon as the payment succeeds.</p>
        <p><strong>4. Cancellation.</strong> You can cancel renewal at any time from your account on the Fluentia web
          platform (app.fluentia.academy), or by WhatsApp or email. Cancelling stops the next renewal; your access
          continues until the end of the month you have already paid for. There are no cancellation fees and no long-term
          commitment.</p>
        <p><strong>5. Refunds.</strong> Amounts paid for a month that has already started are non-refundable. Exceptions:
          (a) a duplicate charge, or a charge caused by a technical error, is refunded in full to the same payment method;
          (b) if the academy ends a subscription administratively (see “Termination” in the Terms), the unused portion is
          refunded pro rata. Refunds go back to the original payment method; timing depends on the card-issuing bank,
          typically up to 14 business days after the refund is approved.</p>
        <p><strong>6. Changing package.</strong> Upgrades and downgrades take effect from the next renewal date.</p>
        <p><strong>7. Price changes.</strong> Any change to your package price is announced to you before your next
          renewal, and you may cancel before it applies.</p>
        <p><strong>8. Payment methods.</strong> mada, Visa, Mastercard and Apple Pay, processed by {LEGAL.processorEn}.</p>
        <p><strong>9. Contact.</strong>{' '}
          <a href={`mailto:${LEGAL.email}`} style={LINK}>{LEGAL.email}</a> · WhatsApp {LEGAL.whatsapp} · complaints and
          suggestions: <a href="/complaints" style={LINK}>/complaints</a>.</p>
        <LegalIdentity en />
      </EnglishVersion>
    </LegalLayout>
  );
}

import React from 'react';
import Seo from "../components/Seo";
// inner-light P1: /privacy is the React proof page of the light system (docs/inner-light/COMPONENTS.md).
// Same text, headings, ids and links as before; only the frame and the styling changed.
import { LegalPage, Dates, LegalIdentity, EnglishVersion } from '../inner-light/legal';
import { LEGAL, LEGAL_DATES } from '../content/legal';

const H2 = (props) => <h2 {...props} />;
const P = (props) => <p {...props} />;
const Ul = (props) => <ul {...props} />;

export default function PrivacyPolicy() {
  const effective = LEGAL_DATES.privacyEffective;
  const updated = LEGAL_DATES.privacyUpdated;
  return (
    <LegalPage path="/privacy" chunk="PrivacyPolicy" title="سياسة الخصوصية" dates={<Dates effective={effective} updated={updated} />}>
      <Seo path="/privacy" />

      <P>
        المسؤول عن بياناتك: {LEGAL.nameAr} ({LEGAL.brandAr})، {LEGAL.crLabelAr} <span dir="ltr">{LEGAL.cr}</span>،{' '}
        {LEGAL.addressAr}. بيانات المنشأة كاملة في{' '}
        <a href="#legal-identity">آخر الصفحة</a>.
      </P>

      <H2>1. مقدمة</H2>
      <P>
        نحن في أكاديمية طلاقة ("الأكاديمية"، "نحن") نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية.
        توضّح هذه السياسة أنواع البيانات التي نجمعها، وكيف نستخدمها، ومع من نشاركها، وحقوقك
        المتعلقة بها. باستخدامك لموقعنا أو خدماتنا فإنك توافق على ممارساتنا الموضحة هنا.
      </P>

      <H2>2. البيانات التي نجمعها</H2>
      <Ul>
        <li>
          <strong>معلومات الاتصال:</strong> الاسم، البريد الإلكتروني، رقم الجوال، قناة التواصل المفضلة.
        </li>
        <li>
          <strong>معلومات الطالب:</strong> مستواك اللغوي، أهدافك، ملاحظات الأداء، سجل الحضور، نتائج الاختبارات.
        </li>
        <li>
          <strong>بيانات استخدام الموقع:</strong> IP، نوع المتصفح، الصفحات التي زرتها، ما ضغطت عليه فيها، ومصدر الإحالة، عبر Google Analytics 4 و PostHog و TikTok Pixel و OpenAI Ads، وفقط بعد موافقتك في شريط الموافقة. قبل موافقتك، أو إذا اخترت «الضروري فقط»، لا نحمّل أي أداة تحليل أو إعلان ولا يصلها شيء عن زيارتك. ولا نرسل لهذه الأدوات ما تكتبه في النماذج ولا الروابط الخاصة بك.
        </li>
        <li>
          <strong>تسجيلات صوتية:</strong> عند إرسالك تسجيلات تدريب داخل منصة LMS فقط، وبإذنك الصريح. لا نسجّل كلاساتك الحية إلا بإخطار مسبق.
        </li>
        <li>
          <strong>بيانات الدفع:</strong> تُدخل بيانات بطاقتك في نموذج الدفع الخاص ببوابة {LEGAL.processorAr}، ولا
          تمر على خوادمنا ولا نخزّنها. نحتفظ فقط برمز الدفع (Token) الذي تصدره مُيسر وآخر 4 أرقام من البطاقة، لتجديد
          الاشتراك وإصدار الإيصالات، مع سجل المبالغ وتواريخها.
        </li>
      </Ul>

      <H2>3. كيف نستخدم البيانات</H2>
      <Ul>
        <li>تقديم الخدمة التعليمية وتخصيص تجربتك التعليمية.</li>
        <li>التواصل معك عبر الاتصال الهاتفي، البريد الإلكتروني، ومنصة طلاقة وتطبيقها بخصوص حصصك ومستواك.</li>
        <li>تحسين المناهج والتجربة بناءً على تحليل الأداء المجمّع.</li>
        <li>الإعلانات المستهدفة (بموافقتك) عبر منصات Google Ads و TikTok Ads و OpenAI Ads (إعلانات ChatGPT).</li>
        <li>الوفاء بالالتزامات القانونية والتنظيمية.</li>
      </Ul>

      <H2>4. مشاركة البيانات</H2>
      <P>
        نشارك بياناتك مع مزوّدي خدمات موثوقين فقط، وبالحد الأدنى اللازم لتشغيل الخدمة:
      </P>
      <Ul>
        <li>
          <strong>مُيسر (Moyasar)</strong>: بوابة الدفع المرخّصة من البنك المركزي السعودي، لمعالجة الدفعات والتجديد
          الشهري وحفظ البطاقة بالترميز. تستلم بيانات البطاقة مباشرةً منك، ونستلم منها رمز الدفع وآخر 4 أرقام ونتيجة
          العملية فقط.
        </li>
        <li>
          <strong>Google Workspace</strong>: البريد الإلكتروني وتقويم الحصص.
        </li>
        <li>
          <strong>Supabase</strong>: قاعدة بيانات الطلاب والمنصة التعليمية.
        </li>
        <li>
          <strong>Cloudflare</strong>: استضافة الموقع والمنصّة.
        </li>
        <li>
          <strong>ElevenLabs</strong>: توليد الصوت لتدريب النطق داخل LMS.
        </li>
        <li>
          <strong>OpenAI و ElevenLabs و fal.ai و Cloudflare Workers AI</strong>: تحويل تسجيلاتك الصوتية داخل LMS إلى نص لإعطائك ملاحظات.
        </li>
        <li>
          <strong>Anthropic Claude API</strong>: المساعد التعليمي وتقييم كتابتك وكلامك داخل LMS، و«مستشار طلاقة» (محادثة القبول في الموقع): نص رسائلك فيها يُعالَج لتوليد الرد.
        </li>
        <li>
          <strong>Resend</strong>: إرسال البريد الإلكتروني المعاملاتي.
        </li>
        <li>
          <strong>Google Analytics 4</strong>: إحصاءات زيارات الموقع، بموافقتك على الكوكيز التحليلية فقط.
        </li>
        <li>
          <strong>PostHog</strong> (خوادم في الاتحاد الأوروبي)، فهم استخدام الموقع: الصفحات والأزرار، وخرائط النقر والتمرير، وتسجيل تفاعلي للجلسة مع إخفاء كل حقول الإدخال، بموافقتك على الكوكيز التحليلية فقط. لا نسجّل صفحات الدفع ولا نماذج التقديم.
        </li>
        <li>
          <strong>Google Ads و TikTok Ads</strong>: قياس أداء الإعلانات، بموافقتك على الكوكيز التسويقية فقط. عند إرسالك نموذج تواصل بعد هذه الموافقة، تُرسَل نسخة مُشفَّرة تشفيراً أحادياً (SHA-256) من رقمك وبريدك إلى TikTok لمطابقة الإعلان الذي أوصلك إلينا، ولا يمكن استرجاع الرقم منها.
        </li>
        <li>
          <strong>OpenAI Ads (إعلانات ChatGPT)</strong>: قياس أداء إعلاناتنا في ChatGPT، بموافقتك على الكوكيز التسويقية فقط.
        </li>
      </Ul>
      <P>
        لا نبيع بياناتك لأي طرف ثالث لأغراض تسويقية. لا ننقل بياناتك خارج المملكة العربية السعودية
        إلا للمزوّدين المذكورين أعلاه، وبضمانات حماية مناسبة.
      </P>

      <H2>5. حقوقك</H2>
      <P>وفقاً لنظام حماية البيانات الشخصية السعودي (PDPL)، لديك الحق في:</P>
      <Ul>
        <li>
          <strong>الوصول</strong> إلى بياناتك الشخصية التي نحتفظ بها.
        </li>
        <li>
          <strong>تصحيح</strong> أي بيانات غير دقيقة أو غير مكتملة.
        </li>
        <li>
          <strong>حذف</strong> بياناتك (مع استثناءات قانونية محدودة).
        </li>
        <li>
          <strong>الاعتراض</strong> على معالجة معيّنة لبياناتك.
        </li>
        <li>
          <strong>سحب موافقتك</strong> على الكوكيز والإعلانات المستهدفة في أي وقت.
        </li>
        <li>
          <strong>نقل بياناتك</strong> إلى مزوّد آخر بصيغة منظمة.
        </li>
      </Ul>
      <P>
        لممارسة أيٍّ من هذه الحقوق، راسلنا على{' '}
        <a href={`mailto:${LEGAL.email}`}>
          {LEGAL.email}
        </a>{' '}
        وسنرد خلال 30 يوماً.
      </P>

      <H2 id="cookies">6. ملفات تعريف الارتباط (Cookies)</H2>
      <P>نستخدم ثلاث فئات من الكوكيز:</P>
      <Ul>
        <li>
          <strong>ضرورية:</strong> لتشغيل الموقع وحفظ جلستك واختيارك في شريط الموافقة، ورمز الشريك إذا وصلتنا عن طريق رابط شريك، وطلب التسجيل أو الدعوة إذا فتحت بوابة التسجيل من رابط خاص بك. لا يمكن تعطيلها.
        </li>
        <li>
          <strong>تحليلية:</strong> Google Analytics 4 و PostHog لفهم كيف يستخدم الزوار الموقع، مع معرّف عشوائي لا يدل عليك والمصدر الذي أوصلك إلينا، ويبقيان في متصفحك 90 يومًا من آخر زيارة. ونحفظ في قاعدة بياناتنا نسخة من الصفحات والأزرار بهذا المعرّف، بلا اسمك ولا رقمك ولا عنوان IP، ونحذفها بعد 30 يومًا وتبقى المجاميع فقط. وإذا أرسلت لنا نموذجًا نحفظ معه هذا المعرّف والمصدر الذي أوصلك. اختيارية.
        </li>
        <li>
          <strong>تسويقية:</strong> TikTok Pixel و Google Ads و OpenAI Ads لقياس أداء الإعلانات. اختيارية.
        </li>
      </Ul>
      <P>
        يمكنك التحكم في تفضيلاتك عبر شريط الموافقة الذي يظهر عند أول زيارة، وتغيير اختيارك في أي وقت من رابط «إعدادات
        الخصوصية» أسفل صفحات الموقع أو من هنا. واختيارك واحد في الموقع وصفحات التطبيق العامة وبوابة التسجيل. إذا سحبت موافقتك تتوقف الأدوات فورًا ونحذف ما حفظته في متصفحك:{' '}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event('fluentia-open-cookie-settings'))}
          className="il-btn il-btn--secondary il-btn--sm"
          style={{ marginBlockStart: '0.25rem' }}
        >
          إعدادات ملفات تعريف الارتباط
        </button>
      </P>

      <H2>7. أمن البيانات</H2>
      <P>
        نحمي بياناتك بتشفير TLS 1.3 أثناء النقل وتشفير AES-256 في التخزين. الوصول إلى بيانات الطلاب
        مقصور على المدربين والإدارة، ويُسجَّل ويُراجَع دورياً.
      </P>

      <H2>8. الاحتفاظ بالبيانات</H2>
      <P>
        نحتفظ ببيانات الطالب طوال فترة اشتراكه النشط، ومدة إضافية قدرها سنتان بعد انتهاء الاشتراك
        (لأغراض قانونية ومحاسبية)، ثم تُحذف أو تُجعل مجهّلة الهوية.
      </P>

      <H2>9. الأطفال ومن هم دون 18 عاماً</H2>
      <P>
        من عمره أقل من 12 عاماً يسجّله وليّ أمره. ومن عمره من 12 إلى 17 عاماً يسجّل بنفسه بموافقة وليّ أمره: يؤكد
        الموافقة عند التسجيل ونحفظ وقت تأكيدها، ولا نطلب منه اسم وليّ الأمر ولا رقمه. ومن عمره 18 عاماً فأكثر يسجّل
        بنفسه. إذا علمنا أنّنا جمعنا بيانات دون الموافقة المطلوبة، سنحذفها فوراً.
      </P>

      <H2>10. التحديثات</H2>
      <P>
        قد نحدّث هذه السياسة من حينٍ لآخر. التغييرات الجوهرية ستُعلَم بها عبر البريد الإلكتروني أو
        إشعار بارز في الموقع قبل 14 يوماً من السريان.
      </P>

      <H2>11. التواصل</H2>
      <P>
        لأي استفسار حول الخصوصية أو بياناتك، راسلنا:{' '}
        <a href={`mailto:${LEGAL.email}`}>
          {LEGAL.email}
        </a>
      </P>

      <H2>12. القانون الحاكم</H2>
      <P>
        تخضع هذه السياسة لأنظمة المملكة العربية السعودية، وتحديداً نظام حماية البيانات الشخصية
        الصادر بالمرسوم الملكي رقم م/19 بتاريخ 1443/2/9هـ.
      </P>


      <H2 id="apps">13. تطبيقات طلاقة (ماك، آيفون، آيباد) والمنصّة</H2>
      <P>
        التطبيقات الأصلية للأكاديمية وتطبيق الويب (app.fluentia.academy) تعمل على الحساب نفسه والبيانات نفسها الموضّحة
        أعلاه. لتشغيلها بثبات وتحسينها، تجمع التطبيقات والمنصّة أيضًا:
      </P>
      <Ul>
        <li>
          <strong>تقارير الأعطال والأخطاء</strong> عبر Sentry (خوادم في الاتحاد الأوروبي): نوع الجهاز، إصدار النظام،
          إصدار التطبيق، الشاشة المفتوحة، وتفاصيل العطل التقنية، مع معرّف حسابك ودورك (طالب/مدرّب). لا تتضمن اسمك ولا بريدك
          ولا ما تكتبه.
        </li>
        <li>
          <strong>إحصاءات الاستخدام</strong> عبر PostHog (خوادم في الاتحاد الأوروبي): الشاشات التي تفتحها، الإجراءات
          الرئيسية (مثل تأكيد حصة أو إرسال واجب)، ومدة الجلسة، مرتبطة بمعرّف حسابك ودورك. على تطبيق الويب قد تُسجَّل
          الجلسة كتسجيل تفاعلي مع إخفاء كل حقول الإدخال؛ لا تسجيل جلسات في تطبيقات ماك وآيفون وآيباد.
        </li>
        <li>
          <strong>الإشعارات:</strong> عند تفعيلها، يُخزَّن رمز الجهاز لإرسال تنبيهات الحصص والرسائل. يمكنك إيقافها من
          إعدادات الجهاز في أي وقت.
        </li>
        <li>
          <strong>الرسائل:</strong> الرسائل التي تتبادلها مع مدرّبك أو فريق الأكاديمية داخل التطبيق والمنصّة (نصًا أو صوتًا
          أو صورًا) تُحفظ في قاعدة بيانات المنصّة، ولا يراها إلا أطراف المحادثة وفريق الأكاديمية المسؤول عن متابعتك. لا
          توجد محادثات عامة ولا بحث عن مستخدمين آخرين.
        </li>
        <li>
          <strong>«مشاهد»:</strong> المقاطع تُعرض داخل التطبيق بمشغّل YouTube الرسمي، فتصل Google عنوان IP ونوع الجهاز والمقطع
          المعروض عند التشغيل، دون ملفات تعريف دائمة ودون ربط بالإعلانات.
        </li>
        <li>
          <strong>الميكروفون:</strong> يُستخدم فقط عند ضغطك على زر التسجيل في تمارين التحدث، ويُحلَّل التسجيل بالذكاء
          الاصطناعي لإعطائك ملاحظات. لا تسجيل في الخلفية.
        </li>
      </Ul>
      <P>لا تحتوي التطبيقات على أي عملية شراء؛ الاشتراك وتجديده يُداران خارجها.</P>

      <H2 id="deletion">14. حذف الحساب من داخل التطبيق</H2>
      <P>
        يمكنك طلب حذف حسابك من إعدادات التطبيق (الحساب ← حذف الحساب) أو بمراسلتنا. عند الطلب يتوقف الدخول فورًا على كل
        الأجهزة، ويُغلق الحساب نهائيًا خلال 30 يومًا: تُحذف بيانات التواصل والتعريف، ويُحتفظ بالسجل التعليمي مجهول
        الهوية وبالمستندات المالية المطلوبة نظامًا (المادة 8). خلال الثلاثين يومًا يمكنك التراجع بمراسلة فريق الدعم.
      </P>

      <H2>15. بيانات المنشأة</H2>
      <LegalIdentity />

      <H2 id="messages">16. رسائل «راسلنا» في الموقع</H2>
      <p>
        إذا راسلتنا من الموقع نحفظ رسائلك والردود عليها، ورقم الجوال أو الإيميل الذي كتبته، واسمك إن أضفته، والصفحة التي
        راسلتنا منها ومصدر زيارتك، ونستخدمها للرد عليك ومتابعة طلبك. يطّلع عليها فريق الأكاديمية فقط، وقد يصلك الرد على
        إيميلك. ويحتفظ متصفحك برمز يعيد لك المحادثة على الجهاز نفسه، ولا تُرسل نصوص الرسائل ولا بيانات التواصل إلى أدوات
        التحليلات أو الإعلانات. لطلب حذف المحادثة راسلنا على{' '}
        <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
      </p>

      {/* English section */}
      <EnglishVersion title="Fluentia Academy Privacy Policy">
          <p>
            <strong>Effective:</strong> {effective.en} · <strong>Last updated:</strong> {updated.en}
          </p>
          <p>
            Data controller: {LEGAL.nameEn} ({LEGAL.nameAr}), trading as {LEGAL.brandEn}, CR / Unified National No.{' '}
            {LEGAL.cr}, {LEGAL.addressEn}.
          </p>
          <p>
            Fluentia Academy ("we", "us") respects your privacy. This policy explains what personal
            data we collect, how we use it, and your rights.
          </p>
          <p>
            <strong>Data we collect:</strong> name, email, phone, language level and goals,
            performance notes, voice recordings (LMS only, with consent), site analytics (IP, browser, the pages
            you visit, what you press on them and how you reached us, through Google Analytics 4, PostHog, TikTok Pixel and
            OpenAI Ads, only after you accept them in the consent banner; before that, or if you refuse, none of these tools
            is loaded and nothing about your visit reaches them). What you type in forms and your private links are never sent
            to them. <strong>Payments:</strong> you enter your card details on the payment form
            of {LEGAL.processorEn}; they never pass through or stay on our servers. We keep only the payment token
            Moyasar issues and the card's last 4 digits (for renewals and receipts), plus the amounts and dates paid.
          </p>
          <p>
            <strong>How we use it:</strong> to deliver lessons, communicate with you, improve our
            curriculum, and (with your consent) run targeted ads.
          </p>
          <p>
            <strong>We share data with:</strong> Moyasar (SAMA-licensed payment gateway: payments, monthly renewals
            and tokenized card storage), Google Workspace, Supabase, Cloudflare, ElevenLabs,
            OpenAI, ElevenLabs, fal.ai and Cloudflare Workers AI (turning your LMS voice recordings into text for feedback),
            Anthropic (the LMS assistant, feedback on your writing and speaking, and the «مستشار طلاقة» admissions chat on this site), Resend,
            Google Analytics 4 (site statistics, with analytics consent only), PostHog (EU servers; pages and buttons used,
            click and scroll maps, and an interactive session replay with every input field hidden, with analytics consent only;
            payment pages and application forms are not recorded), Google Ads, TikTok Ads (with marketing consent only; a one-way SHA-256 hash of the phone
            and email you submit is used to match the ad that brought you), OpenAI Ads (ChatGPT ad
            measurement, with marketing consent only). We do not sell your data.
          </p>
          <p>
            <strong>Your rights (aligned with Saudi PDPL):</strong> access, correct, delete, object,
            withdraw consent, data portability. Email{' '}
            <a href={`mailto:${LEGAL.email}`}>
              {LEGAL.email}
            </a>{' '}
            to exercise any right.
          </p>
          <p>
            <strong>Cookies:</strong> essential (always on: your session, your consent choice and a partner code if a
            partner link brought you, and your application or invitation if you opened the registration portal from your own link), analytics (optional: Google Analytics 4 and PostHog, with a random id that does not
            identify you and the source that brought you, kept in your browser for 90 days after your last visit; we also keep our own copy of the pages and buttons
            under that id, without your name, phone or IP address, for 30 days, then totals only; if you send us a form, this id and the source are saved with it), marketing (optional: TikTok
            Pixel, Google Ads, OpenAI Ads). Nothing optional runs until you accept it in the consent banner; change your
            choice (one choice for the site, the app's public pages and the registration portal) any time with «Privacy settings» at the bottom of the site's pages or the «إعدادات ملفات تعريف الارتباط»
            button above. If you withdraw it, the tools stop at once and what they stored in your browser is deleted.
          </p>
          <p>
            <strong>Security:</strong> TLS 1.3 in transit, AES-256 at rest. <strong>Retention:</strong>{' '}
            active subscription + 2 years, then deleted or anonymised. <strong>Children and
            under-18s:</strong> a child under 12 is registered by a guardian. Anyone aged 12 to 17 registers themselves with
            their guardian's consent: they confirm it when registering and we save the time of that confirmation; we do not
            ask for the guardian's name or phone number. Anyone aged 18 or over registers alone. If we learn that we
            collected data without the required consent, we delete it immediately.
          </p>
          <p>
            <strong>Apps (Mac, iPhone, iPad) and the platform:</strong> the native apps and the web app
            (app.fluentia.academy) use the same account and data. To keep them stable and improve them they
            also collect crash and error reports through Sentry (EU servers: device model, OS and app version,
            the open screen, technical crash details, your account id and role, never your name, email or
            typed text) and usage analytics through PostHog (EU servers: screens opened, key actions such as
            confirming a class or submitting homework, session length, tied to your account id and role).
            On the web app a session may be recorded as an interactive replay with every input field masked;
            there is no session recording in the Mac, iPhone or iPad apps. Push notification tokens are stored
            only when you enable notifications. Messages you exchange with your trainer or the academy team inside
            the app and the platform (text, voice or images) are stored in the platform's database and are seen only by
            the people in that conversation and the academy staff who follow your learning; there are no public posts
            and no way to find other users. Film scenes play inside the app in YouTube's official embedded player, so Google receives the IP address,
            device type and the clip being played; no persistent identifiers and nothing linked to advertising. The microphone is used only when you tap record in a speaking
            exercise. The apps sell nothing; subscriptions and renewals are handled outside them.
          </p>
          <p>
            <strong>Account deletion:</strong> request it from the app's Settings (Account → Delete account)
            or by email. Sign-in stops immediately on every device and the account is closed within 30 days:
            contact and identifying data are deleted, the learning record is kept anonymised and financial
            records required by law are retained (section 8). You can cancel the request within the 30 days
            by contacting support.
          </p>
          <p>
            <strong>Messages sent from this site («Message us»):</strong> we store your messages and our replies, the phone
            number or email you give, your name if you add it, the page you wrote from and how you reached the site, so we
            can answer you and follow up. Only the academy team sees them, and a reply may reach you by email. Your browser
            keeps a random key that brings the conversation back on the same device. Message text and contact details are
            never sent to analytics or advertising tools. To have a conversation deleted, email{' '}
            <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
          </p>
          <p>Governing law: Kingdom of Saudi Arabia (PDPL, Royal Decree No. M/19).</p>
          <LegalIdentity en />
      </EnglishVersion>
    </LegalPage>
  );
}

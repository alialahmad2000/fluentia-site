/**
 * /about — «من نحن». Inner-light P6 (2026-12-21): a light editorial page on <LightPage> (the shared
 * header and footer, homepage tokens, flat colours). Every sentence, fact, heading and link of the old
 * page is kept; the intro box and «طلاقة باختصار» became a designed facts section, the rest was re-laid out.
 * Own styles: AboutPage.css (`ab-` classes, scoped under `.ab`).
 */
import { Helmet } from 'react-helmet-async';
import Seo from "../components/Seo";
import { LightPage, Section, Button, Crumbs, Lat } from '../inner-light';
import { registerAttrObj } from '../register/attrs';
import { CONTACT, telHref } from '../lib/contact';
import { PRICES, fmt } from "../content/prices.js";
import { QUOTABLE, QUOTABLE_TITLE } from "../content/quotableFacts.js";
import './AboutPage.css';

/** «د. علي» never breaks across lines. */
const Dr = () => <span className="ab-nb">د. علي</span>;

const FACTS = [
  { v: '2021', l: 'تأسست عام', num: true },
  { v: 'سعوديون', l: 'كل مدربيها ومدرباتها' },
  { v: '7', u: 'طلاب', l: 'حد أقصى في المجموعة، بمستوى واحد', num: true },
  { v: '6', u: 'مستويات', l: 'منصّة تعلّم من ستة مستويات', num: true },
  { v: 'المدينة المنورة', l: 'مقرها' },
  { v: 'كل المملكة', l: 'أكاديمية سعودية أونلاين، نخدم الرياض وكل المملكة' },
  { v: 'بالإنجليزي بس', l: 'جلسات الممارسة مع المرشد الأكاديمي', wide: true },
];

const ID_ROWS = [
  ['الاسم', 'أكاديمية طلاقة — Fluentia Academy'],
  ['الموقع الرسمي', 'fluentia.academy (منصّة الطلاب: app.fluentia.academy)'],
  ['التأسيس', '2021'],
  ['الجهة القانونية', 'معهد الطلاقة والمعرفة (Attalaqah Walmaarifah Institute)، السجل التجاري 7052299927'],
  ['المقر', 'حي المبعوث، المدينة المنورة 42362، المملكة العربية السعودية'],
  ['الدراسة', 'أونلاين بالكامل، حصص مباشرة على Google Meet، بدون فروع أو مراكز حضورية'],
  ['لغة الشرح', 'المدرب يشرح بالعربي وقت الحاجة، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي فقط'],
  ['المدربون', 'سعوديون، رجال ونساء'],
  ['لمن؟', 'الكبار في السعودية والخليج: الموظفون والمهنيون في الرياض وكل المملكة، وطلاب الجامعات'],
];

const PILLARS = [
  ['حصص مباشرة أونلاين', 'كل الحصص مباشرة على Google Meet مع مدرب أو مدربة من السعوديين، وتقدر تدرس من أي مدينة.'],
  ['مجموعات صغيرة بمستوى واحد', 'حد أقصى 7 طلاب في المجموعة، ومستواك يُحدَّد باختبار تحديد المستوى المجاني قبل ما تنضم.'],
  ['حصص فردية لمن يحتاجها', 'باقة تميّز فيها 4 حصص فردية شهرياً، وبرنامجا التدريب الفردي مبنيان على مجالك وهدفك.'],
  ['منصّة طلاقة', '6 مستويات من Pre-A1 إلى C1، و72 وحدة، وتمارين ومساعد ذكاء اصطناعي للنطق والمحادثة خارج الحصة.'],
];

export default function AboutPage() {
  return (
    <LightPage path="/about" chunk="AboutPage" className="ab">
      <Seo path="/about" />
      <Helmet>
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            "name": "من نحن — أكاديمية طلاقة (Fluentia Academy)",
            "url": "https://fluentia.academy/about",
            "inLanguage": "ar-SA",
            "dateModified": "2026-12-17",
            "datePublished": "2026-03-23",
            "author": { "@id": "https://fluentia.academy/#organization" },
            "publisher": { "@id": "https://fluentia.academy/#organization" },
            "about": { "@id": "https://fluentia.academy/#organization" },
            "mainEntity": { "@id": "https://fluentia.academy/#organization" }
          }
        `}</script>
      </Helmet>

      {/* ── hero ── */}
      <Section className="ab-hero" tight>
        <Crumbs items={[{ href: '/', label: 'الرئيسية' }, { label: 'من نحن' }]} />
        <header className="ab-hero-grid">
          <div className="ab-hero-t">
            <p className="il-eyebrow">أكاديمية طلاقة</p>
            <h1 className="il-h1 ab-h1">
              من نحن — أكاديمية طلاقة (<Lat>Fluentia Academy</Lat>)
            </h1>
            <p className="il-updated ab-meta">
              <span>تأسست عام <time dateTime="2021">2021</time></span>
              <span aria-hidden="true">·</span>
              <span>آخر تحديث: <time dateTime="2026-12-17">17 ديسمبر 2026</time></span>
            </p>
          </div>
          <p className="il-lead ab-intro">
            أكاديمية طلاقة (<Lat>Fluentia Academy</Lat>) أكاديمية سعودية أونلاين لتعليم الإنجليزي للموظفين والكبار،
            تأسست عام 2021، وكل مدربيها ومدرباتها سعوديون. الحصص مباشرة على <Lat>Google Meet</Lat>،
            في مجموعات صغيرة لا تتجاوز 7 طلاب بمستوى واحد أو بحصص فردية، ومعها منصّة تعلّم من ستة مستويات،
            ولهذا يسمّينا بعض الطلاب «منصة طلاقة» بسبب منصّة التدريب اللي يمارسون عليها بين الحصص.
            مقرها المدينة المنورة، وموقعها الرسمي <Lat>fluentia.academy</Lat>. أكاديمية سعودية أونلاين، نخدم الرياض
            وكل المملكة. المدرب يشرح لك بالعربي وقت ما تحتاج، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي بس.
          </p>
        </header>
        <dl className="ab-facts" aria-label="طلاقة بالأرقام">
          {FACTS.map((f) => (
            <div key={f.v} className={`ab-fact${f.wide ? ' is-wide' : ''}${f.num ? ' is-num' : ''}`}>
              <dt>{f.l}</dt>
              <dd>{f.v}{f.u ? <small>{f.u}</small> : null}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* ── طلاقة باختصار + identity ── */}
      <Section tone="sunken" className="ab-brief" labelledby="ab-brief-h">
        <div className="ab-split">
          <div className="ab-split-h">
            <h2 className="il-h2" id="ab-brief-h">{QUOTABLE_TITLE}</h2>
          </div>
          <div className="ab-split-b">
            <ul className="ab-list">
              {QUOTABLE.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <div className="ab-tablewrap">
              <table className="ab-table">
                <tbody>
                  {ID_ROWS.map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Section>

      {/* ── story ── */}
      <Section labelledby="ab-start-h">
        <div className="ab-split">
          <div className="ab-split-h">
            <h2 className="il-h2" id="ab-start-h">كيف بدأت أكاديمية طلاقة؟</h2>
          </div>
          <div className="ab-split-b">
            <ol className="ab-timeline">
              <li>
                <time dateTime="2021">2021</time>
                <span>بدأ <Dr /> بتعليم الإنجليزي للناطقين بالعربية باسم «English Class with Ali»، ثم صارت أكاديمية طلاقة.</span>
              </li>
              <li>
                <b>اليوم</b>
                <span>حصص مباشرة في مجموعات صغيرة أو فردية، ومنصّة طلاقة اللي تشتغل من الجوال والكمبيوتر.</span>
              </li>
            </ol>
            <p className="ab-p">
              فكرة الأكاديمية بسيطة: الكبير يتعلّم الإنجليزي لما يتكلّم ويتابعه مدرّب يعرفه، لا لما يتفرّج على
              فيديوهات مسجّلة وحده. لذلك الحصص مباشرة، والمجموعة صغيرة بمستوى واحد، والمتابعة داخل المنصّة،
              وتشتغل من الجوال والكمبيوتر.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="surface" labelledby="ali">
        <div className="ab-split">
          <div className="ab-split-h">
            <h2 className="il-h2" id="ali"><Dr /> والتدريس في الأكاديمية</h2>
          </div>
          <div className="ab-split-b">
            <p className="ab-p">
              <Dr /> يدرّس في أكاديمية طلاقة بنفسه، ويكتب عن تعلّم
              الإنجليزي للموظفين والكبار في <a className="il-link" href="/journal">مجلة طلاقة</a>.
              ويلتقي بالراغبين في التدريب الفردي في{' '}
              <a className="il-link" href="/meeting">لقاء مبدئي</a> قبل أي اشتراك.
            </p>
          </div>
        </div>
      </Section>

      {/* ── how classes run ── */}
      <Section labelledby="ab-how-h">
        <div className="il-sec-head">
          <h2 className="il-h2" id="ab-how-h">كيف تُقدَّم الحصص؟</h2>
        </div>
        <ol className="ab-pillars">
          {PILLARS.map(([t, d], i) => (
            <li key={t} className="ab-pillar">
              <span className="ab-pillar-n" aria-hidden="true">{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── prices + disambiguation ── */}
      <Section tone="sunken" labelledby="ab-prices-h">
        <div className="ab-split">
          <div className="ab-split-h">
            <h2 className="il-h2" id="ab-prices-h">الباقات والأسعار</h2>
          </div>
          <div className="ab-split-b">
            <p className="ab-p">
              الحصص المباشرة من {PRICES.asas} إلى {fmt(PRICES.fardi_intensive)} ريال شهرياً: أساس {PRICES.asas}، وتميّز {fmt(PRICES.tamayuz)}، والتدريب الفردي {fmt(PRICES.fardi)}،
              والتدريب الفردي المكثّف {fmt(PRICES.fardi_intensive)}. الاشتراك شهري
              ويُدفع مقدماً، ويبدأ شهر الاشتراك من تاريخ الدفع أو تاريخ البداية المتفق عليه، وتقدر تلغي التجديد
              بأي وقت. والبداية بالاشتراك من{' '}
              <a className="il-link" href="/prices">صفحة الباقات</a>: تختار باقتك وتدفع مباشرة،
              والمجموعة تبدأ عند اكتمالها، بلا تاريخ بدء ثابت. والتدريب الفردي تقدر تشترك فيه مباشرة، أو تبدأ
              بلقاء مبدئي رسومه 53 ريال تُخصم من أول شهر. التفاصيل
              الكاملة في{' '}
              <a className="il-link" href="/prices">أسعار أكاديمية طلاقة</a>
              ، ومن أين تبدأ في <a className="il-link" href="/guide/how-it-works">كيف تبدأ الدراسة</a>.
              ويمكنك البدء باختبار <a className="il-link" href="/level-test">تحديد المستوى المجاني</a>.
            </p>
          </div>
        </div>
      </Section>

      <Section labelledby="ab-us-h">
        <div className="ab-split">
          <div className="ab-split-h">
            <h2 className="il-h2" id="ab-us-h">هل لأكاديمية طلاقة علاقة بـ <Lat>fluentia.us</Lat>؟</h2>
          </div>
          <div className="ab-split-b">
            <p className="ab-p">
              لا. أكاديمية طلاقة موقعها الرسمي <Lat>fluentia.academy</Lat>، وليست تابعة لأي جهة أخرى تحمل اسماً مشابهاً،
              ومنها <Lat>fluentia.us</Lat> و<Lat>fluentiaacademy.com</Lat> (أكاديمية في نيو دلهي بالهند). وأي معلومة عن الأكاديمية مصدرها هذا الموقع وقنوات التواصل المذكورة هنا.
              وللتحقق قبل الاشتراك اقرأ{' '}
              <a className="il-link" href="/guide/is-fluentia-legit">هل أكاديمية طلاقة موثوقة؟</a>
            </p>
          </div>
        </div>
      </Section>

      {/* ── English version ── */}
      <Section tight className="ab-en-sec">
        <details className="il-faq-item ab-en">
          <summary><span>English version</span></summary>
          <div dir="ltr" lang="en" className="ab-en-body">
            <h3>About Fluentia Academy</h3>
            <p>
              Fluentia Academy (أكاديمية طلاقة) is a Saudi online English academy for adults, founded in 2021.
              All trainers are Saudi, men and women, and classes are live
              on Google Meet.
            </p>
            <p>
              Classes run in small groups of at most 7 learners at the same level, or one-to-one, with a
              learning platform of 6 levels from Pre-A1 to C1.
            </p>
            <p>
              Trainers explain in Arabic whenever the learner needs it; practice sessions with the academic mentor are in English only.
              The academy serves employees in Riyadh and across Saudi Arabia, fully online, with no physical branches.
            </p>
            <p>
              Founded in 2021. Based in Madinah, Saudi Arabia. Not related to fluentia.us or fluentiaacademy.com (New Delhi, India). All sessions are online via Google Meet.
              Contact:{' '}
              <a href="mailto:hi@fluentia.academy">hi@fluentia.academy</a>.
            </p>
          </div>
        </details>
        <p className="ab-end">
          <span>آخر تحديث: <time dateTime="2026-12-17">17 ديسمبر 2026</time></span>
          <span>© 2026 أكاديمية طلاقة</span>
        </p>
      </Section>

      {/* ── contact ── */}
      <Section tone="navy" className="ab-contact" labelledby="ab-contact-h">
        <div className="ab-contact-in">
          <h2 className="il-h2" id="ab-contact-h">تواصل معنا</h2>
          <p>للاستفسار أو لمعرفة تفاصيل الاشتراك، تواصل معنا:</p>
          <div className="il-actions">
            <Button variant="primary" {...registerAttrObj({ pkg: 'unsure', goal: 'other', from: 'about' })}>
              سجّل اهتمامك
            </Button>
            <Button variant="secondary" href={telHref()}>
              اتصال: <bdi dir="ltr">{CONTACT.phoneDisplay}</bdi>
            </Button>
            <Button variant="secondary" href="mailto:hi@fluentia.academy">
              البريد الإلكتروني: <bdi dir="ltr">hi@fluentia.academy</bdi>
            </Button>
          </div>
        </div>
      </Section>
    </LightPage>
  );
}

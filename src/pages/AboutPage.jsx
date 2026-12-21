/**
 * /about — «من نحن» on <LightPage> (shared header and footer, homepage tokens, flat colours).
 * Round 2 P5 (N13): the same sentences, facts, headings and links in a new layout. Hero = who we are + the idea
 * behind the academy; one facts board; how classes run with the real platform screen; story and د. علي side by side;
 * «طلاقة باختصار» beside the identity card; the price sentence set as a price board.
 * The first paragraph is one <p> on purpose (search engines and AI answers quote it): only its type size changes inside.
 * Own styles: AboutPage.css (`ab-` classes, scoped under `.ab`).
 */
import { Helmet } from 'react-helmet-async';
import Seo from "../components/Seo";
import { LightPage, Section, Button, Crumbs, Lat, Html } from '../inner-light';
import { ICON } from '../inner-light/shell.js';
import { registerAttrObj } from '../register/attrs';
import { CONTACT, telHref } from '../lib/contact';
import { PRICES, fmt } from "../content/prices.js";
import { QUOTABLE, QUOTABLE_TITLE } from "../content/quotableFacts.js";
import './AboutPage.css';

/** «د. علي» never breaks across lines. */
const Dr = () => <span className="ab-nb">د. علي</span>;

/** The board under the hero: three numbers, then the four facts that are words. */
const FACTS = [
  { v: '2021', l: 'تأسست عام', num: true },
  { v: '7', u: 'طلاب', l: 'حد أقصى في المجموعة، بمستوى واحد', num: true },
  { v: '6', u: 'مستويات', l: 'منصّة تعلّم من ستة مستويات', num: true },
  { v: 'سعوديون', l: 'كل مدربيها ومدرباتها' },
  { v: 'المدينة المنورة', l: 'مقرها' },
  { v: 'كل المملكة', l: 'أكاديمية سعودية أونلاين، نخدم الرياض وكل المملكة' },
  { v: 'بالإنجليزي بس', l: 'جلسات الممارسة مع المرشد الأكاديمي' },
];

/** The words each «طلاقة باختصار» sentence is about, in bold. The sentences themselves live in quotableFacts.js;
 *  a phrase that is no longer in its sentence simply stays regular. */
const KEY = [
  ['بحصص مباشرة أونلاين'],
  ['يشرح بالعربي', 'بالإنجليزي فقط'],
  ['التدريب الفردي للموظفين'],
  ['القروب الصغير حتى 7 متعلّمين'],
  ['فردي فقط'],
  ['معهد الطلاقة والمعرفة', 'أونلاين بالكامل'],
];
const bold = (text, phrases = []) =>
  phrases.reduce(
    (parts, ph) =>
      parts.flatMap((x) => {
        const i = typeof x === 'string' ? x.indexOf(ph) : -1;
        return i < 0 ? [x] : [x.slice(0, i), <strong key={ph}>{ph}</strong>, x.slice(i + ph.length)];
      }),
    [text],
  );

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
  ['حصص مباشرة أونلاين', 'كل الحصص مباشرة على Google Meet مع مدرب أو مدربة من السعوديين، وتقدر تدرس من أي مدينة.', ['مباشرة على Google Meet']],
  ['مجموعات صغيرة بمستوى واحد', 'حد أقصى 7 طلاب في المجموعة، ومستواك يُحدَّد باختبار تحديد المستوى المجاني قبل ما تنضم.', ['حد أقصى 7 طلاب']],
  ['حصص فردية لمن يحتاجها', 'باقة تميّز فيها 4 حصص فردية شهرياً، وبرنامجا التدريب الفردي مبنيان على مجالك وهدفك.', ['4 حصص فردية شهرياً']],
  ['منصّة طلاقة', '6 مستويات من Pre-A1 إلى C1، و72 وحدة، وتمارين ومساعد ذكاء اصطناعي للنطق والمحادثة خارج الحصة.', ['6 مستويات من Pre-A1 إلى C1']],
];

const PLANS = [
  { id: 'asas', name: 'أساس', price: PRICES.asas },
  { id: 'tamayuz', pre: '، و', name: 'تميّز', price: fmt(PRICES.tamayuz) },
  { id: 'fardi', pre: '، و', name: 'التدريب الفردي', price: fmt(PRICES.fardi) },
  { id: 'intensive', pre: '، و', name: 'التدريب الفردي المكثّف', price: fmt(PRICES.fardi_intensive), top: true },
];

/** Punctuation that belongs to the sentence but not to the board: read aloud and copied, not drawn. */
const Sr = ({ children }) => <span className="il-sr">{children}</span>;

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

      {/* ── hero: who we are, and the idea behind it ── */}
      <Section className="ab-hero" tight>
        <Crumbs items={[{ href: '/', label: 'الرئيسية' }, { label: 'من نحن' }]} />
        <div className="ab-hero-grid">
          <header className="ab-hero-t">
            <h1 className="il-h1 il-h1--land ab-h1">
              من نحن — <span className="ab-name">أكاديمية طلاقة</span> <span className="ab-nw">(<Lat>Fluentia Academy</Lat>)</span>
            </h1>
            <p className="ab-intro">
              <span className="ab-intro-1">
                أكاديمية طلاقة (<Lat>Fluentia Academy</Lat>) أكاديمية سعودية أونلاين <strong>لتعليم الإنجليزي للموظفين والكبار</strong>،
                تأسست عام 2021، وكل مدربيها ومدرباتها سعوديون.
              </span>{' '}
              <span className="ab-intro-2">
                الحصص مباشرة على <Lat>Google Meet</Lat>،
                في مجموعات صغيرة <strong>لا تتجاوز 7 طلاب بمستوى واحد</strong> أو بحصص فردية، ومعها منصّة تعلّم من ستة مستويات،
                ولهذا يسمّينا بعض الطلاب «منصة طلاقة» بسبب منصّة التدريب اللي يمارسون عليها بين الحصص.
              </span>{' '}
              <span className="ab-intro-2">
                مقرها المدينة المنورة، وموقعها الرسمي <Lat>fluentia.academy</Lat>. أكاديمية سعودية أونلاين، نخدم الرياض
                وكل المملكة. <strong>المدرب يشرح لك بالعربي</strong> وقت ما تحتاج، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي بس.
              </span>
            </p>
            <div className="il-actions">
              <Button variant="primary" href="/prices" cta="about_hero_packages">شوف الباقات</Button>
              <Button variant="secondary" href="/level-test?src=about" cta="about_hero_level">اختبر مستواك مجاناً</Button>
            </div>
            <p className="il-updated ab-meta">
              <span>تأسست عام <time dateTime="2021">2021</time></span>
              <span aria-hidden="true">·</span>
              <span>آخر تحديث: <time dateTime="2026-12-17">17 ديسمبر 2026</time></span>
            </p>
          </header>
          <div className="ab-idea il-navy">
            <p className="ab-idea-a">فكرة الأكاديمية بسيطة:</p>
            <p className="ab-idea-b">
              الكبير يتعلّم الإنجليزي لما يتكلّم ويتابعه مدرّب يعرفه، لا لما يتفرّج على
              فيديوهات مسجّلة وحده.
            </p>
            <p className="ab-idea-c">
              لذلك الحصص مباشرة، والمجموعة صغيرة بمستوى واحد، والمتابعة داخل المنصّة،
              وتشتغل من الجوال والكمبيوتر.
            </p>
          </div>
        </div>
        <dl className="ab-facts" aria-label="طلاقة بالأرقام">
          {FACTS.map((f) => (
            <div key={f.v} className={`ab-fact${f.num ? ' is-num' : ''}`}>
              <dt>{f.l}</dt>
              <dd>{f.v}{f.u ? <small>{f.u}</small> : null}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* ── how classes run ── */}
      <Section tone="sunken" labelledby="ab-how-h">
        <div className="il-sec-head">
          <h2 className="il-h2" id="ab-how-h">كيف تُقدَّم الحصص؟</h2>
        </div>
        <ul className="ab-how">
          {PILLARS.map(([t, d, b], i) => (
            <li key={t} className={i === PILLARS.length - 1 ? 'is-platform' : undefined}>
              <div className="ab-how-t">
                <h3 className="il-h3">{t}</h3>
                <p>{bold(d, b)}</p>
              </div>
              {i === PILLARS.length - 1 ? (
                <div className="ab-shot">
                  <img
                    src="/preview/shots/speak-480.webp" width="480" height="1039" loading="lazy" decoding="async"
                    alt="شاشة المحادثة الصوتية بالإنجليزي داخل منصّة طلاقة، فيها مواضيع على مستوى الطالب"
                  />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </Section>

      {/* ── story + who teaches ── */}
      <Section tone="surface" labelledby="ab-start-h">
        <div className="ab-duo">
          <div className="ab-story">
            <h2 className="il-h2" id="ab-start-h">كيف بدأت أكاديمية طلاقة؟</h2>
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
          </div>
          <div className="ab-ali">
            <h2 className="il-h2" id="ali"><Dr /> والتدريس في الأكاديمية</h2>
            <p>
              <strong><Dr /> يدرّس في أكاديمية طلاقة بنفسه</strong>، ويكتب عن تعلّم
              الإنجليزي للموظفين والكبار في <a className="il-link" href="/journal">مجلة طلاقة</a>.
            </p>
            <p>
              ويلتقي بالراغبين في التدريب الفردي في{' '}
              <a className="il-link" href="/meeting">لقاء مبدئي</a> قبل أي اشتراك.
            </p>
          </div>
        </div>
      </Section>

      {/* ── طلاقة باختصار + the identity card ── */}
      <Section labelledby="ab-brief-h">
        <div className="ab-brief">
          <div className="ab-brief-t">
            <h2 className="il-h2" id="ab-brief-h">{QUOTABLE_TITLE}</h2>
            <ul className="ab-list">
              {QUOTABLE.map((t, i) => <li key={t}>{bold(t, KEY[i])}</li>)}
            </ul>
          </div>
          <div className="ab-id">
            <p className="ab-id-h">
              <img src="/brand/fluentia-mark.svg" width="30" height="38" alt="" loading="lazy" decoding="async" />
              <span>أكاديمية طلاقة</span>
            </p>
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
      </Section>

      {/* ── prices: the sentence itself is the board ── */}
      <Section tone="sunken" labelledby="ab-prices-h">
        <div className="ab-pr-head">
          <h2 className="il-h2" id="ab-prices-h">الباقات والأسعار</h2>
          <p className="il-lead">الحصص المباشرة <strong>من {PRICES.asas} إلى {fmt(PRICES.fardi_intensive)} ريال شهرياً</strong>:</p>
        </div>
        <div className="ab-board">
          {PLANS.map((p) => (
            <a key={p.id} href={`/prices#rp-${p.id}`} data-cta={`about_prices_${p.id}`} className={p.top ? 'is-top' : undefined}>
              {p.pre ? <Sr>{p.pre}</Sr> : null}
              <span className="ab-board-n">{p.name}</span>{' '}
              <bdi className="ab-board-p">{p.price}</bdi>
              {p.top ? <Sr>.</Sr> : null}
              <Html as="span" className="ab-board-i" html={ICON.chev(16)} />
            </a>
          ))}
        </div>
        <ul className="ab-rules">
          <li>
            <strong>الاشتراك شهري ويُدفع مقدماً</strong>، ويبدأ شهر الاشتراك من تاريخ الدفع أو تاريخ البداية المتفق عليه، وتقدر تلغي التجديد
            بأي وقت.
          </li>
          <li>
            <strong>والبداية بالاشتراك</strong> من{' '}
            <a className="il-link" href="/prices">صفحة الباقات</a>: تختار باقتك وتدفع مباشرة،
            والمجموعة تبدأ عند اكتمالها، بلا تاريخ بدء ثابت.
          </li>
          <li>
            <strong>والتدريب الفردي</strong> تقدر تشترك فيه مباشرة، أو تبدأ
            بلقاء مبدئي رسومه 53 ريال تُخصم من أول شهر.
          </li>
        </ul>
        <p className="ab-more">
          التفاصيل الكاملة في{' '}
          <a className="il-link" href="/prices">أسعار أكاديمية طلاقة</a>
          ، ومن أين تبدأ في <a className="il-link" href="/guide/how-it-works">كيف تبدأ الدراسة</a>.
          ويمكنك البدء باختبار <a className="il-link" href="/level-test">تحديد المستوى المجاني</a>.
        </p>
      </Section>

      {/* ── the question about the similar name, then the English version ── */}
      <Section labelledby="ab-us-h">
        <div className="ab-q">
          <h2 className="il-h2" id="ab-us-h">هل لأكاديمية طلاقة علاقة بـ <Lat>fluentia.us</Lat>؟</h2>
          <div className="ab-q-a">
            <p>
              <strong className="ab-no">لا.</strong>{' '}
              <span>
                أكاديمية طلاقة <strong>موقعها الرسمي <Lat>fluentia.academy</Lat></strong>، وليست تابعة لأي جهة أخرى تحمل اسماً مشابهاً،
                ومنها <Lat>fluentia.us</Lat> و<Lat>fluentiaacademy.com</Lat> (أكاديمية في نيو دلهي بالهند). وأي معلومة عن الأكاديمية مصدرها هذا الموقع وقنوات التواصل المذكورة هنا.
              </span>
            </p>
            <p>
              وللتحقق قبل الاشتراك اقرأ{' '}
              <a className="il-link" href="/guide/is-fluentia-legit">هل أكاديمية طلاقة موثوقة؟</a>
            </p>
          </div>
        </div>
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

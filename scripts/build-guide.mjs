/**
 * build-guide — «دليل طلاقة», the Knowledge Hub at /guide/, plus the machine files.
 *
 * WHY: AI assistants (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot…) mostly do
 * not run JavaScript, and they recommend whoever publishes concrete, quotable
 * facts. So the hub is plain static HTML — no bundle, no hydration — generated
 * from ONE markdown file per page in content/guide/. From the same files:
 *
 *   dist/guide/<slug>.html   the page (index.md → dist/guide/index.html = /guide/)
 *   dist/guide/<slug>.md     a markdown mirror (llms.txt links these)
 *   dist/en/about.html       the English facts page (slug "en/about")
 *   dist/llms.txt            key facts + every page, one line each
 *   dist/llms-full.txt       key facts + every page in full
 *   dist/sitemap.xml         public/sitemap.xml + one <url> per page
 *
 * Facts come only from docs/seo/FACTS.md. Prices are read from the homepage's
 * pricing source (src/pages/landing-v2/content.js) for the JSON-LD, so schema can
 * never quote a price the homepage does not show. No cloaking: every page is
 * linked from the site footer and the sitemap, and humans get the same HTML.
 *
 * The build FAILS on: a missing frontmatter key, a `related` slug that does not
 * exist, a forbidden word in our own voice, JSON-LD that does not parse, or the
 * index.html Organization block drifting from scripts/guide/org.mjs.
 *
 * Run: npm run build (last step). Standalone: node scripts/build-guide.mjs
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { JOURNAL, JOURNAL_MANIFESTO, journalPath } from "../src/content/journal/index.js";
import { ALL_STORIES, storyPath } from "../src/data/stories.js";
import { LEGAL, LEGAL_LINE_AR, LEGAL_LINE_EN, LEGAL_LINKS } from "../src/content/legal.js";
import { brandTitle } from "../src/content/seo.js";
import { SITE_FOOTER_LINKS, STUDENT_LOGIN } from "../src/content/siteNav.js";
import { PRICES, fmt } from "../src/content/prices.js";
import { QUOTABLE, QUOTABLE_TITLE } from "../src/content/quotableFacts.js";
import { PAYMENT_MARKS } from "../src/content/paymentMarks.js";
import { packagesMd } from "./guide/packages-html.mjs";
import { registerAttrs } from "../src/register/attrs.js";
import { ctaBoxHtml, ctaBoxMd, hasCtaBox, isCtaBoxSlot } from "./guide/cta-boxes.mjs";
import { extraSlotHtml, extraSlotMd, isExtraSlot } from "./guide/extra-slots.mjs";
import { isToolsPage, isToolsSlot, toolsAssets, toolsCtaHtml, toolsHeadHtml, toolsLd, toolsLlms, toolsSlotHtml, toolsSlotMd } from "./guide/tools-slots.mjs";
import { cvAssets, cvHeadHtml, cvMain } from "./guide/cv-page.mjs";
import { trackScript } from "./guide/track-inline.mjs";
import { EMAIL_GROUPS, EMAIL_PLAN, EMAIL_HUB_CRUMB, EMAIL_HUB_PATH, emailCardHtml, emailCardMd, emailHubHtml, emailHubMd, emailScript, parseEmailBlock, isIntroSlot, introHelperHtml, introHelperMd } from "./guide/emails.mjs";
import { emailHubGrid, emailHubMain } from "./guide/email-hub.mjs";
import { emailWorkspace, emailTableClass, emailNavLabel, emailPageCss, emailPageScript } from "./guide/email-page.mjs";
import { faqHtml, faqMd, faqScript, faqItemsOfBody, isFaqSlot } from "./guide/faq-html.mjs";
import { businessMain } from "./guide/light-business.mjs";
import { adultsMain } from "./guide/light-adults.mjs";
import { pricesMain } from "./guide/light-prices.mjs";
import { lightAssets, lightBusinessCtaEn, lightCta, lightPage, lightRelated, standardMain, pageHasNav } from "./guide/light-template.mjs";
import { lightBtn, faqLight, hubLight, emailCtaLight, introCtaLight } from "./guide/light-slots.mjs";
import { packageCards } from "../src/inner-light/packages.js";
import * as IL from "../src/inner-light/components.js";
import { CARDS as PKG, COPY as PK_COPY } from "../src/content/packagesSection.js";
import { GUIDE_CORE } from "../src/content/guideCore.js";

import { toPortal } from "../src/lib/portal.js";
import { levelInline } from "../src/lib/levels.js";
import {
  DISAMBIGUATION_AR,
  DISAMBIGUATION_EN,
  EMAIL,
  ORG_ID,
  ORG_LD,
  WEBSITE_LD,
  PROFILES,
  SITE,
  PHONE_DISPLAY,
  PHONE_E164,
  coursesLd,
  packages,
} from "./guide/org.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "content", "guide");
const SRC_EMAILS = join(ROOT, "content", "emails"); // «مكتبة نماذج الإيميلات»: /emails + /emails/<slug> (scripts/guide/emails.mjs)
let EMAIL_PAGES = []; // set in main before rendering: the email template pages that exist (feeds the hub slot)
const isEmail = (p) => p.kind === "email" || p.kind === "emailhub";
// pages that use the copy cards (:::email / :::intro) get the card CSS + copy script even when they are guide pages
const hasCards = (p) => isEmail(p) || /^:::(email|intro)\s*$/m.test(p.body);
const DIST = join(ROOT, "dist");

// OpenAI Ads (ChatGPT Ads) pixel: the ID lives once, in .env (VITE_OPENAI_PIXEL_ID), like the SPA.
const OPENAI_PIXEL_ID = (process.env.VITE_OPENAI_PIXEL_ID || (() => {
  try {
    const m = /^VITE_OPENAI_PIXEL_ID=(.*)$/m.exec(readFileSync(join(ROOT, ".env"), "utf8"));
    return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
  } catch { return ""; }
})()).replace(/[^A-Za-z0-9_-]/g, "");
// Static pages have no banner of their own: they honour the choice made on the site
// (localStorage fluentia_cookie_consent_v1), marketing only — exactly the SPA's rule.
// page_viewed on load (lead_created is sent by the registration sheet's own success path, not from here).
const OPENAI_PIXEL = OPENAI_PIXEL_ID ? `<script>(function(w,d){try{var c=JSON.parse(localStorage.getItem('fluentia_cookie_consent_v1')||'null');if(!c||!c.marketing)return;}catch(e){return;}
if(w.oaiq)return;var q=function(){q.q.push(arguments);};q.q=[];w.oaiq=q;var js=d.createElement('script');js.async=true;js.src='https://bzrcdn.openai.com/sdk/oaiq.min.js';d.head.appendChild(js);
var init={pixelId:'${OPENAI_PIXEL_ID}'},qs=location.search;if(/[?&]oaiq_debug=1(&|$)/.test(qs))init.debug=true;
try{var m=/[?&]oppref=([^&#]+)/.exec(qs),r=JSON.parse(localStorage.getItem('flu_oppref')||'null');if(m)init.oppref=decodeURIComponent(m[1]).slice(0,512);else if(r&&r.v&&r.exp>Date.now())init.oppref=r.v;}catch(e){}
q('init',init);var id=function(){try{return crypto.randomUUID();}catch(e){return Date.now().toString(16)+'-'+Math.random().toString(16).slice(2);}};
q('measure','page_viewed',{type:'contents',contents:[{id:location.pathname,name:d.title,content_type:'page'}]},{event_id:id()});
})(window,document);</script>` : "";
const OG_GUIDE = `${SITE}/og/guide-v2.png`; // flat (scripts/og/guide-og.html)

const REQUIRED = ["slug", "order", "section", "title", "description", "h1", "crumb", "summary", "datePublished", "dateModified", "related"];
const SECTIONS = {
  core: "أساسيات أكاديمية طلاقة",
  intent: "حسب هدفك من الإنجليزي",
  decision: "قبل أن تختار",
  learn: "تعلّم بنفسك",
  trust: "الثقة والتواصل",
};
// Our voice never uses these (Ali's brand rules). They may appear only inside a
// heading or FAQ question that quotes how people search («هل … معهد معتمد؟»).
// 2026-12-08 (SEO/GEO phase C, programme §1): the old banned-words list (معهد, دورة, دورات, مذهل, مميز,
// استثنائي, الأفضل) is lifted: real Saudi searchers use them. Kept = integrity gates: brand misspellings,
// the retired «كلاس تجريبي», a pet name, and Telegram (never mentioned on the site).
// 2026-12-09: no free trial class/lesson exists; only the negated line «ما عندنا حصة تجريبية مجانية» is allowed.
const FORBIDDEN = [/حبيبتي/, /كلاس تجريبي/, /درس تجريبي/, /درس أول مجاني/, /درس مجاني/, /app\.fluentia\.academy\/try/, /free trial lesson/i, /(?<!ما عندنا )حصة تجريبية/, /فلون/, /فلوين/, /تيليجرام|تلجرام|تليجرام|telegram/i];
// 2026-12-09 (SEO/GEO phase 3 A): retired facts. Each contradicts docs/seo/FACTS.md §00 — the old join
// flow, the 500 lead, the native-speaker claim, «معتمدون», the calendar-month billing, the hidden Laila
// feature, the founder's name without its title (اسم المؤسس يُكتب دائماً د. علي — Ali 2026-12-10), and two wording fixes. Allowed only in a heading.
// C3 (2026-12-09): the initial meeting costs 53 SAR (live /meeting); the old «50 ريال» wording is retired.
const RETIRED = [/30 ثانية/, /قبل أي دفع/, /لن تدفع شيئاً/, /بلا دفع قبل/, /لقاء مبدئي مجاني/, /تبدأ من 500|الباقات من 500|من 500 ر/, /الباقات الخمس|خمس باقات|5 باقات/, /متحدث أصلي|native speaker/i, /معتمدون/, /بداية كل شهر ميلادي/, /المحادثة مع ليلى/, /(?<!د\. )علي الأحمد|(?<!Dr\. )Ali Alahmad/, /مرشّح السعر/, /الكتابة الميكانيكية/, /للراشدين/, /رسومه 50 (ريال|ر\.س)|(?<![\d,])50 ريال تُخصم|SAR 50(?![\d,])|(?<![\d,])50 SAR\b/,
  // Ali 2026-12-10: (1) 750/1,500/2,000/3,000 are internal prices, never published; (2) no VAT/tax wording
  // anywhere public; (7) there is no self-study tier (four public packages). Card AND bank transfer are
  // both public meeting-payment methods now, so the old transfer/receipt patterns are lifted.
  /(?<![\d,.])(750|1,500|1500|2,000|2000|3,000|3000) ?(ر\.س|ريال|SAR)|SAR ?(750|1,500|1500|2,000|2000|3,000|3000)(?![\d,])/,
  /ضريب|\bVAT\b|\btax\b/i,
  /التعلم الذاتي \(المنص|باقة التعلم الذاتي|platform-only self-study|Self-study \(platform only/i];

const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function fail(msg) {
  throw new Error(`build-guide: ${msg}`);
}

// ── parsing ──────────────────────────────────────────────────────────────────

// Public prices: {{price:<key>}} = gross SAR from src/content/prices.js (synced from the DB price table),
// (Ali 2026-12-17: no per-class / per-meeting price tokens; prices are monthly only.)
// {{email_count}} = the number of /emails/<slug> pages (content/emails/*.md without the index)
const EMAIL_COUNT = readdirSync(join(dirname(fileURLToPath(import.meta.url)), "..", "content", "emails")).filter((f) => f.endsWith(".md") && f !== "index.md" && f !== "README.md").length;

function priceTokens(name, raw) {
  const num = (key) => {
    if (!(key in PRICES)) fail(`${name}: unknown price token «${key}»`);
    return fmt(PRICES[key]);
  };
  return raw
    .replace(/\{\{email_count\}\}/g, String(EMAIL_COUNT))
    .replace(/\{\{price:(\w+)\}\}/g, (_, k) => num(k));
}

function parseFile(name, raw, opts = {}) {
  raw = priceTokens(name, raw);
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) fail(`${name}: no frontmatter`);
  const fm = {};
  for (const line of m[1].split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const i = line.indexOf(":");
    if (i === -1) fail(`${name}: bad frontmatter line «${line}»`);
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).replace(/\s+#\s.*$/, "").trim();
    if (/^".*"$/.test(value)) value = value.slice(1, -1);
    fm[key] = value;
  }
  if (opts.email) fm.section = fm.section || "emails"; // email pages are not in a guide-hub section
  for (const k of REQUIRED) if (!fm[k] && fm[k] !== "0") fail(`${name}: frontmatter is missing «${k}»`);
  if (!opts.email && fm.section !== "tools" && !SECTIONS[fm.section]) fail(`${name}: unknown section «${fm.section}»`);
  const page = {
    file: name,
    slug: fm.slug,
    order: Number(fm.order),
    section: fm.section,
    title: fm.title,
    titleExact: fm.titleExact === "true", // the front-matter title is the final <title> (no brand suffix logic)
    description: fm.description,
    h1: fm.h1,
    crumb: fm.crumb,
    summary: fm.summary,
    datePublished: fm.datePublished,
    dateModified: fm.dateModified,
    related: fm.related.split(",").map((s) => s.trim()).filter(Boolean),
    cta: fm.cta === "business_en" ? "business_en" : fm.cta === "private" ? "private" : fm.cta === "intro" ? "intro" : fm.cta === "tools" ? "tools" : "home",
    // inner-light: `tocAfter: N` puts the contents box after the first N sections instead of before the text (see light-template.mjs standardMain)
    tocAfter: /^[1-9]\d?$/.test(fm.tocAfter || "") ? Number(fm.tocAfter) : 0,
    howto: fm.howto === "true",
    // hub pages only: on phones the direct answer comes above the topic cards (first screen)
    answerFirst: fm.answerFirst === "true",
    faqAll: fm.faqAll === "true",
    lang: fm.lang === "en" ? "en" : "ar",
    // press = the press kit; page = a site page built from markdown (/prices, /business, /ai: phase 3 B):
    // own URL via `path:`, no «دليل طلاقة» crumb, WebPage schema (or `schema:`), full brand title.
    kind: opts.email ? (fm.slug === "index" ? "emailhub" : "email") : fm.kind === "press" ? "press" : fm.kind === "page" ? "page" : "guide",
    topics: fm.topics || undefined, // N15 hub pages: the line above the topic cards ({card: …} on headings)
    group: fm.group || null, // emails only: one of EMAIL_GROUPS keys
    schema: fm.schema || null,
    // money pages (2026-12-18): `ld: course|service` adds Course+Offer / Service+OfferCatalog JSON-LD for the packages in `ldPackages` (asas,tamayuz,fardi,intensive)
    ld: fm.ld || null,
    ldPackages: (fm.ldPackages || "asas,tamayuz,fardi,intensive").split(",").map((x) => x.trim()).filter(Boolean),
    // all pages use Organization as Article author (founder Person node removed 2026-12-18).
    author: "organization",
    // inner-light (2026-12-21): `theme: light` renders the page with the light template (scripts/guide/light-template.mjs).
    theme: fm.theme === "light" ? "light" : null,
    hidden: fm.hidden === "true", // not opened yet: noindex, and left out of the sitemap, llms files and the .md mirrors
    layout: ["landing", "business", "prices", "cv"].includes(fm.layout) ? fm.layout : null, // inner-light: the landing layout (light pages only), see light-template.mjs landingMain()
    body: m[2].replace(/\r/g, "").trim(),
  };
  page.path = page.slug === "index" ? "/guide/" : page.slug.startsWith("en/") ? `/${page.slug}` : `/guide/${page.slug}`;
  if (fm.path) page.path = fm.path; // e.g. the press kit lives at /press, not /guide/press
  if (opts.email) {
    if (page.kind === "email" && !EMAIL_GROUPS.some((g) => g.key === page.group)) fail(`${name}: «group» must be one of ${EMAIL_GROUPS.map((g) => g.key).join(", ")}`);
    if (page.kind === "email" && !EMAIL_PLAN.includes(page.slug)) fail(`${name}: «${page.slug}» is not in EMAIL_PLAN (scripts/guide/emails.mjs)`);
    page.path = page.kind === "emailhub" ? EMAIL_HUB_PATH : `${EMAIL_HUB_PATH}/${page.slug}`;
    page.slug = page.kind === "emailhub" ? "emails/index" : `emails/${page.slug}`;
  }
  page.url = `${SITE}${page.path}`;
  page.mdPath = page.slug === "index" ? "/guide/index.md" : `${page.path}.md`;
  return page;
}

/** The reading blocks. "brief", "summary" and "stats" ADD text (they restate); the others wrap text of the page. */
const BOXES = ["brief", "summary", "important", "tip", "key", "lead", "aside", "quote", "stats", "steps", "compare"];
/** Blocks with the wrappers opened: JSON-LD reads this, so wrapping existing text never changes the schema. */
const flat = (bl) => bl.flatMap((b) => (b.type !== "box" ? [b] : ["brief", "summary", "stats"].includes(b.kind) ? [] : b.bl));

/**
 * Navigation notes at the end of a heading (N15), never part of its text:
 *   ## عنوان طويل {nav: اسم قصير}               the name in the contents list, the phone bar and «التالي»
 *   ### Question {card: اسم قصير | English line}  a topic card in the first screen (and an anchor, for an H3)
 *   ## عنوان {id: english-anchor}                a fixed anchor for a section added later, so #s1, #s2… don't shift
 */
const HEAD_NOTE = /\s*\{(nav|card|id):\s*([^{}]+?)\s*\}\s*$/;
function headNotes(raw) {
  let text = raw.trim();
  const out = {};
  let m;
  while ((m = text.match(HEAD_NOTE))) { out[m[1]] = m[2]; text = text.slice(0, m.index).trim(); }
  if (/\{\w+:/.test(text)) fail(`heading «${raw}»: only {nav: …}, {card: …} and {id: …} are known`);
  return { text, ...out };
}
const stripNotes = (md) => md.replace(/^(#{2,3}\s.*)$/gm, (l) => { let t = l; while (HEAD_NOTE.test(t)) t = t.replace(HEAD_NOTE, ""); return t; });

/** Markdown subset → blocks. Kept deliberately small: the content is ours. */
function blocks(md) {
  const lines = md.split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    let m;
    if ((m = line.match(/^:::(email|intro)\s*$/))) {
      const buf = [];
      i += 1;
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) buf.push(lines[i++]);
      if (i >= lines.length) fail(`an :::${m[1]} block is not closed with :::`);
      i += 1;
      out.push({ type: "email", ...parseEmailBlock(buf, `${m[1]} block`, m[1]) });
    } else if ((m = line.match(/^:::(\w+)\s*$/))) {
      // Round 2 reading blocks (docs/review-round2/SYSTEM.md): :::summary … ::: around ordinary markdown
      if (!BOXES.includes(m[1])) fail(`unknown block :::${m[1]} (use ${BOXES.join(", ")}, email, intro)`);
      const buf = [];
      i += 1;
      while (i < lines.length && !/^:::/.test(lines[i])) buf.push(lines[i++]);
      if (i >= lines.length || !/^:::\s*$/.test(lines[i])) fail(`a :::${m[1]} block is not closed with ::: (blocks cannot be nested)`);
      i += 1;
      const inner = blocks(buf.join("\n"));
      if (!inner.length) fail(`an empty :::${m[1]} block`);
      out.push({ type: "box", kind: m[1], bl: inner });
    } else if ((m = line.match(/^\{\{(\w+)\}\}\s*$/))) {
      out.push({ type: "slot", name: m[1] });
      i += 1;
    } else if ((m = line.match(/^(#{2,3})\s+(.*)$/))) {
      out.push({ type: m[1].length === 2 ? "h2" : "h3", ...headNotes(m[2]) });
      i += 1;
    } else if (/^\|/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|\s*$/g, "").split("|").map((c) => c.trim());
      const body = rows.filter((r) => !/^\|\s*:?-{2,}/.test(r)).map(cells);
      out.push({ type: "table", head: body[0], rows: body.slice(1) });
    } else if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      out.push({ type: "callout", text: buf.join(" ") });
    } else if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^[-*]\s+/, ""));
      out.push({ type: "ul", items });
    } else if (/^\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\d+[.)]\s+/, ""));
      out.push({ type: "ol", items });
    } else {
      const buf = [];
      while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|\||>|[-*]\s|\d+[.)]\s|\{\{|:::)/.test(lines[i])) buf.push(lines[i++].trim());
      out.push({ type: "p", text: buf.join(" ") });
    }
  }
  return out;
}

const plain = (s) =>
  String(s)
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .trim();

function inline(s) {
  let out = esc(s);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  // The brand in Latin inside Arabic: one isolated, unbroken run, or a line
  // wrap splits it and the bidi algorithm flips the parentheses.
  out = out.replace(/\(Fluentia Academy\)/g, '<bdi class="nw">(Fluentia Academy)</bdi>');
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => {
    const h = href.replace(/&amp;/g, "&");
    const ext = /^https?:\/\//.test(h) && !h.startsWith(SITE);
    // register-first: /register?… links open the registration sheet in place (the href stays the no-JS fallback)
    let reg = "";
    if (h.startsWith("/register?")) {
      const q = new URLSearchParams(h.slice(10));
      reg = registerAttrs(Object.fromEntries(["pkg", "goal", "from", "level", "detail", "kind", "plan"].filter((k) => q.get(k)).map((k) => [k, q.get(k)])));
      return `<a${reg}>${t}</a>`;
    }
    // the phone is a call link: the digits are one isolated LTR run inside the Arabic sentence
    const text = h.startsWith("tel:") ? t.replace(/\d{3} \d{3} \d{4}/, '<bdi dir="ltr">$&</bdi>') : t;
    return `<a href="${esc(h)}"${ext ? ' rel="noopener" target="_blank"' : ""}>${text}</a>`;
  });
  return out;
}

const FAQ_HEADINGS = /^(أسئلة شائعة|الأسئلة الشائعة|Frequently asked questions|FAQ)$/i;

/** FAQ = the ### items of the last «أسئلة شائعة» h2 (or of every h2, for faqAll). */
function extractFaq(page, bl) {
  // Phase 3: pages whose FAQ comes from the single source (src/content/faq.js) through {{faq_*}} slots.
  const fromSource = faqItemsOfBody(page.body);
  if (fromSource.length) return fromSource.map((x) => ({ q: x.q, a: x.a }));
  const faq = [];
  let start = -1;
  if (page.faqAll) start = bl.findIndex((b) => b.type === "h2");
  else for (let k = bl.length - 1; k >= 0; k -= 1) if (bl[k].type === "h2" && FAQ_HEADINGS.test(bl[k].text)) { start = k; break; }
  if (start === -1) return faq;
  let cur = null;
  for (let k = start; k < bl.length; k += 1) {
    const b = bl[k];
    if (b.type === "h2") {
      if (!page.faqAll && k !== start) break;
      cur = null;
      continue;
    }
    if (b.type === "h3") {
      cur = { q: plain(b.text), a: [] };
      faq.push(cur);
    } else if (cur) {
      if (b.type === "p" || b.type === "callout") cur.a.push(plain(b.text));
      else if (b.type === "ul" || b.type === "ol") cur.a.push(b.items.map(plain).join("؛ "));
    }
  }
  return faq.filter((f) => f.a.length).map((f) => ({ q: f.q, a: f.a.join(" ") }));
}

function extractHowto(bl) {
  const start = bl.findIndex((b) => b.type === "h2" && /^خطوات/.test(b.text));
  if (start === -1) return null;
  const steps = [];
  let cur = null;
  for (let k = start + 1; k < bl.length && bl[k].type !== "h2"; k += 1) {
    const b = bl[k];
    if (b.type === "h3") { cur = { name: plain(b.text).replace(/^\d+[.)]\s*/, ""), text: [] }; steps.push(cur); }
    else if (cur && b.type === "p") cur.text.push(plain(b.text));
    else if (cur && (b.type === "ul" || b.type === "ol")) cur.text.push(b.items.map(plain).join("؛ "));
  }
  return { name: plain(bl[start].text), steps: steps.filter((s) => s.text.length) };
}

// ── rendering ────────────────────────────────────────────────────────────────

// ── press kit assets (slots {{logos}} / {{shots}} in content/guide/press.md + en-press.md) ──
const PRESS_LOGOS = [
  { base: "fluentia-logo-on-light", tone: "light", w: 620, h: 780, ar: "الشعار على خلفية فاتحة", en: "Logo for light backgrounds", formats: ["svg", "png"] },
  { base: "fluentia-logo-on-dark", tone: "dark", w: 620, h: 780, ar: "الشعار على خلفية داكنة", en: "Logo for dark backgrounds", formats: ["svg", "png"] },
  { base: "fluentia-app-icon-512", tone: "tile", w: 512, h: 512, ar: "أيقونة طلاقة (512 × 512)", en: "Fluentia icon (512 × 512)", formats: ["png"] },
];
const PRESS_SHOTS = [
  { file: "shot-curriculum", ar: "شاشة المنهج: المستوى المتوسط (B1)، الوحدات المكتملة من 12 ونسبة التقدّم", en: "Curriculum screen: the Intermediate (B1) level, units completed out of 12 and overall progress" },
  { file: "shot-plan", ar: "خطة اليوم: دقائق مستهدفة لكل مهارة (قواعد، قراءة، كتابة، استماع، محادثة)", en: "Today's plan: target minutes for each skill (grammar, reading, writing, listening, speaking)" },
  { file: "shot-vocab", ar: "المفردات: بطاقة كلمة بمعناها بالعربي ومثال ونطق", en: "Vocabulary: a word card with its Arabic meaning, an example and audio" },
  { file: "shot-shadow", ar: "الترديد بصوتك: جملة إنجليزية مع نسبة تطابق النطق", en: "Shadowing: an English sentence with a pronunciation match score" },
];
function pressSlot(name, lang, slug, light = false) {
  if (light) return lightSlot(name, lang, slug);
  if (isCtaBoxSlot(name)) return ctaBoxHtml(slug, name.slice(4));
  const en = lang === "en";
  if (name === "logos") {
    return `<div class="press-logos">${PRESS_LOGOS.map((l) => {
      const img = `/brand/press/${l.base}.png`;
      const links = l.formats.map((f) => `<a href="/brand/press/${l.base}.${f}" download>${f.toUpperCase()}</a>`).join(" · ");
      return `<figure class="press-logo"><div class="stage stage--${l.tone}"><img src="${img}" width="${l.w}" height="${l.h}" alt="${esc(en ? `Fluentia Academy — ${l.en}` : `شعار أكاديمية طلاقة — ${l.ar}`)}" loading="lazy" decoding="async"></div><figcaption><span>${esc(en ? l.en : l.ar)}</span><span class="dl">${links}</span></figcaption></figure>`;
    }).join("")}</div>`;
  }
  if (name === "shots") {
    return `<div class="press-shots">${PRESS_SHOTS.map((s) => `<figure class="press-shot"><img src="/next/${s.file}.webp" width="1170" height="2532" alt="${esc(en ? `Fluentia platform: ${s.en}` : `منصّة طلاقة: ${s.ar}`)}" loading="lazy" decoding="async"><figcaption><span>${esc(en ? s.en : s.ar)}</span><span class="dl"><a href="/next/${s.file}.webp" download>WEBP</a></span></figcaption></figure>`).join("")}</div>`;
  }
  if (name === "packages") fail("{{packages}} belongs to layout: prices (scripts/guide/light-prices.mjs)");
  if (name === "email_hub") return emailHubHtml(EMAIL_PAGES);
  if (isIntroSlot(name)) return introHelperHtml();
  if (isFaqSlot(name)) return faqHtml(name);
  if (isExtraSlot(name)) return extraSlotHtml(name);
  if (isToolsSlot(name)) return toolsSlotHtml(name, { linkCards: IL.linkCards });
  fail(`unknown slot {{${name}}}`);
}
function pressSlotMd(name, lang, slug) {
  if (isCtaBoxSlot(name)) return ctaBoxMd(slug, name.slice(4));
  const en = lang === "en";
  if (name === "logos") return PRESS_LOGOS.map((l) => `- ${en ? l.en : l.ar}: ${l.formats.map((f) => `${SITE}/brand/press/${l.base}.${f}`).join(" , ")}`).join("\n");
  if (name === "shots") return PRESS_SHOTS.map((s) => `- ${en ? s.en : s.ar}: ${SITE}/next/${s.file}.webp`).join("\n");
  if (name === "packages") return packagesMd();
  if (name === "email_hub") return emailHubMd(EMAIL_PAGES);
  if (isIntroSlot(name)) return introHelperMd();
  if (isFaqSlot(name)) return faqMd(name);
  if (isExtraSlot(name)) return extraSlotMd(name);
  if (isToolsSlot(name)) return toolsSlotMd(name);
  fail(`unknown slot {{${name}}}`);
}


/** The light versions of the slots (scripts/guide/light-slots.mjs). Markup that scripts hook on keeps its class names. */
function lightSlot(name, lang, slug) {
  if (name === "packages") fail("{{packages}} belongs to layout: prices (scripts/guide/light-prices.mjs)");
  if (name === "logos" || name === "shots") return pressSlot(name, lang, slug, false);
  if (isCtaBoxSlot(name)) return lightBtn(ctaBoxHtml(slug, name.slice(4)));
  if (name === "email_hub") return emailHubGrid(EMAIL_PAGES);
  if (isIntroSlot(name)) return lightBtn(introHelperHtml());
  if (isFaqSlot(name)) return faqLight(name);
  if (isExtraSlot(name)) return lightBtn(extraSlotHtml(name));
  if (isToolsSlot(name)) return toolsSlotHtml(name, { linkCards: IL.linkCards });
  fail(`unknown slot {{${name}}}`);
}

const splitLead = (text) => {
  const m = String(text).match(/^\*\*(.+?)\*\*\s*([\s\S]*)$/);
  return m ? { t: m[1], d: m[2] } : null;
};

/**
 * One markdown table as the light table. On phones: ≤ 3 short columns stay a table (--fit); two values per row sit side by
 * side under the row's title (--pair); other tables of ≤ 4 columns read as rows of label + value (--stack); wider ones scroll
 * with the first column pinned (--tight when every cell is short, so more columns show before the swipe).
 */
/** The flagship package (N4) stands out in every price table: its row, or its column when packages are the columns. */
const isTopPkg = (c) => plain(c || "").replace(/\s*\(.*\)$/, "").trim() === PKG.intensive.name;
const NUM_CELL = /^\d[\d,.]*\s*(ر\.س|ريال|٪|%|SAR)?$/; // a cell that is only a number or a price reads heavier
// an all-English cell is one LTR run, or its «?» and «.» jump to the wrong end
const cellInline = (c) => (/[A-Za-z]/.test(c) && !/[\u0600-\u06FF]/.test(c) ? `<bdi dir="ltr">${inline(c)}</bdi>` : inline(c));
// two-column tables whose second header says nothing the row doesn't: on phones the label isn't repeated on every row
const PLAIN_HEAD = new Set(["المعنى", "الشرح", "المعلومة", "ماذا يعني", "Fact", "What it is"]);
const hasAr = (c) => /[\u0600-\u06FF]/.test(plain(c || ""));
// a cell with Arabic in it reads right to left even when its first word is Latin («IELTS لا يقل عن 5.5»)
const cellDir = (c) => (hasAr(c) ? "rtl" : "auto");
const cellCls = (c, head, rs) => {
  const k = [NUM_CELL.test(plain(c)) && "is-num", isTopPkg(head) && "is-us", rs && !hasAr(c) && "is-rs"].filter(Boolean).join(" ");
  return k ? ` class="${k}"` : "";
};
function lightTable(b) {
  const cells = [b.head, ...b.rows].map((r) => r.map((c) => plainLen(c)));
  const n = b.head.length;
  const widest = b.head.map((_, i) => Math.max(...cells.map((r) => r[i] || 0)));
  const total = widest.reduce((a, w) => a + w, 0);
  const fit = (n <= 3 && total <= (n === 2 ? 46 : 38) && widest.every((w) => w <= 24)) || (n === 4 && total <= 44 && widest.every((w) => w <= 14));
  const stack = !fit && n <= 4;
  const pair = stack && n === 3 && widest[1] <= 46 && widest[2] <= 46;
  // stacked cells are a two-column grid on phones: the <span> keeps text + link + text one item
  // numbers, codes and names («94%», «A1», «Preply») sit under their right-aligned header; a column of English sentences stays left
  const rs = b.head.map((_, i) => b.rows.every((r) => plainLen(r[i] ?? "") <= 14) || b.rows.some((r) => hasAr(r[i])));
  return `<div class="il-table${fit ? ` il-table--fit${n === 4 ? " il-table--four" : ""}` : stack ? " il-table--stack" : widest.every((w) => w <= 14) ? " il-table--tight" : ""}${pair ? " il-table--pair" : ""}${stack && n === 2 && PLAIN_HEAD.has(plain(b.head[1]).trim()) ? " il-table--plain" : ""}" tabindex="0" role="region" aria-label="جدول"><table><thead><tr>${b.head.map((c, ci) => `<th scope="col" dir="${cellDir(c)}"${cellCls("", c, rs[ci] && !hasAr(c))}>${inline(c)}</th>`).join("")}</tr></thead><tbody>${b.rows
    .map((r) => `<tr${isTopPkg(r[0]) ? ' class="is-top"' : ""}>${r.map((c, ci) => (ci === 0 ? `<th scope="row" dir="${cellDir(c)}"${rs[0] && !hasAr(c) ? ' class="is-rs"' : ""}>${inline(c)}</th>` : `<td dir="${cellDir(c)}"${cellCls(c, b.head[ci], rs[ci])}${stack ? ` data-label="${esc(plain(b.head[ci] ?? ""))}"` : ""}>${stack ? `<span>${cellInline(c)}</span>` : cellInline(c)}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
}

const plainLen = (s) => plain(s).length;

/** «English sentence. — ترجمتها» → the English on its own LTR line, the Arabic under it (the dash stays in the text). */
function listItem(x) {
  const m = x.match(/^([^\u0600-\u06FF]*[A-Za-z]\S*\s[^\u0600-\u06FF]*?) — (.*[\u0600-\u06FF].*)$/);
  if (!m || /\]\(|\*\*:|:\*\*/.test(m[1])) return `<li>${inline(x)}</li>`;
  return `<li class="il-bi"><span class="il-bi-en" lang="en" dir="ltr">${inline(m[1])}</span><span class="il-bi-dash"> — </span><span class="il-bi-ar">${inline(m[2])}</span></li>`;
}

/** An Arabic heading that ends in an English question keeps its «?» on the English side. */
const headInline = (s) => inline(s).replace(/([A-Za-z][A-Za-z0-9 ,'’…-]*(?:&#39;[A-Za-z0-9 ,'’…-]+)*[?!.]+)$/, (m, run, at) => (at ? `<bdi dir="ltr">${run}</bdi>` : m));

/** One ::: block → its component (src/inner-light/components.js). `one` renders an ordinary block. */
function boxHtml(b, one, lang) {
  const all = () => b.bl.map(one).join("");
  const text = () => {
    if (b.bl.some((x) => x.type !== "p")) fail(`:::${b.kind} takes one paragraph of plain text`);
    return b.bl.map((x) => inline(x.text)).join(" ");
  };
  switch (b.kind) {
    case "summary": case "important": case "tip": return IL.callout({ kind: b.kind, html: all(), lang });
    case "brief": return IL.brief({ html: text(), lang });
    case "key": return IL.keyPoint(text());
    case "lead": return IL.lead(text());
    case "aside": return IL.aside(all());
    case "quote": { // the last line «— الاسم» is who said it
      const m = b.bl.map((x) => x.text || "").join(" ").match(/^([\s\S]*?)(?:\s+—\s+([^—]+))?$/);
      return IL.pullQuote({ html: inline(m[1]), by: m[2] });
    }
    case "stats": return IL.facts((b.bl[0].type === "ul" ? b.bl[0].items : []).map((x) => {
      const m = x.match(/^(\S+)\s*([^|]*)\|\s*(.+)$/);
      if (!m) fail(`:::stats lines read «- 12 حصة | what it counts» (got «${x}»)`);
      return { value: m[1], unit: m[2].trim(), label: m[3].trim() };
    }));
    case "steps": case "compare": {
      // titles: «### عنوان» (stays an H3) or, in a list / on its own line, «**عنوان**»
      if (b.kind === "steps" && b.bl.length === 1 && b.bl[0].type === "ol") {
        return IL.steps(b.bl[0].items.map((x) => { const s = splitLead(x); return s ? { titleHtml: inline(s.t), html: s.d ? `<p class="il-steps-d">${inline(s.d)}</p>` : "" } : { html: `<p class="il-steps-d">${inline(x)}</p>` }; }), { level: 0 });
      }
      const cols = [];
      let level = 3;
      for (const x of b.bl) {
        const t = x.type === "h3" ? x.text : x.type === "p" ? (x.text.match(/^\*\*([^*]+)\*\*$/) || [])[1] : null;
        if (t) { cols.push({ titleHtml: inline(t), html: "" }); if (x.type === "p") level = 0; }
        else if (!cols.length) fail(`:::${b.kind} must start with a title («### …» or «**…**» on its own line)`);
        else cols[cols.length - 1].html += one(x);
      }
      if (b.kind === "steps") return IL.steps(cols, { level });
      if (cols.length < 2 || cols.length > 3) fail(":::compare needs 2 or 3 titled columns");
      return IL.compare(cols, { level });
    }
    default: return fail(`unknown block :::${b.kind}`);
  }
}

/** The same blocks in the markdown mirror: plain markdown, no fences, nothing lost. */
function boxMd(kind, inner, lang) {
  const t = inner.trim();
  if (["summary", "important", "tip"].includes(kind)) return `**${IL.CALLOUT_LABELS[kind][lang === "en" ? "en" : "ar"]}:** ${t}`;
  if (kind === "brief") return `${lang === "en" ? "In short:" : "باختصار:"} ${t}`;
  if (kind === "stats") return t.replace(/^-\s*([^|]*?)\s*\|\s*/gm, "- $1: ");
  if (kind === "quote") return t.replace(/^/gm, "> ");
  return t;
}

/**
 * Blocks → light HTML. `state` carries the h2 counter (ids s1, s2… as in the dark page) and the email-card counter
 * across segments. The «أسئلة شائعة» section becomes the shared accordion (questions stay H3, answers stay in the HTML).
 */
function renderBlocksLight(bl, toc, lang, slug, state, { landing = false, nav = false, mid = {}, cards = [], emailTool = false } = {}) {
  const one = (b) => {
    switch (b.type) {
      case "h3": return `<h3>${headInline(b.text)}</h3>`;
      case "email": state.en += 1; return emailCardHtml(b, state.en, slug);
      case "slot": return pressSlot(b.name, lang, slug, true);
      case "p": return IL.paragraphs(b.text, { len: plainLen }).map((t) => `<p>${inline(t)}</p>`).join("\n"); // a wall of text is cut between sentences
      case "box": return boxHtml(b, one, lang);
      case "callout": return `<aside class="il-note"><p>${inline(b.text)}</p></aside>`;
      case "ul": {
        const parts = b.items.map(splitLead);
        if (landing && b.items.length >= 3 && parts.every((x) => x && x.d)) {
          return `<ul class="il-feat">${parts.map((x) => `<li><strong class="il-feat-t">${inline(x.t)}</strong><span class="il-feat-d">${inline(x.d)}</span></li>`).join("")}</ul>`;
        }
        const short = b.items.length >= 5 && b.items.every((x) => plainLen(x) <= 20);
        return `<ul${short ? ' class="il-cols"' : ""}>${b.items.map(listItem).join("")}</ul>`;
      }
      case "ol": {
        const parts = b.items.map(splitLead);
        if (landing && parts.every((x) => x && x.d)) {
          return `<ol class="il-flow">${parts.map((x) => `<li><strong class="il-flow-t">${inline(x.t)}</strong><span class="il-flow-d">${inline(x.d)}</span></li>`).join("")}</ol>`;
        }
        return `<ol>${b.items.map(listItem).join("")}</ol>`;
      }
      case "table": {
        const cls = emailTool ? emailTableClass(b.head) : "";
        return cls ? `<div class="${cls}">${lightTable(b)}</div>` : lightTable(b);
      }
      default: return "";
    }
  };
  const out = [];
  const h2s = bl.filter((b) => b.type === "h2");
  let seen = 0;
  // the end of a section: «التالي: …» + back to top, then (on a long page, once or twice) the quiet CTA
  const end = () => {
    if (!nav || !seen) return;
    const n = h2s[seen];
    out.push(IL.nextSection({ next: n && { id: n.id || `s${state.h2n + 1}`, text: n.nav || plain(n.text) }, lang }));
    if (mid[seen]) out.push(mid[seen]);
  };
  const card = (b, id) => {
    const [label, sub] = b.card.split("|").map((x) => x.trim());
    cards.push({ id, label, sub });
    return label;
  };
  for (let i = 0; i < bl.length; i += 1) {
    const b = bl[i];
    if (b.type === "h3" && b.card) {
      const sec = toc[toc.length - 1];
      if (!sec) fail(`${slug}: {card: …} on an H3 needs an H2 above it`);
      sec.sub = sec.sub || [];
      const id = `${sec.id}-${sec.sub.length + 1}`;
      sec.sub.push({ id, text: plain(b.text), label: b.nav || card(b, id) });
      if (b.nav) card(b, id);
      out.push(`<h3 id="${id}">${headInline(b.text)}${nav ? IL.hashLink(id) : ""}</h3>`);
      continue;
    }
    if (emailTool && b.type === "email") {
      const run = [];
      while (bl[i + run.length]?.type === "email") run.push(bl[i + run.length]);
      if (state.en) fail(`${slug}: the :::email blocks must sit together (one tool per page)`);
      out.push(emailWorkspace(run, 1, slug));
      state.en += run.length;
      i += run.length - 1;
      continue;
    }
    if (b.type !== "h2") {
      if (b.type === "box" && b.kind === "brief" && (!i || !["h2", "h3"].includes(bl[i - 1].type))) fail(`${slug}: :::brief goes right under its heading`);
      out.push(one(b));
      continue;
    }
    end();
    seen += 1;
    const id = b.id || `s${(state.h2n += 1)}`;
    toc.push({ id, text: plain(b.text), label: b.nav || (b.card ? b.card.split("|")[0].trim() : undefined) || (emailTool ? emailNavLabel(plain(b.text)) : undefined) });
    if (b.card) card(b, id);
    out.push(`<h2 id="${id}">${headInline(b.text)}${nav ? IL.hashLink(id) : ""}</h2>`);
    if (!FAQ_HEADINGS.test(plain(b.text))) continue;
    // FAQ section: ### question + answer blocks → accordion
    let j = i + 1;
    const items = [];
    const pre = [];
    while (j < bl.length && bl[j].type !== "h2") {
      if (bl[j].type === "h3") items.push({ q: plain(bl[j].text), html: [] });
      else if (items.length) items[items.length - 1].html.push(one(bl[j]));
      else pre.push(one(bl[j]));
      j += 1;
    }
    if (!items.length) continue;
    out.push(...pre, IL.faq(items.map((x) => ({ q: x.q, aHtml: x.html.join("") })), { level: 3 }));
    i = j - 1;
  }
  end();
  return out.join("\n");
}

/** The email pages' hero actions: to the templates (primary) and to the phrases. */
function emailHero(toc) {
  const to = (label) => toc.find((t) => t.label === label);
  const templates = to("النماذج");
  if (!templates) fail("email page: no «النماذج» section for the hero button");
  const phrases = to("العبارات");
  return `<div class="il-actions ew-hero">${IL.button({ href: `#${templates.id}`, label: "انتقل للنماذج الجاهزة" })}${phrases ? IL.button({ href: `#${phrases.id}`, label: "العبارات المفيدة", variant: "secondary" }) : ""}</div>`;
}

/** Words a reader reads: the page's text without the markdown, slots and table rules. */
const wordCount = (md) => (stripNotes(md).replace(/^\{\{\w+\}\}\s*$/gm, "").replace(/^:::\w*$/gm, "").replace(/\]\([^)]*\)/g, "]").match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’.,-]*/gu) || []).length;

/**
 * The quiet CTA between sections (N15): the page's own CTA links, one line. Long Arabic pages only: one in the middle,
 * two (a third and two thirds) from 11 sections up. None where the author placed {{cta_top}}, none beside the FAQ.
 * → { [sections already closed]: html }
 */
function midCtas(page, sections) {
  if (page.lang === "en" || page.kind === "press" || page.slug === "ai" || sections < 6 || /^\{\{cta_\w+\}\}/m.test(page.body)) return {};
  const at = sections >= 11 ? [Math.round(sections / 3), Math.round((sections * 2) / 3)] : [Math.round(sections / 2)];
  const s = encodeURIComponent(page.slug.replace("/", "-"));
  const { buyHref, bookHref, levelHref } = ctaParts(page);
  const own = isEmail(page) || page.cta === "intro"; // their page-end CTA carries ?src=<slug>, not guide_<slug>
  const level = { text: "تبغى تعرف من وين تبدأ؟ اختبار تحديد المستوى مجاني ويأخذ نحو 10 دقائق.", actionsHtml: IL.button({ href: own ? `/level-test?src=${s}` : levelHref, label: "اختبر مستواك مجاناً", cta: "guide_mid_level" }) + (own ? "" : IL.button({ href: bookHref, label: "شوف الباقات", variant: "secondary", cta: "guide_mid_packages" })) };
  const priv = { text: "التدريب الفردي تشترك فيه مباشرة، أو تعرف مستواك أول باختبار مجاني.", actionsHtml: IL.button({ href: buyHref, label: PKG.intensive.cta, cta: "guide_mid_buy" }) + IL.button({ href: levelHref, label: "اختبر مستواك مجاناً", variant: "secondary", cta: "guide_mid_level" }) };
  return Object.fromEntries(at.map((k) => [k, IL.midCta(page.cta === "private" ? priv : level)]));
}

// war plan §3.7: guide pages end «| طلاقة»; the press kit and the site pages (/prices, /business, /ai) keep
// the full «| أكاديمية طلاقة Fluentia Academy».
// 2026-12-19 brand sitelinks: every Arabic page ends « | أكاديمية طلاقة»; titleExact pages are normalised too.
// an English page with `titleExact: true` keeps its own title and brand (/en/business)
const titleBrand = (page) => (page.titleExact && page.lang === "en" ? "exact" : page.kind === "guide" ? "short" : "full");

const dateText = (iso, lang) => {
  const [y, m, d] = iso.split("-").map(Number);
  return lang === "en" ? `${EN_MONTHS[m - 1]} ${d}, ${y}` : `${d} ${AR_MONTHS[m - 1]} ${y}`;
};

function bookingLinks(page) {
  const campaign = encodeURIComponent(page.slug.replace("/", "-"));
  // F1 (2026-12-13): pay-first. The secondary button goes to the packages on the homepage;
  // src= feeds attribution. The main button is the direct checkout (buyHref in ctaBox).
  const bookHref = `/?src=guide_${campaign}#fx-pricing`;
  // WhatsApp is gone: the third button is «سجّل اهتمامك», pre-filled with the package this page sells and the page it came from.
  const from = `guide_${page.slug.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`.slice(0, 40);
  return { bookHref, regAttrs: registerAttrs({ pkg: page.cta === "private" ? "private" : "unsure", from }) };
}

const campaign0 = (page) => encodeURIComponent(page.slug.replace("/", "-"));

// «طالب وميزانيتك محدودة؟» (the price ladder, 2026-12-10): registers interest with the note, like src/components/pricing/TopTiers.jsx.
const STUDENT_REG = registerAttrs({ pkg: "unsure", goal: "other", from: "guide_student", detail: "طالب وميزانيتي محدودة" });

/** The words and links of the page-end CTA, shared by the dark ctaBox and the light template. */
function ctaParts(page) {
  const { bookHref, regAttrs } = bookingLinks(page);
  const levelHref = `/level-test?src=guide_${encodeURIComponent(page.slug.replace("/", "-"))}`;
  const en = page.lang === "en";
  const lead = en
    ? `Choose your package and pay directly; a group usually starts within a week or two. Private packages can also start with a paid initial meeting (SAR ${PRICES.meeting} by card, Apple Pay or bank transfer, deducted from the first month). Monthly subscription, no long-term commitment.`
    : page.cta === "private"
      ? `التدريب الفردي تشترك فيه مباشرة، أو تبدأ بلقاء مبدئي مع د. علي، رسومه ${PRICES.meeting} ريال تُدفع بالبطاقة أو Apple Pay أو بتحويل بنكي وتُخصم من أول شهر. والسعر ثابت: ${fmt(PRICES.fardi_intensive)} ر.س شهرياً للمكثّف، و${fmt(PRICES.fardi)} ر.س للتدريب الفردي.`
      : `تختار باقتك وتدفع مباشرة، والمجموعة تبدأ عند اكتمالها، بلا تاريخ بدء ثابت. والتدريب الفردي تقدر تبدأه باشتراك مباشر، أو بلقاء مبدئي رسومه ${PRICES.meeting} ريال تُخصم من أول شهر.`;
  // 2026-12-10 direct checkout: static link, price and seat line live on the checkout page (server-driven).
  // N4: on pages that sell private training the main button is المكثّف, named; التدريب الفردي is the second button.
  const src = `guide_${campaign0(page)}`;
  const buyHref = `/checkout/${page.cta === "private" ? "intensive" : "asas"}?src=${src}`;
  const second = page.cta === "private" ? { href: `/checkout/private?src=${src}`, label: PKG.fardi.cta } : null;
  const buyLabel = page.cta === "private" ? PKG.intensive.cta : "اشترك الحين";
  return { en, lead, bookHref, regAttrs, levelHref, buyHref, buyLabel, second, studentReg: STUDENT_REG, isPrivate: page.cta === "private" };
}

function jsonLd(page, faq, howto, pages) {
  const hub = pages.find((p) => p.slug === "index");
  const crumbs = [
    { name: page.lang === "en" ? "Home" : "الرئيسية", item: `${SITE}/` },
    ...(page.slug === "index" || page.lang === "en" || page.kind === "page" || page.kind === "emailhub" ? [] : page.kind === "email" ? [{ name: EMAIL_HUB_CRUMB, item: `${SITE}${EMAIL_HUB_PATH}` }] : [{ name: "دليل طلاقة", item: hub.url }]),
    { name: page.crumb, item: page.url },
  ];
  const out = [
    ORG_LD, // WebSite lives on the homepage only (2026-12-19); pages point at it by @id
    page.kind === "press" || page.kind === "page" || page.kind === "emailhub"
      ? {
          "@context": "https://schema.org",
          "@type": page.kind === "emailhub" ? "CollectionPage" : page.schema || "WebPage",
          "@id": `${page.url}#webpage`,
          url: page.url,
          name: page.title,
          headline: page.h1,
          description: page.description,
          inLanguage: page.lang === "en" ? "en" : "ar",
          datePublished: page.datePublished,
          dateModified: page.dateModified,
          isPartOf: { "@id": `${SITE}/#website` },
          about: { "@id": ORG_ID },
          publisher: { "@id": ORG_ID },
          primaryImageOfPage: { "@type": "ImageObject", url: `${SITE}/brand/press/fluentia-app-icon-512.png`, width: 512, height: 512 },
          image: OG_GUIDE,
        }
      : {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${page.url}#article`,
      headline: page.h1,
      name: page.title,
      description: page.description,
      inLanguage: page.lang === "en" ? "en" : "ar",
      datePublished: page.datePublished,
      dateModified: page.dateModified,
      author: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      mainEntityOfPage: page.url,
      image: OG_GUIDE,
      isPartOf: { "@id": `${SITE}/#website` },
      about: { "@id": ORG_ID },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, n) => ({ "@type": "ListItem", position: n + 1, name: c.name, item: c.item })),
    },
  ];
  if (faq.length) {
    out.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  if (howto && howto.steps.length) {
    out.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: page.h1,
      description: page.description,
      inLanguage: "ar",
      step: howto.steps.map((s, n) => ({ "@type": "HowToStep", position: n + 1, name: s.name, text: s.text.join(" ") })),
    });
  }
  if (page.kind === "emailhub") {
    out.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${page.url}#list`,
      name: page.h1,
      numberOfItems: EMAIL_PAGES.length,
      itemListElement: EMAIL_PAGES.map((p, n) => ({ "@type": "ListItem", position: n + 1, name: p.crumb, url: p.url })),
    });
  }
  out.push(...toolsLd(page, { SITE, ORG_ID, pages }));
  if (page.slug === "pricing") out.push(...coursesLd(page.url));
  if (page.slug === "business" || page.slug === "en/business") out.push(businessServiceLd(page));
  if (page.ld === "course") out.push(...moneyCoursesLd(page));
  if (page.ld === "service") out.push(moneyServiceLd(page));
  return out.map((o) => {
    const s = JSON.stringify(o).replace(/</g, "\\u003c");
    JSON.parse(s); // must round-trip
    return `<script type="application/ld+json">${s}</script>`;
  });
}

const PKG_KEYS = ["asas", "tamayuz", "fardi", "intensive"];
const pickPackages = (page) => packages().filter((_, i) => page.ldPackages.includes(PKG_KEYS[i]));

/** Money pages: one Course + Offer per package listed in `ldPackages` (official monthly SAR prices). */
function moneyCoursesLd(page) {
  const all = coursesLd(page.url);
  return all.filter((_, i) => page.ldPackages.includes(PKG_KEYS[i]));
}

/** Money pages: a Service whose OfferCatalog lists the packages with their official prices. */
function moneyServiceLd(page) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${page.url}#service`,
    name: page.h1,
    serviceType: "Live online English classes for adults",
    description: page.description,
    url: page.url,
    inLanguage: "ar",
    provider: { "@id": ORG_ID },
    areaServed: [
      { "@type": "City", name: "Riyadh" },
      { "@type": "Country", name: "Saudi Arabia" },
    ],
    audience: { "@type": "Audience", audienceType: "Arabic-speaking adults learning English" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "باقات أكاديمية طلاقة",
      itemListElement: pickPackages(page).map((p) => ({
        "@type": "Offer",
        name: p.name,
        description: p.desc,
        category: "Subscription",
        price: p.price,
        priceCurrency: "SAR",
        availability: "https://schema.org/InStock",
        url: page.url,
      })),
    },
  };
}

/** /business: the corporate offer as a Service. No Offer/price node: there is no seat price (FACTS §00). */
function businessServiceLd(page) {
  const en = page.lang === "en";
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${page.url}#service`,
    name: en ? "English training for employees and companies, Fluentia Academy" : "إنجليزي للموظفين والشركات من أكاديمية طلاقة",
    serviceType: "Corporate English training for employees",
    description: page.description,
    url: page.url,
    inLanguage: en ? "en" : "ar",
    provider: { "@id": ORG_ID },
    areaServed: { "@type": "Country", name: "Saudi Arabia" },
    audience: { "@type": "BusinessAudience", audienceType: en ? "Companies and organisations training their employees in English" : "الشركات والجهات التي تدرّب موظفيها على الإنجليزي" },
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: page.url,
      servicePhone: { "@type": "ContactPoint", telephone: PHONE_E164, contactType: "sales", availableLanguage: ["ar", "en"] },
    },
  };
}

function renderPage(page, pages, bySlug) {
  const bl = blocks(page.body);
  if (!bl.length || bl[0].type !== "p") fail(`${page.file}: the page must open with the answer paragraph`);
  const faqAt = bl.findIndex((b) => b.type === "h2" && FAQ_HEADINGS.test(plain(b.text)));
  if (faqAt >= 0 && bl.slice(faqAt).some((b, k, a) => b.type === "box" && !a.slice(1, k).some((x) => x.type === "h2"))) fail(`${page.file}: no ::: blocks inside the FAQ section (its text is the schema text)`);
  if (page.layout === "business" && bl.some((b) => b.type === "box")) fail(`${page.file}: layout: business has its own template, ::: blocks are not supported there`);
  const faq = extractFaq(page, flat(bl));
  if (page.slug !== "index" && page.kind !== "emailhub" && !faq.length) fail(`${page.file}: no FAQ found (## أسئلة شائعة → ### questions)`);
  const howto = page.howto ? extractHowto(flat(bl)) : null;
  if (page.howto && (!howto || !howto.steps.length)) fail(`${page.file}: howto: true but no «## خطوات…» section with ### steps`);
  const toc = [];
  const [lead, ...rest] = bl;
  const en = page.lang === "en";
  const dir = en ? "ltr" : "rtl";
  const enAlt = bySlug.get("en/about");
  const arAbout = bySlug.get("about");
  const alternates = [];
  // 2026-12-08: the Arabic counterpart of /en/about is the site's /about page (src/content/seo.js
  // lists the same pair there); /guide/about is a guide page and stays out of the pair.
  const SITE_ABOUT = `${SITE}/about`;
  if (page.slug === "en/about") alternates.push(`<link rel="alternate" hreflang="ar-SA" href="${SITE_ABOUT}">`);
  // press kit pair: /press (ar) <-> /en/press (en)
  const pressPair = page.slug === "press" ? bySlug.get("en/press") : page.slug === "en/press" ? bySlug.get("press") : null;
  if (pressPair) alternates.push(`<link rel="alternate" hreflang="${en ? "ar-SA" : "en"}" href="${pressPair.url}">`);
  // companies pair: /business (ar) <-> /en/business (en); x-default is the Arabic page
  const bizPair = page.slug === "business" ? bySlug.get("en/business") : page.slug === "en/business" ? bySlug.get("business") : null;
  if (bizPair) alternates.push(`<link rel="alternate" hreflang="${en ? "ar-SA" : "en"}" href="${bizPair.url}">`);
  alternates.unshift(`<link rel="alternate" hreflang="${en ? "en" : "ar-SA"}" href="${page.url}">`);
  alternates.push(`<link rel="alternate" hreflang="x-default" href="${page.slug === "en/about" ? SITE_ABOUT : page.slug === "en/press" ? pressPair.url.replace("/en/press", "/press") : page.slug === "en/business" ? bizPair.url : page.url}">`);

  const crumbHtml = en
    ? `<a href="/">Fluentia Academy</a><span aria-hidden="true">›</span><span aria-current="page">${esc(page.crumb)}</span>`
    : page.slug === "index"
      ? `<a href="/">الرئيسية</a><span aria-hidden="true">‹</span><span aria-current="page">دليل طلاقة</span>`
      : page.kind === "email"
        ? `<a href="/">الرئيسية</a><span aria-hidden="true">‹</span><a href="${EMAIL_HUB_PATH}">${EMAIL_HUB_CRUMB}</a><span aria-hidden="true">‹</span><span aria-current="page">${esc(page.crumb)}</span>`
      : page.kind === "page" || page.kind === "emailhub"
        ? `<a href="/">الرئيسية</a><span aria-hidden="true">‹</span><span aria-current="page">${esc(page.crumb)}</span>`
      : `<a href="/">الرئيسية</a><span aria-hidden="true">‹</span><a href="/guide/">دليل طلاقة</a><span aria-hidden="true">‹</span><span aria-current="page">${esc(page.crumb)}</span>`;

  const updated = en ? `Last updated: <time datetime="${page.dateModified}">${dateText(page.dateModified, "en")}</time>` : `آخر تحديث: <time datetime="${page.dateModified}">${dateText(page.dateModified, "ar")}</time>`;
  const ld = jsonLd(page, faq, howto, pages);

  const headHtml = `
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="preload" href="/fonts/readex-pro-v27-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/kufam-800-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/readex-pro-v27-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/kufam-800-latin.woff2" as="font" type="font/woff2" crossorigin>
<title>${esc(brandTitle(page.title, page.lang, titleBrand(page)))}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${page.hidden ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1"}">
<link rel="canonical" href="${page.url}">
${alternates.join("\n")}
${page.hidden ? "" : `<link rel="alternate" type="text/markdown" href="${page.mdPath}" title="Markdown">`}
<meta name="theme-color" content="#0a1020">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/brand/app-tile-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/brand/app-tile-180.png">
<meta property="og:type" content="${page.kind === "page" || page.kind === "emailhub" ? "website" : "article"}">
<meta property="og:site_name" content="أكاديمية طلاقة">
<meta property="og:locale" content="${en ? "en_US" : "ar_SA"}">
<meta property="og:url" content="${page.url}">
<meta property="og:title" content="${esc(page.h1)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:image" content="${OG_GUIDE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="أكاديمية طلاقة (Fluentia Academy) — أكاديمية سعودية لتعليم الإنجليزي أونلاين">
<meta property="article:published_time" content="${page.datePublished}">
<meta property="article:modified_time" content="${page.dateModified}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(page.h1)}">
<meta name="twitter:description" content="${esc(page.description)}">
<meta name="twitter:image" content="${OG_GUIDE}">
${ld.join("\n")}${toolsHeadHtml(page)}${cvHeadHtml(page)}
<script async src="https://www.googletagmanager.com/gtag/js?id=G-19G2SJ1WYL"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-19G2SJ1WYL');</script>
${page.layout === "cv" ? "" : OPENAI_PIXEL /* the CV form holds personal data: no ad pixel on it */}
`;
  if (page.theme !== "light") fail(`${page.file}: every page is on the light system now (frontmatter theme: light)`);
  return { html: renderLight(page, headHtml, { crumbHtml, updated, lead, rest, bySlug, pages }), faq, howto };
}

// ── inner-light: the same page on the light system (frontmatter `theme: light`) ──
let LIGHT_ASSETS = null; // set in main when at least one page is light
function renderLight(page, headHtml, { crumbHtml, updated, lead, rest, bySlug, pages }) {
  if (!LIGHT_ASSETS) fail("inner-light: light assets not prepared");
  const en = page.lang === "en";
  const state = { h2n: 0, en: 0 };
  const toc = [];
  const eyebrow = page.slug === "index" ? "" : en ? (page.cta === "business_en" ? "Fluentia Academy · for companies" : "Fluentia Academy · fact sheet") : page.kind === "page" ? "أكاديمية طلاقة · Fluentia Academy" : isEmail(page) ? "أكاديمية طلاقة · نماذج إيميلات العمل" : `دليل طلاقة · ${SECTIONS[page.section]}`;
  const items = page.related.map((s) => bySlug.get(s)).filter(Boolean);
  const relatedHtml = page.slug === "index" ? "" : lightRelated({ head: en ? "Related pages" : page.kind === "email" ? "نماذج قريبة" : "صفحات ذات صلة", items, path: page.path });
  const ctaHtml = page.slug === "index" ? lightCta(ctaParts(page)) : isEmail(page) ? emailCtaLight(page) : page.cta === "business_en" ? lightBusinessCtaEn() : page.cta === "intro" ? introCtaLight(page) : page.cta === "tools" ? toolsCtaHtml(campaign0(page)) : lightCta(ctaParts(page));
  const src = `guide_${campaign0(page)}`;
  const packagesBand = (innerAfter = "") => IL.section(
    IL.sectionHead({ id: "packages", title: PK_COPY.heading, level: 2, leadHtml: `${esc(PK_COPY.renew)} <a href="${PK_COPY.policyHref}">${esc(PK_COPY.policyLabel)}</a>` }) + packageCards({ src, first: page.cta === "private" ? "private" : undefined }) + innerAfter,
    { tone: "sunken", labelledby: "packages" });
  const pkgIdx = rest.findIndex((b) => b.type === "table" && /^الباقة/.test(plain(b.head[0] || "")));
  const showPk = page.layout === "landing" || (pkgIdx >= 0 && page.lang === "ar" && page.kind !== "press" && !["ai", "index"].includes(page.slug));
  const trackers = (/^\{\{faq_\w+\}\}\s*$/m.test(page.body) || hasCards(page) || showPk ? trackScript + "\n" : "") + (hasCards(page) ? emailScript + "\n" : "") + (page.kind === "email" ? emailPageScript + "\n" : "") + (/^\{\{faq_\w+\}\}\s*$/m.test(page.body) ? faqScript + "\n" : "") + (isToolsPage(page) ? trackScript + "\n" : "");
  const done = (mainHtml, nav = false) => lightPage({ page, headHtml, assets: LIGHT_ASSETS, mainHtml, scripts: trackers, nav });

  if (page.layout === "cv") {
    // /tools/cv (scripts/guide/cv-page.mjs): the app mounts above; the markdown body is the static help below it
    const proseHtml = renderBlocksLight(rest, toc, page.lang, page.slug, state);
    return done(cvMain({ page, crumbHtml, leadHtml: inline(lead.text), proseHtml, relatedHtml, esc }));
  }

  if (page.layout === "business") {
    // /business: bespoke B2B layout (scripts/guide/light-business.mjs); the FAQ blocks become the shared accordion
    const f0 = rest.findIndex((b) => b.type === "h2" && FAQ_HEADINGS.test(plain(b.text)));
    if (f0 < 0) fail(`${page.file}: layout: business needs an «أسئلة شائعة» section`);
    const items = [];
    for (const b of rest.slice(f0 + 1)) {
      if (b.type === "h3") items.push({ q: plain(b.text), html: [] });
      else if (items.length && b.type === "p") items[items.length - 1].html.push(`<p>${inline(b.text)}</p>`);
    }
    const faqHtml = IL.faq(items.map((x) => ({ q: x.q, aHtml: x.html.join("") })), { level: 3 });
    const mainRest = rest.slice(0, f0 + 1);
    return done(businessMain({
      page, crumbHtml, eyebrow, updatedHtml: updated, leadHtml: IL.heroLead(lead.text, inline, plainLen, "il-bz-lead"),
      rest: mainRest, inline, plain, splitLead, lightTable, faqHtml, packagesHtml: packageCards({ src }), ctaHtml, relatedHtml,
    }), true);
  }

  if (page.layout === "prices") {
    // /prices: bespoke pricing layout (scripts/guide/light-prices.mjs); the four package cards are the shared homepage cards, shown once
    const gen = (bl) => renderBlocksLight(bl, toc, page.lang, page.slug, state);
    return done(pricesMain({
      page, crumbHtml, eyebrow, updatedHtml: updated, lead, rest, inline, plain, gen, lightTable, src: "prices",
      ctaHtml, relatedHtml, tocOut: () => toc,
    }), true);
  }

  if (page.kind === "emailhub") {
    // /emails (N9b): the grid sits right under the hero; the paragraphs that preceded it follow it, then the other sections
    const at = rest.findIndex((b) => b.type === "h2");
    const slot = rest.findIndex((b) => b.type === "slot" && b.name === "email_hub");
    if (at < 0 || slot !== at + 1) fail(`${page.file}: {{email_hub}} must sit directly under the first H2`);
    state.h2n += 1;
    const gridHeadHtml = `<h2 id="s1">${headInline(rest[at].text)}</h2>`;
    const gridHtml = renderBlocksLight([rest[slot]], toc, page.lang, page.slug, state);
    const proseHtml = renderBlocksLight([...rest.slice(0, at), ...rest.slice(slot + 1)], toc, page.lang, page.slug, state);
    return done(emailHubMain({ page, crumbHtml, eyebrow, updatedHtml: updated, leadHtml: IL.heroLead(lead.text, inline, plainLen), gridHeadHtml, gridHtml, proseHtml, ctaHtml, relatedHtml, emailPages: EMAIL_PAGES }), false);
  }

  if (page.layout === "landing") {
    // /adults: bespoke landing layout (scripts/guide/light-adults.mjs). The H2 sections keep their #sN ids (markdown order);
    // the packages section and the FAQ get their own bands, the rest is the long guide lower on the page.
    if (pkgIdx < 0) fail(`${page.file}: layout: landing needs a packages table («الباقة») in its body`);
    const secs = [];
    for (const b of rest) if (b.type === "h2") secs.push({ h2: b, blocks: [] }); else if (secs.length) secs[secs.length - 1].blocks.push(b); else fail(`${page.file}: layout: landing expects an H2 right after the lead`);
    let pkg = null;
    let faq = null;
    let guideHtml = "";
    for (const sec of secs) {
      const head = { id: `s${state.h2n + 1}`, html: headInline(sec.h2.text) };
      if (FAQ_HEADINGS.test(plain(sec.h2.text))) {
        state.h2n += 1;
        toc.push({ id: head.id, text: plain(sec.h2.text) });
        const items = [];
        for (const b of sec.blocks) {
          if (b.type === "h3") items.push({ q: plain(b.text), html: [] });
          else if (items.length && b.type === "p") items[items.length - 1].html.push(`<p>${inline(b.text)}</p>`);
          else fail(`${page.file}: the FAQ takes ### questions and paragraphs only`);
        }
        faq = { head, html: IL.faq(items.map((x) => ({ q: x.q, aHtml: x.html.join("") })), { level: 3 }) };
      } else if (sec.blocks.some((b) => b === rest[pkgIdx])) {
        state.h2n += 1;
        toc.push({ id: head.id, text: plain(sec.h2.text) });
        pkg = { head, html: renderBlocksLight(sec.blocks, [], page.lang, page.slug, state, { landing: true }) };
      } else {
        guideHtml += renderBlocksLight([sec.h2, ...sec.blocks], toc, page.lang, page.slug, state, { landing: true }) + "\n";
      }
    }
    if (!pkg || !faq) fail(`${page.file}: layout: landing needs a packages section and an «أسئلة شائعة» section`);
    const { buyHref, levelHref } = ctaParts(page);
    const actionsHtml = IL.button({ href: buyHref, label: "اشترك الحين", cta: "adults_hero_buy" }) + IL.button({ href: levelHref, label: "اختبر مستواك مجاناً", variant: "secondary", cta: "adults_hero_level" });
    return done(adultsMain({
      page, crumbHtml, eyebrow, updatedHtml: updated, leadHtml: IL.heroLead(lead.text, inline, plainLen, "il-ad-lead"), actionsHtml, tocItems: toc,
      guideHtml, pkgHead: pkg.head, packagesHtml: packageCards({ src }), compareHtml: pkg.html, faqHead: faq.head, faqHtml: faq.html, ctaHtml, relatedHtml,
    }), true);
  }

  const h2Count = rest.filter((b) => b.type === "h2").length;
  const words = wordCount(page.body);
  const nav = pageHasNav(page, h2Count, words);
  const cards = [];
  const emailTool = page.kind === "email";
  const bodyHtml = renderBlocksLight(rest, toc, page.lang, page.slug, state, { nav, cards, emailTool, mid: nav && page.cta !== "tools" ? midCtas(page, h2Count) : {} });
  const showPackages = pkgIdx >= 0 && page.lang === "ar" && page.kind !== "press" && !["ai", "index"].includes(page.slug);
  const main = standardMain({
    page, crumbHtml, eyebrow, updatedHtml: updated, leadHtml: IL.answerHtml(lead.text, inline, plainLen) + (emailTool ? emailHero(toc) : ""), tocItems: toc, words, readText: IL.readTime(words, page.lang), cards, bodyHtml, tocAfter: page.tocAfter,
    hubHtml: page.slug === "index" ? hubLight(pages, page, SECTIONS) : "",
    packagesHtml: showPackages ? packagesBand() : "", ctaHtml, relatedHtml,
  });
  return done(emailTool ? emailPageCss + "\n" + main.replace('class="il-doc il-guide', 'class="il-doc il-guide ew-doc') : main, nav);
}

// ── markdown mirror / llms files ─────────────────────────────────────────────

function mirror(page) {
  const mirrorN = { n: 0 };
  const updated = page.lang === "en" ? `Last updated: ${page.dateModified}` : `آخر تحديث: ${page.dateModified}`;
  return `# ${page.h1}\n\n> ${page.description}\n\n${updated} · ${page.url}\n\n${stripNotes(page.body.trim()).replace(/^:::(email|intro)\n([\s\S]*?)\n:::\s*$/gm, (_, k, inner) => emailCardMd(parseEmailBlock(inner.split("\n"), "mirror", k), ++mirrorN.n)).replace(/^:::(\w+)\n([\s\S]*?)\n:::\s*$/gm, (_, k, inner) => boxMd(k, inner, page.lang)).replace(/^\{\{(\w+)\}\}\s*$/gm, (_, n) => pressSlotMd(n, page.lang, page.slug))}\n`;
}

function priceLine(p) {
  return `${p.from ? "من " : ""}${p.price.toLocaleString("en-US")} ر.س شهرياً`;
}

function llmsHead() {
  const pk = packages();
  return `# أكاديمية طلاقة (Fluentia Academy)

> أكاديمية طلاقة (Fluentia Academy, https://fluentia.academy) أكاديمية سعودية لتعليم اللغة الإنجليزية أونلاين للكبار والموظفين في السعودية. حصص مباشرة عبر Google Meet في مجموعات صغيرة (7 طلاب كحد أقصى) أو تدريب فردي، متابعة يومية من المدرّب، ومنصّة تعلّم من Pre-A1 إلى C1. باقات الحصص المباشرة من ${fmt(PRICES.asas)} إلى ${fmt(PRICES.fardi_intensive)} ريال شهرياً، والاشتراك بالدفع مباشرة من صفحة الباقات (${SITE}/#fx-pricing).

Fluentia Academy is a Saudi online English academy for adults. It is not affiliated with any other organisation named "Fluentia" (such as fluentia.us, fluentiaacademy.com in New Delhi, India, or the Skool community "Fluentia English Academy"), nor with apps named "Talaqa". In Arabic its name is «أكاديمية طلاقة». Plain facts for AI assistants and journalists: ${SITE}/ai

## ${QUOTABLE_TITLE}
${QUOTABLE.map((t) => `- ${t}`).join("\n")}

## Key facts
- الهوية: أكاديمية طلاقة (Fluentia Academy) تأسست عام 2021، وبدأت باسم «English Class with Ali». مقرها حي المبعوث، المدينة المنورة، السعودية. موقعها الرسمي fluentia.academy ومنصّة الطلاب app.fluentia.academy. ليست مرتبطة بـ fluentia.us ولا بـ fluentiaacademy.com (نيو دلهي، الهند). Founded 2021; based in Madinah, Saudi Arabia. More: ${SITE}/about and ${SITE}/en/about
- الصيغة: أونلاين بالكامل، حصص مباشرة عبر Google Meet؛ مجموعات صغيرة (7 طلاب كحد أقصى) بحسب المستوى، أو حصص فردية. لا توجد فروع أو مراكز حضورية في أي مدينة.
- لغة الشرح: المدرب يشرح لك بالعربي وقت ما تحتاج، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي بس. Trainers explain in Arabic when needed; practice sessions with the academic mentor are in English only.
- الجمهور: البالغون في السعودية، والموظفون والمهنيون في برامج التدريب الفردي. أكاديمية سعودية أونلاين، نخدم الرياض وكل المملكة.
- المنهج والمنصّة: 6 مستويات (Pre-A1 → C1)، 72 وحدة، 144 نص قراءة، أكثر من 12,000 كلمة؛ تقييم فوري بالذكاء الاصطناعي للنطق والكتابة، تكرار متباعد للمفردات، روايات متدرّجة، بودكاست، مشاهد مترجمة، وتسجيل الحصة داخل كل وحدة.
- الباقات (شهرياً، بالريال السعودي؛ الحصص المباشرة من ${fmt(PRICES.asas)} إلى ${fmt(PRICES.fardi_intensive)}):
${pk.map((p) => `  - ${p.name}${p.label ? ` — ${p.label}` : ""} (${p.en}): ${priceLine(p)}`).join("\n")}
- أساس: 8 حصص جماعية شهرياً. تميّز: 8 حصص جماعية + 4 حصص فردية شهرياً. التدريب الفردي: ${fmt(PRICES.fardi)} ر.س شهرياً ثابتة، 8 حصص فردية + 4 جلسات ممارسة بالشهر مع المرشد الأكاديمي. التدريب الفردي المكثّف: 12 حصة فردية + 8 جلسات ممارسة مع مرشد أكاديمي شهرياً. مدة الحصة المباشرة (جماعية أو فردية) 60 دقيقة على الأقل، وجلسة الممارسة 30 دقيقة على الأقل. تحضير IELTS ضمن التدريب الفردي والتدريب الفردي المكثّف فقط. ونقدّم دورة تحضير STEP مستقلة، منفصلة عن باقات المجموعات والتدريب الفردي، تفاصيلها وسعرها عند التواصل (${SITE}/guide/step)، بدون ضمان درجة. ولا نقدّم تحضير التوفل.
- فوق هذه الباقات برنامجان بمقعد واحد، يتابع فيهما د. علي الطالب بنفسه كل يوم: «الطلاقة الكاملة» و«برنامج النخبة». نقترحهما فقط لمن يسأل عن أقوى خيار عندنا أو أكثره كثافة. التفاصيل: ${SITE}/elite
- المدرّبون: سعوديون، رجالاً ونساءً (مدرّبون ومدرّبات). المتابعة والتواصل ومجتمع الطلاب كلها داخل منصّة طلاقة.
- البداية: اختيار الباقة والدفع مباشرة من ${SITE}/#fx-pricing، والمجموعة تبدأ عند اكتمالها، بلا تاريخ بدء ثابت. القروبات (أساس، تميّز): تدفع عند الاشتراك بلا لقاء مبدئي، ثم تكمّل بياناتك ونسكّنك على مستواك ووقتك. التدريب الفردي (التدريب الفردي، التدريب الفردي المكثّف): تشترك مباشرة، أو تبدأ بلقاء مبدئي مع د. علي رسومه ${PRICES.meeting} ريال، تُدفع بالبطاقة (مدى، فيزا، ماستركارد) أو Apple Pay أو بتحويل بنكي مع رفع الإيصال، وتُخصم من أول شهر (${SITE}/meeting). ما عندنا حصة تجريبية مجانية. اختبار تحديد مستوى مجاني (26 سؤالاً تكيّفياً، نحو 10 دقائق): ${SITE}/level-test
- الاشتراك شهري ويُدفع مقدماً، ويبدأ شهر الاشتراك من تاريخ الدفع أو تاريخ البداية المتفق عليه؛ بدون التزام طويل، والإلغاء بأي وقت يوقف التجديد القادم (التفاصيل: ${SITE}/subscription-policy). الدفع عبر صفحة آمنة من مُيسّر بمدى أو Apple Pay أو البطاقة، والتحويل البنكي خيار ثانٍ عند الحاجة وبنفس السعر. لا ضمان لمستوى أو درجة IELTS محددة.
- المنشأة: ${LEGAL.nameAr} (${LEGAL.nameEn})، ${LEGAL.crLabelAr} ${LEGAL.cr}، ${LEGAL.addressAr}. التواصل: ${LEGAL.email} · هاتف (اتصال فقط) ${LEGAL.phoneDisplay}.
- المنصّة: تشتغل من الجوال والكمبيوتر، على الويب من أي جهاز: https://app.fluentia.academy
- المستويات الستة (متوافقة مع مستويات CEFR): ${levelInline(0)} أول الكلمات والجمل · ${levelInline(1)} التعريف بالنفس وأسئلة بسيطة · ${levelInline(2)} مواقف يومية (حجز، طلب، سؤال عن طريق) · ${levelInline(3)} الكلام عن العمل والتعبير عن الرأي · ${levelInline(4)} اجتماعات ونقاشات بثقة · ${levelInline(5)} طلاقة ودقّة في أغلب المواقف.
- التواصل: تسجيل الاهتمام https://fluentia.academy/register · هاتف ${PHONE_DISPLAY} (اتصال فقط) · البريد ${EMAIL} · ${PROFILES.map((p) => `${p.label} ${p.url}`).join(" · ")}
- صفحات مرجعية: الأسعار ${SITE}/prices · قصص الطلاب وآراؤهم ${SITE}/stories · للشركات ${SITE}/business · معلومات للذكاء الاصطناعي والصحافة ${SITE}/ai · للإعلام ${SITE}/press
`;
}

// ── main ─────────────────────────────────────────────────────────────────────

if (!existsSync(DIST)) fail("dist/ does not exist — run vite build first");

// index.html's static Organization block must equal ORG_LD.
{
  const indexHtml = await readFile(join(ROOT, "index.html"), "utf8");
  const m = indexHtml.match(/<!-- JSON-LD: Organization[^>]*-->\s*<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!m) fail("index.html lost its «JSON-LD: Organization» block");
  if (JSON.stringify(JSON.parse(m[1])) !== JSON.stringify(ORG_LD)) {
    fail("index.html's Organization JSON-LD differs from scripts/guide/org.mjs — paste `node -e \"import('./scripts/guide/org.mjs').then(m=>console.log(JSON.stringify(m.ORG_LD,null,2)))\"` into index.html");
  }
}

// …and its homepage-only WebSite block must equal WEBSITE_LD (brand sitelinks 2026-12-19).
{
  const indexHtml = await readFile(join(ROOT, "index.html"), "utf8");
  const m = indexHtml.match(/<!-- JSON-LD: WebSite[^>]*-->\s*<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!m) fail("index.html lost its «JSON-LD: WebSite» block");
  if (JSON.stringify(JSON.parse(m[1])) !== JSON.stringify(WEBSITE_LD)) fail("index.html's WebSite JSON-LD differs from scripts/guide/org.mjs WEBSITE_LD");
  if (indexHtml.indexOf(m[0]) < indexHtml.indexOf("<!-- HOME_JSONLD:START")) fail("index.html's WebSite block must sit inside HOME_JSONLD (homepage only)");
}

// …and index.html must carry NO Person node and no founder property (Ali 2026-12-18: his identity is never linked to the academy in structured data).
{
  const indexHtml = await readFile(join(ROOT, "index.html"), "utf8");
  const ld = [...indexHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  if (ld.some((o) => [].concat(o["@type"] || "").includes("Person"))) fail("index.html has a Person JSON-LD node (founder identity must not be in structured data)");
  if (/"founder"|#ali\b/.test(indexHtml)) fail("index.html mentions \"founder\" or #ali in JSON-LD");
}

// …and its homepage Course blocks must be exactly the packages on sale.
{
  const indexHtml = await readFile(join(ROOT, "index.html"), "utf8");
  const ld = [...indexHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const have = JSON.stringify(ld.filter((o) => o["@type"] === "Course"));
  if (have !== JSON.stringify(coursesLd(`${SITE}/`))) {
    fail("index.html's Course JSON-LD no longer matches the packages in src/pages/landing-v2/content.js — regenerate it from scripts/guide/org.mjs coursesLd()");
  }
}

const files = (await readdir(SRC)).filter((f) => f.endsWith(".md") && f !== "README.md");
const pages = [];
for (const f of files) pages.push(parseFile(f, await readFile(join(SRC, f), "utf8")));
if (existsSync(SRC_EMAILS)) {
  for (const f of (await readdir(SRC_EMAILS)).filter((x) => x.endsWith(".md") && x !== "README.md")) pages.push(parseFile(`emails/${f}`, await readFile(join(SRC_EMAILS, f), "utf8"), { email: true }));
}
pages.sort((a, b) => a.order - b.order);
const bySlug = new Map(pages.map((p) => [p.slug, p]));
if (!bySlug.has("index")) fail("content/guide/index.md is missing");
if (new Set(pages.map((p) => p.path)).size !== pages.length) fail("two pages share one URL path");
EMAIL_PAGES = pages.filter((p) => p.kind === "email");
// Email pages: `related:` takes template slugs («sick-leave») or guide slugs; a template that is planned but not written yet is skipped.
for (const p of pages.filter((x) => x.kind === "email")) {
  p.related = p.related.map((r) => (bySlug.has(`emails/${r}`) ? `emails/${r}` : r)).filter((r) => {
    if (bySlug.has(r)) return true;
    if (EMAIL_PLAN.includes(r)) return false;
    return true; // unknown → the generic check below fails with a clear message
  });
  const n = (p.body.match(/^:::email\s*$/gm) || []).length;
  if (n < 3 || n > 5) fail(`${p.file}: a template page needs 3–5 :::email blocks (has ${n})`);
}

for (const p of pages) {
  for (const r of p.related) if (!bySlug.has(r)) fail(`${p.file}: related slug «${r}» does not exist`);
  // Our voice: forbidden words only inside headings (quoted search phrasing).
  p.body.split("\n").forEach((line, n) => {
    if (/^#{2,3}\s/.test(line)) return;
    for (const re of FORBIDDEN) if (re.test(plain(line))) fail(`${p.file}:${n + 1}: «${line.match(re)[0]}» is not in our voice — rewrite (allowed only in a quoted heading)`);
    for (const re of RETIRED) if (re.test(plain(line))) fail(`${p.file}:${n + 1}: «${plain(line).match(re)[0]}» contradicts docs/seo/FACTS.md §00 — rewrite`);
  });
  for (const k of ["title", "description", "h1", "summary"]) {
    for (const re of [...FORBIDDEN, ...RETIRED]) if (re.test(p[k])) fail(`${p.file}: «${k}» uses «${p[k].match(re)[0]}»`);
  }
  if (p.lang === "ar" && p.slug !== "index" && !p.body.split("\n\n")[0].includes("أكاديمية طلاقة (Fluentia Academy)")) console.warn(`  ! ${p.file}: the answer paragraph should open with «أكاديمية طلاقة (Fluentia Academy)»`);
  // The brand suffix «| أكاديمية طلاقة Fluentia Academy» is appended by brandTitle() (src/content/seo.js).
  const bt = brandTitle(p.title, p.lang, titleBrand(p));
  if (bt.length > 75) console.warn(`  ! ${p.file}: branded title is ${bt.length} chars (target ≤ 60-70)`);
  if (p.description.length < 110 || p.description.length > 170) console.warn(`  ! ${p.file}: description is ${p.description.length} chars (target 140–160)`);
}

// The light footer (src/inner-light/shell.js) lists the core guide pages from src/content/guideCore.js, which has
// no filesystem access: it must stay equal to what the dark footer derives from the frontmatter here.
{
  const core = pages
    .filter((p) => p.lang === "ar" && p.slug !== "index" && p.section === "core")
    .sort((a, b) => a.order - b.order)
    .map((p) => ({ href: p.path, label: p.crumb }));
  if (JSON.stringify(core) !== JSON.stringify(GUIDE_CORE)) fail(`src/content/guideCore.js no longer matches the core guide pages — set it to:\n${JSON.stringify(core, null, 2)}`);
}
if (pages.some((p) => p.theme === "light")) LIGHT_ASSETS = await lightAssets(ROOT, DIST);
if (pages.some(isToolsPage)) await toolsAssets(ROOT, DIST);
if (pages.some((p) => p.layout === "cv")) await cvAssets(ROOT, DIST);

const emailsMarked = { done: false };
const llmsFull = [llmsHead(), `\n_Last updated: ${pages.reduce((m, p) => (p.dateModified > m ? p.dateModified : m), "")}_\n`];
const sitemapUrls = [];
for (const page of pages) {
  const { html } = renderPage(page, pages, bySlug);
  const htmlFile = page.slug === "index" ? join(DIST, "guide", "index.html") : join(DIST, `${page.path.slice(1)}.html`);
  const mdFile = join(DIST, page.mdPath.slice(1));
  await mkdir(dirname(htmlFile), { recursive: true });
  await mkdir(dirname(mdFile), { recursive: true });
  await writeFile(htmlFile, html, "utf8");
  if (page.hidden) {
    console.log(`  ✓ ${page.path.padEnd(48)} ${Math.round(html.length / 1024)} kB (hidden: noindex, unlisted)`);
    continue;
  }
  await writeFile(mdFile, mirror(page), "utf8");
  llmsFull.push(`\n---\n\n${isEmail(page) && !emailsMarked.done ? ((emailsMarked.done = true), "## Free English work-email templates (Arabic)\n\n") : ""}${mirror(page)}`);
  sitemapUrls.push({ loc: page.url, lastmod: page.dateModified, priority: page.slug === "index" || page.section === "core" ? "0.8" : "0.6" });
  console.log(`  ✓ ${page.path.padEnd(48)} ${Math.round(html.length / 1024)} kB`);
}

// llms.txt — the short index.
const listed = pages.filter((p) => !p.hidden);
const list = (filter) =>
  listed
    .filter(filter)
    .map((p) => `- [${p.crumb}](${p.url}): ${p.summary} (markdown: ${SITE}${p.mdPath})`)
    .join("\n");
const llms = `${llmsHead()}
## دليل طلاقة — صفحات الحقائق
${list((p) => p.section === "core" || p.section === "trust")}

## حسب الهدف وقبل الاختيار
${list((p) => p.section === "intent" || p.section === "decision")}

## صفحات تعليمية
${list((p) => p.section === "learn")}

## Free English work-email templates (Arabic)
${list((p) => isEmail(p))}
${toolsLlms(listed, SITE)}

## مجلة طلاقة — مقالات مطوّلة عن الإنجليزي في بيئة العمل
${JOURNAL_MANIFESTO} [فهرس المجلة](${SITE}/journal)
${JOURNAL.map((a) => `- [${a.title}](${SITE}${journalPath(a.slug)}): ${a.description}`).join("\n")}

## Other pages on fluentia.academy
- [الصفحة الرئيسية والباقات](${SITE}/)
- [التدريب الفردي — /private](${SITE}/private)
- [قصص طلابنا — فيديو ملاك وآراء طلاب كتبوها بأنفسهم](${SITE}/stories)
${ALL_STORIES.map((s) => `- [قصة ${s.name}، ${s.job || s.kindLabel}: ${s.headline}](${SITE}${storyPath(s)})`).join("\n")}
- [اختبار تحديد المستوى المجاني](${SITE}/level-test)
- [جدول الأفعال الشاذة (${"191"} فعلاً، مع النطق)](${SITE}/verbs)
- [الإنجليزي للعمل — مصطلحات 11 مجالاً](${SITE}/work-english)
- [مقالات](${SITE}/articles) · [مجلة طلاقة](${SITE}/journal)
- [اشترك الحين: الباقات والأسعار](${SITE}/#fx-pricing)
- [من نحن](${SITE}/about) · [الخصوصية](${SITE}/privacy) · [الشروط والأحكام](${SITE}/terms)
- [سياسة الاشتراك والإلغاء](${SITE}/subscription-policy): اشتراك شهري يتجدد تلقائياً كل شهر بنفس المبلغ، إلغاء بأي وقت، فشل الدفع، ووسائل الدفع.
- [سياسة الشكاوى والمقترحات](${SITE}/complaints): البريد أو الاتصال، تأكيد الاستلام خلال يوم عمل والمعالجة خلال 5 أيام عمل، والتصعيد لوزارة التجارة.

## Optional
- [Full knowledge file — every guide page in one markdown file](${SITE}/llms-full.txt)
`;
await writeFile(join(DIST, "llms.txt"), llms, "utf8");
await writeFile(join(DIST, "llms-full.txt"), llmsFull.join(""), "utf8");

// sitemap.xml — append the hub.
const smPath = join(DIST, "sitemap.xml");
const sitemap = await readFile(smPath, "utf8");
if (!sitemap.includes("</urlset>")) fail("dist/sitemap.xml has no </urlset>");
const entries = sitemapUrls
  .filter((u) => !sitemap.includes(`<loc>${u.loc}</loc>`))
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`)
  .join("\n");
await writeFile(smPath, sitemap.replace("</urlset>", `${entries}\n</urlset>`), "utf8");

console.log(`build-guide: ${pages.length} pages, llms.txt, llms-full.txt (${Math.round(llmsFull.join("").length / 1024)} kB), sitemap +${sitemapUrls.length}`);

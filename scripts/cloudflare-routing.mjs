/**
 * cloudflare-routing — generate dist/_redirects, and prove that every route in
 * the router is accounted for by one of the three mechanisms Cloudflare Pages
 * gives us.
 *
 * WHY THIS EXISTS AT ALL — Cloudflare's _redirects is NOT Vercel's rewrites
 *   Vercel checks the filesystem FIRST and only then applies a rewrite, which is
 *   what lets vercel.json carry a bare `/(.*) → /app-shell.html` catch-all next
 *   to a dist/ full of real files. Cloudflare is the opposite: "Redirects are
 *   always followed, regardless of whether or not an asset matches the incoming
 *   request." A `/*` rule here would serve HTML for every file in /assets/ and
 *   every .webp under /tour/. So there is no catch-all in this file. Instead:
 *
 *   1. PRERENDERED routes need no rule at all. Pages already serves /about from
 *      dist/about.html — extension-less resolution is built in.
 *   2. CLIENT_ONLY_ROUTES get one explicit 200-rewrite each to the empty shell.
 *      They must NOT fall through to index.html, which now holds the homepage's
 *      prerendered markup: the homepage must never flash on /w.
 *   3. Everything unknown lands on dist/404.html, which is a copy of the empty
 *      shell. Same page the SPA already renders for an unknown path, now with a
 *      404 status instead of Vercel's 200 — which is the correct answer, and is
 *      also what keeps a deleted /assets/*.js chunk a 404 instead of an HTML
 *      body served as JavaScript.
 *
 *   /tour/* is the one case none of these three can express, because its client
 *   routes (/tour/unit/reading) and its media (/tour/unit/cover.webp) share a
 *   prefix. It is handled by functions/tour/[[path]].js.
 *
 * DRIFT IS A BUILD FAILURE, not a surprise in production: assertRouterClassified()
 * reads src/App.jsx and fails the build if a <Route> appears that is neither
 * prerendered, nor listed here, nor a redirect, nor the catch-all.
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { PRERENDER_ROUTES } from "../src/content/seo.js";
import { RETIRED_ARTICLES } from "../src/content/articles.js";
import { WORK_HUB_PATH } from "../src/content/workEnglish.js";
import { HOME_PREVIEW_ROUTES } from "../src/pages/landing-preview/routes.js";
import { isLightShell } from "../src/inner-light/routes.js";
import { prerenderedPaths } from "./sync-vercel-rewrites.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Routes the router owns that have NO prerendered .html twin. Each one gets an
 * explicit 200-rewrite to the empty shell.
 *
 * /w is the one that actually matters: it is the WhatsApp redirector handed out
 * in ads, so it must answer 200 with a working page, not a 404.
 */
export const CLIENT_ONLY_ROUTES = [
  "/aurora",
  "/cine",
  "/cine2",
  "/partners/submitted",
  "/v2",
  "/v4",
  "/w",
  // 2026-12-10 direct checkout: /checkout/welcome (the /checkout/<pkg> pages are prerendered). noindex.
  "/checkout/welcome",
  // /checkout/test is the hidden admin-only 1 SAR page (shell, noindex). The four package pages are PRERENDERED
  // (src/content/seo.js) so crawlers get their own og tags: no /checkout/* wildcard rewrite, which would beat them.
  "/checkout/test",
  // WA-LINK 2026-12-10: /checkout/pay?o=<token> = a per-lead link for an agreed monthly amount (shell, noindex).
  "/checkout/pay",
  // 2026-12-10 top tiers: /checkout/elite and /checkout/full-fluency are client-only shells (noindex, not in checkoutOg.js):
  // their link preview lives on /elite. Without these rules they would answer the 404 shell.
  "/checkout/elite",
  "/checkout/full-fluency",
  // 2026-12-24 self-study programs: shells too (noindex). Their link preview lives on the program's own page.
  "/checkout/step",
  "/checkout/ielts",
  // 2026-11-25 «لا حجز ذاتي»: old booking-style URLs → the neutral note (RequestReceivedPage.jsx). noindex.
  "/book",
  "/booking",
  "/meetings",
  "/interview",
  "/schedule",
  "/appointment",
  // Homepage visual-direction previews (/preview, /preview/a|b|c): client-rendered,
  // noindex (meta + the X-Robots-Tag in public/_headers), never in the sitemap.
  ...HOME_PREVIEW_ROUTES,
  // /home-dark (the previous dark homepage, rollback target) is NOT here: it is prerendered via PAGE_SEO (noindex,
  // nofollow) so it paints like the original. /preview-light is a 301 to `/` (REDIRECTS).
];

/**
 * vercel.json's two host-independent redirects.
 *
 * 308, not 301: `"permanent": true` makes Vercel answer 308, and that is what
 * production serves today (measured, not assumed — curl on the live site).
 * 301 would let a client downgrade the follow-up request to GET; 308 forbids it.
 * Keeping the number identical is the whole point of a hosting move.
 */
export const REDIRECTS = [
  { from: "/test", to: "/level-test", status: 308 },
  { from: "/legacy", to: "/", status: 308 },
  // The cinematic landing previewed at /next IS the homepage since 2026-09-27.
  // One canonical URL; Pages carries the query string across the redirect.
  { from: "/next", to: "/", status: 301 },
  // 2026-12-15 (homepage swap phase 3): the approved light preview IS the homepage now. Pages carries the query string
  // (UTMs, ?h=b, ttclid) across the 301.
  { from: "/preview-light", to: "/", status: 301 },
  // Short, searchable URL for the exam guide (Google Trends SA: «ايلتس» is typed far more than the guide slug).
  // /step left this list on 2026-12-25: it is the STEP program's own page now, and it links to the guide.
  { from: "/ielts", to: "/guide/ielts", status: 301 },
  // «مجلة طلاقة» art-direction previews, retired 2026-11-12 when «معرض»
  // (Gallery) became the journal's design. Old shared links land on /journal.
  { from: "/journal/preview", to: "/journal", status: 301 },
  { from: "/journal/preview/*", to: "/journal", status: 301 },
  // v1.4 P8: fluentia.academy/invite is a universal link into the iPhone app (the signed-in person's own invite
  // page). Without the app it goes to the same page on the web platform. 302: the target is a signed-in page.
  { from: "/invite", to: "https://app.fluentia.academy/invite", status: 302 },
  // 2026-12-09 Moyasar P2: the group payment page and the enrolment page live on the app. Sales shares the short
  // fluentia.academy URL (with ?lead=...), so it must reach the app WITH its query string (Pages carries it across).
  { from: "/join/group", to: "https://app.fluentia.academy/join/group", status: 301 },
  { from: "/join/group/*", to: "https://app.fluentia.academy/join/group/:splat", status: 301 },
  { from: "/enroll-b", to: "https://app.fluentia.academy/enroll-b", status: 301 },
  { from: "/enroll-b/*", to: "https://app.fluentia.academy/enroll-b/:splat", status: 301 },
  // 2026-12-06 (paid-meeting polish): /packages and /pricing are typed and shared but 404'd. Exact paths only:
  // the brochures at /packages/*.pdf are static files and keep serving.
  { from: "/packages", to: "/#packages", status: 301 },
  // 2026-12-15 (homepage swap phase 2): the waiting-list application is removed. /join, /apply and /start (all three
  // rendered the same application) land on the homepage's packages; Pages carries the query string (UTMs) across.
  // Exact paths only: /join/group*, /join/meeting/*, /start/form, /start-v1 are other things and keep their own rules/routes.
  { from: "/join", to: "/#packages", status: 301 },
  { from: "/apply", to: "/#packages", status: 301 },
  { from: "/start", to: "/#packages", status: 301 },
  // 2026-12-25: old pages that still showed «VIP». 302, so a rollback is not stuck in browser caches; the page source
  // stays in src/. Pages carries the query string (UTMs, ?ref=) across.
  { from: "/v1", to: "/", status: 302 },
  { from: "/v5", to: "/", status: 302 },
  { from: "/classic", to: "/", status: 302 },
  { from: "/ascent", to: "/", status: 302 },
  { from: "/journey", to: "/", status: 302 },
  { from: "/start/form", to: "/#packages", status: 302 },
  // 2026-12-09 (SEO/GEO phase 3 B): /prices is the one price page (content/guide/pricing.md, `path: /prices`).
  // /pricing and the old guide URL (and its markdown twin) answer one 301 hop to it.
  // `/guide/pricing/` too: _redirects matches the slash form separately, and it used to 308 to the old page.
  { from: "/pricing", to: "/prices", status: 301 },
  { from: "/guide/pricing", to: "/prices", status: 301 },
  { from: "/guide/pricing/", to: "/prices", status: 301 },
  { from: "/guide/pricing.md", to: "/prices.md", status: 301 },
  // 2026-12-09 (SEO/GEO phase 3 C1): the «best academy» page merged into the dated comparison page
  // (one primary per intent). Same three forms as /guide/pricing, each one hop.
  { from: "/guide/best-online-english-academy-saudi", to: "/guide/online-english-academies-saudi-compared-2026", status: 301 },
  { from: "/guide/best-online-english-academy-saudi/", to: "/guide/online-english-academies-saudi-compared-2026", status: 301 },
  { from: "/guide/best-online-english-academy-saudi.md", to: "/guide/online-english-academies-saudi-compared-2026.md", status: 301 },
  // 2026-12-10 (SEO/GEO phase 3 C4): english-for-work merged into english-for-employees, the primary work page
  // (situations table, weekly plan, field curriculum and its unique FAQs moved over). Three forms, one hop each.
  { from: "/guide/english-for-work", to: "/guide/english-for-employees", status: 301 },
  { from: "/guide/english-for-work/", to: "/guide/english-for-employees", status: 301 },
  { from: "/guide/english-for-work.md", to: "/guide/english-for-employees.md", status: 301 },
  // 2026-12-08 cannibalization: articles that competed with a /guide page 301 to the winner
  // (src/content/articles.js RETIRED_ARTICLES). Percent-encoded: _redirects matches the raw path.
  ...Object.entries(RETIRED_ARTICLES).map(([slug, to]) => ({
    from: `/articles/${encodeURIComponent(slug)}`,
    to,
    status: 301,
  })),
];

/**
 * Host-based redirects that vercel.json carries and Cloudflare Pages CANNOT:
 * `_redirects` has no host matching. Recorded here so the gap is written down
 * rather than remembered.
 *   fluentia.online/*        → https://fluentia.academy/*
 *   fluentia-site.vercel.app → https://fluentia.academy/*  (dies with Vercel anyway)
 * fluentia.online is a separate zone still on Vercel's nameservers; it needs a
 * Cloudflare Redirect Rule on its own zone BEFORE the Vercel project is deleted.
 */
export const UNPORTABLE_HOST_REDIRECTS = [
  { host: "fluentia.online", to: "https://fluentia.academy" },
  { host: "fluentia-site.vercel.app", to: "https://fluentia.academy" },
];

/**
 * Client-only routes with a :param. assertRouterClassified() lets every :param route through (most are covered
 * by prerendered twins); these have none, so without a rule they would answer 404 with the shell — fine for a
 * person, wrong for WhatsApp's link preview and for anyone checking the link. One splat rewrite each.
 *   /i/:code — v1.4 P8 personal invite links (src/pages/invite/InvitePage.jsx).
 *   /careers/pledge/:token, /en/careers/pledge/:token — the trial-commitment pledge link (CareersPledgePage.jsx).
 *   /careers/invite/:token, /en/careers/invite/:token — Ali's interview invitation (CareersInvitePage.jsx, 2026-11-25).
 *   /m/:token — confirm the one time Ali proposed to a lead (MeetingConfirmPage.jsx, 2026-11-25).
 *   /book/*, /booking/*, /meeting/*, /interview/*, /schedule/* — old booking-style URLs → neutral note (RequestReceivedPage.jsx).
 */
export const CLIENT_ONLY_PARAM_ROUTES = ["/i/*", "/join/meeting/*", "/careers/pledge/*", "/en/careers/pledge/*", "/careers/invite/*", "/en/careers/invite/*", "/m/*",
  "/book/*", "/booking/*", "/meeting/*", "/interview/*", "/schedule/*"];

export function cloudflareRedirectsFile() {
  const lines = [
    "# Generated by scripts/cloudflare-routing.mjs — do not hand-edit.",
    "# There is deliberately NO catch-all: Cloudflare follows a redirect rule even",
    "# when a real asset matches, so /* would serve HTML for /assets/*.js.",
    "# Unknown paths land on 404.html, which is a copy of the empty app shell.",
    "",
    "# — redirects (vercel.json parity) —",
    ...REDIRECTS.map((r) => `${r.from}  ${r.to}  ${r.status}`),
    "",
    "# — client-only routes: the EMPTY shell, never index.html (homepage markup) —",
    "# Target is /app-shell, NOT /app-shell.html. Measured on wrangler pages dev:",
    "# Pages redirects every .html URL to its extension-less form, and it does that",
    "# to a REWRITE target too — so `/w /app-shell.html 200` answered 308 Location:",
    "# /app-shell and the router then saw /app-shell instead of /w. Extension-less",
    "# resolves to app-shell.html and serves it at the original URL with 200.",
    // inner-light P9: client-only routes on the light system get the light shell (LIGHT_SHELL_ROUTES).
    ...CLIENT_ONLY_ROUTES.map((p) => `${p}  ${isLightShell(p) ? "/app-shell-light" : "/app-shell"}  200`),
    ...CLIENT_ONLY_PARAM_ROUTES.map((p) => `${p}  ${isLightShell(p) ? "/app-shell-light" : "/app-shell"}  200`),
    "",
  ];
  return `${lines.join("\n")}\n`;
}

/** Every <Route path="..."> in App.jsx, in source order. */
async function routerPaths() {
  const app = await readFile(join(ROOT, "src", "App.jsx"), "utf8");
  return [...app.matchAll(/<Route\s+path="([^"]*)"/g)].map((m) => m[1]);
}

/**
 * Fail the build if the router grew a route nobody routes to on the new host.
 * A prerendered route, a listed client-only route, a redirect source, a
 * :param route (covered by its prerendered twins, then 404.html) and the "*"
 * catch-all are all fine. Anything else is a page that would 404 in production.
 */
export async function assertRouterClassified() {
  const prerendered = new Set([...prerenderedPaths(), "/", WORK_HUB_PATH, ...PRERENDER_ROUTES]);
  const clientOnly = new Set(CLIENT_ONLY_ROUTES);
  const redirected = new Set(REDIRECTS.map((r) => r.from));

  const unclassified = (await routerPaths()).filter((p) => {
    if (p === "*" || p.includes(":")) return false;
    return !prerendered.has(p) && !clientOnly.has(p) && !redirected.has(p);
  });

  if (unclassified.length) {
    throw new Error(
      `cloudflare-routing: ${unclassified.length} route(s) in src/App.jsx are not routed on Cloudflare Pages:\n` +
        unclassified.map((p) => `  ${p}`).join("\n") +
        "\n\nAdd each to CLIENT_ONLY_ROUTES (serves the empty shell at 200) or to\n" +
        "PRERENDER_ROUTES in src/content/seo.js (gets its own .html with real meta),\n" +
        "in scripts/cloudflare-routing.mjs.",
    );
  }
  return true;
}

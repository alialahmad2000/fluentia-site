# SEO bundle: HANDOFF

**Spec (source of truth, read your part in full):** `docs/seo-bundle/SPEC.md` (copy of `~/Downloads/FLUENTIA-SEO-BUNDLE.md`).
Started 2026-12-21. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.

## Phases
| # | Phase | Status |
|---|---|---|
| P0 | Spec PART 0: outage backup verify + replay, Resend key check, secondary register link on package cards | TODO |
| P1 | Spec PART 1: IELTS fee page retarget, /guide/ielts, alternateName, /about line, lead tracking audit | TODO |
| P2 | Spec PART 2: /tools hub, /tools/step-to-ielts, /tools/ielts-band-calculator, internal links | TODO |
| P3 | Final: independent production QA, fix what fails, IndexNow once for all URLs, `docs/seo-bundle/REPORT.md` | TODO |

## Where to work
- Private worktree `~/worktrees/seo-bundle`, branch `feat/seo-bundle` (cut from origin/main db8317d). `node_modules` is a private copy; `.env.local` is there (never commit or print it).
- Never work in `~/projects/fluentia-site`, `~/projects/fluentia-lms` or another session's worktree. The LMS is read-only for this task (report, env).
- Read first: `CLAUDE.md`, README "Routing", `HANDOFF-SEO-MONEY-PAGES.md` (how md pages, gates, sitemaps, llms, IndexNow work), `HANDOFF-EMAIL-LIBRARY.md` (how /emails was built), `docs/inner-light/COMPONENTS.md`, `docs/review-round2/SYSTEM.md` (markdown blocks, components, build errors).
- Register-first docs: `~/worktrees/register-lms/docs/register-first/{REPORT,CONTRACT}.md`.

## Another session is live in this repo
«Fluentia R2 A foundation» works in `~/worktrees/r2-a-site` (branch `feat/r2-a`) and pushes to main. As of 20:01 on 21 Dec it was in its P3 (page navigation kit). Files it is changing: `scripts/build-guide.mjs`, `scripts/guide/light-{template,prices,business}.mjs`, `src/inner-light/{il.css,components.js,index.jsx,menu-static.js,nav.js}`, article / journal / work pages, `content/guide/{private-training,self-introduction-interview,english-for-job-interviews}.md`. Its next phase (P4) replaces the package cards on `/`, `/prices`, `/private`, `/business`, `/adults`, guides and checkout with one shared component.
- Keep edits to those shared files small and additive; put new code in new files.
- Before each push: `git fetch origin && git rebase origin/main`. In a conflict keep BOTH sides' intent, never revert theirs. After a rebase that brought in changes to files you touched, check your feature again.

## Rules for every phase
- **One commit per part**, with the spec's commit message, then push. Include this file and any docs in that same commit (a commit cannot contain its own hash: give the hash in your reply).
- **Never `git add -A` / `.` / `-u`** (a hook blocks it; this overrides the spec). Stage precise paths. Never force-push main. End commit messages with the attribution line your own instructions give, if any.
- Ship: rebase → `git push origin HEAD:main` (fast-forward) → confirm the Cloudflare deployment for your sha succeeded → confirm production serves the new CONTENT (HTTP 200 proves nothing) and `#root` renders on any React page you touched.
- **Build:** the Mac is short of memory (swap nearly full, about 6 GB disk free) and another session is working. At most one heavy process at a time. Prefer the Cloudflare branch preview, which runs the same `npm run build`: push the branch, wait for the preview of your sha, then run the spec's greps and checks on the fetched HTML. This Mac reaches pages.dev only through `tools/inner-light/pages-dev-route.mjs` or `curl --connect-to ::104.21.32.1:443`. A single local `npm run build` is allowed if you need `dist/` and at least 5 GB of disk is free; delete `dist/` afterwards. Say in your notes which one you used.
- IndexNow: do NOT run it yourself before P3. (`.github/workflows/indexnow.yml` may also ping by itself after a push; that is existing behaviour, leave it.)
- Never print, log or commit a secret value. Do not deploy anything whose purpose is to read a secret out of another service.
- Real leads: only QA phones 0500009xxx, never a real number. Block analytics hosts in QA browsers.
- Nobody types anything during the run. Do not run `wrangler login`.
- Copy: natural Saudi Arabic, Western digits, no WhatsApp links, no Telegram, no guarantees, no accreditation, no free trial, no payment-fee wording, no start dates, no founder name, no Person schema. «مرشدون أكاديميون», never «مدربين», for practice sessions. Practice partners are not native speakers. Never state something in Arabic or about a score that you have not checked against the source.
- Design: existing light system only, flat solid colours, no gradients / glows / blurs. RTL with logical properties, Latin runs isolated, 390 px iPhone Safari first, 44 px targets, no regex lookbehind, no horizontal scroll, everything readable without JS.
- LOOK at your pages: screenshots at 390 and 1440, open them, criticise, fix. Screenshots stay out of git.
- If a step fails, finish the rest of the part, and report the failure plainly.
- Do not launch subagents. Kill dev servers and browsers you started.

## Notes for specific phases
- **P0 C:** cards on `/prices` = `src/inner-light/packages.js` + `scripts/guide/light-prices.mjs`; `/private` = `src/pages/private`. The opener is `openRegister()` / `data-register` (see CONTRACT). Show the link on `/prices` and `/private` only, not wherever the shared card appears. Record here exactly how it is wired, because Round 2 A's P4 must carry it over.
- **P0 B:** the REPORT says both local Resend keys are invalid. Look only in the three places the spec lists. Supabase's secrets list shows digests, not values.
- **P1 A:** the Organization schema lives in `index.html` and `scripts/guide/org.mjs`, checked for equality by the build. The spec lists 5 alternate names; `index.html` may already hold more. Use the spec's list exactly and record what was dropped.
- **P1, 53 SAR:** the wording «تُخصم من أول شهر» appears in many guides, and Ali's own Round 2 spec (`docs/review-round2/A-SPEC.md`, global rules) says "Initial meeting 53 SAR, deducted from the first month". Check the repo's facts file too, then report; change nothing.
- **P2:** `/tools` did not exist on main at the start. `build-guide.mjs` has `FORBIDDEN` / `RETIRED` word gates that fail the build.

## Intended SEO changes (Round 2 A's parity check reads this table)
Every phase adds a row for each title, meta description, H1/H2, canonical, JSON-LD field, FAQ entry, internal link, sitemap or llms entry it changes on purpose.
| Phase | URL | Field | Old | New |
|---|---|---|---|---|
| P0 | /prices | new link under each of the 4 package cards | none | «محتار؟ سجّل اهتمامك ونتواصل معك» (`/register?pkg=…&from=prices_card_secondary`, opens the sheet) |
| P0 | /private | new link under each of the 2 plan buy buttons (compare table head) | none | same text (`from=private_card_secondary`) |

## Agreed with Round 2 A (21 Dec)
- P4 will carry the P0 C link into the shared PackageCards. P4 rewrites `src/inner-light/packages.js`: keep our change there small. If P4 is already on main with the link when we get there, do not add it twice.
- P3 is editing `scripts/build-guide.mjs` and `scripts/guide/light-template.mjs`, probably `il.css` and `components.js` too: rebase just before each push.
- Pages with enough sections get the P3 navigation automatically once it lands: check the /tools pages with it.
- Do not use the numbers in `src/content/seats.js`; P4 removes them (source: DB `seat_counters`).
- P5 restyles `/about` and keeps our first paragraph if it is on main by then.

## Phase log

### P0 C: secondary register link, wiring (for Round 2 A's P4)
- Link markup: `<a class="il-pk-reg" href="/register?pkg=<pkg>&from=prices_card_secondary" data-register data-register-pkg="<pkg>" data-register-from="prices_card_secondary">محتار؟ سجّل اهتمامك ونتواصل معك</a>`, built with `registerAttrs()` from `src/register/attrs.js`. Placed right after the buy button `.il-pk-buy`, before `.il-pk-under`. `register_open` carries `form_location` = the `from` value (sheet.js: `formLocation = ctx.formLocation || ctx.from`). No new JS: the existing opener handles `[data-register]`, `href` is the no-JS fallback.
- `/prices`: `packageCard`/`packageCards` in `src/inner-light/packages.js` got an opt-in option `registerLink` (a string = the `from` token). Default off, so `/`, guides, `/business`, etc. do NOT show it. Only `scripts/guide/light-prices.mjs` passes `registerLink: "prices_card_secondary"`. Package token: asas→asas, tamayuz→tamayuz, fardi→private, intensive→intensive. P4: keep this as a prop of the shared component, set only on /prices.
- `/private`: `src/pages/private/PrivatePage.jsx`, under `<BuyButton>` in the compare table head (the 2 plans), `registerAttrObj({ pkg: "private"|"intensive", from: "private_card_secondary" })`, class `pv-plan-reg` (css in `private.css`). `/private` has no other package cards.
- CSS: `.il-pk-reg` in `src/inner-light/il.css` (small text link, 44 px target, navy variant), `.pv-plan-reg` in `private.css`.

# HANDOFF — Employee email library + interview self-introduction page

**Spec (read it fully, it is the source of truth):** `/Users/dr.ali/Downloads/FLUENTIA-EMPLOYEE-EMAIL-LIBRARY.md`
**Repo:** fluentia-site (marketing site, fluentia.academy). NOT the LMS.
**Worktree (private to this task):** `/private/tmp/claude-501/s/402605614913/scratchpad/wt`
**Branch:** `feat/email-library` (cut from origin/main a9eedbc). Push the branch every phase: `git push -u origin feat/email-library`.
Only the LAST phase merges to `main` (Cloudflare Pages auto-deploys main → live site).

## Rules for every phase
- Work ONLY in the worktree above. Never touch `~/projects/fluentia-site` (shared tree, other sessions' WIP).
- Stage precise paths. NEVER `git add -A` / `.` / `-u` (blocked by hook). Never `--force` push.
- Commit message: `<phase name>: <summary>`.
- Reuse the existing guide system (content/guide/*.md + scripts/build-guide.mjs + scripts/guide/*), its CTA, tokens, RTL layout. No new design, no new third-party scripts.
- Read repo `CLAUDE.md` + `README.md` routing section: new routes must be classified in `scripts/cloudflare-routing.mjs` or the build fails.
- Official facts / banned strings: see spec section «Official facts». Banned anywhere in new/changed content: شامل الرسوم · تجربة مجانية · معتمد · ضمان · Telegram/تيليجرام · مؤسس · 208/260/312 · 500 ريال · any person name as founder · Person schema. «مجاني» only for level test and the free templates. No invented statistics. No labour-law numbers without an on-page official citation (prefer «حسب سياسة جهتك ونظام العمل»).
- Brand in Arabic = «أكاديمية طلاقة» / طلاقة. Arabic: clear MSA, light Saudi-friendly tone, Western numerals. Gender-neutral or masculine-default 2nd person consistent with existing guides.
- Quality bar per template page: ≥700 words unique content; 3–5 genuinely different templates; no shared bodies/paragraphs across pages; natural professional English.
- `npm install` is needed once in the worktree (node_modules absent at start). `npm run build` must pass before each commit.

## Phases

| # | Phase | Status |
|---|---|---|
| P1 | Discovery + infrastructure + hub skeleton + first template `leave-request` end-to-end | TODO |
| P2 | Templates: sick-leave, apology-late, apology-absence, apology-late-reply, decline-job-offer | TODO |
| P3 | Templates: thank-you-manager, thank-you-employee, reply-thank-you, resignation, job-application | TODO |
| P4 | Templates: reply-interview-invitation, accept-job-offer, follow-up, meeting-request, formal-company-email | TODO |
| P5 | `/guide/self-introduction-interview` (8 intros + «جهّز تعريفك» client-side helper) + cross-link with `/guide/english-for-job-interviews` | TODO |
| P6 | Internal links (spec D), hub final (all 16 cards + filter), sitemap + llms.txt/llms-full.txt section, full self-check (banned strings, no Person, word-count table, cross-page duplicate check), local preview at mobile width (3 templates + hub + self-intro) | TODO |
| P7 | Merge to main, push, verify Cloudflare deploy serves new content (content check, not HTTP status), IndexNow for the URL list in spec, final report data (live URLs, word counts, commits, IndexNow code) | TODO |

### P1 detail (sets the pattern for P2–P4)
- Discover how guide pages build: content front-matter, `{{…}}` blocks, JSON-LD (Article publisher Organization, BreadcrumbList, FAQPage), `.md` alternates, sitemap generator, llms files, track-inline (analytics), CTA box, `/work-english/*` and `/articles/*` systems. Find the facts file (`FLUENTIA-SOURCE-OF-TRUTH.md`, repo or ~/Downloads).
- Decide how `/emails` and `/emails/<slug>` are produced (likely extend build-guide to a `content/emails/` dir or nested slugs). Add routing classification. Build: copy-button block (accessible label, «تم النسخ», iOS Safari-safe, fires `email_template_copy` {slug, variant} via existing tracker; `cta_click` with source page), collapsible Arabic translation (open on first template only), English cards `dir="ltr" lang="en"`, phrases table, mistakes, FAQ, «نماذج قريبة», CTA box per spec. Hub `/emails` with CollectionPage + ItemList and a no-JS-safe filter.
- Write `leave-request` fully as the reference page. Document in this file the exact content format/conventions so P2–P4 can just write content files.

## Conventions for content files (P1 fills this in)
_TBD by P1_

## Phase log
_(each phase appends: what was done, files changed, commit hash, blockers)_

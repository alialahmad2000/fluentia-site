# Measurement — how to run it (Phase 2 / E)

## 1. Weekly check (automatic part)
```bash
cd <fluentia-site checkout>            # any checkout/worktree of main; Node 20+, no install needed
node scripts/seo/weekly-check.mjs      # ~30 s, free, read-only against production
```
Options: `--site <url>`, `--out <dir>` (default `docs/seo/reports`), `--date YYYY-MM-DD`, `--no-serp` (skip the DuckDuckGo brand probe).

It writes `docs/seo/reports/<date>.md` (read this) and `<date>.json` (state for next week's diff; commit both). Contents: sitemap index crawl (status, redirect hops, Arabic characters/words in the RAW HTML, H1 count), JSON-LD parse + review/rating guard, `#organization` / `#ali` (defined on the homepage, referenced elsewhere), robots.txt vs the 5 bot UAs (Googlebot, GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot) plus a real fetch of 10 sample pages with each UA, broken internal links, links needing more than one 301 hop, llms.txt, brand SERP positions, and a diff against the previous report (new/gone URLs, status, words +-15%, title, schema, SERP, robots).
Exit code 2 = at least one hard problem (listed under "Verdict"). Baseline: `docs/seo/reports/2026-12-08.md` (76 URLs, 0 hard problems).

Limits: the brand SERP is DuckDuckGo/Bing, not Google; it can return HTTP 202/403 when rate-limited (the report says so). No Search Console data without Ali's export (NEEDS-ALI #48).

## 2. AI visibility panel (manual part, weekly)
`docs/seo/ai-visibility-panel.md`: 30 fixed prompts x ChatGPT / Gemini / Perplexity / Google AI Overview. Needs a human (or Ali) in each product; there is no free API for this. Baseline is blank on purpose. Add one dated table per run.

## 3. Lead sources
See the Phase log (E). Organic AI referrals land in the CRM as `utm_source` = `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai`; Google/Bing organic as `google`/`bing` with medium `organic` (WhatsApp text «المصدر: بحث جوجل» / «بحث Bing» / «ChatGPT» ...). Google AI Overview clicks arrive with a plain google.com referrer, so they are indistinguishable from «بحث جوجل».

## 4. Agent registration — NOT done (manual item)
Checked: the growth agent («وكيل النمو والمحتوى», `~/fluentia-autopilot/agents/growth`) already has a weekly `geo_visibility` job (Tue 09:30, WebSearch only, fixed 4 questions, action `visibility_check` ingested by the LMS). It cannot run `weekly-check.mjs` as it stands:
- its `allowed_tools` has no Bash (bare Bash is stripped by the runner; only command patterns such as `Bash(node /abs/path/weekly-check.mjs:*)` can be listed), and the unattended run's cwd is a temp dir, so the script and a stable checkout path would have to be provisioned;
- there is no ops-room posting path for a job: posts come from the item engine / agent status pins, and a new action type would need LMS-side ingest (`agent_growth_ingest`), which is outside this repo and outside this phase;
- the run would also have to commit the report to git, which the unattended agents never do.
So nothing in `~/fluentia-autopilot` was changed. Options for Ali, cheapest first:
1. Weekly by hand: run section 1 on Mondays, then the panel. Ten minutes.
2. In the ops room, in the النمو topic (full-access turns run on Ali's own message): send «شغّل weekly-check للموقع ولخّص لي التغييرات» with the checkout path; the agent has Bash there. A recurring reminder can be a calendar event.
3. Proper job (needs a build session in fluentia-autopilot + LMS): add `seo_weekly` to `agents/growth/policy.yaml` (cron `0 9 * * 1`, `Bash(node <site checkout>/scripts/seo/weekly-check.mjs:*)` in allowed_tools, a brief `jobs/seo_weekly.md` that runs the script, reads the new report, and returns a `visibility_check`-style action with `summary_ar` of at most 5 lines), keep the site checkout path a clean clone of `origin/main`, and add the new action type to the LMS ingest. Run `npm run agents:validate` and `npm run agents:once -- growth seo_weekly`. Messages stay internal (ops room / Ali only).

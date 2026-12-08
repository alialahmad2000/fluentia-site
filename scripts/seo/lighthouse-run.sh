#!/usr/bin/env bash
# Lighthouse mobile (default emulation + simulated throttling) on the 8 audited pages.
# Usage: bash scripts/seo/lighthouse-run.sh [outDir]
set -u
OUT="${1:-docs/seo/audit-2026-12}/lighthouse"
mkdir -p "$OUT"
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
BASE="${SEO_SITE:-https://fluentia.academy}"
for p in "/" "/join" "/private" "/guide/" "/guide/pricing" "/work-english/medical" "/journal/first-ten-minutes" "/verbs"; do
  name=$(echo "$p" | sed 's#^/##; s#/$##; s#/#_#g'); [ -z "$name" ] && name=home
  echo "== $p"
  npx --yes lighthouse "$BASE$p" --quiet --only-categories=performance,seo,accessibility,best-practices \
    --chrome-flags="--headless=new --no-sandbox" --output=json --output-path="$OUT/$name.json" || echo "FAILED $p"
done

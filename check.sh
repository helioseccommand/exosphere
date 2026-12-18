#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

node scripts/gen-tokens-css.mjs --check
node scripts/check-conformance.mjs
node --check showcase/showcase.js
node --check showcase/showcase-charts.js
node --check showcase/showcase-complex.js

if [ -x "./node_modules/.bin/tsc" ]; then
  ./node_modules/.bin/tsc --noEmit
else
  echo "exosphere: local node_modules not installed; run 'npm install' to enable tsc"
fi

if command -v gitleaks >/dev/null 2>&1; then
  gitleaks detect --source "$ROOT" --config "$ROOT/.gitleaks.toml" --no-banner --redact
fi

echo "exosphere: checks OK"

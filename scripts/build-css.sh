#!/usr/bin/env bash
# Compiles sass/pages/*.scss to css/: a readable and a minified file per page,
# each with a source map. The Sass version is pinned so that the output is the
# same everywhere; CI runs this script and fails when css/ is out of date.
set -euo pipefail
cd "$(dirname "$0")/.."

SASS="npx --yes sass@1.109.0 --quiet-deps --silence-deprecation=import"

$SASS --style=expanded sass/pages:css
for page in sass/pages/*.scss; do
  name=$(basename "$page" .scss)
  $SASS --style=compressed "$page" "css/$name.min.css"
done

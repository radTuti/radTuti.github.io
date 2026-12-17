#!/usr/bin/env bash
# Sets the end year of tuti's copyright lines in README.md and LICENSE.
# Usage: scripts/update-copyright-year.sh [year]   (default: the current UTC year)
set -euo pipefail

YEAR="${1:-$(date -u +%Y)}" perl -Mutf8 -CSD -i -pe '
  s{(©|Copyright \(c\)) (\d{4})(?:–\d{4})? tuti}
   {"$1 " . ($2 == $ENV{YEAR} ? $2 : "$2–$ENV{YEAR}") . " tuti"}ge
' "$(dirname "$0")/../README.md" "$(dirname "$0")/../LICENSE"

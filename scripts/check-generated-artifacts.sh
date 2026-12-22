#!/usr/bin/env sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PROJECT_ROOT=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
cd "$PROJECT_ROOT"

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Generated-artifact check must run inside a Git working tree." >&2
  exit 2
fi

CHANGES=$(git status --porcelain --untracked-files=all -- learn journal sitemap.xml)
if [ -n "$CHANGES" ]; then
  echo "Generated Learn, Journal or sitemap files are out of date." >&2
  echo "Rebuild the sites and commit the resulting generated files:" >&2
  printf '%s\n' "$CHANGES" >&2
  git diff -- learn journal sitemap.xml >&2
  exit 1
fi

echo "Generated-artifact consistency check passed."

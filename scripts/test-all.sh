#!/usr/bin/env sh
set -eu
SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PROJECT_ROOT=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)

# Prefer an explicitly selected interpreter, then the project venv, then python3.
if [ -n "${PYTHON:-}" ]; then
  PYTHON_BIN=$PYTHON
elif [ -x "$PROJECT_ROOT/.venv/bin/python" ]; then
  PYTHON_BIN="$PROJECT_ROOT/.venv/bin/python"
else
  PYTHON_BIN=python3
fi

export PYTHON="$PYTHON_BIN"

if ! "$PYTHON_BIN" -c 'import yaml' >/dev/null 2>&1; then
  echo "OGF fixture tests need PyYAML." >&2
  echo "Create and activate the project environment, then install:" >&2
  echo "  python3 -m venv .venv" >&2
  echo "  . .venv/bin/activate" >&2
  echo "  python -m pip install -r requirements-test.txt" >&2
  echo "Alternatively set PYTHON to an interpreter with PyYAML installed." >&2
  exit 2
fi

node "$SCRIPT_DIR/check-versions.js"
node "$SCRIPT_DIR/test-theme-tokens.js"
node "$SCRIPT_DIR/build-learn-site.js"
node "$SCRIPT_DIR/build-journal-site.js"
node "$SCRIPT_DIR/test-regressions.js"
node "$SCRIPT_DIR/test-gedcom-export.js"
node "$SCRIPT_DIR/test-person-timeline.js"
node "$SCRIPT_DIR/test-learn-site.js"
node "$SCRIPT_DIR/test-journal-site.js"
node "$SCRIPT_DIR/test-deep-links.js"
node "$SCRIPT_DIR/test-agent-workflow.js"
"$PYTHON_BIN" "$SCRIPT_DIR/test-fixtures.py"
node "$SCRIPT_DIR/test-generated-artifacts.js"
node "$SCRIPT_DIR/test-diff-hygiene.js"
node "$SCRIPT_DIR/test-browser-smoke.js"
git diff --check
sh "$SCRIPT_DIR/check-generated-artifacts.sh"

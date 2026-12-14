# OGF development workflow

This document is the human-readable companion to `AGENTS.md`. It describes the
project's normal development gate for maintainers and contributors.

## Before changing code

1. Confirm the intended source branch/commit and inspect the working tree.
2. Read `VERSION.json`, `VERSIONING.md`, the relevant specification and import
   rules.
3. Identify the relevant defaults and sample fixtures.
4. Check existing tests before adding new behavior.

## Quality assurance references

Use `QUALITY-ASSURANCE-AUDIT.md` for the Stage A assessment and `QUALITY-ASSURANCE-MATRIX.md` as the living behavior-to-test map. Before a material change, identify affected invariants, fixtures and tests; update the matrix in the same PR when coverage or behavior changes. Distinguish unit, fixture, build, static-output and browser checks when reporting validation. The matrix records known coverage and gaps; it is not a substitute for inspecting the relevant implementation and tests.

## For every behavior change

- Add a regression case to a realistic sample in `samples/`.
- Add executable assertions in `scripts/test-fixtures.py` and/or
  `scripts/test-regressions.js`.
- Consider whether `defaults/meta.yaml`, `defaults/dictionary.yaml`, and the
  viewer's built-in defaults need to change.
- Update the relevant specification, import guide, viewer guide, README or Learn
  article. Do not update unrelated documents mechanically.
- Preserve identifiers, references, unknown fields and original values.
- Keep repeated records/occurrences distinct; dictionary definitions describe
  fields, not numbered instances.

## Local test setup

Requirements: Node.js, Python 3 and PyYAML.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-test.txt
```

## Required preflight

```sh
node scripts/check-versions.js
scripts/test-all.sh
git diff --check
git status --short
```

`test-all.sh` rebuilds generated Learn HTML before checking it. Review the
resulting generated-page changes and include them in the commit when they are
part of the intended documentation update.

## Version and release decisions

See `VERSIONING.md`. A development iteration is not automatically a release.
Do not bump the project version for each development ZIP. Decide independently
whether the project release, specification, OGF format or metadata contract
version needs to change.

A release candidate must be built from a specific commit, tested from that
commit, and published/tagged only after an explicit release decision.

## Editorial site builds

The Learning Guide and Journal are separate static sections with Markdown sources. Rebuild them with `node scripts/build-learn-site.js` and `node scripts/build-journal-site.js`. Both use `css/editorial.css`; the Journal builder publishes only articles marked `status: published` in their front matter. Both builders refresh the root `sitemap.xml`.

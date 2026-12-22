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


## Test design rules

Tests must protect observable behavior and data invariants, not incidental
implementation details.

- Prefer direct unit tests for pure parsing, serialization, validation and
  transformation functions. Test inputs, outputs and edge cases without
  extracting function bodies from application source with string slicing or
  evaluating copied source fragments in a VM.
- Use fixture tests for format compatibility, preservation of identifiers,
  references, unknown fields, ordering and source values. Include realistic
  examples and assert the resulting data, not the formatting of implementation
  code.
- Use Playwright for user workflows and rendered UI behavior. Locate controls by
  accessible role/name, label, or stable user-facing identifier; interact with
  them and assert the visible result and persisted data.
- Do not assert exact HTML fragments, attribute order, CSS class order, or
  internal function names when the requirement is user-visible behavior. If a
  DOM structure is itself an intentional contract, parse the DOM and assert
  semantic properties (for example, a class token), not serialized markup.
- Keep source-level checks only for genuine build/integration contracts that
  cannot be tested more directly. Explain why the source contract matters and
  scope the assertion to that contract.
- Never delete or loosen a failing assertion just to get a green build. First
  determine whether the product behavior or the test is wrong. If the test is
  wrong, replace it with an equally strong assertion at the appropriate test
  level.
- Every bug fix should add a regression test that would fail against the
  pre-fix behavior. Prefer a focused reproducer before running the full suite.
- Run the same `scripts/test-all.sh` gate used by CI after the final change.
  A pushed commit is not considered validated until its own CI run is green.

When a browser test needs to inspect saved application state, prefer reading the
same user-visible output (for example, the generated YAML) where practical. If
internal state is the only reliable way to verify a data invariant, keep that
inspection read-only and pair it with assertions on the user's actual actions.

## Version and release decisions

See `VERSIONING.md`. A development iteration is not automatically a release.
Do not bump the project version for each development ZIP. Decide independently
whether the project release, specification, OGF format or metadata contract
version needs to change.

A release candidate must be built from a specific commit, tested from that
commit, and published/tagged only after an explicit release decision.

## Editorial site builds

The Learning Guide and Journal are separate static sections with Markdown sources. Rebuild them with `node scripts/build-learn-site.js` and `node scripts/build-journal-site.js`. Both use `css/editorial.css`; the Journal builder publishes only articles marked `status: published` in their front matter. Both builders refresh the root `sitemap.xml`.

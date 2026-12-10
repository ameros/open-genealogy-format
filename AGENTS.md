# AGENTS.md — Open Genealogy Format

OGF is a human-readable, self-describing YAML multi-document format for genealogy.
The project's central rule is: **stored data is authoritative; applications must
not silently change its values or meaning.**

This file is the short repository map and mandatory workflow router. Detailed
project knowledge belongs in the linked documentation and focused Agent Skills.

## Start here

Before changing anything, inspect the current working tree, branch and commit;
read `VERSION.json`; then consult the relevant sources below. Use the current
upstream `main` as the development baseline unless the user explicitly selects
another source. Never assume an old ZIP or generated package is current.

- `DEVELOPMENT.md` — development lifecycle and required checks.
- `VERSIONING.md` — independent project, specification, format and metadata versions.
- `specs/SPECIFICATION.md` — normative OGF format contract.
- `specs/GEDCOM-IMPORT.md` — GEDCOM preservation and import rules.
- `defaults/` — actual starter metadata and dictionary.
- `samples/` — public examples and mandatory regression fixtures.
- `learn-content/` and `learn/` — Markdown source and generated public Learn pages.
- `journal-content/` and `journal/` — Markdown source and generated public Journal articles. Drafts are excluded from publication.
- `DESIGN-SYSTEM.md` — semantic Action–Accent–Aura design tokens; consult before UI, theme, `css/` or `index.html` changes.
- `css/editorial.css` — shared Greens-n-Roses stylesheet for Learn and Journal.
- `tests/README.md` — fixture purpose and regression-test conventions.

## Mandatory skill routing

Use the matching repo-local Agent Skill from `.agents/skills/`. Each `$skill-name` maps to `.agents/skills/<skill-name>/SKILL.md`; open that file and follow its workflow regardless of the agent platform:

- Before any feature or bug-fix implementation: `$feature-change`.
- Whenever behavior, samples, fixture assertions or regression coverage change:
  `$regression-tests`.
- Whenever format semantics, imports, defaults, README, guides, specification,
  Learn content or Journal articles (`journal-content/`) are affected:
  `$docs-spec-update`.
- Before changing a version, preparing a release or naming a release package:
  `$version-and-release`.
- Before handing back substantial work or a project package: `$final-review`.

Skills contain the repeatable procedures. This file defines when they are required.

## OGF foundations — do not violate

- Every record is a top-level YAML document. `id` and `type` are the only
  reserved structural keys; all other field names are open vocabulary.
- Preserve IDs and references exactly. Never renumber IDs, strip delimiters,
  replace references with names, or break individual/family relationships.
- Preserve unknown fields, original source values and meaningful order. Do not
  infer facts, enrich data, translate values or normalize source data destructively.
- Keep stored data separate from presentation and interpretation.
- Preserve GEDCOM date expressions as imported canonical values; do not
  destructively convert them to EDTF.
- Keep repeated structured occurrences separate, ordered and associated with
  their own child values. Never invent dictionary keys such as `event_1`.
- `@meta@` is the source of truth for metadata configuration and controlled
  vocabularies. `@dictionary@` describes field labels, meaning and grouping.
- Review the shared `image_field` and optional `image_caption` behavior and
  local/remote media compatibility before changing image handling.
- Do not assume GEDCOM tags form OGF's universal field vocabulary.

## Required implementation discipline

For every behavior change:

1. Trace the affected path through import/parse, edit, display, save/export and
   reload as applicable.
2. Extend a realistic sample fixture and add executable regression assertions.
3. Review whether `defaults/meta.yaml`, `defaults/dictionary.yaml` and
   new-project/new-record defaults need updating.
4. Update the authoritative specification/import guide and user documentation
   where appropriate; remove obsolete contradictory explanations.
5. Keep generated Learn and Journal HTML in sync with their Markdown sources.
6. Preserve unrelated user changes and avoid unrelated rewrites/refactors.
7. Run the required checks and inspect the final diff. Never claim tests or
   browser behavior that were not actually verified.

## Required checks

From the repository root:

```sh
scripts/test-all.sh
git diff --check
git status --short
```

`scripts/test-all.sh` is the single entry point for project checks. It runs version
checks, theme-token checks, rebuilds both Learn and Journal pages, runs JavaScript
regressions and site/link/deep-link checks, validates all sample YAML fixtures,
and checks the agent workflow files. It uses `.venv/bin/python` when available,
otherwise `python3`. Do not run its component checks separately unless debugging
a specific failure. See `tests/README.md` for setup.

Do not weaken or delete a regression assertion just to obtain a passing run.
If a required check cannot run, state the exact blocker and do not report success.

## Version and release boundaries

Read `VERSIONING.md` and use `$version-and-release` before version changes.
Project release, specification, OGF format and metadata contract versions are
independent. Do not bump data-contract versions for viewer-only or documentation
changes. Do not create tags, publish, deploy or claim a GitHub release without
the required repository access and explicit authorization.

## Handoff

Report what changed, why, which samples/defaults/docs/specs/versions changed,
exact tests and results, whether browser testing occurred, known limitations,
and whether the package is a development build or a tagged release. List which
Agent Skills were loaded and which specific rules from them were applied.

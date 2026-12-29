# Open Genealogy Format (OGF)

OGF is a human-readable, self-describing format for genealogical data.

It is not another all-in-one genealogy application. OGF provides an open format,
shared conventions and a **toolbox for genealogy enthusiasts** — so people can
work with their own data using the tools that suit them. The OGF Viewer is one
such tool, not the boundary of what can be built with OGF.

[ _>> You can read it - you can write it <<_ ](https://ameros.github.io/open-genealogy-format/learn/)

---

_Try it now in the browser with [OGF Viewer](https://ameros.github.io/open-genealogy-format/) — a free, client-side genealogy editor and SVG tree visualizer where families act as full tree nodes with shared photos and dedicated family cards._

---

It uses YAML multi-document files and keeps records, metadata and presentation separate.

The format has an open field vocabulary: applications must preserve fields they
do not recognize. Records are connected by stable identifiers, not by copied
names. Import and display must not silently invent facts or change stored data.
When the Viewer creates a new record, it follows a recognizable identifier
pattern already used in that project; otherwise it uses GEDCOM-inspired
type prefixes such as `@I1@` and `@F1@`.
The dictionary defines useful OGF fields and labels; it does not translate tags
from GEDCOM or other source formats. The viewer starts with an empty project by
loading reusable defaults from `defaults/meta.yaml` and
`defaults/dictionary.yaml`. These standalone YAML documents can be copied and
adapted for other OGF projects. For a practical introduction written for genealogists, visit [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/).

## Why Open Genealogy Viewer?

Unlike read-only GEDCOM visualizers (such as Topola Genealogy Viewer) that treat families merely as connecting lines between individuals, **Open Genealogy Viewer** is both a full client-side editor and a browser-based archive built around a richer relational model:

* **Families as first-class tree nodes:** Following the true `INDI` + `FAM` relational model, each family unit is rendered as its own node on the chart—allowing you to display shared family or wedding photos directly on the tree and open a dedicated **Family Card** with joint events, notes, and sources.
* **Browser-based editing & source management:** Create and edit individuals, families, sources, and repositories directly in your browser (or via the raw YAML stream) with zero server uploads.
* **Human-readable, Git-friendly YAML:** Store your entire genealogy in flat, self-describing `.ogf.yaml` files alongside a portable local media folder, complete with custom multilingual dictionaries (`dictionary`) and lossless GEDCOM import.
* **Multiple analytical views:** Switch seamlessly between the SVG family tree, **Person Timeline**, and **Source Network**, or export clean vector SVG and PDF files.

## A small example

```yaml
---
id: "@meta@"
type: Meta
format_version: 1
version: 1
language: en
gender:
  field: sex
  values: [M, F, U]
  labels: { M: Male, F: Female, U: Unknown }
  male: M
  female: F
---
id: "@dictionary@"
type: Dictionary
name: Full name
birth_date: Date of birth
---
id: "@I1@"
type: Individual
name: Alex Smith
sex: M
birth_date: "25 NOV 1976"
```

`@meta@.format_version` identifies the OGF data-format contract;
`@meta@.version` identifies the metadata contract. Both are independent:
`format_version` is `1` and the metadata contract is `3` in this release.
Shared rules such as `gender`, `image_field` and `image_caption` belong
directly in `@meta@`; tree-specific settings belong under `@meta@.tree`.
Record portrait fields are configured in `@meta@.image_field` and shared by
tree nodes and details cards. The optional `@meta@.image_caption` selects the
record field shown in italic beneath the portrait on details cards. See
[versioning and compatibility](VERSIONING.md).

## Project files

- `index.html` — browser-based OGF viewer.
- `DESIGN-SYSTEM.md` — Action–Accent–Aura semantic colour roles and CSS token conventions.
- `js/` and `css/` — application source, including the interactive family tree and Person Timeline renderers.
- `samples/` — example OGF files, also used as regression-test fixtures.
- `learn-content/` — Markdown source for the public, beginner-friendly learning pages.
- `learn/` — generated static HTML pages published on the project website.
- `journal-content/` — Markdown source for public editorial Journal articles; drafts are excluded from publication.
- `journal/` — generated static HTML pages for the Journal.
- `css/editorial.css` — shared Greens-n-Roses stylesheet for the Learning Guide and Journal.
- `scripts/build-learn-site.js` and `scripts/build-journal-site.js` — build the two editorial sections from Markdown.
- `scripts/test-all.sh` — checks theme tokens, learning pages, date phrasing, application regressions and sample fixtures.
- `defaults/meta.yaml` — reusable starter `@meta@` configuration.
- `defaults/dictionary.yaml` — reusable starter `@dictionary@` vocabulary and labels.
- `VERSION.json` — current project and data-contract release manifest.
- `AGENTS.md` — repository instructions and mandatory workflow routing for coding agents.
- `.agents/skills/` — focused Agent Skills for implementation, regression testing, documentation, versioning and final review.
- `CHANGELOG.md` — notable changes by project release.
- `VERSIONING.md` — versioning and compatibility policy.

Run `node scripts/check-versions.js` before a release to check that the
manifest, specification, viewer, importer defaults and sample declarations agree.
Run `node scripts/build-learn-site.js` after editing `learn-content/`, and `node scripts/build-journal-site.js` after editing `journal-content/`. Both sections generate static HTML that can be indexed without JavaScript; the Journal builder excludes articles marked as drafts. Both use `css/editorial.css` so their Greens-n-Roses presentation stays consistent. Run `scripts/test-all.sh` during development to validate the sample YAML fixtures, learning pages and date phrasing. The checks require Node.js, Python 3, and the PyYAML test dependency. On macOS,
create a virtual environment rather than installing packages into the system
Python:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-test.txt
scripts/test-all.sh
```

The test runner checks for PyYAML before starting and prints an installation
hint if the dependency is missing.

## Documentation

- [Action–Accent–Aura design system](DESIGN-SYSTEM.md) — semantic colour roles, light/dark tokens and usage rules.
- [Viewer Guide](VIEWER-GUIDE.md) — application controls and practical workflows.
- [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) — the step-by-step guide to creating, understanding and organising genealogy data.
- [OGF Journal](https://ameros.github.io/open-genealogy-format/journal/) — accessible editorial articles about genealogy, data and research practice.
- Markdown sources are kept separately in `learn-content/` and `journal-content/`; generated HTML is in `learn/` and `journal/`.

The [OGF specification](specs/SPECIFICATION.md) is the authoritative
description of the format.

| Document | What it covers |
|---|---|
| [Specification](specs/SPECIFICATION.md) | Records, identifiers, metadata, dictionary, dates and presentation rules |
| [GEDCOM import](specs/GEDCOM-IMPORT.md) | How GEDCOM 5.5.1 hierarchy and repeated occurrences are preserved during import |
| [Tree view](specs/TREE-VIEW.md) | Tree relationships and tree-specific behavior |
| [Name display](specs/NAME-DISPLAY.md) | Viewer settings for choosing and displaying name variants |

## Development workflow

Contributors and coding agents (including OpenAI Codex) should follow the
project-wide rules in [AGENTS.md](AGENTS.md) and the repeatable development checklist in
[DEVELOPMENT.md](DEVELOPMENT.md). The sample datasets are regression fixtures;
run `scripts/test-all.sh` before handing off a change.

## Licensing

The repository does not use one license for every kind of material.

- The application and source code are covered by the root [LICENSE](LICENSE).
- The format specification and documentation are covered by
  [CC BY-NC 4.0](licensing/FORMAT-LICENSE.md).
- Third-party components keep their own licenses.

See the [licensing guide](licensing/README.md) for the full breakdown,
[commercial licensing](licensing/COMMERCIAL-LICENSING.md), and
[third-party notices](licensing/THIRD-PARTY-LICENSES.md). The licensing guide also distinguishes the illustrative Yoyodyne notice in the upstream PolyForm text from OGF’s actual notice.

## Core rule

**Keep the data authoritative. Applications may interpret and display it, but
must not silently change its stored values or meaning.**

---

_>> You wrote it - you read it <<_


# Open Genealogy Format (OGF)

OGF is a human-readable, self-describing format for genealogical data.

It is not another all-in-one genealogy application. OGF provides an open format,
shared conventions and a **toolbox for genealogy enthusiasts** — so people can
work with their own data using the tools that suit them. The OGF Viewer is one
such tool, not the boundary of what can be built with OGF.

[ _>> You can read it - you can write it <<_ ](https://ameros.github.io/open-genealogy-format/learn/)

It uses YAML multi-document files and keeps records, metadata and presentation separate.

The format has an open field vocabulary: applications must preserve fields they
do not recognize. Records are connected by stable identifiers, not by copied
names. Import and display must not silently invent facts or change stored data.
The dictionary defines useful OGF fields and labels; it does not translate tags
from GEDCOM or other source formats. The viewer starts with an empty project by
loading reusable defaults from `defaults/meta.yaml` and
`defaults/dictionary.yaml`. These standalone YAML documents can be copied and
adapted for other OGF projects. For a practical introduction written for genealogists, visit [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/).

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
- `scripts/build-learn-site.js` — builds the public learning pages from Markdown.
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
Run `node scripts/build-learn-site.js` after editing a file in `learn-content/` to rebuild the public learning pages. The generated HTML is static and can be indexed without JavaScript. Run `scripts/test-all.sh` during development to validate the sample YAML fixtures, learning pages and date phrasing. The checks require Node.js, Python 3, and the PyYAML test dependency. On macOS,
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
- [Viewer guide](VIEWER-GUIDE.md) — a short guide to using the OGF viewer.
- [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) — the public, beginner-friendly guide to writing genealogy data, with separate pages for people, families, dates, sources, images, examples and general folder organisation.
- [How OGF works](https://ameros.github.io/open-genealogy-format/learn/how-ogf-works/) — a short introduction to OGF’s data-first approach and its different views.
- Markdown source for the learning pages is kept in `learn-content/`; generated HTML is in `learn/`.

The [OGF specification](specs/SPECIFICATION.md) is the authoritative
description of the format.

| Document | What it covers |
|---|---|
| [Specification](specs/SPECIFICATION.md) | Records, identifiers, metadata, dictionary, dates and presentation rules |
| [GEDCOM import](specs/GEDCOM-IMPORT.md) | How GEDCOM 5.5.1 hierarchy and repeated occurrences are preserved during import |
| [Tree view](specs/TREE-VIEW.md) | Tree relationships and tree-specific behavior |
| [Name display](specs/NAME-DISPLAY.md) | Viewer settings for choosing and displaying name variants |

## Using the OGF viewer

## Editing and downloading YAML

Use the **YAML** toolbar menu to choose **Edit YAML** (opens the in-viewer
editor) or **Download YAML** (downloads the current project stream, including
records, dictionary and metadata). The **Open current sample YAML** control
opens the original sample file separately for inspection.

## Exporting the family tree

Use **Export tree** to open the PDF print workflow. **SVG** remains available
under **Advanced export formats**. SVG exports the currently rendered tree as
clean vector artwork without photographs and follows the active generation
controls. PDF opens a dedicated print layout containing the rendered tree and
its photographs. Use the browser print dialog and choose **Save as PDF**.

SVG and PDF support A4, A3, A2, A1 and A0 paper sizes, in landscape or portrait
orientation. The PDF route uses the browser's native print pipeline; it does
not create a PDF download directly. The export dialog is also available from
the tree toolbar while the full-screen tree workspace is open.


### Printing large family trees

Use **Export tree → PDF** to open the print layout. Choose a paper size (A4–A0), orientation, and one of two scaling modes:

- **Fit to one page** scales the complete currently rendered tree to a single sheet.
- **Actual size** preserves the tree's native SVG scale (96 CSS pixels per inch). If the tree is larger than the selected sheet, the output is tiled across multiple pages with 10 mm margins. Assemble the sheets after printing.

Choose **Print → Save as PDF** in the browser. For reliable dimensions, use the same paper size and orientation in the print dialog and disable browser headers and footers. SVG export remains available under **Advanced export formats**; it omits photographs and is intended for vector editing or web publishing.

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

---
The tool is listed @ https://www.cyndislist.com

Here you can add a link to the list: http://www.cyndislist.com/create-a-link-to-cyndis-list/

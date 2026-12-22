# OGF sample fixtures and regression checks

The files in `../samples/` are both user-facing examples and regression fixtures.
Keep them realistic: a sample should demonstrate the actual OGF/YAML structure
used by the viewer, not only an isolated mock object.

## Fixture roles

- `sample-en-from-gedcom.ogf.yaml` — independently assembled Kennedy family facts expressed with GEDCOM-style field keys, date notation, source references, marriage-specific names and an archival family photo.
- `sample-en-repeated-events.ogf.yaml` — repeated structured occurrences and
  the association of each occurrence's own nested values.
- `sample-en-person-timeline.ogf.yaml` — Person Timeline configuration,
  repeated event details, multiple marriages, divorce and linked child births.
- `sample-en.ogf.yaml` — OGF-native Kennedy family dataset, including contextual marriage names, three ancestor generations, siblings, descendants, source records and the family photograph.
- `sample-pl.ogf.yaml` — a compact Polish-language dataset with localized field names, three individuals, one family and one source.
- `sample-en-custom-keys.ogf.yaml` — a separate compact Morgan family dataset (three individuals, one family and one source) demonstrating custom field names, a matching dictionary, display settings and relationship mappings.

## Running checks

The test runner needs Node.js, Python 3, and the PyYAML test dependency.
On macOS, use a virtual environment so that you do not change the system Python:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-test.txt
```

The runner automatically prefers `.venv/bin/python` when that environment exists. You can also set `PYTHON` to an interpreter with PyYAML installed.

Then run:

```sh
scripts/test-all.sh
```

This checks version/changelog consistency, the Action–Accent–Aura token vocabulary and mobile dark-mode tree-node styling, and the repository Agent Skills setup; rebuilds and checks the public static learning pages and their links; validates that every sample is parseable YAML with valid document headers; checks key structural invariants in the GEDCOM and repeated-event fixtures; and runs date-phrase unit tests against date values preserved in the Kennedy family GEDCOM-style sample. It requires Node.js and Python 3. The required Python package is declared in
`requirements-test.txt`; the runner prints the install command if it is missing.

## Adding a regression case

When implementing a feature:

1. Add or extend the most relevant sample with a representative real-world
   structure and keep its original data semantics intact.
2. Add an assertion to `scripts/test-fixtures.py` for the YAML structure or
   cross-record invariant.
3. Add an assertion to `scripts/test-regressions.js` when the feature has a
   pure formatting or transformation rule that can be tested independently.
4. Run `scripts/test-all.sh` and `node scripts/check-versions.js` before
   packaging the change.

Do not replace existing sample data with synthetic fixtures if the existing
sample already covers the behaviour. Prefer extending the existing sample so
that it remains a useful end-to-end example as well as a regression fixture.

The two Kennedy family fixtures each contain 17 Individual records, six Family records and six Source records. They are independently assembled from cited archival and institutional sources, not copied from the former Presidents GEDCOM dataset. It also checks that every sample/default metadata and dictionary document carries its explanatory YAML comment block.

The JavaScript regression suite also checks the image-caption helper integrated in the main viewer script, including missing and empty values, without changing the source record.

The Person Timeline unit suite runs from `scripts/test-person-timeline.js`. It
checks date-year extraction, repeated-group occurrence boundaries, dictionary
labels, marriage and child-birth collection, related-record links, and the
requirement that timeline construction never mutates source records.

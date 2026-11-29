# Writing genealogy data by hand

OGF is designed to be readable and writable without a special editor. You can
create a project in a text editor, save it as `.ogf.yaml`, and open it in the
OGF viewer. This guide introduces the YAML structure used by OGF.

Start with the [English sample](../samples/sample-en.ogf.yaml), the
[GEDCOM-derived sample](../samples/sample-en-from-gedcom.ogf.yaml), or the
[repeated-events sample](../samples/sample-en-repeated-events.ogf.yaml). The
links open the actual YAML files so you can see complete working examples.

## 1. A project is a sequence of YAML documents

An OGF file contains multiple YAML documents. Each document starts with `---`.
A document represents one record or one project-level configuration document.

```yaml
---
id: "@meta@"
type: Meta
format_version: 1
version: 3
language: en

---
id: "@dictionary@"
type: Dictionary
name: Name
birth_date: Date of birth

---
id: "@I1@"
type: Individual
name: Alex Smith
birth_date: "25 NOV 1976"
```

Every record needs an `id` and a `type`. The `@meta@` document contains shared
project settings. The `@dictionary@` document gives readable labels to field
keys and controls their order and grouping in the viewer.

## 2. Write one person per Individual record

Use a separate `Individual` document for each person. Choose a stable unique
identifier and refer to that identifier from other records.

```yaml
---
id: "@I1@"
type: Individual
name: Alex Smith
sex: M
birth_date: "25 NOV 1976"
birth_place: London
occupation: Teacher
```

Field names are open: you can use the vocabulary that makes sense for your
project. Add custom fields to the dictionary if you want a specific label or
position in the viewer. The viewer must preserve fields it does not recognize.

## 3. Connect people with references

A reference is the identifier of another record. Keep people and families in
separate records rather than copying their names into relationship fields.

```yaml
---
id: "@I2@"
type: Individual
name: Jamie Taylor

---
id: "@F1@"
type: Family
husb: "@I1@"
wife: "@I2@"
chil:
  - "@I3@"
```

The identifiers in `husb`, `wife` and `chil` must match the `id` values of the
corresponding Individual records. OGF does not infer missing people or
relationships.

## 4. Use lists for multiple values and repeated structured events

A YAML list starts each item with `-`. Use a list of scalars when a field has
multiple independent values:

```yaml
name_variant:
  - Alex Smith
  - Alexander Smith
```

Use a list of objects when each occurrence has its own related details. Keep
each event's type, date, place and note together in the same item:

```yaml
even:
  - type: Award
    date: "1944"
    plac: London
    note: Military decoration
  - type: Occupation
    date: "1950"
    plac: Oxford
    note: Appointed lecturer
```

Do not create keys such as `even_1`, `even_2` or parallel arrays such as
`even_type` and `even_date` for these occurrences. The list order is meaningful
and each item remains an independent event. See the
[repeated structures article](../articles/repeated-structured-events.md) and the
[repeated-events sample](../samples/sample-en-repeated-events.ogf.yaml).

## 5. Add labels and organize fields with the dictionary

The dictionary is another YAML document. Its keys must match the field keys
used in records. Values are human-readable labels and may include descriptions.

```yaml
---
id: "@dictionary@"
type: Dictionary
name: Name
sex: Sex

birth_date: Date of birth
birth_place: Place of birth

occupation: Occupation

even: Events
even.type: Event type
even.date: Event date
even.plac: Event place
even.note: Event note
```

The order of entries controls field order. Blank lines separate display groups.
For nested fields inside a structured list, use dotted paths such as
`even.type` and `even.date`. The top-level `even` entry labels the group; dotted
entries label the fields inside each occurrence. They do not create separate
record keys.

## 6. Store dates as written

OGF accepts GEDCOM-style date expressions and EDTF dates. Quote date values so
they remain strings and are not interpreted as YAML timestamps.

```yaml
birth_date: "25 NOV 1976"
death_date: "ABT 2016"
marriage_date: "BET 1900 AND 1905"
other_date: "1900-05-12"
```

Keep qualifiers such as `ABT`, `CAL`, `EST`, `BEF` and `AFT` when they are part
of the source information. The viewer may phrase them for display using
`@meta@` templates, but it must not rewrite the stored value. See the
[date rules in the specification](../specs/SPECIFICATION.md).

## 7. YAML habits that prevent common mistakes

- Indent nested values consistently with spaces; do not use tabs.
- Quote identifiers such as `"@I1@"` and references such as `"@F1@"`.
- Quote dates, especially GEDCOM expressions and dates containing spaces.
- Use a list (`-`) when there are multiple occurrences.
- Keep the details belonging to one event inside the same list item.
- Do not reuse an `id` for two documents.
- Do not invent a missing date, place, person or relationship to make a record look complete.
- Keep unknown or source-specific fields; add dictionary labels when useful.

## 8. Learn from the samples

Each sample is both a complete example to explore and a regression fixture used
during development:

- [English sample — straightforward OGF vocabulary](../samples/sample-en.ogf.yaml)
- [English sample — imported GEDCOM data and original date expressions](../samples/sample-en-from-gedcom.ogf.yaml)
- [Polish sample — localized labels and phrasing](../samples/sample-pl.ogf.yaml)
- [Custom keys sample — project-specific vocabulary](../samples/sample-en-custom-keys.ogf.yaml)
- [Repeated events sample — ordered structured occurrences](../samples/sample-en-repeated-events.ogf.yaml)

You can open any sample in the viewer from **Project / samples…** and inspect
its YAML with the YAML editor button.

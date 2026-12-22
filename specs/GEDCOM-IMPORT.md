# GEDCOM Import Rules

**Target:** GEDCOM 5.5.1 to Open Genealogy Format (OGF)  
**Status:** Import requirements

## 1. Purpose

This document defines the GEDCOM 5.5.1 to OGF import rules. It supplements
[the OGF specification](SPECIFICATION.md). Import changes structure, not
genealogical meaning.

## 2. Strict transformation policy

The importer must not:

- Infer missing facts.
- Invent people or families.
- Invent relationships.
- Complete incomplete dates or places.
- Translate field values.
- Enrich records using external knowledge.
- Replace references with names.
- Silently discard unknown tags.
- Destructively normalize source values.

The importer may flatten unique GEDCOM paths into OGF field keys, while preserving repeated structured occurrences as nested ordered objects.

## 3. Supported record types

The importer creates dedicated OGF records for:

| GEDCOM record | OGF type |
|---|---|
| `INDI` | `Individual` |
| `FAM` | `Family` |
| `SOUR` | `Source` |
| `REPO` | `Repository` |
| `SUBM` | `Submitter` |

Other GEDCOM record types do not receive dedicated card interfaces in the current application.

Other records and their data may be used to resolve references or media, or preserved where appropriate, but must not be silently converted into invented genealogical entities.

## 4. Identifier preservation

GEDCOM cross-reference identifiers must be preserved exactly.

Examples:

```gedcom
0 @I1@ INDI
0 @F1@ FAM
0 @S1@ SOUR
```

Become:

```yaml
id: "@I1@"
type: Individual
```

```yaml
id: "@F1@"
type: Family
```

```yaml
id: "@S1@"
type: Source
```

The importer must not:

- Remove `@` delimiters.
- Rename identifiers.
- Renumber identifiers.
- Generate replacement identifiers.
- Derive identifiers from names or dates.

Every reference must continue to point to the same identifier.

After import, the Viewer does not rewrite these identifiers. When a user creates
a new record, it examines the imported IDs for a consistent numeric-suffix
pattern for that record type and continues it from the highest existing
number. If the type has no clear pattern, the Viewer uses a recognizable
project-wide convention when one can be inferred; otherwise it falls back to
the GEDCOM-inspired prefixes described in the OGF specification. This affects
only newly created records and never renumbers imported records or their
references.

After import, the Viewer does not rewrite these identifiers. When a user creates
a new record, it examines the imported IDs for a consistent numeric-suffix
pattern for that record type and continues it from the highest existing
number. If the type has no clear pattern, the Viewer uses a recognizable
project-wide convention when one can be inferred; otherwise it falls back to
the GEDCOM-inspired prefixes described in the OGF specification. This affects
only newly created records and never renumbers imported records or their
references.

## 5. Preserving GEDCOM hierarchy and repeated occurrences

GEDCOM uses hierarchical levels. The importer preserves source tag names and
values without semantic remapping. Unique paths may continue to be flattened
by lowercasing tag names and joining path components with underscores.

Examples of unique paths:

| GEDCOM path | OGF key |
|---|---|
| `NAME` | `name` |
| `NAME.GIVN` | `name_givn` |
| `NAME.SURN` | `name_surn` |
| `BIRT.DATE` | `birt_date` |
| `BIRT.PLAC` | `birt_plac` |
| `DEAT.DATE` | `deat_date` |
| `MARR.DATE` | `marr_date` |
| `_MARNM` | `_marnm` |

The importer does not translate GEDCOM tags into default human-readable OGF
fields. Leading underscores in extension tags must be preserved. A structural
parent with children and no own value must not create an extra empty flattened
field.

### 5.1 Repeated tags: general rules

The importer must preserve repeated source occurrences and their order at
every hierarchy level:

1. Repeated leaf tags become an ordered YAML list of scalar values under one
   field key.
2. Repeated structured tags become an ordered YAML list of objects under one
   field key. Each object contains only the child data belonging to that
   occurrence.
3. Repeated children are handled recursively. Repeated leaf children become
   scalar lists; repeated structured children become lists of objects.
4. If a structured parent also carries a value, preserve it as the `value`
   member of that occurrence object.
5. Unique paths may retain the established flattened keys for compatibility.

For example:

```gedcom
1 RESI
2 DATE 1900
2 PLAC London
1 RESI
2 DATE 1910
2 PLAC Paris
```

becomes:

```yaml
resi:
  - date: "1900"
    plac: London
  - date: "1910"
    plac: Paris
```

It must not become parallel arrays under `resi_date` and `resi_plac`, because
the association between each date and place would be implicit and fragile.

For repeated `EVEN` tags, the occurrence objects retain their own `type`,
`date`, `plac` and other child tags. The importer must not generate numbered
synthetic keys such as `event_1`, `event_2`, `resi_1`, or suffix keys `_2`/`_3`
for repeated occurrences. The `@dictionary@` contains one entry for each unique
top-level OGF field key and may contain reusable dotted-path definitions for
nested child fields (for example, `even.type`). It never contains entries for
individual occurrences or synthetic occurrence numbers. See
[the specification section on repeated structures](SPECIFICATION.md#61-repeated-source-occurrences)
for the general OGF representation and dictionary rules.

### 5.2 Tag names and values

Tag names are source data. Lowercasing and flattening unique paths only make
them valid, consistent OGF field keys; they do not translate their meaning.
Values are preserved, subject only to explicitly documented structural
handling such as removal of GEDCOM name-delimiter slashes from a top-level
personal name.

### 5.3 Multiline values and GEDCOM continuations

YAML block scalars are supported for scalar values at the document root and
inside nested objects and repeated lists. Folded style (`>`) joins wrapped
source lines with spaces for continuous paragraph display. Literal style
(`|`) preserves line breaks in the stored value.

During GEDCOM import, `CONC` appends its text directly to the immediately
preceding value without inserting a separator. `CONT` appends a newline and
then its text. Both tags are continuation syntax, not OGF fields; the importer
must not emit `conc` or `cont` keys. Continuations work for root values,
nested values and repeated structured occurrences while preserving source order.

### 5.4 Structural parents

A structural parent that has child tags but no own value must not produce an
empty field when it occurs once.

Input:

```gedcom
1 BIRT
2 DATE 25 NOV 1976
```

Output:

```yaml
birt_date: "25 NOV 1976"
```

It must not produce:

```yaml
birt: ""
birt_date: "25 NOV 1976"
```

## 10. Date preservation

GEDCOM date expressions must be preserved exactly as imported.

Examples:

```yaml
birt_date: "25 NOV 1975"
birt_date: "NOV 1975"
birt_date: "1975"
birt_date: "ABT 1975"
birt_date: "BEF 1976"
birt_date: "BET 1975 AND 1976"
birt_date: "FROM 1975 TO 1976"
```

The importer must not convert these expressions into EDTF.

OGF supports both GEDCOM-style expressions and EDTF. Applications may interpret either notation for sorting, filtering, search or display, while retaining the original stored value.

The importer must preserve qualifiers and expressions it cannot interpret.

It must not assume that GEDCOM `CAL`, `EST` and `ABT` have identical meanings to EDTF `?`, `%` and `~`.

The viewer may apply the corresponding `@meta@` display templates without
changing the stored date value: `ABT` uses `date_approx`, `BEF` uses
`date_before`, `AFT` uses `date_after`, and `BET ... AND ...` uses
`date_range`. `CAL` and `EST` have their own `date_calculated` and
`date_estimated` templates; `FROM ... TO ...`, `FROM ...` and `TO ...` use
`date_range`, `date_from` and `date_to` respectively. These are presentation
rules only. A plain date is displayed unchanged, and the original GEDCOM
expression remains the canonical stored value.

## 11. Dictionary generation

A new empty OGF project starts with a default `@dictionary@` containing a
curated set of human-readable OGF fields. This dictionary is a starting
vocabulary for users; it does not contain GEDCOM tag mappings.

A GEDCOM import starts with an import-specific, otherwise empty `@dictionary@`.
The importer populates it exclusively from the unique top-level field keys
actually present in imported records. It does not merge in the starter-project
defaults and does not consult those defaults to rename imported fields.
Nested child keys inside structured occurrences do not become separate
dictionary entries.

### 11.1 Included fields

Include the flattened keys used by imported:

- Individual records.
- Family records.
- Source records.
- Repository records.
- Submitter records.

Exclude structural keys:

- `id`
- `type`

Include each unique top-level OGF field key once, regardless of how many times
it occurs in imported records. Repeated occurrences are represented as lists
under that key and do not create additional occurrence-specific dictionary
entries. For structured values, also include one reusable dictionary definition
for each distinct nested path, using dot notation such as `even.date` or
`even.plac`. These dotted entries provide labels, descriptions and optional
value choices for nested child fields; they are dictionary paths, not additional
record keys and must never be exposed as standalone fields in the Add Field
selector. A nested path is included once regardless of how many occurrences
contain it.

### 11.2 Repeated values

A record may contain repeated scalar or structured tags. Repeated scalar
values are stored as ordered YAML lists. Repeated structured occurrences are
stored as ordered lists of objects so fields belonging to each occurrence
remain together. The importer must not create numbered field keys or duplicate
dictionary entries. The viewer and editor must preserve the structure and
order when displaying, editing and saving the record.

### 11.3 Labels and descriptions

Every imported key receives a neutral generated display label derived from its
flattened key. The importer must not infer a semantic label from a GEDCOM tag.

The importer must not invent semantic descriptions for unknown tags. Starter
dictionary labels are available only when creating a new empty OGF project;
they are not merged into an imported project.

### 11.4 Shared dictionary

The dictionary is shared by Individuals, Families, Sources, Repositories and Submitters. References to any imported record remain ID-based; a Submitter field that contains an Individual cross-reference is rendered as a navigable link.
Nested path entries (for example, `even.date`) describe child fields inside a
structured parent and are used when rendering those values. They are not
standalone fields that can be added to a record.

The Add Field interface must use the dictionary as its source of available fields.

A custom field must be defined in the dictionary before it can be added to a card.

Removing a dictionary entry must not delete existing record data.

### 11.5 Key replacement

When a key is renamed, the change must be synchronized across the dictionary and all records.

A rename must not silently overwrite another field.

If multiple source keys would map to the same destination key, the application must report the collision and require explicit resolution. It must not silently merge or discard values.

## 12. Presentation-only transformations

The importer and viewer may provide presentation features without modifying stored values.

These include:

- Rendering internal `@id@` references as clickable links.
- Rendering URLs as links.
- Creating Google Maps links from recognized coordinate pairs.
- Displaying images from `OBJE.FILE` when the corresponding record type has
  an explicit entry in `@meta@.image_field`. The importer may provide the
  default `obje_file` configuration for Individual, Family and Source records;
  viewers must use the configured field names rather than guessing them.
- Displaying the value imported from `OBJE.TITL` as an italic portrait caption
  on record details cards. The importer may provide `image_caption: obje_titl`;
  the caption remains an ordinary record field and is not rewritten.
- Displaying dictionary descriptions beside field labels.
- Organizing fields into visual groups.

These features must not alter the underlying imported values.

## 13. Field grouping and layout

During GEDCOM import, each top-level GEDCOM tag and all of its descendants
belong to one dictionary group. For a unique path, `BIRT.DATE` and `BIRT.PLAC`
may be flattened to `birt_date` and `birt_plac` and placed in the same group.
When a structured tag repeats, its single dictionary key (for example, `resi`)
represents the ordered occurrence groups; its child keys remain nested inside
each occurrence object. Group identity is based on the top-level source tag,
consistently across records; it is not inferred from translated meanings.

The importer preserves first-seen field order and writes dictionary blank lines
between groups. Record fields themselves contain only data and do not carry
presentation grouping. The viewer derives card order and grouping exclusively
from the dictionary. Unknown fields remain visible in an ungrouped fallback
section.

Optional comments in the dictionary may visually annotate groups for people
reading the YAML, but comments are not parsed and have no effect on grouping.
The application does not offer per-record field/group move controls.

## Final rule

**Import is a transformation of structure, not an interpretation of genealogy.**

When a value, relationship, date or reference cannot be interpreted safely, preserve it rather than guessing.

Related: [OGF specification](SPECIFICATION.md) · [Project overview](../README.md)

### 11.5 OGF presentation metadata retained during import

GEDCOM import must not merge the starter project's genealogical field
dictionary into the imported dictionary. It should, however, initialize OGF
presentation metadata that GEDCOM does not supply, including display templates,
tree relationship configuration, and date-description templates. The shared `gender` configuration is initialized when imported records contain
the GEDCOM `SEX` field, using `M`, `F` and `U` as recognized values and standard English labels in `gender.labels`. Importers must not create a
`sex_values` dictionary companion for gender presentation. Original GEDCOM IDs
and references remain unchanged. These settings do not add genealogical facts
or unused starter fields to imported records.


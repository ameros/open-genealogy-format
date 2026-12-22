# Open Genealogy Format — Specification

**Status:** Stable release  
**Version:** 1.6.0

## 1. Purpose

Open Genealogy Format (OGF) is a human-readable, self-describing format for genealogical data.

It uses YAML multi-document streams to store records, references, metadata and field descriptions.

The specification version identifies this document revision. It is independent of
`@meta@.format_version`, which identifies the OGF data format, and
`@meta@.version`, which identifies the metadata contract used by an OGF data file.
The project release, specification, format, and metadata contract have separate
versioning rules. See [VERSIONING.md](../VERSIONING.md).

OGF separates:

1. Stored genealogical data.
2. Metadata describing the data.
3. Presentation and interpretation performed by applications.

An application must not silently change stored data when presenting or interpreting it.

## 2. Core principles
### 2.1 Flat records

Every record is a top-level YAML document separated by `---`.

Records must not require a fixed hierarchical genealogical structure. Most
fields are scalar values or ordered scalar lists; nested objects and lists are
also permitted when needed to preserve repeated structured source occurrences
and the association between their child fields.

### 2.2 Open vocabulary

Only `id` and `type` are reserved structural keys. `id` is the record-identifier
key; it is not a record type and must not be used as a value of `type`. `type`
identifies the kind of record, and its vocabulary is extensible.

All other field names are open identifiers, conventionally written in lowercase `snake_case`.

Applications must preserve unknown fields.

### 2.3 Data preservation

Applications must not silently:

- Infer missing facts.
- Invent relationships.
- Translate values.
- Normalize original source values destructively.
- Discard unknown fields.
- Replace references with display names.

### 2.4 Presentation independence

A viewer may derive labels, links, images, map links and interpreted dates for display.

These derived elements must not overwrite the original stored values.

## 3. File structure

An OGF file is a UTF-8 YAML multi-document stream.

Each document represents one record.

A record has two required structural fields:

| Field | Requirement | Meaning |
|---|---|---|
| `id` | Required | Reserved structural key containing the unique record identifier; stored without reference delimiters for OGF-generated records |
| `type` | Required | Reserved structural key containing the record type; the type vocabulary is extensible |

Example:

```yaml
---
id: "@I1@"
type: Individual

name: John Smith
birth_date: "25 NOV 1976"
---
id: "@F1@"
type: Family

husband: "@I1@"
```

YAML lists may be used where a field contains multiple values.

### 3.1 Multiline scalar values

OGF supports YAML literal and folded block scalars for string values. They may
be used at the document root and inside nested objects and repeated lists.

Use the literal block indicator (`|`) when line breaks are part of the stored
text. The line breaks are preserved in the scalar value:

```yaml
source_text: |
  The register records the family in this parish.

  The entry continues with a separate paragraph.
```

Use the folded block indicator (`>`) when source lines are wrapped for
readability but the value should read as continuous prose. Line breaks between
ordinary non-empty lines are folded into spaces:

```yaml
source_text: >
  The register records the family in this parish,
  including the names of the parents and children.
```

Both forms represent one scalar string value, not a list or a nested record.
They may appear wherever a scalar value is valid, including within a repeated
structured occurrence. Applications that read and write OGF must preserve the
resulting string content, including meaningful line breaks. Presentation may
wrap text to fit its display area, but must not silently rewrite the stored
value.

Block scalar indentation is YAML syntax: the indentation of the content
determines the scalar's extent, and the enclosing field's indentation must be
respected. YAML chomping indicators may be accepted by YAML-compatible readers;
the stored value follows the YAML scalar semantics used by the reader.

## 4. Record types

The OGF type system is extensible.

The current viewer provides dedicated card interfaces for:

- `Individual`
- `Family`
- `Source`
- `Repository`
- `Submitter`

The record type vocabulary remains extensible.

### 4.1 Individual

Represents a person.

Example:

```yaml
---
id: "@I1@"
type: Individual

name: John Smith
birth_date: "25 NOV 1976"
birth_place: London
```

### 4.2 Family

Represents a family or partnership and its relationships.

Example:

```yaml
---
id: "@F1@"
type: Family

husband: "@I1@"
wife: "@I2@"
children:
  - "@I3@"
```

Field names are not mandatory globally. The dictionary defines their labels.

### 4.3 Source

Represents a genealogical source.

Example:

```yaml
---
id: "@S1@"
type: Source

source_title: Parish Register
source_text: Parish register entry transcript
```

Source identifiers and references must be preserved.

### 4.4 Repository

Represents an institution or other repository that holds a source.

Example:

```yaml
---
id: "@R1@"
type: Repository

repository_name: City Archives
repository_website: https://example.org/archive
```

Repository records may be referenced by Source records. A viewer should preserve
those references and may render them as navigable links.

### 4.5 Submitter

Represents a person who supplied or contributed information to the genealogy
project. A Submitter is a contributor/contact record, not automatically an
Individual record. If a Submitter is also represented by an Individual record,
one or more Submitter fields may contain that Individual's `@...@` identifier.
The viewer resolves such references by record ID and renders them as navigable
links; it does not infer a person match from names.

Example:

```yaml
---
id: "@U1@"
type: Submitter
name: Eleanor Reed
individual: "@I2@"
email: eleanor@example.org
```

## 5. Identifiers and references
### 5.1 Identifiers

Every record must have a unique identifier.

Identifiers are strings and must be treated as opaque values.

Examples:

- `@I1@`
- `@F1@`
- `@S1@`
- `@U1@`
- `@meta@`
- `@dictionary@`

An importer must preserve source identifiers exactly when importing them.

It must not strip delimiters, renumber records or derive identifiers from names or dates.

Applications may create readable identifiers for new records. Whatever
identifier style is used, each identifier must be unique within the project.
Existing identifiers—including imported GEDCOM identifiers—must be preserved
exactly. When importing data, applications must not rename records or rewrite
the references that point to them.

#### Recommended identifier generation

The record's `type` field is authoritative. Applications must not infer or
change a record's type from its identifier prefix.

When creating a record in an existing project, an application should try to
recognize the numeric-suffix convention already used by records of that type.
If the pattern is consistent, the new identifier should retain its prefix,
separator, reference delimiters and numeric zero-padding, and use the next
number after the highest existing suffix for that type. The number of records
must not be used as the next number: gaps may be intentional or left by deleted
records. Identifiers already present in the project must never be reused.

If the type has no recognizable pattern, the application may infer a shared
type-name or GEDCOM-style convention from other record types when that
convention is clear. If the existing identifiers are absent, opaque or
ambiguous, the recommended fallback is the GEDCOM-inspired convention:

| OGF record type | Prefix | Example |
|---|---|---|
| Individual | `I` | `@I1@` |
| Family | `F` | `@F1@` |
| Source | `S` | `@S1@` |
| Repository | `R` | `@R1@` |
| Submitter | `U` | `@U1@` |

The `@...` delimiters are part of the identifier in this convention, matching
the familiar GEDCOM cross-reference form. The reserved `@meta@` and
`@dictionary@` identifiers are fixed configuration records, not generated
genealogical record IDs.

This is a generation recommendation, not a closed identifier grammar. OGF
identifiers remain opaque strings; importers and editors must preserve valid
existing identifiers even when they do not match any listed pattern.


### 5.2 References

A reference is a field value containing a record identifier.

References must remain references. They must not be replaced by a person's name or another presentation value.

A viewer may resolve references and display clickable links.

### 5.3 Reverse references

A viewer may calculate reverse references by inspecting existing records.

Reverse references are presentation-derived and do not require duplicate stored fields.

A reverse reference must not be mistaken for an independently stored genealogical assertion.

## 6. Field names and repeated structures

OGF field names are open. Importers must preserve source tag names and values;
they must not silently translate source tags into a different OGF vocabulary.
The field dictionary defines labels and presentation groups, but it is not a
source-format mapping table. A user may rename imported fields explicitly.

A dictionary entry may also include optional `record_types` guidance for the
Viewer's Add Field suggestions. This is descriptive editor metadata only: it
does not define a closed field schema, validate records, or limit which fields
may be stored or imported. An omitted declaration in the built-in dictionary
defaults to Individual suggestions; explicitly listed types may include
multiple built-in record types, or `all`. Custom record types and existing
record data remain unrestricted by these hints.

Importers may flatten a unique hierarchical source path into a field key when
that preserves the source structure without losing occurrence boundaries.
Examples include:

| Source path | OGF key |
|---|---|
| `NAME` | `name` |
| `NAME.GIVN` | `name_givn` |
| `NAME.SURN` | `name_surn` |
| `BIRT.DATE` | `birt_date` |
| `BIRT.PLAC` | `birt_plac` |
| `BIRT.PLAC.MAP.LATI` | `birt_plac_map_lati` |
| `_MARNM` | `_marnm` |

Unknown paths remain available and leading underscores in extension tags must
be preserved. The importer must not translate source-derived keys into starter
fields such as `birth_date` or `marriage_date`.

### 6.1 Repeated source occurrences

Repeated source tags must preserve both their source order and their occurrence
boundaries. Importers must apply these general rules at every hierarchy level:

- Repeated leaf tags (tags without child tags) become an ordered list of scalar
  values under one field key.
- Repeated structured tags (tags with child tags) become an ordered list of
  objects under one field key. Each object contains the child tag names and
  values belonging to that particular occurrence.
- Repeated structured children remain nested under their containing
  occurrence; repeated leaf children become ordered scalar lists.
- A structured parent value, when present, is retained as the `value` member
  of that occurrence object.
- Unique source paths may retain the existing flattened-key representation
  for compatibility, provided no repeated occurrence is merged or separated.

For example, two `RESI` occurrences must be represented as:

```yaml
resi:
  - date: "1900"
    plac: London
  - date: "1910"
    plac: Paris
```

They must not be flattened into parallel `resi_date` and `resi_plac` arrays,
because that loses the explicit association between each date and place.

The same rule applies to general events. For example, repeated `EVEN`
occurrences retain their own event type, date and place:

```yaml
even:
  - type: Name Change
    date: "1900"
    plac: London
  - type: Occupation Change
    date: "1910"
    plac: Paris
```

The dictionary contains one entry for the top-level key `even` and one reusable
dotted-path definition for each distinct nested child, for example
`even.type`, `even.date` and `even.plac`. Dotted paths provide labels,
descriptions and optional value choices for nested fields. They are not
standalone record keys and must not appear as independent choices in Add Field.
Importers and viewers must never create synthetic keys such as `event_1`,
`event_2`, `resi_1` or `_2`/`_3` suffixes to represent repeated occurrences.
The dictionary describes field vocabulary and nested field paths, not individual
occurrences.

## 7. Metadata: `@meta@`

The optional `@meta@` document describes the metadata contract between an OGF
data file and applications that interpret or render it. It contains file-level
metadata, shared data-interpretation mappings, and renderer-specific settings.

The `version` property versions this metadata contract. It does not version the
OGF application, individual records, or the specification document itself.

Example:

```yaml
---
id: "@meta@"
type: Meta
format_version: 1
version: 1
language: en
encoding: UTF-8
individual_display_field: name
family_display_field: "{$wife.name} & {$husband.name}"
date_approx: "About {date}"
date_uncertain: "Possibly {date}"
date_range: "Between {start} and {end}"
date_before: "On or before {date}"
date_after: "On or after {date}"
```

The `language` field identifies the primary language used for presentation.

The viewer's standard metadata defaults are:

| Property | Default example | Purpose |
|---|---|---|
| `language` | `en` | Primary presentation language |
| `encoding` | `UTF-8` | Text encoding declaration |
| `individual_display_field` | `name` | Individual card and link title |
| `family_display_field` | `{$wife.name} & {$husband.name}` | Family card and link title |
| `date_approx` | `About {date}` | Approximate-date description |
| `date_uncertain` | `Possibly {date}` | Uncertain-date description |
| `date_range` | `Between {start} and {end}` | Date-range description |
| `date_before` | `On or before {date}` | Open-ended date ending |
| `date_after` | `On or after {date}` | Open-ended date beginning |

These are optional conventions, not mandatory schema properties. Applications may use built-in defaults when a property is absent. Samples should include the complete set so that their intended display behavior is explicit. Localized samples may translate the date-description templates and use display fields appropriate to their own dictionary keys.

Metadata must not be used to rewrite record values.

### 7.1 OGF format version

`@meta@.format_version` is a positive integer identifying the OGF data-format
contract used by the file. It covers the structure and meaning of OGF records,
identifiers, references, and other format-level rules. It does not identify a
viewer release or a renderer implementation.

- Version `1` is the first OGF format contract.
- A change that makes existing OGF data structurally or semantically
  incompatible requires a new format version.
- Compatible additions that older applications can safely preserve and ignore
  do not, by themselves, require a version increment.
- An application must not silently interpret an explicitly unsupported format
  version as version 1. It must report that the version is unsupported.
- A missing `format_version` identifies an unversioned/legacy file. Applications
  may retain legacy compatibility behavior, but new files and samples should
  include `format_version: 1`.

### 7.2 Metadata contract version

`@meta@.version` is a positive integer identifying the contract used by the
metadata document. It versions metadata interpretation, not the OGF record
format, application, or specification document.

- Version `1` is the first stable metadata contract.
- Version `3` defines the unified `gender` configuration. Readers should continue to accept metadata contract versions 1 and 2 where supported; legacy `gender_mapping` remains readable.
- A change that breaks compatibility with existing metadata or changes the
  meaning of an existing property requires a new contract version.
- Adding an optional property that older applications can safely ignore does
  not, by itself, require a version increment.
- An application must not silently interpret an explicitly unsupported
  metadata version as version 1. It must report that the version is unsupported.
- A missing `version` property identifies an unversioned/legacy metadata
  document. Applications may retain legacy compatibility behavior, but new
  files and first-release examples should always include `version: 1`.

The format version and metadata contract version are independent. An OGF file
may use format version 1 and metadata contract version 3, provided the
application supports both. An application should report the compatibility of
each contract separately. It must not silently downgrade either version.

### 7.3 Shared gender configuration

The optional `gender` object defines how an application interprets a configured
record field. It is shared metadata and may be used by tree rendering, record
cards and other features that need gender classification.

```yaml
gender:
  field: sex
  values:
    - M
    - F
    - U
  labels:
    M: Male
    F: Female
    U: Unknown
  male: M
  female: F
```

- `field` is the exact record field to read.
- `values` lists the values recognized by the project. It may include values
  beyond male and female, such as unknown or project-specific classifications.
- `labels` is an optional mapping from each stored value to its human-readable
  presentation label. Keys must be exact values from `values`; unlisted values
  are displayed unchanged. Labels do not alter stored data or classification.
  Applications should use these labels in record details and editing controls;
  a value without a label is displayed using its stored code.
- `male` and `female` identify the exact values representing those categories;
  when present, each must also occur in `values`.
- Matching is exact. Applications must not guess field names, translate values,
  or infer gender from names, relationships or other data.
- A missing field, missing value or value not matching `male` or `female` is
  unclassified. Values outside `values` must be preserved in the record and
  treated as unclassified.
- Applications must not modify the original record value.
- When editing the configured field, applications should offer `values` as
  selectable choices and use `labels` as their visible option text.
- Gender presentation labels belong in `@meta@.gender.labels`, not in
  dictionary companion keys such as `sex_values` or `gender_values`. The
  generic dictionary `<field>_values` mechanism remains available for other
  enumerated fields.

For backward compatibility, readers should continue to recognize the legacy
`gender_mapping` object (`field`, `male`, `female`). New files should use
`gender`. If both are present, `gender` takes precedence.

### 7.4 Tree configuration

An application may use the optional `tree` object in `@meta@` to configure how
the tree view identifies record types, reads Family relationships and displays
event fields. This is renderer-specific presentation configuration, not a
required OGF vocabulary or a new relationship assertion.

```yaml
tree:
  individual_type: Individual
  family_type: Family
  individual:
    birth:
      date: birth_date
      place: birth_place
      event_label: Birth
    death:
      date: death_date
      place: death_place
      event_label: Death
    burial:
      date: burial_date
      place: burial_place
      event_label: Burial
    additional_dates:
      - date: baptism.date
        event_label: Baptism
      - date: residence.date
        event_field: event.type
    children_birth_event_label: Child born
    spouse_death_event_label: Death of spouse
    children_death_event_label: Death of child
    parents_death_event_label: Death of parent
  family:
    partners:
      - husband
      - wife
    children:
      - children
    marriage:
      date: marriage_date
      place: marriage_place
      event_label: Marriage
    divorce:
      date: divorce_date
      event_label: Divorce
```

- `individual_type` and `family_type` identify the record types rendered by
  the tree.
- `family.partners` lists Family fields containing references to Individual
  records.
- `family.children` lists Family fields containing references to child
  Individual records.
- `individual.birth`, `individual.death` and `individual.burial` configure the
  date and place fields displayed on Individual nodes. Each may also specify
  `event_label`, a presentation label used by the Person Timeline.
- `individual.additional_dates` is an optional ordered list of date-field
  configurations. Each item uses `date` for a field path and `event_label` for
  its timeline label or `event_field` path for a dynamic label taken from the same occurrence. If both are configured, a non-empty `event_field` value takes precedence; otherwise `event_label` is used. If neither supplies a label, only the date is displayed. Dotted paths (for example `residence.date`) address a
  child field inside an existing nested object or repeated occurrence list.
  Each repeated occurrence becomes its own timeline event; sibling values from
  that same occurrence provide its displayed details. No timeline event data
  is written back to the record and no numbered dictionary keys are created.
- `individual.children_birth_event_label` optionally labels birth events
  collected from children linked through Family records; its default viewer
  label is `Child born`.
- `individual.spouse_death_event_label` optionally labels deaths collected
  from the other partners in linked Family records; the default is `Death of spouse`.
- `individual.children_death_event_label` optionally labels deaths collected
  from linked children; the default is `Death of child`. Both use the configured
  `individual.death` date/place mapping, retain the related person's own record
  details and provide a link to that Individual. Related people are deduplicated
  across multiple linked Family records. A child's death is included only when
  it falls within the selected parent's known lifetime, inclusive; an unknown
  parent birth or death boundary is treated as open. A spouse's birth is not
  included on this timeline; it belongs to the spouse's own timeline.
- `family.marriage` configures the date and place fields displayed on Family
  nodes and the event label used for each linked partner's Person Timeline.
- `family.divorce.date` configures the optional divorce date field displayed
  on Family nodes and in the Person Timeline; `event_label` supplies its label.
- A configured relationship field may contain a single reference or a list of
  references.
- Field names are open identifiers; the tree renderer uses configured keys
  and does not infer event meaning from field names or language.

The viewer's optional Person Timeline is a separate presentation of an existing
Individual record. It combines configured Individual dates, configured
additional date occurrences, marriage/divorce dates from Family records in
which the person appears in the configured partner fields, and configured
birth dates from children referenced by those Family records, deaths of children within the selected person’s lifetime, and deaths of parents within the selected person’s lifetime when the selected person is linked as a child. It follows only
the configured Family partner and child references; it does not infer missing
relationships or create genealogical facts. A date must contain a recognizable
year to be positioned. When month/day components are recognizable they refine
the approximate horizontal position; year-only dates use a mid-year anchor,
and ranges use their first endpoint. The original date text is displayed
unchanged. The timeline is read-only and does not alter YAML data.

Portrait image fields are configured separately through `@meta@.image_field`;
the mapping is shared by details cards and tree nodes. An optional
`@meta@.image_caption` identifies the record field whose value is displayed as
an italic caption beneath the portrait on a details card. This caption setting
does not affect tree nodes. A viewer must not infer either field from its name.
See section 12.

A viewer must not infer relationships from field names or reverse references
when no mapping is supplied. It must preserve the underlying record values and
references. Unresolved references may be reported by the viewer, but must not
be guessed or silently replaced. See [TREE-VIEW.md](TREE-VIEW.md) for the current
viewer behavior.

### 7.5 Contextual display metadata

The `@meta@` document may define the following optional properties:

| Property | Applies to | Purpose |
|---|---|---|
| `individual_display_field` | `Individual` | Selects the title shown on an Individual card and the text used when a link targets an Individual record. |
| `family_display_field` | `Family` | Selects the title shown on a Family card and the text used when a link targets a Family record. |

These properties configure presentation. They do not create, modify or replace genealogical facts, record identifiers or relationship references.

#### 7.5.1 Field-key form

A property may contain a bare field key. The application reads that field from the record whose display title is being generated:

```yaml
individual_display_field: name
```

This is shorthand for selecting one field; it is not a new record field.

#### 7.5.2 Template form

A property may instead contain a string template with one or more placeholders. Template values should be quoted in YAML.

`{field_key}` reads a field from the current record:

```yaml
individual_display_field: "{given_name} {family_name}"
```

`{$reference_key.field_key}` follows a reference field on the current record, then reads the named field from the referenced record:

```yaml
family_display_field: "{$wife.name_given} & {$husband.name}"
```

The reference field must contain a single record identifier. The referenced record must exist and contain the requested field. Literal text between placeholders, such as the ampersand and spaces in the example, is retained.

Within a placeholder, `||` separates fallback alternatives. Alternatives are evaluated from left to right, and the first present, non-empty value is used. Each alternative may be a current-record field or a reference expression:

```yaml
family_display_field: "{$husband_id.name} & {wife_name || $wife_id.name}"
```

In this example, `wife_name` is a family-specific presentation value. If it is missing, null or an empty/whitespace-only string, the viewer uses the name on the referenced wife Individual instead. This lets a Family retain the name used in that family context without changing the Individual's preferred name. The operator tests for an absent or empty display value, not JavaScript truthiness: values such as `0` and `false` are valid values. If every alternative is empty or unresolved, the placeholder contributes an empty string. Literal text and the existing separator cleanup rules still apply.

This syntax addresses one reference hop and one field on the target record; it does not define arbitrary nested object traversal or chained references.

#### 7.5.3 Resolution and fallback

An unresolved placeholder contributes an empty string. If the complete expression produces no usable display text, the current viewer falls back to its normal title-generation behavior for that record type.

Applications should provide a readable fallback when a configured key, reference or target field is missing. A missing display value must not cause the record itself or its original reference to be removed.

#### 7.5.4 Use in links

When a viewer renders a link to an `Individual`, it should use the resolved `individual_display_field` value as the link text. For a link to a `Family`, it should use `family_display_field`. The same target-type rule applies to reverse-reference labels. A viewer may use its normal title-generation behavior when the corresponding property is absent or cannot produce text.

Reference-specific labels are configured through the canonical
`reference_display` collection. Each entry has a `field` value identifying the
record field containing the reference and a `display` template evaluated
against the record containing that reference:

```yaml
reference_display:
  - field: wife_id
    display: "{wife_name || $wife_id.name}"
  - field: husband_id
    display: "{husband_name || $husband_id.name}"
```

The `field` value is project-defined data, not a configuration key. This keeps
configuration stable across projects with different languages and field names.
The template changes only the visible label; the original reference value
remains the navigation target. The same reference-label resolver must be used
wherever that reference is rendered, including record fields, reverse
references and relationship visualizations. A field used only as a label
override must not be rendered as a duplicate field row. Family Tree Family
nodes use the resolved `family_display_field` title, including any explicit
reference-name overrides included in that template.

This follows the same configuration pattern as `gender.field`: a canonical
semantic configuration key is paired with a `field` value that binds it to the
project's own data. Implementations must not derive configuration property
names from user-defined field names.

#### 7.5.5 Preservation

Display metadata must never replace stored names with derived strings, rewrite relationship identifiers, or infer a name from a spouse or family context. Changing a display property changes presentation only.

## 8. Dictionary: `@dictionary@`

The optional `@dictionary@` document defines field labels, descriptions,
grouping and optional value choices. A new project should start with a default
dictionary and no sample genealogy records.

Example:

```yaml
---
id: "@dictionary@"
type: Dictionary
name: Full name — Name as recorded
birth_date: Date of birth — Date associated with the birth event
birth_place: Place of birth — Place associated with the birth event
husband: Husband
wife: Wife
children: Children
event_type: Event type
event_date: Event date
event_place: Event place
event_description: Event description
divorce: Divorced
```

### 8.1 Entry syntax

The general form is:

```yaml
field_key: Display Label — Optional description
```

The dictionary describes the OGF field vocabulary. It does not map GEDCOM tags
or tags from any other source format to OGF fields. Importers preserve source
tags as source-derived keys; users may explicitly rename those keys when they
want to adopt a preferred OGF field name.

Relationship fields such as `husband`, `wife` and `children` are enumerated in
the `@dictionary@` for human-readable display. Their relationship meaning and
use are configured by `@meta@.tree.family.partners` and
`@meta@.tree.family.children`; field names do not determine relationship
semantics.

### 8.2 Grouping

Blank lines in `@dictionary@` separate field groups. Dictionary entry order
sets field order within each group and group order on cards. Optional YAML
comment lines may be placed above a group as human-readable visual notes, but
comments are not parsed and do not create group names or affect rendering.

Record-local blank lines do not control card layout. The viewer derives card
field order and grouping from the dictionary. Fields absent from the dictionary
remain visible in an ungrouped fallback section, in their record order.

### 8.3 Unknown fields

Fields not present in the dictionary remain valid.

A viewer may generate a readable label from the key, but must not invent a semantic description.

### 8.4 Adding fields

The dictionary is the authoritative list of fields available in the Add Field interface.

Custom fields must be defined in the dictionary before they can be added to a record through that interface.

Adding a field creates it with an empty value.

Removing a dictionary entry must not delete existing record data.

### 8.5 Key renaming

Renaming a field must keep dictionary keys and record keys synchronized.

A rename must not silently overwrite another field. If a collision occurs, the application must report it and require an explicit resolution. Automatic merging of values is not defined.

### 8.6 Default vocabulary

A new project starts with these curated field groups:

| Group | Default fields |
|---|---|
| Individual | `name`, `given_name`, `surname`, `nickname`, `sex`, `birth_date`, `birth_place`, `death_date`, `death_place`, `burial_date`, `burial_place`, `occupation`, `education`, `title`, `cause_of_death`, `source_reference` |
| Family | `marriage_date`, `marriage_place` |
| Source | `source_title`, `source_text` |
| Repository | `repository_name`, `repository_website` |
| Submitter | `name`, `email`, `phone`, `address`, `individual` (optional reference) |
| General event | `event_type`, `event_date`, `event_place`, `event_description` |

The general-event group deliberately has no generic `event_cause` field. The
Individual field `cause_of_death` is separate and maps to `DEAT.CAUS`.

## 9. Dates

OGF supports two date notations:

1. GEDCOM-style date expressions.
2. EDTF date expressions.

Both are valid stored representations.

### 9.1 GEDCOM-style dates

Examples:

```yaml
birth_date: "25 NOV 1975"
birth_date: "NOV 1975"
birth_date: "1975"
birth_date: "ABT 1975"
birth_date: "BEF 1976"
birth_date: "BET 1975 AND 1976"
birth_date: "FROM 1975 TO 1976"
```

### 9.2 EDTF dates

Examples:

```yaml
birth_date: "1975-11-25"
birth_date: "1975-11"
birth_date: "1975"
birth_date: "1975~"
birth_date: "1975?"
birth_date: "1975..1976"
```

### 9.3 Preservation

An application must preserve the original stored date expression.

GEDCOM dates imported from a GEDCOM file must remain in their original GEDCOM notation.

An importer must not convert them automatically into EDTF.

An application may parse either notation for:

- Chronological sorting.
- Filtering.
- Search.
- Timeline display.
- Human-readable presentation.

Such parsing is interpretation, not conversion of the stored value.

### 9.4 Ambiguous and unsupported dates

Unknown, ambiguous or unsupported expressions must be preserved.

An application must not guess a date or silently replace an expression it cannot interpret.

### 9.5 Qualifiers

GEDCOM qualifiers such as `ABT`, `CAL`, `EST`, `BEF` and `AFT` must not be treated as interchangeable with EDTF qualifiers such as `~`, `?` or `%`.

Any interpretation mapping must be explicit and must not alter the original stored expression.

## 10. Presentation and grouping
### 10.1 Field order and groups

The dictionary is the single source of truth for card field order and grouping.
Record entry order and record-local blank lines do not define card layout.
Dictionary order determines field order; blank lines in the dictionary separate
groups. Optional comment lines are human-readable notes only and are ignored by
the parser and renderer. The viewer does not provide per-record field or group
reordering controls.

Fields absent from the dictionary remain visible in a final ungrouped fallback
section, preserving data that has not yet been added to the dictionary.

### 10.4 Field descriptions

The viewer may display dictionary descriptions as contextual help next to field labels.

Help indicators and editing controls are presentation elements only.

## 11. Links, URLs and places
### 11.1 Internal references

Record definitions store their identifier as a plain string, without `@` delimiters.
OGF-generated identifiers should use a descriptive record-type prefix and a
per-type sequence, such as `individual-1`, `family-1`, `source-1` and
`repository-1`. The sequence is independent for each record type. Identifiers
are opaque, stable and unique across the project; applications must not derive
them from names, dates or other mutable facts, and must not reuse deleted IDs.

A reference to a record is written as the record identifier enclosed in `@`
delimiters, for example `husband: "@individual-1@"`. The delimiters mark a
reference; they are not part of the target record's plain identifier. A viewer
resolves the enclosed identifier to the matching record and preserves the
reference value exactly when saving or exporting.

For compatibility, identifiers and references imported from other formats,
including GEDCOM cross-reference identifiers such as `@I1@` and `@F1@`, must be
preserved exactly. When resolving a reference, applications first check for an
exact record ID match (supporting imported IDs that include their delimiters),
then check the enclosed identifier against plain OGF IDs. Applications must
not rewrite existing identifiers or references merely to adopt the generated
ID convention.

A viewer may detect references wherever they occur in a field value, including
mixed text and list values. Recognized references may be rendered as clickable
links. Unresolved references must remain visible and must not be silently
removed.

### 11.2 URLs

Recognized `http://`, `https://` and `www.` addresses may be rendered as links.

The original stored text must remain unchanged.

### 11.3 Coordinates

A viewer may recognize matching latitude and longitude fields, including flattened GEDCOM paths such as:

- `birt_plac_map_lati`
- `birt_plac_map_long`
- `deat_plac_map_lati`
- `deat_plac_map_long`

It may render a Google Maps link near the corresponding place information.

The link is derived presentation data. The stored coordinates must remain unchanged.

## 12. Images and media

Image references may be stored in any field. A viewer must not assume that a
field named `obje_file`, or any other field-name pattern, is the image field
for a record type.

The optional `@meta@.image_field` setting contains one shared field name or
an ordered list of field names containing portrait images. This single
configuration applies to every record type, including Individual, Family,
Source and Repository. The same configuration is shared by details cards and
tree nodes. For example:

```yaml
image_field: obje_file
```

Multiple shared image fields may be configured in priority order:

```yaml
image_field:
  - obje_file
  - scan_front
  - scan_back
```

A viewer displays the first usable image from the configured fields in its
record portrait area. The same field configuration applies to every record
type; the viewer must not guess a different image field from record type or
field names. For compatibility, a viewer may read older per-record-type
mappings by combining their configured fields into one shared list, but new
and edited metadata must use the single shared setting.

The optional `@meta@.image_caption` property contains one field name. The value
stored in that field on each record is displayed unchanged in italic text
beneath that record's portrait on its details card. For example:

```yaml
image_field: obje_file
image_caption: obje_titl
```

In this example, `obje_titl` is an ordinary record field containing the image
caption or credit. The caption setting applies to all record types and does not
change the stored value. It is used on details cards only; tree nodes continue
to use the shared image field without a caption. If the configured caption
field is absent or empty, no caption is displayed.

The original media reference and caption must remain available in the record.
A configured portrait must not be redundantly rendered again as a second
thumbnail in its ordinary field row.

Relative image paths in a bundled sample are resolved against the URL of that
sample's YAML file. This allows each sample to keep its own media directory and
preserves the same relative folder structure when samples are hosted elsewhere.

For a user-opened local OGF or GEDCOM file, a browser application cannot infer
or access arbitrary neighbouring filesystem paths from the file contents. The
user must explicitly select the media directory (or otherwise grant access
through a supported browser file API). The application must not assume that a
local path is a publicly accessible URL.

If an image cannot be resolved or loaded, the record must remain usable and must not display a broken-image placeholder.

## 13. Name variants and contextual display

OGF must preserve all stored name values.

The format does not assume that a person's surname changes as a result of marriage.

Applications may use the optional `individual_display_field` and `family_display_field` properties in `@meta@` to select display values for Individual and Family records. These properties are defined in section 7.5.

Applications must not infer a name variant from a spouse or family relationship.

The selected display value is a presentation result. It must not overwrite the original name fields or any other stored data. Relationship references must remain identifiers, even when a viewer displays a person's selected name as the link text.

## 14. Import and interoperability

The importer must preserve original identifiers, source values, references
and unknown fields to the extent supported by the parser. It must not infer
missing facts or silently normalize source data.

See [GEDCOM-IMPORT.md](GEDCOM-IMPORT.md) for the detailed GEDCOM 5.5.1 rules.

## 15. Conformance principle

When in doubt, preserve the original value.

A viewer may interpret, link, format or present data, but must not silently rewrite the underlying genealogical record.


## Tree metadata configuration

The `@meta@.tree` object configures record types and record-specific tree
fields. Family relationships are configured under `tree.family.partners` and
`tree.family.children`; Individual event fields are configured under
`tree.individual`; Family event fields are configured under `tree.family`.
The renderer uses configured field identifiers and does not infer event fields
from names or language. See [Tree view](TREE-VIEW.md) for the complete schema.

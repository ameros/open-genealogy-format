---
title: Project settings (metadata)
description: Learn what the @meta@ document does and what its settings mean.
slug: metadata
---

# Project settings (metadata)

The `@meta@` document contains settings that help a viewer understand your project. It tells the viewer which fields to use for familiar things such as names, relationships, dates and pictures. It can also set the language and the wording used for uncertain dates.

Metadata is not family-history information. A person's birth date belongs in that person's record; the setting that tells the viewer which field contains birth dates belongs in `@meta@`.

## Start with the small set of common settings

```yaml
---
id: "@meta@"
type: Meta
format_version: 1
version: 3
language: en
encoding: UTF-8
individual_display_field: name
family_display_field: "{$wife.name} & {$husband.name}"
image_field: image_file
image_caption: image_title
```

- `format_version` identifies the OGF data format understood by the file.
- `version` identifies the set of metadata rules used by the file.
- `language` tells the viewer which language is used for project labels and wording, where supported.
- `encoding` describes the text encoding. OGF files are normally saved as UTF-8.
- `individual_display_field` names the field used as the main label for a person.
- `family_display_field` describes how to build a family label. The example uses the `wife` and `husband` fields and each person's `name` field.
- `image_field` names the field or ordered list of fields that may contain an image path or image link. The same setting is used across record types.
- `image_caption` names the optional field used as the image caption or credit on record cards.

The field names in these settings must match the names used in your records. You can choose different names for your own project. For example, `image_field` may be a short list when your project uses more than one possible image field:

```yaml
image_field:
  - portrait
  - image_file
```

The viewer uses the first usable image it finds. It does not guess image fields from their names.

## How the viewer understands gender

The `gender` section tells the viewer which field contains the recorded gender value and how to display the values it may find.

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

- `field` names the record field to read.
- `values` lists the values used in the project.
- `labels` gives each value a readable label.
- `male` and `female` identify which values the viewer should use for gender-specific presentation, such as family-tree styling.

These are interpretations for display. They do not change the values stored in a person's record.

## Configure the Family Tree and Person Timeline

The `tree` section tells the viewer how your records describe family relationships and life events. It is the place to connect your own field names to the Tree View and Person Timeline.

### Record types

```yaml
tree:
  individual_type: Individual
  family_type: Family
```

These settings identify the record types used for people and family relationships. They are usually left as shown.

### Family relationships

```yaml
tree:
  family:
    partners:
      - husband
      - wife
    children:
      - children
```

`partners` lists the Family fields that point to Individual records representing partners. `children` lists the Family fields that point to children. The names must match the fields in your Family records. OGF does not guess them from their names.

### Birth, death and burial

```yaml
tree:
  individual:
    birth:
      date: birth_date
      place: birth_place
      event_label: Birth
    death:
      date: death_date
      place: death_place
      event_label: Death
      deceased_field: deceased
      deceased_value: yes
    burial:
      date: burial_date
      place: burial_place
      event_label: Burial
```

For each event, `date` and `place` name the fields in an Individual record. `event_label` is the wording shown in the timeline.

For death, `deceased_field` names an additional field that marks the person as deceased. `deceased_value` is optional: when supplied, that field must contain the matching value. For example, a Polish project might use `deceased_field: zmarły` and `deceased_value: tak`. If `deceased_value` is not supplied, the presence of the field is used as the marker, except for values such as `false` and `0`.

### Other dated events on a person's timeline

```yaml
tree:
  individual:
    additional_dates:
      - date: event.date
        event_field: type
```

Each entry in `additional_dates` tells the viewer where to find another date. `date` is the path to the date field. `event_field` names a field in the same event item whose value becomes the event label. You can use `event_label` instead when every occurrence should have the same label.

The `individual` section can also set wording for events involving relatives:

```yaml
tree:
  individual:
    children_birth_event_label: Child born
    spouse_death_event_label: Death of spouse
    children_death_event_label: Death of child
    parents_death_event_label: Death of parent
```

### Marriage and divorce

```yaml
tree:
  family:
    marriage:
      date: marriage_date
      place: marriage_place
      event_label: Marriage
    divorce:
      date: divorce_date
      event_label: Divorce
```

These settings tell the timeline which Family fields contain marriage and divorce details.

## Choose how links are labelled

Most links use the name configured for the record they point to. If a particular reference needs a more personal label, `reference_display` can define a label for that reference field:

```yaml
reference_display:
  - field: wife_id
    display: "{wife_name || $wife_id.name}"
```

Here, the viewer first uses `wife_name` on the current Family record. If it is empty, it follows `wife_id` and uses the person's `name`. The link still points to the same Individual record; only the words shown for the link change. This is an optional, more advanced setting.

## Date wording

The settings below control how the viewer phrases dates that are approximate, uncertain or expressed as a range. You can translate the wording or adjust it to suit your project. Keep the `{date}`, `{start}` and `{end}` parts unchanged; the viewer replaces them with the actual date values.

```yaml
date_approx: "About {date}"
date_uncertain: "Possibly {date}"
date_range: "Between {start} and {end}"
date_before: "On or before {date}"
date_after: "On or after {date}"
date_calculated: "Calculated {date}"
date_estimated: "Estimated {date}"
date_from: "From {date}"
date_to: "Until {date}"
```

## A few helpful rules

- You do not need to copy every setting into every project. Start with the settings that match the fields you actually use.
- A setting points to a field; it does not create that field or add a fact to a record.
- If you rename a field in your records, update the matching metadata setting too.
- Keep the original values in your records. Metadata helps the viewer understand them; it should not rewrite them.

For the exact rules and compatibility requirements, see the [metadata section of the OGF specification](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md#7-metadata-meta). The [Tree View guide](../tree-view-and-timeline/) gives more examples of relationship and timeline settings.

## See it in practice

Open the [Repeated Events sample in the OGF Viewer](../../index.html?sample=en-repeated&individual=I-1&view=timeline) to see how the `tree` settings in `@meta@` connect repeated date fields to the Person Timeline, or [inspect the sample YAML](../../samples/sample-en-repeated-events.ogf.yaml).

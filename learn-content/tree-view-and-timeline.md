---
title: Tree View and Person Timeline
description: Configure family relationships, displayed dates and dated event groups using your own OGF field names.
slug: tree-view-and-timeline
---

# Tree View and Person Timeline

The Tree View displays the relationships already represented by your Individual and Family records. The Person Timeline is a separate view assembled from dates in those records. Neither view creates new genealogy facts or changes your YAML data.

The configuration lives in the `tree` object in the `@meta@` document. Field names are your choice: OGF does not require GEDCOM abbreviations or infer a field's meaning from its name. The examples below use descriptive names such as `husband_id`, `children`, `event`, `title` and `place`.

## Configure family relationships

Tell the viewer which Family fields contain references to partner and child Individual records:

```yaml
---
id: "@meta@"
type: Meta
tree:
  individual_type: Individual
  family_type: Family
  family:
    partners:
      - husband_id
      - wife_id
    children:
      - children
```

The Family record can use those same descriptive keys:

```yaml
---
id: "@F1@"
type: Family
husband_id: "@I1@"
wife_id: "@I2@"
children:
  - "@I3@"
```

`partners` and `children` are ordered lists of field names. The values in those fields are references to Individual records. Use the names that actually exist in your records; the viewer does not guess relationship fields.

## Configure a person's dates

Map the date and place fields used for birth, death and burial. You can also give each event a fixed label:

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

These mappings are also used when the viewer collects related events. For example, a child's birth is read from the child's configured birth date. The timeline can also include configured marriages and divorces from linked Family records.


`deceased_field` names the Individual field used for deceased status. `deceased_value` optionally specifies the value that field must contain to mean deceased. In the example above, an Individual is marked deceased with `deceased: yes`. A Polish dataset could instead use `deceased_field: zmarły` and `deceased_value: tak`, with `zmarły: tak` in the Individual record. When `deceased_value` is configured, only a matching value (case-insensitively) marks the person as deceased. If `deceased_value` is omitted, field presence is used, except for explicit false-like values. GEDCOM imports keep the original tag as `deat: Y`. The imported metadata uses `deceased_field: deat` and `deceased_value: Y`, so the viewer recognises that same GEDCOM field without inventing a separate `deceased` field.

The Person Timeline always shows a Birth anchor, even when no birth date is recorded. It shows a Death anchor when a death event or deceased marker exists, even when no death date is available. Undated anchors show only their event labels; OGF does not invent a date or display a “Date unknown” placeholder.

When a YAML or GEDCOM file is imported, OGF may ask about Individuals with a recognizable birth year more than 110 years ago if neither a death event nor a deceased marker is present. This threshold only selects people to review; it never marks anyone deceased automatically. The review is one person at a time. “Yes, living” and “Not sure” leave the record unchanged; “No, deceased” writes the configured field and value. For a GEDCOM import, the suggested convention is `deat: Y`.

## Treat a dated group as a timeline event

A useful pattern is to keep each event's date and related details together in one repeated group:

```yaml
event:
  - type: Military service
    date: "1942"
    place: Warsaw
    note: Joined the resistance
  - type: Award
    date: "1944"
    title: Cross of Valour
```

Configure the date path under `additional_dates`:

```yaml
tree:
  individual:
    additional_dates:
      - date: event.date
        event_field: type
```

The dotted path `event.date` means “the `date` field inside each `event` item”. The viewer creates one timeline entry for each dated occurrence and keeps that occurrence's other values together as its details. `event_field: type` reads the label from the same occurrence. This is a relative field name, not another dotted path.

You can use a fixed label instead:

```yaml
tree:
  individual:
    additional_dates:
      - date: event.date
        event_label: Personal event
```

If both `event_field` and `event_label` are supplied, a non-empty value from `event_field` takes precedence. If neither provides a label, the timeline can show the date without inventing one. Each configured date path is evaluated independently; a group item without a usable date is not plotted as a dated timeline event.

The group is still ordinary OGF record data. You do not need to create `event_1`, `event_2` or separate timeline records. The dictionary describes the group once and can label nested values with dotted keys such as `event.date`, `event.place` and `event.note`. See [Repeated events and groups](../repeated-groups/) for more about this structure.

## Add related-person event labels

The viewer can include births of children and deaths of spouses, children and parents where the relevant records and relationships are available. You can customize the labels in the same `tree.individual` configuration:

```yaml
tree:
  individual:
    children_birth_event_label: Child born
    spouse_death_event_label: Death of spouse
    children_death_event_label: Death of child
    parents_death_event_label: Death of parent
```

Related people are linked to their own Individual records. A spouse's birth is not copied onto the selected person's timeline. A child's death is included only when it falls within the selected parent's known lifetime; unknown birth or death boundaries remain open.

## A complete configuration example

This combines relationship fields, the person's own dates, a repeated event group, and labels for related events:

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
      - date: event.date
        event_field: type
    children_birth_event_label: Child born
    spouse_death_event_label: Death of spouse
    children_death_event_label: Death of child
    parents_death_event_label: Death of parent
  family:
    partners:
      - husband_id
      - wife_id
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

The names in this example are illustrative. Adapt them to the keys in your own records and keep the matching dictionary labels in `@dictionary@`.

To open and navigate these views in the OGF Viewer, see the [Viewer Guide](https://github.com/ameros/open-genealogy-format/blob/main/VIEWER-GUIDE.md#explore-the-visual-views). For the complete behavior and configuration rules, see the [Tree View specification](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md).

## See it in practice

- Open the [Person Timeline in the OGF Viewer](../../index.html?sample=en-timeline&individual=I-T1&view=timeline) to explore the configured life events and related-person events.
- Open the [Family Tree in the OGF Viewer](../../index.html?family=F-T1&sample=en-timeline&view=tree) to explore the relationships in the same sample.
- [Inspect the Person Timeline sample YAML](../../samples/sample-en-person-timeline.ogf.yaml) to see the records and matching metadata configuration.

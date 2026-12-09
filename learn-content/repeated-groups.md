---
title: Repeated events and groups
description: Keep the date, place and description for each occurrence together in a YAML list.
slug: repeated-groups
---

# Repeated events and groups

Sometimes a person has several residences, occupations, awards or other events. When each occurrence has its own details, keep those details together as one item in a list.

## One item for each occurrence

```yaml
event:
  - type: Award
    date: "1944"
    place: London
    note: Military decoration
  - type: Occupation
    date: "1950"
    place: Oxford
    note: Appointed lecturer
```

The first event has its own type, date, place and note. The second event has a different set of details. The indentation shows which values belong together.

## Do not number the field names

The field is still called `event`. Do not create names such as `event_1` or `event_2`. The list keeps the occurrences in order. The dictionary describes the group once and can give names to the fields inside it:

```yaml
---
id: "@dictionary@"
type: Dictionary
event: Events
event.type: Event type
event.date: Date
event.place: Place
event.note: Note
```

The dictionary controls where the group appears among other sections in the viewer. The dotted entries give labels to the nested fields; they are not separate top-level fields.

## Use a group in the Person Timeline

If you want dated occurrences to appear in a Person Timeline, the viewer needs to know which field inside the group contains the date. This is configured in `@meta@`, not in the dictionary. See [Tree View and Person Timeline](../tree-view-and-timeline/) for the short configuration example and explanation.

## When should you use a group?

Use a nested group when several details belong to the same occurrence and you want to keep their connection clear. This is especially useful for repeated information. Simple single values can remain ordinary fields.

Try the [repeated-events sample](../../samples/sample-en-repeated-events.ogf.yaml). Its metadata also configures repeated residence and event dates for the Person Timeline, where each occurrence remains a separate dated entry with its own details. For the complete configuration—including family relationship fields and labels—see [Tree View and Person Timeline](../tree-view-and-timeline/).

## See it in practice

Open Alex Example's [Person Timeline in the OGF Viewer](../../index.html?sample=en-repeated&individual=I-1&view=timeline) to see each repeated residence and event occurrence as its own dated entry, or [inspect the Repeated Events sample YAML](../../samples/sample-en-repeated-events.ogf.yaml).

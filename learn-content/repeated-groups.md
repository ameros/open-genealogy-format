---
title: Repeated events and groups
description: Keep the date, place and description for each occurrence together in a YAML list.
slug: repeated-groups
---

# Repeated events and groups

Sometimes a person has several residences, occupations, awards or other events. When each occurrence has its own details, keep those details together as one item in a list.

## One item for each occurrence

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

The first event has its own type, date, place and note. The second event has a different set of details. The indentation shows which values belong together.

## Do not number the field names

The field is still called `even`. Do not create names such as `even_1` or `even_2`. The list keeps the occurrences in order. The dictionary describes the group once and can give names to the fields inside it:

```yaml
---
id: "@dictionary@"
type: Dictionary
even: Events
even.type: Event type
even.date: Date
even.plac: Place
even.note: Note
```

The dictionary controls where the group appears among other sections in the viewer. The dotted entries give labels to the nested fields; they are not separate top-level fields.

## When should you use a group?

Use a nested group when several details belong to the same occurrence and you want to keep their connection clear. This is especially useful for repeated information. Simple single values can remain ordinary fields.

Try the [repeated-events sample](../../samples/sample-en-repeated-events.ogf.yaml). Its metadata also configures the repeated residence and event dates for the Person Timeline, where each occurrence remains a separate dated entry with its own details. Then read the [technical rules for repeated GEDCOM structures](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md#51-repeated-tags-general-rules).

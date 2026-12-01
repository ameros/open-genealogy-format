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

## Make dated groups available in Person Timeline

A group does not need a special event type or a separate timeline record. If each occurrence has a date field, you can configure that date path in `@meta@.tree.individual.additional_dates`. The viewer then treats every dated occurrence as a separate Person Timeline event and keeps its sibling values—such as type, place and note—with that occurrence.

For the example above, the configuration is:

```yaml
tree:
  individual:
    additional_dates:
      - date: event.date
        event_field: type
```

Here, `event.date` is the dotted path to the date inside each `event` item. `type` is relative to that same item, so its value becomes the event's label. If you prefer a fixed label for every occurrence, use `event_label` instead:

```yaml
tree:
  individual:
    additional_dates:
      - date: event.date
        event_label: Personal event
```

A dated occurrence can appear in the timeline even if it has no `type`. An occurrence without a usable date cannot be placed on the dated timeline. The original group and its values remain in the record; the timeline is a view assembled from them.

## When should you use a group?

Use a nested group when several details belong to the same occurrence and you want to keep their connection clear. This is especially useful for repeated information. Simple single values can remain ordinary fields.

Try the [repeated-events sample](../../samples/sample-en-repeated-events.ogf.yaml). Its metadata also configures repeated residence and event dates for the Person Timeline, where each occurrence remains a separate dated entry with its own details. For the complete configuration—including family relationship fields and labels—see [Tree View and Person Timeline](../tree-view-and-timeline/).

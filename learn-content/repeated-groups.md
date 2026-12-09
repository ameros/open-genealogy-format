---
title: Repeated events and groups
description: Keep the details of each event or repeated occurrence together.
slug: repeated-groups
---

# Repeated events and groups

A person may have several residences, occupations, awards or other events. Give each occurrence its own item so that its date, place and notes stay together.

```yaml
event:
  - type: Residence
    date: "1900"
    place: London
  - type: Residence
    date: "1910"
    place: Paris
```

Each item describes one residence. The date and place belong to that occurrence.

## Use one field for the whole group

Keep the field name as `event`. Do not create separate names such as `event_1` and `event_2`. The list already keeps the occurrences separate and in order.

The dictionary can describe the group once and label the fields inside it:

```yaml
---
id: "@dictionary@"
type: Dictionary
event: Events
event.type: Event type
event.date: Date
event.place: Place
```

The dotted names describe fields inside each event. They are not new top-level fields.

## Show events on a timeline

The Person Timeline can show dated items from a repeated group. The Viewer needs to know which field contains the date and, optionally, which field contains the event label. These settings belong in `@meta@`. See [Three ways to explore your data](../explore-your-data/).

## Try the sample

Open the [Repeated Events sample in the Viewer](../../index.html?sample=en-repeated&individual=I-1&view=timeline) to see separate event and residence entries, or [inspect its YAML](../../samples/sample-en-repeated-events.ogf.yaml).

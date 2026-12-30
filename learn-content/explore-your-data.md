---
title: Three ways to explore your data
description: Explore family relationships, life events and source connections in the Open Genealogy Viewer (OGV).
slug: explore-your-data
---

# Three ways to explore your data

The Open Genealogy Viewer (OGV) offers three views of the same records. Each view helps you notice a different kind of connection. They do not add facts or change your data.

## Family Tree

The Family Tree shows how people are connected through Family records. Those records need references to the relevant Individual records. In `@meta@`, tell the Viewer which Family fields contain partners and children.

The field names are up to you. One project may use `husband` and `wife`; another may use `partners` and `children`. The metadata must match the fields in your records.

## Person Timeline

The Person Timeline brings together dated events from a person's record, linked Family records and configured event groups. It can show birth, death, marriage and other events in date order.

For repeated events, you can point to a date inside each group item, such as `event.date`, and use another field, such as `event.type`, as the event label. Each dated occurrence appears separately.

## Source Network

The Source Network shows how a selected source connects to the people, families and events that refer to it. It helps you follow the evidence through your family-history records instead of viewing each citation in isolation.

A source can support more than one person or event. The network view makes those connections easier to explore. See [Dates and sources](../dates-and-sources/) to learn how to record sources and keep evidence clear.

## Open the examples

- Open the [Family Tree in the Viewer](../../index.html?family=F-T1&sample=en-timeline&view=tree) to explore family relationships.
- Open the [Person Timeline in the Viewer](../../index.html?sample=en-timeline&individual=I-T1&view=timeline) to explore life events.
- Open the [Source Network in the Viewer](../../index.html?sample=en-source-network&source=S1&view=source-network) to follow source connections.
- [Inspect the Person Timeline sample YAML](../../samples/sample-en-person-timeline.ogf.yaml) and [Source Network sample YAML](../../samples/sample-en-source-network.ogf.yaml) to see how the records are linked.

For step-by-step configuration options, see the [Tree View section of the OGF specification](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) and the [Viewer Guide](https://github.com/ameros/open-genealogy-format/blob/main/VIEWER-GUIDE.md#explore-the-visual-views).

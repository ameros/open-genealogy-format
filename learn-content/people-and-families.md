---
title: People and families
description: Write one record per person and use family records to connect relatives.
slug: people-and-families
---

# People and families

The easiest way to keep a family history clear is to write each person once. Give that person an identifier, then use the identifier wherever you need to connect them to a family or another record.

## Write a person

```yaml
---
id: "@I1@"
type: Individual
name: Alex Smith
sex: M
birth_date: "25 NOV 1976"
birth_place: London
```

The `id` is the person's unique identifier. `type: Individual` tells the viewer that this document describes a person. The other fields contain the information you want to record.

You can use different field names in your own project. Add a label to the dictionary when you want the viewer to display a friendly name for a field.

## Connect two people with a family record

A family or partnership is a separate record. It points to the people by their identifiers:

```yaml
---
id: "@I2@"
type: Individual
name: Jamie Taylor

---
id: "@F1@"
type: Family
husband_id: "@I1@"
wife_id: "@I2@"
children:
  - "@I3@"
```

The values `@I1@`, `@I2@` and `@I3@` are references. They must match the identifiers of the people they point to. The viewer can show the person's name while keeping the identifier in the data.

## Why not copy names into the family?

A person's name may change or you may correct a spelling later. If the family record stores the person's identifier, the connection still points to the same person. You only need to update the person's record.

## Add sources separately

A source can also have its own record and identifier. A person can refer to it without copying the source description into every fact. See [Dates and sources](../dates-and-sources/) for an example.

Try the [English sample](../../samples/sample-en.ogf.yaml) or the [Polish sample](../../samples/sample-pl.ogf.yaml) to see people and family records together.

## Explore a person's timeline

The OGF viewer can assemble a read-only timeline from the dates already stored in a person's record and related Family and child records. Open an Individual card and choose **Show timeline**. The timeline can include marriages, children's births and deaths of spouses and children, as well as additional configured events such as baptism or residence. A spouse's birth belongs on that spouse's own timeline and is not copied here. A child's death is included only when it falls within the selected parent's known lifetime, inclusive; if the parent's birth or death date is unknown, that boundary remains open. Repeated groups remain separate, and each event keeps the details from its own occurrence.

Try the [Person Timeline sample](../../samples/sample-en-person-timeline.ogf.yaml) to see how the records and configuration fit together. The [Tree View and Person Timeline guide](../tree-view-and-timeline/) explains how to configure additional date fields, dated groups, relationship fields and event labels.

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
id: individual-1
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
id: individual-2
type: Individual
name: Jamie Taylor

---
id: individual-3
type: Individual
name: Casey Smith

---
id: family-1
type: Family
husband: "@individual-1@"
wife: "@individual-2@"
children:
  - "@individual-3@"
```

The values `@individual-1@`, `@individual-2@` and `@individual-3@` are references. The `@` delimiters identify a reference; the actual record IDs are the plain values `individual-1`, `individual-2` and `individual-3`. They must match the IDs of the records they point to. The viewer can show a person's name while keeping the reference unchanged in the data.

An ID is a stable label for a record. It should be unique within the project and should not depend on a person's name, because names can change as you learn more. Imported IDs such as `@I1@` are preserved exactly. When you copy an ID for a relationship, use the complete reference form, including the `@` delimiters.

## Why not copy names into the family?

A person's name may change or you may correct a spelling later. If the family record stores the person's identifier, the connection still points to the same person. You only need to update the person's record.

## Add sources separately

A source can also have its own record and identifier. A person can refer to it without copying the source description into every fact. See [Dates and sources](../dates-and-sources/) for an example.

Try the [English sample](../../samples/sample-en.ogf.yaml) or the [Polish sample](../../samples/sample-pl.ogf.yaml) to see people and family records together.

## Explore a person's timeline

The Viewer can bring together dated events from a person's record and connected Family records. The [Tree View and Person Timeline guide](../tree-view-and-timeline/) explains how to connect your field names to those views and what events can appear.

When editing Family records in the OGF Viewer, configured relationship fields offer suggestions from existing Individual records. The [Viewer Guide](https://github.com/ameros/open-genealogy-format/blob/main/VIEWER-GUIDE.md#find-and-inspect-records) explains how to use those controls.

## See it in practice

Open the Polish sample directly in the [OGF Viewer with its family tree](../../index.html?sample=pl&family=F1&view=tree), or [inspect the Polish sample YAML](../../samples/sample-pl.ogf.yaml). It uses Polish field names and labels while keeping the same Individual, Family and Source record structure.

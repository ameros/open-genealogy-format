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

OGF-generated IDs use the full record type followed by a sequence number: `individual-1`, `family-1`, `source-1` and `repository-1`. Counters are independent by type. IDs remain stable when names or other facts change, and deleted IDs are not reused. Imported IDs such as `@I1@` are preserved exactly; OGF does not rename existing records or rewrite their references. When you copy an ID for a relationship, use the complete reference form, including `@` delimiters.

## Why not copy names into the family?

A person's name may change or you may correct a spelling later. If the family record stores the person's identifier, the connection still points to the same person. You only need to update the person's record.

## Add sources separately

A source can also have its own record and identifier. A person can refer to it without copying the source description into every fact. See [Dates and sources](../dates-and-sources/) for an example.

Try the [English sample](../../samples/sample-en.ogf.yaml) or the [Polish sample](../../samples/sample-pl.ogf.yaml) to see people and family records together.

## Explore a person's timeline

The OGF viewer can assemble a read-only timeline from the dates already stored in a person's record and related Family and child records. Open an Individual card and choose **Show timeline**. The timeline can include marriages, children's births and deaths of spouses and children, as well as additional configured events such as baptism or residence. A spouse's birth belongs on that spouse's own timeline and is not copied here. A child's death is included only when it falls within the selected parent's known lifetime, inclusive; if the parent's birth or death date is unknown, that boundary remains open. Repeated groups remain separate, and each event keeps the details from its own occurrence.

Try the [Person Timeline sample](../../samples/sample-en-person-timeline.ogf.yaml) to see how the records and configuration fit together. The [tree-view configuration guide](../../specs/TREE-VIEW.md#person-timeline) explains how to configure additional date fields.

### Selecting and copying relationship references

Relationship suggestions are controlled by the existing tree configuration in `@meta@`. The fields listed under `tree.family.partners` and `tree.family.children` are treated as references to records of the configured `tree.individual_type`. The field names themselves are arbitrary: a project can use `husband`, `wife` and `children`, or `partner_a`, `partner_b` and `offspring`, without changing the viewer code. Fields that are not listed in this configuration are not guessed to be relationships based on their names or an `_id` suffix.

When editing a configured single-value Family relationship field, the viewer offers suggestions from existing Individual records. Choose a suggestion to insert its complete `@record-id@` reference; manual entry remains possible. The record directory also has a copy action beside each record ID. It copies the complete reference, including the `@` delimiters. Imported IDs such as `@I1@` are copied without changing their original identifier.

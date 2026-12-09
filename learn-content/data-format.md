---
title: Understanding the OGF data format
description: Learn how OGF documents, record IDs, references and groups fit together.
slug: data-format
---

# Understanding the OGF data format

An OGF file contains a series of YAML documents. Each document describes one record, such as a person, family or source. Three dashes (`---`) mark the start of a new document.

## Every record has an ID and a type

```yaml
---
id: "@I1@"
type: Individual
name: Alex Smith

---
id: "@F1@"
type: Family
partner: "@I1@"
```

The `id` identifies the record. The `type` tells the Viewer what kind of record it is. Keep IDs unique and stable, even if a name or other detail changes.

## References connect records

A value written as `@I1@` points to the record with that ID. The Family record refers to Alex's Individual record instead of copying the name. If the name changes, the reference still points to the same person.

## Fields are flexible

Apart from `id` and `type`, field names are chosen by the project. A field can hold one value, a list or a group of related values. For example, a repeated `event` group can keep each event's date and place together.

OGF does not require one universal set of names for dates, places or relationships. The [field dictionary](../dictionary/) labels your fields, while [metadata](../metadata/) tells the Viewer how to use them.

## The main project documents

- `@meta@` contains Viewer settings.
- `@dictionary@` contains field labels and descriptions.
- Other documents contain your records.

For the exact format rules, see the [OGF specification](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md). To see a complete project, open [Learn from the samples](../samples/).

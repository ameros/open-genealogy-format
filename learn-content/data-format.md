---
title: Understanding the OGF data format
description: Learn how OGF files are arranged and how records, identifiers and references fit together.
slug: data-format
---

# Understanding the OGF data format

An OGF project is a text file made up of separate YAML documents. Each document describes one thing, such as a person, a family or a source. The documents are kept together in one file, but each record has its own identity.

You do not need to be a programmer to read the examples. The main things to recognise are the document separator, the record ID, the record type and the fields that hold the information.

## Separate documents

Three dashes (`---`) mark the start of a new document:

```yaml
---
id: "@I1@"
type: Individual
name: Alex Smith

---
id: "@F1@"
type: Family
partners:
  - "@I1@"
```

The first document describes a person. The second describes a family and refers to that person. A project can contain as many documents as needed.

## The two important record details

Every record has two important fields:

- `id` gives the record its own unique identifier. Keep it stable even if the person's name or another detail changes.
- `type` tells the viewer what kind of record it is, for example `Individual`, `Family`, `Source`, `Repository` or `Submitter`.

The other field names are yours to choose. OGF does not require every project to use the same names for dates, places or relationships.

## Link records with references

Write a record's ID between `@` signs when another record needs to point to it:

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

The family refers to Alex's record instead of copying the name. If the name is corrected later, the link still points to the same person. Preserve the full reference exactly, including the `@` signs.

## Values, lists and groups

A simple field has one value:

```yaml
birth_place: London
```

A list holds several values:

```yaml
children:
  - "@I2@"
  - "@I3@"
```

A group keeps related details together. This is especially useful when a person has several events, each with its own date and place:

```yaml
event:
  - type: Residence
    date: "1900"
    place: London
  - type: Residence
    date: "1910"
    place: Paris
```

Each list item is a separate occurrence. The date and place stay with the event they describe. Keep using the same field name for the group; do not create numbered field names for each occurrence.

## Dates and original wording

Write dates in the form used by your source or research notes. OGF can display common date expressions in a friendlier way, but the original value should remain in the record. For example, `ABT 1900` can be shown as “About 1900” without replacing the stored expression.

See [Dates and sources](../dates-and-sources/) for examples of uncertain dates and evidence.

## How the three project parts fit together

A typical project may contain these documents:

- `@meta@` — settings that tell the viewer how to interpret and present your records.
- `@dictionary@` — friendly labels and descriptions for your field names.
- Your records — the actual people, families, sources and other information.

These parts have different jobs. Metadata and the dictionary help a viewer work with your data, but the records remain the source of truth.

For the formal rules, see the [OGF specification](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md). To see complete files, visit [Learn from the samples](../samples/).

## See it in practice

Open the [Source Network sample in the OGF Viewer](../../index.html?sample=en-source-network&source=S1&view=source-network) to follow references between Individuals, Families, Sources and a Submitter, or [inspect the sample YAML](../../samples/sample-en-source-network.ogf.yaml).

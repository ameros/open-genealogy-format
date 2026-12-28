---
title: Sources Are Connections, Not Just Footnotes
description: A single birth certificate or marriage register can connect many people. Here is why sources are more useful as shared records than as buried citations.
slug: sources-and-evidence-network
category: Genealogy and data
date: 2026-12-28
status: draft
image: assets/journal/sources-and-evidence-network/cover.webp
social_image: assets/journal/sources-and-evidence-network/social.jpg
image_alt: Split screen showing an OGF Source YAML record beside the Source Network graph in OGF Viewer.
---

One of the most rewarding moments in my own research came when my father and I worked through an old birth certificate for my great-great-great-grandmother. The original scan was faded, written in an older script, and difficult to read at a glance. My father had already worked out a full translation during his research.

When we went through it together, the certificate did much more than confirm a birth date. It named her parents, whom we had not known before, as well as witnesses and details about the local parish. One document had opened up an entirely new generation of the family.

In many genealogy workflows, a document like this ends up attached to one event as a citation. The scan might sit beside the child's birth date, while a transcription or translation is kept in a note, a separate file, or nowhere at all. The newly identified parents and witnesses may be added to the tree, but the connection between those people and the document that brought them to light is easy to lose.

That matters when someone else in the family wants to check the evidence. The original image, the reading of the handwriting, and the people identified in the entry should be easy to find together.

## GEDCOM supports shared sources, but the workflow can hide them

GEDCOM has a shared-source model. In GEDCOM 5.5.1, a source can be defined as a top-level record, for example `0 @S1@ SOUR`, and referenced from individual or family records with a pointer such as `1 SOUR @S1@`. Details specific to a particular citation can be recorded beneath that reference, including a page or entry reference and text.

GEDCOM 7.0 retains source records and source citations, with a more structured model for source data and citation details. In both versions, the same source can be cited from more than one place in the family tree.

The difficulty is often in the workflow around those references. Depending on the application, source entry may be presented as a step inside editing an event, rather than as work on a record in its own right. Mentions of witnesses, godparents or other people in a document may also be recorded inconsistently. GEDCOM has association structures, but support for them and their preservation across exports varies between applications.

The result can be a one-way view: a person has a source attached to a birth or marriage. It is less common to start with the source and ask which people and families it helped identify.

## Keep the document, transcription and translation together

A source is easier to revisit when the evidence itself stays together. That can mean keeping the original scan, a transcription in the language and script of the document, and a translation that makes the content accessible to other researchers.

For example, a source record in an OGF project could look like this:

```yaml
---
id: "@S1@"
type: Source
titl: "Parish Birth Register, 1848, Entry 27"
auth: "St Mary's Parish"
publ: "Parish register"
media:
  - sources/S1/birth-certificate-scan.jpg
transcription: |
  [Original transcription from the register]
translation: |
  Translated by my father: On 12 May 1848, Anna was born
  to Piotr Kowalski and Ewa Nowak, residents of...
  Witnesses: Józef Zieliński, Franciszek Wójcik.
```

The field names for transcription and translation are examples; OGF allows project-specific field names, and the dictionary can provide readable labels in a Viewer. The familiar source fields shown here—such as `titl`, `auth` and `publ`—are also used in the Source records in the OGF samples.

The important practical point is that the scan and the text that helps interpret it can be kept with the source record. A researcher opening the project later can inspect the original and see how it was read, without having to reconstruct that context from scattered notes.

## Let every relevant record point to the same source

Once the source has its own identifier, the records it supports can refer to it. The same document might support a child's birth, identify the child's parents, and provide details about the witnesses.

For example, an individual record can cite the source for a birth:

```yaml
---
id: "@I1@"
type: Individual
name: "Anna Kowalska"
birth_date: "12 MAY 1848"
birth_place: "St Mary's Parish"
birth_source: "@S1@"
```

A family record can refer to that same source when it supports the identification of the parents:

```yaml
---
id: "@F1@"
type: Family
husb: "@I2@"
wife: "@I3@"
chil: "@I1@"
family_source: "@S1@"
notes: "Parents identified from Anna's 1848 birth register."
```

The field names are illustrative, not reserved OGF keys. A project can use its own vocabulary, provided the references point to the same source record. Other people named in the document can also be linked where the evidence supports that connection. It is worth distinguishing what the document explicitly states from what a researcher has inferred; a shared source should make the evidence easier to inspect, not make every association look equally certain.

This avoids copying the scan or translation into several records. The source remains in one place, and the records that rely on it retain a reference to it.

## See the evidence as a network

A family tree is good at showing relationships between people. It is less suited to showing how one document connects people who may not yet be related in the tree—or how a single source supports several separate conclusions.

That is the idea behind a Source Network view. Instead of starting from an individual and opening a list of citations, you can start from a source and see the records that refer to it. A birth register might connect the child, the parents identified in the entry, and witnesses whose identities are recorded elsewhere.

Looking across several documents can reveal patterns that are easy to miss in individual timelines. The same witness may appear in records for two neighbouring families. A person who repeatedly appears as a godparent or informant may turn out to be a relative. A source network gives you a way to investigate those links while keeping the original documents in view.

The connections still need careful interpretation. Two people appearing in the same record are not automatically related, and a source reference does not by itself prove every detail in the records that cite it. The network helps you see where the evidence overlaps; the document and its context remain the basis for evaluating what it means.

## A practical trade-off

Linking every person mentioned in every document takes more effort than attaching a citation to one event. For a large collection of index entries, recording every incidental name may create more connections than are useful.

I find it more practical to build these source records around documents that carry substantial evidence: birth and marriage registers, wills, household censuses, family letters and other records that identify several people or clarify relationships. A careful transcription and translation can make those documents useful to the next generation of researchers, too.

## Explore more

- [Open the Source Network sample](../../index.html?sample=en-source-network&source=S1&view=source-network) to see how one document connects several individual and family records. The [YAML sample](../../samples/sample-en-source-network.ogf.yaml) shows the records and references.
- Read [Organising genealogy files and folders](../organising-files/) for practical ideas on keeping source scans and research material together.
- See the [OGF specification](../../specs/SPECIFICATION.md) for the open record and reference model, and the [GEDCOM specifications](https://gedcom.io/specs/) for shared source records and citations.

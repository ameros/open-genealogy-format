---
title: GEDCOM: A Shared Standard, but Is It Enough?
description: GEDCOM makes genealogy data exchange possible, but a shared file format does not always mean every detail survives the journey between applications.
slug: gedcom-shared-standard
category: Genealogy and data
date: 2026-12-09
status: published
image: assets/journal/gedcom-shared-standard/cover.webp
social_image: https://ameros.github.io/open-genealogy-format/assets/journal/gedcom-shared-standard/social.jpg
image_alt: Side-by-side text editors show a GEDCOM genealogy record and its corresponding OGF YAML record.
---

When you move a family-history project to another application, the export may look reassuringly simple: save a GEDCOM file, open it in the new program, and carry on researching. The family tree appears on screen, the names are there, and the relationships seem intact.

That first impression can hide important losses. A file can transfer successfully while some of the detail, context or evidence behind your research is changed, left behind or displayed differently. The important question is not only whether the new program can open the file, but whether it has carried across the information you rely on.

## What GEDCOM does well

GEDCOM was created to help different genealogy applications exchange information. That shared purpose matters. Without a common format, moving a family tree between programs would be much harder. Its longevity also reflects the breadth of the problem it addresses: GEDCOM is a substantial genealogy standard, not merely a way to export names and parent-child links.

It is also more than a list of names and parent-child links. The current FamilySearch GEDCOM specification describes structures for individuals, families and events, as well as sources, repositories, citations and research-related information. Version 7.0 also adds capabilities such as packaging media with a dataset and richer notes.

GEDCOM continues to evolve. Versions 5.5 and 5.5.1 remain in use, while FamilySearch GEDCOM 7.0 is the newer specification. These versions are not interchangeable in every respect: the 7.0 specification introduced changes that mean a 5.5.1 file is generally not a valid 7.0 file, and vice versa.

These version boundaries mean that moving files even within the GEDCOM ecosystem requires checking which specification each tool actually implements.

## A shared format does not guarantee an identical result

One program may export a particular detail; another may not recognise it. An application may support one GEDCOM version but not another. Extensions and application-specific fields may have no direct equivalent in the destination program. Even when information is imported, the receiving application may display or organise it differently.

The practical question is therefore not only, “Can this program open my GEDCOM file?” It is also, “What did it understand, what did it preserve, and what should I check afterwards?”

This matters especially when a project contains more than the basic facts needed to draw a family tree:

- several names used by the same person over a lifetime;
- uncertain or conflicting dates and places;
- sources and citations that explain where a claim came from;
- photographs, scans, transcriptions and research notes;
- repeated events and details that belong to a particular occurrence;
- custom fields that carry meaning in the original project.

A successful import is a useful first step, not a complete check. Compare a few important people and families with the original project. Look at names, dates, places, source citations, notes and media links—not only the tree view. If the project contains uncertain facts or custom fields, check those deliberately as well.

## Think about the data, not only the tree

A family tree is one way to explore genealogy, but it is not the whole research record. A source may support several people. One person may have many names and events. A date may be approximate, disputed or copied from a document whose wording is worth preserving.

If the data is organised only around what one screen can display, some of that context can become difficult to see or carry elsewhere.

A more durable approach is to keep the underlying records and their relationships distinct from the way a particular application presents them. People, families, sources, events, places and media should remain connected, while the interface can offer different ways to explore them.

## Structure what matters. Preserve the rest.

An application needs to understand enough about a dataset to work with it reliably. It needs to recognise record types and identifiers, follow relationships between records, interpret metadata and use dates for operations such as sorting and timelines.

Beyond that, the content should remain open. A researcher may add a field that the application has never encountered, or describe a fact in their own words. The application should preserve that information rather than force it into a predefined vocabulary or discard it because it does not recognise the field.

Preserving unfamiliar content does not mean making it invisible. An application can index field values for full-text search without having to understand the meaning of every word. It can find a name, place description or research note even when that content has no dedicated rule in the application.

The distinction is important: an application should understand the structure of the information, not dictate its content.

## Where OGF fits

I designed Open Genealogy Format (OGF) to solve a different problem than GEDCOM. GEDCOM works well for moving family trees and their supported data between applications. OGF is built as a long-term, human-readable project archive: it keeps records, metadata and field descriptions separate, gives records stable identifiers, and allows projects to use their own fields. Uncertain dates and custom research details can remain in the data instead of being silently dropped because an application does not recognise them.

The same approximate birth date can be represented in both formats:

```gedcom
0 @I1@ INDI
1 BIRT
2 DATE ABT 1890
```

```yaml
---
id: "@I1@"
type: Individual
birt_date: "ABT 1890"
```

The GEDCOM date expression is retained in the OGF field; it is not converted into a more precise date or rewritten in another notation. In OGF, your text files remain the single source of truth; viewers can render timelines or trees without altering the underlying data.

The Open Genealogy Viewer (OGV) offers different ways to explore that same project. You can follow family relationships, look at a person's timeline, or examine how sources connect to the people and events they support.

## Try it with an example

You can [open a GEDCOM-derived family-history sample in the Open Genealogy Viewer (OGV)](../../index.html?sample=en-gedcom&individual=I1604), then explore the [Source Network example](../../index.html?sample=en-source-network&source=S1&view=source-network). The [OGF Learning Guide](../../learn/) explains how the records, metadata and dictionary fit together.

Whichever application you use, keep an untouched copy of the original project before importing or converting it. After the move, check representative records against that copy and make sure the sources behind your conclusions are still connected to the people and events they support. That small review is more reliable than assuming that a successful import means nothing changed.

## Further reading

- [FamilySearch GEDCOM specifications](https://gedcom.io/specs/) — current and previous versions of the standard.
- [FamilySearch GEDCOM 7.0 specification](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html) — the structures and capabilities of version 7.0.
- [OGF specification](../../specs/SPECIFICATION.md) — the structure and preservation principles of Open Genealogy Format.

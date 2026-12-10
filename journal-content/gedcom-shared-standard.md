---
title: GEDCOM: A Shared Standard, but Is It Enough?
description: GEDCOM makes genealogy data exchange possible, but a shared file format does not always mean every detail survives the journey between applications.
slug: gedcom-shared-standard
category: Genealogy and data
date: 2026-12-09
status: published
image: assets/journal/gedcom-shared-standard/cover.webp
social_image: https://ameros.github.io/open-genealogy-format/assets/journal/gedcom-shared-standard/social.jpg
image_alt: An open family album with old photographs and handwritten notes beside a tablet showing a modern family-history interface.
tldr: ["GEDCOM makes exchange possible, but two compatible applications do not necessarily preserve or present every detail in the same way.", "A genealogy project contains more than a family tree: names, uncertain evidence, sources, media, repeated events and custom information all matter.", "An application does not need a rigid definition for every possible piece of genealogical information. It needs to understand a relatively small amount of structure so that it can work with the data reliably."]
tldr_link_text: Explore a GEDCOM-derived project in the OGF Viewer
tldr_link_url: ../../index.html?sample=en-gedcom&individual=I1604
---

Moving a family-history project from one application to another sounds simple: export a GEDCOM file, open it somewhere else, and continue working. GEDCOM has made that kind of exchange possible for decades. It gives genealogy software a shared language for describing people, families, events and the evidence behind them.

But there is an important difference between **being able to exchange a file** and **preserving everything that matters in a research project**.

## What GEDCOM does well

GEDCOM was created to help different genealogy applications exchange information. That shared purpose matters. Without a common format, moving a family tree between programs would be much harder.

It is also more than a list of names and parent-child links. The current FamilySearch GEDCOM specification describes structures for individuals, families and events, as well as sources, repositories, citations and research-related information. Version 7.0 also adds capabilities such as packaging media with a dataset and richer notes.

GEDCOM continues to evolve. Versions 5.5 and 5.5.1 remain in use, while FamilySearch GEDCOM 7.0 is the newer specification. These versions are not interchangeable in every respect: the 7.0 specification introduced changes that mean a 5.5.1 file is generally not a valid 7.0 file, and vice versa.

That is not a failure of the idea. It is a reminder that standards have versions, histories and compatibility boundaries.

## A shared format does not guarantee an identical result

Two applications can both support GEDCOM and still handle parts of a project differently.

One program may export a particular detail; another may not recognise it. An application may support one GEDCOM version but not another. Extensions and application-specific fields may have no direct equivalent in the destination program. Even when information is imported, the receiving application may display or organise it differently.

The practical question is therefore not only, “Can this program open my GEDCOM file?” It is also, “What did it understand, what did it preserve, and what should I check afterwards?”

This matters especially when a project contains more than the basic facts needed to draw a family tree:

- several names used by the same person over a lifetime;
- uncertain or conflicting dates and places;
- sources and citations that explain where a claim came from;
- photographs, scans, transcriptions and research notes;
- repeated events and details that belong to a particular occurrence;
- custom fields that carry meaning in the original project.

A successful import is a useful first step. It is not, by itself, proof that every part of the research has made the journey.

## Think about the data, not only the tree

A family tree is one way to explore genealogy, but it is not the whole research record. A source may support several people. One person may have many names and events. A date may be approximate, disputed or copied from a document whose wording is worth preserving.

If the data is organised only around what one screen can display, some of that context can become difficult to see or carry elsewhere.

A more durable approach is to keep the underlying records and their relationships distinct from the way a particular application presents them. People, families, sources, events, places and media should remain connected, while the interface can offer different ways to explore them.

## Structure what matters. Preserve the rest.

This is where OGF takes a deliberately different approach. An application does not need a rigid definition for every possible piece of genealogical information. It needs to understand a relatively small amount of structure so that it can work with the data reliably:

- **Record types and identifiers** tell the application what kind of record it is looking at and how to refer to it.
- **Relationships and references** connect individuals, families, sources and other records.
- **Field descriptions and metadata** provide useful clues about what fields represent and how selected values should be interpreted or displayed. OGF keeps this descriptive information separate from the records themselves.
- **Dates** can be interpreted for sorting, filtering, search and timelines, while the original date expression remains unchanged.

Beyond that, the content can remain open. A researcher may add a field that a particular application has never seen, or write a value in their own words. The application should preserve that information as it is, rather than translating it, forcing it into a predefined vocabulary or discarding it because it does not recognise the field.

And preserving text does not mean ignoring it. A viewer can index field values for full-text search without having to understand the meaning of every word. It can find a name, note, place description or research comment even when that content has no special rule in the application.

This is the distinction: **the application should understand the structure of the information, not dictate the content of the information.**

## Where OGF fits

Open Genealogy Format (OGF) is not presented as a replacement for GEDCOM. GEDCOM remains an important exchange format, and OGF includes rules for importing GEDCOM data.

OGF approaches the problem from a complementary direction: it is a human-readable project format in which records, metadata and field descriptions are kept separate. Records use stable identifiers and can contain fields beyond a fixed application-specific list. An application should preserve fields it does not recognise rather than silently discard them.

The goal is straightforward: keep the information authoritative, and let tools interpret and display it without quietly rewriting the research.

The OGF Viewer then offers different ways to explore the same project. You can follow family relationships, look at a person's timeline, or examine how sources connect to the people and events they support.

## Try it with an example

You can [open a GEDCOM-derived family-history sample in the OGF Viewer](../../index.html?sample=en-gedcom&individual=I1604), then explore the [Source Network example](../../index.html?sample=en-source-network&source=S1&view=source-network). The [OGF Learning Guide](../../learn/) explains how the records, metadata and dictionary fit together.

The useful habit is the same whichever tool or format you use: keep your original files, check important details after an import, and make sure the sources behind your conclusions remain connected to the people and events they support.

## Further reading

- [FamilySearch GEDCOM specifications](https://gedcom.io/specs/) — current and previous versions of the standard.
- [FamilySearch GEDCOM 7.0 specification](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html) — the structures and capabilities of version 7.0.
- [OGF specification](../../specs/SPECIFICATION.md) — the structure and preservation principles of Open Genealogy Format.
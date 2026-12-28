---
title: What I Want OGF to Be
description: OGF is not a campaign to replace GEDCOM. I want it to make family-history projects easier to explore, publish and, for those who enjoy it, edit as plain text.
slug: what-ogf-is-for
category: OGF and its purpose
date: 2026-12-28
status: published
image: assets/journal/gedcom-shared-standard/cover.webp
social_image: https://ameros.github.io/open-genealogy-format/assets/journal/gedcom-shared-standard/social.jpg
image_alt: GEDCOM and YAML genealogy records shown side by side in text editors.
---

I started Open Genealogy Format because I wanted a clear way to describe genealogical data and a viewer that could do more with it. As the project grew, I began to think about whether OGF should become a format that other genealogy applications adopt.

I'm no longer sure that is the right ambition.

Genealogy already has an established exchange format in GEDCOM, supported by a long history of applications and users. Asking people to move to another standard would be a large undertaking, and I don't think OGF needs that goal to be useful.

## Start with the files people already have

For someone who keeps their research in an established genealogy program, the natural starting point is the GEDCOM file that program can export. I want OGF Viewer to offer another way to explore that material: follow family relationships, inspect individual records, work with sources and timelines, and produce reports or a self-contained project that can be shared or kept offline.

That should not require changing the way someone has researched their family for years. They should be able to try the Viewer with data they already have.

There is an important qualification: importing a GEDCOM file into another representation is a conversion, and conversions need to be treated carefully. I don't want to promise perfect two-way compatibility where it has not been demonstrated. I recommend keeping the original GEDCOM file, and I want OGF to be clear about anything an import cannot preserve or interpret.

## For people who like working with the data itself

There is another audience I have in mind: people who would rather open a data file in a text editor than depend entirely on a graphical application.

OGF uses YAML because it is approachable as plain text. A record can be read without a special editor, changed by hand, compared in version control and organised with ordinary files and folders. The field vocabulary is open, so a researcher can record details that do not fit a fixed list of predefined fields.

For example, a simple individual record can look like this:

```yaml
---
id: "@I1@"
type: Individual
name: "Anna Kowalska"
birth_date: "ABT 1890"
birth_place: Kraków
```

You do not need to write YAML to use OGF Viewer. It is simply there for people who find this way of working useful.

## Not a bid to replace GEDCOM

I publish the OGF format and its specification openly. That does not mean I am trying to establish a new universal standard for genealogy applications, or expecting other developers to add OGF support.

I see it as the project format behind a practical tool: a way to bring genealogical material into the Viewer, explore it, edit it and publish it. The text format also stands on its own for anyone who wants to create and maintain a project directly.

That is a more modest aim than replacing an established standard, but it is one I can work towards and judge by whether the tool is genuinely useful.

## Two useful starting points

If you already use genealogy software, try opening one of your GEDCOM files in the [OGF Viewer](../../index.html). Keep your original file unchanged while you explore the result.

If you prefer to work directly with text, the [OGF Learning Guide](../../learn/) introduces the YAML structure, records, metadata and dictionary. The [OGF specification](../../specs/SPECIFICATION.md) describes the format in detail.

For the background to my thinking about GEDCOM and the limits of moving data between applications, see [GEDCOM: A Shared Standard, but Is It Enough?](../gedcom-shared-standard/).

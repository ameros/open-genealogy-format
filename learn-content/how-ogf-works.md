---
title: How OGF works
description: A simple introduction to OGF's data-first approach and the freedom to use different tools.
slug: how-ogf-works
---

# How OGF works

## Your family history stays yours

Open Genealogy Format (OGF) is a way to keep family-history information in a file you can read and edit. It is not tied to one genealogy application. You can use the OGF Viewer, another compatible tool, a text editor or your own scripts.

The file is the important part. The Viewer helps you inspect, edit and explore it, but it does not keep a separate copy of your family history just for display.

## One set of information, many ways to explore it

The same person can appear on a record card, in a family tree and on a timeline. These are different ways of looking at the same information. If you correct a person's name in their record, the other views use that updated information too.

OGF follows a simple idea: **What You Write Is What You Get**. The information you enter remains the information the tools work with. A viewer may make it easier to read, show links or display a date in familiar wording, but it should not silently replace the original facts.

## Three parts, three different jobs

A typical OGF project brings together three kinds of documents:

- **Records** contain the family-history information: people, families, sources and other things you want to describe.
- **Metadata** tells a viewer which fields to use for things such as names, family relationships, dates and images.
- **The dictionary** gives your field names friendly labels and descriptions.

Keeping these jobs separate means you can use the field names that suit your project without losing the ability to present them clearly. The next pages explain each part with examples.

## Records describe things, not fixed forms

The Viewer recognises several common record types:

- **Individual** — a person in the family history.
- **Family** — a family or partnership record that connects people through relationships such as partners and children.
- **Source** — evidence used to support genealogical information.
- **Repository** — an institution or place that holds a source, such as an archive or library.
- **Submitter** — a contributor or contact who supplied information to the project.

These records can have different fields in different projects. They are connected by references, so you do not need to copy a person's details into every family or source that mentions them.

## Learn by making a small file

Continue with [Your first OGF file](../first-steps/). After that, learn about [metadata](../metadata/), [the field dictionary](../dictionary/) and [the data format](../data-format/).

## See it in practice

Open the English GEDCOM example in the [OGF Viewer](../../index.html?sample=en-gedcom), or [inspect its YAML](../../samples/sample-en-from-gedcom.ogf.yaml). The separate [English sample](../../samples/sample-en.ogf.yaml) shows the same underlying people, families and sources with more descriptive field names.

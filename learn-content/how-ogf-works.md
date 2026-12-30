---
title: How OGF works
description: Learn how OGF keeps your family-history data separate from the tools that display it.
slug: how-ogf-works
---

# How OGF works

Open Genealogy Format (OGF) stores family-history information in a text file. You can read and edit the file yourself, and different compatible tools can work with the same data.

The Open Genealogy Viewer (OGV) is one of those tools. It helps you read records, edit information and explore it in different ways. Your data stays in the OGF file, not in a separate OGV-only copy.

## One set of data, different views

The same person can appear on a record card, in a family tree and on a timeline. These are different views of the same records. Correct a person's name once, and the Viewer uses the updated value wherever that person appears.

OGF is designed to keep the values you enter. A tool may make a date easier to read or turn a reference into a link, but it should not silently change the information stored in your file.

## Three parts of a project

An OGF project usually contains three kinds of information:

- **Records** describe people, families, sources and other things in your research.
- **Metadata** tells the Viewer which fields to use for features such as names, relationships, dates and images.
- **The dictionary** gives your field names clear labels and descriptions.

Each part has a different job. Your records hold the information; metadata and the dictionary help the Viewer present it. Common record types include `Individual` (a person), `Family`, `Source`, `Repository` (where a source is held) and `Submitter` (who supplied information).

## Keep control of your files

An OGF file is not tied to one genealogy application. You can keep it with your research files, make backups and share it with someone who has a compatible tool. If your project uses separate photographs or documents, include those files too and keep their folder paths intact.

## Try an example

Open the [Kennedy family example with GEDCOM-style fields](../../index.html?sample=en-gedcom), or [read its YAML file](../../samples/sample-en-from-gedcom.ogf.yaml). The [OGF-native version](../../index.html?sample=en) uses the same independently assembled people, families and sources with descriptive OGF field names.

Next: [Your first OGF file](../first-steps/).

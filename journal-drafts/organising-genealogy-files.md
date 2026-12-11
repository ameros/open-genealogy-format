---
title: Organising genealogy files and folders
description: Keep your OGF file, photographs, source documents and notes easy to find and back up.
slug: organising-files
---

# Organising genealogy files and folders

A family-history project often includes more than a family tree. You may also have photographs, certificates, register images, transcriptions and research notes. A simple folder structure helps you find these files and keep them together when you move or back up your project.

## Start with a clear structure

You could arrange a project like this:

```text
genealogy/
  family.ogf.yaml
  individuals/
  families/
  sources/
```

Create subfolders only when they help. For example, keep a person's photographs in that person's folder and keep scans or transcriptions with the source they belong to.

## Keep one copy of each source

A source may support several people or events. Keep its description and original document together in one place, then link to that Source record wherever it is relevant. This avoids unnecessary duplicate copies.

Use readable filenames and stable record IDs. A person's name can change; their record ID should not. Do not use a person's birth date or other private detail as an ID.

## Keep paths portable

Use relative file paths rather than paths that only work on your computer. For bundled samples, the Viewer resolves relative image paths from the folder containing the sample YAML file. For a project or GEDCOM file opened from your own computer, use **Indicate images folder** in Project Configuration to grant the browser access to the folder containing the media. Keep the folder structure when moving the project.

## Back up and share with care

Keep more than one backup and check that you can open it. Before sharing a project, review the records, images, documents and notes—not only what appears in the family tree. Take care with information about living people and private family documents.

The folder structure is a suggestion, not an OGF requirement. Choose a simple arrangement and use it consistently.

## Explore an example

The [GEDCOM sample YAML](../../samples/sample-en-from-gedcom.ogf.yaml) includes a folder structure under `samples/usa-presidents/`. Open [John F. Kennedy's Individual record](../../index.html?sample=en-gedcom&individual=I1604) or the [John and Jacqueline Kennedy Family record](../../index.html?sample=en-gedcom&family=F799) in the Viewer to see the linked local portraits in context.

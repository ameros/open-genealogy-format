---
title: Organising genealogy files and folders
description: Keep family-history data, photographs, source documents and research notes together in a project you can move, share and back up.
slug: organising-files
tldr:
  - A genealogy project is more than its family tree: photographs, documents and research notes are part of the same bundle.
  - Treat your data file and the files it refers to as one organised bundle, with clear folders, consistent filenames and portable paths.
  - Back up and test the complete bundle so the evidence behind your research remains available when you move computers or change software.
tldr_link_text: See how OGF and OGV work with a genealogy project
tldr_link_url: ../../index.html?sample=en-gedcom&individual=I1604
---

# Organising genealogy files and folders

A family-history project rarely fits into a single family tree. As your research grows, you collect photographs, certificates, register images, transcriptions, correspondence and notes. If these materials are scattered across your computer, it becomes harder to find the evidence behind a fact—and easier to lose something when you change computers or make a backup.

You should treat your genealogy data and its supporting files as one project bundle. Keep them together in a clearly named folder, and organise that folder so you can understand where things belong even months or years later.

## Start with one project folder

Create one main folder for each family-history project. Keep the main family tree file inside it, along with the material that supports your research. For example:

```text
genealogy-project/
  family-tree-file
  media/
    individuals/
    families/
  sources/
  notes/
```

The names are up to you. You might prefer to organise photographs by person, family, place or period. You may also want separate folders for correspondence, research logs or exported documents. Start simply and add subfolders when the collection becomes large enough to benefit from them.

The goal is not to create the most elaborate filing system. It is to make the contents predictable: you should be able to find the original document, understand what it relates to, and keep it with the project when you move or copy the folder.

## Keep images connected to the people and families they show

Think about what a photograph represents when deciding where to keep it. An individual portrait belongs naturally with the material about that person. A photograph of a couple or a family together may make more sense with the family material. Use clear filenames that help you recognise the image without having to open every file.

You do not need to keep duplicate copies just because the same photograph is relevant to more than one person or event. Keep one original in a sensible location and refer to it wherever it is needed in your research software.

When your family tree refers to local images by file path, keep those paths relative to the project or media folder where possible. Preserve the folder structure when moving the project. Also check spelling and capitalisation: a reference to `john-smith.jpg` will not necessarily find a file named `John-Smith.jpg` on every computer.

## Keep source documents easy to trace

A source may provide evidence for several people, relationships or events. Keep the original scan, photograph or transcription in one sensible place, give it a descriptive filename, and connect it to each relevant fact in your family tree. This makes it easier to return to the evidence without storing another copy every time you use the same source.

Separate the original evidence from your own research notes when that helps. For example, keep a scan of a register in the sources folder and your transcription or explanation alongside it. Make it clear which files are originals and which are your working notes.

Use consistent filenames and stable identifiers in your data. Names can change through marriage, adoption or correction; a record identifier should remain stable. Avoid putting sensitive personal details, such as a full birth date, into filenames or identifiers.

## Make the project portable

A project is portable when its files can be moved together without having to repair dozens of references. Relative paths help because they describe where a file is within the project rather than where it happens to sit on one particular computer.

When moving the project, copy the complete folder and preserve its internal structure. Avoid renaming or moving individual media folders unless you are also prepared to update the references in your family tree software. If you reorganise the files, check that the photographs and documents still open from the records that refer to them.

## Back up the whole project

Back up the complete project folder—not only the family tree file. Include photographs, source documents, transcriptions and research notes. Keep more than one backup, and store at least one copy somewhere separate from your computer.

A backup is only useful if it can be restored. From time to time, open a copy of the backed-up project and check that the data and its linked files are still available. This is especially important after changing folder names, moving files or switching to another computer.

Before sharing a project, review the entire bundle. Private information can appear in notes, certificates, correspondence and photographs, not just in the family tree. Take particular care with information about living people and with documents that contain details about other family members.

## Working with project files in OGF and OGV

The same project-folder approach works when you use **Open Genealogy Format (OGF)** or work with a **GEDCOM** file. The OGF YAML or GEDCOM file holds the structured genealogy data; photographs and other local documents remain separate files that the data can refer to. Keeping them together makes the project easier to move and preserve.

When you open a project with the **OGV Viewer**, use **Open → Select media folder** to choose the folder containing the local images referenced by your data. OGV uses the paths in the records to locate those files, so the folder structure and filenames need to match. The data file contains the image references, not embedded copies of the photographs.

For a practical example, see [Photographs and other images](../learn/images/). It shows an individual portrait, a family photograph and an image hosted on the web, and explains how to view local images in OGV.

## Explore an example

The [GEDCOM-derived sample YAML](../../samples/sample-en-from-gedcom.ogf.yaml) includes references to local media in the `samples/usa-presidents/` folder. Open [John F. Kennedy's Individual record](../../index.html?sample=en-gedcom&individual=I1604) to see his portrait, or the [John and Jacqueline Kennedy Family record](../../index.html?sample=en-gedcom&family=F799) to see a family photograph in context.

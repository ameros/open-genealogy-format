---
title: Organising genealogy files and folders
description: Keep family-history data, photographs, source documents and research notes together in a project you can move, share and back up.
slug: organising-files
category: Research and organisation
date: 2026-12-12
status: published
image: assets/journal/organising-files/cover.webp
social_image: assets/journal/organising-files/social.jpg
image_alt: An open sage-green archival box filled with neatly organised folders, handwritten letters and vintage family photographs, arranged on a desk beside source documents and a laptop displaying a family tree, in warm sage-green and dusty-rose tones.
tldr: ["A genealogy project is more than its family tree: photographs, documents, sources and research notes belong in the same organised bundle.", "Keep the bundle portable with clear folders and reliable paths, and back up and test the whole collection so its evidence remains available when you move computers or change software.", "An OGF YAML file can act as a structured descriptor for that bundle, describing the genealogy and connecting records to the photographs and documents they refer to."]
tldr_link_text: Learn how OGF describes a genealogy project
tldr_link_url: ../../learn/
---
A family-history project rarely fits into a single family tree. As your research grows, you collect photographs, certificates, register images, transcriptions, correspondence and notes. If these materials are scattered across your computer, it becomes harder to find the evidence behind a fact—and easier to lose something when you change computers or make a backup.

The useful way to think about the archive is as one project bundle: the genealogy data and the material that supports it. The folder structure should make it clear where things belong, keep related files close, and let you move or back up the whole project without breaking the connections between records and evidence.

## Start with one project folder

Create one main folder for each family-history project. Give it a name that makes sense to you, then keep the main genealogy file and its supporting material inside it. For an OGF project, that might look like this:

```text
my-family-history/
  family.ogf.yaml
  individuals/
  families/
  sources/
  notes/
```

`my-family-history` is only an example. The top-level folder can have any name, and OGF does not require these particular subfolder names. The important idea is to keep the project together and choose an arrangement you can understand and maintain.

The OGF YAML file contains the genealogical records and the references that connect them. The folders alongside it hold the actual photographs, scans, documents and other files. In other words, the YAML describes the genealogy and points to supporting material; it does not need to contain the files themselves.

## Organise material by what it belongs to

A practical starting point is to group supporting files around the kind of record or research they relate to:

- **Individuals** — portraits, personal photographs, certificates and other material that belongs primarily to one person.
- **Families** — photographs of couples or family groups, household documents and material that relates to a family unit rather than one individual.
- **Sources** — scans or photographs of original records, source documents, and transcriptions that belong to a particular source.
- **Notes** — research logs, correspondence, working notes or other project-wide material that does not naturally belong under one person, family or source.

You can create a subfolder for each person, family or source when there are enough files to justify it. For example:

```text
my-family-history/
  family.ogf.yaml
  individuals/
    john-smith/
      portrait.jpg
      childhood-photo.jpg
    jane-smith/
      portrait.jpg
  families/
    john-and-jane-smith/
      wedding-photo.jpg
  sources/
    1917-birth-register/
      register-image.jpg
      transcription.txt
    1953-marriage-register/
      register-image.jpg
      notes.txt
  notes/
    research-log.md
```

This is an illustration, not a prescribed OGF layout. You might instead group photographs by place or period, keep all media in one folder, or use a different naming scheme. Start with a simple structure and add levels only when they make files easier to find.

## Keep images connected to the people and families they show

Think about what a photograph represents when deciding where to keep it. An individual portrait belongs naturally with the material about that person. A photograph of a couple or a family together may make more sense with the family material. Use descriptive filenames so you can recognise an image without opening every file.

You do not need to keep duplicate copies just because the same photograph is relevant to more than one person or event. Keep one original in a sensible location and refer to it wherever it is needed in your genealogy data. This avoids confusion about which copy is the original or most up to date.

If your OGF records refer to local images, use paths that match the folders you have chosen. For example, an image might be stored at `individuals/john-smith/portrait.jpg` and referenced by that relative path in the person's record. Keep spelling and capitalisation consistent: a reference to `john-smith.jpg` will not necessarily find a file named `John-Smith.jpg` on every computer.

## Keep source documents easy to trace

A source may provide evidence for several people, relationships or events. Keep the original scan, photograph or transcription in one sensible place, give it a descriptive filename, and connect the source to each relevant fact in your genealogy data. This makes it easier to return to the evidence without storing another copy every time you use the same source.

Keep the source description and its supporting files associated with one another. For example, a scan of a parish register and your transcription of that entry can live together under the source folder. Separate original evidence from your own research notes when that makes the distinction clearer, and use filenames that indicate which is which.

Use consistent filenames and stable identifiers in your data. Names can change through marriage, adoption or correction; a record identifier should remain stable. Avoid putting sensitive personal details, such as a full birth date, into filenames or identifiers.

## Make the project portable

A project is portable when its files can be moved together without having to repair dozens of references. Relative paths help because they describe where a file is within the project rather than where it happens to sit on one particular computer. Avoid paths that only work on your own machine, such as a full path inside your user folder.

When moving the project, copy the complete top-level folder and preserve its internal structure. Avoid renaming or moving individual media folders unless you are also prepared to update the references in your genealogy data. If you reorganise the files, check that the photographs and documents still open from the records that refer to them.

For local images in the OGV Viewer, select the folder containing the media when prompted. The Viewer uses the paths in the OGF records to locate the files you selected. Keep the folder structure and filenames consistent with those paths; the OGF file stores the image reference, not a copy of the photograph.

## Back up the whole project

Back up the complete project folder—not only the family tree or OGF file. Include photographs, source documents, transcriptions and research notes. Keep more than one backup, and store at least one copy somewhere separate from your computer.

A backup is only useful if it can be restored. From time to time, open a copy of the backed-up project and check that the data and its linked files are still available. This is especially important after changing folder names, moving files or switching to another computer.

Before sharing a project, review the entire bundle. Private information can appear in notes, certificates, correspondence and photographs, not just in the family tree. Take particular care with information about living people and with documents that contain details about other family members.

## How OGF fits into the project bundle

The same project-folder approach can be used with different genealogy software and data formats. With OGF, the YAML file can serve as a structured descriptor for the project bundle. It describes people, families, events and sources, and can include references to photographs and other supporting files. The files remain separate, while the YAML records connect them into a coherent whole.

This distinction is useful: the folder structure is yours to design, while the OGF data provides the genealogical structure and the links to the material you keep in those folders. You do not need a separate YAML file for every person, family or source; the records can live together in the OGF file while their supporting documents are organised in folders alongside it.

For a practical example, see [Photographs and other images](../../learn/images/), which explains how OGF records can refer to local and online images and how to view local images in OGV.

## Explore an example

The [GEDCOM-derived sample YAML](../../samples/sample-en-from-gedcom.ogf.yaml) includes references to local media in the `samples/usa-presidents/` folder. Open [John F. Kennedy's Individual record](../../index.html?sample=en-gedcom&individual=I1604) to see his portrait, or the [John and Jacqueline Kennedy Family record](../../index.html?sample=en-gedcom&family=F799) to see a family photograph in context.

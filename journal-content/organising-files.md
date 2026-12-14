---
title: Organising genealogy files and folders
description: Keep family-history data, photographs, source documents and research notes together in a project you can move, share and back up.
slug: organising-files
category: Research and organisation
date: 2026-12-12
status: published
image: assets/journal/organising-files/cover.webp
social_image: assets/journal/organising-files/social.jpg
image_alt: Screenshot of OGF Viewer showing John F. Kennedy’s individual record and portrait, with a Finder window displaying the usa-presidents project folders for families and individuals.
---
A family-history project quickly grows beyond the family tree. Alongside names and dates, you gather photographs, certificates, register images, transcriptions, correspondence and research notes. When those files are scattered across a computer, it becomes harder to find the evidence behind a conclusion—and easier to leave something behind when you move to a new machine or make a backup.

Treat the research and its supporting material as one project bundle. A clear folder structure makes the contents easier to understand, keeps related files together and helps you move or back up the collection without losing the connections between records and evidence.

## Start with one project folder

Create one main folder for each family-history project. Give it a recognisable name, then keep the main genealogy file and its supporting material inside it. For example:

```text
my-family-history/
  family.ogf.yaml
  individuals/
  families/
  sources/
```

The top-level folder can have any name. Choose one that is easy to recognise and keep the whole project together so that its records and supporting material can travel as a unit.

## Organise material by what it belongs to

A useful starting point is to create broad folders for individuals, families and sources. Within them, create a subfolder for a person, family unit or source when that makes the collection easier to navigate. The folder name should help a person recognise what it contains, while the record ID at the end keeps the folder tied to the same record even if a name changes.

For example, a project about the Clinton family might use names like these:

```text
my-family-history/
  family.ogf.yaml
  individuals/
    clinton-william-1/
      portrait.jpg
      childhood.jpg
      campaign.jpg
    clinton-hillary-2/
      portrait.jpg
  families/
    clinton-william-hillary-1/
      wedding.jpg
      family-portrait.jpg
  sources/
    S1/
      marriage-record.jpg
      transcription.txt
      research-notes.md
```

The folder names combine a readable description with a stable record ID. You can choose another naming style, but use it consistently.

### Individuals: one folder per person

Give each person one folder under `individuals/` and store that person's portraits and personal photographs there. If you later update the descriptive part of the folder name, remember to update any file paths that point to it.

A person should not get a new individual folder just because they belong to another family. The individual folder follows the person; family folders are for material about a particular family unit.

### Families: one folder per family unit

Give each family or couple record its own folder under `families/`. Include the partners' names and the family record ID in its name. This is a natural place for wedding photographs and pictures of the family together. Keep individual portraits in the relevant individuals' folders.

Do not treat a family folder as a branch that owns copies of all its members' material. A person can belong to more than one family unit—for example, through remarriage or a later partnership—while remaining the same individual with one person ID and one individual folder. The family record identifies the people involved; the folder is simply a convenient place for material about that family unit.

### Sources: one folder per source when useful

You can create a folder under `sources/` for each source record or source item, using its stable source ID as the folder name:

```text
sources/
  S1/
    source-scan.jpg
    transcription.txt
    research-notes.md
```

Keep the original scan, photograph or document with the transcription and notes that explain that source. A source may be relevant to several people or families, so its folder gives you one place to return to the evidence.

## Keep images connected to the people and families they show

Think about what a photograph represents when deciding where to keep it. An individual portrait belongs naturally with the material about that person. A photograph of a couple or a family together may make more sense with the family material. Use descriptive filenames so you can recognise an image without opening every file.

Use consistent capitalisation in filenames and folder names. Some file systems distinguish between `Portrait.jpg` and `portrait.jpg`, while others do not; matching the spelling exactly avoids broken references when a project moves between Windows, macOS and Linux.

Avoid putting dates of birth or other sensitive personal details in filenames. Filenames can appear in backups, shared folders and exported archives, even when the underlying records are not meant to be public.

## Keep source documents easy to trace

Use filenames that distinguish the original evidence from your own work. For example, keep a register scan as `marriage-record.jpg`, its transcription as `transcription.txt`, and your interpretation or follow-up questions in `research-notes.md`. Keeping the scan separate from your notes makes it clear what the historical source actually contains and what you added during research.

Avoid including personal dates or other sensitive details in filenames. A descriptive source ID such as `S1` is usually enough to identify the folder without exposing private information.

## Make the project portable

A project is portable when its files can be moved together without having to repair dozens of references. Relative paths help because they describe where a file is within the project rather than where it happens to sit on one particular computer. Avoid paths that only work on your own machine, such as a full path inside your user folder.

When moving the project, copy the complete top-level folder and preserve its internal structure. Avoid renaming or moving individual media folders unless you are also prepared to update the references in your genealogy data. If you reorganise the files, check that the photographs and documents still open from the records that refer to them.

When working with local images in the OGF Viewer, use **Open → Select media folder** and select the top-level folder of your genealogy project (`my-family-history/`). The Viewer uses the file paths in your records to locate the images, so the folder structure and filenames need to match.

## Back up the whole project

Back up the complete project folder—not only the family tree or OGF file. Include photographs, source documents, transcriptions and research notes. Keep more than one backup, and store at least one copy somewhere separate from your computer.

A backup is only useful if it can be restored. From time to time, open a copy of the backed-up project and check that the data and its linked files are still available. This is especially important after changing folder names, moving files or switching to another computer.

Before sharing a project, review the entire bundle. Private information can appear in notes, certificates, correspondence and photographs, not just in the family tree. Take particular care with information about living people and with documents that contain details about other family members.

## How OGF fits into the project bundle

This approach works with different genealogy applications and data formats. In an OGF project, the YAML file acts as a structured description of the bundle: it records people, families, events and sources, and can refer to the photographs and documents stored alongside it. The files remain ordinary files in your folders; the records connect them to the relevant parts of the research.

For example, the portrait shown in the folder tree can be referenced from the person's record using its relative path:

```yaml
---
id: "@I1@"
type: Individual
name: William Clinton
media:
  - individuals/clinton-william-1/portrait.jpg
```

The path starts at the project folder, so the reference remains valid when the complete bundle is moved together.

For example, the portrait shown in the folder tree can be referenced from the person's record using its relative path:

```yaml
---
id: "@I1@"
type: Individual
name: William Clinton
media:
  - individuals/clinton-william-1/portrait.jpg
```

The path starts at the project folder, so the reference remains valid when the complete bundle is moved together.

## Explore an example

The [GEDCOM-derived sample YAML](../../samples/sample-en-from-gedcom.ogf.yaml) includes references to local media in the `samples/usa-presidents/` folder. Open [John F. Kennedy's Individual record](../../index.html?sample=en-gedcom&individual=I1604) to see his portrait, or the [John and Jacqueline Kennedy Family record](../../index.html?sample=en-gedcom&family=F799) to see a family photograph in context.

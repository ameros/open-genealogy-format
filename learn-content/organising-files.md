---
title: Organising genealogy files and folders
description: A practical folder structure for individuals, family units and sources, with stable IDs and documents kept alongside the source records they describe.
slug: organising-files
---

# Organising genealogy files and folders

A genealogy project often grows beyond the family tree itself. It accumulates photographs, certificates, census pages, parish-register images, transcriptions, notes and files shared by relatives. A predictable folder structure makes those materials easier to find, back up and move between computers—and helps the archive remain understandable even if you change genealogy software.

A useful approach is to organise the archive around three kinds of records:

- **Individuals** — one folder for each person.
- **Families** — one folder for each couple or family unit represented in your data.
- **Sources** — one folder for each source or source item, containing its citation details and the documents that belong to it.

Use a stable ID in every folder name. The name makes the folder easy for a person to recognise; the ID keeps it identifiable when names change or when two people have similar names.

## A practical folder layout

For example, a Kennedy family project could look like this:

```text
genealogy/
  README.md
  individuals/
    kennedy-john-P0001/
      individual.yaml
      photos/
        john-kennedy-childhood.jpg
        john-kennedy-portrait.jpg
    kennedy-jacqueline-bouvier-P0002/
      individual.yaml
      photos/
        jacqueline-bouvier-portrait.jpg
  families/
    kennedy-john-jacqueline-F0001/
      family.yaml
      photos/
        john-and-jacqueline-wedding.jpg
    kennedy-joseph-rose-F0002/
      family.yaml
  sources/
    S0001/
      source.yaml
      1917-birth-certificate.pdf
      transcription.txt
    S0002/
      source.yaml
      1953-marriage-register.jpg
      notes.txt
```

The names and IDs above are illustrative. Choose an ID convention that suits your project and keep it consistent. The exact record filenames and file formats are up to you; the important part is the stable directory structure.

## Individuals: one folder per person

Put each person's record in their own directory under `individuals/`. Include a readable name and a stable person ID in the directory name, for example:

```text
individuals/
  kennedy-john-P0001/
    individual.yaml
    photos/
      john-kennedy-portrait.jpg
```

Keep photographs of that individual with their individual folder. This avoids maintaining a separate, project-wide photo catalogue when a picture naturally belongs to one person's record. Use descriptive filenames, and add dates or context when known.

A person's folder should remain the same even if you later discover another name, a spelling variant, a maiden name or a married name. The ID—not the current spelling of the folder name—is the stable identifier. You can rename the human-readable part when useful, while keeping the ID unchanged and updating any paths that refer to it.

## Families: one folder per family unit

Give each family or couple record its own directory under `families/`. Include the partners' names and the family ID, for example:

```text
families/
  kennedy-john-jacqueline-F0001/
    family.yaml
    photos/
      john-and-jacqueline-wedding.jpg
```

The family folder is a natural place for photographs of the family unit together, such as a wedding or family portrait. Keep the individual photographs in the relevant individuals' folders.

Do not treat a family folder as a branch that owns all of its members. A person can belong to more than one family unit—for example, through remarriage or a later partnership—while remaining the same individual with one person ID and one individual folder. Family records should refer to the individual IDs rather than creating another copy of a person's details.

The folder name is a human-friendly label, not the definition of the relationship. The family record itself should identify the people involved. If names or relationships are corrected later, retain the family ID and update the descriptive folder name if necessary.

## Sources: one folder per source, with its documents

Create a directory under `sources/` for each source record or source item, named with its stable source ID:

```text
sources/
  S0001/
    source.yaml
    original-scan.pdf
    transcription.txt
    research-notes.md
```

This is where the actual documents belonging to that source should live: downloaded scans, photographs of register pages, certificates, newspaper clippings, transcriptions and notes about the item. Keep the source description or citation in the same folder so the evidence and its identifying information stay together.

A source can be relevant to several individuals and families. Keep one canonical copy in its source folder and link to the source ID from every relevant individual or family record. There is no need to copy the same certificate or register image into several folders. This avoids duplicate files and makes it clear which copy is authoritative.

For example, a marriage-register entry might be linked from both partners' individual records and from their family record, while its scan and transcription remain in `sources/S0002/`.

## Naming folders and files

A simple naming pattern is:

- Individual: `surname-given-name-P0001/`
- Family: `surname-partner-one-partner-two-F0001/`
- Source: `S0001/`

Use the same stable ID inside the record as in the directory name. IDs should not be derived from a person's name in a way that forces you to change them when the name changes. Avoid using dates of birth or other personal details as IDs.

Use readable filenames for photographs and source documents. A date, place, record type or short description can help distinguish files:

```text
john-kennedy-portrait-c1940.jpg
john-and-jacqueline-wedding-1953.jpg
1953-marriage-register-page-12.jpg
```

Keep the original filename in the source notes when it provides useful information about where the file came from. Avoid names such as `scan001.jpg`, `final-final2.pdf` or filenames that depend on a temporary download folder.

## Keep source documents with the source, not with every person

It can be tempting to put every certificate or census page into the folder of the person it mentions. That becomes awkward when one document concerns a couple, parents and children, or an entire household. The source folder solves this: store the document once, then link to it from all the records it supports.

This does not mean that every file must be a formal source. Personal photographs belong with the individual or family they depict. A personal letter, diary or other item that you treat as a source can have its own source folder. Keep the distinction practical and consistent: **photos with the person or family; evidence documents with the source record**.

## Keep paths portable

Use relative paths when records need to refer to files in other folders. For example, a person record can refer to a source directory using a path relative to the project root or a stable source ID resolved by your software. Avoid machine-specific paths such as `/Users/alex/Desktop/` or `C:\\Users\\Alex\\Downloads\\` because they will break when the project moves to another computer.

Move or back up the whole `genealogy/` directory as a unit. If you rename or move a folder, update any stored file paths that point to it. Stable IDs make records easier to identify, but they do not automatically update ordinary filesystem paths.

## Back up and protect the archive

Keep more than one backup, with at least one copy separate from your computer and primary drive. Periodically check that the backups can actually be opened and restored. Cloud synchronisation is useful, but it is not a complete backup by itself: accidental deletion or corruption may synchronise too.

Genealogy archives can contain sensitive information about living people, private correspondence and personal documents. Keep private material out of public repositories and shared folders unless you have permission to share it. Before publishing or sending a project, check the records, photographs, source documents, filenames and notes—not only what appears in a family-tree view.

## Start simple and stay consistent

You do not need a complicated hierarchy by country, generation, surname branch or record type. Start with `individuals/`, `families/` and `sources/`, give each record a stable ID, and keep its related files in the appropriate record folder. Add subfolders only when a folder genuinely becomes difficult to navigate.

The aim is that you—or someone who inherits your research—can open a person, family or source folder and immediately understand what belongs there, while shared evidence remains stored once and linked wherever it is relevant.

## Further examples and reading

- [The Kennedy family example in the genyaml project](https://github.com/ameros/genyaml/tree/main/examples/kennedy/families) — the folder-based family example that inspired this approach.
- [Genealogy 101: Organizing Your Family Research](https://cms-z-assets.familysearch.org/dc/66/4c701c5d4be9b2ec7ceff81c0823/genealogy-101-01-organizing.pdf) — FamilySearch's practical guide to research organisation and naming downloaded records.
- [6 Tips for Organizing Your Digital Genealogy Files](https://familytreemagazine.com/organization/organizing-digital-genealogy-files/) — additional suggestions for naming and finding digital genealogy files.

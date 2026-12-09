---
title: Photographs and other images
description: Add photographs stored in a local folder or referenced by an online image address.
slug: images
---

# Photographs and other images

Photographs can make a family history much easier to explore. OGF records can contain an image reference, and the viewer can use a chosen field to show a portrait on a record card and in the family tree.

There are two common ways to refer to an image: keep it in a folder with your genealogy files, or use an address on the internet.

## Tell the viewer which field contains images

The shared `image_field` setting in the `@meta@` document tells the viewer which field to look at. For example:

```yaml
---
id: "@meta@"
type: Meta
image_field: image_file
```

Put the image path or web address in that field on the relevant person, family or other record. The local-path example appears in the next section.

The same `image_field` setting is used for all record types. You can also provide an ordered list if your project uses more than one possible image field:

```yaml
image_field:
  - image_file
  - portrait
  - photograph
```

The viewer checks the fields in that order and uses the first image it can load.

## Show a caption beneath the photograph

If your records contain a caption or photo credit in another field, set `image_caption` to that field name. The example uses a descriptive `caption` field:

```yaml
image_field: image_file
image_caption: caption
```

The viewer reads the value of `caption` from each record and displays it in italic text beneath the photograph on the record details card. The field name is configured once for all record types. If a record has no value in that field, no caption is shown. Tree nodes continue to show the portrait without its caption.

## Images stored on your computer

Store a person's photographs with that person's individual folder, and photographs of a couple or family group with the corresponding family folder. Use a relative path from the project root:

```yaml
image_file: individuals/alex-smith-P0001/photos/alex-smith.jpg
```

A family photograph might use a path such as `families/smith-alex-jamie-F0001/photos/alex-and-jamie.jpg`. A scan that belongs to a source record should stay with that source under `sources/`, rather than being copied into every person's folder.

The image paths above assume a project organised around `individuals/`, `families/` and `sources/`. For the complete, software-independent folder convention—including stable IDs, source documents and research notes—see [Organising genealogy files and folders](../organising-files/).

When you open the project in the browser, choose the **Select media folder** button and select the folder containing the images. The viewer asks you to choose the files because a web page cannot freely browse your computer. It can then match the paths in your OGF records to the files you selected.

Keep the folder structure when you move or back up the project. If you move the OGF file without its images, the references will no longer find them. Avoid absolute paths such as `/Users/yourname/...` because they will not work on another computer.

## Images available online

You can also use a direct web address to an image:

```yaml
image_file: https://example.org/family-photos/alex-smith.jpg
```

Use an address that points to the image itself, not just to a web page that contains the image. The image must be reachable by the people who open your project. Some photo services block direct linking, require sign-in, or change their addresses, so test the link in the viewer.

A public image address may make the photograph visible to anyone who can access your OGF file. Think about privacy and permission before sharing photographs of living people or private family documents.

## Local or online: which should you choose?

- **Choose local images** when you want to keep the project and photographs together, work offline, or control exactly where the files are stored.
- **Choose online images** when you want to share a project without sending a separate image folder and the image host allows direct viewing.
- **Keep a backup** of local images. An OGF file stores the reference, not a copy of the photograph itself.

If an image cannot be found or loaded, the genealogy record remains usable. Check the spelling and folder path, make sure you selected the correct media folder, or test whether the online address opens the image directly.

See the [English sample](../../samples/sample-en.ogf.yaml) for examples of both local and online image references.

## See it in practice

Open William Clinton's [record in the OGF Viewer](../../index.html?sample=en-gedcom&individual=I1) to see an image reference on an Individual record, or [inspect the English sample YAML](../../samples/sample-en.ogf.yaml) for descriptive field names and image references. The English and GEDCOM-derived examples share the same underlying people, families and sources; their field names and dictionary presentation differ.

---
title: Photographs and other images
description: Link photographs to records and keep local image files with your project.
slug: images
---

# Photographs and other images

Photographs can help bring family-history records to life. An OGF record can contain a path to an image on your computer or a direct web address.

## Tell the Viewer which field contains the image

Set `image_field` in the `@meta@` document. Then use that field in the records that have images.

```yaml
---
id: "@meta@"
type: Meta
image_field: image_file

---
id: "@I1@"
type: Individual
name: Alex Smith
image_file: individuals/alex-smith/photos/alex-smith.jpg
```

You can list more than one possible image field. The Viewer checks them in order and uses the first image it can load. Set `image_caption` if you want a field such as `caption` to appear below the image on a record card.

## Keep local images with the project

Use relative paths, such as `individuals/alex-smith/photos/alex-smith.jpg`, rather than paths that only work on your computer. For a bundled sample, the Viewer resolves a relative image path from the folder containing that sample's YAML file. For example, `usa-presidents/individuals/...` in `samples/sample-en-from-gedcom.ogf.yaml` points into `samples/usa-presidents/individuals/`.

Keep an image with the record it describes. An individual portrait belongs with an **Individual** record, while a photograph of a couple or family together can belong with their **Family** record. In the GEDCOM sample, John F. Kennedy's portrait is linked from his Individual record and stored under `usa-presidents/individuals/`. A photograph of the Kennedy family is linked from the Family record for John and Jacqueline and stored under `usa-presidents/families/`. The same image can be referenced by other records when needed; you do not have to keep duplicate copies.

When opening a project or GEDCOM file from your own computer, the browser cannot discover an arbitrary local folder from a path in the data. In that case, choose **Select media folder** and select the folder containing the referenced media. Keep the folder structure when you move or back up the project. The OGF file stores the image path, not a copy of the photograph.

See the examples in the Viewer: [John F. Kennedy's Individual record](../../index.html?sample=en-gedcom&individual=I1604) shows an individual portrait, while the [Kennedy Family record for John and Jacqueline](../../index.html?sample=en-gedcom&family=F799) shows a shared family photograph. You can also [inspect the GEDCOM sample YAML](../../samples/sample-en-from-gedcom.ogf.yaml).

## Use an image on the web

You can also use a direct address to an image:

```yaml
image_file: https://example.org/photos/alex-smith.jpg
```

Use an address that opens the image itself. Some services require a sign-in or block direct links, so check that other people can access it.

Think about permission and privacy before sharing photographs or documents, especially when they show living people.


## Explore an example

Open [William Clinton's record in the Viewer](../../index.html?sample=en-gedcom&individual=I1) to see an individual image referenced by a web address, or [inspect the English sample YAML](../../samples/sample-en.ogf.yaml).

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

Use relative paths, such as `individuals/alex-smith/photos/alex-smith.jpg`, rather than paths that only work on your computer. For a bundled sample, the Viewer resolves a relative image path from the folder containing that sample's YAML file. For example, `images/kennedy-family-hyannis-port-1962.jpg` is stored alongside the sample datasets in the repository.

Attach an image to the record it is intended to illustrate. A portrait or biographical photograph can be stored on an **Individual** record; a photograph intended to illustrate a relationship can be stored on a **Family** record. In the Kennedy family sample, the 1962 photograph is used on John F. Kennedy's Individual record only. The Family record for John and Jacqueline contains their relationship and marriage data, without its own image, so the photograph does not appear on the Family node in the tree.

When opening a project or GEDCOM file from your own computer, the browser cannot discover an arbitrary local folder from a path in the data. In that case, choose **Select media folder** and select the folder containing the referenced media. Keep the folder structure when you move or back up the project. The OGF file stores the image path, not a copy of the photograph.

See the examples in the Viewer: [John F. Kennedy's Individual record](../../index.html?sample=en-gedcom&individual=I1604) shows the archival photograph. The [Kennedy Family record for John and Jacqueline](../../index.html?sample=en-gedcom&family=F799) contains the relationship data without a separate image. You can also [inspect the GEDCOM sample YAML](../../samples/sample-en-from-gedcom.ogf.yaml).

## Use an image on the web

You can also use a direct address to an image:

```yaml
image_file: https://example.org/photos/alex-smith.jpg
```

Use an address that opens the image itself. Some services require a sign-in or block direct links, so check that other people can access it.

Think about permission and privacy before sharing photographs or documents, especially when they show living people.


## Explore an example

Open [John F. Kennedy's record in the Viewer](../../index.html?sample=en&individual=I1604) to see a locally stored archival family photograph, or [inspect the OGF-native sample YAML](../../samples/sample-en.ogf.yaml).

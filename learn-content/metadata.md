---
title: Project settings (metadata)
description: Tell the Viewer which fields to use for names, images, relationships and timelines.
slug: metadata
---

# Project settings (metadata)

The `@meta@` document contains settings for the Viewer. It tells the Viewer which fields in your records to use for features such as names, pictures, family relationships and timelines.

Metadata is not family-history information. A person's birth date belongs in the Individual record. The setting that tells the Viewer which field contains birth dates belongs in `@meta@`.

## A small example

```yaml
---
id: "@meta@"
type: Meta
format_version: 1
version: 3
language: en
individual_display_field: name
image_field: image_file
tree:
  individual:
    birth:
      date: birth_date
      place: birth_place
```

Here, `individual_display_field` tells the Viewer which field to use as a person's main label. `image_field` identifies the image field. The `tree` settings connect the birth date and place fields to the Person Timeline and other relevant views.

## Settings point to fields

The field names in metadata must match the names in your records. If your project uses `born` instead of `birth_date`, use `born` in the matching setting too. The Viewer does not guess field meanings from their names.

You do not need to add every possible setting. Start with the features you use and add more when you need them. The [field dictionary](../dictionary/) gives those same field names friendly labels; it does not replace metadata.

## Family Tree and Person Timeline

The `tree` settings connect Family fields to partner and child records, and connect date fields to timeline events. For example, you can tell the Viewer that `partners` and `children` contain references to Individual records, or that `event.date` is the date inside each item in a repeated event group.

See [Three ways to explore your data](../explore-your-data/) for a practical example. For every available setting and its exact meaning, use the [metadata section of the OGF specification](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md#7-metadata-meta).

## See it in practice

Open the [Repeated Events sample in the Viewer](../../index.html?sample=en-repeated&individual=I-1&view=timeline) to see metadata connect repeated event dates to the Person Timeline, or [inspect its YAML](../../samples/sample-en-repeated-events.ogf.yaml).

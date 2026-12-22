---
title: Your first OGF file
description: Create a small OGF file and open it in the Viewer.
slug: first-steps
---

# Your first OGF file

An OGF file is a text file. You can create one in a text editor and save it with a name such as `my-family.ogf.yaml`.

OGF uses YAML, a simple way to write information with field names, colons and indentation. You only need a few basics to read or edit a small file.

## Start with one person

```yaml
---
id: "@I1@"
type: Individual
name: Alex Smith
birth_date: "25 NOV 1976"
birth_place: London
```

The three dashes start a new document. The `id` identifies this record, `type` says it describes a person, and the other fields hold the information.

## Add another record

Each new person, family or source gets its own document and unique ID. Start it with `---`:

```yaml
---
id: "@I2@"
type: Individual
name: Jamie Taylor
```

Later, you can connect people with a Family record. See [People and families](../people-and-families/).

## A few useful habits

- Use spaces, not tabs, to indent YAML.
- Keep each new document separate with `---`.
- Give every record a unique ID and keep it stable.
- Put quotation marks around dates and values that could be read as numbers or special YAML values.

## Open your file

Open the [OGF Viewer](../../index.html), choose **Open YAML file**, and select your file. You can also start from a complete example in [Learn from the samples](../samples/).

For a compact example with custom field names, open the [Custom Keys sample in the Viewer](../../index.html?sample=en-custom&individual=I1) or [read its YAML](../../samples/sample-en-custom-keys.ogf.yaml).

Next: [People and families](../people-and-families/).

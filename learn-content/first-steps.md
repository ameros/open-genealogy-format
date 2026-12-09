---
title: Your first OGF file
description: Create a small genealogy file by hand and open it in the OGF viewer.
slug: first-steps
---

# Your first OGF file

An OGF file is a plain text file. You can create one in a text editor and save it with a name such as `my-family.ogf.yaml`.

OGF uses YAML. YAML is a way to write information with simple names, colons and indentation. You do not need to learn every YAML feature to get started.

## A file contains separate documents

Each document begins with three dashes (`---`). A project usually has a settings document, a dictionary, and then one document for each person, family or source.

```yaml
---
id: "@meta@"
type: Meta
format_version: 1
version: 3
language: en

---
id: "@dictionary@"
type: Dictionary
name: Name
birth_date: Date of birth
birth_place: Place of birth

---
id: "@I1@"
type: Individual
name: Alex Smith
birth_date: "25 NOV 1976"
birth_place: London
```

The first document contains project settings. The second gives friendly labels to field names. The last document describes one person. These parts have separate jobs: the records hold your information, while settings and labels help the viewer present it. You can learn about them in [Project settings (metadata)](../metadata/) and [The field dictionary](../dictionary/).

This is only a small starting example. The [data format guide](../data-format/) explains the document structure, identifiers, references and groups in more detail.

## A few simple rules

- Put a colon after a field name, then write its value.
- Use spaces to indent nested information. Do not use tabs for indentation.
- Put quotation marks around values that could be mistaken for numbers, dates or special YAML values. Quoting dates is a safe habit.
- Give every person, family and source a unique `id`.
- Start every new document with `---`.

## Add another person

Add another document with a different identifier:

```yaml
---
id: "@I2@"
type: Individual
name: Jamie Taylor
birth_date: "about 1900"
```

The identifier is how other records refer to this person. It should be unique and stable, and it does not have to be their name.

## Open your file in the viewer

Open the [OGF viewer](../../index.html), choose **Open YAML file**, and select your file. If you would rather start from a complete example, open the [sample collection](../samples/) and choose one to save as your own copy. The [small custom-keys sample](../../samples/sample-en-custom-keys.ogf.yaml) is a compact starting point.

## Keep your original information

OGF is designed to keep the values you enter. The viewer may make dates easier to read or turn references into links, but it should not silently replace your original facts.

Next: [People and families](../people-and-families/).

## See it in practice

Open the [Custom Keys sample in the OGF Viewer](../../index.html?sample=en-custom&individual=I1) to see a small, complete project, or [inspect the sample YAML](../../samples/sample-en-custom-keys.ogf.yaml).

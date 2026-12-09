---
title: The field dictionary
description: Give your own field names clear labels and descriptions without changing your data.
slug: dictionary
---

# The field dictionary

Your records can use the field names that make sense to you. The dictionary helps the viewer show those names in a friendly way.

For example, your record might contain `birth_date`, while the dictionary tells the viewer to display it as “Date of birth”. The value stays in the record; the dictionary only explains the field.

## A simple example

```yaml
---
id: "@dictionary@"
type: Dictionary
name: Full name
birth_date: Date of birth
death_date: Date of death
birth_place: Place of birth
```

Each entry has a field name followed by the label people should see. The field name must match the key used in your records.

## Add a short explanation

You can add a description after the label, separated by ` — `:

```yaml
birth_date: "Date of birth — Date associated with the birth event"
```

The label is shown in the viewer, and the description helps explain what the field is for when editing or inspecting it.

## Describe fields inside a group

When a record contains a list of events, the dictionary can describe the group and the fields inside each event:

```yaml
---
id: "@dictionary@"
type: Dictionary
event: Events
event.type: Event type
event.date: Date
event.place: Place
event.note: Note
```

The `event` entry names the group. The dotted entries describe fields inside each event. You define these labels once; they apply to every event in the list. You do not need separate names such as `event_1` and `event_2`.

## Offer a choice of values

For a field with a small set of common choices, add another entry with `_values` at the end of its name. Write each stored value and its visible label as `value=label`, separated by `|`:

```yaml
sex: Sex
affiliation_values: "A=Member | B=Associate | C=Honorary"
```

In this example, the choices belong to the `affiliation` field. The viewer can show the friendly labels while keeping the short values in the record. Use this for fields where a list of suggestions is genuinely helpful; it is not required for ordinary text fields. The gender field is configured separately in `@meta@.gender`.

## What the dictionary does not do

The viewer's **Add Field** list is based on the dictionary. Add a custom field to the dictionary before adding it to a record through that interface. Removing a label from the dictionary does not erase the existing values from your records.

The dictionary does not create facts, translate stored values or decide what a field means to the Tree View. Those jobs are separate:

- Your records contain the actual information.
- The dictionary supplies labels and descriptions for fields.
- The `@meta@` settings tell the viewer which fields to use for particular purposes, such as birth dates and family relationships.

See [Project settings (metadata)](../metadata/) for the settings that connect your field names to the viewer, and [Repeated events and groups](../repeated-groups/) for more on nested fields.

## See it in practice

Open the [Custom Keys sample in the OGF Viewer](../../index.html?sample=en-custom&individual=I1) to compare its descriptive field names with the labels and choices in its dictionary, or [inspect the sample YAML](../../samples/sample-en-custom-keys.ogf.yaml).

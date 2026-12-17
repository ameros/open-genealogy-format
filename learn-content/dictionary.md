---
title: The field dictionary
description: Give your field names clear labels and descriptions in the Viewer.
slug: dictionary
---

# The field dictionary

You can choose field names that make sense for your project. The dictionary tells the Viewer how to label those fields for readers.

For example, your record may use `birth_date`, while the dictionary displays it as “Date of birth”. The value stays in the record; the dictionary only supplies the label.

## Add labels and descriptions

```yaml
---
id: "@dictionary@"
type: Dictionary
name: Full name
birth_date: Date of birth
birth_place: Place of birth
```

The dictionary key must match the field name used in your records. You can add a short explanation after the label:

```yaml
birth_date: "Date of birth — Date associated with the birth event"
```

## Describe a repeated group

For a group such as `event`, describe the group and its fields once:

```yaml
event: Events
event.type: Event type
event.date: Date
event.place: Place
```

The dotted keys describe fields inside each event. You do not need separate dictionary entries for `event_1`, `event_2` and so on.

## Offer suggested values

For a field with a short list of choices, add a key ending in `_values`:

```yaml
affiliation_values: "A=Member | B=Associate | C=Honorary"
```

The stored values stay short; the Viewer can display the labels after the equals signs. Use this only when a field has a known set of choices.

## Suggest fields by record type

Dictionary entries may optionally list the built-in record types for which they should appear in the Viewer’s **Add Field** suggestions. Unmarked entries default to Individual. A field may be shared by listing several types, or by using `all`.

```yaml
husband:
  label: Husband
  record_types: [Family]

image_file:
  label: Image file
  record_types: [Individual, Family, Source]
```

These hints filter suggestions only. They do not validate records or restrict stored or imported fields; custom record types remain unrestricted. The Viewer uses the selected language’s default dictionary when creating a new project.

## What the dictionary does

The Viewer uses dictionary entries for labels, descriptions and the **Add Field** list. Add a custom field to the dictionary before adding it through that interface.

The dictionary does not create facts or tell the Viewer which field is a birth date or family relationship. Those settings belong in [Project settings (metadata)](../metadata/).

## Try the sample

Open the [Custom Keys sample in the Viewer](../../index.html?sample=en-custom&individual=I1) to see custom field names and their labels, or [inspect its YAML](../../samples/sample-en-custom-keys.ogf.yaml).

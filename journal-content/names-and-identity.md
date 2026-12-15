---
title: Recording Names Across Marriages
description: Historical records may use different names for the same person. This article shows how to keep a person's name history on the Individual record and record the name used in a particular marriage on the Family record.
slug: names-and-identity
category: Names and identity
date: 2026-12-15
status: published
image: assets/journal/names-and-identity/cover.webp
social_image: https://ameros.github.io/open-genealogy-format/assets/journal/names-and-identity/social.jpg
image_alt: OGF Viewer showing Anna Nowak–Kowalska’s Individual record, with her given, also-known-as, maiden and first-marriage names alongside the corresponding YAML fields in a text editor.
---

A woman may appear as Anna Nowak in one record, Anna Kowalska in another and Anna Zielińska in a later one. The records may refer to the same person at different points in her life. Marriage can explain a change, but naming customs, migration, adoption, language and personal choice can also affect the form of a name.

When researching a family, keep each form as it appears in the source and note its context. Naming customs differ across cultures and periods: surnames may be combined, retained or arranged in different orders; some traditions use patronymics, matronymics or clan names. The English term “maiden name” does not fit every tradition.

## Names recorded over a lifetime

A birth record, a marriage register and a later census may each use a different name. Preserve the wording in each source, along with the date and other details that help explain its use. Avoid assuming that a marriage caused a name change, or replacing an earlier form with the one found in a later record.

Some people keep the same name after marriage. Others use different forms in different languages or communities. The evidence in the records should guide how those names are described.

## Name types in GEDCOM

GEDCOM 5.5.1 allows an individual to have multiple personal-name structures. A `TYPE` can identify a name as `birth`, `maiden` or `married`; other documented types include `aka` and `immigrant`. This gives researchers a way to retain more than one name for a person.

The type applies to the individual's name. It does not identify the particular marriage in which a form was used. GEDCOM also allows name parts and their order to reflect the person's cultural conventions, and acknowledges that naming practices are difficult to fit into one rigid structure.

## Recording personal and marriage names in OGF

OGF keeps Individual and Family records separate. A project can define fields for the name information it needs; the examples below are conventions for a project, not mandatory OGF fields.

### Keep a birth or family name on the Individual

In a Polish genealogy project, `maiden_name` can hold a woman's `nazwisko panieńskie` — her family name at birth. It belongs on the Individual record because it is part of that person's name history.

```yaml
id: "@I1@"
type: Individual
name: Anna Zielińska
maiden_name: Nowak
```

Define the field in the project's OGF dictionary. Another project may choose a different key or label, particularly where “maiden name” does not describe the local naming tradition.

### Record the name used in each marriage on the Family

A Family record can hold the name used by a spouse in that particular marriage. For example, the same Individual can be linked from two Family records, each with its own `wife_name`:

```yaml
id: "@F1@"
type: Family
husb: "@I2@"
wife: "@I1@"
wife_name: Anna Kowalska

---
id: "@F2@"
type: Family
husb: "@I3@"
wife: "@I1@"
wife_name: Anna Zielińska
```

The Viewer can use this value when displaying the wife in a Family record, and fall back to the linked Individual's name when the field is absent:

```yaml
family_display_field: "{wife_name || $wife.name} & {$husb.name}"
reference_display:
  - field: wife
    display: "{wife_name || $wife.name}"
```

The wife reference still points to `@I1@`. Opening it takes the reader to Anna's Individual record, where her other names and personal details are stored. A project can use the same approach for a husband's contextual name with a field such as `husb_name`, or adapt the keys to its own conventions.

## Try the sample

The sample uses a fictional Polish family to show both fields together: `maiden_name` on Anna's Individual record and different `wife_name` values on her two Family records. [Open the Family record for Anna's first marriage in the OGF Viewer](../../index.html?sample=en-naming-traditions&family=F1), or [open Anna's Individual record](../../index.html?sample=en-naming-traditions&individual=I1). Follow the wife reference from either Family record to see that both lead to the same person.

## Further reading

- [GEDCOM 5.5.1 specification — personal names and name types](https://edge.fscdn.org/assets/img/documents/ged551-86e5da89bae6ec7ba6f10e6794275d7e.pdf) — including `birth`, `maiden` and `married` name types.
- [FamilySearch GEDCOM specifications](https://gedcom.io/specs/) — current and previous versions of GEDCOM.
- [OGF name display guide](../../specs/NAME-DISPLAY.md) — how Individual and Family names are selected for display.
- [OGF specification](../../specs/SPECIFICATION.md) — the format's metadata and record model.

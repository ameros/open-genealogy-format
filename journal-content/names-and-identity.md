---
title: The Challenge of Names in Genealogy
description: What I learned while trying to record the names my grandmother used through her marriages.
slug: names-and-identity
category: Names and identity
date: 2026-12-15
status: published
image: assets/journal/names-and-identity/cover.webp
social_image: https://ameros.github.io/open-genealogy-format/assets/journal/names-and-identity/social.jpg
image_alt: Open Genealogy Viewer showing a family record with a contextual spouse name beside the corresponding YAML fields.
---

I first ran into this while trying to sort out my grandmother's names and marriages in my family tree. I wanted to record the names she used at different points in her life, but I wasn't sure where each one belonged. Should every surname become another name on her Individual record? Or did some of them belong to the particular family relationship in which she used them?

It turned out to be a bigger question than I expected. A name can be given at birth, adopted later, used professionally, or appear in a document because of a marriage. Those are different circumstances, and recording them all as just another name can lose some of the context.

There are plenty of familiar examples. [Bill Clinton](https://www.britannica.com/biography/Bill-Clinton), born William Jefferson Blythe III, took the surname of his stepfather. [Jack White](https://www.pbs.org/kenburns/country-music/jack-white-biography), born John Anthony Gillis, took his then-wife Meg White's surname. And [Jacqueline Bouvier](https://www.whitehousehistory.org/bios/jacqueline-kennedy) became Jacqueline Kennedy and later Jacqueline Onassis. The stories are different, but they all show that a person's name can reflect more than one part of their life.

## GEDCOM kept adding ways to describe names

GEDCOM has tried to accommodate this complexity by adding more ways to describe names and their parts. A `NAME` value can be accompanied by fields such as `GIVN`, `SURN`, `NICK`, `NPFX`, `SPFX` and `NSFX`. GEDCOM 5.5.1 also allows multiple `NAME` structures, with a `TYPE` to distinguish birth, maiden, married, immigrant or other names.

That makes sense: each addition answers a real need. But it also shows how difficult it is to define one structure that covers naming traditions and personal histories everywhere. The specification itself recognises that naming conventions are dynamic and that not every system will process all the optional name pieces.

Genealogy programs have added their own conventions as well. MyHeritage Family Tree Builder, for example, uses the non-standard `_MARNM` tag for a married name. Other software-specific tags can appear in exported GEDCOM files, too. They may work perfectly well in the program that created them, but another application needs to understand those extensions or the information may be lost or displayed differently. The [ged4py notes on MyHeritage's GEDCOM dialect](https://ged4py.readthedocs.io/en/latest/techinfo.html) include examples.

## What I tried with my grandmother's marriages

For my own problem, I tried looking at the name from the point of view of the marriage rather than treating it only as another name on the Individual record.

If a surname was used in a particular marriage, perhaps it made sense to keep it on that Family record. The person would still have one Individual record, while each Family record could preserve the name used in that relationship.

The existing [marriage-name sample](../../index.html?sample=en-marriage-names) shows the idea with Jacqueline Kennedy Onassis. Her Individual record keeps her name and birth name. The first Family record carries the name used in that marriage:

```yaml
id: "@F1@"
type: Family
husb: "@I2@"
wife: "@I1@"
wife_name: Jacqueline Kennedy
```

The second marriage refers to the same Individual, but does not need to repeat the contextual name:

```yaml
id: "@F2@"
type: Family
husb: "@I3@"
wife: "@I1@"
```

The Individual record already has the name Jacqueline Kennedy Onassis. Because this second Family record has no `wife_name`, the Viewer falls back to that Individual name. The marriage-specific name is only needed on the first Family record, where it differs from the name on the Individual.

That is the part I found useful: the name can sit beside the relationship it belongs to, without creating another person or turning a marriage-specific name into the person's general name.

The sample also includes the other side of the story. Jack White's Individual record keeps his birth name, John Anthony Gillis, while the Family record includes `husb_name: Jack White`. A surname change is not limited to wives, and the same arrangement can be used either way. This approach is specific to names tied to a relationship. A stage name, professional name or other personal variant is not tied to a particular relationship, so it may make more sense to record it with the Individual, under whatever field key you find useful. You can then use the [field dictionary](../../learn/dictionary/) to give that field a clear label and place it alongside related name fields. The dictionary's order and grouping are preserved in the Viewer, so related names can be displayed together on the card. The useful distinction is the context a name belongs to, not one rule for every name.

## The data and the display name are not the same thing

This is the kind of problem I wanted Open Genealogy Format (OGF) and Open Genealogy Viewer (OGV) to address. OGF gives the data model room to represent names in the contexts where they belong, while the Viewer provides ways to present that information clearly. Together, they let me put this idea into practice without forcing every name into one predefined structure.

In the sample, the metadata sets the Family title and the labels used for spouse references:

```yaml
family_display_field: "{wife_name || $wife.name} & {husb_name || $husb.name}"
reference_display:
  - field: wife
    display: "{wife_name || $wife.name}"
  - field: husb
    display: "{husb_name || $husb.name}"
```

The Viewer can show the marriage-specific name when it is present, and fall back to the name on the linked Individual when it is not. The reference still points to the same person; only the displayed text changes. You can configure the display name without changing or duplicating the underlying data.

I started with a practical question about my grandmother, but it led me to a wider one: does every piece of information about a person have to belong to the Individual record? Sometimes the context is part of the information. And it is useful when the format lets us preserve that context while the Viewer lets us choose how it appears.

## Explore more

- [Open the marriage-name sample](../../index.html?sample=en-marriage-names) to see Jacqueline Kennedy Onassis and Jack White in the Viewer.
- [GEDCOM 5.5.1 specification](https://edge.fscdn.org/assets/img/documents/ged551-86e5da89bae6ec7ba6f10e6794275d7e.pdf) for its name structures and name types.
- [OGF specification](../../specs/SPECIFICATION.md) for the open field model and configurable display names.
- [OGF Learning Guide](../../learn/) for a practical introduction to the format and Viewer.

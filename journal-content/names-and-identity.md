---
title: A Name Is Not Just a Name: Marriage, Identity and Genealogy
description: Names follow different cultural traditions and can change over a lifetime. Here is how to preserve a person's own name history while recording the name used in a particular marriage.
slug: names-and-identity
category: Names and identity
date: 2026-12-09
status: published
image: assets/journal/names-and-identity/cover.webp
social_image: https://ameros.github.io/open-genealogy-format/assets/journal/names-and-identity/social.jpg
image_alt: OGF Viewer showing Anna Nowak–Kowalska’s Individual record, with her given, also-known-as, maiden and first-marriage names alongside the corresponding YAML fields in a text editor.
---

A name in a family record may be the name a person was born with, the name used in a particular community, the form written in an official document or the name they chose for themselves. Sometimes these are identical. Often they are not—and the differences can be important clues when tracing a life across records and generations.

Marriage is one reason a name may change, but it is far from the only one. Naming traditions vary across cultures and periods. A person may be recorded with a patronymic or matronymic, a clan or family name, several surnames, a transliterated form, a religious or adopted name, or name elements arranged differently from one language to another.

The task is not to decide which version is the one “real” name. It is to record what the evidence says, understand the context in which each form was used and avoid turning a change in wording into a change of identity.

## One person, several valid names

Consider Anna Nowak. A marriage record identifies her as Anna Kowalska; a later record, after another marriage, calls her Anna Zielińska. These forms do not describe three people. They are evidence about the same person's life at different times and in different relationships. Her birth name remains relevant, while each later form should be preserved with the source and context in which it appears.

A different family may keep the same surname after marriage. Another may combine surnames, use different naming conventions for spouses, or record a name in a different order. Some traditions do not have a direct equivalent of the English term “maiden name” at all.

A universal rule such as “take the husband's surname” is therefore a poor guide to historical records. Record the form that the source actually uses, note when and where it appears, and connect it to the person and event the source describes. Do not silently replace an earlier name with a later one or assume that a name change happened simply because a marriage took place.

## What GEDCOM offers

GEDCOM has not ignored name variants. In GEDCOM 5.5.1, a person can have personal-name structures with a `TYPE` such as `birth`, `maiden`, or `married`; the specification also describes other types, including `aka` and `immigrant`. A person can therefore have more than one recorded name, with the type indicating what kind of name it is.

That is useful, but it is still person-centred. The `TYPE` describes a name attached to an individual. It does not, by itself, say that a particular name was used by that person in one specific marriage while a different name was used in another. An application can add its own conventions or extensions, but those may not travel consistently between programs.

GEDCOM's name structure also recognises that name parts and their order vary. The specification advises that the name should follow the order customary to the person's culture, and provides optional pieces such as given name and surname. It also acknowledges that naming conventions are dynamic and difficult to capture with a single rigid structure.

So GEDCOM provides useful building blocks. The remaining challenge is to preserve the relationship between a name and the context in which it was used.

## Two complementary ways to record this in OGF

OGF keeps the underlying person and family records separate, while allowing a project to define the fields and display rules that make sense for its research. The following are two complementary conventions, not mandatory fields built into the format.

### 1. Keep the birth or family name on the Individual

For a Polish genealogy project, a field such as `maiden_name` can record a woman's `nazwisko panieńskie` — her family name at birth. It belongs on the Individual because it describes the person's own name history, not one particular marriage.

```yaml
id: "@I1@"
type: Individual
name: Anna Zielińska
maiden_name: Nowak
```

The field name is a project choice and should be defined in the OGF dictionary. Another project might prefer a different key or label, especially where “maiden name” is not an appropriate cultural description. The important part is to keep the value explicit and attached to the person.

### 2. Record the name used in each marriage on the Family

A name used in a particular marriage can be recorded on that Family record as `wife_name`. This does not create another person or overwrite the Individual's name. It describes how the wife is named in that family context.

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

The Viewer can be configured to use that contextual value when displaying the Family and the wife reference, then fall back to the linked Individual's name when no family-specific value is present:

```yaml
family_display_field: "{wife_name || $wife.name} & {$husb.name}"
reference_display:
  - field: wife
    display: "{wife_name || $wife.name}"
```

The reference still points to the same Individual. Selecting the name opens that person's record, where the `maiden_name` and other personal details remain available. This is the key distinction: the Family stores the contextual label; the Individual remains the person.

The same pattern can be made symmetrical with a `husb_name` field, or adapted to a project's own relationship keys and naming conventions. It should not be used to assume that only women change names.

## See the records in the Viewer

The sample uses a fictional Polish family to show both levels together: `maiden_name` on Anna's Individual record, and different `wife_name` values on two Family records. [Open the Family record for Anna's first marriage in the OGF Viewer](../../index.html?sample=en-naming-traditions&family=F1), or [open Anna's Individual record](../../index.html?sample=en-naming-traditions&individual=I1). From the Family record, follow the wife reference to see that it still leads to the same person.

## Preserve the evidence, not an assumption

Names are evidence, not just labels for a family tree. Keep the form found in a source, record its context, and avoid silently deriving one name from another. A clear data model should let a person have several name forms without multiplying the person, and let a family record describe the name used in that particular relationship without rewriting the individual's history.

That is the approach OGF makes possible: preserve personal name history on the person, preserve relationship-specific naming on the relationship, and let the Viewer present each in the right context.

## Further reading

- [GEDCOM 5.5.1 specification — personal names and name types](https://edge.fscdn.org/assets/img/documents/ged551-86e5da89bae6ec7ba6f10e6794275d7e.pdf) — including `birth`, `maiden`, and `married` name types.
- [FamilySearch GEDCOM specifications](https://gedcom.io/specs/) — current and previous versions of GEDCOM.
- [OGF name display guide](../../specs/NAME-DISPLAY.md) — how Individual and Family names are selected for display.
- [OGF specification](../../specs/SPECIFICATION.md) — the format's metadata and record model.

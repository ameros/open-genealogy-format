---
title: A Name Is Not Just a Name: Marriage, Identity and Genealogy
description: Names follow different cultural traditions and can change over a lifetime. Here is how to preserve a person's own name history while recording the name used in a particular marriage.
slug: names-and-identity
category: Names and identity
date: 2026-12-09
status: draft
image: assets/journal/names-and-identity/cover.webp
social_image: https://ameros.github.io/open-genealogy-format/assets/journal/names-and-identity/social.jpg
image_alt: An open genealogy notebook tracing birth, nickname, married and adopted names beside family photographs and a tablet showing a family tree, in warm green and dusty-rose tones.
---

A name can tell us where a person came from, how they were known in a community, what appears in an official record, or how they chose to identify themselves. Sometimes those are all the same name. Often they are not.

That becomes especially visible when researching women and marriage, but it is not only a question of married names. Across cultures and periods, people may use birth names, patronymics, matronymics, clan or family names, multiple surnames, transliterations, religious names, adopted names, or names that change order depending on the language and context.

For a genealogist, the challenge is not to decide which form is the “real” one. It is to preserve the evidence and explain what each name means.

## One person, several valid names

Consider a woman whose birth surname is Nowak. In one marriage she is recorded as Anna Kowalska; after another marriage, records identify her as Anna Zielińska. Her birth surname remains part of her identity and evidence, while each married form belongs to a particular period and context.

A different family may keep the same surname after marriage. Another may combine surnames, use different naming conventions for spouses, or record a name in a different order. Some traditions do not have a direct equivalent of the English term “maiden name” at all.

This is why a universal rule such as “take the husband's surname” is not a safe way to interpret historical data. A family historian should record what a source actually says, when it says it, and which person or event it refers to.

## A name that matters without being a legal given name

Naming traditions can include names that matter to a person or family without becoming part of their legal name. A Polish example is the *imię z bierzmowania* — a name chosen in connection with the Catholic sacrament of Confirmation (*bierzmowanie*). It is sometimes colloquially described as a “third name”. It can be meaningful in family history even though it is not an additional legal given name in Poland.

That does not make it irrelevant to genealogy. If a family remembers someone as having taken the name Józef at Confirmation, a project can preserve that detail in a separate optional field such as `third_name`. This keeps it distinct from the person's first and second given names rather than suggesting that it was part of their official name. The Polish OGF sample includes this example: Jan Kowalski has `Józef` recorded as his confirmation name. [Open Jan's record in the OGF Viewer](../../index.html?sample=pl&individual=I1) to see how the optional field is displayed.

## What GEDCOM offers

GEDCOM has not ignored name variants. GEDCOM has made several attempts to give names more structure. The main `NAME` value is written in the customary spoken order, with the surname traditionally enclosed in slashes. For example:

```gedcom
1 NAME William Jefferson /Clinton/
2 GIVN William Jefferson
2 SURN Clinton
```

The slashes mark the surname in the main name string; they are not decoration. GEDCOM 5.5.1 also offers optional pieces for parts that some programs may need to handle separately: `NPFX` for a prefix, `GIVN` for given names, `NICK` for a nickname, `SPFX` for a surname prefix, `SURN` for the surname, and `NSFX` for a suffix. A nickname can also appear in the main name string in quotation marks, depending on the convention and version being used.

There can be several `NAME` structures for one person, each with a `TYPE`. GEDCOM 5.5.1 lists types such as `birth`, `maiden`, `married`, `immigrant` and `aka` (also known as). This makes it possible to preserve more than one name, and to label a nickname or alias. The fixed list does not include every life story, however: a name taken through adoption or a step-parent, for example, may need a user-defined type or another convention. William Jefferson Blythe III becoming known as William Jefferson Clinton, and John Anthony Gillis becoming known professionally as Jack White, illustrate why a simple birth-versus-married distinction is not enough.

These are useful building blocks, but the specification itself acknowledges the difficulty of representing the many ways names are composed. The optional name pieces may also be handled inconsistently by software. And even when several names are preserved, a person-level `TYPE` does not by itself express that a particular form belongs to one specific marriage while another form belongs to a different marriage.

So GEDCOM gives us ways to preserve name parts and variants. The remaining challenge is to keep each name connected to the context in which it was used, and to ensure that software displays the information rather than silently discarding it.

## Two complementary ways to record this in OGF

OGF keeps the underlying person and family records separate, while allowing a project to define the fields and display rules that make sense for its research. The following are two complementary conventions, not mandatory fields built into the format.

### 1. Keep the birth or family name on the Individual

For a Polish genealogy project, a field such as `maiden_name` can record a woman's `nazwisko panieńskie` — the surname she used before marriage. It belongs on the Individual because it describes the person's own name history, not one particular marriage.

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

The OGF Viewer can be configured to use that contextual value when displaying the Family and the wife reference, then fall back to the linked Individual's name when no family-specific value is present:

```yaml
family_display_field: "{wife_name || $wife.name} & {$husb.name}"
reference_display:
  - field: wife
    display: "{wife_name || $wife.name}"
```

The reference still points to the same Individual. Selecting the name opens that person's record, where the `maiden_name` and other personal details remain available. This is the key distinction: the Family stores the contextual label; the Individual remains the person.

The same pattern can be made symmetrical with a `husb_name` field, or adapted to a project's own relationship keys and naming conventions. It should not be used to assume that only women change names.

## What the OGF Viewer does with all those names

The data should not have to follow one rigid set of field names. A project may use `birth_name`, `maiden_name`, `adopted_name`, `nickname`, `aka`, `professional_name`, or its own keys and labels. It may also keep the name exactly as it appears in a source, including prefixes, suffixes, multiple surnames or a culturally specific order. The important thing is to preserve the values and explain their meaning in the project dictionary.

The OGF Viewer can display those recorded fields on the Individual card, whatever field names your project chooses, as long as the fields are part of the record and described in the dictionary. Metadata decides which value is used as the record title or as a link label in a particular context. The Viewer does not need to guess whether a name is a birth name, an adopted name or a nickname, and it should not rewrite one form into another. If you record the variants, the Viewer can show them; if you configure a contextual display rule, it can use the appropriate one for that Family or reference.

For example, `Jack White` can be the displayed name while `John Anthony Gillis` remains recorded as his birth name. Similarly, `William Jefferson Clinton` can be recorded alongside `William Jefferson Blythe III`, with the project identifying the later surname as an adopted or assumed name. Notice that the Clinton sample goes one step further: the change of surname is also represented as a distinct **Name Change event**, with a date, age, place and an explanatory note saying that he took the surname Clinton to match his stepfather, Roger Clinton, Sr. In other words, the record preserves both the names themselves and the life event that connects them. The name field tells us which form is recorded; the event tells us when the change happened and what the source says about it. The [Viewer sample with Jack White](https://ameros.github.io/open-genealogy-format/?sample=en-marriage-names&family=F3) demonstrates that the same contextual display rule works when a husband takes his wife's surname. The [William (Bill) Clinton example](https://ameros.github.io/open-genealogy-format/?sample=en-gedcom&individual=I1) opens his Individual record in the English GEDCOM sample, where his later surname, birth surname, nickname and the dated Name Change event can be explored together. The exact field names are a project choice; the Viewer presents the information that has been recorded and configured.

## See the records in the Viewer

The sample uses a fictional Polish family to show both levels together: `maiden_name` on Anna's Individual record, and different `wife_name` values on two Family records. [Open the Family record for Anna's first marriage in the OGF Viewer](../../index.html?sample=en-naming-traditions&family=F1), or [open Anna's Individual record](../../index.html?sample=en-naming-traditions&individual=I1). From the Family record, follow the wife reference to see that it still leads to the same person.

## Preserve the evidence, not an assumption

Names are evidence, not just labels for a family tree. Keep the form found in a source, record its context, and avoid silently deriving one name from another. A clear data model should let a person have several name forms without multiplying the person, and let a family record describe the name used in that particular relationship without rewriting the individual's history.

That is the approach OGF makes possible: preserve personal name history on the person, preserve relationship-specific naming on the relationship, and let the Viewer present each in the right context.

## Further reading

- [GEDCOM 5.5.1 specification — personal names and name types](https://edge.fscdn.org/assets/img/documents/ged551-86e5da89bae6ec7ba6f10e6794275d7e.pdf) — including name pieces such as `NPFX`, `GIVN`, `NICK`, `SPFX`, `SURN`, `NSFX`, and the `TYPE` values.
- [FamilySearch GEDCOM specifications](https://gedcom.io/specs/) — current and previous versions of GEDCOM.
- [OGF name display guide](../../specs/NAME-DISPLAY.md) — how Individual and Family names are selected for display.
- [OGF specification](../../specs/SPECIFICATION.md) — the format's metadata and record model.

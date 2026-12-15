---
title: One Person, Many Names: A Genealogy Data Problem
description: Birth names, aliases, adopted names, cultural naming traditions and software-specific fields make personal names surprisingly difficult to represent and exchange.
slug: names-and-identity
category: Names and identity
date: 2026-12-15
status: published
image: assets/journal/names-and-identity/cover.webp
social_image: https://ameros.github.io/open-genealogy-format/assets/journal/names-and-identity/social.jpg
image_alt: An open genealogy notebook tracing birth, nickname, married and adopted names beside family photographs and a tablet showing a family tree, in warm green and dusty-rose tones.
---

A name can tell us where a person came from, how they were known in a community, what appears in an official record, or how they chose to identify themselves. Sometimes those are all the same name. Often they are not.

A person may have a birth name, a nickname, a professional name, an adopted name, a name used after immigration, or several forms written in different languages. Some cultures put family names first; others use patronymics, matronymics, clan names or several surnames. Prefixes and suffixes can be part of a name, too. Even the idea of a single, stable “full name” does not fit every life or every source.

For genealogists, these are not just display preferences. Each form can carry evidence about a person's family, identity, language, relationships and the period in which a record was created. The challenge is to preserve those meanings without forcing them all into one definition of a name.

## GEDCOM's growing vocabulary for names

GEDCOM has made several attempts to describe personal names in more detail. The familiar `NAME` value follows the customary spoken order, with the surname traditionally enclosed in slashes:

```gedcom
1 NAME William Jefferson /Clinton/
2 GIVN William Jefferson
2 SURN Clinton
```

GEDCOM 5.5 added more ways to describe name parts, including nickname and surname-prefix fields. GEDCOM 5.5.1 provides optional pieces such as `NPFX` (prefix), `GIVN` (given names), `NICK` (nickname), `SPFX` (surname prefix), `SURN` (surname) and `NSFX` (suffix). It also allows multiple `NAME` structures for one person, with a `TYPE` to distinguish variations such as `birth`, `maiden`, `married`, `immigrant` or `aka`.

The specification itself recognises the limits of this structure. Naming conventions are dynamic, and it is difficult to define name pieces that work for every culture. The extra pieces are optional, and the specification warns that many systems will not process them. A file can therefore contain more detail than the receiving application understands or displays.

## When genealogy software adds its own vocabulary

Applications have also introduced their own GEDCOM extensions to represent details that their users can enter in the program. These tags often begin with an underscore, marking them as non-standard extensions. Other applications may ignore them or interpret them differently.

One documented example comes from **MyHeritage Family Tree Builder**. Its GEDCOM export can store a married surname in a `_MARNM` subtag under `NAME`. The same dialect can use tags such as `_AKA`, `_RNAME` and `_FORMERNAME` for other name forms. The married-name field is useful inside that software's model, but it is not the same thing as a universally understood GEDCOM field. A receiving program needs to know what the tag means if it is to preserve and present the information correctly.

This is not a criticism of one application. It is what happens when real family histories ask for more detail than a shared format and a common vocabulary can conveniently express. Software vendors make choices that work for their users; those choices become another layer that importers and exporters have to understand.

For a closer look, see the [ged4py notes on MyHeritage's GEDCOM dialect](https://ged4py.readthedocs.io/en/latest/techinfo.html) and this [catalogue of user-defined GEDCOM tags](https://www.legacyfamilytree.se/WEB_US/user_defined_gedcom_tags.htm).

## The data model should leave room for the researcher

OGF does not prescribe a fixed catalogue of name fields or require every project to use the same interpretation. A project can introduce the fields that make sense for its sources and research: `birth_name`, `maiden_name`, `adopted_name`, `nickname`, `professional_name`, `name_in_source`, or something more specific to a language, community or family.

Those are examples, not OGF-defined fields. Researchers can choose their own keys, describe them in the dictionary and decide how they want to display them. One project may distinguish a name given at birth from one adopted later; another may preserve a source's exact form, including its original spelling and order. The format does not need to decide in advance which of those approaches is correct.

That freedom matters because the examples are not all variations of the same story.

## Different lives, different name histories

Consider a woman recorded as Anna Nowak at birth, Anna Kowalska in one marriage and Anna Zielińska in another. A project might keep all three forms on her Individual record, or record the name used in each marriage on the corresponding Family record as well. The important point is that the researcher can choose a representation that preserves the evidence and makes the context clear. The [naming-traditions sample](../../index.html?sample=en-naming-traditions&individual=I1) shows one possible arrangement.

A name can also change through adoption or a step-parent, without any marriage being involved. The English GEDCOM sample records William Jefferson Blythe III, known as William (Bill) Clinton, with an adopted-name label and a dated Name Change event explaining that he took his stepfather's surname. [Open Bill Clinton's Individual record in the sample](../../index.html?sample=en-gedcom&individual=I1) to see the name fields and event together.

And a change of surname is not limited to women. John Anthony Gillis is known professionally as Jack White and took the surname of his wife, Meg White, during their marriage. The [marriage-name sample](../../index.html?sample=en-marriage-names&family=F3) shows that example alongside Jacqueline Kennedy Onassis, whose name is presented differently in the records of her two marriages.

These examples do not suggest one correct way to structure every name history. They show why it helps to keep the data model open: the researcher can describe the particular story rather than squeeze it into a field whose meaning does not quite fit.

## Names are part of the evidence

A name in a census, a birth register, a newspaper or a family story may serve a different purpose. Keep the form that the source gives, preserve the context that explains it, and avoid silently turning one version into another. A nickname is not automatically an alias; an adopted surname is not a married surname; a name used in a profession may not be the name found on a birth record.

The more varied the sources become, the more important it is to let researchers explain what their fields mean. A shared format can provide structure, but it should not have to dictate every possible meaning of a person's name.

## Further reading

- [GEDCOM 5.5.1 specification — personal names](https://edge.fscdn.org/assets/img/documents/ged551-86e5da89bae6ec7ba6f10e6794275d7e.pdf) — name pieces, multiple name structures and name types.
- [FamilySearch GEDCOM specifications](https://gedcom.io/specs/) — current and previous versions of GEDCOM.
- [ged4py technical notes](https://ged4py.readthedocs.io/en/latest/techinfo.html) — examples of software-specific GEDCOM dialects, including MyHeritage.
- [User-defined GEDCOM tags](https://www.legacyfamilytree.se/WEB_US/user_defined_gedcom_tags.htm) — examples of extensions used by genealogy programs.
- [OGF specification](../../specs/SPECIFICATION.md) — the format's open record and field model.

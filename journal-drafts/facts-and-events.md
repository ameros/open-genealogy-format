---
title: Facts, Events, and the Shape of a Timeline
description: GEDCOM distinguishes events from attributes, but a person's life rarely fits neatly into that division.
slug: facts-and-events
category: Genealogy and data
date: 2026-12-15
status: draft
image: assets/journal/facts-and-events/cover.webp
image_alt: A genealogy record with dated details arranged into a person's timeline.
---

When you look at a person's life as a timeline, some entries seem obvious: birth, marriage, death. Others are less clear. A change of occupation, a move to another town, a period of residence, or an education can all be important moments in someone's story. Are these events, facts, or something in between?

I ran into this distinction while looking at how genealogy data is stored. The terminology in GEDCOM makes it seem as though every piece of information should belong to one category or the other. The more I considered real records, the less certain that division became.

## GEDCOM separates events from attributes

GEDCOM 5.5.1 has separate structures for individual events and individual attributes. An event describes something that happened: birth, christening, death, burial, graduation, retirement, and other occurrences. An attribute describes something about a person, such as occupation, education, physical description or residence. The distinction even appears in the tag names: GEDCOM 5.5.1 added a generic `FACT` tag to the attribute structure; earlier versions had used the generic `EVEN` tag for this purpose. The standard was making a deliberate distinction between a general event and a general fact or characteristic.

The difference is mainly about how the information behaves over time. An event is generally understood as something that happened at a particular point. An attribute can describe a state or circumstance that lasted for a while. A person may have become a farmer on one date, for example, but being a farmer could describe many years of their life.

GEDCOM gives both structures room for dates and places. That is where the distinction starts to feel less clear. A residence can have a date and a place just like an event. An occupation can have a period attached to it. And an event such as an apprenticeship can also describe a stretch of someone's life, depending on what the source actually says.

## The date notation carries part of the meaning

In GEDCOM, the `DATE` tag appears beneath both event and attribute structures. The tag itself does not decide whether the information is an event or an attribute; its parent structure and the date expression both matter.

For an event, a date normally places the occurrence at a point in time:

```gedcom
1 BIRT
  2 DATE 14 MAR 1901
```

GEDCOM distinguishes a date range from a period. `BET 1900 AND 1905` means that an event happened on an unknown date somewhere within that range. `FROM 1920 TO 1940`, on the other hand, describes a period extending across those years. That second form is more natural for an attribute such as an occupation or residence:

```gedcom
1 OCCU Farmer
  2 DATE FROM 1920 TO 1940
```

This is more than a choice of how to write a date. The notation tells the receiving application whether to place an occurrence somewhere within a range or to understand a span of time. The same years can therefore carry different meanings depending on the expression used.

The distinction is useful when the source supports it. But the information recorded by a genealogist does not always arrive with such a neat interpretation. A note might say that someone lived in a village in 1905, without telling us when that residence began or ended. A document might record an occupation on one date, even though the occupation itself lasted much longer.

## Almost anything in a person's life can be an event

In ordinary language, an event is simply something that happens. A person moves, starts work, changes their name, joins an organisation, leaves a country, attends school or lives somewhere new. Each can be treated as an event in a life story.

That made me question why birth, death and burial are usually given special treatment. They are common, life-defining milestones, so GEDCOM gives them standard tags that applications can recognise without any project-specific configuration. They also make useful anchors for a person's life span. But that does not mean every other dated detail is fundamentally different. A baptism, a residence, a job or a journey can be just as relevant to understanding a life.

I briefly considered whether the application should become event-driven: store everything as an event, give each occurrence a type, and build the rest of the interface around that model. It sounded consistent, but it would make the application impose a new structure on information that researchers may already have organised in useful ways.

I eventually dropped that idea. The timeline did not need the application to settle the definition of every fact. It needed to know where the dates were and which other fields belonged with them.

## A timeline needs date fields and their context

For a person's timeline, the useful instruction is much simpler: identify the fields that contain dates, then collect the related information around each date.

That works with a flat group of fields:

```yaml
employment_date: "1920"
employment_place: London
employment_role: Clerk
```

It also works with a structured group:

```yaml
bapt:
  date: "28 MAR 1870"
  plac: St Mary's, London
  officiant: Reverend Thomas Green
```

And it works with a list of repeated groups, where every occurrence keeps its own details:

```yaml
resi:
  - date: "1885"
    plac: London
    addr: 12 High Street
  - date: "1905"
    plac: Manchester
    addr: 8 Market Street
```

In the last example, the two residences are separate occurrences. Each date stays connected to the place and address recorded alongside it. The timeline can show both without turning them into a new set of artificial event records.

## Configuring the timeline in OGF

This is the approach I used in Open Genealogy Format (OGF) and the Open Genealogy Viewer. The data can use the field names and grouping that make sense to the researcher. The metadata tells the Viewer which date fields to interpret for the timeline.

The configuration lives under the `tree` section of the `@meta@` document. Birth, death and burial can be mapped explicitly, while `additional_dates` identifies other date-bearing fields:

```yaml
tree:
  individual:
    birth:
      date: birth_date
      place: birth_place
      event_label: Birth
    death:
      date: death_date
      place: death_place
      event_label: Death
    burial:
      date: burial_date
      place: burial_place
      event_label: Burial
    additional_dates:
      - date: employment_date
        event_label: Employment
      - date: bapt.date
        event_label: Baptism
      - date: resi.date
        event_label: Residence
      - date: even.date
        event_field: even.type
  family:
    marriage:
      date: marr_date
      place: marr_plac
      event_label: Marriage
    divorce:
      date: div_date
      event_label: Divorce
```

A date path can point to a simple field or to a nested field. When it points inside a repeated list, the Viewer finds each occurrence and keeps its sibling details together. An `event_label` gives the entry a display label; `event_field` lets the label come from the data itself, as it does when different entries in a repeated list have different types.

The same idea applies to family records. The metadata can identify the fields used for marriage and divorce dates, and the Viewer can include those dates in the timeline of the relevant person.

The configuration does not rename fields or change their values. It only tells the Viewer what to look at when it builds the timeline. If a researcher calls a group a fact, an event, a residence or something else, that choice does not have to determine how the timeline works. What matters is that the date field is identified and the related information remains grouped with it.

## Try the examples

The [Person Timeline sample](../../index.html?sample=en-person-timeline&individual=I-T1) shows several kinds of dated information together: birth and death fields, a baptism group, repeated residences, general events and family dates. Its [YAML source](../../samples/sample-en-person-timeline.ogf.yaml) shows the corresponding metadata configuration. The [Repeated Events sample](../../index.html?sample=en-repeated-events&individual=I-1) focuses on keeping each repeated occurrence and its own details separate; its [YAML source](../../samples/sample-en-repeated-events.ogf.yaml) makes the grouping visible.

For the underlying rules, see the [GEDCOM 5.5.1 specification](https://edge.fscdn.org/assets/img/documents/ged551-86e5da89bae6ec7ba6f10e6794275d7e.pdf), especially the [change introducing the generic FACT tag](https://edge.fscdn.org/assets/img/documents/ged551-86e5da89bae6ec7ba6f10e6794275d7e.pdf#page=6), its [event and attribute structures](https://edge.fscdn.org/assets/img/documents/ged551-86e5da89bae6ec7ba6f10e6794275d7e.pdf#page=35), and its [date definitions](https://edge.fscdn.org/assets/img/documents/ged551-86e5da89bae6ec7ba6f10e6794275d7e.pdf#page=47). The [OGF specification](../../specs/SPECIFICATION.md) describes the open field model, and the [OGF Learning Guide](../../learn/) explains how metadata and the field dictionary work.


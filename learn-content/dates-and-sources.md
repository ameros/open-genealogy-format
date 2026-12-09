---
title: Dates and sources
description: Record dates as you found them, show uncertainty honestly, and connect facts to sources.
slug: dates-and-sources
---

# Dates and sources

Family-history dates are not always exact. You may know the year but not the day, or a record may say that something happened *about* a certain time. Keep that uncertainty visible. Do not make a date more exact than the evidence allows.

## Write the date you have

```yaml
birth_date: "25 NOV 1876"
marriage_date: "BET 1900 AND 1905"
death_date: "ABT 1942"
```

OGF keeps the date expression in the record. The viewer can make common GEDCOM and EDTF expressions easier to read, but the displayed wording does not replace the stored value.

Examples include `ABT` (about), `BEF` (before), `AFT` (after), `BET ... AND ...` (between), `CAL` (calculated) and `EST` (estimated). `CAL` has no exact EDTF equivalent, so keep the original `CAL` expression rather than changing it to an approximate date.

## Keep sources as records

Create a separate Source document for a book, certificate, register or website:

```yaml
---
id: "@S1@"
type: Source
title: Parish register
publisher: St Mary's Parish
note: Baptisms for 1870–1880
```

Then refer to it from the person or fact:

```yaml
---
id: "@I1@"
type: Individual
name: Alex Smith
birth_date: "25 NOV 1876"
birth_source: "@S1@"
```

The reference is the source's identifier. The dictionary can give `birth_source` a clear label such as “Birth source”.

To explore which people and families cite a source in the OGF Viewer, see [Using the OGF Viewer](https://github.com/ameros/open-genealogy-format/blob/main/VIEWER-GUIDE.md#source-network).

## Record what the source says

Keep a distinction between what a document says and what you believe happened. If the record gives an approximate year, keep it approximate. If two sources disagree, preserve both pieces of evidence and explain the difference in notes rather than silently choosing one.

For more examples, open the [GEDCOM-derived sample](../../samples/sample-en-from-gedcom.ogf.yaml). It contains imported date expressions preserved in the OGF data. For guidance on using configured date fields and dated groups in the Person Timeline, see [Tree View and Person Timeline](../tree-view-and-timeline/).


For recording the geographic position of a place, see [Places and map coordinates](../places-and-coordinates/).

## See it in practice

- Open the [GEDCOM-derived example in the OGF Viewer](../../index.html?sample=en-gedcom&individual=I1604) to inspect imported date expressions and the preserved source fields, or [inspect its YAML](../../samples/sample-en-from-gedcom.ogf.yaml).
- Open the [Source Network example in the OGF Viewer](../../index.html?sample=en-source-network&source=S1&view=source-network) to see a source cited by multiple people and a family, a separate event citation, and the Submitter-to-Individual link, or [inspect its YAML](../../samples/sample-en-source-network.ogf.yaml).

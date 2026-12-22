---
title: Dates and sources
description: Keep date uncertainty visible and connect your research to its sources.
slug: dates-and-sources
---

# Dates and sources

Genealogy dates are not always exact. A source may give only a year, say that an event happened *about* a certain time, or place it between two dates. Keep that uncertainty. Do not make a date more exact than the evidence allows.

## Keep the date as you found it

```yaml
birth_date: "25 NOV 1876"
marriage_date: "BET 1900 AND 1905"
death_date: "ABT 1942"
```

OGF keeps the date expression in your record. The Viewer can display common GEDCOM and EDTF date expressions in familiar wording without replacing the stored value.

Examples include `ABT` (about), `BEF` (before), `AFT` (after) and `BET ... AND ...` (between). If you import a GEDCOM date, its original expression remains the canonical value.

## Give each source its own record

A source can be a certificate, parish register, census page, book or website. Describe it once, then refer to it from the records or events it supports.

```yaml
---
id: "@S1@"
type: Source
title: Parish register

---
id: "@I1@"
type: Individual
name: Alex Smith
birth_date: "25 NOV 1876"
birth_source: "@S1@"
```

The source reference connects Alex's birth information to the register. The dictionary can give `birth_source` a clear label.

## Keep evidence clear

A source tells you what a document says; it does not automatically prove every conclusion. If sources disagree, keep the evidence and explain the difference in a note instead of silently choosing one version.

## Explore examples

- Open the [Kennedy family GEDCOM-style sample in the Viewer](../../index.html?sample=en-gedcom&individual=I1604) to inspect preserved GEDCOM-style date values and source references, or [read its YAML](../../samples/sample-en-from-gedcom.ogf.yaml).
- Open the [Source Network in the Viewer](../../index.html?sample=en-source-network&source=S1&view=source-network) to see sources linked to people, a family and an event, or [read its YAML](../../samples/sample-en-source-network.ogf.yaml).

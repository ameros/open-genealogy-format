---
title: Learn from the samples
description: Open complete OGF YAML examples and see how real records are written.
slug: samples
---

# Learn from the samples

The sample files are more than demonstrations. They are complete examples you can open, read, copy and adapt. They are also checked during OGF development so that changes do not quietly break important structures.

## Open a sample in the viewer

Open the [OGF viewer](../../index.html), choose a sample from **Project / samples…**, then select **Open current sample YAML** to inspect the source file, or use the **YAML** menu to edit or download the current project. This opens the exact YAML file used by the viewer.

## Browse the sample files directly

- [English sample YAML](../../samples/sample-en.ogf.yaml) — a larger example with people, families, sources and image references. To explore the same underlying records in the Viewer, [open the GEDCOM-derived English example](../../index.html?sample=en-gedcom).
- [GEDCOM-derived sample YAML](../../samples/sample-en-from-gedcom.ogf.yaml) — shows how imported GEDCOM values and date expressions are kept. [Open it in the Viewer](../../index.html?sample=en-gedcom).
- [Polish sample YAML](../../samples/sample-pl.ogf.yaml) — a compact example with Polish field names, three individuals, one family and one source record; its metadata demonstrates localized birth, marriage and child-birth timeline labels. [Open its Family Tree in the Viewer](../../index.html?sample=pl&family=F1&view=tree).
- [Custom keys sample YAML](../../samples/sample-en-custom-keys.ogf.yaml) — a separate, compact Morgan family dataset showing custom field names, a matching dictionary, display settings and relationship mappings. [Open it in the Viewer](../../index.html?sample=en-custom&individual=I1).
- [Repeated events sample YAML](../../samples/sample-en-repeated-events.ogf.yaml) — shows how several structured occurrences keep their own details together and how repeated residence and event dates can be included in a Person Timeline. [Open Alex Example's Person Timeline](../../index.html?sample=en-repeated&individual=I-1&view=timeline).
- [Person Timeline sample YAML](../../samples/sample-en-person-timeline.ogf.yaml) — a focused example of configured birth, death, marriage and related-person events. [Open its Person Timeline](../../index.html?sample=en-timeline&individual=I-T1&view=timeline).
- [Source Network sample YAML](../../samples/sample-en-source-network.ogf.yaml) — shows one source cited by a family and two individuals, plus a second source cited by a separate event within that same family. It also includes a Submitter record with an `@...@` link to an Individual. [Open the Source Network](../../index.html?sample=en-source-network&source=S1&view=source-network).

The English sample and the GEDCOM-derived sample currently contain the same underlying individual, family and source records. The difference is in their metadata and dictionary presentation: the GEDCOM-derived version keeps GEDCOM-style field keys and simple tag-derived labels, while the English sample demonstrates more descriptive labels. The GEDCOM-derived sample has not had its people or family records removed.

## Try this

1. Open one sample YAML file.
2. Save a copy under a different name.
3. Change a person's name or add a note.
4. Open the copy in the viewer.
5. Keep the original sample unchanged so you can compare your work.

When a sample demonstrates a structure you want to use, copy the smallest relevant part and adjust it to match your own evidence. Do not copy fictional sample facts into your family history.

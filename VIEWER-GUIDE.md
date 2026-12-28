# OGF Viewer Guide

A short guide to working with genealogy projects in the OGF viewer.

## Open a project or try a sample

Use **Project / samples…** to start a new empty project or load an example. The samples include English and Polish field names, custom keys, and an example imported from GEDCOM.

You can also link directly to a sample, a record and a Viewer workspace. Use `sample` to load a built-in sample, one of `individual`, `family` or `source` to select a record, and `view` to open a visualization. Record IDs work with or without surrounding `@` characters.

For example, `?sample=en-timeline&individual=I-T1&view=timeline` opens a Person Timeline; `?sample=en-source-network&source=S1&view=source-network` opens Source Network around a Source; and `?sample=en-gedcom&individual=I1604&view=map` opens the selected person's map link when valid coordinates are available. Use `view=tree` with an Individual or Family record to open Family Tree.

Supported view values are `tree`, `timeline`, `source-network` and `map`. The requested workspace opens only after the sample loads and the record is verified. Missing or incompatible records/views produce a status message. Existing `sample` + `individual` links continue to work unchanged.

## Choose a colour theme

Open **Project configuration** and use the **Colour theme** selector to choose Greens-n-Roses, Arboreal or Meadow. Meadow uses a bright, near-white interface with lively blue, coral and yellow Family Tree colours. The viewer follows your browser or operating-system light/dark preference automatically; there is no separate appearance switch. Your selected colour theme is saved in this browser.

## Work with records

The viewer displays the records in your project. Select a record to inspect its details and follow links to related records. Keep each person, family and source as a separate record, and use references to connect them.

When you add a record, the Viewer tries to continue the identifier pattern already
used by records of that type, counting from the highest existing number rather
than the number of records. This works with identifiers imported from GEDCOM
and with recognizable conventions in YAML projects. If the existing pattern
cannot be identified reliably, new records use GEDCOM-inspired prefixes such
as `@I1@` for Individuals and `@F1@` for Families. Existing IDs and references
are never rewritten.

## Understand field names

The dictionary supplies readable labels and organizes fields for display. A field key is still the data identifier: changing its label does not rename the stored key. Custom keys are allowed; add them to the dictionary when you want to give them a clear label or organize them for display.

## Show a caption under a record portrait

Configure `@meta@.image_field` to select the portrait field. If a record also
has a caption or photo credit, set `@meta@.image_caption` to the name of that
record field (for example, `obje_titl`). Its value appears in italic beneath
the portrait on the details card. This caption setting does not change the
stored record value and is not shown in tree nodes.

## Choose which names appear

An Individual can store more than one name variant. The viewer uses the name-display settings in `@meta@` to choose the title shown for a person and in references. Changing the display setting does not rewrite the recorded names. See [Name display](specs/NAME-DISPLAY.md) for examples, including a sample with two marriages where one uses a family-specific name and the other falls back to the linked Individual name.

## Explore the family tree

Open the tree view from the viewer. Select a node to focus on that record; use the ancestor, descendant and other-generation controls to change how much of the family is shown. Use zoom and pan to move around the graph. The tree displays relationships already present in Family records; it does not invent missing relationships. See [Tree view](specs/TREE-VIEW.md) for configuration details.

## Explore source connections

Select a Source record and open the existing tree action to view its **Source Network**. The graph connects that source to the Individuals and Families that cite it. Select a connected person or family to re-root the graph around that record and explore its other source connections. When available, the connection details show the event or repeated group in which the source is cited. The Source Network is read-only: it displays existing references and does not add, change or infer genealogy data.

## Explore a person's timeline

Open an Individual card and choose **Show timeline**. The separate SVG timeline
collects that person's configured dates, marriages and divorces from linked
Family records, children's births and deaths of spouses and children linked through those families. A spouse's birth stays on that spouse's own timeline. A child's death is shown only when it falls within the selected parent's known lifetime (inclusive); an unknown parent birth or death boundary is treated as open. Related people are shown once even if they appear in multiple linked families. Additional
date fields can be configured under `@meta@.tree.individual.additional_dates`; use `event_label` for a fixed label or `event_field` to take the label from the same event occurrence.
use dotted paths such as `resi.date` for repeated nested groups. Each occurrence
keeps its own details, using the dictionary labels.

Drag to pan and use the mouse wheel or zoom buttons. The timeline fits the
available view when opened; use the reset-view icon to fit it again after zooming
or panning. Select an event to see its details and open a related person.
The timeline is a read-only view assembled from existing records; it does not
create or modify genealogical facts. See [Person Timeline configuration](specs/TREE-VIEW.md#person-timeline)
and try the [Person Timeline sample](samples/sample-en-person-timeline.ogf.yaml).

## Save and export

Use **Ancestry report PDF** in the Export menu while an Individual record is selected to create a landscape A4 report. It starts with that person, follows configured Family records through each known ancestor generation, and includes only the proband's siblings. Every later generation contains direct ancestors only; siblings of ancestors are excluded. The final section reproduces the relevant Family records as text; it does not draw a family diagram. Use the browser print dialog to print or choose **Save as PDF**. The report embeds available portraits before opening the print view, including images selected from a local media folder. Every person card reserves the same portrait column even when no image is available, so the text begins at a consistent horizontal position. When a portrait caption is shown beneath the image, that caption field is not repeated in the data details. Report interface text, including generation headings, follows the selected Viewer language. The proband's spouses are included as related-person cards. Parent, spouse and child navigation follows the GEDCOM/OGF relationship model: links from person cards target the relevant Family record card, never a direct Individual-to-Individual shortcut. Family cards are the navigation destinations for those relationships. Field values use the same configured choice labels as Viewer card details (including configured gender labels), field labels are left-aligned, and record identifiers are omitted from the visible report. A sibling count states how many siblings are shown out of the known total. Each print page groups one or two complete record cards; a card moves to the next page rather than being split when it can fit whole.


Use **Export GEDCOM 5.5.1** in the Export menu to create a GEDCOM file. Standard mappings are applied where available; for other fields, review the mapping step and choose a GEDCOM tag path, a labelled NOTE fallback, or exclusion. NOTE fallback keeps the OGF key and value readable but does not recreate nested OGF structures as editable GEDCOM fields. Record identifiers must already use GEDCOM @xref@ form; the exporter does not rewrite IDs or references. The OGF project remains unchanged.

Use the **YAML** toolbar menu to **Edit YAML** in the viewer, **Open YAML file…**
to load a YAML file from your computer, or **Download YAML** for the complete
current project. Use **Export tree** for PDF output; SVG remains
available under Advanced export formats.

The tree can also be exported as SVG or prepared for PDF printing:

- **SVG** exports the currently rendered tree as vector artwork without photographs. It is available under **Advanced export formats**.
- **PDF** opens a print layout. Use the browser's **Print → Save as PDF** option. The print layout supports A4 to A0, portrait or landscape, and two scaling modes:
  - **Fit to one page** shrinks the complete tree to one sheet.
  - **Actual size** keeps the tree's native scale and tiles it across multiple pages when needed.

For a clean PDF, select the same paper size and orientation in the browser print dialog and turn off its headers and footers. Check the resulting PDF before sending it to a print shop, especially when printing a large tree with photographs.

## Learn to write genealogy data

For a friendly, step-by-step introduction, visit [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/). It explains how to write people and family records, use dates and sources, add photographs, and learn from complete YAML samples.

The toolbar's **Open current sample YAML** button opens the actual file behind the selected sample. The separate **YAML** menu edits or downloads the current in-memory project. You can also browse the [English sample](samples/sample-en.ogf.yaml), [GEDCOM-derived sample](samples/sample-en-from-gedcom.ogf.yaml), [Polish sample](samples/sample-pl.ogf.yaml), [repeated-groups sample](samples/sample-en-repeated-events.ogf.yaml), [Person Timeline sample](samples/sample-en-person-timeline.ogf.yaml), and [marriage name history sample](samples/sample-en-marriage-name-history.ogf.yaml), and [naming traditions sample](samples/sample-en-naming-traditions.ogf.yaml) directly. This sample also demonstrates a husband taking his wife's surname (Jack White), alongside Jacqueline Kennedy Onassis using different contextual names in two marriages.

## Technical documentation

- [OGF specification](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — the rules of the data format.
- [GEDCOM import guide](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — how imported GEDCOM information is preserved, including repeated structures.
- [Tree view](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — tree configuration and behaviour.
- [Name display](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — name variants and display settings.



## Sharing a person

Use the share icon in an Individual card to copy a link to that person. When the record belongs to a built-in sample, the link opens the sample and selects the person automatically.

For your own project, the link contains the person's record ID. Send the OGF YAML file as well; the recipient can open the link, load that YAML file, and the Viewer will select the person named in the link. The YAML data is not uploaded or included in the link.

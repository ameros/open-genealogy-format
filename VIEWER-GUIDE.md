# OGF Viewer Guide

A short guide to working with genealogy projects in the OGF viewer.

## Open a project or try a sample

Use **Project / samples…** to start a new empty project or load an example. The samples include English and Polish field names, custom keys, and an example imported from GEDCOM.

## Work with records

The viewer displays the records in your project. Select a record to inspect its details and follow links to related records. Keep each person, family and source as a separate record, and use references to connect them.

## Understand field names

The dictionary supplies readable labels and organizes fields for display. A field key is still the data identifier: changing its label does not rename the stored key. Custom keys are allowed; add them to the dictionary when you want to give them a clear label or organize them for display.

## Show a caption under a record portrait

Configure `@meta@.image_field` to select the portrait field. If a record also
has a caption or photo credit, set `@meta@.image_caption` to the name of that
record field (for example, `obje_titl`). Its value appears in italic beneath
the portrait on the details card. This caption setting does not change the
stored record value and is not shown in tree nodes.

## Choose which names appear

An Individual can store more than one name variant. The viewer uses the name-display settings in `@meta@` to choose the title shown for a person and in references. Changing the display setting does not rewrite the recorded names. See [Name display](specs/NAME-DISPLAY.md) for examples.

## Explore the family tree

Open the tree view from the viewer. Select a node to focus on that record; use the ancestor, descendant and other-generation controls to change how much of the family is shown. Use zoom and pan to move around the graph. The tree displays relationships already present in Family records; it does not invent missing relationships. See [Tree view](specs/TREE-VIEW.md) for configuration details.

## Save and export

Choose **Save / Export** to save the complete project as OGF YAML. The same action is available from the tree toolbar while the tree is open.

The tree can also be exported as SVG or prepared for PDF printing:

- **SVG** exports the currently rendered tree as vector artwork without photographs. It is available under **Advanced export formats**.
- **PDF** opens a print layout. Use the browser's **Print → Save as PDF** option. The print layout supports A4 to A0, portrait or landscape, and two scaling modes:
  - **Fit to one page** shrinks the complete tree to one sheet.
  - **Actual size** keeps the tree's native scale and tiles it across multiple pages when needed.

For a clean PDF, select the same paper size and orientation in the browser print dialog and turn off its headers and footers. Check the resulting PDF before sending it to a print shop, especially when printing a large tree with photographs.

## Learn to write genealogy data

For a friendly, step-by-step introduction, visit [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/). It explains how to write people and family records, use dates and sources, add photographs, and learn from complete YAML samples.

The toolbar's **Open current sample YAML** button opens the actual file behind the selected sample. You can also browse the [English sample](samples/sample-en.ogf.yaml), [GEDCOM-derived sample](samples/sample-en-from-gedcom.ogf.yaml), [Polish sample](samples/sample-pl.ogf.yaml), and [repeated-groups sample](samples/sample-en-repeated-events.ogf.yaml) directly.

## Technical documentation

- [OGF specification](https://github.com/ameros/open-genealogy-format/blob/main/specs/SPECIFICATION.md) — the rules of the data format.
- [GEDCOM import guide](https://github.com/ameros/open-genealogy-format/blob/main/specs/GEDCOM-IMPORT.md) — how imported GEDCOM information is preserved, including repeated structures.
- [Tree view](https://github.com/ameros/open-genealogy-format/blob/main/specs/TREE-VIEW.md) — tree configuration and behaviour.
- [Name display](https://github.com/ameros/open-genealogy-format/blob/main/specs/NAME-DISPLAY.md) — name variants and display settings.

# OGF Viewer Guide

This guide explains how to use the OGF Viewer. It is an application manual, not a second introduction to the OGF format. For learning how to create and organise genealogy data, follow [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/).

## Open a project or sample

Use **Project / samples…** to start an empty project or load an example. To open a file from your computer, use **Open YAML file**. The sample chooser lets you inspect examples in the viewer; **Open current sample YAML** opens the original file behind the selected sample.

For an introduction to the structure of an OGF file, see [Your first OGF file](learn/first-steps/) and [Learn from the samples](learn/samples/).

## Find and inspect records

Select a record to open its details. Follow linked references to move between related people, families and sources. The record directory also provides a copy action beside each record ID; it copies the complete reference, including its `@` delimiters.

When editing a configured Family relationship field, the viewer offers suggestions from existing Individual records. You can still enter a reference manually. Learn how to structure these records in [People and families](learn/people-and-families/).

## Edit and inspect records

Use the **YAML** toolbar menu to choose **Edit YAML** and edit the current project in the viewer. Choose **Download YAML** to save the complete current project, including its records, dictionary and metadata. **Open current sample YAML** is different: it opens the original sample file for inspection rather than the current in-memory project.

For guidance on field names, labels and settings, see [The field dictionary](learn/dictionary/) and [Project settings](learn/metadata/).

## Explore the visual views

### Family Tree

Open the Tree View from the viewer. Select a node to focus on that record; use the ancestor, descendant and other-generation controls to change how much of the family is shown. Use zoom and pan to move around the graph. The tree displays relationships already present in Family records; it does not invent missing relationships. Configuration is explained in [Tree View and Person Timeline](learn/tree-view-and-timeline/).

### Person Timeline

Open an Individual card and choose **Show timeline**. Select an event to inspect its details and open a related person. Drag to pan and use the mouse wheel or zoom buttons. The timeline fits the available view when opened; use the reset-view icon to fit it again after zooming or panning. It is a read-only view assembled from existing records.

The fields and events included in a timeline are controlled by project settings. See [Tree View and Person Timeline](learn/tree-view-and-timeline/) for configuration examples and the [Tree View specification](specs/TREE-VIEW.md) for the full rules.

### Source Network

Select a Source record and open the existing tree action to view its **Source Network**. The graph shows the Individuals and Families that cite that source. Select a connected person or family to re-root the graph around that record and explore its other source connections. When available, connection details show the event or repeated group in which the source is cited. The Source Network is read-only; it displays references already in your data.

For help recording and connecting sources, see [Dates and sources](learn/dates-and-sources/).

## Choose a colour theme

Open **Project configuration** and use the **Colour theme** selector to choose Greens-n-Roses, Arboreal or Meadow. The viewer follows your browser or operating-system light/dark preference automatically; there is no separate appearance switch. Your selected colour theme is saved in this browser.

## Export and print a family tree

Use **Export tree** to open the PDF print workflow. **SVG** remains available under **Advanced export formats**. SVG exports the currently rendered tree as vector artwork without photographs. PDF opens a print layout containing the rendered tree and its photographs.

The print layout supports A4 to A0, portrait or landscape, and two scaling modes:

- **Fit to one page** scales the complete tree to a single sheet.
- **Actual size** keeps the tree's native scale and tiles it across multiple pages when needed.

Choose **Print → Save as PDF** in the browser. For reliable dimensions, use the same paper size and orientation in the print dialog and turn off its headers and footers. Check the resulting PDF before sending it to a print shop, especially when printing a large tree with photographs.

## Learn more

- [OGF Learn](https://ameros.github.io/open-genealogy-format/learn/) — the only step-by-step learning path.
- [OGF specification](specs/SPECIFICATION.md) — the authoritative rules of the data format.
- [GEDCOM import guide](specs/GEDCOM-IMPORT.md) — how imported GEDCOM information is preserved.
- [Tree View configuration](specs/TREE-VIEW.md) — detailed tree and timeline settings.
- [Name display](specs/NAME-DISPLAY.md) — choosing which name variant appears in the viewer.

## [1.18.0] - Unreleased

### Added
- Added consistent new-record identifier generation: the Viewer follows a recognizable per-type numeric-suffix convention already present in imported GEDCOM or YAML data, preserving its prefix, delimiters and zero-padding. When no reliable pattern can be inferred, it uses GEDCOM-inspired prefixes (`@I1@`, `@F1@`, `@S1@`, `@R1@`, `@U1@`). Existing identifiers and references remain unchanged.

## [1.17.0] - Unreleased

### Added
- Kept the general YAML download as a direct full-project export, and added an OGF YAML option to the Family Tree export dialog. The tree fragment follows the currently displayed records and retains metadata, dictionary definitions and linked supporting records without expanding into unrelated Individual or Family branches.

## [1.16.4] - Unreleased

### Fixed
- Fixed GEDCOM-generated dictionary entries to retain every record type in which each imported field occurs. Shared fields are now suggested for all applicable record types, including Family, Source, Repository, and Submitter, without changing imported keys or record data.

## [1.16.3] - Unreleased

### Fixed
- Fixed the complete family report merging of Individual spouse cards. Individual anchors are now used to identify and retain spouse records, keeping Family diagram links clickable and preventing an empty spouses section.
- Preserved the selected tree theme's diagram palette in ancestry and descendant PDFs by carrying the computed tree color tokens into each standalone report.
- Interleaved Individual cards by partner pair, followed immediately by the corresponding spouse card (when needed) and Family relationship diagram, in ancestry, descendant, and complete family PDFs. This keeps each couple's details and marriage diagram together before moving to the next couple. Generation, spouse, and Family headings are embedded in the first matching record card so headings stay with their content across printed pages.

## [1.16.2] - Unreleased

### Added
- Added a metadata-driven multi-reference picker for configured Family partner and child fields. It searches existing Individuals, displays selected people by their record titles, and supports removing and reordering references while preserving the ordered YAML `@id@` list.

### Fixed
- Fixed a duplicate JavaScript declaration that prevented the Viewer script from loading and disabled the top navigation menus.

## [1.16.1] - Unreleased

### Changed
- Redesigned the Field Dictionary editor around named, draggable groups and draggable fields; record types are now selected from supported options, and group numbering is maintained automatically.
- Corrected the dictionary editor layout and label/description parsing while preserving the existing YAML dictionary structure.

## [1.16.0] - Unreleased

### Added
- Added advisory record-type hints to the default dictionaries so the Add Field picker offers Family, Source, Repository and Submitter fields only for their corresponding record types, while unmarked fields remain Individual defaults.
- Added localized dictionary metadata across all supported default languages and preserved shared media fields for Individual, Family and Source records.
- Added record-type guidance editing to the Dictionary editor; these hints do not validate or restrict stored or imported data.

### Changed
- Documented optional dictionary record-type guidance in the specification and field-dictionary guide. The OGF format and metadata contract versions remain unchanged.

## [1.15.1] - Unreleased

### Added
- Added a combined proband family PDF book, bringing the selected person, direct ancestors and direct descendants together in one export.
- Added browser regression coverage for the combined book, including generation sections, navigation, valid links and PDF generation.

### Fixed
- Corrected the starter Family display template to use the `husb` relationship key, ensuring both partners appear in the Family display name.

## [1.14.0] - Unreleased

### Added
- Introduced two separate PDF genealogy reports: an ancestry report centred on a selected proband and a descendants report covering direct descendant branches.
- Added compact family relationship diagrams to both reports, with linked person nodes, portraits where available, and navigation between included records.
- Added localized report content and browser regression coverage for both PDF exports.

### Changed
- Added YAML folded (`>`) and literal (`|`) block scalar parsing for root, nested and repeated values; multiline values serialize as literal blocks.
- GEDCOM `CONC` and `CONT` now extend the preceding value directly or with a line break, respectively, instead of becoming ordinary OGF fields.
- Updated the GEDCOM import rules to document continuation handling and multiline YAML representation.
- Date phrasing now applies only to recognized date expressions; parenthetical unreadable source text and non-date prose remain unchanged.

### Fixed
- Translated the Source Network interface and dynamic connection details across all supported Viewer languages, including refresh when the Viewer language changes.
- Improved browser smoke-test handling and diagnostics for the separate descendants report export.

### Compatibility
- OGF format version remains 1, metadata contract version remains 3, and specification version remains 1.4.0. These are Viewer/export, import and localization improvements; no OGF data migration is required.

## [1.12.1] - Unreleased

### Fixed
- Hide the Individual-card sharing action on localhost, loopback addresses and file-based local previews; keep it available on the deployed site.
- Family Tree orientation control now displays the icon for the alternative layout, making the action clearer.

## [1.12.0] - Unreleased

### Added
- Introduced the OGF Journal as a separate editorial section, with Markdown sources, generated static pages, a shared Greens-n-Roses stylesheet, article cover and social images, Open Graph/Twitter metadata, BlogPosting structured data, and sitemap entries.
- Added the first Journal article, “GEDCOM: A Shared Standard, but Is It Enough?”, with links to GEDCOM references, OGF guidance and Viewer examples.

### Changed
- Restored Poppins as the primary font throughout the Viewer, SVG visualizations, Learning Guide and Journal. Added Outfit as a secondary per-glyph fallback for characters not available in Poppins; both font families are loaded with their supported Unicode subsets.
- Promoted the project version to 1.12.0 for the Journal milestone. The OGF format, metadata contract and specification versions remain unchanged. This is an untagged development build, not a published release.
- Reworked Journal article headers: the cover now appears above the title in a full-viewport-width, fixed-height window with vertical scrolling to inspect the full image. The viewport adapts for mobile screens.

## [1.11.0] - 2026-12-08

### Added
- The Viewer recognizes matching latitude and longitude fields in OGF records and adds a Google Maps link for valid coordinate pairs. It supports decimal degrees and common degrees/minutes/seconds notation, including GEDCOM-style values.
- Added Viewer deep links using `sample`, typed record selectors (`individual`, `family`, `source`) and `view` query parameters to open Family Tree, Person Timeline, Source Network or the selected person's map link after loading a sample. Existing sample/person links remain compatible.
- Added a share action to Individual cards. It copies a direct link to the selected person; links to built-in samples load automatically, while links to user-provided YAML can be shared alongside the YAML file.

### Compatibility
- OGF format version remains 1, metadata contract version remains 3, and specification version remains 1.4.0. Coordinates are interpreted for display only; original stored values are preserved.

## [1.10.0] - 2026-12-08

### Added
- Opening a YAML project or sample now selects the Viewer interface language specified by `@meta@.language` when that language is supported; missing or unsupported values leave the current Viewer language unchanged.
- Added a compact flag dropdown in the top toolbar for switching the Viewer interface language.
- Added selectable Viewer interface languages using project-maintained language property files; no runtime machine translation is used.
- Added localized starter metadata and field dictionaries for English, French, Spanish, Italian, German, Dutch, Norwegian, Danish, Swedish and Czech.
- Added language discovery from the matching `meta.<code>.yaml` and `dictionary.<code>.yaml` defaults, with a language index for static hosting.

### Fixed
- Viewer language switching now reapplies translations from the original interface strings, so switching between languages works repeatedly without requiring a reload.
- Added translations for the empty-project welcome heading and description in all 11 Viewer languages, including direct translation when the empty state is rendered dynamically.
- Record-type tabs now translate their labels while preserving live record counts (for example, “Individuals (3)”).
- Translated the Polish Field Dictionary editor, including its introduction, column headings, controls, placeholders and validation messages.
- The Field Dictionary editor now displays Polish labels for recognized standard fields while preserving the original project labels when saving unchanged entries.

### Compatibility
- OGF format version remains 1, metadata contract version remains 3, and specification version remains 1.4.0.

## [1.9.1] - 2026-12-08

### Fixed
- Living-status review hides marker configuration for GEDCOM imports and for YAML projects that already define it; otherwise, YAML asks for the marker convention once at the start of the review.

### Fixed
- GEDCOM living-status review now proposes the original `deat` field with value `Y`, rather than introducing a separate `deceased` field. GEDCOM imports and the GEDCOM sample use the same convention.


### Added
- Expanded the Learn guide with separate, practical introductions to metadata, the field dictionary and the OGF data format.
- Added a grouped metadata reference based on the actual starter configuration, with examples and explanations in everyday language.

### Changed
- Simplified and reordered the learning path to explain the project, first file, metadata, dictionary and data structure without repeating the same explanations across pages.
- Cleaned up the starter metadata and learning guide so they describe the settings and concepts used by current OGF projects.
- Clarified that identifiers must be unique and preserved, without prescribing application-specific ID generation details.

### Compatibility
- OGF format version remains 1, metadata contract version remains 3, and specification version remains 1.4.0. This release removes an obsolete, unused starter setting and improves documentation; it does not require data migration.

## [1.9.0] - 2026-12-07

### Added
- Added a one-person-at-a-time living-status review after YAML and GEDCOM file imports for Individuals with recognizable birth years more than 110 years ago and no explicit death evidence. The age threshold only selects review candidates and never infers death.
- Added configurable `tree.individual.death.deceased_field` and optional `deceased_value` support, allowing datasets to use localized markers such as `smierc: tak`.

### Changed
- Person Timeline always includes a Birth anchor, and includes a Death anchor when an explicit death event or deceased marker is present, even when no usable date is available.
- Undated Birth and Death anchors display their event labels without a placeholder date or invented year.
- GEDCOM `DEAT` structures are preserved as `deat: Y` markers and configured as the deceased field/value pair.
- Bare YAML keys such as `smierc:` remain supported when no `deceased_value` is configured.

### Fixed
- The living-status review is a centered modal popup shown during file import, not when selecting an Individual.
- Existing explicit death events and deceased markers are excluded from the review.

## [1.8.1] - 2026-12-04

### Added
- Added the Meadow colour theme, with near-white surfaces, lively pastel accents and blue/coral/yellow Family Tree category colours.
- Added a coordinated dark-mode Meadow palette while retaining white Tree View nodes and dark labels.

### Changed
- Updated the design-system and Viewer Guide documentation to describe all three available colour themes.
- In Meadow, changed male Family Tree outlines from blue to mint green and removed the separate mint selection halo; selection now relies on the category outline with increased weight.


### Fixed
- Submitter reference labels now inspect all scalar and nested fields for references to existing Individual records, without depending on a particular field name or language.
- When exactly one distinct Individual is referenced, the Submitter link displays that Individual's configured `individual_display_field` value while retaining the Submitter record as the link destination.
- When no Individual or multiple distinct Individuals are referenced, OGF falls back to the Submitter's configured reference display or normal record title rather than guessing.

### Tests
- Added regression coverage for nested references under arbitrary field names and the multiple-Individual fallback case.

## [1.8.0] - 2026-12-04

### Added
- Added Submitter as a first-class record type for identifying the person who supplied genealogical information, including navigation through references to Individuals.
- Added a dedicated Submitter creation icon using the bundled Lucide `user-round-pen` glyph.
- Reworked Source Network into a deterministic hub-and-spoke radial layout centred on the selected record. Removed force-driven movement and node dragging while retaining selection-based re-rooting, pan/zoom and fit-to-view.

### Changed
- References targeting an Individual now use the configured `individual_display_field` as their link label, consistently across record types. Field-specific `reference_display` overrides remain available for non-Individual targets.
- Submitter-to-Individual references remain one-way in the card presentation: the Submitter links to the Individual, but Submitter records are excluded from the Individual's `Referenced In` backlinks.
- GEDCOM import removes redundant Individual-side `FAMC` and `FAMS` references when the corresponding Family-side `CHIL`, `HUSB` or `WIFE` reference exists. Family-side references and unmatched Individual-side references are preserved.

### Fixed
- Corrected GEDCOM import's reciprocal-reference normalization to use the metadata tree configuration being built for the import, rather than relying only on previously loaded metadata.
- Prevented Individual reference labels from displaying the Submitter's own identifier when the reference points to a person with a configured display name.

### Compatibility
- OGF format version remains 1, metadata contract version remains 3, and specification version remains 1.4.0. These changes do not require a data migration or rewrite existing record identifiers.

## [1.7.1] - 2026-12-03

### Changed
- Reorganised Family Tree controls into a single aligned desktop toolbar and a deliberate two-row mobile layout.
- Replaced text labels on orientation, zoom, focus, export and details actions with icon-only controls, tooltips and accessible names. Generation selectors remain labelled.
- Added the missing `git-branch`, `focus`, `panel-right` and `minus` glyph mappings from the bundled Lucide Static 1.84.0 font; no CDN or runtime icon loader is introduced.
- The orientation control now switches between horizontal and vertical layouts and updates its icon and tooltip to reflect the current orientation.
- Matched Family Tree icon controls to the top-bar treatment: transparent buttons with green Lucide outline icons, subtle Aura hover, visible keyboard focus and 40px targets across screen sizes.

### Compatibility
- This is a viewer-only presentation update. OGF format, metadata contract and specification versions are unchanged; tree generation and genealogy data handling are unchanged.

## [1.7.0] - 2026-12-02

### Added
- Introduced Source Network, a separate interactive evidence graph for Sources, Individuals and Families. Opening a Source shows the people and families that cite it; selecting a connected person or family re-roots the graph around that record and reveals its other source connections.
- Added recursive source-reference discovery across nested and repeated event structures. Each graph edge retains the field path (including repeated occurrence position) that explains where the citation was found.
- Added draggable graph nodes, pan/zoom, fit-to-view, a relationship inspector and an action to open the selected record in the regular record card.
- Reused the existing Tree toolbar action for context-aware navigation: Individuals and Families open Family Tree; Sources open Source Network. No additional toolbar icon is introduced. Repository records remain outside this network feature.
- Wrapped Source Network node labels across multiple lines and sized nodes to keep names inside their circles.
- Added citation-group context to source relationships, showing sibling event fields such as event type, date and place when available.

### Compatibility
- Source Network is a read-only view over existing OGF references. It does not add, rewrite or infer genealogy facts, alter record identifiers, or require new YAML fields.
- OGF format version remains 1, metadata contract version remains 3, and specification version remains 1.4.0.

## [1.6.2] - 2026-12-02

### Fixed
- Restored extendable Tree View navigation after the rendering optimisation. Selecting any person or family now rebuilds the visible subgraph around that record, so the relevant ancestors and descendants expand immediately instead of appearing only after changing orientation.
- Kept tree navigation efficient by reusing the current relationship adapter when rebuilding around a newly selected record; mobile navigation continues to defer rendering while the tree pane is hidden.
- Removed the duplicate Individual display-name field from read-only person cards when that field is already used in the card heading. The underlying record field remains available in Edit mode and is not removed from YAML.
- Corrected searchable-record hover contrast so text and secondary details remain readable on the green hover background.
- Standardised hover and focus treatment for compact person and family card action buttons, preventing inherited global button styles from turning them into solid green rectangles. Destructive actions retain their danger styling.
- Changed the mobile default layout to show the selected record card instead of the searchable-record panel. The search toolbar button opens and closes the searchable panel on demand.
- Improved the initial mobile Person Timeline framing: narrow viewports fit the timeline to the available height rather than shrinking long chronological timelines to fit their entire width. Horizontal panning and zooming remain available.

### Compatibility
- These are viewer, navigation and presentation fixes. OGF format version remains 1, metadata contract version remains 3, and specification version remains 1.4.0. No stored genealogy values or record identifiers are migrated or rewritten.

## [1.6.1] - 2026-12-02

### Changed
- Replaced Font Awesome application icons with the official Lucide SVG runtime, loaded from a pinned CDN release.
- Migrated toolbar, menus, record cards, timeline, tree controls, editors, dictionaries and dynamically generated actions to the same 24px-grid, 2px-stroke icon treatment.
- Removed the Font Awesome CDN stylesheet dependency; Lucide is loaded from its official pinned UMD distribution.
- Preserved existing button actions, titles, accessible labels, semantic Action–Accent–Aura colours and destructive-action styling.

## [1.6.0] - 2026-12-02

### Changed
- Reorganised the viewer toolbar around a clear project-first workflow: the primary Folder action opens YAML, imports GEDCOM and browses samples; searchable records, project configuration, tree view, add-record, export and help are grouped into compact icon-first controls.
- Standardised toolbar icons as grey on transparent backgrounds, with green hover feedback and a persistent green Folder action. Mobile branding shortens to OGV and the toolbar stays on one line.
- Moved dictionary, metadata, YAML editing and media-folder selection into Project Configuration. Grouped PDF, SVG without photos and YAML download under Export.
- Redesigned person record cards with a centred name directly above the portrait, compact green actions on the left, and close/delete controls on the right. Selecting a record dismisses the searchable list; the search icon reopens it.

### Compatibility
- Existing record creation, import, sample loading, project configuration, YAML editing, tree view and export workflows retain their existing handlers and underlying behavior.

## [1.5.2] - 2026-12-01

### Changed
- Standardised viewer colour tokens around the Action–Accent–Aura design system, with camelCase `on...` foreground roles and optional `Soft`/`Variant` expressions. Removed legacy Material-like and inconsistent surface token names; documented the convention in `DESIGN-SYSTEM.md`.
- Centralised remaining viewer, tree, timeline, status and mobile-menu colours as semantic theme tokens. Removed hardcoded hex colours from the main stylesheet, viewer inline styles, Tree View SVG/print styling and generated Learn-site stylesheet; updated the Learn-site generator so future builds retain the same vocabulary.

### Fixed
- Restored white Tree View node faces on mobile in dark mode, while preserving gender/family outline colors and selected-node emphasis. The white faces and black labels now use named semantic tokens, with regression coverage.
- Restored the original GEDCOM-to-SVG Tree identity palette: male blue `hsl(205, 100%, 80%)`, female pink `hsl(348, 100%, 83%)`, and family yellow `hsl(52, 100%, 49%)`. These remain outline/marker colours; all node faces, including Family nodes, stay white in both themes. Added exact-colour regression checks.
- Improved Tree View navigation performance for large genealogies. Selecting a record already present in the rendered graph now reuses the existing SVG and Dagre layout instead of rebuilding the relationship adapter, graph and node DOM. Tree-driven selection also skips rebuilding the hidden directory list.
- Reused the relationship adapter during full graph construction and rendering, avoiding a redundant scan of all records when the tree is refreshed or re-rooted.
- Kept the full graph rebuild path for navigation to records outside the currently rendered subgraph and for explicit tree configuration changes.

## [1.5.1] - 2026-12-01

## 1.5.1

- Fixed relationship autocomplete labels so people can be searched and selected by their readable display names; selecting a suggestion still stores the canonical `@ID@` reference.


- Made relationship suggestions fully configuration-driven using the existing `@meta@.tree.family.partners` and `@meta@.tree.family.children` fields and `tree.individual_type`.
- Removed relationship detection based on `_id` suffixes, GEDCOM keys, or hardcoded English field names. Unconfigured fields remain ordinary editable values.
- Updated the Learn article and specifications to describe the configuration-driven behavior and use descriptive OGF field names in relationship examples.

## [1.5.0] - 2026-12-01

### Added
- Added copy-reference actions to record list entries. The copied value uses OGF reference notation (`@record-id@`), ready to paste into relationship fields or YAML.
- Added record suggestions to single-value Family relationship fields configured under `tree.family.partners` and `tree.family.children`. Suggestions show record names, types and IDs while storing the exact `@record-id@` reference. This behavior is now exclusively configuration-driven (see 1.5.1).
- Added a manual-copy fallback when browser clipboard access is unavailable.

### Changed
- Relationship editing now guides users toward selecting existing records instead of manually remembering identifiers; manually entered references remain supported.
- Project version updated to 1.5.0. OGF format version and metadata contract remain unchanged.

### Fixed
- Person cards now show **Referenced In** backlinks when another record stores a relationship as `@individual-id@` or `@family-id@`. Backlink matching compares the reference target with the plain record ID while retaining exact matching for imported GEDCOM IDs.

## [1.4.0] - 2026-11-30

- Simplified timeline controls: opening the timeline automatically fits the view, and a compact reset-view icon restores that framing.
- Combined YAML editing and downloading under one toolbar menu; separated tree PDF/SVG export from YAML actions. Updated viewer guidance.

### Added
- Added a separate, closable Person Timeline view rendered as interactive SVG, opened from Individual cards without changing the existing family tree.
- Added timeline event labels to configured Individual and Family date mappings, plus an ordered `tree.individual.additional_dates` list. Additional date items support `event_field` for occurrence-specific dynamic labels, falling back to `event_label` and then date-only display.
- Assembled person timelines from the person's own configured dates, linked Family marriages/divorces, and the configured birth and death dates of spouses and children referenced by those Family records. Related people are deduplicated across multiple linked families.
- Added timeline pan, zoom, fit-to-view, selectable event details and navigation to related people.
- Added configurable labels for spouse deaths, child deaths and parent deaths, reusing the existing Individual death date/place mapping and linking each event to its source Individual record. Parent and child deaths are included only when they fall within the selected person’s known lifetime.
- Added regression tests for spouse/child deaths, repeated relationships, event links, date positioning and source-data preservation.
- Extended the repeated-events sample with Person Timeline mappings for residence and recorded events, and added localized Person Timeline mappings to the Polish sample using its existing Polish field names and family relationships.

### Changed
- Added **Open YAML file…** to the unified YAML toolbar menu; removed the duplicate standalone Open YAML toolbar button.
- Person Timelines do not include a spouse's birth; a child's death is included only when it falls within the selected parent's known lifetime (inclusive), with unknown parent boundaries left open.
- Merged the image-caption lookup helper into the main viewer script and removed the separate `js/image-caption.js` asset.
- Updated the specification to describe the optional timeline configuration while retaining OGF format version 1 and metadata contract version 3; the new settings are optional presentation metadata.

## [1.3.1] - 2026-11-29

### Added
- Added optional `@meta@.image_caption` configuration to display a record's configured caption or photo-credit field in italic beneath its portrait on details cards. The setting is shared across record types and does not alter stored values or tree-node layout.

### Changed
- On desktop, keep the OGF logo and branding on the left and align the project selectors and all toolbar controls on the right; mobile toolbar layout remains unchanged.
- Added the project root URL to the generated sitemap and canonical metadata to the viewer landing page.
- Grouped the viewer toolbar into navigation, project/configuration and record/file action rows on mobile while preserving the desktop toolbar layout.
- Applied the viewer’s green link color to Learn pages while limiting rose to the main page heading; secondary headings and callout borders remain neutral to preserve the editorial feel.
- Reorganised the mobile toolbar into project/sample configuration, view controls and other actions, with Help as the final action.
- Clarified that the Yoyodyne Required Notice in the upstream PolyForm license text is an illustrative example; the separate notice at the end of the root license is the OGF attribution.

### Fixed
- Restored the explanatory YAML comment blocks for `@meta@` and `@dictionary@` across sample and default documents.
- Confirmed and regression-locked that the GEDCOM-derived sample retains the complete underlying Individual, Family and Source records from the English sample (2,145 Individuals, 1,042 Families and one Source); differences are metadata and dictionary presentation, not missing genealogy records.
- Updated the image guide to use the individual/family/source folder convention and removed the superseded generic `media/portraits/` example.
- Removed repeated source-storage guidance from the folder-organisation article.
- Removed duplicated article navigation from the Learn landing page, fixed its self-referential back link, and strengthened generated-page navigation, duplicate-body, sitemap and sample-comment regression checks.
- Restored the Polish-language sample as a complete illustrative OGF dataset with localized dictionary labels, three individual records, one family record and one source record. Added fixture assertions to prevent it regressing to metadata-only content.
- Restored the compact English custom-keys sample as its original, separate Morgan family dataset, with three individuals, one family, one source, a matching dictionary and current metadata-driven display and relationship mappings. Added regression checks to keep it distinct from the GEDCOM-derived sample.

## [1.3.0] - 2026-11-28

### Added
- Added the public OGF Learn website with directly accessible, search-indexable HTML pages generated from Markdown source.
- Added beginner-friendly pages for getting started, people and families, dates and sources, photographs, samples, and repeated groups.
- Added a practical image guide covering local folders, relative paths, remote image URLs, privacy and browser permissions.
- Added a sitemap and regression checks for generated pages, navigation and sample-source links.
- Added a dependency-free Markdown-to-static-HTML build script so public pages contain readable content without client-side JavaScript.
- Added `AGENTS.md` as the canonical repository instruction map for OpenAI Codex and other compatible coding agents.
- Added repo-local Agent Skills under `.agents/skills/` for feature changes, regression testing, documentation/specification updates, versioning and final review.
- Added a GitHub Actions workflow to run project checks on pushes and pull requests.
- Added automated checks for Agent Skills metadata, mandatory workflow routing and project version/changelog consistency.

### Changed
- Replaced the earlier repository-only tutorial and in-viewer article collection with one public learning section; removed superseded copies to avoid conflicting guidance.
- Kept repeated-structure rules in the specification and GEDCOM import guide, with a plain-language explanation in OGF Learn.
- Made the OpenAI Codex instruction and skill layout canonical; removed the Claude-specific instruction and skill files to avoid competing sources of truth.
- Updated the test runner to use the project virtual environment automatically when available.

## [1.2.6] - 2026-11-27
### Fixed
- Restored metadata-driven date phrasing for GEDCOM qualifiers (`ABT`, `BEF`, `AFT`, `BET ... AND ...`, `CAL`, `EST`, `FROM` and `TO`) while preserving the original stored date expressions.
- Kept existing EDTF-style approximate, uncertain and range phrasing working through the same shared formatter.

### Added
- Added reusable sample-fixture checks and date-phrasing regression tests, including assertions against real dates in the GEDCOM-derived English sample and repeated-event sample.
- Added localized date-phrase templates to the English and Polish sample metadata and starter metadata.
### Changed
- Restored one shared `@meta@.image_field` configuration for all record types.
- The shared setting accepts one field name or an ordered list of field names and applies consistently to Individuals, Families, Sources, Repositories and other records.
- Updated starter metadata, sample data and specification examples to use the shared configuration.
- Older per-record-type image-field mappings remain readable for compatibility and are normalized to one shared field list when field keys are renamed.

## [1.2.5] - 2026-11-27
### Changed
- Made existing `@meta@` keys read-only in the metadata editor; metadata values remain editable and newly added fields can still be named.
- Displayed each repeated structured field's dictionary label once for the entire occurrence group instead of repeating it on every occurrence.
- Removed duplicate labels from individual items inside nested repeated arrays while retaining one parent label.

### Fixed
- Preserved fixed metadata key names when editing nested values, preventing accidental key renames.
- Kept repeated occurrence boundaries and nested field labels intact on data cards.

## [1.2.4] - 2026-11-27
### Changed
- Rebuilt the `@meta@` editor as a recursive structured form: nested objects expose independently editable fields, and arrays expose independently editable, ordered items.
- Added and removed nested metadata fields and list items without requiring raw JSON editing.
- New array items inherit the shape of the existing first item (scalar, object or nested list) to keep repeated metadata structures consistent.
- Preserved scalar types for existing numeric, boolean and null metadata values when saving.

### Fixed
- Kept nested metadata objects and arrays as native YAML structures through editor save and serialization.
- Retained validation for required metadata objects, version numbers and image-field configuration.

## [1.2.3] - 2026-11-27
### Changed
- Removed generated occurrence numbers from repeated structured-field headings on record cards; every occurrence uses the same label from `@dictionary@`.
- Replaced raw JSON editing for structured values with a visual editor that exposes each occurrence and its nested fields independently.
- Added and removed repeated structured occurrences individually while preserving their order and object boundaries.

### Fixed
- Kept repeated event fields grouped per occurrence during editing and YAML serialization.
- Preserved dictionary labels for nested fields while editing structured values; no synthetic numbered dictionary keys are introduced.

## [1.2.2] - 2026-11-27
- Added reusable dotted dictionary definitions for nested structured fields (for example, `even.date` and `even.plac`). These definitions support labels and descriptions without creating numbered occurrence keys or standalone Add Field options.

### Added
- Added general rules for repeated source tags: repeated leaf tags remain ordered scalar lists, while repeated structured tags become ordered lists of occurrence objects.
- Added separate occurrence groups in record cards, preserving associations such as each event's own date, place and notes.
- Added structured-value JSON editing and YAML round-trip support for nested record data.
- Added a fictional repeated-events sample demonstrating separate residence and general-event occurrences.

### Fixed
- Fixed GEDCOM import so repeated structured tags are no longer flattened into parallel arrays that lose occurrence boundaries.
- Ensured the dictionary contains one entry per unique top-level field plus reusable dotted definitions for nested child paths; it never creates synthetic occurrence keys such as `event_1`, `event_2` or `resi_1`.
- Updated Replace keys to include nested record keys while preserving metadata configuration keys.
- Consolidated legacy numbered `chil_2`/`note_cont_2`-style sample fields into ordered scalar lists and removed their synthetic dictionary entries.
- Corrected YAML quoting for placeholder names and colon-containing text in the GEDCOM sample so the sample is valid YAML.

### Versioning
- Project and specification version: 1.2.2.
- OGF format version: 1.
- Metadata contract version: 3.

## [1.2.1] - 2026-11-27

### Fixed
- Moved gender value presentation labels into `@meta@.gender.labels`; the viewer now uses those labels in record display and editing while preserving stored gender codes.
- Removed gender-specific `sex_values` entries from defaults and samples. Generic dictionary `<field>_values` choices remain supported for non-gender fields.
- Fixed metadata editor handling of array-valued fields such as gender values. Arrays are now kept distinct from objects when displayed, edited and saved, preserving their original YAML data types.
- Fixed portrait image-field configuration to support the documented per-record-type `image_field` mapping, while retaining compatibility with legacy shared string/list values.
- Fixed Replace keys so renamed image fields are also updated inside `@meta@.image_field`, including nested per-record-type mappings and ordered field lists.
- Updated default and sample projects to use the per-record-type image-field mapping.

### Versioning
- Project and specification version: 1.2.1.
- OGF format version: 1.
- Metadata contract version: 3.

## [1.2.0] - 2026-11-27

### Added
- Added unified `@meta@.gender` configuration with an explicit field, allowed values, and male/female classifications. Legacy `gender_mapping` remains readable.
- Added readable type-prefixed identifiers for newly created records while preserving existing identifiers.
- Existing identifiers and imported GEDCOM xrefs remain unchanged.

### Versioning
- Project and specification version: 1.2.0.
- OGF format version: 1.
- Metadata contract version: 3.

## [1.1.0] - 2026-11-26

### Added
- Added PDF print scaling modes: fit the complete rendered tree onto one selected sheet, or preserve the tree's native 96-DPI SVG scale and tile it across multiple sheets when necessary.
- Actual-size PDF output uses the selected A-series paper size and orientation, with 10 mm page margins. Tree lines and text remain vector artwork in the browser's Save as PDF output.
- Moved SVG export into a collapsed Advanced export formats section; SVG remains available for Inkscape editing and web publishing, without photographs.
- Retained A4, A3, A2, A1 and A0 paper sizes, with landscape and portrait orientation.

### Notes
- This is a project release only. The OGF format version remains 1 and the metadata contract remains 2; the specification revision remains 1.0.4.

## [1.0.4] - 2026-11-26

### Fixed
- SVG tree export uses portable Unicode event symbols instead of depending on the application's Font Awesome webfont.

### Added
- SVG export intentionally omits photographs, producing a clean, lightweight vector tree for editing and sharing.
- Added a print-oriented PDF workflow using the browser's native print pipeline. It prints the currently rendered tree and retains the image URLs used by the visible tree, without requiring JavaScript to read cross-origin image bytes.
- Added A4, A3, A2, A1 and A0 page sizing with landscape and portrait orientation for SVG and PDF exports.
- PDF print layout uses explicit physical page dimensions and vector SVG artwork; users save the result through the browser's Print → Save as PDF command.

## 1.0.4

- Added a unified Save / Export dialog for OGF YAML and SVG.
- SVG exports the currently rendered tree graph, respecting the active generation controls; it is fitted to the page and does not include unrelated records outside the rendered tree.
- SVG export is self-contained with resolved SVG presentation styles and a white background.
- YAML remains a complete native project export.

# Changelog

### 1.0.4 — inline YAML metadata parsing, sample tree and version badge fixes

- Fixed parsing of inline YAML collections in structured metadata. Inline lists
  such as `partners: [husb, wife]` and inline maps such as
  `birth: { date: birth_date, place: birth_place }` are now parsed as arrays and
  objects rather than plain strings.
- Restored tree rendering for the supplied sample files, whose relationship
  configuration uses inline YAML collection syntax.
- The header version badge now reads `projectVersion` from `VERSION.json` at runtime; it is hidden if the manifest cannot be loaded, avoiding stale hardcoded release labels.
- Retained the reusable `defaults/meta.yaml` and `defaults/dictionary.yaml`
  files and the independent configuration behavior of existing projects and
  GEDCOM imports.

### 1.0.3 — dictionary-driven card grouping

- Removed per-card field move controls; record data no longer carries presentation ordering.
- Card field order and visual groups now come from `@dictionary@` order and blank-line group boundaries.
- GEDCOM import groups every flattened descendant under its top-level source tag and writes those groups to the dictionary consistently across records.
- Unknown record fields remain visible in an ungrouped fallback section.
- Moved starter metadata and dictionary into reusable `defaults/meta.yaml` and
  `defaults/dictionary.yaml` files; new projects load and embed these defaults.
- Existing projects and GEDCOM imports keep their independent configuration
  behavior; starter defaults are not merged into either.
- Documented that YAML comments are optional human-readable notes only; they are not parsed as group metadata.

## 1.0.0 — 2026-11-25

First stable release of Open Genealogy Format (OGF).

1. **Open Genealogy Format established** — a human-readable, self-describing
   format for genealogical data, with an open field vocabulary and explicit
   rules for preserving records, identifiers, references and source data.
2. **Naked data editor implemented** — a browser-based editor for working
   directly with OGF data, metadata and dictionary fields.
3. **GEDCOM importer implemented** — GEDCOM data can be imported into OGF while
   preserving source tags and values rather than silently translating their
   meaning.
4. **Tree visualisation implemented** — interactive family-tree visualisation
   based on the earlier family project, GEDCOM to SVG Tree.
5. **Mobile experience adjusted** — full-screen tree and details views,
   responsive to screen orientation, with synchronized navigation between
   tree nodes and record references.


## 1.10.0 — Viewer language editor coverage follow-up

- Completed localization of the Field Dictionary editor headings, instructions, controls, placeholders, tooltips and validation messages across the supported Viewer languages.
- Added localized standard-field descriptions to the dictionary editor while preserving the original project description when an unchanged translated display value is saved.
- Localized the Metadata editor interface, including its help text, object/list/value labels, add/remove controls, placeholders and metadata-key guidance. Metadata keys and stored values remain unchanged.
- Extended the language resources with separate dictionary-description maps so field labels and descriptions are presented in the selected Viewer language without rewriting project dictionaries.

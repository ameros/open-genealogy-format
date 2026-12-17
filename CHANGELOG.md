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

## [1.11.0] — 2026-12-08

### Added
- Added viewer deep-link support for opening selected records and views directly from URLs.

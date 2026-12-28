# GEDCOM Export

**Target:** GEDCOM 5.5.1  
**Status:** Viewer export behavior

## Scope

The Viewer exports supported OGF record types as GEDCOM 5.5.1 records: Individual (INDI), Family (FAM), Source (SOUR), Repository (REPO) and Submitter (SUBM). Metadata and dictionary documents are not genealogical records and are not exported.

This is a structural export, not a byte-for-byte reconstruction of an imported GEDCOM file. The Viewer does not retain every original line, header field, tag placement or source formatting detail.

## Preservation rules

- Existing record identifiers must already use GEDCOM cross-reference form (@...@). The exporter refuses IDs that cannot be represented this way; it never renumbers IDs or rewrites references.
- Original field values are emitted without date conversion or translation.
- Repeated values remain repeated GEDCOM occurrences. Repeated structured objects are emitted as separate parent occurrences with their own child values.
- Known OGF keys use the exporter's built-in GEDCOM mappings.
- Unknown fields require an explicit choice: map to a GEDCOM tag path, retain as a labelled NOTE, or exclude from the GEDCOM file. Choices are remembered in the browser for later exports and do not alter OGF data.

## NOTE fallback

The fallback writes the original OGF key alongside a readable representation of its value, for example [OGF:custom_fact] .... This keeps otherwise unmapped information visible in the exported file. It is not a reversible structural encoding: nested objects represented as NOTE text cannot be expected to return as the same OGF object hierarchy on re-import.

## Mapping paths

A mapping may contain a GEDCOM tag path separated by dots, such as BIRT.DATE or EVEN.TYPE. Each component must be a GEDCOM-style tag token. The exporter creates the corresponding hierarchy. Use NOTE for the labelled text fallback or - to exclude a field.

## Compatibility statement

The exporter's goal is to preserve supported genealogical structure and source values where an explicit GEDCOM representation exists. It does not claim lossless round-trip compatibility for arbitrary OGF vocabularies. Review the generated GEDCOM in a compatible genealogy application before relying on it as an archival copy.

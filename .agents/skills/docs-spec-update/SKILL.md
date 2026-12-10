---
name: docs-spec-update
description: Keep the OGF specification, import rules, viewer guide, Learn and Journal content, samples and defaults aligned.
---

---
name: docs-spec-update
description: Keep OGF specification, GEDCOM import rules, viewer guide, Learn and Journal content, samples and defaults aligned.
---

# OGF documentation and specification workflow

Use this skill when behavior, format semantics, import rules, defaults or user
workflows change.

## Choose the right document

- `specs/SPECIFICATION.md`: normative OGF format structure and semantics.
- `specs/GEDCOM-IMPORT.md`: GEDCOM mapping, source preservation, flattening and
  date import rules.
- `VIEWER-GUIDE.md`: how to use the current viewer.
- `learn-content/*.md`: practical, accessible explanations for genealogists.
- `journal-content/`: editorial Journal article sources; keep generated `journal/` pages in sync. Drafts must remain excluded from publication.
- `README.md`: project overview and entry points.
- `defaults/meta.yaml` and `defaults/dictionary.yaml`: actual starter metadata
  and field vocabulary, not prose documentation.

## Rules

1. Read the existing material before editing. Preserve its terminology and
   established foundations.
2. Update the authoritative document; link to it from other places rather than
   copying the same detailed explanation into multiple documents.
3. Correct or remove obsolete/conflicting text when replacing a solution.
4. Keep Learn content practical and non-technical; put implementation detail in
   the specification or developer documentation.
5. Examples must be valid OGF and must match current implementation. Do not
   promise unsupported behavior.
6. When samples/defaults change, ensure documentation examples remain aligned.
7. Rebuild generated Learn pages with `node scripts/build-learn-site.js` and
   Journal pages with `node scripts/build-journal-site.js`. Preserve the source/generated
   distinction and ensure drafts are not published.
8. Run the relevant focused site test when debugging, then run the full
   `scripts/test-all.sh` before handoff; it rebuilds and checks both sites.

Check internal links, sitemap entries, page titles/descriptions and canonical
URLs when adding or renaming Learn pages or Journal articles.

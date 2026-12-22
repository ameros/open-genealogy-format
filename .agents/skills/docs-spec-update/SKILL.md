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

### Journal editorial rule

Treat every Journal article as reader-first genealogy editorial content, not as
OGF/OGV documentation. Start with the reader’s question, problem or interest and
give complete, practical guidance that stands on its own regardless of software,
format or platform. Write in clear, confident, natural prose. Use concrete
examples and focused sections; avoid padding, slogans, generic introductions,
feature lists and sales language. Each section should move the explanation
forward rather than repeat a previous point.

Introduce OGF/OGV only after the article has delivered independent value to the
reader. Connect the tools naturally to the topic and describe their capabilities
accurately. Do not lead with product terminology, requirements or workflows.
Avoid defensive disclaimers such as “this is not a required OGF folder layout”.
Do not assume every reader uses OGF or needs to change tools.

Never add a TL;DR, key takeaways, executive summary, “In brief” panel or any
other substitute summary. Do not add a summary elsewhere in the article as a
replacement. Begin directly with the article’s opening paragraph. This applies
to frontmatter, Markdown sources, generated HTML and shared templates/builders.
Apply this rule from ideation and outline through editing and final review.

Before drafting or revising Journal articles, read and follow the repository-root `JOURNAL-EDITORIAL-PROTOCOL.md`. It defines the detailed editorial voice, removal of machine-generated prose patterns, approximate condensation target and screenshot-first workflow.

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

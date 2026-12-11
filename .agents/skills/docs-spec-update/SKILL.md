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

Treat each Journal article as reader-first genealogy editorial content, not as
OGF/OGV documentation. For every new topic and every revision, start with the
reader’s interest or problem and deliver useful, self-contained advice that
stands independently of OGF/OGV. Only after establishing that value should the
article naturally introduce OGF/OGV as practical tools or a next step. The
Journal is a discovery and promotional path into the project, not a manual
written from the product’s point of view.

Do not lead with OGF/OGV terminology, assumptions, requirements or workflows.
Avoid product-centric disclaimers such as “this is not a required OGF folder
layout”; they undermine the reader-first framing. Where product behavior matters,
place it in a clearly contextualized later section and describe it accurately.
When asked to suggest the next article on a topic, apply this rule at the idea
and outline stage so the framing is right from the beginning.

### Mid-article promotional TL;DR

Every Journal article should define a TL;DR panel in its Markdown front matter.
Use `tldr` for three concise, reader-facing takeaways, and provide
`tldr_link_text` plus `tldr_link_url` for one relevant OGF/OGV example or feature.
The takeaways should communicate the article's value to genealogists and lead
naturally toward trying the project; avoid generic summaries or sales copy. The
Journal builder inserts this panel automatically at approximately 52% of the
article body. Do not add a manual duplicate panel or move it to the opening or
end. Use `journal-content/gedcom-shared-standard.md` as the published reference. The `tldr_link_text` and `tldr_link_url` pair defines the article's single promotional destination. The closing “Keep exploring” section must reuse that exact label and URL, rather than adding a second destination. Contextual links in the body and further-reading section may remain when they support the article.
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

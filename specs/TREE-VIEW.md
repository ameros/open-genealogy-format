# Tree view

The tree is an optional view of existing OGF records. It does not create or
change genealogy facts. Family records define the relationships used by this
viewer; Individual-side reverse references are not used. The shared metadata
rules are defined in [the specification](SPECIFICATION.md).

## Tree configuration

The `@meta@.tree` object configures record types, family relationships and
event fields used by the tree. These settings are grouped by record type; there
is no separate `relationships` section.

```yaml
tree:
  individual_type: Individual
  family_type: Family

  individual:
    birth:
      date: birth_date
      place: birth_place
      event_label: Birth
    death:
      date: death_date
      place: death_place
      event_label: Death
    burial:
      date: burial_date
      place: burial_place
      event_label: Burial
    additional_dates:
      - date: baptism.date
        event_label: Baptism
      - date: residence.date
        event_field: event.type
    children_birth_event_label: Child born
    spouse_death_event_label: Death of spouse
    children_death_event_label: Death of child
    parents_death_event_label: Death of parent

  family:
    show_image: false
    partners:
      - husband
      - wife
    children:
      - children
    marriage:
      date: marriage_date
      place: marriage_place
      event_label: Marriage
    divorce:
      date: divorce_date
      event_label: Divorce
```

- `individual_type` and `family_type` identify the record types rendered by
  the tree.
- `family.partners` lists Family fields whose values reference Individuals.
- `family.children` lists Family fields whose values reference child Individuals.
- The viewer uses these same configured fields to provide relationship suggestions while editing Family records. It offers records of `individual_type` only for fields listed here. Field names are not interpreted: no `_id` suffix, GEDCOM key or conventional English name is required. Unconfigured fields remain ordinary editable values.
- `individual.birth`, `individual.death` and `individual.burial` configure
  the date and place fields displayed on Individual nodes. Their optional
  `event_label` values are used in the Person Timeline.
- `individual.additional_dates` is an ordered list of additional date paths
  and labels. Use dotted paths such as `resi.date` to select a date inside an
  existing nested group. Each repeated group occurrence becomes a separate
  timeline event and retains its own sibling details.
- `individual.children_birth_event_label` optionally labels births collected
  from children in linked Family records; the default label is `Child born`.
- `individual.spouse_death_event_label` optionally labels deaths collected from
  the other partners in linked Family records; the default is `Death of spouse`.
- `individual.children_death_event_label` optionally labels deaths collected
  from children in linked Family records; the default is `Death of child`.
  Both use the configured `individual.death.date` and `individual.death.place`
  paths and link back to the related Individual record. Related people are
  deduplicated when they occur in more than one linked Family record. A child's
  death is included only when its date falls within the selected parent's known
  lifetime, inclusive; an unknown parent birth or death boundary is left open.
  A spouse's birth is not included because it belongs to that spouse's own timeline.
- `family.marriage` configures the date and place fields displayed on Family
  nodes and the marriage event shown on each linked partner's timeline.
  `family.divorce` similarly configures divorce events.
- Field names are open identifiers. They may use any language or naming
  convention; the renderer uses the configured identifiers and does not infer
  event meaning from field names or dictionary labels.
- Relationship fields may contain one reference or an ordered YAML list of
  references. Repeated leaf occurrences are stored under one key, preserving
  source order. Repeated structured source occurrences are represented as
  ordered nested objects, keeping each occurrence's child fields together.
  Nested child keys receive one reusable dotted dictionary definition per path
  (for example, `resi.date`); these definitions label nested values but are not
  numbered per occurrence or offered as standalone Add Field choices.
- The `@dictionary@` should enumerate configured relationship field keys with
  human-readable labels. It does not define their relationship behavior.
- Unresolved references are reported in the tree status; they are not guessed.
- Without relationship field configuration, the tree does not infer family
  relationships.
- Record-card images are configured through the shared
  `@meta@.image_field` setting and remain attached to their own records.
  The optional `@meta@.image_caption` is displayed beneath images on record
  details cards only; tree nodes do not render captions.
- `individual.show_image` and `family.show_image` control whether each
  record type's configured image is also shown on its tree node. They default
  to `true` for compatibility. Set `family.show_image: false` when a Family
  record should retain its photograph on the data card but omit it from the
  Family Tree node. This does not remove or alter the image data. See
  [Images and media](SPECIFICATION.md#12-images-and-media).

## Person Timeline

The Individual card offers **Show timeline**. It opens a separate, closable SVG
view; the existing family tree and the record data remain unchanged. The timeline
combines:

- The person's configured birth, death and burial dates.
- Every occurrence of each configured `individual.additional_dates` path. Each item may use `event_field` to obtain its label dynamically from the same occurrence; a non-empty value takes precedence over `event_label`, and otherwise the date is shown without a label.
- Marriage and divorce dates from Family records that reference the person in
  the configured partner fields.
- Birth dates from children referenced by those Family records, using the
  configured Individual birth-date mapping.

For a repeated nested group such as `resi: [{ date: ..., plac: ... }, ...]`,
configure `date: resi.date`. Each occurrence is rendered separately, with its
own sibling values (place, address, notes, and other scalar fields) shown as
that event's details. Dictionary labels are used for those details. The timeline
does not create a new event record, copy values into metadata, or invent
relationships. It follows the Family partner/child mappings only.

The SVG supports wheel/button zoom, drag-to-pan, fit-to-view and selectable
event cards. Selecting an event reveals its full details; related people can be
opened from the event detail panel. Events are placed by recognizable year and,
when available, month/day components. Qualified and ranged date strings are
displayed unchanged; year-only values use a mid-year anchor and ranges use
their first endpoint as an approximate anchor.
Date values without a recognizable year are omitted from the plotted timeline
and counted in its status line.

See the [Person Timeline sample](../samples/sample-en-person-timeline.ogf.yaml)
for an end-to-end example with repeated residences, two marriages, divorce and
children.

## Shared gender interpretation

Gender classification is configured once through the shared top-level
`@meta@.gender` object, not through a tree-specific property. For
example:

```yaml
gender:
  field: sex
  values: [M, F, U]
  labels: { M: Male, F: Female, U: Unknown }
  male: M
  female: F
```

The tree calls the same shared interpretation rule available to other
renderers. It uses exact value matching; absent or unrecognized values use the
neutral unknown style. When displaying the configured field, the viewer uses
`gender.labels` for human-readable values and falls back to the stored code.
See [the shared gender mapping rules](SPECIFICATION.md#73-shared-gender-mapping).

The renderer uses the same core mechanism as `gedcom-svg-tree`:

- ordered `NodeFamily.Tree`-style traversal from the selected record;
- separate ancestor and descendant expansion, with collateral relatives
  controlled independently;
- a directed graph laid out by Dagre/Dagre-D3 (rather than sorting records
  into breadth-first rows);
- Family records rendered as circular nodes and Individuals as rectangular
  person cards;
- Individual and Family titles reuse the existing `individual_display_field`
  and `family_display_field` metadata; the tree does not define a parallel
  title configuration;
- Individual nodes show the configured birth, death and burial dates and
  places when those values exist. Individual and Family node portraits use the
  shared `@meta@.image_field` mapping unless their respective
  `show_image: false` setting suppresses the node image. Record-card images
  remain unchanged; no image field is inferred from its name, and no empty
  portrait placeholder is shown when an image is absent;
- the shared `@meta@.gender` setting classifies Individual nodes;
  exact configured male/female values select the corresponding blue and rose
  node borders, while missing or unrecognized values use the neutral
  pink-to-blue gradient border;
- Family nodes show the configured Family title and configured marriage
  date/place fields when present;
- hover highlighting based on graph predecessors (ancestors) and successors
  (descendants), dimming unrelated branches;
- D3 zoom/pan, fit-to-tree, and re-centering when another node is selected.

The toolbar controls ancestor generations, descendant generations, and the
additional collateral generations. Relationship order follows the OGF document
order, configured field order, and YAML list order; names and IDs are not
alphabetically sorted. The existing OGF record card remains the editor for the
selected node. Mobile uses the same graph and selection logic with a responsive
layout.

Related: [OGF specification](SPECIFICATION.md) · [Project overview](../README.md)


## Save and SVG export

The YAML toolbar menu handles editing and downloading the project stream. The Export tree dialog handles PDF output; SVG remains available under Advanced export formats.
YAML saves the complete project. SVG exports the graph currently rendered by
the tree view, using the active ancestor, descendant and other-generation
controls. It does not export records outside that rendered graph.

SVG output is fitted to its page; the browser viewport's current pan and zoom
are not included. The export includes the rendered nodes and relationship
edges, resolved SVG presentation styles, a white background, and images that
the browser is permitted to embed. Images whose hosts block cross-origin
access may remain external references.
\nThe tree toolbar provides its own Save / Export action while the tree workspace is open. SVG remains selectable in the dialog even when no tree is currently rendered; in that case, the dialog explains that the tree view must be opened and rendered first.\n
SVG export embeds record photos when the browser can fetch their image sources. Event symbols are converted to portable Unicode glyphs so the SVG does not depend on the application's externally loaded Font Awesome font. Images hosted on servers that block cross-origin access may remain external references.

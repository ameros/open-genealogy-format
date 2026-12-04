# Name display

This guide describes how the OGF viewer selects names for record titles and
reference links. Name display is presentation-only: it does not rewrite, infer
or delete recorded names. The format-level rules are in
[the OGF specification](SPECIFICATION.md#13-name-variants-and-contextual-display).

## Individual name variants

Store each known name variant in its own field on the Individual record. For
example:

```yaml
name: Alex Married
name_birth: Alex Birth
name_adopted: Alex Adopted
name_married_2: Alex Later Married
```

These field names are examples, not reserved OGF fields. The viewer does not
infer a married or adopted name from a spouse, a relationship, or another name
field. It displays the value selected by the metadata configuration.

## Global rules in `@meta@`

Use `individual_display_field` to select the title for an Individual record and
`family_display_field` to select the title for a Family record. The same
resolved values are used as link text when another record refers to that
Individual or Family.

A setting may contain a field key:

```yaml
individual_display_field: name_birth
```

Or a template. `{field_key}` reads a field from the current record;
`{$reference_key.field_key}` follows a record reference and reads a field from
the referenced record:

```yaml
individual_display_field: "{given_name} {family_name}"
family_display_field: "{$wife.name} & {$husband.name}"
```

Inside a placeholder, `||` expresses an explicit fallback. The first
non-empty alternative wins:

```yaml
family_display_field: "{$husband_id.name} & {wife_name || $wife_id.name}"
```

Here `wife_name` is an optional name used only in that Family's display
context. If it is absent or empty, the referenced wife's Individual name is
used. The override does not change the Individual record. Alternatives are
evaluated left to right; missing, null and whitespace-only values trigger the
next alternative, while values such as `0` and `false` remain valid.

Template values should be quoted in YAML. Reference placeholders require a
single identifier in the referenced field and an existing target record. An
unresolved placeholder contributes an empty string. If the configured value
produces no usable title, the viewer uses its normal title-generation fallback.

Reference-specific labels are configured through the canonical `reference_display`
collection. Each entry declares the data field it applies to and the template to
use for its visible label. The configuration key remains stable and semantic;
user-defined field names appear only as values of `field`:

```yaml
reference_display:
  - field: zona_id
    display: "{zona_nazwisko || $zona_id.imiona}"
  - field: maz_id
    display: "{maz_id.imie_nazwisko}"
```

The `field` value identifies the actual reference field in the record. The
`display` template is evaluated against the record containing that reference.
The original reference value remains the navigation target. A field used only
as a label override is presentation data and must not be shown as a separate
field row merely because it supplies the link label. The same resolver must be
used in record inspectors, reverse-reference displays and relationship
visualizations. Family Tree Family nodes continue to use `family_display_field`;
when that template includes a family-specific override, the node title reflects
it as well. No renderer may implement its own family-specific fallback logic.

This follows the same configuration principle as `gender.field`: canonical
configuration keys describe the OGF concept, while `field` binds that concept
to a project's own field name. Do not construct configuration property names
from user-defined field names.

## Marriage name history example

The Viewer sample [English — name changes through marriages](../samples/sample-en-marriage-name-history.ogf.yaml) demonstrates both sides of the contextual-name rule with one Individual referenced by two Family records:

- The first Family stores `wife_name: Jacqueline Kennedy`. The Family title and wife reference use that contextual name, while the link still opens Jacqueline's single Individual record.
- The second Family omits `wife_name`. The same display template falls back to the linked Individual's `name`, `Jacqueline Kennedy Onassis`.

The relevant metadata is:

```yaml
family_display_field: "{wife_name || $wife.name} & {husb_name || $husb.name}"
reference_display:
  - field: wife
    display: "{wife_name || $wife.name}"
  - field: husb
    display: "{husb_name || $husb.name}"
```

The same sample also contains a complementary example involving musician Jack White, who took his then-wife Meg White's surname. His Individual record preserves `birth_name: John Anthony Gillis` and uses `name: Jack White`; the Family record links to that same Individual. The `husb_name` contextual label and `reference_display` entry demonstrate that the mechanism is symmetric and does not assume that only wives change surnames.

The sample is a useful regression check: an explicit family-specific value takes precedence, while an absent or empty value falls back to the referenced Individual. Neither case duplicates the person or changes the stored Individual name. The Jack White example is based on published biographies, including [PBS](https://www.pbs.org/kenburns/country-music/jack-white-biography/) and [The New Yorker](https://www.newyorker.com/magazine/2017/03/13/jack-whites-infinite-imagination).

## Preservation

The viewer preserves every stored name variant and the original relationship
identifiers. It does not create a name variant, choose a spouse's surname, or
rewrite a name because of marriage or adoption. Changing display metadata
changes presentation only.

Related: [OGF specification](SPECIFICATION.md) · [Project overview](../README.md)

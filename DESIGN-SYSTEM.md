# OGF Action–Accent–Aura design system

OGF uses three semantic colour roles. They describe what a colour does in the
interface; they are not a ranking and should not be translated into
primary/secondary/tertiary terminology.

## Semantic roles

| Role | Meaning | Typical use |
| --- | --- | --- |
| `action` | Interaction and navigation | Buttons, links, selected controls, interactive affordances |
| `accent` | Emphasis and distinction | Highlights, headings, special indicators and visual grouping |
| `aura` | The environment and neutral surfaces | Page background, panels, cards and the overall visual atmosphere |

Every solid role has a matching `on` token for content placed on it. Use the
matching foreground rather than choosing text colour independently.

## Tokens

| Token | Meaning |
| --- | --- |
| `action` / `onAction` | Strong action colour and its foreground |
| `actionSoft` / `onActionSoft` | Low-emphasis action background and its foreground |
| `accent` / `onAccent` | Strong accent and its foreground |
| `accentSoft` / `onAccentSoft` | Low-emphasis accent background and its foreground |
| `aura` / `onAura` | Main environment and its foreground |
| `auraVariant` / `onAuraVariant` | Alternative neutral surface and its foreground |
| `auraSoft` / `onAuraSoft` | Subtle neutral surface and its foreground |
| `auraOutline` | Neutral borders and separators |

`Soft` means a quieter expression of the same role. `Variant` means an
alternative neutral surface, not a higher or lower rank. These are optional
expressions, not a requirement to create a token for every component.

## Usage rules

1. Components should consume semantic tokens, not hardcoded brand colours.
2. Use `action` for things users can activate; do not use `accent` as a generic
   link colour.
3. Use `accent` for emphasis, not as a second competing action colour.
4. Use `aura` for the page environment and `auraVariant` for distinct surfaces
   such as cards, panels and editors.
5. Use a matching `on...` token for text and icons placed on a coloured surface.
6. Add a new token only when a real interface need cannot be expressed clearly
   with the existing roles. Do not introduce `container`, `primary`,
   `secondary`, or `tertiary` aliases.
7. Component-specific geometry and state may have component tokens, but those
   tokens should refer back to the semantic palette.

## Supporting semantic tokens

The three roles cover the general interface, but some UI states and data
visualizations have meanings that should not be disguised as Action, Accent or
Aura. These are named by purpose and kept in the same central theme palette:

- `danger`, `dangerSoft` and `onDangerSoft` for destructive actions and errors.
- `success` and `warning` for validation and status feedback.
- `tree...` tokens for genealogy-node faces, gender/family outlines and labels.
- `timeline...` tokens for event-category markers.
- `toolbarMenu...` tokens for the deliberately high-contrast mobile menu surface.

These are supporting semantic tokens, not additional top-level colour roles.
They must be defined centrally for each theme; component rules should not
contain literal hex colours or fallback hex values. Use HSL values in the token
definitions so the palette remains readable and easy to tune. Opacity-based
shadows and overlays may continue to use `rgba()` where transparency is the
actual design intent.

## Theme support

Light and dark themes change token values, not token meanings. The mobile dark
mode Tree View intentionally keeps node faces white with dark labels; those
node faces are a specific visualization treatment rather than the general
`auraVariant` surface.

## CSS example

```css
.call-to-action {
  background: var(--action);
  color: var(--onAction);
}

.information-highlight {
  background: var(--accentSoft);
  color: var(--onAccentSoft);
}

.record-card {
  background: var(--auraVariant);
  color: var(--onAuraVariant);
  border: 1px solid var(--auraOutline);
}
```


## Icon system

OGV uses the official Lucide SVG icon runtime. The pinned UMD distribution is
loaded in `index.html`; application markup uses Lucide's `data-lucide` attributes.
`js/ogv-icons.js` calls `lucide.createIcons()` for initial markup and observes
dynamically inserted UI so cards, menus, timelines and tree controls are covered.

Application icons use the Lucide outline visual language and inherit `currentColor`
so they follow the Action–Accent–Aura semantic colour roles. Keep icon names
semantic and reuse an existing Lucide icon before introducing a custom graphic.

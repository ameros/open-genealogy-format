# Third-party licenses

The following third-party components and assets are used by the Viewer. They
are not relicensed under the repository's PolyForm Noncommercial License.
Their upstream copyright and licence terms continue to apply.

| Component | Version used by this project | License | Upstream source / license |
|---|---:|---|---|
| D3.js | 5.16.0 | BSD 3-Clause | https://github.com/d3/d3 |
| dagre-d3 | 0.6.4 | MIT | https://github.com/dagrejs/dagre-d3 |
| Dagre (bundled by dagre-d3) | 0.8.5 | MIT | https://github.com/dagrejs/dagre |
| Graphlib (bundled by dagre-d3) | 2.1.8 | MIT | https://github.com/dagrejs/graphlib |
| Lodash (bundled by dagre-d3) | 4.17.15 | MIT | https://github.com/lodash/lodash |
| Poppins (Google Fonts) | Weights 300, 400, 500, 600, 700; served build may change | SIL Open Font License 1.1 | https://fonts.google.com/specimen/Poppins |
| Outfit (Google Fonts) | Variable weights 300–600; served build may change | SIL Open Font License 1.1 | https://fonts.google.com/specimen/Outfit |
| Lucide Static | 1.84.0 | ISC; bundled notice also includes Feather MIT attribution | https://github.com/lucide-icons/lucide |

## Notes

- D3.js 5.16.0 and dagre-d3 0.6.4 are vendored under `vendor/` and loaded
  locally by `index.html`; the Viewer does not fetch these runtime libraries
  from a public CDN.
- The dagre-d3 0.6.4 release bundle includes Dagre 0.8.5, Graphlib 2.1.8 and
  Lodash 4.17.15. These transitive versions are recorded in the upstream
  dagre-d3 release lockfile. Their licence texts are retained in
  [licensing/third-party/THIRD-PARTY-LICENSES.txt](third-party/THIRD-PARTY-LICENSES.txt).
- Poppins is the primary interface font. Outfit follows it in the CSS font
  stack as a per-glyph fallback. Google Fonts serves supported Unicode subsets;
  the exact font files delivered by the service may change. Their OFL texts
  are retained locally for notice purposes.
- The Lucide Static icon font is bundled in `assets/lucide/`. Retain the
  complete upstream licence and attribution text in
  [assets/lucide/LICENSE](../assets/lucide/LICENSE).
- Re-check this inventory whenever dependencies, bundled distributions,
  font providers or CDN URLs change.

These licences apply to their respective components. They do not grant
commercial-use permission for the OGF application as a whole.

See the [licensing overview](README.md) for how these notices relate to the OGF licences.

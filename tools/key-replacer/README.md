# OGF Key Replacer

A small browser-based utility that accepts an OGF YAML multi-document file and downloads a transformed YAML file. It does not connect to OGF Viewer or upload the selected file.

## Use

Open `index.html` in a modern browser, choose a `.yaml` or `.yml` file, edit the replacement names and download the result.

The page loads the `yaml` JavaScript library (version 2.8.1, MIT licence) from jsDelivr, so an internet connection is currently required. See the [upstream licence](https://github.com/eemeli/yaml/blob/main/LICENSE). The selected genealogy file itself remains in the browser.

## Transformation rules

- Rename matching keys consistently in record documents and nested mappings.
- Preserve the reserved `id` and `type` keys.
- Do not descend into `@meta@` or `@dictionary@` nested values, except for the explicitly supported metadata references.
- Rename individual path segments in dotted `@dictionary@` keys.
- Update `gender.field`, `image_caption` and `image_field` references in `@meta@`.
- Retain the existing legacy behavior that consolidates per-record-type `image_field` mappings into one ordered shared list when replacements are applied.
- Reject any replacement that would create a duplicate key. No partial transformation is downloaded.
- Preserve comments and YAML structure through the YAML document model. Serialization may still adjust presentation details; always review the output before using it as the authoritative dataset.

The tool changes key names only. It does not infer, translate or enrich genealogical facts, and it does not change record identifiers or references.

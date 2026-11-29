---
name: feature-change
description: Implement OGF features and bug fixes while preserving format foundations and compatibility.
---

---
name: feature-change
description: Implement or modify OGF features safely, preserving format foundations and compatibility.
---

# OGF feature change workflow

Use this skill for new features, bug fixes and behavior changes.

1. Establish the baseline and inspect the working tree, branch, commit and
   `VERSION.json`. Follow `AGENTS.md`; do not use stale ZIPs as source of truth.
2. Trace the complete behavior through parser/importer, data model, renderer,
   editor, save/export and reload as relevant. Identify the smallest correct
   layer to change.
3. State the invariants before editing: IDs/references, unknown fields, original
   values, ordering, repeated occurrences, metadata and legacy compatibility.
4. Read relevant specification, import guide, defaults, samples and tests.
5. Implement a focused change. Avoid unrelated refactors or parallel sources of
   truth.
6. Extend a realistic sample fixture and add regression assertions. Include
   failure/edge cases and round-trip preservation where relevant.
7. Review whether defaults need updating for newly created projects/records.
   Update only defaults affected by the behavior.
8. Update normative specification and applicable user/technical docs. Replace
   stale explanations instead of adding duplicate guidance.
9. Run `node scripts/check-versions.js`, `scripts/test-all.sh`, focused tests and
   `git diff --check`. Use a real browser for interaction claims.
10. Inspect the final diff and provide the completion report required by
    `AGENTS.md`.

Do not call a feature complete until its data survives the relevant import,
edit, save/export and reload path without loss or unintended rewriting.

---
name: final-review
description: Run the final OGF quality, compatibility, documentation and release-readiness review.
---

---
name: final-review
description: Perform the final OGF quality, compatibility, documentation and packaging review before handing work back.
---

# OGF final review

Use before delivering a substantial change or ZIP.

## Review

- [ ] Correct baseline and working tree established; no unrelated user work lost.
- [ ] Core OGF foundations and compatibility preserved.
- [ ] IDs, references, family links and unknown fields preserved.
- [ ] Repeated records/occurrences remain distinct and ordered.
- [ ] Relevant sample fixture updated and regression assertion added.
- [ ] Defaults reviewed and updated if affected.
- [ ] Specification/import rules updated if semantics changed.
- [ ] Viewer guide/Learn/README updated if user-facing behavior changed.
- [ ] Generated Learn pages rebuilt if Markdown changed.
- [ ] Version axes reviewed; no unjustified bump.
- [ ] `node scripts/check-versions.js` passes.
- [ ] `scripts/test-all.sh` passes.
- [ ] `git diff --check` passes; final diff inspected.
- [ ] Browser testing accurately reported; no unsupported claims.
- [ ] ZIP integrity and expected contents verified if packaging.

## Handoff

Summarize what changed, the reason, files updated, tests actually run, manual
checks performed, known limitations and package/release status. Clearly
distinguish development packages from releases.

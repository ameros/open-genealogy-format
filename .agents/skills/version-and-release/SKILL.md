---
name: version-and-release
description: Review OGF version axes and prepare reproducible project releases.
---

---
name: version-and-release
description: Determine which OGF version axis is affected and prepare reproducible development packages or releases.
---

# OGF version and release workflow

Read `VERSIONING.md` before touching version declarations.

## Decide the affected axis

- Project release: `VERSION.json` `projectVersion`.
- Specification revision: `specificationVersion` and specification header.
- OGF data format: `formatVersion` and `@meta@.format_version`.
- Metadata contract: `metadataContractVersion` and `@meta@.version`.

These axes are independent. A viewer-only fix or docs correction does not
automatically require a format or metadata-contract bump.

## Development iterations

- Do not bump `projectVersion` for every commit, task or development ZIP.
- Keep development package names descriptive without presenting them as formal
  releases.
- Do not fabricate tags or claim a package was published.
- Do not change version numbers merely to make files look synchronized; follow
  the compatibility rationale in `VERSIONING.md`.

## Release candidate

1. Confirm the release scope and explicit release decision with the user.
2. Review compatibility and migration implications.
3. Update only the version axes justified by the change.
4. Update `VERSION.json`, specification header, defaults, samples and changelog
   where required.
5. Run `node scripts/check-versions.js` and `scripts/test-all.sh`.
6. Build the package from a known commit and test the packaged contents.
7. Report the commit, versions, test results and exact package filename.
8. Create/publish a tag or release only when explicitly authorized and when the
   matching source commit is available.

Never call an uncommitted development ZIP a release.

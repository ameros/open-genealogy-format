---
name: regression-tests
description: Add and run OGF regression tests using realistic sample datasets as fixtures.
---

---
name: regression-tests
description: Add and run OGF regression tests using the real sample datasets as fixtures.
---

# OGF regression testing

Use this skill whenever behavior changes or a regression is reported.

## Fixture policy

- Treat every file in `samples/` as both public example material and a regression
  fixture.
- Prefer extending the closest realistic fixture over creating synthetic data.
- Use a new fixture only for a distinct import source, locale, data shape or
  compatibility scenario.
- Keep fixture values and semantics intact; never simplify away the case that
  exposed the bug.
- Test multi-document YAML, record headers, identifiers, references, ordering,
  nested/repeated values and unknown-field preservation where applicable.

## Assertions

- Put YAML shape and cross-document invariants in `scripts/test-fixtures.py`.
- Put pure JavaScript parsing/formatting/transformation tests in
  `scripts/test-regressions.js`.
- Add assertions for both expected behavior and preservation of unrelated data.
- Do not weaken or remove a failing assertion merely to get a green run.
- If a test reveals a genuine specification ambiguity, stop and resolve the
  contract rather than guessing.

## Run

```sh
node scripts/check-versions.js
scripts/test-all.sh
```

If PyYAML is missing, create `.venv`, activate it and install
`requirements-test.txt` as described in `tests/README.md`.

Report exact counts/results from tool output. Distinguish static checks from real
browser interaction tests.

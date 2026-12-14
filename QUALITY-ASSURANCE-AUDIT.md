# Quality Assurance Audit

**Audit date:** 14 December 2026  
**Repository:** `ameros/open-genealogy-format`  
**Branch audited:** `main`  
**Audited commit:** `29dde09e45dd8604c909440bc463731f409b3bb3`

## Scope and method

This is Stage A of the quality-assurance improvement work: an audit of the current repository, its development guidance, test entry point, GitHub Actions workflow and recent commit/CI history.

The audit inspected the remote `main` snapshot, including `AGENTS.md`, `DEVELOPMENT.md`, `.github/workflows/ogf-checks.yml`, `scripts/test-all.sh`, the test scripts and fixtures, recent commits, and GitHub Actions runs.

This was a remote repository audit. No application code was changed, no local test suite was run, and repository branch-protection settings were not accessible for verification. Findings below distinguish observed facts from recommendations.

## Current safeguards

### Automated tests

The repository already has a substantial regression suite. `scripts/test-all.sh` is the single full-suite entry point. It checks version consistency and theme tokens, builds Learn and Journal, runs focused JavaScript regression tests, validates Person Timeline behavior, checks Learn and Journal output and local links, checks Viewer deep links and Agent Skills, and validates YAML fixtures with PyYAML.

The focused scripts cover important behaviors including GEDCOM import/date preservation, repeated structured occurrences, relationships and references, timeline rules, deep links, and generated editorial-site content.

### Continuous integration

The repository-owned workflow is `.github/workflows/ogf-checks.yml`. It runs on pushes, pull requests and manual dispatch. It uses Ubuntu, Node.js 20 and Python 3.12, installs `requirements-test.txt`, and runs `bash scripts/test-all.sh`.

The latest audited run, for commit `29dde09e45dd8604c909440bc463731f409b3bb3`, succeeded: [OGF checks run #172](https://github.com/ameros/open-genealogy-format/actions/runs/49321608967).

GitHub Pages deployment runs are separate from this regression workflow.

## Findings

### 1. No browser-level end-to-end coverage

**Severity: High**

The current test runner has no Playwright, Puppeteer or equivalent browser test step. Static source and generated-HTML assertions cannot establish that critical user journeys work in a real browser.

Examples include navigation to the correct page, loading a sample and opening a record, changing views, editing data, responsive behavior, and browser console or network errors.

**Recommendation:** add a small Playwright smoke suite for the most important Viewer and Journal journeys. Run it in CI as a required check before merging.

### 2. Generated files can drift from their sources

**Severity: High**

Learn and Journal pages and the sitemap are generated from source files. The build scripts regenerate these outputs, but CI does not explicitly verify that running the generators leaves tracked generated files unchanged.

This creates a gap between a correct source change and the actual committed/published artifact. For example, a Journal source or generator can be updated while a generated page such as `journal/index.html` is accidentally left stale or omitted from a commit.

**Recommendation:** after all generators run in CI, check the working tree for changes to generated paths and fail if any are found. Report which outputs need rebuilding and committing.

### 3. CI does not enforce the complete documented preflight

**Severity: High**

`DEVELOPMENT.md` documents version checks, the full test suite, `git diff --check` and working-tree review. The workflow runs `scripts/test-all.sh`, which includes the version check, but it does not explicitly run `git diff --check` or verify generated-output cleanliness.

**Recommendation:** add diff hygiene and generated-artifact consistency checks to CI. Keep reviewing local `git status` as a contributor responsibility rather than treating it as a CI assertion.

### 4. Recent history shows several corrective pushes in quick succession

**Severity: Medium**

The recent commit history contains a concentrated sequence of Journal changes on 14 December, many with the generic message `journal fixes`. The Actions history shows three failed OGF-check runs in that sequence (#161, #162 and #163), followed by successful runs.

This is evidence that CI did catch regressions; it is not evidence that the suite is useless. It does show that a series of small corrections reached the default branch before the checks settled.

**Recommendation:** group related work on short-lived feature branches and submit pull requests. Require the complete checks to pass before merge, and make PR descriptions identify the behavior changed and checks performed.

### 5. There is no central behavior-to-test map

**Severity: Medium**

The project has focused test scripts and fixtures, but no maintained map connecting each critical product behavior or accepted design decision to its implementation, fixture, automated test and (where needed) browser journey.

Consequently, it is difficult to tell whether an invariant is fully protected, partially protected or not tested.

**Recommendation:** create a behavior-to-test matrix as part of the next stage. Every critical invariant should point to at least one executable check; missing links should be treated as explicit coverage gaps.

### 6. The suite combines different test layers

**Severity: Medium**

The single full-suite command is useful, but it combines source-contract assertions, fixture validation, builds, generated-output checks and product behavior checks. Some assertions inspect implementation source or extract helper functions; those can become brittle during internal refactoring even when observable behavior is unchanged.

**Recommendation:** keep `scripts/test-all.sh` as the one full local command, while organizing its constituent checks into clear layers:

- fast unit and source-contract tests;
- fixture and data-integrity tests;
- build and generated-artifact tests;
- browser end-to-end tests.

Prefer stable observable behavior over implementation details when practical. Retain source assertions for structural contracts that cannot be tested more reliably another way.

### 7. Merge protection was not verified

**Severity: High — verification gap**

The workflow runs on pull requests, but this audit could not establish whether GitHub branch protection or repository rulesets require the OGF checks to pass before merging into `main`.

A workflow being triggered by pull requests does not, by itself, prevent merging when it fails.

**Recommendation:** verify repository rulesets/branch protection and require the OGF checks status for the default branch. Confirm this setting manually in GitHub if the repository API permissions do not expose it.

## Journal example: what the current gap looks like

Journal tests already check important details such as brand wording, the Journal destination, hero copy, article links, article-page branding and generated local links.

The remaining weakness is the boundary between the generator and the committed/deployed artifact:

- a generator can be correct while the committed generated page is stale;
- a local test can pass against a freshly generated file that was not committed;
- a successful Pages deployment does not prove that the intended source and generated artifact were tested together.

The durable fix is therefore not just another assertion for one Journal phrase. It is generated-artifact consistency checking, browser smoke tests and a required merge gate.

## Recommended Stage B order

1. **Generated-artifact consistency:** fail CI if Learn, Journal or sitemap generation changes tracked output after the build.
2. **Diff hygiene:** run `git diff --check` in CI.
3. **Behavior-to-test matrix:** document critical invariants and map each to fixtures and tests.
4. **Playwright smoke tests:** begin with Journal navigation and the most important Viewer journeys.
5. **Required checks:** verify and configure branch protection/rulesets so OGF checks must pass before merging.
6. **Change-impact checklist:** add a lightweight PR template listing affected behaviors, fixtures, tests, generated files and manual checks.

Implement these controls incrementally. Each new guard should be tested by deliberately introducing a representative failure and confirming that the guard catches it.

## Additional issue found while preparing this audit PR

The PR check exposed a pre-existing failure on the then-current `main` snapshot (`1fb65e9`): the Journal test still expected the obsolete browser title `OGF Journal · OGF Journal`, while the generated Journal index correctly used `Open Genealogy Journal · Editorial articles`. The same failure was present in the push check on `main` (run #174). The PR therefore includes a narrowly scoped correction to the stale assertion. This is separate from the audit document itself and does not change application output.

## Conclusion

OGF does not lack tests. It has a substantial regression suite and an active CI workflow. The principal weakness is that safeguards are strongest at checking known code and content assertions, and weaker at checking the complete delivery chain:

**accepted decision → source change → generated output → browser behavior → committed artifact → required CI result → published site.**

Stage B should close those gaps without replacing the existing suite or weakening its assertions.

This audit is the dated Stage A baseline, not a document to silently rewrite as gaps are closed. Its companion, `QUALITY-ASSURANCE-MATRIX.md`, is the living record of current invariant-to-test coverage. `AGENTS.md` and `DEVELOPMENT.md` route future development through that matrix: consult affected rows for material changes, add missing invariants, and update coverage status when tests are added or changed.

## Items requiring repository-owner confirmation

- Whether branch protection or rulesets require the OGF checks workflow.
- Whether GitHub Pages publishes only from the intended default-branch source.
- Whether there are uncommitted local changes outside the audited GitHub `main` snapshot.

---

**Audit status:** Stage A completed against the remote `main` snapshot.  
**Code changes in Stage A audit:** None; a separate focused Journal test correction is included in the PR.  
**Tests run during this audit:** None locally; GitHub Actions history was inspected.  
**Latest observed OGF CI result at the audited snapshot:** successful on commit `29dde09e45dd8604c909440bc463731f409b3bb3`. A later `main` run (#174) exposed the stale Journal title assertion described above.

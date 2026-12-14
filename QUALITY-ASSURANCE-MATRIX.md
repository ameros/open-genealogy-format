# OGF Quality Assurance Matrix

**Purpose:** Living companion to `QUALITY-ASSURANCE-AUDIT.md`. The audit records the Stage A baseline; this matrix records how important OGF invariants are currently checked and what remains to be protected.

**Status vocabulary**
- **Automated:** an executable check currently covers the stated behavior. This does not imply browser-level coverage.
- **Partial:** some relevant assertions exist, but they do not establish the complete user-visible behavior or delivery guarantee.
- **Gap:** no corresponding automated safeguard was identified in the Stage A audit.

This is an initial map, not a claim that every OGF behavior is covered. Expand it when a new invariant is introduced or when a change reveals a missing test.

## Current behavior-to-test map

| Area / invariant | Existing evidence | Current check | Status | Remaining work |
|---|---|---|---|---|
| Record identity and structure: every YAML document is a record with an `id` and `type`; IDs are unique within a sample. | Sample fixture contract and reserved-key specification. | `scripts/test-fixtures.py`; `scripts/test-reference-index.js`. | Automated | Add focused cases when identity/import semantics change; preserve IDs and references through edit/export/reload journeys. |
| GEDCOM import preserves source values and date notation rather than destructively normalizing them. | GEDCOM-derived fixture retains qualified dates and imported record counts. | `scripts/test-fixtures.py`; `scripts/test-regressions.js`. | Automated | For import changes, add realistic fixture assertions for each affected GEDCOM structure and verify round-trip behavior. |
| Repeated structured occurrences remain separate and retain their own child values and order. | GEDCOM fixture has repeated EVEN structures; timeline tests exercise repeated residences and events. | `scripts/test-fixtures.py`; `scripts/test-person-timeline.js`. | Automated | Add coverage at the edit/display/save path whenever repeated-group UI or serialization changes. |
| References resolve by record ID, including references in arbitrary fields and nested repeated values; reverse references remain coherent. | Generic reference-index regression cases and specification checks. | `scripts/test-reference-index.js` (standalone; not invoked by `scripts/test-all.sh`). | Partial | Add this focused script to the full CI runner and add browser journeys for opening linked records and checking navigation after edits/imports. |
| Person Timeline interprets supported dates, repeated groups, family events and life-span constraints without mutating source records. | Focused synthetic records and date cases. | `scripts/test-person-timeline.js`. | Automated | Add browser smoke coverage for opening the timeline and navigating linked records. |
| Viewer deep links open the intended sample and typed record. | Learning links, sample manifests and target records are checked; Chromium loads the GEDCOM sample and opens the linked Individual. | `scripts/test-deep-links.js`; `scripts/test-browser-smoke.js`. | Partial | Browser smoke currently covers one Individual deep link; add representative Family, Source Network and Timeline journeys as those paths are stabilized. |
| Learn and Journal source produces the expected pages, metadata, links and published/draft separation. | Builders, static generated-site assertions, and Chromium navigation from Journal home to an article and back. | `scripts/build-learn-site.js`, `scripts/build-journal-site.js`, `scripts/test-learn-site.js`, `scripts/test-journal-site.js`, `scripts/test-browser-smoke.js`. | Partial | Browser smoke covers Journal navigation; add Learn Guide browser journeys and responsive/visual assertions where useful. |
| Theme tokens and shared design-system constraints remain consistent. | Token contract checks. | `scripts/test-theme-tokens.js`. | Automated | Add visual/browser checks for critical responsive and theme behavior when the UI test harness exists. |
| Agent workflow instructions and required skills remain present and routed. | Repository instruction and skill-file checks. | `scripts/test-agent-workflow.js`. | Automated | Update this matrix and the relevant skill when workflow requirements change. |
| Full local regression suite runs from one entry point. | The runner invokes version, theme, builders, regression, timeline, site, deep-link, agent and fixture checks. Other existing scripts (`test-date-sorting.js`, `test-languages.js`, `test-reference-index.js`) are not invoked by this runner at the audited snapshot. | `scripts/test-all.sh`. | Partial | Review the standalone scripts, decide which are still authoritative, and either include them in the runner or document why they remain targeted/manual checks. |
| Generated output committed to the repository matches current sources and builders. | Builders run during CI, but the audit found no explicit post-build cleanliness assertion. | No dedicated check identified in Stage A. | Gap | Add a generated-artifact consistency check after all relevant builds. |
| Diff whitespace/error hygiene is enforced in CI. | `DEVELOPMENT.md` documents `git diff --check`; the audit found no matching workflow step. | Local preflight only. | Gap | Add `git diff --check` to CI. |
| Critical Viewer and Journal journeys work in a real browser. | Playwright launches Chromium against a local HTTP server; Journal navigation and one Viewer sample/deep-link journey are exercised, with page errors, console errors and failed local requests collected. Failure screenshots are uploaded by CI. | `scripts/test-browser-smoke.js`; `.github/workflows/ogf-checks.yml`. | Partial | Expand to Family Tree, Person Timeline, Source Network, Learn navigation, and additional viewport coverage; review screenshots for visual quality. |
| Main-branch merge is blocked until required checks pass. | Workflow is configured for pull requests; branch protection/rulesets were not verifiable in the audit. | Repository settings require owner verification. | Gap / unverified | Confirm rulesets and require the OGF checks status before merge. |

## How to maintain this matrix

For every material behavior change:

1. Identify the invariant or add a new row if it is not represented.
2. Name the executable test and realistic fixture that protect it. Prefer observable behavior over assertions tied only to implementation details.
3. Mark coverage **Partial** when a test protects only one layer of a multi-step behavior (for example, parsing without editing, saving and reloading).
4. Mark a row **Gap** when no executable safeguard exists; do not imply coverage because a manual check or source comment exists.
5. After adding or changing tests, update the row and include the matrix in the PR review.
6. Record browser testing separately from unit, fixture, build and static-output checks. Never describe a static assertion as an end-to-end browser test.

The matrix is a living development aid, not a release checklist that every tiny change must mechanically repeat. Consult only the rows affected by the change, then review adjacent rows where the data path crosses layers.

## Stage B relationship

The initial Stage B work should close the explicit delivery and browser gaps above:

1. Generated-artifact consistency.
2. CI diff hygiene.
3. Browser smoke tests for Journal and essential Viewer journeys.
4. Verification of required merge checks.
5. PR change-impact checklist.

The behavior-to-test map itself is established here as a baseline and should be refined continuously rather than treated as a separate one-off project.

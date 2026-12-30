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
| Viewer welcome state introduces the four feature areas with immediately visible semantic article descriptions; homepage title, description, canonical and social metadata are present. | Initial empty Viewer state and Playwright assertions for all four articles, visible descriptions and SEO metadata. | `scripts/test-browser-smoke.js`. | Automated | Keep feature claims aligned with shipped Viewer, Learn and Journal capabilities. |
| Record identity and structure: every YAML document is a record with an `id` and `type`; IDs are unique within a sample; new IDs continue a recognizable per-type numeric convention or use the GEDCOM-inspired fallback without rewriting existing IDs. | Sample fixture contract, identifier specification and dedicated record-ID helper tests; browser smoke after loading the GEDCOM-derived sample. | `scripts/test-fixtures.py`; `scripts/test-reference-index.js`; `scripts/test-regressions.js`; `scripts/test-browser-smoke.js`. | Automated | Preserve source IDs and references through import, new-record creation, edit, export and reload. |
| GEDCOM import preserves source values and date notation rather than destructively normalizing them. | GEDCOM-derived fixture retains qualified dates and imported record counts. | `scripts/test-fixtures.py`; `scripts/test-regressions.js`. | Automated | For import changes, add realistic fixture assertions for each affected GEDCOM structure and verify round-trip behavior. |
| Repeated structured occurrences remain separate and retain their own child values and order. | GEDCOM fixture has repeated EVEN structures; timeline tests exercise repeated residences and events. | `scripts/test-fixtures.py`; `scripts/test-person-timeline.js`. | Automated | Add coverage at the edit/display/save path whenever repeated-group UI or serialization changes. |
| Ancestry report follows configured Family partner/child references, includes only the proband's siblings alongside direct ancestors plus the proband's spouses as related people, preserves source record fields, embeds available portraits, reserves a consistent portrait column for records without images, avoids repeating displayed image captions, uses the same configured value labels as Viewer card details, omits record identifiers, left-aligns field labels, reports the number of siblings shown against the known total, localizes generation headings and report copy, links to included parents/spouses, and keeps one or two complete record cards together per print page without diagrams. | JFK GEDCOM-derived sample and browser-generated PDF assertion. | `scripts/test-browser-smoke.js`. | Partial | Add cases for multiple family groups, missing parents, cycles and repeated references. |
| Dictionary record-type hints filter only Add Field suggestions for built-in record types; unmarked defaults remain Individual fields, shared fields remain available where declared, and custom record types remain unrestricted. | All localized default dictionaries plus focused record-type filter assertions. | `scripts/test-fixtures.py`; `scripts/test-regressions.js`. | Automated | Keep hints advisory; never use them to reject existing or imported record fields. |
| Family display names resolve both configured partner references and preserve the literal separator. | Default `husb`/`wife` metadata template and a two-Individual/one-Family regression case. | `scripts/test-regressions.js`. | Automated | Keep starter metadata relationship keys aligned with the built-in viewer defaults. |
| References resolve by record ID, including references in arbitrary fields and nested repeated values; reverse references remain coherent. | Generic reference-index regression cases and specification checks. | `scripts/test-reference-index.js`, invoked by `scripts/test-all.sh`. | Automated | Add browser journeys for opening linked records and checking navigation after edits/imports. |
| Person Timeline interprets supported dates, repeated groups, family events and life-span constraints without mutating source records. | Focused synthetic records and date cases. | `scripts/test-person-timeline.js`. | Automated | Add browser smoke coverage for opening the timeline and navigating linked records. |
| Viewer deep links open the intended sample, typed record and requested view. | Learning links, sample manifests and target records are checked; Chromium exercises an Individual card, Family Tree, Person Timeline and Source Network using real samples. | `scripts/test-deep-links.js`; `scripts/test-browser-smoke.js`. | Partial | Add browser journeys for linked-record navigation, editing and reload/round-trip behavior when those workflows are stable enough to test reliably. |
| Learn and Journal source produces the expected pages, metadata, links and published/draft separation. | Builders and static generated-site assertions. | `scripts/build-learn-site.js`, `scripts/build-journal-site.js`, `scripts/test-learn-site.js`, `scripts/test-journal-site.js`. | Partial | Keep editorial copy and generated-site checks at the static/build layer; reserve browser automation for interactive Viewer workflows. |
| Theme tokens and shared design-system constraints remain consistent. | Token contract checks. | `scripts/test-theme-tokens.js`. | Automated | Add visual/browser checks for critical responsive and theme behavior when the UI test harness exists. |
| Agent workflow instructions and required skills remain present and routed. | Repository instruction and skill-file checks. | `scripts/test-agent-workflow.js`. | Automated | Update this matrix and the relevant skill when workflow requirements change. |
| Full local regression suite runs from one entry point. | The runner invokes version, theme, builders, regression, date-sorting, timeline, language, site, deep-link, reference-index, agent, fixture, generated-artifact, diff-hygiene and browser checks. | `scripts/test-all.sh`. | Automated | Keep the runner and this inventory synchronized when tests are added, removed or split into separate layers. |
| PDF report links remain portable: person, Family, Source and contents links resolve as internal PDF destinations; external website and map links remain public HTTPS URIs; no browser-session URL is embedded as an external link. | Chromium-generated ancestry, descendants and combined-family PDFs are inspected at the PDF annotation level, including rejection of non-web URI schemes and unresolved internal destinations. | `scripts/test-browser-smoke.js`; `scripts/test-pdf-links.py`. | Automated (Chromium) | Keep the popup document independent of temporary `blob:` URLs; add cross-browser print-to-PDF coverage where the browser automation can exercise the native print pipeline. |
| Generated output committed to the repository matches current sources and builders. | The full runner checks the generated Learn, Journal and sitemap paths after builders run; its guard is itself tested against modified, untracked and deleted outputs. | `scripts/check-generated-artifacts.sh`; `scripts/test-generated-artifacts.js`; `scripts/test-all.sh`. | Automated | Keep the guarded path list aligned with every generated artifact and run the guard after all relevant builders. |
| Diff whitespace/error hygiene is enforced in CI. | The full runner executes `git diff --check` after the test suite. | `scripts/test-diff-hygiene.js`; `git diff --check` in `scripts/test-all.sh`. | Automated | Keep the check in the full runner and retain the contributor's working-tree review as a separate preflight step. |
| Core Viewer workflows work in a real browser. | Playwright launches Chromium against a local HTTP server and exercises a deep link to JFK in the GEDCOM sample, verifies his local portrait and mapped burial place, checks the local Kennedy family photograph and Family Tree, and opens Person Timeline and Source Network views. Page errors, console errors and failed local requests are collected; failure screenshots are uploaded by CI. | `scripts/test-browser-smoke.js`; `.github/workflows/ogf-checks.yml`. | Partial | Add focused journeys for linked-record navigation, editing and reload/round-trip behavior only where they protect important user workflows. |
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

## Current follow-up priorities

The initial Stage B controls for generated-artifact consistency, CI diff hygiene and core Viewer browser smoke coverage are now implemented in the full runner. The remaining work is narrower:

1. Add browser coverage for linked-record navigation and edit/save/reload journeys when their expected user-facing behavior is stable.
2. Verify repository rulesets/branch protection and require the OGF checks status before merging; this requires repository-owner confirmation if settings remain inaccessible to the audit.
3. Add a lightweight PR change-impact checklist covering affected behaviors, fixtures, tests, generated files and manual checks.

The behavior-to-test map should be refined continuously. It records current safeguards and should not preserve superseded gaps as if they were still open.

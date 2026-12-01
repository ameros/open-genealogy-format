#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { explainDate } = require("../js/date-phrasing.js");
const viewerAppPath = path.join(__dirname, "../js/open-genealogy-format.js");
const viewerAppSourceForHelper = fs.readFileSync(viewerAppPath, "utf8");
const captionHelperStart = viewerAppSourceForHelper.indexOf("function getConfiguredImageCaption(");
assert.ok(captionHelperStart >= 0, "image-caption helper is part of the main viewer script");
const captionHelperEnd = viewerAppSourceForHelper.indexOf("\n}\n", captionHelperStart);
assert.ok(captionHelperEnd > captionHelperStart, "image-caption helper has a complete function body");
const getConfiguredImageCaption = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(captionHelperStart, captionHelperEnd + 2)}\ngetConfiguredImageCaption`
);

const captionRecord = { map: { obje_titl: "Portrait / photographer / licence", empty: "   ", year: 1908, nested: { text: "not a caption" } } };
assert.equal(getConfiguredImageCaption(captionRecord, "obje_titl"), "Portrait / photographer / licence");
assert.equal(getConfiguredImageCaption(captionRecord, " year "), "1908", "scalar captions are converted to display text");
assert.equal(getConfiguredImageCaption(captionRecord, "empty"), null, "empty caption values are omitted");
assert.equal(getConfiguredImageCaption(captionRecord, "missing"), null, "missing caption fields are omitted");
assert.equal(getConfiguredImageCaption(captionRecord, "nested"), null, "structured values are not rendered as captions");
assert.equal(getConfiguredImageCaption(captionRecord, ["obje_titl"]), null, "caption configuration is one field name");

const meta = {
  date_approx: "About {date}",
  date_uncertain: "Possibly {date}",
  date_range: "Between {start} and {end}",
  date_before: "On or before {date}",
  date_after: "On or after {date}",
  date_calculated: "Calculated {date}",
  date_estimated: "Estimated {date}",
  date_from: "From {date}",
  date_to: "Until {date}"
};

const cases = [
  ["ABT 1825", "About 1825"],
  ["abt 1825", "About 1825"],
  ["BEF 16 DEC 1884", "On or before 16 DEC 1884"],
  ["AFT 3 MAR 1900", "On or after 3 MAR 1900"],
  ["BET 1900 AND 1905", "Between 1900 and 1905"],
  ["FROM 1900 TO 1905", "Between 1900 and 1905"],
  ["FROM 1900", "From 1900"],
  ["TO 1905", "Until 1905"],
  ["CAL 1900", "Calculated 1900"],
  ["EST 1900", "Estimated 1900"],
  ["1900..1905", "Between 1900 and 1905"],
  ["..1905", "On or before 1905"],
  ["1900..", "On or after 1900"],
  ["1900~", "About 1900"],
  ["1900?", "Possibly 1900"]
];

for (const [input, expected] of cases) {
  assert.equal(explainDate(input, meta), expected, `date phrase for ${input}`);
}
assert.equal(explainDate("13 MAY 1900", meta), null, "plain dates stay unphrased");
assert.equal(explainDate("ABT 1825", { date_approx: "Circa {date}" }), "Circa 1825", "metadata templates override defaults");

// Use the real GEDCOM-derived sample as an input fixture, not merely a copied
// synthetic example. Check the actual qualifier strings in that file.
const gedcomSample = fs.readFileSync(path.join(__dirname, "../samples/sample-en-from-gedcom.ogf.yaml"), "utf8");
for (const rawDate of ["ABT 1825", "ABT 1865", "BEF 16 DEC 1884"]) {
  assert.ok(gedcomSample.includes(rawDate), `GEDCOM sample must retain ${rawDate}`);
  assert.ok(explainDate(rawDate, meta), `GEDCOM sample date ${rawDate} must be humanized`);
}

console.log(`Date phrasing regression tests passed (${cases.length} cases + GEDCOM sample checks).`);

// Public learning-site entry points and sample-source access are part of the
// user-facing product; keep them connected as the documentation evolves.
const readme = fs.readFileSync(path.join(__dirname, "../README.md"), "utf8");
const viewerGuide = fs.readFileSync(path.join(__dirname, "../VIEWER-GUIDE.md"), "utf8");
const viewerHtml = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const viewerApp = fs.readFileSync(path.join(__dirname, "../js/open-genealogy-format.js"), "utf8");
const viewerCss = fs.readFileSync(path.join(__dirname, "../css/styles.css"), "utf8");
const licenseGuide = fs.readFileSync(path.join(__dirname, "../licensing/README.md"), "utf8");
assert.ok(readme.includes("https://ameros.github.io/open-genealogy-format/learn/"), "README links directly to public OGF Learn");
assert.ok(readme.includes("learn-content/"), "README identifies the Markdown source for learning pages");
assert.ok(viewerGuide.includes("https://ameros.github.io/open-genealogy-format/learn/"), "viewer help links to public OGF Learn");
assert.ok(viewerGuide.includes("samples/sample-en-repeated-events.ogf.yaml"), "viewer guide links to the repeated-groups YAML sample");
assert.ok(viewerHtml.includes('href="./learn/"'), "viewer Help has a direct link to public OGF Learn");
assert.ok(!viewerHtml.includes("open-sample-yaml-btn"), "viewer has no separate current-sample YAML toolbar icon");
assert.ok(viewerApp.includes("setCurrentSampleSource(filename)"), "loading a sample enables its YAML source link");
assert.ok(viewerApp.includes("setCurrentSampleSource(null)"), "starting a new project clears the sample YAML source link");
assert.ok(!viewerHtml.includes("js/image-caption.js"), "viewer no longer loads a separate image-caption script");
assert.ok(viewerApp.includes('className = "record-image-caption"'), "record cards render configured image captions");
assert.ok(viewerApp.includes('imageCaptionEntry.value = mapping[imageCaptionEntry.value] || imageCaptionEntry.value'), "Replace keys updates the configured image-caption field");
assert.ok(viewerCss.includes(".record-image-caption") && viewerCss.includes("font-style:italic"), "image captions use italic styling");
assert.ok(viewerHtml.includes("toolbar-group--project") && viewerHtml.includes("toolbar-group--view") && viewerHtml.includes("toolbar-group--actions"), "toolbar is grouped into project, view and other-action groups");
const projectGroupStart = viewerHtml.indexOf('class="toolbar-group toolbar-group--project"');
const viewGroupStart = viewerHtml.indexOf('class="toolbar-group toolbar-group--view"');
const actionsGroupStart = viewerHtml.indexOf('class="toolbar-group toolbar-group--actions"');
assert.ok(projectGroupStart >= 0 && projectGroupStart < viewGroupStart && viewGroupStart < actionsGroupStart, "toolbar groups follow project, view, actions order");
const viewGroupHtml = viewerHtml.slice(viewGroupStart, actionsGroupStart);
assert.ok(viewGroupHtml.indexOf('id="tree-view-btn"') < viewGroupHtml.indexOf('id="yaml-menu-btn"') && !viewGroupHtml.includes("open-sample-yaml-btn"), "view group contains tree view and a single unified YAML menu");
assert.ok(viewGroupHtml.includes('id="yaml-edit-action"') && viewGroupHtml.includes('id="yaml-open-action"') && viewGroupHtml.includes('id="yaml-download-action"'), "YAML menu offers edit, open-file and download actions");
assert.ok(viewerApp.includes('yaml-download-action') && viewerApp.includes('yaml-edit-action') && viewerApp.includes('yaml-open-action'), "YAML menu actions are wired");
assert.ok(viewerHtml.includes('id="yaml-close-btn"'), "YAML editor card provides a close control");
assert.ok(viewerHtml.includes('id="add-record-menu-btn"') && viewerHtml.includes('id="add-record-menu"'), "record creation actions are grouped in an Add record menu");
for (const id of ["add-ind-btn", "add-fam-btn", "add-source-btn", "add-repository-btn"]) {
  assert.ok(viewerHtml.includes(`id="${id}"`), `Add record menu retains ${id}`);
}
assert.ok(viewerApp.includes("add-record-menu-btn") && viewerApp.includes("closeAddRecordMenu"), "Add record menu opens and closes while retaining existing action handlers");
assert.ok(viewerApp.includes('yaml-close-btn') && viewerApp.includes('classList.add("hidden")'), "YAML editor close control hides the editor card");
assert.ok(viewerCss.includes(".yaml-close-btn") && viewerCss.includes("border-radius:50%"), "YAML editor close control is circular");
assert.ok(viewerCss.includes("@media (max-width:760px)") && viewerCss.includes("background:var(--toolbarMenuSurface) !important") && viewerCss.includes("color:var(--onToolbarMenuSurface) !important"), "mobile toolbar dropdowns use semantic high-contrast surface tokens");
assert.ok(viewerCss.includes("@media (max-width:760px) and (prefers-color-scheme:dark)") && viewerCss.includes("#ogf-tree-svg .node rect,\n  #ogf-tree-svg .node circle") && viewerCss.includes("fill:var(--treeNodeFace) !important"), "tree nodes remain white on the dark mobile canvas through semantic tokens");
assert.ok(!viewerHtml.includes('id="open-yaml-btn"'), "standalone Open YAML toolbar button is removed");
assert.ok(!viewerHtml.includes('id="toggle-yaml-btn"'), "separate YAML editor toolbar button is removed");
const actionsGroupHtml = viewerHtml.slice(actionsGroupStart, viewerHtml.indexOf("</header>"));
assert.ok(actionsGroupHtml.indexOf('id="viewer-help-btn"') > actionsGroupHtml.indexOf('id="save-project-btn"'), "viewer help is the final toolbar action");
assert.ok(viewerCss.includes("header .toolbar-group--project") && viewerCss.includes("header .toolbar-group--view") && viewerCss.includes("header .toolbar-group--actions"), "mobile toolbar groups have dedicated row layout");
assert.ok(viewerCss.includes("@media (min-width:761px)") && viewerCss.includes("header .brand { order:0; margin-left:0; margin-right:auto; width:auto; }"), "desktop toolbar keeps branding left and aligns all controls right");
assert.ok(viewerHtml.includes('<link rel="canonical" href="https://ameros.github.io/open-genealogy-format/">'), "viewer root declares its canonical URL");
assert.ok(licenseGuide.includes("illustrative example") && licenseGuide.includes("Yoyodyne") && licenseGuide.includes("appended at the end"), "licensing guide distinguishes the upstream example notice from the OGF notice");
assert.ok(viewerApp.includes("function getConfiguredImageCaption"), "image-caption lookup helper is integrated into the main viewer script");
assert.ok(!fs.existsSync(path.join(__dirname, "../docs/WRITING-OGF-YAML.md")), "superseded repository-only tutorial is removed");
assert.ok(!fs.existsSync(path.join(__dirname, "../articles/README.md")), "superseded internal article collection is removed");
assert.ok(viewerHtml.includes('id="person-timeline-modal"') && viewerHtml.includes('id="person-timeline-svg"'), "viewer provides a closable SVG Person Timeline overlay");
assert.ok(viewerHtml.includes('js/ogf-timeline.js'), "viewer loads the independent Person Timeline renderer");
assert.ok(viewerApp.includes('id="show-person-timeline-btn"') && viewerApp.includes('window.OGFTimeline?.open') && viewerApp.includes('state.meta?.tree && doc.type'), "configured Individual cards provide a Show timeline action");
assert.ok(viewerHtml.includes('value="en-timeline"') && viewerApp.includes('"en-timeline": "samples/sample-en-person-timeline.ogf.yaml"'), "Person Timeline sample is available from the sample selector");
assert.ok(viewerApp.includes('options.path === "tree.individual.additional_dates"') && viewerApp.includes('{ date: "", event_label: "", event_field: "" }'), "metadata editor creates object-shaped additional date items from an empty list");
const timelineModule = fs.readFileSync(path.join(__dirname, "../js/ogf-timeline.js"), "utf8");
assert.ok(timelineModule.includes("individualConfig.additional_dates") && timelineModule.includes("familyConfig.marriage") && timelineModule.includes("familyConfig.children") && timelineModule.includes("spouse_death_event_label") && timelineModule.includes("children_death_event_label") && timelineModule.includes("parents_death_event_label") && timelineModule.includes("event_field"), "Person Timeline follows configured additional dates, marriages and child links");
assert.ok(viewerApp.includes('additional_dates: []') && viewerApp.includes('children_birth_event_label: "Child born"'), "new-project and GEDCOM import defaults include Person Timeline configuration");
assert.ok(timelineModule.includes("d3.zoom()") && timelineModule.includes("fitToView"), "Person Timeline supports SVG zoom, pan and reset-to-fit");
assert.ok(viewerHtml.includes('title="Reset timeline view"') && viewerHtml.includes('fa-expand'), "timeline fit action is presented as a compact reset-view icon");
assert.ok(viewerCss.includes(".person-timeline-modal") && viewerCss.includes(".timeline-event-card"), "Person Timeline has dedicated responsive SVG styling");
console.log("Documentation entry-point, image-caption and Person Timeline integration regression checks passed.");

assert.ok(viewerApp.includes('spouse_death_event_label: \"Death of spouse\"') && viewerApp.includes('children_death_event_label: \"Death of child\"') && viewerApp.includes('parents_death_event_label: \"Death of parent\"'), 'new-project defaults include spouse and child death timeline labels');

// OGF 1.4.1 generated identifiers are type-qualified plain IDs; references
// are explicitly delimited and both new and imported IDs remain resolvable.
assert.ok(viewerApp.includes('Individual: "individual"') && viewerApp.includes('Family: "family"') && viewererAppHasReferenceFallback(), "new records use descriptive IDs and reference links resolve plain-ID targets");
assert.ok(viewerApp.includes('reference.slice(1, -1) === targetId') && viewerApp.includes('reference === targetId'), "Referenced In backlinks match @plain-id@ references and legacy exact IDs");
const relationshipHelperStart = viewerApp.indexOf("function getRelationshipTargetTypes(");
const relationshipHelperEnd = viewerApp.indexOf("\n}", relationshipHelperStart);
assert.ok(relationshipHelperStart >= 0 && relationshipHelperEnd > relationshipHelperStart, "relationship target helper is present");
const getRelationshipTargetTypes = vm.runInNewContext(
  `const state = { meta: { tree: { individual_type: "PersonRecord", family_type: "UnionRecord", family: { partners: ["partner_a", "partner_b"], children: ["offspring"] } } } }; ${viewerApp.slice(relationshipHelperStart, relationshipHelperEnd + 2)}; getRelationshipTargetTypes`,
);
assert.deepEqual(Array.from(getRelationshipTargetTypes("partner_a", "UnionRecord")), ["PersonRecord"], "configured custom partner field offers configured Individual type");
assert.deepEqual(Array.from(getRelationshipTargetTypes("partner_b", "UnionRecord")), ["PersonRecord"], "second configured custom partner field offers configured Individual type");
assert.deepEqual(Array.from(getRelationshipTargetTypes("offspring", "UnionRecord")), ["PersonRecord"], "configured custom child field offers configured Individual type");
assert.equal(getRelationshipTargetTypes("partner_a", "Family"), null, "configured fields are scoped to the configured Family record type");
assert.equal(getRelationshipTargetTypes("husband_id", "UnionRecord"), null, "an _id suffix alone does not imply a relationship");
assert.equal(getRelationshipTargetTypes("husb", "UnionRecord"), null, "GEDCOM field names are not hardcoded relationship fallbacks");
assert.equal(getRelationshipTargetTypes("source_id", "Individual"), null, "unconfigured source-like fields remain ordinary values");
assert.ok(viewerApp.includes("selectableReferences.set(choiceLabel, reference)"), "relationship suggestions display readable record names but store canonical @ID@ references");
assert.ok(viewerApp.includes("option.label = choiceLabel"), "relationship autocomplete labels use readable names rather than reference IDs");
assert.ok(!viewerApp.includes("option.label = reference"), "relationship autocomplete does not expose @ID@ as the suggestion label");
assert.ok(!viewerApp.includes("/(?:^|_)id$/"), "relationship detection does not infer semantics from _id suffixes");
function viewererAppHasReferenceFallback() { return viewerApp.includes('docMap[token] || docMap[innerId]'); }
const idGeneratorStart = viewerApp.indexOf("function nextRecordId(type) {");
const idGeneratorEnd = viewerApp.indexOf("\n}", idGeneratorStart);
assert.ok(idGeneratorStart >= 0 && idGeneratorEnd > idGeneratorStart, "record ID generator is present");
const nextRecordId = vm.runInNewContext(
  `const idCounters = Object.create(null); const state = { docs: [{id: "individual-2"}, {id: "@I3@"}, {id: "family-4"}] }; ${viewerApp.slice(idGeneratorStart, idGeneratorEnd + 2)}; nextRecordId`,
);
assert.equal(nextRecordId("Individual"), "individual-3", "Individual sequence scans existing plain IDs without confusing GEDCOM IDs");
assert.equal(nextRecordId("Family"), "family-5", "Family sequence is independent");
assert.equal(nextRecordId("Source"), "source-1", "Source sequence starts independently");
assert.equal(nextRecordId("Individual"), "individual-4", "deleted or previously allocated IDs are not reused in-session");
const treeSource = fs.readFileSync(path.join(__dirname, "../js/ogf-tree.js"), "utf8");
const timelineSource = fs.readFileSync(path.join(__dirname, "../js/ogf-timeline.js"), "utf8");
assert.ok(treeSource.includes('docsById.has(token) ? token : token.slice(1, -1)'), "tree relationships resolve both exact imported IDs and plain OGF IDs");
assert.ok(timelineSource.includes('docsById.has(token) ? token : token.slice(1, -1)'), "timeline relationships resolve both exact imported IDs and plain OGF IDs");


// Tree navigation performance: selecting a node already in the current graph
// must not rebuild the relationship adapter or rerun the Dagre/SVG renderer.
const treeNavigationStart = treeSource.indexOf("  function navigateToRecord(id) {");
const treeNavigationEnd = treeSource.indexOf("\n  function selectNode(id)", treeNavigationStart);
assert.ok(treeNavigationStart >= 0 && treeNavigationEnd > treeNavigationStart, "tree navigation function is present");
const treeNavigation = treeSource.slice(treeNavigationStart, treeNavigationEnd);
assert.ok(treeNavigation.includes("const alreadyRendered = !!graph?.hasNode(id)"), "tree navigation detects records already in the rendered graph");
assert.ok(treeNavigation.includes("if (alreadyRendered)"), "existing graph nodes use the fast selection path");
assert.ok(treeNavigation.includes("applySelection()") && treeNavigation.includes("centerNode(id)"), "fast selection updates the selected node and centers it without rebuilding the graph");
assert.ok(!treeNavigation.slice(treeNavigation.indexOf("if (alreadyRendered)"), treeNavigation.indexOf("} else if (treeIsCovered)")).includes("renderTree("), "selecting an existing graph node does not rerender the tree");
assert.ok(treeSource.includes("function buildGraph(startId, adapter = buildAdapterData())"), "graph construction accepts a prebuilt relationship adapter");
assert.ok(treeSource.includes("function renderTree(resetZoom = true, adapterOverride = null)") && treeSource.includes("buildGraph(selectedId, adapter)"), "tree rendering reuses one adapter instead of rescanning all records");
assert.ok(viewerApp.includes("selectRecord: (id, options = {})") && viewerApp.includes("if (!options.skipDirectory) renderDirectory()"), "tree selection can refresh the record card without rebuilding the hidden directory");
assert.ok(treeNavigation.includes("app.selectRecord(id, { skipDirectory: true })"), "tree navigation opts out of redundant directory rendering");

#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { explainDate } = require("../js/date-phrasing.js");
const viewerAppPath = path.join(__dirname, "../js/open-genealogy-format.js");
const viewerAppSourceForHelper = fs.readFileSync(viewerAppPath, "utf8");
const typeFilterStart = viewerAppSourceForHelper.indexOf("const BUILT_IN_RECORD_TYPES = new Set(");
const typeFilterEnd = viewerAppSourceForHelper.indexOf("\n}", typeFilterStart);
assert.ok(typeFilterStart >= 0 && typeFilterEnd > typeFilterStart, "dictionary record-type filter is present");
const isDictionaryFieldAvailableForRecordType = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(typeFilterStart, typeFilterEnd + 2)}\nisDictionaryFieldAvailableForRecordType`
);
assert.equal(isDictionaryFieldAvailableForRecordType({}, "Individual"), true, "unmarked dictionary fields default to Individual");
assert.equal(isDictionaryFieldAvailableForRecordType({}, "Family"), false, "unmarked fields are not offered for other built-in record types");
assert.equal(isDictionaryFieldAvailableForRecordType({ recordTypes: ["Family"] }, "Family"), true, "Family fields are offered for Family records");
assert.equal(isDictionaryFieldAvailableForRecordType({ recordTypes: ["Individual", "Submitter"] }, "Submitter"), true, "the shared name field is offered for Submitter records");
assert.equal(isDictionaryFieldAvailableForRecordType({ recordTypes: ["Family"] }, "Individual"), false, "Family-only fields are excluded from Individual choices");
assert.equal(isDictionaryFieldAvailableForRecordType({ recordTypes: ["Individual", "Family", "Source"] }, "Source"), true, "shared fields are offered to every declared type");
assert.equal(isDictionaryFieldAvailableForRecordType({ recordTypes: ["all"] }, "Repository"), true, "all-type fields are offered to every built-in type");
assert.equal(isDictionaryFieldAvailableForRecordType({ recordTypes: ["Family"] }, "CustomRecord"), true, "custom record types remain unrestricted");
assert.ok(viewerAppSourceForHelper.includes("definition?.record_types"), "dictionary object definitions expose optional record_types metadata");
assert.ok(viewerAppSourceForHelper.includes('const raw = String(definition ? (definition.label ?? "") : (e.value ?? ""))'), "dictionary labels are read from structured definitions instead of stringifying objects");
assert.ok(viewerAppSourceForHelper.includes("raw.split(/\\s+[—–-]\\s+/)"), "dictionary labels and descriptions split on whitespace-surrounded dashes");

assert.ok(/recordTypes,\s*values: valuesEntry/.test(viewerAppSourceForHelper), "parsed dictionary entries retain their record-type guidance");

// Exercise the real GEDCOM converter, not just the record-type filter. Fields
// shared by records must advertise every source record type in the generated
// dictionary, while source-specific fields must remain scoped to their type.
const gedcomConverterStart = viewerAppSourceForHelper.indexOf("function convertGedcomToOgf(");
const gedcomConverterEnd = viewerAppSourceForHelper.indexOf("\n}\n\n// Batch Key Replacer Logic", gedcomConverterStart);
assert.ok(gedcomConverterStart >= 0 && gedcomConverterEnd > gedcomConverterStart, "GEDCOM converter is available for import regressions");
const convertGedcomToOgf = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(gedcomConverterStart, gedcomConverterEnd + 2)}\nconvertGedcomToOgf`,
  { serializeYamlStream: docs => JSON.stringify(docs), state: { meta: {} } }
);
const importedGedcom = convertGedcomToOgf(`0 HEAD
1 SOUR Test
0 @I1@ INDI
1 NAME John /Doe/
1 SOUR @S1@
1 EVEN
2 TYPE Military
2 DATE 1944
1 EVEN
2 TYPE Civil
2 DATE 1945
0 @I2@ INDI
1 NAME Jane /Doe/
0 @F1@ FAM
1 HUSB @I1@
1 WIFE @I2@
1 MARR
2 DATE 1940
1 SOUR @S1@
0 @S1@ SOUR
1 TITL Census register
0 TRLR`);
const importedDocs = JSON.parse(importedGedcom);
const importedDictionary = importedDocs.find(doc => doc.id === "@dictionary@");
const importedDefinitions = Object.fromEntries(importedDictionary.entries.map(entry => [entry.key, entry.value]));
assert.deepEqual(Array.from(importedDefinitions.name.record_types), ["Individual"], "Individual-only GEDCOM fields are scoped to Individual");
assert.deepEqual(Array.from(importedDefinitions.husb.record_types), ["Family"], "Family relationship fields are scoped to Family");
assert.deepEqual(Array.from(importedDefinitions.marr_date.record_types), ["Family"], "Family event fields are scoped to Family");
assert.deepEqual(Array.from(importedDefinitions.titl.record_types), ["Source"], "Source fields are scoped to Source");
assert.deepEqual(
  Array.from(importedDefinitions.sour.record_types).sort(),
  ["Family", "Individual"],
  "a GEDCOM field used by multiple record types advertises all of them"
);
assert.deepEqual(
  Array.from(importedDefinitions["even.type"].record_types),
  ["Individual"],
  "nested dictionary paths retain the type of the record containing them"
);

// Dictionary editor interactions and saved output are covered by Playwright in test-browser-smoke.js.\n// Keep this file focused on parser and data-transformation behaviour.


assert.ok(viewerAppSourceForHelper.includes("function parseYamlStream(text)"), "YAML stream parser is present");
assert.ok(viewerAppSourceForHelper.includes("function serializeYamlStream(docs)"), "YAML stream serializer is present");
const yamlParserStart = viewerAppSourceForHelper.indexOf("function parseInlineYamlValue(");
const yamlParserEnd = viewerAppSourceForHelper.indexOf("\nfunction serializeYamlStream(", yamlParserStart);
assert.ok(yamlParserStart >= 0 && yamlParserEnd > yamlParserStart, "YAML parser helpers are available for grouping regression tests");
const yamlParser = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(yamlParserStart, yamlParserEnd)}\n({ parseYamlStream })`,
  { unquote: value => value.replace(/^["']|["']$/g, "") }
);
const groupedDictionary = yamlParser.parseYamlStream(`---
id: "@dictionary@"
type: Dictionary

# Identity
name:
  label: "Full name"
  record_types:
    - Individual
given_name: "Given name"

# Birth
birth_date: "Date of birth"
birth_place: "Place of birth"
`)[0];
const groupByKey = Object.fromEntries(groupedDictionary.entries.map(entry => [entry.key, entry.group]));
assert.equal(groupByKey.name, groupByKey.given_name, "fields within one blank-line section stay together after a nested value");
assert.equal(groupByKey.birth_date, groupByKey.birth_place, "fields within the next blank-line section stay together");
assert.notEqual(groupByKey.given_name, groupByKey.birth_date, "blank lines after nested YAML values start a new dictionary section");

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

// Coordinate links use the Google Maps place URL form and the same 18z zoom
// level as the GEDCOM-to-SVG reference supplied for this behaviour.
const mapsUrlStart = viewerAppSourceForHelper.indexOf("function googleMapsPlaceUrl(");
const mapsUrlEnd = viewerAppSourceForHelper.indexOf("\n}", mapsUrlStart);
assert.ok(mapsUrlStart >= 0 && mapsUrlEnd > mapsUrlStart, "Google Maps place URL helper is present");
const googleMapsPlaceUrl = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(mapsUrlStart, mapsUrlEnd + 2)}\ngoogleMapsPlaceUrl`
);
assert.equal(
  googleMapsPlaceUrl(50.857550854488096, 20.622796707655276),
  "https://www.google.com/maps/place/50.857550854488096,20.622796707655276/@50.857550854488096,20.622796707655276,18z",
  "coordinate links use the Google Maps place path and 18z zoom"
);

// Display-field templates support explicit left-to-right fallback alternatives.
const displayHelperStart = viewerAppSourceForHelper.indexOf("function displayFieldValue(");
const displayHelperEnd = viewerAppSourceForHelper.indexOf("\n}\n\n// Relationship suggestions", displayHelperStart);
assert.ok(displayHelperStart >= 0 && displayHelperEnd > displayHelperStart, "display-template helpers are present");
const displayHelpers = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(displayHelperStart, displayHelperEnd + 2)}\n({ displayFieldValue, resolveDisplayTemplate })`
);
const displayPeople = {
  "@husband@": { map: { name: "Feliks" } },
  "@wife@": { map: { name: "Anna Amerek-Karnia" } }
};
const firstMarriage = { map: { husband_id: "@husband@", wife_id: "@wife@", wife_name: "Anna Amerek" } };
const secondMarriage = { map: { husband_id: "@husband@", wife_id: "@wife@", wife_name: "Anna Amerek-Karnia" } };
const familyTemplate = "{$husband_id.name} & {wife_name || $wife_id.name}";
assert.equal(displayHelpers.resolveDisplayTemplate(firstMarriage, familyTemplate, displayPeople), "Feliks & Anna Amerek", "family-specific wife name takes precedence");
assert.equal(displayHelpers.resolveDisplayTemplate(secondMarriage, familyTemplate, displayPeople), "Feliks & Anna Amerek-Karnia", "a later family can retain a later name");
assert.equal(displayHelpers.resolveDisplayTemplate({ map: { husband_id: "@husband@", wife_id: "@wife@", wife_name: "  " } }, familyTemplate, displayPeople), "Feliks & Anna Amerek-Karnia", "empty override falls back to referenced individual");
assert.equal(displayHelpers.resolveDisplayTemplate({ map: { husband_id: "@husband@", wife_id: "@missing@" } }, "{wife_name || $wife_id.name || unknown_name}", displayPeople), "", "all unresolved alternatives contribute no text");
assert.equal(displayHelpers.resolveDisplayTemplate({ map: { value: 0 } }, "{value || missing}", displayPeople), "0", "zero is a valid display value, not a fallback trigger");
assert.equal(displayHelpers.resolveDisplayTemplate({ map: { wife_name: "Anna" } }, "{missing || wife_name || other}", displayPeople), "Anna", "multiple alternatives resolve left to right");
const defaultMetaSource = fs.readFileSync(path.join(__dirname, "../defaults/meta.yaml"), "utf8");
assert.ok(
  defaultMetaSource.includes('family_display_field: "{$wife.name} & {$husb.name}"'),
  "starter metadata uses the same husb/wife relationship keys as the built-in viewer defaults"
);
const simpleFamilyPeople = {
  "@H1@": { id: "@H1@", type: "Individual", map: { name: "Husband Name" } },
  "@W1@": { id: "@W1@", type: "Individual", map: { name: "Wife Name" } }
};
const simpleFamily = { id: "@F1@", type: "Family", map: { husb: "@H1@", wife: "@W1@" } };
assert.equal(
  displayHelpers.resolveDisplayTemplate(simpleFamily, "{$wife.name} & {$husb.name}", simpleFamilyPeople),
  "Wife Name & Husband Name",
  "default Family display template resolves both newly created husb and wife references"
);


// Reference labels use a field-specific display template while retaining the
// original target record and its navigation identity.
const referenceLabelStart = viewerAppSourceForHelper.indexOf("function getConfiguredReferenceDisplay(");
const referenceLabelEnd = viewerAppSourceForHelper.indexOf("\n}\n\nfunction appendLinkedText", referenceLabelStart);
assert.ok(referenceLabelStart >= 0 && referenceLabelEnd > referenceLabelStart, "generic reference-label resolver is present");
const referenceLabelResolver = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(referenceLabelStart, referenceLabelEnd + 2)}\ngetReferenceDisplayLabel`,
  {
    state: { meta: { reference_display: [{ field: "wife_id", display: "{wife_name || $wife_id.name}" }] } },
    resolveDisplayTemplate: displayHelpers.resolveDisplayTemplate,
    getRecordTitle: target => target.map.name
  }
);
assert.equal(referenceLabelResolver(firstMarriage, "wife_id", displayPeople["@wife@"], displayPeople), "Anna Amerek", "reference link label uses family-specific override");
assert.equal(referenceLabelResolver({ map: { wife_id: "@wife@" } }, "wife_id", displayPeople["@wife@"], displayPeople), "Anna Amerek-Karnia", "reference link label falls back to target title");
const individualReferenceResolver = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(referenceLabelStart, referenceLabelEnd + 2)}\ngetReferenceDisplayLabel`,
  {
    state: { meta: { individual_display_field: "{display_name}", reference_display: [{ field: "submitter_ref", display: "{submitter_label}" }] } },
    resolveDisplayTemplate: displayHelpers.resolveDisplayTemplate,
    getRecordTitle: target => target.type === "Individual" ? "Michał Amerek" : "Submitter label"
  }
);
const individualOne = { id: "@I1@", type: "Individual", map: { display_name: "Michał Amerek" } };
const individualTwo = { id: "@I2@", type: "Individual", map: { display_name: "Bernadeta Amerek" } };
const submitterWithNestedPersonRef = {
  id: "@U1@",
  type: "Submitter",
  map: {
    arbitrary_field_name: { nested_value: "Provided by @I1@" },
    submitter_label: "Wrong submitter label"
  }
};
const submitterDocMap = { "@I1@": individualOne, "@I2@": individualTwo, "@U1@": submitterWithNestedPersonRef };
assert.equal(
  individualReferenceResolver(
    { type: "Individual", map: { submitter_label: "Wrong submitter label" } },
    "submitter_ref",
    submitterWithNestedPersonRef,
    submitterDocMap
  ),
  "Michał Amerek",
  "Submitter link labels follow a uniquely referenced Individual even in an arbitrarily named nested field"
);
const submitterWithMultiplePeople = {
  id: "@U2@",
  type: "Submitter",
  map: { first_person: "@I1@", second_person: ["@I2@"] , submitter_label: "Submitter fallback" }
};
assert.equal(
  individualReferenceResolver(
    { type: "Individual", map: { submitter_label: "Submitter fallback" } },
    "submitter_ref",
    submitterWithMultiplePeople,
    { ...submitterDocMap, "@U2@": submitterWithMultiplePeople }
  ),
  "Submitter fallback",
  "Submitter links do not guess when more than one distinct Individual is referenced"
);
const localizedReferenceLabelResolver = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(referenceLabelStart, referenceLabelEnd + 2)}\ngetReferenceDisplayLabel`,
  {
    state: { meta: { reference_display: [{ field: "zona_id", display: "{zona_nazwisko || $zona_id.imiona}" }] } },
    resolveDisplayTemplate: displayHelpers.resolveDisplayTemplate,
    getRecordTitle: target => target.map.name
  }
);
const localizedFamily = { map: { zona_id: "@wife@", zona_nazwisko: "Anna Amerek" } };
assert.equal(localizedReferenceLabelResolver(localizedFamily, "zona_id", displayPeople["@wife@"], displayPeople), "Anna Amerek", "canonical reference_display config binds localized user field by field value");
assert.equal(localizedReferenceLabelResolver({ map: { zona_id: "@wife@" } }, "zona_id", displayPeople["@wife@"], displayPeople), "Anna Amerek-Karnia", "localized reference display falls back to target title");
const supportFieldStart = viewerAppSourceForHelper.indexOf("function isReferenceLabelSupportField(");
const supportFieldEnd = viewerAppSourceForHelper.indexOf("\n}\n\nfunction getReferenceDisplayLabel", supportFieldStart);
assert.ok(supportFieldStart >= 0 && supportFieldEnd > supportFieldStart, "reference label support-field helper is present");
const isReferenceLabelSupportField = vm.runInNewContext(
  `${viewerAppSourceForHelper.slice(supportFieldStart, supportFieldEnd + 2)}\nisReferenceLabelSupportField`,
  { state: { meta: { reference_display: [{ field: "wife_id", display: "{wife_name || $wife_id.name}" }] } }, displayFieldValue: displayHelpers.displayFieldValue }
);
assert.equal(isReferenceLabelSupportField(firstMarriage, "wife_name"), true, "reference label override is not rendered as a duplicate field row");
assert.equal(isReferenceLabelSupportField(firstMarriage, "wife_id"), false, "actual relationship reference remains visible");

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
  ["1845~", "About 1845"],
  ["1900?", "Possibly 1900"]
];

for (const [input, expected] of cases) {
  assert.equal(explainDate(input, meta), expected, `date phrase for ${input}`);
}
assert.equal(explainDate("13 MAY 1900", meta), null, "plain dates stay unphrased");
assert.equal(explainDate("ABT (....)", meta), null, "unreadable parenthetical source text is not treated as an approximate date");
assert.equal(explainDate("BEF (unreadable)", meta), null, "unreadable parenthetical source text is not treated as a date boundary");
assert.equal(explainDate("BET 1900 AND (....)", meta), null, "a range is not phrased when either endpoint is unreadable");
assert.equal(explainDate("ABT circa the year 1825", meta), null, "qualifiers with non-date prose are left unchanged");
assert.equal(explainDate("ABT 16 MAY 1825", meta), "About 16 MAY 1825", "qualified full GEDCOM dates remain supported");
assert.equal(explainDate("ABT 1825", { date_approx: "Circa {date}" }), "Circa 1825", "metadata templates override defaults");

// Check that the independently curated GEDCOM-style sample preserves the
// source date notation for its documented Kennedy family events.
const gedcomSample = fs.readFileSync(path.join(__dirname, "../samples/sample-en-from-gedcom.ogf.yaml"), "utf8");
for (const rawDate of ["29 MAY 1917", "12 SEP 1953", "22 NOV 1963"]) {
  assert.ok(gedcomSample.includes(rawDate), `Kennedy sample must retain ${rawDate}`);
  assert.equal(explainDate(rawDate, meta), null, `Exact GEDCOM date ${rawDate} must remain unqualified`);
}

console.log(`Date phrasing regression tests passed (${cases.length} cases + GEDCOM sample checks).`);

// Public learning-site entry points and sample-source access are part of the
// user-facing product; keep them connected as the documentation evolves.
const readme = fs.readFileSync(path.join(__dirname, "../README.md"), "utf8");
const viewerGuide = fs.readFileSync(path.join(__dirname, "../VIEWER-GUIDE.md"), "utf8");
const viewerHtml = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const viewerApp = fs.readFileSync(path.join(__dirname, "../js/open-genealogy-format.js"), "utf8");

// GEDCOM FAMC/FAMS normalization must use the tree configuration generated
// for the import, not only state.meta from a previously opened project.
assert.ok(
  viewerApp.includes('const generatedTreeConfig = outDocs[0]?.entries?.find(entry => entry.key === "tree")?.value;'),
  "GEDCOM import resolves reciprocal FAMC/FAMS fields from its newly generated @meta@ tree configuration"
);
assert.ok(
  viewerApp.includes("const treeConfig = generatedTreeConfig || state.meta?.tree || {};"),
  "GEDCOM reciprocal-family normalization has a generated-config fallback"
);
const viewerCss = fs.readFileSync(path.join(__dirname, "../css/styles.css"), "utf8");
assert.ok(viewerCss.includes("--graphCanvasBackground: var(--aura)") && viewerCss.includes("var(--graphCanvasBackground)"), "Family Tree and Source Network share the semantic graph-canvas background token");
assert.ok(viewerCss.includes("radial-gradient(var(--auraOutline) .7px, transparent .7px), var(--graphCanvasBackground)"), "Family Tree retains its subtle dotted texture over the shared gradient");
const licenseGuide = fs.readFileSync(path.join(__dirname, "../licensing/README.md"), "utf8");
assert.ok(readme.includes("https://ameros.github.io/open-genealogy-format/learn/"), "README links directly to public OGF Learn");
assert.ok(readme.includes("learn-content/"), "README identifies the Markdown source for learning pages");
assert.ok(viewerGuide.includes("https://ameros.github.io/open-genealogy-format/learn/"), "viewer help links to public OGF Learn");
const learnSamples = fs.readFileSync(path.join(__dirname, "../learn-content/samples.md"), "utf8");
assert.ok(learnSamples.includes("sample-en-repeated-events.ogf.yaml"), "OGF Learn sample catalogue links to the repeated-groups YAML sample");
assert.ok(viewerHtml.includes('href="./learn/"'), "viewer Help has a direct link to public OGF Learn");
assert.ok(!viewerHtml.includes("open-sample-yaml-btn"), "viewer has no separate current-sample YAML toolbar icon");
assert.ok(viewerApp.includes("setCurrentSampleSource(filename)"), "loading a sample enables its YAML source link");
assert.ok(viewerApp.includes("setCurrentSampleSource(null)"), "starting a new project clears the sample YAML source link");
assert.ok(!viewerHtml.includes("js/image-caption.js"), "viewer no longer loads a separate image-caption script");
assert.ok(viewerApp.includes('className = "record-image-caption"'), "record cards render configured image captions");
assert.ok(viewerApp.includes('imageCaptionEntry.value = mapping[imageCaptionEntry.value] || imageCaptionEntry.value'), "Replace keys updates the configured image-caption field");
assert.ok(viewerCss.includes(".record-image-caption") && viewerCss.includes("font-style:italic"), "image captions use italic styling");
assert.ok(viewerHtml.includes("toolbar-group--primary") && viewerHtml.includes("toolbar-group--navigation") && viewerHtml.includes("toolbar-group--actions"), "OGV 1.6.1 toolbar groups project, navigation and record/export actions");
const projectGroupStart = viewerHtml.indexOf('id="project-menu-wrap"');
const navigationGroupStart = viewerHtml.indexOf('class="toolbar-group toolbar-group--navigation"');
const actionsGroupStart = viewerHtml.indexOf('class="toolbar-group toolbar-group--actions"');
assert.ok(projectGroupStart >= 0 && projectGroupStart < navigationGroupStart && navigationGroupStart < actionsGroupStart, "toolbar follows project, navigation, actions order");
assert.ok(viewerHtml.includes('id="project-menu-btn"') && viewerHtml.includes('id="project-select-media-action"') && viewerHtml.includes('id="project-open-yaml-action"') && viewerHtml.includes('id="project-import-ged-action"'), "primary folder menu selects media, opens YAML, imports GEDCOM and lists samples");
assert.ok(viewerHtml.indexOf('id="project-select-media-action"') < viewerHtml.indexOf('id="project-open-yaml-action"') && viewerHtml.includes('First, if your files reference local images.'), "media-folder selection appears first with concise guidance");
assert.ok(viewerHtml.includes('data-sample="en-timeline"') && viewerHtml.includes('data-sample="pl"'), "project menu exposes the existing sample projects");
assert.ok(viewerHtml.includes('id="search-list-btn"') && viewerHtml.includes('id="settings-menu-btn"') && viewerHtml.includes('id="tree-view-btn"'), "navigation exposes searchable list, settings and tree");
assert.ok(viewerHtml.includes('id="settings-dictionary-action"') && viewerHtml.includes('id="settings-metadata-action"') && viewerHtml.includes('id="settings-yaml-action"') && !viewerHtml.includes('id="settings-media-action"'), "settings menu exposes dictionary, metadata and YAML without the media-folder action");
assert.ok(viewerHtml.includes('id="export-menu-btn"') && viewerHtml.includes('id="export-pdf-action"') && viewerHtml.includes('id="export-svg-action"') && viewerHtml.includes('id="export-yaml-action"'), "export menu exposes PDF, SVG without photos and YAML");
assert.ok(viewerApp.includes("setDirectoryVisible(false)") && viewerApp.includes("directory-hidden"), "selecting a record closes the searchable list and the search icon reopens it");
assert.ok(viewerHtml.includes('id="yaml-close-btn"'), "YAML editor card provides a close control");
assert.ok(viewerHtml.includes('id="add-record-menu-btn"') && viewerHtml.includes('id="add-record-menu"'), "record creation actions are grouped in an Add record menu");
for (const id of ["add-ind-btn", "add-fam-btn", "add-source-btn", "add-repository-btn", "add-submitter-btn"]) {
  assert.ok(viewerHtml.includes(`id="${id}"`), `Add record menu retains ${id}`);
}
assert.ok(viewerApp.includes("add-record-menu-btn") && viewerApp.includes("closeAddRecordMenu"), "Add record menu opens and closes while retaining existing action handlers");
assert.ok(viewerApp.includes('yaml-close-btn') && viewerApp.includes('classList.add("hidden")'), "YAML editor close control hides the editor card");
assert.ok(viewerCss.includes(".yaml-close-btn") && viewerCss.includes("border-radius:50%"), "YAML editor close control is circular");
assert.ok(viewerCss.includes("#project-menu-wrap > #project-menu") && viewerCss.includes("background:var(--auraVariant) !important") && viewerCss.includes("color:var(--onAuraVariant) !important"), "toolbar dropdowns stay aligned and use readable semantic surface tokens in dark mode");
assert.ok(viewerCss.includes("@media (max-width:760px)") && viewerCss.includes(":root[data-color-mode=\"dark\"] #ogf-tree-svg .node rect") && viewerCss.includes("fill:var(--treeNodeFace) !important"), "tree nodes remain white on the dark mobile canvas when the browser prefers dark mode");
assert.ok(!viewerHtml.includes('id="open-yaml-btn"'), "standalone Open YAML toolbar button is removed");
assert.ok(!viewerHtml.includes('id="toggle-yaml-btn"'), "separate YAML editor toolbar button is removed");
const actionsGroupHtml = viewerHtml.slice(actionsGroupStart, viewerHtml.indexOf("</header>"));
assert.ok(actionsGroupHtml.indexOf('id="viewer-help-btn"') > actionsGroupHtml.indexOf('id="export-menu-btn"'), "viewer help is the final toolbar action");
assert.ok(viewerCss.includes(".toolbar-icon--primary") && viewerCss.includes(".toolbar-icon:hover") && viewerCss.includes("flex-wrap:nowrap"), "toolbar uses transparent icon buttons, a green primary folder action and a single row");
assert.ok(viewerCss.includes(".toolbar-group--primary { margin-right:0; }"), "primary Folder menu stays adjacent to the other toolbar icon groups on desktop");
assert.ok(viewerCss.includes("margin:0 auto 0 0;"), "mobile brand stays left while toolbar action groups align together to the right");

assert.ok(viewerCss.includes("#project-menu-wrap > #project-menu") && viewerCss.includes("left:0;") && viewerCss.includes("right:auto;"), "project dropdown anchors to the Folder trigger instead of overflowing left");
assert.ok(viewerCss.includes(".toolbar-menu-label") && viewerCss.includes("background:var(--auraVariant) !important") && viewerCss.includes("color:var(--onAuraVariant) !important"), "toolbar dropdown uses readable semantic surface and foreground colours in dark mode");
assert.ok(viewerCss.includes(".brand-name-short { display:none; }") && viewerCss.includes(".brand-name-short { display:inline;"), "mobile toolbar shortens the brand to OGV");
const mobileToolbarLayout = viewerCss.indexOf("header .toolbar-group {", viewerCss.indexOf("/* Toolbar geometry is theme-independent"));
const darkThemeAfterToolbar = viewerCss.indexOf(":root[data-color-mode=\"dark\"]", mobileToolbarLayout);
assert.ok(mobileToolbarLayout >= 0 && darkThemeAfterToolbar > mobileToolbarLayout, "mobile toolbar sizing and one-row group layout are defined outside dark-mode-only rules");
assert.ok(!viewerHtml.includes('id="ogf-color-mode"') && viewerHtml.includes('id="ogf-color-theme"') && viewerCss.includes(':root[data-color-mode="dark"]'), "viewer exposes theme choice only and resolves dark mode from browser style");
assert.ok(viewerCss.includes("header .toolbar-group--primary { margin-right:0; }") && viewerCss.includes("header .toolbar-group--navigation,") && viewerCss.includes("flex-wrap:nowrap;"), "all mobile toolbar groups remain compact and unwrapped in both colour schemes");

assert.ok(viewerHtml.includes('<link rel="canonical" href="https://ameros.github.io/open-genealogy-format/">'), "viewer root declares its canonical URL");
assert.ok(licenseGuide.includes("illustrative example") && licenseGuide.includes("Yoyodyne") && licenseGuide.includes("appended at the end"), "licensing guide distinguishes the upstream example notice from the OGF notice");
assert.ok(viewerApp.includes("record-card-header--person") && viewerApp.includes("close-record-card-btn"), "person cards use the centered title header with close control");
assert.ok(viewerApp.includes("function renderDirectory({ autoSelect = true } = {})") && viewerApp.includes("renderDirectory({ autoSelect: false })"), "closing a directory-selected record returns to the list without auto-selecting the first record");
assert.ok(viewerApp.includes("const headingFields = new Set()") && viewerApp.includes("for (const key of headingFields) recordFields.delete(key)") && viewerApp.indexOf("if (state.editMode)") < viewerApp.indexOf("const headingFields = new Set()"), "read-only person cards suppress fields used in the heading while leaving the editor path intact");
assert.ok(viewerCss.includes('.record-item:hover .record-title') && viewerCss.includes('color:var(--onAction)'), "hovered searchable records use the action foreground for readable contrast on green");
assert.ok(viewerCss.includes('.record-card-tool:hover:not(:disabled)') && viewerCss.includes('filter:none;'), "person and family card tool buttons keep their compact hover surface instead of inheriting the global solid-green button hover");
assert.ok(viewerApp.includes("setDirectoryVisible(true);"), "closing a record opened from the searchable directory restores the directory panel");
assert.ok(viewerApp.includes('if (window.matchMedia?.("(max-width: 760px)").matches)') && viewerApp.includes("setDirectoryVisible(false);"), "mobile starts with the searchable directory hidden");
assert.ok(viewerApp.includes('searchListButton?.addEventListener("click"') && viewerApp.includes('setDirectoryVisible(mainLayout?.classList.contains("directory-hidden"))'), "the search toolbar button toggles the searchable directory");
assert.ok(viewerCss.includes(".card--person .card-content-layout") && viewerCss.includes("record-card-tools--left") && viewerCss.includes("record-card-tools--right"), "person card photo and fields are exposed below compact side controls");
assert.ok(viewerApp.includes("function getConfiguredImageCaption"), "image-caption lookup helper is integrated into the main viewer script");
assert.ok(!fs.existsSync(path.join(__dirname, "../docs/WRITING-OGF-YAML.md")), "superseded repository-only tutorial is removed");
assert.ok(!fs.existsSync(path.join(__dirname, "../articles/README.md")), "superseded internal article collection is removed");
assert.ok(viewerHtml.includes('id="person-timeline-modal"') && viewerHtml.includes('id="person-timeline-svg"'), "viewer provides a closable SVG Person Timeline overlay");
assert.ok(viewerHtml.includes('js/ogf-timeline.js'), "viewer loads the independent Person Timeline renderer");
assert.ok(viewerApp.includes('id="show-person-timeline-btn"') && viewerApp.includes('window.OGFTimeline?.open') && viewerApp.includes('state.meta?.tree && doc.type'), "configured Individual cards provide a Show timeline action");
assert.ok(viewerHtml.includes('value="en-timeline"') && viewerApp.includes('"en-timeline": "samples/sample-en-person-timeline.ogf.yaml"'), "Person Timeline sample is available from the sample selector");
assert.ok(viewerHtml.includes('data-sample="en-source-network"') && viewerHtml.includes('value="en-source-network"') && viewerApp.includes('"en-source-network": "samples/sample-en-source-network.ogf.yaml"'), "Source Network sample is available from both sample menus");
assert.ok(viewerHtml.includes('data-sample="en-marriage-names"') && viewerHtml.includes('value="en-marriage-names"') && viewerApp.includes('"en-marriage-names": "samples/sample-en-marriage-name-history.ogf.yaml"'), "Marriage name-history sample is available from both sample menus");
assert.ok(viewerHtml.includes('data-sample="en-naming-traditions"') && viewerHtml.includes('value="en-naming-traditions"') && viewerApp.includes('"en-naming-traditions": "samples/sample-en-naming-traditions.ogf.yaml"'), "Naming traditions sample is available from both sample menus");
assert.ok(viewerApp.includes('options.path === "tree.individual.additional_dates"') && viewerApp.includes('{ date: "", event_label: "", event_field: "" }'), "metadata editor creates object-shaped additional date items from an empty list");
const timelineModule = fs.readFileSync(path.join(__dirname, "../js/ogf-timeline.js"), "utf8");
assert.ok(timelineModule.includes("individualConfig.additional_dates") && timelineModule.includes("familyConfig.marriage") && timelineModule.includes("familyConfig.children") && timelineModule.includes("spouse_death_event_label") && timelineModule.includes("children_death_event_label") && timelineModule.includes("parents_death_event_label") && timelineModule.includes("event_field"), "Person Timeline follows configured additional dates, marriages and child links");
assert.ok(viewerApp.includes('additional_dates: []') && viewerApp.includes('children_birth_event_label: "Child born"'), "new-project and GEDCOM import defaults include Person Timeline configuration");
assert.ok(timelineModule.includes("d3.zoom()") && timelineModule.includes("fitToView"), "Person Timeline supports SVG zoom, pan and reset-to-fit");
assert.ok(timelineModule.includes("const isNarrowViewport = window.matchMedia('(max-width: 760px)').matches") && timelineModule.includes("isNarrowViewport ? heightScale : Math.min(widthScale, heightScale)"), "mobile timeline initial fit prioritises readable height instead of fitting the full chronological width");
assert.ok(viewerHtml.includes('title="Reset timeline view"') && viewerHtml.includes('class="icon-maximize"'), "timeline fit action is presented as a compact reset-view icon");
assert.ok(viewerCss.includes(".person-timeline-modal") && viewerCss.includes(".timeline-event-card"), "Person Timeline has dedicated responsive SVG styling");
console.log("Documentation entry-point, image-caption and Person Timeline integration regression checks passed.");

assert.ok(viewerApp.includes('spouse_death_event_label: \"Death of spouse\"') && viewerApp.includes('children_death_event_label: \"Death of child\"') && viewerApp.includes('parents_death_event_label: \"Death of parent\"'), 'new-project defaults include spouse and child death timeline labels');

// OGF 1.4.1 generated identifiers are type-qualified plain IDs; references
// are explicitly delimited and both new and imported IDs remain resolvable.
assert.ok(viewerApp.includes("window.OGFRecordIds.nextRecordId(type, state.docs, idCounters)") && viewererAppHasReferenceFallback(), "new records use the shared ID helper and reference links resolve wrapped or plain-ID targets");
assert.ok(viewerApp.includes('reference.slice(1, -1) === targetId') && viewerApp.includes('reference === targetId'), "Referenced In backlinks match @plain-id@ references and legacy exact IDs");
assert.ok(viewerApp.includes('blDiv.innerHTML = `<h4>Incoming references</h4>') && viewerApp.includes('`${formatKeyLabel(bl.key)}: ${getRecordTitle(bl.from, docMap)}`'), "incoming reference labels use neutral colon separators rather than English prepositions");
assert.ok(viewerApp.includes('`📍 Google Maps: ${label}`') && !viewerApp.includes('Open coordinates in Google Maps'), "coordinate links use a neutral label-value construction");
assert.ok(viewerApp.includes('Compatibility mode: data loaded.'), "compatibility status uses a neutral label-value construction");
const sourceNetworkModule = fs.readFileSync(path.join(__dirname, "../js/ogf-network.js"), "utf8");
assert.ok(sourceNetworkModule.includes("t('Source connections: {count}'") && sourceNetworkModule.includes("t('Incoming reference')") && sourceNetworkModule.includes("t('Outgoing reference')") && sourceNetworkModule.includes("t('Source references: none')"), "Source Network uses translated neutral count and directional reference labels");
assert.ok(sourceNetworkModule.includes("t('Records: {records} · Source references: {references}. Select a node to re-centre; scroll or pinch to zoom.'"), "Source Network status uses translated label-value pairs");
assert.ok(fs.readFileSync(path.join(__dirname, "../js/ogf-tree.js"), "utf8").includes('Tree configuration required:'), "Tree View configuration status avoids English preposition-based phrasing");
assert.ok(fs.readFileSync(path.join(__dirname, "../js/ogf-timeline.js"), "utf8").includes('Events: ${ownCount} · Linked families:'), "Person Timeline status uses label-value pairs");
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
const recordIdHelpers = require("../js/ogf-record-ids.js");
const gedcomIdCounters = Object.create(null);
const gedcomIds = [
  { id: "@I2@", type: "Individual" }, { id: "@I9@", type: "Individual" },
  { id: "@F4@", type: "Family" }, { id: "@S12@", type: "Source" },
  { id: "@R3@", type: "Repository" }, { id: "@U2@", type: "Submitter" }
];
assert.equal(recordIdHelpers.nextRecordId("Individual", gedcomIds, gedcomIdCounters), "@I10@", "GEDCOM-style Individual IDs continue from the maximum numeric suffix");
assert.equal(recordIdHelpers.nextRecordId("Family", gedcomIds, gedcomIdCounters), "@F5@", "GEDCOM-style Family IDs use an independent sequence");
assert.equal(recordIdHelpers.nextRecordId("Source", gedcomIds, gedcomIdCounters), "@S13@", "GEDCOM-style Source IDs continue independently");
assert.equal(recordIdHelpers.nextRecordId("Repository", gedcomIds, gedcomIdCounters), "@R4@", "GEDCOM-style Repository prefix is recognized");
assert.equal(recordIdHelpers.nextRecordId("Submitter", gedcomIds, gedcomIdCounters), "@U3@", "GEDCOM-style Submitter prefix is recognized");

const yamlIdCounters = Object.create(null);
const yamlIds = [
  { id: "person_0007", type: "Individual" },
  { id: "person_0012", type: "Individual" },
  { id: "family_004", type: "Family" }
];
assert.equal(recordIdHelpers.nextRecordId("Individual", yamlIds, yamlIdCounters), "person_0013", "YAML imports retain their type-specific prefix, separator and zero-padding");
assert.equal(recordIdHelpers.nextRecordId("Family", yamlIds, yamlIdCounters), "family_005", "Each record type continues its own imported numeric sequence");

const inferredTypeNameCounters = Object.create(null);
assert.equal(recordIdHelpers.nextRecordId("Family", [{ id: "individual-8", type: "Individual" }], inferredTypeNameCounters), "family-1", "A recognizable full-type naming convention is applied to record types not yet present");

const inferredUnknownCounters = Object.create(null);
assert.equal(recordIdHelpers.nextRecordId("Individual", [{ id: "P0003", type: "Individual" }, { id: "P0004", type: "Individual" }], inferredUnknownCounters), "P0005", "An unfamiliar but consistent per-type prefix is retained");
const samePrefixCounters = Object.create(null);
assert.equal(recordIdHelpers.nextRecordId("Individual", [
  { id: "P3", type: "Individual" }, { id: "P99", type: "Family" }
], samePrefixCounters), "P4", "Numeric maxima are calculated independently for each record type");


const ambiguousCounters = Object.create(null);
assert.equal(recordIdHelpers.nextRecordId("Individual", [{ id: "@I4@", type: "Individual" }, { id: "individual-9", type: "Individual" }], ambiguousCounters), "@I5@", "Ambiguous per-type patterns fall back to the GEDCOM-inspired convention");

const fallbackCounters = Object.create(null);
assert.equal(recordIdHelpers.nextRecordId("Individual", [], fallbackCounters), "@I1@", "An empty project starts with the GEDCOM-inspired Individual prefix");
assert.equal(recordIdHelpers.nextRecordId("Family", [], fallbackCounters), "@F1@", "An empty project starts an independent Family sequence");

const deletedIdCounters = Object.create(null);
const firstAllocated = recordIdHelpers.nextRecordId("Individual", [{ id: "@I1@", type: "Individual" }], deletedIdCounters);
assert.equal(firstAllocated, "@I2@", "The next ID follows the current maximum");
assert.equal(recordIdHelpers.nextRecordId("Individual", [{ id: "@I1@", type: "Individual" }], deletedIdCounters), "@I3@", "IDs allocated in the current session are not reused after deletion");
recordIdHelpers.resetCounters(deletedIdCounters);
assert.equal(recordIdHelpers.nextRecordId("Individual", [{ id: "@I1@", type: "Individual" }], deletedIdCounters), "@I2@", "Loading another project resets the per-session high-water mark");
const treeSource = fs.readFileSync(path.join(__dirname, "../js/ogf-tree.js"), "utf8");
assert.ok(treeSource.includes("getVisibleRecordIds: () => graph && currentAdapter"), "Family Tree exposes IDs in its latest rendered graph");
assert.ok(!viewerHtml.includes('id="yaml-export-modal"') && viewerHtml.includes('<option value="yaml">OGF YAML — displayed tree</option>'), "displayed-tree YAML is offered in the Family Tree export dialog, not the general project menu");
assert.ok(viewerApp.includes('downloadYamlFile(yaml, filename)') && viewerApp.includes('downloadYamlFile(getSelectedYamlSource(docs), filename)'), "general YAML download and displayed-tree YAML export use separate scopes");
const yamlSelectionStart = viewerApp.indexOf("function collectYamlReferenceIds(");
const yamlSelectionEnd = viewerApp.indexOf("\nfunction serializeYamlStream(", yamlSelectionStart);
assert.ok(yamlSelectionStart >= 0 && yamlSelectionEnd > yamlSelectionStart, "displayed-tree YAML selection helpers are present");
const yamlSelectionHelpers = vm.runInNewContext(
  `${viewerApp.slice(yamlSelectionStart, yamlSelectionEnd)}\n({ collectYamlReferenceIds, selectDisplayedTreeDocs })`,
  { Set, Map, Array, Object, String }
);
const exportFixture = [
  { id: "@meta@", type: "Meta", map: {} },
  { id: "@dictionary@", type: "Dictionary", map: {} },
  { id: "@P1@", type: "Individual", map: { source: "@S1@" } },
  { id: "@F1@", type: "Family", map: { husband: "@P1@", children: ["@P2@"] } },
  { id: "@P2@", type: "Individual", map: { name: "Displayed child" } },
  { id: "@S1@", type: "Source", map: { repository: "@R1@", cited_person: "@P9@" } },
  { id: "@R1@", type: "Repository", map: { name: "Archive" } },
  { id: "@P9@", type: "Individual", map: { name: "Outside person" } },
  { id: "@F9@", type: "Family", map: { husband: "@P9@" } }
];
const displayedExportDocs = yamlSelectionHelpers.selectDisplayedTreeDocs(
  exportFixture, ["@P1@", "@F1@", "@P2@"],
  { tree: { individual_type: "Individual", family_type: "Family" } }
);
assert.deepEqual(
  displayedExportDocs.map(doc => doc.id),
  ["@meta@", "@dictionary@", "@P1@", "@F1@", "@P2@", "@S1@", "@R1@"],
  "displayed-tree YAML export includes configuration and linked support records without expanding to outside family branches"
);

const timelineSource = fs.readFileSync(path.join(__dirname, "../js/ogf-timeline.js"), "utf8");
assert.ok(treeSource.includes("icon:'♥'") && treeSource.includes("icon:'🕊'"), 'tree event markers use lightweight text glyphs for birth and the new dove');
assert.ok(treeSource.includes("icon:'⚭'") && treeSource.includes("text:marriageDate") && !treeSource.includes("icon:'⚮'"), 'Family Tree nodes show the marriage date without place or divorce details');
assert.ok(treeSource.includes("genderIcon=genderClass==='male'?'♂':genderClass==='female'?'♀':''"), 'gender markers retain the original Unicode symbols');
assert.ok(treeSource.includes("icon:'⩍'"), 'burial marker retains the original tombstone glyph');
assert.ok(treeSource.includes("['🕊', '🕊']"), 'standalone SVG export preserves the dove marker');
assert.ok(viewerHtml.includes('css/lucide-icons.css') && viewerHtml.includes('icon-folder-open'), 'viewer uses the local static Lucide icon font');
assert.ok(!viewerHtml.includes('js/ogv-icons.js') && !viewerHtml.includes('unpkg.com/lucide'), 'viewer does not load runtime Lucide JavaScript');
assert.ok(!fs.existsSync(path.join(__dirname, '../js/ogv-icons.js')), 'runtime icon observer module is removed');
assert.ok(viewerCss.includes('icon-') && fs.existsSync(path.join(__dirname, '../css/lucide-icons.css')), 'curated Lucide icon font CSS is bundled locally');
assert.ok(treeSource.includes('docsById.has(token) ? token : token.slice(1, -1)'), "tree relationships resolve both exact imported IDs and plain OGF IDs");
assert.ok(timelineSource.includes('docsById.has(token) ? token : token.slice(1, -1)'), "timeline relationships resolve both exact imported IDs and plain OGF IDs");


// Tree navigation: every selection must rebuild the visible subgraph around
// the newly selected record, while reusing the relationship adapter.
const treeNavigationStart = treeSource.indexOf("  function navigateToRecord(id) {");
const treeNavigationEnd = treeSource.indexOf("\n  function selectNode(id)", treeNavigationStart);
assert.ok(treeNavigationStart >= 0 && treeNavigationEnd > treeNavigationStart, "tree navigation function is present");
const treeNavigation = treeSource.slice(treeNavigationStart, treeNavigationEnd);
assert.ok(treeNavigation.includes("const adapter = currentAdapter || buildAdapterData()"), "tree navigation reuses the current relationship adapter");
assert.ok(treeNavigation.includes("renderTree(false, adapter)") && treeNavigation.includes("centerNode(id)"), "selecting a record rebuilds and centers the visible tree around it");
assert.ok(treeNavigation.includes("pendingTreeRender = true") && treeNavigation.includes("tree-details-open"), "mobile navigation defers rendering while the tree pane is hidden");
assert.ok(treeSource.includes("function buildGraph(startId, adapter = buildAdapterData())"), "graph construction accepts a prebuilt relationship adapter");
assert.ok(treeSource.includes("function renderTree(resetZoom = true, adapterOverride = null)") && treeSource.includes("buildGraph(selectedId, adapter)"), "tree rendering reuses one adapter instead of rescanning all records");
assert.ok(viewerApp.includes("selectRecord: (id, options = {})") && viewerApp.includes("if (!options.skipDirectory) renderDirectory()"), "tree selection can refresh the record card without rebuilding the hidden directory");
assert.ok(treeNavigation.includes("app.selectRecord(id, { skipDirectory: true })"), "tree navigation opts out of redundant directory rendering");


// OGV 1.6.1 close controls: one visible close action per panel, with a shared style.
assert.ok(viewerCss.includes(".tree-panel-close {\n  display:none !important;"), "the duplicate inspector-pane close button is hidden");
assert.ok(viewerApp.includes('document.getElementById("tree-card-close")?.click();'), "the visible record-card close button reuses the tree's hide-details behavior");
assert.ok(treeSource.includes("hideDetails()") && treeSource.includes("window.OGFTree?.hideDetails();"), "the record-card close action invokes the tree hide-details API directly");
assert.ok(viewerApp.includes("window.OGFTree?.hideDetails?.()"), "the visible record-card close button does not depend on clicking a hidden proxy control");
assert.ok(viewerCss.includes(".tree-close-btn,\n.person-timeline-controls #close-person-timeline-btn,\n.record-card-tool#close-record-card-btn"), "tree, timeline and record-card close buttons share one visual rule");
assert.ok(viewerCss.includes("color:var(--action) !important;") && viewerCss.includes("background:var(--actionSoft) !important;"), "unified close controls use the green action colour and matching hover surface");


// OGV static Lucide font integration: no runtime JS or DOM observer.
const iconSources = viewerHtml + viewerApp;
assert.ok(!/data-lucide=/.test(iconSources), "runtime Lucide placeholders are removed");
assert.ok(iconSources.includes('class="icon-folder-open"'), "application markup uses static Lucide font classes");
assert.ok(viewerHtml.includes('css/lucide-icons.css'), "local curated Lucide stylesheet is loaded");
assert.ok(!viewerHtml.includes('unpkg.com/lucide') && !viewerHtml.includes('ogv-icons.js'), "no Lucide CDN or runtime helper is loaded");
assert.ok(!fs.existsSync(path.join(__dirname, "../js/ogv-icons.js")), "MutationObserver icon helper is removed");
assert.ok(fs.existsSync(path.join(__dirname, "../assets/lucide/lucide.woff2")), "local Lucide font file is bundled");



// OGF 1.7.0 Source Network: evidence graph is separate from the family tree,
// uses recursive source-reference paths, and deliberately excludes repositories.
const networkSource = fs.readFileSync(path.join(__dirname, "../js/ogf-network.js"), "utf8");
assert.ok(viewerHtml.includes('id="tree-view-btn"') && viewerHtml.includes('id="source-network-overlay"') && viewerHtml.includes('js/ogf-network.js'), "Source Network reuses the existing Tree toolbar action and has its own view module");
const sourceWorkspaceMarkup = viewerHtml.slice(viewerHtml.indexOf('<div class="source-network-workspace">'), viewerHtml.indexOf('</div>\n</div>\n<!-- Person Timeline'));
assert.ok(sourceWorkspaceMarkup.indexOf('id="source-network-inspector"') < sourceWorkspaceMarkup.indexOf('class="source-network-canvas"'), "Source Network inspector is placed before the graph canvas on the left");
assert.ok(sourceWorkspaceMarkup.indexOf('id="source-network-status"') > sourceWorkspaceMarkup.indexOf('class="source-network-canvas"'), "Source Network status footer is nested inside the graph canvas panel");
assert.ok(viewerCss.includes('body.source-network-open .source-network-overlay') && viewerCss.includes('grid-template-columns:minmax(280px, 300px) minmax(0,1fr)') && viewerCss.includes('body.source-network-open .source-network-inspector'), "Source Network uses an independent left inspector and right canvas in a floating workspace");
assert.ok(viewerCss.includes("body.source-network-open .source-network-inspector h3") && viewerCss.includes("color:var(--accent)") && viewerCss.includes("font-weight:400"), "Source Network record title uses the larger, regular accent-coloured record-title treatment");
assert.ok(viewerCss.includes("main.tree-mode #inspector-pane .field-label") && viewerCss.includes("main.tree-mode #inspector-pane .field-val"), "Family Tree inspector field typography follows the compact Source Network hierarchy");
assert.ok(viewerCss.includes('body.source-network-open > header { display:none !important; }') && viewerCss.includes('body.source-network-open .source-network-header') && viewerCss.includes('border-radius:14px'), "diagram contexts hide the app bar and use a rounded floating context bar");
assert.ok(viewerCss.includes('body.source-network-open .source-network-canvas') && viewerCss.includes('gap:12px') && viewerCss.includes('background:var(--graphCanvasBackground)'), "Source Network inspector, context bar and canvas remain visually separated over the shared graph background");
assert.ok(viewerCss.includes('.source-network-status { flex:0 0 auto; min-height:34px; padding:8px 12px; border-top:1px solid var(--auraOutline)') && viewerCss.includes('body.source-network-open .source-network-status {') && viewerCss.includes('position:static'), "Source Network status uses the full-width integrated footer treatment from Family Tree, not a floating pill");
assert.ok(viewerHtml.includes('data-tab="Submitter"') && viewerHtml.includes('id="add-submitter-btn"'), "Submitter has a dedicated directory tab and Add record action");
assert.ok(viewerApp.includes('"Submitter"].includes(target.type)') && viewerApp.includes('state.activeTab === "Submitter"') && viewerApp.includes('doc.type === "Submitter"'), "Submitter references navigate to the dedicated tab and Submitter records have display titles");
assert.ok(viewerApp.includes('"SUBM"].includes(rec.tag)') && viewerApp.includes(': "Submitter";'), "GEDCOM SUBM records import as OGF Submitter records");
assert.ok(viewerApp.includes('const submitterName = m.name || m.submitter_name || m.title'), "Submitter cards use their recorded name as the preferred title");
assert.ok(viewerApp.includes('pill.textContent = getReferenceDisplayLabel(sourceDoc, sourceField, target, docMap)'), "Submitter reference fields reuse the generic linked-record label and navigation renderer");
assert.ok(viewerApp.includes('if (other.type === "Submitter") continue;') && viewerApp.includes('reverse "Referenced In" backlinks'), "Submitter references remain one-way and are excluded from Referenced In backlinks");
assert.ok(viewerApp.includes("function buildReferenceIndex(docs)") && viewerApp.includes("byTarget") && viewerApp.includes("bySource") && networkSource.includes("app.getReferenceIndex?.()") && !networkSource.includes("function collectSourceRefs"), "Source Network consumes the shared generic reference index rather than scanning or guessing field names");
const polishSample = fs.readFileSync(path.join(__dirname, "../samples/sample-pl.ogf.yaml"), "utf8");
assert.ok(polishSample.includes("zrodlo_id: \"@S1@\""), "Polish sample includes a localized source reference for Source Network coverage");
assert.ok(viewerApp.includes("`${path}[${index + 1}]`") && networkSource.includes("label: ref.path"), "the shared reference index preserves repeated occurrence paths as edge explanations");
assert.ok(networkSource.includes("['Individual', 'Family', 'Source'].includes(doc.type)") && !networkSource.includes("'Repository'") && !networkSource.includes("'Submitter'"), "Source Network scope remains limited to Individuals, Families and Sources");
assert.ok(networkSource.includes("ogf:toggle-source-network") && treeSource.includes("ogf:toggle-source-network"), "The existing Tree button opens Source Network for Source records");
assert.ok(networkSource.includes("edge.group.fields") && networkSource.includes("source-network-group"), "Source Network exposes nested event/group fields surrounding each source citation without field-name assumptions");
assert.ok(networkSource.includes("wrapLabel") && networkSource.includes("labelLines"), "Node labels are wrapped within their circles");
assert.ok(networkSource.includes("render(d.id)") && networkSource.includes("deterministic radial layout") && !networkSource.includes("d3.forceSimulation") && networkSource.includes("d3.zoom()"), "Source Network uses a stable hub-and-spoke radial layout with re-rooting and pan/zoom");
assert.ok(treeSource.includes("['Individual', 'Family'].includes(selected.type)") && treeSource.includes("function updateAvailability()"), "Family Tree is restricted to Individual and Family records");


// OGV 1.7.1 Family Tree toolbar: compact icon controls and labelled generation selectors.
const treeToolbarMarkup = viewerHtml.slice(viewerHtml.indexOf('<div class="tree-toolbar tree-context-toolbar"'), viewerHtml.indexOf('<div class="tree-canvas"'));
assert.ok(viewerHtml.indexOf('class="tree-context-toolbar"') < viewerHtml.indexOf('id="tree-pane"') && viewerHtml.includes('tree-context-subtitle'), "Family Tree uses a full-width context header above the inspector and graph workspace");
assert.ok(treeToolbarMarkup.includes('id="tree-orientation-toggle"') && treeToolbarMarkup.includes('id="tree-orientation"'), "orientation remains a functional select controlled by the icon button");
assert.ok(treeToolbarMarkup.includes('class="tree-toolbar-generations"') && ['tree-parent-generations','tree-child-generations','tree-other-generations'].every(id => treeToolbarMarkup.includes(`id="${id}"`)), "generation controls remain separately labelled and grouped");
assert.ok(treeToolbarMarkup.indexOf('class="tree-toolbar-generations"') < treeToolbarMarkup.indexOf('id="tree-close-btn"'), "tree close control follows generation selectors at the far end of the toolbar");
assert.ok(treeToolbarMarkup.includes('class="tree-icon-button tree-close-btn tree-toolbar-close"'), "tree close control remains a toolbar icon button");
assert.ok(['tree-zoom-out','tree-zoom-in','tree-reset','tree-save-export-btn','tree-show-details','tree-close-btn'].every(id => treeToolbarMarkup.includes(`id="${id}"`)), "all existing tree toolbar actions retain their original control IDs");
assert.ok(treeToolbarMarkup.includes('icon-focus') && treeToolbarMarkup.includes('icon-download') && treeToolbarMarkup.includes('icon-panel-right') && treeToolbarMarkup.includes('icon-minus'), "icon-only tree actions use Lucide glyphs");
const sourceNetworkToolbarMarkup = viewerHtml.slice(viewerHtml.indexOf('<header class="source-network-header'), viewerHtml.indexOf('<div class="source-network-workspace"'));
assert.ok(sourceNetworkToolbarMarkup.includes('id="source-network-fit"') && sourceNetworkToolbarMarkup.includes('title="Focus network"') && sourceNetworkToolbarMarkup.includes('aria-label="Focus network"') && sourceNetworkToolbarMarkup.includes('icon-focus'), "Source Network uses the same labelled Focus icon as Family Tree");
assert.ok(viewerCss.includes('.source-network-header button.tree-icon-button') && viewerCss.includes('.source-network-header button.tree-icon-button:focus-visible'), "Source Network focus control shares Family Tree button sizing and focus styling");
const lucideCss = fs.readFileSync(path.join(__dirname, '../css/lucide-icons.css'), 'utf8');
assert.ok(['git-branch','focus','panel-right','minus'].every(name => lucideCss.includes(`.icon-${name}::before`)), "all added tree toolbar Lucide glyphs are mapped in the local font CSS");
assert.ok(treeSource.includes("button.title = 'Switch the layout';") && treeSource.includes("button.setAttribute('aria-label', button.title);"), "orientation control uses one fixed, neutral tooltip");
assert.ok(treeSource.includes("orientation.value = orientation.value === 'horizontal' ? 'vertical' : 'horizontal';") && treeSource.includes("orientation.dispatchEvent(new Event('change', { bubbles: true }));"), "orientation button still switches the selected layout and triggers a redraw");
assert.ok(viewerHtml.includes('ogf-tree.js?v=1.17.0-displayed-yaml-export') && treeToolbarMarkup.includes('title="Switch the layout"'), "tree tooltip markup and script cache version are updated");
assert.ok(treeSource.includes("const icon = horizontal ? 'icon-network' : 'icon-git-branch';"), "orientation button shows the alternative layout icon rather than the current layout icon");
assert.ok(viewerCss.includes('.tree-toolbar-generations { display:flex;') && viewerCss.includes('main.tree-mode #tree-pane .tree-toolbar-generations { order:3; flex:1 0 100%'), "mobile tree toolbar uses a deliberate second row for generation selectors");
assert.ok(viewerCss.includes('main.tree-mode .tree-context-toolbar .tree-toolbar-close { order:4; margin-left:auto; align-self:center; }'), "mobile tree close control shares the generation-selector row and aligns to the right");

// Generic reference-index and reserved id/type regression coverage. Keep this
// in the main regression suite so CI does not depend on an extra script being
// copied or committed separately.
{
  const appSource = viewerAppSourceForHelper;
  const networkSource = fs.readFileSync(path.join(__dirname, "../js/ogf-network.js"), "utf8");
  const spec = fs.readFileSync(path.join(__dirname, "../specs/SPECIFICATION.md"), "utf8");

  const start = appSource.indexOf("function buildReferenceIndex(docs) {");
  const end = appSource.indexOf("\nfunction getCachedReferenceIndex()", start);
  assert.ok(start >= 0 && end > start, "generic reference index builder is present");
  const buildReferenceIndex = vm.runInNewContext(
    `${appSource.slice(start, end)}; buildReferenceIndex`,
  );

  const docs = [
    { id: "source-1", type: "Source", map: { title: "Parish register" } },
    { id: "person-1", type: "Individual", map: {
      arbitrary_localized_key: "@source-1@",
      note: "See @source-1@ and @missing@",
      events: [
        { custom_citation: "@source-1@", date: "1901" },
        { another_custom_key: "Reference: @source-1@" }
      ]
    } },
    { id: "@source-legacy@", type: "Source", map: { title: "Imported source" } },
    { id: "person-2", type: "Individual", map: { legacy_ref: "@source-legacy@" } },
    { id: "person-3", type: "Individual", map: { ordinary_text: "No reference here" } }
  ];
  const index = buildReferenceIndex(docs);
  assert.equal(index.docsById.get("source-1").type, "Source", "index resolves the target record by ID");
  assert.equal(index.bySource.get("person-1").length, 4, "indexes custom keys, mixed text and nested repeated values");
  assert.equal(index.byTarget.get("source-1").length, 4, "reverse index groups all occurrences by target");
  assert.equal(index.bySource.get("person-1")[0].path, "arbitrary_localized_key", "preserves the source field path");
  assert.equal(index.bySource.get("person-1")[2].path, "events[1].custom_citation", "preserves nested repeated occurrence paths");
  assert.equal(index.bySource.get("person-2")[0].targetId, "@source-legacy@", "resolves imported IDs that retain reference delimiters");
  assert.equal(index.bySource.has("person-3"), false, "does not create empty outgoing-reference entries");

  assert.ok(appSource.includes("referenceIndexCache = null;") && appSource.includes("getReferenceIndex: getCachedReferenceIndex"), "shared index is exposed and invalidated when the YAML document stream is rebuilt");
  assert.ok(networkSource.includes("app.getReferenceIndex?.()") && !networkSource.includes("function collectSourceRefs"), "Source Network consumes the shared index rather than scanning fields itself");
  assert.ok(spec.includes("Only `id` and `type` are reserved structural keys.") && spec.includes("`id` is the record-identifier") && spec.includes("not a record type"), "specification distinguishes the reserved id key from the extensible record type");
}

assert.ok(viewerCss.includes('body.source-network-open .source-network-header {\n  display:flex;'), "Source Network context header overrides the shared hidden-by-default tree toolbar rule");
assert.ok(viewerCss.includes('grid-template-columns:minmax(300px, .85fr) minmax(0, 1.35fr);'), "Family Tree restores its balanced inspector/canvas columns after switching diagram contexts");
assert.ok(treeSource.includes('closeView() {') && treeSource.includes('closeTreeView();'), "Family Tree exposes a safe close hook for diagram-context switching");
assert.ok(networkSource.includes('window.OGFTree?.closeView?.();'), "Opening Source Network closes Family Tree before activating its own workspace");
assert.ok(treeSource.includes('window.OGFSourceNetwork?.close?.();'), "Opening Family Tree closes Source Network before activating its own workspace");

console.log("Generic reference index and reserved id/type regression checks passed.");


// Field-description controls must use the custom tooltip only, without the browser title tooltip.
const tooltipControlSource = fs.readFileSync(path.join(__dirname, "../js/open-genealogy-format.js"), "utf8");
const tooltipControlCss = fs.readFileSync(path.join(__dirname, "../css/styles.css"), "utf8");
assert(tooltipControlSource.includes('class="tip-icon" aria-label="Show description for ${escapeHtml(labelText)}"'), "Field description icon should retain an accessible label");
assert(!tooltipControlSource.includes('title="Show field description"'), "Field description icon must not trigger a competing native title tooltip");
assert(tooltipControlCss.includes('.tip-icon{display:inline-flex') && tooltipControlCss.includes('min-height:15px'), "Field description icon should remain a compact circle, not stretch to the global button minimum height");
assert(tooltipControlCss.includes('.tip-icon:hover:not(:disabled)'), "Field description icon hover must override the global filled-button hover style");

const gedcomSampleMeta = gedcomSample.slice(0, gedcomSample.indexOf('---\n', 1));
assert.ok(gedcomSampleMeta.includes("deceased_field: deat") && gedcomSampleMeta.includes("deceased_value: Y"), "GEDCOM sample configures the original deat: Y marker");
assert.ok(gedcomSample.includes('deat: Y'), "GEDCOM sample contains the original deat: Y marker");
assert.ok(!gedcomSample.includes('deceased:'), "GEDCOM sample does not introduce a separate deceased field");

const gedcomImportDefaults = viewerAppSourceForHelper.match(/death: \{ date: "deat_date", place: "deat_plac", event_label: "Death", deceased_field: "deat", deceased_value: "Y" \}/);
assert.ok(gedcomImportDefaults, "new GEDCOM imports configure the original deat: Y marker before the review dialog opens");

// Multiline YAML and GEDCOM continuation coverage.
assert.ok(viewerAppSourceForHelper.includes("function parseYamlBlockScalar("), "YAML block scalar parser is available");
const viewerCssForMultiline = fs.readFileSync(path.join(__dirname, "../css/styles.css"), "utf8");
assert.ok(viewerCssForMultiline.includes("white-space:pre-wrap"), "record field values preserve YAML multiline paragraphs");
for (const reportPath of ["../js/ogf-ancestry-report.js", "../js/ogf-descendants-report.js"]) {
  const reportSource = fs.readFileSync(path.join(__dirname, reportPath), "utf8");
  assert.ok(/dd \{[^}]*white-space: pre-wrap/.test(reportSource), `${reportPath} preserves multiline paragraphs in PDF output`);
}
assert.match(viewerAppSourceForHelper, /child.tag === "CONC"\) value \+= String\(child.val \?\? ""\)/, "GEDCOM CONC appends without a separator");
assert.match(viewerAppSourceForHelper, /child.tag === "CONT"\) value \+= "\\n"/, "GEDCOM CONT inserts a newline");
assert.ok(viewerAppSourceForHelper.includes("function gedcomStructuralChildren("), "GEDCOM continuation tags are excluded from ordinary fields");

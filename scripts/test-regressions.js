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
assert.ok(viewerHtml.includes("open-sample-yaml-btn"), "viewer toolbar provides a direct sample YAML source link");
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
assert.ok(viewGroupHtml.indexOf('id="tree-view-btn"') < viewGroupHtml.indexOf('id="toggle-yaml-btn"') && viewGroupHtml.indexOf('id="toggle-yaml-btn"') < viewGroupHtml.indexOf('id="open-sample-yaml-btn"'), "view group orders tree, YAML editor and sample YAML");
const actionsGroupHtml = viewerHtml.slice(actionsGroupStart, viewerHtml.indexOf("</header>"));
assert.ok(actionsGroupHtml.indexOf('id="viewer-help-btn"') > actionsGroupHtml.indexOf('id="save-project-btn"'), "viewer help is the final toolbar action");
assert.ok(viewerCss.includes("header .toolbar-group--project") && viewerCss.includes("header .toolbar-group--view") && viewerCss.includes("header .toolbar-group--actions"), "mobile toolbar groups have dedicated row layout");
assert.ok(viewerCss.includes("@media (min-width:761px)") && viewerCss.includes("header .brand { order:0; margin-left:0; margin-right:auto; width:auto; }"), "desktop toolbar keeps branding left and aligns all controls right");
assert.ok(viewerHtml.includes('<link rel="canonical" href="https://ameros.github.io/open-genealogy-format/">'), "viewer root declares its canonical URL");
assert.ok(licenseGuide.includes("illustrative example") && licenseGuide.includes("Yoyodyne") && licenseGuide.includes("appended at the end"), "licensing guide distinguishes the upstream example notice from the OGF notice");
assert.ok(viewerApp.includes("function getConfiguredImageCaption"), "image-caption lookup helper is integrated into the main viewer script");
assert.ok(!fs.existsSync(path.join(__dirname, "../docs/WRITING-OGF-YAML.md")), "superseded repository-only tutorial is removed");
assert.ok(!fs.existsSync(path.join(__dirname, "../articles/README.md")), "superseded internal article collection is removed");
console.log("Documentation entry-point and image-caption regression checks passed.");

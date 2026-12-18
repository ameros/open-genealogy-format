#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const app = fs.readFileSync(path.join(root, "js/open-genealogy-format.js"), "utf8");
const articleNames = [
  "how-ogf-works", "first-steps", "people-and-families", "dates-and-sources",
  "repeated-groups", "metadata", "dictionary", "data-format", "images",
  "explore-your-data", "places-and-coordinates", "samples"
];
const articles = Object.fromEntries(articleNames.map(name => [
  name, fs.readFileSync(path.join(root, `learn-content/${name}.md`), "utf8")
]));
const samples = {
  native: fs.readFileSync(path.join(root, "samples/sample-en.ogf.yaml"), "utf8"),
  gedcom: fs.readFileSync(path.join(root, "samples/sample-en-from-gedcom.ogf.yaml"), "utf8"),
  custom: fs.readFileSync(path.join(root, "samples/sample-en-custom-keys.ogf.yaml"), "utf8"),
  polish: fs.readFileSync(path.join(root, "samples/sample-pl.ogf.yaml"), "utf8"),
  repeated: fs.readFileSync(path.join(root, "samples/sample-en-repeated-events.ogf.yaml"), "utf8"),
  timeline: fs.readFileSync(path.join(root, "samples/sample-en-person-timeline.ogf.yaml"), "utf8"),
  network: fs.readFileSync(path.join(root, "samples/sample-en-source-network.ogf.yaml"), "utf8")
};

assert.match(app, /new URLSearchParams\(window\.location\.search\)/, "Viewer reads URL query parameters");
for (const key of ["sample", "individual", "family", "source", "view"]) {
  assert.ok(app.includes(`params.get("${key}")`), `Viewer recognises ${key}`);
}
assert.match(app, /normalizeDeepLinkRecordId/, "Record IDs accept optional @ delimiters");
assert.match(app, /share-person-card-btn/, "Individual cards expose a share action on the deployed site");
assert.match(app, /doc\.type === "Individual" && !isLocalDevelopmentHost\(\)/, "person-sharing action is omitted on local development hosts");
const localHostHelperStart = app.indexOf("function isLocalDevelopmentHost(");
const localHostHelperEnd = app.indexOf("\n}", localHostHelperStart);
assert.ok(localHostHelperStart >= 0 && localHostHelperEnd > localHostHelperStart, "local-host detection helper is present");
const isLocalDevelopmentHost = Function(`${app.slice(localHostHelperStart, localHostHelperEnd + 2)}\nreturn isLocalDevelopmentHost;`)();
assert.equal(isLocalDevelopmentHost("localhost", "http:"), true, "localhost hides sharing");
assert.equal(isLocalDevelopmentHost("127.0.0.1", "http:"), true, "IPv4 loopback hides sharing");
assert.equal(isLocalDevelopmentHost("::1", "http:"), true, "IPv6 loopback hides sharing");
assert.equal(isLocalDevelopmentHost("ameros.github.io", "https:"), false, "deployed site keeps sharing");
assert.equal(isLocalDevelopmentHost("", "file:"), true, "file-based local previews hide sharing");
assert.match(app, /searchParams\.set\("individual", String\(doc\.id\)/, "Person sharing includes the Individual ID");
assert.match(app, /searchParams\.set\("sample", sampleKey\)/, "Built-in sample links retain their sample key");
assert.match(app, /pendingDeepLinkIndividualId/, "Shared YAML retains a pending Individual selection");
assert.match(app, /doc\.type === type && doc\.id === targetId/, "Record links resolve by both type and ID");
assert.match(app, /window\.OGFTimeline\.open\(record\.id\)/, "Timeline links call the real timeline API");
assert.match(app, /window\.OGFSourceNetwork\.open\(record\.id\)/, "Source Network links call the real network API");
assert.match(app, /tree-view-btn.*click/s, "Tree links use the existing Family Tree control");
assert.match(app, /Supported views: tree, timeline, source-network, map/, "Unknown views report valid values");
assert.match(app, /if \(view === "map"\)/, "Map deep links use the supported map action");
assert.match(app, /link\.click\(\)/, "Map deep links activate the selected record's Google Maps link");
assert.match(app, /requestedDeepLink/, "Sample loading applies view links after data loading");
assert.match(app, /function readViewerDeepLink/, "URL parameters are normalised centrally");
assert.match(app, /pendingDeepLinkWaitingForFile/, "Record/view links without a sample remain pending until the user loads a YAML project");
assert.match(app, /if \(pendingDeepLinkWaitingForFile\) return false/, "Empty-project initialization does not consume a shared-file deep link");

const expectedLearningLinks = [
  ["how-ogf-works", "sample=en-gedcom", "How OGF works opens the English example"],
  ["first-steps", "sample=en-custom&individual=I1", "First steps opens the Custom Keys sample"],
  ["people-and-families", "sample=pl&family=F1&view=tree", "People and families opens the Polish Family Tree"],
  ["dates-and-sources", "sample=en-gedcom&individual=I1604", "Dates and sources opens the Kennedy family GEDCOM-style example"],
  ["dates-and-sources", "sample=en-source-network&source=S1&view=source-network", "Dates and sources opens the Source Network"],
  ["repeated-groups", "sample=en-repeated&individual=I-1&view=timeline", "Repeated groups opens its Person Timeline"],
  ["metadata", "sample=en-repeated&individual=I-1&view=timeline", "Metadata opens the repeated-event timeline configuration"],
  ["dictionary", "sample=en-custom&individual=I1", "Dictionary opens the Custom Keys sample"],
  ["images", "sample=en&individual=I1604", "Images opens John F. Kennedy's family photograph in the OGF-native sample"],
  ["explore-your-data", "sample=en-timeline&individual=I-T1&view=timeline", "Explore guide opens the Person Timeline"],
  ["explore-your-data", "family=F-T1&sample=en-timeline&view=tree", "Explore guide opens the Family Tree"],
  ["explore-your-data", "sample=en-source-network&source=S1&view=source-network", "Explore guide opens the Source Network"],
  ["places-and-coordinates", "sample=en-gedcom&individual=I1604&view=map", "Places guide opens JFK's burial-place map"],
  ["samples", "sample=en&individual=I1604", "Sample catalogue opens the OGF-native Kennedy family sample"],
  ["samples", "sample=en-source-network&source=S1&view=source-network", "Sample catalogue opens the Source Network"]
];
for (const [page, query, message] of expectedLearningLinks) {
  assert.ok(articles[page].includes(`index.html?${query}`), message);
}
assert.ok(!articles["data-format"].includes("en-source-network"), "data format page does not point to the Source Network sample");
assert.ok(articles["dates-and-sources"].includes("en-source-network") && articles["explore-your-data"].includes("en-source-network"), "Source Network is introduced under sources and as a Viewer exploration view");
for (const [key, file] of [
  ["en", "sample-en.ogf.yaml"],
  ["en-gedcom", "sample-en-from-gedcom.ogf.yaml"],
  ["pl", "sample-pl.ogf.yaml"],
  ["en-custom", "sample-en-custom-keys.ogf.yaml"],
  ["en-repeated", "sample-en-repeated-events.ogf.yaml"],
  ["en-timeline", "sample-en-person-timeline.ogf.yaml"],
  ["en-source-network", "sample-en-source-network.ogf.yaml"]
]) {
  assert.ok(app.includes(`"${key}": "samples/${file}"`) || app.includes(`${key}: "samples/${file}"`), `Learning deep link uses an available Viewer sample: ${key}`);
}

function sampleHasRecord(yaml, id, type) {
  const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return yaml.split(/^---\s*$/m).some(document =>
    new RegExp(`^id: ["']?@${escapedId}@["']?\\s*$`, "m").test(document) &&
    new RegExp(`^type: ${type}\\s*$`, "m").test(document)
  );
}

assert.match(samples.gedcom, /id: "@I1604@"[\s\S]*?name: John F\. Kennedy[\s\S]*?buri_plac: Arlington National Cemetery[\s\S]*?buri_plac_map_lati: 38\.879167[\s\S]*?buri_plac_map_long: -77\.072222/, "GEDCOM sample retains JFK coordinate fixture");
assert.ok(sampleHasRecord(samples.native, "I1604", "Individual"), "OGF-native sample link targets JFK's Individual");
assert.ok(sampleHasRecord(samples.gedcom, "I1604", "Individual"), "Map deep link targets an Individual");
assert.ok(sampleHasRecord(samples.native, "I1604", "Individual"), "Image deep link targets JFK's Individual record in the OGF-native sample");
assert.ok(sampleHasRecord(samples.custom, "I1", "Individual"), "Custom Keys deep link targets an Individual");
assert.ok(sampleHasRecord(samples.polish, "F1", "Family"), "Polish tree deep link targets a Family");
assert.ok(sampleHasRecord(samples.repeated, "I-1", "Individual"), "Repeated Events deep link targets an Individual");
assert.ok(sampleHasRecord(samples.timeline, "I-T1", "Individual"), "Timeline deep link targets an Individual");
assert.ok(sampleHasRecord(samples.timeline, "F-T1", "Family"), "Tree deep link targets a Family");
assert.ok(sampleHasRecord(samples.network, "S1", "Source"), "Source Network deep link targets a Source");

console.log(`Viewer deep-link checks passed (${expectedLearningLinks.length} Learning links; samples and typed records verified).`);

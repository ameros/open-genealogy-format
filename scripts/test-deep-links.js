#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const app = fs.readFileSync(path.join(root, "js/open-genealogy-format.js"), "utf8");
const article = fs.readFileSync(path.join(root, "learn-content/places-and-coordinates.md"), "utf8");
const sample = fs.readFileSync(path.join(root, "samples/sample-en-from-gedcom.ogf.yaml"), "utf8");
const timelineSample = fs.readFileSync(path.join(root, "samples/sample-en-person-timeline.ogf.yaml"), "utf8");
const networkSample = fs.readFileSync(path.join(root, "samples/sample-en-source-network.ogf.yaml"), "utf8");

assert.match(app, /new URLSearchParams\(window\.location\.search\)/, "Viewer reads URL query parameters");
for (const key of ["sample", "individual", "family", "source", "view"]) {
  assert.ok(app.includes(`params.get("${key}")`), `Viewer recognises ${key}`);
}
assert.match(app, /normalizeDeepLinkRecordId/, "Record IDs accept optional @ delimiters");
assert.match(app, /share-person-card-btn/, "Individual cards expose a share action");
assert.match(app, /searchParams\.set\("individual", String\(doc\.id\)/, "Person sharing includes the Individual ID");
assert.match(app, /searchParams\.set\("sample", sampleKey\)/, "Built-in sample links retain their sample key");
assert.match(app, /pendingDeepLinkIndividualId/, "Shared YAML retains a pending Individual selection");
assert.match(app, /doc\.type === type && doc\.id === targetId/, "Record links resolve by both type and ID");
assert.match(app, /window\.OGFTimeline\?\.open\(record\.id\)/, "Timeline links call the real timeline API");
assert.match(app, /window\.OGFSourceNetwork\.open\(record\.id\)/, "Source Network links call the real network API");
assert.match(app, /tree-view-btn.*click/s, "Tree links use the existing Family Tree control");
assert.match(app, /Supported views: tree, timeline, source-network, map/, "Unknown views report valid values");
assert.match(app, /requestedDeepLink/, "Sample loading applies view links after data loading");
assert.match(app, /function readViewerDeepLink/, "URL parameters are normalised centrally");
assert.match(app, /pendingDeepLinkWaitingForFile/, "Record/view links without a sample remain pending until the user loads a YAML project");
assert.match(app, /if \(pendingDeepLinkWaitingForFile\) return false/, "Empty-project initialization does not consume a shared-file deep link");
assert.match(sample, /id: "@I1604@"[\s\S]*?name: John F\. Kennedy[\s\S]*?buri_plac: Arlington National Cemetery[\s\S]*?buri_plac_map_lati: 38\.879167[\s\S]*?buri_plac_map_long: -77\.072222/, "GEDCOM sample retains JFK coordinate fixture");
assert.match(timelineSample, /id: "@I-T1@"/, "Timeline sample includes its documented Individual ID");
assert.match(networkSample, /id: "@S1@"/, "Source Network sample includes its documented Source ID");
assert.match(article, /index\.html\?sample=en-gedcom&individual=I1604/, "Learning article links to JFK in Viewer");
console.log("Viewer deep-link checks passed for samples, typed record selection and requested views.");

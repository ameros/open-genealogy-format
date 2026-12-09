#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const app = fs.readFileSync(path.join(root, "js/open-genealogy-format.js"), "utf8");
const article = fs.readFileSync(path.join(root, "learn-content/places-and-coordinates.md"), "utf8");
const sample = fs.readFileSync(path.join(root, "samples/sample-en-from-gedcom.ogf.yaml"), "utf8");

assert.match(app, /new URLSearchParams\(window\.location\.search\)/, "Viewer reads URL query parameters");
assert.match(app, /params\.get\("sample"\)/, "Viewer recognises the sample parameter");
assert.match(app, /params\.get\("individual"\)/, "Viewer recognises the individual parameter");
assert.match(app, /normalizeDeepLinkRecordId/, "Viewer accepts IDs with or without GEDCOM-style @ delimiters");
assert.match(app, /share-person-card-btn/, "Individual cards expose a share action");
assert.match(app, /searchParams\.set\("individual", String\(doc\.id\)/, "Person sharing creates a link with the selected Individual ID");
assert.match(app, /searchParams\.set\("sample", sampleKey\)/, "Links to built-in samples include the sample key");
assert.match(app, /pendingDeepLinkIndividualId/, "Links to separately shared YAML retain the requested person until the file is loaded");
assert.match(app, /Link copied: \$\{link\}\. Just paste \/ share it\./, "Share action confirms the copied URL");
assert.match(app, /doc\.type === "Individual" && doc\.id === targetId/, "deep links select only the requested Individual record");
assert.match(sample, /id: "@I1604@"[\s\S]*?name: John F\. Kennedy[\s\S]*?buri_plac: Arlington National Cemetery[\s\S]*?buri_plac_map_lati: 38\.879167[\s\S]*?buri_plac_map_long: -77\.072222/, "GEDCOM sample contains JFK and the coordinates for his burial place");
assert.match(article, /index\.html\?sample=en-gedcom&individual=I1604/, "Learning article links directly to JFK in the Viewer");
console.log("Viewer sample/person deep-link checks passed; JFK burial coordinates and Learning link verified.");

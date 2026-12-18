#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

async function run() {
  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const file = path.resolve(ROOT, "." + pathname);
    if (!file.startsWith(ROOT + path.sep)) {
      response.writeHead(403).end();
      return;
    }
    fs.readFile(file, (error, content) => {
      if (error) { response.writeHead(404).end(); return; }
      response.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream" });
      response.end(content);
    });
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ acceptDownloads: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${address.port}/tools/key-replacer/index.html`);
    await page.waitForFunction(() => Boolean(window.OGFKeyReplacer), { timeout: 30000 });

    const source = `# Keep this introductory comment
---
id: "@meta@"
type: Meta
gender:
  field: sex
image_caption: name
image_field:
  - portrait
---
id: "@dictionary@"
type: Dictionary
name: Full name
birth_name: Birth name
person.birth_name: Person's birth name
---
id: "@I1@"
type: Individual
name: Alex Example
sex: U
portrait: images/alex.jpg
birth_name: Alexander
nested:
  old_key: unchanged value
  items:
    - old_key: second value
`;

    const transformed = await page.evaluate(input => {
      const docs = window.OGFKeyReplacer.inspectDocuments(input);
      const output = window.OGFKeyReplacer.transformDocuments(docs, new Map([
        ["name", "full_name"],
        ["sex", "gender_code"],
        ["portrait", "photo"],
        ["birth_name", "birth_label"],
        ["old_key", "new_key"]
      ]));
      const parsed = window.OGFKeyReplacer.inspectDocuments(output);
      const get = (doc, key) => (doc.contents || doc).items.find(pair => pair.key?.value === key)?.value;
      const meta = parsed.find(doc => get(doc, "id")?.value === "@meta@");
      const dictionary = parsed.find(doc => get(doc, "id")?.value === "@dictionary@");
      const person = parsed.find(doc => get(doc, "id")?.value === "@I1@");
      const nested = get(person, "nested");
      return {
        output,
        metaGenderField: get(get(meta, "gender"), "field")?.value,
        metaCaption: get(meta, "image_caption")?.value,
        metaImageField: get(meta, "image_field")?.items?.[0]?.value,
        dictionaryKeys: dictionary.contents.items.map(pair => pair.key?.value),
        personId: get(person, "id")?.value,
        personType: get(person, "type")?.value,
        personName: get(person, "full_name")?.value,
        personBirthName: get(person, "birth_label")?.value,
        nestedKey: nested?.items?.find(pair => pair.key?.value === "new_key")?.key?.value
      };
    }, source);

    assert.equal(transformed.metaGenderField, "gender_code");
    assert.equal(transformed.metaCaption, "full_name");
    assert.equal(transformed.metaImageField, "photo");
    assert.ok(transformed.dictionaryKeys.includes("person.birth_label"),
      "Dotted dictionary paths should rename matching path segments.");
    assert.equal(transformed.personId, "@I1@", "Record IDs must remain unchanged.");
    assert.equal(transformed.personType, "Individual", "Record types must remain unchanged.");
    assert.equal(transformed.personName, "Alex Example", "Values must not be rewritten.");
    assert.equal(transformed.personBirthName, "Alexander");
    assert.equal(transformed.nestedKey, "new_key");
    assert.match(transformed.output, /# Keep this introductory comment/,
      "YAML comments should survive round-trip serialization.");

    const legacyImageFields = await page.evaluate(input => {
      const docs = window.OGFKeyReplacer.inspectDocuments(input);
      const output = window.OGFKeyReplacer.transformDocuments(docs, new Map([["portrait", "photo"]]));
      const parsed = window.OGFKeyReplacer.inspectDocuments(output);
      const meta = parsed.find(doc => doc.contents.items.some(pair => pair.key?.value === "id" && pair.value?.value === "@meta@"));
      const imageField = meta.contents.items.find(pair => pair.key?.value === "image_field");
      return imageField.value.items.map(item => item.value);
    }, source.replace("image_field:\\n  - portrait", "image_field:\\n  Individual: portrait\\n  Family:\\n    - family_photo"));
    assert.deepEqual(legacyImageFields, ["photo", "family_photo"],
      "Legacy per-record-type image_field settings should retain their existing ordered-list normalization.");

    const collision = await page.evaluate(input => {
      try {
        const docs = window.OGFKeyReplacer.inspectDocuments(input);
        window.OGFKeyReplacer.transformDocuments(docs, new Map([["name", "type"]]));
        return null;
      } catch (error) { return error.message; }
    }, source);
    assert.match(collision, /duplicate key "type"/,
      "A replacement that collides with an existing key must be rejected.");

    await page.locator("#yaml-file").setInputFiles({
      name: "key-replacer-test.yaml",
      mimeType: "application/yaml",
      buffer: Buffer.from(source)
    });
    await page.waitForFunction(() => document.querySelector("#status")?.textContent.includes("distinct keys"));
    await page.locator('input[aria-label="Replacement for name"]').fill("full_name");
    const downloadPromise = page.waitForEvent("download");
    await page.locator("#apply-download").click();
    const download = await downloadPromise;
    assert.equal(download.suggestedFilename(), "key-replacer-test-keys-replaced.yaml");
    const downloadedPath = await download.path();
    const downloaded = fs.readFileSync(downloadedPath, "utf8");
    assert.match(downloaded, /full_name: Alex Example/);
    assert.match(downloaded, /# Keep this introductory comment/);
    assert.deepEqual(errors, [], "The standalone tool must not produce browser errors.");
    console.log("Key Replacer browser tests passed: YAML key mapping, metadata references, dotted dictionary paths, comments, collision protection and download.");
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

run().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});

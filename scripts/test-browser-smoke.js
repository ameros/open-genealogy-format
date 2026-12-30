#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const { spawn, spawnSync } = require("node:child_process");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const BASE_URL = "http://127.0.0.1";
const failures = [];
let server;
let browser;
let page;

async function reservePort() {
  return new Promise((resolve, reject) => {
    const socket = net.createServer();
    socket.once("error", reject);
    socket.listen(0, "127.0.0.1", () => {
      const address = socket.address();
      socket.close(() => resolve(address.port));
    });
  });
}

async function waitForServer(url) {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error("Local web server exited before becoming ready.");
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch (_) {
      // The server may still be starting.
    }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error("Local web server did not become ready within 15 seconds.");
}

function attachBrowserDiagnostics(targetPage) {
  targetPage.on("pageerror", error => failures.push("Page error: " + error.message));
  targetPage.on("console", message => {
    if (message.type() === "error") failures.push("Console error: " + message.text());
  });
  targetPage.on("response", response => {
    const url = response.url();
    if (url.startsWith(BASE_URL) && response.status() >= 400) {
      failures.push("HTTP " + response.status() + ": " + url);
    }
  });
  targetPage.on("requestfailed", request => {
    if (!request.url().startsWith(BASE_URL)) return;
    const errorText = request.failure()?.errorText || "unknown";
    // Chromium reports an image request as ERR_ABORTED when its <img> source
    // is replaced during a render. This is a normal cancellation, not a
    // failed local asset or application request; keep reporting other errors.
    if (errorText !== "net::ERR_ABORTED") {
      failures.push("Request failed: " + request.url() + " (" + errorText + ")");
    }
  });
}

async function assertNoLocalExternalLinks(reportPage, label) {
  const invalid = await reportPage.locator("a[href]").evaluateAll(anchors => anchors
    .map(anchor => ({ href: anchor.getAttribute("href") || "", text: (anchor.innerText || anchor.getAttribute("aria-label") || "").trim() }))
    .filter(link => {
      // Fragment links are intentional report-internal navigation. The
      // anchor.href DOM property expands them against the localhost test
      // server, which would incorrectly classify them as external URLs.
      if (link.href.startsWith("#")) return false;
      let url;
      try { url = new URL(link.href, document.baseURI); } catch (_) { return true; }
      if (!["http:", "https:"].includes(url.protocol)) return true;
      const host = url.hostname.toLowerCase().replace(/\.$/, "");
      if (host === "localhost" || /\.(localhost|local|internal|test|invalid)$/.test(host)) return true;
      if (/^(127\.|10\.|192\.168\.|169\.254\.)/.test(host) ||
          /^172\.(1[6-9]|2[0-9]|3[01])\./.test(host) || host === "0.0.0.0" || host === "::1") return true;
      if (url.searchParams.has("_ijt") || url.searchParams.has("_ij_reload") ||
          url.search.toLowerCase().includes("reload_on_save")) return true;
      const isOgfViewerDeepLink = host === "ameros.github.io" &&
        url.pathname.startsWith("/open-genealogy-format/") &&
        (url.pathname.replace(/\/$/, "").endsWith("/index.html") ||
          url.search.length > 0 || url.hash.length > 0);
      if (isOgfViewerDeepLink) return true;
      return false;
    }));
  assert.deepEqual(invalid, [], label + " contains local, IDE, or non-web external links.");
}

async function assertLocalAnchorsResolve(reportPage, label) {
  const broken = await reportPage.locator('a[href^="#"]').evaluateAll(anchors => anchors
    .map(anchor => ({ href: anchor.getAttribute("href"), text: (anchor.innerText || anchor.getAttribute("aria-label") || "").trim() }))
    .filter(link => {
      if (!link.href || link.href === "#") return true;
      let id;
      try { id = decodeURIComponent(link.href.slice(1)); } catch (_) { return true; }
      return !document.getElementById(id);
    }));
  assert.deepEqual(broken, [], label + " contains local links whose target record or section does not exist.");
}

async function run() {
  const port = await reservePort();
  const baseUrl = `${BASE_URL}:${port}`;
  server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", ROOT], {
    stdio: ["ignore", "pipe", "pipe"]
  });
  await waitForServer(baseUrl + "/");

  browser = await chromium.launch({ headless: true });
  page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  attachBrowserDiagnostics(page);

  // The initial empty Viewer state presents all four feature descriptions
  // immediately, with semantic articles and homepage search/social metadata.
  await page.goto(baseUrl + "/index.html", { waitUntil: "domcontentloaded" });

  // The Project menu keeps creation separate from the sample catalogue and
  // links to the published JFK family book PDF example.
  const projectMenu = page.locator("#project-menu");
  await page.locator("#project-menu-btn").click();
  const projectMenuItems = await projectMenu.locator(":scope > button, :scope > a, :scope > .toolbar-menu-label").evaluateAll(nodes =>
    nodes.map(node => ({ tag: node.tagName, text: node.textContent.trim(), sample: node.getAttribute("data-sample") })));
  const newProjectIndex = projectMenuItems.findIndex(item => item.sample === "new");
  const projectSamplesIndex = projectMenuItems.findIndex(item => item.text === "Project samples");
  const firstSampleIndex = projectMenuItems.findIndex(item => item.sample === "en");
  const pdfExamplesIndex = projectMenuItems.findIndex(item => item.text === "PDF examples");
  assert.ok(newProjectIndex >= 0 && projectSamplesIndex > newProjectIndex && firstSampleIndex > projectSamplesIndex,
    "New empty project must appear above the Project samples section.");
  assert.ok(pdfExamplesIndex > firstSampleIndex, "PDF examples must appear below the project sample list.");
  const jfkPdfLink = projectMenu.locator('a[href="samples/Family%20book%20%E2%80%94%20John%20F.%20Kennedy.pdf"]');
  assert.equal(await jfkPdfLink.count(), 1, "The project menu must expose one JFK family book PDF example.");
  assert.equal(await jfkPdfLink.innerText(), "Family book — John F. Kennedy");
  const pdfResponse = await page.request.get(new URL(await jfkPdfLink.getAttribute("href"), baseUrl + "/").toString());
  assert.equal(pdfResponse.status(), 200, "The linked JFK PDF example must be served successfully.");
  assert.match(pdfResponse.headers()["content-type"] || "", /application\/pdf/i,
    "The linked JFK example must be served with a PDF content type.");
  assert.equal((await pdfResponse.body()).subarray(0, 4).toString(), "%PDF",
    "The linked JFK example must contain a PDF document.");
  await page.locator("#project-menu-btn").click();
  const guideText = fs.readFileSync(path.join(ROOT, "VIEWER-GUIDE.md"), "utf8");
  assert.match(guideText, /\[John F\. Kennedy family book PDF\]\(https:\/\/ameros\.github\.io\/open-genealogy-format\/samples\/Family%20book%20%E2%80%94%20John%20F\.%20Kennedy\.pdf\)/,
    "The Viewer Guide must link to the same JFK family book PDF example.");

  await page.locator("#card-container .welcome-feature").first().waitFor({ state: "visible" });
  assert.equal(await page.locator("#card-container article.welcome-feature").count(), 4,
    "The empty Viewer state presents four feature articles.");
  assert.equal(await page.locator("#card-container details.welcome-feature").count(), 0,
    "Feature descriptions are not hidden in disclosure controls.");
  assert.equal(await page.locator("#card-container .welcome-feature h3").count(), 4,
    "Every feature article has a visible heading.");
  assert.equal(await page.locator("#card-container .welcome-feature p").count(), 5,
    "Every feature description and the resource links are visible immediately.");
  for (const paragraph of await page.locator("#card-container .welcome-feature p").all()) {
    assert.ok(await paragraph.isVisible(), "Feature descriptions are visible without interaction.");
  }
  assert.match(await page.title(), /Free Online Family Tree Maker/i);
  assert.match(await page.locator('meta[name="description"]').getAttribute("content"), /Import GEDCOM/);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),
    "https://ameros.github.io/open-genealogy-format/");
  assert.equal(await page.locator('meta[property="og:type"]').getAttribute("content"), "website");
  assert.equal(await page.locator('meta[name="twitter:card"]').getAttribute("content"), "summary");
  assert.match(await page.locator("#card-container .welcome-feature").nth(0).innerText(), /free online family tree maker/i);
  await page.evaluate(() => window.OGF_I18N.loadLanguage("pl"));
  await page.waitForFunction(() => document.getElementById("welcome-heading")?.textContent === "Zacznij tworzyć historię swojej rodziny");
  assert.match(await page.locator("#card-container .welcome-feature").nth(0).innerText(), /Twórz i edytuj za darmo/);
  assert.match(await page.locator("#card-container .welcome-feature").nth(1).innerText(), /Wizualizuj i drukuj wykresy/);
  await page.getByRole("button", { name: /viewer guide|help/i }).click();
  await page.waitForFunction(() => document.querySelector("#viewer-help-content h2")?.textContent === "Przewodnik Open Genealogy Viewer");
  assert.match(await page.locator("#viewer-help-content").innerText(), /Otwórz projekt lub wypróbuj przykład/);
  const helpLinks = page.locator("#viewer-help-modal .viewer-help-header-actions a");
  assert.equal(await helpLinks.count(), 4, "The help header shows four compact resource links.");
  assert.deepEqual(await helpLinks.evaluateAll(links => links.map(link => link.getAttribute("href"))), [
    "./learn/", "./journal/", "https://github.com/ameros/open-genealogy-format/discussions", "./services.html"
  ]);
  assert.deepEqual(await helpLinks.evaluateAll(links => links.map(link => link.getAttribute("aria-label"))), [
    "Poznaj OGF", "Artykuły redakcyjne", "Dołącz do dyskusji", "Potrzebujesz pomocy?"
  ]);
  assert.equal(await page.locator("#viewer-help-title").getAttribute("title"), "Przewodnik Open Genealogy Viewer");
  assert.deepEqual(await helpLinks.evaluateAll(links => links.map(link => link.querySelector("i")?.className)), [
    "icon-graduation-cap", "icon-rss", "icon-messages-square", "icon-hand-helping"
  ], "The Viewer help links use the curated Lucide font icon classes.");
  const renderedHelpGlyphs = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      fontLoaded: document.fonts.check('19px "OGV Lucide"'),
      codepoints: [...document.querySelectorAll("#viewer-help-modal .viewer-help-header-link i")]
        .map(icon => getComputedStyle(icon, "::before").content.codePointAt(1))
    };
  });
  assert.equal(renderedHelpGlyphs.fontLoaded, true, "The curated Lucide WOFF2 font loads in the Viewer.");
  assert.deepEqual(renderedHelpGlyphs.codepoints, [0xe234, 0xe14a, 0xe40d, 0xe3b8],
    "Each Viewer help link resolves to its exact Lucide Static 1.84.0 glyph.");
  const helpHeaderColors = await page.evaluate(() => ({
    guide: getComputedStyle(document.getElementById("viewer-help-title")).color,
    links: getComputedStyle(document.querySelector("#viewer-help-modal .viewer-help-header-link")).color
  }));
  assert.notEqual(helpHeaderColors.guide, helpHeaderColors.links,
    "The guide symbol stays muted gray while resource icons use the green action colour.");
  await page.evaluate(() => window.OGF_I18N.loadLanguage("fr"));
  await page.waitForFunction(() => document.querySelector("#viewer-help-content h2")?.textContent === "Guide de l’Open Genealogy Viewer");
  assert.match(await page.locator("#viewer-help-content").innerText(), /Ouvrir un projet ou essayer un exemple/);
  assert.doesNotMatch(await page.locator("#viewer-help-content").innerText(), /Przewodnik techniczny jest obecnie dostępny po angielsku/);
  await page.evaluate(() => window.OGF_I18N.loadLanguage("en"));
  await page.waitForFunction(() => document.querySelector("#viewer-help-content h2")?.textContent === "Open Genealogy Viewer Guide");
  await page.evaluate(() => document.getElementById("viewer-help-modal").classList.remove("open"));
  await page.waitForFunction(() => document.getElementById("welcome-heading")?.textContent === "Start building your family history");
  const gedcomChooser = page.waitForEvent("filechooser");
  await page.getByRole("link", { name: /import GEDCOM/i }).click();
  await gedcomChooser;
  assert.equal(await page.locator("#ged-input").getAttribute("accept"), ".ged,.gedcom",
    "The homepage GEDCOM link opens the existing GEDCOM file picker.");
  console.log("Browser smoke: homepage feature articles, immediate descriptions and SEO metadata passed.");

  // Viewer: deep-link to JFK in the real GEDCOM sample and verify his own
  // portrait, record details and mapped burial place.
  await page.goto(baseUrl + "/index.html?sample=en-gedcom&individual=I1604", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => {
    const count = document.getElementById("tab-ind")?.textContent || "";
    return /Individuals \([1-9]\d*\)/.test(count);
  }, { timeout: 30000 });
  // The deep link selects the Individual directly; the record list may remain hidden.
  const individualCount = await page.locator("#tab-ind").innerText();
  assert.match(individualCount, /Individuals \([1-9]\d*\)/);

  const card = page.locator("#card-container");
  await page.waitForFunction(() =>
    document.getElementById("card-container")?.innerText.includes("John F. Kennedy")
  );
  assert.match(await card.innerText(), /John F\. Kennedy/);
  const kennedyPortrait = card.locator('img.record-portrait');
  await kennedyPortrait.waitFor({ state: "visible" });
  await page.waitForFunction(() => {
    const image = document.querySelector("#card-container img.record-portrait");
    return !!image && image.complete && image.naturalWidth > 0 &&
      image.src.includes("John_F._Kennedy");
  });
  assert.ok(!(await card.innerText()).includes("kennedy-family-hyannis-port-1962.jpg"),
    "A configured image source must not be repeated as a visible field value when its portrait is displayed.");
  assert.ok(await card.locator('a[href*="google.com/maps"]').count() > 0,
    "The selected Individual card should expose its mapped burial place.");
  console.log("Browser smoke: Viewer sample loading, JFK deep link, local portrait and map link passed.");
  // General project export downloads the full YAML directly, without a scope modal.
  const originalYaml = await page.locator("#yaml-editor").inputValue();
  await page.locator("#export-menu-btn").click();
  const [fullDownload] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#export-yaml-action").click()
  ]);
  assert.equal(fs.readFileSync(await fullDownload.path(), "utf8"), originalYaml,
    "The general YAML action downloads the complete original project stream.");
  assert.equal(await page.locator("#yaml-export-modal").count(), 0,
    "The general YAML download does not open a scope-selection dialog.");

  // Switch into the Family Tree workspace before testing its contextual export.
  await page.goto(baseUrl + "/index.html?sample=en-gedcom&individual=I1604&view=tree", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => {
    const svg = document.getElementById("ogf-tree-svg");
    return document.querySelector("main")?.classList.contains("tree-mode") &&
      !!svg && svg.querySelectorAll("g.node").length > 0 &&
      (window.OGFTree?.getVisibleRecordIds?.().length || 0) > 0;
  }, { timeout: 30000 });

  // Tree-context export offers the currently rendered subgraph as OGF YAML.
  await page.locator("#tree-save-export-btn").click();
  const treeExportModal = page.locator("#save-modal");
  await treeExportModal.waitFor({ state: "visible" });
  assert.equal(await page.locator("#save-file-format").inputValue(), "pdf",
    "PDF remains the default tree export format.");
  await page.locator("#save-file-format").selectOption("yaml");
  await page.waitForFunction(() => document.getElementById("svg-print-options")?.hidden === true);
  assert.match(await page.locator("#save-format-help").innerText(), /displayed tree/i);
  const [treeDownload] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#confirm-save-btn").click()
  ]);
  const treeYaml = fs.readFileSync(await treeDownload.path(), "utf8");
  assert.ok(treeYaml.length < originalYaml.length,
    "Displayed-tree YAML contains fewer records than the complete project.");
  assert.ok(treeYaml.includes('id: "@meta@"') && treeYaml.includes('id: "@dictionary@"'),
    "Displayed-tree YAML retains metadata and dictionary documents.");
  assert.ok(treeYaml.includes("@I1604@"), "Displayed-tree YAML retains the selected proband.");
  assert.equal(await page.locator("#yaml-export-displayed").count(), 0,
    "Tree export uses the shared format selector rather than a second YAML scope dialog.");
  console.log("Browser smoke: full-project YAML download and displayed-tree YAML export passed.");

  // Descendant depth must add another real generation, not merely redraw the
  // same one-generation tree. This GEDCOM sample has a known three-generation
  // chain: Janet Norton Lee -> Jacqueline Kennedy -> Caroline Kennedy.
  await page.goto(baseUrl + "/index.html?sample=en-gedcom&individual=I1615&view=tree", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => {
    const ids = window.OGFTree?.getVisibleRecordIds?.() || [];
    return document.querySelector("main")?.classList.contains("tree-mode") &&
      ids.includes("@I1615@") && ids.includes("@I1605@");
  }, { timeout: 30000 });
  const oneDescendantGeneration = await page.evaluate(() => window.OGFTree.getVisibleRecordIds());
  assert.ok(oneDescendantGeneration.includes("@I1605@"),
    "Descendants=1 should include the selected person's child.");
  assert.ok(!oneDescendantGeneration.includes("@I1611@"),
    "Descendants=1 should not include a grandchild.");
  await page.locator("#tree-child-generations").selectOption("2");
  await page.waitForFunction(() => (window.OGFTree?.getVisibleRecordIds?.() || []).includes("@I1611@"), { timeout: 10000 });
  const twoDescendantGenerations = await page.evaluate(() => window.OGFTree.getVisibleRecordIds());
  assert.ok(twoDescendantGenerations.includes("@I1611@"),
    "Descendants=2 should include the grandchild in the next generation.");
  assert.ok(twoDescendantGenerations.length > oneDescendantGeneration.length,
    "Increasing descendant depth should expand the rendered tree.");
  console.log("Browser smoke: Family Tree descendant generation control expands to grandchildren.");
  // A record added after loading the GEDCOM-derived YAML sample follows its imported IDs.
  await page.goto(baseUrl + "/index.html?sample=en-gedcom", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => {
    const yaml = document.getElementById("yaml-editor")?.value || "";
    return yaml.includes('type: Individual') && document.getElementById("add-ind-btn");
  }, { timeout: 30000 });
  const beforeAddYaml = await page.locator("#yaml-editor").inputValue();
  const importedIndividualNumbers = [...beforeAddYaml.matchAll(/^id:\s*["']?@I(\d+)@["']?\s*$/gm)].map(match => Number(match[1]));
  assert.ok(importedIndividualNumbers.length > 0, "GEDCOM-derived sample contains imported Individual IDs.");
  const nextImportedIndividualNumber = Math.max(...importedIndividualNumbers) + 1;
  await page.locator("#add-record-menu-btn").click();
  await page.locator("#add-ind-btn").click();
  const afterAddYaml = await page.locator("#yaml-editor").inputValue();
  assert.ok(afterAddYaml.includes(`id: "@I${nextImportedIndividualNumber}@"`),
    "A new Individual added after GEDCOM import continues the imported @I<number>@ sequence.");
  console.log("Browser smoke: Add Individual continues the imported GEDCOM identifier convention.");



  
  // Dictionary editor: exercise real user actions rather than checking HTML
  // source fragments. A new field must belong to the section where it was added,
  // and its record-type guidance must survive saving.
  await page.evaluate(() => openDictionaryEditor());
  const dictionaryModal = page.locator("#dictionary-modal");
  await dictionaryModal.waitFor({ state: "visible" });
  const editorStructure = await dictionaryModal.evaluate(modal => ({
    fieldCards: modal.querySelectorAll(".dictionary-row-fields").length,
    typeFieldsets: modal.querySelectorAll("fieldset.dict-types-field").length,
    typeOptions: modal.querySelectorAll(".dict-type-options").length,
    fieldHandles: [...modal.querySelectorAll(".field-drag-handle")].every(handle =>
      handle.classList.contains("dictionary-drag-handle") && handle.draggable),
    groupHandles: [...modal.querySelectorAll(".group-drag-handle")].every(handle =>
      handle.classList.contains("dictionary-drag-handle") && handle.draggable)
  }));
  assert.ok(editorStructure.fieldCards > 0 && editorStructure.typeFieldsets > 0 && editorStructure.typeOptions > 0,
    "Dictionary entries should render structured cards with record-type controls.");
  assert.ok(editorStructure.fieldHandles && editorStructure.groupHandles,
    "Field and section drag handles should be draggable controls.");
  const initialSections = await dictionaryModal.locator(".dictionary-group-section").count();
  await dictionaryModal.locator("#add-dictionary-group-btn").click();
  const newSection = dictionaryModal.locator(".dictionary-group-section").nth(initialSections);
  await newSection.locator(".dictionary-add-field-to-group").click();
  const addedRow = newSection.locator(".dictionary-row").last();
  await addedRow.locator(".dict-key").fill("browser_test_field");
  await addedRow.locator(".dict-label").fill("Browser test field");
  await addedRow.locator('.dict-types-field input[value="Individual"]').uncheck();
  await addedRow.locator('.dict-types-field input[value="Family"]').check();
  assert.equal(await addedRow.locator(".dict-types-field input:checked").count(), 1,
    "The newly added field should retain its selected record type.");
  await dictionaryModal.locator("#save-dictionary-btn").click();
  const savedDictionaryField = await page.evaluate(() => {
    const dictionary = state.docs.find(doc => doc.id === "@dictionary@" || doc.type === "Dictionary");
    return dictionary?.entries.find(entry => entry.key === "browser_test_field") || null;
  });
  assert.ok(savedDictionaryField, "The new dictionary field should be saved.");
  assert.equal(savedDictionaryField.group, initialSections + 1,
    "A field added inside a new section must retain that section's group.");
  assert.deepEqual(JSON.parse(JSON.stringify(savedDictionaryField.value.record_types)), ["Family"],
    "The saved field must retain its selected record type.");
  console.log("Browser smoke: Dictionary editor add-to-section and record-type persistence passed.");


  // Journal sample links must open the corresponding Viewer samples from the article itself.
  await page.goto(baseUrl + "/journal/facts-and-events/", { waitUntil: "domcontentloaded" });
  await page.getByRole("link", { name: /Open the Person Timeline sample/ }).click();
  await page.waitForURL(/sample=en-timeline/);
  await page.waitForFunction(() => (document.getElementById("yaml-status")?.textContent || "").includes("and opened the requested record/view."));
  assert.equal(new URL(page.url()).searchParams.get("individual"), "I-T1");
  console.log("Browser smoke: Journal Person Timeline sample link passed.");

  await page.goto(baseUrl + "/journal/facts-and-events/", { waitUntil: "domcontentloaded" });
  await page.getByRole("link", { name: /Open the Repeated Events sample/ }).click();
  await page.waitForURL(/sample=en-repeated/);
  await page.waitForFunction(() => (document.getElementById("yaml-status")?.textContent || "").includes("and opened the requested record/view."));
  assert.equal(new URL(page.url()).searchParams.get("individual"), "I-1");
  console.log("Browser smoke: Journal Repeated Events sample link passed.");

  // Person Timeline: exercise the deep link through sample loading and verify
  // that the real SVG view is populated for the selected Individual.
  await page.goto(baseUrl + "/index.html?sample=en-timeline&individual=I-T1&view=timeline", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => (document.getElementById("yaml-status")?.textContent || "").includes("and opened the requested record/view."));
  const timeline = page.locator("#person-timeline-modal");
  await timeline.waitFor({ state: "visible" });
  await page.waitForFunction(() => {
    const svg = document.getElementById("person-timeline-svg");
    return !!svg && svg.querySelectorAll("g, text").length > 0;
  });
  assert.match(await page.locator("#person-timeline-title").innerText(), /Person timeline/i);
  assert.match(await page.locator("#person-timeline-status").innerText(), /Events:/);
  console.log("Browser smoke: Person Timeline deep link and rendered events passed.");

  // Family data cards retain their full details. Family Tree nodes use a
  // compact label: family photo, partner names and marriage date only.
  await page.goto(baseUrl + "/index.html?sample=en-gedcom&family=F799", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() =>
    document.getElementById("card-container")?.innerText.includes("Jacqueline Kennedy")
  );
  await page.waitForFunction(() => {
    const image = document.querySelector('#card-container img[src*="kennedy-family-hyannis-port-1962.jpg"]');
    return !!image && image.complete && image.naturalWidth > 0;
  }, { timeout: 30000 });
  const familyPhoto = await page.request.get(baseUrl + "/samples/images/kennedy-family-hyannis-port-1962.jpg");
  assert.equal(familyPhoto.status(), 200, "The Kennedy family photograph should be served from local sample assets.");
  await page.goto(baseUrl + "/index.html?sample=en-gedcom&family=F799&view=tree", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => (document.getElementById("yaml-status")?.textContent || "").includes("and opened the requested record/view."));
  await page.waitForFunction(() => {
    const svg = document.getElementById("ogf-tree-svg");
    return document.querySelector("main")?.classList.contains("tree-mode") &&
      !!svg && svg.querySelectorAll("g.ogf-tree-inner > *").length > 0;
  });
  assert.equal(await page.locator("#tree-pane").isVisible(), true);
  const familyNode = page.locator("#ogf-tree-svg g.node.ogf-dagre-family").first();
  await page.waitForFunction(() => {
    const node = document.querySelector("#ogf-tree-svg g.node.ogf-dagre-family");
    return !!node?.querySelector(".ogf-tree-family-image") &&
      !!node.querySelector(".ogf-svg-family-name") &&
      !!node.querySelector(".ogf-svg-family-detail");
  });
  const familyNodeText = await familyNode.evaluate(el => el.textContent || "");
  assert.match(familyNodeText, /Jacqueline Kennedy/);
  assert.match(familyNodeText, /John F\. Kennedy/);
  assert.match(familyNodeText, /12 SEP 1953/);
  assert.doesNotMatch(familyNodeText, /Newport|Rhode Island|St\. Mary/);
  assert.doesNotMatch(familyNodeText, /divorc/i);
  const familyLabelBounds = await familyNode.locator(".ogf-svg-node-label").evaluate(el => {
    const box = el.getBBox();
    return { left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height };
  });
  assert.ok(familyLabelBounds.left >= -117 && familyLabelBounds.right <= 117 &&
    familyLabelBounds.top >= -117 && familyLabelBounds.bottom <= 117,
    "Family node photo and text label should remain comfortably inside the 250-unit circular node.");
  console.log("Browser smoke: Family node photo, partner names and marriage date-only label passed.");

  // Source Network: open a Source record directly and verify both its graph
  // and inspector, which exercises the shared reference index in the browser.
  await page.goto(baseUrl + "/index.html?sample=en-source-network&source=S1&view=source-network", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => (document.getElementById("yaml-status")?.textContent || "").includes("and opened the requested record/view."));
  await page.waitForFunction(() => {
    const overlay = document.getElementById("source-network-overlay");
    const status = document.getElementById("source-network-status")?.textContent || "";
    const inspector = document.getElementById("source-network-inspector")?.innerText || "";
    const svg = document.getElementById("source-network-svg");
    return overlay && !overlay.hidden && /Records:/.test(status) &&
      /Source/i.test(inspector) && !!svg && svg.querySelectorAll(".source-network-root > *").length > 0;
  });
  assert.match(await page.locator("#source-network-inspector").innerText(), /Source/);
  console.log("Browser smoke: Source Network deep link, graph and inspector passed.");

  if (failures.length) {
    throw new Error("Browser diagnostics reported errors:\n- " + failures.join("\n- "));
  }
  console.log("Browser diagnostics: no page errors, console errors, or failed local requests.");

  // Generate a real PDF from the JFK ancestry report in Chromium. The print
  // dialog is intercepted, but the PDF bytes are produced by the browser.
  await page.context().addInitScript(() => {
    window.print = () => { document.documentElement.dataset.printRequested = "true"; };
  });
  await page.goto(baseUrl + "/index.html?sample=en-gedcom&individual=I1604", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() =>
    document.getElementById("card-container")?.innerText.includes("John F. Kennedy")
  , { timeout: 30000 });
  await page.evaluate(async () => { await window.OGF_I18N.loadLanguage("pl"); });
  assert.equal(await page.evaluate(() => window.OGF_I18N.translate("Generation")), "Pokolenie");
  assert.equal(await page.evaluate(() => window.OGF_I18N.translate("Grandparents")), "Dziadkowie");
  await page.evaluate(async () => {
    const blob = await fetch("/samples/images/kennedy-family-hyannis-port-1962.jpg").then(response => response.blob());
    const localObjectUrl = URL.createObjectURL(blob);
    window.__ogfReportTestOriginalGetImageUrl = window.OGFApp.getImageUrl;
    window.__ogfReportTestLocalObjectUrl = localObjectUrl;
    window.OGFApp.getImageUrl = doc =>
      String(doc.id).replace(/^@|@$/g, "") === "I1604"
        ? localObjectUrl
        : window.__ogfReportTestOriginalGetImageUrl(doc);
  });
  // Add a synthetic second marriage for a person included only as the
  // proband's spouse. It must not pull that spouse's separate family into
  // either report.
  const spouseOnlyFamilyId = await page.evaluate(() => {
    const app = window.OGFApp;
    const docs = app.getDocs();
    const meta = app.getMeta() || {};
    const familyConfig = meta.tree?.family || {};
    const partnerFields = Array.isArray(familyConfig.partners) ? familyConfig.partners : [];
    const familyType = meta.tree?.family_type || "Family";
    const probandId = String(app.getSelectedId() || "").replace(/^@|@$/g, "");
    const refs = value => {
      if (Array.isArray(value)) return value.flatMap(refs);
      if (value && typeof value === "object") return Object.values(value).flatMap(refs);
      return [...String(value ?? "").matchAll(/@([^@\\s]+)@/g)].map(match => match[1]);
    };
    const spouseId = docs.filter(doc => doc.type === familyType)
      .find(doc => refs(partnerFields.flatMap(key => doc.map?.[key] ?? [])).includes(probandId));
    const spouse = spouseId && refs(partnerFields.flatMap(key => spouseId.map?.[key] ?? []))
      .find(id => id !== probandId);
    if (!spouse || !partnerFields.length) throw new Error("Could not build the spouse-only marriage regression fixture.");
    const syntheticId = "F_TEST_SPOUSE_ONLY_MARRIAGE";
    const syntheticFamily = {
      id: "@" + syntheticId + "@",
      type: familyType,
      map: { [partnerFields[0]]: "@" + spouse + "@", regression_fixture: true }
    };
    window.__ogfOriginalGetDocs = app.getDocs;
    app.getDocs = () => [...docs, syntheticFamily];
    return syntheticId;
  });
  const pdfCompatibility = await page.evaluate(() => {
    const checker = window.OGFAncestryReport?.isFirefoxMac;
    const confirm = window.OGFAncestryReport?.confirmPdfCompatibility;
    if (typeof checker !== "function" || typeof confirm !== "function") return null;
    const firefoxMac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7; rv:134.0) Gecko/20100101 Firefox/134.0";
    const firefoxWindows = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:134.0) Gecko/20100101 Firefox/134.0";
    const safariMac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15";
    let prompted = "";
    const cancelled = confirm(firefoxMac, message => { prompted = message; return false; });
    const continued = confirm(firefoxMac, () => true);
    const unaffected = confirm(firefoxWindows, () => { throw new Error("Windows Firefox must not prompt"); });
    const safari = confirm(safariMac, () => { throw new Error("Safari must not prompt"); });
    return { detectsFirefoxMac: checker(firefoxMac), detectsFirefoxWindows: checker(firefoxWindows),
      detectsSafariMac: checker(safariMac), cancelled, continued, unaffected, safari, prompted };
  });
  assert.ok(pdfCompatibility, "PDF browser compatibility helper should be available.");
  assert.equal(pdfCompatibility.detectsFirefoxMac, true);
  assert.equal(pdfCompatibility.detectsFirefoxWindows, false);
  assert.equal(pdfCompatibility.detectsSafariMac, false);
  assert.equal(pdfCompatibility.cancelled, false, "Users should be able to cancel the Firefox PDF export warning.");
  assert.equal(pdfCompatibility.continued, true, "Users should be able to continue after the warning.");
  assert.equal(pdfCompatibility.unaffected, true);
  assert.equal(pdfCompatibility.safari, true);
  assert.match(pdfCompatibility.prompted, /Firefox/);

  await page.locator("#export-menu-btn").click();
  assert.match(await page.locator("#export-ancestry-pdf-action").innerText(), /Księga przodków PDF/);
  const reportPopupPromise = page.waitForEvent("popup");
  await page.locator("#export-ancestry-pdf-action").click();
  const reportPage = await reportPopupPromise;
  await reportPage.waitForFunction(() =>
    document.body.dataset.reportReady === "true" &&
    document.documentElement.dataset.printRequested === "true"
  , { timeout: 15000 });
  const reportText = await reportPage.locator("body").innerText();
  const ancestryTimeline = reportPage.locator(".proband-timeline");
  assert.equal(await ancestryTimeline.count(), 1, "The ancestry book should include one proband timeline.");
  assert.ok(await ancestryTimeline.locator(".timeline-event-card").count() > 0,
    "The ancestry proband timeline should contain the configured chronological events.");
  const ancestryTimelineText = await ancestryTimeline.innerText();
  assert.match(ancestryTimelineText, /Rodzic|Małżonek/,
    "Timeline relationship labels should use the active Viewer language.");
  assert.doesNotMatch(ancestryTimelineText, /\b(?:Parent|Spouse)\b/,
    "English relationship labels should not leak into a Polish PDF timeline.");
  assert.equal(await ancestryTimeline.evaluate(node => node.previousElementSibling?.classList.contains("record-pair")), true,
    "The proband timeline should follow the proband's opening details pair.");
  assert.match(reportText, /Ta książka przedstawia jej wszystkich bezpośrednich przodków/);
  assert.match(reportText, /John F\. Kennedy/);
  assert.match(reportText, /John F\. Kennedy\s+♂/,
    "The configured male gender should appear as a symbol beside the person’s name.");
  assert.doesNotMatch(reportText, /Płeć\s+|Sex\s+Male|Sex\s+Female/i,
    "The configured gender field should not be printed as a text detail.");
  assert.doesNotMatch(reportText, /Deat\s+Y(?:\s|$)/i,
    "The configured deceased boolean marker should not be printed as a text detail.");
  assert.match(reportText, /Pokolenie 2 — Rodzice/);
  assert.ok(!reportText.includes("Generation 2") && !reportText.includes("Grandparents"), "Generation headings should be localized rather than hardcoded in English.");
  assert.ok(!/@[^@\s]+@/.test(reportText),
    "Person and Family identifiers should not be printed in the ancestry report.");
  assert.ok(reportText.includes("Pokazane rodzeństwo:"),
    "The report should state how many siblings are included out of the known total.");
  assert.ok(/Pokazane rodzeństwo: [0-9]+ z [0-9]+/.test(reportText),
    "The sibling count should include both the displayed and known totals.");
  assert.equal(await reportPage.locator(".field-row dt").first().evaluate(el => getComputedStyle(el).textAlign), "left",
    "Field labels should be left-aligned like the Viewer card details.");
  assert.match(reportText, /Uwzględnione pokolenia:/);
  assert.match(reportText, /Rodzeństwo probanta/);
  const siblingRoles = await reportPage.locator(".record-roles").allInnerTexts();
  assert.ok(siblingRoles.some(role => role.includes("Rodzeństwo probanta")), "The proband siblings should be included.");
  assert.ok(siblingRoles.filter(role => role.includes("Rodzeństwo")).every(role => role === "Rodzeństwo probanta"),
    "Only siblings of the proband should be included; ancestor siblings must not appear.");
  await reportPage.waitForFunction(() => {
    const image = document.querySelector(".record-image img");
    return !!image && image.complete && image.naturalWidth > 0;
  }, { timeout: 15000 });
  assert.ok(await reportPage.locator(".record-image img").count() > 0, "The ancestry report should include the proband portrait.");
  const mapLink = reportPage.locator(".record-card .map-link").first();
  assert.ok(await mapLink.count() > 0, "Coordinate pairs should produce a Google Maps link in the ancestry report.");
  assert.match(await mapLink.getAttribute("href"), /^https:\/\/www\.google\.com\/maps\/place\//,
    "The ancestry report map link should open the paired coordinates in Google Maps.");
  assert.equal(await reportPage.locator(".record-image").count(), await reportPage.locator(".record-card").count(),
    "Every record should reserve the same portrait column, even when no image is available.");
  assert.ok(await reportPage.locator(".record-image-empty .record-image-placeholder").count() > 0,
    "Records without portraits should keep an empty portrait column.");
  const duplicatedImageCaptions = await reportPage.locator(".image-caption").evaluateAll(nodes =>
    nodes.filter(node => node.closest(".record-card")?.querySelector(".record-fields")?.innerText.includes(node.textContent)).length);
  assert.equal(duplicatedImageCaptions, 0, "A portrait caption should not be repeated in the same record's data details.");
  assert.ok(!reportText.includes("kennedy-family-hyannis-port-1962.jpg"),
    "A configured image source must not appear as a text field when its portrait is displayed in the PDF.");
  assert.ok(await reportPage.locator(".person-navigation-link").count() > 0,
    "Person cards should link to the relevant Family records.");
  const firstPersonLink = reportPage.locator(".person-navigation-link").first();
  const targetHash = await firstPersonLink.getAttribute("href");
  assert.match(targetHash || "", /^#family-/,
    "Parent, spouse and child navigation should target a Family record, not an Individual card.");
  assert.equal(await reportPage.locator(targetHash).count(), 1,
    "Every relationship navigation link should have a matching Family card.");
  await firstPersonLink.click();
  assert.equal(await reportPage.evaluate(() => location.hash), targetHash,
    "Relationship links should navigate to the corresponding Family card.");
  assert.ok(await reportPage.locator(".generation .record-card").filter({ has: reportPage.locator(".family-diagram") }).count() > 0,
    "The proband's marriage diagram should be interleaved with the opening generation's person cards.");
  assert.match(reportText, /Małżonkowie/);
  assert.ok(await reportPage.locator(".record-card > .generation-heading").filter({ hasText: /Małżonkowie|Spouses/ }).count() > 0,
    "The spouse heading should be inline in the first spouse record card, not a detached section heading.");
  assert.ok(await reportPage.locator(".record-card > .generation-heading").filter({ hasText: /Relacje|Relationships/ }).count() > 0,
    "The Family heading should be inline in the first Family record card.");
  const sourceCard = reportPage.locator(".related-sources .record-card").filter({ hasText: "John F. Kennedy biography" });
  assert.equal(await sourceCard.count(), 1,
    "Sources referenced by included Individual records should have their own cards in the report.");
  const sourceLink = reportPage.locator(".record-card").filter({ hasText: "John F. Kennedy" }).locator('a[href="#source-S1"]');
  assert.equal(await sourceLink.count(), 1,
    "A source citation should link directly to its Source card.");
  assert.equal(await reportPage.locator("#source-S1").count(), 1,
    "The source citation destination should exist in the Sources section.");
  const sourceBacklink = sourceCard.locator('.source-navigation a[href="#person-I1604"]');
  assert.equal(await sourceBacklink.count(), 1,
    "A Source card should link back to each included Individual that references it.");
  assert.match(await sourceCard.locator(".source-navigation").innerText(), /John F\\. Kennedy|John F\. Kennedy/);
  assert.equal(await sourceCard.locator(".record-image").count(), 1,
    "Source records should use the same portrait/image area as other report records.");
  const embeddedImage = await reportPage.locator(".record-image img").first().getAttribute("src");
  assert.match(embeddedImage, /^data:image\/(?:jpeg|png|webp);base64,/i,
    "The local portrait should be embedded in the print document, not left as a popup-dependent URL.");
  const pairCounts = await reportPage.locator(".record-pair").evaluateAll(pairs =>
    pairs.map(pair => pair.querySelectorAll(".record-card").length));
  assert.ok(pairCounts.length > 0 && pairCounts.every(count => count >= 1 && count <= 2),
    "Each print page group should contain one or two complete record cards.");
  assert.equal(await reportPage.locator(".record-card").first().evaluate(el => getComputedStyle(el).breakInside),
    "avoid", "A record card should not split across printed pages when it can be kept whole.");
  assert.equal(await reportPage.locator(".record-pair").first().evaluate(el => getComputedStyle(el).breakInside),
    "auto", "A pair must be allowed to flow when its combined cards do not fit, rather than leaving a large blank area.");
  assert.equal(await reportPage.locator(".record-card > .generation-heading").first().evaluate(el => getComputedStyle(el).display),
    "block", "A generation heading must occupy a full-width first row above the portrait and details columns.");
  assert.equal(await reportPage.locator(".record-layout").first().evaluate(el => getComputedStyle(el).display),
    "table", "The portrait and details must remain side-by-side in a separate row below the heading.");
  const disclosureMarkers = await reportPage.locator(".record-card summary").evaluateAll(nodes =>
    nodes.map(node => ({
      marker: getComputedStyle(node, "::marker").content,
      webkitMarker: getComputedStyle(node, "::-webkit-details-marker").display
    })));
  assert.ok(disclosureMarkers.every(item => item.marker === "none" || item.marker === '""') &&
    disclosureMarkers.every(item => item.webkitMarker === "none"),
    "Native disclosure chevrons must not appear inside PDF record cards.");
  const markerDiagnostics = await reportPage.locator("body").evaluate(body => {
    const disclosures = [...body.querySelectorAll("details, summary")].map(node => ({
      tag: node.tagName, className: node.className, parent: node.parentElement?.outerHTML.slice(0, 700)
    }));
    const pseudoMarkers = [...body.querySelectorAll("*")].flatMap(node => ["::before", "::after", "::marker", "::-webkit-details-marker"]
      .map(pseudo => ({ node, pseudo, content: getComputedStyle(node, pseudo).content, display: getComputedStyle(node, pseudo).display }))
      .filter(item => item.content && item.content !== "none" && item.content !== "normal"));
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    const textMarkers = [];
    while (walker.nextNode()) {
      const value = walker.currentNode.nodeValue.trim();
      if (/^>+$/.test(value)) textMarkers.push({ value, parent: walker.currentNode.parentElement?.outerHTML.slice(0, 700) });
    }
    return {
      disclosures,
      pseudoMarkers: pseudoMarkers.map(item => ({
        tag: item.node.tagName, className: item.node.className, pseudo: item.pseudo,
        content: item.content, display: item.display, html: item.node.outerHTML.slice(0, 500)
      })),
      textMarkers
    };
  });
  console.log("PDF marker diagnostic: " + JSON.stringify(markerDiagnostics));
  assert.equal(markerDiagnostics.textMarkers.length, 0,
    "The ancestry report must not contain standalone greater-than text nodes.");
  assert.equal(await reportPage.locator(".record-card > .generation-heading").first().evaluate(el => el.nextElementSibling?.classList.contains("record-layout")),
    true, "The full-width heading must be immediately followed by the two-column record layout.");
  assert.equal(await reportPage.locator(".record-card").first().evaluate(el => getComputedStyle(el).display),
    "block", "A record card should keep the full-width generation heading above its separate two-column layout.");
  assert.ok((await reportPage.locator("body").evaluate(el => getComputedStyle(el).fontFamily)).includes("Poppins"),
    "The report should inherit OGF typography.");
  assert.match(await reportPage.locator(".record-card").first().evaluate(el => getComputedStyle(el).backgroundColor),
    /rgb\(245, 248, 250\)/, "Record cards should use the cool Journal surface instead of the pink Viewer backdrop.");
  assert.ok(!reportText.includes("Relacje — oryginalne rekordy Family"),
    "Family records should no longer be collected under a detached relationships heading.");
  assert.ok(!reportText.includes("@F800@"), "Family record identifiers should not be printed.");
  assert.equal(await reportPage.locator("#family-" + spouseOnlyFamilyId).count(), 0,
    "A spouse's separate marriage must not be included in an ancestry report when that spouse is only related through the proband.");
  const familyDiagrams = reportPage.locator(".family-diagram svg");
  assert.ok(await familyDiagrams.count() > 0, "Family record cards with linked partners or children should render compact relationship diagrams.");
  assert.equal(await reportPage.locator(".family-diagram").count(), await reportPage.locator(".generation .family-diagram").count(),
    "Each included Family record should appear once inside its partner generation.");
  assert.ok(await reportPage.locator('.family-diagram a.family-diagram-link-overlay[href^="#person-"]').count() > 0,
    "Diagram person nodes should link to their corresponding Individual cards.");
  const ancestryDiagramPalette = await reportPage.locator(".family-diagram svg").first().evaluate(svg => {
    const styles = getComputedStyle(document.documentElement);
    const color = token => styles.getPropertyValue(token).trim();
    const normalizeColor = value => {
      if (!value) return "";
      const probe = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const shape = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      shape.style.stroke = value;
      probe.appendChild(shape);
      document.body.appendChild(probe);
      const normalized = getComputedStyle(shape).stroke;
      probe.remove();
      return normalized;
    };
    const stroke = selector => {
      const node = svg.querySelector(selector);
      return node ? getComputedStyle(node).stroke : null;
    };
    return {
      male: [normalizeColor(color("--treeMaleOutline")), stroke(".ogf-gender-male rect")],
      female: [normalizeColor(color("--treeFemaleOutline")), stroke(".ogf-gender-female rect")],
      family: [normalizeColor(color("--treeFamilyOutline")), stroke(".ogf-tree-family-marker")]
    };
  });
  for (const [kind, [themeColor, diagramColor]] of Object.entries(ancestryDiagramPalette)) {
    assert.ok(themeColor, "The standalone PDF report must carry the selected tree palette token for " + kind + ".");
    assert.equal(diagramColor, themeColor,
      "The ancestry PDF " + kind + " diagram color must match the selected tree palette exactly.");
  }
  const ancestryDiagramImageSources = await reportPage.locator(".family-diagram image").evaluateAll(nodes =>
    nodes.map(node => node.getAttribute("href") || node.getAttributeNS("http://www.w3.org/1999/xlink", "href")));
  assert.ok(ancestryDiagramImageSources.length > 0, "The ancestry family diagrams should include available portraits.");
  assert.ok(ancestryDiagramImageSources.every(src =>
    /^(?:data:image\/|https?:\/\/|blob:)/i.test(src || "")),
    "Every ancestry diagram portrait should use an embedded image or an absolute browser-loadable source URL.");
  assert.ok(ancestryDiagramImageSources.some(src => src === embeddedImage),
    "The proband's embedded portrait should also be reused inside the family diagram.");
  const ancestryDiagramImagesDecoded = await reportPage.locator(".family-diagram image").evaluateAll(async nodes =>
    Promise.all(nodes.map(node => new Promise(resolve => {
      const url = node.getAttribute("href") || node.getAttributeNS("http://www.w3.org/1999/xlink", "href");
      const probe = new Image();
      probe.onload = () => resolve(probe.naturalWidth > 0 && probe.naturalHeight > 0);
      probe.onerror = () => resolve(false);
      probe.src = url || "";
      if (probe.complete) resolve(probe.naturalWidth > 0 && probe.naturalHeight > 0);
    }))));
  assert.ok(ancestryDiagramImagesDecoded.every(Boolean),
    "Every embedded ancestry diagram portrait should decode as an image.");
  assert.equal(await reportPage.locator(".family-diagram canvas").count(), 0, "Family diagrams should use lightweight inline SVG, not canvas.");
  await assertLocalAnchorsResolve(reportPage, "Ancestry report");
  const ancestryDocumentUrl = await reportPage.evaluate(() => location.href.split("#")[0]);
  assert.ok(!ancestryDocumentUrl.startsWith("blob:"), "The ancestry report must not use a temporary blob URL.");
  const ancestryAnchorBases = await reportPage.locator('a[href^="#"]').evaluateAll(nodes =>
    nodes.map(node => new URL(node.getAttribute("href"), document.baseURI)));
  const ancestryDocumentBase = new URL(ancestryDocumentUrl);
  assert.ok(ancestryAnchorBases.every(url =>
    url.origin === ancestryDocumentBase.origin &&
    url.pathname === ancestryDocumentBase.pathname &&
    url.search === ancestryDocumentBase.search),
    "Ancestry report fragment links must resolve within the report document.");
  await assertNoLocalExternalLinks(reportPage, "Ancestry report");
  const pdfPath = path.join(ROOT, "test-results", "ancestry-report-jfk.pdf");
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  await reportPage.pdf({ path: pdfPath, format: "A4", landscape: true, printBackground: true });
  const pdfBytes = fs.readFileSync(pdfPath);
  assert.equal(pdfBytes.subarray(0, 4).toString(), "%PDF", "Chromium should generate a valid PDF.");
  assert.ok(pdfBytes.length > 10000, "The JFK ancestry report PDF should contain rendered pages.");
  await reportPage.close();

  // Descendants are a separate export action and traverse child branches from
  // the same selected Individual, without changing the ancestry report.
  const exportMenu = page.locator("#export-menu");
  if (!(await exportMenu.isVisible())) await page.locator("#export-menu-btn").click();
  const descendantsAction = page.locator("#export-descendants-pdf-action");
  assert.match(await descendantsAction.innerText(), /Descendants book PDF|Księga potomków PDF/);
  const descendantsState = await page.evaluate(() => ({
    selectedId: window.OGFApp?.getSelectedId?.(),
    selectedType: window.OGFApp?.getDocs?.().find(doc => doc.id === window.OGFApp?.getSelectedId?.())?.type,
    disabled: document.getElementById("export-descendants-pdf-action")?.disabled,
    menuHidden: document.getElementById("export-menu")?.hidden
  }));
  assert.equal(descendantsState.selectedType, "Individual",
    "The selected record should remain an Individual after the ancestry report is closed.");
  assert.equal(descendantsState.disabled, false,
    "The separate descendants report action should remain enabled for the selected Individual.");
  const descendantsPopupPromise = page.waitForEvent("popup");
  await descendantsAction.click();
  const descendantsPage = await descendantsPopupPromise;
  await descendantsPage.waitForFunction(() =>
    document.body.dataset.reportReady === "true" &&
    document.documentElement.dataset.printRequested === "true"
  , { timeout: 15000 });
  const descendantsText = await descendantsPage.locator("body").innerText();
  const descendantsTimeline = descendantsPage.locator(".proband-timeline");
  assert.equal(await descendantsTimeline.count(), 1, "The descendants book should include one proband timeline.");
  assert.ok(await descendantsTimeline.locator(".timeline-event-card").count() > 0,
    "The descendants proband timeline should contain the configured chronological events.");
  const descendantsTimelineDetailLabels = await descendantsTimeline.locator(".timeline-detail-label").allInnerTexts();
  assert.doesNotMatch(descendantsTimelineDetailLabels.join(" "), /\b(?:Parent|Spouse|Child)\b/,
    "English relationship detail labels should not leak into a Polish PDF timeline.");
  const descendantTextMarkers = await descendantsPage.locator("body").evaluate(body => {
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    const markers = [];
    while (walker.nextNode()) {
      const value = walker.currentNode.nodeValue.trim();
      if (/^>+$/.test(value)) markers.push({ value, parent: walker.currentNode.parentElement?.outerHTML.slice(0, 700) });
    }
    return markers;
  });
  assert.equal(descendantTextMarkers.length, 0,
    "The descendants report must not contain standalone greater-than text nodes.");
  assert.match(descendantsText, /Ta książka przedstawia jej wszystkich bezpośrednich potomków/);
  assert.match(descendantsText, /Children|Child|Grandchildren|Grandchild|Dzieci|Wnuki/,
    "The descendant report should include the proband's next generation when known.");
  assert.ok(await descendantsPage.locator(".generation .family-diagram").count() > 0,
    "The descendant report should interleave Family diagrams with the relevant generation's person cards.");
  assert.ok(await descendantsPage.locator(".record-card > .generation-heading").filter({ hasText: /Relacje|Relationships/ }).count() > 0,
    "The descendant Family heading should be inline in its first Family record card.");
  const descendantDiagrams = descendantsPage.locator(".family-diagram svg");
  assert.ok(await descendantDiagrams.count() > 0,
    "Descendant Family records should render compact relationship diagrams.");
  assert.ok(await descendantsPage.locator('.family-diagram a.family-diagram-link-overlay[href^="#person-"]').count() > 0,
    "Descendant diagram person nodes should link to their corresponding Individual cards.");
  const descendantsDiagramImageSources = await descendantsPage.locator(".family-diagram image").evaluateAll(nodes =>
    nodes.map(node => node.getAttribute("href") || node.getAttributeNS("http://www.w3.org/1999/xlink", "href")));
  assert.ok(descendantsDiagramImageSources.length > 0, "The descendants family diagrams should include available portraits.");
  assert.ok(descendantsDiagramImageSources.every(src =>
    /^(?:data:image\/|https?:\/\/|blob:)/i.test(src || "")),
    "Every descendants diagram portrait should use an embedded image or an absolute browser-loadable source URL.");
  const descendantsDiagramImagesDecoded = await descendantsPage.locator(".family-diagram image").evaluateAll(async nodes =>
    Promise.all(nodes.map(node => new Promise(resolve => {
      const url = node.getAttribute("href") || node.getAttributeNS("http://www.w3.org/1999/xlink", "href");
      const probe = new Image();
      probe.onload = () => resolve(probe.naturalWidth > 0 && probe.naturalHeight > 0);
      probe.onerror = () => resolve(false);
      probe.src = url || "";
      if (probe.complete) resolve(probe.naturalWidth > 0 && probe.naturalHeight > 0);
    }))));
  assert.ok(descendantsDiagramImagesDecoded.every(Boolean),
    "Every embedded descendants diagram portrait should decode as an image.");
  assert.equal(await descendantsPage.locator(".related-parents").count(), 0,
    "The proband's parents must not be added as Individual records to a descendants report.");
  assert.equal(await descendantsPage.locator("#family-" + spouseOnlyFamilyId).count(), 0,
    "A spouse's separate marriage must not be included when that spouse is only related through the proband's lineage.");
  const diagramPersonLinks = await descendantsPage.locator('.family-diagram a.family-diagram-link-overlay[href^="#person-"]').evaluateAll(nodes =>
    nodes.map(node => node.getAttribute("href")));
  for (const href of diagramPersonLinks) {
    assert.equal(await descendantsPage.locator(href).count(), 1,
      "Every clickable Individual node in a descendants Family diagram must resolve to exactly one report card: " + href);
  }
  assert.equal(await descendantsPage.locator(".family-diagram canvas").count(), 0,
    "Descendant family diagrams should use inline SVG, not canvas.");
  await assertLocalAnchorsResolve(descendantsPage, "Descendants report");
  const descendantsDocumentUrl = await descendantsPage.evaluate(() => location.href.split("#")[0]);
  assert.ok(!descendantsDocumentUrl.startsWith("blob:"), "The descendants report must not use a temporary blob URL.");
  const descendantsAnchorBases = await descendantsPage.locator('a[href^="#"]').evaluateAll(nodes =>
    nodes.map(node => new URL(node.getAttribute("href"), document.baseURI)));
  const descendantsDocumentBase = new URL(descendantsDocumentUrl);
  assert.ok(descendantsAnchorBases.every(url =>
    url.origin === descendantsDocumentBase.origin &&
    url.pathname === descendantsDocumentBase.pathname &&
    url.search === descendantsDocumentBase.search),
    "Descendants report fragment links must resolve within the report document.");
  await assertNoLocalExternalLinks(descendantsPage, "Descendants report");
  const descendantsPdfPath = path.join(ROOT, "test-results", "descendants-report-kennedy.pdf");
  await descendantsPage.pdf({ path: descendantsPdfPath, format: "A4", landscape: true, printBackground: true });
  const descendantsPdfBytes = fs.readFileSync(descendantsPdfPath);
  assert.equal(descendantsPdfBytes.subarray(0, 4).toString(), "%PDF", "Chromium should generate a valid descendants PDF.");
  assert.ok(descendantsPdfBytes.length > 10000, "The descendants report PDF should contain rendered pages.");
  await descendantsPage.close();
  // The combined report starts with one proband card, then orders the two
  // direct-line branches from smaller to larger without dropping generations.
  const combinedAction = page.locator("#export-proband-report-pdf-action");
  assert.ok(await combinedAction.count() === 1, "The complete family report export should be available.");
  assert.equal(await combinedAction.isDisabled(), false, "The complete family report should be enabled for an Individual.");
  const combinedPopupPromise = page.waitForEvent("popup");
  await combinedAction.click();
  const combinedPage = await combinedPopupPromise;
  await combinedPage.waitForFunction(() =>
    document.body.dataset.reportReady === "true" &&
    document.documentElement.dataset.printRequested === "true"
  , { timeout: 20000 });
  const combinedText = await combinedPage.locator("body").innerText();
  assert.match(combinedText, /John F\. Kennedy/);
  assert.equal(await combinedPage.locator(".proband-timeline").count(), 1,
    "The combined family book should retain exactly one proband timeline.");
  assert.ok(await combinedPage.locator(".proband-timeline .timeline-event-card").count() > 0,
    "The combined family book should retain the proband's chronological events.");
  const combinedTocPeople = await combinedPage.locator(".combined-toc a[href^='#person-']").evaluateAll(nodes =>
    nodes.map(node => node.getAttribute("href").slice(1)));
  const combinedReportPeople = await combinedPage.locator(
    ".combined-proband .record-card h3[id^='person-'], .combined-branch .record-card h3[id^='person-']"
  ).evaluateAll(nodes => [...new Set(nodes.map(node => node.id))]);
  assert.ok(await combinedPage.locator(".combined-toc .toc-generations > .toc-generation").count() >= 3,
    "The complete family book contents must list each direct-line generation as a grid item, like the standalone reports.");
  assert.equal(await combinedPage.locator(".combined-toc .toc-generations").evaluate(node =>
    getComputedStyle(node).gridTemplateColumns.split(" ").length), 3,
    "The combined contents must render as three columns.");
  const combinedTocLabels = await combinedPage.locator(".combined-toc a[href^='#person-']").allTextContents();
  assert.ok(combinedTocLabels.every(label => !/[♂♀]/u.test(label)),
    "Gender symbols must not appear in the combined table of contents.");
  assert.ok(combinedTocPeople.length > 0,
    "The complete family book contents must list Individual records, not only the three top-level sections.");
  const combinedSpouseOnlyPeople = await combinedPage.locator(
    ".combined-proband .record-card, .combined-branch .record-card"
  ).evaluateAll(cards => cards.filter(card => {
    const role = card.querySelector(".record-roles")?.textContent.trim() || "";
    return /^(?:Spouse|Małżonek|Małżonka|Małżonkowie)$/.test(role);
  }).map(card => card.querySelector("h3[id^='person-']")?.id).filter(Boolean));
  assert.ok(combinedSpouseOnlyPeople.every(id => !combinedTocPeople.includes(id)),
    "Spouse-only cards must not be listed as direct ancestors or descendants in the combined Contents.");
  assert.ok(combinedTocPeople.every(id => combinedReportPeople.includes(id)),
    "Every person listed in the combined Contents must be a direct Individual card in the corresponding section.");
  for (const id of combinedTocPeople) {
    assert.equal(await combinedPage.locator(`[id="${id}"]`).count(), 1,
      "Every person listed in the combined Contents must link to a unique Individual card.");
  }
  const combinedOpeningCards = combinedPage.locator(".combined-proband .generation .record-card");
  assert.ok(await combinedOpeningCards.count() > 1,
    "The complete family report must retain the opening generation's people, spouse, and Family record cards.");
  assert.ok(await combinedPage.locator(".combined-proband .generation .family-diagram").count() > 0,
    "The proband's marriage diagram must remain interleaved in the opening generation of the complete report.");
  assert.ok(await combinedPage.locator(".combined-proband .record-card > .generation-heading").filter({ hasText: /Małżonkowie|Spouses/ }).count() > 0,
    "The complete report must keep the spouse heading inline in the spouse card.");
  const combinedSpouseAnchors = await combinedPage.locator(".combined-proband .family-diagram a.family-diagram-link-overlay[href^='#person-']").evaluateAll(nodes =>
    nodes.map(node => node.getAttribute("href").slice(1)));
  assert.ok(combinedSpouseAnchors.length > 0,
    "The opening Family diagram must retain clickable spouse nodes.");
  for (const id of combinedSpouseAnchors) {
    assert.equal(await combinedPage.locator(`[id="${id}"]`).count(), 1,
      "Every clickable spouse node must have a unique, resolvable Individual card anchor.");
  }
  assert.ok(await combinedPage.locator(".combined-proband .record-card").count() > 1,
    "The opening generation must include the proband and the proband's siblings.");
  assert.ok((await combinedPage.locator(".combined-proband .record-roles").allInnerTexts())
    .some(role => /Sibling of proband|Rodzeństwo probanta/.test(role)),
    "The proband's siblings must remain in the opening generation of the combined family book.");
  assert.equal(await combinedPage.locator(".combined-proband > h2").count(), 0,
    "The combined book must not repeat a standalone Proband heading above generation 1.");
  assert.match((await combinedPage.locator(".combined-proband .generation-heading").first().textContent()).trim(),
    /^(?:Generation|Pokolenie) 1$/, "The opening proband card must use only the concise generation-one heading.");
  const combinedProbandAnchor = await combinedPage.locator(".combined-proband #person-I1604").getAttribute("id");
  assert.ok(combinedProbandAnchor, "The dedicated proband card must retain its person anchor.");
  assert.equal(await combinedPage.locator("main h3#" + combinedProbandAnchor).count(), 1,
    "The proband must not be repeated in either family branch.");
  assert.equal(await combinedPage.locator(".combined-branch").count(), 2,
    "The combined report must contain both direct-ancestor and direct-descendant branches.");
  const combinedBranchCounts = await combinedPage.locator(".combined-branch").evaluateAll(nodes =>
    nodes.map(node => node.querySelectorAll(".record-card").length));
  assert.ok(combinedBranchCounts[0] <= combinedBranchCounts[1],
    "The smaller family branch must precede the larger branch.");
  assert.ok(await combinedPage.locator(".combined-branch .generation").count() > 0,
    "The combined report must retain generation-by-generation sections.");
  const combinedGenerationStarts = await combinedPage.locator(".combined-branch .generation").evaluateAll(nodes =>
    nodes.map(generation => Boolean(generation.querySelector(".record-card > .generation-heading"))));
  assert.ok(combinedGenerationStarts.length > 0 && combinedGenerationStarts.every(Boolean),
    "Every combined-book generation heading must stay with its first remaining person card.");
  const combinedBranchStarts = await combinedPage.locator(".combined-branch").evaluateAll(nodes => {
    const heading = nodes[0]?.querySelector(".record-card > .generation-heading");
    const secondHeading = nodes[1]?.querySelector(".record-card > .generation-heading");
    return [heading, secondHeading].map(item => Boolean(item &&
      /Ancestors|Descendants|Przodkowie|Potomkowie/.test(item.textContent)));
  });
  assert.ok(combinedBranchStarts.length === 2 && combinedBranchStarts.every(Boolean),
    "Every combined-book branch heading must stay with the first generation heading and person card.");
  const branchHeadingsOutsideCards = await combinedPage.locator(".combined-branch > h2").count();
  assert.equal(branchHeadingsOutsideCards, 0,
    "Combined-book branch headings must never be rendered as standalone headings outside a person card.");
  const branchHeadingCards = await combinedPage.locator(".combined-branch .record-card > .generation-heading").evaluateAll(nodes =>
    nodes.filter(node => /Ancestors|Descendants|Przodkowie|Potomkowie/.test(node.textContent)).length);
  assert.equal(branchHeadingCards, 2,
    "Both ancestor and descendant branch headings must be inside their first person card.");
  const printBreakRules = await combinedPage.locator("style").evaluateAll(nodes =>
    nodes.map(node => node.textContent).join("\\n"));
  assert.doesNotMatch(printBreakRules, /break-after:\\s*page;\\s*page-break-after:\\s*always/,
    "Family book cards must not force a new page after every record pair.");
  const combinedTocBranchCoverage = await combinedPage.locator(".combined-branch").evaluateAll(nodes => {
    const tocPeople = new Set([...document.querySelectorAll(".combined-toc a[href^='#person-']")]
      .map(link => link.getAttribute("href").slice(1)));
    return nodes.map(branch => [...branch.querySelectorAll(".record-card h3[id^='person-']")]
      .some(person => tocPeople.has(person.id)));
  });
  assert.ok(combinedTocPeople.includes(combinedProbandAnchor) &&
    combinedTocBranchCoverage.length === 2 && combinedTocBranchCoverage.every(Boolean),
    "The combined report contents should link to the proband and people in both family branches.");
  await assertLocalAnchorsResolve(combinedPage, "Combined proband report");
  await assertNoLocalExternalLinks(combinedPage, "Combined proband report");
  const combinedPdfPath = path.join(ROOT, "test-results", "proband-family-report-jfk.pdf");
  await combinedPage.pdf({ path: combinedPdfPath, format: "A4", landscape: true, printBackground: true });
  const combinedPdfBytes = fs.readFileSync(combinedPdfPath);
  assert.equal(combinedPdfBytes.subarray(0, 4).toString(), "%PDF", "Chromium should generate a valid combined family PDF.");
  assert.ok(combinedPdfBytes.length > 10000, "The combined family report PDF should contain rendered pages.");
  await combinedPage.close();


  const pdfLinkCheck = spawnSync(process.env.PYTHON || "python3", [
    path.join(ROOT, "scripts", "test-pdf-links.py"),
    path.join(ROOT, "test-results", "ancestry-report-jfk.pdf"), descendantsPdfPath, combinedPdfPath
  ], { cwd: ROOT, encoding: "utf8" });
  assert.equal(pdfLinkCheck.status, 0,
    "Generated PDF link validation should pass.\n" + (pdfLinkCheck.stdout || "") + (pdfLinkCheck.stderr || ""));

  await page.evaluate(() => {
    if (window.__ogfReportTestOriginalGetImageUrl) {
      window.OGFApp.getImageUrl = window.__ogfReportTestOriginalGetImageUrl;
    }
    if (window.__ogfReportTestLocalObjectUrl) URL.revokeObjectURL(window.__ogfReportTestLocalObjectUrl);
    delete window.__ogfReportTestOriginalGetImageUrl;
    delete window.__ogfReportTestLocalObjectUrl;
  });

  console.log("Browser smoke: JFK ancestry report content, local object-URL portrait embedding, print pagination, Polish localization and A4 landscape PDF generation passed.");
}

(async () => {
  try {
    await run();
  } catch (error) {
    if (page) {
      const output = path.join(ROOT, "test-results", "browser-smoke-failure.png");
      fs.mkdirSync(path.dirname(output), { recursive: true });
      try { await page.screenshot({ path: output, fullPage: true }); } catch (_) {}
      console.error("Failure screenshot (if captured): " + path.relative(ROOT, output));
    }
    console.error(error.stack || error);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    if (server && server.exitCode === null) server.kill("SIGTERM");
  }
})();

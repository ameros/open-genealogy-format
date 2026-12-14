#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const { spawn } = require("node:child_process");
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

  // Viewer: deep-link to JFK in the real GEDCOM sample and verify his local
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
  const kennedyPortrait = card.locator('img[src*="John_F._Kennedy,_White_House_color_photo_portrait.jpg"]');
  await kennedyPortrait.waitFor({ state: "visible" });
  await page.waitForFunction(() => {
    const image = document.querySelector('#card-container img[src*="John_F._Kennedy,_White_House_color_photo_portrait.jpg"]');
    return !!image && image.complete && image.naturalWidth > 0;
  });
  assert.ok(await card.locator('a[href*="google.com/maps"]').count() > 0,
    "The selected Individual card should expose its mapped burial place.");
  console.log("Browser smoke: Viewer sample loading, JFK deep link, local portrait and map link passed.");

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

  // Family Tree: open the Kennedy Family record and verify the local family
  // photograph is available alongside the rendered interactive tree.
  const familyPhoto = await page.request.get(baseUrl + "/samples/usa-presidents/families/Kennedy-John-Jacqueline-799/JFK_and_family_in_Hyannis_Port,_04_August_1962.jpg");
  assert.equal(familyPhoto.status(), 200, "The Kennedy family photograph should be served from local sample assets.");
  await page.goto(baseUrl + "/index.html?sample=en-gedcom&family=F799&view=tree", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => (document.getElementById("yaml-status")?.textContent || "").includes("and opened the requested record/view."));
  await page.waitForFunction(() => {
    const svg = document.getElementById("ogf-tree-svg");
    return document.querySelector("main")?.classList.contains("tree-mode") &&
      !!svg && svg.querySelectorAll("g.ogf-tree-inner > *").length > 0;
  });
  assert.equal(await page.locator("#tree-pane").isVisible(), true);
  console.log("Browser smoke: Family Tree deep link and rendered graph passed.");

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

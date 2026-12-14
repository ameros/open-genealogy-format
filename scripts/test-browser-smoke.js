#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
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
    if (request.url().startsWith(BASE_URL)) {
      failures.push("Request failed: " + request.url() + " (" + (request.failure()?.errorText || "unknown") + ")");
    }
  });
}

async function run() {
  const port = await reservePort();
  const baseUrl = `${BASE_URL}:${port}`;
  server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", ROOT], {
    stdio: ["ignore", "pipe", "pipe"]
  });
  let serverOutput = "";
  server.stdout.on("data", chunk => { serverOutput += chunk.toString(); });
  server.stderr.on("data", chunk => { serverOutput += chunk.toString(); });
  await waitForServer(baseUrl + "/");

  browser = await chromium.launch({ headless: true });
  page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  attachBrowserDiagnostics(page);

  // Journal: home page, article navigation, and return navigation.
  await page.goto(baseUrl + "/journal/", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  assert.equal(await page.title(), "Open Genealogy Journal · Editorial articles");
  assert.equal(await page.locator("h1").first().innerText(), "Open Genealogy Journal");
  const articleLink = page.locator('a[href*="organising-files/"]').first();
  await articleLink.waitFor({ state: "visible" });
  await articleLink.click();
  await page.waitForURL(/\/journal\/organising-files\//);
  assert.equal(await page.locator("h1").innerText(), "Organising genealogy files and folders");
  assert.ok((await page.locator("article").innerText()).includes("one project folder"));
  await page.locator('a.back-link[href="../"]').click();
  await page.waitForURL(/\/journal\/$/);
  console.log("Browser smoke: Journal home, article and return navigation passed.");

  // Viewer: load the GEDCOM-derived sample and resolve a real Individual deep link.
  await page.goto(baseUrl + "/index.html?sample=en-gedcom&individual=I1604", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => {
    const status = document.getElementById("yaml-status")?.textContent || "";
    const card = document.getElementById("card-container")?.innerText || "";
    return status.includes("Opened") && card.includes("John F. Kennedy");
  }, { timeout: 30000 });
  const cardText = await page.locator("#card-container").innerText();
  assert.match(cardText, /John F\. Kennedy/);
  assert.match(await page.locator("#tab-ind").innerText(), /Individuals \(\d+\)/);
  console.log("Browser smoke: Viewer sample loading and Individual deep link passed.");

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

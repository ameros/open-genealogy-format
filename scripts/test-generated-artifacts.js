#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const sourceScript = path.join(__dirname, "check-generated-artifacts.sh");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "ogf-generated-check-"));

function git(cwd, ...args) {
  execFileSync("git", args, { cwd, stdio: "ignore" });
}
function runCheck(cwd) {
  return spawnSync("sh", [path.join(cwd, "scripts", "check-generated-artifacts.sh")], {
    cwd, encoding: "utf8"
  });
}

try {
  const scripts = path.join(temp, "scripts");
  fs.mkdirSync(scripts, { recursive: true });
  fs.copyFileSync(sourceScript, path.join(scripts, "check-generated-artifacts.sh"));
  for (const file of ["learn/index.html", "journal/index.html", "sitemap.xml"]) {
    const destination = path.join(temp, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, "generated\n");
  }

  git(temp, "init");
  git(temp, "config", "user.name", "OGF test");
  git(temp, "config", "user.email", "ogf-test@example.invalid");
  git(temp, "add", "scripts", "learn", "journal", "sitemap.xml");
  git(temp, "commit", "-m", "baseline");
  assert.equal(runCheck(temp).status, 0, "clean generated output should pass");

  fs.appendFileSync(path.join(temp, "learn/index.html"), "stale\n");
  assert.equal(runCheck(temp).status, 1, "modified generated output should fail");
  git(temp, "checkout", "--", "learn/index.html");

  fs.writeFileSync(path.join(temp, "journal/unexpected.html"), "untracked\n");
  assert.equal(runCheck(temp).status, 1, "untracked generated output should fail");
  fs.rmSync(path.join(temp, "journal/unexpected.html"));

  fs.unlinkSync(path.join(temp, "sitemap.xml"));
  assert.equal(runCheck(temp).status, 1, "deleted generated output should fail");

  console.log("Generated-artifact guard tests passed (clean, modified, untracked and deleted output).");
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

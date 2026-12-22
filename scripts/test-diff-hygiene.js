#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "ogf-diff-check-"));

function git(cwd, ...args) {
  execFileSync("git", args, { cwd, stdio: "ignore" });
}

function check(cwd) {
  return spawnSync("git", ["diff", "--check"], { cwd, encoding: "utf8" });
}

try {
  fs.writeFileSync(path.join(temp, "example.txt"), "baseline\n");
  git(temp, "init");
  git(temp, "config", "user.name", "OGF test");
  git(temp, "config", "user.email", "ogf-test@example.invalid");
  git(temp, "add", "example.txt");
  git(temp, "commit", "-m", "baseline");

  assert.equal(check(temp).status, 0, "a clean diff should pass");

  fs.writeFileSync(path.join(temp, "example.txt"), "baseline with trailing space \n");
  const result = check(temp);
  assert.notEqual(result.status, 0, "a diff containing trailing whitespace should fail");
  assert.match(result.stdout + result.stderr, /trailing whitespace/i);

  console.log("Diff-hygiene tests passed (clean diff accepted; trailing whitespace rejected).");
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

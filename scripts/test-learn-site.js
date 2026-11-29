#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
const LEARN = path.join(ROOT, "learn");
const sourceDir = path.join(ROOT, "learn-content");
const sourceFiles = fs.readdirSync(sourceDir).filter(name => name.endsWith(".md"));
assert.equal(sourceFiles.length, 8, "expected the eight planned public learning pages");

const pages = [];
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) walk(full);
    else if (item.name.endsWith(".html")) pages.push(full);
  }
}
walk(LEARN);
assert.equal(pages.length, sourceFiles.length, "every Markdown page must generate one HTML page");

let linkCount = 0;
for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");
  assert.match(html, /<html lang="en">/, `${path.relative(ROOT, page)} has a language declaration`);
  assert.match(html, /<title>[^<]+ · OGF Learn<\/title>/, `${path.relative(ROOT, page)} has a page title`);
  assert.match(html, /<meta name="description" content="[^"]+">/, `${path.relative(ROOT, page)} has a description`);
  assert.match(html, /<meta name="robots" content="index,follow">/, `${path.relative(ROOT, page)} is indexable`);
  assert.match(html, /<link rel="canonical" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/learn\//, `${path.relative(ROOT, page)} has a canonical URL`);
  assert.doesNotMatch(html, /<script\b/i, "learning content is present without client-side rendering");
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const href = match[1].replace(/&amp;/g, "&");
    if (/^(?:https?:|mailto:|#)/i.test(href)) continue;
    const clean = href.split(/[?#]/, 1)[0];
    if (!clean) continue;
    const target = path.resolve(path.dirname(page), decodeURIComponent(clean));
    const exists = fs.existsSync(target) && (fs.statSync(target).isDirectory() ? fs.existsSync(path.join(target, "index.html")) : true);
    assert.ok(exists, `${path.relative(ROOT, page)} has a working local link: ${href}`);
    linkCount++;
  }
}

const imageArticle = fs.readFileSync(path.join(LEARN, "images", "index.html"), "utf8");
for (const phrase of ["image_field", "Select media folder", "relative path", "direct web address", "privacy", "individuals/alex-smith-P0001/photos/alex-smith.jpg"]) {
  assert.ok(imageArticle.includes(phrase), `image guide covers ${phrase}`);
}
const indexPage = fs.readFileSync(path.join(LEARN, "index.html"), "utf8");
assert.ok(indexPage.includes("Your first OGF file"), "learning index links to the first-steps page");
assert.ok(indexPage.includes("Organising genealogy files and folders"), "learning index links to the folder-organisation article");
const folderArticle = fs.readFileSync(path.join(LEARN, "organising-files", "index.html"), "utf8");
for (const phrase of ["individuals/", "families/", "sources/", "P0001", "F0001", "S0001", "photos/", "one canonical copy", "relative paths", "living people", "backup"]) {
  assert.ok(folderArticle.toLowerCase().includes(phrase.toLowerCase()), `folder-organisation guide covers ${phrase}`);
}
assert.ok(folderArticle.includes("https://github.com/ameros/genyaml/tree/main/examples/kennedy/families"), "folder-organisation guide links to the Kennedy families example");
assert.ok(imageArticle.includes("../organising-files/"), "image guide links to the broader folder-organisation guide");
assert.ok(fs.existsSync(path.join(ROOT, "sitemap.xml")), "sitemap.xml is generated");
const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
assert.equal((sitemap.match(/<url>/g) || []).length, pages.length, "sitemap lists every learning page");
assert.ok(fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8").includes("sitemap.xml"), "robots.txt points to the sitemap");
console.log(`OGF Learn site checks passed (${pages.length} static pages; ${linkCount} local links; image guide and sitemap checked).`);

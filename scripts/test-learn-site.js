#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
const LEARN = path.join(ROOT, "learn");
const sourceDir = path.join(ROOT, "learn-content");
const sourceFiles = fs.readdirSync(sourceDir).filter(name => name.endsWith(".md"));
const expectedArticles = [
  "index.md",
  "how-ogf-works.md",
  "first-steps.md",
  "metadata.md",
  "dictionary.md",
  "data-format.md",
  "people-and-families.md",
  "tree-view-and-timeline.md",
  "repeated-groups.md",
  "dates-and-sources.md",
  "places-and-coordinates.md",
  "images.md",
  "organising-files.md",
  "samples.md"
].sort();
assert.deepEqual([...sourceFiles].sort(), expectedArticles, "Learn Markdown sources match the planned public article set");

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
  assert.equal((html.match(/<article>/g) || []).length, 1, `${path.relative(ROOT, page)} has one article body`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${path.relative(ROOT, page)} has one main heading`);
  assert.match(html, /class="article-pagination"/, `${path.relative(ROOT, page)} has bottom next-page navigation`);
  assert.match(html, /<a class="next" href=/, `${path.relative(ROOT, page)} has a next link at the bottom`);
  if (path.resolve(page) === path.join(LEARN, "index.html")) {
    assert.doesNotMatch(html, /class="back-link"/, "Learn landing page must not link back to itself");
    assert.doesNotMatch(html, /class="article-nav"/, "Learn landing page must not duplicate its article list in a sidebar");
  } else {
    assert.match(html, /class="article-nav"/, `${path.relative(ROOT, page)} has cross-article navigation`);
    assert.match(html, /<a class="back-link" href="\.\.\/">← All learning articles<\/a>/, `${path.relative(ROOT, page)} links back to the Learn index`);
    const backTarget = path.resolve(path.dirname(page), "../");
    assert.equal(path.join(backTarget, "index.html"), path.join(LEARN, "index.html"), `${path.relative(ROOT, page)} back link resolves to Learn index`);
  }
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
for (const phrase of ["image_field", "Select media folder", "relative path", "direct web address", "privacy", "individuals/alex-smith-P0001/photos/alex-smith.jpg", "families/smith-alex-jamie-F0001/photos/alex-and-jamie.jpg"]) {
  assert.ok(imageArticle.includes(phrase), `image guide covers ${phrase}`);
}
const indexPage = fs.readFileSync(path.join(LEARN, "index.html"), "utf8");
assert.ok(indexPage.includes("Your first OGF file"), "learning index links to the first-steps page");
assert.ok(indexPage.includes("Getting started") && indexPage.includes("Building your project") && indexPage.includes("Exploring and organising"), "learning index groups the path into clear stages");
assert.ok(indexPage.indexOf("people-and-families/") < indexPage.indexOf("dates-and-sources/"), "learning path introduces people and families before evidence");
assert.ok(indexPage.includes("Open the sample collection") && indexPage.indexOf("samples/") < indexPage.indexOf("People and families"), "samples are discoverable from the first practical step");
assert.ok(indexPage.includes("Tree View and Person Timeline") && indexPage.includes("tree-view-and-timeline/"), "learning index links to the Tree View and Person Timeline guide");
assert.ok(indexPage.indexOf("repeated-groups/") < indexPage.indexOf("places-and-coordinates/"), "map coordinates follow repeated events and groups in the learning path");
const placesArticle = fs.readFileSync(path.join(LEARN, "places-and-coordinates", "index.html"), "utf8");
for (const phrase of ["burial", "grave", "Arlington National Cemetery", "John F. Kennedy", "individual=I1604", "sample=en-gedcom"]) assert.ok(placesArticle.includes(phrase), `places and coordinates guide covers ${phrase}`);
assert.ok(placesArticle.includes("?sample=en-gedcom&amp;individual=I1604") && !placesArticle.includes("&amp;amp;"), "Viewer deep-link query separators are escaped exactly once");
const guidedTourLinks = [
  ["how-ogf-works", "?sample=en-gedcom"],
  ["first-steps", "?sample=en-custom&amp;individual=I1"],
  ["people-and-families", "?sample=pl&amp;family=F1&amp;view=tree"],
  ["dates-and-sources", "?sample=en-source-network&amp;source=S1&amp;view=source-network"],
  ["repeated-groups", "?sample=en-repeated&amp;individual=I-1&amp;view=timeline"],
  ["metadata", "?sample=en-repeated&amp;individual=I-1&amp;view=timeline"],
  ["dictionary", "?sample=en-custom&amp;individual=I1"],
  ["data-format", "?sample=en-source-network&amp;source=S1&amp;view=source-network"],
  ["images", "?sample=en-gedcom&amp;individual=I1"],
  ["organising-files", "?sample=en-gedcom&amp;individual=I1"],
  ["tree-view-and-timeline", "?sample=en-timeline&amp;individual=I-T1&amp;view=timeline"],
  ["tree-view-and-timeline", "?family=F-T1&amp;sample=en-timeline&amp;view=tree"],
  ["places-and-coordinates", "?sample=en-gedcom&amp;individual=I1604&amp;view=map"]
];
for (const [slug, query] of guidedTourLinks) {
  const page = fs.readFileSync(path.join(LEARN, slug, "index.html"), "utf8");
  assert.ok(page.includes(query), `${slug} includes its guided Viewer deep link`);
  assert.ok(!page.includes("&amp;amp;"), `${slug} escapes query separators exactly once`);
  assert.ok(page.includes("See it in practice") || slug === "places-and-coordinates", `${slug} introduces its example in context`);
}
const samplesArticle = fs.readFileSync(path.join(LEARN, "samples", "index.html"), "utf8");
for (const phrase of ["sample=en-gedcom", "sample=pl", "sample=en-custom", "sample=en-repeated", "sample=en-timeline", "sample=en-source-network", "sample-en.ogf.yaml"]) {
  assert.ok(samplesArticle.includes(phrase), `sample catalogue links to Viewer sample ${phrase}`);
}
assert.ok(indexPage.includes("How OGF works"), "learning index links to the OGF philosophy article");
for (const slug of ["metadata", "dictionary", "data-format"]) assert.ok(indexPage.includes(`${slug}/`), `learning index links to ${slug}`);
const defaultMetadata = fs.readFileSync(path.join(ROOT, "defaults", "meta.yaml"), "utf8");
const obsoleteMetadataKey = ["id", "counters"].join("_");
assert.ok(!defaultMetadata.includes(obsoleteMetadataKey), "starter metadata contains no obsolete setting");
for (const name of fs.readdirSync(path.join(ROOT, "samples")).filter(name => name.endsWith(".yaml"))) {
  assert.ok(!fs.readFileSync(path.join(ROOT, "samples", name), "utf8").includes(obsoleteMetadataKey), `${name} contains no obsolete setting`);
}
const metadataArticle = fs.readFileSync(path.join(LEARN, "metadata", "index.html"), "utf8");
for (const phrase of ["individual_display_field", "gender", "tree", "deceased_field", "deceased_value", "additional_dates", "date_approx", "image_field"]) assert.ok(metadataArticle.includes(phrase), `metadata guide covers ${phrase}`);
const dictionaryArticle = fs.readFileSync(path.join(LEARN, "dictionary", "index.html"), "utf8");
for (const phrase of ["_values", "event.date", "Add Field", "friendly labels"]) assert.ok(dictionaryArticle.includes(phrase), `dictionary guide covers ${phrase}`);
const dataFormatArticle = fs.readFileSync(path.join(LEARN, "data-format", "index.html"), "utf8");
for (const phrase of ["---", "id", "type", "references", "repeated", "@meta@", "@dictionary@"]) assert.ok(dataFormatArticle.includes(phrase), `data format guide covers ${phrase}`);
const sidebarPage = fs.readFileSync(path.join(LEARN, "how-ogf-works", "index.html"), "utf8");
const sidebarOrder = ["how-ogf-works", "first-steps", "people-and-families", "dates-and-sources", "repeated-groups", "places-and-coordinates", "dictionary", "metadata", "data-format", "images", "tree-view-and-timeline", "organising-files", "samples"];
const sidebarNav = (sidebarPage.match(/<nav class="article-nav"[\s\S]*?<\/nav>/) || [""])[0];
const sidebarTitles = ["How OGF works", "Your first OGF file", "People and families", "Dates and sources", "Repeated events and groups", "Places and map coordinates", "The field dictionary", "Project settings (metadata)", "Understanding the OGF data format", "Photographs and other images", "Tree View and Person Timeline", "Organising genealogy files and folders", "Learn from the samples"];
const sidebarPositions = sidebarTitles.map(title => sidebarNav.indexOf(`>${title}</a>`));
assert.ok(sidebarPositions.every((position, index) => position >= 0 && (index === 0 || position > sidebarPositions[index - 1])), "sidebar articles follow the intended learning order");
for (const heading of ["Getting started", "Building your project", "Exploring and organising"]) assert.ok(sidebarNav.includes(heading), `sidebar groups articles under ${heading}`);
for (const page of pages.filter(page => !page.endsWith("learn/index.html"))) {
  const html = fs.readFileSync(page, "utf8");
  const nav = (html.match(/<nav class="article-nav"[\s\S]*?<\/nav>/) || [""])[0];
  assert.ok(nav.includes("Learn from the samples") && nav.includes("Getting started") && nav.includes("Building your project") && nav.includes("Exploring and organising"), `${path.relative(ROOT, page)} has the complete grouped learning navigation`);
}
assert.ok(indexPage.includes("Organising genealogy files and folders"), "learning index links to the folder-organisation article");
assert.ok(indexPage.includes('href="samples/"'), "learning index links to the sample catalogue");
assert.ok(!indexPage.includes("sample-en.ogf.yaml"), "learning index does not duplicate the sample catalogue's file list");
const datesSourcesArticle = fs.readFileSync(path.join(LEARN, "dates-and-sources", "index.html"), "utf8");
for (const phrase of ["Source", "evidence", "ABT", "preserve both pieces of evidence"]) {
  assert.ok(datesSourcesArticle.includes(phrase), `Dates and sources guide covers ${phrase}`);
}
assert.ok(datesSourcesArticle.includes("Using the OGF Viewer") && !datesSourcesArticle.includes("The graph shows the Individuals"), "dates guide links to the Viewer Guide instead of duplicating Source Network operation");
const viewerGuide = fs.readFileSync(path.join(ROOT, "VIEWER-GUIDE.md"), "utf8");
for (const phrase of ["Source Network", "existing tree action", "read-only", "YAML", "Colour theme", "Export tree"]) {
  assert.ok(viewerGuide.includes(phrase), `Viewer guide covers ${phrase}`);
}
const treeTimelineArticle = fs.readFileSync(path.join(LEARN, "tree-view-and-timeline", "index.html"), "utf8");
for (const phrase of ["Configure family relationships", "additional_dates", "event_field", "event_label", "event.date", "Viewer Guide"]) {
  assert.ok(treeTimelineArticle.includes(phrase), `Tree View and Person Timeline guide covers ${phrase}`);
}
const philosophyArticle = fs.readFileSync(path.join(LEARN, "how-ogf-works", "index.html"), "utf8");
for (const phrase of ["same information", "records", "metadata", "dictionary", "family tree", "timeline"]) {
  assert.ok(philosophyArticle.includes(phrase), `OGF philosophy guide covers ${phrase}`);
}
assert.ok(fs.readFileSync(path.join(ROOT, "README.md"), "utf8").includes("OGF Learn") && fs.readFileSync(path.join(ROOT, "README.md"), "utf8").includes("Viewer Guide"), "README distinguishes the learning path from the application manual");
const folderArticle = fs.readFileSync(path.join(LEARN, "organising-files", "index.html"), "utf8");
for (const phrase of ["individuals/", "families/", "sources/", "P0001", "F0001", "S0001", "photos/", "one canonical copy", "relative paths", "living people", "backup"]) {
  assert.ok(folderArticle.toLowerCase().includes(phrase.toLowerCase()), `folder-organisation guide covers ${phrase}`);
}
assert.ok(folderArticle.includes("https://github.com/ameros/genyaml/tree/main/examples/kennedy/families"), "folder-organisation guide links to the Kennedy families example");
assert.ok(imageArticle.includes("../organising-files/"), "image guide links to the broader folder-organisation guide");
assert.ok(!imageArticle.includes("media/portraits/"), "image guide does not retain the superseded generic media-folder example");
assert.equal((imageArticle.match(/individuals\/alex-smith-P0001\/photos\/alex-smith\.jpg/g) || []).length, 1, "image guide shows the canonical local individual-image path once");
assert.ok(fs.existsSync(path.join(ROOT, "sitemap.xml")), "sitemap.xml is generated");
const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
assert.equal((sitemap.match(/<url>/g) || []).length, pages.length + 1, "sitemap lists the viewer root and every learning page");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, "sitemap URLs are unique");
assert.ok(sitemapUrls.includes("https://ameros.github.io/open-genealogy-format/"), "sitemap includes the project root page");
for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");
  assert.doesNotMatch(html, /#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i, `${path.relative(ROOT, page)} contains no hardcoded hex colours`);
  assert.ok(html.includes("--action:hsl(88,86%,35%)") && html.includes("--accent:hsl(348,80%,53%)"), `${path.relative(ROOT, page)} uses the Action–Accent palette`);
  assert.match(html, /h1\{color:var\(--accent\)\}h2,h3\{color:var\(--onAura\)\}/, `${path.relative(ROOT, page)} reserves rose for the main page heading`);
}
assert.ok(fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8").includes("sitemap.xml"), "robots.txt points to the sitemap");
console.log(`OGF Learn site checks passed (${pages.length} static pages; ${linkCount} local links; image guide and sitemap checked).`);

#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
const LEARN = path.join(ROOT, "learn");
const sourceDir = path.join(ROOT, "learn-content");
const expectedArticles = [
  "index.md", "how-ogf-works.md", "first-steps.md", "people-and-families.md",
  "dates-and-sources.md", "repeated-groups.md", "places-and-coordinates.md",
  "images.md", "dictionary.md", "metadata.md", "data-format.md",
  "explore-your-data.md", "samples.md"
].sort();
const sourceFiles = fs.readdirSync(sourceDir).filter(name => name.endsWith(".md"));
assert.deepEqual([...sourceFiles].sort(), expectedArticles, "Learn Markdown sources match the planned guide pages");

const pages = [];
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) walk(full);
    else if (item.name.endsWith(".html")) pages.push(full);
  }
}
walk(LEARN);
assert.equal(pages.length, sourceFiles.length, "every Markdown page generates one HTML page");

let linkCount = 0;
for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");
  assert.match(html, /<html lang="en">/, `${path.relative(ROOT, page)} declares its language`);
  assert.match(html, /<title>[^<]+ · OGF Learn<\/title>/, `${path.relative(ROOT, page)} has a title`);
  assert.match(html, /<meta name="description" content="[^"]+">/, `${path.relative(ROOT, page)} has a description`);
  assert.match(html, /<meta name="robots" content="index,follow">/, `${path.relative(ROOT, page)} is indexable`);
  assert.match(html, /<link rel="canonical" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/learn\//, `${path.relative(ROOT, page)} has a canonical URL`);
  assert.doesNotMatch(html, /<script\b/i, "learning content is present without client-side rendering");
  assert.ok(html.includes("/css/editorial.css"), "Learn pages use the shared Greens-n-Roses editorial stylesheet");
  assert.ok(html.includes("/journal/"), "Learn navigation links to the Journal");
  assert.equal((html.match(/<article>/g) || []).length, 1, `${path.relative(ROOT, page)} has one article body`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${path.relative(ROOT, page)} has one main heading`);
  assert.match(html, /class="article-pagination"/, `${path.relative(ROOT, page)} has bottom navigation`);
  assert.match(html, /<a class="next" href=/, `${path.relative(ROOT, page)} has a next link`);
  if (path.resolve(page) === path.join(LEARN, "index.html")) {
    assert.doesNotMatch(html, /class="back-link"/, "Learn index does not link back to itself");
    assert.doesNotMatch(html, /class="article-nav"/, "Learn index does not duplicate its list in a sidebar");
  } else {
    assert.match(html, /class="article-nav"/, `${path.relative(ROOT, page)} has cross-article navigation`);
    assert.match(html, /<a class="back-link" href="\.\.\/">← Guide overview<\/a>/, `${path.relative(ROOT, page)} links back to the index`);
    const backTarget = path.resolve(path.dirname(page), "../");
    assert.equal(path.join(backTarget, "index.html"), path.join(LEARN, "index.html"), `${path.relative(ROOT, page)} back link resolves`);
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

const indexPage = fs.readFileSync(path.join(LEARN, "index.html"), "utf8");
for (const heading of ["Start with OGF", "Record your research", "Organise your project", "Explore your data"]) {
  assert.ok(indexPage.includes(heading), `Learn index contains the ${heading} group`);
}
assert.ok(indexPage.includes("Your first OGF file") && indexPage.includes("People and families"), "Learn index gives beginners a clear starting path");
assert.ok(indexPage.includes("Open the OGF Viewer") && indexPage.includes("Viewer Guide"), "Learn index links to the Viewer and its manual");
assert.ok(indexPage.indexOf("people-and-families/") < indexPage.indexOf("dates-and-sources/"), "people and families come before evidence");
assert.ok(indexPage.indexOf("repeated-groups/") < indexPage.indexOf("places-and-coordinates/"), "events come before map coordinates");
assert.ok(!indexPage.includes("organising-files/") && !indexPage.includes("Organising genealogy files"), "file organisation is kept out of the technical guide");
assert.ok(fs.existsSync(path.join(ROOT, "journal-drafts", "organising-genealogy-files.md")), "the broader file-organisation topic is retained as a future journal draft");
assert.ok(!fs.existsSync(path.join(LEARN, "organising-files")), "the file-organisation page is not published in Learn");

const readPage = slug => fs.readFileSync(path.join(LEARN, slug, "index.html"), "utf8");
const imageArticle = readPage("images");
for (const phrase of ["image_field", "Select media folder", "relative paths", "direct address", "privacy"]) {
  assert.ok(imageArticle.includes(phrase), `image guide covers ${phrase}`);
}
const placesArticle = readPage("places-and-coordinates");
for (const phrase of ["burial", "grave", "Arlington National Cemetery", "John F. Kennedy", "individual=I1604", "sample=en-gedcom"]) {
  assert.ok(placesArticle.includes(phrase), `places guide covers ${phrase}`);
}
assert.ok(placesArticle.includes("?sample=en-gedcom&amp;individual=I1604&amp;view=map") && !placesArticle.includes("&amp;amp;"), "map deep link is escaped once");

const guidedTourLinks = [
  ["how-ogf-works", "?sample=en-gedcom"],
  ["first-steps", "?sample=en-custom&amp;individual=I1"],
  ["people-and-families", "?sample=pl&amp;family=F1&amp;view=tree"],
  ["dates-and-sources", "?sample=en-source-network&amp;source=S1&amp;view=source-network"],
  ["repeated-groups", "?sample=en-repeated&amp;individual=I-1&amp;view=timeline"],
  ["metadata", "?sample=en-repeated&amp;individual=I-1&amp;view=timeline"],
  ["dictionary", "?sample=en-custom&amp;individual=I1"],
  ["images", "?sample=en-gedcom&amp;individual=I1"],
  ["explore-your-data", "?sample=en-timeline&amp;individual=I-T1&amp;view=timeline"],
  ["explore-your-data", "?family=F-T1&amp;sample=en-timeline&amp;view=tree"],
  ["explore-your-data", "?sample=en-source-network&amp;source=S1&amp;view=source-network"],
  ["places-and-coordinates", "?sample=en-gedcom&amp;individual=I1604&amp;view=map"]
];
for (const [slug, query] of guidedTourLinks) {
  const page = readPage(slug);
  assert.ok(page.includes(query), `${slug} includes its relevant Viewer example`);
  assert.ok(!page.includes("&amp;amp;"), `${slug} escapes query separators once`);
  assert.ok(page.includes("OGF Viewer") || page.includes("Viewer"), `${slug} explains or links to the Viewer`);
}

const samplesArticle = readPage("samples");
for (const phrase of ["sample=en-gedcom", "sample=pl", "sample=en-custom", "sample=en-repeated", "sample=en-timeline", "sample=en-source-network", "sample-en.ogf.yaml"]) {
  assert.ok(samplesArticle.includes(phrase), `sample catalogue includes ${phrase}`);
}

const metadataArticle = readPage("metadata");
for (const phrase of ["individual_display_field", "image_field", "tree", "event.date", "field names"]) {
  assert.ok(metadataArticle.includes(phrase), `metadata guide covers ${phrase}`);
}
const dictionaryArticle = readPage("dictionary");
for (const phrase of ["_values", "event.date", "Add Field", "labels, descriptions"]) {
  assert.ok(dictionaryArticle.includes(phrase), `dictionary guide covers ${phrase}`);
}
const dataFormatArticle = readPage("data-format");
for (const phrase of ["---", "id", "type", "references", "@meta@", "@dictionary@", "event"]) {
  assert.ok(dataFormatArticle.includes(phrase), `data format guide covers ${phrase}`);
}
assert.ok(!dataFormatArticle.includes("Source Network"), "data format guide does not use the Source Network as its example");
const datesArticle = readPage("dates-and-sources");
for (const phrase of ["Source", "evidence", "ABT", "BET", "disagree", "original expression"]) {
  assert.ok(datesArticle.includes(phrase), `dates and sources guide covers ${phrase}`);
}
assert.ok(datesArticle.includes("?sample=en-source-network&amp;source=S1&amp;view=source-network"), "Dates and sources links to the Source Network example");
const exploreArticle = readPage("explore-your-data");
for (const phrase of ["Family Tree", "Person Timeline", "Source Network", "Family records", "event.date", "source connects", "Viewer Guide"]) {
  assert.ok(exploreArticle.includes(phrase), `Explore your data guide covers ${phrase}`);
}
const philosophyArticle = readPage("how-ogf-works");
for (const phrase of ["same data", "records", "metadata", "dictionary", "family tree", "timeline", "share it"]) {
  assert.ok(philosophyArticle.includes(phrase), `How OGF works covers ${phrase}`);
}

const sidebarPage = readPage("how-ogf-works");
const sidebarNav = (sidebarPage.match(/<nav class="article-nav"[\s\S]*?<\/nav>/) || [""])[0];
const sidebarTitles = [
  "How OGF works", "Your first OGF file", "People and families", "Dates and sources",
  "Repeated events and groups", "Places and map coordinates", "Photographs and other images",
  "The field dictionary", "Project settings (metadata)", "Understanding the OGF data format",
  "Three ways to explore your data", "Learn from the samples"
];
const sidebarPositions = sidebarTitles.map(title => sidebarNav.indexOf(`>${title}</a>`));
assert.ok(sidebarPositions.every((position, index) => position >= 0 && (index === 0 || position > sidebarPositions[index - 1])), "sidebar follows the intended reading order");
for (const heading of ["Start with OGF", "Record your research", "Organise your project", "Explore your data"]) {
  assert.ok(sidebarNav.includes(heading), `sidebar groups pages under ${heading}`);
}
for (const page of pages.filter(page => !page.endsWith("learn/index.html"))) {
  const html = fs.readFileSync(page, "utf8");
  const nav = (html.match(/<nav class="article-nav"[\s\S]*?<\/nav>/) || [""])[0];
  for (const heading of ["Start with OGF", "Record your research", "Organise your project", "Explore your data"]) {
    assert.ok(nav.includes(heading), `${path.relative(ROOT, page)} has the complete grouped navigation`);
  }
}

for (const file of sourceFiles) {
  const source = fs.readFileSync(path.join(sourceDir, file), "utf8");
  const words = source.replace(/^---[\s\S]*?---\s*/, "").trim().split(/\s+/).length;
  assert.ok(words <= 450, `${file} stays concise (${words} words; maximum 450)`);
}

assert.ok(fs.existsSync(path.join(ROOT, "sitemap.xml")), "sitemap.xml is generated");
const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
const publishedJournalCount = fs.readdirSync(path.join(ROOT, "journal-content")).filter(file => file.endsWith(".md")).filter(file => /^status:\s*published\s*$/m.test(fs.readFileSync(path.join(ROOT, "journal-content", file), "utf8"))).length;
assert.equal((sitemap.match(/<url>/g) || []).length, pages.length + 2 + publishedJournalCount, "sitemap lists the Viewer root, every Learn page, the Journal index and published articles");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, "sitemap URLs are unique");
assert.ok(sitemapUrls.includes("https://ameros.github.io/open-genealogy-format/"), "sitemap includes the project root");
assert.ok(sitemapUrls.includes("https://ameros.github.io/open-genealogy-format/learn/explore-your-data/"), "sitemap includes the three-view guide");
assert.ok(sitemapUrls.includes("https://ameros.github.io/open-genealogy-format/journal/"), "sitemap includes the Journal index");
assert.ok(sitemapUrls.includes("https://ameros.github.io/open-genealogy-format/journal/gedcom-shared-standard/"), "sitemap includes the published Journal article");
assert.ok(!sitemapUrls.some(url => /\/learn\/(?:organising-files|tree-view-and-timeline)\//.test(url)), "sitemap excludes removed Learning pages while allowing the Journal article slug");
for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");

}
assert.ok(fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8").includes("sitemap.xml"), "robots.txt points to the sitemap");
console.log(`OGF Learn site checks passed (${pages.length} static pages; ${linkCount} local links; concise content, grouped navigation and sample links checked).`);

const editorialCss = fs.readFileSync(path.join(ROOT, "css/editorial.css"), "utf8");
assert.ok(editorialCss.includes("--action:hsl(88,86%,35%)") && editorialCss.includes("--accent:hsl(348,80%,53%)"), "shared editorial CSS uses the Greens-n-Roses Action–Accent palette");

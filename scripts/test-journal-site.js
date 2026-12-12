#!/usr/bin/env node
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
const SOURCE = path.join(ROOT, "journal-content");
const OUTPUT = path.join(ROOT, "journal");
const sources = fs.readdirSync(SOURCE).filter(file => file.endsWith(".md"));
assert.ok(sources.includes("gedcom-shared-standard.md"), "the first Journal article source exists");
assert.ok(sources.includes("names-and-identity.md"), "the second Journal article source exists");
const published = [];
for (const file of sources) {
  const raw = fs.readFileSync(path.join(SOURCE, file), "utf8");
  const front = (raw.match(/^---\s*\n([\s\S]*?)\n---/) || [])[1] || "";
  const meta = Object.fromEntries(front.split(/\r?\n/).map(line => line.match(/^([a-z_]+):\s*(.*?)\s*$/i)).filter(Boolean).map(match => [match[1], match[2].replace(/^['"]|['"]$/g, "")]));
  for (const key of ["title", "description", "slug", "category", "date", "status", "image", "image_alt"]) assert.ok(meta[key], `${file} defines ${key}`);
  assert.match(meta.date, /^\d{4}-\d{2}-\d{2}$/i, `${file} has an ISO publication date`);
  if (meta.status === "published") published.push(meta);
  else assert.equal(meta.status, "draft", `${file} is either published or explicitly a draft`);
}
assert.ok(fs.existsSync(path.join(OUTPUT, "index.html")), "Journal index is generated");
assert.equal(fs.readdirSync(OUTPUT).filter(name => fs.statSync(path.join(OUTPUT, name)).isDirectory()).length, published.length, "one article page is generated per published source");
const index = fs.readFileSync(path.join(OUTPUT, "index.html"), "utf8");
assert.match(index, /<title>Open Genealogy Journal · Editorial articles<\/title>/, "Journal index has a title");
assert.match(index, /Open Genealogy Journal <small>Editorial articles<\/small>/, "Journal masthead uses the new name and subtitle");
assert.doesNotMatch(index, /<div class="journal-kicker">OGF Journal<\/div>/, "Journal home intro has no duplicate OGF Journal kicker");
assert.match(index, /<link rel="canonical" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/journal\/">/, "Journal index has a canonical URL");
assert.match(index, /property="og:type" content="website"/, "Journal index uses website Open Graph type");
assert.match(index, /"@type":"Blog"/, "Journal index has Blog structured data");
assert.ok(index.includes("/css/editorial.css"), "Journal uses the same Greens-n-Roses stylesheet as Learn");
assert.ok(index.includes("Learning Guide") && index.includes("OGF Viewer"), "Journal index links to the Guide and Viewer");
assert.match(index, /class="brand" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/journal\/"/, "Journal brand links to the Journal homepage");
assert.ok(!index.includes("aria-current=\"page\">Journal</a>"), "top navigation does not contain a separate Journal link");
assert.ok(index.includes("journal-home-intro") && !index.includes("class=\"journal-hero\""), "Journal home uses a compact introduction without a separate oversized hero image");
assert.ok(index.includes("gedcom-shared-standard/") && !index.includes("names-and-identity/"), "Journal home lists the published article and excludes the draft");
assert.ok(!fs.existsSync(path.join(OUTPUT, "names-and-identity")), "draft article page is not generated");
assert.ok(fs.existsSync(path.join(ROOT, "assets/journal/gedcom-shared-standard/cover.webp")), "Journal index cover asset exists");
for (const match of index.matchAll(/href="([^\"]+)"/g)) {
  const href = match[1];
  if (/^(?:https?:|mailto:|#)/i.test(href)) continue;
  const target = path.resolve(OUTPUT, decodeURIComponent(href.split(/[?#]/, 1)[0]));
  assert.ok(fs.existsSync(target), `Journal index has a working local link: ${href}`);
}
let linksChecked = 0;
for (const article of published) {
  const pagePath = path.join(OUTPUT, article.slug, "index.html");
  assert.ok(fs.existsSync(pagePath), `${article.slug} page exists`);
  const html = fs.readFileSync(pagePath, "utf8");
  assert.match(html, /<html lang="en">/, `${article.slug} declares language`);
  assert.match(html, /<meta name="description" content="[^"]+">/, `${article.slug} has a description`);
  assert.match(html, /<link rel="canonical" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/journal\//, `${article.slug} has a canonical URL`);
  assert.match(html, /property="og:type" content="article"/, `${article.slug} uses article Open Graph type`);
  assert.match(html, /property="og:image" content="https:\/\//, `${article.slug} has an absolute social image`);
  assert.match(html, /name="twitter:card" content="summary_large_image"/, `${article.slug} has a large Twitter card`);
  assert.match(html, /"@type":"BlogPosting"/, `${article.slug} has BlogPosting structured data`);
  assert.ok(html.includes("/css/editorial.css"), `${article.slug} uses the shared editorial stylesheet`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${article.slug} has one main heading`);
  assert.ok(html.includes('<div class="journal-cover-window"'), `${article.slug} has a bounded cover viewport`);
  assert.ok(html.indexOf('<div class="journal-cover-window"') < html.indexOf('<header class="journal-article-heading"'), `${article.slug} places the cover above the title`);
  assert.ok(html.includes('<img class="journal-cover"'), `${article.slug} has an article cover`);
  assert.ok(article.slug === "organising-files" ? html.includes("../learn/images/") && html.includes("sample=en-gedcom&amp;individual=I1604") : html.includes("OGF Learning Guide") && html.includes("OGF Viewer"), `${article.slug} links to relevant learning and Viewer resources`);
  assert.match(html, /aria-label="Estimated reading time">\d+ min read/, `${article.slug} shows an estimated reading time`);
  if (article.slug === "gedcom-shared-standard") {
    assert.match(html, /class="journal-tldr"/, "first article includes the reusable TL;DR component");
    assert.match(html, /An application does not need a rigid definition for every possible piece of genealogical information/, "first article TL;DR includes the structural-understanding point");
    assert.match(html, /Explore JFK&#39;s inaugural address source in the OGF Viewer|Explore JFK\'s inaugural address source in the OGF Viewer/, "first article TL;DR links directly to JFK’s inaugural address source");
    const tldrLink = html.match(/<p class="journal-tldr-link"><a href="([^"]+)">Explore JFK[^<]+ in the OGF Viewer →<\/a><\/p>/);
    const closing = html.match(/<section class="article-end">[\s\S]*?<p><a href="([^"]+)">Explore JFK[^<]+ in the OGF Viewer →<\/a><\/p>/);
    assert.ok(tldrLink && tldrLink[1] === "../../index.html?sample=en-gedcom&amp;source=S1", "first article CTA opens the JFK Source record directly");
    assert.ok(tldrLink && closing && tldrLink[1] === closing[1], "closing CTA reuses the exact TL;DR destination and label");
    assert.ok(html.indexOf('class="journal-tldr"') > html.indexOf('<article>') && html.indexOf('class="journal-tldr"') < html.indexOf('<section class="article-end">'), "TL;DR appears within the article body");
  }
  const imagePath = path.join(ROOT, "assets/journal", article.slug, "cover.webp");
  assert.ok(fs.existsSync(imagePath), `${article.slug} cover image exists`);
  assert.ok(fs.existsSync(path.join(ROOT, "assets/journal", article.slug, "social.jpg")), `${article.slug} social image exists`);
  for (const match of html.matchAll(/href="([^\"]+)"/g)) {
    const href = match[1].replace(/&amp;/g, "&");
    if (/^(?:https?:|mailto:|#)/i.test(href)) continue;
    const target = path.resolve(path.dirname(pagePath), decodeURIComponent(href.split(/[?#]/, 1)[0]));
    assert.ok(fs.existsSync(target), `${article.slug} has a working local link: ${href}`);
    linksChecked++;
  }
}
const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
for (const article of published) assert.ok(sitemap.includes(`/journal/${article.slug}/`), `sitemap includes ${article.slug}`);
assert.ok(!sitemap.includes("/journal/names-and-identity/"), "sitemap excludes the draft article");
assert.ok(fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8").includes("sitemap.xml"), "robots.txt points to the sitemap");
console.log(`OGF Journal checks passed (${published.length} published articles; ${sources.length - published.length} drafts excluded; ${linksChecked} local links checked).`);

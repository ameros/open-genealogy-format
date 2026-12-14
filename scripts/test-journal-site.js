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
assert.ok(sources.includes("organising-files.md"), "the second published Journal article source exists");
const draftsDir = path.join(ROOT, "journal-drafts");
const drafts = fs.readdirSync(draftsDir).filter(file => file.endsWith(".md"));
assert.deepEqual(drafts, ["names-and-identity.md"], "Names and Identity is the single Journal draft");
for (const file of [...sources.map(name => path.join(SOURCE, name)), ...drafts.map(name => path.join(draftsDir, name))]) {
  const raw = fs.readFileSync(file, "utf8");
  assert.ok(!/^tldr\s*:/im.test(raw), `${path.basename(file)} has no TL;DR metadata`);
  assert.ok(!/^#{1,4}\s+(?:TL;DR|Key takeaways|In brief|Summary)\s*$/im.test(raw), `${path.basename(file)} has no substitute summary section`);
}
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
assert.match(index, /<title>Open Genealogy Journal · Editorial articles<\/title>/, "Journal index has the agreed browser title");
assert.ok(!index.includes("<title>OGF Journal · OGF Journal</title>"), "Journal index does not retain the obsolete browser title");
assert.match(index, /<a class="brand" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/journal\/" aria-label="Open Genealogy Journal home">Open Genealogy Journal <small>Editorial articles<\/small><\/a>/, "Journal brand links to the Journal home and uses the agreed wording");
assert.ok(!index.includes("href=\"https://ameros.github.io/open-genealogy-format/index.html\">Open Genealogy Format"), "Journal brand does not link to the Viewer");
assert.ok(index.includes("<h1>Notes on genealogy data, file formats and preserving family research</h1>"), "Journal home uses the agreed concrete hero heading");
assert.ok(!index.includes("Genealogy, data and the stories between them") && !index.includes("Thoughtful, practical articles about researching family history"), "old generic hero copy stays removed");
assert.match(index, /<link rel="canonical" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/journal\/">/, "Journal index has a canonical URL");
assert.match(index, /property="og:type" content="website"/, "Journal index uses website Open Graph type");
assert.match(index, /"@type":"Blog"/, "Journal index has Blog structured data");
assert.ok(index.includes("/css/editorial.css"), "Journal uses the same Greens-n-Roses stylesheet as Learn");
assert.ok(index.includes("Learning Guide") && index.includes("OGF Viewer"), "Journal index keeps separate links to the Guide and Viewer");
assert.ok(!index.includes("OGF Journal</div>"), "Journal home does not repeat the old kicker");
assert.ok(index.includes("journal-home-intro") && !index.includes("class=\"journal-hero\""), "Journal home uses a compact introduction without a separate oversized hero image");
assert.ok(index.includes("organising-files/") && index.includes("gedcom-shared-standard/"), "Journal home lists both published articles");
assert.ok(!index.includes("names-and-identity/"), "the draft is not listed on the Journal home page");
assert.ok(!fs.existsSync(path.join(OUTPUT, "names-and-identity")), "the draft has no generated public page");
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
  assert.match(html, /<a class="brand" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/journal\/" aria-label="Open Genealogy Journal home">Open Genealogy Journal <small>Editorial articles<\/small><\/a>/, `${article.slug} brand links to the Journal home`);
  assert.match(html, new RegExp(`<title>${article.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} · Open Genealogy Journal</title>`), `${article.slug} browser title uses the Journal brand`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${article.slug} has one main heading`);
  assert.ok(html.includes('<div class="journal-cover-window"'), `${article.slug} has a bounded cover viewport`);
  assert.ok(html.indexOf('<div class="journal-cover-window"') < html.indexOf('<header class="journal-article-heading"'), `${article.slug} places the cover above the title`);
  assert.ok(html.includes('<img class="journal-cover"'), `${article.slug} has an article cover`);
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
assert.ok(fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8").includes("sitemap.xml"), "robots.txt points to the sitemap");
const organisingSource = fs.readFileSync(path.join(ROOT, "journal-content/organising-files.md"), "utf8");
assert.ok(organisingSource.includes("individuals/clinton-william-1/portrait.jpg"), "organising article includes a YAML media path example");
assert.ok(organisingSource.includes("OGF Viewer"), "organising article uses the correct Viewer name");
assert.ok(!organisingSource.includes("OGV Viewer"), "organising article does not use the wrong Viewer name");
console.log(`OGF Journal checks passed (${published.length} published articles; ${drafts.length + sources.length - published.length} drafts excluded; ${linksChecked} local links checked).`);


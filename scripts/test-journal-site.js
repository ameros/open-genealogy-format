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
assert.ok(sources.includes("names-and-identity.md"), "the third published Journal article source exists");
assert.ok(sources.includes("facts-and-events.md"), "the fourth published Journal article source exists");
// Journal deep links must use sample aliases understood by the Viewer, and
// any record IDs in those links must exist in the selected sample file.
const viewerSource = fs.readFileSync(path.join(ROOT, "js/open-genealogy-format.js"), "utf8");
const sampleMapMatch = viewerSource.match(/const SAMPLE_FILES = \{([\s\S]*?)\n\};/);
assert.ok(sampleMapMatch, "the Viewer exposes its sample alias map");
const sampleFiles = Object.fromEntries([...sampleMapMatch[1].matchAll(/^\s*(?:"([^"]+)"|([a-z0-9-]+)):\s*"([^"]+)"/gm)]
  .map(([, quotedKey, bareKey, file]) => [quotedKey || bareKey, file]));
for (const file of sources) {
  const articleSource = fs.readFileSync(path.join(SOURCE, file), "utf8");
  for (const [, href] of articleSource.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const sampleMatch = href.match(/[?&]sample=([^&]+)/);
    if (!sampleMatch) continue;
    const sampleKey = decodeURIComponent(sampleMatch[1]);
    assert.ok(sampleFiles[sampleKey], file + " links to a Viewer sample alias that exists: " + sampleKey);
    const samplePath = path.join(ROOT, sampleFiles[sampleKey]);
    assert.ok(fs.existsSync(samplePath), file + " links to an existing sample file: " + sampleFiles[sampleKey]);
    const recordMatch = href.match(/[?&](individual|family|source)=([^&]+)/);
    if (recordMatch) {
      const recordId = decodeURIComponent(recordMatch[2]);
      const sampleText = fs.readFileSync(samplePath, "utf8");
      const expectedId = 'id: "@' + recordId + '@"';
      assert.ok(sampleText.split("\n").some(line => line.trim() === expectedId),
        file + " deep-links to an existing " + recordMatch[1] + " record: " + recordId);
    }
  }
}
const draftsDir = path.join(ROOT, "journal-drafts");");
      const sampleText = fs.readFileSync(samplePath, "utf8");
      assert.match(sampleText, new RegExp('^id:\\s*["\\x27]?@?' + escapedId + '@?["\\x27]?\\s*
const drafts = fs.existsSync(draftsDir) ? fs.readdirSync(draftsDir).filter(file => file.endsWith(".md")) : [];
assert.ok(drafts.includes("what-ogf-is-for.md"), "the OGF purpose article is kept in the draft directory");
for (const file of drafts) {
  const raw = fs.readFileSync(path.join(draftsDir, file), "utf8");
  const front = (raw.match(/^---\s*\n([\s\S]*?)\n---/) || [])[1] || "";
  const status = (front.match(/^status:\s*(.*?)\s*$/m) || [])[1] || "";
  assert.equal(status.replace(/^['"]|['"]$/g, ""), "draft", `${file} is explicitly marked as a draft`);
}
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
assert.match(index, /<link rel="canonical" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/journal\/">/, "Journal index has a canonical URL");
assert.match(index, /property="og:type" content="website"/, "Journal index uses website Open Graph type");
assert.match(index, /"@type":"Blog"/, "Journal index has Blog structured data");
assert.ok(index.includes("/css/editorial.css"), "Journal uses the same Greens-n-Roses stylesheet as Learn");
assert.ok(index.includes("Learning Guide") && index.includes("OGF Viewer"), "Journal index links to the Guide and Viewer");
assert.ok(index.includes("journal-home-intro") && !index.includes("class=\"journal-hero\""), "Journal home uses a compact introduction without a separate oversized hero image");
assert.ok(index.includes("organising-files/") && index.includes("gedcom-shared-standard/") && index.includes("names-and-identity/") && index.includes("facts-and-events/"), "Journal home lists the four published articles");
const articleCardSlugs = [...index.matchAll(/<article class="journal-card">([\s\S]*?)<\/article>/g)].map(([, card]) => (card.match(/href="([^"]+)"/) || [])[1]);
assert.deepEqual(articleCardSlugs, ["facts-and-events/", "names-and-identity/", "organising-files/", "gedcom-shared-standard/"], "Journal article cards are listed newest first");
assert.ok(fs.existsSync(path.join(OUTPUT, "names-and-identity", "index.html")), "the names article has a generated public page");
assert.ok(index.includes("datetime=\"2026-12-15\">December 15, 2026"), "the names article displays its publication date");
assert.ok(index.includes("datetime=\"2026-12-28\">December 28, 2026"), "the facts and events article displays its publication date");
assert.ok(fs.existsSync(path.join(OUTPUT, "facts-and-events", "index.html")), "the facts and events article has a generated page");
assert.ok(!fs.existsSync(path.join(OUTPUT, "what-ogf-is-for")), "the OGF purpose draft has no generated public page");
assert.ok(!index.includes("what-ogf-is-for/") && !index.includes("What I Want OGF to Be"), "the OGF purpose draft is absent from the Journal index");
assert.ok(index.includes("The Challenge of Names in Genealogy") && index.includes("5 min read"), "the names article card shows its current title and reading time");
assert.ok(fs.readFileSync(path.join(SOURCE, "names-and-identity.md"), "utf8").includes("date: 2026-12-15"), "the names article source has today's publication date");
const namesSource = fs.readFileSync(path.join(SOURCE, "names-and-identity.md"), "utf8");
assert.ok(namesSource.includes("I first ran into this while trying to sort out my grandmother's names and marriages"), "the names article opens with the author's personal experience");
assert.ok(namesSource.includes("wife_name: Jacqueline Kennedy") && namesSource.includes("family_display_field:"), "the names article shows the Family-node example and its display configuration");
assert.ok(namesSource.includes("Open Genealogy Viewer (OGV)") && namesSource.includes("configure the display name"), "the names article introduces the Viewer by its full name and explains configurable display names");
assert.ok(namesSource.includes("Because this second Family record has no") && namesSource.includes("falls back to that Individual name"), "the names article explains the second Family record's display-name fallback");
assert.ok(namesSource.includes("under whatever field key you find useful") && namesSource.includes("[field dictionary](../../learn/dictionary/)") && namesSource.includes("The dictionary's order and grouping are preserved"), "the names article explains custom name fields and dictionary-controlled labels, order and grouping");
assert.ok(namesSource.includes("## Explore more") && namesSource.includes("[OGF Learning Guide]"), "the names article groups further links in its Explore more section");
const namesPage = fs.readFileSync(path.join(OUTPUT, "names-and-identity", "index.html"), "utf8");
assert.match(namesPage, /<section class="article-end"><h2 id="explore-more">Explore more<\/h2>/, "the names article renders Explore more as a callout");
assert.ok(!namesPage.includes("Explore the Learning Guide</a>.</div></footer>"), "the Learning Guide link is no longer repeated in the footer");
assert.ok(namesSource.includes("[Bill Clinton]") && namesSource.includes("[Jack White]") && namesSource.includes("[Jacqueline Bouvier]"), "the names article links its three public examples");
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
  if (article.slug === "organising-files") {
    const portraitExample = "For example, the portrait shown in the folder tree can be referenced";
    assert.equal(html.split(portraitExample).length - 1, 1, "organising-files renders the portrait relative-path example exactly once");
  }
  assert.ok(html.includes("/css/editorial.css"), `${article.slug} uses the shared editorial stylesheet`);
  assert.match(html, /<span>\d+ min read<\/span>/, `${article.slug} displays a calculated reading time`);
  assert.ok(!html.includes("Keep exploring"), `${article.slug} has no generic promotional ending`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${article.slug} has one main heading`);
  assert.ok(html.includes('<div class="journal-cover-window"'), `${article.slug} has a bounded cover viewport`);
  assert.ok(html.indexOf('<div class="journal-cover-window"') < html.indexOf('<header class="journal-article-heading"'), `${article.slug} places the cover above the title`);
  assert.ok(html.includes('<img class="journal-cover"'), `${article.slug} has an article cover`);
  const imagePath = path.resolve(ROOT, article.image);
  assert.ok(fs.existsSync(imagePath), `${article.slug} cover image exists at its declared image path`);
  const socialImage = article.social_image || `assets/journal/${article.slug}/social.jpg`;
  const socialImagePath = socialImage.startsWith("http://") || socialImage.startsWith("https://")
    ? path.join(ROOT, new URL(socialImage).pathname.replace("/open-genealogy-format/", ""))
    : path.resolve(ROOT, socialImage);
  assert.ok(fs.existsSync(socialImagePath), `${article.slug} social image exists at its declared or default path`);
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
assert.ok(!sitemap.includes("/journal/what-ogf-is-for/"), "the OGF purpose draft is excluded from the sitemap");
assert.ok(fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8").includes("sitemap.xml"), "robots.txt points to the sitemap");
const organisingSource = fs.readFileSync(path.join(ROOT, "journal-content/organising-files.md"), "utf8");
assert.ok(organisingSource.includes("individuals/clinton-william-1/portrait.jpg"), "organising article includes a YAML media path example");
assert.ok(organisingSource.includes("OGF Viewer"), "organising article uses the correct Viewer name");
assert.ok(!organisingSource.includes("OGV Viewer"), "organising article does not use the wrong Viewer name");
console.log(`OGF Journal checks passed (${published.length} published articles; ${drafts.length + sources.length - published.length} drafts excluded; ${linksChecked} local links checked).`);

, "m"),
        file + " deep-links to an existing " + recordMatch[1] + " record: " + recordId);
    }
  }
}
const draftsDir = path.join(ROOT, "journal-drafts");
const drafts = fs.existsSync(draftsDir) ? fs.readdirSync(draftsDir).filter(file => file.endsWith(".md")) : [];
assert.ok(drafts.includes("what-ogf-is-for.md"), "the OGF purpose article is kept in the draft directory");
for (const file of drafts) {
  const raw = fs.readFileSync(path.join(draftsDir, file), "utf8");
  const front = (raw.match(/^---\s*\n([\s\S]*?)\n---/) || [])[1] || "";
  const status = (front.match(/^status:\s*(.*?)\s*$/m) || [])[1] || "";
  assert.equal(status.replace(/^['"]|['"]$/g, ""), "draft", `${file} is explicitly marked as a draft`);
}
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
assert.match(index, /<link rel="canonical" href="https:\/\/ameros\.github\.io\/open-genealogy-format\/journal\/">/, "Journal index has a canonical URL");
assert.match(index, /property="og:type" content="website"/, "Journal index uses website Open Graph type");
assert.match(index, /"@type":"Blog"/, "Journal index has Blog structured data");
assert.ok(index.includes("/css/editorial.css"), "Journal uses the same Greens-n-Roses stylesheet as Learn");
assert.ok(index.includes("Learning Guide") && index.includes("OGF Viewer"), "Journal index links to the Guide and Viewer");
assert.ok(index.includes("journal-home-intro") && !index.includes("class=\"journal-hero\""), "Journal home uses a compact introduction without a separate oversized hero image");
assert.ok(index.includes("organising-files/") && index.includes("gedcom-shared-standard/") && index.includes("names-and-identity/") && index.includes("facts-and-events/"), "Journal home lists the four published articles");
const articleCardSlugs = [...index.matchAll(/<article class="journal-card">([\s\S]*?)<\/article>/g)].map(([, card]) => (card.match(/href="([^"]+)"/) || [])[1]);
assert.deepEqual(articleCardSlugs, ["facts-and-events/", "names-and-identity/", "organising-files/", "gedcom-shared-standard/"], "Journal article cards are listed newest first");
assert.ok(fs.existsSync(path.join(OUTPUT, "names-and-identity", "index.html")), "the names article has a generated public page");
assert.ok(index.includes("datetime=\"2026-12-15\">December 15, 2026"), "the names article displays its publication date");
assert.ok(index.includes("datetime=\"2026-12-28\">December 28, 2026"), "the facts and events article displays its publication date");
assert.ok(fs.existsSync(path.join(OUTPUT, "facts-and-events", "index.html")), "the facts and events article has a generated page");
assert.ok(!fs.existsSync(path.join(OUTPUT, "what-ogf-is-for")), "the OGF purpose draft has no generated public page");
assert.ok(!index.includes("what-ogf-is-for/") && !index.includes("What I Want OGF to Be"), "the OGF purpose draft is absent from the Journal index");
assert.ok(index.includes("The Challenge of Names in Genealogy") && index.includes("5 min read"), "the names article card shows its current title and reading time");
assert.ok(fs.readFileSync(path.join(SOURCE, "names-and-identity.md"), "utf8").includes("date: 2026-12-15"), "the names article source has today's publication date");
const namesSource = fs.readFileSync(path.join(SOURCE, "names-and-identity.md"), "utf8");
assert.ok(namesSource.includes("I first ran into this while trying to sort out my grandmother's names and marriages"), "the names article opens with the author's personal experience");
assert.ok(namesSource.includes("wife_name: Jacqueline Kennedy") && namesSource.includes("family_display_field:"), "the names article shows the Family-node example and its display configuration");
assert.ok(namesSource.includes("Open Genealogy Viewer (OGV)") && namesSource.includes("configure the display name"), "the names article introduces the Viewer by its full name and explains configurable display names");
assert.ok(namesSource.includes("Because this second Family record has no") && namesSource.includes("falls back to that Individual name"), "the names article explains the second Family record's display-name fallback");
assert.ok(namesSource.includes("under whatever field key you find useful") && namesSource.includes("[field dictionary](../../learn/dictionary/)") && namesSource.includes("The dictionary's order and grouping are preserved"), "the names article explains custom name fields and dictionary-controlled labels, order and grouping");
assert.ok(namesSource.includes("## Explore more") && namesSource.includes("[OGF Learning Guide]"), "the names article groups further links in its Explore more section");
const namesPage = fs.readFileSync(path.join(OUTPUT, "names-and-identity", "index.html"), "utf8");
assert.match(namesPage, /<section class="article-end"><h2 id="explore-more">Explore more<\/h2>/, "the names article renders Explore more as a callout");
assert.ok(!namesPage.includes("Explore the Learning Guide</a>.</div></footer>"), "the Learning Guide link is no longer repeated in the footer");
assert.ok(namesSource.includes("[Bill Clinton]") && namesSource.includes("[Jack White]") && namesSource.includes("[Jacqueline Bouvier]"), "the names article links its three public examples");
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
  if (article.slug === "organising-files") {
    const portraitExample = "For example, the portrait shown in the folder tree can be referenced";
    assert.equal(html.split(portraitExample).length - 1, 1, "organising-files renders the portrait relative-path example exactly once");
  }
  assert.ok(html.includes("/css/editorial.css"), `${article.slug} uses the shared editorial stylesheet`);
  assert.match(html, /<span>\d+ min read<\/span>/, `${article.slug} displays a calculated reading time`);
  assert.ok(!html.includes("Keep exploring"), `${article.slug} has no generic promotional ending`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${article.slug} has one main heading`);
  assert.ok(html.includes('<div class="journal-cover-window"'), `${article.slug} has a bounded cover viewport`);
  assert.ok(html.indexOf('<div class="journal-cover-window"') < html.indexOf('<header class="journal-article-heading"'), `${article.slug} places the cover above the title`);
  assert.ok(html.includes('<img class="journal-cover"'), `${article.slug} has an article cover`);
  const imagePath = path.resolve(ROOT, article.image);
  assert.ok(fs.existsSync(imagePath), `${article.slug} cover image exists at its declared image path`);
  const socialImage = article.social_image || `assets/journal/${article.slug}/social.jpg`;
  const socialImagePath = socialImage.startsWith("http://") || socialImage.startsWith("https://")
    ? path.join(ROOT, new URL(socialImage).pathname.replace("/open-genealogy-format/", ""))
    : path.resolve(ROOT, socialImage);
  assert.ok(fs.existsSync(socialImagePath), `${article.slug} social image exists at its declared or default path`);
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
assert.ok(!sitemap.includes("/journal/what-ogf-is-for/"), "the OGF purpose draft is excluded from the sitemap");
assert.ok(fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8").includes("sitemap.xml"), "robots.txt points to the sitemap");
const organisingSource = fs.readFileSync(path.join(ROOT, "journal-content/organising-files.md"), "utf8");
assert.ok(organisingSource.includes("individuals/clinton-william-1/portrait.jpg"), "organising article includes a YAML media path example");
assert.ok(organisingSource.includes("OGF Viewer"), "organising article uses the correct Viewer name");
assert.ok(!organisingSource.includes("OGV Viewer"), "organising article does not use the wrong Viewer name");
console.log(`OGF Journal checks passed (${published.length} published articles; ${drafts.length + sources.length - published.length} drafts excluded; ${linksChecked} local links checked).`);


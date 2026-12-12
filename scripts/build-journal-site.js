#!/usr/bin/env node
"use strict";

// Build the public editorial Journal from Markdown sources. Drafts are not published.
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
const SOURCE_DIR = path.join(ROOT, "journal-content");
const OUTPUT_DIR = path.join(ROOT, "journal");
const SITE_URL = "https://ameros.github.io/open-genealogy-format";
const JOURNAL_URL = `${SITE_URL}/journal`;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}
function slugify(value) {
  return String(value).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function parseFrontMatter(source, filename) {
  const match = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
  if (!match) throw new Error(`${filename}: missing front matter`);
  const metadata = {};
  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^([a-z_]+):\s*(.*?)\s*$/i);
    if (item) metadata[item[1]] = item[2].replace(/^['"]|['"]$/g, "");
  }
  const body = source.slice(match[0].length);
  let tldr = [];
  if (metadata.tldr) {
    try { tldr = JSON.parse(metadata.tldr); }
    catch { throw new Error(`${filename}: tldr must be a JSON array of strings`); }
    if (!Array.isArray(tldr) || tldr.length < 2 || tldr.length > 4 || tldr.some(item => typeof item !== "string" || !item.trim())) {
      throw new Error(`${filename}: tldr must contain 2–4 non-empty strings`);
    }
  }
  if (Boolean(metadata.tldr_link_text) !== Boolean(metadata.tldr_link_url)) {
    throw new Error(`${filename}: tldr_link_text and tldr_link_url must be provided together`);
  }
  const title = metadata.title || (body.match(/^#\s+(.+)$/m) || [])[1];
  const slug = metadata.slug || path.basename(filename, ".md");
  const description = metadata.description || title;
  for (const key of ["title", "slug", "description", "category", "date", "status", "image", "image_alt"]) {
    if (!metadata[key] && !(key === "image_alt" && metadata.image)) throw new Error(`${filename}: ${key} is required`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(metadata.date)) throw new Error(`${filename}: date must use YYYY-MM-DD`);
  if (!/[a-z0-9]+(?:-[a-z0-9]+)*/.test(slug)) throw new Error(`${filename}: invalid slug`);
  return { ...metadata, tldr, title, slug, description, body, sourceFile: filename };
}
function inlineMarkdown(source) {
  let text = escapeHtml(source);
  const tokens = [];
  const stash = html => { const marker = `\u0000${tokens.length}\u0000`; tokens.push(html); return marker; };
  text = text.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${code}</code>`));
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, rawHref) => {
    const href = rawHref.trim();
    if (/^(?:javascript:|data:)/i.test(href)) return label;
    const external = /^https?:\/\//i.test(href);
    return stash(`<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`);
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return text.replace(/\u0000(\d+)\u0000/g, (_, index) => tokens[Number(index)]);
}
function renderTldr(article) {
  if (!article.tldr.length) return "";
  const items = article.tldr.map(item => `<li>${inlineMarkdown(item)}</li>`).join("");
  const link = article.tldr_link_text && article.tldr_link_url
    ? `<p class="journal-tldr-link"><a href="${escapeHtml(article.tldr_link_url)}">${escapeHtml(article.tldr_link_text)} →</a></p>` : "";
  return `<aside class="journal-tldr" aria-label="Article summary"><p class="journal-tldr-label"><em>TL;DR — too long; didn't read?</em></p><h2>The main ideas</h2><ul>${items}</ul>${link}</aside>`;
}
function wordCount(markdown) {
  const plain = markdown.replace(/```[\s\S]*?```/g, " ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[#>*_`~-]/g, " ");
  return (plain.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || []).length;
}
function insertTldrAtMidpoint(markdown, article) {
  if (!article.tldr.length) return markdown;
  const lines = markdown.split(/\r?\n/);
  const target = wordCount(markdown) * 0.52;
  let count = 0;
  let inCode = false;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().startsWith("```")) { inCode = !inCode; continue; }
    if (!inCode) count += wordCount(lines[i]);
    if (!inCode && count >= target && !lines[i].trim() && i > 0) {
      lines.splice(i, 0, "<!-- JOURNAL_TLDR -->");
      return lines.join("\n");
    }
  }
  return `${markdown}\n\n<!-- JOURNAL_TLDR -->`;
}
function renderMarkdown(markdown, currentArticle) {
  const lines = markdown.replace(/^\uFEFF/, "").split(/\r?\n/);
  const html = []; let paragraph = []; let list = []; let code = null;
  const flushParagraph = () => { if (paragraph.length) html.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`); paragraph = []; };
  const flushList = () => { if (list.length) html.push(`<ul>${list.map(item => `<li>${inlineMarkdown(item)}</li>`).join("")}</ul>`); list = []; };
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("```")) { flushParagraph(); flushList(); if (code !== null) { html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`); code = null; } else code = []; continue; }
    if (code !== null) { code.push(raw); continue; }
    if (!line) { flushParagraph(); flushList(); continue; }
    if (line === "<!-- JOURNAL_TLDR -->") { flushParagraph(); flushList(); html.push(renderTldr(currentArticle)); continue; }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) { flushParagraph(); flushList(); const level = Math.min(heading[1].length, 5); html.push(`<h${level} id="${slugify(heading[2])}">${inlineMarkdown(heading[2])}</h${level}>`); continue; }
    const item = line.match(/^[-*]\s+(.+)$/);
    if (item) { flushParagraph(); list.push(item[1]); continue; }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) { flushParagraph(); flushList(); html.push(`<blockquote><p>${inlineMarkdown(quote[1])}</p></blockquote>`); continue; }
    flushList(); paragraph.push(line);
  }
  if (code !== null) throw new Error("Unclosed fenced code block in Journal Markdown");
  flushParagraph(); flushList(); return html.join("\n");
}
function header() {
  return `<header class="site-header"><div class="header-inner"><a class="brand" href="${JOURNAL_URL}/" aria-label="Open Genealogy Journal home">Open Genealogy Journal <small>Editorial articles</small></a><nav class="header-links" aria-label="Main navigation"><a href="${SITE_URL}/index.html">OGF Viewer</a><a href="${SITE_URL}/learn/">Learning Guide</a><a href="https://github.com/ameros/open-genealogy-format" target="_blank" rel="noopener noreferrer">GitHub</a></nav></div></header>`;
}
function footer() {
  return `<footer class="site-footer"><div class="footer-inner">Open Genealogy Format · Ideas and practical perspectives on genealogy, data and the tools we use to preserve family history. <a href="${SITE_URL}/learn/">Explore the Learning Guide</a>.</div></footer>`;
}
function pageHead({ title, description, url, image, jsonLd, imageAlt = "", ogType = "article", stylesheetHref }) {
  return `<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escapeHtml(title === "Open Genealogy Journal" ? "Open Genealogy Journal · Editorial articles" : `${title} · Open Genealogy Journal`)}</title>\n<meta name="description" content="${escapeHtml(description)}">\n<meta name="robots" content="index,follow">\n<link rel="canonical" href="${url}">\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Outfit:wght@300..600&display=swap" rel="stylesheet">\n<link rel="stylesheet" href="${stylesheetHref}">\n<meta property="og:type" content="${ogType}">\n<meta property="og:site_name" content="Open Genealogy Journal">\n<meta property="og:title" content="${escapeHtml(title)}">\n<meta property="og:description" content="${escapeHtml(description)}">\n<meta property="og:url" content="${url}">\n<meta property="og:image" content="${image}">\n<meta property="og:image:alt" content="${escapeHtml(imageAlt)}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${escapeHtml(title)}">\n<meta name="twitter:description" content="${escapeHtml(description)}">\n<meta name="twitter:image" content="${image}">\n<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n</head>`;
}
function renderArticle(article) {
  const url = `${JOURNAL_URL}/${article.slug}/`;
  const image = `${SITE_URL}/${article.social_image || `assets/journal/${article.slug}/social.jpg`}`.replace(`${SITE_URL}/https://`, "https://");
  const jsonLd = { "@context": "https://schema.org", "@type": "BlogPosting", headline: article.title, description: article.description, datePublished: article.date, image, mainEntityOfPage: url, publisher: { "@type": "Organization", name: "Open Genealogy Format" } };
  const readingMinutes = Math.max(1, Math.ceil(wordCount(article.body) / 220));
  const body = renderMarkdown(insertTldrAtMidpoint(article.body, article), article);
  const endCta = article.tldr_link_text && article.tldr_link_url
    ? `<p><a href="${escapeHtml(article.tldr_link_url)}">${escapeHtml(article.tldr_link_text)} →</a></p>`
    : `<p><a href="${SITE_URL}/learn/">Explore the OGF Learning Guide →</a></p>`;
  return `<!doctype html>\n<html lang="en">\n${pageHead({ title: article.title, description: article.description, url, image, jsonLd, imageAlt: article.image_alt, stylesheetHref: "../../css/editorial.css" })}\n<body>${header()}<main class="journal-article"><div class="journal-cover-window" role="region" aria-label="Article cover image; scroll vertically to view the full image" tabindex="0"><img class="journal-cover" src="${escapeHtml(`../../${article.image}`)}" alt="${escapeHtml(article.image_alt)}" width="1600" height="900"></div><header class="journal-article-heading"><div class="journal-kicker">${escapeHtml(article.category)}</div><h1>${escapeHtml(article.title)}</h1><p class="journal-deck">${escapeHtml(article.description)}</p><div class="journal-meta"><time datetime="${article.date}">${new Date(`${article.date}T12:00:00Z`).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time><span aria-label="Estimated reading time">${readingMinutes} min read</span></div></header><article>${body}<section class="article-end"><h2>Keep exploring</h2>${endCta}</section></article></main>${footer()}</body></html>`;
}
function renderIndex(articles) {
  const url = `${JOURNAL_URL}/`;
  const title = "Open Genealogy Journal";
  const description = "Ideas and practical perspectives on genealogy, data and the tools we use to preserve and explore family history.";
  const image = articles[0] ? `${SITE_URL}/${articles[0].social_image || `assets/journal/${articles[0].slug}/social.jpg`}`.replace(`${SITE_URL}/https://`, "https://") : `${SITE_URL}/assets/journal/ogf-journal/social.jpg`;
  const jsonLd = { "@context": "https://schema.org", "@type": "Blog", name: title, description, url, publisher: { "@type": "Organization", name: "Open Genealogy Format" } };
  const cards = articles.map(article => `<article class="journal-card"><a class="journal-card-image" href="${article.slug}/"><img src="../${article.image.replace(/^\.\.\//, "")}" alt="${escapeHtml(article.image_alt)}" loading="lazy" width="1600" height="900"></a><div class="journal-card-body"><div class="journal-kicker">${escapeHtml(article.category)}</div><h2><a href="${article.slug}/">${escapeHtml(article.title)}</a></h2><div class="journal-meta"><time datetime="${article.date}">${new Date(`${article.date}T12:00:00Z`).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time></div><p>${escapeHtml(article.description)}</p><a href="${article.slug}/">Read article →</a></div></article>`).join("\n");
  return `<!doctype html>\n<html lang="en">\n${pageHead({ title, description, url, image, jsonLd, imageAlt: articles[0]?.image_alt || "", ogType: "website", stylesheetHref: "../css/editorial.css" })}\n<body>${header()}<main class="layout home-layout"><section class="journal-home-intro"><h1>Genealogy, data and the stories between them.</h1><p>Thoughtful, practical articles about researching family history, preserving evidence and making sense of the information we inherit and discover.</p></section><h2 class="journal-section-title">Latest articles</h2><div class="journal-list">${cards || '<p class="journal-empty">The first articles are on their way.</p>'}</div><p class="journal-home-footer">For practical help with OGF itself, visit the <a href="${SITE_URL}/learn/">Learning Guide</a>. For exact technical rules, see the <a href="${SITE_URL}/specs/SPECIFICATION.md">specification</a>.</p></main>${footer()}</body></html>`;
}
function main() {
  if (!fs.existsSync(SOURCE_DIR)) throw new Error(`Missing Journal source directory: ${SOURCE_DIR}`);
  const files = fs.readdirSync(SOURCE_DIR).filter(file => file.endsWith(".md"));
  const parsed = files.map(file => parseFrontMatter(fs.readFileSync(path.join(SOURCE_DIR, file), "utf8"), file));
  const slugs = new Set();
  for (const article of parsed) { if (slugs.has(article.slug)) throw new Error(`Duplicate Journal slug: ${article.slug}`); slugs.add(article.slug); }
  const articles = parsed.filter(article => article.status === "published").sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true }); fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUTPUT_DIR, "index.html"), renderIndex(articles), "utf8");
  for (const article of articles) { const dir = path.join(OUTPUT_DIR, article.slug); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "index.html"), renderArticle(article), "utf8"); }
  require("./build-sitemap.js");
  console.log(`Built OGF Journal (${articles.length} published articles; ${parsed.length - articles.length} drafts excluded).`);
}
try { main(); } catch (error) { console.error(error.stack || error.message); process.exitCode = 1; }

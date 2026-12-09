#!/usr/bin/env node
"use strict";

// Build a small, dependency-free static learning site from Markdown articles.
// The generated HTML contains the article text in the initial response, so it
// remains readable and indexable without client-side JavaScript.
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const SOURCE_DIR = path.join(ROOT, "learn-content");
const OUTPUT_DIR = path.join(ROOT, "learn");
const SITE_URL = "https://ameros.github.io/open-genealogy-format";

// Keep the learning navigation in a deliberate reading order, independent of filenames.
const ARTICLE_GROUPS = [
  { title: "Start with OGF", slugs: ["how-ogf-works", "first-steps", "people-and-families"] },
  { title: "Record your research", slugs: ["dates-and-sources", "repeated-groups", "places-and-coordinates", "images"] },
  { title: "Organise your project", slugs: ["dictionary", "metadata", "data-format"] },
  { title: "Explore your data", slugs: ["explore-your-data", "samples"] }
];
const ARTICLE_ORDER = ARTICLE_GROUPS.flatMap(group => group.slugs);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

function slugify(value) {
  return String(value).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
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
  const title = metadata.title || (body.match(/^#\s+(.+)$/m) || [])[1];
  const slug = metadata.slug || (filename === "index.md" ? "index" : path.basename(filename, ".md"));
  const description = metadata.description || title;
  if (!title || !slug || !description) throw new Error(`${filename}: title, slug and description are required`);
  return { title, slug, description, body };
}

function inlineMarkdown(source) {
  let text = escapeHtml(source);
  const tokens = [];
  const stash = html => {
    const marker = `\u0000${tokens.length}\u0000`;
    tokens.push(html);
    return marker;
  };
  text = text.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${code}</code>`));
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, rawHref) => {
    const href = rawHref.trim();
    if (/^javascript:/i.test(href) || /^data:/i.test(href)) return label;
    const external = /^https?:\/\//i.test(href);
    // The full Markdown source was HTML-escaped before link parsing. Keep its
    // entities as-is here; escaping a second time would turn query separators
    // such as `&` into `&amp;amp;` and break links with multiple parameters.
    const safeHref = href;
    return stash(`<a href="${safeHref}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`);
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return text.replace(/\u0000(\d+)\u0000/g, (_, index) => tokens[Number(index)]);
}

function renderMarkdown(markdown) {
  const lines = markdown.replace(/^\uFEFF/, "").split(/\r?\n/);
  const html = [];
  let paragraph = [];
  let list = [];
  let code = null;
  const flushParagraph = () => {
    if (paragraph.length) html.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (list.length) html.push(`<ul>${list.map(item => `<li>${inlineMarkdown(item)}</li>`).join("")}</ul>`);
    list = [];
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("```")) {
      flushParagraph(); flushList();
      if (code !== null) {
        html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
        code = null;
      } else code = [];
      continue;
    }
    if (code !== null) { code.push(raw); continue; }
    if (!line) { flushParagraph(); flushList(); continue; }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const level = Math.min(heading[1].length, 5);
      const title = heading[2].trim();
      html.push(`<h${level} id="${slugify(title)}">${inlineMarkdown(title)}</h${level}>`);
      continue;
    }
    const item = line.match(/^[-*]\s+(.+)$/);
    if (item) { flushParagraph(); list.push(item[1]); continue; }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) { flushParagraph(); flushList(); html.push(`<blockquote><p>${inlineMarkdown(quote[1])}</p></blockquote>`); continue; }
    flushList();
    paragraph.push(line);
  }
  if (code !== null) throw new Error("Unclosed fenced code block in Markdown article");
  flushParagraph(); flushList();
  return html.join("\n");
}

function pageTemplate(article, articles, bodyHtml) {
  const currentUrl = article.slug === "index"
    ? `${SITE_URL}/learn/`
    : `${SITE_URL}/learn/${article.slug}/`;
  const learningArticles = articles.filter(item => item.slug !== "index");
  const currentIndex = learningArticles.findIndex(item => item.slug === article.slug);
  const nav = article.slug === "index" ? "" : `<nav class="article-nav" aria-label="Guide pages"><strong>Learn OGF</strong>${ARTICLE_GROUPS.map(group =>
    `<section class="article-nav-group"><span>${escapeHtml(group.title)}</span>${group.slugs.map(slug => {
      const item = learningArticles.find(candidate => candidate.slug === slug);
      if (!item) return "";
      return `<a href="${item.slug === article.slug ? "#" : `../${item.slug}/`}"${item.slug === article.slug ? ' aria-current="page"' : ""}>${escapeHtml(item.title)}</a>`;
    }).join("\n")}</section>`
  ).join("\n")}</nav>`;
  const homeHref = article.slug === "index" ? "../index.html" : "../../index.html";
  const nextArticle = article.slug === "index" ? learningArticles[0] : learningArticles[currentIndex + 1];
  const previousArticle = article.slug === "index" ? null : learningArticles[currentIndex - 1];
  const pagination = `<nav class="article-pagination" aria-label="Learning page navigation">${previousArticle
    ? `<a class="previous" href="../${previousArticle.slug}/"><span>Previous</span><strong>${escapeHtml(previousArticle.title)}</strong></a>`
    : `<span></span>`}${nextArticle
    ? `<a class="next" href="${article.slug === "index" ? nextArticle.slug + "/" : "../" + nextArticle.slug + "/"}"><span>Next</span><strong>${escapeHtml(nextArticle.title)} →</strong></a>`
    : `<a class="next" href="../"><span>Next</span><strong>Learning overview →</strong></a>`}</nav>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(article.title)} · OGF Learn</title>
<meta name="description" content="${escapeHtml(article.description)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${currentUrl}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Outfit:wght@300..600&display=swap" rel="stylesheet">
<meta property="og:type" content="article">
<meta property="og:title" content="${escapeHtml(article.title)} · OGF Learn">
<meta property="og:description" content="${escapeHtml(article.description)}">
<meta property="og:url" content="${currentUrl}">
<link rel="stylesheet" href="${SITE_URL}/css/editorial.css">
</head>
<body>
<header class="site-header"><div class="header-inner"><a class="brand" href="${homeHref}">Open Genealogy Format <small>Learn · Practical guide</small></a><nav class="header-links" aria-label="Main navigation"><a href="${homeHref}">OGF viewer</a><a href="${SITE_URL}/journal/">Journal</a><a href="https://github.com/ameros/open-genealogy-format" target="_blank" rel="noopener noreferrer">Project on GitHub</a></nav></div></header>
<div class="layout${article.slug === "index" ? " home-layout" : ""}">${nav}<main>${article.slug === "index" ? "" : '<a class="back-link" href="../">← Guide overview</a>'}<article>${bodyHtml}${pagination}</article></main></div>
<footer class="site-footer"><div class="footer-inner">Open Genealogy Format · Practical guides for reading and writing family-history data. <a href="https://github.com/ameros/open-genealogy-format" target="_blank" rel="noopener noreferrer">Project source</a>.</div></footer>
</body></html>`;
}

function main() {
  if (!fs.existsSync(SOURCE_DIR)) throw new Error(`Missing Markdown source directory: ${SOURCE_DIR}`);
  const files = fs.readdirSync(SOURCE_DIR).filter(file => file.endsWith(".md"));
  const articles = files.map(file => parseFrontMatter(fs.readFileSync(path.join(SOURCE_DIR, file), "utf8"), file));
  const orderIndex = slug => {
    if (slug === "index") return -1;
    const index = ARTICLE_ORDER.indexOf(slug);
    return index === -1 ? ARTICLE_ORDER.length : index;
  };
  articles.sort((a, b) => orderIndex(a.slug) - orderIndex(b.slug) || a.title.localeCompare(b.title));
  if (!articles.some(article => article.slug === "index")) throw new Error("learn-content/index.md is required");
  const slugs = new Set();
  for (const article of articles) {
    if (slugs.has(article.slug)) throw new Error(`Duplicate learning page slug: ${article.slug}`);
    slugs.add(article.slug);
  }
  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const article of articles) {
    const body = renderMarkdown(article.body);
    const html = pageTemplate(article, articles, body);
    const destination = article.slug === "index" ? path.join(OUTPUT_DIR, "index.html") : path.join(OUTPUT_DIR, article.slug, "index.html");
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, html, "utf8");
  }
  require("./build-sitemap.js");
  console.log(`Built OGF Learn site (${articles.length} pages).`);
}

try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }

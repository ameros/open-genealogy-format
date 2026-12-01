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
const ARTICLE_ORDER = [
  "how-ogf-works",
  "first-steps",
  "people-and-families",
  "repeated-groups",
  "tree-view-and-timeline",
  "dates-and-sources",
  "images",
  "organising-files",
  "samples"
];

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
    const safeHref = escapeHtml(href);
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
  const nav = article.slug === "index" ? "" : `<nav class="article-nav" aria-label="Learning articles"><strong>Learn OGF</strong>${articles.filter(item => item.slug !== "index").map(item =>
    `<a href="${item.slug === article.slug ? "#" : `../${item.slug}/`}"${item.slug === article.slug ? ' aria-current="page"' : ""}>${escapeHtml(item.title)}</a>`
  ).join("\n")}</nav>`;
  const homeHref = article.slug === "index" ? "../index.html" : "../../index.html";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(article.title)} · OGF Learn</title>
<meta name="description" content="${escapeHtml(article.description)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${currentUrl}">
<meta property="og:type" content="article">
<meta property="og:title" content="${escapeHtml(article.title)} · OGF Learn">
<meta property="og:description" content="${escapeHtml(article.description)}">
<meta property="og:url" content="${currentUrl}">
<style>
:root{color-scheme:light;--ink:#202a35;--muted:#5e6b78;--line:#dce3e9;--soft:#f5f8fa;--link:hsl(88,86%,29%);--accent:hsl(348,80%,53%)}*{box-sizing:border-box}body{margin:0;background:#fff;color:var(--ink);font:16px/1.7 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.site-header{border-bottom:1px solid var(--line);background:#fff}.header-inner{max-width:1120px;margin:auto;padding:16px 24px;display:flex;align-items:center;justify-content:space-between;gap:20px}.brand{font-weight:700;font-size:18px;color:var(--ink);text-decoration:none}.brand small{display:block;color:var(--muted);font-size:12px;font-weight:500}.header-links{display:flex;gap:18px;flex-wrap:wrap}.header-links a,.article-nav a{color:var(--link);text-decoration:none}.header-links a:hover,.article-nav a:hover{text-decoration:underline}.layout{max-width:1120px;margin:34px auto;padding:0 24px;display:grid;grid-template-columns:245px minmax(0,1fr);gap:54px}.layout.home-layout{grid-template-columns:minmax(0,1fr)}.article-nav{align-self:start;position:sticky;top:24px;border-right:1px solid var(--line);padding-right:22px}.article-nav strong{display:block;margin-bottom:10px}.article-nav a{display:block;padding:6px 0;font-size:14px}.article-nav a[aria-current=page]{font-weight:700;color:var(--ink)}main{min-width:0;max-width:760px}h1{font-size:clamp(30px,4vw,42px);line-height:1.2;letter-spacing:-.025em;margin:0 0 16px}h2{font-size:24px;line-height:1.3;margin:36px 0 12px}h3{font-size:19px;margin:28px 0 8px}h1{color:var(--accent)}h2,h3{color:var(--ink)}p{margin:0 0 18px}ul{padding-left:24px;margin:0 0 20px}li{margin:6px 0}a{color:var(--link)}code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.9em;background:var(--soft);padding:2px 5px;border-radius:4px}pre{overflow:auto;background:#f4f6f8;border:1px solid var(--line);border-radius:9px;padding:16px 18px;margin:18px 0 24px;line-height:1.55}pre code{background:none;padding:0;font-size:14px}blockquote{margin:20px 0;padding:12px 18px;border-left:4px solid var(--line);background:var(--soft)}.site-footer{border-top:1px solid var(--line);margin-top:60px;padding:24px;color:var(--muted);font-size:13px}.footer-inner{max-width:1120px;margin:auto}.back-link{display:inline-block;margin-bottom:22px;font-size:14px}.intro{font-size:19px;color:#455361}.article-list{list-style:none;padding:0}.article-list li{padding:12px 0;border-bottom:1px solid var(--line)}.article-list a{font-weight:650}.article-list p{font-size:14px;color:var(--muted);margin:3px 0 0}@media(max-width:760px){.header-inner{align-items:flex-start;flex-direction:column}.layout{display:block;margin:22px auto}.article-nav{position:static;border:1px solid var(--line);border-radius:9px;padding:12px 16px;margin-bottom:28px}.article-nav strong{margin-bottom:4px}.article-nav a{display:inline-block;margin-right:12px}.site-footer{margin-top:40px}}
</style>
</head>
<body>
<header class="site-header"><div class="header-inner"><a class="brand" href="${homeHref}">Open Genealogy Format <small>Learn · Read it, write it</small></a><nav class="header-links" aria-label="Main navigation"><a href="${homeHref}">OGF viewer</a><a href="https://github.com/ameros/open-genealogy-format" target="_blank" rel="noopener noreferrer">Project on GitHub</a></nav></div></header>
<div class="layout${article.slug === "index" ? " home-layout" : ""}">${nav}<main>${article.slug === "index" ? "" : '<a class="back-link" href="../">← All learning articles</a>'}<article>${bodyHtml}</article></main></div>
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
  const urls = [`  <url><loc>${SITE_URL}/</loc></url>`, ...articles.map(article => `  <url><loc>${article.slug === "index" ? `${SITE_URL}/learn/` : `${SITE_URL}/learn/${article.slug}/`}</loc></url>`)].join("\n");
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, "utf8");
  console.log(`Built OGF Learn site (${articles.length} pages).`);
}

try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }

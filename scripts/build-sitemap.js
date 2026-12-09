#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
const SITE_URL = "https://ameros.github.io/open-genealogy-format";
function slugs(directory, includeDrafts) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory).filter(file => file.endsWith(".md")).flatMap(file => {
    const source = fs.readFileSync(path.join(directory, file), "utf8");
    const front = (source.match(/^---\s*\n([\s\S]*?)\n---/) || [])[1] || "";
    const metadata = Object.fromEntries(front.split(/\r?\n/).map(line => line.match(/^([a-z_]+):\s*(.*?)\s*$/i)).filter(Boolean).map(match => [match[1], match[2].replace(/^['"]|['"]$/g, "")]));
    if (!includeDrafts && metadata.status !== "published") return [];
    return [metadata.slug || path.basename(file, ".md")];
  });
}
const urls = [
  `${SITE_URL}/`,
  ...slugs(path.join(ROOT, "learn-content"), true).map(slug => `${SITE_URL}/learn/${slug === "index" ? "" : `${slug}/`}`),
  ...(fs.existsSync(path.join(ROOT, "journal-content")) ? [`${SITE_URL}/journal/`] : []),
  ...slugs(path.join(ROOT, "journal-content"), false).map(slug => `${SITE_URL}/journal/${slug}/`)
];
const unique = [...new Set(urls)];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${unique.map(url => `  <url><loc>${url}</loc></url>`).join("\n")}\n</urlset>\n`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml, "utf8");
console.log(`Built sitemap (${unique.length} URLs).`);

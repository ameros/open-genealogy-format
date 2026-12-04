#!/usr/bin/env node
// Regression checks for the Action–Accent–Aura CSS vocabulary.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const css = read('css/styles.css');
const html = read('index.html');
const appJs = read('js/open-genealogy-format.js');
const treeJs = read('js/ogf-tree.js');
const learnBuilder = read('scripts/build-learn-site.js');
const inlineStyles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(match => match[1]).join('\n');
const sources = `${css}\n${inlineStyles}`;
const errors = [];

// The Action green is shared by the viewer and the generated learning pages.
if (!/--action\s*:\s*hsl\(88,\s*86%,\s*35%\)/.test(css)) {
  errors.push('The light-theme Action token must use hsl(88, 86%, 35%)');
}
if (!learnBuilder.includes('--action:hsl(88,86%,35%)')) {
  errors.push('The Learn site must use the same Action green as the viewer');
}

const requiredTokens = [
  '--action', '--onAction', '--actionSoft', '--onActionSoft',
  '--accent', '--onAccent', '--accentSoft', '--onAccentSoft',
  '--aura', '--onAura', '--auraVariant', '--onAuraVariant',
  '--auraSoft', '--onAuraSoft', '--auraOutline',
  '--danger', '--dangerSoft', '--onDangerSoft', '--success', '--warning',
  '--treeNodeFace', '--onTreeNode', '--treeMaleOutline', '--treeFemaleOutline',
  '--treeFamilyOutline', '--toolbarMenuSurface', '--onToolbarMenuSurface'
];
for (const token of requiredTokens) {
  if (!new RegExp(`${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`).test(css)) {
    errors.push(`Missing Action–Accent–Aura token ${token}`);
  }
}


// Preserve the original GEDCOM-to-SVG Tree identity palette exactly.
const expectedTreeColours = {
  '--treeMaleOutline': 'hsl(205, 100%, 80%)',
  '--treeMaleMark': 'hsl(205, 100%, 80%)',
  '--treeFemaleOutline': 'hsl(348, 100%, 83%)',
  '--treeFemaleMark': 'hsl(348, 100%, 83%)',
  '--treeFamilyOutline': 'hsl(52, 100%, 49%)'
};
for (const [token, expected] of Object.entries(expectedTreeColours)) {
  const match = css.match(new RegExp(`${token}\\s*:\\s*([^;]+);`));
  if (!match || match[1].trim() !== expected) {
    errors.push(`${token} must retain the GEDCOM-to-SVG Tree colour ${expected}`);
  }
}
if (!/--treeNodeFace\s*:\s*hsl\(0,\s*0%,\s*100%\)/.test(css)) {
  errors.push('Tree node faces, including Family nodes, must remain white');
}

const legacyTokens = [
  '--auraTree', '--auraData', '--on-auraData', '--on-action', '--actionHover',
  '--accentOutline', '--accentShadow', '--link-hover-bg', '--border', '--card',
  '--text-primary', '--surface-subtle', '--surfaceSecondary', '--surface-2',
  '--panel', '--surface'
];
for (const token of legacyTokens) {
  if (sources.includes(`var(${token}`) || new RegExp(`${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`).test(sources)) {
    errors.push(`Legacy CSS token remains in use: ${token}`);
  }
}

// Every CSS variable referenced by the viewer must be declared in its theme
// stylesheet (a fallback is allowed for third-party or optional integration hooks).
const definitions = new Set([...sources.matchAll(/(--[\w-]+)\s*:/g)].map(match => match[1]));
for (const match of sources.matchAll(/var\(\s*(--[\w-]+)/g)) {
  const token = match[1];
  const rest = sources.slice(match.index, sources.indexOf(')', match.index));
  if (!definitions.has(token) && !rest.includes(',')) {
    errors.push(`Referenced CSS variable is not defined and has no fallback: ${token}`);
  }
}

if (!css.includes('@media (prefers-color-scheme: dark)')) {
  errors.push('Dark theme token overrides are missing');
}
if (!css.includes('@media (max-width:760px) and (prefers-color-scheme:dark)')) {
  errors.push('Mobile dark-mode Tree View override is missing');
}
if (!css.includes('fill:var(--treeNodeFace) !important;') || !css.includes('fill:var(--onTreeNode) !important;')) {
  errors.push('Mobile dark-mode Tree View must retain white node faces and black labels through semantic tokens');
}
// Person Timeline event cards are light, readable nodes even when the canvas
// and the rest of the application use the dark Aura palette.
for (const token of ['--timelineNodeFace', '--onTimelineNode', '--timelineNodeDetail', '--timelineNodeOutline']) {
  if (!new RegExp(`${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`).test(css)) {
    errors.push(`Missing Person Timeline node token ${token}`);
  }
}
if (!css.includes('.timeline-event-card { fill:var(--timelineNodeFace); stroke:var(--timelineNodeOutline);') ||
    !css.includes('.timeline-event-title { fill:var(--accent);') ||
    !css.includes('.timeline-event-date { fill:var(--onTimelineNode);') ||
    !css.includes('.timeline-event-detail { fill:var(--timelineNodeDetail);')) {
  errors.push('Person Timeline event nodes must keep a white face and dark readable text in both themes');
}

if (appJs.includes('--red-text')) {
  errors.push('Legacy red-text token remains in runtime inline styles');
}
if (/(?:fill|stroke|color|background)\s*[:=]\s*[\"']?#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i.test(treeJs)) {
  errors.push('Hardcoded hex colour remains in Tree View SVG or print styling');
}

const hexColourDeclaration = /(?:^|[;{\s])(?:color|background(?:-color)?|border(?:-[\w-]+)?|outline(?:-[\w-]+)?|fill|stroke|stop-color)\s*:[^;}]*#[0-9a-f]{3,8}\b/i;
if (hexColourDeclaration.test(css) || hexColourDeclaration.test(inlineStyles)) {
  errors.push('Hardcoded hex colour remains in viewer CSS or inline style blocks');
}
const inlineStyleAttributes = [...html.matchAll(/\bstyle\s*=\s*["']([^"']*)["']/gi)].map(match => match[1]).join('\n');
if (hexColourDeclaration.test(inlineStyleAttributes)) {
  errors.push('Hardcoded hex colour remains in an HTML style attribute');
}
if (hexColourDeclaration.test(appJs) || hexColourDeclaration.test(treeJs)) {
  errors.push('Hardcoded hex colour remains in JavaScript-generated inline styling');
}

if (/#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i.test(learnBuilder)) {
  errors.push('Hardcoded hex colour remains in the generated Learn stylesheet template');
}


if (errors.length) {
  console.error('Action–Accent–Aura theme checks failed:\n- ' + errors.join('\n- '));
  process.exitCode = 1;
} else {
  console.log('Action–Accent–Aura theme checks passed.');
}

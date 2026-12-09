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
const editorialCss = read('css/editorial.css');
const inlineStyles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(match => match[1]).join('\n');
const sources = `${css}\n${inlineStyles}`;
const errors = [];

// Themes expose hue-only private primitives. Tonal recipes are shared.
const huePrimitives = ['--_green-h', '--_red-h', '--_blue-h', '--_yellow-h', '--_gray-h'];
for (const token of huePrimitives) {
  if (!new RegExp(`${token}\\s*:`).test(css)) errors.push(`Missing hue primitive ${token}`);
}
if (!/--_green-h\s*:\s*88\s*;/.test(css) ||
    !/--action\s*:\s*hsl\(var\(--_green-h\),\s*86%,\s*35%\)/.test(css) ||
    !/--accent\s*:\s*hsl\(var\(--_red-h\),\s*80%,\s*53%\)/.test(css)) {
  errors.push('Greens-n-Roses must derive its semantic roles from hue-only palette primitives');
}
if (!/data-color-theme="arboreal"/.test(css) ||
    !/--_green-h\s*:\s*30\s*;/.test(css) ||
    !/--_red-h\s*:\s*125\s*;/.test(css) ||
    !/--_blue-h\s*:\s*185\s*;/.test(css) ||
    !/--_yellow-h\s*:\s*45\s*;/.test(css) ||
    !/--_gray-h\s*:\s*100\s*;/.test(css)) {
  errors.push('The Arboreal palette must use its bark, forest, teal, ochre and moss hue configuration');
}
if (!/data-color-theme="meadow"/.test(css) ||
    !/--aura:\s*hsl\(215,\s*45%,\s*98%\)/.test(css) ||
    !/--action:\s*hsl\(218,\s*55%,\s*49%\)/.test(css) ||
    !/--treeMaleOutline:\s*hsl\(150,\s*43%,\s*63%\)/.test(css) ||
    !/--treeFemaleOutline:\s*hsl\(356,\s*72%,\s*75%\)/.test(css) ||
    !/--treeFamilyOutline:\s*hsl\(44,\s*82%,\s*69%\)/.test(css) ||
    !/--success:\s*hsl\(150,\s*43%,\s*48%\)/.test(css)) {
  errors.push('Meadow must use bright neutral surfaces, mint/coral/yellow tree categories and green success feedback');
if (!css.includes(':root[data-color-theme="meadow"] #ogf-tree-svg .node.ogf-selected rect') ||
    !css.includes('filter:none;') ||
    css.includes('--treeSelection') ||
    !css.includes('--treeMaleOutline: hsl(150, 43%, 63%);')) {
  errors.push('Meadow male nodes must use mint green and selection must not add a separate halo');
}
}
if (/--_[\w-]+-[sl]\s*:/.test(css)) {
  errors.push('Palette customization must expose hue values only, not per-colour saturation/lightness controls');
}
if (!editorialCss.includes('--action:hsl(88,86%,35%)') || !editorialCss.includes('--accent:hsl(348,80%,53%)')) {
  errors.push('The Learn site and Journal must share the Greens-n-Roses Action and rose Accent colours');
}
if (!learnBuilder.includes('/css/editorial.css')) {
  errors.push('The Learn site must load the shared editorial stylesheet');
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
  '--treeMaleOutline': 'hsl(var(--_blue-h), 100%, 80%)',
  '--treeMaleMark': 'hsl(var(--_blue-h), 100%, 80%)',
  '--treeFemaleOutline': 'hsl(var(--_red-h), 100%, 83%)',
  '--treeFemaleMark': 'hsl(var(--_red-h), 100%, 83%)',
  '--treeFamilyOutline': 'hsl(var(--_yellow-h), 100%, 49%)'
};
for (const [token, expected] of Object.entries(expectedTreeColours)) {
  const match = css.match(new RegExp(`${token}\\s*:\\s*([^;]+);`));
  if (!match || match[1].trim() !== expected) errors.push(`${token} must derive from its hue primitive using ${expected}`);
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

const themeRuntime = read('js/ogf-theme.js');
if (!css.includes(':root[data-color-mode="dark"]') || css.includes('data-system-color-scheme')) {
  errors.push('Dark styling must use the single browser-resolved dark mode selector');
}
if (!themeRuntime.includes("matchMedia?.('(prefers-color-scheme: dark)')") || !themeRuntime.includes('systemScheme?.addEventListener') || !themeRuntime.includes("root.dataset.colorMode = dark ? 'dark' : 'light'")) {
  errors.push('Light/dark appearance must follow live browser colour-scheme preferences automatically');
}
if (!themeRuntime.includes("return THEMES.has(theme) ? theme : 'greens-n-roses'") || !themeRuntime.includes("return 'greens-n-roses'")) {
  errors.push('Greens-n-Roses must be the default palette when no valid saved selection exists');
}
if (!themeRuntime.includes("'meadow'") || !html.includes('<option value="meadow">Meadow</option>')) {
  errors.push('Meadow must be selectable and recognized by the theme runtime');
}

if (!html.includes('id="ogf-color-theme"') || html.includes('id="ogf-color-mode"') || !themeRuntime.includes('ogf.viewer.appearance.v1')) {
  errors.push('A persistent palette selector must remain, without a separate appearance selector');
}
if (!css.includes('@media (max-width:760px)') || !css.includes(':root[data-color-mode="dark"] #ogf-tree-svg .node rect')) {
  errors.push('Mobile dark-mode Tree View override must preserve white nodes against the dark canvas');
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

if (/#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i.test(editorialCss)) {
  errors.push('Hardcoded hex colour remains in the shared editorial stylesheet');
}


if (errors.length) {
  console.error('Action–Accent–Aura theme checks failed:\n- ' + errors.join('\n- '));
  process.exitCode = 1;
} else {
  console.log('Action–Accent–Aura theme checks passed.');
}

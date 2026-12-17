const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const index = JSON.parse(fs.readFileSync(path.join(root, 'defaults/languages.json'), 'utf8'));
const codes = index.languages.map(item => item.code);
if (new Set(codes).size !== codes.length) throw new Error('Duplicate language code in defaults/languages.json');
for (const code of codes) {
  for (const kind of ['meta', 'dictionary']) {
    const file = path.join(root, 'defaults', `${kind}.${code}.yaml`);
    if (!fs.existsSync(file)) throw new Error(`Missing language default: defaults/${kind}.${code}.yaml`);
  }
  const file = path.join(root, 'languages', `${code}.json`);
  if (!fs.existsSync(file)) throw new Error(`Missing Viewer language file: languages/${code}.json`);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (data.language !== code || !data.name || !data.translations || typeof data.translations !== 'object') {
    throw new Error(`Invalid Viewer language file: languages/${code}.json`);
  }
  if (!data.translations['Viewer language']) throw new Error(`Missing Viewer language label in ${file}`);
  for (const key of ['Direct ancestors', 'Direct descendants']) {
    if (typeof data.translations[key] !== 'string' || !data.translations[key].trim()) throw new Error(`Missing generation-direction translation '${key}' in ${file}`);
  }
  if (Object.keys(data.translations).some(key => /^\\d+(st|nd|rd|th)-great-grand(?:parents|children)$/.test(key) || key === 'Great-grandparents' || key === 'Great-grandchildren')) {
    throw new Error(`Obsolete great-grand generation labels remain in ${file}`);
  }
  if (!data.dictionaryLabels || !data.dictionaryLabels.name || !data.dictionaryLabels.birth_date) throw new Error(`Missing localized dictionary labels in ${file}`);
  if (!data.dictionaryDescriptions || !data.dictionaryDescriptions.name || !data.dictionaryDescriptions.birth_date) throw new Error(`Missing localized dictionary descriptions in ${file}`);
  if (code !== 'en') {
    for (const key of ['Edit Field Dictionary', 'Key', 'Label', 'Description', 'Choices (code=label)', 'Group', 'Group name', 'Order', 'Edit Metadata (@meta@)', 'Value', 'Object', 'List', 'Add metadata field', 'Save Metadata']) {
      if (typeof data.translations[key] !== 'string') throw new Error(`Missing dictionary/metadata editor translation '${key}' in ${file}`);
    }
  }
  for (const key of ['Editing', 'Fields available here come from', '. Add custom keys in Edit Dictionary first.', 'Select a dictionary field…', 'One value per line', 'Value or @id@']) {
    if (typeof data.translations[key] !== 'string') throw new Error(`Missing editor translation '${key}' in ${file}`);
  }
}
const polish = JSON.parse(fs.readFileSync(path.join(root, 'languages/pl.json'), 'utf8'));
for (const key of ['Edit Field Dictionary', 'Define available fields here first. Use dotted keys such as', 'Key', 'Label', 'Description', 'Choices (code=label)', 'Add Dictionary Entry', 'Save Dictionary']) {
  if (typeof polish.translations[key] !== 'string') throw new Error(`Missing Polish dictionary editor translation '${key}'`);
}
if (polish.dictionaryLabels.given_name !== 'Imię') throw new Error('Polish dictionary labels are missing');
const viewerScript = fs.readFileSync(path.join(root, 'js/ogf-i18n.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
if (!html.includes('id="viewer-language-switcher"') || !html.includes('id="viewer-language-menu"') || !html.includes('id="viewer-language-menu-btn"')) throw new Error('Dropdown Viewer language switcher is missing');
if (!viewerScript.includes('viewer-language-flag') || !viewerScript.includes('aria-pressed') || !viewerScript.includes('dictionaryLabel(key, fallback)') || !viewerScript.includes('dictionaryDescription(key, fallback)')) throw new Error('Accessible language controls or dictionary label/description mapping are missing');
if (!viewerScript.includes('const originalText = new WeakMap()')) throw new Error('Original interface text is not retained for language switching');
if (!viewerScript.includes('async function setProjectLanguage(value)') || !viewerScript.includes('setProjectLanguage,')) throw new Error('Project metadata language switching API is missing');
const appScript = fs.readFileSync(path.join(root, 'js/open-genealogy-format.js'), 'utf8');
if (!appScript.includes('setupToolbarMenu("viewer-language-menu-btn", "viewer-language-menu", "viewer-language-menu-wrap")')) throw new Error('Viewer language dropdown is not wired to the toolbar menu handler');
if (!appScript.includes('async function applyProjectViewerLanguage()')) throw new Error('Project metadata language application helper is missing');
if (!appScript.includes('await applyProjectViewerLanguage();')) throw new Error('YAML project/sample opening does not apply the metadata language');
if (!viewerScript.includes('ogf:language-changed')) throw new Error('Viewer language changes do not notify dynamic application labels');
if (!appScript.includes('function refreshRecordTypeTabLabels()') || !appScript.includes('document.addEventListener("ogf:language-changed", refreshRecordTypeTabLabels)')) throw new Error('Record-type tabs are not refreshed after Viewer language changes');
if (!styles.includes('.viewer-language-switcher')) throw new Error('Viewer language switcher styles are missing');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'VERSION.json'), 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(manifest.projectVersion)) throw new Error('Project version must use semantic versioning');
if (manifest.formatVersion !== 1 || manifest.metadataContractVersion !== 3) throw new Error('Data contract versions unexpectedly changed');
console.log(`Language files OK (${codes.join(', ')}); project ${manifest.projectVersion}; data contracts unchanged.`);

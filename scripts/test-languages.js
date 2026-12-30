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
  for (const key of ['Discussions']) {
    if (typeof data.translations[key] !== 'string' || !data.translations[key].trim()) {
      throw new Error(`Missing translated Viewer help link '${key}' in ${file}`);
    }
  }
  if (code !== 'en') {
    for (const key of ['OGF Viewer Guide', 'Learn OGF online', 'Journal', 'Need help?', 'Back to Viewer Guide']) {
      if (typeof data.translations[key] !== 'string' || !data.translations[key].trim()) {
        throw new Error(`Missing localized Viewer help navigation '${key}' in ${file}`);
      }
    }
  }
  if (code !== 'en') {
    for (const key of [
      'Create & Edit Free',
      'Use this free online family tree maker to build genealogy records from scratch or edit existing data directly in your browser. Work with individuals, families, sources and human-readable YAML, or import existing GEDCOM files. No sign-up required.',
      'Visualize & Print Charts',
      'Visualize your family tree with interactive vertical and horizontal tree charts, person timelines and a source network graph. Generate print-ready PDF family tree books, scalable SVGs and large-format plotter charts (A4 to A0).',
      'Customize & Own Your Data',
      'Adapt field dictionaries, metadata and naming traditions to different languages and cultural conventions. Work with your own files and media folders, keeping your family data under your control.',
      'Learn Genealogy & Explore',
      'Get started with interactive online learning pages and the built-in Viewer Guide. Explore real-world genealogy research issues, historical edge cases and data modelling in the project Journal.',
      'Import GEDCOM',
      'The detailed technical guide is currently available in English.'
    ]) {
      if (typeof data.translations[key] !== 'string' || !data.translations[key].trim()) {
        throw new Error(`Missing welcome/guide localization '${key}' in ${file}`);
      }
    }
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

const guideLanguages = {
  pl: ['# Przewodnik OGF Viewer', '## Otwórz projekt lub wypróbuj przykład', '## Przeglądaj oś czasu osoby', '## Dokumentacja techniczna', '## Udostępnij osobę'],
  fr: ['# Guide de l’OGF Viewer', '## Ouvrir un projet ou essayer un exemple', '## Explorer la chronologie d’une personne', '## Documentation technique', '## Partager une personne'],
  es: ['# Guía de OGF Viewer', '## Abrir un proyecto o probar un ejemplo', '## Explorar la cronología de una persona', '## Documentación técnica', '## Compartir una persona'],
  it: ['# Guida di OGF Viewer', '## Aprire un progetto o provare un esempio', '## Esplorare la cronologia di una persona', '## Documentazione tecnica', '## Condividere una persona'],
  de: ['# OGF-Viewer-Handbuch', '## Ein Projekt öffnen oder ein Beispiel ausprobieren', '## Die Zeitleiste einer Person erkunden', '## Technische Dokumentation', '## Eine Person teilen'],
  nl: ['# OGF Viewer-handleiding', '## Een project openen of een voorbeeld proberen', '## De tijdlijn van een persoon verkennen', '## Technische documentatie', '## Een persoon delen'],
  no: ['# OGF Viewer-veiledning', '## Åpne et prosjekt eller prøve et eksempel', '## Utforske en persons tidslinje', '## Teknisk dokumentasjon', '## Dele en person'],
  da: ['# OGF Viewer-vejledning', '## Åbn et projekt eller prøv et eksempel', '## Udforsk en persons tidslinje', '## Teknisk dokumentation', '## Del en person'],
  sv: ['# OGF Viewer-guide', '## Öppna ett projekt eller prova ett exempel', '## Utforska en persons tidslinje', '## Teknisk dokumentation', '## Dela en person'],
  cs: ['# Průvodce OGF Viewerem', '## Otevřít projekt nebo vyzkoušet ukázku', '## Prozkoumat časovou osu osoby', '## Technická dokumentace', '## Sdílet osobu']
};
for (const [code, headings] of Object.entries(guideLanguages)) {
  const guidePath = path.join(root, `VIEWER-GUIDE.${code}.md`);
  if (!fs.existsSync(guidePath)) throw new Error(`Missing localized Viewer Guide: ${code}`);
  const guide = fs.readFileSync(guidePath, 'utf8');
  for (const heading of headings) {
    if (!guide.includes(heading)) throw new Error(`Viewer Guide ${code} is missing '${heading}'`);
  }
}

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const appSource = fs.readFileSync(path.join(__dirname, '../js/open-genealogy-format.js'), 'utf8');
const networkSource = fs.readFileSync(path.join(__dirname, '../js/ogf-network.js'), 'utf8');
const spec = fs.readFileSync(path.join(__dirname, '../specs/SPECIFICATION.md'), 'utf8');

const start = appSource.indexOf('function buildReferenceIndex(docs) {');
const end = appSource.indexOf('\nfunction getCachedReferenceIndex()', start);
assert.ok(start >= 0 && end > start, 'generic reference index builder is present');
const buildReferenceIndex = vm.runInNewContext(
  `${appSource.slice(start, end)}; buildReferenceIndex`,
);

const docs = [
  { id: 'source-1', type: 'Source', map: { title: 'Parish register' } },
  { id: 'person-1', type: 'Individual', map: {
    arbitrary_localized_key: '@source-1@',
    note: 'See @source-1@ and @missing@',
    events: [
      { custom_citation: '@source-1@', date: '1901' },
      { another_custom_key: 'Reference: @source-1@' }
    ]
  } },
  { id: '@source-legacy@', type: 'Source', map: { title: 'Imported source' } },
  { id: 'person-2', type: 'Individual', map: { legacy_ref: '@source-legacy@' } },
  { id: 'person-3', type: 'Individual', map: { ordinary_text: 'No reference here' } }
];
const index = buildReferenceIndex(docs);
assert.equal(index.docsById.get('source-1').type, 'Source', 'index resolves the target record by ID');
assert.equal(index.bySource.get('person-1').length, 4, 'indexes custom keys, mixed text and nested repeated values');
assert.equal(index.byTarget.get('source-1').length, 4, 'reverse index groups all occurrences by target');
assert.equal(index.bySource.get('person-1')[0].path, 'arbitrary_localized_key', 'preserves the source field path');
assert.equal(index.bySource.get('person-1')[2].path, 'events[1].custom_citation', 'preserves nested repeated occurrence paths');
assert.equal(index.bySource.get('person-2')[0].targetId, '@source-legacy@', 'resolves imported IDs that retain reference delimiters');
assert.equal(index.bySource.has('person-3'), false, 'does not create empty outgoing-reference entries');

assert.ok(appSource.includes('referenceIndexCache = null;') && appSource.includes('getReferenceIndex: getCachedReferenceIndex'), 'shared index is exposed and invalidated when the YAML document stream is rebuilt');
assert.ok(networkSource.includes('app.getReferenceIndex?.()') && !networkSource.includes('function collectSourceRefs'), 'Source Network consumes the shared index rather than scanning fields itself');
assert.ok(spec.includes('Only `id` and `type` are reserved structural keys.') && spec.includes('`id` is the record-identifier') && spec.includes('not a record type'), 'specification distinguishes the reserved id key from the extensible record type');

console.log('Generic reference index and reserved id/type regression checks passed.');

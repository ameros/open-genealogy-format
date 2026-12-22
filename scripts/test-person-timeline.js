#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');

const fs = require('node:fs');
const path = require('node:path');

// Responsive viewer regression: narrow screens must fit timeline height rather
// than shrinking the entire chronological width to fit a phone viewport.
const timelineSource = fs.readFileSync(require.resolve('../js/ogf-timeline.js'), 'utf8');
assert.match(timelineSource, /matchMedia\('\(max-width: 760px\)'\)/, 'timeline detects the mobile viewport');
assert.match(timelineSource, /isNarrowViewport \? heightScale : Math\.min\(widthScale, heightScale\)/, 'mobile fit is height-first while desktop fits both dimensions');
const { buildPersonTimeline, extractTimelineYear, extractTimelinePosition, resolvePathOccurrences } = require('../js/ogf-timeline.js');

const yearCases = [
  ['15 MAR 1870', 1870],
  ['ABT 1945', 1945],
  ['BEF 1910', 1910],
  ['AFT 1900', 1900],
  ['BET 1900 AND 1905', 1900],
  ['FROM 1900 TO 1905', 1900],
  ['CAL 1731/32', 1731],
  ['1900-02-03', 1900],
  ['1900..1905', 1900],
  ['1900~', 1900],
  ['1900?', 1900],
  ['unknown', null],
  ['', null]
];
for (const [input, expected] of yearCases) assert.equal(extractTimelineYear(input), expected, `timeline year for ${input}`);
assert.ok(extractTimelinePosition('15 MAR 1870') < extractTimelinePosition('28 MAR 1870'), 'GEDCOM day/month dates retain their within-year chronological order');
assert.ok(extractTimelinePosition('1900-02-03') < extractTimelinePosition('1900-12-25'), 'EDTF dates retain their within-year chronological order');
assert.ok(extractTimelinePosition('BET 1900 AND 1905') < extractTimelinePosition('BET 1905 AND 1910'), 'ranges are anchored to their first endpoint');

const residence = [
  { date: '1885', plac: 'London', addr: '12 High Street' },
  { date: '1905', plac: 'Manchester', addr: '8 Market Street' }
];
const occurrences = resolvePathOccurrences({ resi: residence }, 'resi.date');
assert.equal(occurrences.length, 2, 'dotted date paths expand repeated groups');
assert.equal(occurrences[0].context.addr, '12 High Street', 'first date retains its own occurrence context');
assert.equal(occurrences[1].context.addr, '8 Market Street', 'second date retains its own occurrence context');

const dictionary = {
  name: 'Name', birt_date: 'Birth date', birt_plac: 'Birth place', deat_date: 'Death date', deat_plac: 'Death place',
  bapt: 'Baptism', 'bapt.date': 'Date', 'bapt.plac': 'Place', 'bapt.officiant': 'Officiant',
  resi: 'Residence', 'resi.date': 'Date', 'resi.plac': 'Place', 'resi.addr': 'Address',
  even: 'Recorded event', 'even.type': 'Event type', 'even.date': 'Date', 'even.plac': 'Place', 'even.note': 'Notes',
  husb: 'Husband', wife: 'Wife', chil: 'Child', marr_date: 'Marriage date', marr_plac: 'Marriage place', div_date: 'Divorce date'
};
const person = {
  id: '@I-T1@', type: 'Individual', map: {
    name: 'Alex Example', birt_date: '15 MAR 1870', birt_plac: 'London',
    bapt: { date: '28 MAR 1870', plac: "St Mary's, London", officiant: 'Reverend Thomas Green' },
    resi: residence,
    even: [
      { type: 'Employment', date: '1892', plac: 'London', note: 'Began an apprenticeship' },
      { type: 'Community role', date: '1920', plac: 'Manchester', note: 'Joined the local association' }
    ],
    deat_date: 'ABT 1945', deat_plac: 'Manchester'
  }
};
const docs = [
  person,
  { id: '@I-T2@', type: 'Individual', map: { name: 'Mary Example', birt_date: '4 JUN 1875', birt_plac: 'York', deat_date: '1930' } },
  { id: '@I-T3@', type: 'Individual', map: { name: 'Alice Example', birt_date: '12 SEP 1900', birt_plac: 'Manchester', deat_date: '1940' } },
  { id: '@I-T4@', type: 'Individual', map: { name: 'Thomas Example', birt_date: '3 FEB 1915', birt_plac: 'Manchester', deat_date: '1990' } },
  { id: '@I-T5@', type: 'Individual', map: { name: 'Eleanor Example', birt_date: '18 APR 1880', birt_plac: 'Leeds', deat_date: '1960' } },
  { id: '@F-T1@', type: 'Family', map: { husb: '@I-T1@', wife: '@I-T2@', chil: ['@I-T3@'], marr_date: '22 OCT 1898', marr_plac: 'Manchester', div_date: 'BEF 1910' } },
  { id: '@F-T2@', type: 'Family', map: { husb: '@I-T1@', wife: '@I-T5@', chil: ['@I-T4@'], marr_date: '14 MAY 1912', marr_plac: 'Leeds' } }
];
const meta = {
  tree: {
    individual_type: 'Individual', family_type: 'Family',
    individual: {
      birth: { date: 'birt_date', place: 'birt_plac', event_label: 'Birth' },
      death: { date: 'deat_date', place: 'deat_plac', event_label: 'Death' },
      additional_dates: [
        { date: 'bapt.date', event_label: 'Baptism' },
        { date: 'resi.date', event_label: 'Residence' },
        { date: 'even.date', event_field: 'even.type' }
      ],
      children_birth_event_label: 'Child born',
      spouse_death_event_label: 'Death of spouse',
      children_death_event_label: 'Death of child',
      parents_death_event_label: 'Death of parent'
    },
    family: {
      partners: ['husb', 'wife'], children: ['chil'],
      marriage: { date: 'marr_date', place: 'marr_plac', event_label: 'Marriage' },
      divorce: { date: 'div_date', event_label: 'Divorce' }
    }
  }
};
// Undated life anchors are visible without fabricating a date or year.
const lifeAnchorMeta = {
  tree: {
    individual_type: 'Individual',
    individual: {
      birth: { date: 'birth_date', event_label: 'Urodzenie' },
      death: { date: 'death_date', event_label: 'Śmierć', deceased_field: 'smierc' }
    }
  }
};
const undatedLife = buildPersonTimeline({
  docs: [{ id: '@L1@', type: 'Individual', map: { name: 'Stanisław Example', smierc: null } }],
  meta: lifeAnchorMeta, dictionary: {}, personId: '@L1@'
});
assert.deepEqual(undatedLife.events.map(event => event.label), ['Urodzenie', 'Śmierć'], 'undated birth and explicit death markers create both anchors');
assert.ok(undatedLife.events.every(event => event.showDate === false && event.date === ''), 'undated life anchors contain no placeholder date');
const livingLife = buildPersonTimeline({
  docs: [{ id: '@L2@', type: 'Individual', map: { name: 'Living Example', smierc: false } }],
  meta: lifeAnchorMeta, dictionary: {}, personId: '@L2@'
});
assert.deepEqual(livingLife.events.map(event => event.label), ['Urodzenie'], 'false is not treated as a deceased marker');
const localizedDeathMeta = {
  tree: {
    individual_type: 'Individual',
    individual: {
      birth: { date: 'birth_date', event_label: 'Urodzenie' },
      death: { date: 'death_date', event_label: 'Śmierć', deceased_field: 'smierc', deceased_value: 'tak' }
    }
  }
};
const localizedDeceased = buildPersonTimeline({
  docs: [{ id: '@L4@', type: 'Individual', map: { name: 'Deceased Example', smierc: 'tak' } }],
  meta: localizedDeathMeta, dictionary: {}, personId: '@L4@'
});
assert.deepEqual(localizedDeceased.events.map(event => event.label), ['Urodzenie', 'Śmierć'], 'configured localized marker value creates a death anchor');
const localizedNotDeceased = buildPersonTimeline({
  docs: [{ id: '@L5@', type: 'Individual', map: { name: 'Living Example', smierc: 'nie' } }],
  meta: localizedDeathMeta, dictionary: {}, personId: '@L5@'
});
assert.deepEqual(localizedNotDeceased.events.map(event => event.label), ['Urodzenie'], 'non-matching localized marker value does not create a death anchor');
const explicitDeath = buildPersonTimeline({
  docs: [{ id: '@L3@', type: 'Individual', map: { name: 'Death group', death_date: null } }],
  meta: lifeAnchorMeta, dictionary: {}, personId: '@L3@'
});
assert.deepEqual(explicitDeath.events.map(event => event.label), ['Urodzenie', 'Śmierć'], 'an explicit but undated death field creates a death anchor');

const appSource = fs.readFileSync(path.join(__dirname, '../js/open-genealogy-format.js'), 'utf8');
assert.match(appSource, /reviewUnknownLifeStatuses\(\);/, 'file imports invoke the living-status review');
assert.match(appSource, /valueInput\.readOnly = configuredValue !== ""/, 'review reuses the configured deceased value as read-only metadata when available');
assert.match(appSource, /const cutoffYear = new Date\(\)\.getFullYear\(\) - 110/, '110-year threshold only filters review candidates');
assert.match(appSource, /entries\.push\(\{ key: "deat", value: "Y", group \}\)/, "GEDCOM DEAT creates the original deat: Y marker");

const before = JSON.stringify(docs);
const result = buildPersonTimeline({ docs, meta, dictionary, personId: '@I-T1@' });
assert.equal(JSON.stringify(docs), before, 'building a timeline must not mutate stored records');
assert.equal(result.person.id, '@I-T1@');
assert.equal(result.undated, 0);
assert.equal(result.relatedFamilyCount, 2);
assert.equal(result.events.length, 14, 'includes own events, two marriages, divorce, child births, in-lifetime spouse death and only child deaths within the parent lifetime');
assert.deepEqual(result.events.map(event => event.position), [...result.events.map(event => event.position)].sort((a, b) => a - b), 'events are chronologically ordered by recognizable date precision');
assert.equal(result.events.filter(event => event.label === 'Residence').length, 2, 'each repeated residence remains a separate event');
assert.equal(result.events.filter(event => event.label === 'Marriage').length, 2, 'both marriages are included');
assert.equal(result.events.filter(event => event.label === 'Child born').length, 2, 'births of linked children are included');
assert.equal(result.events.filter(event => event.label === 'Death of spouse').length, 1, 'only spouse deaths within the selected person lifetime are included');
assert.equal(result.events.filter(event => event.label === 'Death of child').length, 1, 'only a linked child death within the parent lifetime is included');
assert.equal(result.events.find(event => event.label === 'Death of spouse' && event.year === 1930).relatedRecords[0].id, '@I-T2@', 'in-lifetime spouse death links to the spouse Individual');
assert.ok(!result.events.some(event => event.label === 'Death of spouse' && event.year === 1960), 'spouse death after the selected person death is excluded');
assert.equal(result.events.find(event => event.label === 'Death of child' && event.year === 1940).relatedRecords[0].id, '@I-T3@', 'in-lifetime child death links to the child Individual');
assert.ok(!result.events.some(event => event.label === 'Death of child' && event.year === 1990), 'child death after the selected parent death is excluded');
assert.ok(!result.events.some(event => event.sourceRecordId === '@I-T2@' && event.year === 1875), 'spouse birth is not included in the selected person timeline');
const residenceEvent = result.events.find(event => event.label === 'Residence' && event.year === 1885);
assert.deepEqual(residenceEvent.details.map(item => item.value), ['London', '12 High Street'], 'details belong to the same residence occurrence as its date');
const baptism = result.events.find(event => event.label === 'Baptism');
assert.deepEqual(baptism.details.map(item => item.label), ['Place', 'Officiant'], 'nested group details use dictionary labels');
const recordedEvent = result.events.find(event => event.label === 'Employment' && event.year === 1892);
assert.deepEqual(recordedEvent.details.map(item => item.label), ['Place', 'Notes'], 'event_field supplies the event label without duplicating it among group details');
assert.equal(result.events.find(event => event.year === 1892).label, 'Employment', 'event_field supplies a dynamic label from the same repeated occurrence');
assert.equal(result.events.find(event => event.year === 1920).label, 'Community role', 'each repeated occurrence receives its own dynamic event label');
const childBirth = result.events.find(event => event.label === 'Child born');
assert.equal(childBirth.relatedRecords[0].id, '@I-T3@', 'child birth event links back to the child Individual');
const marriage = result.events.find(event => event.label === 'Marriage');
assert.ok(marriage.relatedRecords.some(item => item.id === '@I-T2@'), 'marriage event links to the other spouse');
assert.ok(marriage.details.some(item => item.key === 'spouse' && item.value === 'Mary Example'), 'marriage card identifies the spouse by name');
assert.ok(!marriage.details.some(item => item.key === 'family'), 'marriage card does not expose the internal Family record ID');

const unknownDateDocs = [{ id: '@I-X@', type: 'Individual', map: { name: 'Unknown date', birt_date: 'sometime in the past' } }];
const unknownDateResult = buildPersonTimeline({
  docs: unknownDateDocs,
  meta: { tree: { individual_type: 'Individual', individual: { birth: { date: 'birt_date', event_label: 'Birth' } } } },
  dictionary: {}, personId: '@I-X@'
});
assert.deepEqual(unknownDateResult.events.map(event => event.label), ['Birth'], 'an undated birth anchor is shown without assigning a date to the source value');
assert.equal(unknownDateResult.events[0].showDate, false, 'undated birth anchors do not display a placeholder date');
assert.equal(unknownDateResult.undated, 1, 'unplaceable date values are reported');


// An undated death marker is a terminal life-span anchor, after related
// children events collected later in the build (not immediately after Birth).
const anchorMeta = {
  tree: {
    individual_type: 'Individual', family_type: 'Family',
    individual: {
      birth: { date: 'urodzenie_data', event_label: 'Narodziny' },
      death: { date: 'smierc_data', event_label: 'Śmierć', deceased_field: 'smierc', deceased_value: 'tak' },
      children_birth_event_label: 'Narodziny dziecka'
    },
    family: { partners: ['rodzic_id'], children: ['dziecko_id'] }
  }
};
const anchorResult = buildPersonTimeline({
  docs: [
    { id: '@I32@', type: 'Individual', map: { imie_nazwisko: 'Katarzyna Amerek', urodzenie_data: '1845~', smierc: 'tak' } },
    { id: '@I33@', type: 'Individual', map: { imie_nazwisko: 'Child', urodzenie_data: '1870' } },
    { id: '@F32@', type: 'Family', map: { rodzic_id: '@I32@', dziecko_id: '@I33@' } }
  ], meta: anchorMeta, dictionary: {}, personId: '@I32@'
});
const anchorBirth = anchorResult.events.find(event => event.label === 'Narodziny');
const anchorChildBirth = anchorResult.events.find(event => event.label === 'Narodziny dziecka');
const anchorDeath = anchorResult.events.find(event => event.anchorType === 'death');
assert.ok(anchorBirth.position < anchorChildBirth.position, 'undated Birth anchor precedes dated child events');
assert.ok(anchorDeath.position > anchorChildBirth.position, 'undated Death anchor follows dated child events');
assert.deepEqual(anchorResult.events.map(event => event.label), ['Narodziny', 'Narodziny dziecka', 'Śmierć'], 'life-span anchors bracket related dated events');

const datePhrasing = require('../js/date-phrasing.js');
assert.equal(datePhrasing.explainDate('1845~', { date_approx: 'Około {date}' }), 'Około 1845', 'timeline date phrases can reuse the card date templates');
assert.equal(datePhrasing.explainDate('BEF 1845', { date_before: 'Przed {date}' }), 'Przed 1845', 'timeline supports localized GEDCOM date phrases');

const unlabeledResult = buildPersonTimeline({
  docs: [{ id: '@I-UL@', type: 'Individual', map: { name: 'Unlabeled event', resi: [{ date: '1912', plac: 'Bristol', addr: '7 King Street' }] } }],
  meta: { tree: { individual_type: 'Individual', individual: { additional_dates: [{ date: 'resi.date' }] } } },
  dictionary: { 'resi.plac': 'Place', 'resi.addr': 'Address' }, personId: '@I-UL@'
});
const unlabeledEvent = unlabeledResult.events.find(event => event.date === '1912');
assert.ok(unlabeledEvent, 'unlabeled dated groups remain available for their group details');
assert.equal(unlabeledEvent.label, '', 'an absent event label is not replaced with a generic label');
assert.equal(unlabeledEvent.showDate, true, 'date remains visible when its event label is absent');
assert.equal(unlabeledEvent.showLabel, false, 'an absent event label does not produce a title');
assert.deepEqual(unlabeledEvent.details.map(item => item.value), ['Bristol', '7 King Street'], 'unlabeled timeline entries retain their group fields');

// A child's timeline includes parent deaths only when they fall within the child's lifetime.
const parentTimelineDocs = [
  { id: '@P1@', type: 'Individual', map: { name: 'Parent One', birt_date: '1880', deat_date: '1910' } },
  { id: '@P2@', type: 'Individual', map: { name: 'Parent Two', birt_date: '1885', deat_date: '1940' } },
  { id: '@P3@', type: 'Individual', map: { name: 'Parent Three', birt_date: '1870', deat_date: '1890' } },
  { id: '@CHILD@', type: 'Individual', map: { name: 'Child', birt_date: '1900', deat_date: '1930' } },
  { id: '@PF1@', type: 'Family', map: { husb: '@P1@', wife: '@P2@', chil: '@CHILD@' } },
  { id: '@PF2@', type: 'Family', map: { husb: '@P3@', chil: '@CHILD@' } }
];
const parentTimelineResult = buildPersonTimeline({ docs: parentTimelineDocs, meta, dictionary, personId: '@CHILD@' });
assert.deepEqual(parentTimelineResult.events.filter(event => event.kind === 'parent').map(event => event.sourceRecordId), ['@P1@'], "only a parent's death during the child's lifetime is included");
assert.equal(parentTimelineResult.events.find(event => event.kind === 'parent').label, 'Death of parent', 'parent death receives the configured parent label');
assert.equal(parentTimelineResult.events.find(event => event.kind === 'parent').relatedRecords[0].id, '@P1@', 'parent death links to the parent Individual');

// The renderer must follow custom relationship field mappings rather than
// assuming GEDCOM HUSB/WIFE/CHIL field names.
const customMeta = {
  tree: {
    individual_type: 'Individual', family_type: 'Family',
    individual: { birth: { date: 'birth_date', event_label: 'Born' }, children_birth_event_label: 'Child arrived' },
    family: { partners: ['husband_id', 'wife_id'], children: ['child_id'], marriage: { date: 'marriage_date', event_label: 'Wedding' } }
  }
};
const customDocs = [
  { id: '@C1@', type: 'Individual', map: { full_name: 'Morgan One', birth_date: '1880' } },
  { id: '@C2@', type: 'Individual', map: { full_name: 'Morgan Two' } },
  { id: '@C3@', type: 'Individual', map: { full_name: 'Morgan Child', birth_date: '1905' } },
  { id: '@CF1@', type: 'Family', map: { husband_id: '@C1@', wife_id: '@C2@', child_id: '@C3@', marriage_date: '1900' } }
];
const customResult = buildPersonTimeline({ docs: customDocs, meta: customMeta, dictionary: {}, personId: '@C1@' });
assert.deepEqual(customResult.events.map(event => event.label).sort(), ['Born', 'Child arrived', 'Wedding'], 'custom partner and child field mappings are followed');
const danglingResult = buildPersonTimeline({
  docs: [customDocs[0], { id: '@CF2@', type: 'Family', map: { husband_id: '@C1@', wife_id: '@MISSING@', marriage_date: '1901' } }],
  meta: customMeta, dictionary: {}, personId: '@C1@'
});
assert.equal(danglingResult.events.find(event => event.label === 'Wedding').relatedRecords.length, 0, 'unresolved spouse references are not guessed or dereferenced');

const sample = fs.readFileSync(path.join(__dirname, '../samples/sample-en-person-timeline.ogf.yaml'), 'utf8');
for (const token of ['additional_dates:', 'date: bapt.date', 'date: resi.date', 'children_birth_event_label:', 'spouse_death_event_label:', 'children_death_event_label:', 'parents_death_event_label:', 'marr_date:', 'div_date:']) {
  assert.ok(sample.includes(token), `person timeline sample includes ${token}`);
}

const repeatedSample = fs.readFileSync(path.join(__dirname, '../samples/sample-en-repeated-events.ogf.yaml'), 'utf8');
for (const token of ['date: resi.date', 'event_label: Residence', 'date: even.date', 'event_field: even.type']) {
  assert.ok(repeatedSample.includes(token), `repeated-events sample configures timeline token ${token}`);
}
const polishSample = fs.readFileSync(path.join(__dirname, '../samples/sample-pl.ogf.yaml'), 'utf8');
for (const token of ['language: pl', 'date: urodzenie_data', 'event_label: Urodzenie', 'date: slub_data', 'event_label: Ślub', 'maz_id', 'zona_id', 'dziecko_id', 'children_birth_event_label: Narodziny dziecka', 'death:', 'date: zgon_data', 'spouse_death_event_label: Śmierć współmałżonka', 'children_death_event_label: Śmierć dziecka']) {
  assert.ok(polishSample.includes(token), `Polish sample configures timeline token ${token}`);
}

console.log(`Person Timeline regression tests passed (${yearCases.length} date cases; repeated groups, marriages, child deaths constrained to parent lifetime, spouse deaths, labels, links and data preservation).`);

// Timeline card details wrap onto additional SVG lines instead of being cut off.
const timelineRenderer = fs.readFileSync(path.join(__dirname, '../js/ogf-timeline.js'), 'utf8');
assert.ok(timelineRenderer.includes('const wrapDetail = value =>'), 'timeline renderer wraps long detail values');
assert.ok(timelineRenderer.includes('formatTimelineDate(event.date, meta)'), 'timeline cards and detail panel use shared date phrase formatting');
assert.ok(timelineRenderer.includes('timelineLastPosition + 1'), 'undated death anchors are recalculated after related events are collected');
assert.ok(timelineRenderer.includes("event.detailLines.forEach((line, lineIndex) =>"), 'wrapped detail lines are all rendered');
assert.ok(timelineRenderer.includes(".attr('height', event.cardHeight)"), 'timeline cards grow to fit wrapped detail lines');

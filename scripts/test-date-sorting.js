const assert = require('node:assert/strict');
const { toSortValue } = require('../js/date-sort.js');

const value = date => toSortValue(date);
const before = (a, b) => assert.ok(value(a) < value(b), `${a} should sort before ${b}`);
const after = (a, b) => assert.ok(value(a) > value(b), `${a} should sort after ${b}`);

before('3 STY 1952', '25 NOV 1976');
before('25 NOV 1976', 'ABT 1980');
before('BEF 1900', '1900');
after('AFT 1900', '1900');
before('BET 1840 AND 1850', '25 NOV 1976');
before('FROM 1840 TO 1850', '25 NOV 1976');
before('1840/1850', '25 NOV 1976');
before('1976', '1976-11');
before('1976-11', '1976-11-25');
assert.equal(value('25 lis 1976'), value('25 NOV 1976'));
before('17 paź 2011', '28 lut 2015');
assert.equal(value('17 paź 2011'), value('17 PAZ 2011'));
assert.equal(value('ABT 1850'), value('1850'));
assert.equal(value('not a date'), null);
assert.equal(value(''), null);
assert.equal(value(null), null);
assert.equal(value({ value: '25 NOV 1976' }), value('25 NOV 1976'));
assert.equal(value(['not a date', '25 NOV 1976']), value('25 NOV 1976'));
console.log('Date sorting tests passed (GEDCOM, EDTF, ranges, qualifiers, missing values).');

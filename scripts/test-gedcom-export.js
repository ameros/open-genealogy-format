"use strict";
const assert=require("node:assert/strict");
const {buildGedcom}=require("../js/ogf-gedcom-export.js");
const docs=[
{id:"@I1@",type:"Individual",map:{name:"John /Doe/",sex:"M",birt_date:"ABT 1900",custom_fact:"kept as note",resi:[{date:"1901",plac:"London"},{date:"1910",plac:"Paris"}]}},
{id:"@F1@",type:"Family",map:{husb:"@I1@",wife:"@I2@",marr_date:"1900"}},
{id:"@I2@",type:"Individual",map:{name:"Jane /Smith/"}}
];
const result=buildGedcom(docs);
assert.match(result.text,/2 VERS 5\.5\.1/);
assert.match(result.text,/0 @I1@ INDI/);
assert.match(result.text,/1 NAME John \/Doe\//);
assert.match(result.text,/1 BIRT\n2 DATE ABT 1900/);
assert.match(result.text,/1 NOTE \[OGF:custom_fact\] kept as note/);
assert.match(result.text,/1 RESI\n2 DATE 1901\n2 PLAC London\n1 RESI\n2 DATE 1910\n2 PLAC Paris/);
assert.match(result.text,/1 HUSB @I1@/);
assert.match(result.text,/0 TRLR/);
assert.throws(()=>buildGedcom([{id:"I1",type:"Individual",map:{}}]),/@xref@ identifier/);
assert.match(buildGedcom([{id:"@I3@",type:"Individual",map:{new_fact:"value"}}],{"Individual:new_fact":"EVEN.TYPE"}).text,/1 EVEN\n2 TYPE value/);
assert.doesNotMatch(buildGedcom([{id:"@I4@",type:"Individual",map:{private_note:"x"}}],{"Individual:private_note":"-"}).text,/private_note/);
console.log("GEDCOM export regressions passed.");

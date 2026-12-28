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

const importedDictionary={
 id:"@dictionary@",type:"Dictionary",entries:[
  {key:"marr_husb_age",value:{label:"Marr Husb Age",record_types:["Family"]},group:1},
  {key:"marr_plac_map_lati",value:{label:"Marr Plac Map Lati",record_types:["Family"]},group:1},
  {key:"marr_sour",value:{label:"Marr Sour",record_types:["Family"]},group:1},
  {key:"obje_file_form_medi",value:{label:"Obje File Form Medi",record_types:["Family"]},group:2},
  {key:"_marnm",value:{label:"Marnm",record_types:["Individual"]},group:3}
 ]
};
const importedDocs=[importedDictionary,
 {id:"@F9@",type:"Family",map:{marr_husb_age:"42",marr_plac_map_lati:"52.1",marr_sour:"@S1@",obje_file_form_medi:"jpeg"}},
 {id:"@I9@",type:"Individual",map:{_marnm:"Smith"}}
];
const importedResult=buildGedcom(importedDocs, {
 "Family:marr_husb_age":"NOTE",
 "Family:marr_plac_map_lati":"NOTE"
});
assert.match(importedResult.text,/1 MARR\n2 HUSB\n3 AGE 42/);
assert.match(importedResult.text,/1 MARR\n2 PLAC\n3 MAP\n4 LATI 52\\.1/);
assert.match(importedResult.text,/1 MARR\n2 SOUR @S1@/);
assert.match(importedResult.text,/1 OBJE\n2 FILE\n3 FORM\n4 MEDI jpeg/);
assert.match(importedResult.text,/1 _MARNM Smith/);
assert.deepEqual(importedResult.unresolved,[]);


const hierarchyResult=buildGedcom([{id:"@I10@",type:"Individual",map:{
 name:"Michał Amerek","name_givn":"Michał Łukasz","name_surn":"Amerek",
 sex:"M",birt_date:"25 NOV 1976",birt_plac:"Kielce",
 education:"Akademia Górniczo Hutnicza",occu:"programista"
}}]);
assert.match(hierarchyResult.text,/1 NAME Michał Amerek\n2 GIVN Michał Łukasz\n2 SURN Amerek/);
assert.match(hierarchyResult.text,/1 BIRT\n2 DATE 25 NOV 1976\n2 PLAC Kielce/);
assert.equal((hierarchyResult.text.match(/^1 BIRT$/gm)||[]).length,1);
assert.equal((hierarchyResult.text.match(/^1 NAME(?: |$)/gm)||[]).length,1);

console.log("GEDCOM export regressions passed.");

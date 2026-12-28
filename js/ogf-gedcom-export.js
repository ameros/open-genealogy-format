(function(root) {
"use strict";
const TYPES={Individual:"INDI",Family:"FAM",Source:"SOUR",Repository:"REPO",Submitter:"SUBM"};
const DEFAULTS={
"Individual:name":"NAME","Individual:name_givn":"NAME.GIVN","Individual:name_surn":"NAME.SURN","Individual:sex":"SEX",
"Individual:birt_date":"BIRT.DATE","Individual:birt_plac":"BIRT.PLAC","Individual:deat_date":"DEAT.DATE","Individual:deat_plac":"DEAT.PLAC",
"Individual:buri_date":"BURI.DATE","Individual:buri_plac":"BURI.PLAC","Individual:chr_date":"CHR.DATE","Individual:chr_plac":"CHR.PLAC",
"Individual:occu":"OCCU","Individual:resi":"RESI","Individual:note":"NOTE","Individual:sour":"SOUR",
"Family:husb":"HUSB","Family:wife":"WIFE","Family:chil":"CHIL","Family:marr_date":"MARR.DATE","Family:marr_plac":"MARR.PLAC","Family:div_date":"DIV.DATE","Family:note":"NOTE","Family:sour":"SOUR",
"Source:titl":"TITL","Source:auth":"AUTH","Source:abbr":"ABBR","Source:publ":"PUBL","Source:text":"TEXT","Source:note":"NOTE",
"Repository:name":"NAME","Repository:addr":"ADDR","Repository:phon":"PHON","Repository:email":"EMAIL",
"Submitter:name":"NAME","Submitter:addr":"ADDR","Submitter:phon":"PHON","Submitter:email":"EMAIL"
};
function textValue(v){if(v===null||v===undefined)return "";if(typeof v==="object")return JSON.stringify(v);return String(v);}
function clean(v){return textValue(v).replace(/\r\n?/g,"\n").replace(/\n/g,"\n2 CONT ");}
function validId(id){return typeof id==="string"&&/^@[^@\s]+@$/.test(id);}
function validPath(path){return typeof path==="string"&&path.split(".").every(x=>/^[A-Za-z0-9_]+$/.test(x));}
// GEDCOM imports create an import-specific dictionary whose field definitions
// include record_types. In that context, flattened source paths can be restored
// mechanically: marr_plac_map_lati -> MARR.PLAC.MAP.LATI. A leading underscore
// belongs to the first extension tag (_MARNM), not to a path separator.
function getImportedGedcomKeys(docs){
 const dictionary=docs.find(d=>d&&d.id==="@dictionary@"&&d.type==="Dictionary");
 const entries=dictionary?.entries||[];
 const definitions=entries.filter(e=>e&&e.key!=="id"&&e.key!=="type"&&e.value&&
   typeof e.value==="object"&&Array.isArray(e.value.record_types));
 if(!definitions.length)return null;
 return new Set(definitions.map(e=>e.key).filter(key=>!String(key).includes(".")));
}
function inferGedcomPath(key){
 const source=String(key);
 if(!source)return null;
 const parts=source.startsWith("_")
   ? ["_"+source.slice(1).split("_")[0], ...source.slice(1).split("_").slice(1)]
   : source.split("_");
 if(parts.some(part=>!part||!/^[A-Za-z0-9_]+$/.test(part)))return null;
 return parts.map(part=>part.toUpperCase()).join(".");
}
function createTagNode(){return {hasValue:false,value:undefined,children:new Map()};}
function addTagPath(rootNode,path,value){
 const tags=path.split(".");
 let node=rootNode;
 tags.forEach((tag,index)=>{
  if(!node.children.has(tag))node.children.set(tag,createTagNode());
  node=node.children.get(tag);
  if(index===tags.length-1){node.hasValue=true;node.value=value;}
 });
}
function emitTagNode(lines,tag,node,level){
 const emitOne=(value,children)=>{
  const own=value===undefined||value===null?"":textValue(value);
  lines.push(level+" "+tag+(own!==""?" "+clean(own):""));
  children.forEach((child,childTag)=>emitTagNode(lines,childTag,child,level+1));
 };
 if(node.hasValue&&Array.isArray(node.value)&&node.value.some(item=>item&&typeof item==="object")){
  node.value.forEach(item=>{
   const children=new Map(node.children);
   if(item&&typeof item==="object")Object.keys(item).forEach(key=>{
    if(key==="value")return;
    const child=createTagNode();child.hasValue=true;child.value=item[key];children.set(key.toUpperCase(),child);
   });
   emitOne(item&&typeof item==="object"&&Object.prototype.hasOwnProperty.call(item,"value")?item.value:"",children);
  });
  return;
 }
 if(node.hasValue&&Array.isArray(node.value)){
  node.value.forEach(value=>emitOne(value,node.children));
  return;
 }
 emitOne(node.hasValue?node.value:undefined,node.children);
}
function append(lines,path,value,level){
 if(value===null||value===undefined)return;
 const tags=path.split(".");
 function emit(depth,item){
  const tag=tags[depth], n=level+depth;
  if(Array.isArray(item)){item.forEach(x=>emit(depth,x));return;}
  if(item&&typeof item==="object"){
   const own=Object.prototype.hasOwnProperty.call(item,"value")?item.value:"";
   lines.push(n+" "+tag+(own!==""?" "+clean(own):""));
   Object.keys(item).forEach(k=>{if(k!=="value"&&/^[A-Za-z0-9_]+$/.test(k))append(lines,k.toUpperCase(),item[k],n+1);});
   return;
  }
  if(depth<tags.length-1){lines.push(n+" "+tag);emit(depth+1,item);return;}
  lines.push(n+" "+tag+(textValue(item)!==""?" "+clean(item):""));
 }
 emit(0,value);
}
function buildGedcom(docs,mappings){
 mappings=mappings||{};
 if(!Array.isArray(docs))throw new TypeError("Expected OGF records.");
 const records=docs.filter(d=>d&&TYPES[d.type]), ids=new Set();
 records.forEach(d=>{if(!validId(String(d.id||"")))throw new Error('Record "'+(d.id||"(without id)")+'" cannot be exported: GEDCOM requires an @xref@ identifier. OGF IDs are not rewritten.');if(ids.has(d.id))throw new Error("Duplicate record identifier: "+d.id);ids.add(d.id);});
 const lines=["0 HEAD","1 SOUR OGF","2 NAME Open Genealogy Viewer","1 GEDC","2 VERS 5.5.1","2 FORM LINEAGE-LINKED","1 CHAR UTF-8"], unresolved=[];
 const importedGedcomKeys=getImportedGedcomKeys(docs);
 records.forEach(doc=>{
  lines.push("0 "+doc.id+" "+TYPES[doc.type]);
  const map=doc.map||Object.fromEntries((doc.entries||[]).map(e=>[e.key,e.value]));
  const tagTree=createTagNode();
  Object.keys(map).forEach(key=>{
   if(key==="id"||key==="type"||map[key]===undefined||map[key]===null)return;
   const mapKey=doc.type+":"+key;
   const configured=importedGedcomKeys?.has(key)?inferGedcomPath(key):(Object.prototype.hasOwnProperty.call(mappings,mapKey)?mappings[mapKey]:DEFAULTS[mapKey]);
   if(configured==="-")return;
   if(configured&&configured!=="NOTE"){
    if(!validPath(configured))throw new Error("Invalid GEDCOM tag path for "+mapKey+": "+configured);
    addTagPath(tagTree,configured,map[key]);
   }else{
    const v=typeof map[key]==="string"?map[key]:JSON.stringify(map[key]);
    addTagPath(tagTree,"NOTE","[OGF:"+key+"] "+clean(v));
    if(!configured)unresolved.push(mapKey);
   }
  });
  tagTree.children.forEach((node,tag)=>emitTagNode(lines,tag,node,1));

 });
 lines.push("0 TRLR");
 return {text:lines.join("\n")+"\n",unresolved:Array.from(new Set(unresolved)),recordCount:records.length};
}
function download(data,name){
 const blob=new Blob([data],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function install(){
 const menu=document.getElementById("export-menu");
 const button=document.getElementById("export-gedcom-action");
 if(!menu||!button||button.dataset.gedcomExportBound==="true")return;
 button.dataset.gedcomExportBound="true";
 button.addEventListener("click",()=>{
  let docs=[];
  try {
   if(!root.OGFApp||typeof root.OGFApp.getDocs!=="function") throw new Error("The project data is not ready. Please reload the Viewer and try again.");
   docs=root.OGFApp.getDocs();
   if(!Array.isArray(docs)) throw new Error("The current project data could not be read.");
  } catch(e) {
   alert(e.message||String(e));
   return;
  }
  let mappings={};
  try { mappings=JSON.parse(root.localStorage.getItem("ogf-gedcom-export-mappings")||"{}"); }
  catch(e) { /* Storage can be unavailable for locally opened files; export must still work. */ }
  const fields=[];
  docs.filter(d=>d&&TYPES[d.type]).forEach(d=>Object.keys(d.map||{}).forEach(k=>{if(k!=="id"&&k!=="type"&&!Object.prototype.hasOwnProperty.call(DEFAULTS,d.type+":"+k)&&!(getImportedGedcomKeys(docs)?.has(k))&&!Object.prototype.hasOwnProperty.call(mappings,d.type+":"+k))fields.push(d.type+":"+k);}));
  const overlay=document.createElement("div");overlay.className="modal-backdrop open";overlay.style.zIndex="10050";
  const modal=document.createElement("div");modal.className="modal";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.style.cssText="width:min(760px,96vw);max-height:88vh;overflow:auto";
  const heading=document.createElement("h2");heading.textContent="Export GEDCOM 5.5.1";
  const intro=document.createElement("p");intro.textContent="Known fields use standard GEDCOM tags. For other fields, enter a GEDCOM tag path (for example EVEN.DATE), NOTE for a labelled text fallback, or - to exclude. This does not change OGF data.";
  const warning=document.createElement("p");warning.textContent="Existing record IDs must already use GEDCOM @xref@ form. IDs and references are never rewritten.";
  const table=document.createElement("table");table.style.cssText="width:100%;border-collapse:collapse";
  const body=document.createElement("tbody");table.appendChild(body);
  Array.from(new Set(fields)).sort().forEach(key=>{
   const tr=document.createElement("tr"),td1=document.createElement("td"),td2=document.createElement("td"),input=document.createElement("input");
   td1.textContent=key;td1.style.padding="5px";input.type="text";input.value=mappings[key]||"NOTE";input.dataset.mapKey=key;input.style.width="100%";td2.appendChild(input);tr.append(td1,td2);body.appendChild(tr);
  });
  const note=document.createElement("p");note.textContent="NOTE fallback preserves the field name and a readable value, not its editable nested structure.";
  const error=document.createElement("p");error.setAttribute("role","alert");error.style.color="var(--danger)";error.hidden=true;
  const footer=document.createElement("div");footer.className="modal-footer";
  const cancel=document.createElement("button");cancel.textContent="Cancel";
  const save=document.createElement("button");save.className="primary";save.textContent="Download GEDCOM";
  footer.append(cancel,save);modal.append(heading,intro,warning,table,note,error,footer);overlay.appendChild(modal);document.body.appendChild(overlay);
  const close=()=>overlay.remove();cancel.addEventListener("click",close);overlay.addEventListener("click",e=>{if(e.target===overlay)close();});
  save.addEventListener("click",()=>{
   const next=Object.assign({},mappings);modal.querySelectorAll("[data-map-key]").forEach(input=>{next[input.dataset.mapKey]=input.value.trim()||"NOTE";});
   try {
    const result=buildGedcom(docs,next);
    if(!result.recordCount) throw new Error("There are no GEDCOM-compatible records in the current project to export.");
    // Remember mappings when storage is available, but never let a storage
    // restriction (common with file:// projects) prevent the GEDCOM download.
    try { root.localStorage.setItem("ogf-gedcom-export-mappings",JSON.stringify(next)); }
    catch(storageError) { /* Mapping persistence is optional; the export is not. */ }
    download(result.text,"family-tree.ged");
    close();
   } catch(e) {
    error.textContent=e.message||String(e);
    error.hidden=false;
   }
  });
  // Close the menu explicitly. A synthetic click on its toggle can reopen it
  // if the action is invoked from another entry point or after menu state changes.
  menu.hidden=true;
  document.getElementById("export-menu-btn")?.setAttribute("aria-expanded","false");
 });
}
root.OGFGedcomExport={buildGedcom:buildGedcom,defaults:DEFAULTS};
if(typeof module!=="undefined"&&module.exports)module.exports={buildGedcom:buildGedcom,defaults:DEFAULTS};
// This script is loaded at the end of index.html, after the export menu exists.
if(typeof document!=="undefined")install();
})(typeof window!=="undefined"?window:globalThis);

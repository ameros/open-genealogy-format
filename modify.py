from pathlib import Path
root=Path('/mnt/data/ogf-next')
p=root/'js/open-genealogy-format.js'; s=p.read_text()
s=s.replace('["gender_mapping", "tree", "tree_relationships"].includes(key)', '["gender", "gender_mapping", "id_counters", "tree", "tree_relationships"].includes(key)')
s=s.replace('["gender_mapping", "tree", "tree_relationships"].includes(entry.key)', '["gender", "gender_mapping", "id_counters", "tree", "tree_relationships"].includes(entry.key)')
s=s.replace('["gender_mapping", "tree", "tree_relationships"].includes(key)', '["gender", "gender_mapping", "id_counters", "tree", "tree_relationships"].includes(key)')
# GEDCOM importer uses unified gender metadata
s=s.replace('{ key: "gender_mapping", value: { field: "sex", male: "M", female: "F" }, group: 0 },','{ key: "gender", value: { field: "sex", values: ["M", "F", "U"], male: "M", female: "F" }, group: 0 },')
s=s.replace('entry.key !== "gender_mapping"','entry.key !== "gender"')
s=s.replace('if (importedKeys.has("sex")) {\n    dictionaryEntries.push({ key: "sex_values", value: "M=Male | F=Female | U=Unknown", group: 11 });\n  } else {\n    const metaDoc = outDocs.find(doc => doc.id === "@meta@");\n    if (metaDoc) {\n      metaDoc.entries = metaDoc.entries.filter(entry => entry.key !== "gender");\n      metaDoc.map = Object.fromEntries(metaDoc.entries.map(entry => [entry.key, entry.value]));\n    }\n  }','if (!importedKeys.has("sex")) {\n    const metaDoc = outDocs.find(doc => doc.id === "@meta@");\n    if (metaDoc) {\n      metaDoc.entries = metaDoc.entries.filter(entry => entry.key !== "gender");\n      metaDoc.map = Object.fromEntries(metaDoc.entries.map(entry => [entry.key, entry.value]));\n    }\n  }')
# gender mapping runtime, backward compatible
s=s.replace('const mapping = state.meta.gender_mapping;','const mapping = state.meta.gender || state.meta.gender_mapping;')
s=s.replace('if (value === String(mapping.female)) return "female";\n  return "unknown";','if (value === String(mapping.female)) return "female";\n  if (Array.isArray(mapping.values) && !mapping.values.map(String).includes(value)) return "unknown";\n  return "unknown";')
# new ID allocator inserted before buttons
needle='document.getElementById("add-ind-btn").addEventListener("click", () => {'
helper='''function nextRecordId(type) {
  const prefixes = { Individual: "I", Family: "F", Source: "S", Repository: "R" };
  const prefix = prefixes[type] || "R";
  const metaDoc = state.docs.find(doc => doc.id === "@meta@" || doc.type === "Meta");
  const counters = metaDoc?.map?.id_counters && typeof metaDoc.map.id_counters === "object" ? { ...metaDoc.map.id_counters } : {};
  const escaped = prefix.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&");
  const pattern = new RegExp("^" + escaped + "-(\\\\d+)$");
  let highest = Number(counters[type] || 0);
  for (const doc of state.docs) {
    const match = String(doc.id || "").match(pattern);
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  const id = `${prefix}-${highest + 1}`;
  counters[type] = highest + 1;
  if (metaDoc) {
    let entry = metaDoc.entries.find(item => item.key === "id_counters");
    if (!entry) { entry = { key: "id_counters", value: counters, group: 0 }; metaDoc.entries.push(entry); }
    else entry.value = counters;
    metaDoc.map.id_counters = counters;
  }
  return id;
}

'''
s=s.replace(needle,helper+needle)
# replace four random ids
s=s.replace('  const slug = Math.random().toString(36).slice(2, 7);\n  const id = `@ind_${slug}@`;','  const id = nextRecordId("Individual");')
s=s.replace('  const slug = Math.random().toString(36).slice(2, 7);\n  const id = `@fam_${slug}@`;','  const id = nextRecordId("Family");')
s=s.replace('  const slug = Math.random().toString(36).slice(2, 7);\n  const id = `@src_${slug}@`;','  const id = nextRecordId("Source");')
s=s.replace('  const slug = Math.random().toString(36).slice(2, 7);\n  const id = `@repo_${slug}@`;','  const id = nextRecordId("Repository");')
p.write_text(s)

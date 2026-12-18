import * as YAML from "https://cdn.jsdelivr.net/npm/yaml@2.8.1/browser/index.js";

const fileInput = document.getElementById("yaml-file");
const keyList = document.getElementById("key-list");
const applyButton = document.getElementById("apply-download");
const resetButton = document.getElementById("reset");
const status = document.getElementById("status");

let sourceText = "";
let sourceName = "ogf-data.yaml";
let documents = [];
let keyCounts = new Map();

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function scalarString(node) {
  return YAML.isScalar(node) && typeof node.value === "string" ? node.value : null;
}

function pairFor(map, key) {
  if (!YAML.isMap(map)) return null;
  return map.items.find(pair => scalarString(pair.key) === key) || null;
}

function documentIdentity(document) {
  const id = scalarString(pairFor(document.contents, "id")?.value);
  return id || "";
}

function addCount(key) {
  keyCounts.set(key, (keyCounts.get(key) || 0) + 1);
}

function countNested(node) {
  if (YAML.isSeq(node)) {
    node.items.forEach(countNested);
  } else if (YAML.isMap(node)) {
    for (const pair of node.items) {
      const key = scalarString(pair.key);
      if (key !== null) addCount(key);
      countNested(pair.value);
    }
  }
}

function inspectDocuments(input) {
  const parsed = YAML.parseAllDocuments(input, { uniqueKeys: true });
  const errors = parsed.flatMap((document, index) =>
    document.errors.map(error => `Document ${index + 1}: ${error.message}`));
  if (errors.length) throw new Error(errors.join("\n"));

  const counts = new Map();
  keyCounts = counts;
  for (const document of parsed) {
    if (!YAML.isMap(document.contents)) continue;
    const identity = documentIdentity(document);
    for (const pair of document.contents.items) {
      const key = scalarString(pair.key);
      if (key === null || key === "id" || key === "type") continue;
      if (identity === "@dictionary@" && key.includes(".")) continue;
      addCount(key);
      if (identity !== "@meta@" && identity !== "@dictionary@") countNested(pair.value);
    }
  }
  return parsed;
}

function mappingFromInputs() {
  const mapping = new Map();
  keyList.querySelectorAll("input[data-old-key]").forEach(input => {
    const oldKey = input.dataset.oldKey;
    const newKey = input.value.trim();
    if (newKey && newKey !== oldKey) mapping.set(oldKey, newKey);
  });
  return mapping;
}

function mappedKey(key, mapping, dictionaryPath = false) {
  return dictionaryPath
    ? key.split(".").map(part => mapping.get(part) || part).join(".")
    : (mapping.get(key) || key);
}

function findCollision(map, mapping, dictionaryRoot = false) {
  if (!YAML.isMap(map)) return null;
  const seen = new Set();
  for (const pair of map.items) {
    const key = scalarString(pair.key);
    if (key !== null) {
      const result = mappedKey(key, mapping, dictionaryRoot && key.includes("."));
      if (seen.has(result)) return result;
      seen.add(result);
    }
  }
  return null;
}

function checkNestedCollisions(node, mapping) {
  if (YAML.isSeq(node)) {
    for (const item of node.items) {
      const conflict = checkNestedCollisions(item, mapping);
      if (conflict) return conflict;
    }
  } else if (YAML.isMap(node)) {
    const conflict = findCollision(node, mapping);
    if (conflict) return conflict;
    for (const pair of node.items) {
      const nested = checkNestedCollisions(pair.value, mapping);
      if (nested) return nested;
    }
  }
  return null;
}

function renameNested(node, mapping) {
  if (YAML.isSeq(node)) {
    node.items.forEach(item => renameNested(item, mapping));
  } else if (YAML.isMap(node)) {
    for (const pair of node.items) {
      const key = scalarString(pair.key);
      if (key !== null) pair.key.value = mappedKey(key, mapping);
      renameNested(pair.value, mapping);
    }
  }
}

function updateScalar(pair, mapping) {
  const value = scalarString(pair?.value);
  if (value !== null && mapping.has(value)) pair.value.value = mapping.get(value);
}

function updateMetadata(document, mapping) {
  const root = document.contents;
  const gender = pairFor(root, "gender")?.value;
  if (YAML.isMap(gender)) updateScalar(pairFor(gender, "field"), mapping);

  updateScalar(pairFor(root, "image_caption"), mapping);

  const imageField = pairFor(root, "image_field");
  if (!imageField) return;
  const configured = imageField.value;
  if (scalarString(configured) !== null) {
    updateScalar(imageField, mapping);
  } else if (YAML.isSeq(configured)) {
    configured.items.forEach(item => {
      if (scalarString(item) !== null && mapping.has(item.value)) item.value = mapping.get(item.value);
    });
  } else if (YAML.isMap(configured)) {
    // Preserve the legacy behavior: consolidate per-record-type settings into
    // one ordered shared list when a key replacement is applied.
    const fields = [];
    for (const pair of configured.items) {
      const values = YAML.isSeq(pair.value) ? pair.value.items : [pair.value];
      for (const item of values) {
        const field = scalarString(item);
        if (field !== null) {
          const replacement = mapping.get(field) || field;
          if (!fields.includes(replacement)) fields.push(replacement);
        }
      }
    }
    imageField.value = document.createNode(fields);
  }
}

function transformDocuments(parsed, mapping) {
  // Validate every affected mapping before mutating anything.
  for (const document of parsed) {
    const identity = documentIdentity(document);
    const rootConflict = findCollision(document.contents, mapping, identity === "@dictionary@");
    const nestedConflict = identity !== "@meta@" && identity !== "@dictionary@"
      ? checkNestedCollisions(document.contents, mapping)
      : null;
    const conflict = rootConflict || nestedConflict;
    if (conflict) throw new Error(`Replacement would create duplicate key "${conflict}" in ${identity || "a YAML document"}. No keys were changed.`);
  }

  for (const document of parsed) {
    const identity = documentIdentity(document);
    if (!YAML.isMap(document.contents)) continue;
    for (const pair of document.contents.items) {
      const key = scalarString(pair.key);
      if (key !== null) {
        pair.key.value = mappedKey(key, mapping, identity === "@dictionary@" && key.includes("."));
      }
      if (identity !== "@meta@" && identity !== "@dictionary@") renameNested(pair.value, mapping);
    }
    if (identity === "@meta@" || scalarString(pairFor(document.contents, "type")?.value) === "Meta") {
      updateMetadata(document, mapping);
    }
  }
  return parsed.map(document => document.toString()).join("\n") + "\n";
}

function renderKeyRows() {
  keyList.replaceChildren();
  const heading = ["Current key", "", "Replacement", "Count"];
  heading.forEach((value, index) => {
    const cell = document.createElement("div");
    cell.className = "head";
    cell.textContent = value;
    keyList.appendChild(cell);
  });

  for (const [key, count] of keyCounts) {
    const name = document.createElement("div");
    name.className = "key-name";
    name.textContent = key;
    const arrow = document.createElement("div");
    arrow.textContent = "→";
    arrow.style.textAlign = "center";
    const input = document.createElement("input");
    input.type = "text";
    input.value = key;
    input.dataset.oldKey = key;
    input.setAttribute("aria-label", `Replacement for ${key}`);
    const countCell = document.createElement("div");
    countCell.className = "count";
    countCell.textContent = `${count}×`;
    keyList.append(name, arrow, input, countCell);
  }
  applyButton.disabled = false;
  resetButton.disabled = keyCounts.size === 0;
}

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  try {
    sourceText = await file.text();
    sourceName = file.name;
    documents = inspectDocuments(sourceText);
    renderKeyRows();
    setStatus(`Loaded ${file.name}. Found ${keyCounts.size} distinct keys.`);
  } catch (error) {
    sourceText = "";
    documents = [];
    keyCounts = new Map();
    keyList.replaceChildren();
    applyButton.disabled = true;
    resetButton.disabled = true;
    setStatus(error.message || String(error), true);
  }
});

resetButton.addEventListener("click", () => {
  keyList.querySelectorAll("input[data-old-key]").forEach(input => {
    input.value = input.dataset.oldKey;
  });
  setStatus("All replacement fields have been reset.");
});

applyButton.addEventListener("click", () => {
  try {
    if (!sourceText || !documents.length) throw new Error("Choose a valid YAML file first.");
    const mapping = mappingFromInputs();
    if (!mapping.size) throw new Error("No key replacements have been entered.");
    const parsed = inspectDocuments(sourceText);
    const output = transformDocuments(parsed, mapping);
    const blob = new Blob([output], { type: "application/yaml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const stem = sourceName.replace(/\.(ya?ml|txt)$/i, "");
    anchor.href = url;
    anchor.download = `${stem}-keys-replaced.yaml`;
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus(`Downloaded ${anchor.download}. The original file was not changed.`);
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
});

window.OGFKeyReplacer = Object.freeze({ inspectDocuments, transformDocuments });

(() => {
  "use strict";
  const app = window.OGFApp;
  const button = document.getElementById("export-ancestry-pdf-action");
  if (!app || !button) return;

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
  const plainId = value => String(value ?? "").trim().replace(/^@|@$/g, "");
  const fullId = value => plainId(value) ? "@" + plainId(value) + "@" : "";
  const personAnchor = value => "person-" + encodeURIComponent(plainId(value));
  const familyAnchor = value => "family-" + encodeURIComponent(plainId(value));
  const displayTitle = doc => app.getRecordTitle?.(doc) || doc.map?.name || doc.id;
  const t = value => window.OGF_I18N?.translate?.(value) || value;
  const isFirefoxMac = userAgent =>
    /Firefox\/\d+/i.test(String(userAgent || "")) &&
    /Macintosh;.*Mac OS X/i.test(String(userAgent || ""));
  const confirmPdfCompatibility = (userAgent = navigator.userAgent, confirmFn = message => window.confirm(message)) =>
    !isFirefoxMac(userAgent) || confirmFn(t("Firefox on macOS may not preserve internal PDF links. Use Chrome or Safari for reliable PDF navigation. You can continue, but some links may not work. Continue anyway?"));

  function referenceIds(value) {
    if (value === null || value === undefined) return [];
    if (Array.isArray(value)) return value.flatMap(referenceIds);
    if (typeof value === "object") return Object.values(value).flatMap(referenceIds);
    return [...String(value).matchAll(/@([^@\s]+)@/g)].map(match => match[1]);
  }
  function fieldReferences(doc, fields) {
    return [...new Set(fields.flatMap(field => doc.map?.[field] === undefined ? [] : referenceIds(doc.map[field])))];
  }
  function configuredFields(value) {
    return Array.isArray(value) ? value.filter(item => typeof item === "string" && item.trim()) : [];
  }

  function buildAncestry(proband) {
    const docs = app.getDocs?.() || [];
    const meta = app.getMeta?.() || {};
    const dictionary = app.getDictionary?.() || {};
    const tree = meta.tree || {};
    const familyConfig = tree.family || {};
    const individualType = tree.individual_type || "Individual";
    const familyType = tree.family_type || "Family";
    const partnerFields = configuredFields(familyConfig.partners);
    const childFields = configuredFields(familyConfig.children);
    const byId = new Map(docs.filter(doc => doc?.id).map(doc => [plainId(doc.id), doc]));
    const families = docs.filter(doc => doc?.type === familyType).map(doc => ({
      doc, id: plainId(doc.id),
      partners: fieldReferences(doc, partnerFields),
      children: fieldReferences(doc, childFields)
    })).filter(family => family.id);
    const familiesByChild = new Map();
    const familyLinksByPerson = new Map();
    const addFamilyLink = (personId, kind, familyId) => {
      if (!personId || !familyId) return;
      if (!familyLinksByPerson.has(personId)) {
        familyLinksByPerson.set(personId, { parents: new Set(), spouses: new Set() });
      }
      familyLinksByPerson.get(personId)[kind].add(familyId);
    };
    for (const family of families) {
      for (const childId of family.children) {
        if (!familiesByChild.has(childId)) familiesByChild.set(childId, []);
        familiesByChild.get(childId).push(family);
        addFamilyLink(childId, "parents", family.id);
      }
      for (const personId of family.partners) {
        addFamilyLink(personId, "spouses", family.id);
      }
    }

    const probandId = plainId(proband.id);
    const allSiblingIds = [...new Set((familiesByChild.get(probandId) || [])
      .flatMap(family => family.children)
      .filter(id => id !== probandId))];
    const siblingCounts = {
      shown: allSiblingIds.filter(id => byId.has(id)).length,
      total: allSiblingIds.length
    };
    const generations = [];
    const relationshipIds = new Set();
    const seenPeople = new Set();
    const directLineIds = new Set();
    let currentAncestors = [plainId(proband.id)];
    let generationIndex = 0;
    while (currentAncestors.length) {
      const roles = new Map();
      const addRole = (id, role) => {
        if (!byId.has(id)) return;
        if (!roles.has(id)) roles.set(id, []);
        if (!roles.get(id).includes(role)) roles.get(id).push(role);
      };
      const nextAncestors = [];
      for (const ancestorId of currentAncestors) {
        const ancestor = byId.get(ancestorId);
        if (!ancestor) continue;
        directLineIds.add(ancestorId);
        addRole(ancestorId, t(generationIndex === 0 ? "Proband" : generationIndex === 1 ? "Parent" : "Ancestor"));
        for (const family of familiesByChild.get(ancestorId) || []) {
          relationshipIds.add(family.id);
          // Siblings are a proband-only extension. Ancestor generations
          // contain direct ancestors only; never expand collateral branches.
          if (generationIndex === 0) {
            for (const siblingId of family.children) {
              if (siblingId !== ancestorId) addRole(siblingId, t("Sibling of proband"));
            }
          }
          for (const parentId of family.partners) {
            if (parentId !== ancestorId && byId.get(parentId)?.type === individualType) nextAncestors.push(parentId);
          }
        }
      }
      const people = [];
      for (const [id, personRoles] of roles) {
        if (seenPeople.has(id)) continue;
        seenPeople.add(id);
        people.push({ doc: byId.get(id), roles: personRoles });
      }
      if (people.length) generations.push({ index: generationIndex, people });
      currentAncestors = [...new Set(nextAncestors)].filter(id => !seenPeople.has(id));
      generationIndex += 1;
    }
    const relatedSpouseIds = [...new Set(families
      .filter(family => family.partners.includes(probandId))
      .flatMap(family => family.partners)
      .filter(id => id !== probandId && byId.get(id)?.type === individualType && !seenPeople.has(id)))];
    // Ancestry books include each direct-line person's family of origin,
    // plus the proband's own unions. A spouse's other marriages are outside
    // the direct-ancestry context and must not expand the report.
    for (const family of families) {
      if (family.children.some(id => directLineIds.has(id)) ||
          family.partners.includes(probandId)) {
        relationshipIds.add(family.id);
      }
    }
    const reportPeople = [...seenPeople, ...relatedSpouseIds].map(id => byId.get(id)).filter(Boolean);
    const reportFamilies = families.filter(family => relationshipIds.has(family.id)).map(family => family.doc);
    const linkedRecordIds = [...new Set([...reportPeople, ...reportFamilies]
      .flatMap(doc => referenceIds(doc.map || {})))];
    const submitters = linkedRecordIds.map(id => byId.get(id))
      .filter(doc => doc && doc.type === "Submitter");
    const sources = linkedRecordIds.map(id => byId.get(id))
      .filter(doc => doc && doc.type === "Source");
    const sourceReferences = new Map(sources.map(source => [plainId(source.id), []]));
    for (const doc of [...reportPeople, ...reportFamilies]) {
      for (const sourceId of referenceIds(doc.map || {})) {
        const references = sourceReferences.get(sourceId);
        if (references && !references.some(item => plainId(item.id) === plainId(doc.id))) references.push(doc);
      }
    }
    return {
      generations,
      families: reportFamilies,
      siblingCounts,
      relatedSpouses: relatedSpouseIds.map(id => byId.get(id)),
      submitters,
      sources,
      sourceReferences,
      dictionary, meta, byId, familyLinksByPerson, directLineIds
    };
  }

  function fieldLabel(key, dictionary, parentPath = "") {
    const info = parentPath
      ? dictionary[parentPath + "." + key] || dictionary[parentPath + "_" + key] || dictionary[key]
      : dictionary[key];
    const fallback = typeof info === "string" ? info
      : info && typeof info.label === "string" && info.label.trim() ? info.label
      : key.replace(/[_.]/g, " ").replace(/\b\w/g, character => character.toUpperCase());
    return window.OGF_I18N?.dictionaryLabel?.(key, fallback) || t(fallback);
  }
  function configuredValueLabel(key, value, dictionary, meta) {
    const code = String(value ?? "");
    const baseKey = String(key || "").replace(/_\d+$/, "");
    const gender = meta?.gender || meta?.gender_mapping;
    if (gender && gender.field === baseKey && gender.labels &&
        Object.prototype.hasOwnProperty.call(gender.labels, code)) return String(gender.labels[code]);
    const info = dictionary?.[key] || dictionary?.[baseKey] ||
      dictionary?.[String(key || "").replace(/\./g, "_")];
    const choices = info && typeof info === "object" && info.values && typeof info.values === "object"
      ? info.values : null;
    return choices && Object.prototype.hasOwnProperty.call(choices, code) ? String(choices[code]) : code;
  }
  function recordAnchor(doc) {
    if (!doc) return "";
    if (doc.type === "Family") return familyAnchor(doc.id);
    if (doc.type === "Submitter") return "submitter-" + encodeURIComponent(plainId(doc.id));
    if (doc.type === "Source") return "source-" + encodeURIComponent(plainId(doc.id));
    return personAnchor(doc.id);
  }

  function parseCoordinate(value, axis) {
    let raw = String(Array.isArray(value) ? value[0] : value ?? "").trim().toUpperCase();
    if (!raw) return null;
    raw = raw.replace(/,/g, ".").replace(/[;,]$/, "").trim();
    const hemiMatch = raw.match(/^([NSEW])\s*|\s*([NSEW])$/);
    const hemisphere = hemiMatch ? (hemiMatch[1] || hemiMatch[2]) : null;
    if (hemisphere && ((axis === "lat" && !/[NS]/.test(hemisphere)) || (axis === "lon" && !/[EW]/.test(hemisphere)))) return null;
    raw = raw.replace(/^[NSEW]\s*|\s*[NSEW]$/g, "").trim();
    const parts = raw.replace(/[°º]/g, " ").replace(/[′']/g, " ").replace(/[″"]/g, " ")
      .replace(/[DMS]/g, " ").replace(/:/g, " ").trim().split(/\s+/).filter(Boolean);
    if (parts.length < 1 || parts.length > 3 || parts.some(part => !/^[+-]?\d+(?:\.\d+)?$/.test(part))) return null;
    const nums = parts.map(Number);
    if (nums.some(n => !Number.isFinite(n))) return null;
    let result = Math.abs(nums[0]);
    if (nums.length > 1) result += Math.abs(nums[1]) / 60;
    if (nums.length > 2) result += Math.abs(nums[2]) / 3600;
    if (Math.abs(result) > (axis === "lat" ? 90 : 180) ||
        (nums.length > 1 && (nums[1] >= 60 || nums[1] < 0)) ||
        (nums.length > 2 && (nums[2] >= 60 || nums[2] < 0))) return null;
    if (hemisphere ? /[SW]/.test(hemisphere) : nums[0] < 0) result *= -1;
    return result;
  }

  function coordinateMapLinks(doc) {
    const entries = doc.map || {};
    const keys = Object.keys(entries);
    const links = new Map();
    for (const latKey of keys.filter(key => /(?:^|_)(?:lati|latitude)$/i.test(key))) {
      const base = latKey.replace(/(?:^|_)(?:lati|latitude)$/i, "");
      const lonKey = keys.find(key => key.replace(/(?:^|_)(?:long|longi|longitude)$/i, "") === base &&
        /(?:^|_)(?:long|longi|longitude)$/i.test(key));
      if (!lonKey) continue;
      const lat = parseCoordinate(entries[latKey], "lat");
      const lon = parseCoordinate(entries[lonKey], "lon");
      if (lat !== null && lon !== null) {
        links.set(lonKey, "https://www.google.com/maps/place/" + lat + "," + lon + "/@" + lat + "," + lon + ",18z");
      }
    }
    return links;
  }

  function formatValue(value, byId, dictionary, reportRecordIds = new Set(), fieldKey = "", meta = {}) {
    if (value === null || value === undefined || value === "") return '<span class="empty-value">—</span>';
    if (Array.isArray(value)) {
      if (!value.length) return '<span class="empty-value">—</span>';
      return '<ul class="value-list">' + value.map(item => "<li>" + formatValue(item, byId, dictionary, reportRecordIds, fieldKey, meta) + "</li>").join("") + "</ul>";
    }
    if (typeof value === "object") {
      const rows = Object.entries(value).map(([key, child]) => {
        const childPath = fieldKey ? fieldKey + "." + key : key;
        return '<div class="nested-field"><span class="nested-label">' + escapeHtml(fieldLabel(key, dictionary, fieldKey)) +
          '</span><div>' + formatValue(child, byId, dictionary, reportRecordIds, childPath, meta) + "</div></div>";
      }).join("");
      return '<div class="nested-fields">' + rows + "</div>";
    }
    const text = configuredValueLabel(fieldKey, value, dictionary, meta);
    const references = [...text.matchAll(/@([^@\s]+)@/g)];
    if (!references.length) return escapeHtml(text);
    let output = "";
    let offset = 0;
    for (const match of references) {
      output += escapeHtml(text.slice(offset, match.index));
      const target = byId.get(match[1]);
      if (target && reportRecordIds.has(match[1])) {
        output += '<a class="reference-link" href="#' + escapeHtml(recordAnchor(target)) + '">' + escapeHtml(displayTitle(target)) + "</a>";
      } else if (target) {
        output += escapeHtml(displayTitle(target));
      }
      offset = match.index + match[0].length;
    }
    return output + escapeHtml(text.slice(offset));
  }
  function configuredImageFieldKeys(meta) {
    const configured = meta?.image_field;
    const selected = configured && typeof configured === "object" && !Array.isArray(configured)
      ? Object.values(configured).flatMap(value => Array.isArray(value) ? value : [value])
      : configured;
    const fields = Array.isArray(selected) ? selected : (typeof selected === "string" ? [selected] : []);
    return [...new Set(fields.filter(field => typeof field === "string" && field.trim()).map(field => field.trim()))];
  }

  function recordEntries(doc, dictionary, excludedKeys = []) {
    const entries = Array.isArray(doc.entries)
      ? doc.entries.filter(entry => entry && !["id", "type", ...excludedKeys].includes(entry.key))
      : Object.entries(doc.map || {}).filter(([key]) => !["id", "type", ...excludedKeys].includes(key))
        .map(([key, value]) => ({ key, value }));
    const remaining = new Map(entries.map(entry => [entry.key, entry]));
    const ordered = [];
    for (const dictionaryKey of Object.keys(dictionary || {})) {
      let recordKey = remaining.has(dictionaryKey) ? dictionaryKey : null;
      if (!recordKey) {
        recordKey = [...remaining.keys()].find(candidate =>
          dictionaryKey.startsWith(candidate + "_") || dictionaryKey.startsWith(candidate + ".")
        ) || null;
      }
      if (!recordKey) continue;
      ordered.push(remaining.get(recordKey));
      remaining.delete(recordKey);
    }
    ordered.push(...remaining.values());
    return ordered;
  }
  function imageMarkup(doc, meta, imageSources) {
    let imageUrl = null;
    try { imageUrl = app.getImageUrl?.(doc) || null; } catch (_) {}
    if (!imageUrl) return '<aside class="record-image record-image-empty" aria-hidden="true"><div class="record-image-placeholder"></div></aside>';
    let displayUrl = imageUrl;
    try { displayUrl = new URL(app.getImageDisplayUrl?.(imageUrl) || imageUrl, document.baseURI).href; } catch (_) {}
    const embeddedUrl = imageSources?.get(plainId(doc.id));
    const src = embeddedUrl || displayUrl;
    const caption = meta.image_caption ? doc.map?.[meta.image_caption] : "";
    let fallbackUrl = imageUrl;
    try { fallbackUrl = new URL(imageUrl, document.baseURI).href; } catch (_) {}
    const fallback = !embeddedUrl && displayUrl !== fallbackUrl
      ? ' data-fallback-src="' + escapeHtml(fallbackUrl) + '"'
      : "";
    return '<aside class="record-image"><img src="' + escapeHtml(src) + '"' + fallback +
      ' referrerpolicy="no-referrer" alt="' + escapeHtml(displayTitle(doc)) + '">' +
      (caption ? '<p class="image-caption">' + escapeHtml(caption) + "</p>" : "") + "</aside>";
  }

  function personGenderSymbol(doc, meta) {
    if (!doc || doc.type !== ((meta.tree || {}).individual_type || "Individual")) return "";
    const gender = meta.gender || meta.gender_mapping;
    if (!gender || typeof gender.field !== "string" || !gender.field.trim()) return "";
    const field = gender.field.trim();
    const parts = field.split(".");
    let value = doc.map || {};
    for (const part of parts) value = value && typeof value === "object" ? value[part] : undefined;
    if (value === undefined || value === null || value === "") return "";
    const code = String(value).trim();
    const label = gender.labels && Object.prototype.hasOwnProperty.call(gender.labels, code)
      ? String(gender.labels[code]).trim().toLowerCase() : "";
    const normalized = (label || code).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    if (/^(m|male|man|masculine|masculino|masculin|mezczyzna|mezczyzna)$/.test(normalized) ||
        /\b(male|man|masculine|mezczyzna)\b/.test(normalized)) return "♂";
    if (/^(f|female|woman|feminine|feminino|feminin|kobieta)$/.test(normalized) ||
        /\b(female|woman|feminine|kobieta)\b/.test(normalized)) return "♀";
    return "";
  }

  function configuredExcludedFields(meta) {
    const individual = meta.tree?.individual || {};
    const death = individual.death || {};
    const marker = typeof death.deceased_field === "string" ? death.deceased_field.trim() : "";
    const gender = meta.gender || meta.gender_mapping;
    const genderField = gender && typeof gender.field === "string" ? gender.field.trim() : "";
    return [...new Set([marker, genderField].filter(Boolean).map(path => path.split(".")[0]))];
  }


  function familyDiagramMarkup(doc, data) {
    const familyConfig = data.meta?.tree?.family || {};
    const partnerFields = configuredFields(familyConfig.partners);
    const childFields = configuredFields(familyConfig.children);
    const individualType = data.meta?.tree?.individual_type || "Individual";
    const partners = fieldReferences(doc, partnerFields)
      .map(id => data.byId.get(id)).filter(person => person?.type === individualType);
    const children = fieldReferences(doc, childFields)
      .map(id => data.byId.get(id)).filter(person => person?.type === individualType);
    if (!partners.length && !children.length) return "";

    // Individual nodes retain the OGF Tree appearance. The Family itself is
    // already the report card heading, so represent it only by a small marker.
    const personWidth = 172, personHeight = 82, familyRadius = 7;
    const columns = Math.min(3, Math.max(1, children.length));
    const gap = 22, side = 18, top = 14;
    const width = Math.max(460, side * 2 + Math.max(partners.length, columns) * personWidth +
      (Math.max(partners.length, columns) - 1) * gap);
    const center = width / 2;
    const familyY = top + personHeight + 54;
    const childY = familyY + 48;
    const rows = Math.ceil(children.length / 3);
    const height = children.length
      ? childY + Math.max(1, rows) * personHeight + Math.max(0, rows - 1) * 34 + 14
      : familyY + familyRadius + 18;
    const esc = escapeHtml;
    const imageHref = person => {
      const embedded = data.imageSources?.get(plainId(person.id));
      if (embedded) return embedded;
      // Match OGF Tree's print export: retain the original image URL when
      // CORS prevents embedding it. Browsers can display cross-origin SVG
      // images without exposing their bytes to JavaScript.
      try {
        const original = app.getImageUrl?.(person);
        return original ? new URL(original, document.baseURI).href : "";
      } catch (_) { return ""; }
    };
    const genderClass = person => {
      try { return app.getGenderClass?.(person) || "unknown"; }
      catch (_) { return "unknown"; }
    };
    const wrapLabel = (value, maxChars, maxLines) => {
      const words = String(value ?? "").trim().split(/\s+/).filter(Boolean);
      const lines = [];
      let line = "";
      words.forEach(word => {
        if (!line) line = word;
        else if ((line + " " + word).length <= maxChars) line += " " + word;
        else { lines.push(line); line = word; }
      });
      if (line) lines.push(line);
      const limited = lines.slice(0, maxLines);
      if (lines.length > maxLines) {
        const last = Array.from(limited[maxLines - 1]);
        limited[maxLines - 1] = (last.length >= maxChars ? last.slice(0, maxChars - 1) : last).join("") + "…";
      }
      return limited.length ? limited : [""];
    };
    const diagramLinkOverlays = [];
    const personNode = (person, x, y, clickable = true) => {
      const gender = genderClass(person);
      const image = imageHref(person);
      const anchor = personAnchor(person.id);
      const textX = image ? x + 57 : x + personWidth / 2;
      const textAnchor = image ? "start" : "middle";
      const availableChars = image ? 15 : 27;
      const lines = wrapLabel(displayTitle(person), availableChars, 2);
      if (gender === "male") lines[0] = "♂ " + lines[0];
      else if (gender === "female") lines[0] = "♀ " + lines[0];
      const lineHeight = 13;
      const firstY = y + 25 - (lines.length - 1) * lineHeight / 2;
      const text = '<text class="ogf-tree-person-name' + (image ? ' has-image' : '') + '" x="' + textX + '" y="' + firstY +
        '" text-anchor="' + textAnchor + '">' + lines.map((line, index) =>
          '<tspan x="' + textX + '" dy="' + (index ? lineHeight : 0) + '">' + esc(line) + '</tspan>'
        ).join("") + '</text>';
      const individual = data.meta?.tree?.individual || {};
      const readPath = path => String(path || "").split(".").filter(Boolean).reduce((value, key) =>
        value && typeof value === "object" ? value[key] : undefined, person.map || {});
      const birthDate = readPath(individual.birth?.date);
      const deathDate = readPath(individual.death?.date);
      const dateParts = [];
      if (birthDate !== undefined && birthDate !== null && String(birthDate).trim()) dateParts.push("* " + String(birthDate).trim());
      if (deathDate !== undefined && deathDate !== null && String(deathDate).trim()) dateParts.push("× " + String(deathDate).trim());
      const dates = dateParts.length
        ? '<text class="ogf-tree-person-dates' + (image ? ' has-image' : '') + '" x="' + textX +
          '" y="' + (y + 68) + '" text-anchor="' + textAnchor + '">' + esc(dateParts.join("   ")) + '</text>'
        : "";
      const nodeContent = '<rect class="ogf-tree-person-shape" x="' + x + '" y="' + y + '" width="' + personWidth +
        '" height="' + personHeight + '" rx="8"/>' +
        (image ? '<image href="' + esc(image) + '" xlink:href="' + esc(image) +
          '" referrerpolicy="no-referrer" x="' + (x + 9) + '" y="' + (y + 8) +
          '" width="38" height="50" preserveAspectRatio="xMidYMid slice"/>' : "") +
        text + dates;
      const nodeClass = 'family-diagram-person ogf-gender-' + esc(gender);
      const linked = clickable && data.reportPersonIds?.has(plainId(person.id)) === true;
      if (linked) {
        diagramLinkOverlays.push('<a class="family-diagram-link-overlay" href="#' + esc(anchor) +
          '" aria-label="' + esc(displayTitle(person)) + '" title="' + esc(displayTitle(person)) +
          '" style="left:' + (x / width * 100) + '%;top:' + (y / height * 100) +
          '%;width:' + (personWidth / width * 100) + '%;height:' + (personHeight / height * 100) + '%"></a>');
      }
      return '<g class="' + nodeClass + (linked ? ' family-diagram-person-clickable' : ' family-diagram-person-static') +
        '">' + nodeContent + '</g>';
    };

    const partnerGap = personWidth + gap;
    const partnerStart = center - ((partners.length * personWidth + Math.max(0, partners.length - 1) * gap) / 2);
    const partnerNodes = partners.map((person, index) => {
      const x = partnerStart + index * partnerGap;
      return { person, x, cx: x + personWidth / 2, cy: top + personHeight };
    });

    let childNodes = "", childPaths = "";
    children.forEach((person, index) => {
      const row = Math.floor(index / 3), col = index % 3;
      const rowCount = Math.min(3, children.length - row * 3);
      const rowWidth = rowCount * personWidth + (rowCount - 1) * gap;
      const x = (width - rowWidth) / 2 + col * (personWidth + gap);
      const y = childY + row * (personHeight + 34);
      const cx = x + personWidth / 2;
      childPaths += '<path d="M ' + center + ' ' + (familyY + familyRadius) + ' C ' +
        center + ' ' + (familyY + 28) + ', ' + cx + ' ' + (y - 28) + ', ' + cx + ' ' + y + '"/>';
      childNodes += personNode(person, x, y, data.reportPersonIds?.has(plainId(person.id)) === true);
    });
    const partnerPaths = partnerNodes.map(item =>
      '<path d="M ' + item.cx + ' ' + item.cy + ' C ' + item.cx + ' ' +
      (item.cy + 28) + ', ' + center + ' ' + (familyY - 28) + ', ' + center + ' ' + (familyY - familyRadius) + '"/>'
    ).join("");
    const familyMarker = '<circle class="ogf-tree-family-marker" cx="' + center +
      '" cy="' + familyY + '" r="' + familyRadius + '"/>';
    // Use the same metadata-driven Family title as OGF Tree (for example,
    // {$wife.name} & {$husband.name}); do not reconstruct partner names here.
    const familyTitleLines = wrapLabel(displayTitle(doc), 28, 2);
    const familyTitle = '<text class="ogf-tree-family-name" x="' + (center + 16) +
      '" y="' + (familyY + 4) + '" text-anchor="start">' +
      familyTitleLines.map((line, index) =>
        '<tspan x="' + (center + 16) + '" dy="' + (index ? 12 : 0) + '">' + esc(line) + '</tspan>'
      ).join("") + '</text>';

    return '<div class="family-diagram" role="group" aria-label="' + esc(t("Family relationship diagram")) +
      '"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' +
      esc(t("Family relationship diagram")) + '">' +
      '<g class="family-diagram-lines">' + partnerPaths + childPaths + '</g>' +
      partnerNodes.map(item => personNode(item.person, item.x, top, data.reportPersonIds?.has(plainId(item.person.id)) === true)).join("") +
      familyMarker + familyTitle + childNodes + '</svg>' + diagramLinkOverlays.join("") + '</div>';
  }  function recordMarkup(doc, roles, data) {
    let hasImage = false;
    try { hasImage = Boolean(app.getImageUrl?.(doc)); } catch (_) {}
    const isIndividual = doc.type === ((data.meta.tree || {}).individual_type || "Individual");
    const familyConfig = data.meta?.tree?.family || {};
    const familyRelationshipFields = doc.type === ((data.meta.tree || {}).family_type || "Family")
      ? [...configuredFields(familyConfig.partners), ...configuredFields(familyConfig.children)]
      : [];
    const excludedKeys = [
      ...(isIndividual ? configuredExcludedFields(data.meta) : []),
      ...familyRelationshipFields,
      ...(hasImage ? [...configuredImageFieldKeys(data.meta), ...(data.meta.image_caption ? [data.meta.image_caption] : [])] : [])
    ];
    const mapLinks = coordinateMapLinks(doc);
    const rows = recordEntries(doc, data.dictionary, excludedKeys).map(entry => {
      const mapUrl = mapLinks.get(entry.key);
      const mapLink = mapUrl ? ' <a class="reference-link map-link" href="' + escapeHtml(mapUrl) +
        '" target="_blank" rel="noopener noreferrer">Google Maps</a>' : "";
      return '<div class="field-row"><dt>' + escapeHtml(fieldLabel(entry.key, data.dictionary)) +
        '</dt><dd>' + formatValue(entry.value, data.byId, data.dictionary, data.reportRecordIds, entry.key, data.meta) +
        mapLink + "</dd></div>";
    }).join("");
    const roleLine = roles?.length
      ? '<p class="record-roles">' + roles.map(escapeHtml).join(" · ") + "</p>" : "";
    const isFamily = doc.type === ((data.meta.tree || {}).family_type || "Family");
    const familyDiagram = isFamily ? familyDiagramMarkup(doc, data) : "";
    const links = !isFamily && data.familyLinksByPerson?.get(plainId(doc.id));
    const navigation = links ? [
      ["Parents", links.parents], ["Spouses", links.spouses]
    ].map(([label, familyIds]) => {
      const targets = [...familyIds].filter(id => data.familyIds.has(id));
      return targets.length ? '<div class="person-navigation"><span>' + escapeHtml(t(label)) + ":</span> " +
        targets.map(id => '<a class="person-navigation-link" href="#' + escapeHtml(familyAnchor(id)) + '">' +
          escapeHtml(displayTitle(data.byId.get(id))) + "</a>").join(" · ") + "</div>" : "";
    }).join("") : "";
    const sourceBacklinks = doc.type === "Source"
      ? (data.sourceReferences?.get(plainId(doc.id)) || [])
      : [];
    const sourceNavigation = sourceBacklinks.length
      ? '<div class="source-navigation"><span>' + escapeHtml(t("Incoming references")) + ":</span> " +
        sourceBacklinks.map(target => '<a class="source-navigation-link" href="#' +
          escapeHtml(recordAnchor(target)) + '">' + escapeHtml(displayTitle(target)) + "</a>").join(" · ") +
        "</div>"
      : "";
    const anchor = recordAnchor(doc);
    const isIndividualRecord = doc.type === (data.meta?.tree?.individual_type || "Individual");
    const cardId = isIndividualRecord ? "" : ' id="' + escapeHtml(anchor) + '"';
    const headingId = isIndividualRecord ? ' id="' + escapeHtml(anchor) + '"' : "";
    return '<article class="record-card"' + cardId + '><div class="record-layout">' + imageMarkup(doc, data.meta, data.imageSources) +
      '<div class="record-content"><header><h3' + headingId + '>' + escapeHtml(displayTitle(doc)) +
      (personGenderSymbol(doc, data.meta) ? ' <span class="person-gender" aria-label="' +
        (personGenderSymbol(doc, data.meta) === "♂" ? "Male" : "Female") + '">' +
        personGenderSymbol(doc, data.meta) + '</span>' : "") +
      '</h3>' + roleLine + navigation + sourceNavigation + '</header>' + familyDiagram + '<dl class="record-fields">' + rows + "</dl></div></div></article>";
  }

  const printStyles = `
    @page { size: A4 landscape; margin: 11mm 12mm 13mm; }
    :root { --journal-surface: hsl(204, 33.3%, 97.1%); --journal-outline: hsl(207.7, 22.8%, 88.8%); --journal-text: hsl(211.4, 24.7%, 16.7%); --journal-muted: hsl(210, 12.1%, 42%); }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; color: var(--journal-text); background: #fff; font: 300 10pt/1.45 var(--font-body, "Poppins", "Outfit", system-ui, sans-serif); }
    main { width: 100%; }
    .person-gender { display: inline-block; margin-left: 1.5mm; font-size: .9em; font-weight: 500; vertical-align: baseline; }\n    .report-header { padding: 0 0 6mm; border-bottom: 1px solid var(--journal-outline); margin-bottom: 6mm; }
    .report-intro { min-height: 170mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; break-after: page; page-break-after: always; }
    .report-intro .intro-label { margin: 0 0 4mm; color: var(--action); font-size: 13pt; font-weight: 500; letter-spacing: .08em; text-transform: uppercase; }
    .report-intro h1 { margin: 0; color: var(--journal-text); font-size: 30pt; font-weight: 500; }
    .report-intro .intro-description { max-width: 150mm; margin: 7mm 0 0; color: var(--journal-muted); font-size: 13pt; line-height: 1.6; }
    .report-toc { break-after: page; page-break-after: always; }
    .toc-generations { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7mm 8mm; align-items: start; }
    .toc-generation { min-width: 0; break-inside: avoid; page-break-inside: avoid; }
    .toc-generation h3 { margin: 0 0 2mm; color: var(--accent); font-size: 10pt; }
    .toc-generation ol { margin: 0; padding-left: 5mm; }
    .toc-generation li { margin: 0 0 1.2mm; break-inside: avoid; }
    .toc-generation a, .project-link { color: var(--action); text-decoration: none; }
    .toc-generation a { text-decoration: underline; text-underline-offset: 1px; }
    .project-link { color: var(--action) !important; }
    .eyebrow { margin: 0 0 1.5mm; color: var(--action); text-transform: uppercase; letter-spacing: .12em; font-size: 7pt; font-weight: 600; }
    h1 { margin: 0; color: var(--journal-text); font-size: 21pt; font-weight: 500; }
    .report-header > p:not(.eyebrow) { margin: 1mm 0 0; font-size: 11pt; }
    .report-note { color: var(--journal-muted); font-size: 7.5pt !important; }
    h2 { margin: 0 0 3mm; padding-bottom: 1.5mm; border-bottom: 1px solid var(--journal-outline); color: var(--action); font-size: 12.5pt; font-weight: 500; break-after: avoid; page-break-after: avoid; }
    .record-card > .generation-heading { display: block; width: 100%; margin: 0 0 3mm; padding: 0 0 1.5mm; border-bottom: 1px solid var(--journal-outline); color: var(--action); font-size: 12.5pt; font-weight: 500; text-align: left; break-after: avoid; page-break-after: avoid; }
    h3 { margin: 0; color: var(--accent); font-size: 11.5pt; font-weight: 600; }
    .generation { margin: 0; }

    .proband-timeline { margin: 4mm 0 7mm; padding: 4mm; border: 1px solid var(--journal-outline); border-radius: 2mm; background: #fff; break-inside: auto; page-break-inside: auto; }
    .proband-timeline > h2 { margin-bottom: 1mm; }
    .timeline-intro { margin: 0 0 3mm; color: var(--journal-muted); font-size: 8pt; }
    .timeline-events { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2.5mm; align-items: stretch; }
    .timeline-event-card { position: relative; min-width: 0; padding: 2.5mm; border: 1px solid var(--journal-outline); border-top: 2px solid var(--action); border-radius: 1.5mm; background: var(--journal-surface); break-inside: avoid; page-break-inside: avoid; }
    .timeline-event-index { display: block; margin-bottom: 1mm; color: var(--action); font-size: 7pt; font-weight: 600; }
    .timeline-event-card h3 { margin: 0 0 1mm; font-size: 8.5pt; overflow-wrap: anywhere; }
    .timeline-event-date { display: block; margin-bottom: 1mm; color: var(--journal-text); font-size: 8pt; font-weight: 500; }
    .timeline-event-details { display: flex; flex-direction: column; gap: .5mm; color: var(--journal-muted); font-size: 7pt; overflow-wrap: anywhere; }
    .timeline-detail-label { font-weight: 500; }
    @media print { .proband-timeline { break-before: auto; page-break-before: auto; } }
    .generation-start { display: block; break-inside: avoid; page-break-inside: avoid; }
    .branch-start { break-inside: avoid; page-break-inside: avoid; }
    /* Let a pair flow across pages when its combined cards do not fit; each card remains indivisible. */
    .record-pair { break-inside: auto; page-break-inside: auto; break-after: auto; page-break-after: auto; }
    .record-pair.last-pair { break-after: auto; page-break-after: auto; }
    h1, h2 { break-after: avoid-page !important; page-break-after: avoid !important; }
    .generation-start > h2 { break-after: avoid-page !important; page-break-after: avoid !important; }
    .generation-start > .record-card { break-before: avoid-page !important; page-break-before: avoid !important; }
    /* Reports are standalone documents: suppress native disclosure markers that can leak into cards. */
    summary { display: block; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    summary::marker { content: ""; }
    details > summary { list-style: none; }
    .record-card { display: block; width: 100%; margin: 0 0 5mm; padding: 3.5mm; color: var(--journal-text); background: var(--journal-surface); border: 1px solid var(--journal-outline); border-radius: 2mm; break-inside: avoid; page-break-inside: avoid; }
    .record-layout { display: table; width: 100%; table-layout: fixed; }
    .record-image { display: table-cell; width: 28%; max-width: 28%; min-height: 72mm; margin: 0; padding-right: 6mm; vertical-align: top; }
    .record-image-placeholder { min-height: 72mm; }
    .record-image-empty { visibility: hidden; }
    .record-image img { display: block; width: 100%; max-height: 72mm; object-fit: contain; object-position: top center; }
    .image-caption { margin: 1.5mm 0 0; color: var(--journal-muted); font-size: 7pt; text-align: center; }
    .record-content { display: table-cell; width: 72%; min-width: 0; vertical-align: top; }
    .record-content header { display: block; margin: 0 0 1.5mm; padding: 0; border: 0; background: transparent; box-shadow: none; }
    .record-roles { margin: 1mm 0 0; color: var(--action); font-size: 8pt; }
    .family-diagram { position: relative; width: 100%; max-width: 160mm; margin: 3mm 0 2mm; break-inside: avoid; page-break-inside: avoid; }
    .family-diagram svg { display: block; width: 100%; height: auto; overflow: visible; }
    .family-diagram-lines path { fill: none; stroke: var(--auraOutline); stroke-width: 2; stroke-linecap: round; }
    .family-diagram-person, .family-diagram-family { text-decoration: none; }
    .family-diagram-person rect { fill: var(--treeNodeFace, #fff); stroke: var(--treeNeutralOutline, #aab0b5); stroke-width: 2.2; }
    .family-diagram-person.ogf-gender-male rect { stroke: var(--treeMaleOutline, #75b99a); stroke-width: 2.8; }
    .family-diagram-person.ogf-gender-female rect { stroke: var(--treeFemaleOutline, #d98ca4); stroke-width: 2.8; }
    .family-diagram-person.ogf-gender-unknown rect { stroke: var(--treeNeutralOutline, #aab0b5); stroke-width: 2.8; }
    .family-diagram .ogf-tree-person-name { fill: #111; font: 10.5px "Poppins", "Outfit", system-ui, sans-serif; font-weight: 400; text-anchor: middle; }\n    .family-diagram .ogf-tree-person-name.has-image { text-anchor: start; }
    .family-diagram .ogf-tree-person-dates { fill: var(--journal-muted); font: 8px "Poppins", "Outfit", system-ui, sans-serif; }
    .family-diagram .ogf-tree-family-name { fill: var(--journal-muted); font: 9px "Poppins", "Outfit", system-ui, sans-serif; }
    .family-diagram .ogf-tree-person-dates.has-image { text-anchor: start; }
    .family-diagram-link-overlay { cursor: pointer; }
    .family-diagram .family-diagram-person-clickable .ogf-tree-person-name { text-decoration: underline; text-decoration-color: var(--action); text-decoration-style: dotted; text-underline-offset: 2px; }
    .family-diagram-link-overlay { position: absolute; z-index: 2; display: block; background: transparent; cursor: pointer; }
    .family-diagram-link-overlay:focus-visible { outline: 2px solid var(--action); outline-offset: 1px; border-radius: 8px; }
    .family-diagram .ogf-tree-family-marker { fill: var(--treeFamilyOutline, #d9b84b); stroke: var(--treeFamilyOutline, #d9b84b); stroke-width: 1; }
    .family-diagram-person:hover rect { stroke-width: 4; }

    .person-navigation { display: flex; flex-wrap: wrap; gap: 1.5mm 2mm; margin-top: 1.2mm; color: var(--journal-muted); font-size: 8pt; }
    .person-navigation a, .reference-link { color: var(--action); text-decoration: underline; text-underline-offset: 1px; }
    .person-navigation a, .source-navigation a { font-weight: 500; }
    .source-navigation { display: flex; flex-wrap: wrap; gap: 1.5mm 2mm; margin-top: 1.2mm; color: var(--journal-muted); font-size: 8pt; }
    .source-navigation a { color: var(--action); text-decoration: underline; text-underline-offset: 1px; }
    .record-fields { margin: 0; }
    .field-row { display: grid; grid-template-columns: 27% minmax(0, 1fr); gap: 3mm; padding: 1.1mm 0; border-bottom: .2mm solid var(--journal-outline); break-inside: avoid; }
    .field-row:last-child { border-bottom: 0; }
    dt { color: var(--journal-muted); text-align: left; font-size: 7.2pt; font-weight: 400; }
    dd { min-width: 0; margin: 0; overflow-wrap: anywhere; white-space: pre-wrap; font-size: 10.5pt; line-height: 1.48; }
    .value-list { margin: 0; padding-left: 4mm; }
    .nested-fields { display: grid; gap: 1mm; }
    .nested-field { display: grid; grid-template-columns: 25% minmax(0, 1fr); gap: 2mm; }
    .nested-label { color: var(--journal-muted); font-size: 7.2pt; }
    .empty-value { color: var(--journal-muted); }
    .reference-id { color: var(--action); font: 8.5pt ui-monospace, SFMono-Regular, Menlo, monospace; }
    .reference-name { color: var(--journal-muted); }
    .relationships, .related-submitters, .related-sources { break-before: page; page-break-before: always; }
    .map-link { margin-left: 2mm; font-size: 8pt; }
    .section-intro, .empty-state { color: var(--journal-muted); font-size: 8.5pt; }
    footer { margin-top: 8mm; padding-top: 2mm; border-top: .2mm solid var(--journal-outline); color: var(--journal-muted); font-size: 7pt; }
    @media screen { body { padding: 12mm; } main { max-width: 1120px; margin: 0 auto; padding: 14mm; background: #fff; box-shadow: 0 3px 20px rgba(0,0,0,.08); } }
    @media print { html, body, .record-card { -webkit-print-color-adjust: exact; print-color-adjust: exact; } .record-card { box-shadow: none; } a { color: inherit; text-decoration: none; } }
  `;


  function buildProbandTimelineMarkup(proband, data) {
    const timeline = window.OGFTimeline;
    if (!timeline?.buildPersonTimeline) return "";
    const result = timeline.buildPersonTimeline({
      docs: app.getDocs?.() || [],
      meta: data.meta || app.getMeta?.() || {},
      dictionary: data.dictionary || app.getDictionary?.() || {},
      personId: proband.id
    });
    if (!result.person || !result.events.length) return "";
    const events = result.events.map((event, index) => {
      const details = (event.details || []).map(detail =>
        '<span class="timeline-detail"><span class="timeline-detail-label">' +
        escapeHtml(t(detail.label || "")) + '</span> ' + escapeHtml(String(detail.value || "").replace(/@([^@\s]+)@/g, (token, id) => { const target = data.byId?.get(id); return target ? displayTitle(target) : ""; })) + '</span>'
      ).join("");
      const date = event.showDate === false || !event.date ? "" :
        '<span class="timeline-event-date">' + escapeHtml(event.date) + '</span>';
      const label = event.showLabel === false || !event.label ? "" :
        '<h3>' + escapeHtml(event.label) + '</h3>';
      return '<article class="timeline-event-card timeline-event-' + escapeHtml(event.kind || "person") + '">' +
        '<span class="timeline-event-index">' + (index + 1) + '</span>' + label + date +
        (details ? '<div class="timeline-event-details">' + details + '</div>' : '') +
        '</article>';
    }).join("");
    return '<section class="proband-timeline" aria-label="' + escapeHtml(t("Person timeline")) + '">' +
      '<h2>' + escapeHtml(t("Person timeline")) + '</h2>' +
      '<p class="timeline-intro">' + escapeHtml(t("Chronological events in this person’s life and linked family records")) + '</p>' +
      '<div class="timeline-events">' + events + '</div></section>';
  }

  function insertProbandTimeline(markup, proband, data) {
    const timelineMarkup = buildProbandTimelineMarkup(proband, data);
    if (!timelineMarkup) return markup;
    const container = document.createElement("div");
    container.innerHTML = markup;
    const anchor = container.querySelector("#" + CSS.escape(personAnchor(proband.id)));
    const pair = anchor?.closest(".record-pair");
    if (!pair) return markup;
    pair.insertAdjacentHTML("afterend", timelineMarkup);
    return container.innerHTML;
  }

  function buildReportHtml(proband, data) {
    data.reportPersonIds = new Set([
      ...(data.additionalReportPersonIds || []),
      ...data.generations.flatMap(generation => generation.people.map(person => plainId(person.doc.id))),
      ...(data.relatedSpouses || []).map(person => plainId(person.id))
    ]);
    data.familyIds = new Set([...(data.families || []).map(family => plainId(family.id)), ...(data.additionalFamilyIds || [])]);
    data.reportRecordIds = new Set([
      ...data.reportPersonIds,
      ...data.familyIds,
      ...(data.additionalReportRecordIds || []),
      ...(data.submitters || []).map(doc => plainId(doc.id)),
      ...(data.sources || []).map(doc => plainId(doc.id))
    ]);
    const generationNames = ["Proband and siblings", "Parents", "Grandparents"];
    const tocMarkup = '<section class="report-toc"><h2>' + escapeHtml(t("Contents")) + '</h2><div class="toc-generations">' +
      data.generations.map(generation => {
        const headingSuffix = generationNames[generation.index]
          ? ' — ' + escapeHtml(t(generationNames[generation.index])) : "";
        return '<section class="toc-generation"><h3>' + escapeHtml(t("Generation")) + ' ' + (generation.index + 1) +
          headingSuffix + '</h3><ol>' +
          generation.people.map(person => '<li><a href="#' + escapeHtml(personAnchor(person.doc.id)) + '">' +
            escapeHtml(displayTitle(person.doc)) + '</a></li>').join("") +
          '</ol></section>';
      }).join("") + '</div></section>';

    const renderedFamilyIds = new Set();
    const renderedSpouseIds = new Set();
    let generationMarkup = data.generations.map((generation, index) => {
      const heading = generationNames[generation.index] ? t(generationNames[generation.index]) : "";
      const familyConfig = data.meta?.tree?.family || {};
      const partnerFields = configuredFields(familyConfig.partners);
      const partnersForFamily = family => fieldReferences(family, partnerFields);
      const generationPeople = generation.people;
      const familyList = (data.families || []).filter(family => !renderedFamilyIds.has(plainId(family.id)));
      const renderedCards = [];
      const renderPerson = (person, headingHtml = "") => {
        const doc = person.doc || person;
        const isRelatedSpouse = (data.relatedSpouses || []).some(spouse => plainId(spouse.id) === plainId(doc.id));
        const roles = person.roles || (isRelatedSpouse ? [t("Spouse")] : []);
        let markup = recordMarkup(doc, roles, data);
        if (headingHtml) markup = markup.replace(/(<article class="record-card"[^>]*>)/, '$1' + headingHtml);
        return markup;
      };
      const renderFamily = (family, addHeading) => {
        renderedFamilyIds.add(plainId(family.id));
        let markup = recordMarkup(family, [t("Family relationship record")], data);
        if (addHeading) {
          markup = markup.replace(/(<article class="record-card"[^>]*>)/,
            '$1<h2 class="generation-heading">' + escapeHtml(t("Family relationships")) + '</h2>');
        }
        return markup;
      };
      let generationHeadingAdded = false;
      let spouseHeadingAdded = false;
      let familyHeadingAdded = false;
      for (let personIndex = 0; personIndex < generationPeople.length; personIndex += 2) {
        const pair = generationPeople.slice(personIndex, personIndex + 2);
        const pairIds = new Set(pair.map(person => plainId(person.doc.id)));
        for (const person of pair) {
          const headingHtml = !generationHeadingAdded
            ? '<h2 class="generation-heading">' + escapeHtml(t("Generation")) + ' ' +
              (generation.index + 1) + (heading ? ' — ' + escapeHtml(heading) : "") + '</h2>'
            : "";
          renderedCards.push(renderPerson(person, headingHtml));
          generationHeadingAdded = true;
        }
        const pairFamilies = familyList.filter(family =>
          !renderedFamilyIds.has(plainId(family.id)) &&
          partnersForFamily(family).some(id => pairIds.has(id))
        );
        for (const family of pairFamilies) {
          const partnerIds = partnersForFamily(family);
          for (const id of partnerIds) {
            if (pairIds.has(id) || renderedSpouseIds.has(id)) continue;
            const spouse = (data.relatedSpouses || []).find(person => plainId(person.id) === id);
            if (!spouse) continue;
            renderedSpouseIds.add(id);
            const spouseHeading = !spouseHeadingAdded
              ? '<h2 class="generation-heading">' + escapeHtml(t("Spouses")) + '</h2>'
              : "";
            renderedCards.push(renderPerson(spouse, spouseHeading));
            spouseHeadingAdded = true;
          }
          renderedCards.push(renderFamily(family, !familyHeadingAdded));
          familyHeadingAdded = true;
        }
      }
      const pairs = [];
      for (let cardIndex = 0; cardIndex < renderedCards.length; cardIndex += 2) {
        pairs.push(renderedCards.slice(cardIndex, cardIndex + 2));
      }
      return '<section class="generation" data-generation="' + (generation.index + 1) + '">' +
        pairs.map((pair, pairIndex) =>
          '<div class="record-pair' + (index === data.generations.length - 1 && pairIndex === pairs.length - 1 ? ' last-pair' : '') + '">' +
          pair.join("") + '</div>'
        ).join("") + '</section>';
    }).join("");
    generationMarkup = insertProbandTimeline(generationMarkup, proband, data);
    const submitterMarkup = (data.submitters || []).length
      ? '<section class="related-submitters"><h2>' + escapeHtml(t("Submitters")) + '</h2>' +
        (data.submitters || []).map((doc, index) =>
          '<div class="record-pair' + (index === data.submitters.length - 1 ? ' last-pair' : '') + '">' +
          recordMarkup(doc, [t("Submitter")], data) + '</div>'
        ).join("") + '</section>'
      : "";
    const sourceMarkup = (data.sources || []).length
      ? '<section class="related-sources"><h2>' + escapeHtml(t("Sources")) + '</h2>' +
        (data.sources || []).map((doc, index) =>
          '<div class="record-pair' + (index === data.sources.length - 1 ? ' last-pair' : '') + '">' +
          recordMarkup(doc, [t("Source")], data) + '</div>'
        ).join("") + '</section>'
      : "";
    const title = displayTitle(proband);
    const themeTokens = ["--aura", "--onAura", "--auraVariant", "--onAuraVariant", "--auraSoft", "--onAuraSoft", "--auraOutline", "--action", "--onAction", "--actionSoft", "--onActionSoft", "--accent", "--onAccent", "--accentSoft", "--onAccentSoft", "--muted", "--font-body", "--treeNodeFace", "--treeNeutralOutline", "--treeMaleOutline", "--treeFemaleOutline", "--treeFamilyOutline", "--treePlaceholderOutline", "--treePlaceholderMark", "--treeFamilyText", "--treeMaleMark", "--treeFemaleMark"];
    const computedTheme = getComputedStyle(document.documentElement);
    const themeCss = ":root{" + themeTokens.map(token => {
      const value = computedTheme.getPropertyValue(token).trim();
      return value ? token + ":" + value : "";
    }).filter(Boolean).join(";") + "}";
    return '<!doctype html><html lang="' + escapeHtml(window.OGF_I18N?.language || data.meta.language || "en") + '">' +
      '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
      '<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Outfit:wght@300..600&display=swap" rel="stylesheet">' +
      "<title>" + escapeHtml(t("Ancestry book")) + " — " + escapeHtml(title) + "</title><style>" + themeCss + printStyles + "</style></head>" +
      '<body data-report-ready="false"><main>' +
      '<section class="report-intro"><p class="intro-label">' + escapeHtml(t("Proband")) + '</p><h1>' + escapeHtml(title) +
      '</h1><p class="intro-description">' + escapeHtml(t("is the person through whose eyes we begin to look at the family's history")) + '</p><p class="intro-description">' + escapeHtml(t("This book shows all of their direct ancestors")) + '</p></section>' +
      tocMarkup +
      '<header class="report-header"><p class="eyebrow"><a href="https://ameros.github.io/open-genealogy-format/" target="_blank" rel="noopener" class="project-link" style="text-decoration:none">Open Genealogy Format</a></p><p>' +
      escapeHtml(title) + '</p><p class="report-note">' + escapeHtml(t("Generations included")) + ": " + data.generations.length +
      ((data.siblingCounts?.total || 0) > 0 ? " · " + escapeHtml(t("Siblings shown: {shown} of {total}")
        .replace("{shown}", data.siblingCounts.shown).replace("{total}", data.siblingCounts.total)) : "") + "</p></header>" +
      generationMarkup + submitterMarkup + sourceMarkup +
      '<footer><a href="https://ameros.github.io/open-genealogy-format/" target="_blank" rel="noopener" class="project-link" style="text-decoration:none">' + escapeHtml(t("Generated from the current OGF project")) + "</a></footer></main><script>" +
      'const images = [...document.images];' +
      'for (const image of images) image.addEventListener("error", () => {' +
      'const fallback = image.dataset.fallbackSrc;' +
      'if (fallback && !image.dataset.fallbackTried) { image.dataset.fallbackTried = "true"; image.src = fallback; }' +
      '}, { once: true });' +
      'document.addEventListener("click", event => {' +
      'const link = event.target.closest?.("a"); if (!link || !link.getAttribute("href")?.startsWith("#")) return;' +
      'const target = document.getElementById(decodeURIComponent(link.getAttribute("href").slice(1))); if (!target) return;' +
      'event.preventDefault(); window.location.hash = link.getAttribute("href"); target.scrollIntoView();' +
      '});' +
      'window.addEventListener("load", async () => {' +
      'const imageTimeout = new Promise(resolve => setTimeout(resolve, 15000));' +
      'const htmlImagesReady = Promise.all(images.map(image => new Promise(resolve => {' +
      'if (image.complete) return resolve();' +
      'image.addEventListener("load", resolve, { once: true }); image.addEventListener("error", resolve, { once: true });' +
      '})));' +
      'const svgImageUrls = [...document.querySelectorAll("svg image")].map(image => image.getAttribute("href") || image.getAttributeNS("http://www.w3.org/1999/xlink", "href")).filter(Boolean);' +
      'const svgImagesReady = Promise.all(svgImageUrls.map(url => new Promise(resolve => {' +
      'const probe = new Image(); probe.onload = resolve; probe.onerror = resolve; probe.src = url;' +
      'if (probe.complete) resolve();' +
      '})));' +
      'await Promise.race([Promise.all([htmlImagesReady, svgImagesReady]), imageTimeout]);' +
      'await Promise.all(images.map(image => image.decode ? image.decode().catch(() => {}) : Promise.resolve()));' +
      'try { await document.fonts.ready; } catch (_) {}' +
      'document.body.dataset.reportImageCount = String(images.length + svgImageUrls.length);' +
      'document.body.dataset.reportReady = "true"; setTimeout(() => window.print(), 250);' +
      '});</script></body></html>';
  }

  function updateAvailability() {
    const selected = (app.getDocs?.() || []).find(doc => plainId(doc.id) === plainId(app.getSelectedId?.()));
    const individualType = (app.getMeta?.()?.tree || {}).individual_type || "Individual";
    button.disabled = !selected || selected.type !== individualType;
    button.title = button.disabled
      ? t("Select an Individual record to create an ancestry book")
      : t("Print this person's ancestry book or save it as PDF");
  }
  button.addEventListener("click", () => {
    if (!confirmPdfCompatibility()) return;
    const selected = (app.getDocs?.() || []).find(doc => plainId(doc.id) === plainId(app.getSelectedId?.()));
    const individualType = (app.getMeta?.()?.tree || {}).individual_type || "Individual";
    if (!selected || selected.type !== individualType) return;
    const popup = window.open("about:blank", "_blank");
    if (!popup) {
      window.alert(t("Please allow pop-ups to open the ancestry book."));
      return;
    }
    const data = buildAncestry(selected);
    popup.document.open();
    popup.document.write('<!doctype html><html><head><title>' + escapeHtml(t("Ancestry book")) +
      '</title></head><body style="font:14px sans-serif;padding:24px">' + escapeHtml(t("Preparing ancestry book…")) + '</body></html>');
    popup.document.close();
    (async () => {
      const familyConfig = app.getMeta?.()?.tree?.family || {};
      const familyPersonFields = [
        ...configuredFields(familyConfig.partners),
        ...configuredFields(familyConfig.children)
      ];
      const familyPeople = (data.families || []).flatMap(family =>
        fieldReferences(family, familyPersonFields).map(id => data.byId.get(id)).filter(Boolean));
      const individualType = app.getMeta?.()?.tree?.individual_type || "Individual";
      // Diagram nodes may reference Individuals outside the report card list.
      // Embed portraits for every known Individual to avoid missing SVG images.
      const diagramPeople = [...(data.byId?.values?.() || [])].filter(doc => doc?.type === individualType);
      const records = [
        ...diagramPeople,
        ...data.generations.flatMap(generation => generation.people.map(person => person.doc)),
        ...data.families,
        ...familyPeople,
        ...(data.relatedSpouses || []),
        ...(data.submitters || []),
        ...(data.sources || [])
      ];
      data.imageSources = new Map();
      const unique = [...new Map(records.map(doc => [plainId(doc.id), doc])).values()];
      await Promise.all(unique.map(async doc => {
        let url = null;
        try { url = app.getImageUrl?.(doc) || null; } catch (_) {}
        if (!url) return;
        try {
          let blob = await app.getCachedImageBlob?.(url);
          if (!blob?.size || !blob.type?.startsWith("image/")) {
            const displayUrl = app.getImageDisplayUrl?.(url) || url;
            const candidates = [...new Set([url, displayUrl].filter(Boolean))];
            for (const candidate of candidates) {
              try {
                const response = await fetch(candidate, candidate.startsWith("blob:")
                  ? undefined : { credentials: "same-origin" });
                if (!response.ok) continue;
                const candidateBlob = await response.blob();
                if (candidateBlob.size && candidateBlob.type?.startsWith("image/")) {
                  blob = candidateBlob;
                  break;
                }
              } catch (_) {}
            }
          }
          if (!blob?.size) return;
          const bytes = new Uint8Array(await blob.arrayBuffer());
          const mime = blob.type?.startsWith("image/") ? blob.type
            : bytes[0] === 0xff && bytes[1] === 0xd8 ? "image/jpeg"
            : bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 ? "image/png"
            : bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 ? "image/gif"
            : bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 ? "image/webp" : "";
          if (!mime) return;
          let binary = "";
          for (let offset = 0; offset < bytes.length; offset += 0x8000) {
            binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
          }
          data.imageSources.set(plainId(doc.id), "data:" + mime + ";base64," + btoa(binary));
        } catch (error) {
          console.debug("Could not embed report image:", error);
        }
      }));
      if (popup.closed) return;
      popup.document.open();
      popup.document.write(buildReportHtml(selected, data));
      popup.document.close();
      popup.focus();
    })();
  });
  document.getElementById("export-menu-btn")?.addEventListener("click", updateAvailability);
  window.addEventListener("ogf:data-updated", updateAvailability);
  updateAvailability();
  window.OGFAncestryReport = { buildAncestry, buildReportHtml, plainId, configuredFields, fieldReferences, isFirefoxMac, confirmPdfCompatibility };
})();
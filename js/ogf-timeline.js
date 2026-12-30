/*
 * OGF Person Timeline.
 * Builds a read-only chronological view from existing Individual and Family
 * records. It never writes timeline entries back to OGF data.
 */
(function (root) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';

  function scalarText(value) {
    if (value === undefined || value === null) return '';
    if (Array.isArray(value)) return value.map(scalarText).filter(Boolean).join(', ');
    if (typeof value === 'object') {
      if (Object.prototype.hasOwnProperty.call(value, 'value')) return scalarText(value.value);
      return '';
    }
    return String(value).trim();
  }

  function humanize(key) {
    return String(key || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
  }

  function fieldLabel(dictionary, path, key, groupPath) {
    const candidates = [
      groupPath && `${groupPath}.${key}`,
      groupPath && `${groupPath}_${key}`,
      path,
      key
    ].filter(Boolean);
    for (const candidate of candidates) {
      const info = dictionary && dictionary[candidate];
      if (info && typeof info === 'object' && info.label) return String(info.label);
      if (typeof info === 'string' && info) return info;
    }
    return humanize(key);
  }

  // Return date occurrences together with their containing object. A dotted
  // path such as `resi.date` naturally expands over every repeated `resi`
  // occurrence, preserving each occurrence's own sibling details.
  function resolvePathOccurrences(recordMap, path) {
    if (!recordMap || typeof recordMap !== 'object' || typeof path !== 'string' || !path.trim()) return [];
    const cleanPath = path.trim();
    const parts = cleanPath.split('.').filter(Boolean);
    if (!parts.length) return [];

    let current = [{ value: recordMap, context: recordMap, groupPath: '', fieldKey: '' }];
    for (let index = 0; index < parts.length; index++) {
      const part = parts[index];
      const next = [];
      for (const item of current) {
        const candidates = Array.isArray(item.value) ? item.value : [item.value];
        for (const candidate of candidates) {
          if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate) ||
              !Object.prototype.hasOwnProperty.call(candidate, part)) continue;
          const value = candidate[part];
          const groupPath = parts.slice(0, index).join('.');
          if (index === parts.length - 1) {
            const values = Array.isArray(value) && value.every(v => v === null || typeof v !== 'object') ? value : [value];
            values.forEach((entry, occurrenceIndex) => next.push({
              value: entry,
              context: candidate,
              groupPath,
              fieldKey: part,
              occurrenceIndex
            }));
          } else {
            next.push({ value, context: candidate, groupPath, fieldKey: part });
          }
        }
      }
      current = next;
      if (!current.length) break;
    }
    if (current.length) return current;

    // Compatibility with flattened field names (e.g. `resi_date`) when the
    // record stores the corresponding structured group as `resi: [...]`.
    const flatKey = parts.join('_');
    if (Object.prototype.hasOwnProperty.call(recordMap, flatKey)) {
      const value = recordMap[flatKey];
      const values = Array.isArray(value) && value.every(v => v === null || typeof v !== 'object') ? value : [value];
      return values.map((entry, occurrenceIndex) => ({
        value: entry, context: recordMap, groupPath: parts.slice(0, -1).join('.'),
        fieldKey: parts[parts.length - 1], occurrenceIndex, flatKey
      }));
    }

    // Older OGF/GEDCOM-derived projects may use a flattened key while the
    // repeated group is represented by an object/list in the same record.
    if (parts.length === 1) {
      const separator = cleanPath.indexOf('_');
      if (separator > 0) {
        const group = cleanPath.slice(0, separator);
        const child = cleanPath.slice(separator + 1);
        const groupValue = recordMap[group];
        const occurrences = Array.isArray(groupValue) ? groupValue : [groupValue];
        return occurrences.flatMap((occurrence, occurrenceIndex) => {
          if (!occurrence || typeof occurrence !== 'object' || Array.isArray(occurrence) ||
              !Object.prototype.hasOwnProperty.call(occurrence, child)) return [];
          return [{ value: occurrence[child], context: occurrence, groupPath: group, fieldKey: child, occurrenceIndex }];
        });
      }
    }
    return [];
  }

  // The timeline uses year and, when present, month/day for a more useful
  // horizontal position. Ranges use their first endpoint. The original date
  // expression is always retained for display.
  function extractTimelineYear(value) {
    const source = scalarText(value);
    if (!source) return null;
    let text = source.trim();
    text = text.replace(/^(?:ABT|CAL|EST|BEF|AFT|BET|FROM|TO)\s+/i, '');
    const edtf = text.match(/^([+-]?\d{3,4})(?=$|[-./?~%])/);
    if (edtf) {
      const year = Number(edtf[1]);
      return Number.isFinite(year) ? year : null;
    }
    const tokens = [...text.matchAll(/(?:^|\s)([+-]?\d{3,4})(?:\/\d{2,4})?(?=\s|$|[?~%])/g)];
    if (tokens.length) {
      const year = Number(tokens[0][1]);
      return Number.isFinite(year) ? year : null;
    }
    return null;
  }

  function extractTimelinePosition(value) {
    const source = scalarText(value);
    if (!source) return null;
    let text = source.trim().replace(/^(?:ABT|CAL|EST|BEF|AFT|BET|FROM|TO)\s+/i, '');
    text = text.split(/\s+(?:AND|TO)\s+/i, 1)[0].trim();
    const edtf = text.match(/^([+-]?\d{3,4})(?:-(\d{2})(?:-(\d{2}))?)?/);
    if (edtf) {
      const year = Number(edtf[1]);
      const month = edtf[2] ? Number(edtf[2]) : 7;
      const day = edtf[3] ? Number(edtf[3]) : 15;
      if (!Number.isFinite(year) || month < 1 || month > 12 || day < 1 || day > 31) return null;
      const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      const days = monthLengths[month - 1] + (month === 2 && year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 1 : 0);
      return year + ((month - 1) + (day - 1) / days) / 12;
    }
    const monthNumbers = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
    let gedcom = text.match(/^(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+([+-]?\d{3,4})(?:\/\d{2,4})?$/i);
    if (gedcom) {
      const day = Number(gedcom[1]);
      const month = monthNumbers[gedcom[2].toUpperCase()];
      const year = Number(gedcom[3]);
      const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      const days = monthLengths[month - 1] + (month === 2 && year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 1 : 0);
      if (day < 1 || day > days) return null;
      return year + ((month - 1) + (day - 1) / days) / 12;
    }
    gedcom = text.match(/^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+([+-]?\d{3,4})$/i);
    if (gedcom) {
      const year = Number(gedcom[2]);
      const month = monthNumbers[gedcom[1].toUpperCase()];
      return year + ((month - 1) + 0.5) / 12;
    }
    const year = extractTimelineYear(source);
    return year === null ? null : year + 0.5;
  }

  function contextDetails(occurrence, datePath, dictionary, explicitPlace) {
    const details = [];
    const context = occurrence.context || {};
    const contextIsRecord = occurrence.context === occurrence.recordMap;
    const groupPath = occurrence.groupPath || '';
    const dateKey = occurrence.fieldKey || '';
    const add = (key, value, labelPath) => {
      const text = scalarText(value);
      if (!text || details.some(item => item.key === key && item.value === text)) return;
      details.push({ key, label: fieldLabel(dictionary, labelPath || datePath, key, groupPath), value: text });
    };

    if (!contextIsRecord) {
      for (const [key, value] of Object.entries(context)) {
        if (key === dateKey || value === null ||
            (typeof value === 'object' && !Array.isArray(value) && !Object.prototype.hasOwnProperty.call(value, 'value'))) continue;
        add(key, value, groupPath ? `${groupPath}.${key}` : key);
      }
    } else {
      const flatKey = occurrence.flatKey || datePath.split('.').join('_');
      const separator = flatKey.lastIndexOf('_');
      if (separator > 0) {
        const prefix = flatKey.slice(0, separator + 1);
        for (const [key, value] of Object.entries(context)) {
          if (!key.startsWith(prefix) || key === flatKey || value === null ||
              (typeof value === 'object' && !Array.isArray(value) && !Object.prototype.hasOwnProperty.call(value, 'value'))) continue;
          const childKey = key.slice(prefix.length);
          add(childKey, value, key);
        }
      }
    }

    if (explicitPlace) {
      const placeOccurrences = resolvePathOccurrences(occurrence.recordMap, explicitPlace);
      const matching = placeOccurrences.find(item => item.context === occurrence.context) ||
        placeOccurrences.find(item => item.occurrenceIndex === occurrence.occurrenceIndex) || placeOccurrences[0];
      if (matching) {
        const place = scalarText(matching.value);
        if (place && !details.some(item => item.value === place)) add('place', place, explicitPlace);
      }
    }
    return details;
  }

  function extractReferences(value, records = []) {
    const values = Array.isArray(value) ? value : [value];
    return values.flatMap(item => {
      const text = scalarText(item);
      const docsById = new Map(records.filter(doc => doc && doc.id).map(doc => [doc.id, doc]));
      return (text.match(/@[^@\s]+@/g) || []).map(token => docsById.has(token) ? token : token.slice(1, -1));
    });
  }

  function collectConfiguredEvents(record, eventConfig, fallbackLabel, dictionary, kind) {
    if (!record || !eventConfig || typeof eventConfig !== 'object' || typeof eventConfig.date !== 'string') return { events: [], undated: 0 };
    const datePath = eventConfig.date.trim();
    if (!datePath) return { events: [], undated: 0 };
    const occurrences = resolvePathOccurrences(record.map || {}, datePath);
    const events = [];
    let undated = 0;
    for (const occurrence of occurrences) {
      const rawDate = scalarText(occurrence.value);
      if (!rawDate) continue;
      const year = extractTimelineYear(rawDate);
      const position = extractTimelinePosition(rawDate);
      if (year === null || position === null) { undated++; continue; }
      occurrence.recordMap = record.map || {};
      const details = contextDetails(occurrence, datePath, dictionary, eventConfig.place);
      let dynamicLabel = '';
      if (typeof eventConfig.event_field === 'string' && eventConfig.event_field.trim()) {
        const fieldPath = eventConfig.event_field.trim();
        const fieldOccurrences = resolvePathOccurrences(record.map || {}, fieldPath);
        const matchingField = fieldOccurrences.find(item => item.context === occurrence.context && item.occurrenceIndex === occurrence.occurrenceIndex) ||
          fieldOccurrences.find(item => item.context === occurrence.context);
        if (matchingField) dynamicLabel = scalarText(matchingField.value);
        if (!dynamicLabel && occurrence.context && typeof occurrence.context === 'object') {
          const siblingKey = fieldPath.split('.').pop();
          dynamicLabel = scalarText(occurrence.context[siblingKey]);
        }
        const labelKey = fieldPath.split('.').pop();
        for (let index = details.length - 1; index >= 0; index--) {
          if (details[index].key === labelKey) details.splice(index, 1);
        }
      }
      const label = dynamicLabel || scalarText(eventConfig.event_label);
      events.push({
        year,
        position,
        date: rawDate,
        label,
        showDate: true,
        showLabel: Boolean(label),
        details,
        kind: kind || 'person',
        sourceRecordId: record.id,
        relatedRecords: []
      });
    }
    return { events, undated };
  }

  function buildPersonTimeline({ docs, meta, dictionary, personId }) {
    const records = Array.isArray(docs) ? docs : [];
    const config = meta && meta.tree ? meta.tree : {};
    const legacy = config.relationships || (meta && meta.tree_relationships) || {};
    const legacyFamily = legacy.family || {};
    const individualType = config.individual_type || legacy.individual_type || 'Individual';
    const familyType = config.family_type || legacy.family_type || 'Family';
    const individualConfig = config.individual || {};
    const configuredFamily = config.family || {};
    const familyConfig = {
      ...configuredFamily,
      partners: Array.isArray(configuredFamily.partners) ? configuredFamily.partners : (legacyFamily.partner_fields || []),
      children: Array.isArray(configuredFamily.children) ? configuredFamily.children : (legacyFamily.child_fields || [])
    };
    const person = records.find(record => record && record.id === personId && record.type === individualType);
    if (!person) return { person: null, events: [], undated: 0, error: 'The selected Individual record could not be found.' };

    const events = [];
    let undated = 0;
    const add = result => { events.push(...result.events); undated += result.undated; };

    const configuredEvents = {};
    for (const key of ['birth', 'death', 'burial']) {
      if (individualConfig[key]) {
        configuredEvents[key] = collectConfiguredEvents(person, individualConfig[key], '', dictionary, 'person');
        add(configuredEvents[key]);
      } else {
        configuredEvents[key] = { events: [], undated: 0 };
      }
    }
    const hasConfiguredPath = (record, path) => {
      if (!record || !record.map || typeof path !== 'string' || !path.trim()) return false;
      return path.split('.').reduce((value, part) =>
        value && typeof value === 'object' && Object.prototype.hasOwnProperty.call(value, part)
          ? value[part] : undefined, record.map) !== undefined;
    };
    const isPresentMarker = value => value !== false && value !== 'false' && value !== 0 && value !== '0';
    const deathConfig = individualConfig.death || {};
    const deceasedField = typeof deathConfig.deceased_field === 'string' ? deathConfig.deceased_field.trim() : '';
    const deceasedValue = deathConfig.deceased_value === undefined || deathConfig.deceased_value === null
      ? '' : String(deathConfig.deceased_value);
    const markerValue = deceasedField
      ? deceasedField.split('.').reduce((value, part) => value && value[part], person.map)
      : undefined;
    const deceasedMarkerPresent = deceasedField && hasConfiguredPath(person, deceasedField) &&
      (deceasedValue !== ''
        ? markerValue !== null && markerValue !== undefined &&
          String(markerValue).trim().toLocaleLowerCase() === deceasedValue.trim().toLocaleLowerCase()
        : isPresentMarker(markerValue));
    const explicitDeathGroup = typeof deathConfig.date === 'string' && hasConfiguredPath(person, deathConfig.date);
    const addUndatedAnchor = (key, fallbackLabel, position) => {
      const eventConfig = individualConfig[key] || {};
      const label = scalarText(eventConfig.event_label) || fallbackLabel;
      events.push({
        year: Math.floor(position),
        position,
        date: '',
        label,
        showDate: false,
        showLabel: Boolean(label),
        details: [],
        kind: 'person',
        sourceRecordId: person.id,
        relatedRecords: [],
        undatedAnchor: true,
        anchorType: key
      });
    };
    const datedBirthEvents = (configuredEvents.birth.events || []).filter(event => event.showDate !== false);
    const datedDeathEvents = (configuredEvents.death.events || []).filter(event => event.showDate !== false);
    const datedPositions = events.filter(event => event.showDate !== false).map(event => event.position);
    const firstPosition = datedPositions.length ? Math.min(...datedPositions) : 0;
    const lastPosition = datedPositions.length ? Math.max(...datedPositions) : 1;
    if (!datedBirthEvents.length) addUndatedAnchor('birth', 'Birth', datedPositions.length ? firstPosition - 1 : 0);
    if (!datedDeathEvents.length && (deceasedMarkerPresent || explicitDeathGroup)) {
      addUndatedAnchor('death', 'Death', datedPositions.length ? lastPosition + 1 : 1);
    }
    const additionalDates = Array.isArray(individualConfig.additional_dates) ? individualConfig.additional_dates : [];
    additionalDates.forEach(item => add(collectConfiguredEvents(person, item, '', dictionary, 'person')));

    // Related children's deaths belong on this person's timeline only when
    // they fall within the selected parent's known lifetime. Unknown parent
    // boundaries remain open rather than being guessed.
    const parentBirthPositions = individualConfig.birth
      ? collectConfiguredEvents(person, individualConfig.birth, '', dictionary, 'person').events.map(event => event.position)
      : [];
    const parentDeathPositions = individualConfig.death
      ? collectConfiguredEvents(person, individualConfig.death, '', dictionary, 'person').events.map(event => event.position)
      : [];
    const parentBirthPosition = parentBirthPositions.length ? Math.min(...parentBirthPositions) : null;
    const parentDeathPosition = parentDeathPositions.length ? Math.max(...parentDeathPositions) : null;
    const childDeathFitsParentLifetime = event =>
      (parentBirthPosition === null || event.position >= parentBirthPosition) &&
      (parentDeathPosition === null || event.position <= parentDeathPosition);
    const subjectBirthPosition = parentBirthPosition;
    const subjectDeathPosition = parentDeathPosition;
    const relatedDeathFitsSubjectLifetime = event =>
      (subjectBirthPosition === null || event.position >= subjectBirthPosition) &&
      (subjectDeathPosition === null || event.position <= subjectDeathPosition);

    const partnerFields = Array.isArray(familyConfig.partners) ? familyConfig.partners : [];
    const childFields = Array.isArray(familyConfig.children) ? familyConfig.children : [];
    const families = records.filter(record => record && record.type === familyType);
    const childBirthKeys = new Set();
    const childDeathKeys = new Set();
    const spouseDeathKeys = new Set();
    const relatedFamilyIds = new Set();

    const partnerDisplayName = (family, partnerId) => {
      const partner = records.find(record => record.id === partnerId && record.type === individualType);
      if (!partner) return '';
      for (const field of partnerFields) {
        if (!extractReferences(family.map?.[field], records).includes(partnerId)) continue;
        const contextual = root.OGFApp?.getContextualReferenceTitle?.(family, field, partner);
        if (contextual) return scalarText(contextual);
      }
      return scalarText(root.OGFApp?.getRecordTitle?.(partner)) || scalarText(partner.map?.name) || partnerId;
    };

    for (const family of families) {
      const partnerIds = [...new Set(partnerFields.flatMap(field => extractReferences(family.map?.[field], records)))];
      if (!partnerIds.includes(personId)) continue;
      relatedFamilyIds.add(family.id);

      if (familyConfig.marriage) {
        const marriage = collectConfiguredEvents(family, familyConfig.marriage, '', dictionary, 'marriage');
        marriage.events.forEach(event => {
          event.relatedRecords = partnerIds.filter(id => id !== personId).map(id => {
            const partnerName = partnerDisplayName(family, id);
            return partnerName ? { id, label: `Open ${partnerName}` } : null;
          }).filter(Boolean);
          const spouseNames = partnerIds.filter(id => id !== personId).map(id => {
            return partnerDisplayName(family, id);
          }).filter(Boolean);
          if (spouseNames.length) {
            event.details.unshift({ key: 'spouse', label: 'Spouse', value: spouseNames.join(', ') });
          }
        });
        add(marriage);
      }
      if (familyConfig.divorce) {
        const divorce = collectConfiguredEvents(family, familyConfig.divorce, '', dictionary, 'divorce');
        divorce.events.forEach(event => {
          const spouseNames = partnerIds.filter(id => id !== personId).map(id => {
            return partnerDisplayName(family, id);
          }).filter(Boolean);
          if (spouseNames.length) event.details.unshift({ key: 'spouse', label: 'Spouse', value: spouseNames.join(', ') });
        });
        add(divorce);
      }

      // A spouse's death is an event in the selected person's family timeline.
      // Deduplicate spouses who appear in more than one linked Family record.
      for (const spouseId of partnerIds.filter(id => id !== personId)) {
        const spouse = records.find(record => record.id === spouseId && record.type === individualType);
        if (!spouse || spouseDeathKeys.has(spouseId) || !individualConfig.death) continue;
        spouseDeathKeys.add(spouseId);
        const death = collectConfiguredEvents(spouse, individualConfig.death, '', dictionary, 'spouse');
        const inLifetimeDeaths = death.events.filter(relatedDeathFitsSubjectLifetime);
        const spouseName = scalarText(root.OGFApp?.getRecordTitle?.(spouse)) || scalarText(spouse.map?.name) || spouse.id;
        inLifetimeDeaths.forEach(event => {
          event.label = scalarText(individualConfig.spouse_death_event_label);
          event.showLabel = Boolean(event.label);
          event.showDate = true;
          event.details.unshift({ key: 'spouse', label: 'Spouse', value: spouseName });
          event.relatedRecords = [{ id: spouse.id, label: `Open ${spouseName}` }];
          event.familyId = family.id;
        });
        add({ events: inLifetimeDeaths, undated: death.undated });
      }

      const childIds = [...new Set(childFields.flatMap(field => extractReferences(family.map?.[field], records)))];
      for (const childId of childIds) {
        const child = records.find(record => record.id === childId && record.type === individualType);
        if (!child) continue;
        const childName = scalarText(root.OGFApp?.getRecordTitle?.(child)) || scalarText(child.map?.name) || child.id;
        if (!childBirthKeys.has(childId) && individualConfig.birth) {
          childBirthKeys.add(childId);
          const birth = collectConfiguredEvents(child, individualConfig.birth, '', dictionary, 'child');
          birth.events.forEach(event => {
            event.label = scalarText(individualConfig.children_birth_event_label);
            event.showLabel = Boolean(event.label);
          event.showDate = true;
            event.details.unshift({ key: 'child', label: 'Child', value: childName });
            event.relatedRecords = [{ id: child.id, label: `Open ${childName}` }];
            event.familyId = family.id;
          });
          add(birth);
        }

        if (!childDeathKeys.has(childId) && individualConfig.death) {
          childDeathKeys.add(childId);
          const death = collectConfiguredEvents(child, individualConfig.death, '', dictionary, 'child');
          const inLifetimeDeaths = death.events.filter(childDeathFitsParentLifetime);
          inLifetimeDeaths.forEach(event => {
            event.label = scalarText(individualConfig.children_death_event_label);
            event.showLabel = Boolean(event.label);
          event.showDate = true;
            event.details.unshift({ key: 'child', label: 'Child', value: childName });
            event.relatedRecords = [{ id: child.id, label: `Open ${childName}` }];
            event.familyId = family.id;
          });
          add({ events: inLifetimeDeaths, undated: death.undated });
        }
      }
    }

    // When the selected Individual is a child in a configured Family record,
    // include the deaths of their parents if those dates fall within the
    // selected child's known lifetime.
    const parentDeathKeys = new Set();
    for (const family of families) {
      const childIds = [...new Set(childFields.flatMap(field => extractReferences(family.map?.[field], records)))];
      if (!childIds.includes(personId)) continue;
      const parentIds = [...new Set(partnerFields.flatMap(field => extractReferences(family.map?.[field], records)))];
      for (const parentId of parentIds) {
        if (parentDeathKeys.has(parentId) || !individualConfig.death) continue;
        const parent = records.find(record => record && record.id === parentId && record.type === individualType);
        if (!parent) continue;
        parentDeathKeys.add(parentId);
        const death = collectConfiguredEvents(parent, individualConfig.death, '', dictionary, 'parent');
        const parentName = scalarText(root.OGFApp?.getRecordTitle?.(parent)) || scalarText(parent.map?.name) || parent.id;
        const inLifetimeDeaths = death.events.filter(relatedDeathFitsSubjectLifetime);
        inLifetimeDeaths.forEach(event => {
          event.label = scalarText(individualConfig.parents_death_event_label);
          event.showLabel = Boolean(event.label);
          event.showDate = true;
          event.details.unshift({ key: 'parent', label: 'Parent', value: parentName });
          event.relatedRecords = [{ id: parent.id, label: `Open ${parentName}` }];
          event.familyId = family.id;
        });
        add({ events: inLifetimeDeaths, undated: death.undated });
      }
    }

    // Reposition undated life-span anchors only after every related event has
    // been collected. In particular, an undated death belongs after dated
    // events for children/partners shown on this timeline, not beside Birth.
    const timelineDatedPositions = events
      .filter(event => !event.undatedAnchor && event.showDate !== false && Number.isFinite(event.position))
      .map(event => event.position);
    const timelineFirstPosition = timelineDatedPositions.length ? Math.min(...timelineDatedPositions) : 0;
    const timelineLastPosition = timelineDatedPositions.length ? Math.max(...timelineDatedPositions) : 1;
    events.filter(event => event.undatedAnchor && event.anchorType === 'birth')
      .forEach(event => { event.position = timelineDatedPositions.length ? timelineFirstPosition - 1 : 0; event.year = Math.floor(event.position); });
    events.filter(event => event.undatedAnchor && event.anchorType === 'death')
      .forEach(event => { event.position = timelineDatedPositions.length ? timelineLastPosition + 1 : 1; event.year = Math.floor(event.position); });

    // Stable sorting preserves configured/document order when dates have the
    // same year-level precision and no month/day component.
    events.sort((a, b) => a.position - b.position);
    return { person, events, undated, relatedFamilyCount: relatedFamilyIds.size };
  }

  function createSvgElement(name, attributes, text) {
    const element = document.createElementNS(NS, name);
    Object.entries(attributes || {}).forEach(([key, value]) => element.setAttribute(key, String(value)));
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function initViewer() {
    const app = root.OGFApp;
    const d3 = root.d3;
    const modal = document.getElementById('person-timeline-modal');
    if (!app || !d3 || !modal) return;

    const title = document.getElementById('person-timeline-title');
    const closeButton = document.getElementById('close-person-timeline-btn');
    const zoomInButton = document.getElementById('person-timeline-zoom-in');
    const zoomOutButton = document.getElementById('person-timeline-zoom-out');
    const fitButton = document.getElementById('person-timeline-fit');
    const svgNode = document.getElementById('person-timeline-svg');
    const canvas = document.getElementById('person-timeline-canvas');
    const status = document.getElementById('person-timeline-status');
    const details = document.getElementById('person-timeline-details');
    const svg = d3.select(svgNode);
    let zoom = null;
    let contentGroup = null;
    let currentEvents = [];
    let opener = null;

    function close() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      if (opener && typeof opener.focus === 'function') opener.focus();
    }

    function formatTimelineDate(value, meta) {
      if (!value) return '';
      const phrasing = root.OGFDatePhrasing;
      if (phrasing && typeof phrasing.explainDate === 'function') {
        return phrasing.explainDate(value, meta || {}) || value;
      }
      return value;
    }

    function showEventDetails(event, meta) {
      details.replaceChildren();
      details.hidden = false;
      const heading = document.createElement('div');
      heading.className = 'timeline-detail-heading';
      const headingText = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = event.label;
      const date = document.createElement('span');
      date.textContent = event.showDate && event.date ? formatTimelineDate(event.date, meta) : '';
      headingText.append(name);
      if (date.textContent) headingText.append(date);
      const closeDetails = document.createElement('button');
      closeDetails.type = 'button';
      closeDetails.className = 'icon-button';
      closeDetails.setAttribute('aria-label', 'Close event details');
      closeDetails.title = 'Close event details';
      closeDetails.textContent = '×';
      closeDetails.addEventListener('click', () => { details.hidden = true; });
      heading.append(headingText, closeDetails);
      details.appendChild(heading);

      if (event.details && event.details.length) {
        const list = document.createElement('dl');
        list.className = 'timeline-detail-list';
        event.details.forEach(item => {
          const wrapper = document.createElement('div');
          const dt = document.createElement('dt');
          const dd = document.createElement('dd');
          dt.textContent = item.label;
          dd.textContent = item.value;
          wrapper.append(dt, dd);
          list.appendChild(wrapper);
        });
        details.appendChild(list);
      }
      if (event.relatedRecords && event.relatedRecords.length) {
        const links = document.createElement('div');
        links.className = 'timeline-related-links';
        event.relatedRecords.forEach(item => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'secondary';
          button.textContent = item.label;
          button.addEventListener('click', () => {
            close();
            app.selectRecord(item.id);
          });
          links.appendChild(button);
        });
        details.appendChild(links);
      }
    }

    function fitToView() {
      if (!zoom || !contentGroup || !svgNode || !currentEvents.length) return;
      const bounds = contentGroup.node().getBBox();
      const rect = svgNode.getBoundingClientRect();
      if (!rect.width || !rect.height || !bounds.width || !bounds.height) return;
      // On phones, fitting the entire chronological width makes long-lived
      // timelines almost unreadably small. Fit to the available height instead;
      // the horizontal extent remains pannable/zoomable with the existing D3
      // gestures and +/- controls. Desktop keeps the full-timeline fit.
      const isNarrowViewport = window.matchMedia('(max-width: 760px)').matches;
      const heightScale = (rect.height - 48) / bounds.height;
      const widthScale = (rect.width - 48) / bounds.width;
      const scale = Math.min(isNarrowViewport ? heightScale : Math.min(widthScale, heightScale), 1.2);
      const x = (rect.width - bounds.width * scale) / 2 - bounds.x * scale;
      const y = (rect.height - bounds.height * scale) / 2 - bounds.y * scale;
      svg.transition().duration(220).call(zoom.transform, d3.zoomIdentity.translate(x, y).scale(Math.max(0.02, scale)));
    }

    function drawTimeline(events, meta) {
      svg.selectAll('*').remove();
      details.hidden = true;
      currentEvents = events;
      if (!events.length) {
        svgNode.setAttribute('viewBox', '0 0 900 420');
        const empty = createSvgElement('text', { x: 450, y: 210, 'text-anchor': 'middle', class: 'timeline-empty-text' }, 'No dated events to display');
        svgNode.appendChild(empty);
        zoom = null;
        contentGroup = null;
        return;
      }

      const datedEvents = events.filter(event => event.showDate !== false);
      const minYear = datedEvents.length ? Math.min(...datedEvents.map(event => event.year)) : 0;
      const maxYear = datedEvents.length ? Math.max(...datedEvents.map(event => event.year)) : 0;
      const minPosition = Math.min(...events.map(event => event.position));
      const maxPosition = Math.max(...events.map(event => event.position));
      const span = Math.max(1, maxPosition - minPosition);
      const width = Math.min(50000, Math.max(1100, events.length * 190, span * 22 + 240));
      const cardWidth = 168;
      const cardBaseHeight = 108;
      const detailLineHeight = 15;
      const maxDetailChars = 22;
      const wrapDetail = value => {
        const words = String(value || '').trim().split(/\s+/).filter(Boolean);
        const lines = [];
        let line = '';
        words.forEach(word => {
          // Split unusually long words too; SVG text must never run outside its card.
          while (word.length > maxDetailChars) {
            if (line) { lines.push(line); line = ''; }
            lines.push(word.slice(0, maxDetailChars));
            word = word.slice(maxDetailChars);
          }
          if (!word) return;
          const candidate = line ? `${line} ${word}` : word;
          if (candidate.length > maxDetailChars && line) {
            lines.push(line);
            line = word;
          } else line = candidate;
        });
        if (line) lines.push(line);
        return lines.length ? lines : [''];
      };
      const left = 120;
      const right = width - 120;
      const xFor = position => maxPosition === minPosition ? width / 2 : left + ((position - minPosition) / (maxPosition - minPosition)) * (right - left);

      const laneEnds = [];
      const placed = events.map(event => {
        const x = xFor(event.position);
        let lane = laneEnds.findIndex(end => x - end >= cardWidth + 20);
        if (lane < 0) lane = laneEnds.length;
        laneEnds[lane] = x + cardWidth + 20;
        const detailLines = (event.details || []).slice(0, 3).flatMap(detail => wrapDetail(detail.value));
        const cardHeight = Math.max(cardBaseHeight, 59 + detailLines.length * detailLineHeight + 10);
        return { ...event, x, lane, detailLines, cardHeight };
      });
      const topRows = Math.ceil(laneEnds.length / 2);
      const bottomRows = Math.floor(laneEnds.length / 2);
      const rowHeights = Array.from({ length: Math.max(topRows, bottomRows) }, (_, row) => {
        const rowEvents = placed.filter(event => Math.floor(event.lane / 2) === row);
        return Math.max(cardBaseHeight, ...rowEvents.map(event => event.cardHeight));
      });
      const rowOffset = row => rowHeights.slice(0, row).reduce((sum, value) => sum + value + 26, 0);
      const axisY = 150 + rowOffset(topRows);
      const height = axisY + 150 + rowOffset(bottomRows);
      svgNode.setAttribute('viewBox', `0 0 ${width} ${height}`);

      contentGroup = svg.append('g').attr('class', 'person-timeline-content');
      const axis = contentGroup.append('g').attr('class', 'timeline-axis');
      axis.append('line').attr('x1', left - 30).attr('x2', right + 30).attr('y1', axisY).attr('y2', axisY);
      const step = span <= 12 ? 1 : span <= 80 ? 10 : span <= 250 ? 25 : 50;
      const tickStart = Math.ceil(minYear / step) * step;
      const positionsByYear = new Map();
      datedEvents.forEach(event => {
        if (!positionsByYear.has(event.year)) positionsByYear.set(event.year, []);
        positionsByYear.get(event.year).push(event.position);
      });
      for (let year = tickStart; datedEvents.length && year <= maxYear; year += step) {
        const yearPositions = positionsByYear.get(year) || [];
        const representativePosition = yearPositions.length
          ? yearPositions.reduce((sum, value) => sum + value, 0) / yearPositions.length
          : year + 0.5;
        const tickPosition = Math.max(minPosition, Math.min(maxPosition, representativePosition));
        const x = xFor(tickPosition);
        axis.append('line').attr('x1', x).attr('x2', x).attr('y1', axisY - 7).attr('y2', axisY + 7);
        axis.append('text').attr('x', x).attr('y', axisY + 27).attr('text-anchor', 'middle').text(year);
      }

      placed.forEach(event => {
        const isTop = event.lane % 2 === 0;
        const row = Math.floor(event.lane / 2);
        const cardY = isTop
          ? axisY - 20 - rowOffset(row) - event.cardHeight
          : axisY + 48 + rowOffset(row);
        const cardX = Math.max(8, Math.min(width - cardWidth - 8, event.x - cardWidth / 2));
        const connectorEnd = isTop ? cardY + event.cardHeight : cardY;
        const group = contentGroup.append('g')
          .attr('class', `timeline-event timeline-event-${event.kind}`)
          .attr('tabindex', 0)
          .attr('role', 'button')
          .attr('aria-label', [event.showLabel ? event.label : '', event.date, ...(event.details || []).map(item => `${item.label}: ${item.value}`)].filter(Boolean).join(', '))
          .on('click', () => {
            svg.selectAll('.timeline-event').classed('selected', false);
            group.classed('selected', true);
            showEventDetails(event, meta);
          })
          .on('keydown', function () {
            if (d3.event.key === 'Enter' || d3.event.key === ' ') {
              d3.event.preventDefault();
              group.dispatch('click');
            }
          });
        group.append('line').attr('class', 'timeline-event-connector')
          .attr('x1', event.x).attr('x2', event.x).attr('y1', axisY).attr('y2', connectorEnd);
        group.append('circle').attr('class', 'timeline-event-point').attr('cx', event.x).attr('cy', axisY).attr('r', 7);
        group.append('rect').attr('class', 'timeline-event-card')
          .attr('x', cardX).attr('y', cardY).attr('width', cardWidth).attr('height', event.cardHeight).attr('rx', 9);
        if (event.showLabel && event.label) {
          group.append('text').attr('class', 'timeline-event-title')
            .attr('x', cardX + 10).attr('y', cardY + 20).text(event.label.length > 23 ? `${event.label.slice(0, 21)}…` : event.label);
        }
        if (event.showDate !== false && event.date) {
          const displayDate = formatTimelineDate(event.date, meta);
          group.append('text').attr('class', 'timeline-event-date')
            .attr('x', cardX + 10).attr('y', cardY + (event.showLabel && event.label ? 39 : 20))
            .text(displayDate.length > 23 ? `${displayDate.slice(0, 21)}…` : displayDate);
        }
        // Keep compact cards readable: show values only, one per line.
        // Field names remain available in the expanded event-details panel.
        const detailStartY = cardY + (event.showLabel && event.label ? 59 : 40);
        event.detailLines.forEach((line, lineIndex) => {
          group.append('text').attr('class', 'timeline-event-detail')
            .attr('x', cardX + 10).attr('y', detailStartY + lineIndex * detailLineHeight)
            .text(line);
        });
      });

      zoom = d3.zoom().scaleExtent([0.02, 5]).on('zoom', () => contentGroup.attr('transform', d3.event.transform));
      svg.call(zoom).on('dblclick.zoom', null);
      fitToView();
    }

    function open(personId, sourceButton) {
      const result = buildPersonTimeline({
        docs: app.getDocs(), meta: app.getMeta(), dictionary: app.getDictionary(), personId
      });
      if (!result.person) return;
      opener = sourceButton || document.activeElement;
      const personTitle = app.getRecordTitle(result.person) || personId;
      title.textContent = `Person timeline · ${personTitle}`;
      const ownCount = result.events.length;
      drawTimeline(result.events, app.getMeta());
      status.textContent = `Events: ${ownCount} · Linked families: ${result.relatedFamilyCount || 0}` +
        (result.undated ? ` · Unpositioned date values: ${result.undated}` : '') +
        (!ownCount ? ' · Dated events: none configured or available' : '');
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      closeButton.focus();
      requestAnimationFrame(fitToView);
    }

    closeButton.addEventListener('click', close);
    modal.addEventListener('click', event => { if (event.target === modal) close(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && modal.classList.contains('open')) close();
    });
    zoomInButton.addEventListener('click', () => { if (zoom) svg.transition().duration(160).call(zoom.scaleBy, 1.25); });
    zoomOutButton.addEventListener('click', () => { if (zoom) svg.transition().duration(160).call(zoom.scaleBy, 0.8); });
    fitButton.addEventListener('click', fitToView);
    window.addEventListener('resize', () => { if (modal.classList.contains('open')) fitToView(); });
    root.OGFTimeline = { open, close, buildPersonTimeline: args => buildPersonTimeline(args) };
  }

  const api = { buildPersonTimeline, extractTimelineYear, extractTimelinePosition, resolvePathOccurrences };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && root.document) {
    if (root.OGFApp) initViewer();
    else root.addEventListener('DOMContentLoaded', initViewer, { once: true });
  }
})(typeof window !== 'undefined' ? window : globalThis);

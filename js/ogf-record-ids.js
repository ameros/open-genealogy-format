(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.OGFRecordIds = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const GEDCOM_PREFIXES = Object.freeze({
    Individual: "I",
    Family: "F",
    Source: "S",
    Repository: "R",
    Submitter: "U"
  });

  function parseNumericId(id) {
    const match = String(id ?? "").trim().match(/^(@)?(.*?)(\d+)(@)?$/);
    if (!match || match[1] !== match[4]) return null;
    return {
      prefix: match[2],
      leading: match[1] || "",
      trailing: match[4] || "",
      number: Number(match[3]),
      width: match[3].length
    };
  }

  function patternSignature(pattern) {
    return `${pattern.leading}|${pattern.prefix}|${pattern.trailing}`;
  }

  function getTypeSlug(type) {
    return String(type || "record")
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
  }

  function getTypeNamePrefixDetails(type, prefix) {
    const slug = getTypeSlug(type);
    const lower = String(prefix).toLowerCase();
    for (const separator of ["-", "_", ""]) {
      if (lower !== slug + separator) continue;
      const word = String(prefix).slice(0, String(prefix).length - separator.length);
      const casing = word === word.toUpperCase()
        ? "upper"
        : word[0] === word[0].toUpperCase()
          ? "title"
          : "lower";
      return { separator, casing };
    }
    return null;
  }

  function applyCase(value, casing) {
    if (casing === "upper") return value.toUpperCase();
    if (casing === "title") return value.charAt(0).toUpperCase() + value.slice(1);
    return value.toLowerCase();
  }

  function inferGlobalConvention(docs) {
    const parsed = (docs || [])
      .filter(doc => doc && doc.type && doc.id != null)
      .map(doc => ({ type: String(doc.type), pattern: parseNumericId(doc.id) }))
      .filter(item => item.pattern);

    const gedcomEvidence = parsed.filter(({ type, pattern }) =>
      GEDCOM_PREFIXES[type] &&
      pattern.prefix === GEDCOM_PREFIXES[type] &&
      pattern.leading === pattern.trailing
    );
    const gedcomStyles = new Set(gedcomEvidence.map(({ pattern }) =>
      `${pattern.leading}|${pattern.trailing}`
    ));
    if (gedcomStyles.size === 1 && gedcomEvidence.length) {
      const pattern = gedcomEvidence[0].pattern;
      return { kind: "gedcom", leading: pattern.leading, trailing: pattern.trailing };
    }

    const fullNameEvidence = parsed
      .map(item => ({ ...item, details: getTypeNamePrefixDetails(item.type, item.pattern.prefix) }))
      .filter(item => item.details);
    if (fullNameEvidence.length) {
      const signatures = new Set(fullNameEvidence.map(({ pattern, details }) =>
        `${details.separator}|${details.casing}|${pattern.leading}|${pattern.trailing}`
      ));
      if (signatures.size === 1) {
        const sample = fullNameEvidence[0];
        return {
          kind: "type-name",
          separator: sample.details.separator,
          casing: sample.details.casing,
          leading: sample.pattern.leading,
          trailing: sample.pattern.trailing
        };
      }
    }
    return null;
  }

  function patternForType(type, docs) {
    const typed = (docs || [])
      .filter(doc => doc && String(doc.type) === String(type) && doc.id != null)
      .map(doc => parseNumericId(doc.id))
      .filter(Boolean);

    if (typed.length) {
      const signatures = new Set(typed.map(patternSignature));
      if (signatures.size !== 1) {
        const global = inferGlobalConvention(docs);
        if (global?.kind === "gedcom" && GEDCOM_PREFIXES[type]) {
          const prefix = GEDCOM_PREFIXES[type];
          const leading = global.leading;
          const trailing = global.trailing;
          const matchingWidths = typed
            .filter(item => item.prefix === prefix && item.leading === leading && item.trailing === trailing)
            .map(item => item.width);
          return {
            prefix,
            leading,
            trailing,
            width: matchingWidths.length ? Math.max(...matchingWidths) : 1
          };
        }
        if (global?.kind === "type-name") {
          return {
            prefix: applyCase(getTypeSlug(type), global.casing) + global.separator,
            leading: global.leading,
            trailing: global.trailing,
            width: 1
          };
        }
        const prefix = GEDCOM_PREFIXES[type] || getTypeSlug(type);
        return { prefix, leading: "@", trailing: "@", width: 1 };
      }
      const pattern = typed[0];
      return {
        prefix: pattern.prefix,
        leading: pattern.leading,
        trailing: pattern.trailing,
        width: Math.max(...typed.map(item => item.width))
      };
    }

    const global = inferGlobalConvention(docs);
    if (global?.kind === "gedcom" && GEDCOM_PREFIXES[type]) {
      return {
        prefix: GEDCOM_PREFIXES[type],
        leading: global.leading,
        trailing: global.trailing,
        width: 1
      };
    }
    if (global?.kind === "type-name") {
      const slug = getTypeSlug(type);
      return {
        prefix: applyCase(slug, global.casing) + global.separator,
        leading: global.leading,
        trailing: global.trailing,
        width: 1
      };
    }

    const gedcomPrefix = GEDCOM_PREFIXES[type];
    if (gedcomPrefix) {
      return { prefix: gedcomPrefix, leading: "@", trailing: "@", width: 1 };
    }
    return {
      prefix: getTypeSlug(type),
      leading: "@",
      trailing: "@",
      width: 1
    };
  }

  function resetCounters(counters) {
    if (!counters || typeof counters !== "object") return;
    for (const key of Object.keys(counters)) delete counters[key];
  }

  function nextRecordId(type, docs, counters = Object.create(null)) {
    const records = Array.isArray(docs) ? docs : [];
    const pattern = patternForType(type, records);
    const counterKey = `${type}|${patternSignature(pattern)}`;
    let highest = Number(counters[counterKey] || 0);

    for (const doc of records) {
      if (String(doc?.type) !== String(type)) continue;
      const existing = parseNumericId(doc?.id);
      if (!existing || patternSignature(existing) !== patternSignature(pattern)) continue;
      highest = Math.max(highest, existing.number);
    }

    let next = highest + 1;
    let candidate = "";
    const existingIds = new Set(records.map(doc => String(doc?.id ?? "")));
    do {
      candidate = `${pattern.leading}${pattern.prefix}${String(next).padStart(pattern.width, "0")}${pattern.trailing}`;
      if (existingIds.has(candidate)) next += 1;
      else break;
    } while (true);

    counters[counterKey] = next;
    return candidate;
  }

  return { nextRecordId, resetCounters, parseNumericId, inferGlobalConvention };
});

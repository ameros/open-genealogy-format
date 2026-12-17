/* Chronological sort helpers for GEDCOM-style dates and EDTF values.
 * These helpers never rewrite source data; they only derive a sortable point.
 */
(function (root) {
  "use strict";

  const MONTHS = {
    JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
    JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
    JANUARY: 1, FEBRUARY: 2, MARCH: 3, APRIL: 4, JUNE: 6,
    JULY: 7, AUGUST: 8, SEPTEMBER: 9, OCTOBER: 10, NOVEMBER: 11, DECEMBER: 12,
    STY: 1, LUT: 2, MAR: 3, KWI: 4, MAJ: 5, CZE: 6,
    LIP: 7, SIE: 8, WRZ: 9, PAZ: 10, LIS: 11, GRU: 12
  };

  function datePoint(year, month = 1, day = 1) {
    if (!Number.isInteger(year) || year < 1 || year > 9999) return null;
    if (!Number.isInteger(month) || month < 1 || month > 12) return null;
    if (!Number.isInteger(day) || day < 1 || day > 31) return null;
    const time = Date.UTC(year, month - 1, day);
    const date = new Date(time);
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
    return time;
  }

  function parseSingleDate(input) {
    let value = String(input ?? "").trim().toUpperCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
    if (!value) return null;
    value = value.replace(/^@#D[A-Z]+@\s*/, "").replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
    value = value.replace(/^(?:ABT|ABOUT|CAL|EST|INT|CIRCA|CA\.?|APPROX\.?|~|\?)\s+/, "").trim();

    // EDTF extended years are not useful for ordinary genealogy sorting.
    // Uncertainty/approximation suffixes are intentionally ignored.
    value = value.replace(/[?~%]+$/g, "");

    // EDTF / ISO: YYYY, YYYY-MM, YYYY-MM-DD (including season codes 21–24).
    let match = value.match(/^([0-9]{4})(?:-([0-9]{2})(?:-([0-9]{2}))?)?$/);
    if (match) {
      const year = Number(match[1]);
      let month = match[2] ? Number(match[2]) : 6;
      const day = match[3] ? Number(match[3]) : 1;
      if (month >= 21 && month <= 24) month = (month - 20) * 3;
      return datePoint(year, month, day);
    }

    // GEDCOM: 25 NOV 1976, NOV 1976, 1976; dual-year notation uses first year.
    match = value.match(/^(?:(\d{1,2})\s+)?([A-Z]{3,9})\s+(\d{3,4})(?:\/\d{2,4})?$/);
    if (match && MONTHS[match[2]]) return datePoint(Number(match[3]), MONTHS[match[2]], match[1] ? Number(match[1]) : 1);
    match = value.match(/^(\d{1,2})\s+([A-Z]{3})\s+(\d{3,4})(?:\/\d{2,4})?$/);
    if (match && MONTHS[match[2]]) return datePoint(Number(match[3]), MONTHS[match[2]], Number(match[1]));
    match = value.match(/^(\d{3,4})(?:\/\d{2,4})?$/);
    if (match) return datePoint(Number(match[1]), 1, 1);

    // Numeric day/month/year forms sometimes occur in hand-authored OGF files.
    match = value.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{3,4})$/);
    if (match) return datePoint(Number(match[3]), Number(match[2]), Number(match[1]));
    return null;
  }

  function toSortValue(input) {
    if (input === null || input === undefined || input === "") return null;
    if (Array.isArray(input)) {
      const values = input.map(toSortValue).filter(value => value !== null);
      return values.length ? Math.min(...values) : null;
    }
    if (typeof input === "object") {
      if (Object.prototype.hasOwnProperty.call(input, "value")) return toSortValue(input.value);
      return null;
    }

    let value = String(input).trim();
    if (!value) return null;
    value = value.replace(/^\s*@#D[A-Z]+@\s*/i, "");

    // GEDCOM ranges: use the midpoint, so a range is placed between its bounds.
    let match = value.match(/^BET\s+(.+?)\s+AND\s+(.+)$/i) || value.match(/^FROM\s+(.+?)\s+TO\s+(.+)$/i);
    if (match) {
      const start = parseSingleDate(match[1]);
      const end = parseSingleDate(match[2]);
      if (start !== null && end !== null) return (start + end) / 2;
      return start ?? end;
    }

    // EDTF intervals: closed intervals use their midpoint; open intervals use
    // the known endpoint. A single slash in a date string is not an interval.
    match = value.match(/^(.+?)\s*\/\s*(.+)$/);
    if (match) {
      const start = match[1] === ".." ? null : parseSingleDate(match[1]);
      const end = match[2] === ".." ? null : parseSingleDate(match[2]);
      if (start !== null && end !== null) return (start + end) / 2;
      return start ?? end;
    }

    match = value.match(/^(BEF|BEFORE|AFT|AFTER)\s+(.+)$/i);
    if (match) {
      const boundary = parseSingleDate(match[2]);
      if (boundary === null) return null;
      // Place boundary qualifiers immediately before/after their stated date.
      const offset = 1;
      return boundary + (/^(?:BEF|BEFORE)$/i.test(match[1]) ? -offset : offset);
    }
    match = value.match(/^(ABT|ABOUT|CAL|EST|INT|CIRCA)\s+(.+)$/i);
    if (match) return parseSingleDate(match[2]);
    match = value.match(/^(FROM|TO)\s+(.+)$/i);
    if (match) return parseSingleDate(match[2]);
    return parseSingleDate(value);
  }

  root.OGFDateSort = Object.freeze({ toSortValue, parseSingleDate });
  if (typeof module !== "undefined" && module.exports) module.exports = root.OGFDateSort;
})(typeof window !== "undefined" ? window : globalThis);

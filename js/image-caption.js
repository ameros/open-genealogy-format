// Resolve the optional image-caption field configured in @meta@. The caption
// is presentation-only: it is read from the record and never changes its data.
function getConfiguredImageCaption(record, configuredField) {
  if (typeof configuredField !== "string" || !configuredField.trim() || !record?.map) return null;
  const value = record.map[configuredField.trim()];
  if (value === null || value === undefined || typeof value === "object") return null;
  const caption = String(value);
  return caption.trim() ? caption : null;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { getConfiguredImageCaption };
}

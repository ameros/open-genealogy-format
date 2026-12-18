// OGV adapter for report generators.
// Report modules consume this contract rather than depending on Viewer internals.
(() => {
  "use strict";

  const app = window.OGFApp;
  if (!app) return;

  window.OGFReportContext = Object.freeze({
    getDocs: () => app.getDocs?.() || [],
    getMeta: () => app.getMeta?.() || {},
    getDictionary: () => app.getDictionary?.() || {},
    getRecordTitle: doc => app.getRecordTitle?.(doc),
    getGenderClass: person => app.getGenderClass?.(person) || "unknown",
    getSelectedId: () => app.getSelectedId?.(),
    getImageUrl: doc => app.getImageUrl?.(doc) || null,
    getImageDisplayUrl: url => app.getImageDisplayUrl?.(url) || url,
    getCachedImageBlob: url => app.getCachedImageBlob?.(url) || null,
    translate: value => window.OGF_I18N?.translate?.(value) || value,
    dictionaryLabel: (key, fallback) =>
      window.OGF_I18N?.dictionaryLabel?.(key, fallback) || fallback,
    get language() {
      return window.OGF_I18N?.language || "en";
    }
  });
})();

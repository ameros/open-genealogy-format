/* OGF palette preferences. Light/dark appearance follows the browser style. */
(() => {
  'use strict';

  const STORAGE_KEY = 'ogf.viewer.appearance.v1';
  const THEMES = new Set(['greens-n-roses', 'arboreal', 'meadow']);
  const root = document.documentElement;
  const systemScheme = window.matchMedia?.('(prefers-color-scheme: dark)');

  function normalizeTheme(theme) {
    // Migrate preferences saved by the initial two-theme preview.
    if (theme === 'classic') return 'greens-n-roses';
    if (theme === 'botanical') return 'greens-n-roses';
    return THEMES.has(theme) ? theme : 'greens-n-roses';
  }

  function readTheme() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return normalizeTheme(saved.theme);
    } catch (_) {
      return 'greens-n-roses';
    }
  }

  function apply(theme, persist = true) {
    const selectedTheme = normalizeTheme(theme);
    const dark = Boolean(systemScheme?.matches);
    root.dataset.colorTheme = selectedTheme;
    // CSS continues to use one resolved mode; the browser preference is the authority.
    root.dataset.colorMode = dark ? 'dark' : 'light';

    const themeSelect = document.getElementById('ogf-color-theme');
    if (themeSelect) themeSelect.value = selectedTheme;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', dark ? '#20272d' : '#ffffff');

    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: selectedTheme })); }
      catch (_) { /* Storage restrictions must not break the viewer. */ }
    }
  }

  let selectedTheme = readTheme();
  apply(selectedTheme, false);

  document.addEventListener('DOMContentLoaded', () => {
    const themeSelect = document.getElementById('ogf-color-theme');
    themeSelect?.addEventListener('change', () => {
      selectedTheme = normalizeTheme(themeSelect.value);
      apply(selectedTheme);
    });
    systemScheme?.addEventListener?.('change', () => apply(selectedTheme, false));
  });
})();

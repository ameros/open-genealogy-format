/* OGF Viewer interface language support.
 * Language files are maintained by the project; no machine translation is used.
 * Only application-interface strings are translated. Project data is never rewritten.
 */
(function () {
  const LANGUAGE_INDEX_URL = "defaults/languages.json";
  const FALLBACK_LANGUAGE = "en";
  const STORAGE_KEY = "ogf-viewer-language";
  const FLAGS = {
    en: { flag: "🇬🇧", label: "English" },
    pl: { flag: "🇵🇱", label: "Polski" },
    fr: { flag: "🇫🇷", label: "Français" },
    es: { flag: "🇪🇸", label: "Español" },
    it: { flag: "🇮🇹", label: "Italiano" },
    de: { flag: "🇩🇪", label: "Deutsch" },
    nl: { flag: "🇳🇱", label: "Nederlands" },
    no: { flag: "🇳🇴", label: "Norsk" },
    da: { flag: "🇩🇰", label: "Dansk" },
    sv: { flag: "🇸🇪", label: "Svenska" },
    cs: { flag: "🇨🇿", label: "Čeština" }
  };
  let translations = {};
  let dictionaryLabels = {};
  let dictionaryDescriptions = {};
  let currentLanguage = FALLBACK_LANGUAGE;
  let languageList = [{ code: "en", name: "English" }];
  let observer = null;
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();

  function translate(value) {
    if (typeof value !== "string") return value;
    if (Object.prototype.hasOwnProperty.call(translations, value)) return translations[value];
    // Record-type tabs include live counts, so translate the label and preserve the count.
    const countedTab = value.match(/^(Individuals|Families|Sources|Repositories|Submitters|All)\s*\((\d+)\)$/);
    if (countedTab) {
      const translatedLabel = translations[countedTab[1]] || countedTab[1];
      return `${translatedLabel} (${countedTab[2]})`;
    }
    if (value.startsWith("Editing ") && Object.prototype.hasOwnProperty.call(translations, "Editing")) {
      return translations["Editing"] + value.slice("Editing".length);
    }
    return value;
  }

  function rememberAttribute(element, attr, value) {
    let values = originalAttributes.get(element);
    if (!values) { values = new Map(); originalAttributes.set(element, values); }
    if (!values.has(attr)) values.set(attr, value);
    return values.get(attr);
  }

  function translateElement(element) {
    if (!(element instanceof Element) || element.closest("[data-ogf-no-i18n],#yaml-editor,#viewer-help-content,.record-card,.record-list-item,.tree-node,.network-node,.timeline-event")) return;
    const translationKey = element.getAttribute("data-ogf-i18n");
    if (translationKey) {
      const translated = translate(translationKey);
      if (element.textContent !== translated) element.textContent = translated;
      return;
    }
    for (const attr of ["title", "aria-label", "placeholder"]) {
      const value = element.getAttribute(attr);
      if (value !== null) {
        const source = rememberAttribute(element, attr, value);
        const translated = translate(source);
        if (value !== translated) element.setAttribute(attr, translated);
      }
    }
    for (const child of element.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        if (!originalText.has(child)) originalText.set(child, child.nodeValue);
        const source = originalText.get(child);
        const trimmed = source.trim();
        if (!trimmed) continue;
        const translated = translate(trimmed);
        const leading = source.match(/^\s*/)?.[0] || "";
        const trailing = source.match(/\s*$/)?.[0] || "";
        const next = leading + translated + trailing;
        if (child.nodeValue !== next) child.nodeValue = next;
      } else if (child.nodeType === Node.ELEMENT_NODE && !child.matches("i,svg,path")) {
        translateElement(child);
      }
    }
  }

  function applyTranslations() {
    if (!document.body) return;
    translateElement(document.body);
    document.documentElement.lang = currentLanguage;
    const activeDetails = FLAGS[currentLanguage] || { flag: "🌐", label: currentLanguage };
    const currentFlag = document.getElementById("viewer-language-current-flag");
    if (currentFlag) currentFlag.textContent = activeDetails.flag;
    document.querySelectorAll("#viewer-language-switcher [data-language]").forEach(button => {
      const active = button.dataset.language === currentLanguage;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("active", active);
    });
  }

  async function loadLanguage(code) {
    if (!languageList.some(item => item.code === code)) code = FALLBACK_LANGUAGE;
    try {
      const response = await fetch(new URL(`languages/${code}.json`, document.baseURI), { cache: "no-store" });
      if (!response.ok) throw new Error(`Could not load language file ${code}.json`);
      const data = await response.json();
      if (!data.translations || typeof data.translations !== "object") throw new Error(`Invalid language file ${code}.json`);
      translations = data.translations;
      dictionaryLabels = data.dictionaryLabels && typeof data.dictionaryLabels === "object" ? data.dictionaryLabels : {};
      dictionaryDescriptions = data.dictionaryDescriptions && typeof data.dictionaryDescriptions === "object" ? data.dictionaryDescriptions : {};
      currentLanguage = code;
    } catch (error) {
      console.warn("Could not load OGF interface language; using English.", error);
      translations = {};
      dictionaryLabels = {};
      dictionaryDescriptions = {};
      currentLanguage = FALLBACK_LANGUAGE;
    }
    applyTranslations();
    // Notify application renderers that language-dependent dynamic labels must
    // be regenerated from their canonical English keys (not their old text).
    document.dispatchEvent(new CustomEvent("ogf:language-changed", { detail: { language: currentLanguage } }));
    try { localStorage.setItem(STORAGE_KEY, currentLanguage); } catch (_) { /* storage may be unavailable */ }
  }

  // Project metadata may choose the Viewer language when a YAML project is
  // opened. Unknown or missing codes are deliberately ignored so the user's
  // current Viewer preference is preserved.
  async function setProjectLanguage(value) {
    const raw = String(value ?? "").trim().toLowerCase();
    if (!raw) return false;
    const candidates = [raw, raw.split(/[-_]/)[0]];
    const match = candidates.find(code => languageList.some(item => item.code === code));
    if (!match) return false;
    await loadLanguage(match);
    return true;
  }

  function buildSwitcher() {
    const host = document.getElementById("viewer-language-switcher");
    if (!host) return;
    host.replaceChildren();
    languageList.forEach(item => {
      const details = FLAGS[item.code] || { flag: "🌐", label: item.name };
      const button = document.createElement("button");
      button.type = "button";
      button.className = "viewer-language-flag";
      button.dataset.language = item.code;
      button.innerHTML = `<span class="language-flag-icon" aria-hidden="true">${details.flag}</span><span>${details.label}</span><span class="language-check" aria-hidden="true">✓</span>`;
      button.title = `${details.label} (${item.code.toUpperCase()})`;
      button.setAttribute("aria-label", details.label);
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        loadLanguage(item.code);
        const menu = document.getElementById("viewer-language-menu");
        const menuButton = document.getElementById("viewer-language-menu-btn");
        if (menu) menu.hidden = true;
        if (menuButton) menuButton.setAttribute("aria-expanded", "false");
      });
      host.appendChild(button);
    });
  }

  async function initialize() {
    try {
      const response = await fetch(new URL(LANGUAGE_INDEX_URL, document.baseURI), { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data.languages) && data.languages.length) languageList = data.languages;
      }
    } catch (error) {
      console.warn("Could not discover OGF languages; using English.", error);
    }
    buildSwitcher();
    observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "characterData") {
          const node = record.target;
          if (!originalText.has(node)) originalText.set(node, node.nodeValue);
          const source = originalText.get(node);
          const trimmed = source.trim();
          if (trimmed) {
            const next = (source.match(/^\s*/)?.[0] || "") + translate(trimmed) + (source.match(/\s*$/)?.[0] || "");
            if (node.nodeValue !== next) node.nodeValue = next;
          }
        } else if (record.type === "childList") {
          record.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE) translateElement(node);
            else if (node.nodeType === Node.TEXT_NODE) {
              if (!originalText.has(node)) originalText.set(node, node.nodeValue);
              const source = originalText.get(node), trimmed = source.trim();
              if (trimmed) node.nodeValue = (source.match(/^\s*/)?.[0] || "") + translate(trimmed) + (source.match(/\s*$/)?.[0] || "");
            }
          });
        } else if (record.type === "attributes") translateElement(record.target);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["title", "aria-label", "placeholder"] });
    let preferred = FALLBACK_LANGUAGE;
    try { preferred = localStorage.getItem(STORAGE_KEY) || FALLBACK_LANGUAGE; } catch (_) { /* storage may be unavailable */ }
    await loadLanguage(preferred);
  }

  const ready = new Promise(resolve => {
    const start = () => initialize().then(resolve);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
  });
  window.OGF_I18N = {
    ready,
    translate,
    loadLanguage,
    setProjectLanguage,
    dictionaryLabel(key, fallback) { return dictionaryLabels[key] || fallback || key; },
    dictionaryDescription(key, fallback) { return dictionaryDescriptions[key] || fallback || ""; },
    get language() { return currentLanguage; },
    get languages() { return languageList.slice(); }
  };
})();

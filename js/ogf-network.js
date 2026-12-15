(() => {
  'use strict';
  const app = window.OGFApp;
  const d3 = window.d3;
  const button = document.getElementById('tree-view-btn');
  const overlay = document.getElementById('source-network-overlay');
  const svgNode = document.getElementById('source-network-svg');
  const inspector = document.getElementById('source-network-inspector');
  const status = document.getElementById('source-network-status');
  if (!app || !d3 || !button || !overlay || !svgNode) return;

  const svg = d3.select(svgNode);
  const root = svg.append('g').attr('class', 'source-network-root');
  let simulation = null;
  let zoom = null;
  let selectedId = null;
  let visibleNodes = [];
  let visibleLinks = [];
  let currentDocs = [];
  let docsById = new Map();
  let cachedReferenceIndex = null;
  let cachedGraphIndex = null;

  const t = (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), window.OGF_I18N?.translate(key) || key);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const plainId = value => {
    const s = String(value ?? '').trim();
    if (!s) return '';
    return s.startsWith('@') && s.endsWith('@') ? s.slice(1, -1) : s;
  };
  const fullId = value => {
    const s = String(value ?? '').trim();
    if (!s) return '';
    return s.startsWith('@') && s.endsWith('@') ? s : `@${s.replace(/^@|@$/g, '')}@`;
  };
  const labelFor = doc => app.getRecordTitle?.(doc) || doc.map?.titl || doc.map?.name || doc.id;
  // Source Network consumes the shared, cached reference index. It does not
  // inspect field names or recursively rescan records when the graph is opened.
  function buildIndex() {
    const referenceIndex = app.getReferenceIndex?.();
    if (referenceIndex && referenceIndex === cachedReferenceIndex && cachedGraphIndex) {
      docsById = referenceIndex.docsById;
      return cachedGraphIndex;
    }
    currentDocs = (app.getDocs?.() || []).filter(doc =>
      doc && ['Individual', 'Family', 'Source'].includes(doc.type));
    docsById = referenceIndex?.docsById || new Map(currentDocs.map(doc => [doc.id, doc]));
    const edges = [];
    const sourceRecords = new Map();
    const sourceDocs = new Set(currentDocs.filter(doc => doc.type !== 'Source').map(doc => doc.id));

    for (const [sourceId, occurrences] of (referenceIndex?.bySource || new Map()).entries()) {
      if (!sourceDocs.has(sourceId)) continue;
      for (const ref of occurrences) {
        const target = docsById.get(ref.targetId);
        if (target?.type !== 'Source') continue;
        const sourceRecord = docsById.get(sourceId);
        const edge = {
          source: ref.targetId,
          target: sourceId,
          label: ref.path,
          group: { path: ref.path, fields: [] }
        };
        // Preserve the graph's existing group annotations where the citation
        // is stored in a nested object. Flattened keys remain generic and are
        // identified by their actual field path rather than guessed names.
        if (sourceRecord?.map && ref.path.includes('.')) {
          const parts = ref.path.replace(/\[\d+\]/g, '').split('.');
          let parent = sourceRecord.map;
          for (const part of parts.slice(0, -1)) parent = parent && parent[part];
          if (parent && typeof parent === 'object' && !Array.isArray(parent)) {
            edge.group.fields = Object.entries(parent)
              .filter(([key, value]) => key !== parts.at(-1) && !['id', 'type'].includes(key) && value != null)
              .flatMap(([key, value]) => {
                const values = Array.isArray(value) ? value : [value];
                const readable = values.filter(item => item == null || typeof item !== 'object')
                  .map(item => String(item ?? '').trim()).filter(Boolean);
                return readable.length ? [{ key: key.replace(/_/g, ' '), value: readable.join(', ') }] : [];
              });
          }
        }
        edges.push(edge);
        if (!sourceRecords.has(ref.targetId)) sourceRecords.set(ref.targetId, []);
        sourceRecords.get(ref.targetId).push(sourceId);
      }
    }
    cachedReferenceIndex = referenceIndex || null;
    cachedGraphIndex = { edges, sourceRecords };
    return cachedGraphIndex;
  }

  function setAvailability() {
    const selected = (app.getDocs?.() || []).find(doc => doc.id === app.getSelectedId?.());
    const canOpen = !!selected && ['Individual', 'Family', 'Source'].includes(selected.type);
    button.hidden = !canOpen;
    button.disabled = !canOpen;
    if (selected?.type === 'Source') button.title = t('Open source network');
    else if (selected && ['Individual', 'Family'].includes(selected.type)) button.title = t('Open family tree / source network');
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-label', button.title);
  }

  function graphForRecord(recordId) {
    const { edges } = buildIndex();
    const record = docsById.get(recordId);
    if (!record) return { nodes: [], links: [] };
    const selectedSourceIds = new Set();
    if (record.type === 'Source') selectedSourceIds.add(record.id);
    else edges.filter(edge => edge.target === record.id).forEach(edge => selectedSourceIds.add(edge.source));

    if (!selectedSourceIds.size) return { nodes: [{ id: record.id, doc: record }], links: [] };

    // Show selected source(s), all records citing them, and preserve the
    // selected record as the focus. Recomputing from source references lets
    // users move from a person to a source and then to other cited people.
    const includedEdges = edges.filter(edge => selectedSourceIds.has(edge.source));
    const nodeIds = new Set(selectedSourceIds);
    includedEdges.forEach(edge => nodeIds.add(edge.target));
    nodeIds.add(record.id);
    const nodes = [...nodeIds].map(id => docsById.get(id)).filter(Boolean)
      .map(doc => ({ id: doc.id, doc, type: doc.type, label: labelFor(doc) }));
    const links = includedEdges.map(edge => ({ ...edge, id: `${edge.source}->${edge.target}:${edge.label}` }));
    return { nodes, links };
  }

  function renderInspector(node) {
    if (!node?.doc) {
      inspector.innerHTML = `<div class="source-network-empty">${escapeHtml(t('Select a node to inspect its connections.'))}</div>`;
      document.getElementById('source-network-open-record').disabled = true;
      return;
    }
    const related = visibleLinks.filter(link => link.source === node.id || link.target === node.id);
    const doc = node.doc;
    inspector.innerHTML = `
      <div class="source-network-node-type">${escapeHtml(doc.type)}</div>
      <h3>${escapeHtml(labelFor(doc))}</h3>
      <div class="source-network-record-id">${escapeHtml(doc.id)}</div>
      <p>${escapeHtml(t('Source connections: {count}', { count: related.length }))}</p>
      <div class="source-network-relationships">
        ${related.map(link => {
          const otherId = link.source === node.id ? link.target : link.source;
          const other = docsById.get(otherId);
          const relation = link.source === node.id ? t('Incoming reference') : t('Outgoing reference');
          const group = link.group?.fields || [];
          const groupMarkup = group.length
            ? `<dl class="source-network-group">${group.map(field => `<div><dt>${escapeHtml(field.key)}</dt><dd>${escapeHtml(field.value)}</dd></div>`).join('')}</dl>`
            : `<small class="source-network-group-empty">${escapeHtml(t('Reference field: {path}', { path: link.label }))}</small>`;
          return `<div><span>${escapeHtml(relation)}</span><strong>${escapeHtml(other ? labelFor(other) : otherId)}</strong><small>${escapeHtml(other?.type || '')}</small>${groupMarkup}</div>`;
        }).join('') || `<span>${escapeHtml(t('Source references: none'))}</span>`}
      </div>`;
    document.getElementById('source-network-open-record').disabled = false;
  }

  function fit() {
    const box = root.node()?.getBBox();
    const rect = svgNode.getBoundingClientRect();
    if (!box || !rect.width || !rect.height || !box.width || !box.height || !zoom) return;
    const scale = Math.min((rect.width - 80) / box.width, (rect.height - 80) / box.height, 1.4);
    const x = (rect.width - box.width * scale) / 2 - box.x * scale;
    const y = (rect.height - box.height * scale) / 2 - box.y * scale;
    svg.transition().duration(250).call(zoom.transform, d3.zoomIdentity.translate(x, y).scale(Math.max(.25, scale)));
  }

  function render(recordId) {
    selectedId = recordId;
    const graph = graphForRecord(recordId);
    visibleNodes = graph.nodes;
    visibleLinks = graph.links;
    root.selectAll('*').remove();
    if (simulation) simulation.stop();
    const width = Math.max(320, svgNode.clientWidth || 700);
    const height = Math.max(320, svgNode.clientHeight || 560);
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    zoom = d3.zoom().scaleExtent([0.2, 4]).on('zoom', () => root.attr('transform', d3.event.transform));
    svg.call(zoom).on('dblclick.zoom', null);

    if (!visibleNodes.length) {
      status.textContent = t('No source network could be built for this record.');
      renderInspector(null);
      return;
    }
    if (!visibleLinks.length) {
      status.textContent = t('Source references: none. Add references to events or records to build this network.');
    } else {
      status.textContent = t('Records: {records} · Source references: {references}. Select a node to re-centre; scroll or pinch to zoom.', { records: visibleNodes.length, references: visibleLinks.length });
    }

    // Use a deterministic radial layout instead of a force simulation.
    // The selected record is always the hub; its direct source records occupy
    // the inner ring and other records citing those sources occupy the outer
    // ring. A selected Source uses a single ring of records citing it.
    const nodeById = new Map(visibleNodes.map(d => [d.id, d]));
    const center = nodeById.get(selectedId) || visibleNodes[0];
    const sourceNodes = visibleNodes.filter(d => d.type === 'Source' && d.id !== center.id)
      .sort((a, b) => String(a.label).localeCompare(String(b.label)) || a.id.localeCompare(b.id));
    const otherNodes = visibleNodes.filter(d => d.id !== center.id && d.type !== 'Source')
      .sort((a, b) => String(a.label).localeCompare(String(b.label)) || a.id.localeCompare(b.id));
    const cx = width / 2;
    const cy = height / 2;
    center.x = cx;
    center.y = cy;

    if (center.type === 'Source') {
      const radius = Math.max(220, Math.min(width, height) * 0.39);
      otherNodes.forEach((d, index) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * index / Math.max(1, otherNodes.length));
        d.x = cx + Math.cos(angle) * radius;
        d.y = cy + Math.sin(angle) * radius;
      });
    } else {
      const innerRadius = Math.max(175, Math.min(width, height) * 0.32);
      const outerRadius = Math.max(355, Math.min(width, height) * 0.66);
      sourceNodes.forEach((d, index) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * index / Math.max(1, sourceNodes.length));
        d.x = cx + Math.cos(angle) * innerRadius;
        d.y = cy + Math.sin(angle) * innerRadius;
      });

      // Keep each source's citing records in the sector behind that source.
      // Sorting and fixed coordinates make the same data render identically.
      const targetsBySource = new Map();
      visibleLinks.forEach(link => {
        const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
        const targetId = typeof link.target === 'object' ? link.target.id : link.target;
        if (!targetsBySource.has(sourceId)) targetsBySource.set(sourceId, new Set());
        if (targetId !== center.id) targetsBySource.get(sourceId).add(targetId);
      });
      sourceNodes.forEach((source, sourceIndex) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * sourceIndex / Math.max(1, sourceNodes.length));
        const ids = [...(targetsBySource.get(source.id) || [])]
          .filter(id => id !== center.id && nodeById.has(id))
          .sort((a, b) => {
            const na = nodeById.get(a), nb = nodeById.get(b);
            return String(na.label).localeCompare(String(nb.label)) || a.localeCompare(b);
          });
        const sector = (2 * Math.PI / Math.max(1, sourceNodes.length)) * 0.78;
        ids.forEach((id, index) => {
          const d = nodeById.get(id);
          const offset = ids.length === 1 ? 0 : ((index / (ids.length - 1)) - 0.5) * sector;
          d.x = cx + Math.cos(angle + offset) * outerRadius;
          d.y = cy + Math.sin(angle + offset) * outerRadius;
        });
      });
      // Defensive placement for any node without an associated source edge.
      otherNodes.forEach((d, index) => {
        if (Number.isFinite(d.x) && Number.isFinite(d.y)) return;
        const angle = -Math.PI / 2 + (2 * Math.PI * index / Math.max(1, otherNodes.length));
        d.x = cx + Math.cos(angle) * outerRadius;
        d.y = cy + Math.sin(angle) * outerRadius;
      });
    }

    const link = root.append('g').attr('class', 'source-network-links')
      .selectAll('line').data(visibleLinks).enter().append('line')
      .attr('x1', d => nodeById.get(typeof d.source === 'object' ? d.source.id : d.source)?.x ?? 0)
      .attr('y1', d => nodeById.get(typeof d.source === 'object' ? d.source.id : d.source)?.y ?? 0)
      .attr('x2', d => nodeById.get(typeof d.target === 'object' ? d.target.id : d.target)?.x ?? 0)
      .attr('y2', d => nodeById.get(typeof d.target === 'object' ? d.target.id : d.target)?.y ?? 0)
      .attr('stroke', 'var(--auraOutline)').attr('stroke-width', 1.8);
    const node = root.append('g').attr('class', 'source-network-nodes')
      .selectAll('g').data(visibleNodes).enter().append('g')
      .attr('class', d => `source-network-node source-network-node--${d.type.toLowerCase()}`)
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .style('cursor', 'pointer')
      .on('click', d => {
        // Re-root the evidence graph around the clicked record.
        render(d.id);
      });
    const wrapLabel = (label, maxChars = 16, maxLines = 4) => {
      const words = String(label || '').split(/\s+/).filter(Boolean);
      const lines = [];
      let line = '';
      for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (next.length > maxChars && line) { lines.push(line); line = word; }
        else line = next;
      }
      if (line) lines.push(line);
      if (lines.length > maxLines) {
        lines.length = maxLines;
        lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, Math.max(3, maxChars - 1))}…`;
      }
      return lines;
    };
    const labelLines = d => wrapLabel(d.label, d.type === 'Source' ? 15 : 17, 4);
    node.append('circle').attr('r', d => Math.max(42, 25 + labelLines(d).length * 9))
      .attr('class', 'source-network-node-circle');
    node.append('text').attr('class', 'source-network-node-type')
      .attr('y', d => -(labelLines(d).length * 8 + 1))
      .text(d => d.type === 'Source' ? 'SOURCE' : d.type.toUpperCase());
    node.append('text').attr('class', 'source-network-node-label')
      .each(function(d) {
        const lines = labelLines(d);
        const text = d3.select(this);
        lines.forEach((line, index) => text.append('tspan')
          .attr('x', 0).attr('dy', index === 0 ? 13 : 11).text(line));
      });
    node.append('title').text(d => `${d.label} (${d.type})`);
    node.filter(d => d.id === selectedId).classed('is-selected', true);
    renderInspector(visibleNodes.find(d => d.id === selectedId) || visibleNodes[0]);

    // Positions are intentionally fixed: no force simulation, node dragging,
    // or continuous settling. Users can still pan and zoom the diagram.
    setTimeout(fit, 0);
  }

  function open(recordId = app.getSelectedId?.()) {
    // Diagram contexts are mutually exclusive. Close Family Tree first so its
    // fullscreen grid state cannot leak into the Source Network workspace.
    window.OGFTree?.closeView?.();
    const id = recordId;
    const doc = (app.getDocs?.() || []).find(item => item.id === id);
    if (!doc || !['Individual', 'Family', 'Source'].includes(doc.type)) return;
    const appHeader = document.querySelector('body > header');
    const headerBottom = appHeader?.getBoundingClientRect?.().bottom ?? 66;
    overlay.style.setProperty('--ogf-app-header-bottom', `${Math.max(0, headerBottom)}px`);
    overlay.hidden = false;
    document.body.classList.add('source-network-open');
    requestAnimationFrame(() => render(id));
    button.classList.add('active');
    button.setAttribute('aria-pressed', 'true');
  }
  function close() {
    overlay.hidden = true;
    document.body.classList.remove('source-network-open');
    if (simulation) simulation.stop();
    button.classList.remove('active');
    button.setAttribute('aria-pressed', 'false');
  }

  window.addEventListener('ogf:toggle-source-network', event => {
    const recordId = event.detail?.recordId || app.getSelectedId?.();
    if (!overlay.hidden) close();
    else open(recordId);
  });
  document.getElementById('source-network-close')?.addEventListener('click', close);
  document.getElementById('source-network-fit')?.addEventListener('click', fit);
  document.getElementById('source-network-open-record')?.addEventListener('click', () => {
    if (!selectedId) return;
    app.selectRecord(selectedId);
    close();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !overlay.hidden) close(); });
  window.addEventListener('resize', () => {
    if (!overlay.hidden) {
      const appHeader = document.querySelector('body > header');
      const headerBottom = appHeader?.getBoundingClientRect?.().bottom ?? 66;
      overlay.style.setProperty('--ogf-app-header-bottom', `${Math.max(0, headerBottom)}px`);
      render(selectedId);
    }
  });
  document.addEventListener('ogf:language-changed', () => {
    setAvailability();
    if (!overlay.hidden && selectedId) render(selectedId);
  });
  window.OGFSourceNetwork = { updateAvailability: setAvailability, open, close, render };
  setAvailability();
})();

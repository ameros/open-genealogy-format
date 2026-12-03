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
  const sourceKey = key => /(^|[_.])sour(ce)?($|[_.])/i.test(String(key));
  const isReference = value => typeof value === 'string' && /^@[^@]+@$/.test(value.trim());

  // Walk nested and repeated event structures without flattening or modifying
  // the source records. Preserve each occurrence's path for edge explanations.
  function scalarText(value) {
    if (value == null || typeof value === 'object') return '';
    const text = String(value).trim();
    return text && !/^@[^@]+@$/.test(text) ? text : '';
  }

  function groupContext(parent, key, path) {
    const prefixMatch = String(key).match(/^(.*?)(?:_)?sour(?:ce)?$/i);
    const isSourceField = /(?:^|_)sour(?:ce)?$/i.test(String(key));
    const prefix = isSourceField ? (prefixMatch?.[1]?.replace(/_$/, '') || '') : null;
    const fields = [];
    for (const [siblingKey, siblingValue] of Object.entries(parent || {})) {
      if (siblingKey === key) continue;
      const isSibling = prefix === null ? false : prefix
        ? siblingKey === prefix || siblingKey.startsWith(`${prefix}_`)
        : !/^(?:id|type)$/i.test(siblingKey);
      if (!isSibling) continue;
      const values = Array.isArray(siblingValue) ? siblingValue : [siblingValue];
      const readable = values.map(scalarText).filter(Boolean);
      if (readable.length) {
        const label = siblingKey.replace(new RegExp(`^${prefix}_?`, 'i'), '').replace(/_/g, ' ');
        fields.push({ key: label || siblingKey.replace(/_/g, ' '), value: readable.join(', ') });
      }
    }
    // A nested event object is itself the group. For flattened GEDCOM-derived
    // keys, sibling fields sharing the event prefix form the corresponding group.
    return { path, fields };
  }

  function collectSourceRefs(doc) {
    const refs = [];
    const walk = (value, path) => {
      if (Array.isArray(value)) {
        value.forEach((item, index) => walk(item, `${path}[${index + 1}]`));
        return;
      }
      if (!value || typeof value !== 'object') return;
      for (const [key, child] of Object.entries(value)) {
        const childPath = path ? `${path}.${key}` : key;
        if (sourceKey(key)) {
          const values = Array.isArray(child) ? child : [child];
          for (const item of values) {
            const candidate = item && typeof item === 'object' && 'value' in item ? item.value : item;
            if (isReference(candidate)) {
              refs.push({ id: fullId(candidate), path: childPath, group: groupContext(value, key, childPath) });
            }
          }
        }
        if (child && typeof child === 'object') walk(child, childPath);
      }
    };
    walk(doc.map || {}, '');
    return refs;
  }

  function buildIndex() {
    currentDocs = (app.getDocs?.() || []).filter(doc =>
      doc && ['Individual', 'Family', 'Source'].includes(doc.type));
    docsById = new Map(currentDocs.map(doc => [doc.id, doc]));
    const edges = [];
    const sourceRecords = new Map();
    for (const doc of currentDocs) {
      if (doc.type === 'Source') continue;
      for (const ref of collectSourceRefs(doc)) {
        if (!docsById.has(ref.id) || docsById.get(ref.id).type !== 'Source') continue;
        const edge = { source: ref.id, target: doc.id, label: ref.path, group: ref.group };
        edges.push(edge);
        if (!sourceRecords.has(ref.id)) sourceRecords.set(ref.id, []);
        sourceRecords.get(ref.id).push(doc.id);
      }
    }
    return { edges, sourceRecords };
  }

  function setAvailability() {
    const selected = (app.getDocs?.() || []).find(doc => doc.id === app.getSelectedId?.());
    const canOpen = !!selected && ['Individual', 'Family', 'Source'].includes(selected.type);
    button.hidden = !canOpen;
    button.disabled = !canOpen;
    if (selected?.type === 'Source') button.title = 'Open source network';
    else if (selected && ['Individual', 'Family'].includes(selected.type)) button.title = 'Open family tree / source network';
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
      inspector.innerHTML = '<div class="source-network-empty">Select a node to inspect its connections.</div>';
      document.getElementById('source-network-open-record').disabled = true;
      return;
    }
    const related = visibleLinks.filter(link => link.source === node.id || link.target === node.id);
    const doc = node.doc;
    inspector.innerHTML = `
      <div class="source-network-node-type">${escapeHtml(doc.type)}</div>
      <h3>${escapeHtml(labelFor(doc))}</h3>
      <div class="source-network-record-id">${escapeHtml(doc.id)}</div>
      <p>${related.length} direct source connection${related.length === 1 ? '' : 's'} in this view.</p>
      <div class="source-network-relationships">
        ${related.map(link => {
          const otherId = link.source === node.id ? link.target : link.source;
          const other = docsById.get(otherId);
          const relation = link.source === node.id ? 'Cited by' : 'Cites this source';
          const group = link.group?.fields || [];
          const groupMarkup = group.length
            ? `<dl class="source-network-group">${group.map(field => `<div><dt>${escapeHtml(field.key)}</dt><dd>${escapeHtml(field.value)}</dd></div>`).join('')}</dl>`
            : `<small class="source-network-group-empty">Reference field: ${escapeHtml(link.label)}</small>`;
          return `<div><span>${escapeHtml(relation)}</span><strong>${escapeHtml(other ? labelFor(other) : otherId)}</strong><small>${escapeHtml(other?.type || '')}</small>${groupMarkup}</div>`;
        }).join('') || '<span>No source links in this view.</span>'}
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
      status.textContent = 'No source network could be built for this record.';
      renderInspector(null);
      return;
    }
    if (!visibleLinks.length) {
      status.textContent = 'No linked sources were found. Add source references to events or records to build this network.';
    } else {
      status.textContent = `${visibleNodes.length} records · ${visibleLinks.length} source references. Drag nodes to rearrange; scroll or pinch to zoom.`;
    }

    const link = root.append('g').attr('class', 'source-network-links')
      .selectAll('line').data(visibleLinks).enter().append('line')
      .attr('stroke', 'var(--auraOutline)').attr('stroke-width', 1.8);
    const node = root.append('g').attr('class', 'source-network-nodes')
      .selectAll('g').data(visibleNodes).enter().append('g')
      .attr('class', d => `source-network-node source-network-node--${d.type.toLowerCase()}`)
      .style('cursor', 'pointer')
      .on('click', d => {
        // Re-root the evidence graph around the clicked record. A person can
        // therefore reveal their other sources and the other people/families
        // connected to those sources.
        render(d.id);
      })
      .call(d3.drag()
        .on('start', d => { if (!d3.event.active) simulation.alphaTarget(.25).restart(); d.fx = d.x; d.fy = d.y; })
        .on('drag', d => { d.fx = d3.event.x; d.fy = d3.event.y; })
        .on('end', d => { if (!d3.event.active) simulation.alphaTarget(0); d.fx = null; d.fy = null; }));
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

    simulation = d3.forceSimulation(visibleNodes)
      .force('link', d3.forceLink(visibleLinks).id(d => d.id).distance(150).strength(.8))
      .force('charge', d3.forceManyBody().strength(-520))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius(62))
      .on('tick', () => {
        link.attr('x1', d => d.source.x).attr('y1', d => d.source.y)
          .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
        node.attr('transform', d => `translate(${d.x},${d.y})`);
      });
    setTimeout(fit, 350);
  }

  function open(recordId = app.getSelectedId?.()) {
    const id = recordId;
    const doc = (app.getDocs?.() || []).find(item => item.id === id);
    if (!doc || !['Individual', 'Family', 'Source'].includes(doc.type)) return;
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
  window.addEventListener('resize', () => { if (!overlay.hidden) render(selectedId); });
  window.OGFSourceNetwork = { updateAvailability: setAvailability, open, close, render };
  setAvailability();
})();

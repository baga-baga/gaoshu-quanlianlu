/* map.js — dependency "metro map": x = logical depth (longest proof chain from the axioms), lanes = chapters. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const LINE_NAMES = { 0: '地基', 1: '第一章 函数与极限', 2: '第二章 导数与微分', 3: '第三章 中值定理与导数应用', 4: '第四章 不定积分', 5: '第五章 定积分', 6: '第六章 定积分应用', 7: '第七章 微分方程', 9: '终章' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function lineOf(G, id) { const n = G.nodes[id]; return n ? G.secLine[n.s] : 0; }

  // edges restricted to subset; if `collapse`, deps through nodes outside the subset are followed transitively
  function subEdges(G, ids, collapse) {
    const set = new Set(ids); const E = [];
    ids.forEach(b => {
      const seen = new Set(); const out = new Set();
      const stack = (G.nodes[b].d || []).slice();
      while (stack.length) {
        const a = stack.pop(); if (seen.has(a) || !G.nodes[a]) continue; seen.add(a);
        if (set.has(a)) out.add(a); else if (collapse) stack.push(...(G.nodes[a].d || []));
      }
      out.forEach(a => E.push([a, b]));
    });
    return E;
  }

  function layout(G, ids, E, o) {
    o = Object.assign({ colW: 132, rowH: 50, laneGap: 26, padL: 150, padT: 30 }, o || {});
    const deps = {}, succ = {}; ids.forEach(i => { deps[i] = []; succ[i] = []; });
    E.forEach(([a, b]) => { deps[b].push(a); succ[a].push(b); });
    const depth = {}; const visiting = new Set();
    const dfs = i => { if (depth[i] != null) return depth[i]; if (visiting.has(i)) return 0; visiting.add(i); let d = 0; deps[i].forEach(a => { d = Math.max(d, dfs(a) + 1); }); visiting.delete(i); depth[i] = d; return d; };
    ids.forEach(dfs);
    const order = G.order; const ord = {}; order.forEach((id, k) => ord[id] = k);
    const lines = [...new Set(ids.map(i => lineOf(G, i)))].sort((a, b) => a - b);
    const maxD = Math.max(0, ...ids.map(i => depth[i]));
    // groups[line][depth] = [ids]
    const groups = {}; lines.forEach(l => { groups[l] = {}; });
    ids.forEach(i => { const l = lineOf(G, i); (groups[l][depth[i]] = groups[l][depth[i]] || []).push(i); });
    const laneRows = {}; lines.forEach(l => { laneRows[l] = Math.max(1, ...Object.values(groups[l]).map(a => a.length)); });
    const laneTop = {}; let yy = o.padT; lines.forEach(l => { laneTop[l] = yy; yy += laneRows[l] * o.rowH + o.laneGap; });
    const H = yy + 10;
    const pos = {};
    const place = (l, d, arr) => { const off = (laneRows[l] - arr.length) / 2; arr.forEach((id, r) => { pos[id] = { x: o.padL + d * o.colW, y: laneTop[l] + (off + r + .5) * o.rowH }; }); };
    lines.forEach(l => Object.keys(groups[l]).forEach(d => { groups[l][d].sort((a, b) => ord[a] - ord[b]); place(l, +d, groups[l][d]); }));
    const bary = (id, nb) => { const ys = nb[id].map(j => pos[j] && pos[j].y).filter(v => v != null); return ys.length ? ys.reduce((s, v) => s + v, 0) / ys.length : pos[id].y; };
    for (let it = 0; it < 4; it++) {
      const nb = it % 2 ? succ : deps;
      for (let d = 0; d <= maxD; d++) lines.forEach(l => { const arr = groups[l][d]; if (!arr || arr.length < 2) return; const b = {}; arr.forEach(i => b[i] = bary(i, nb)); arr.sort((p, q) => b[p] - b[q] || ord[p] - ord[q]); place(l, d, arr); });
    }
    const W = o.padL + maxD * o.colW + 140;
    return { pos, W, H, lines, laneTop, laneRows, depth, deps, succ, o };
  }

  function ancestors(G, id) { const out = new Set(); const st = [id]; while (st.length) { const x = st.pop(); (G.nodes[x] && G.nodes[x].d || []).forEach(a => { if (!out.has(a) && G.nodes[a]) { out.add(a); st.push(a); } }); } return out; }
  function descendants(G, id) { const out = new Set(); const st = [id]; while (st.length) { const x = st.pop(); (G.rev[x] || []).forEach(b => { if (!out.has(b)) { out.add(b); st.push(b); } }); } return out; }

  function draw(G, host, ids, E, o) {
    o = o || {};
    const L = layout(G, ids, E, o.layout);
    const svg = document.createElementNS(NS, 'svg');
    const scale = o.scale || 1;
    svg.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);
    svg.setAttribute('width', L.W * scale); svg.setAttribute('height', L.H * scale);
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', '定理依赖图');
    let h = '';
    // lane bands
    L.lines.forEach((l, k) => {
      const y = L.laneTop[l] - L.o.laneGap / 2, hh = L.laneRows[l] * L.o.rowH + L.o.laneGap;
      h += `<rect x="0" y="${y}" width="${L.W}" height="${hh}" fill="var(--l${l})" opacity="${k % 2 ? .035 : .065}"/>`;
      h += `<text class="lane-l" x="12" y="${L.laneTop[l] + 14}" style="fill:var(--l${l})">${esc(LINE_NAMES[l] || '')}</text>`;
    });
    // edges
    E.forEach(([a, b]) => {
      const p = L.pos[a], q = L.pos[b]; if (!p || !q) return;
      const x1 = p.x + 9, x2 = q.x - 9, mx = (x1 + x2) / 2;
      const dpath = x2 > x1 ? `M${x1},${p.y} C${mx},${p.y} ${mx},${q.y} ${x2},${q.y}` : `M${p.x},${p.y + 9} C${p.x},${p.y + 60} ${q.x},${q.y - 60} ${q.x},${q.y - 9}`;
      h += `<path class="e" data-a="${a}" data-b="${b}" d="${dpath}"/>`;
    });
    // nodes
    const done = o.done || new Set();
    ids.forEach(id => {
      const n = G.nodes[id], p = L.pos[id]; const l = lineOf(G, id);
      const r = n.tier === 'core' ? 8 : 6.5;
      const t = n.t.length > 9 ? n.t.slice(0, 8) + '…' : n.t;
      const fill = done.has(id) ? `var(--l${l})` : 'var(--bg)';
      h += `<g class="n ${n.tier}${id === o.focus ? ' focus' : ''}" data-id="${id}" tabindex="0"><circle cx="${p.x}" cy="${p.y}" r="${id === o.focus ? 11 : r}" fill="${fill}" stroke="var(--l${l})"/><text x="${p.x}" y="${p.y + 22}" text-anchor="middle">${esc(t)}</text><title>${esc(n.t)}</title></g>`;
    });
    svg.innerHTML = h;
    host.innerHTML = ''; host.appendChild(svg);
    // hover highlight
    const nodesEl = svg.querySelectorAll('.n'), edgesEl = svg.querySelectorAll('.e');
    const highlight = id => {
      if (!id) { svg.classList.remove('hl'); nodesEl.forEach(e => e.classList.remove('dim')); edgesEl.forEach(e => e.classList.remove('dim', 'up', 'down')); return; }
      const up = ancestors(G, id), down = descendants(G, id);
      nodesEl.forEach(e => { const i = e.dataset.id; e.classList.toggle('dim', !(i === id || up.has(i) || down.has(i))); });
      edgesEl.forEach(e => { const a = e.dataset.a, b = e.dataset.b; const isUp = (b === id || up.has(b)) && (up.has(a)); const isDown = (a === id || down.has(a)) && down.has(b); e.classList.toggle('up', isUp); e.classList.toggle('down', isDown && !isUp); e.classList.toggle('dim', !isUp && !isDown); });
    };
    nodesEl.forEach(g => {
      g.addEventListener('mouseenter', () => highlight(g.dataset.id));
      g.addEventListener('mouseleave', () => highlight(o.focus || null));
      g.addEventListener('focus', () => highlight(g.dataset.id));
      g.addEventListener('click', e => { e.stopPropagation(); o.onPick && o.onPick(g.dataset.id, g); });
      g.addEventListener('keydown', e => { if (e.key === 'Enter') { o.onPick && o.onPick(g.dataset.id, g); } });
    });
    if (o.focus) highlight(o.focus);
    return { svg, L, highlight, setScale(s) { svg.setAttribute('width', L.W * s); svg.setAttribute('height', L.H * s); } };
  }

  // mouse only: on a touch screen the wrapper scrolls natively, and moving scrollLeft/scrollTop as well made the two fight
  function dragScroll(wrap) {
    let st = null;
    const stop = () => { st = null; wrap.classList.remove('drag'); };
    wrap.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.target.closest('.n,.map-side,button,a')) return; st = { x: e.clientX, y: e.clientY, l: wrap.scrollLeft, t: wrap.scrollTop }; wrap.classList.add('drag'); });
    window.addEventListener('pointermove', e => { if (!st) return; wrap.scrollLeft = st.l - (e.clientX - st.x); wrap.scrollTop = st.t - (e.clientY - st.y); });
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  }

  // reading path: ancestors of id in a valid order (topological, book order as tiebreak)
  function readingPath(G, id) {
    const set = ancestors(G, id); set.add(id);
    const ord = {}; G.order.forEach((x, k) => ord[x] = k);
    const indeg = {}; set.forEach(x => { indeg[x] = (G.nodes[x].d || []).filter(a => set.has(a)).length; });
    const out = []; let ready = [...set].filter(x => indeg[x] === 0);
    while (ready.length) {
      ready.sort((a, b) => ord[a] - ord[b]); const x = ready.shift(); out.push(x);
      (G.rev[x] || []).forEach(b => { if (set.has(b)) { indeg[b]--; if (indeg[b] === 0) ready.push(b); } });
    }
    return out;
  }

  window.MetroMap = { draw, layout, subEdges, ancestors, descendants, dragScroll, readingPath, LINE_NAMES };
})();

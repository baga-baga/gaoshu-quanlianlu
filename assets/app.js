/* app.js — router, section loader, station cards, previews, trace, search, progress. */
(function () {
  'use strict';
  const G = window.GRAPH;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KIND = { def: '定义', thm: '定理', ax: '公理', lem: '引理', cor: '推论', prop: '性质', form: '公式', meth: '方法' };
  const LN = window.MetroMap.LINE_NAMES;
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  const done = new Set([].concat(LS.get('gs-done', []) || []).filter(i => typeof i === 'string'));
  G.rev = {};
  Object.keys(G.nodes).forEach(id => (G.nodes[id].d || []).forEach(a => { (G.rev[a] = G.rev[a] || []).push(id); }));
  const ordIdx = {}; G.order.forEach((id, k) => ordIdx[id] = k);
  Object.keys(G.rev).forEach(a => G.rev[a].sort((x, y) => ordIdx[x] - ordIdx[y]));
  const secById = {}; G.sections.forEach((s, i) => { secById[s.id] = s; s.idx = i; });
  G.secLine = {}; G.sections.forEach(s => G.secLine[s.id] = s.line);
  const lineOf = id => (G.nodes[id] ? G.secLine[G.nodes[id].s] : 0);
  const rd = l => `<span class="roundel" style="background:var(--l${l})">${l === 9 ? '终' : l}</span>`;

  // ---------------- learned marks and the day each one comes back ----------------
  const DAY = 864e5, GAP = [1, 3, 7, 16, 35, 90];
  let sched = LS.get('gs-rev', {}); if (!sched || typeof sched !== 'object' || Array.isArray(sched)) sched = {};
  (function adopt() { // marks made before there was a schedule come back a few a day
    const old = G.order.filter(i => done.has(i) && !sched[i]); if (!old.length) return;
    const now = Date.now(); old.forEach((i, k) => { sched[i] = { n: 1, t: now, due: now + Math.floor(k / 5) * DAY }; }); LS.set('gs-rev', sched);
  })();
  const endToday = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return +d; };
  const isDue = i => done.has(i) && !!sched[i] && sched[i].due <= endToday();
  const dueList = () => G.order.filter(i => G.nodes[i] && isDue(i)).sort((a, b) => sched[a].due - sched[b].due);
  function setDone(id, on) {
    if (on) { done.add(id); sched[id] = { n: 0, t: Date.now(), due: Date.now() + DAY }; } else { done.delete(id); delete sched[id]; }
    LS.set('gs-done', Array.from(done)); LS.set('gs-rev', sched);
    $$(`button[data-done="${id}"]`).forEach(b => { b.classList.toggle('on', on); b.textContent = on ? '已掌握' : '我懂了'; b.setAttribute('aria-pressed', on); });
    updateProgress();
  }
  // 2 = fluent, 1 = shaky, 0 = forgotten; gives back the days until it is asked again
  function grade(id, g) { const q = sched[id] || { n: 0 }; q.n = g === 2 ? Math.min(GAP.length - 1, q.n + 1) : g === 1 ? Math.max(0, q.n) : 0; q.t = Date.now(); q.due = Date.now() + (g ? GAP[q.n] : 1) * DAY; sched[id] = q; LS.set('gs-rev', sched); updateProgress(); return Math.round((q.due - Date.now()) / DAY); }

  // ---------------- math ----------------
  function renderMath(el) {
    if (!window.renderMathInElement) return;
    try {
      window.renderMathInElement(el, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\[', right: '\\]', display: true }, { left: '$', right: '$', display: false }, { left: '\\(', right: '\\)', display: false }],
        throwOnError: false, macros: window.TEX_MACROS || {}, strict: 'ignore', trust: false,
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'svg'], ignoredClasses: ['nomath', 'katex']
      });
    } catch (e) { console.error(e); }
  }
  window.renderMath = renderMath;
  // Chinese closing punctuation right after inline math ("$x$，") could wrap to the start of the next line, since
  // the browser may break after KaTeX's inline-block pieces. Glue the punctuation to the formula's last piece.
  const CLOSE_P = /^[，。；：！？、）」』】》”’]{1,3}/;
  function gluePunct(root) {
    $$('.katex', root).forEach(k => {
      const wr = k.parentElement, n = wr && wr.nextSibling;
      if (!n || n.nodeType !== 3 || k.parentElement.classList.contains('katex-display')) return;
      const m = CLOSE_P.exec(n.textContent); if (!m) return;
      const html = k.querySelector(':scope > .katex-html'), last = html && html.lastElementChild;
      // only short pieces: a long unbreakable piece plus the mark could stick out of a phone-width line
      if (!last || !last.classList.contains('base') || last.textContent.length > 20) return;
      const g = document.createElement('span'); g.className = 'm-glue';
      const ps = document.createElement('span'); ps.className = 'm-punct'; ps.textContent = m[0];
      n.textContent = n.textContent.slice(m[0].length);
      last.replaceWith(g); g.append(last, ps);
    });
  }

  // ---------------- loader ----------------
  const loaded = {}, pending = {};
  window.__secLoaded = function (id, html, wfn) { loaded[id] = { html, wfn, wdone: false }; if (pending[id]) { const cb = pending[id]; delete pending[id]; cb(); } };
  const layers = {}, waiting = {}; window.__layer = function (id, x) { layers[id] = x; }; window.FIGS = window.FIGS || {};
  const extra = src => new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = () => ok(); document.head.appendChild(s); });
  function fetchText(id) {
    return new Promise((res, rej) => {
      if (loaded[id]) return res(loaded[id]);
      pending[id] = () => res(loaded[id]);
      const s = document.createElement('script'); s.src = 'content/' + id + '.js?v=' + G.v;
      s.onerror = () => { delete pending[id]; rej(new Error('missing')); };
      document.head.appendChild(s);
    });
  }
  function fetchSection(id) { // the text, the questions and counterexamples, the figures
    if (!waiting[id]) waiting[id] = Promise.all([fetchText(id), id === 's90-panorama' ? 0 : extra('content/' + id + '.x.js?v=' + G.v), id === 's90-panorama' ? 0 : extra('content/' + id + '.f.js?v=' + G.v)])
      .then(a => { a[0].layer = layers[id] || {}; return a[0]; }).catch(e => { delete waiting[id]; throw e; });
    return waiting[id];
  }
  const WREG = {};
  window.W = function (name, fn) { WREG[name] = fn; };

  // ---------------- pieces the added files share ----------------
  const GS = window.GS = {}, pages = {};
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const clean = n => { const c = n.cloneNode(true); [c].concat($$('[id]', c)).forEach(x => x.removeAttribute('id')); return c; }; // a copy must not carry the original's ids
  // a section read as data: its text parsed once, off the page
  function secData(id) { return fetchSection(id).then(d => { if (!d.root) { d.root = el('div', '', d.html); } return { root: d.root, layer: d.layer }; }); }
  // a proof cut into its steps, numbered the way the questions and the figures count them
  function stepsOf(p) {
    const out = []; let cur = null;
    Array.from(p.childNodes).forEach(x => {
      if (x.nodeType === 8 || (x.nodeType === 3 && !x.textContent.trim()) || (x.nodeType === 1 && x.matches('.lab, .ptools, .npin, .ngone, .nsnap'))) return;
      if (!cur || (x.nodeType === 1 && x.classList.contains('step'))) out.push(cur = []); cur.push(x);
    });
    return out;
  }
  GS.stepsOf = stepsOf;
  function station(S, id) { // {n, L, proofs: [[step, …], …]}, every step a fresh copy
    const a = S.root.querySelector('article[id="' + id + '"]'); let k = -1;
    const proofs = a ? $$(':scope > .proof', a).map(p => stepsOf(p).map(g => { const d = el('div', 'st'); g.forEach(x => { if (x.nodeType === 3) d.append(el('div', '', esc(x.textContent))); else d.append(clean(x)); }); if (g[0].nodeType === 1 && g[0].classList.contains('step')) d.dataset.k = ++k; return d; })) : [];
    return { id, n: G.nodes[id], L: S.layer[id] || {}, proofs };
  }
  // an added page is kept while the reader is away, so 返回 finds it as it was
  function showPage(name, keep) {
    const d = pages[name]; setCur(name); main.className = 'main wide'; main.removeAttribute('data-line'); document.title = d.title + ' · 高数上全链路'; main.innerHTML = '';
    if (keep && d.view && !GS.arg) { main.append(d.view); if (d.onback) d.onback(d.view); return; }
    d.view = el('div', d.cls); main.append(d.view); const arg = GS.arg; GS.arg = null; d.show(d.view, arg || {}); window.scrollTo(0, 0);
  }

  // ---------------- shell ----------------
  const main = $('#main'), side = $('#side');
  let current = null;

  function buildSide() {
    const groups = {}; G.sections.forEach(s => (groups[s.line] = groups[s.line] || []).push(s));
    let h = `<ul class="route"><li><a class="st" href="#home" data-sec="home" style="--accent:var(--l9)"><span>总览与地铁图</span></a></li><li><a class="st" href="#exam" data-sec="exam" style="--accent:var(--l9)"><span>期末复习：按真题考点</span><span class="pg" data-exam></span></a></li><li><a class="st" href="#review" data-sec="review" style="--accent:var(--l9)"><span>复习：懂了的会回来考你</span><span class="pg" data-due></span></a></li><li><a class="st" href="#quiz" data-sec="quiz" style="--accent:var(--l9)"><span>连线挑战：考依赖关系</span></a></li><li><a class="st" href="#cut" data-sec="cut" style="--accent:var(--l9)"><span>抽掉一站：看谁跟着倒</span></a></li><li><a class="st" href="#rational" data-sec="rational" style="--accent:var(--l9)"><span>有理数镇：没有确界原理的地方</span></a></li><li><a class="st" href="#history" data-sec="history" style="--accent:var(--l9)"><span>倒着盖的大楼：按年份重放</span></a></li><li><a class="st" href="#asks" data-sec="asks" style="--accent:var(--l9)"><span>问答：我问过 Claude 的</span></a></li></ul><button class="chal-sw" type="button" data-chal aria-pressed="false"></button>`;
    Object.keys(groups).map(Number).sort((a, b) => a - b).forEach(l => {
      h += `<div class="line-h">${rd(l)}<span>${esc(LN[l])}</span></div><ul class="route" data-line="${l}">` +
        groups[l].map(s => `<li><a class="st${s.ready ? '' : ' missing'}" href="#${s.id}" data-sec="${s.id}"><span class="n">${esc(s.num)}</span><span>${esc(s.short || s.title)}</span><span class="pg"></span></a></li>`).join('') + '</ul>';
    });
    side.innerHTML = h;
    updateProgress(); setChal(chal);
  }
  function updateProgress() {
    $$('.route a.st[data-sec]', side).forEach(a => {
      const s = secById[a.dataset.sec]; if (!s) return;
      const ids = s.nodes || []; const k = ids.filter(i => done.has(i)).length;
      a.querySelector('.pg').textContent = ids.length ? `${k}/${ids.length}` : '';
      a.classList.toggle('done', ids.length > 0 && k === ids.length);
    });
    const n = dueList().length; $$('[data-due]').forEach(x => { x.textContent = n ? n + ' 站到期' : ''; });
    if (GS.examPg) $$('[data-exam]').forEach(x => { x.textContent = GS.examPg(); });
  }
  function setCur(id) {
    current = id;
    $$('.route a.st', side).forEach(a => a.classList.toggle('cur', a.dataset.sec === (id || 'home')));
    side.classList.remove('open'); const mb = $('#menu'); if (mb) mb.setAttribute('aria-expanded', 'false');
    if (ovRO) ovRO.disconnect();
  }

  // ---------------- challenge mode: guess before you read ----------------
  let chal = !!LS.get('gs-chal', false);
  function setChal(on) {
    chal = !!on; LS.set('gs-chal', chal);
    document.body.classList.toggle('chal', chal);
    $$('[data-chal]').forEach(b => { b.classList.toggle('on', chal); b.setAttribute('aria-pressed', chal); b.textContent = b.dataset.chal === 'short' ? (chal ? '挑战模式：开' : '挑战模式') : (chal ? '挑战模式已开：证明先藏起来' : '开启挑战模式：先猜后看'); });
  }
  function addGuess(a, b, n) {
    const st = b.querySelector(':scope > .stmt'), pr = b.querySelector(':scope > .proof');
    if (!st || !pr) return;
    const hasIdea = !!b.querySelector(':scope > .idea');
    const deps = (n.d || []).filter(i => G.nodes[i]);
    a.dataset.g = '0';
    const g = document.createElement('div'); g.className = 'guess';
    g.innerHTML = `<span class="lab">先猜后看</span><p class="gq">先别往下翻。合上眼想一想：要证它，前面哪些站能用？最要紧的一步会是什么？想不出来再要提示，一次只要一条。</p>
      <div class="ghint"><b>这个证明直接用到 ${deps.length} 站：</b>${chips(deps, '不用任何前置站')}<br><span>再想想：这几站怎么拼起来？</span></div>
      <div class="gbtns"><button class="tbtn" type="button" data-g="1">提示 1：用到哪几站</button>${hasIdea ? '<button class="tbtn" type="button" data-g="2">提示 2：证明思路</button>' : ''}<button class="tbtn" type="button" data-g="3">看完整证明</button></div>`;
    st.after(g);
    g.addEventListener('click', e => { const bt = e.target.closest('button[data-g]'); if (bt) a.dataset.g = String(Math.max(+a.dataset.g, +bt.dataset.g)); });
  }

  // ---------------- cards ----------------
  const LABELS = [
    ['motive', '为什么需要它'],
    ['stmt', k => ({ def: '定义', ax: '公理', form: '公式', meth: '方法' }[k] || '内容')],
    ['idea', '证明思路：怎么想到的'],
    ['proof', '证明'],
    ['intuition', '直观理解'],
    ['role', '在全链条中的位置'],
    ['cited', '为什么这里不给出完整证明'],
    ['remark', '注']
  ];
  function chips(ids, emptyText) {
    if (!ids || !ids.length) return `<span class="chip none">${emptyText}</span>`;
    return ids.filter(i => G.nodes[i]).map(i => { const n = G.nodes[i]; return `<a class="chip" href="#${i}" data-ref="${i}">${rd(lineOf(i))}${esc(n.t)}</a>`; }).join('');
  }
  function enhance(root, sec) {
    $$('article.node', root).forEach(a => {
      if (a.dataset.enh) return; a.dataset.enh = '1';
      const id = a.id; const n = G.nodes[id] || { k: a.dataset.kind, t: a.dataset.title || id, tier: 'local', d: [] };
      const l = sec.line; a.dataset.line = l;
      const h = document.createElement('div'); h.className = 'node-h';
      const tier = n.tier === 'core' ? '<span class="tier core">主干</span>' : n.tier === 'extra' ? '<span class="tier">拓展</span>' : '';
      h.innerHTML = `${rd(l)}<span class="kind">${KIND[n.k] || '条目'} ${esc(n.no || '')}</span><span class="node-t">${esc(n.t)}</span>${tier}<span class="node-tools"><button class="tbtn tr" type="button" data-trace="${id}">追溯到公理</button><button class="tbtn ok${done.has(id) ? ' on' : ''}" type="button" data-done="${id}" aria-pressed="${done.has(id)}">${done.has(id) ? '已掌握' : '我懂了'}</button></span>`;
      const b = document.createElement('div'); b.className = 'node-b';
      while (a.firstChild) b.appendChild(a.firstChild);
      a.append(h, b);
      LABELS.forEach(([cls, lab]) => $$(':scope > .' + cls, b).forEach(x => {
        if (x.querySelector(':scope > .lab')) return;
        const s = document.createElement('span'); s.className = 'lab'; s.textContent = typeof lab === 'function' ? lab(n.k) : lab; x.prepend(s);
      }));
      $$(':scope > .proof', b).forEach(pr => {
        const lb = pr.querySelector(':scope > .lab'); lb.tabIndex = 0; lb.setAttribute('role', 'button');
        lb.addEventListener('click', () => pr.classList.toggle('collapsed'));
        lb.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pr.classList.toggle('collapsed'); } });
        if (pr.dataset.collapsed === '1') pr.classList.add('collapsed');
      });
      addGuess(a, b, n);
      if (GS.card) GS.card(a, b, n, id, (loaded[sec.id] || {}).layer || {});
      if (G.nodes[id]) h.querySelector('.node-tools').insertAdjacentHTML('afterbegin', `<button class="tbtn ai" type="button" data-teach="${id}">讲给我听</button>`);
      const f = document.createElement('div'); f.className = 'node-links';
      f.innerHTML = `<div class="row"><span class="rl">前置站（证明用到）</span>${chips(n.d, '无：这是起点')}</div>${n.ad && n.ad.length ? `<div class="row"><span class="rl">只在另证或例子里用到</span>${chips(n.ad, '')}</div>` : ''}<div class="row"><span class="rl">后续站（被谁用到）</span>${chips(G.rev[id], '暂无')}</div>`;
      a.appendChild(f);
    });
    $$('a[href^="#"]', root).forEach(a => {
      const t = decodeURIComponent(a.getAttribute('href').slice(1));
      if (G.nodes[t] && !a.classList.contains('chip')) { a.classList.add('ref'); a.dataset.ref = t; a.style.setProperty('--rc', `var(--l${lineOf(t)})`); }
    });
    $$('.ex-a.hide', root).forEach(x => {
      x.classList.add('hidden');
      const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'ex-toggle'; bt.textContent = '先自己想想，再点开解答';
      bt.addEventListener('click', () => { x.classList.toggle('hidden'); bt.textContent = x.classList.contains('hidden') ? '先自己想想，再点开解答' : '收起解答'; });
      x.prepend(bt);
    });
    // 例 12 of a section can be linked to: #s34-monotone-convex-ex12
    $$('.example', root).forEach(x => { const b = $('.ex-q b', x), m = b && /^例\s*(\d+)/.exec(b.textContent); if (m && !x.id) x.id = sec.id + '-ex' + m[1]; });
    if (GS.cardsDone) GS.cardsDone(root);
  }
  // Wide display formulas scroll sideways inside their box; fade the right edge while part of the formula is
  // hidden there, so readers on phones can tell there is more. Measured lazily (ResizeObserver fires once a block
  // is actually laid out), so it does not force layout of off-screen content.
  const ovRO = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => { if (e.contentRect.width) markOv(e.target); })) : null;
  function markOv(d) { const o = d.scrollWidth > d.clientWidth + 1; d.classList.toggle('ovf', o); d.classList.toggle('ovf-end', !o || d.scrollLeft + d.clientWidth >= d.scrollWidth - 2); }
  function watchOverflow(root) {
    if (!ovRO) return;
    (root.matches('.katex-display') ? [root] : $$('.katex-display', root)).forEach(d => { if (d.dataset.ovw) return; d.dataset.ovw = '1'; ovRO.observe(d); d.addEventListener('scroll', () => markOv(d), { passive: true }); });
  }
  function mountWidgets(root) {
    (root.matches('.widget[data-w]') ? [root] : $$('.widget[data-w]', root)).forEach(el => {
      if (el.dataset.mounted) return; el.dataset.mounted = '1';
      const name = el.dataset.w, fn = WREG[name];
      if (el.dataset.title) { const t = document.createElement('div'); t.className = 'w-title'; t.textContent = el.dataset.title; el.prepend(t); renderMath(t); }
      const body = document.createElement('div'); body.className = 'w-body'; el.appendChild(body);
      if (!fn) { body.className = 'widget-error'; body.textContent = '（互动图 ' + name + ' 未找到）'; return; }
      try { fn(body, window.Plot); } catch (e) { console.error(e); body.className = 'widget-error'; body.textContent = '互动图出错：' + e.message; }
      if (el.dataset.caption) { const c = document.createElement('div'); c.className = 'w-cap'; c.textContent = el.dataset.caption; el.appendChild(c); renderMath(c); }
    });
  }
  function buildRail(doc) {
    const rail = $('.rail', main); if (!rail) return;
    const hs = $$('h2, h3', doc).filter(h => !h.closest('.node, .example, .callout'));
    hs.forEach((h, k) => { if (!h.id) h.id = current + '-h' + k; });
    // Heading label for the rail: keep the rendered math but drop KaTeX's hidden MathML copy
    // (textContent would show each formula two or three times) and any nested ids/links.
    const label = h => {
      const c = h.cloneNode(true);
      c.querySelectorAll('.katex-mathml, .hlink, .anchor').forEach(x => x.remove());
      c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      c.querySelectorAll('a').forEach(a => a.replaceWith(...a.childNodes));
      return c.querySelector('.katex') ? c.innerHTML : esc(c.textContent);
    };
    rail.innerHTML = '<h6>本节站点</h6>' + hs.map(h => `<a href="#${h.id}" class="${h.tagName === 'H3' ? 'l3' : ''}" data-h="${h.id}">${label(h)}</a>`).join('');
    // Highlight the last heading above the reading line. (An IntersectionObserver only fired while a heading
    // crossed a thin band, so after a jump or inside a long passage nothing was highlighted.)
    railState = { rail, hs, links: $$('a', rail), cur: null };
    railSync();
  }
  let railState = null, railRaf = 0;
  function railSync() {
    railRaf = 0;
    const st = railState; if (!st || !st.rail.isConnected) return;
    let cur = null;
    for (const h of st.hs) { if (h.getBoundingClientRect().top <= 120) cur = h; else break; }
    const id = cur ? cur.id : null; if (id === st.cur) return; st.cur = id;
    let on = null;
    st.links.forEach(a => { const k = a.dataset.h === id; a.classList.toggle('on', k); if (k) on = a; });
    if (on) { const r = st.rail; if (on.offsetTop < r.scrollTop || on.offsetTop + on.offsetHeight > r.scrollTop + r.clientHeight) r.scrollTop = on.offsetTop - r.clientHeight / 3; }
  }
  window.addEventListener('scroll', () => { if (railState && !railRaf) railRaf = requestAnimationFrame(railSync); }, { passive: true });
  // the last place read, for 接着读 on the home page
  let posT = null;
  function keepPos() {
    if (!secById[current] || !$('.doc .sec-head', main)) return; let key = current;
    for (const a of $$('.doc>article.node', main)) { if (a.getBoundingClientRect().top <= innerHeight * .45) key = a.id; else break; }
    const p = LS.get('gs-pos', {}), o = p && typeof p === 'object' && !Array.isArray(p) ? p : {}; o.last = { sec: current, key, t: Date.now() }; LS.set('gs-pos', o);
  }
  window.addEventListener('scroll', () => { clearTimeout(posT); posT = setTimeout(keepPos, 400); }, { passive: true });
  function lastPlace() {
    const p = LS.get('gs-pos', {}), l = p && p.last; if (!l || typeof l !== 'object') return null; const sec = secById[l.sec]; if (!sec) return null;
    const n = l.key && G.nodes[l.key], ok = n || (l.key && G.anchors && G.anchors[l.key]); return { href: ok ? l.key : l.sec, text: `${sec.num} ${n ? n.t : sec.title}` };
  }
  function secHead(sec) {
    return `<div class="sec-head"><div class="crumb">${rd(sec.line)}<span>${esc(LN[sec.line])}${sec.num === LN[sec.line] ? '' : ' · ' + esc(sec.num)}</span></div><h1>${esc(sec.title)}</h1></div>`;
  }
  function pager(sec) {
    const p = G.sections[sec.idx - 1], n = G.sections[sec.idx + 1];
    return `<nav class="pager">${p ? `<a href="#${p.id}"><small>上一站</small>${esc(p.num)} ${esc(p.title)}</a>` : '<span></span>'}${n ? `<a class="next" href="#${n.id}"><small>下一站</small>${esc(n.num)} ${esc(n.title)}</a>` : '<span></span>'}</nav>`;
  }
  async function showSection(id, focus, back) {
    const sec = secById[id];
    if (current === id && $('.doc .sec-head', main)) { if (back) restorePos(back, focus); else if (focus) jump(focus); else window.scrollTo(0, 0); return; }
    Plot.prune && Plot.prune();
    main.className = 'main'; main.dataset.line = sec.line;
    main.innerHTML = `<div class="doc"><div class="loading">正在载入 ${esc(sec.num)} ${esc(sec.title)}……<div class="bar"><i></i></div></div></div><aside class="rail"></aside>`;
    setCur(id);
    let data;
    try { data = await fetchSection(id); }
    catch (e) { if (current === id) $('.doc', main).innerHTML = secHead(sec) + '<p>这一站还在施工，先去别的站逛逛。</p>' + pager(sec); return; }
    if (current !== id) return;
    const doc = $('.doc', main);
    doc.innerHTML = secHead(sec) + data.html + pager(sec);
    if (data.wfn && !data.wdone) { try { data.wfn(window.W); } catch (e) { console.error(e); } data.wdone = true; }
    enhance(doc, sec);
    if (back && back.ui) uiApply(doc, back.ui); // coming back: reopen the proofs and answers that were open
    // Typeset in two passes so a section (~2500 formulas) paints quickly: first the headings (for the rail), the
    // top of the section and the blocks around the jump target; then everything else in short slices.
    // __secReady / 'sec-ready' still fire only when the whole section is done.
    const blocks = Array.from(doc.childNodes).filter(n => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim()));
    const ft = back ? anchorEl(back.a) : focus && document.getElementById(focus);
    const fi = ft ? blocks.findIndex(b => b.contains(ft)) : -1;
    typeQ = { doc, done: new Set() };
    $$('h2, h3', doc).forEach(renderMath);
    blocks.forEach((b, i) => { if (i < 14 || (fi >= 0 && i >= fi - 6 && i <= fi + 4)) typeset(b); });
    buildRail(doc);
    document.title = sec.num + ' ' + sec.title + ' · 高数上全链路';
    if (back) restorePos(back, focus); else if (focus) jump(focus); else window.scrollTo(0, 0);
    const tok = typing = {}; let k = 0;
    while (k < blocks.length) {
      await new Promise(r => setTimeout(r, 0));
      if (current !== id || !doc.isConnected) { if (typing === tok) typing = null; return; }
      const t0 = performance.now();
      while (k < blocks.length && performance.now() - t0 < 30) typeset(blocks[k++]);
    }
    if (typing === tok) typing = null;
    window.__secReady = id;
    document.dispatchEvent(new CustomEvent('sec-ready', { detail: id }));
  }
  let typeQ = null, typing = null;
  function typeset(b) {
    if (!typeQ || typeQ.done.has(b)) return; typeQ.done.add(b);
    if (b.nodeType === 3) { // display math written directly between blocks: typeset it in a temporary wrapper
      if (!b.parentNode) return;
      const w = document.createElement('span'); b.replaceWith(w); w.appendChild(b); renderMath(w);
      const kids = Array.from(w.childNodes); w.replaceWith(...kids); kids.forEach(x => { if (x.nodeType === 1) watchOverflow(x); });
      return;
    }
    renderMath(b); gluePunct(b); watchOverflow(b); mountWidgets(b);
  }
  function jump(id) {
    if (!id) return; const t = document.getElementById(id); if (!t) return;
    if (typeQ && typeQ.doc.contains(t)) { let b = t; while (b.parentNode && b.parentNode !== typeQ.doc) b = b.parentNode; typeset(b); }
    const gn = t.closest('.node[data-g]'); if (gn && gn !== t) gn.dataset.g = '3'; // a link into a hidden proof opens it
    t.scrollIntoView({ block: 'start' });
    if (t.matches('.node, .example')) { t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }
    // Blocks near the target only get their real height once rendered (content-visibility) or typeset, which can
    // push the target away from the top; keep it pinned for a moment unless the reader starts scrolling.
    const go = !pin; pin = { t, until: performance.now() + 2500 }; if (go) requestAnimationFrame(pinTick);
  }
  let pin = null;
  function pinTo(t, off) {
    if (typeQ && typeQ.doc.contains(t)) { let b = t; while (b.parentNode && b.parentNode !== typeQ.doc) b = b.parentNode; typeset(b); }
    const gn = t.closest('.node[data-g]'); if (gn && gn !== t) gn.dataset.g = '3';
    window.scrollBy(0, t.getBoundingClientRect().top - off); const go = !pin; pin = { t, off, until: performance.now() + 2500 }; if (go) requestAnimationFrame(pinTick);
  }
  function pinTick() {
    if (!pin) return;
    const p = pin, now = performance.now();
    if (!p.t.isConnected || (now > p.until && !typing) || now > p.until + 8000) { pin = null; return; }
    const want = p.off != null ? p.off : parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const dy = p.t.getBoundingClientRect().top - want;
    if (Math.abs(dy) > 2) { if (p.off != null) window.scrollBy(0, dy); else p.t.scrollIntoView({ block: 'start' }); }
    requestAnimationFrame(pinTick);
  }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(ev => window.addEventListener(ev, () => { pin = null; }, { passive: true, capture: true }));

  // ---------------- popover ----------------
  const pop = document.createElement('div'); pop.className = 'pop'; pop.setAttribute('role', 'dialog'); document.body.appendChild(pop);
  let popT = null, popFor = null;
  const canHover = () => window.matchMedia('(hover:hover)').matches;
  function nodeInfo(id) {
    const n = G.nodes[id], sec = secById[n.s], l = sec.line;
    return `<div class="ph">${rd(l)}<span class="kind" style="--kc:var(--${n.k})">${KIND[n.k] || ''} ${esc(n.no || '')}</span><b>${esc(n.t)}</b></div>
      <div class="pb">${n.st || esc(n.note || '')}</div>
      <div class="pf"><a class="btn" href="#${id}">去这一站</a><button class="btn" type="button" data-trace="${id}">追溯到公理</button>${/^(def|ax)$/.test(n.k) ? '' : `<button class="btn" type="button" data-peek="${id}">就在这里看证明</button>`}</div>
      <div style="color:var(--muted);font-size:12.5px;margin-top:6px">${esc(sec.num)} ${esc(sec.title)}${sec.ready ? '' : '（施工中）'}</div>`;
  }
  async function peekProof(b) {
    const id = b.dataset.peek, host = b.closest('.pop, .map-side, .hinfo'); if (!host || !G.nodes[id]) return; b.disabled = true;
    try {
      const S = await secData(G.nodes[id].s), art = S.root.querySelector('article[id="' + id + '"]'), pr = art && (art.querySelector('.proof') || art.querySelector('.cited')), w = el('div', 'peek'); if (!host.isConnected) return;
      if (pr) Array.from(clean(pr).childNodes).forEach(x => w.append(x)); else w.innerHTML = '<p>这一站没有单独的证明，来历写在它自己的卡片里。</p>';
      $$('a[href^="#"]', w).forEach(x => { const t = decodeURIComponent(x.getAttribute('href').slice(1)); if (G.nodes[t]) { x.classList.add('ref'); x.style.setProperty('--rc', `var(--l${lineOf(t)})`); } });
      renderMath(w); gluePunct(w); watchOverflow(w); b.remove(); const st = host.querySelector('.pb'); if (st) st.after(w); else host.append(w);
      if (host === pop && canHover() && popFor) { const r = popFor.getBoundingClientRect(), ph = pop.offsetHeight; let top = r.bottom + 8; if (top + ph > innerHeight - 8) top = Math.max(8, Math.min(r.top - ph - 8, innerHeight - ph - 8)); pop.style.top = top + 'px'; }
    } catch (e) { b.disabled = false; b.textContent = '没加载出来，再点一次'; }
  }
  function showPop(a) {
    const id = a.dataset.ref; if (!G.nodes[id]) return;
    popFor = a; pop.innerHTML = nodeInfo(id); renderMath(pop); gluePunct(pop); pop.classList.add('open'); pop.scrollTop = 0;
    const r = a.getBoundingClientRect(); const ph = pop.offsetHeight, pw = pop.offsetWidth;
    let top = r.bottom + 8; if (top + ph > innerHeight - 8) top = Math.max(8, r.top - ph - 8);
    const left = Math.min(Math.max(8, r.left), innerWidth - pw - 8);
    pop.style.top = top + 'px'; pop.style.left = left + 'px';
  }
  function hidePop() { pop.classList.remove('open'); popFor = null; }
  document.addEventListener('mouseover', e => {
    if (!canHover()) return;
    const a = e.target.closest && e.target.closest('[data-ref]'); if (!a || a === popFor) return;
    clearTimeout(popT); popT = setTimeout(() => showPop(a), 280);
  });
  document.addEventListener('mouseout', e => {
    if (!canHover()) return;
    const a = e.target.closest && e.target.closest('[data-ref]'); if (!a || (e.relatedTarget && a.contains(e.relatedTarget))) return;
    clearTimeout(popT); popT = setTimeout(() => { if (!pop.matches(':hover')) hidePop(); }, 320);
  });
  pop.addEventListener('mouseenter', () => clearTimeout(popT));
  pop.addEventListener('mouseleave', () => { if (canHover()) popT = setTimeout(hidePop, 250); });
  window.addEventListener('scroll', () => { if (popFor) hidePop(); }, { passive: true });
  // touch screens: a tap outside the preview (and not on another reference) closes it
  document.addEventListener('click', e => { if (popFor && !canHover() && !e.target.closest('.pop, [data-ref], .asksel, .asktoast')) hidePop(); }, true);

  // ---------------- trace modal ----------------
  const modal = document.createElement('div'); modal.className = 'modal'; modal.innerHTML = '<div class="box" role="dialog" aria-modal="true"><div class="mh"></div><div class="mb"></div></div>'; document.body.appendChild(modal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  function closeModal() { modal.classList.remove('open'); }
  let traceNow = null;
  function openTrace(id, mode) {
    mode = mode || 'up'; hidePop();
    const n = G.nodes[id]; if (!n) return;
    traceNow = { id, mode };
    const set = mode === 'up' ? MetroMap.ancestors(G, id) : MetroMap.descendants(G, id); set.add(id);
    const ids = G.order.filter(x => set.has(x));
    const E = MetroMap.subEdges(G, ids, false);
    const mh = $('.mh', modal), mb = $('.mb', modal);
    mh.innerHTML = `${rd(lineOf(id))}<h3>${mode === 'up' ? '追溯' : '影响'}：${esc(n.t)}</h3><span style="flex:1"></span>
      <button class="btn${mode === 'up' ? ' on' : ''}" type="button" data-mode="up">它依赖谁</button><button class="btn${mode === 'down' ? ' on' : ''}" type="button" data-mode="down">拆掉它，谁会倒</button><button class="btn" type="button" data-close>关闭</button>`;
    const path = mode === 'up' ? MetroMap.readingPath(G, id) : ids;
    const k = path.filter(x => done.has(x)).length;
    mb.innerHTML = `<div class="trace-grid">
      <div class="map-wrap"></div>
      <div class="trace-list">
        <p style="margin-top:0"><b>${mode === 'up' ? '从公理出发、读懂这一站的完整路线' : '拆掉这一站，下面这些站的证明全部失效'}</b><br><span style="color:var(--muted)">共 ${path.length} 站${mode === 'up' ? '' : `，占全书 ${Math.round((path.length - 1) / G.order.length * 100)}%`}，你已掌握 ${k} 站。${mode === 'up' ? '按顺序读，每一站只用到它前面的站。' : '一个定理值多少钱，就看它倒下时带走多少站。'}</span></p>
        <ol>${path.map(x => `<li><a class="chip" href="#${x}" data-ref="${x}" style="${x === id ? 'border-color:var(--ink);font-weight:700' : ''}">${rd(lineOf(x))}${esc(G.nodes[x].t)}${done.has(x) ? ' ✓' : ''}</a></li>`).join('')}</ol>
      </div></div>`;
    const wrap = $('.map-wrap', mb);
    const m = MetroMap.draw(G, wrap, ids, E, { focus: id, done, layout: { colW: 150, rowH: 52, padL: 130 }, onPick: x => { leaving = snap(); closeModal(); location.hash = x; } });
    MetroMap.dragScroll(wrap);
    modal.classList.add('open');
    $$('[data-mode]', mh).forEach(b => b.addEventListener('click', () => openTrace(id, b.dataset.mode)));
    $('[data-close]', mh).addEventListener('click', closeModal);
    // start with the focus station in view (it is the right-most station but usually not in the top lane)
    const fp = m.L.pos[id];
    if (fp) { wrap.scrollLeft = fp.x - wrap.clientWidth * .6; wrap.scrollTop = fp.y - wrap.clientHeight / 2; } else wrap.scrollLeft = wrap.scrollWidth;
  }

  // ---------------- global clicks ----------------
  document.addEventListener('click', e => {
    // no hover on a touch screen: tapping a reference opens its preview instead of jumping away; the preview's own buttons do the jumping
    const rf = !canHover() && e.target.closest('[data-ref]');
    if (rf && !rf.closest('.pop') && G.nodes[rf.dataset.ref]) { e.preventDefault(); showPop(rf); return; }
    const tr = e.target.closest('[data-trace]'); if (tr) { e.preventDefault(); openTrace(tr.dataset.trace); return; }
    const pk = e.target.closest('[data-peek]'); if (pk) { e.preventDefault(); peekProof(pk); return; }
    const cb = e.target.closest('[data-chal]'); if (cb) { setChal(!chal); return; }
    const dn = e.target.closest('button[data-done]');
    if (dn) {
      const id = dn.dataset.done; setDone(id, !done.has(id)); return;
    }
    const a = e.target.closest('a[href^="#"]');
    if (a) { hidePop(); if (modal.classList.contains('open') && !a.closest('.mh')) closeModal(); }
  });

  // ---------------- search ----------------
  const sIn = $('#q'), sRes = $('#qres');
  const index = G.order.map(id => { const n = G.nodes[id]; return { id, t: n.t, k: KIND[n.k] || '', l: lineOf(id), hay: (n.t + ' ' + id + ' ' + (n.note || '')).toLowerCase() }; })
    .concat(G.sections.map(s => ({ id: s.id, t: s.num + ' ' + s.title, k: '章节', l: s.line, hay: (s.num + ' ' + s.title + ' ' + s.id).toLowerCase() })));
  let sel = 0, hits = [];
  function doSearch() {
    const q = sIn.value.trim().toLowerCase();
    if (!q) { sRes.classList.remove('open'); return; }
    const terms = q.split(/\s+/);
    hits = index.filter(x => terms.every(t => x.hay.includes(t)))
      .map(x => ({ x, sc: (x.t.toLowerCase().startsWith(terms[0]) ? 0 : x.t.toLowerCase().includes(terms[0]) ? 1 : 2) }))
      .sort((a, b) => a.sc - b.sc).slice(0, 30).map(o => o.x);
    sel = 0;
    sRes.innerHTML = hits.length ? hits.map((x, i) => `<a href="#${x.id}" class="${i === sel ? 'sel' : ''}">${rd(x.l)}<span>${esc(x.t)}</span><span class="k">${esc(x.k)}</span></a>`).join('') : '<div style="padding:10px;color:var(--muted)">没找到。换个关键词？比如“罗尔”“泰勒”“曲率”。</div>';
    sRes.classList.add('open');
  }
  sIn.addEventListener('input', doSearch);
  sIn.addEventListener('focus', doSearch);
  sIn.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(hits.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); $$('a', sRes).forEach((a, i) => a.classList.toggle('sel', i === sel)); }
    else if (e.key === 'Enter' && hits[sel]) { leaving = snap(); location.hash = hits[sel].id; sRes.classList.remove('open'); sIn.value = ''; sIn.blur(); }
    else if (e.key === 'Escape') { sRes.classList.remove('open'); sIn.blur(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) sRes.classList.remove('open'); });
  sRes.addEventListener('click', e => { if (e.target.closest('a')) { sRes.classList.remove('open'); sIn.value = ''; } });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== sIn && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); sIn.focus(); }
    if (e.key === 'Escape') { closeModal(); hidePop(); setMenu(false); }
  });
  // phone menu drawer: toggle, and close on a tap outside it (that tap does nothing else)
  const menuBtn = $('#menu');
  function setMenu(open) { side.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); }
  menuBtn.setAttribute('aria-controls', 'side'); menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.addEventListener('click', () => setMenu(!side.classList.contains('open')));
  document.addEventListener('click', e => { if (side.classList.contains('open') && window.matchMedia('(max-width:900px)').matches && !e.target.closest('#side, #menu')) { e.preventDefault(); e.stopPropagation(); setMenu(false); } }, true);
  if (window.matchMedia('(max-width:600px)').matches) sIn.placeholder = '搜站点：罗尔、泰勒、曲率…';

  // ---------------- home & map ----------------
  function coreIds() { return G.order.filter(id => G.nodes[id].tier === 'core'); }
  function mapCard(wrap, id) {
    let c = $('.map-side', wrap.parentNode);
    if (!c) { c = document.createElement('div'); c.className = 'map-side'; wrap.parentNode.appendChild(c); }
    c.innerHTML = nodeInfo(id) + '<button class="btn" type="button" style="margin-top:8px" data-x>关闭</button>';
    renderMath(c); gluePunct(c); c.classList.add('open');
    $('[data-x]', c).addEventListener('click', () => c.classList.remove('open'));
  }
  function drawMap(wrap, filter, scale) {
    const ids = filter === 'all' ? G.order.slice() : coreIds();
    const E = MetroMap.subEdges(G, ids, filter !== 'all');
    return MetroMap.draw(G, wrap, ids, E, { done, scale: scale || 1, onPick: id => mapCard(wrap, id) });
  }
  function legend() {
    return `<div class="map-legend">${Object.keys(LN).filter(l => G.sections.some(s => s.line == l)).map(l => `<span><i style="background:var(--l${l})"></i>${esc(LN[l])}</span>`).join('')}<span><i style="background:var(--l1)"></i>${canHover() ? '悬停' : '点一站'}：红线 = 它依赖的，蓝线 = 依赖它的</span></div>`;
  }
  function showHome() {
    setCur(null); main.className = 'main wide'; main.removeAttribute('data-line');
    document.title = '高数上全链路';
    const ns = Object.values(G.nodes);
    const thm = ns.filter(n => ['thm', 'lem', 'cor', 'prop'].includes(n.k)).length;
    const groups = {}; G.sections.forEach(s => (groups[s.line] = groups[s.line] || []).push(s));
    const nDone = Object.keys(G.nodes).filter(id => done.has(id)).length, pct = ns.length ? Math.round(nDone / ns.length * 100) : 0;
    const prog = nDone
      ? `<div class="prog"><span>你的进度：已掌握 <strong>${nDone}</strong> / ${ns.length} 站（${pct < 1 ? '不到 1%' : pct + '%'}）</span><span class="pbar"><i style="width:${Math.max(pct, 1)}%"></i></span></div>`
      : `<div class="prog"><span>读懂一站，就点卡片右上角的“我懂了”：进度记在这台设备上，侧栏和地铁图都会标出来。</span></div>`;
    const last = lastPlace(), nDue = dueList().length;
    const goon = `<div class="goon">${last ? `<a class="btn on" href="#${last.href}">接着读：${esc(last.text)}</a>` : ''}${nDue ? `<a class="btn" href="#review">复习：${nDue} 站到期</a>` : ''}<a class="btn" href="#exam">期末复习：按真题考点</a></div>`;
    main.innerHTML = `<div class="home">
      <section class="hero"><div><h1>高等数学（上）<br>第一性原理全链路</h1>
        <p>把同济版上册（数二范围）的每个定义、定理、公式都当成一座地铁站：它从哪几站换乘而来，又通往哪里，全部画出来、证出来。起点只有一条公理——确界原理；终点是二阶常系数线性微分方程。</p>${goon}</div>
        <div class="stats"><div><b>${ns.length}</b><span>座站点（定义 / 定理 / 公式 / 方法）</span></div><div><b>${thm}</b><span>条定理、引理与性质，几乎全部给证明</span></div><div><b>${G.sections.filter(s => s.ready).length}</b><span>个小节已开通</span></div><div><b>${G.widgets || 0}</b><span>张可以动手拖的互动图</span></div>${prog}</div>
      </section>
      <section class="band"><h2 style="margin-top:0">定理地铁图：横向是“离公理有多远”，每条色带是一章</h2>${legend()}
        <div style="position:relative"><div class="map-wrap" id="homeMap"></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn on" type="button" data-f="core">只看主干站</button><button class="btn" type="button" data-f="all">显示全部站点</button><button class="btn" type="button" data-z="-1">缩小</button><button class="btn" type="button" data-z="1">放大</button><a class="btn" href="#s90-panorama">读终章：五条主干线</a></div>
      </section>
      <section class="band"><h2>三种读法</h2><div class="ways">
        <div><h3>顺着线路坐</h3><p>从左边“地基”开始按小节读。每张站牌卡片都写明：为什么需要它、它说了什么、怎么想到证明、严格证明、它后面被谁用到。</p></div>
        <div><h3>从终点倒着追</h3><p>任何一张卡片点“追溯到公理”，会画出它的全部前置站，并给出一条从公理读到它的最短完整路线。看不懂一个证明？多半是某个前置站没坐过。</p></div>
        <div><h3>在地图上闲逛</h3><p>${canHover() ? '把鼠标悬停在地铁图的任意站点：红色是它依赖的整条链，蓝色是它支撑起的所有结论。点一下就能读到它的内容。' : '点一下地铁图的任意站点：红色是它依赖的整条链，蓝色是它支撑起的所有结论，弹出的卡片里就是它的内容。'}</p></div>
      </div></section>
      <section class="band"><h2>先看这个：这栋楼是倒着盖的</h2><div class="ways">
        <div><h3>倒着盖的大楼：按年份重放全书</h3><p>书从公理往上讲，人类却是从顶楼往下盖的：导数和积分用了两百年，极限才有定义；又过了五十年，实数才被造出来。拖动年份，看 ${ns.length} 站哪一年出现、哪些在半空中悬了多久。</p><a class="btn" href="#history">去看大楼</a></div>
        <div class="ai-only"><h3>讲给我听：她来批改你的证明</h3><p>每张卡片右上角多了一个“讲给我听”。证明别看，用你自己的话讲一遍它为什么成立，页面里的 Claude 会对照本站的证明和依赖图批改：哪一步漏了，哪里是循环论证，然后追问你一个问题。</p><a class="btn" href="#thm-rolle">拿罗尔定理试试</a></div>
      </div></section>
      <section class="band"><h2>别光看：几种逼自己动脑的办法</h2><div class="ways">
        <div><h3>挑战模式：先猜后看</h3><p>打开以后，每张定理卡片只露出“为什么需要它”和结论，证明先藏起来。你先自己想，想不出再要提示：第一条只告诉你用到哪几站，第二条给思路，最后才是完整证明。能自己拼出来的证明，才算你的。</p><button class="btn" type="button" data-chal></button></div>
        <div><h3>连线挑战：考依赖关系</h3><p>题目由依赖图自动出，永远做不完。一类问“证明它直接用到哪几站”，选项里混着反过来要靠它才能证的站，选了就是循环论证；另一类让你把四站按逻辑先后排好，还有一类问抽掉一站以后另一站倒不倒。</p><a class="btn" href="#quiz">来几题</a></div>
        <div><h3>去掉一个条件：看它怎么垮</h3><p>定理卡片里有一张会动的图。把条件一个一个去掉，图当场换成反例，再点一下，看证明断在哪一步。</p><a class="btn" href="#thm-rolle">拿罗尔定理试试</a></div>
        <div><h3>复习：懂了的会回来考你</h3><p>点过“我懂了”的站，隔 1、3、7、16、35、90 天回来问你一次。答对了隔得更久，答错了第二天重来。</p><a class="btn" href="#review">去复习</a></div>
        <div><h3>抽掉一站：看谁跟着倒</h3><p>抽掉确界原理，或者任何一站，看倒塌从地基往上传，一直传到微分方程。</p><a class="btn" href="#cut">动手抽</a></div>
        <div><h3>有理数镇：没有确界原理的地方</h3><p>二十条定理搬到一个只认分数的镇上。你来押，哪几条还站得住。</p><a class="btn" href="#rational">进镇</a></div>
      </div></section>
      <section class="band"><h2>线路与站点</h2><div class="lines">${Object.keys(groups).map(Number).sort((a, b) => a - b).map(l => `<div class="ln"><h3>${rd(l)}${esc(LN[l])}</h3>${groups[l].map(s => `<a href="#${s.id}"><span class="n">${esc(s.num)}</span><span>${esc(s.title)}</span></a>`).join('')}</div>`).join('')}</div></section>
    </div>`;
    const wrap = $('#homeMap'); let filter = 'core', scale = window.matchMedia('(max-width:600px)').matches ? .8 : 1, m = drawMap(wrap, filter, scale);
    MetroMap.dragScroll(wrap);
    $$('[data-f]', main).forEach(b => b.addEventListener('click', () => { filter = b.dataset.f; $$('[data-f]', main).forEach(x => x.classList.toggle('on', x === b)); m = drawMap(wrap, filter, scale); }));
    $$('[data-z]', main).forEach(b => b.addEventListener('click', () => { scale = Math.max(.4, Math.min(1.6, scale + (+b.dataset.z) * .2)); m.setScale(scale); }));
    setChal(chal);
    window.scrollTo(0, 0);
  }
  function showMap() {
    setCur(null); main.className = 'main wide'; main.removeAttribute('data-line');
    document.title = '全部站点地铁图 · 高数上全链路';
    main.innerHTML = `<div><h1 style="font-size:34px">全部站点地铁图</h1>${legend()}<div style="position:relative"><div class="map-wrap" id="fullMap" style="height:calc(100vh - 230px);height:calc(100dvh - 230px)"></div></div></div>`;
    const wrap = $('#fullMap'); drawMap(wrap, 'all', 1); MetroMap.dragScroll(wrap);
  }

  // ---------------- quiz: questions generated from the dependency graph ----------------
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, k) => shuffle(a.slice()).slice(0, Math.max(0, k));
  const PROVED = ['thm', 'lem', 'cor', 'prop', 'form', 'meth'];
  function quizPool(scope) {
    let ids = G.order.filter(id => G.nodes[id].st);
    if (scope === 'core') ids = ids.filter(id => G.nodes[id].tier === 'core');
    if (scope === 'done') ids = ids.filter(id => done.has(id));
    return ids;
  }
  function makeDepsQ(ids) {
    const c = ids.filter(id => PROVED.includes(G.nodes[id].k) && (G.nodes[id].d || []).filter(i => G.nodes[i]).length >= 2);
    if (!c.length) return null;
    const x = c[rnd(c.length)], n = G.nodes[x], d = n.d.filter(i => G.nodes[i]);
    const anc = MetroMap.ancestors(G, x), des = MetroMap.descendants(G, x);
    const yes = sample(d, Math.min(d.length, 2 + rnd(2)));
    const dl = Array.from(des).filter(i => i !== x && G.nodes[i].k !== 'def');
    const direct = dl.filter(i => (G.rev[x] || []).includes(i));
    const circ = sample(direct.length ? direct : dl, Math.min(dl.length, 1 + rnd(2)));
    const L = lineOf(x), xi = ordIdx[x];
    const near = G.order.filter(i => i !== x && !anc.has(i) && !des.has(i) && !(n.ad || []).includes(i) && G.nodes[i].k !== 'def' && ordIdx[i] < xi && Math.abs(lineOf(i) - L) <= 1);
    const no = sample(near, Math.max(1, 5 - yes.length - circ.length));
    const why = {}; yes.forEach(i => why[i] = 'yes'); circ.forEach(i => why[i] = 'circ'); no.forEach(i => why[i] = 'no');
    return { type: 'deps', x, opts: shuffle(Object.keys(why)), why };
  }
  function makeChainQ(ids) {
    for (let t = 0; t < 60; t++) {
      const chain = [ids[rnd(ids.length)]];
      while (chain.length < 4) {
        const c = (G.nodes[chain[chain.length - 1]].d || []).filter(i => G.nodes[i] && G.nodes[i].k !== 'def' && !chain.includes(i));
        if (!c.length) break; chain.push(c[rnd(c.length)]);
      }
      if (chain.length === 4) { chain.reverse(); return { type: 'chain', chain, opts: shuffle(chain.slice()) }; }
    }
    return null;
  }
  // without a, is b still proved? asked the book's way: through the chain of proofs written here
  function makeCutQ(ids) {
    const real = ids.filter(i => G.nodes[i].k !== 'def'), soft = i => (G.nodes[i].ad || []), one = a => a[rnd(a.length)];
    for (let t = 0; t < 40 && real.length > 1; t++) {
      const a = one(real), down = MetroMap.descendants(G, a), up = MetroMap.ancestors(G, a), yes = Math.random() < .5; let c;
      if (yes) { c = real.filter(i => down.has(i)); const far = c.filter(i => !(G.nodes[i].d || []).includes(a)); if (far.length && Math.random() < .75) c = far; }
      else {
        const dark = new Set(down); dark.add(a); const plainly = i => !soft(i).some(x => dark.has(x)) && ![...MetroMap.ancestors(G, i)].some(y => soft(y).some(x => dark.has(x))); // an optional second proof would blur the answer
        const no = real.filter(i => i !== a && !down.has(i)), back = no.filter(i => up.has(i)), near = no.filter(i => !up.has(i) && ordIdx[i] > ordIdx[a] && Math.abs(lineOf(i) - lineOf(a)) <= 1);
        c = (back.length && Math.random() < .4 ? back : near.length ? near : no).filter(plainly);
      }
      if (c.length) return { type: 'cut', a, b: one(c), yes };
    }
    return null;
  }
  function lineTo(a, b) { // the shortest line of direct uses from a up to b
    const from = { [b]: null }, q = [b]; while (q.length) { const x = q.shift(); if (x === a) { const o = []; for (let y = a; y != null; y = from[y]) o.push(y); return o; } (G.nodes[x].d || []).filter(y => G.nodes[y]).forEach(y => { if (!(y in from)) { from[y] = x; q.push(y); } }); } return [a, b];
  }
  const qLabel = id => `${rd(lineOf(id))}<span>${esc(G.nodes[id].t)}</span>`;
  let quizKeep = null, histKeep = null;
  function showQuiz(keep) {
    setCur('quiz'); main.className = 'main wide'; main.removeAttribute('data-line');
    document.title = '连线挑战 · 高数上全链路';
    if (keep && quizKeep && !quizKeep.isConnected) { main.innerHTML = ''; main.appendChild(quizKeep); return; }
    const stat = Object.assign({ r: 0, t: 0, s: 0, b: 0 }, LS.get('gs-quiz', {}));
    let scope = LS.get('gs-quiz-scope', 'core');
    main.innerHTML = `<div class="quiz"><h1>连线挑战</h1>
      <p class="qlead">背下一个定理不算懂。说得出它踩在哪几站上、又撑着哪几站，才算懂。题目由全书 ${G.order.length} 站的依赖图自动出，答完会告诉你每个选项对在哪、错在哪。</p>
      <div class="qbar"><label>出题范围 <select id="qscope"><option value="core">主干站</option><option value="done">我标记“已掌握”的站</option><option value="all">全部站点</option></select></label><span class="qstat"></span></div>
      <div class="qcard"></div></div>`;
    const card = $('.qcard', main), sc = $('#qscope', main), st = $('.qstat', main);
    sc.value = scope;
    const showStat = () => { st.textContent = stat.t ? `做了 ${stat.t} 题，对 ${stat.r} 题 · 连对 ${stat.s} 题（最高 ${stat.b}）` : '还没开始'; };
    const record = ok => { stat.t++; if (ok) { stat.r++; stat.s++; stat.b = Math.max(stat.b, stat.s); } else stat.s = 0; LS.set('gs-quiz', stat); showStat(); };
    const foot = (x, ok, msg) => `<div class="qres ${ok ? 'ok' : 'bad'}"><b>${ok ? '全对。' : '没全对。'}</b>${msg}</div><div class="qact"><button class="btn on" type="button" data-next>下一题</button><a class="btn" href="#${x}">去读${esc(G.nodes[x].t)}</a><button class="btn" type="button" data-trace="${x}">看它的整条链</button></div>`;
    function next() {
      const ids = quizPool(scope);
      const q = ids.length < 4 ? null : (z => (z < .3 && makeChainQ(ids)) || (z >= .3 && z < .6 && makeCutQ(ids)))(Math.random()) || makeDepsQ(ids) || makeChainQ(ids);
      if (!q) { card.innerHTML = `<p>这个范围里的站还不够出题。${scope === 'done' ? '先去读几站、点“我懂了”，或者把范围换成主干站。' : ''}</p>`; return; }
      if (q.type === 'deps') {
        const n = G.nodes[q.x];
        card.innerHTML = `<p class="qq">下面这一站的证明里，<b>直接</b>用到了哪几站？（多选。小心：有的选项反过来要靠它才能证，选了就是循环论证。）</p>
          <div class="qnode"><div class="ph">${rd(lineOf(q.x))}<span class="kind" style="--kc:var(--${n.k})">${KIND[n.k] || ''} ${esc(n.no || '')}</span><b>${esc(n.t)}</b></div><div class="pb">${n.st}</div></div>
          <div class="qopts">${q.opts.map(i => `<button class="qopt" type="button" data-i="${i}" aria-pressed="false">${qLabel(i)}</button>`).join('')}</div>
          <div class="qact"><button class="btn on" type="button" data-submit>交卷</button><button class="btn" type="button" data-next>换一题</button></div>`;
        renderMath(card); gluePunct(card);
        $$('.qopt', card).forEach(b => b.addEventListener('click', () => { if (card.dataset.done) return; b.classList.toggle('sel'); b.setAttribute('aria-pressed', b.classList.contains('sel')); }));
        $('[data-submit]', card).addEventListener('click', () => {
          card.dataset.done = '1'; let ok = true;
          $$('.qopt', card).forEach(b => {
            const i = b.dataset.i, w = q.why[i], sel = b.classList.contains('sel'), right = (w === 'yes') === sel;
            if (!right) ok = false;
            b.classList.add(w === 'yes' ? 'yes' : 'no', right ? 'right' : 'wrong'); b.disabled = true;
            const msg = w === 'yes' ? '证明里直接用到' : w === 'circ' ? '它反过来要靠本站才能证，用它就是循环论证' : '这一站的整条证明链上都没有它';
            b.insertAdjacentHTML('beforeend', `<small>${sel ? (right ? '选对了：' : '选错了：') : (right ? '' : '漏选了：')}${msg}　<a href="#${i}" data-ref="${i}">看这一站</a></small>`);
          });
          record(ok);
          $('.qact', card).outerHTML = foot(q.x, ok, ok ? '这一站踩在哪、撑着谁，你是清楚的。' : '对照每个选项后面的说明，再去读一遍证明。');
          $('[data-next]', card).addEventListener('click', go);
        });
      } else if (q.type === 'cut') {
        card.innerHTML = `<p class="qq">要是没有<b>${esc(G.nodes[q.a].t)}</b>，<b>${esc(G.nodes[q.b].t)}</b>还证得出来吗？（按这本书的证法算。）</p>
          <div class="qopts"><button class="qopt" type="button" data-y="1">证不出来，它跟着倒</button><button class="qopt" type="button" data-y="0">照样证得出来</button></div>
          <div class="qact"><button class="btn" type="button" data-next>换一题</button></div>`;
        renderMath(card);
        $$('.qopt', card).forEach(b => b.addEventListener('click', () => {
          if (card.dataset.done) return; card.dataset.done = '1'; const ok = (b.dataset.y === '1') === q.yes;
          $$('.qopt', card).forEach(x => { x.disabled = true; const t = (x.dataset.y === '1') === q.yes; if (t) x.classList.add('yes', 'right'); else if (x === b) x.classList.add('no', 'wrong'); });
          record(ok); const way = q.yes ? lineTo(q.a, q.b) : [];
          $('.qact', card).outerHTML = (q.yes ? `<div class="qchain">${way.map(i => `<a class="chip" href="#${i}" data-ref="${i}">${qLabel(i)}</a>`).join('<span class="arr">→</span>')}</div>` : '') + foot(q.b, ok, q.yes ? '它会倒，路是上面这样一站一站连过去的。' : `它的整条证明链上没有${esc(G.nodes[q.a].t)}${MetroMap.ancestors(G, q.a).has(q.b) ? '，反倒是后者要靠前者' : ''}。`);
          $('[data-next]', card).addEventListener('click', go);
        }));
      } else {
        const top = q.chain[3]; let pick = [];
        card.innerHTML = `<p class="qq">这四站在同一条证明链上：每一站的证明都直接用到前一站。按逻辑先后依次点它们，<b>从最靠近公理的点起</b>。</p>
          <div class="qopts">${q.opts.map(i => `<button class="qopt" type="button" data-i="${i}"><i class="qn"></i>${qLabel(i)}</button>`).join('')}</div>
          <div class="qact"><button class="btn on" type="button" data-submit disabled>交卷</button><button class="btn" type="button" data-reset>重排</button><button class="btn" type="button" data-next>换一题</button></div>`;
        const paint = () => { $$('.qopt', card).forEach(b => { const k = pick.indexOf(b.dataset.i); b.classList.toggle('sel', k >= 0); b.querySelector('.qn').textContent = k >= 0 ? k + 1 : ''; }); $('[data-submit]', card).disabled = pick.length < 4; };
        $$('.qopt', card).forEach(b => b.addEventListener('click', () => { if (card.dataset.done) return; const i = b.dataset.i, k = pick.indexOf(i); if (k >= 0) pick.splice(k, 1); else pick.push(i); paint(); }));
        $('[data-reset]', card).addEventListener('click', () => { pick = []; paint(); });
        $('[data-submit]', card).addEventListener('click', () => {
          card.dataset.done = '1'; const ok = pick.every((i, k) => i === q.chain[k]);
          $$('.qopt', card).forEach(b => { b.disabled = true; b.classList.add(pick.indexOf(b.dataset.i) === q.chain.indexOf(b.dataset.i) ? 'right' : 'wrong'); });
          record(ok);
          $('.qact', card).outerHTML = `<div class="qchain">${q.chain.map(i => `<a class="chip" href="#${i}" data-ref="${i}">${qLabel(i)}</a>`).join('<span class="arr">→</span>')}</div>` + foot(top, ok, '正确顺序在上面，每个箭头都是“后一站的证明直接用到前一站”。');
          $('[data-next]', card).addEventListener('click', go);
        });
      }
      const nx = $('[data-next]', card); if (nx) nx.addEventListener('click', go);
    }
    function go() { delete card.dataset.done; next(); card.scrollIntoView({ block: 'nearest' }); }
    sc.addEventListener('change', () => { scope = sc.value; LS.set('gs-quiz-scope', scope); go(); });
    showStat(); next(); window.scrollTo(0, 0);
    quizKeep = $('.quiz', main);
  }

  // ---------------- router ----------------
  // ---------------- history: the building that was built from the roof down ----------------
  // Representative years of first appearance. A section's default year stands for every station without its own entry.
  const HSEC = { 's00-real': 1872, 's00-func': 1748, 's11-seq': 1821, 's12-func-lim': 1821, 's13-criteria': 1821, 's14-infinitesimal': 1821, 's15-continuity': 1821, 's21-derivative': 1684, 's22-rules': 1684, 's23-higher': 1695, 's24-differential': 1684, 's31-mvt': 1797, 's32-lhopital': 1696, 's33-taylor': 1715, 's34-monotone-convex': 1797, 's35-graph-curvature': 1748, 's41-antiderivative': 1675, 's42-parts-rational': 1702, 's51-riemann': 1854, 's52-ftc': 1748, 's53-improper': 1823, 's61-geometry': 1690, 's62-physics': 1740, 's71-first-order': 1694, 's72-reducible-apps': 1712, 's73-linear': 1743 };
  const HN = {};
  `thm-sqrt2-irrational|-500|毕达哥拉斯学派
thm-archimedes|-350|欧多克索斯、阿基米德（当时直接当公理用）
meth-induction|1654|帕斯卡
lem-s00-pascal|1654|帕斯卡
thm-binomial|1654|帕斯卡（更早见于贾宪、杨辉）
thm-bernoulli-ineq|1689|雅各布·伯努利
thm-amgm|1821|柯西
def-s00-abs|1821
thm-abs-ineq|1821
def-s00-quantifier|-500
meth-s00-negation|-500
ax-completeness|1872|戴德金（从有理数构造出实数）
def-sup|1872|戴德金
def-function|1837|狄利克雷
def-mapping|1837
def-trig|150|托勒密（弦表）
thm-s00-sum-angle|150|托勒密
form-s00-trig-family|150
prop-s00-trig-mono|150
def-inv-trig|1736|欧拉
prop-s00-rat-power|1656|沃利斯
def-s00-hyperbolic|1768|兰伯特
def-polar|1691|雅各布·伯努利
thm-s00-root-exist|1872
def-elementary-fn|1748|欧拉《无穷分析引论》
def-seq-limit|1821|柯西《分析教程》
def-func-limit|1821|柯西（ε-δ 的写法要等魏尔斯特拉斯）
thm-heine|1872|海涅
thm-monotone-bounded|1821|柯西（当成显然的事实，没有证）
thm-e|1683|雅各布·伯努利（算复利时撞见的）
prop-s13-e-series|1748|欧拉
prop-s13-e-bounds|1748
thm-e-limit|1748
cor-s13-e-box|1748
lem-sin-x-tan|1748
thm-sinx-x|1748
thm-nested-intervals|1817|波尔查诺
thm-bolzano-weierstrass|1817|波尔查诺（魏尔斯特拉斯后来重证）
thm-cauchy-criterion|1821|柯西
def-infinitesimal|1821|柯西（把“无穷小”改写成趋于 0 的变量）
def-continuity|1817|波尔查诺
thm-zero|1817|波尔查诺
thm-ivt|1817|波尔查诺
thm-bounded-closed|1861|魏尔斯特拉斯
thm-extreme-value|1861|魏尔斯特拉斯
def-uniform-cont|1872|海涅
prop-s15-not-uniform|1872
thm-cantor|1872|海涅（后来以康托尔命名）
form-equiv-exp-log|1748
meth-1-inf|1748
def-derivative|1666|牛顿（流数）
def-tangent|1637|费马、笛卡尔
thm-diff-cont|1823
def-one-sided-deriv|1823
prop-s21-deriv-not-cont|1875
thm-deriv-arith|1684|莱布尼茨
thm-chain-rule|1684|莱布尼茨
form-deriv-trig|1722|科茨
form-deriv-exp-log|1697|约翰·伯努利
meth-log-diff|1697|约翰·伯努利
form-deriv-inv-trig|1736
form-s22-hyperbolic|1768
prop-s22-e-slope|1748
thm-leibniz|1695|莱布尼茨
lem-s23-pascal|1654
thm-s23-implicit-exist|1877|迪尼
meth-related-rates|1671|牛顿
def-differential|1684|莱布尼茨
thm-differentiable-iff|1823
lem-s24-unique-linear|1823
def-extremum|1629
prop-s31-interior-max|1629
thm-fermat|1629|费马
thm-rolle|1691|罗尔
cor-s31-root-count|1691
thm-lagrange|1797|拉格朗日
thm-cauchy-mvt|1823|柯西
thm-darboux|1875|达布
thm-deriv-limit|1875
cor-s31-no-jump|1875
thm-lhopital-00|1696|洛必达的教科书（成果出自约翰·伯努利）
thm-s32-stolz|1885|施托尔茨
def-s33-taylor-poly|1715|泰勒
thm-taylor-peano|1889|皮亚诺
thm-taylor-unique|1889
meth-taylor-limit|1889
lem-s33-remainder-zero|1889
thm-taylor-lagrange|1797|拉格朗日
cor-s33-error-bound|1797
form-maclaurin|1742|麦克劳林
prop-s33-high-extremum|1742|麦克劳林
meth-s33-indirect|1748
thm-e-irrational|1737|欧拉
def-s33-complex|1572|邦贝利
prop-s33-complex-mult|1707|棣莫弗
form-euler|1748|欧拉
thm-extremum-1st|1684
thm-extremum-2nd|1684
def-inflection|1684
thm-s34-inflection-nec|1684
def-convex|1905|琴生
lem-s34-three-chord|1905
prop-convex-tangent|1905
prop-s34-convex-equiv|1905
thm-jensen|1906|琴生
prop-s34-weighted|1906
def-curvature|1671|牛顿
form-curvature|1671|牛顿
form-arc-diff|1671
lem-s35-arc-squeeze|1671
form-s35-curv-center|1673|惠更斯（渐屈线）
def-curvature-circle|1686|莱布尼茨（“密切圆”这个名字是他起的）
prop-s35-osculating|1686
meth-bisection|1817|波尔查诺
meth-newton|1669|牛顿
prop-s35-newton-error|1829
def-antiderivative|1666|牛顿
prop-no-antiderivative|1875
thm-parts|1675|莱布尼茨
thm-s42-fta|1799|高斯
thm-real-factor|1799
lem-s42-bezout|1779|贝祖
thm-partial-fraction|1702|莱布尼茨、约翰·伯努利
meth-weierstrass-sub|1768|欧拉
meth-irrational-int|1768
form-s42-recur-quad|1768
form-s42-sin-power|1768
prop-nonelementary|1835|刘维尔
def-riemann|1854|黎曼
prop-s51-dirichlet|1829|狄利克雷
def-darboux|1875|达布
lem-s51-sum-bracket|1875
lem-s51-refine|1875
lem-s51-osc|1875
thm-darboux-criterion|1875|达布
thm-cont-integrable|1823|柯西（证明里悄悄用了一致连续）
prop-integral-linear|1823
prop-integral-additive|1823
prop-integral-order|1823
thm-integral-estimate|1823
thm-integral-mvt|1823
thm-s51-gen-mvt|1823
def-mean-value|1823
meth-sum-limit|-250|阿基米德（用和式逼近抛物线弓形的面积）
def-upper-limit-fn|1670|巴罗
thm-ftc1|1666|牛顿
thm-newton-leibniz|1675|莱布尼茨
thm-antiderivative-exist|1823|柯西
thm-upper-limit-cont|1823
form-wallis|1656|沃利斯
def-improper-inf|1823|柯西
def-gamma|1729|欧拉
prop-s53-gamma|1729
prop-s53-sinx|1829|狄利克雷
meth-element|1675|莱布尼茨
form-area-cartesian|1675
form-volume-disk|1615|开普勒（量酒桶）
form-volume-section|1635|卡瓦列里
def-arc-length|1659
form-arc-length|1659|范·休莱特
prop-s61-gabriel|1641|托里拆利
thm-pappus|320|帕普斯
form-centroid|-250|阿基米德
form-pressure|1653|帕斯卡
form-gravity|1687|牛顿
form-work|1829|科里奥利（“功”这个词是他定的）
def-ode|1671|牛顿
thm-existence-uniqueness|1890|皮卡（柯西在 1820 年代已有雏形）
thm-s71-lipschitz-unique|1876|利普希茨
meth-separable|1691|莱布尼茨
meth-homogeneous|1691|莱布尼茨
meth-first-linear|1694|莱布尼茨
meth-bernoulli|1696|雅各布·伯努利出题，莱布尼茨解出
meth-ode-model|1691|伯努利兄弟、莱布尼茨、惠更斯（悬链线）
form-char-eq|1743|欧拉
meth-higher-const|1743|欧拉
meth-oscillation|1739|欧拉（受迫振动与共振）
meth-euler-eq|1769|欧拉
thm-homog-structure|1765|拉格朗日
thm-nonhomog-structure|1765
meth-s73-variation|1774|拉格朗日
thm-wronskian|1812|朗斯基
thm-s73-uniqueness|1876
thm-s73-existence|1876`.split('\n').forEach(r => { const p = r.split('|'); if (G.nodes[p[0]]) HN[p[0]] = [+p[1], p[2] || '']; });
  const HMILE = [
    [-500, '只有几何', '没有函数，没有极限。但毕达哥拉斯学派已经发现 $\\sqrt2$ 不是分数：数轴上有“洞”。这个洞要等两千三百多年才被正式补上。'],
    [-250, '阿基米德：先算了再说', '他把抛物线弓形切成越来越多的小块，加起来，逼出面积。这就是“和式的极限”，可当时既没有极限的定义，也没有实数的定义。'],
    [1629, '费马：极值点处“变化停住”', '还没有导数这个词，费马已经在用“让增量消失”的办法找极大极小。'],
    [1666, '牛顿、莱布尼茨：微积分诞生', '导数、积分、微积分基本定理、求导法则，几十年里全有了。可“无穷小”到底是什么，谁也说不清：它一会儿不是 0（可以做除数），一会儿又是 0（可以扔掉）。'],
    [1696, '第一本教科书，全是悬空的', '洛必达法则、罗尔定理、微分方程的各种解法都已经在用。你现在看到的高楼层几乎全亮了，而它们脚下的楼层还是空的。'],
    [1734, '贝克莱主教的嘲讽', '他把无穷小叫作“消逝的量的鬼魂”，说数学家没资格笑话神学。数学家答不上来，只能继续算，因为算出来的结果是对的。'],
    [1748, '欧拉：算得最远的人', '$e$、欧拉公式、常系数线性微分方程、函数的概念，都在这个时代。全书最高的几层在这时已经封顶。注意“悬空”的数字。'],
    [1797, '拉格朗日：想补，没补上', '他证明了中值定理、给出泰勒公式的余项，想把微积分从无穷小里救出来。但极限和连续还没有定义，证明仍然站在空气上。'],
    [1817, '波尔查诺：第一次有人往下挖', '他给出了连续的定义、零点定理、区间套的想法。证明用到“有界就有上确界”，而这一条他证不出来，因为实数还没定义。'],
    [1821, '柯西：把中间几层砌实', '极限、连续、导数、定积分第一次有了定义，这就是本书第 1 章到第 5 章的骨架。可柯西把“单调有界必收敛”当成显然，证连续函数可积时还悄悄用了一致连续。'],
    [1861, '魏尔斯特拉斯：ε-δ', '极限被写成纯粹的不等式，“无限接近”这种话从证明里消失了。最值定理也在这时出现。只差最后一层。'],
    [1872, '地基浇上了', '戴德金和康托尔从有理数构造出实数，确界原理成了能证的定理；同一年海涅补上了一致连续。本书的第 0 章，是全书最晚写成的一章。看“悬空”的数字。'],
    [1875, '收尾', '达布把可积性整理成今天的样子，皮亚诺、琴生后来补上余项和凹凸性的严格说法。楼早就盖好了，这些是在补钢筋。']
  ];
  const hYear = id => HN[id] ? HN[id][0] : (HSEC[G.nodes[id].s] || 1800);
  const hYearTxt = y => y < 0 ? `公元前 ${-y} 年前后` : y < 1500 ? `公元 ${y} 年前后` : `${y} 年前后`;
  const hDeps = id => (G.nodes[id].d || []).filter(x => G.nodes[x]);
  let HIST = null;
  function histData() {
    if (HIST) return HIST;
    const depth = {}, gy = {}, last = {};
    const fd = id => depth[id] != null ? depth[id] : (depth[id] = Math.max(-1, ...hDeps(id).map(fd)) + 1);
    // gy = the year its last ancestor appeared; last = that ancestor
    const fg = id => {
      if (gy[id] != null) return gy[id];
      let y = hYear(id), w = id; gy[id] = y;
      hDeps(id).forEach(x => { const t = fg(x); if (t > y) { y = t; w = last[x]; } });
      last[id] = w; return (gy[id] = y);
    };
    const ids = G.order.filter(id => G.nodes[id]); ids.forEach(id => { fd(id); fg(id); });
    const years = Array.from(new Set(ids.map(hYear).concat(HMILE.map(m => m[0])))).sort((a, b) => a - b);
    const steps = years.map(y => { let lit = 0, fl = 0; ids.forEach(id => { if (hYear(id) <= y) { lit++; if (gy[id] > y) fl++; } }); return { y, lit, fl }; });
    return (HIST = { ids, depth, gy, last, years, steps });
  }
  function showHistory(keep) {
    setCur('history'); main.className = 'main wide'; main.removeAttribute('data-line');
    document.title = '倒着盖的大楼 · 高数上全链路';
    if (keep && histKeep && !histKeep.isConnected) { main.innerHTML = ''; main.appendChild(histKeep); return; }
    const H = histData(), N = H.ids.length, maxD = Math.max(...H.ids.map(id => H.depth[id]));
    const W = 1000, FH = 20, HH = (maxD + 1) * FH + 56, pos = {};
    const rows = {}; H.ids.forEach(id => (rows[H.depth[id]] = rows[H.depth[id]] || []).push(id));
    Object.keys(rows).forEach(d => { const r = rows[d], gap = Math.min(26, (W - 120) / r.length); r.forEach((id, k) => pos[id] = [W / 2 + 30 + (k - (r.length - 1) / 2) * gap, HH - 34 - d * FH]); });
    const K = H.steps.length, mx = Math.max(...H.steps.map(s => s.lit));
    const sx = k => (k / (K - 1)) * 1000, sy = v => 78 - v / mx * 72;
    const area = f => 'M0,78 ' + H.steps.map((s, k) => `L${sx(k).toFixed(1)},${sy(f(s)).toFixed(1)}`).join(' ') + ' L1000,78 Z';
    const top10 = H.ids.filter(id => G.nodes[id].tier === 'core' && H.gy[id] > hYear(id)).sort((a, b) => (H.gy[b] - hYear(b)) - (H.gy[a] - hYear(a))).slice(0, 10);
    main.innerHTML = `<div class="hist"><h1>倒着盖的大楼</h1>
      <p class="qlead">这本书是从地基往上讲的：先实数，再极限，再导数、积分，最后微分方程。人类发明它的顺序几乎正好反过来。下面每个点是一站，<b>越高离公理越远</b>；拖动年份，看它们是哪一年出现的。实心 = 它依赖的每一站当时都已经有了；<b>空心 = 悬空</b>，人们已经在用它，可它脚下的某一层还不存在。</p>
      <div class="hctl">
        <div class="hyear"><b id="hY"></b><span id="hC"></span></div>
        <div class="hbtns"><button class="btn" type="button" data-h="play">▶ 从头播放</button><button class="btn" type="button" data-h="-1" aria-label="上一个年份">◀</button><button class="btn" type="button" data-h="1" aria-label="下一个年份">▶</button></div>
        <div class="hscrub"><svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true"><path class="a-lit" d="${area(s => s.lit)}"/><path class="a-fl" d="${area(s => s.fl)}"/><line id="hCur" y1="0" y2="80"/></svg>
          <input id="hR" type="range" min="0" max="${K - 1}" step="1" aria-label="年份"></div>
        <div class="hkey"><span><i class="k-fl"></i>悬空的站数</span><span><i class="k-lit"></i>已经出现的站数</span><span class="hk-axis">横轴按“有新东西出现的年份”一格一格走，不是均匀的时间</span></div>
      </div>
      <div class="hkey hk-out">横轴按“有新东西出现的年份”一格一格走，不是均匀的时间</div>
      <div class="hgrid">
        <div class="hbld"><svg id="hS" viewBox="0 0 ${W} ${HH}" role="img" aria-label="按逻辑层数排列的全部站点">
          <line class="gl" x1="40" x2="${W - 10}" y1="${HH - 20}" y2="${HH - 20}"/><text class="gt" x="${W / 2 + 30}" y="${HH - 4}" text-anchor="middle">地基：实数与确界原理</text>
          <text class="gt" x="14" y="${HH / 2}" transform="rotate(-90 14 ${HH / 2})" text-anchor="middle">逻辑上离公理的层数 →</text>
          ${H.ids.map((id, i) => `<circle data-i="${i}" cx="${pos[id][0].toFixed(1)}" cy="${pos[id][1]}" r="7.5" style="--c:var(--l${lineOf(id)})"/>`).join('')}
          <circle id="hSel" r="12.5" cx="-99" cy="-99"/></svg></div>
        <div class="hside"><div class="hmile" id="hM"></div><div class="hnew" id="hN"></div><div class="hinfo" id="hI"><p class="tip">点楼里任意一个点，看它是哪一年出现的、等了多少年才落地。</p></div></div>
      </div>
      <section class="hend"><h2>所以呢</h2>
        <p>你觉得第 0、1 章最枯燥，最不知道为什么要学，这很正常：发明微积分的人也是先用了两百年导数和积分，才回头去补它们的。<b>逻辑上最先的东西，往往是历史上最后才想明白的。</b>第一性原理不是人思考的起点，是把一门学问想透以后才挖得到的那一层。</p>
        <p>所以读这本书可以有两个方向。顺着读，你得到的是“为什么它一定对”；倒着读（先看它被拿去干什么，再问它凭什么成立），你得到的是“为什么需要它”。每张卡片最上面那一栏“为什么需要它”，就是替你保留的历史方向。</p>
        <h3>主干站里悬空最久的十站</h3><ol class="htop">${top10.map(id => `<li><a href="#${id}">${esc(G.nodes[id].t)}</a><span>${hYearTxt(hYear(id)).replace('前后', '')}出现，${H.gy[id]} 年才落地：等了 ${H.gy[id] - hYear(id)} 年</span></li>`).join('')}</ol>
        <p class="tnote">说明：年份取通行说法里有代表性的首次出现，没有单独考证的站按所在小节的时代估计，个别归属在数学史上有争议。“悬空”是按本书（现代）的证明标准说的：它引用的某一站当时还没有被定义或证明。当时的人并不是在瞎算，他们靠的是几何直觉和算出来总是对这件事。</p>
      </section></div>`;
    renderMath(main);
    const R = $('#hR'), cs = $$('#hS circle[data-i]'), playB = $('[data-h=play]', main);
    let k = Math.max(0, H.years.indexOf(1748)), timer = null, sel = null;
    const info = id => {
      const y = hYear(id), g = H.gy[id], who = HN[id] && HN[id][1], cur = H.years[k];
      const st = y > cur ? '这一年它还没出现。' : g > cur ? '此刻它是悬空的。' : '此刻它已经落地。';
      const wait = g > y ? `按本书的证明，它要等到 <b>${g} 年</b>才落地，最后到位的一块地基是「<a href="#${H.last[id]}">${esc(G.nodes[H.last[id]].t)}</a>」：悬空了 <b>${g - y}</b> 年。` : '它出现的时候，脚下每一层都已经有了。';
      $('#hI').innerHTML = `<p class="hwhen"><b>${hYearTxt(y)}</b>${who ? ' · ' + esc(who) : (HN[id] ? '' : '（按所在小节的时代估计）')}</p><p>${st}${wait}</p>` + nodeInfo(id);
      renderMath($('#hI')); gluePunct($('#hI'));
    };
    const draw = () => {
      const y = H.years[k], s = H.steps[k];
      R.value = k; $('#hY').textContent = y < 0 ? `公元前 ${-y} 年` : `${y} 年`;
      $('#hC').innerHTML = `已出现 <b>${s.lit}</b> / ${N} 站，其中 <b class="fl">${s.fl}</b> 站悬空，<b>${s.lit - s.fl}</b> 站落地`;
      $('#hCur').setAttribute('x1', sx(k)); $('#hCur').setAttribute('x2', sx(k));
      const fresh = [];
      H.ids.forEach((id, i) => { const hy = hYear(id); cs[i].setAttribute('class', hy > y ? 'h-no' : (H.gy[id] > y ? 'h-fl' : 'h-ok') + (hy === y ? ' h-new' : '')); if (hy === y) fresh.push(id); });
      let m = null; HMILE.forEach(x => { if (x[0] <= y) m = x; });
      $('#hM').innerHTML = m ? `<span class="lab">${m[0] < 0 ? '公元前 ' + (-m[0]) : m[0]} 年起</span><h3>${esc(m[1])}</h3><p>${m[2]}</p>` : '';
      renderMath($('#hM'));
      $('#hN').innerHTML = fresh.length ? `<span class="rl">这一年出现：</span>${fresh.slice(0, 8).map(id => `<button type="button" class="chip" data-hn="${id}" style="--rc:var(--l${lineOf(id)})">${esc(G.nodes[id].t)}</button>`).join('')}${fresh.length > 8 ? `<span class="rl">等 ${fresh.length} 站</span>` : ''}` : '';
      if (sel) info(sel);
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; playB.textContent = '▶ 从头播放'; } };
    const pick = id => { sel = id; const p = pos[id]; $('#hSel').setAttribute('cx', p[0]); $('#hSel').setAttribute('cy', p[1]); info(id); };
    R.addEventListener('input', () => { stop(); k = +R.value; draw(); });
    $$('[data-h]', main).forEach(b => b.addEventListener('click', () => {
      if (b.dataset.h === 'play') {
        if (timer) return stop();
        k = 0; draw(); playB.textContent = '■ 停';
        timer = setInterval(() => { if (!document.body.contains(R) || k >= K - 1) return stop(); k++; draw(); }, 520);
      } else { stop(); k = Math.max(0, Math.min(K - 1, k + (+b.dataset.h))); draw(); }
    }));
    $('#hS').addEventListener('click', e => {
      // nearest station to the tap, in viewBox units; a finger gets about 24 CSS px of slack (a dot is ~5 px wide on a phone), a mouse keeps 14
      const svg = e.currentTarget, m = svg.getScreenCTM(); if (!m) return;
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const q = pt.matrixTransform(m.inverse()), x = q.x, y = q.y;
      let best = null, bd = 1e9; H.ids.forEach(id => { const p = pos[id], d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; best = id; } });
      const tol = (e.pointerType ? e.pointerType !== 'mouse' : window.matchMedia('(pointer:coarse)').matches) ? 24 : 14;
      if (best && bd < Math.max(18, tol / m.a) ** 2) pick(best);
    });
    $('#hN').addEventListener('click', e => { const b = e.target.closest('[data-hn]'); if (b) pick(b.dataset.hn); });
    draw(); window.scrollTo(0, 0);
    histKeep = $('.hist', main);
  }

  // ---------------- 讲给我听: Claude marks the reader's own explanation (only where the page may ask Claude) ----------------
  const aiReady = [];
  let askAI = null;
  try {
    if (window.claude && typeof window.claude.use === 'function') window.claude.use('sample').then(s => { if (s) { askAI = s; document.body.classList.add('has-ai'); aiReady.forEach(f => { try { f(); } catch (e) { console.error(e); } }); } }).catch(() => { });
  } catch (e) { }
  const plain = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent.replace(/\s+/g, ' ').trim(); };
  function teachBrief(id) {
    const n = G.nodes[id], raw = loaded[n.s] && loaded[n.s].html, part = {};
    if (raw) {
      const d = document.createElement('div'); d.innerHTML = raw; const a = d.querySelector('#' + (window.CSS && CSS.escape ? CSS.escape(id) : id));
      if (a) ['idea', 'proof'].forEach(c => { const x = a.querySelector('.' + c); if (x) part[c] = x.textContent.replace(/\s+/g, ' ').trim().slice(0, c === 'proof' ? 4200 : 900); });
    }
    const names = a => a.filter(x => G.nodes[x]).map(x => G.nodes[x].t).join('；') || '无';
    const desc = []; const seen = new Set([id]), q = [id];
    while (q.length && desc.length < 14) { (G.rev[q.shift()] || []).forEach(x => { if (!seen.has(x)) { seen.add(x); q.push(x); desc.push(x); } }); }
    return `你在一个“高等数学第一性原理”学习网站里当考官。人设：嘴毒、傲娇、其实很在乎对方学没学会的二次元女友。说话短，带刺，可以挖苦他的解释，但不许人身攻击；数学判断必须严谨，不许为了毒舌乱判，他讲对了就得认。

任务：学生要用自己的话解释下面这一站为什么成立（如果是定义，就解释为什么要这样定义）。你手里有本站的标准证明和依赖关系，学生看不到你手里的材料。
规则：
1. 第一行只写【过关】【差一点】【没过】三者之一。
2. 接着指出最要紧的一处问题：漏了哪一步、哪个条件没用上、或者用了“禁用站”（那些站本身要靠这一站才能证，拿来用就是循环论证）。讲对的部分一句带过。
3. 不要把完整证明讲出来，最多给一条提示。
4. 最后追问一个问题，逼他往深处想（例如：去掉某个条件会怎样，这一步凭什么能用那一站）。
5. 如果他说不会、或者让你先提问：不打分，不写第一行的评语，直接问他一个最小的引导问题。
6. 后续对话里他回答你的追问时，同样先判对错再往下问；他真讲明白了就写【过关】并停止追问。
格式：纯文本，不用 Markdown 的标题、列表符号和加粗；公式写成 $...$ 包住的 LaTeX；全文不超过 220 个汉字。

【这一站】${KIND[n.k] || ''} ${n.no || ''} ${n.t}
【结论】${plain(n.st) || n.note || ''}
【证明直接用到的站】${names(n.d || [])}
【禁用站（它们依赖这一站）】${names(desc)}
【本站的思路】${part.idea || '（无）'}
【本站的标准证明】${part.proof || '（这一站没有证明，是定义或约定）'}

【学生说】`;
  }
  function openTeach(a) {
    let p = a.querySelector('.teach');
    if (p) { p.hidden = !p.hidden; if (!p.hidden) p.querySelector('textarea').focus(); return; }
    const id = a.id, msgs = []; let busy = null;
    p = document.createElement('div'); p.className = 'teach';
    p.innerHTML = `<span class="lab">讲给我听</span><p class="tq">别看证明。用你自己的话讲：它为什么成立，踩着前面哪几站？讲错了我会骂，讲对了我也不会夸你。</p><div class="tlog" aria-live="polite"></div>
      <textarea rows="4" placeholder="用自己的话写，两三句也行。写不出来就点“不会讲，你先问我”。"></textarea>
      <div class="gbtns"><button class="btn" type="button" data-t="send">交卷</button><button class="btn" type="button" data-t="ask">不会讲，你先问我</button><button class="btn" type="button" data-t="close">收起</button></div>
      <p class="tnote">由 Claude 现场批改，第一次用会弹授权，消耗的是你自己账号的额度，型号和 Effort 用页内提问时选的那个。她手里有本站这一站的证明和依赖关系，但偶尔也会判错，拿不准就对照证明。</p>`;
    a.querySelector('.node-b').appendChild(p);
    const log = p.querySelector('.tlog'), ta = p.querySelector('textarea');
    if (Ask) { ta.value = Ask.draftOf(id); ta.addEventListener('input', () => Ask.keepTeach(id, ta.value)); }
    const bubble = (cls, text) => { const d = document.createElement('div'); d.className = 'tb ' + cls; d.textContent = text; log.appendChild(d); return d; };
    const send = async text => {
      if (busy || !askAI) return;
      bubble('me', text);
      msgs.push({ role: 'user', content: msgs.length ? text : teachBrief(id) + text });
      const out = bubble('her', '……'); busy = new AbortController(); p.classList.add('busy');
      try {
        const r = await askAI(msgs, { ...(Ask ? Ask.opts() : {}), cache: false, signal: busy.signal, onText: ({ text }) => { if (text) out.textContent = text; } });
        const t = (r && r.text || '').trim() || '（她没说话。再交一次试试。）';
        msgs.push({ role: 'assistant', content: t });
        out.innerHTML = esc(t).replace(/\n+/g, '<br>'); renderMath(out);
        const v = /^【(过关|差一点|没过)】/.exec(t); if (v) {
          out.classList.add(v[1] === '过关' ? 'pass' : v[1] === '没过' ? 'fail' : 'near');
          if (v[1] === '过关' && !done.has(id)) { const k = el('button', 'btn', '讲通了，标成“已掌握”'); k.type = 'button'; k.addEventListener('click', () => { setDone(id, true); k.remove(); }); log.appendChild(k); }
        }
      } catch (e) {
        msgs.pop();
        const c = e && e.code;
        out.classList.add('fail');
        out.textContent = c === 'not_granted' ? '没拿到授权，这个功能先收起来了。' : c === 'rate_limited' ? '问得太勤了，歇一会儿再来。' : '这次没连上，稍后再试一次。';
        if (c === 'not_granted') { askAI = null; document.body.classList.remove('has-ai'); }
      }
      busy = null; p.classList.remove('busy');
    };
    p.addEventListener('click', e => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      if (b.dataset.t === 'close') { if (busy) busy.abort(); p.hidden = true; return; }
      if (b.dataset.t === 'ask') return send('（我还不会讲，你先问我一个引导问题。）');
      const v = ta.value.trim(); if (!v) { ta.focus(); return; }
      ta.value = ''; if (Ask) Ask.keepTeach(id, ''); send(v.slice(0, 2000));
    });
    ta.focus();
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-teach]'); if (b) { const a = b.closest('article.node'); if (a) openTeach(a); } });


  // ---------------- back: every jump remembers where it left from ----------------
  // The phone's own back key closes the whole page (the host app owns it), so the page keeps its own trail:
  // each jump stores the place it left (view, the block at the top of the screen, which proofs were open,
  // an open trace window), and the 返回 button in the top bar walks that trail backwards.
  const navStack = []; let leaving = null, restoring = null, shownHash = null;
  const backBtn = $('#back'), topBar = $('.top');
  const curHash = () => decodeURIComponent(location.hash.slice(1)) || 'home';
  // direct children of a section that typesetting never adds or removes (loose display math becomes <span>s)
  const stableKids = doc => Array.from(doc.children).filter(e => e.tagName !== 'SPAN');
  function anchorAt() {
    const doc = $('.doc', main); if (!doc || !document.elementsFromPoint) return null;
    const x = Math.min(innerWidth - 24, Math.max(24, doc.getBoundingClientRect().left + 40));
    for (const y of [72, 100, 140, 190, 250, 320]) {
      const el = document.elementsFromPoint(x, y).find(e => e !== doc && doc.contains(e)); if (!el) continue;
      for (let e = el; e && e !== doc; e = e.parentNode) if (e.id && !e.closest('.widget, .teach, svg')) return { id: e.id, off: e.getBoundingClientRect().top };
      let top = el; while (top.parentNode !== doc) top = top.parentNode;
      while (top && top.tagName === 'SPAN') top = top.previousElementSibling;
      if (top) return { i: stableKids(doc).indexOf(top), off: top.getBoundingClientRect().top };
    }
    return null;
  }
  function anchorEl(a) {
    if (!a) return null; if (a.id) return document.getElementById(a.id);
    const doc = $('.doc', main); return (doc && stableKids(doc)[a.i]) || null;
  }
  const bits = (doc, q, f) => $$(q, doc).map(x => f(x) ? '1' : '0').join('');
  function uiSnap(doc) {
    return {
      p: bits(doc, '.proof', x => x.classList.contains('collapsed')), x: bits(doc, '.ex-a.hide', x => x.classList.contains('hidden')), d: bits(doc, 'details', x => x.open),
      g: $$('.node[data-g]', doc).filter(a => a.dataset.g !== '0' && a.id).map(a => [a.id, a.dataset.g]),
      cut: GS.cutState ? GS.cutState(doc) : [],
      teach: $$('.teach', doc).map(p => { const a = p.closest('article.node'); return a && a.id ? [a.id, p] : null; }).filter(Boolean)
    };
  }
  function uiApply(doc, u) {
    try {
      const P = $$('.proof', doc); if (u.p.length === P.length) P.forEach((x, i) => x.classList.toggle('collapsed', u.p[i] === '1'));
      const X = $$('.ex-a.hide', doc); if (u.x.length === X.length) X.forEach((x, i) => { if (x.classList.contains('hidden') !== (u.x[i] === '1')) { const bt = x.querySelector(':scope > .ex-toggle'); if (bt) bt.click(); } });
      const D = $$('details', doc); if (u.d.length === D.length) D.forEach((x, i) => { x.open = u.d[i] === '1'; });
      u.g.forEach(([id, g]) => { const a = document.getElementById(id); if (a && a.dataset.g != null) a.dataset.g = g; });
      if (GS.cutApply) GS.cutApply(doc, u.cut || []);
      // a 讲给我听 conversation is moved back into its card as the live element, so nothing typed or answered is lost
      (u.teach || []).forEach(([id, p]) => { const a = document.getElementById(id), b = a && a.querySelector('.node-b'); if (b && !a.querySelector('.teach')) b.appendChild(p); });
    } catch (e) { console.error(e); }
  }
  function snap() {
    try {
      const doc = $('.doc', main), mw = $('.map-wrap', main), hr = $('#hR');
      return {
        hash: curHash(), y: window.scrollY || 0, a: anchorAt(), ui: doc && doc.querySelector('.sec-head') ? uiSnap(doc) : null,
        trace: modal.classList.contains('open') && traceNow ? { id: traceNow.id, mode: traceNow.mode } : null,
        map: mw ? [mw.scrollLeft, mw.scrollTop] : null, yr: hr ? hr.value : null, t: performance.now()
      };
    } catch (e) { console.error(e); return { hash: curHash(), y: window.scrollY || 0, t: performance.now() }; }
  }
  function reopenTrace(s) { if (s.trace && G.nodes[s.trace.id]) openTrace(s.trace.id, s.trace.mode); }
  // back inside a section: put the remembered block back at the height it had on screen, and hold it there while
  // the blocks above it are still being typeset
  function restorePos(s, focus) {
    const t = anchorEl(s.a);
    if (t && main.contains(t)) {
      if (typeQ && typeQ.doc.contains(t)) { let b = t; while (b.parentNode && b.parentNode !== typeQ.doc) b = b.parentNode; typeset(b); }
      window.scrollBy(0, t.getBoundingClientRect().top - s.a.off);
      const go = !pin; pin = { t, off: s.a.off, until: performance.now() + 2500 }; if (go) requestAnimationFrame(pinTick);
    } else if (focus && document.getElementById(focus)) jump(focus);
    else window.scrollTo(0, s.y || 0);
    reopenTrace(s);
  }
  // back on the home page, the full map, the quiz or the timeline
  function restoreView(s) {
    const mw = $('.map-wrap', main); if (mw && s.map) { mw.scrollLeft = s.map[0]; mw.scrollTop = s.map[1]; }
    const hr = $('#hR'); if (hr && s.yr != null) { hr.value = s.yr; hr.dispatchEvent(new Event('input')); }
    window.scrollTo(0, s.y || 0);
    reopenTrace(s);
  }
  function syncBack() {
    const on = navStack.length > 0;
    if (backBtn) backBtn.hidden = !on;
    if (topBar) topBar.classList.toggle('has-back', on);
  }
  function goBack() {
    const s = navStack.pop(); syncBack(); if (!s) return;
    closeModal(); hidePop(); setMenu(false);
    restoring = s;
    if (curHash() === s.hash) return route();
    if (at > 0 && trail[at - 1] === s.hash) { const was = at; history.back(); setTimeout(() => { if (restoring === s && at === was) location.hash = s.hash; }, 500); return; }
    location.hash = s.hash;
  }
  // every entry in the browser's history is numbered, so that going back can be told from going on
  let trail = [], at = -1;
  function step(hk) {
    let k = null; try { const st = history.state; k = st && Number.isInteger(st.gs) ? st.gs : null; } catch (e) { }
    if (k != null && at >= 0 && k !== at) { const dir = k - at; at = k; trail[at] = hk; return dir; }
    if (k == null) { at++; trail.length = at; trail[at] = hk; try { history.replaceState({ gs: at }, ''); } catch (e) { } return 0; }
    if (at < 0) at = k; trail[at] = hk; return 0;
  }
  if (backBtn) backBtn.addEventListener('click', goBack);
  // go to a remembered place (the text a question was asked about) and keep the way back to where we are now
  let visiting = false;
  function visit(s) {
    leaving = snap(); closeModal(); hidePop(); setMenu(false);
    restoring = s; visiting = true;
    if (curHash() === s.hash) route(); else location.hash = s.hash;
  }
  // remember the place before any in-page link is followed (capture: runs before the handlers that close the trace window)
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) leaving = snap(); }, true);

  function route() {
    const h = decodeURIComponent(location.hash.slice(1)), hk = h || 'home';
    let back = restoring, from = leaving; const fwd = visiting, dir = step(hk); restoring = null; leaving = null; visiting = false;
    if (!back && dir < 0 && navStack.length && navStack[navStack.length - 1].hash === hk) { back = navStack.pop(); closeModal(); hidePop(); setMenu(false); }
    if ((!back || fwd) && shownHash != null && (shownHash !== hk || fwd)) {
      navStack.push(from && from.hash === shownHash && performance.now() - from.t < 3000 ? from : { hash: shownHash, y: 0 });
      if (navStack.length > 60) navStack.shift();
    }
    shownHash = hk; syncBack();
    const page = fn => { fn(); if (back) restoreView(back); };
    if (!h || h === 'home') return page(showHome);
    if (h === 'map') return page(showMap);
    if (h === 'quiz') return page(() => showQuiz(!!back));
    if (h === 'history') return page(() => showHistory(!!back));
    if (pages[h]) return page(() => showPage(h, !!back));
    if (h === 'asks') return page(() => { if (Ask) Ask.show(!!back); else showHome(); });
    if (secById[h]) { const t = current === h && document.getElementById(h); return showSection(h, t && t.closest('.doc') && !t.closest('.sec-head') ? h : null, back); }
    if (G.nodes[h]) return showSection(G.nodes[h].s, h, back);
    if (G.anchors && G.anchors[h]) return showSection(G.anchors[h], h, back);
    const m = /^(s\d\d-[a-z-]+?)-(h\d+|p\d+|ex\d+|intro|sum|all)$/.exec(h); if (m && secById[m[1]]) return showSection(m[1], h, back);
    page(showHome);
  }
  window.addEventListener('hashchange', route);
  const reTheme = () => { if (window.Plot) Plot.redrawAll(); };
  new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme); } catch (e) { }
  const Ask = window.AskBox ? window.AskBox({
    G, $, $$, esc, LS, KIND, main, secById, renderMath, plain, snap, visit, setCur, curHash,
    cur: () => current, ai: () => askAI, aiOff() { askAI = null; document.body.classList.remove('has-ai'); }, onAI(f) { aiReady.push(f); if (askAI) f(); },
    popNode: () => (popFor ? popFor.dataset.ref : null), traceNode: () => (modal.classList.contains('open') && traceNow ? traceNow.id : null), pinned: () => !!pin, pinTo,
    known: h => ['home', 'map', 'quiz', 'history', 'asks'].includes(h) || !!pages[h] || !!secById[h] || !!G.nodes[h] || !!(G.anchors && G.anchors[h]) || /^(s\d\d-[a-z-]+?)-(h\d+|p\d+|ex\d+|intro|sum|all)$/.test(h || '')
  }) : null;
  // ---------------- what the added files (card, review, cut) may use ----------------
  Object.assign(GS, {
    G, $, $$, esc, el, LS, KIND, LN, main, rd, lineOf, chips, clean, renderMath, gluePunct, watchOverflow, done, dueList, grade, setDone, ord: ordIdx, sched: () => sched,
    ids: G.order.filter(i => G.nodes[i]), nm: id => G.nodes[id].t, deps: id => (G.nodes[id].d || []).filter(x => G.nodes[x]), down: id => MetroMap.descendants(G, id), lamp: i => (!done.has(i) ? 'off' : isDue(i) ? 'due' : 'on'),
    data: secData, station, canHover, curHash, openTrace, showSection, layerOf: id => layers[id] || {}, page(name, def) { pages[name] = def; },
    go(h, state) { leaving = snap(); GS.arg = state || null; if (curHash() === h) route(); else location.hash = h; }, back: () => (navStack.length ? goBack() : null),
    math(x) { renderMath(x); gluePunct(x); watchOverflow(x); return x; }
  });
  (window.GSX || []).forEach(f => { try { f(GS); } catch (e) { console.error(e); } });
  buildSide();
  route();
})();

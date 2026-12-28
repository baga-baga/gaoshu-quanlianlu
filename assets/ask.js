/* ask.js — select any text on any screen and ask Claude about it. A question is sent with only the context it needs,
   keeps running while the reader moves on, and lands in one list (#asks) together with a way back to the text. */
window.AskBox = function (api) {
  'use strict';
  const { G, $, $$, esc, LS, KIND, main, secById, renderMath, plain } = api;
  const KEY = 'gs-asks', SKEY = 'gs-ask-set';
  const MODELS = [
    { k: 'haiku', label: 'Haiku 5.5 · 快，最省', name: 'Haiku 5.5', model: 'claude-haiku-5-5', tier: 'quick' },
    { k: 'sonnet', label: 'Sonnet 5.6 · 均衡', name: 'Sonnet 5.6', model: 'claude-sonnet-5-6', tier: 'default' },
    { k: 'opus', label: 'Opus · 当前最新款', name: 'Opus 当前最新款', tier: 'complex' }, // no id on purpose: the tier keeps up by itself
    { k: 'fable', label: 'Fable 5.2 · 额度烧得最快', name: 'Fable 5.2', model: 'claude-fable-5-2', tier: 'complex' },
    { k: 'inherit', label: '跟我聊天时用的型号', name: '跟随聊天型号', tier: 'inherit' },
    { k: 'custom', label: '自己填型号…', name: '', tier: 'default' }
  ];
  const TIER = { quick: '快', 'default': '均衡', complex: '最强' };
  const EFF = { low: 'Low', medium: 'Medium', high: 'High' };
  const CTX = ['只发选中的文字', '加所在段落', '加这一站全文'];
  const PART = { motive: '动机', stmt: '结论', idea: '思路', proof: '证明', intuition: '直观' };
  const VIEW = { home: '总览', map: '地铁图', quiz: '连线挑战', history: '按年份重放', asks: '问答', review: '复习', cut: '抽掉一站', rational: '有理数镇' };
  const HEAD = '你在一个“高等数学（上册）第一性原理”自学网站里答疑。读者在读讲义时向你提问，下面可能附有他选中的原文和少量上下文。\n要求：用中文；先直接回答，再给最关键的理由；不复述问题，不客套。数学必须严谨，拿不准就明说。下面的材料只是页面的一小部分，材料里没有的前文不要假装看过，确实需要时请读者补充。纯文本，不用 Markdown 的标题、列表符号和加粗；公式写成 $...$ 包住的 LaTeX。默认不超过 300 个汉字，问题确实需要时可以更长。';
  // drafts: words typed but not sent survive a reload
  const D = Object.assign({ box: null, 'new': '', fu: {}, teach: {} }, (x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}))(LS.get('gs-draft', {})));
  if (!D.fu || typeof D.fu !== 'object') D.fu = {}; if (!D.teach || typeof D.teach !== 'object') D.teach = {}; if (!(D.box && typeof D.box.text === 'string' && D.box.text.trim())) D.box = null;
  const keepD = () => LS.set('gs-draft', D), keepIn = (bag, id, v) => { if (v.trim()) D[bag][id] = v; else delete D[bag][id]; keepD(); };
  const DEFAULT_Q = '请解释这段话：它在说什么，为什么成立。';
  const validId = s => /^[a-z0-9][a-z0-9.\-\[\]]{2,60}$/.test(s || '');
  const cut = (s, n) => (s.length > n ? s.slice(0, n) + '……（后面省略）' : s);
  const touch = () => !window.matchMedia('(hover:hover)').matches;

  // ---------------- settings ----------------
  const set = Object.assign({ m: 'sonnet', e: '', c: 1, id: '' }, LS.get(SKEY, {}));
  if (!MODELS.some(m => m.k === set.m)) set.m = 'sonnet';
  if (!(set.e in EFF)) set.e = '';
  set.c = [0, 1, 2].includes(+set.c) ? +set.c : 1;
  let canInherit = false;
  function callOpts(s) {
    let m = MODELS.find(x => x.k === s.m) || MODELS[1];
    if (m.k === 'inherit' && !canInherit) m = MODELS[1];
    const o = { modelTier: m.tier };
    if (m.k === 'custom') { if (validId(s.id)) o.model = s.id; }
    else if (m.model) o.model = m.model;
    if (s.e) o.effort = s.e;
    return o;
  }
  function metaOf(s, r, lvl) {
    const o = callOpts(s), m = MODELS.find(x => x.k === s.m) || MODELS[1], out = [];
    const want = m.k === 'custom' ? (o.model || '') : m.name;
    if (o.model) out.push(!r || r.modelApplied ? want : `按「${TIER[r.modelTierApplied] || '均衡'}」档回答，没能指定到 ${want}`);
    else if (m.k === 'opus') out.push(!r || r.modelTierApplied === 'complex' ? m.name : `按「${TIER[r.modelTierApplied] || '均衡'}」档回答，没用上 Opus`);
    else out.push(m.k === 'inherit' && canInherit ? m.name : `「${TIER[r && r.modelTierApplied] || TIER[o.modelTier] || '均衡'}」档`);
    if (s.e) out.push('Effort ' + EFF[s.e]);
    if (lvl != null) out.push(CTX[lvl]);
    return out.join(' · ');
  }
  function setRow(withCtx) {
    return `<div class="aset">
      <label>型号<select data-s="m">${MODELS.filter(m => m.k !== 'inherit' || canInherit).map(m => `<option value="${m.k}">${esc(m.label)}</option>`).join('')}</select></label>
      <label>Effort<select data-s="e" title="页面能用的接口只收 Low、Medium、High 三档"><option value="">Default</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
      ${withCtx ? `<label>上下文<select data-s="c">${CTX.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></label>` : ''}
      <input data-s="id" type="text" placeholder="型号 id，例如 claude-sonnet-5-6" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="自己填的型号 id" hidden>
    </div>`;
  }
  function syncRows() {
    $$('.aset').forEach(r => {
      const m = r.querySelector('[data-s=m]'), e = r.querySelector('[data-s=e]'), c = r.querySelector('[data-s=c]'), id = r.querySelector('[data-s=id]');
      m.value = set.m; if (m.value !== set.m) m.value = 'sonnet';
      e.value = set.e; if (c) c.value = String(set.c);
      id.hidden = set.m !== 'custom'; if (id.value !== set.id && document.activeElement !== id) id.value = set.id;
    });
    sizeNote();
  }
  const onSet = e => {
    const s = e.target.closest && e.target.closest('.aset [data-s]'); if (!s) return;
    const k = s.dataset.s; set[k] = k === 'c' ? +s.value : s.value.trim();
    LS.set(SKEY, set); syncRows();
  };
  document.addEventListener('change', onSet);
  document.addEventListener('input', e => { if (e.target.matches && e.target.matches('.aset [data-s=id]')) onSet(e); if (e.target.matches && e.target.matches('.askbox textarea')) sizeNote(); });

  // ---------------- text of a piece of the page, formulas back as LaTeX ----------------
  function srcOf(d) {
    $$('.katex', d).forEach(k => {
      const an = k.querySelector('annotation'), disp = k.closest('.katex-display');
      const p = $$('.m-punct', k).map(x => x.textContent).join('');
      const t = an ? an.textContent : k.textContent;
      (disp || k).replaceWith(document.createTextNode((disp ? '\n$$' + t + '$$\n' : '$' + t + '$') + p));
    });
    $$('.ngap', d).forEach(x => x.replaceWith(document.createTextNode(x.dataset.t || ''))); // a covered reason is still part of the text
    $$('script, style, canvas, svg, button, textarea, select, input, .teach, .node-tools, .widget, .qed, .play, .npin, .ptools, .ngone, .nsnap, .gopts, .nquiz', d).forEach(x => x.remove());
    $$('p, li, div, h1, h2, h3, h4, tr, br, blockquote, summary', d).forEach(x => x.after('\n'));
    return d.textContent.replace(/[ \t ]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').trim();
  }
  function rangeSrc(r) {
    r = r.cloneRange();
    const up = n => { const e = n.nodeType === 1 ? n : n.parentNode; return e && e.closest ? (e.closest('.katex-display') || e.closest('.katex')) : null; };
    const a = up(r.startContainer), b = up(r.endContainer);
    if (a) r.setStartBefore(a); if (b) r.setEndAfter(b);
    const d = document.createElement('div'); d.appendChild(r.cloneContents());
    return srcOf(d);
  }
  function nodeFor(el) {
    const a = el.closest('article.node'); if (a && a.id && G.nodes[a.id]) return a.id;
    if (el.closest('.pop')) return api.popNode() || null;
    if (el.closest('.modal')) return api.traceNode() || null;
    return null;
  }
  function whereOf(el, id) {
    const n = id && G.nodes[id], out = [], h = api.curHash(), cur = api.cur();
    if (n) {
      const sec = secById[n.s]; if (sec) out.push(sec.num + ' ' + sec.title);
      out.push(((KIND[n.k] || '') + ' ' + (n.no || '')).trim() + ' ' + n.t);
      const pt = el.closest('.motive, .stmt, .idea, .proof, .intuition'); if (pt) { const c = Object.keys(PART).find(x => pt.classList.contains(x)); if (c) out.push(PART[c]); } else if (el.closest('.play')) out.push('动手看'); else if (el.closest('.nquiz')) out.push('想一下');
    } else if (cur && secById[cur] && el.closest('.doc')) out.push(secById[cur].num + ' ' + secById[cur].title);
    else out.push(VIEW[h] || '总览');
    if (el.closest('.pop')) out.push('预览卡片'); else if (el.closest('.modal')) out.push('追溯窗口');
    return out.join(' · ');
  }
  function ctxOf(info) {
    const el = info.el, n = info.node && G.nodes[info.node];
    const d = { quote: cut(info.quote, 2400), stmt: '', para: '', full: '', node: info.node || null, where: whereOf(el, info.node) };
    if (n) d.stmt = cut(plain(n.st) || n.note || '', 600);
    try {
      const blk = el.closest('p, li, td, th, dd, blockquote, figcaption, h2, h3, h4, .pb');
      if (blk) { const t = srcOf(blk.cloneNode(true)); if (t.length > info.quote.length + 12) d.para = cut(t, 1000); }
      const art = el.closest('article.node'); if (art) d.full = cut(srcOf(art.cloneNode(true)), 7000);
    } catch (e) { console.error(e); }
    return d;
  }
  function buildPrompt(d, q, lvl) {
    const p = [HEAD];
    if (d.where) p.push('【位置】' + d.where);
    if (lvl === 2 && d.full) p.push('【这一站全文】\n' + d.full);
    else if (lvl >= 1) { if (d.stmt) p.push('【这一站的结论】' + d.stmt); if (d.para) p.push('【选中文字所在的段落】\n' + d.para); }
    if (d.quote) p.push('【读者选中的文字】\n' + d.quote);
    p.push('【读者的问题】\n' + (q || DEFAULT_Q));
    return p.join('\n\n');
  }

  // ---------------- the list of questions (kept on this device, like the progress marks) ----------------
  let items = LS.get(KEY, []); if (!Array.isArray(items)) items = [];
  items = items.filter(x => x && x.id && Array.isArray(x.turns) && x.turns.length);
  items.forEach(x => { if (x.st === 'wait') { x.st = 'err'; x.err = '上次页面关掉时还没答完，点「重问」再来一次。'; } });
  const ctl = {};
  function save() {
    if (items.length > 80) items.length = 80;
    const lite = () => items.map(x => ({ id: x.id, t: x.t, quote: x.quote, where: x.where, node: x.node, at: x.at, lvl: x.lvl, set: x.set, turns: x.turns, st: x.st, err: x.err, part: x.part, unread: x.unread }));
    let a = lite(); while (a.length > 5 && JSON.stringify(a).length > 900000) { items.pop(); a = lite(); }
    LS.set(KEY, a);
  }
  const onPage = () => !!$('.asks', main);
  const emptyNote = () => `<p class="ask-empty">还没有提问。回到任意一页，${touch() ? '点右下角的「页内提问」' : '选中一段文字'}试试。</p>`;
  function badge() {
    const b = $('#askbtn'); if (!b) return; const i = b.querySelector('i');
    const w = items.filter(x => x.st === 'wait').length, u = items.filter(x => x.unread).length;
    if (i) i.textContent = u ? String(u) : w ? '…' : '';
    b.classList.toggle('busy', !u && w > 0);
    b.setAttribute('aria-label', '问答：我问过 Claude 的问题' + (u ? `，${u} 条新回答` : w ? `，${w} 条在等回答` : ''));
  }
  const ERR = (c, e) => c === 'not_granted' ? '没拿到授权，这次没问成。刷新页面后再提问，会重新弹一次授权。'
    : c === 'rate_limited' ? (e && e.reason === 'usage_limit' ? '你账号的用量到上限了，等额度恢复再点「重问」。' : '问得太密了，等一会儿再点「重问」。')
      : c === 'session_expired' ? '登录过期了，重新登录 Claude 后再点「重问」。'
        : c === 'refused' ? 'Claude 没接这个问题，换个问法再试。'
          : c === 'prompt_too_large' ? '带的内容太长了，把上下文调小一档再问。'
            : c === 'empty_completion' ? 'Claude 这次什么都没写出来。点「重问」，或者把问题问小一点。'
              : c === 'cancelled' ? '你点了停。'
                : c === 'sampling_disabled' || c === 'not_declared' || c === 'capability_disabled' ? '这个账号现在不能在页面里问 Claude。'
                  : '这次没连上，点「重问」再试一次。';
  async function run(it) {
    const ai = api.ai();
    if (!ai) { it.st = 'err'; it.err = '现在问不了 Claude：没拿到授权，或者这个页面不是在 Claude 里打开的。'; save(); refresh(it); badge(); return; }
    it.st = 'wait'; it.err = ''; it.part = ''; it.live = ''; save(); refresh(it); badge();
    const c = ctl[it.id] = new AbortController();
    let lt = 0; const paintLive = () => { lt = 0; const el = document.getElementById('ask-live-' + it.id); if (el && it.st === 'wait' && it.live) rich(el, it.live); };
    const msgs = it.turns.map(t => ({ role: t.r === 'u' ? 'user' : 'assistant', content: t.c }));
    const o = Object.assign({ cache: false, signal: c.signal, onText: u => { if (!u || !u.text) return; it.live = u.text; if (!lt) lt = setTimeout(paintLive, 220); } }, callOpts(it.set));
    try {
      const r = await ai(msgs, o);
      const t = ((r && r.text) || '').trim(); if (!t) throw { code: 'empty_completion' };
      it.turns.push({ r: 'a', c: t, m: metaOf(it.set, r, it.turns.length === 1 && it.quote ? it.lvl : null) + (r.truncated ? ' · 回答被截断了' : '') });
      it.st = 'done';
    } catch (e) {
      const code = e && e.code;
      it.st = code === 'cancelled' ? 'stop' : 'err';
      it.part = code === 'refused' ? '' : cut(String((e && e.text) || ''), 6000);
      it.err = ERR(code, e);
      if (code === 'not_granted' || code === 'sampling_disabled' || code === 'not_declared') { api.aiOff(); hideChip(); }
    }
    clearTimeout(lt); delete ctl[it.id]; it.live = '';
    if (!items.includes(it)) return;
    if (!onPage()) { it.unread = true; toast(it.st === 'done' ? '有回答了，点这里看' : '有个问题没问成，点这里看', it.id); }
    save(); refresh(it); badge();
  }
  function ask(d, q, lvl) {
    const it = {
      id: 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: Date.now(),
      quote: d.quote || '', where: d.where || '', node: d.node || null, at: d.at || null, lvl, set: { m: set.m, e: set.e, id: set.id },
      turns: [{ r: 'u', c: buildPrompt(d, q, lvl), show: q || (d.quote ? '（解释这段）' : '') }], st: 'wait'
    };
    items.unshift(it); save();
    if (onPage()) { const l = $('.ask-list', main); if (l) { const em = $('.ask-empty', l); if (em) em.remove(); l.prepend(card(it)); } }
    run(it);
    return it;
  }

  // ---------------- answers as text with formulas ----------------
  function rich(el, t) {
    el.innerHTML = String(t).split(/(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\))/).map((s, i) =>
      i % 2 ? esc(s.replace(/\s*\n\s*/g, ' ')) : esc(s).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>')).join('');
    renderMath(el);
  }
  const when = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return `${d.getMonth() + 1}月${d.getDate()}日 ${p(d.getHours())}:${p(d.getMinutes())}`; };
  function card(it) {
    const a = document.createElement('article'); a.className = 'askc'; a.id = 'ask-' + it.id; a.dataset.st = it.st;
    a.innerHTML = `<div class="ach"><span class="aw">${esc(it.where || '直接提问')}</span><span>${when(it.t)}</span></div>
      ${it.quote ? '<blockquote class="aq" data-a="q" title="点一下展开或收起"></blockquote>' : ''}
      <div class="tlog"></div><div class="am"></div>
      <div class="gbtns">${it.quote && placeOf(it) ? '<button class="btn" type="button" data-a="go">回到原文</button>' : ''}
        ${it.st === 'wait' ? '<button class="btn" type="button" data-a="stop">停</button>' : ''}
        ${it.st === 'err' || it.st === 'stop' ? '<button class="btn on" type="button" data-a="redo">重问</button>' : ''}
        ${it.st === 'done' ? '<button class="btn" type="button" data-a="fu">追问</button>' : ''}
        <button class="btn" type="button" data-a="del">删除</button></div>
      <div class="afu" hidden><textarea rows="2" placeholder="接着这条往下问。会把上面的问答一起发过去。"></textarea><div class="gbtns"><button class="btn on" type="button" data-a="fusend">发出去</button></div></div>`;
    const q = $('.aq', a); if (q) rich(q, it.quote);
    const ft = $('.afu textarea', a); if (it.st === 'done') { ft.value = typeof D.fu[it.id] === 'string' ? D.fu[it.id] : ''; $('.afu', a).hidden = !ft.value; } ft.addEventListener('input', () => keepIn('fu', it.id, ft.value));
    const log = $('.tlog', a);
    const bub = (cls, text, math) => { const d = document.createElement('div'); d.className = 'tb ' + cls; if (math) rich(d, text); else d.textContent = text; log.appendChild(d); return d; };
    let lastM = '';
    it.turns.forEach(t => { if (t.r === 'u') { if (t.show || t !== it.turns[0]) bub('me', t.show || t.c); } else { bub('her', t.c, true); lastM = t.m || ''; } });
    if (it.st === 'wait') bub('her live', it.live || '在想……').id = 'ask-live-' + it.id;
    if ((it.st === 'err' || it.st === 'stop') && it.part) bub('her fail', it.part + '\n（没写完就断了）', true);
    const am = $('.am', a);
    if (it.st === 'err' || it.st === 'stop') { am.textContent = it.err || ''; am.classList.add('bad'); }
    else am.textContent = it.st === 'wait' ? '已发出：' + metaOf(it.set, null, it.turns.length === 1 && it.quote ? it.lvl : null) : lastM;
    return a;
  }
  function refresh(it) { const old = document.getElementById('ask-' + it.id); if (old && onPage()) old.replaceWith(card(it)); }
  let focusId = null;
  function show(keep) {
    api.setCur('asks'); main.className = 'main wide'; main.removeAttribute('data-line');
    document.title = '问答 · 高数上全链路';
    const ok = !!api.ai();
    main.innerHTML = `<div class="asks"><h1>问答</h1>
      <p class="qlead">${touch() ? '手机上有两种问法：点右下角的「页内提问」，再点一下想问的那段；或者长按选字，然后点屏幕底部的「问选中的这段」。选字气泡里的 Ask Claude 是 Claude App 自己的，点了会跳去新对话，这个页面收不到。' : '在任何页面选中一段文字，点旁边冒出来的「页内提问」。'}问题、原文位置和回答都收在这里。发出去之后不用等，可以接着看别的，回答好了顶栏的「问答」会亮数字。</p>
      <div class="ask-new">${ok ? `<span class="lab">不选文字，直接问</span><textarea rows="3" placeholder="想问什么都行。这里不带讲义内容，只发你写的这段。"></textarea>${setRow(false)}
        <div class="af"><span class="asz"></span><button class="btn on" type="button" data-a="new">发出去</button></div>
        <p class="tnote">每次提问消耗的是你自己 Claude 账号的额度，按一条聊天消息算，页面里选不了扣哪一边。Effort 只有 Low、Medium、High 三档，页面能用的接口不收更高的。型号越强、Effort 越高、带的上下文越多，花得越多。记录存在这台设备上。</p>`
        : '<p class="tnote" style="margin:0">这个页面现在问不了 Claude：还没拿到授权，或者不是在 Claude 里打开的。以前的记录还在下面。</p>'}</div>
      <div class="ask-list"></div></div>`;
    const l = $('.ask-list', main);
    if (!items.length) l.innerHTML = emptyNote();
    else items.forEach(it => l.appendChild(card(it)));
    const nt = $('.ask-new textarea', main); if (nt) { nt.value = typeof D['new'] === 'string' ? D['new'] : ''; nt.addEventListener('input', () => { D['new'] = nt.value; keepD(); }); }
    let seen = false; items.forEach(x => { if (x.unread) { x.unread = false; seen = true; const c = document.getElementById('ask-' + x.id); if (c) c.classList.add('new'); } });
    if (seen) save(); badge(); syncRows();
    if (!keep) window.scrollTo(0, 0);
    if (focusId) { const c = document.getElementById('ask-' + focusId); focusId = null; if (c) c.scrollIntoView({ block: 'start' }); }
  }
  // AI arrives a moment after load; redraw the page controls if the reader is already on the list
  api.onAI(() => {
    const ai = api.ai();
    if (ai && ai.limits) ai.limits().then(l => { canInherit = !!(l && l.modelTiers && l.modelTiers.includes('inherit')); if (canInherit && onPage()) show(true); }).catch(() => { });
    if (onPage()) { const y = window.scrollY; show(true); window.scrollTo(0, y); }
  });

  // ---------------- back to the text a question came from ----------------
  const squash = s => s.replace(/["“”\s]+/g, '');
  function keyOf(quote) {
    const runs = String(quote || '').split(/\$\$[\s\S]*?\$\$|\$[^$]*\$/).map(squash).sort((a, b) => b.length - a.length);
    return runs[0] && runs[0].length >= 4 ? runs[0].slice(0, 30) : null;
  }
  function findBlock(root, key) {
    let best = null;
    $$('p, li, td, dd, figcaption, h2, h3, h4, summary, .qopt span, .ncond .c', root).forEach(el => { const t = squash(el.textContent); if (t.includes(key) && (!best || t.length < best.n)) best = { el, n: t.length }; });
    return best && best.el;
  }
  function placeOf(it) {
    const at = it.at && typeof it.at === 'object' && it.at.hash ? it.at : null, own = at && (at.a || at.ui || at.y != null), here = it.node && G.nodes[it.node] ? { hash: it.node } : null;
    if (at && own && api.known(at.hash)) return at; if (here) return here; return at && at.hash !== 'asks' && api.known(at.hash) ? { hash: at.hash } : null;
  }
  function goSrc(it) {
    const at = placeOf(it); if (!at) return;
    api.visit(JSON.parse(JSON.stringify(at)));
    const key = keyOf(it.quote); if (!key) return;
    let n = 0, hit = null;
    const tick = () => {
      if (++n > 40 || api.curHash() !== at.hash) return;
      const root = (it.node && main.contains(document.getElementById(it.node)) && document.getElementById(it.node)) || main;
      if (!hit || !hit.isConnected) {
        hit = findBlock(root, key);
        if (hit) {
          const pr = hit.closest('.proof.collapsed'); if (pr) pr.classList.remove('collapsed');
          hit.classList.add('ask-hit'); const h = hit; setTimeout(() => h.classList.remove('ask-hit'), 3600);
        }
      }
      if (hit) { // go straight to the words, and hold them there while the blocks above get their real height
        const r = hit.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight - 90) api.pinTo(hit, Math.min(190, innerHeight * .24));
        return;
      }
      setTimeout(tick, 250);
    };
    setTimeout(tick, 250);
  }

  // ---------------- the little window where the question is written ----------------
  const box = document.createElement('div'); box.className = 'askbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '页内提问');
  box.innerHTML = `<div class="ah"><b>页内提问</b><span class="aw"></span><button class="btn on" type="button" data-a="send">发出去</button><button class="btn" type="button" data-a="x" aria-label="关闭">关</button></div>
    <textarea rows="3" placeholder="想问什么？留空就是“解释这段”。"></textarea>
    <div class="achips"><button type="button">这一步为什么成立？</button><button type="button">讲得再白话一点</button><button type="button">举个具体例子</button><button type="button">这里容易错在哪？</button></div>
    <blockquote class="aq" data-a="q" title="点一下展开或收起"></blockquote>
    ${setRow(true)}
    <div class="af"><span class="asz"></span></div>
    <p class="tnote">发出去之后不用等，回答会进顶栏的「问答」。消耗的是你自己 Claude 账号的额度，页面里选不了扣哪一边。</p>`;
  document.body.appendChild(box);
  let draft = null;
  function sizeNote() {
    if (draft && box.classList.contains('open')) {
      const lvl = draft.full || set.c < 2 ? set.c : 1, n = buildPrompt(draft, $('textarea', box).value.trim(), lvl).length;
      $('.asz', box).textContent = `这次大约发出 ${n} 字` + (set.c === 2 && !draft.full ? '（这里不在某一站里，按“加所在段落”发）' : '') + (set.m === 'haiku' && set.e ? '；Haiku 不先想再答，Effort 对它基本不起作用' : '');
    }
    const s = $('.ask-new .asz', main); if (s) s.textContent = set.m === 'custom' && !validId(set.id) ? '型号 id 还没填对，会先按「均衡」档回答' : '';
  }
  function openBox(info) {
    draft = ctxOf(info);
    const s = api.snap(); if (s.ui) delete s.ui.teach; delete s.t; draft.at = s;
    $('.aw', box).textContent = draft.where; rich($('.aq', box), draft.quote); $('.aq', box).classList.remove('open');
    const ta = $('textarea', box); if (D.box && !ta.value.trim()) ta.value = D.box.text;
    box.classList.add('open'); syncRows(); hideChip();
    if (!touch()) ta.focus();
  }
  $('textarea', box).addEventListener('input', e => { D.box = e.target.value.trim() ? { text: e.target.value, d: draft ? { quote: draft.quote, where: draft.where, node: draft.node } : null } : null; keepD(); });
  function closeBox() { box.classList.remove('open'); draft = null; paint(); }
  box.addEventListener('click', e => {
    const chipB = e.target.closest('.achips button');
    if (chipB) { const ta = $('textarea', box); ta.value = chipB.textContent; sizeNote(); if (!touch()) ta.focus(); return; }
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'x') return closeBox();
    if (a === 'q') return b.classList.toggle('open');
    if (a === 'send' && draft) {
      const ta = $('textarea', box), q = ta.value.trim().slice(0, 2000), lvl = draft.full || set.c < 2 ? set.c : 1;
      ask(draft, q, lvl); ta.value = ''; D.box = null; keepD(); closeBox();
      try { window.getSelection().removeAllRanges(); } catch (er) { }
      toast('发出去了。回答会进「问答」，你接着看。', null, 2600);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && box.classList.contains('open')) closeBox();
    else if (e.key === 'Escape' && picking) setPick(false);
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.matches && e.target.matches('.askbox textarea')) $('[data-a=send]', box).click();
  });

  // ---------------- the way in ----------------
  // Mouse: a pill next to the selection. Touch: a pill that is always on screen. A phone's own selection bubble can carry an
  // "Ask Claude" item that belongs to the Claude app and leaves this page for a new chat, so ours must be findable without
  // that bubble and must not share its name. Idle, the pill starts "tap a paragraph" picking: no text selection needed.
  const chip = document.createElement('button'); chip.className = 'asksel'; chip.type = 'button'; chip.hidden = true;
  const tip = document.createElement('div'); tip.className = 'asktip'; tip.hidden = true; tip.textContent = '选字气泡里的 Ask Claude 会跳去新对话，要留在这页就点下面这个';
  document.body.append(chip, tip);
  const TKEY = 'gs-ask-tip', PICK = 'p, li, td, th, dd, blockquote, figcaption, h2, h3, h4, .pb, .katex-display';
  const android = /Android/i.test((window.navigator && navigator.userAgent) || '');
  let selInfo = null, selT = null, holding = false, picking = false, tipN = +LS.get(TKEY, 0) || 0;
  function hideChip() { selInfo = null; paint(); }
  function placeAt() {
    const dock = () => { chip.classList.remove('idle'); chip.classList.add('dock'); chip.classList.toggle('hi', !!selInfo.el.closest('.pop')); chip.style.left = chip.style.top = ''; chip.hidden = false; };
    let rs, all; try { rs = selInfo.range.getClientRects(); all = selInfo.range.getBoundingClientRect(); } catch (e) { return dock(); } // no geometry: fall back to the fixed pill
    chip.classList.remove('dock', 'hi', 'idle');
    const last = rs.length ? rs[rs.length - 1] : all;
    if (all.bottom < 0 || all.top > innerHeight) { chip.hidden = true; return; }
    chip.hidden = false;
    const w = chip.offsetWidth || 96, h = chip.offsetHeight || 40;
    let top = last.bottom + 8; if (top + h > innerHeight - 8) top = Math.max(8, all.top - h - 8);
    chip.style.top = top + 'px'; chip.style.left = Math.min(Math.max(8, last.right - w), innerWidth - w - 8) + 'px';
  }
  function paint() {
    const ai = !!api.ai(), t = touch();
    document.body.classList.toggle('ask-fab', ai && t);
    document.body.classList.toggle('ask-pick', picking);
    tip.hidden = true;
    if (!ai || box.classList.contains('open') || (!t && !selInfo)) { chip.hidden = true; return; }
    if (!t) { chip.textContent = '页内提问'; return placeAt(); }
    const hi = !!(selInfo && selInfo.el.closest('.pop'));
    chip.classList.add('dock'); chip.classList.toggle('idle', !selInfo); chip.classList.toggle('hi', hi);
    chip.style.left = chip.style.top = '';
    chip.textContent = selInfo ? '问选中的这段' : picking ? '取消点选' : '页内提问';
    chip.setAttribute('aria-pressed', String(picking && !selInfo));
    chip.hidden = false;
    tip.classList.toggle('hi', hi); tip.hidden = !(selInfo && android && tipN <= 8);
  }
  function setPick(on) {
    picking = !!on; paint();
    if (picking) toast('点一下想问的那一段', null, 60000); else if (!tstId) tst.hidden = true;
  }
  function readSel() {
    if (holding) return;
    if (!api.ai()) return hideChip();
    const s = window.getSelection ? window.getSelection() : null;
    if (!s || s.isCollapsed || !s.rangeCount) return hideChip();
    const ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return hideChip();
    const r = s.getRangeAt(0); let el = r.commonAncestorContainer; if (el && el.nodeType !== 1) el = el.parentNode;
    if (!el || !el.closest || !el.closest('.main, .pop, .modal .box') || el.closest('.askbox, .asksel, .ask-new, .afu, textarea, input')) return hideChip();
    let quote = ''; try { quote = rangeSrc(r); } catch (e) { quote = String(s).trim(); }
    if (squash(quote).length < 2) return hideChip();
    if (!selInfo && touch() && android && tipN <= 8) { tipN++; LS.set(TKEY, tipN); }
    selInfo = { quote, el, node: nodeFor(el), range: r.cloneRange() };
    if (picking) setPick(false); else paint();
  }
  document.addEventListener('selectionchange', () => { clearTimeout(selT); selT = setTimeout(readSel, touch() ? 350 : 180); });
  window.addEventListener('scroll', () => { if (selInfo && !chip.hidden && !chip.classList.contains('dock')) placeAt(); }, { passive: true });
  ['pointerdown', 'mousedown'].forEach(ev => chip.addEventListener(ev, e => { e.preventDefault(); holding = true; setTimeout(() => { holding = false; }, 1500); }));
  chip.addEventListener('click', () => { holding = false; if (selInfo) return openBox(selInfo); if (touch()) setPick(!picking); });
  // picking: the next tap on a paragraph, a list item, a table cell or a displayed formula takes that piece as the quote
  document.addEventListener('click', e => {
    if (!picking) return;
    const t = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentNode;
    if (!t || !t.closest || t.closest('.asksel, .askbox, .asktoast')) return;
    const host = t.closest('.main, .pop, .modal .box');
    if (!host) return setPick(false); // the top bar or the route list: let the tap through and stop picking
    if (t.closest('button, input, select, textarea, label, summary, canvas, .btn, .tbtn, .lab, .ask-new, .afu')) return; // controls keep working
    const blk = t.closest(PICK); if (!blk || !host.contains(blk)) return;
    const w = document.createElement('div'); w.appendChild(blk.cloneNode(true));
    let quote = ''; try { quote = srcOf(w); } catch (er) { quote = (blk.textContent || '').trim(); }
    if (squash(quote).length < 2) return;
    e.preventDefault(); e.stopPropagation();
    setPick(false); openBox({ quote, el: blk, node: nodeFor(blk) });
  }, true);
  window.addEventListener('hashchange', () => { if (picking) setPick(false); });
  api.onAI(paint);

  // ---------------- toast ----------------
  const tst = document.createElement('button'); tst.className = 'asktoast'; tst.type = 'button'; tst.hidden = true; document.body.appendChild(tst);
  let tstT = null, tstId = null;
  function toast(text, id, ms) { tst.textContent = text; tstId = id || null; tst.hidden = false; tst.classList.toggle('go', !!id); clearTimeout(tstT); tstT = setTimeout(() => { tst.hidden = true; }, ms || 6000); }
  tst.addEventListener('click', () => { tst.hidden = true; if (!tstId) return; focusId = tstId; if (api.curHash() === 'asks') show(true); else location.hash = 'asks'; });

  // ---------------- buttons on the list page ----------------
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.asks [data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'new') {
      const ta = $('.ask-new textarea', main), q = ta.value.trim().slice(0, 4000); if (!q) { ta.focus(); return; }
      ta.value = ''; D['new'] = ''; keepD(); ask({ quote: '', where: '', node: null, at: null }, q, 0); return;
    }
    const c = b.closest('.askc'), it = c && items.find(x => 'ask-' + x.id === c.id); if (!it) return;
    if (a === 'q') return b.classList.toggle('open');
    if (a === 'go') return goSrc(it);
    if (a === 'stop') { if (ctl[it.id]) ctl[it.id].abort(); return; }
    if (a === 'redo') { if (it.st !== 'wait') { it.set = { m: set.m, e: set.e, id: set.id }; run(it); } return; }
    if (a === 'fu') { const f = $('.afu', c); f.hidden = !f.hidden; if (!f.hidden) $('textarea', f).focus(); return; }
    if (a === 'fusend') {
      const ta = $('.afu textarea', c), q = ta.value.trim().slice(0, 2000); if (!q) { ta.focus(); return; }
      if (it.st !== 'done') return;
      keepIn('fu', it.id, ''); it.turns.push({ r: 'u', c: q }); it.set = { m: set.m, e: set.e, id: set.id }; run(it); return;
    }
    if (a === 'del') {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = '确定删掉？'; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ''; b.textContent = '删除'; } }, 3000); return; }
      if (ctl[it.id]) ctl[it.id].abort();
      items = items.filter(x => x !== it); keepIn('fu', it.id, ''); save(); c.remove(); badge();
      const l = $('.ask-list', main); if (l && !items.length) l.innerHTML = emptyNote();
    }
  });

  badge();
  return { show, count: () => items.length, opts: () => callOpts(set), draftOf: id => (typeof D.teach[id] === 'string' ? D.teach[id] : ''), keepTeach: (id, v) => keepIn('teach', id, v) };
};

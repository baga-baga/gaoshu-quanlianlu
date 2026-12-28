/* review.js: 复习. Learned stations come back after 1, 3, 7, 16, 35, 90 days; each gets one question, a different kind every time. */
(window.GSX = window.GSX || []).push(function (GS) {
  'use strict';
  const { G, $, $$, esc, el, ids, ord, LS, KIND, nm, math } = GS, DAY = 864e5, SIZE = 8;
  const top = () => window.scrollTo(0, 0), day0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; }, away = t => Math.max(0, Math.round((day0(t) - day0(Date.now())) / DAY)), inDays = n => (n <= 0 ? '今天' : n === 1 ? '明天' : n === 2 ? '后天' : n + ' 天后');
  const dueAt = id => (GS.sched()[id] || {}).due || 0, learned = () => ids.filter(i => GS.done.has(i)), soonest = () => learned().filter(i => GS.lamp(i) === 'on').sort((a, b) => dueAt(a) - dueAt(b));
  const rt = () => { const r = LS.get('gs-rt', {}); return r && typeof r === 'object' && !Array.isArray(r) ? r : {}; }, show = e => { const r = e.getBoundingClientRect(); if (r.bottom > innerHeight - 14) window.scrollBy({ top: Math.min(r.bottom - innerHeight + 14, r.top - 80), behavior: 'smooth' }); };
  let R = null, V = null; // the round under way: {ids, i, res:{id:{g,days,t}}, cur:{t,k}, used, over}
  const start = list => { R = { ids: list.slice(0, SIZE).sort((a, b) => ord[a] - ord[b]), i: 0, res: {}, cur: null, used: { q: 0, g: 0, f: 0, m: 0 }, over: false }; };
  GS.page('review', { title: '复习', cls: 'review', show(v) { if (!R || R.over) { const d = GS.dueList(); R = null; if (d.length) start(d); } V = v; draw(); }, onback(v) { V = v; if (!R || R.over || (R.ids[R.i] && !GS.done.has(R.ids[R.i]) && !R.res[R.ids[R.i]])) draw(); } });
  function draw() {
    if (!R) return idle(); if (R.over) return ended(); while (R.i < R.ids.length && !R.res[R.ids[R.i]] && !GS.done.has(R.ids[R.i])) R.ids.splice(R.i, 1); // unmarked meanwhile
    if (R.i >= R.ids.length) { if (!R.ids.length) { R = null; return idle(); } R.over = true; return ended(); } ask();
  }
  const go = () => { R.i++; R.cur = null; draw(); top(); };

  // ---------- which question this one gets ----------
  const stepOf = (q, k) => { for (const p of q.proofs) for (const d of p) if (+d.dataset.k === k) return { d, p }; return null; };
  const gatesOf = (q, id) => (q.L.gates || []).filter(g => { const s = stepOf(q, g.step); return s && G.nodes[g.ref] && $$('a', s.d).some(a => a.getAttribute('href') === '#' + g.ref); });
  function choose(q, id) {
    if (R.cur) return R.cur; const has = { q: (q.L.quiz || []).length, g: gatesOf(q, id).length, f: (q.L.fuses || []).length > 1 ? q.L.fuses.length : 0, m: 1 }, m = rt()[id] || {}, all = ['q', 'g', 'f', 'm'].filter(t => has[t]), c = all.length > 1 ? all.filter(t => t !== m.l) : all;
    const spin = ord[id] % 4, rank = t => (['f', 'g', 'q', 'm'].indexOf(t) + spin) % 4; c.sort((a, b) => R.used[a] - R.used[b] || rank(a) - rank(b)); const t = c[0], seen = m[t] || 0; return (R.cur = { t, k: t === 'm' ? 0 : seen % has[t], seen });
  }
  function settle(id, g) { // the first answer counts, once
    if (R.res[id]) return R.res[id]; const days = GS.grade(id, g), all = rt(), m = all[id] || {}, t = R.cur.t; m.l = t; m[t] = (m[t] || 0) + 1; all[id] = m; LS.set('gs-rt', all); R.used[t]++; R.res[id] = { g, days, t }; dots(); return R.res[id];
  }
  const dots = () => { const d = $('.rv-dots', V); if (d) d.innerHTML = R.ids.map((x, i) => `<i class="${R.res[x] ? ['bad', 'mid', 'ok'][R.res[x].g] : i === R.i ? 'now' : ''}"></i>`).join(''); };
  const SAY = { 2: ['记得挺牢，我没话说。', '这一站稳了。', '行，没白学。'], 1: ['磕磕绊绊，先不算你忘。', '差点就忘了，是吧。'], 0: ['忘干净了，回去看一眼。', '错了，这一站得重新过一遍。', '嘴上说懂了，手上交白卷。'] };
  function verdict(id) {
    const r = R.res[id], last = R.i === R.ids.length - 1, f = el('div', 'rv-foot ' + ['bad', 'mid', 'ok'][r.g], `<p>${SAY[r.g][(ord[id] + R.i) % SAY[r.g].length]}${inDays(r.days)}再来考这一站。</p><div class="qact"><button type="button" class="btn${r.g ? ' on' : ''}" data-nx>${last ? '看结果' : '下一个'}</button><button type="button" class="btn${r.g ? '' : ' on'}" data-re>去这一站</button></div>`);
    $('.rv-body', V).append(f); $('[data-re]', f).onclick = () => GS.go(id); $('[data-nx]', f).onclick = go; const d = $('.rv-dunno', V); if (d) d.remove(); show(f);
  }
  async function ask() {
    const v = V, id = R.ids[R.i], n = G.nodes[id]; if (R.res[id]) { R.cur = null; R.i++; return draw(); }
    v.innerHTML = `<div class="rv-dots"></div><div class="crumb">${GS.rd(GS.lineOf(id))}<span>${KIND[n.k] || ''} ${esc(n.no || '')} · 第 ${R.i + 1} 站，共 ${R.ids.length} 站</span></div><h1>${esc(nm(id))}</h1><div class="rv-body"><p class="tnote">正在取题……</p></div>`; dots(); const box = $('.rv-body', v); let S;
    try { S = await GS.data(n.s); } catch (e) { box.innerHTML = '<p>题没取到，多半是断网了。</p><button class="btn on" type="button">再试一次</button>'; $('button', box).onclick = ask; return; }
    if (V !== v || !R || R.ids[R.i] !== id || !box.isConnected) return; const nx = R.ids[R.i + 1]; if (nx) GS.data(G.nodes[nx].s).catch(() => { });
    box.innerHTML = ''; const q = GS.station(S, id), c = choose(q, id); ({ q: askQuiz, g: askGate, f: askFuse, m: askMind })[c.t](box, id, q, c); math(box);
  }
  function mcq(box, id, q, seed) {
    const end = ok => { GS.score(id, ok); settle(id, ok ? 2 : 0); verdict(id); }, d = GS.mcq(q, end, seed), b = el('button', 'tbtn rv-dunno', '想不起来，直接告诉我'); b.type = 'button';
    b.onclick = () => { d.tell(); end(false); }; box.append(d, b); return d;
  }
  const peekSt = id => { const d = el('details', 'rv-peek', `<summary>定理原文忘了，看一眼</summary><div class="pb">${G.nodes[id].st}</div>`); return d; };
  function askQuiz(box, id, q, c) { mcq(box, id, q.L.quiz[c.k], id + '/' + c.seen); }
  function askGate(box, id, q, c) { // one step of the proof with its reason blanked
    const g = gatesOf(q, id)[c.k], s = stepOf(q, g.step), i = s.p.indexOf(s.d), d = GS.clean(s.d), blank = $$('a', d).filter(a => a.getAttribute('href') === '#' + g.ref); blank.forEach((a, k) => a.replaceWith(el('span', 'rv-gap', k ? '（同上）' : '　？　')));
    box.append(peekSt(id)); if (i > 0) { const p = el('details', 'rv-peek', '<summary>前面几步写了什么</summary>'); s.p.slice(0, i).forEach(x => p.append(GS.clean(x))); box.append(p); }
    const w = el('div', 'rv-step', `<p class="tnote">它的证明，第 ${i + 1} 步，共 ${s.p.length} 步</p>`); w.append(d); box.append(w); mcq(box, id, { q: '空着的地方，凭的是什么？', o: [g.text].concat(g.wrong.map(x => nm(x.ref))), a: 0, why: `空里填的是<b>${g.text}</b>。${g.wrong.map(x => `<br>${esc(nm(x.ref))}：${x.why}`).join('')}` }, id + '#' + c.seen);
  }
  // a counterexample: which condition does it break?
  // `say` explains the crash as well; before the answer only the set-up may show. A few set-ups need more than their first clauses.
  const SETUP = {
    'thm-s00-root-exist|$y$ 限定为正数': '取 $a=4$，$n=2$，正的负的都收，$y=2$ 和 $y=-2$ 都满足方程',
    'thm-s00-root|只在正数里找 $s$': '取 $a=4$，$n=2$，正的负的都收，$s=2$ 和 $s=-2$ 都满足方程',
    'thm-archimedes|$a,b$ 是实数': '换成有理分式的数系，$t$ 充分大时为正就算正，取 $a=1$，$b=t$',
    'thm-heine|$x_n\\ne x_0$': '取 $f(x)=x^2$（$x\\ne0$），$f(0)=1$，看 $x\\to0$。$x_n$ 在奇数项取 $\\frac1n$，偶数项取 $0$',
    'thm-equiv-replace|被换的是乘除里的因子': '$x\\to0$ 时，把 $\\frac{\\sqrt{1+x}-1-\\frac x2}{x^2}$ 里的 $\\sqrt{1+x}-1$ 换成 $\\frac x2$，算出来是 $0$',
    'thm-equiv-replace|$\\alpha\\sim\\alpha\'$，只同阶不够': '$x\\to0$ 时，把 $\\frac{\\sin2x}{x}$ 的分子换成 $x$，算出来是 $1$',
    'prop-s24-quad-bound|整段上 $\\abs{f\'\'(x)}\\le M$': '取 $f(x)=x^3$，$x_0=0$，$\\Delta x=1$，$M=0$',
    'thm-taylor-unique|两边余项都精确到 $o(x^n)$': '同一个 $\\e^x$，既能写成 $1+x+\\frac{x^2}{2}+o(x^2)$，又能写成 $1+x+5x^2+o(x)$',
    'meth-newton|初值满足 $f(x_0)f\'\'(x_0)>0$': '取 $f(x)=\\ln x$，区间 $[0.5,3]$，从 $x_0=3$ 出发',
    'lem-s51-seq|细度 $\\lambda(T_n)\\to0$': '在 $[0,1]$ 上取 $f(x)=x$，$[0,\\frac12]$ 永远不切，右半段 $n-1$ 等分，都取左端点',
    'thm-def-subst|$\\varphi(\\alpha)=a$，$\\varphi(\\beta)=b$': '算 $\\int_0^1x\\dx$ 时令 $x=2t$，写成 $\\int_0^12t\\cdot2\\dt$',
    'prop-symmetry|区间关于原点对称': '$f(x)=x$ 是奇函数，算 $\\int_{-1}^2x\\dx$',
    'lem-s62-sandwich|(B) 比较原理': '量线段 $y=x$（$0\\le x\\le1$）的长度，取 $f\\equiv1$，拿 $\\d x$ 当弧长',
    'thm-s71-lipschitz-unique|$I$ 是一个区间': '取 $y\'=0$，$L=0$，把 $I$ 换成 $(-1,0)\\cup(0,1)$'
  };
  const TROUBLE = /可(?!导|积|微)|但|却|不|没|只[缺差有]|发散|超出|结果|断了|掉/;
  function setup(id, f) {
    const own = SETUP[id + '|' + f.cond]; if (own) return own;
    const s = ((f.say.match(/(?:\$[^$]*\$|[^。$])+/) || [f.say])[0]).replace(/( ?在 ?\$[^$]*\$ ?处)?(不可导|不连续)/g, ''), cl = s.match(/(?:\$[^$]*\$|（[^）]*）|[^，$（])+/g) || [s];
    const bare = x => x.replace(/\$[^$]*\$/g, '').replace(/（[^）]*）/g, ''), k = cl.findIndex((x, i) => i && TROUBLE.test(bare(x))); return (k > 0 ? cl.slice(0, k) : cl).join('，').trim();
  }
  function askFuse(box, id, q, c) {
    const F = q.L.fuses, f = F[c.k], h = el('div', 'rv-case', `<p>${setup(id, f)}。</p>`); box.append(peekSt(id), h); if (f.plot) { const fig = el('div', 'nfig'); h.append(fig); GS.figure(fig, f.plot, 190); }
    mcq(box, id, { q: '结论垮了。它不满足哪个条件？', o: F.map(x => x.cond), a: c.k, why: `少的是这个条件：<b>${f.cond}</b>。${f.say}` }, id + '#' + c.seen);
  }
  const THINK = { def: '在心里把定义说一遍，每个“任意”和“存在”都算数。', form: '在心里把公式写出来，适用条件一起报。', meth: '在心里过一遍步骤，说清什么时候能用它。', ax: '在心里把这条公理说一遍，条件别漏。' };
  function askMind(box, id, q) { // say it in your head, then turn the card
    const n = G.nodes[id], c = el('div', 'rv-mind', `${q.L.hook ? `<p class="nhook">${q.L.hook}</p>` : ''}<p>${THINK[n.k] || '在心里说一遍，先报条件，再报结论，一条都别漏。'}</p><button type="button" class="btn on">说完了，翻开对照</button>`); box.append(c);
    $('button', c).onclick = e => { e.target.remove(); const s = el('div', 'qnode', n.st), g = el('div', 'rv-self', '<p>刚才说成什么样？自己打分，别替自己说情。</p><div class="qact"><button type="button" class="btn" data-g="0">忘了</button><button type="button" class="btn" data-g="1">磕巴</button><button type="button" class="btn" data-g="2">张口就来</button></div>'); box.append(math(s), g); show(g); g.onclick = x => { const b = x.target.closest('[data-g]'); if (!b || R.res[id]) return; g.remove(); settle(id, +b.dataset.g); verdict(id); }; };
  }
  function ended() {
    const L = R.ids.filter(i => R.res[i]), by = g => L.filter(i => R.res[i].g === g).length, bad = by(0), more = GS.dueList(), s = soonest()[0], word = r => (r.g ? (r.g === 1 ? '磕巴' : '记得') : '忘了');
    V.innerHTML = `<h1>${bad ? (bad === L.length ? '一个都没答上来' : `${L.length} 站里忘了 ${bad} 站`) : L.length > 1 ? `${L.length} 站都记得` : '记得'}</h1><p>${bad ? '忘了的明天再来，别想躲。' : '这点东西还算没白学。'}</p><div class="rv-all">${L.map(i => { const r = R.res[i]; return `<a href="#${i}">${GS.rd(GS.lineOf(i))}<b>${esc(nm(i))}</b><small class="${['bad', 'mid', 'ok'][r.g]}">${word(r)}，${inDays(r.days)}再考</small></a>`; }).join('')}</div>
      <p>${more.length ? `还有 ${more.length} 站到期了。` : s ? `今天没有别的到期了，下一站是${inDays(away(dueAt(s)))}的<a href="#${s}">${esc(nm(s))}</a>。` : ''}</p><div class="qact">${more.length ? `<button type="button" class="btn on" data-more>再来 ${Math.min(SIZE, more.length)} 站</button>` : ''}<button type="button" class="btn" data-home>回总览</button></div>`;
    const b = $('[data-more]', V); if (b) b.onclick = () => { start(GS.dueList()); draw(); top(); }; $('[data-home]', V).onclick = () => GS.go('home');
  }
  function idle() {
    const L = learned(), s = soonest(), gap = '答对一次，下次就隔得更久：1、3、7、16、35、90 天。答错了，第二天重来。';
    if (!L.length) { V.innerHTML = `<h1>还没有可以复习的</h1><p>读懂一站，点它卡片右上角的“我懂了”，第二天这里就会来考你。</p><p class="tnote">${gap}</p><button type="button" class="btn on" data-home>去总览挑一站</button>`; $('[data-home]', V).onclick = () => GS.go('home'); return; }
    const d = s[0], k = Math.min(SIZE, L.length); V.innerHTML = `<h1>今天没有到期的</h1><p>${d ? `下一站是${inDays(away(dueAt(d)))}的<a href="#${d}">${esc(nm(d))}</a>。` : ''}你标了“已掌握”的有 ${L.length} 站，想提前复习也行，从最久没看的开始。</p><button type="button" class="btn on" data-early>提前考 ${k} 站</button><p class="tnote">${gap}</p>`;
    $('[data-early]', V).onclick = () => { const q = GS.sched(); start(L.slice().sort((a, b) => ((q[a] || {}).t || 0) - ((q[b] || {}).t || 0))); draw(); top(); };
  }
});

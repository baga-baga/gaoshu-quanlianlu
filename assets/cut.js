/* cut.js: two pages.
   #cut       take any station out and watch what falls with it, floor by floor from the axioms up.
   #rational  the same definitions read over the rationals: one function with a jump at a hole takes the theorems down one by one. */
(window.GSX = window.GSX || []).push(function (GS) {
  'use strict';
  const { G, $, $$, esc, el, ids, LN, LS, KIND, rd, math } = GS, AX = 'ax-completeness', N = ids.length;
  const calmDown = () => { try { return window.matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
  const T = id => G.nodes[id].t, pct = n => Math.round(n / N * 100), CH = l => (+l ? `第 ${l} 章` : '地基'), short = l => String(LN[l] || '').replace(/^第.章\s*/, '') || LN[l];
  const ref = id => `<a class="ref" href="#${id}" data-ref="${id}" style="--rc:var(--l${GS.lineOf(id)})">${esc(T(id))}</a>`;
  const memo = {}; const down = id => { if (!memo[id]) { memo[id] = GS.down(id); memo[id].add(id); } return memo[id]; }; // with the station itself

  /* ================= #cut ================= */
  const tot = {}; ids.forEach(i => { const l = GS.lineOf(i); tot[l] = (tot[l] || 0) + 1; });
  const core = ids.filter(i => G.nodes[i].tier === 'core');
  const cost = core.slice().sort((a, b) => down(b).size - down(a).size || GS.ord[a] - GS.ord[b]);
  const byLine = set => { const o = {}; Object.keys(tot).forEach(l => { o[l] = 0; }); set.forEach(i => { o[GS.lineOf(i)]++; }); return o; };
  // names a reader knows, best known first; used only to choose which fallen stations to name
  const FAME = ['thm-rolle', 'thm-lagrange', 'thm-newton-leibniz', 'thm-taylor-lagrange', 'thm-zero', 'thm-extreme-value', 'thm-lhopital-00', 'thm-ftc1', 'thm-chain-rule', 'thm-e-limit', 'thm-ivt', 'thm-cont-integrable', 'thm-monotone-test', 'form-char-eq', 'thm-parts', 'meth-first-linear', 'form-volume-disk', 'form-arc-length', 'form-curvature', 'thm-sinx-x', 'thm-squeeze', 'thm-fermat', 'def-derivative', 'def-continuity', 'thm-seq-arith', 'def-riemann', 'def-seq-limit', 'def-function', 'thm-abs-ineq'].filter(i => G.nodes[i]);
  const PRE = [
    [[AX], n => `全书当公理收下的只有这一条。它一没，全书倒掉 ${pct(n)}%。`],
    [['def-seq-limit'], (n, b) => `你嫌啰嗦的 ε-N。地基里只倒 ${b[0]} 站，后面基本不剩。`],
    [['thm-squeeze'], n => `长得像送分题，没了它倒掉全书 ${pct(n)}%。`],
    [['thm-rolle'], (n, b) => `${b[1] ? `第 1 章倒 ${b[1]} 站` : '第 1 章一站不倒'}，第 7 章 ${tot[7]} 站倒 ${b[7]} 站。微分方程什么时候欠了它的，你去翻翻。`],
    [['thm-cont-integrable'], (n, b) => `${b[1] + b[2] + b[3] ? '前三章几乎' : '前三章'}纹丝不动，第 6 章 ${tot[6]} 站倒 ${b[6]} 站。`],
    [['thm-lhopital-00'], n => `你写作业天天靠它，书里的证明不怎么靠它：才 ${n} 站。`],
    [['thm-squeeze', 'thm-monotone-bounded'], n => `两条准则一起没，倒 ${n} 站。求极限的两根柱子全断了。`]
  ].filter(p => p[0].every(i => G.nodes[i]));
  // how many steps the collapse needs to reach each station: the longest chain from anything taken out
  function depths(from, set) {
    const d = {}, left = {}, q = [];
    set.forEach(i => { left[i] = GS.deps(i).filter(a => set.has(a)).length; });
    set.forEach(i => { if (from.includes(i) || !left[i]) { d[i] = d[i] || 0; if (!left[i]) q.push(i); } });
    while (q.length) { const x = q.shift(); (G.rev[x] || []).forEach(b => { if (!set.has(b)) return; d[b] = Math.max(d[b] || 0, (d[x] || 0) + 1); if (!--left[b]) q.push(b); }); }
    return d;
  }
  // the shortest chain from something taken out to a fallen station
  function chain(from, to) {
    const prev = {}, q = from.slice(); from.forEach(i => { prev[i] = null; });
    while (q.length) { const x = q.shift(); if (x === to) { const o = []; for (let c = to; c; c = prev[c]) o.unshift(c); return o; } (G.rev[x] || []).forEach(b => { if (!(b in prev)) { prev[b] = x; q.push(b); } }); }
    return [to];
  }
  // all stations as dots, the higher the further from the axioms: the same picture as 倒着盖的大楼
  function Board(host, onPick) {
    const depth = {}, rows = {}, pos = {}, fd = id => (depth[id] != null ? depth[id] : (depth[id] = Math.max(-1, ...GS.deps(id).map(fd)) + 1)); ids.forEach(id => { (rows[fd(id)] = rows[depth[id]] || []).push(id); });
    const W = 1000, FH = 27, HH = (Math.max(...Object.keys(rows).map(Number)) + 1) * FH + 50;
    Object.keys(rows).forEach(d => { const r = rows[d], gap = Math.min(34, (W - 60) / r.length); r.forEach((id, k) => { pos[id] = [W / 2 + (k - (r.length - 1) / 2) * gap, HH - 40 - d * FH]; }); });
    host.innerHTML = `<svg viewBox="0 0 ${W} ${HH}" role="img" aria-label="全书 ${N} 站，越高离公理越远"><line class="gl" x1="10" x2="${W - 10}" y1="${HH - 22}" y2="${HH - 22}"/>${ids.map(id => `<circle cx="${pos[id][0].toFixed(1)}" cy="${pos[id][1]}" r="9.5" style="--c:var(--l${GS.lineOf(id)})"/>`).join('')}<circle class="ct-pick" r="16" cx="-99" cy="-99"/></svg>`;
    const svg = $('svg', host), cs = $$('circle:not(.ct-pick)', svg), pk = $('.ct-pick', svg); let wave = 0;
    svg.addEventListener('click', e => {
      const m = svg.getScreenCTM(); if (!m) return; const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(m.inverse());
      let best = null, bd = 1e9; ids.forEach(id => { const d = (pos[id][0] - q.x) ** 2 + (pos[id][1] - q.y) ** 2; if (d < bd) { bd = d; best = id; } }); if (best && bd < Math.max(24, 24 / m.a) ** 2) onPick(best);
    });
    const each = cls => { wave++; ids.forEach((id, k) => cs[k].setAttribute('class', cls(id))); };
    return {
      each, mark(id) { const p = id ? pos[id] : [-99, -99]; pk.setAttribute('cx', p[0]); pk.setAttribute('cy', p[1]); },
      wave(cls, at) { if (calmDown()) return each(cls); const me = ++wave, t0 = performance.now(), todo = ids.map((id, k) => [at(id), k, id]).sort((a, b) => a[0] - b[0]); let j = 0; const run = t => { if (me !== wave || !svg.isConnected) return; while (j < todo.length && todo[j][0] <= t - t0) { cs[todo[j][1]].setAttribute('class', cls(todo[j][2])); j++; } if (j < todo.length) requestAnimationFrame(run); }; requestAnimationFrame(run); setTimeout(() => { if (me === wave) while (j < todo.length) { cs[todo[j][1]].setAttribute('class', cls(todo[j][2])); j++; } }, todo[todo.length - 1][0] + 500); }
    };
  }
  const kept = { sel: AX, cuts: [] }; // survives leaving the page by any road

  GS.page('cut', { title: '抽掉一站', cls: 'cutp',
    show(v, g) {
      if (g.cut && G.nodes[g.cut]) { kept.sel = g.cut; kept.cuts = g.pulled ? [g.cut] : []; }
      const st = { sel: kept.sel, cuts: kept.cuts.slice() };
      v.innerHTML = `<h1>抽掉一站，看谁跟着倒</h1><p class="qlead">每个点是一站，越高离公理越远。点一个，把它抽掉，凡是证明里直接或间接用到它的，都会跟着倒。</p>
        <div class="ct-b hbld"></div><div class="ct-panel" aria-live="polite"></div>
        <h2>懒得挑？这几个有看头</h2><div class="ct-pre">${PRE.map(([c, t], k) => { const s = new Set(); c.forEach(i => down(i).forEach(x => s.add(x))); return `<button type="button" data-pre="${k}"><b>${c.map(T).map(esc).join('，')}</b><em>${s.size}</em><span>${t(s.size, byLine(s))}</span></button>`; }).join('')}</div>
        <h2>最贵的十站</h2><p>只排主干站，按抽掉以后倒几站算，它自己也算一站。${cost[0] === 'thm-abs-ineq' ? '榜首是中学就学过的三角不等式，你当年嫌它没用。' : ''}</p>
        <ol class="ct-top">${cost.slice(0, 10).map(i => `<li><button type="button" data-sel="${i}">${rd(GS.lineOf(i))}<span>${esc(T(i))}</span><em>${down(i).size}</em></button></li>`).join('')}</ol>
        <h2>“倒”是什么意思</h2>
        <p>说的是这本书里的证明用到了抽掉的那一站。结论本身未必错：换一个证法，有些照样站得住。哪些是真倒，哪些是被冤枉的，得去一个没有确界原理的地方看。</p>
        <p><a class="btn" href="#rational">去有理数镇看</a></p>
        <p class="tnote">还有四站书里只引用、没写证明：${['thm-s23-implicit-exist', 'thm-s42-fta', 'thm-existence-uniqueness', 'thm-s73-existence'].filter(i => G.nodes[i]).map(ref).join('、')}。图上只看得见书里写出来的依赖，它们背后靠谁，这张图不知道。比如抽掉确界原理，代数基本定理还站着，那只是因为它的证明没写在这里。</p>`;
      const panel = $('.ct-panel', v); let tick = 0; const B = Board($('.ct-b', v), id => select(id));
      const gone = () => { const s = new Set(); st.cuts.forEach(i => down(i).forEach(x => s.add(x))); return s; };
      const cls = s => i => (st.cuts.includes(i) ? 'c-src' : s.has(i) ? 'c-no' : 'h-ok'), keep = () => { kept.sel = st.sel; kept.cuts = st.cuts.slice(); };
      function select(id) { st.sel = id; keep(); B.mark(id); paint(); }
      function pull(list) { // take these out as well
        const was = gone(); st.cuts = st.cuts.concat(list.filter(i => !st.cuts.includes(i))); keep();
        const now = gone(), fresh = new Set([...now].filter(i => !was.has(i))), d = depths(st.cuts, fresh), max = Math.max(1, ...Object.values(d)), long = Math.min(2600, 260 + max * 110), at = i => (fresh.has(i) ? (d[i] || 0) / max * long : 0);
        B.wave(cls(now), at); paint(was.size, [...fresh].map(at));
      }
      function put(id) { // one station put back, or all of them
        const was = gone(); st.cuts = id ? st.cuts.filter(i => i !== id) : []; keep(); const now = gone(); B.wave(cls(now), i => (was.has(i) && !now.has(i) ? GS.ord[i] * 2 : 0)); paint();
      }
      const head = id => `<div class="q-name">${rd(GS.lineOf(id))}<span class="kind" style="--kc:var(--${G.nodes[id].k})">${KIND[G.nodes[id].k]} ${esc(G.nodes[id].no || '')}</span><h3>${esc(T(id))}</h3></div>`;
      function paint(from, times) {
        const s = gone(), id = st.sel, some = st.cuts.length; tick++; let h = '';
        if (id && !st.cuts.includes(id)) {
          if (!some) { const n = down(id).size; h = head(id) + `<p>${n > 1 ? `抽掉它，连它自己一共倒 <b>${n}</b> 站，占全书 ${pct(n) || '不到 1'}%。` : '抽掉它，只倒它自己一站。书里没有别的证明用到它。'}</p><div class="qact"><button class="btn on" type="button" data-pull>抽掉它</button><a class="btn" href="#${id}">去读这一站</a></div>`; }
          else if (s.has(id)) { const c = chain(st.cuts, id); h = head(id) + `<p>它已经倒了，是这样一站一站传过来的：</p><div class="qchain">${c.map(x => `<a class="chip" href="#${x}" data-ref="${x}">${rd(GS.lineOf(x))}<span>${esc(T(x))}</span></a>`).join('<span class="arr">→</span>')}</div>`; }
          else { const n = [...down(id)].filter(x => !s.has(x)).length; h = head(id) + `<p>它还站着。把它也抽了，再倒 <b>${n}</b> 站。</p><div class="qact"><button class="btn on" type="button" data-pull>连它一起抽</button><a class="btn" href="#${id}">去读这一站</a></div>`; }
          if (some) h = `<div class="ct-more">${h}</div>`;
        }
        if (some) h = result(s) + h; else if (!id) h = `<p>全书 ${N} 站都站着。点一个点，点错了再点一次。</p>`;
        panel.innerHTML = h; math(panel);
        const num = $('.ct-num', panel); if (num && times && times.length && !calmDown()) { // the number climbs with the collapse
          const mine = tick, t0 = performance.now(), sorted = times.slice().sort((a, b) => a - b), end = sorted[sorted.length - 1];
          const run = t => { if (mine !== tick || !v.isConnected) return; const e = t - t0; let k = 0; while (k < sorted.length && sorted[k] <= e) k++; num.textContent = e >= end ? s.size : from + k; if (e < end) requestAnimationFrame(run); }; num.textContent = from; requestAnimationFrame(run); setTimeout(() => { if (mine === tick) num.textContent = s.size; }, end + 400);
        }
      }
      function result(s) {
        const b = byLine(s), ls = Object.keys(b).map(Number), rate = l => b[l] / tot[l], worst = ls.slice().sort((x, y) => rate(y) - rate(x)).filter(l => b[l]).slice(0, 2), safe = ls.filter(l => !b[l]);
        const cd = core.filter(i => s.has(i)), fell = FAME.filter(i => s.has(i) && !st.cuts.includes(i)).slice(0, 6), up = FAME.filter(i => !s.has(i)).slice(0, 4);
        return `<p class="ct-big">倒了 <b class="ct-num">${s.size}</b> 站</p>
          <p>占全书 ${pct(s.size) || '不到 1'}%，还站着 ${N - s.size} 站。${worst.length ? `伤得最重的是${worst.map(l => `${CH(l)}${+l ? esc(short(l)) : ''}，${tot[l]} 站倒了 ${b[l]} 站`).join('；其次是')}。` : ''}${safe.length ? `${safe.map(CH).join('、')}一站没倒。` : ''}</p>
          <div class="qact">${st.cuts.map(i => `<button class="btn" type="button" data-close="${i}">把${esc(T(i))}放回去</button>`).join('')}${st.cuts.length > 1 ? '<button class="btn" type="button" data-closeall>全部放回去</button>' : ''}</div>
          <div class="ct-lines">${ls.map(l => `<div style="--c:var(--l${l})"><span>${rd(l)}${esc(short(l))}</span><i><u style="width:${((1 - rate(l)) * 100).toFixed(1)}%"></u></i><em>${b[l]}/${tot[l]}</em></div>`).join('')}</div>
          <p class="tnote">有颜色的是还站着的，后面写着这一章倒了几站、一共几站。</p>
          <p>主干 ${core.length} 站，倒了 ${cd.length} 站。${fell.length ? `里面有${fell.map(ref).join('、')}。` : ''}${up.length ? `还站着的有${up.map(ref).join('、')}。` : ''}</p>
          <p class="tnote">想再抽一站，直接去上面点一个还有颜色的点。点一个倒掉的，能看到是从哪儿传过来的。</p>`;
      }
      v.addEventListener('click', e => {
        const t = e.target.closest('button'); if (!t) return; const d = t.dataset, up = () => window.scrollTo({ top: 0, behavior: calmDown() ? 'auto' : 'smooth' });
        if ('pull' in d && st.sel) { const y = $('.ct-b', v).getBoundingClientRect(); if (y.top < 60) window.scrollBy({ top: y.top - 66, behavior: calmDown() ? 'auto' : 'smooth' }); return pull([st.sel]); }
        if (d.close) return put(d.close); if ('closeall' in d) return put(); if (d.sel) { select(d.sel); return up(); }
        if (d.pre) { const c = PRE[d.pre][0]; st.cuts = []; B.each(cls(new Set())); st.sel = c[c.length - 1]; keep(); B.mark(st.sel); up(); setTimeout(() => pull(c), 420); }
      });
      B.each(cls(gone())); B.mark(st.sel); paint();
    }
  });

  /* ================= #rational ================= */
  // exact arithmetic: a fraction is [p, n], BigInts, n > 0. ROOT = floor(sqrt(2)·10^60)
  const S = 10n ** 60n, isqrt = x => { let r = 1n << BigInt(Math.ceil(x.toString(2).length / 2)); for (;;) { const y = (r + x / r) >> 1n; if (y >= r) return r; r = y; } }, ROOT = isqrt(2n * S * S);
  const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; }, fr = (p, n) => { const d = gcd(p, n) || 1n; return [p / d, n / d]; };
  const step = ([p, n]) => fr(2n * p + 2n * n, p + 2n * n);       // (2q+2)/(q+2): lands between q and the hole
  const norm = ([p, n]) => p * p - 2n * n * n;                     // an integer, never 0
  const s01 = q => (q[0] > 0n && norm(q) > 0n ? 1 : 0);
  const off = ([p, n]) => p * S / n - ROOT;                        // q − √2 in units of 10^-60
  const sup = k => String(k).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).replace('-', '⁻');
  const sci = d => { if (d < 0n) d = -d; const z = d.toString(); let e = z.length - 61, m = +(z.slice(0, 15).padEnd(15, '0')) / 1e14; if (e >= -2) return (Number(d) / 1e60).toFixed(4); let r = m.toFixed(2); if (r === '10.00') { r = '1.00'; e++; } return `${r}×10${sup(e)}`; };
  const f = q => (q[1] === 1n ? `${q[0]}` : `${q[0]}/${q[1]}`);
  const dec = ([p, n], k) => { const w = p / n; let r = p % n, o = ''; for (let i = 0; i < k && r; i++) { r *= 10n; o += r / n; r %= n; } return `${w}${o ? '.' + o : ''}${r ? '…' : ''}`; };
  // the simplest fraction with a/b <= x <= c/d (a/b > 0)
  const simple = (a, b, c, d) => { const w = a / b; if (w * b === a) return [w, 1n]; if (w < c / d) return [w + 1n, 1n]; const [p, q] = simple(d, c - w * d, b, a - w * b); return [w * p + q, p]; };

  /* the twenty theorems. live: still true over Q */
  const s = 's', gg = 'g';
  const R = [
    { id: 'thm-seq-unique', live: 1, st: '数列收敛，它的极限只有一个。', why: '假设有两个极限 $a\\ne b$，取 $\\eps=\\dfrac{|a-b|}2$，这是个分数。后面的项得同时离 $a$ 和 $b$ 都不到 $\\eps$，办不到。整个证明只用了加减和比大小，没跟镇上要过一个新的数。' },
    { id: 'thm-monotone-bounded', st: '数列单调增加、有上界，就一定收敛。', why: '看 $1,\\ 1.4,\\ 1.41,\\ 1.414,\\dots$，$\\sqrt2$ 的小数一位一位截出来的。每一项都是分数，只增不减，全压在 $2$ 下面。它要是收敛到某个分数 $L$，就得有 $L^2=2$。没有这样的分数。它一路挤到洞口，没地方落脚。', fig: 'seq' },
    { id: 'thm-squeeze', live: 1, st: '$y_n\\le x_n\\le z_n$，两头都趋于 $a$，那么 $x_n$ 也趋于 $a$。', why: '$a$ 是两头早就交到你手里的，它只管把中间那位按过去。没人要求造一个新的数，洞再多也不碍它的事。' },
    { id: 'thm-zero', st: '$f$ 在 $[a,b]$ 上连续，$f(a)$ 与 $f(b)$ 异号，中间必有一点 $f(\\xi)=0$。', why: '$s-\\frac12$ 在 $[0,2]$ 上连续，一头是 $-\\frac12$，一头是 $\\frac12$，中间也只取过这两个值，从没碰过 $0$。嫌它长得怪？换 $x^2-2$：$f(0)=-2$，$f(2)=2$，根正好掉在洞里。', fig: 'half' },
    { id: 'thm-archimedes', live: 1, st: '$a>0$，$b$ 随便多大，总有正整数 $n$ 使 $na>b$。', why: '书里是用确界原理证的，所以抽掉公理它会跟着倒。镇上用不着请公理：$b\\le0$ 时 $n=1$ 就行；$b>0$ 时写 $a=\\frac pq$，$b=\\frac rt$，分子分母都取正整数，令 $n=qr+1$，就有 $na\\ge\\frac{qr+1}q>r\\ge b$。它没倒，是书里那条路绕远了。' },
    { id: 'thm-extreme-value', st: '闭区间上的连续函数，一定取得到最大值和最小值。', why: '看 $g$ 在 $[0,2]$ 上。洞左边 $g(x)=x$，你说哪个 $x$ 最高，我就把它换成 $\\dfrac{2x+2}{x+2}$，更高，还没到洞。洞右边 $g(x)=x-2\\le0$，指望不上。最高点该在 $\\sqrt2$，最大值也该是 $\\sqrt2$，这两样镇上都没有。', fig: 'max' },
    { id: 'thm-fermat', live: 1, st: '$x_0$ 是极值点，$f$ 在 $x_0$ 可导，那么 $f\'(x_0)=0$。', why: '$x_0$ 是题目给的，不用去找。设它是极大值点：右边的差商 $\\le0$，左边的差商 $\\ge0$，极限又存在，只能是 $0$。全是比大小，镇上照用。抽掉公理它也会倒，因为书里的极限保号性绕了一圈，借的是阿基米德性质。那一条你刚看过，镇上自己能证。' },
    { id: 'thm-rolle', st: '$f$ 在 $[a,b]$ 上连续，在 $(a,b)$ 内可导，$f(a)=f(b)$，那么中间有一点 $f\'(\\xi)=0$。', why: '$g(0)=g(2)=0$，处处连续，处处可导，导数恒等于 $1$，哪来的 $0$。老实多项式也中招：$x^3-x$ 在 $0$ 和 $1$ 处都是 $0$，导数 $3x^2-1$ 在 $(0,1)$ 里的零点是 $\\frac1{\\sqrt3}$，又是一个洞。', fig: 'roll' },
    { id: 'thm-lagrange', st: '$f$ 在 $[a,b]$ 上连续，在 $(a,b)$ 内可导，中间有一点 $f\'(\\xi)=\\dfrac{f(b)-f(a)}{b-a}$。', why: () => `$\\dfrac{s(2)-s(0)}{2-0}=\\dfrac12$，而 $s'$ 恒为 $0$。你上哪儿找 $\\xi$ 去。它一倒就热闹了：书里有 ${down('thm-lagrange').size - 1} 站的证明直接或间接踩着它。`, fig: 'chord' },
    { id: 'thm-chain-rule', live: 1, st: '$f$、$g$ 都可导，$f[g(x)]$ 的导数是 $f\'[g(x)]\\cdot g\'(x)$。', why: '两个导数都是现成给的。证明把 $\\Delta y=f\'(u)\\Delta u+\\alpha\\,\\Delta u$ 除以 $\\Delta x$，再取极限，没有哪一步要去找一个新的数。抽掉公理它也会倒，和费马引理借的是同一条路。' },
    { id: 'cor-zero-deriv', st: '导数在一个区间上恒为 $0$，函数在那里就是常数。', why: '$s\'$ 恒为 $0$，$s(0)=0$，$s(2)=1$。死得最直白的一条。不定积分后面那个 $C$ 也跟着作废：$s$ 和 $0$ 的导数处处相等，两个函数差的可不是一个常数。', fig: 's' },
    { id: 'thm-monotone-test', st: '区间上 $f\'>0$，$f$ 就在上面严格递增。', why: '$g\'$ 恒等于 $1$，按说一路上坡。$g(1)=1$，$g(2)=0$，越走越低。你考试写“因为导数大于零，所以递增”的时候，欠的就是确界原理的人情。', fig: 'fall' },
    { id: 'thm-taylor-lagrange', st: '$f(x)$ 等于它在 $x_0$ 处的 $n$ 次泰勒多项式，加上余项 $\\dfrac{f^{(n+1)}(\\xi)}{(n+1)!}(x-x_0)^{n+1}$。', why: '在 $0$ 处展开 $s$。$s\'$ 恒为 $0$，于是各阶导数全是 $0$，泰勒多项式是 $0$，余项不管 $\\xi$ 取哪儿也是 $0$。可 $s(2)=1$。你展开到一万阶，误差还是 $1$。', fig: 'taylor' },
    { id: 'thm-seq-arith', live: 1, st: '$x_n\\to a$，$y_n\\to b$，和、差、积、商的极限就是 $a$、$b$ 的和、差、积、商（商要求 $b\\ne0$）。', why: '$a$、$b$ 是分数，$a+b$、$ab$、$\\frac ab$ 也都是分数，极限值一个都不缺。证明里把 $\\eps$ 掰成两半，掰完还是分数。' },
    { id: 'thm-cantor', st: '闭区间上的连续函数一定一致连续。', why: '取 $1.414$ 和 $1.415$，隔着洞，$s$ 差 $1$。换 $1.41421$ 和 $1.41422$，还是差 $1$。两个点要多近有多近，函数值一直差 $1$。每个点各有各的 $\\delta$，能管住整段的那一个找不出来。', fig: 'gap' },
    { id: 'thm-cont-integrable', st: '闭区间上的连续函数可积。', why: '$s$ 在 $[0,2]$ 上连续，还有界。分割越细，黎曼和越往 $2-\\sqrt2\\approx0.5858$ 挤。定积分得是一个数，而这个数镇上没有。那块面积明明摆在图上，就是没人叫得出它的大小。', fig: 'area' },
    { id: 'prop-integral-linear', live: 1, st: '$f$、$g$ 可积，$\\alpha f+\\beta g$ 也可积，积分等于 $\\alpha\\int f+\\beta\\int g$。', why: '两个积分值已经在你手里，$\\alpha$、$\\beta$ 也是分数。黎曼和本来就能拆开写，极限跟着拆，拼出来的还是分数。' },
    { id: 'thm-newton-leibniz', st: '$f$ 在 $[a,b]$ 上连续，$F$ 是它的一个原函数，那么 $\\int_a^bf(x)\\dx=F(b)-F(a)$。', why: '被积函数取 $0$。每一个黎曼和都是 $0$，所以 $\\int_0^20\\dx=0$，这在镇上也没有争议。再看 $s$：$s\'$ 恒为 $0$，它就是 $0$ 的一个原函数。代公式，$s(2)-s(0)=1$。$0=1$，微积分在这里打烊。', fig: 'nl' },
    { id: 'thm-existence-uniqueness', st: '$f$ 和 $\\dfrac{\\partial f}{\\partial y}$ 都连续，那么 $y\'=f(x,y)$ 过一个给定点的解只有一个。', ask: '只看“唯一”那一半', why: '$y\'=0$，$y(0)=0$。$y=0$ 是解，$y=s(x)$ 也是解，两条线从同一个点出发，走着走着分了家。右端恒为 $0$，再光滑也没有了，照样管不住。', fig: 'ode' },
    { id: 'thm-s42-fta', st: '次数至少是 $1$ 的多项式，在复数里至少有一个根。', ask: '镇上的复数是 $a+b\\,\\mathrm i$，$a$、$b$ 都是分数', why: '$z^2=2$。代入 $z=a+b\\,\\mathrm i$：$ab=0$ 且 $a^2-b^2=2$。$b=0$ 时要 $a^2=2$，$a=0$ 时要 $-b^2=2$，都没有分数解。怪的是抽掉确界原理以后，那张图上它还站着。书里只引用了它，没写证明，图上就看不出它靠谁。图也有看走眼的时候。' }
  ].filter(r => G.nodes[r.id]);
  const dead = R.filter(r => !r.live), byS = dead.filter(r => !['thm-monotone-bounded', 'thm-s42-fta'].includes(r.id)), lit = R.filter(r => r.live && !down(AX).has(r.id)), wronged = R.filter(r => r.live && down(AX).has(r.id));

  /* the town: a line from 0 to 2 that breaks at sqrt 2, its two halves on the two levels of s; twenty stations stand above it, one theorem each */
  function Town(host, onPick) {
    const HX = 340 * Math.SQRT2 / 2 + 10, at = k => [28 + (k % 10) * 33.8, 22 + Math.floor(k / 10) * 32];
    host.innerHTML = `<svg class="town" viewBox="0 0 360 142" role="group" aria-label="有理数镇，二十条定理">
      ${R.map((r, k) => { const [x, y] = at(k); return `<g class="w on" data-k="${k}" role="button" aria-label="${esc(T(r.id))}" style="--c:var(--l${GS.lineOf(r.id)})"><rect x="${x - 16}" y="${y - 16}" width="32" height="32" fill="transparent"/><circle cx="${x}" cy="${y}" r="9"/><path d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10"/></g>`; }).join('')}
      <circle class="t-pick" r="14" cx="-60" cy="-60"/>
      <path class="t-line" d="M10 112H${HX - 7}M${HX + 7} 92H350"/><path class="t-mend" d="M${HX - 7} 112L${HX + 7} 92"/><circle class="t-end" cx="${HX - 7}" cy="112" r="4.5"/><circle class="t-end" cx="${HX + 7}" cy="92" r="4.5"/>
      <text x="10" y="134" text-anchor="start">0</text><text x="180" y="134" text-anchor="middle">1</text><text x="350" y="114" text-anchor="end">2</text><text class="t-say" x="${HX}" y="134" text-anchor="middle">√2，查无此数</text></svg>`;
    const svg = $('svg', host), ws = $$('.w', svg), pick = $('.t-pick', svg);
    svg.addEventListener('click', e => { const w = e.target.closest('.w'); if (w && onPick) onPick(+w.dataset.k); });
    return {
      svg,
      paint(cls, cur) { ws.forEach((w, k) => w.setAttribute('class', 'w ' + cls(k))); const p = cur == null ? [-60, -60] : at(cur); pick.setAttribute('cx', p[0]); pick.setAttribute('cy', p[1]); },
      fill(on) { svg.classList.toggle('filled', on); $('.t-say', svg).textContent = on ? '√2，有人住了' : '√2，查无此数'; }
    };
  }

  const RT = Math.SQRT2;
  // still figures for the verdicts, all on [0, 2]
  function draw(host, kind) {
    const box = { x: [-.22, 2.3], y: [-.42, 1.42] }; if (kind === 'seq') Object.assign(box, { x: [0, 9.6], y: [.88, 1.62] }); if (kind === 'half') box.y = [-.95, .95]; if (['max', 'roll', 'fall'].includes(kind)) box.y = [-.95, 1.75];
    const P = window.Plot.make(host, { x: box.x, y: box.y, height: 176, grid: false, axes: kind !== 'seq', xstep: 1, ystep: 1, xlabel: '', ylabel: '' });
    P.draw = g => {
      const c = g.c, seg = (F, o) => { o = o || {}; g.fn(F[0], Object.assign({ from: 0, to: RT, width: 3 }, o)); g.fn(F[1], Object.assign({ from: RT, to: 2, width: 3 }, o)); if (!o.dash) { const k = o.color || c.accent; g.dot(RT, F[0](RT), { hollow: true, color: k }); g.dot(RT, F[1](RT), { hollow: true, color: k }); } };
      const hole = () => { g.vline(RT, { color: c.muted }); g.text(RT, g.y1, '√2 是洞', { dx: 6, dy: 11, color: c.muted, size: 13 }); };
      const S0 = [() => 0, () => 1], G0 = [x => x, x => x - 2], end = (x, y, t, o) => g.dot(x, y, Object.assign({ color: c.accent, label: t }, o));
      if (kind === 'seq') {
        g.hline(RT, { color: c.muted }); g.text(9.6, RT, '√2 的位置，没有这个数', { align: 'right', dx: -8, dy: -13, color: c.muted, size: 13 });
        ['1', '1.4', '1.41', '1.414', '1.4142', '1.41421', '1.414213', '1.4142135'].forEach((t, i) => { g.dot(i + 1, +t, { color: c.accent }); if (i < 4) g.text(i + 1, +t, t, { align: 'center', dy: 17, size: 13, color: c.ink2 }); }); return;
      }
      hole();
      if (kind === 'half') { seg([() => -.5, () => .5]); end(0, -.5, '−1/2', { dx: 8, dy: 15 }); end(2, .5, '1/2', { dx: -2, dy: -15, align: 'center' }); return; }
      if (kind === 'max' || kind === 'roll' || kind === 'fall') {
        seg(G0); if (kind !== 'max') { end(0, 0, ''); end(2, 0, 'g(2)=0', { dx: -4, dy: -14, align: 'right' }); } if (kind !== 'roll') end(1, 1, 'g(1)=1', { dx: -8, dy: -12, align: 'right' });
        if (kind === 'max') { [1.2, 1.32, 1.385].forEach((x, i) => g.dot(x, x, { r: 3.4, color: c.red })); g.text(1.2, 1.2, '总有更高的', { align: 'right', dx: -10, dy: -14, color: c.red, size: 13 }); }
        if (kind === 'roll') { g.text(.5, .5, '斜率 1', { dx: 10, dy: 8, color: c.ink2, size: 13 }); g.text(1.72, -.28, '斜率 1', { dx: 10, dy: 12, color: c.ink2, size: 13 }); } return;
      }
      if (kind === 'area') { g.rect(RT, 0, 2 - RT, 1, { fill: c.accent, alpha: .24 }); g.text((RT + 2) / 2, .45, '2−√2', { align: 'center', size: 14 }); }
      if (kind === 'chord') { g.line(0, 0, 2, 1, { color: c.ink2, dash: true, width: 1.8 }); g.text(.8, .4, '斜率 1/2', { align: 'right', dx: -4, dy: -12, size: 13, color: c.ink2 }); }
      if (kind === 'taylor' || kind === 'nl' || kind === 'ode') { g.line(0, 0, 2.12, 0, { color: kind === 'ode' ? c.red : c.ink2, width: kind === 'ode' ? 3 : 2.2, dash: kind !== 'ode' }); g.text(1.72, 0, kind === 'ode' ? 'y=0' : kind === 'nl' ? '被积函数 0' : '泰勒多项式', { align: 'center', dy: 16, size: 13, color: kind === 'ode' ? c.red : c.ink2 }); if (kind !== 'ode') g.arrow(2.12, .06, 2.12, .94, { color: c.red, width: 1.8, head: 7 }); if (kind !== 'ode') g.text(2.12, .5, '1', { dx: 7, color: c.red }); }
      seg(S0); end(0, 0, ''); end(2, 1, kind === 'ode' ? 'y=s(x)' : 's(2)=1', { align: 'right', dx: 2, dy: -14 });
      if (kind === 'gap') { [[RT - .055, 0], [RT + .055, 1]].forEach(q => { g.line(q[0], q[1], q[0], .5, { color: c.red, width: 1.4 }); g.dot(q[0], q[1], { color: c.red, r: 5 }); }); g.text(RT - .1, .5, '挨得再近，差 1', { align: 'right', color: c.red, size: 13 }); }
    };
    return P;
  }

  /* the microscope: s on the rationals around the hole, exact at every power of ten */
  function scope(host, tell) {
    const MAX = 20; let z = 0, goal = 0, q = [1n, 1n], raf = 0, tapped = false;
    const P = window.Plot.make(host, { x: [-1.42, 1.42], y: [-.62, 1.66], height: 236, grid: false, axes: false });
    const big = k => 10n ** BigInt(k), pos = d => Number(d) / 1e60 * Math.pow(10, z);
    P.draw = g => {
      const c = g.c, K = Math.floor(z + 1e-9), t = z - K, lo = ROOT - BigInt(Math.round(1.45e6 * Math.pow(10, -t))) * S / 1000000n / big(K), hi = 2n * ROOT - lo;
      const dots = (j, r, col, lab) => { // every multiple of 10^-j in view
        const u = S / big(j); let m = lo <= 0n ? 0n : lo / u + 1n;
        for (let i = 0; m * u < hi && i < 700; m++, i++) { const d = m * u - ROOT, x = pos(d); g.ctx.fillStyle = col; g.ctx.beginPath(); g.ctx.arc(g.X(x), g.Y(d < 0n ? 0 : 1), r, 0, 7); g.ctx.fill();
          if (lab && Math.abs(x) < 1.3) { let w = m.toString().padStart(j + 1, '0'); w = j ? w.slice(0, -j) + '.' + w.slice(-j) : w; if (j > 7) w = w.slice(0, 4) + '…' + w.slice(-4); g.line(x, -.3, x, -.24, { color: c.muted, width: 1.4 }); g.text(x, -.42, w, { align: 'center', size: 13, color: c.muted }); } }
      };
      g.line(g.x0, -.27, -.012, -.27, { color: c.rule, width: 1.4 }); g.line(.012, -.27, g.x1, -.27, { color: c.rule, width: 1.4 });
      // where s cannot move: q ± |q²−2|/(q+2)
      const d = off(q), x = pos(d), y = d < 0n ? 0 : 1, half = Math.abs(pos((n => (n < 0n ? -n : n))(norm(q)) * S / (q[1] * (q[0] + 2n * q[1]))));
      const a = Math.max(g.x0, x - half), b = Math.min(g.x1, x + half); if (b > a) g.rect(a, y - .13, b - a, .26, { fill: c.accent, alpha: .2 });
      dots(K + 2, 1 + 1.2 * t, c.accent); dots(K + 1, 2.3 + 1 * t, c.accent); dots(K, 3.6, c.accent, true);
      g.vline(0, { color: c.red, width: 1.6 }); g.text(0, 1.52, '洞，√2', { dx: 8, color: c.red });
      const lab = f(q), inside = Math.abs(x) <= 1.38;
      if (inside) {
        const m = y ? .62 : .38, X1 = g.X(x), X2 = g.X(0);
        if (Math.abs(X1 - X2) > 5) { g.line(x, y, x, m, { color: c.blue, width: 1.3 }); g.line(x, m, 0, m, { color: c.blue, width: 1.8 }); }
        g.dot(x, y, { r: 6.5, color: c.blue }); const near = Math.abs(X1 - X2) < 60;
        g.text(x, y, lab, { align: near ? (y ? 'left' : 'right') : 'center', dx: near ? (y ? 12 : -12) : 0, dy: y ? 20 : -20, bold: true, size: 14.5, color: c.blue });
      } else { const e = x < 0 ? g.x0 : g.x1; g.arrow(e * .9, y - (y ? -.3 : .0) + (y ? 0 : .3), e * .985, y + .3, { color: c.blue, head: 8 }); g.text(e * .88, y + .3, `${lab} 在画面外`, { align: x < 0 ? 'left' : 'right', dx: x < 0 ? 0 : 0, dy: -15, color: c.blue, size: 13.5 }); }
    };
    const say = () => tell({ q, z: goal, px: Math.abs(pos(off(q)) / (z === goal ? 1 : Math.pow(10, z - goal))) * (P.W || 350) / 2.84, max: goal >= MAX, min: goal <= 0, tapped });
    function to(k) { goal = Math.max(0, Math.min(MAX, k)); cancelAnimationFrame(raf); if (calmDown()) { z = goal; P.redraw(); return say(); } const from = z, t0 = performance.now(); const run = t => { const e = Math.max(0, Math.min(1, (t - t0) / 420)); z = e >= 1 ? goal : from + (goal - from) * (1 - Math.pow(1 - e, 3)); P.redraw(); if (e < 1 && host.isConnected) raf = requestAnimationFrame(run); }; raf = requestAnimationFrame(run); say(); }
    P.canvas.addEventListener('click', e => {
      const r = P.canvas.getBoundingClientRect(), u = P.fromPx(e.clientX - r.left, 0)[0], w = 9 / r.width * 2.84, k = big(goal);
      const at = v => ROOT + BigInt(Math.round(v * 1e9)) * S / 1000000000n / k, A = at(u - w), C = at(u + w);
      q = A <= 0n ? [0n, 1n] : simple(A, S, C, S); tapped = Math.abs(u) < w; P.redraw(); say(); tapped = false;
    });
    requestAnimationFrame(() => { P.redraw(); say(); });
    return { zoom: d => to(goal + d), near() { let c = [1n, 1n]; const a = d => (d < 0n ? -d : d); while (a(off(c)) >= a(off(q))) c = [c[0] + 2n * c[1], c[0] + c[1]]; q = c; P.redraw(); say(); }, get z() { return goal; } };
  }

  const KEY = 'gs-qtown', STEPS = ['in', 'hole', 's', 'g'].concat(R.map((_, i) => i), ['sum', 'fill']);
  const OKS = ['押对了。', '押对了，这回没蒙。', '押对了。', '押对了，有点东西。'], NOL = ['押错了，你信得太快。', '押错了。手里攥着反例还敢押它站得住。', '押错了，名气大不等于命硬。'], NOD = ['押错了，冤枉它了。', '押错了。你是不是见谁都想推一把。', '押错了，它没招谁。'];

  GS.page('rational', { title: '有理数镇', cls: 'qtown',
    show(v) {
      let mem = LS.get(KEY, null); if (!mem || typeof mem !== 'object' || !mem.ans || typeof mem.ans !== 'object') mem = { i: 0, ans: {} };
      let i = Math.max(0, Math.min(STEPS.length - 1, mem.i | 0)), filled = false; const ans = mem.ans; // ans[id] = 1 bet lit, 0 bet dead
      v.innerHTML = '<div class="q-t"></div><div class="q-body"></div><div class="q-foot"><button type="button" class="btn q-prev">上一步</button><div class="q-main"></div></div>';
      const body = $('.q-body', v), main = $('.q-main', v), prev = $('.q-prev', v);
      const town = Town($('.q-t', v), k => { if (ans[R[k].id] != null || STEPS[i] === 'sum' || STEPS[i] === 'fill') go(4 + k); });
      const save = () => LS.set(KEY, { i: STEPS[i] === 'fill' && filled ? 0 : i, ans });
      const known = k => ans[R[k].id] != null || STEPS[i] === 'sum' || (STEPS[i] === 'fill' && !filled);
      const lights = dying => { const r = STEPS[i]; town.paint(k => (dying === k ? 'on q-dying' : known(k) && !R[k].live && !filled ? 'down' : 'on') + (known(k) ? ' known' : ''), typeof r === 'number' ? r : null); town.fill(filled); };
      const hits = () => R.filter(r => ans[r.id] != null && !!ans[r.id] === !!r.live).length, asked = () => R.filter(r => ans[r.id] != null).length;
      const button = (label, run, cls) => { const b = el('button', 'btn ' + (cls || 'on'), label); b.type = 'button'; b.addEventListener('click', run); main.appendChild(b); return b; };
      const next = () => go(i + 1);
      function go(k) { i = Math.max(0, Math.min(STEPS.length - 1, k)); filled = false; save(); paint(); window.scrollTo(0, 0); }
      prev.addEventListener('click', () => go(i - 1));

      function paint() {
        const k = STEPS[i]; body.innerHTML = ''; main.innerHTML = ''; prev.hidden = !i; v.dataset.step = k; body.dataset.line = typeof k === 'number' ? GS.lineOf(R[k].id) : 7; lights();
        (typeof k === 'number' ? lamp : SCR[k])(k); math(body);
      }
      const SCR = {
        in() {
          body.innerHTML = `<h1>有理数镇</h1><p class="nhook">这个镇只认分数。数轴上缺了一个点，没人报修。</p>
            <p>规矩就一条：书里凡是写着“数”的地方，在这儿一律读成“有理数”。$\\eps$、$\\delta$ 是有理数，极限值、导数、$\\xi$、定积分也得是有理数，区间 $[0,2]$ 指 $0$ 到 $2$ 之间的全部有理数。加减乘除和比大小照旧，定义一个字不改。</p>
            <p>${R.length} 条定理搬进来住，上面一个圆圈一条。你押，哪几条还站得住。</p>`;
          const all = asked() >= R.length; button(all ? '再来一遍' : '进镇', () => { if (all) R.forEach(r => { delete ans[r.id]; }); next(); });
        },
        hole() {
          body.innerHTML = `<h2>最小的上界，你报一个试试</h2><p>把平方小于 $2$ 的有理数拢成一堆。$2$ 压得住它们，所以这堆数有上界。那最小的上界是几？你报，我还。</p>
            <div class="q-bids">${['2', '3/2', '17/12', '99/70', '7/5'].map(t => `<button type="button" data-bid="${t}">${t}</button>`).join('')}</div><ol class="q-duel"></ol><div class="q-proof" hidden></div>`;
          const duel = $('.q-duel', body), pr = $('.q-proof', body); let last = null, n = 0;
          const bid = q => {
            const w = step(q), up = s01(q), dd = x => `<b>${f(x)}</b><small>${x[1] === 1n ? '' : dec(x, 12)}</small>`; n++; last = w;
            const li = el('li', '', `<p>你报 ${dd(q)}</p><p>${up ? '我还' : '它自己就在那堆里。'} ${dd(w)}<span>${up ? '更小，平方照样大于 2，还是压得住。' : '比它大，平方还是小于 2，也在堆里。你报的连上界都不是。'}</span></p>`);
            duel.prepend(li); while (duel.children.length > 4) duel.lastChild.remove();
            if (up && !$('.again', body)) { const b = el('button', 'again', '拿你还的这个再报'); b.type = 'button'; b.addEventListener('click', () => bid(last)); $('.q-bids', body).appendChild(b); }
            if (pr.hidden) { pr.hidden = false; pr.innerHTML = `<p>我只有一个公式：$q'=\\dfrac{2q+2}{q+2}$。验一下账：</p>$$q-q'=\\frac{q^2-2}{q+2},\\qquad q'^2-2=\\frac{2(q^2-2)}{(q+2)^2}.$$<p>所以只要 $q>0$ 且 $q^2>2$，$q'$ 就更小，平方照样大于 $2$，仍然是上界。$q^2<2$ 的 $q$ 反过来被 $q'$ 超过去，当不成上界。$q^2=2$ 的有理数又不存在。三条路堵死，<em>最小的上界没有</em>。</p><p>确界原理说非空、有上界的数集必有最小的上界。在镇上这句话是假的，书里的证明在${ref('prop-s00-q-hole')}这一站。</p>`; math(pr); }
            if (n === 4) pr.insertAdjacentHTML('afterbegin', '<p>你可以一直报，我可以一直还。</p>');
          };
          $('.q-bids', body).addEventListener('click', e => { const b = e.target.closest('[data-bid]'); if (!b) return; const [p, d] = b.dataset.bid.split('/'); bid(fr(BigInt(p), BigInt(d || 1))); });
          button('洞边上住着谁', next);
        },
        s() {
          body.innerHTML = `<h2>洞边上住着一个函数</h2><p>洞的左边它是 $0$，右边它是 $1$，叫它 $s$。放大，看它在哪儿跳。</p><div class="q-fig"></div>
            <div class="q-ctl"><button type="button" class="btn" data-z="-1">缩小</button><button type="button" class="btn on" data-z="1">放大 10 倍</button><button type="button" class="btn" data-near>往洞口走一步</button></div><div class="q-read" aria-live="polite"></div>
            <h3>它在每一点都老实</h3><p>不许写 $\\sqrt2$ 的话，定义是这样：$x>0$ 且 $x^2>2$ 时 $s(x)=1$，其余的 $x$ 都让 $s(x)=0$。任取一个有理数 $q\\ge0$，令</p>$$\\delta=\\frac{|q^2-2|}{q+2}>0.$$<p>从 $q$ 往两边各走 $\\delta$，都跨不过洞（$q<0$ 时取 $\\delta=1$）。图上那段色带就是它。带子里 $s$ 一动不动，差商全是 $0$。于是 $s$ 在 $q$ 处连续，可导，$s'(q)=0$。$q$ 是随便取的，所以<em>处处连续，处处可导，导数恒为 $0$</em>。</p><p>可它从 $0$ 变成了 $1$。跳的那一下，发生在一个没有门牌的地方。</p>`;
          const read = $('.q-read', body), Zm = $('[data-z="-1"]', body), Zp = $('[data-z="1"]', body); let far = 0;
          const M = scope($('.q-fig', body), o => {
            far = Math.max(far, o.z); Zm.disabled = o.min; Zp.disabled = o.max; const n = norm(o.q), a = n < 0n ? -n : n;
            read.innerHTML = `<p><b>${f(o.q)}</b> 处 $s=${s01(o.q)}$，离洞 <b>${sci(off(o.q))}</b>。${a < 10n ** 9n ? `分子平方减分母平方的两倍，得 $${n}$。` : ''}</p><p class="tnote">${o.tapped ? '你点的就是洞，那儿没有数。给你挑了旁边最简单的一个。' : o.px < 7 ? '看着贴上去了？再放大。' : o.z >= 8 ? `已经放大 10${sup(o.z)} 倍。左边还是平的，右边还是平的，那一跳你一次也没逮着。` : '分子分母都是整数，那个差也是整数，而且永远不等于 0，所以哪个分数都够不着洞。图上随便点，点到谁算谁的。'}</p>`; math(read);
          });
          $('.q-ctl', body).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.z) M.zoom(+b.dataset.z); else M.near(); });
          button('它还有个亲戚', next);
        },
        g() {
          body.innerHTML = `<h2>一路上坡，走回原点</h2><p>拿 $s$ 再造一个：$g(x)=x-2s(x)$。$s$ 的导数恒为 $0$，所以 $g'(x)=1$，每一点都在往上走。</p><div class="q-fig"></div><p>可是 $g(0)=0$，$g(1)=1$，$g(2)=0$。</p><p>两个函数手续都齐：在镇上处处连续，处处可导。定理要的条件，它们全都交得出来。交得出结论吗？带它们去见那二十条定理。</p>`;
          draw($('.q-fig', body), 'fall'); button('开始押', next);
        },
        sum() {
          const h = hits(), a = asked(), names = l => l.map(r => ref(r.id)).join('、');
          const say = a < R.length ? (a ? `你押了 ${a} 条，中了 ${h} 条，剩下的直接翻了答案。` : '一条没押，光看热闹。') : h >= 17 ? `你押中 ${h} 条。行，哪些定理在吃确界原理的饭，你心里有数。` : h > 10 ? `你押中 ${h} 条。抛硬币平均能中 ${R.length / 2} 条，多出来的那 ${h - R.length / 2} 条算你的。` : `你押中 ${h} 条。抛硬币平均能中 ${R.length / 2} 条。`;
          body.innerHTML = `<h2>${R.length} 条，倒了 ${dead.length} 条</h2><p>${say}</p>
            <p>回头看看倒掉的那些在要什么：存在一点 $\\xi$，存在一个极限，存在一个积分值。镇上缺的就是数，当然交不出来。有几条没有明说，比如“导数恒为零就是常数”，书里的证明却借了一句拉格朗日，照样一起倒。</p>
            <p>还站着的，要用的数都是别人给好的，或者拿分子分母就能算出来。</p>
            <dl class="q-tally"><dt>真的倒了<b>${dead.length}</b></dt><dd>${names(dead)}</dd><dt>一直站着<b>${lit.length}</b></dt><dd>${names(lit)}。书里的证明从头到尾没碰过确界原理。</dd><dt>被冤枉的<b>${wronged.length}</b></dt><dd>${names(wronged)}。抽掉确界原理它们会跟着倒，因为书里的证明绕到了它；放到镇上，结论照样成立。</dd></dl>`;
          button('把洞补上', next);
        },
        fill() {
          if (!filled) {
            body.innerHTML = `<h2>只差一句话</h2><p>要让它们重新站起来，给镇上加一条规矩就够：</p><p class="q-ax">非空、有上界的数集，必有最小的上界。</p><p>加上它，不光 $\\sqrt2$，每一个洞都会住进一个数，有理数镇就成了实数轴。</p>`;
            button('补上', () => { filled = true; save(); paint(); });
          } else {
            body.innerHTML = `<h2>全站起来了，$s$ 露馅了</h2><div class="q-fig"></div>
              <p>$\\sqrt2$ 有人住了。$s$ 从左边过来是 $0$，从右边过来是 $1$，你给 $s(\\sqrt2)$ 定什么值都接不上。它在这一点不连续，更谈不上可导，$g$ 跟着一起完蛋。靠它俩推倒的那 ${byS.length} 条，定理的条件它们现在一条也交不齐。</p>
              <p>$1,\\ 1.4,\\ 1.41,\\dots$ 有了落脚的地方，$z^2=2$ 也有了根。</p>
              <p>补洞的那句话就是${ref(AX)}。书里一共有 ${down(AX).size - 1} 站直接或间接踩着它。你以后写“存在 $\\xi$”，记得谢谢它。</p>
              <div class="qact"><a class="btn" href="#${AX}">去读确界原理</a><button class="btn" type="button" data-shut>看抽掉它倒多少站</button></div>
              <p class="tnote">${byS.length} 条里“闭区间上的连续函数可积”有点特别：$s$ 在实数上虽然不连续，照样可积，积分就是 $2-\\sqrt2$，只是现在这个数存在了。</p>`;
            const P = window.Plot.make($('.q-fig', body), { x: [-.22, 2.3], y: [-.42, 1.42], height: 176, grid: false, xstep: 1, ystep: 1, xlabel: '', ylabel: '' });
            P.draw = g => { const c = g.c; g.line(RT, 0, RT, 1, { color: c.red, dash: true, width: 1.8 }); g.fn(() => 0, { from: 0, to: RT, width: 3 }); g.fn(() => 1, { from: RT, to: 2, width: 3 }); g.dot(RT, 0, { hollow: true, color: c.accent }); g.dot(RT, 1, { hollow: true, color: c.accent }); g.dot(RT, g.y0 + .16, { color: c.red, r: 6 }); g.text(RT, g.y0 + .16, '√2，现在是个数', { dx: -12, align: 'right', color: c.red }); g.text(RT, .5, '断在这里', { dx: -10, align: 'right', color: c.red }); };
            $('[data-shut]', body).addEventListener('click', () => GS.go('cut', { cut: AX, pulled: 1 }));
            button('回到镇口', () => go(0), '');
          }
        }
      };
      function lamp(k) {
        const r = R[k], n = G.nodes[r.id], a = ans[r.id], shown = a != null;
        body.innerHTML = `<div class="q-no"><span>第 ${k + 1} 条，共 ${R.length} 条</span>${asked() ? `<span>押中 ${hits()}/${asked()}</span>` : ''}</div>
          <div class="q-name">${rd(GS.lineOf(r.id))}<span class="kind" style="--kc:var(--${n.k})">${KIND[n.k]} ${esc(n.no || '')}</span><h2>${esc(n.t.replace(/（引用）$/, ''))}</h2></div><p class="q-st">${r.st}</p>${r.ask ? `<p class="tnote">${r.ask}。</p>` : ''}
          ${shown ? '' : `<div class="q-cards"><p>手里的牌，在镇上都处处可导：</p><p>$s(0)=0$，$s(2)=1$，$s'$ 恒为 $0$</p><p>$g(0)=0$，$g(1)=1$，$g(2)=0$，$g'$ 恒为 $1$</p></div><button type="button" class="tbtn q-skip">不押了，直接看结局</button>`}`;
        if (!shown) {
          const bet = b => { ans[r.id] = b; save(); const dying = !r.live; paint(); if (dying && !calmDown()) { lights(k); setTimeout(() => { if (v.isConnected && STEPS[i] === k) lights(); }, 760); } };
          button('还站得住', () => bet(1), ''); button('倒了', () => bet(0), '');
          $('.q-skip', body).addEventListener('click', () => go(STEPS.indexOf('sum'))); return;
        }
        const ok = !!a === !!r.live, box = el('div', 'q-out ' + (r.live ? 'live' : 'gone'), `<p class="q-v"><b>${r.live ? '还站着' : '倒了'}</b><span class="${ok ? 'ok' : 'bad'}">${ok ? OKS[k % OKS.length] : (a ? NOL : NOD)[k % 3]}</span></p>${r.fig ? '<div class="q-fig"></div>' : ''}<p>${typeof r.why === 'function' ? r.why() : r.why}</p><p><a class="btn" href="#${r.id}">去读这一站</a></p>`);
        body.appendChild(box); if (r.fig) draw($('.q-fig', box), r.fig);
        button(k + 1 < R.length ? '下一条' : '全押完了，清点', next);
      }
      paint();
    }
  });
});

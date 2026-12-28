/* 主图：5.1 定积分的概念、可积性与性质。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, PI = Math.PI, S = Math.sin, C = Math.cos, { abs, min, max, sqrt, exp, log, round, floor, pow } = Math;
  const mix = (a, b, t) => a + (b - a) * t, cl = (x, a, b) => max(a, min(b, x));
  // 梯形法数值积分；二分求根
  const quad = (f, a, b, n) => { n = n || 400; const h = (b - a) / n; let s = (f(a) + f(b)) / 2; for (let i = 1; i < n; i++) s += f(a + i * h); return s * h; };
  const root = (f, a, b) => { const u = f(a) > 0; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if ((f(m) > 0) === u) a = m; else b = m; } return (a + b) / 2; };
  // 分层：lay(H, k) 给出一套画笔，画出来的东西统一乘上可见度 k
  const AR = { axis: 1, yaxis: 1, curve: 1, fn: 2, par: 2, dot: 3, ring: 4, seg: 5, arrow: 5, rect: 5, area: 4, band: 3, strip: 3, line: 4, t: 4 };
  const lay = (H, k) => { const o = { on: k > .01 }; for (const n in AR) o[n] = (...p) => { if (k <= .01) return; const q = Object.assign({}, p[AR[n]]); q.a = (q.a == null ? 1 : q.a) * k; p[AR[n]] = q; H[n](...p); }; return o; };
  // 一行里正体、斜体混排：ps 是 [字, 是否正体] 的列表，例如 [['sin', 1], ['^n x']]
  const tt = (K, g, x, y, ps, q) => {
    q = q || {}; const z = q.size || 17, c = g.ctx, W = ps.map(p => { let w = 0, k = 1, br = 0; c.save(); for (const h of p[0]) { if (h === '^' || h === '_') { k = .72; br = 0; continue; } if (h === '{') { br = 1; continue; } if (h === '}') { br = 0; k = 1; continue; } const it = !p[1] && /[A-Za-zα-ωΑ-Ω]/.test(h); c.font = (it ? 'italic ' : '') + z * k * 1.04 + 'px ' + (it ? 'KaTeX_Math' : 'KaTeX_Main') + ',serif'; w += c.measureText(h).width; if (!br) k = 1; } c.restore(); return w + 3; }), T = W.reduce((a, b) => a + b, 0);
    let d = (q.dx || 0) - (q.al === 'r' ? T : q.al === 'c' ? T / 2 : 0); ps.forEach((p, i) => { K.t(g, x, y, p[0], Object.assign({}, q, { al: 'l', dx: d, up: !!p[1], size: z })); d += W[i]; });
  };
  // 分割与小格：每格的最大值 M、最小值 m 和取到它们的点 p、q（取样数值求）
  const even = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
  const jag = n => Array.from({ length: n + 1 }, (_, i) => 4 * (i / n + (i && i < n ? .24 / n * S(2.3 * i + .8) : 0)));
  const cells = (f, P) => P.slice(1).map((b, i) => { const a = P[i]; let M = -1e9, m = 1e9, p = a, q = a; for (let j = 0; j <= 40; j++) { const x = a + (b - a) * j / 40, y = f(x); if (y > M) { M = y; p = x; } if (y < m) { m = y; q = x; } } return { a, b, M, m, p, q, w: b - a }; });
  const gap = f => P => cells(f, P).reduce((s, c) => s + (c.M - c.m) * c.w, 0);
  // 本节通用的曲线，[a, b] = [0, 4]
  const W = x => 1.3 + .95 * S(1.4 * x - .2) + .12 * x, IW = quad(W, 0, 4), VIEW = { x: [-.42, 4.42], y: [-.62, 3.2] };
  const ab = (g, H, more) => H.axis(g, { marks: [[0, 'a'], [4, 'b']].concat(more || []) });
  const n2 = x => x.toFixed(2);

  /* 定积分的定义 */
  const xi = c => c.a + c.w * (.5 + .36 * S(7.1 * c.a + 1.3)), riem = n => cells(W, jag(n)).reduce((s, c) => s + W(xi(c)) * c.w, 0);
  F['def-riemann'] = {
    view: VIEW, base: { n: 6, name: 0 },
    scenes: {
      cut: { from: { n: 2 }, p: { n: 6, name: 1 }, ms: 1300, knob: { p: 'n', min: 1, max: 50, step: 1, label: x => '切成 ' + x + ' 份' }, say: '切细一点，看长条怎么贴住面积', read: v => `$n=${round(v.n)}$，和 $${n2(riem(round(v.n)))}$，面积 $${n2(IW)}$` }
    },
    at: { stmt: 'cut' },
    draw(g, v, H) {
      const n = round(v.n), L = cells(W, jag(n)), k = min(n - 1, round(n * .3)), big = n > 8 || n < 4 ? 0 : v.name;
      ab(g, H);
      L.forEach((c, i) => H.rect(g, c.a, 0, c.b, W(xi(c)), { fill: big && i === k ? .5 : .24, w: n > 30 ? .6 : 1.2 }));
      H.fn(g, W, { from: 0, to: 4, w: 3.2 });
      if (big) { const c = L[k], x = xi(c), y = W(x); H.seg(g, x, y, x, 0, { dash: true, c: 'ink' }); H.dot(g, x, y, { r: 5.5 }); H.t(g, x, y, 'f(ξ_i)', { dy: -20, al: 'c' }); H.t(g, c.a, 0, 'x_{i−1}', { dy: 17, al: 'r', dx: 9, c: 'ink2', size: 16 }); H.t(g, c.b, 0, 'x_i', { dy: 17, al: 'c', c: 'ink2', size: 16 }); H.t(g, x, 0, 'ξ_i', { dy: 17, al: 'c', size: 16 }); }
      else if (n <= 30) L.forEach(c => H.dot(g, xi(c), W(xi(c)), { r: 3 }));
    }
  };

  /* 狄利克雷函数 */
  F['prop-s51-dirichlet'] = {
    view: { x: [-.42, 4.42], y: [-.42, 1.55] }, base: { n: 7, up: 0, lo: 0, zoom: 0, line: 0, bars: 1 },
    scenes: {
      both: { from: { up: 0 }, p: { up: 1, lo: 1 }, ms: 1500, say: '同一种切法，黄的和是 b−a，紫的和是 0' },
      s0: { p: { zoom: 1, bars: 0 }, say: '任取一格，里面有理点、无理点都有' },
      s2: { p: { bars: 0, line: 1 }, ms: 900, say: '离两头都不到一半，没有这样的 $I$' }
    },
    at: { stmt: 'both', 'step-0': 's0', 'step-1': 'both', 'step-2': 's2' },
    draw(g, v, H) {
      const A = lay(H, 1 - v.line), B = lay(H, v.line), L = cells(x => 1, jag(v.n));
      ab(g, A); A.fn(g, () => 1, { from: 0, to: 4, dash: [3, 5], w: 3.4 }); A.fn(g, () => 0, { from: 0, to: 4, dash: [3, 5], w: 3.4 });
      L.forEach((c, i) => { const x = xi(c); A.rect(g, c.a, 0, c.b, v.up, { a: v.bars * v.up, fill: .28 }); A.dot(g, x, 1, { c: 'main', r: 4.5, a: v.bars * v.up }); A.dot(g, c.a + c.b - x, 0, { c: 'sec', r: 4.5, a: v.bars * v.lo }); });
      A.t(g, 2, 1, '全取有理点', { c: 'main', al: 'c', dy: -20, a: v.bars * v.up }); A.t(g, 2, 0, '全取无理点', { c: 'sec', al: 'c', dy: 20, a: v.bars * v.lo });
      const c = L[3]; if (v.zoom > .01) { A.rect(g, c.a, -.08, c.b, 1.08, { c: 'ink', fill: .1, a: v.zoom }); A.dot(g, mix(c.a, c.b, .3), 1, { c: 'main', r: 6.5, a: v.zoom }); A.dot(g, mix(c.a, c.b, .7), 0, { c: 'sec', r: 6.5, a: v.zoom }); A.t(g, c.b, 1, 'D(ξ_i) = 1', { c: 'main', dx: 10, dy: -18, a: v.zoom }); A.t(g, c.b, 0, 'D(η_i) = 0', { c: 'sec', dx: 10, dy: -18, a: v.zoom }); }
      // 数轴上的两个和
      if (B.on) { const y = .55; B.seg(g, g.x0, y, g.x1, y, { w: 1.3 }); B.rect(g, -.42, y - .16, 2, y + .16, { c: 'sec', line: false, fill: .3 }); B.rect(g, 2, y - .16, 4.42, y + .16, { c: 'main', line: false, fill: .3 }); B.dot(g, .3, y, { c: 'sec', r: 6 }); B.dot(g, 3.7, y, { c: 'main', r: 6 }); B.t(g, .3, y, '0', { al: 'c', dy: 26, c: 'sec' }); B.t(g, 3.7, y, 'b−a', { al: 'c', dy: 26, c: 'main' }); B.seg(g, 2, y - .22, 2, y + .22, { c: 'ink', w: 2 }); B.t(g, 1.05, y, '离 0 不到一半', { al: 'c', dy: -30, c: 'sec', size: 16 }); B.t(g, 2.98, y, '离 b−a 不到一半', { al: 'c', dy: -30, c: 'main', size: 16 }); }
    }
  };

  /* 特殊分割列 */
  const right = n => cells(W, even(0, 4, n)).reduce((s, c) => s + W(c.b) * c.w, 0);
  F['lem-s51-seq'] = {
    view: VIEW, base: { n: 8, m: 1, d: 0, h: 0 },
    scenes: {
      eq: { from: { n: 3 }, p: { n: 8 }, ms: 1200, knob: { p: 'n', min: 1, max: 50, step: 1, label: x => x + ' 等分' }, say: '只切等分、只取右端点，也会贴住', read: v => `${round(v.n)} 等分：和 $${n2(right(round(v.n)))}$，面积 $${n2(IW)}$` },
      s0: { from: { n: 6 }, p: { n: 32 }, ms: 1800, say: '每一格都窄过 $\\delta$，和就进了 $\\varepsilon$ 里' },
      noInt: { p: { m: 0, d: 1, n: 8 }, say: '右端点全是有理点，每次的和都是 1' },
      noFine: { from: { n: 3 }, p: { m: 0, h: 1, n: 24 }, ms: 1800, say: '左半边从来不切，红的那块永远漏掉' }
    },
    at: { stmt: 'eq', 'step-0': 's0' },
    conds: [{ scene: 'noInt', breaks: 'step-0', why: '积分 $I$ 根本不存在，定义给不出那个 $\\delta$，第一句就落空。' }, { scene: 'noFine', breaks: 'step-0', why: '左边那格一直长 $\\frac12$，$\\lambda(T_n)$ 小不过 $\\delta$，定义的保证用不上。' }],
    draw(g, v, H) {
      const n = round(v.n), A = lay(H, v.m), D = lay(H, v.d), h = lay(H, v.h);
      if (A.on) { ab(g, A); cells(W, even(0, 4, n)).forEach(c => { A.rect(g, c.a, 0, c.b, W(c.b), { fill: .26, w: n > 30 ? .6 : 1.2 }); if (n < 20) A.dot(g, c.b, W(c.b), { r: 3.5 }); }); A.fn(g, W, { from: 0, to: 4, w: 3.2 }); }
      if (D.on) { const k = 2; D.axis(g, { marks: [[0, '0'], [4, '1']] }); even(0, 4, n).slice(1).forEach(b => { D.rect(g, b - 4 / n, 0, b, k, { fill: .22 }); D.dot(g, b, k, { c: 'main', r: 4.5 }); }); D.fn(g, () => k, { from: 0, to: 4, dash: [3, 5], w: 3.4 }); D.fn(g, () => 0, { from: 0, to: 4, dash: [3, 5], w: 3.4 }); D.t(g, 2, k, '和是 1，积分却不存在', { al: 'c', dy: -20, c: 'bad' }); }
      if (h.on) { const f = x => x * .7; h.axis(g, { marks: [[0, '0'], [2, '1/2'], [4, '1']] }); h.area(g, f, 0, 2, { c: 'bad', fill: .5 }); even(2, 4, n).slice(1).forEach(b => h.rect(g, b - 2 / n, 0, b, f(b - 2 / n), { fill: .26, w: .8 })); h.fn(g, f, { from: 0, to: 4, w: 3.2 }); h.seg(g, 0, 0, 2, 0, { c: 'bad', w: 4 }); h.dot(g, 0, 0, { c: 'bad', r: 5.5 }); h.t(g, 1.2, f(1.2), '漏掉 1/8', { c: 'bad', al: 'r', dx: -8, dy: -18 }); h.t(g, 3, f(3), '和 → 3/8', { c: 'main', al: 'r', dx: -14, dy: -16 }); }
    }
  };

  /* 可积必有界 */
  const XC = 2.35, spike = x => .75 + .34 / sqrt(abs(x - XC) + 1e-9), BP = even(0, 4, 7), BK = 4;
  F['thm-integrable-bounded'] = {
    view: VIEW, base: { u: .2, cell: 0, all: 1, A: 0, num: 0, dim: 0 },
    scenes: {
      drag: { from: { u: .26 }, p: { u: .1, cell: 1, num: 1 }, ms: 1500, drag: true, say: '把点往尖上拖，这一格的长条顶穿天', read: v => `这一格的面积 $${H0(v)}$，还能更大` },
      s0: { p: { u: .2, all: 1 }, say: '先切好，格子不动了' },
      s1: { p: { all: .3, cell: 1 }, say: '冲上天的地方总落在某一格里' },
      s2: { from: { u: .2 }, p: { u: .02, cell: 1, A: 1 }, ms: 1700, say: '别的格子定死，只把这格的点往尖上挪' },
      s3: { from: { u: .2 }, p: { u: .0001, cell: 1, A: 1, num: 1 }, ms: 1700, say: '光这一条就比 $|A|+|I|+1$ 还大' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    grab: { p: 'u', at: v => [XC + v.u, min(spike(XC + v.u), 2.9)], range: [.0002, .28], set: x => x - XC, wide: true },
    draw(g, v, H) {
      const f = x => spike(x), y = f(XC + v.u);
      ab(g, H); cells(x => 1, BP).forEach((c, i) => { if (i === BK) return; H.rect(g, c.a, 0, c.b, f(c.b), { c: 'sec', a: v.all, fill: v.A ? .3 : .16 }); });
      const a = BP[BK], b = BP[BK + 1]; H.rect(g, a, 0, b, min(y, 3.6), { fill: .34, a: max(v.cell, v.all * .6) });
      H.fn(g, f, { from: 0, to: XC - .003, w: 3.2 }); H.fn(g, f, { from: XC + .003, to: 4, w: 3.2 });
      H.dot(g, XC + v.u, min(y, 2.9), { c: 'main', r: 7, a: v.cell }); H.t(g, XC + v.u, 0, 'ξ_k', { c: 'main', dy: 17, al: 'c', a: v.cell });
      H.t(g, 1.05, .95, 'A', { c: 'sec', al: 'c', dy: 14, size: 20, a: v.A }); H.t(g, b, 2.6, 'f(ξ_k) = ' + H.num(y), { c: 'main', dx: 10, a: v.num });
    }
  };
  const H0 = v => (spike(XC + v.u) * 4 / 7).toFixed(1);

  /* 达布上和与下和 */
  F['def-darboux'] = {
    view: VIEW, base: { n: 5 },
    scenes: { cut: { from: { n: 2 }, p: { n: 5 }, ms: 1200, knob: { p: 'n', min: 1, max: 40, step: 1, label: x => '切成 ' + x + ' 份' }, say: '紫的盖在上面，绿的垫在下面', read: v => { const L = cells(W, jag(round(v.n))), s = L.reduce((q, c) => q + c.m * c.w, 0), T = L.reduce((q, c) => q + c.M * c.w, 0); return `上和 $${n2(T)}$，下和 $${n2(s)}$，面积 $${n2(IW)}$`; } } },
    at: { stmt: 'cut' },
    draw(g, v, H) {
      const n = round(v.n), L = cells(W, jag(n)); let k = 1; L.forEach((c, i) => { if (i && i < n - 1 && c.p < c.q && c.M - c.m > L[k].M - L[k].m) k = i; }); ab(g, H);
      L.forEach((c, i) => { H.rect(g, c.a, 0, c.b, c.m, { c: 'third', fill: .3, w: n > 24 ? .5 : 1 }); H.rect(g, c.a, c.m, c.b, c.M, { c: 'sec', fill: .2, w: n > 24 ? .5 : 1 }); });
      H.fn(g, W, { from: 0, to: 4, w: 3.2 });
      if (n >= 4 && n <= 8) { const c = L[k]; H.seg(g, c.a, c.M, c.b, c.M, { c: 'sec', w: 3 }); H.seg(g, c.a, c.m, c.b, c.m, { c: 'third', w: 3 }); const e = c.b + g.px * 11; H.arrow(g, e, c.m, e, c.M, { c: 'main', w: 2.6 }); H.t(g, c.b, c.M, 'M_i', { c: 'sec', dy: -15, al: 'r' }); H.t(g, c.a, c.m, 'm_i', { c: 'third', dy: 16, dx: 10 }); H.t(g, e, (c.M + c.m) / 2, 'ω_i', { c: 'main', dx: 8 }); H.t(g, c.a, 0, 'x_{i−1}', { dy: 17, al: 'c', c: 'ink2', size: 16 }); H.t(g, c.b, 0, 'x_i', { dy: 17, al: 'c', c: 'ink2', size: 16 }); }
    }
  };

  /* 加细 */
  const T0 = [0, 1.1, 2.1, 3.05, 4], T2 = [0, .65, 1.7, 2.6, 3.4, 4];
  const upS = P => cells(W, P).reduce((s, c) => s + c.M * c.w, 0), loS = P => cells(W, P).reduce((s, c) => s + c.m * c.w, 0);
  F['lem-s51-refine'] = {
    view: VIEW, base: { y: 2.55, one: 1, more: 0, two: 0, line: 0 },
    scenes: {
      one: { from: { y: 2.12 }, p: { y: 2.6 }, ms: 1300, drag: true, say: '左右拖这一刀，盖子只降，地板只升' },
      s0: { from: { y: 2.12 }, p: { y: 2.6 }, ms: 1300, say: '只有被切的这格变了，黄的就是降下来的' },
      s1: { from: { more: 0 }, p: { one: 0, more: 1 }, ms: 1200, say: '再切几刀，每一刀都只降不升' },
      s2: { p: { one: 0, two: 1 }, say: '这种切法的地板，高不过那种切法的盖子' },
      s3: { from: { line: 0 }, p: { one: 0, line: 1 }, say: '全体下和在左，全体上和在右，互不越界' }
    },
    at: { stmt: 'one', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    grab: { p: 'y', at: v => [v.y, W(v.y)], range: [2.14, 3.01], wide: true },
    draw(g, v, H) {
      const A = lay(H, 1 - v.line), B = lay(H, v.line), O = lay(H, v.one * (1 - v.line)), Q = lay(H, v.more * (1 - v.line)), R = lay(H, v.two * (1 - v.line));
      if (A.on) {
        ab(g, A); const L = cells(W, T0);
        if (O.on || Q.on) L.forEach(c => { const k = lay(H, (v.one + v.more) * (1 - v.line)); k.rect(g, c.a, c.m, c.b, c.M, { c: 'sec', fill: .16 }); k.rect(g, c.a, 0, c.b, c.m, { c: 'third', fill: .24 }); });
        if (O.on) { const c = L[2]; cells(W, [c.a, v.y, c.b]).forEach(d => { O.rect(g, d.a, d.M, d.b, c.M, { fill: .75, w: 1 }); O.rect(g, d.a, c.m, d.b, d.m, { c: 'third', fill: .75, w: 1 }); }); O.seg(g, v.y, 0, v.y, c.M, { c: 'ink', w: 2 }); O.t(g, v.y, 0, 'y', { al: 'c', dy: 17 }); O.t(g, c.a, 0, 'x_{k−1}', { al: 'c', dy: 17, c: 'ink2', size: 16 }); O.t(g, c.b, 0, 'x_k', { al: 'c', dy: 17, c: 'ink2', size: 16 }); O.t(g, c.b, c.M, 'M_k', { c: 'sec', dx: 6 }); }
        if (Q.on) { const P = [...T0]; L.forEach(c => { P.push(mix(c.a, c.b, .38), mix(c.a, c.b, .7)); }); P.sort((p, q) => p - q); cells(W, P).forEach(d => { const c = L.find(z => d.a >= z.a - 1e-9 && d.b <= z.b + 1e-9); Q.rect(g, d.a, d.M, d.b, c.M, { fill: .6, w: .8 }); Q.rect(g, d.a, c.m, d.b, d.m, { c: 'third', fill: .6, w: .8 }); }); }
        if (R.on) { L.forEach(c => R.rect(g, c.a, 0, c.b, c.m, { c: 'third', fill: .34 })); cells(W, T2).forEach(c => { R.seg(g, c.a, c.M, c.b, c.M, { c: 'sec', w: 3.4 }); R.seg(g, c.a, 0, c.a, c.M, { c: 'sec', w: 1, dash: true }); }); R.t(g, .15, 2.75, 'S(T_2)', { c: 'sec' }); R.t(g, 2.55, .45, 's(T_1)', { c: 'third', al: 'c' }); }
        A.fn(g, W, { from: 0, to: 4, w: 3.2 }); if (O.on) O.dot(g, v.y, W(v.y), { r: 7 });
      }
      if (B.on) { const lo = loS([0, 4]), hi = upS([0, 4]), X = q => mix(0, 4, (q - lo) / (hi - lo)), y = 1.45; B.seg(g, g.x0, y, g.x1, y, { w: 1.3 }); for (let n = 1; n < 40; n++) [even, (a, b, n) => jag(n)].forEach((P, k) => { const T = P(0, 4, n); B.seg(g, X(loS(T)), y, X(loS(T)), y + .34, { c: 'third', w: 2.2 }); B.seg(g, X(upS(T)), y, X(upS(T)), y + .34, { c: 'sec', w: 2.2 }); }); B.dot(g, X(IW), y, { c: 'main', r: 7 }); B.t(g, X(IW), y, '下积分 ≤ 上积分', { c: 'main', al: 'c', dy: 24 }); B.t(g, 0, y, '下和', { c: 'third', dy: -46 }); B.t(g, 4, y, '上和', { c: 'sec', dy: -46, al: 'r' }); }
    }
  };

  /* 可积准则：上和与下和之间那层缝 */
  const T3 = [1.05, 2.45], fine = even(0, 4, 26);
  F['thm-darboux-criterion'] = {
    view: VIEW, base: { n: 7, m: 1, pick: 0, line: 0, two: 0, J: 0, sg: 0 },
    scenes: {
      gap: { from: { n: 2 }, p: { n: 9 }, ms: 1500, knob: { p: 'n', min: 1, max: 50, step: 1, label: x => '切成 ' + x + ' 份' }, say: '黄的是上下和之间的缝，看它能压多扁', read: v => `$n=${round(v.n)}$，缝的总面积 $${n2(gap(W)(jag(round(v.n))))}$` },
      s0: { p: { n: 8, pick: 1 }, say: '每格挑最高的点、最低的点，两个和都挨着 $I$' },
      s1: { from: { n: 8 }, p: { n: 22 }, ms: 1300, say: '细切法都行，那就随便拿一个等分的' },
      s2: { p: { m: 0, two: 1 }, say: '只有跨着 $T_0$ 分点的几格要多算一点' },
      s3: { from: { n: 3, line: 1, m: 0 }, p: { n: 12, m: 0, line: 1, sg: 1 }, ms: 2000, say: '$I$ 和 $\\sigma$ 关在同一个笼子里，笼子在收' },
      s4: { from: { n: 6, line: 1, m: 0 }, p: { n: 200, m: 0, line: 1, J: 1 }, ms: 2400, say: '笼子缩成一点，里面只装得下一个数' }
    },
    at: { stmt: 'gap', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    draw(g, v, H) {
      const n = round(v.n), A = lay(H, v.m), B = lay(H, v.line), D = lay(H, v.two);
      if (A.on) { ab(g, A); const L = cells(W, n > 20 && !v.pick ? even(0, 4, n) : jag(n)); L.forEach(c => { A.rect(g, c.a, 0, c.b, c.m, { c: 'sec', fill: .1, w: .6 }); A.rect(g, c.a, c.m, c.b, c.M, { fill: .55, w: n > 30 ? .5 : 1 }); }); A.fn(g, W, { from: 0, to: 4, w: 3 }); L.forEach(c => { A.dot(g, c.p, c.M, { c: 'sec', r: 5, a: v.pick }); A.dot(g, c.q, c.m, { c: 'third', r: 5, a: v.pick }); }); A.t(g, 1.3, W(1.3), 'ξ', { c: 'sec', a: v.pick, al: 'c', dy: -20 }); A.t(g, 3.5, W(3.5), 'ξ′', { c: 'third', a: v.pick, al: 'c', dy: 20 }); }
      if (D.on) { ab(g, D); cells(W, fine).forEach(c => { const hit = T3.some(t => t > c.a && t < c.b); D.rect(g, c.a, c.m, c.b, c.M, { c: hit ? 'main' : 'sec', fill: hit ? .8 : .4, w: 1 }); if (hit) D.rect(g, c.a, 0, c.b, c.m, { fill: .16, line: false }); }); D.fn(g, W, { from: 0, to: 4, w: 2.4 }); T3.forEach(t => { D.seg(g, t, 0, t, 2.85, { c: 'main', dash: true, w: 2 }); }); D.t(g, T3[0], 2.95, 'T_0 的分点', { c: 'main', dx: -2, al: 'c' }); D.t(g, T3[1], 2.95, 'T_0 的分点', { c: 'main', dx: 8, al: 'c' }); }
      if (B.on) {
        const P = jag(n), s = loS(P), T = upS(P), lo = loS(jag(3)) - .3, hi = upS(jag(3)) + .3, X = q => mix(.1, 3.9, (q - lo) / (hi - lo)), y = 1.35;
        B.seg(g, g.x0, y, g.x1, y, { w: 1.3 }); B.rect(g, X(s), y - .3, X(T), y + .3, { c: 'ink', fill: .1, line: false });[[s, 'third', 1], [T, 'sec', -1]].forEach(p => { B.seg(g, X(p[0]), y - .4, X(p[0]), y + .4, { c: p[1], w: 4 }); });
        B.t(g, X(s), y, 's(T)', { c: 'third', al: 'r', dx: -9, dy: -30 }); B.t(g, X(T), y, 'S(T)', { c: 'sec', dx: 9, dy: -30 });
        const sg = mix(s, T, .5 + .34 * S(n * 1.7)); B.dot(g, X(sg), y, { r: 5.5, a: v.sg }); B.t(g, X(sg), y, 'σ', { al: 'c', dy: -30, a: v.sg }); B.dot(g, X(IW), y, { c: 'main', r: 7 }); B.t(g, X(IW), y, v.J > .5 ? 'J = I' : 'I', { c: 'main', al: 'c', dy: 32, size: 20 });
      }
    }
  };

  /* 连续函数可积 */
  const DL = .36, CAP = .62, root1 = x => 2 / sqrt(max(x, 1e-6));
  F['thm-cont-integrable'] = {
    view: VIEW, base: { n: 12, m: 1, cells: 1, drop: 0, mm: 0, win: 0, wx: .2, ex: 0, up: 0, cap: 0 },
    scenes: {
      thin: { from: { n: 3 }, p: { n: 14 }, ms: 1700, knob: { p: 'n', min: 1, max: 50, step: 1, label: x => '切成 ' + x + ' 份' }, say: '线是连着的，切细了每一格的缝都变矮', read: v => `$n=${round(v.n)}$，最高的一格缝只有 $${n2(max(...cells(W, even(0, 4, round(v.n))).map(c => c.M - c.m)))}$` },
      s0: { p: { cells: 0, mm: 1 }, say: '先确认它上下都有界，上和下和才写得出' },
      s1: { from: { wx: .2, win: 1 }, p: { cells: 0, win: 1, wx: 3.8 }, ms: 3200, say: '同一个框从头滑到尾，曲线都没有顶出去' },
      s2: { from: { n: 5 }, p: { n: 13, cap: 1 }, ms: 1400, say: '每一格都窄过 $\\delta$，缝就都矮过这个高度' },
      s3: { from: { drop: 0 }, p: { n: 13, drop: 1, cap: 1 }, ms: 1800, say: '缝全落到底上，总共不到薄薄一层 $\\varepsilon/2$' },
      noCont: { from: { up: 0 }, p: { m: 0, ex: 1, up: 1 }, ms: 1900, say: '最左这格想顶多高就多高，和收不住' }
    },
    at: { stmt: 'thin', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'noCont', breaks: 'step-0', why: '$f$ 在 $0$ 旁边冲上天，有界性定理要的“闭区间上连续”没了，上和写不出来。' }],
    draw(g, v, H) {
      const n = round(v.n), A = lay(H, v.m), E = lay(H, v.ex);
      if (A.on) {
        ab(g, A); const L = cells(W, even(0, 4, n)), B = lay(H, v.m * v.cells);
        L.forEach(c => { const y = c.m * (1 - v.drop); B.rect(g, c.a, y, c.b, y + c.M - c.m, { fill: .55, w: n > 30 ? .5 : 1 }); });
        if (v.mm > .01) { const c = cells(W, [0, 4])[0]; A.band(g, c.m, c.M, { c: 'main', a: v.mm, fill: .1 }); A.seg(g, g.x0, c.M, g.x1, c.M, { c: 'main', w: 2, a: v.mm }); A.seg(g, g.x0, c.m, g.x1, c.m, { c: 'main', w: 2, a: v.mm }); A.t(g, 3.6, c.M, '上界', { c: 'main', dy: -15, a: v.mm }); A.t(g, 3.6, c.m, '下界', { c: 'main', dy: 15, a: v.mm }); }
        A.fn(g, W, { from: 0, to: 4, w: 3.2 });
        if (v.win > .01) { const x = v.wx, c = cells(W, [max(0, x - DL / 2), min(4, x + DL / 2)])[0], y = (c.M + c.m) / 2; A.rect(g, x - DL / 2, y - CAP / 2, x + DL / 2, y + CAP / 2, { a: v.win, fill: .2, w: 2.6 }); A.t(g, x, y - CAP / 2, 'δ', { c: 'main', al: 'c', dy: 14, a: v.win }); A.t(g, x, y + CAP / 2, 'ε/(2(b−a))', { c: 'main', dy: -14, al: 'c', a: v.win }); }
        if (v.cap > .01) { if (v.drop > .5) { A.seg(g, 0, CAP, 4, CAP, { c: 'ink', dash: true, w: 1.6, a: v.cap }); A.t(g, 2, CAP, 'ε/(2(b−a))', { al: 'c', dy: -14, a: (v.drop - .5) * 2 }); } else { const x = 4.16; A.seg(g, x, 1.3, x, 1.3 + CAP, { c: 'ink', w: 2.4, a: v.cap * (1 - v.drop) }); A.t(g, x, 1.3 + CAP, 'ε/(2(b−a))', { al: 'r', dx: 12, dy: -14, a: v.cap * (1 - v.drop) }); } }
      }
      if (E.on) { E.axis(g, { marks: [[0, '0'], [4, '1']] }); const P = even(0, 4, 8), x = mix(.45, .055, v.up); P.slice(1).forEach((b, i) => i ? E.rect(g, P[i], 0, b, root1(P[i]) * .5, { c: 'sec', fill: .2 }) : E.rect(g, 0, 0, b, min(root1(x) * .5, 3.6), { c: 'bad', fill: .4 })); E.fn(g, t => root1(t) * .5, { from: .018, to: 4, w: 3.2 }); E.dot(g, 0, 0, { r: 5.5 }); E.t(g, .62, 2.6, '没有上界', { c: 'bad', dx: 6 }); E.t(g, 2.1, root1(2.1) * .5, 'y = 1/√x', { dy: -22, dx: 8 }); }
    }
  };

  /* 有限个间断点 */
  const CJ = 2.2, jmp = x => x < CJ ? .95 + .35 * S(1.6 * x) + .12 * x : 1.95 + .42 * S(1.5 * x - 2.6), KM = [.72, 2.42];
  F['thm-piecewise-integrable'] = {
    view: VIEW, base: { eta: .3, box: 1, good: 0, n: 5, m: 1, mark: 0, ex: 0, up: 0, di: 0 },
    scenes: {
      drag: { from: { eta: .62 }, p: { eta: .3 }, ms: 1500, drag: true, say: '把跳的地方圈窄，黄的那块就没了', read: v => `缝再高也出不了这个框，框宽 $${n2(2 * v.eta)}$，面积 $${n2(2 * v.eta * (KM[1] - KM[0]))}$` },
      s0: { p: { box: 0, mark: 1 }, say: '整条压在 K 下面，坏点一个个数得出来' },
      s1: { from: { eta: .7 }, p: { eta: .1 }, ms: 1500, say: '每个坏点圈一个小格，宽不过 $2\\eta$' },
      s2: { from: { n: 2, good: 1 }, p: { eta: .1, good: 1, n: 9 }, ms: 1500, say: '圈外都连续，各自切细，缝随便压' },
      s3: { p: { eta: .1, good: 1, n: 16 }, say: '拼起来，好格的缝加坏格的缝，都很小' },
      noBd: { from: { up: 0 }, p: { m: 0, ex: 1, up: 1 }, ms: 1800, say: '包住 0 的那格能顶到任意高，圈多窄都没用' },
      noFin: { p: { m: 0, di: 1 }, say: '每一点都断，每格的缝都是 1，压不下去' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'noBd', breaks: 'step-0', why: '$\\frac1x$ 在 $0$ 旁边无界，找不到 $K$ 压住 $|f|$，坏格的缝高没有上限。' }, { scene: 'noFin', breaks: 'step-0', why: '每一点都是间断点，列不成 $c_1,\\dots,c_p$，也没有哪一段剩下来是好的。' }],
    grab: { p: 'eta', at: v => [CJ + v.eta, KM[1]], range: [.03, 1], set: x => x - CJ, wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), E = lay(H, v.ex), D = lay(H, v.di);
      if (A.on) {
        H.axis(g, { marks: [[0, 'a'], [CJ, 'c'], [4, 'b']], a: v.m }); const n = round(v.n);
        [[0, CJ - v.eta], [CJ + v.eta, 4]].forEach(p => cells(jmp, even(p[0], p[1], n)).forEach(c => A.rect(g, c.a, c.m, c.b, c.M, { c: 'sec', fill: .5, w: 1, a: v.good })));
        A.rect(g, CJ - v.eta, KM[0], CJ + v.eta, KM[1], { fill: .4, w: 2, a: v.box }); if (v.box > .5) { A.t(g, CJ, KM[1], '2η', { c: 'main', al: 'c', dy: -15 }); A.dot(g, CJ + v.eta, KM[1], { c: 'main', r: 7, a: v.good || H.pin ? 0 : 1 }); }
        if (v.mark > .01) { A.seg(g, g.x0, 2.72, g.x1, 2.72, { c: 'main', w: 2, a: v.mark }); A.t(g, .1, 2.72, 'K', { c: 'main', dy: -14, a: v.mark }); A.seg(g, CJ, 0, CJ, jmp(CJ), { c: 'main', dash: true, a: v.mark }); }
        A.fn(g, jmp, { from: 0, to: CJ - .001, w: 3.2 }); A.fn(g, jmp, { from: CJ + .001, to: 4, w: 3.2 }); A.dot(g, CJ, jmp(CJ - .001), { r: 5.5, hollow: true }); A.dot(g, CJ, jmp(CJ + .001), { r: 5.5 });
      }
      if (E.on) { const y0 = 1.35, f = x => y0 + .26 / x; E.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); [[.1, '−1'], [2, '0'], [3.9, '1']].forEach(p => E.t(g, p[0], y0, p[1], { al: 'c', dy: 16, c: 'ink2', dx: p[1] === '0' ? -12 : 0 })); const u = mix(.3, .055, v.up); E.rect(g, 1.7, y0, 2.3, f(u), { c: 'bad', fill: .4 }); E.fn(g, x => f(x - 2), { from: .1, to: 1.985, w: 3.2 }); E.fn(g, x => f(x - 2), { from: 2.015, to: 3.9, w: 3.2 }); E.dot(g, 2, y0, { r: 5 }); E.t(g, 2.4, 2.75, '要多高有多高', { c: 'bad', dx: 4 }); }
      if (D.on) { const k = 2; D.axis(g, { marks: [[0, '0'], [4, '1']] }); even(0, 4, 14).slice(1).forEach(b => D.rect(g, b - 4 / 14, 0, b, k, { c: 'bad', fill: .3 })); [0, k].forEach(y => D.fn(g, () => y, { from: 0, to: 4, dash: [.1, 6.5], w: 3.4 })); D.t(g, 2, k, '缝的总面积 = 1', { c: 'bad', al: 'c', dy: -20 }); }
    }
  };

  /* 单调函数可积：每格的缝推到一起，正好摞成一根柱子 */
  const up = x => .35 + .2 * x + .5 * (1 + Math.tanh(6 * (x - 1.1))) / 2 + (x >= 2.3 ? .55 : 0) + .1 * S(2 * x);
  F['thm-monotone-integrable'] = {
    view: { x: [-.42, 5.15], y: [-.62, 3.1] }, base: { n: 9, st: 0, dn: 0, tag: 0 },
    scenes: {
      stack: { from: { st: 0 }, p: { st: 1, tag: 1 }, ms: 2200, knob: { p: 'n', min: 2, max: 40, step: 1, label: x => '切成 ' + x + ' 份' }, say: '每格的缝推到右边，正好摞成一根柱子', read: v => `柱子高 $f(b)-f(a)$ 不变，宽 $\\lambda=\\frac{b-a}{${round(v.n)}}$` },
      s0: { from: { n: 6, st: 1 }, p: { n: 22, st: 1, tag: 1 }, ms: 2000, say: '柱子的高定死了，切得越细它越瘦' },
      s1: { from: { st: 0, dn: 1 }, p: { n: 12, st: 1, dn: 1, tag: 1 }, ms: 1800, say: '往下走的也一样，摞出来还是一根' }
    },
    at: { stmt: 'stack', 'step-0': 's0', 'step-1': 's1' },
    draw(g, v, H) {
      const d = v.dn, f = x => mix(up(x), up(4 - x), d), n = round(v.n), P = even(0, 4, n), X = 4.45, w = 4 / n, lo = min(f(0), f(4)), hi = max(f(0), f(4));
      ab(g, H); if (d < .02 || d > .98) P.slice(1).forEach((b, i) => { const a = P[i], x = mix(a, X, v.st), y1 = f(a + 1e-9), y2 = f(b - 1e-9), e1 = i ? f(a) : y1, L = d < .5 ? [f(a), f(b)] : [f(b), f(a)]; H.rect(g, a, L[0], b, L[1], { c: 'main', fill: .12, w: .8, a: v.st > .5 ? .6 : 0 }); H.rect(g, x, L[0], x + w, L[1], { fill: .6, w: 1 }); });
      const jx = d < .5 ? 2.3 : 1.7; H.fn(g, f, { from: 0, to: jx - .001, w: 3.2 }); H.fn(g, f, { from: jx + .001, to: 4, w: 3.2 });
      if (v.tag > .01 && v.st > .9) { H.seg(g, 0, lo, X, lo, { dash: true, c: 'ink2', a: v.tag * .8 }); H.seg(g, 4, hi, X, hi, { dash: true, c: 'ink2', a: v.tag * .8 }); H.t(g, X + w / 2, lo, 'λ', { c: 'main', al: 'c', dy: 15 }); H.t(g, d < .5 ? 2.9 : 1.1, lo, d < .5 ? 'f(a)' : 'f(b)', { dy: -14, al: 'c' }); H.t(g, d < .5 ? 4 : 0, hi, d < .5 ? 'f(b)' : 'f(a)', { al: d < .5 ? 'r' : 'l', dy: -16 }); }
    }
  };

  /* 线性：两层长条叠起来 */
  const G1 = x => .8 + .35 * S(1.5 * x + .4), G2 = x => .75 + .4 * C(1.1 * x - .8);
  F['prop-integral-linear'] = {
    view: VIEW, base: { n: 9, bar: 0, gs: 1 },
    scenes: {
      add: { from: { gs: 0 }, p: { gs: 1 }, ms: 1700, say: '把 $g$ 的面积摞到 $f$ 上面，一点不多不少' },
      s0: { p: { bar: 1, n: 9 }, say: '每根长条都是两截，拆开各自加，和不变' },
      s1: { from: { n: 9 }, p: { bar: 1, n: 34 }, ms: 1700, say: '切得够细，紫的绿的各自贴住各自的面积' }
    },
    at: { stmt: 'add', 'step-0': 's0', 'step-1': 's1' },
    draw(g, v, H) {
      const f = G1, h = x => f(x) * v.gs + G2(x), n = round(v.n), P = even(0, 4, n); ab(g, H);
      H.area(g, f, 0, 4, { c: 'sec', fill: .3 * (1 - v.bar) }); H.area(g, h, 0, 4, { h: x => f(x) * v.gs, c: 'third', fill: .3 * (1 - v.bar) });
      if (v.bar > .01) P.slice(1).forEach((b, i) => { const a = P[i], x = (a + b) / 2; H.rect(g, a, 0, b, f(x), { c: 'sec', a: v.bar, fill: .35, w: n > 20 ? .6 : 1.2 }); H.rect(g, a, f(x), b, f(x) + G2(x), { c: 'third', a: v.bar, fill: .35, w: n > 20 ? .6 : 1.2 }); });
      H.fn(g, f, { from: 0, to: 4, w: 2.6, c: 'sec' }); H.fn(g, h, { from: 0, to: 4, w: 3.2, c: v.gs > .95 ? 'main' : 'third' });
      H.t(g, .75, f(.75) / 2, 'f', { c: 'sec', al: 'c', size: 20 }); H.t(g, .75, f(.75) * v.gs + G2(.75) / 2, 'g', { c: 'third', al: 'c', size: 20 }); H.t(g, 2.2, h(2.2), 'f + g', { c: 'main', dy: -20, dx: 4, a: v.gs > .95 ? 1 : 0 });
    }
  };

  /* 区间可加性 */
  const halves = c => { const a = +n2(quad(W, 0, c)); return [a, +n2(IW) - a]; }; // 两块各取两位小数，保证读数加起来就是总和
  F['prop-integral-additive'] = {
    view: VIEW, base: { c: 1.7, b: 4, fill: 1, gp: 0, bars: 0, n: 7, back: 0, sum: 0 },
    scenes: {
      drag: { from: { c: .5 }, p: { c: 1.7, sum: 1 }, ms: 1500, drag: true, say: '拖动 c，一块让给另一块，总和不动', read: v => { const q = halves(v.c); return `$${n2(q[0])}+${n2(q[1])}=${n2(IW)}$`; } },
      s0: { p: { fill: .35, gp: 1 }, say: '把 c 添进分点，缝分成左右两堆，哪堆都不超过原来' },
      s1: { from: { n: 3 }, p: { fill: .35, gp: 1, n: 11 }, ms: 1300, say: '两边各自切细再拼起来，总的缝也小' },
      s2: { p: { fill: 0, bars: 1, n: 11 }, say: '左边的长条加右边的长条，就是全部长条' },
      s3: { from: { back: 0 }, p: { b: 2.7, c: 4, back: 1, fill: 0 }, ms: 1900, say: 'c 跑到外面也行：走过头的那段，倒着扣回来' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    grab: { p: 'c', at: v => [v.c, W(v.c)], range: [.15, 3.85], wide: true },
    draw(g, v, H) {
      const n = round(v.n), k = max(1, round(n * v.c / 4)), P = even(0, v.c, k).concat(even(v.c, 4, max(1, n - k)).slice(1)), B = lay(H, v.back);
      H.axis(g, { marks: [[0, 'a'], [v.b, 'b']] });
      H.area(g, W, 0, v.c, { c: 'main', fill: .4 * v.fill }); H.area(g, W, v.c, 4, { c: 'sec', fill: .4 * v.fill });
      if (v.gp > .01 || v.bars > .01) cells(W, P).forEach(c => { const q = c.a < v.c - 1e-6 ? 'main' : 'sec'; H.rect(g, c.a, c.m, c.b, c.M, { c: q, fill: .7, w: 1, a: v.gp }); H.rect(g, c.a, 0, c.b, W((c.a + c.b) / 2), { c: q, fill: .4, a: v.bars }); });
      if (B.on) { B.area(g, W, 0, v.b, { c: 'main', fill: .4 }); B.area(g, W, v.b, v.c, { c: 'sec', fill: .22 }); for (let x = v.b + .1; x < v.c; x += .13) B.seg(g, x, 0, x, W(x), { c: 'sec', w: 1.4 }); B.arrow(g, .06, .5, v.c - .05, .5, { c: 'main', w: 2.8 }); B.arrow(g, v.c - .05, .24, v.b + .05, .24, { c: 'sec', w: 2.8 }); B.t(g, 1.3, .5, '先走到 c', { c: 'main', al: 'c', dy: -16 }); B.t(g, (v.b + v.c) / 2, W(3.3), '再退回来', { c: 'sec', al: 'c', dy: -20 }); }
      H.fn(g, W, { from: 0, to: 4, w: 3.2 });
      H.seg(g, v.c, 0, v.c, W(v.c), { c: 'ink', w: 2.4 }); H.t(g, v.c, 0, 'c', { al: 'c', dy: 17 }); if (v.back < .5) H.dot(g, v.c, W(v.c), { r: 7 });
      if (v.sum > .01 && v.c > .7 && v.c < 3.3) { H.t(g, v.c / 2, .55, '∫_a^c', { c: 'main', al: 'c', size: 20, a: 0 }); }
      if (v.fill > .9) { H.t(g, v.c / 2, W(v.c / 2) * .45, H.num(halves(v.c)[0]), { c: 'main', al: 'c', a: v.c > .5 ? 1 : 0 }); H.t(g, (v.c + 4) / 2, W((v.c + 4) / 2) * .45, H.num(halves(v.c)[1]), { c: 'sec', al: 'c', a: v.c < 3.5 ? 1 : 0 }); }
    }
  };

  /* 改变有限个点 */
  const CH = 2.9;
  F['cor-s51-finite-change'] = {
    view: VIEW, base: { n: 9, y: 2.7, h: 0, av: 0, box: 1 },
    scenes: {
      thin: { from: { n: 4 }, p: { n: 12 }, ms: 1500, knob: { p: 'n', min: 3, max: 80, step: 1, label: x => '切成 ' + x + ' 份' }, say: '拔高的那点只占一格，格子窄下去，它就没了', read: v => `这一格多出的面积 $${n2((2.7 - W(CH)) * 4 / round(v.n))}$，格子越窄它越小` },
      s0: { p: { h: 1, box: 0 }, say: '两个函数一减，只剩这几个点不是 0' },
      s1: { p: { h: 1, box: 0, av: 1, n: 9 }, say: '介点绕开它取，每一项都是 0' },
      s2: { from: { n: 9 }, p: { n: 60 }, ms: 1700, say: '所以加上它，面积一点没变' }
    },
    at: { stmt: 'thin', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    draw(g, v, H) {
      const n = round(v.n), w = 4 / n, A = lay(H, 1 - v.h), B = lay(H, v.h); ab(g, H, [[CH, 'c_1']]);
      if (A.on) { A.area(g, W, 0, 4, { c: 'sec', fill: .24 }); A.rect(g, CH - w / 2, W(CH), CH + w / 2, v.y, { fill: .5, a: v.box }); A.fn(g, W, { from: 0, to: 4, w: 3.2 }); A.dot(g, CH, W(CH), { r: 5.5, hollow: true }); A.dot(g, CH, v.y, { r: 6.5, c: 'main' }); A.t(g, CH + w / 2, v.y, 'g(c_1)', { c: 'main', dx: 13, dy: -4 }); }
      if (B.on) { B.fn(g, () => 0, { from: 0, to: 4, w: 3.4 }); const y = v.y - W(CH); even(0, 4, n).forEach(x => B.seg(g, x, -.12, x, .5, { w: 1.4, a: v.av })); even(0, 4, n).slice(1).forEach(x => B.dot(g, x - w * .7, 0, { c: 'third', r: 4.5, a: v.av })); B.dot(g, CH, 0, { r: 5.5, hollow: true }); B.dot(g, CH, y, { c: 'main', r: 6.5 }); B.t(g, CH, y, 'h = g − f', { c: 'main', dx: 14 }); }
    }
  };

  /* 保序性 */
  const lowf = x => .95 + .42 * S(1.5 * x - .2) + .05 * x, bump = x => S(PI * x / 4) * (1 + .22 * S(2 * x)), sgnf = x => 1.15 * S(1.75 * x + .25) + .12;
  F['prop-integral-order'] = {
    view: VIEW, base: { l: 1, m: 1, bars: 0, n: 10, drop: 0, ab: 0, ref: 0, gp: 0, tri: 0, pos: 0, rv: 0, pt: 0, sd: 0 },
    scenes: {
      press: { from: { l: .3 }, p: { l: 1.1 }, ms: 1400, drag: true, say: '往下压上面那条，黄的面积最少压到 0', read: v => `$g$ 比 $f$ 多出的面积：$${n2(v.l * quad(bump, 0, 4))}$，不会是负的` },
      s0: { from: { n: 5 }, p: { bars: 1, l: 0, n: 14 }, ms: 1300, say: '每根长条都不往下，加起来也不会往下' },
      s1: { from: { drop: 0 }, p: { l: 1.1, drop: 1 }, ms: 1700, say: '把差 $g-f$ 放到底上，它自己就不小于 0' },
      s2: { from: { ref: 0 }, p: { m: 0, ab: 1, ref: 1, gp: 1, n: 12 }, ms: 1700, say: '翻上来以后，每格的起伏不会变大' },
      s3: { p: { m: 0, ab: 1, ref: 1, tri: 1 }, say: '$f$ 夹在绿的两条之间，面积也夹住' },
      s4: { from: { pos: 0 }, p: { m: 0, pos: 1 }, ms: 1300, say: '有一点高出来，旁边就垫得下一块长方形' },
      rev: { p: { m: 0, rv: 1 }, say: '从 1 走回 0，步子是负的，面积记成 −1/2' },
      point: { p: { m: 0, pt: 1 }, say: '只有一点不是 0，下面垫不进任何长方形' }
    },
    at: { stmt: 'press', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    conds: [{ scene: 'rev', breaks: 'step-0', why: '倒着走时每个 $\\Delta x_i$ 都是负的，$f(\\xi_i)\\Delta x_i$ 跟着变负，黎曼和不再非负。' }, { scene: 'point', breaks: 'step-4', why: '$f(\\frac12)=1$，可是旁边全是 $0$，找不到一小段让 $f>\\frac12$，垫不进长方形。' }],
    grab: { p: 'l', at: v => [2, lowf(2) + v.l * bump(2)], range: [0, 1.5], set: (x, y) => (y - lowf(2)) / bump(2) },
    draw(g, v, H) {
      const M = lay(H, v.m), A = lay(H, v.ab), O = lay(H, v.pos), R = lay(H, v.rv), Q = lay(H, v.pt), n = round(v.n);
      if (M.on) {
        ab(g, M); const lf = x => lowf(x) * (1 - v.drop), G = x => lf(x) + v.l * bump(x);
        M.area(g, lf, 0, 4, { c: 'sec', fill: .22 * (1 - v.bars) * (1 - v.drop) }); if (v.l > .005) M.area(g, G, 0, 4, { h: lf, fill: .5 });
        if (v.bars > .01) even(0, 4, n).slice(1).forEach(b => M.rect(g, b - 4 / n, 0, b, lowf(b - 2 / n), { a: v.bars, fill: .3 }));
        M.fn(g, lf, { from: 0, to: 4, w: 3, c: v.bars > .5 ? 'ink' : 'sec', a: 1 - v.drop }); if (v.l > .005 || v.bars < .5) M.fn(g, G, { from: 0, to: 4, w: 3.2 });
        if (v.bars < .5 && v.drop < .5) { M.dot(g, 2, G(2), { r: 7.5 }); M.t(g, 3.05, G(3.05), 'g', { dy: -20, dx: 6, size: 19 }); M.t(g, 3.3, lowf(3.3), 'f', { c: 'sec', dy: 20, size: 19 }); }
        if (v.drop > .9) M.t(g, 2, G(2), 'g − f', { al: 'c', dy: -20, c: 'main' });
      }
      if (A.on) {
        const y0 = 1.4, k = v.ref, up = x => { const y = sgnf(x); return y0 + (y < 0 ? mix(y, -y, k) : y); }, f = x => y0 + sgnf(x);
        A.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); [[0, 'a', -10], [4, 'b', 10]].forEach(p => A.t(g, p[0], y0, p[1], { al: 'c', dy: 17, dx: p[2], c: 'ink2' }));
        if (v.gp > .01) { cells(x => f(x), even(0, 4, n)).forEach(c => A.rect(g, c.a, c.m, c.b, c.M, { c: 'sec', fill: .28, w: .8, a: v.gp })); cells(up, even(0, 4, n)).forEach(c => A.rect(g, c.a, c.m, c.b, c.M, { c: 'main', fill: .55, w: .8, a: v.gp * k })); A.fn(g, f, { from: 0, to: 4, w: 2.4, c: 'sec' }); A.fn(g, up, { from: 0, to: 4, w: 3.2 }); A.t(g, 2.65, up(2.65), '|f|', { al: 'c', dy: -20, a: k > .9 ? 1 : 0 }); A.t(g, 2.65, f(2.65), 'f', { c: 'sec', al: 'c', dy: 18 }); }
        if (v.tri > .01) { A.area(g, x => y0 + abs(sgnf(x)), 0, 4, { h: x => y0 - abs(sgnf(x)), c: 'third', fill: .2, a: v.tri }); [1, -1].forEach(s => A.fn(g, x => y0 + s * abs(sgnf(x)), { from: 0, to: 4, c: 'third', w: 2.6, a: v.tri })); A.fn(g, f, { from: 0, to: 4, w: 3.2, a: v.tri }); A.t(g, 2.65, y0 + abs(sgnf(2.65)), '|f|', { c: 'third', al: 'c', dy: -18, a: v.tri }); A.t(g, .75, y0 - abs(sgnf(.75)), '−|f|', { c: 'third', al: 'c', dy: 18, a: v.tri }); }
      }
      if (O.on) { const f = x => 2.45 * exp(-pow((x - 1.9) / .75, 2) * 1.1), A0 = f(1.9), r = 1.9 - root(x => f(x) - A0 / 2, 0, 1.9), al = 1.9 - r / 2, be = 1.9 + r / 2; ab(g, O); O.area(g, f, 0, 4, { c: 'sec', fill: .2 }); O.rect(g, al, 0, be, A0 / 2 * v.pos, { fill: .5 }); O.seg(g, .2, A0 / 2, 3.7, A0 / 2, { dash: true, c: 'ink2' }); O.fn(g, f, { from: 0, to: 4, w: 3.2 }); O.dot(g, 1.9, A0, { r: 6 }); O.t(g, 1.9, A0, 'A = f(x_0)', { dx: 14, dy: -8 }); O.t(g, 3.7, A0 / 2, 'A/2', { dx: 4 }); O.t(g, al, 0, 'α', { c: 'main', al: 'c', dy: 17 }); O.t(g, be, 0, 'β', { c: 'main', al: 'c', dy: 17 }); }
      if (R.on) { const f = x => x * .68; R.axis(g, { marks: [[0, '0'], [4, '1']] }); R.area(g, f, 0, 4, { c: 'bad', fill: .34 }); even(0, 4, 8).slice(1).forEach(b => R.seg(g, b, 0, b, f(b), { c: 'bad', w: 1.3 })); R.fn(g, f, { from: 0, to: 4, w: 3.2 }); R.arrow(g, 3.9, .26, .5, .26, { c: 'bad', w: 3 }); R.t(g, 2.4, f(2.4), '积分 = −1/2', { c: 'bad', al: 'r', dx: -12, dy: -18 }); }
      if (Q.on) { Q.axis(g, { marks: [[0, '0'], [2, '1/2'], [4, '1']] }); Q.fn(g, () => 0, { from: 0, to: 4, w: 3.4 }); Q.seg(g, 2, .16, 2, 2.1, { c: 'bad', dash: true }); Q.dot(g, 2, 0, { r: 5.5, hollow: true }); Q.dot(g, 2, 2.1, { r: 6.5, c: 'bad' }); Q.t(g, 2, 2.1, 'f(1/2) = 1', { c: 'bad', dx: 14 }); Q.t(g, 1.05, 1.1, '积分 = 0', { c: 'bad', al: 'c' }); }
    }
  };

  /* 估值定理 */
  const EXT = cells(W, [0, 4])[0];
  F['thm-integral-estimate'] = {
    view: VIEW, base: { lo: 1, hi: 1, mid: 1 },
    scenes: { both: { from: { lo: 0, hi: 0 }, p: { lo: 1, hi: 1 }, ms: 1700, say: '矮的长方形装在里面，高的长方形罩在外面' }, s0: { from: { lo: 0, hi: 1 }, p: { lo: 1, hi: 1 }, ms: 1200, say: '外面多出黄的一圈，里面还剩一层，都大于 0' } },
    at: { stmt: 'both', 'step-0': 's0' },
    draw(g, v, H, s) {
      const m = EXT.m * v.lo, M = mix(3.4, EXT.M, v.hi), k = s && s === F['thm-integral-estimate'].scenes.s0; ab(g, H);
      H.area(g, W, 0, 4, { c: 'sec', fill: .26 }); if (k) H.area(g, () => M, 0, 4, { h: W, fill: .34 }); H.rect(g, 0, 0, 4, m, { c: 'third', fill: .3, w: 2.2 }); H.rect(g, 0, 0, 4, M, { c: 'main', fill: 0, w: 2.4 });
      H.fn(g, W, { from: 0, to: 4, w: 3.2 }); H.t(g, 2.75, M, 'M', { c: 'main', dy: -15, size: 19 }); H.t(g, .25, m, 'm', { c: 'third', dy: 15, size: 19 });
    }
  };

  /* 积分中值定理 */
  const MU = IW / 4, X1 = EXT.q, X2 = EXT.p, XI = root(x => W(x) - MU, X2, X1), XI0 = root(x => W(x) - MU, 0, X2);
  F['thm-integral-mvt'] = {
    view: VIEW, base: { tx: XI, rect: 1, flat: 0, m: 1, ext: 0, lev: 0, xi: 1, con: 0, st: 0, rev: 0, pk: 0 },
    scenes: {
      find: { from: { tx: .7 }, p: { tx: XI, pk: 1 }, ms: 2300, drag: true, say: '拖动点，找一个高度，削峰正好填谷', read: v => `长方形 $${n2(W(v.tx) * 4)}$，曲边那块 $${n2(IW)}$` + (abs(v.tx - XI) < .02 || abs(v.tx - XI0) < .02 ? '，相等' : '') },
      s0: { from: { rect: 0 }, p: { rect: 0, xi: 0, ext: 1, lev: 1 }, say: '平均高度 $\\mu$ 夹在最低和最高之间' },
      s1: { p: { m: 0, con: 1 }, say: '一条平线：哪一点的高度都是平均高度' },
      s2: { p: { rect: 0, xi: 0, ext: 1, lev: 1, pk: 2 }, say: '两头都有富余，$\\mu$ 碰不到 m，也碰不到 M' },
      s3: { from: { xi: 0 }, p: { rect: 0, ext: 1, lev: 1, xi: 1 }, ms: 1300, say: '从最高走到最低，半路必定穿过 $\\mu$' },
      s4: { p: { rev: 1 }, say: '倒着积，两边同时变号，等式照样成立' },
      noCont: { p: { m: 0, st: 1 }, say: '平均高度 1/2 那条线，从头到尾没碰到它' }
    },
    at: { stmt: 'find', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    conds: [{ scene: 'noCont', breaks: 'step-3', why: '$\\mu=\\frac12$ 夹在 $0$ 和 $1$ 中间，可函数一步跳过去，介值定理用不上。' }],
    grab: { p: 'tx', at: v => [v.tx, W(v.tx)], range: [.05, 3.95], set: x => abs(x - XI) < .07 ? XI : abs(x - XI0) < .07 ? XI0 : x, wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), D = lay(H, v.st), Q = lay(H, v.con);
      if (A.on) {
        const y = W(v.tx), hit = abs(y - MU) < .012, c = hit ? 'main' : 'ink'; H.axis(g, { a: v.m, marks: v.rev > .5 ? [[0, 'b'], [4, 'a']] : [[0, 'a'], [4, 'b']] });
        A.area(g, W, 0, 4, { c: 'sec', fill: .3 });
        if (v.rect > .01) { A.rect(g, 0, 0, 4, y, { c, fill: hit ? .16 : .06, w: 2.4, a: v.rect }); }
        if (v.pk > 1.5) { A.area(g, W, 0, 4, { h: () => EXT.m, fill: .4, a: v.pk - 1 }); }
        if (v.ext > .01) { [[EXT.M, 'M', X2, 'x_2'], [EXT.m, 'm', X1, 'x_1']].forEach((p, i) => { A.seg(g, 0, p[0], 4, p[0], { c: 'third', w: 2, a: v.ext }); A.seg(g, p[2], p[0], p[2], 0, { c: 'third', dash: true, a: v.ext }); A.dot(g, p[2], p[0], { c: 'third', r: 5.5, a: v.ext }); A.t(g, 0, p[0], p[1], { c: 'third', dx: -9, al: 'r', a: v.ext }); A.t(g, p[2], 0, p[3], { c: 'third', al: 'c', dy: 17, a: v.ext }); }); }
        if (v.lev > .01) { A.seg(g, 0, MU, 4, MU, { c: 'main', w: 2.6, a: v.lev }); A.t(g, 4, MU, 'μ', { c: 'main', dx: 9, size: 20, a: v.lev }); }
        A.fn(g, W, { from: 0, to: 4, w: 3.2 });
        A.seg(g, v.tx, y, v.tx, 0, { c, dash: true, a: v.xi }); A.dot(g, v.tx, y, { c, r: 7, a: v.xi }); A.t(g, v.tx, 0, 'ξ', { c, al: 'c', dy: 17, size: 19, a: v.xi }); A.t(g, v.tx, y, 'f(ξ)', { c, dx: v.tx < X2 ? -10 : 10, al: v.tx < X2 ? 'r' : 'l', dy: -17, a: v.xi * v.rect });
        if (v.rev > .01) A.arrow(g, 3.85, .32, .2, .32, { c: 'main', w: 3, a: v.rev });
      }
      if (Q.on) { const k = 1.6; ab(g, Q); Q.rect(g, 0, 0, 4, k, { fill: .22, w: 2.6 }); Q.fn(g, () => k, { from: 0, to: 4, w: 3.4 }); Q.dot(g, 1.4, k, { c: 'main', r: 7 }); Q.seg(g, 1.4, k, 1.4, 0, { c: 'main', dash: true }); Q.t(g, 1.4, 0, 'ξ', { c: 'main', al: 'c', dy: 17, size: 19 }); Q.t(g, 3, k, 'm = μ = M', { al: 'c', dy: -18 }); }
      if (D.on) { const k = 2.2; D.axis(g, { marks: [[0, '0'], [2, '1'], [4, '2']] }); D.rect(g, 2, 0, 4, k, { c: 'sec', fill: .3, line: false }); D.seg(g, 0, k / 2, 4, k / 2, { c: 'bad', w: 2.6 }); D.fn(g, () => 0, { from: 0, to: 2, w: 3.4 }); D.fn(g, () => k, { from: 2, to: 4, w: 3.4 }); D.dot(g, 2, 0, { r: 5.5, hollow: true }); D.dot(g, 2, k, { r: 5.5 }); D.t(g, .9, k / 2, '平均高度 1/2', { c: 'bad', al: 'c', dy: -18 }); }
    }
  };

  /* 推广的积分中值定理：只写断点 */
  F['thm-s51-gen-mvt'] = { conds: [{ breaks: 'step-1', why: '$g=x$ 在左半段是负的，$m\\,g\\le f\\,g$ 乘过去方向就反了，夹不住。' }, { breaks: 'step-2', why: '加权平均 $\\mu=\\frac34$，可 $f$ 只取 $0$ 和 $1$，介值定理用不上。' }] };

  /* 平均值 */
  F['def-mean-value'] = {
    view: VIEW, base: { n: 6 },
    scenes: { avg: { from: { n: 3 }, p: { n: 8 }, ms: 1300, knob: { p: 'n', min: 1, max: 60, step: 1, label: x => '量 ' + x + ' 次' }, say: '量得越勤，黄线就越稳在同一个高度', read: v => { const n = round(v.n); return `量 ${n} 次，平均 $${(right(n) / 4).toFixed(3)}$，极限 $${MU.toFixed(3)}$`; } } },
    at: { stmt: 'avg' },
    draw(g, v, H) { const n = round(v.n), a = right(n) / 4; ab(g, H); H.seg(g, 0, MU, 4, MU, { c: 'ink2', dash: true }); even(0, 4, n).slice(1).forEach(b => { H.seg(g, b, 0, b, W(b), { c: 'sec', w: n > 30 ? 1.6 : 3 }); H.dot(g, b, W(b), { c: 'sec', r: n > 30 ? 3 : 4.5 }); }); H.fn(g, W, { from: 0, to: 4, w: 3 }); H.seg(g, 0, a, 4, a, { c: 'main', w: 3 }); H.t(g, .1, a, 'ȳ', { c: 'main', dy: -17, size: 20 }); }
  };

  /* 和式极限：n/(n²+i²) */
  const fr = x => 1 / (1 + x * x), sumn = n => { let s = 0; for (let i = 1; i <= n; i++) s += n / (n * n + i * i); return s; };
  F['meth-sum-limit'] = {
    view: { x: [-.1, 1.1], y: [-.22, 1.26] }, base: { n: 5, lab: 0 },
    scenes: {
      sum: { from: { n: 2 }, p: { n: 5, lab: 1 }, ms: 1200, knob: { p: 'n', min: 1, max: 60, step: 1, label: x => 'n = ' + x }, say: '和式里每一项，就是一根宽 $\\frac1n$ 的长条', read: v => `$n=${round(v.n)}$：$\\sum\\frac n{n^2+i^2}=${sumn(round(v.n)).toFixed(3)}$，面积 $${(PI / 4).toFixed(3)}$` },
      s0: { from: { n: 6 }, p: { n: 40 }, ms: 2000, say: '等分、取右端点，长条贴到曲线上' }
    },
    at: { stmt: 'sum', 'step-0': 's0' },
    draw(g, v, H) {
      const n = round(v.n), P = even(0, 1, n), k = min(n - 1, 2); H.axis(g, { marks: [[0, '0'], [1, '1']] });
      P.slice(1).forEach((b, i) => H.rect(g, P[i], 0, b, fr(b), { fill: v.lab > .5 && i === k && n < 9 && n > 2 ? .55 : .24, w: n > 30 ? .6 : 1.2 })); H.fn(g, fr, { from: 0, to: 1, w: 3.2 });
      if (n < 9 && n > 2 && v.lab > .01) { const b = P[k + 1]; H.dot(g, b, fr(b), { r: 5.5, a: v.lab }); H.t(g, b, fr(b), 'f(i/n)', { dx: 6, dy: -19, a: v.lab }); H.t(g, b, 0, 'i/n', { al: 'c', dy: 17, a: v.lab }); H.t(g, (P[k] + b) / 2, fr(b) / 2, '第 i 项', { al: 'c', a: v.lab, size: 16, c: 'main' }); }
      H.t(g, .1, fr(.1), 'y = 1/(1+x^2)', { dy: -18, a: 1 });
    }
  };
})();

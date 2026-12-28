/* 主图：4.1 不定积分与换元积分法。写法见 v3/FIGS.md */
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
  const TV = { x: [-.42, 4.42], y: [0, 250] }, n2 = x => (abs(x) < .005 ? 0 : x).toFixed(2), even = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
  const base = (g, H, y, marks) => { H.seg(g, g.x0, y, g.x1, y, { c: 'muted', w: 1.3 }); (marks || []).forEach(p => { H.seg(g, p[0], y - 4, p[0], y + 4, { c: 'muted', w: 1.3 }); H.t(g, p[0], y, p[1], { dy: 17, al: 'c', c: p[2] || 'ink2' }); }); };

  /* 原函数：f 的高就是 F 的斜率 */
  const f1 = x => 1.05 * C(1.25 * x - .75) + .12, F1 = x => .84 * S(1.25 * x - .75) + .12 * x + 1.15;
  F['def-antiderivative'] = {
    view: TV, tall: 250, base: { x: 1.1 },
    scenes: { run: { from: { x: 3.7 }, p: { x: 1.25 }, ms: 2400, drag: true, say: '拖动 x：下面有多高，上面的切线就有多陡', read: v => `下面的高 $f(x)=${n2(f1(v.x))}$，上面的斜率 $F'(x)=${n2(f1(v.x))}$` } },
    at: { stmt: 'run' }, grab: { p: 'x', at: v => [v.x, 128 + 42 * F1(v.x)], range: [.05, 3.95], wide: true },
    draw(g, v, H) {
      const T = 128, k = 42, B = 66, q = 42, x = v.x, G = t => T + k * F1(t), h = t => B + q * f1(t); base(g, H, B, [[0, 'a'], [4, '']]); H.t(g, 4, B, 'b', { al: 'c', dy: -14, c: 'ink2' }); H.fn(g, G, { from: 0, to: 4, w: 3.2 }); H.fn(g, h, { from: 0, to: 4, w: 3.2 });
      H.seg(g, x, G(x), x, h(x), { c: 'ink2', dash: true }); H.seg(g, x, B, x, h(x), { c: 'main', w: 5 }); H.line(g, x, G(x), k * f1(x), { c: 'main', w: 3.6, len: 62 }); H.dot(g, x, G(x), { r: 7.5 }); H.dot(g, x, h(x), { c: 'main', r: 6 }); H.t(g, x, B, 'x', { al: 'c', dy: f1(x) < 0 ? -15 : 17 }); H.t(g, 3.85, G(3.85), 'F', { al: 'c', dy: -19, size: 20 }); H.t(g, .3, h(.3), 'f', { al: 'c', dy: -19, size: 20 });
    }
  };

  /* 原函数族 */
  const f2 = x => .62 * C(1.5 * x - .6) * 1.1 + .1, F2 = x => .4547 * S(1.5 * x - .6) + .1 * x, CS = [.35, .8, 1.25, 1.7, 2.15], C0 = .8, C1 = 1.7;
  F['thm-antiderivative-family'] = {
    view: { x: [-.42, 4.42], y: [-.5, 3] }, base: { x: 1.6, m: 1, fam: 1, tan: 1, sec: 0, h: .9, diff: 0, sw: 0, sg: 0, jp: 0 },
    scenes: {
      drag: { from: { x: .3 }, p: { x: 2.35 }, ms: 2300, drag: true, say: '拖动 x，同一竖线上，每条的切线都平行', read: v => `$x=${n2(v.x)}$ 处，每一条的斜率都是 $${n2(f2(v.x))}$` },
      s0: { p: { x: 1.9, tan: 0, sec: 1 }, say: '抬高 C 以后，一步升多少完全没变' },
      s1: { p: { x: 2.35, fam: .0, tan: 1 }, say: '两条都连着，每一点又一样陡' },
      s2: { from: { diff: 0, fam: 0, tan: 0 }, p: { x: 2.35, fam: 0, tan: 0, diff: 1 }, ms: 1300, say: '处处隔着同样的高度，差的就是常数 $C$' },
      s3: { from: { sw: .2, tan: 0, sec: 0 }, p: { x: 2.35, tan: 0, sw: 1 }, ms: 1900, say: 'C 上下一扫，整块铺满，一条不漏' },
      gap: { p: { m: 0, sg: 1 }, say: '中间断开，左边差 −1，右边差 1' },
      jump: { p: { m: 0, jp: 1 }, say: '只在 0 这一点出毛病，右半边就错开了 1' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'gap', breaks: 'step-2', why: '两点一左一右时，中间隔着 $0$，拉格朗日中值定理跨不过去，常数只能左边一个、右边一个。' }, { scene: 'jump', breaks: 'step-1', why: '$G$ 在 $0$ 处跳了 $1$，不可导也不连续，“$G$ 在整个区间上连续”说不出口。' }],
    grab: { p: 'x', at: v => [v.x, F2(v.x) + C1], range: [.1, 3.9], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), D = lay(H, v.sg), J = lay(H, v.jp), x = v.x;
      if (A.on) {
        A.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); CS.forEach(c => { if (c !== C0 && c !== C1) A.fn(g, t => F2(t) + c, { from: 0, to: 4, w: 2.4, a: v.fam * .45 }); });
        if (v.sw > .01) { A.area(g, t => F2(t) + mix(C0, 2.35, v.sw), 0, 4, { h: t => F2(t) + mix(C0, .2, v.sw), c: 'main', fill: .26 }); for (let i = 0; i <= 14; i++) { const c = .2 + i * .154; A.fn(g, t => F2(t) + c, { from: 0, to: 4, w: 1.2, a: abs(c - C0) < .02 + v.sw * 1.6 ? .5 : 0 }); } }
        A.fn(g, t => F2(t) + C0, { from: 0, to: 4, w: 3.2 }); A.fn(g, t => F2(t) + C1, { from: 0, to: 4, w: 3.2, c: v.diff > .5 || v.tan < .5 && v.sec < .5 ? 'sec' : 'ink' });
        if (v.tan > .01) { A.seg(g, x, 0, x, F2(x) + (v.fam > .5 ? CS[4] : C1), { c: 'ink2', dash: true, a: v.tan }); (v.fam > .5 ? CS : [C0, C1]).forEach(c => { A.line(g, x, F2(x) + c, f2(x), { c: 'main', w: 3.4, len: 38, a: v.tan }); A.dot(g, x, F2(x) + c, { r: c === C1 && !H.pin ? 7 : 4.5, a: v.tan }); }); A.t(g, x, 0, 'x', { al: 'c', dy: 17, a: v.tan }); }
        if (v.sec > .01) { const b = x + v.h; [C0, C1].forEach(c => { A.seg(g, x, F2(x) + c, b, F2(x) + c, { c: 'ink2', w: 2, a: v.sec }); A.seg(g, b, F2(x) + c, b, F2(b) + c, { c: 'main', w: 4.4, a: v.sec }); A.dot(g, x, F2(x) + c, { r: 5, a: v.sec }); A.dot(g, b, F2(b) + c, { r: 5, a: v.sec }); }); A.t(g, x, 0, 'x', { al: 'c', dy: 17, a: v.sec }); A.t(g, b, 0, 'x+h', { al: 'c', dy: 17, a: v.sec }); }
        if (v.diff > .01) { [.25, 1.25, 2.25, 3.25, 3.9].forEach(t => A.seg(g, t, F2(t) + C0, t, F2(t) + C1, { c: 'main', w: 3, a: v.diff * .8 })); A.seg(g, 0, C1 - C0 - .62, 4, C1 - C0 - .62, { c: 'main', w: 3.4, a: 0 }); A.t(g, 2.25, F2(2.25) + (C0 + C1) / 2, 'C', { c: 'main', dx: 9, size: 20, a: v.diff }); }
        A.t(g, .22, F2(.22) + C1, v.fam > .5 || v.sw > .5 ? 'F + C' : 'G', { dy: -18, dx: -8, a: v.fam > .5 ? 0 : 1, c: v.diff > .5 || v.sw > .5 ? 'sec' : 'ink' }); A.t(g, .22, F2(.22) + C0, 'F', { dy: 19, dx: -8, a: v.fam > .5 ? 0 : 1 }); if (v.fam > .5) { A.t(g, 3.98, F2(3.98) + CS[4], 'F(x)+C', { al: 'r', dy: -18 }); }
      }
      if (D.on) { const y0 = 1.35, k = .85; D.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); D.seg(g, 0, y0, 1.94, y0, { c: 'sec', w: 5 }); D.seg(g, 2.06, y0, 4, y0, { c: 'sec', w: 5 }); D.seg(g, 0, y0 - k, 1.94, y0 - k, { c: 'ink', w: 3.4 }); D.seg(g, 2.06, y0 + k, 4, y0 + k, { c: 'ink', w: 3.4 }); [.8, 3.2].forEach((x1, i) => D.arrow(g, x1, y0, x1, y0 + (i ? k - .04 : -k + .04), { c: 'bad', w: 2.8 })); D.t(g, .8, y0 - k / 2, '−1', { c: 'bad', dx: 9 }); D.t(g, 3.2, y0 + k / 2, '1', { c: 'bad', dx: 9 }); D.strip(g, 1.94, 2.06, { c: 'bg', fill: 1 }); D.seg(g, 2, 0, 2, 2.6, { c: 'bad', dash: true }); D.t(g, 2, .1, 'x ≠ 0', { al: 'c', c: 'bad' }); D.t(g, 1.35, y0, 'F = 0', { c: 'sec', al: 'c', dy: -16 }); D.t(g, 3.2, y0 + k, 'G = sgn x', { al: 'c', dy: -17, up: true }); }
      if (J.on) { const X = z => 2 + z * 1.55, k = .72, y0 = .35, p = z => y0 + k * z * z; J.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); J.fn(g, z => p((z - 2) / 1.55), { from: X(-1.3), to: X(1.3), w: 2.6, c: 'sec', dash: true }); J.fn(g, z => p((z - 2) / 1.55), { from: X(-1.3), to: X(-.005), w: 3.4 }); J.fn(g, z => p((z - 2) / 1.55) + k, { from: X(0), to: X(1.3), w: 3.4 }); J.seg(g, X(0), y0 + .1, X(0), y0 + k, { c: 'bad', dash: true, w: 2 }); J.dot(g, X(0), y0, { r: 5.5, hollow: true }); J.dot(g, X(0), y0 + k, { r: 6.5, c: 'bad' }); J.t(g, X(0), y0 + k, '跳了 1', { c: 'bad', al: 'r', dx: -12 }); J.t(g, X(0), y0, '0', { al: 'c', dy: 17, c: 'ink2' }); J.t(g, X(-.95), p(-.95), 'x^2', { al: 'l', dx: 12, dy: -8 }); J.t(g, X(.62), p(.62) + k, 'x^2+1', { al: 'r', dx: -12, dy: -10 }); }
    }
  };

  /* 过一点的积分曲线 */
  F['cor-s41-initial-value'] = {
    view: { x: [-.42, 4.42], y: [-.5, 3] }, base: { y0: 1.9, sh: 1, tw: 0, x0: 1.7 },
    scenes: {
      drag: { from: { y0: .6 }, p: { y0: 2.06 }, ms: 1800, drag: true, say: '上下拖这个点，穿过它的曲线永远只有一条', read: v => `要过 $(x_0,\\,${n2(v.y0)})$，常数只能是 $C=${n2(v.y0 - F2(v.x0))}$` },
      s0: { from: { y0: .94 }, p: { y0: 2.06 }, ms: 1500, say: '把随便一条整体抬上去，抬到刚好过点' },
      s1: { p: { y0: 1.62, tw: 1 }, say: '两条要在一点碰头，差的常数就是 0，早就重合了' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1' }, grab: { p: 'y0', at: v => [v.x0, v.y0], range: [.45, 2.6], set: (x, y) => y },
    draw(g, v, H) { const x0 = v.x0, c = v.y0 - F2(x0); H.axis(g, { marks: [[x0, 'x_0', 'ink']] }); CS.forEach(q => H.fn(g, t => F2(t) + q, { from: 0, to: 4, w: 2, a: .32 })); H.seg(g, x0, 0, x0, v.y0, { c: 'ink2', dash: true }); H.fn(g, t => F2(t) + c, { from: 0, to: 4, w: 4, c: 'main' }); if (v.tw > .5) H.fn(g, t => F2(t) + c, { from: 0, to: 4, w: 3, c: 'sec', dash: [9, 9] }); H.dot(g, x0, v.y0, { r: H.pin ? 6 : 8.5 }); H.t(g, x0, v.y0, '(x_0, y_0)', { dx: 13, dy: -14 }); if (v.tw > .5) { H.t(g, .35, F2(.35) + c, 'F_1', { c: 'main', dy: -20 }); H.t(g, .35, F2(.35) + c, 'F_2', { c: 'sec', dy: 20 }); } }
  };

  /* 每一段一个常数 */
  F['prop-s41-two-constants'] = {
    view: { x: [-2.42, 2.42], y: [-1.75, 1.95] }, base: { c1: 0, c2: .7, one: 0 },
    scenes: {
      drag: { from: { c2: 0 }, p: { c2: .75 }, ms: 1700, drag: true, say: '单独拖右边这支，左边那支一点不知道', read: v => `右边 $C_2=${n2(v.c2)}$，左边 $C_1=0$，两边的导数都还是 $\\frac1x$` },
      s0: { from: { c1: 0, c2: 0 }, p: { c1: -.45, c2: .75 }, ms: 1500, say: '各自上下挪，每一点的斜率都不变' },
      s1: { p: { c1: -.45, c2: .75, one: 1 }, say: '两边分别用定理，得到的是两个常数' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1' }, grab: { p: 'c2', at: v => [1.3, log(1.3) + v.c2], range: [-.9, 1.4], set: (x, y) => y - log(1.3) },
    draw(g, v, H) { H.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'bad', dash: true, a: 0 }); H.strip(g, -.045, .045, { c: 'ink', fill: .25 }); H.fn(g, x => log(-x), { to: -.12, w: 1.8, a: .35, dash: true }); H.fn(g, x => log(x), { from: .12, w: 1.8, a: .35, dash: true }); H.fn(g, x => log(-x) + v.c1, { to: -.08, w: 3.4, c: 'sec' }); H.fn(g, x => log(x) + v.c2, { from: .08, w: 3.4, c: 'main' }); [[-1, v.c1, 'sec'], [1.3, v.c2, 'main']].forEach(p => H.line(g, p[0], log(abs(p[0])) + p[1], 1 / p[0], { c: 'ink', w: 2.6, len: 30 })); H.dot(g, 1.3, log(1.3) + v.c2, { r: H.pin ? 5 : 8 }); H.t(g, 1.05, log(1.05) + v.c2, 'ln x + C_2', { c: 'main', al: 'r', dx: 38, dy: -34, up: true }); H.t(g, -1.62, log(1.62) + v.c1, 'ln(−x) + C_1', { c: 'sec', al: v.c1 < -.2 ? 'c' : 'c', dx: v.c1 < -.2 ? -14 : 10, dy: v.c1 < -.2 ? 32 : -32, up: true }); H.t(g, 0, 0, '0', { al: 'c', dy: 17, dx: -14, c: 'ink2' }); }
  };

  /* 有跳跃就没有原函数 */
  F['prop-no-antiderivative'] = {
    view: TV, tall: 250, base: { m: 1, r: 1, l: 1, os: 0, kind: 0 },
    scenes: {
      sgn: { p: { r: 1, l: 1 }, say: 'f 一跳，F 就被折出一个尖，那里没有斜率' },
      s0: { p: { r: 1, l: 0 }, say: '右边斜率一直是 1，到 0 处非得也是 1 不可' },
      s1: { p: { r: 1, l: 1 }, say: '两边总有一边和 f(0) 对不上' },
      osc: { p: { m: 0, os: 1 }, say: '下面晃得没有极限，上面反而处处有切线' }
    },
    at: { stmt: 'sgn', 'step-0': 's0', 'step-1': 's1' },
    conds: [{ scene: 'osc', breaks: 'step-0', why: '$g(0^+)$ 不存在，“单侧极限存在就等于 $F\'(0)$”那条推论没有对象可用，矛盾出不来。' }],
    draw(g, v, H) {
      const A = lay(H, v.m), O = lay(H, v.os);
      if (A.on) { const T = 140, B = 62, k = 34; base(g, A, B, [[2, '']]); A.seg(g, 0, B - k, 1.96, B - k, { c: v.l > .5 ? 'sec' : 'ink', w: 3.2 }); A.seg(g, 2.04, B + k, 4, B + k, { c: 'main', w: 3.2 }); A.dot(g, 2, B - k, { r: 5, hollow: true, c: v.l > .5 ? 'sec' : 'ink' }); A.dot(g, 2, B + k, { r: 5, hollow: true, c: 'main' }); A.dot(g, 2, B, { r: 6, c: 'ink' }); A.t(g, 3.3, B + k, 'f(0^+) = 1', { c: 'main', al: 'c', dy: 18 }); A.t(g, .8, B - k, 'f(0^−) = −1', { c: 'sec', al: 'c', dy: -17, a: v.l }); A.t(g, 2, B, 'f(0) = 0', { dx: 12, dy: 15, size: 16 });
        A.seg(g, .3, T + 73, 2, T, { c: v.l > .5 ? 'sec' : 'ink', w: 3.6, a: v.l > .5 ? 1 : .4 }); A.seg(g, 2, T, 3.7, T + 73, { c: 'main', w: 3.6 }); A.dot(g, 2, T, { r: 6.5, c: 'bad', a: v.l }); A.dot(g, 2, T, { r: 6.5, a: 1 - v.l }); A.t(g, 2, T, '尖角，没有导数', { c: 'ink', al: 'c', dy: -46, size: 16, a: v.l }); A.t(g, 3.25, T + 54, '斜率 1', { c: 'main', al: 'l', dx: 8, dy: 14, size: 16 }); A.t(g, .62, T + 60, 'F', { al: 'l', dx: 12, dy: -6, size: 20 }); }
      if (O.on) { // F = x² sin(1/x)，横坐标按 1/x 均匀取样
        const T = 178, B = 66, X = z => 2 + z * 6.2, U = 120, u = s => .32 / (1 + U * (1 - s)), P = z => z * z * S(1 / z), q = z => 2 * z * S(1 / z) - C(1 / z); [T, B].forEach(y => O.seg(g, g.x0, y, g.x1, y, { w: 1.3 })); [1, -1].forEach(sg => { O.par(g, s => { const z = sg * u(s); return [X(z), T + 620 * P(z)]; }, { n: 1600, w: 3 }); O.par(g, s => { const z = sg * u(s); return [X(z), B + 34 * q(z)]; }, { n: 1600, w: 1.6, c: 'bad' }); }); O.seg(g, 1.45, T, 2.55, T, { c: 'main', w: 4 }); O.dot(g, 2, T, { r: 6, c: 'main' }); O.dot(g, 2, B, { r: 6 }); O.t(g, 2, T, 'F′(0) = 0', { c: 'main', al: 'c', dy: -22 }); O.t(g, 3.7, T + 620 * P(.27), 'F', { al: 'c', dy: 20, size: 19 }); O.t(g, 3.85, B, 'g', { c: 'bad', al: 'c', dy: -16, size: 19 }); }
    }
  };

  /* 换元：每根条的面积都按积分算准，只换宽窄 */
  const FU = u => .55 + 1.05 * exp(-pow((u - 1.9) / 1.0, 2)), AF = (a, b) => quad(FU, a, b, 24), fi = x => x * x / 4, fi1 = x => x / 2, NB = 12, XB = even(0, 4, NB), UB = XB.map(fi), SB = XB.slice(1).map((b, i) => AF(UB[i], UB[i + 1]));
  const morph = (K, g, m, hot) => {
    XB.slice(1).forEach((b, i) => { const l = mix(XB[i], UB[i], m), r = mix(b, UB[i + 1], m); K.rect(g, l, 0, r, SB[i] / (r - l), { c: i === hot ? 'main' : 'sec', fill: i === hot ? .85 : .32, w: 1.2 }); });
    K.par(g, t => { const x = mix(.03, 4, t); return [mix(x, fi(x), m), FU(fi(x)) * fi1(x) / (1 - m + m * fi1(x))]; }, { w: 3.2 });
  };
  // 三把尺子：同一小步在每把尺子上有多长。lens 是三段长度，lab 是名字，rate 是两个放大倍数
  const rulers = (K, g, xs, lens, lab, rate) => { const Y = [2.3, 1.42, .54]; Y.forEach((y, i) => { K.seg(g, 0, y, 4.2, y, { w: 1.6 }); for (let j = 0; j <= 14; j++) K.seg(g, j * .3, y - .05, j * .3, y + .05, { w: 1 }); K.seg(g, xs[i], y, xs[i] + lens[i], y, { c: i === 2 ? 'main' : i ? 'sec' : 'third', w: 7 }); K.t(g, 0, y, lab[i][0], { al: 'r', dx: -8 }); K.t(g, xs[i] + lens[i] / 2, y, lab[i][1], { c: i === 2 ? 'main' : i ? 'sec' : 'third', al: 'c', dy: i === 2 ? 18 : -16, size: 16 }); if (i) { [0, 1].forEach(e => K.seg(g, xs[i - 1] + e * lens[i - 1], Y[i - 1] - .06, xs[i] + e * lens[i], y + .06, { c: 'ink2', dash: true, w: 1.3 })); K.t(g, max(xs[i] + lens[i], xs[i - 1] + lens[i - 1]), (Y[i - 1] + y) / 2, rate[i - 1], { dx: 14, dy: i === 1 ? -4 : 0 }); } }); };

  F['thm-subst-1'] = {
    view: { x: [-.42, 4.42], y: [-.46, 2.75] }, base: { m: 0, bar: 1, cu: 0, ru: 0, h: 1, A: 0, ln: 0, w: 1.5 },
    scenes: {
      knob: { from: { m: 0 }, p: { m: 1 }, ms: 2400, knob: { p: 'm', min: 0, max: 1, step: .02, label: x => (x < .04 ? '用 x 的尺子量' : x > .96 ? '用 u 的尺子量' : '正在换尺子') }, say: '条变宽就变矮，变窄就变高，面积一点没动', read: v => { const i = 9, l = mix(XB[i], UB[i], v.m), r = mix(XB[i + 1], UB[i + 1], v.m); return `黄条：宽 $${n2(r - l)}$，高 $${n2(SB[i] / (r - l))}$，面积一直是 $${SB[i].toFixed(3)}$`; } },
      s0: { from: { w: 1.6, A: 1, bar: 0 }, p: { bar: 0, A: 1, w: .3 }, ms: 1800, say: '弦的斜率 $A(u)$，走到 $u_0$ 就是 $f(u_0)$' },
      s1: { p: { bar: 0, ru: 1, h: 1 }, say: 'x 走一步，u 跟着走，F 再跟着走，倍数相乘' },
      s2: { from: { h: 1, ru: 1, bar: 0 }, p: { bar: 0, ru: 1, h: .3 }, ms: 1800, say: '步子缩小，两个倍数落到 $\\varphi\'$ 和 $f$ 上' },
      s3: { from: { m: 0, ru: 0, bar: 1 }, p: { m: 1 }, ms: 2200, say: '每根条都对得上，整块积分就能换着算' },
      off: { p: { bar: 0, ln: 1 }, say: '过了 π/2，cos x 变负，ln 就没有了' }
    },
    at: { stmt: 'knob', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'off', breaks: 'step-0', why: '第一步任取 $x_0$，就记 $u_0=\\varphi(x_0)\\in J$。取 $x_0\\ge\\frac\\pi2$，$\\cos x_0\\le0$ 跑到 $J$ 外面，$F(u_0)=\\ln u_0$ 没有定义，$A(u)$ 造不出来。' }],
    draw(g, v, H) {
      const A = lay(H, v.bar), Q = lay(H, v.A), R = lay(H, v.ru), L = lay(H, v.ln);
      if (A.on) { A.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); morph(A, g, v.m, 9); const i = 9, l = mix(XB[i], UB[i], v.m), r = mix(XB[i + 1], UB[i + 1], v.m); A.t(g, (l + r) / 2, 0, v.m < .1 ? 'dx' : v.m > .9 ? 'du' : '', { c: 'main', al: 'c', dy: 17 }); A.t(g, v.m < .5 ? 1.0 : 3.3, v.m < .5 ? 1.35 : 1.35, v.m < .1 ? 'f[φ(x)]φ′(x)' : v.m > .9 ? 'f(u)' : '', { al: 'c' }); A.t(g, 4.3, 0, v.m < .1 ? 'x' : v.m > .9 ? 'u' : '', { al: 'r', dy: 17, c: 'ink2' }); }
      if (Q.on) { const G = u => .35 + .42 * u + .3 * S(1.3 * u - .4), dG = u => .42 + .39 * C(1.3 * u - .4), a = 1.35, b = a + v.w, k = (G(b) - G(a)) / v.w; Q.axis(g, { marks: [[a, 'u_0', 'ink'], [b, 'u', 'ink']] }); Q.fn(g, G, { from: 0, to: 4.1, w: 3.2 }); Q.line(g, a, G(a), dG(a), { c: 'ink2', w: 2, len: 80, dash: true }); Q.seg(g, a - .8, G(a) - k * .8, b + .8, G(b) + k * .8, { c: 'main', w: 3.2 }); [a, b].forEach(z => { Q.dot(g, z, G(z), { r: 5.5 }); Q.seg(g, z, 0, z, G(z), { c: 'ink2', dash: true }); }); Q.t(g, 3.7, G(3.7), 'F(u)', { dy: -19, al: 'c' }); Q.t(g, 1.0, 2.2, '弦斜率 A(u) = ' + n2(k), { c: 'main', size: 16, dx: -40 }); Q.t(g, 1.0, 1.85, 'f(u_0) = ' + n2(dG(a)), { size: 16, dx: -40, c: 'ink2' }); }
      if (R.on) { const h = v.h, x0 = 1.05, k1 = 1.45 + .35 * h, k2 = .62 + .16 * h; rulers(R, g, [x0, x0 - .1, x0 + .1], [h, h * k1, h * k1 * k2], [['x', 'h'], ['u', 'Δu'], ['F', 'ΔF']], [h < .5 ? '× φ′(x_0)' : '× Δu/h', h < .5 ? '× f(u_0)' : '× A']); }
      if (L.on) { const X = x => .1 + x / PI * 3.9, y0 = 1.95, k = .55; L.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); L.rect(g, X(PI / 2), g.y0, X(PI), g.y1, { c: 'bad', fill: .16, line: false }); L.fn(g, z => { const c = C((z - .1) / 3.9 * PI); return c > .004 ? y0 + k * log(c) : NaN; }, { from: X(.001), to: X(PI / 2), w: 3.4 }); L.fn(g, z => y0 + .62 * C((z - .1) / 3.9 * PI), { from: X(0), to: X(PI), w: 2, c: 'sec', dash: true });[[0, '0'], [PI / 2, 'π/2'], [PI, 'π']].forEach(p => L.t(g, X(p[0]), y0, p[1], { al: p[0] > 3 ? 'r' : 'c', dy: p[0] > 1 && p[0] < 2 ? -15 : 17, dx: p[0] > 1 && p[0] < 2 ? 16 : 0, c: 'ink2' })); L.t(g, X(.72), .7, 'ln cos x', { up: true, al: 'c' }); L.t(g, X(.95), y0 + .62 * C(.95), 'cos x', { up: true, c: 'sec', dx: 8, dy: -8 }); L.t(g, X(2.45), .7, '这一半没有定义', { c: 'bad', al: 'c' }); }
    }
  };

  /* 第二类换元：去 t 那边算，再沿原路回来 */
  const ps = t => .18 + .32 * t + .115 * t * t, ps1 = t => .32 + .23 * t, inv = x => (-.32 + sqrt(.1024 - .46 * (.18 - x))) / .23;
  F['thm-subst-2'] = {
    view: { x: [-.5, 4.42], y: [-.42, 2.75] }, base: { t: 2.6, go: 1, back: 1, mono: 0, tan: 0, inv: 0, ru: 0, m: 1, cu: 0, h: 1 },
    scenes: {
      run: { from: { t: .6 }, p: { t: 2.7 }, ms: 2200, drag: true, say: '每个 x 只配一个 t，去得了也回得来', read: v => `$t=${n2(v.t)}$ 去到 $x=${n2(ps(v.t))}$，从这个 $x$ 回来还是 $t=${n2(inv(ps(v.t)))}$` },
      s0: { p: { go: 0, back: 0, mono: 1 }, say: '真要有一段是平的，那里 $\\psi\'$ 就得是 0' },
      s1: { p: { t: 2.5, go: 0, back: 1 }, say: '一直往上走，横着拉一条线只碰得到一个点' },
      s2: { p: { t: 2.5, go: 0, back: 0, tan: 1 }, say: '同一条切线，横竖对调着读，斜率就成了倒数' },
      s3: { from: { h: 1, ru: 1, m: 0 }, p: { m: 0, ru: 1, h: .4 }, ms: 1600, say: '先除以 $\\psi\'$，再乘以 $\\psi\'$，剩下 $f(x)$' },
      cusp: { p: { m: 0, cu: 1 }, say: '去的时候平了一下，回来就撞上一个尖' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'cusp', breaks: 'step-2', why: '第一步只靠它排除平段，$t^3$ 没有平段，还过得去。到这里 $\\psi\'(0)=0$，反函数 $t=\\sqrt[3]x$ 在 $0$ 处切线是竖的，不可导，$\\frac1{\\psi\'(t)}$ 写不出来。' }],
    grab: { p: 't', at: v => [v.t, ps(v.t)], range: [.1, 3.85], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), R = lay(H, v.ru), K = lay(H, v.cu), t = v.t, x = ps(t);
      if (A.on) {
        A.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); A.seg(g, 0, g.y0, 0, g.y1, { w: 1.3 }); A.fn(g, ps, { from: 0, to: 4.05, w: 3.2, a: 1 - v.mono });
        if (v.mono > .01) { const f = z => (z < 1.5 ? .2 + .55 * z - .0 * z : z < 2.6 ? 1.025 : 1.025 + .55 * (z - 2.6) + .1 * pow(z - 2.6, 2)); A.fn(g, f, { from: 0, to: 4.05, w: 3.2, a: v.mono }); A.seg(g, 1.5, 1.025, 2.6, 1.025, { c: 'main', w: 5.5, a: v.mono }); [[1.5, 't_1'], [2.6, 't_2']].forEach(p => { A.seg(g, p[0], 0, p[0], 1.025, { dash: true, c: 'ink2', a: v.mono }); A.t(g, p[0], 0, p[1], { al: 'c', dy: 17, a: v.mono }); }); A.t(g, 2.05, 1.025, 'ψ′ = 0，不许', { c: 'main', al: 'c', dy: -18, a: v.mono }); }
        else {
          if (v.go > .01) { A.arrow(g, t, .06, t, x - .08, { c: 'sec', w: 3, a: v.go }); A.arrow(g, t - .08, x, .06, x, { c: 'sec', w: 3, a: v.go }); A.t(g, t, x * .45, 'ψ', { c: 'sec', dx: 10, a: v.go * cl(t * 2 - 2, 0, 1), size: 20 }); }
          if (v.back > .01) { const o = v.go > .5 ? .13 : 0; A.arrow(g, .06, x - o, t - .1 - o, x - o, { c: 'main', w: 3, a: v.back }); A.arrow(g, t - o * .8, x - .1 - o, t - o * .8, .05, { c: 'main', w: 3, a: v.back }); A.t(g, t * .45, x - o, 'ψ^{−1}', { c: 'main', al: 'c', dy: 17, a: v.back * cl(t * 2 - 2.6, 0, 1), size: 20 }); }
          if (v.tan > .01) { const k = ps1(t), d = .9; A.line(g, t, x, k, { c: 'main', w: 3.4, len: 90, a: v.tan }); A.seg(g, t, x, t + d, x, { c: 'sec', w: 2.6, a: v.tan }); A.seg(g, t + d, x, t + d, x + k * d, { c: 'third', w: 2.6, a: v.tan }); A.t(g, t + d / 2, x, 'dt', { c: 'sec', al: 'c', dy: 15, a: v.tan }); A.t(g, t + d, x + k * d / 2, 'dx', { c: 'third', dx: 8, a: v.tan }); A.t(g, .3, 2.5, 'dx/dt = ' + n2(k), { a: v.tan, size: 16 }); A.t(g, .3, 2.12, 'dt/dx = ' + n2(1 / k), { a: v.tan, size: 16, c: 'main' }); A.seg(g, t, 0, t, x, { c: 'ink2', dash: true, a: v.tan }); A.seg(g, 0, x, t, x, { c: 'ink2', dash: true, a: v.tan }); }
          A.t(g, t, 0, 't', { al: 'c', dy: 17 }); A.t(g, 0, x, 'x', { al: 'r', dx: -9 }); A.dot(g, t, x, { r: H.pin ? 5.5 : 8 });
        }
        if (!(v.tan > .5)) A.t(g, v.mono > .5 ? 3.5 : 3.3, v.mono > .5 ? 1.6 : ps(3.3), 'x = ψ(t)', { al: 'r', dx: v.mono > .5 ? -4 : -20, dy: v.mono > .5 ? -8 : -10 });
      }
      if (R.on) { const h = v.h; rulers(R, g, [1.1, .95, 1.1], [h * 1.1, h * 1.9, h * 1.1 * .8], [['x', 'dx'], ['t', 'dt'], ['Φ', 'dΦ']], ['÷ ψ′(t)', '× f·ψ′(t)']); }
      if (K.on) { const y1 = 1.3, y2 = .45, k = .85; K.seg(g, 2.05, .1, 2.05, 2.6, { w: 1, a: .5 }); K.seg(g, -.3, y1, 1.9, y1, { w: 1.3 }); K.fn(g, z => y1 + k * pow((z - .8) / .9, 3), { from: -.15, to: 1.75, w: 3.2 }); K.seg(g, .35, y1, 1.25, y1, { c: 'bad', w: 4 }); K.dot(g, .8, y1, { c: 'bad', r: 6 }); K.t(g, .8, 2.45, 'x = t^3', { al: 'c' }); K.t(g, .8, y1, 'ψ′(0) = 0', { c: 'bad', al: 'c', dy: 20, size: 16 }); K.seg(g, 2.2, y2, 4.42, y2, { w: 1.3 }); K.fn(g, z => y2 + 1.45 * pow(abs((z - 3.3) / 1.05), 2 / 3), { from: 2.25, to: 4.35, w: 3.2 }); K.dot(g, 3.3, y2, { c: 'bad', r: 6.5 }); K.t(g, 3.3, 2.45, 'x^{2/3}', { al: 'c' }); K.t(g, 3.3, y2, '尖点，不可导', { c: 'bad', al: 'c', dy: 18, size: 16 }); K.t(g, 3.3, y2, '0', { al: 'c', dy: 34, c: 'ink2', a: 0 }); }
    }
  };

  /* 三角代换：根号是直角三角形的第三条边 */
  const RA = 1.95;
  F['meth-trig-sub'] = {
    view: { x: [-2.9, 2.9], y: [-.42, 2.25], eq: true }, base: { t: .62, tri: 1, arc: 0, neg: 0 },
    scenes: {
      drag: { from: { t: .15 }, p: { t: .66 }, ms: 1800, drag: true, say: '根号就是那条黄边，不用算，看着就是 $a\\cos t$', read: v => `取 $a=1$：$x=\\sin t=${n2(S(v.t))}$，$\\sqrt{1-x^2}=\\cos t=${n2(C(v.t))}$` },
      s0: { from: { t: -1.4 }, p: { t: 1.4, arc: 1, tri: .001 }, ms: 2800, say: 't 从头走到尾，x 把 $(-a,a)$ 扫一遍，不重不漏' },
      s1: { from: { t: .7 }, p: { t: -.7 }, ms: 1800, say: 't 变负了，黄边还是正的，根号照样等于它' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1' }, grab: { p: 't', at: v => [RA * S(v.t), RA * C(v.t)], range: [-1.45, 1.45], set: (x, y) => Math.atan2(x, max(y, .01)) },
    draw(g, v, H) {
      const t = v.t, x = RA * S(t), y = RA * C(t), T = lay(H, v.tri), sg = t < 0 ? -1 : 1; H.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); H.seg(g, 0, 0, 0, g.y1, { w: 1.3, dash: true }); H.ring(g, 0, 0, RA, { from: 0, to: PI, w: 2, a: .6 }); [[-RA, '−a'], [RA, 'a'], [0, 'O']].forEach(p => H.t(g, p[0], 0, p[1], { al: 'c', dy: 17, c: 'ink2' }));
      T.par(g, s => [[0, 0], [x, 0], [x, y]][round(s * 2)], { n: 2, c: 'sec', fill: .28 }); H.seg(g, 0, 0, x, y, { c: 'ink', w: 3 }); H.seg(g, 0, 0, x, 0, { c: 'sec', w: 5 }); H.seg(g, x, 0, x, y, { c: 'main', w: 5 }); H.par(g, s => [.48 * S(t * s), .48 * C(t * s)], { c: 'ink2', w: 1.8 }); H.t(g, .66 * S(t / 2), .66 * C(t / 2), 't', { al: 'c', dy: -3, a: cl(abs(t) * 5 - 1, 0, 1) });
      T.t(g, x / 2, y / 2, 'a', { al: sg > 0 ? 'r' : 'l', dx: -8 * sg, dy: -8 }); T.t(g, x / 2, 0, 'x', { c: 'sec', al: 'c', dy: 17, a: abs(x) > .5 ? 1 : 0 }); { const xo = sg * (sqrt(RA * RA - y * y / 4) + .16); T.seg(g, x + sg * .06, y / 2, xo, y / 2, { c: 'main', w: 1.3, dash: [3, 4], a: cl(y * 3 - 2, 0, 1) }); T.t(g, xo, y / 2, '√(a^2−x^2)', { c: 'main', al: sg > 0 ? 'l' : 'r', dx: 3 * sg, size: 15, a: cl(y * 3 - 2, 0, 1) }); } if (v.arc > .5) H.t(g, x, 0, 'x', { c: 'sec', al: 'c', dy: 17 }); H.dot(g, x, y, { r: H.pin ? 5.5 : 8 });
    }
  };

  /* 分段积分：右边整体抬一下，两头接上 */
  F['meth-s41-piecewise-anti'] = {
    view: { x: [-.42, 4.42], y: [-.5, 2.75] }, base: { c: 0, tan: 0, all: 0, x0: 2 },
    scenes: {
      drag: { from: { c: .85 }, p: { c: 0 }, ms: 1900, drag: true, say: '上下拖右半边，两头对上那一刻才算数', read: v => (abs(v.c) < .02 ? '接上了，右边的常数由左边定死' : `$x_0$ 处还差 $${n2(abs(v.c))}$，这样拼不是原函数`) },
      s0: { p: { c: .7 }, say: '各段自己求，离开 $x_0$ 的地方都没问题' },
      s1: { from: { c: .7 }, p: { c: 0 }, ms: 1400, say: '右边整体挪一下，让两头碰到一起' },
      s2: { p: { c: 0, tan: 1 }, say: '两边的斜率都奔着 $f(x_0)$ 去，切线对得上' },
      s3: { p: { c: 0, all: 1 }, say: '每一点的斜率都是 f，粘好的就是原函数' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' }, grab: { p: 'c', at: v => [3.2, F2(3.2) + 1.2 + v.c], range: [-.8, 1], set: (x, y) => { const z = y - F2(3.2) - 1.2; return abs(z) < .07 ? 0 : z; } },
    draw(g, v, H) { const y0 = 1.2, a = v.x0, p = F2(a) + y0, ok = abs(v.c) < .02; H.axis(g, { marks: [[a, 'x_0', 'ink']] }); H.seg(g, a, 0, a, max(p, p + v.c), { c: 'ink2', dash: true }); H.fn(g, x => F2(x) + y0, { from: 0, to: a, w: 3.4, c: v.all > .5 ? 'main' : 'sec' }); H.fn(g, x => F2(x) + y0 + v.c, { from: a, to: 4, w: 3.4, c: 'main' }); if (!ok) { H.seg(g, a, p, a, p + v.c, { c: 'ink', w: 3.4 }); H.dot(g, a, p, { r: 5.5, c: 'sec' }); H.dot(g, a, p + v.c, { r: 5.5, hollow: true, c: 'main' }); } else H.dot(g, a, p, { r: 6 }); if (v.tan > .01) { const k = f2(a); H.seg(g, a - .75, p - .75 * k, a, p, { c: 'ink', w: 3, a: v.tan }); H.seg(g, a, p, a + .75, p + .75 * k, { c: 'ink', w: 3, a: v.tan }); H.t(g, a + .3, p, '斜率 f(x_0)', { dy: -10, dx: 8, a: v.tan, size: 16 }); } if (!H.pin && v.tan < .5) H.dot(g, 3.2, F2(3.2) + y0 + v.c, { r: 8 }); H.t(g, .35, F2(.35) + y0, v.all > .5 ? 'F' : 'F_1', { c: v.all > .5 ? 'main' : 'sec', dy: -20, al: 'c' }); if (v.all < .5) H.t(g, 3.8, F2(3.8) + y0 + v.c, 'F_2', { c: 'main', dy: -20, al: 'c' }); }
  };

  F['prop-indefinite'] = { conds: [{ breaks: 'step-3', why: '$k=0$ 时除不了 $k$，$C_1=\\frac Ck$ 取不出来，$kC_1$ 只剩 $0$ 一个值，右边缩成一个函数。' }, { breaks: 'step-2', why: '开头要取 $f,g$ 各自的原函数 $F_0,G_0$，$\\pm\\sgn x$ 都没有，第一句就落空。' }] };
})();

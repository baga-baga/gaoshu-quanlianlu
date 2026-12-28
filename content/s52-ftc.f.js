/* 主图：5.2 微积分基本定理与定积分的计算。写法见 v3/FIGS.md */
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
  // 上下两格的图：纵坐标直接用像素高（0 到 250），上格画 f，下格画累积出来的那条
  const TV = { x: [-.42, 4.42], y: [0, 250] }, n2 = x => (abs(x) < .005 ? 0 : x).toFixed(2), even = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
  const base = (g, H, y, marks) => { H.seg(g, g.x0, y, g.x1, y, { c: 'muted', w: 1.3 }); (marks || []).forEach(p => { H.seg(g, p[0], y - 4, p[0], y + 4, { c: 'muted', w: 1.3 }); H.t(g, p[0], y, p[1], { dy: 17, al: 'c', c: p[2] || 'ink2' }); }); };
  // 过 (x, y) 的切线，斜率按两格各自的比例尺换算好再给
  const tan = (g, H, x, y, k, q) => H.line(g, x, y, k, Object.assign({ c: 'main', w: 3.4, len: 52 }, q));

  /* 积分上限函数 */
  const f1 = t => .2 + 1.2 * S(1.05 * t + .3), P1 = x => .2 * x + 1.2 / 1.05 * (C(.3) - C(1.05 * x + .3)), Z1 = root(f1, 2, 3.6);
  F['def-upper-limit-fn'] = {
    view: TV, tall: 250, base: { x: 2.1 },
    scenes: { run: { from: { x: .1 }, p: { x: 2.1 }, ms: 2200, drag: true, say: '拖动 x，上面的面积就是下面的高度', read: v => v.x > Z1 + .03 ? `面积 $${n2(P1(v.x))}$，后来加的是负的，曲线往下走` : `上面的面积 $${n2(P1(v.x))}$，下面的点就这么高` } },
    at: { stmt: 'run' }, grab: { p: 'x', at: v => [v.x, 160 + 42 * f1(v.x)], range: [.02, 3.98], wide: true },
    draw(g, v, H) {
      const T = 160, k = 42, B = 28, q = 27, x = v.x, z = min(x, Z1), F1 = t => T + k * f1(t), G = t => B + q * P1(t);
      H.area(g, F1, 0, z, { h: () => T, fill: .5 }); if (x > Z1) H.area(g, F1, Z1, x, { h: () => T, c: 'sec', fill: .5 });
      base(g, H, T, [[0, 'a'], [4, 'b']]); H.fn(g, F1, { from: 0, to: 4, w: 3.2 }); H.t(g, .25, F1(.25), 'f(t)', { dy: -20, al: 'c' });
      base(g, H, B, [[0, 'a'], [4, 'b']]); H.fn(g, G, { from: 0, to: 4, w: 2, a: .3 }); H.fn(g, G, { from: 0, to: x, w: 3.2 }); H.seg(g, x, F1(x), x, G(x), { c: 'ink2', dash: true });
      H.seg(g, x, B, x, G(x), { c: 'main', w: 5 }); H.dot(g, x, G(x), { c: 'main', r: 6.5 }); H.dot(g, x, F1(x), { r: 7.5 }); H.t(g, x, B, 'x', { al: 'c', dy: 17 }); H.t(g, x, G(x), 'Φ(x)', { c: 'main', dx: x > 3.2 ? -10 : 10, al: x > 3.2 ? 'r' : 'l', dy: x > Z1 - .3 && x < 3.2 ? -14 : 10 });
    }
  };

  /* 积分上限函数连续 */
  const st = [[0, 1.3, 1.15], [1.3, 2.5, .35], [2.5, 4, 1.6]], sf = t => (t < 1.3 ? 1.15 : t < 2.5 ? .35 : 1.6), SP = x => st.reduce((s, p) => s + p[2] * max(0, min(x, p[1]) - p[0]), 0), SM = 1.6;
  F['thm-upper-limit-cont'] = {
    view: TV, tall: 250, base: { x: 4, m: 0, str: 0, x1: 2.1, w: .8, wed: 0, all: 1 },
    scenes: {
      run: { from: { x: .1 }, p: { x: 3.2 }, ms: 2400, drag: true, say: '上面断了两次，下面那条一次也没断', read: v => `$x=${n2(v.x)}$，面积 $${n2(SP(v.x))}$，过断口时没有跳` },
      s0: { p: { m: 1, all: 0 }, say: '先找一个 M，把 f 整条罩住' },
      s1: { p: { m: 1, str: 1, all: 0 }, say: '窄条关在高 M 的长方形里，涨不过 M 乘宽' },
      s2: { p: { wed: 1, all: 0 }, say: '曲线困在两条斜率 ±M 的线中间，断不开' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' }, grab: { p: 'x', at: v => [v.x, 154 + 46 * sf(v.x)], range: [.02, 3.98], wide: true },
    draw(g, v, H) {
      const T = 154, k = 46, B = 28, q = 18, Y = t => T + k * sf(t), G = t => B + q * SP(t), x = v.x, x2 = v.x1 + v.w;
      st.forEach(p => { const b = min(p[1], x); if (b > p[0]) H.rect(g, p[0], T, b, T + k * p[2], { fill: .4, line: false, a: v.all }); });
      if (v.str > .01) { H.rect(g, v.x1, T, x2, T + k * SM, { c: 'main', fill: .12, w: 2, a: v.str }); st.forEach(p => { const a = max(p[0], v.x1), b = min(p[1], x2); if (b > a) H.rect(g, a, T, b, T + k * p[2], { c: 'sec', fill: .6, line: false, a: v.str }); }); [[v.x1, 'x_1'], [x2, 'x_2']].forEach(p => { H.seg(g, p[0], T, p[0], G(p[0]), { dash: true, c: 'ink2', a: v.str }); H.t(g, p[0], B, p[1], { al: 'c', dy: 17, a: v.str }); }); H.seg(g, x2, G(v.x1), x2, G(x2), { c: 'sec', w: 5, a: v.str }); H.seg(g, v.x1, G(v.x1), x2, G(v.x1) + q * SM * v.w, { c: 'main', w: 2.4, a: v.str }); H.t(g, x2, G(v.x1) + q * SM * v.w, '斜率 M', { c: 'main', al: 'r', dx: 4, dy: -14, a: v.str, size: 16 }); }
      base(g, H, T, [[0, 'a'], [4, 'b']]); base(g, H, B, v.str > .5 ? [[0, 'a'], [4, 'b']] : [[0, 'a'], [4, 'b']]);
      if (v.m > .01) { H.seg(g, g.x0, T + k * SM, g.x1, T + k * SM, { c: 'main', w: 2.4, a: v.m }); H.t(g, .5, T + k * SM, 'M', { c: 'main', dy: -14, size: 19, a: v.m }); }
      st.forEach((p, i) => { H.seg(g, p[0], T + k * p[2], p[1], T + k * p[2], { c: 'ink', w: 3.2 }); H.dot(g, p[0], T + k * p[2], { r: 4.5 }); if (i < 2) H.dot(g, p[1], T + k * p[2], { r: 4.5, hollow: true }); });
      if (v.wed > .01) { const c = 2.5, y = G(c), L = 1.35; H.par(g, t => [[c, y], [c + L, y + q * SM * L], [c + L, y - q * SM * L], [c, y], [c - L, y + q * SM * L], [c - L, y - q * SM * L], [c, y]][round(t * 6)], { n: 6, fill: .22, c: 'main', a: v.wed }); [1, -1].forEach(s => H.seg(g, c - L, y - s * q * SM * L, c + L, y + s * q * SM * L, { c: 'main', w: 2.2, a: v.wed })); }
      H.fn(g, G, { from: 0, to: 4, w: 2, a: v.all * .3 }); H.fn(g, G, { from: 0, to: v.all > .5 ? x : 4, w: 3.2 });
      if (v.wed > .01) { H.dot(g, 2.5, G(2.5), { r: 6, a: v.wed }); H.t(g, 2.5, B, 'x_0', { al: 'c', dy: 17, a: v.wed }); }
      if (v.all > .01) { H.seg(g, x, B, x, G(x), { c: 'main', w: 5, a: v.all }); H.dot(g, x, G(x), { c: 'main', r: 6.5, a: v.all }); H.dot(g, x, Y(x), { r: 7, a: v.all }); H.t(g, x, B, 'x', { al: 'c', dy: 17, a: v.all }); }
      H.t(g, .55, G(.55), 'Φ', { dy: -20, al: 'c', size: 19 });
    }
  };

  /* 微积分基本定理 */
  const f2 = t => 1 + .9 * S(1.2 * t - .9), I2 = (a, b) => (b - a) + .75 * (C(1.2 * a - .9) - C(1.2 * b - .9)), av = (x, h) => abs(h) < 1e-6 ? f2(x) : I2(x, x + h) / h, X0 = 1.05;
  const dl = (x, e) => { let d = 0; while (d < 3 && abs(f2(x + d) - f2(x)) < e && abs(f2(x - d) - f2(x)) < e) d += .005; return d - .005; };
  F['thm-ftc1'] = {
    view: { x: [-.42, 4.42], y: [-.52, 2.5] }, base: { h: .5, x: X0, m: 1, avg: 1, err: 0, eps: 0, e: .42, box: 0, xi: 0, left: 1, sg: 0, tg: 1 },
    scenes: {
      drag: { from: { h: 1.8 }, p: { h: .6 }, ms: 1900, drag: true, say: '把右边那条线拖近，看窄条的平均高度', read: v => `窄条面积 ÷ 宽 $=${n2(av(X0, v.h))}$，左边那条的高 $f(x_0)=${n2(f2(X0))}$` },
      s0: { p: { h: 1.2, avg: 0, err: 1, left: .5 }, say: '误差就是曲线比 $f(x_0)$ 高出来的那块，再除以 h' },
      s1: { from: { e: .75 }, p: { h: 0, avg: 0, eps: 1, e: .4, left: 0 }, ms: 1400, say: '$t$ 离 $x_0$ 不到 $\\delta$，曲线就跑不出黄带' },
      s2: { p: { h: .24, avg: 0, eps: .7, e: .4, err: 1, box: 1, left: 0 }, say: '误差那块关在上下各 $\\varepsilon$、宽 $h$ 的盒子里' },
      s3: { from: { h: 1.6 }, p: { h: .04, left: 1 }, ms: 2400, say: 'h 缩没了，平均高度落到 $f(x_0)$ 上' },
      s4: { from: { x: X0, h: .6 }, p: { x: 0, h: .35, left: 0 }, ms: 1600, say: '点在端头 a，就只有右边能取，照样成立' },
      s5: { from: { h: 1.7 }, p: { h: .5, xi: 1 }, ms: 2300, say: '平均高度就是某个 $f(\\xi)$，$\\xi$ 被夹着往 $x$ 挤' },
      noCont: { p: { m: 0, sg: 1 }, say: '0 处一个尖角，左右斜率是 −1 和 1' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4', 'step-5': 's5' },
    conds: [{ scene: 'noCont', breaks: 'step-1', why: '$0$ 的任何邻域里都有 $f=-1$ 和 $f=1$，离 $f(0)=0$ 差整整 $1$，取 $\\varepsilon=\\frac12$ 就没有 $\\delta$。' }],
    grab: { p: 'h', at: v => [v.x + v.h, f2(v.x + v.h)], range: [.03, 2.6], set: x => x - X0, wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), D = lay(H, v.sg), x = v.x, h = v.h, y0 = f2(x);
      if (A.on) {
        const far = h > .42; H.axis(g, { a: v.m, marks: [[4, 'b']].concat(x > .3 ? [[0, 'a']] : []) });
        if (x > .02) A.area(g, f2, 0, x, { c: 'sec', fill: .28, a: v.left });
        if (h > .001 && v.err < .9) A.area(g, f2, x, x + h, { fill: .42, a: 1 - v.err }); if (h > .001) A.area(g, f2, x, x + h, { h: () => y0, fill: .7, a: v.err });
        if (v.eps > .01) { A.band(g, y0 - v.e, y0 + v.e, { c: 'main', a: v.eps, fill: .16 }); const d = dl(x, v.e); A.strip(g, x - d, x + d, { c: 'third', a: v.eps, fill: .2 }); A.fn(g, f2, { from: x - d, to: x + d, w: 7, c: 'third', a: v.eps * .5 }); A.t(g, 4.4, y0 + v.e, 'f(x_0)+ε', { c: 'main', al: 'r', dy: -12, a: v.eps, size: 16 }); A.t(g, 4.4, y0 - v.e, 'f(x_0)−ε', { c: 'main', al: 'r', dy: -12, a: v.eps, size: 16 }); A.t(g, x + d, 0, 'x_0+δ', { c: 'third', dy: 17, dx: 2, a: v.eps * (v.box > .5 ? 0 : 1), size: 16 }); }
        if (v.box > .01) A.rect(g, x, y0 - v.e, x + h, y0 + v.e, { c: 'main', fill: 0, w: 2.6, a: v.box });
        A.fn(g, f2, { from: 0, to: 4, w: 3.2 });
        A.seg(g, 0, y0, x + (v.avg > .5 ? h + .06 : 1.4), y0, { c: 'ink', dash: true, a: v.eps > .5 && !v.box ? .7 : 1 }); A.seg(g, x, 0, x, y0, { c: 'ink', w: 2.2 }); if (h > .001) A.seg(g, x + h, 0, x + h, f2(x + h), { c: 'ink', w: 2.2 });
        const m = av(x, h); if (v.avg > .01) { A.rect(g, x, 0, x + h, m, { fill: 0, w: 2.6, a: v.avg }); if (h < .1) A.seg(g, x - .5, m, x + .6, m, { c: 'main', w: 3.4, a: v.avg }); else A.t(g, x + h, m, v.xi > .5 ? 'f(ξ)' : '平均高度', { c: 'main', dx: 8, dy: m > f2(x + h) - .06 ? -14 : 12, a: v.avg, size: 16 }); }
        if (v.xi > .01) { const xi = root(t => f2(t) - m, x, x + min(h, .98)); A.dot(g, xi, m, { c: 'main', r: 6.5, a: v.xi }); A.seg(g, xi, m, xi, 0, { c: 'main', dash: true, a: v.xi }); A.t(g, xi, 0, 'ξ', { c: 'main', al: 'c', dy: 17, a: v.xi }); }
        A.dot(g, x, y0, { r: 5.5 }); if (h > .001) A.dot(g, x + h, f2(x + h), { r: v.avg > .5 && !H.pin ? 7.5 : 5.5 });
        A.t(g, x, 0, v.xi > .5 ? 'x' : x < .05 ? 'a' : 'x_0', { al: v.xi > .5 ? 'r' : 'c', dy: 17, dx: v.xi > .5 ? 2 : 0 }); if (h > .2 && !(v.box > .5)) A.t(g, x + h, 0, (v.xi > .5 ? 'x' : x < .05 ? 'a' : 'x_0') + '+h', { dy: 17, dx: h > .42 ? -14 : -4 });
        A.t(g, x / 2, y0 * .3, 'Φ(x_0)', { c: 'sec', al: 'c', a: v.left > .9 && x > .9 && v.xi < .5 ? 1 : 0 });
      }
      if (D.on) { // sgn 与 |x| − 2，横坐标 −2 到 2 摆在 0 到 4 上
        const T = 1.98, B = 1.14, r = .36; D.seg(g, g.x0, T, g.x1, T, { w: 1.3 }); D.seg(g, 0, T - r, 2, T - r, { c: 'ink', w: 3.2 }); D.seg(g, 2, T + r, 4, T + r, { c: 'ink', w: 3.2 }); D.dot(g, 2, T - r, { r: 4.5, hollow: true }); D.dot(g, 2, T + r, { r: 4.5, hollow: true }); D.dot(g, 2, T, { r: 5 }); D.t(g, 1.2, T + r, 'f(t) = sgn t', { al: 'c', dy: 4, up: true });
        const p = t => B - .84 + .42 * abs(t - 2); D.seg(g, g.x0, B, g.x1, B, { w: 1.3 }); D.fn(g, p, { from: 0, to: 4, w: 3.2 }); D.dot(g, 2, p(2), { c: 'bad', r: 6.5 }); D.t(g, 1.1, p(1.1), '斜率 −1', { c: 'bad', al: 'r', dx: -4, dy: 20, size: 16 }); D.t(g, 2.9, p(2.9), '斜率 1', { c: 'bad', dx: 6, dy: 20, size: 16 }); D.t(g, 2, p(2), 'Φ(x) = |x| − 2', { al: 'c', dy: 20 });
      }
    }
  };

  /* 间断点处的单侧导数 */
  const f3 = t => (t < 2 ? .3 + .09 * S(2 * t) : 1.35 + .16 * C(1.6 * (t - 2))), P3 = x => quad(f3, 0, min(x, 1.99999), 160) + (x > 2 ? quad(f3, 2.00001, x, 160) : 0), LB = f3(1.9999), RA = f3(2.0001);
  F['prop-s52-jump-corner'] = {
    view: TV, tall: 250, base: { h: 1, s: 2.35, m: 1, str: 0, tr: 1, tl: 1, gone: 0, os: 0 },
    scenes: {
      corner: { p: { tl: 1, tr: 1 }, say: '上面跳一下，下面就拐一个尖，两边斜率各认各的' },
      s0: { p: { str: 1, tl: 0, tr: 0, s: 2.35 }, say: '先躲开坏点，从 s 量起，条里 f 都贴着 A' },
      s1: { from: { s: 2.4, str: 1 }, p: { str: 1, tl: 0, tr: 0, s: 2 }, ms: 1600, say: 's 滑回 $x_0$，面积连续地补上，坏点没份量' },
      s2: { from: { h: 1 }, p: { tl: 0, tr: 1, h: .4 }, ms: 1000, say: '右边的斜率就是右极限 A' },
      s3: { p: { tl: 1, tr: 1 }, say: '跳多少，左右斜率就差多少，成了尖角' },
      osc: { p: { m: 0, os: 1, tl: 0, tr: 0 }, say: '往 0 再凑近一千倍、一千倍，斜率还在晃' }
    },
    at: { stmt: 'corner', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'osc', breaks: 'step-0', why: '$\\sin(\\ln t)$ 在 $0$ 右边一直在 $-1$ 和 $1$ 之间晃，没有 $A$ 可以贴，$\\delta$ 选不出来。' }],
    draw(g, v, H) {
      const A = lay(H, v.m), O = lay(H, v.os), T = 158, k = 46, B = 26, q = 29, Y = t => T + k * f3(t), G = t => B + q * P3(t), E = 2.95;
      if (A.on) {
        if (v.str > .01) { A.area(g, Y, v.s, E, { h: () => T, fill: .5, a: v.str }); A.t(g, v.s, T, 's', { c: 'main', al: 'c', dy: 17, a: v.str * (v.s > 2.1 ? 1 : 0) }); A.t(g, E, T, 'x_0+h', { al: 'c', dy: 17, dx: 12, a: v.str }); }
        base(g, A, T, [[2, 'x_0', 'ink']]); base(g, A, B, [[0, 'a'], [2, 'x_0', 'ink'], [4, 'b']]);
        A.fn(g, Y, { from: 0, to: 1.999, w: 3.2 }); A.fn(g, Y, { from: 2.001, to: 4, w: 3.2 }); A.dot(g, 2, T + k * LB, { r: 5, hollow: true, c: v.tl > .5 ? 'sec' : 'ink' }); A.dot(g, 2, T + k * RA, { r: 5, hollow: true, c: 'main' }); A.dot(g, 2, T + k * .8, { r: 5 }); A.t(g, 2, T + k * LB, 'B', { c: 'sec', al: 'r', dx: -10, dy: -15, a: v.tl }); A.t(g, 2, T + k * RA, 'A', { c: 'main', al: 'r', dx: -10 });
        const gp = []; for (let i = 0; i <= 80; i++) gp.push([i / 20, G(i / 20)]); A.par(g, t => gp[round(t * 80)], { n: 80, w: 3.2 });
        A.seg(g, 2, G(2), 3.15, G(2) + q * RA * 1.15, { c: 'main', w: 4, a: v.tr }); A.seg(g, 2, G(2), .75, G(2) - q * LB * 1.25, { c: 'sec', w: 4, a: v.tl }); A.t(g, 3.15, G(2) + q * RA * 1.15, '斜率 A', { c: 'main', al: 'r', dx: -14, dy: -10, a: v.tr }); A.t(g, .8, G(.8), '斜率 B', { c: 'sec', al: 'c', dy: -18, a: v.tl });
        if (v.str > .01) { A.seg(g, E, G(v.s), E, G(E), { c: 'main', w: 5, a: v.str }); A.seg(g, v.s, G(v.s), E, G(v.s), { c: 'ink2', dash: true, a: v.str }); }
        A.dot(g, 2, G(2), { r: 6 });
      }
      if (O.on) { // f = sin(ln t)，Φ(x)/x = (1/2)(sin ln x − cos ln x)；横轴按十倍十倍缩小
        const D = 9, w = s => .25 + 3.6 * (1 - s), y0 = 128, L = s => -s * D * log(10), rt = l => (S(l) - C(l)) / 2; base(g, O, y0, []); [0, 3, 6, 9].forEach(d => { const x = w(d / D); O.seg(g, x, y0 - 4, x, y0 + 4, { w: 1.3 }); O.t(g, x, 26, d ? '10^{−' + d + '}' : '1', { al: 'c', c: 'ink2' }); });
        O.par(g, s => [w(s), y0 + 70 * S(L(s))], { n: 700, w: 2, c: 'sec', a: .7 }); [1, -1].forEach(s => O.seg(g, w(1), y0 + s * 70 * Math.SQRT1_2, w(0), y0 + s * 70 * Math.SQRT1_2, { c: 'bad', dash: true, w: 1.6 })); O.par(g, s => [w(s), y0 + 70 * rt(L(s))], { n: 700, w: 3.4, c: 'bad' });
        O.t(g, 2, 226, 'Φ(x)/x', { c: 'bad', al: 'r', dx: -14 }); O.t(g, 2, 226, 'f(x)', { c: 'sec', dx: 14 }); O.arrow(g, 1.1, 48, .5, 48, { c: 'ink2', w: 2 }); O.t(g, 1.15, 48, 'x 往 0 走', { c: 'ink2', size: 16, dx: 4 });
      }
    }
  };

  /* 原函数存在定理：f = e^{-t²}，横坐标 −2 到 2 摆在 0 到 4 上 */
  const g0 = t => exp(-t * t), PH = (a, b) => quad(g0, a, b, 120), AX = -1.1, u4 = t => t + 2;
  F['thm-antiderivative-exist'] = {
    view: TV, tall: 250, base: { x: .5, m: 1, ar: 1, tn: 0, cd: 0, all: 0, ex: 0 },
    scenes: {
      run: { from: { x: -1.7 }, p: { x: .45, tn: 1 }, ms: 2300, drag: true, say: '写不出公式也不要紧，面积自己就是原函数', read: v => `$x=${n2(v.x)}$：上面的高 $${n2(g0(v.x))}$，下面的斜率也是 $${n2(g0(v.x))}$` },
      s0: { from: { x: -1.1 }, p: { x: .9 }, ms: 1300, say: '区间里哪个 x 都行，从 a 量到 x 总有面积' },
      s1: { p: { x: .45, cd: 1, ar: .4 }, say: '找一段 $[c,d]$，把 a 和 $x_0$ 都装进去' },
      s2: { p: { x: .45, cd: .5, tn: 1, ar: .4 }, say: '在这一段上，下面的斜率等于上面的高' },
      s3: { p: { x: .45, all: 1, ar: 0 }, say: '$x_0$ 随便换，处处都对得上' },
      one: { p: { m: 0, ex: 1 }, say: '面积不认单独一个点，斜率 0 凑不出那个 1' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'one', breaks: 'step-2', why: '$[c,d]$ 里夹着断点 $0$，基本定理在这一点不管用：$\\Phi\'(0)=0$，可 $f(0)=1$。' }],
    grab: { p: 'x', at: v => [u4(v.x), 154 + 68 * g0(v.x)], range: [-1.95, 1.95], set: x => x - 2, wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), E = lay(H, v.ex), T = 154, k = 68, B = 44, q = 42, Y = t => T + k * g0(t - 2), G = t => B + q * PH(AX, t - 2), x = u4(v.x), a = u4(AX), nm = v.cd > .3 || v.all > .5 ? 'x_0' : 'x';
      if (A.on) {
        A.area(g, Y, a, x, { h: () => T, fill: .5, c: x < a ? 'third' : 'sec', a: v.ar }); base(g, A, T, [[a, 'a']]); base(g, A, B, [[a, 'a']]);
        if (v.cd > .01) { [[.35, 'c'], [3.35, 'd']].forEach(p => { A.seg(g, p[0], T - 9, p[0], T + 9, { c: 'third', w: 3.4, a: v.cd }); A.t(g, p[0], T, p[1], { c: 'third', al: 'c', dy: 19, a: v.cd }); }); A.seg(g, .35, T, 3.35, T, { c: 'third', w: 3.6, a: v.cd }); }
        A.fn(g, Y, { from: 0, to: 4, w: 3.2 }); const gp = []; for (let i = 0; i <= 60; i++) gp.push([i / 15, G(i / 15)]); A.par(g, t => gp[round(t * 60)], { n: 60, w: 3.2 });
        if (v.all > .01) for (let i = 0; i < 9; i++) { const c = .35 + i * .41; A.seg(g, c, T, c, Y(c), { c: 'main', w: 3, a: v.all }); tan(g, A, c, G(c), q * g0(c - 2), { len: 15, a: v.all }); }
        A.seg(g, x, T, x, Y(x), { c: v.tn > .5 ? 'main' : 'ink', w: v.tn > .5 ? 4.5 : 2.2, a: 1 - v.all }); A.seg(g, x, abs(x - a) > .25 ? T - 30 : T, x, G(x), { c: 'ink2', dash: true, a: 1 - v.all }); tan(g, A, x, G(x), q * g0(v.x), { a: v.tn }); A.dot(g, x, Y(x), { r: 7, a: 1 - v.all }); A.dot(g, x, G(x), { r: 6, c: v.tn > .5 ? 'main' : 'ink', a: 1 - v.all }); A.t(g, x, T, nm, { al: 'c', dy: 17, a: abs(x - a) > .25 ? 1 - v.all : 0 });
        A.t(g, 1.2, Y(1.2), 'f', { al: 'r', dx: -12, dy: -6, size: 19 }); A.t(g, 3.6, G(3.6), 'Φ', { dy: 19, al: 'c', size: 19 });
      }
      if (E.on) { base(g, E, T, [[2, '0']]); base(g, E, B, [[2, '0']]); E.seg(g, 0, T, 4, T, { c: 'ink', w: 3.2 }); E.seg(g, 2, T + 6, 2, T + 64, { c: 'bad', dash: true }); E.dot(g, 2, T, { r: 5.5, hollow: true }); E.dot(g, 2, T + 64, { c: 'bad', r: 6.5 }); E.t(g, 2, T + 64, 'f(0) = 1', { c: 'bad', dx: 14 }); E.seg(g, 0, B + 30, 4, B + 30, { c: 'ink', w: 3.2 }); E.seg(g, 1.3, B + 30, 2.7, B + 30, { c: 'bad', w: 4 }); E.dot(g, 2, B + 30, { c: 'bad', r: 6 }); E.t(g, 2, B + 30, '斜率只能是 0', { c: 'bad', al: 'c', dy: -20 }); E.t(g, .4, B + 30, 'F', { dy: -18, al: 'c', size: 19 }); }
    }
  };

  /* 牛顿—莱布尼茨公式：f 在上，F 在下，F(a) 取 0.55 */
  const f5 = t => .98 + .7 * S(1.5 * t - .5) - .03 * t, F5 = x => .55 + .98 * x + .7 / 1.5 * (C(.5) - C(1.5 * x - .5)) - .015 * x * x, et = (a, b) => { const m = (F5(b) - F5(a)) / (b - a); let s = a, w = 1e9; for (let i = 1; i < 60; i++) { const x = mix(a, b, i / 60), d = abs(f5(x) - m); if (d < w) { w = d; s = x; } } return s; };
  const wf = x => (x ? x * x * S(1 / (x * x)) : 0), wd = x => 2 * x * S(1 / (x * x)) - 2 / x * C(1 / (x * x));
  F['thm-newton-leibniz'] = {
    view: TV, tall: 250, base: { b: 4, m: 1, two: 0, ar: 1, bar: 0, n: 5, ch: 0, tel: 0, rev: 0, jp: 0, osc: 0, rise: 1 },
    scenes: {
      drag: { from: { b: .3 }, p: { b: 3.4 }, ms: 2300, drag: true, say: '上面那块面积，等于下面升高了多少', read: v => `面积 $${n2(F5(v.b) - F5(0))}$，$F(b)-F(a)=${n2(F5(v.b))}-${n2(F5(0))}$` },
      s0: { p: { two: 1, rise: .0, b: 4 }, say: '$F$ 和 $\\Phi$ 斜率处处一样，只差一个 $F(a)$' },
      s1: { from: { n: 5 }, p: { ar: .4, bar: 1, n: 16, rise: 0 }, ms: 1300, say: '切得够细，随便取点，和都贴着 $I$' },
      s2: { p: { ar: 0, bar: 1, n: 3, ch: 1, rise: 0 }, say: '每段弦都有一条平行的切线，切点就取作 $\\eta_i$' },
      s3: { from: { tel: 0 }, p: { ar: 0, bar: 1, n: 3, ch: .5, tel: 1, rise: 0 }, ms: 1500, say: '一级一级升高，摞起来正好是 $F(b)-F(a)$' },
      s4: { from: { n: 3, tel: 1 }, p: { ar: 0, bar: 1, n: 24, ch: 0, tel: 1, rise: 0 }, ms: 2000, say: '切多细都是同一个总高，积分只能等于它' },
      s5: { p: { rev: 1 }, say: '倒过来走，上升变下降，两边一起变号' },
      jump: { p: { m: 0, jp: 1 }, say: '最后蹦了 4，上面的面积可没跟着多' },
      wild: { p: { m: 0, osc: 1 }, say: '上面冲得越来越猛，这块面积根本不存在' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4', 'step-5': 's5' },
    conds: [{ scene: 'jump', breaks: 'step-2', why: '最后一格的右端 $1$ 处 $F$ 断开了，拉格朗日中值定理要的连续没有了，$\\eta_n$ 找不到。' }, { scene: 'wild', breaks: 'step-1', why: '$f$ 在 $0$ 旁边无界，不可积，$I$ 不存在，“和离 $I$ 不到 $\\varepsilon$”这句话没有对象。' }],
    grab: { p: 'b', at: v => [v.b, 162 + 38 * f5(v.b)], range: [.15, 3.95], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), J = lay(H, v.jp), O = lay(H, v.osc), T = 162, k = 38, B = 26, q = 22, Y = t => T + k * f5(t), G = t => B + q * F5(t), b = v.b, n = round(v.n), P = even(0, b, n);
      if (A.on) {
        A.area(g, Y, 0, b, { h: () => T, fill: .45, a: v.ar });
        P.slice(1).forEach((z, i) => { const a = P[i], e = et(a, z), h = (F5(z) - F5(a)) / (z - a); A.rect(g, a, T, z, T + k * h, { fill: .4, w: n > 14 ? .7 : 1.3, a: v.bar }); if (n < 9) { A.dot(g, e, T + k * h, { c: 'main', r: 5, a: v.ch }); A.seg(g, e, T, e, G(e), { dash: true, c: 'ink2', a: v.ch * .8 }); A.seg(g, a, G(a), z, G(z), { c: 'ink2', w: 1.8, a: v.ch }); tan(g, A, e, G(e), q * h, { len: 26, a: v.ch, w: 3.6 }); A.dot(g, a, G(a), { r: 4, a: v.ch }); A.dot(g, z, G(z), { r: 4, a: v.ch }); } });
        base(g, A, T, v.rev > .5 ? [[0, 'b'], [b, 'a']] : [[0, 'a'], [b, 'b']]); base(g, A, B, v.rev > .5 ? [[0, 'b'], [b, 'a']] : [[0, 'a'], [b, 'b']]);
        A.fn(g, Y, { from: 0, to: 4, w: 3.2 }); A.fn(g, G, { from: 0, to: 4, w: 3.2 }); A.t(g, .62, Y(.62), 'f', { dy: -18, dx: -6, al: 'r', size: 19 });
        A.seg(g, 0, G(0), b, G(0), { c: 'ink2', dash: true, a: max(v.rise, v.tel) }); A.seg(g, b, G(0), b, G(b), { c: 'main', w: 5, a: v.rise }); A.dot(g, b, G(b), { c: 'main', r: 6, a: v.rise }); A.dot(g, 0, G(0), { r: 5, a: v.rise }); if (!v.rev && v.rise > .5) { A.seg(g, b, T, b, Y(b), { c: 'ink', w: 2.2 }); A.dot(g, b, Y(b), { r: H.pin ? 5 : 7.5 }); } A.t(g, b, G(b), 'F(b)', { al: b > 3.55 ? 'r' : 'l', dx: b > 3.55 ? -9 : 10, dy: b > 3.55 ? 19 : 13, a: v.rise * (b > .8 && !(v.rev > .5) ? 1 : 0) }); A.t(g, 0, G(0), 'F(a)', { al: 'c', dx: -4, dy: -20, a: v.rise * (b > .8 && !(v.rev > .5) ? 1 : 0) });
        if (v.two > .01) { const D = t => G(t) - q * F5(0); A.fn(g, D, { from: 0, to: 4, w: 3, c: 'sec', a: v.two }); [.02, 1.3, 2.6, 3.9].forEach(t => A.seg(g, t, D(t), t, G(t), { c: 'main', w: 4, a: v.two })); A.t(g, 3.1, D(3.1), 'Φ', { c: 'sec', dy: 18, dx: 8, size: 19, a: v.two }); A.t(g, 3.1, G(3.1), 'F', { dy: -20, al: 'r', size: 19, a: v.two }); }
        if (v.tel > .01) P.slice(1).forEach((z, i) => { const a = P[i], x = mix(z, 4.18, v.tel); A.seg(g, x, G(a) + (n < 9 ? 1.5 : 0), x, G(z), { c: 'main', w: 7, a: v.tel }); if (n < 9) A.seg(g, z, G(z), x, G(z), { c: 'ink2', w: 1, dash: true, a: v.tel }); });
        if (v.rev > .01) { A.arrow(g, b - .1, T + 14, .1, T + 14, { c: 'main', w: 3, a: v.rev }); A.arrow(g, b - .16, G(b) - 4, b - .16, G(0), { c: 'main', w: 3, a: v.rev }); }
      }
      if (J.on) { const s = 14, y = t => B + s * t; J.rect(g, .3, T, 3.7, T + 50, { c: 'sec', fill: .34, line: false }); base(g, J, T, [[.3, '0'], [3.7, '1']]); base(g, J, B, [[.3, '0'], [3.7, '1']]); J.seg(g, .3, T + 50, 3.7, T + 50, { c: 'ink', w: 3.2 }); J.t(g, 2, T + 25, '面积 = 1', { al: 'c' }); J.seg(g, .3, y(0), 3.7, y(1), { c: 'ink', w: 3.2 }); J.seg(g, 3.7, y(1) + 6, 3.7, y(5), { c: 'bad', dash: true, w: 2 }); J.dot(g, 3.7, y(1), { r: 5.5, hollow: true }); J.dot(g, 3.7, y(5), { c: 'bad', r: 6.5 }); J.t(g, 3.7, y(5), 'F(1) − F(0) = 5', { c: 'bad', al: 'r', dx: -14 }); }
      if (O.on) { // 横坐标按 1/x² 均匀取样，越靠近 0 点越密
        const w = t => 4 * t, U = 400, X = s => 1 / sqrt(1 + U * (1 - s)), t1 = X(0); base(g, O, 176, []); base(g, O, 60, [[0, '0'], [4, '1']]); O.par(g, s => { const t = X(s); return [w(t), 176 + cl(wd(t) * 7.2, -74, 74)]; }, { n: 3000, w: 1.6, c: 'bad' }); O.par(g, s => { const t = X(s); return [w(t), 60 + 40 * wf(t)]; }, { n: 3000, w: 3 }); O.seg(g, 0, 60, w(t1), 60, { c: 'ink', w: 3 }); O.dot(g, 0, 60, { r: 5 }); O.t(g, 2.2, 214, 'f = F′ 在 0 旁边无界', { c: 'bad', al: 'l', dx: -20 }); O.t(g, 3.5, 60 + 40 * wf(.875), 'F', { al: 'c', dy: -18, size: 19 }); }
    }
  };

  /* 变限积分求导：窗口的两条边各跑各的 */
  const f6 = t => 1.25 + .55 * S(1.3 * t + .3) + .05 * t, hi = x => 2 + 1.7 * x * x, lo = x => .45 + .85 * x;
  F['form-var-limit-deriv'] = {
    view: { x: [-.42, 4.42], y: [-.5, 2.7] }, base: { x: .6, d: .16, win: 1, st: 1, c0: 0, two: 0 },
    scenes: {
      run: { from: { x: 0 }, p: { x: .6 }, ms: 1800, knob: { p: 'x', min: 0, max: .9, step: .01, label: x => 'x = ' + x.toFixed(2) }, say: '右边吞进一条，左边吐出一条，差除以 dx 就是导数', read: v => `右边进 $f(\\varphi)\\varphi'=${n2(f6(hi(v.x)) * 3.4 * v.x)}$，左边出 $f(\\psi)\\psi'=${n2(f6(lo(v.x)) * .85)}$` },
      s0: { from: { x: .1 }, p: { x: .6, win: 0, st: 0, c0: 1 }, ms: 1300, say: '先从同一个起点 c 量起，这是老样子的 $\\Phi$' },
      s1: { p: { win: 0, st: 0, c0: 1, two: 1 }, say: '量到 $\\varphi$ 的，减掉量到 $\\psi$ 的，剩下就是窗口' },
      s2: { from: { d: .3 }, p: { d: .12 }, ms: 1300, say: '边跑得多快就乘多少，条就有多宽' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    draw(g, v, H) {
      const a = lo(v.x), b = hi(v.x), da = .85 * v.d, db = 3.4 * v.x * v.d; H.axis(g, { marks: [] });
      H.area(g, f6, a, b, { c: 'ink', fill: .13, a: v.win }); H.area(g, f6, 0, b, { c: 'third', fill: .34, a: v.c0 }); if (v.two > .01) { H.area(g, f6, 0, a, { c: 'bg', fill: .55, a: v.two }); for (let x = .06; x < a; x += .12) H.seg(g, x, 0, x, f6(x), { c: 'sec', w: 1.8, a: v.two }); H.area(g, f6, a, b, { c: 'third', fill: .3, a: v.two }); }
      H.area(g, f6, b, b + db, { fill: .8, a: v.st }); H.area(g, f6, a, a + da, { c: 'sec', fill: .8, a: v.st }); H.fn(g, f6, { from: 0, to: 4.3, w: 3.2 });
      H.seg(g, a, 0, a, f6(a), { w: 2.4, c: 'ink', a: max(v.win, v.two) }); H.seg(g, b, 0, b, f6(b), { w: 2.4, c: 'ink' }); H.t(g, a, 0, 'ψ(x)', { al: 'c', dy: 17, a: max(v.win, v.two) }); H.t(g, b, 0, 'φ(x)', { al: 'c', dy: 17 }); H.t(g, 0, 0, 'c', { al: 'c', dy: 17, a: v.c0 }); H.dot(g, 0, 0, { r: 5, a: v.c0 });
      H.t(g, b + db, f6(b), 'f(φ)φ′dx', { c: 'main', dx: 4, dy: -17, al: b > 2.9 ? 'r' : 'l', a: v.st * (v.x > .12 ? 1 : 0), size: 16 }); H.t(g, a + da, f6(a), 'f(ψ)ψ′dx', { c: 'sec', al: 'c', dy: -19, a: v.st, size: 16 }); H.t(g, 1.5, .9, 'Φ[φ(x)]', { c: 'third', al: 'c', a: v.c0 * (1 - v.two) }); H.t(g, (a + b) / 2, .7, '剩下的窗口', { c: 'third', al: 'c', a: v.two });
      H.arrow(g, a, .2, a + .85 * .35, .2, { c: 'sec', w: 2.4, a: v.st }); H.arrow(g, b, .2, b + 3.4 * v.x * .35, .2, { c: 'main', w: 2.4, a: v.st * (v.x > .1 ? 1 : 0) });
    }
  };

  /* 定积分换元：x = t²，左边 ∫f(x)dx，右边 ∫f(t²)2t dt，两边横纵比例尺相同，所以面积看着就相等 */
  const h7 = x => 1.5 * exp(-x / 2) + .12, r7 = t => 2 * t * h7(t * t), I7 = x => 3 * (1 - exp(-x / 2)) + .12 * x, UX = 1.0, RX = 2.72, tx = t => RX + UX * t;
  F['thm-def-subst'] = {
    view: { x: [-.32, 4.42], y: [-.42, 2.55] }, base: { t: 1.05, m: 1, link: 1, F: 0, G: 0, sh: 0, pen: 0, pole: 0, lim: 0, full: 0 },
    scenes: {
      run: { from: { t: .12 }, p: { t: 1.05 }, ms: 2300, drag: true, say: '拖动 t，两边的面积一起长，一直相等', read: v => `左边 $x$ 到 $${n2(v.t * v.t)}$，右边 $t$ 到 $${n2(v.t)}$，面积都是 $${n2(I7(v.t * v.t))}$` },
      s0: { p: { t: 1.05, F: 1, link: 0 }, say: '先看左边，f 连续，累积的面积就是 $F$' },
      s1: { from: { t: .5 }, p: { t: 1.05, F: 1, G: 1 }, ms: 1400, say: 't 走一步，x 跟着走，$F$ 就跟着涨' },
      s2: { p: { t: 1.45, F: 0, link: 0, full: 1 }, say: '右边那条也是连着的，面积当然存在' },
      s3: { p: { t: 1.45, F: 1, G: 1, link: 0, full: 1 }, say: '两边都等于 $F(b)-F(a)$' },
      brk: { p: { m: 0, pen: 1 }, say: '左边在上面，右边跑到了下面，符号都反了' },
      zero: { p: { m: 0, pole: 1 }, say: 'x 半路踩过 0，右边在 t = ±1 冲上天' },
      lim: { p: { m: 0, lim: 1 }, say: 'x 走到了 2，积的是整个大三角' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'brk', breaks: 'step-1', why: '$\\varphi=\\frac1t$ 在 $0$ 处断开，$F[\\varphi(t)]$ 跟着断，它在整段上不是原函数。' }, { scene: 'zero', breaks: 'step-0', why: '$\\varphi$ 的取值从 $-1$ 到 $2$，跨过了 $0$，$\\frac1x$ 在这一整段上没有原函数 $F$。' }, { scene: 'lim', breaks: 'step-3', why: '$F[\\varphi(1)]=F(2)$，不是 $F(1)$，最后那个等号接不上。' }],
    grab: { p: 't', at: v => [tx(v.t), r7(v.t)], range: [.04, 1.45], set: x => (x - RX) / UX, wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), P = lay(H, v.pen), Q = lay(H, v.pole), L = lay(H, v.lim), t = v.t, x = t * t, B = 1.45, dt = .1, sep = (K, y) => K.seg(g, 2.46, .1, 2.46, 2.2, { c: 'muted', w: 1, a: .5 });
      if (A.on) {
        sep(A); A.seg(g, -.1, 0, 2.32, 0, { w: 1.3 }); A.seg(g, 2.6, 0, 4.42, 0, { w: 1.3 });
        A.area(g, h7, 0, x, { c: 'sec', fill: .42 }); A.area(g, s => r7((s - RX) / UX), RX, tx(t), { c: 'sec', fill: .42 });
        A.rect(g, x - 2 * t * dt, 0, x, h7(x - t * dt), { fill: .85, a: v.link }); A.rect(g, tx(t - dt), 0, tx(t), r7(t - dt / 2), { fill: .85, a: v.link });
        A.fn(g, h7, { from: 0, to: B * B, w: 3.2 }); A.fn(g, s => r7((s - RX) / UX), { from: RX, to: tx(B), w: 3.2 });
        if (v.link > .01) { A.arrow(g, tx(t) - .1, 2.12, x + .1, 2.12, { c: 'main', w: 2, a: v.link }); A.seg(g, tx(t), r7(t), tx(t), 2.12, { c: 'main', dash: true, a: v.link }); A.seg(g, x, h7(x), x, 2.12, { c: 'main', dash: true, a: v.link }); A.t(g, 2.46, 2.12, 'x = φ(t)', { c: 'main', al: 'c', dy: 18, a: v.link }); A.dot(g, tx(t), r7(t), { r: 7.5, a: v.link }); A.dot(g, x, h7(x), { r: 5.5, a: v.link }); }
        A.t(g, 0, 0, 'a', { al: 'c', dy: 17, c: 'ink2' }); A.t(g, B * B, 0, 'b', { al: 'c', dy: 17, c: 'ink2' }); A.t(g, RX, 0, 'α', { al: 'c', dy: 17, c: 'ink2' }); A.t(g, tx(B), 0, 'β', { al: 'c', dy: 17, c: 'ink2' }); if (v.full < .5) { A.t(g, x, 0, 'x', { al: 'c', dy: 17 }); A.t(g, tx(t), 0, 't', { al: 'c', dy: 17 }); }
        const nm = v.full > .5 ? 'F(b)−F(a)' : 'F(x)−F(a)'; A.t(g, x * .5, .42, nm, { al: 'c', c: 'main', a: v.F, size: 16 }); A.t(g, v.full > .5 ? tx(.78) : tx(t * .56), .42, v.full > .5 ? 'F(b)−F(a)' : 'F[φ(t)]−F(a)', { al: 'c', c: 'main', a: v.G, size: v.full > .5 ? 16 : 14 }); A.t(g, .42, h7(.42), 'f(x)', { dx: 6, dy: -17, a: 1 - v.link }); A.t(g, tx(.9), 2.3, 'f[φ(t)]φ′(t)', { al: 'c', a: 1 - v.link, size: 16 });
      }
      if (P.on) { const y0 = 1.02, k = .92, w = s => 1.05 + s * .95, q = s => 3.45 + s * .85, f = s => 1 / (1 + s * s); sep(P); P.seg(g, -.1, y0, 2.32, y0, { w: 1.3 }); P.seg(g, 2.6, y0, 4.42, y0, { w: 1.3 }); P.area(g, s => y0 + k * f((s - 1.05) / .95), w(-1), w(1), { h: () => y0, c: 'sec', fill: .42 }); P.area(g, s => y0 - k * f((s - 3.45) / .85), q(-1), q(1), { h: () => y0, c: 'bad', fill: .5 }); P.fn(g, s => y0 + k * f((s - 1.05) / .95), { from: w(-1), to: w(1), w: 3.2 }); P.fn(g, s => y0 - k * f((s - 3.45) / .85), { from: q(-1), to: q(1), w: 3.2 }); [[w(-1), '−1'], [w(1), '1']].forEach(p => P.t(g, p[0], y0, p[1], { al: 'c', dy: 17, c: 'ink2' })); [[q(-1), '−1'], [q(1), '1']].forEach(p => P.t(g, p[0], y0, p[1], { al: 'c', dy: -15, c: 'ink2' })); P.t(g, w(0), y0 + .36, 'π/2', { al: 'c' }); P.t(g, q(0), y0 - .38, '−π/2', { al: 'c', c: 'bad' }); P.dot(g, q(0), y0, { r: 5.5, c: 'bad' }); P.t(g, q(0), y0, '1/t 在这断', { al: 'c', dy: -20, c: 'bad', size: 16 }); P.t(g, w(0), y0, '1/(1+x^2)', { al: 'c', dy: 22, size: 16 }); }
      if (Q.on) { const y0 = 1.02, w = s => .78 + s * .7, q = s => 3.5 + s * .5, f = s => 2 * s / (s * s - 1), a = -Math.SQRT2, b = sqrt(3); sep(Q); Q.seg(g, -.2, y0, 2.36, y0, { w: 1.3 }); Q.seg(g, 2.56, y0, 4.42, y0, { w: 1.3 }); Q.area(g, s => y0 + .55 / ((s - .78) / .7), w(1), w(2), { h: () => y0, c: 'sec', fill: .5 }); Q.seg(g, w(0), 0, w(0), 2.3, { c: 'bad', dash: true, w: 2 }); Q.fn(g, s => y0 + .55 / ((s - .78) / .7), { from: w(.02), to: w(2.15), w: 3 }); [[-1, '−1'], [1, '1'], [2, '2']].forEach(p => Q.t(g, w(p[0]), y0, p[1], { al: 'c', dy: p[0] < 0 ? -15 : 17, c: 'ink2' })); Q.arrow(g, w(1), y0 - .4, w(-1), y0 - .4, { c: 'ink', w: 2.4 }); Q.arrow(g, w(-1), y0 - .56, w(2), y0 - .56, { c: 'ink', w: 2.4 }); Q.dot(g, w(0), y0, { c: 'bad', r: 6 });
        [[a, -1.03], [-.97, .97], [1.03, b]].forEach(p => Q.fn(g, s => y0 + .16 * f((s - 3.5) / .5), { from: q(p[0]), to: q(p[1]), w: 3 })); [-1, 1].forEach(s => { Q.seg(g, q(s), 0, q(s), 2.2, { c: 'bad', dash: true, w: 2 }); Q.t(g, q(s), y0, s < 0 ? '−1' : '1', { al: s < 0 ? 'r' : 'l', dx: s < 0 ? -5 : 6, dy: s < 0 ? -14 : 16, c: 'bad' }); }); Q.t(g, w(.75), 2.1, 'f = 1/x', { size: 16 }); Q.t(g, w(1.05), .2, 'x 的路线', { al: 'c', size: 16 }); }
      if (L.on) { const w = s => .4 + s * 1.7, k = 1.02; L.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); L.area(g, s => (s - .4) / 1.7 * k, w(1), w(2), { c: 'bad', fill: .5 }); L.area(g, s => (s - .4) / 1.7 * k, w(0), w(1), { c: 'sec', fill: .55 }); L.fn(g, s => (s - .4) / 1.7 * k, { from: w(0), to: w(2.05), w: 3.2 }); L.seg(g, w(1), 0, w(1), k, { c: 'ink', w: 2.2 });[[0, '0'], [1, '1'], [2, '2']].forEach(p => L.t(g, w(p[0]), 0, p[1], { al: 'c', dy: 17, c: 'ink2' })); L.t(g, w(.68), .26, '1/2', { al: 'c' }); L.t(g, w(1.6), .62, '多算 3/2', { al: 'c', c: 'bad' }); L.t(g, w(1.2), 1.22, 'y = x', { al: 'r', dx: -10, dy: -8 }); }
    }
  };

  /* 分部积分：横轴 v、纵轴 u，曲线随 x 从 a 走到 b */
  const vv = s => .85 + 2.75 * s, uu = s => .5 + 1.75 * (1.4 * s - .4 * s * s) + .12 * S(PI * s), Iu = s => quad(q => uu(q) * 2.75, 0, s, 200), Iv = s => uu(s) * vv(s) - uu(0) * vv(0) - Iu(s);
  F['thm-def-parts'] = {
    view: { x: [-.5, 4.42], y: [-.5, 2.75] }, base: { s: 1, m: 1, ar: 1, d: 0, tot: 0, sg: 0, k: 1 },
    scenes: {
      run: { from: { s: .12 }, p: { s: .86 }, ms: 2300, drag: true, say: '拖动点，黄的加绿的，就是两个长方形的差', read: v => { const T = n2(uu(v.s) * vv(v.s) - uu(0) * vv(0)), p = n2(Iu(v.s)); return `$\\int u\\,dv=${p}$，$\\int v\\,du=${n2(T - p)}$，合起来 $${T}$`; } },
      s0: { p: { ar: 0 }, say: 'u、v 都顺滑，点从头走到尾，不断不跳' },
      s1: { from: { d: 0 }, p: { s: .62, d: .16 }, ms: 1000, say: '再走一小步，右边长一条，上边也长一条' },
      s2: { p: { s: 1, tot: 1 }, say: '走到头：黄的等于长方形之差，减掉绿的' },
      jump: { p: { m: 0, sg: 1 }, say: 'uv 平白涨了 2，两个积分却都是 0' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [{ scene: 'jump', breaks: 'step-0', why: '$u=\\operatorname{sgn}x$ 在 $0$ 处断开，$u\'$ 在那里不存在，“四个函数都连续”第一句就不成立。' }],
    grab: { p: 's', at: v => [vv(v.s), uu(v.s)], range: [.02, 1], set: x => (x - .85) / 2.75 },
    draw(g, v, H) {
      const A = lay(H, v.m), D = lay(H, v.sg), s = v.s, V = vv(s), U = uu(s), V0 = vv(0), U0 = uu(0), c = x => uu(cl((x - .85) / 2.75, 0, 1));
      if (A.on) {
        A.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); A.seg(g, 0, g.y0, 0, g.y1, { w: 1.3 });
        A.rect(g, 0, 0, V0, U0, { c: 'ink', fill: .12, w: 1 }); A.area(g, c, V0, V, { fill: .5, a: v.ar }); A.par(g, t => { const q = t * 122; if (q <= 100) { const z = s * q / 100; return [vv(z), uu(z)]; } return q <= 111 ? [0, U] : [0, U0]; }, { n: 122, c: 'third', fill: .42, a: v.ar });
        if (v.d > .001) { const z = s + v.d, V2 = vv(z), U2 = uu(z); A.area(g, c, V, V2, { fill: .95, a: v.ar }); A.rect(g, 0, U, V, U2, { c: 'third', fill: .9, line: false }); A.t(g, (V + V2) / 2, U * .45, 'u dv', { c: 'main', dx: 26, al: 'l' }); A.t(g, V * .5, U2, 'v du', { c: 'third', al: 'c', dy: -15 }); A.dot(g, V2, U2, { r: 5.5 }); }
        A.seg(g, V, 0, V, U, { c: 'ink2', w: 1.6, a: v.ar }); A.seg(g, 0, U, V, U, { c: 'ink2', w: 1.6, a: v.ar }); A.par(g, t => [vv(t), uu(t)], { w: 3.2 });
        A.dot(g, V0, U0, { r: 5.5 }); A.dot(g, V, U, { r: H.pin ? 5.5 : 7.5 }); A.t(g, V0, 0, 'v(a)', { al: 'c', dy: 17, c: 'ink2', size: 16 }); A.t(g, V, 0, s > .97 ? 'v(b)' : 'v', { al: 'c', dy: 17 }); A.t(g, 0, U0, 'u(a)', { al: 'r', dx: -4, c: 'ink2', size: 15 }); A.t(g, 0, U, s > .97 ? 'u(b)' : 'u', { al: 'r', dx: -4, size: s > .97 ? 15 : 17, a: s > .16 ? 1 : 0 });
        A.t(g, mix(V0, V, .58), U0 * .9, '∫ u dv', { c: 'main', al: 'c', a: v.ar * (s > .5 && !v.d ? 1 : 0), size: 19 }); A.t(g, V * .3, mix(U0, U, .66), '∫ v du', { c: 'third', al: 'c', a: v.ar * (s > .5 && !v.d ? 1 : 0), size: 19 });
      }
      if (D.on) { const y0 = 1.15, k = .85; D.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); D.seg(g, .2, y0 - k, 2.05, y0 - k, { c: 'ink', w: 3.2 }); D.seg(g, 2.05, y0 + k, 3.9, y0 + k, { c: 'ink', w: 3.2 }); D.dot(g, 2.05, y0 - k, { r: 5, hollow: true }); D.dot(g, 2.05, y0 + k, { r: 5, hollow: true }); D.dot(g, 2.05, y0, { r: 5 }); D.arrow(g, 4.05, y0 - k, 4.05, y0 + k, { c: 'bad', w: 3 }); D.t(g, 4.05, y0, '涨 2', { c: 'bad', al: 'r', dx: -8, dy: 16 }); D.t(g, .2, y0, '−1', { al: 'c', dy: -15, c: 'ink2' }); D.t(g, 3.9, y0, '1', { al: 'r', dy: -15, dx: -6, c: 'ink2' }); D.t(g, 1.1, y0 - k, 'u′ = 0，v′ = 0', { al: 'c', dy: -20 }); D.t(g, 1.1, y0 + k, 'y = u(x)v(x)', { al: 'c' }); }
    }
  };

  /* 对称性 */
  const od = x => 1.25 * S(1.5 * x) + .28 * x * x * x / 4, pr = x => .95 + .62 * S(PI * x) + .22 * S(2 * PI * x + .7), IP = quad(pr, 0, 2), mr = x => .55 + 1.5 * pow(x / 4, .8) - .5 * S(PI * x / 4) * (x / 4);
  F['prop-symmetry'] = {
    view: { x: [-2.21, 2.21], y: [-1.75, 1.75] }, base: { a: 1.6, odd: 1, fold: 0, per: 0, w: .7, flip: 0, fl: 0, tail: 0, sn: 0 },
    scenes: {
      odd: { from: { a: .3 }, p: { a: 1.7 }, ms: 2000, drag: true, say: '拖动 a，左边扣掉的正好是右边攒下的', read: v => `$${n2(quad(od, 0, v.a))}+(${n2(-quad(od, 0, v.a))})=0$` },
      s0: { from: { fold: 0 }, p: { a: 1.7, fold: 1 }, ms: 2000, say: '左半边翻到右边，一正一负，点对点抵掉' },
      s1: { from: { w: 0 }, p: { odd: 0, per: 1, w: .7 }, ms: 1900, say: '窗口往右挪，吐出去的和吞进来的一样' },
      s2: { from: { fl: 0 }, p: { odd: 0, flip: 1, fl: 1 }, ms: 1700, say: '沿中线左右翻个面，面积不变' },
      noSym: { p: { odd: 0, tail: 1 }, say: '−1 到 1 抵消了，红的这截没人来抵' },
      half: { p: { odd: 0, sn: 1 }, say: '窗口只有半个周期，挪一下，2 就变成 −2' }
    },
    at: { stmt: 'odd', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [{ scene: 'noSym', breaks: 'step-0', why: '下限是 $-1$、上限是 $2$，翻过来只盖住 $[0,1]$，$[1,2]$ 上没有东西和它相加。' }, { scene: 'half', breaks: 'step-1', why: '平移的是 $\\pi$，$f(t+\\pi)=-f(t)$，那一截搬回来变了号，和第一项抵不掉。' }],
    grab: { p: 'a', at: v => [v.a, od(v.a)], range: [.1, 2.05], wide: true },
    draw(g, v, H) {
      const O = lay(H, v.odd), P = lay(H, v.per), Q = lay(H, v.flip), T = lay(H, v.tail), N = lay(H, v.sn), a = v.a;
      if (O.on) {
        const k = v.fold, m = s => mix(-s, s, k); O.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); O.seg(g, 0, g.y0, 0, g.y1, { w: 1.3 });
        O.area(g, od, 0, a, { fill: .5 }); O.par(g, t => { const q = t * 82; return q <= 80 ? [m(a * q / 80), od(-a * q / 80)] : [m(a), 0]; }, { n: 82, c: 'sec', fill: .5 });
        O.fn(g, od, { from: k > .02 ? 0 : -2.1, to: 2.1, w: 3.2 }); if (k > .02) { O.fn(g, od, { from: -2.1, to: 0, w: 2, a: .3 }); O.par(g, t => [m(a * t), od(-a * t)], { c: 'sec', w: 3.2 }); O.t(g, 1.05, od(-1.05), 'f(−x)', { c: 'sec', al: 'c', dy: 20, a: k > .9 ? 1 : 0 }); O.t(g, 1.05, od(1.05), 'f(x)', { al: 'c', dy: -20, a: k > .9 ? 1 : 0 }); }
        O.t(g, a, 0, 'a', { al: 'l', dy: 16, dx: k > .5 ? 7 : -5 }); O.t(g, -a, 0, '−a', { al: 'c', dy: -16, a: 1 - k }); O.dot(g, a, od(a), { r: H.pin ? 5 : 7.5 }); O.dot(g, -a, od(-a), { r: 5.5, a: 1 - k });
      }
      if (P.on) { const y0 = -1.05, X = x => -2 + x * .98, f = z => y0 + 1.35 * pr((z + 2) / .98), w = v.w; P.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); P.area(g, f, X(w), X(2), { h: () => y0, c: 'ink', fill: .14 }); P.area(g, f, X(0), X(w), { h: () => y0, c: 'sec', fill: .6 }); P.area(g, f, X(2), X(2 + w), { h: () => y0, fill: .7 }); P.fn(g, f, { from: X(0) - .2, to: 2.2, w: 3.2 });[[0, '0'], [w, 'a'], [2, 'T'], [2 + w, 'a+T']].forEach(p => P.t(g, X(p[0]), y0, p[1], { al: 'c', dy: 17, c: p[1][0] === 'a' ? 'ink' : 'ink2' })); [w, 2 + w].forEach(x => P.seg(g, X(x), y0, X(x), 1.45, { c: 'ink', w: 2.4 })); P.seg(g, X(w), 1.45, X(2 + w), 1.45, { c: 'ink', w: 2.4 }); P.t(g, X(1 + w), 1.45, '窗口', { al: 'c', dy: -13 }); P.arrow(g, X(w / 2), -.4, X(2 + w / 2), -.4, { c: 'main', w: 2.6 }); }
      if (Q.on) { const y0 = -1.1, f = x => y0 + 1.1 * mr(x + 2 > 4 ? 4 : max(0, x + 2)), k = v.fl; Q.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); const W = 1.85, m = x => mix(x, -x, k); Q.area(g, f, -W, W, { h: () => y0, c: 'sec', fill: .3 }); Q.par(g, t => { const q = t * 83; return q <= 80 ? [m(mix(-W, W, q / 80)), f(mix(-W, W, q / 80))] : q <= 81.5 ? [m(W), y0] : [m(-W), y0]; }, { n: 83, fill: .4, c: 'main' }); Q.fn(g, f, { from: -W, to: W, w: 3 }); Q.par(g, t => [m(mix(-W, W, t)), f(mix(-W, W, t))], { c: 'main', w: 3.2 }); Q.seg(g, 0, y0, 0, 1.4, { c: 'ink2', dash: true });[[-W, 'a'], [W, 'b']].forEach(p => Q.t(g, p[0], y0, p[1], { al: 'c', dy: 17, c: 'ink2' })); Q.t(g, 0, y0, '(a+b)/2', { al: 'c', dy: 17, c: 'ink2', size: 16 }); Q.t(g, 1.5, f(1.5), 'f(x)', { al: 'r', dx: -6, dy: -14 }); Q.t(g, -1.5, f(1.5), 'f(a+b−x)', { c: 'main', dy: -18, dx: -18 }); }
      if (T.on) { const X = x => (x - .5) * 1.25, f = z => .62 * (z / 1.25 + .5) - .35, y0 = -.35; T.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); T.area(g, f, X(-1), X(0), { h: () => y0, c: 'sec', fill: .5 }); T.area(g, f, X(0), X(1), { h: () => y0, c: 'main', fill: .5 }); T.area(g, f, X(1), X(2), { h: () => y0, c: 'bad', fill: .55 }); T.fn(g, f, { from: X(-1.1), to: X(2.1), w: 3.2 });[[-1, '−1', -15], [0, '0', 17], [1, '1', 17], [2, '2', 17]].forEach(p => T.t(g, X(p[0]), y0, p[1], { al: 'c', dy: p[2], c: 'ink2' })); T.t(g, X(1.62), y0 + .36, '3/2', { al: 'c', c: 'bad' }); T.t(g, X(.5), f(X(.5)), 'y = x', { al: 'r', dx: -10, dy: -18 }); }
      if (N.on) { const X = x => -1.9 + x / (2 * PI) * 3.8, f = z => 1.2 * S((z + 1.9) / 3.8 * 2 * PI); N.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); N.area(g, f, X(0), X(PI), { c: 'sec', fill: .5 }); N.area(g, f, X(PI), X(2 * PI), { c: 'bad', fill: .5 }); N.fn(g, f, { from: X(-.2), to: X(6.5), w: 3.2 });[[0, '0', 17], [PI, 'π', 17], [2 * PI, '2π', -15]].forEach(p => N.t(g, X(p[0]), 0, p[1], { al: 'c', dy: p[2], c: 'ink2', dx: p[1] === 'π' ? -12 : p[1] === '2π' ? -16 : 0 })); N.t(g, X(PI / 2), .5, '2', { al: 'c', size: 20 }); N.t(g, X(PI * 1.5), -.5, '−2', { al: 'c', c: 'bad', size: 20 }); N.arrow(g, X(PI / 2), 1.5, X(PI * 1.5), 1.5, { c: 'ink2', w: 2 }); N.t(g, X(PI), 1.5, '平移 π', { al: 'c', dy: 16, size: 16 }); }
    }
  };

  /* 华里士公式 */
  const Wn = n => (n < .5 ? PI / 2 : n < 1.5 ? 1 : quad(x => pow(S(x), n), 0, PI / 2, 200)), sn = (x, n) => (n < .01 ? 1 : pow(max(0, S(x)), n));
  F['form-wallis'] = {
    view: { x: [-.18, 1.76], y: [-.24, 1.22] }, base: { n: 2, cv: 1, cs: 0, m: 2, two: 0, bar: 0 },
    scenes: {
      run: { from: { n: 1 }, p: { n: 4 }, ms: 1500, knob: { p: 'n', min: 0, max: 20, step: 1, label: x => 'n = ' + x }, say: '次数越高，鼓包越往右缩，面积越小', read: v => `$I_{${round(v.n)}}=${Wn(round(v.n)).toFixed(3)}$` + (round(v.n) > 1 ? `，是 $I_{${round(v.n) - 2}}$ 的 $\\frac{${round(v.n) - 1}}{${round(v.n)}}$` : '') },
      s0: { from: { cs: 0 }, p: { n: 4, cs: 1 }, say: '正弦的图左右翻过来就是余弦，面积一样' },
      s1: { from: { n: 0 }, p: { n: 1, two: .001 }, ms: 1500, say: '底子就两个：平的是 π/2，半拱是 1' },
      s2: { from: { m: 4, n: 4 }, p: { n: 4, m: 2, two: 1 }, ms: 1200, say: '从 $I_2$ 降到 $I_4$，正好剩下 3/4' },
      s3: { p: { cv: 0, bar: 1, n: 4 }, say: '两级两级往下跳，黄的偶数，紫的奇数' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    draw(g, v, H) {
      const A = lay(H, v.cv), B = lay(H, v.bar), n = v.n, E = PI / 2;
      if (A.on) { H.axis(g, { a: v.cv, marks: [[0, '0'], [E, 'π/2']] }); if (v.two > .5) { A.area(g, x => sn(x, v.m), 0, E, { c: 'sec', fill: .4 }); A.fn(g, x => sn(x, v.m), { from: 0, to: E, w: 2.6, c: 'sec' }); tt(A, g, .72, sn(.72, 2), [['sin', 1], ['^2x']], { c: 'sec', al: 'r', dx: -10, dy: -10 }); } A.area(g, x => sn(x, n), 0, E, { fill: .45 }); if (v.cs > .01) { A.area(g, x => sn(E - x, n), 0, E, { c: 'sec', fill: .4, a: v.cs }); A.fn(g, x => sn(E - x, n), { from: 0, to: E, c: 'sec', w: 3, a: v.cs }); tt(A, g, .35, sn(E - .35, n), [['cos', 1], ['^4x']], { c: 'sec', dx: 8, dy: -14, a: v.cs }); A.seg(g, E / 2, 0, E / 2, 1.1, { c: 'ink2', dash: true, a: v.cs }); } A.fn(g, x => sn(x, n), { from: 0, to: E, w: 3.2 }); if (v.two > .5) A.t(g, 1.28, .3, 'I_4', { c: 'main', al: 'c' }); else tt(A, g, v.cs > .5 ? 1.18 : 1.05, sn(v.cs > .5 ? 1.18 : 1.05, n), v.cs > .5 ? [['sin', 1], ['^4x']] : [['y = '], ['sin', 1], ['^nx']], { al: 'r', dx: -10, dy: -10 }); }
      if (B.on) { H.axis(g, { a: v.bar, marks: [] }); for (let i = 0; i <= 9; i++) { const x = .02 + i * .168, h = Wn(i) * .66; B.rect(g, x, 0, x + .12, h, { c: i % 2 ? 'sec' : 'main', fill: .5 }); B.t(g, x + .06, 0, 'I_' + i, { al: 'c', dy: 17, c: 'ink2', size: 15 }); if (i < 6) B.t(g, x + .06 + .168, Wn(i) * .66, ['1/2', '2/3', '3/4', '4/5', '5/6', '6/7'][i], { c: i % 2 ? 'sec' : 'main', al: 'c', dy: -9, dx: 0, size: 13, a: 0 }); } B.t(g, .08, Wn(0) * .66, 'π/2', { c: 'main', al: 'c', dy: -14 }); B.t(g, .248, .66, '1', { c: 'sec', al: 'c', dy: -14 }); B.t(g, .416, Wn(2) * .66, '× 1/2', { c: 'main', al: 'c', dy: -14, size: 15 }); B.t(g, .75, Wn(4) * .66, '× 3/4', { c: 'main', al: 'c', dy: -14, size: 15 }); B.t(g, 1.09, Wn(6) * .66, '× 5/6', { c: 'main', al: 'c', dy: -14, size: 15 }); }
    }
  };
})();

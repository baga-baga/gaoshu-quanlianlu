/* 主图：7.2 可降阶的方程与建模。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, C = Math.cos, E = Math.exp, ab = Math.abs, PI = Math.PI;
  function tick(g, H, x, y, k, o) { const l = (o.len || 8) / Math.hypot(1 / g.px, k / g.py); H.seg(g, x - l, y - k * l, x + l, y + k * l, o); }

  /* y″ = f(x, y′)：例 3，(1+x²)y″ = 2xy′，p = C1(1+x²)，y = C1(x + x³/3) + C2。上半画 y，下半画 p */
  const p1 = (x, c) => c * (1 + x * x), q1 = (x, c) => c * (x + x * x * x / 3);
  F['meth-reduce-2'] = {
    tall: 250, view: { x: [-1.95, 1.95], y: [0, 10] },
    base: { c2: .55, x: .95, stack: 1, tan: 1, handle: 1, area: 0, rise: 0, link: 0, fam: 0, one: 1 },
    scenes: {
      lift: { from: { c2: -1.6 }, ms: 1800, drag: true, say: '上下挪曲线，$y\'$ 一点没变，它还是解' },
      slope: { from: { x: -1.25 }, p: { stack: 0, handle: 0, link: 1, x: 1.1, c2: 0 }, ms: 2000, say: '上面的斜率，就是下面 $p$ 的高度' },
      area: { from: { x: .1 }, p: { stack: 0, tan: 0, handle: 0, area: 1, rise: 1, x: 1.2, c2: 0 }, ms: 1900, say: '下面积出多少，上面就升多少' },
      all: { p: { stack: 0, tan: 0, handle: 0, one: 0, fam: 1, c2: 0 }, ms: 900, say: '一条 $p$ 对一整摞 $y$，换条 $p$ 再来一摞' }
    },
    at: { stmt: 'lift', 'step-0': 'slope', 'step-1': 'area', 'step-2': 'all' },
    grab: { p: 'c2', at: v => [0, 7.15 + v.c2], range: [-1.9, 2.1], set: (x, y) => y - 7.15 },
    draw(g, v, H) {
      const lo = 1.0, sp = .19, sy = .3, py = 7.15, P = c => x => lo + sp * p1(x, c), Y = (c, d) => x => py + d + sy * q1(x, c), x = v.x, k3 = sy * p1(x, 3);
      g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(0, g.Y(10), g.W, g.Y(4.35) - g.Y(10)); g.ctx.clip();
      [-2.1, -1.05, 0, 1.05, 2.1].forEach(d => { H.fn(g, Y(3, d), { w: 1.7, a: v.stack * .45 }); tick(g, H, x, Y(3, d)(x), k3, { c: 'third', w: 3.4, len: 17, a: v.stack * v.tan * .9 }); });
      [-1.35, 0, 1.35].forEach(d => { H.fn(g, Y(3, d), { w: 2.6, a: v.fam }); H.fn(g, Y(1.1, d), { c: 'sec', w: 2.4, a: v.fam }); });
      H.fn(g, Y(3, v.c2), { w: 3.4, a: v.one }); g.ctx.restore();
      if (v.area > .01) { H.area(g, P(3), 0, x, { h: () => lo, fill: .4, a: v.area }); const y0 = Y(3, v.c2)(0), y1 = Y(3, v.c2)(x), on = x > .5 ? 1 : 0; H.seg(g, 0, y0, x, y0, { c: 'ink2', dash: true, a: v.rise }); H.seg(g, x, y0, x, y1, { c: 'main', w: 5, a: v.rise }); H.t(g, x / 2 + .04, lo + sp * 1.7, H.num(q1(x, 3)), { c: 'main', al: 'c', a: v.area * on }); H.t(g, x, (y0 + y1) / 2, H.num(q1(x, 3)), { c: 'main', dx: 11, dy: 6, a: v.rise * on }); H.dot(g, 0, y0, { r: 5.5, a: v.rise }); }
      H.seg(g, g.x0, 4.35, g.x1, 4.35, { c: 'rule2', w: 1 });
      H.axis(g, { y: lo, marks: v.area > .5 ? [[0, 'x_0'], [x, 'x']] : v.link > .5 ? [[x, 'x']] : [] });
      H.fn(g, P(1.1), { c: 'sec', w: 3, a: v.fam }); H.fn(g, P(3), { w: 3.2, c: v.fam > .5 ? 'ink' : 'third' });
      if (v.tan > .01) { H.seg(g, x, lo, x, P(3)(x), { c: 'third', w: 4, a: v.tan }); H.dot(g, x, P(3)(x), { c: 'third', r: 6, a: v.tan }); H.seg(g, x, P(3)(x), x, Y(3, v.c2)(x), { c: 'ink2', dash: true, a: v.tan * .8 }); H.line(g, x, Y(3, v.c2)(x), k3, { c: 'third', w: 4, len: 40, a: v.tan }); H.dot(g, x, Y(3, v.c2)(x), { c: 'third', r: 5.5, a: v.tan }); }
      H.t(g, g.x0, 9.3, 'y', { dx: 14, size: 20 }); H.t(g, g.x0, 1.62, 'p = y′', { dx: 12, size: 19, c: 'third', a: 1 - v.fam });
      H.dot(g, 0, py + v.c2, { c: 'main', r: 8.5, a: v.handle }); H.t(g, 0, py + v.c2, '+C_2', { c: 'main', dx: -13, dy: -13, al: 'r', a: v.handle });
    }
  };

  /* y″ = f(y, y′)：y″ = −y，y = cos x。左边 y(x)，右边 (p, y)，两边共用同一把竖直的尺子 */
  const LX = .5, KX = .87, CX = 8.25, lx = x => LX + KX * x;
  F['meth-reduce-3'] = {
    view: { x: [0, 10], y: [-1.72, 1.72] },
    base: { x: 1.15, end: PI, link: 1, two: 0, half: 0, inv: 0, chain: 0, fld: 0, rest: 0, cv: 1, pt: 1 },
    scenes: {
      go: { from: { x: .35 }, ms: 2200, drag: true, say: '拖动白点，一个高度只对一个 $p$', read: (v, H) => '高度 $' + H.num(C(v.x)) + '$ 处，$p=' + H.num(-S(v.x)) + '$，只有这一个' },
      mono: { from: { x: .4 }, p: { half: 1, x: 2.4 }, ms: 1700, say: '$p$ 一直在 0 左边，$y$ 就一路下坡' },
      inv: { from: { inv: 0 }, p: { x: .85, link: 0, inv: 1, pt: 0 }, ms: 1700, say: '给高度 $u$，横着碰曲线，往下读 $x(u)$' },
      chain: { from: { chain: 0 }, p: { x: .85, chain: 1 }, ms: 1500, say: '这一刻的斜率放到右边，就是 $P(u)$' },
      back: { p: { x: 1.9, fld: 1 }, ms: 900, say: '反过来，高度定斜率，横着看全平行' },
      rest: { p: { rest: 1, cv: .15, link: 0, pt: 0 }, say: '停在 0 不动，右边就只有一个点' },
      twice: { from: { end: PI, x: 2.2 }, p: { end: 2 * PI, two: 1, x: 1.5 * PI }, ms: 2300, say: '两次经过 0，$p$ 一次是 −1，一次是 1' }
    },
    at: { stmt: 'go', 'step-0': 'mono', 'step-1': 'inv', 'step-2': 'chain', 'step-3': 'back', 'step-4': 'rest' },
    conds: [{ scene: 'twice', breaks: 'step-0', why: '$y\'(\\pi)=0$，过了 $\\pi$ 曲线掉头往上，严格单调没了，反函数也就没了。' }],
    grab: { p: 'x', at: v => [lx(v.x), C(v.x)], range: [.12, PI - .12], set: x => (x - LX) / KX },
    draw(g, v, H) {
      const rx = q => CX + q * g.px / g.py, x = v.x, y = C(x), p = -S(x), col = v.two > .5 ? 'bad' : 'main';
      H.rect(g, rx(-1.12), g.y0, CX, g.y1, { c: 'main', fill: .13, line: false, a: v.half });
      H.seg(g, .1, 0, 6.15, 0, { w: 1.3, a: .8 }); H.seg(g, LX, g.y0, LX, g.y1, { w: 1.3, a: .8 }); H.seg(g, CX - 1.72, 0, 9.95, 0, { w: 1.3, a: .8 }); H.seg(g, CX, g.y0, CX, g.y1, { w: 1.3, a: .8 });
      H.t(g, 6.15, 0, 'x', { dy: 14, al: 'r', c: 'ink2', a: 1 - v.fld }); H.t(g, LX, g.y1, 'y', { dx: 9, dy: 13, c: 'ink2' }); H.t(g, 9.95, 0, 'p', { dy: 14, al: 'r', c: 'ink2', a: 1 - v.two }); H.t(g, CX, g.y1, 'y', { dx: 9, dy: 13, c: 'ink2' });
      if (v.fld > .01) for (let j = -8; j <= 8; j++) { const h = y + j * .235, on = j === 0; if (ab(h) < .97) for (let i = 0; i < 13; i++) tick(g, H, LX + .25 + i * .455, h, -Math.sqrt(1 - h * h) / KX, { c: on ? 'main' : 'muted', w: on ? 3 : 1.5, len: on ? 8.5 : 7, a: v.fld * .9 }); }
      H.fn(g, X => C((X - LX) / KX), { from: LX, to: lx(v.end), w: 3.5, a: v.cv }); H.par(g, t => [rx(-S(t)), C(t)], { from: 0, to: v.end, w: 3.5, a: v.cv });
      H.dot(g, lx(0), 1, { hollow: true, r: 4.5, a: v.cv }); H.dot(g, lx(v.end), C(v.end), { hollow: true, r: 4.5, a: v.cv }); if (v.end < 3.3) H.dot(g, CX, -1, { hollow: true, r: 4.5, a: v.cv }); H.dot(g, CX, 1, { hollow: true, r: 4.5, a: v.cv });
      H.seg(g, lx(PI), -.07, lx(PI), .07, { a: 1 }); H.t(g, lx(PI), 0, 'π', { dy: v.end > 4 ? -15 : 16, al: 'c', c: 'ink2', a: 1 - v.fld });
      if (v.two > .01) { const a = v.two; H.seg(g, lx(PI / 2), 0, rx(1), 0, { c: 'bad', dash: true, w: 2, a }); [[PI / 2, -1], [1.5 * PI, 1]].forEach(q => { tick(g, H, lx(q[0]), 0, q[1] / KX, { c: 'bad', w: 3.6, len: 24, a }); H.dot(g, lx(q[0]), 0, { c: 'bad', r: 6, a }); H.dot(g, rx(q[1]), 0, { c: 'bad', r: 6.5, a }); H.t(g, rx(q[1]), 0, q[1] > 0 ? '1' : '−1', { c: 'bad', dx: q[1] > 0 ? -10 : 10, dy: -14, al: q[1] > 0 ? 'r' : 'l', a }); }); return; }
      H.seg(g, lx(x), y, rx(p), y, { c: 'main', dash: true, w: 2, a: v.link });
      if (v.inv > .01) { const a = v.inv; H.arrow(g, LX, y, lx(x) - .08, y, { c: 'main', w: 2.6, a }); H.arrow(g, lx(x), y - .08, lx(x), .03, { c: 'main', w: 2.6, a }); H.t(g, LX, y, 'u', { c: 'main', dx: -7, al: 'r', size: 19, a }); H.t(g, lx(x), 0, 'x(u)', { c: 'main', dy: 17, al: 'c', a }); }
      if (v.chain > .01) { tick(g, H, lx(x), y, p / KX, { c: 'main', w: 4, len: 34, a: v.chain }); H.arrow(g, CX, y, rx(p), y, { c: 'main', w: 3.4, a: v.chain }); H.t(g, rx(p), y, 'P(u)', { c: 'main', dx: -9, dy: -12, al: 'r', a: v.chain }); H.t(g, LX, y, 'u', { c: 'main', dx: -7, al: 'r', size: 19, a: v.chain }); }
      if (v.rest > .01) { H.seg(g, LX, 0, 6.15, 0, { c: 'main', w: 4.5, a: v.rest }); H.dot(g, CX, 0, { c: 'main', r: 7.5, a: v.rest }); H.t(g, 3.4, 0, 'y = 0', { c: 'main', dy: -17, al: 'c', a: v.rest }); }
      H.dot(g, lx(x), y, { r: 8, a: v.pt }); H.dot(g, rx(p), y, { c: col, r: 7, a: v.pt }); H.dot(g, lx(x), y, { r: 6, a: v.inv });
    }
  };

  /* 建模，例 20：每分钟进 3 L×0.2 kg/L，出 2 L；V = 100 + t，Q = 0.2V − 10⁵/V² */
  const VV = t => 100 + t, QQ = t => .2 * VV(t) - 1e5 / (VV(t) * VV(t)), out = t => 2 * QQ(t) / VV(t), GX = t => 5.05 + t * .0385, GY = q => .85 + q * .098;
  F['meth-ode-model'] = {
    view: { x: [0, 10], y: [0, 5.44], eq: true },
    base: { t: 35, tank: 1, gr: 1, tan: 1, dt: 0, dA: 0, geo: 0, gx: 6.2 },
    scenes: {
      go: { from: { t: 0 }, ms: 2300, drag: true, say: '拖动时间，切线的坡度就是进减出', read: (v, H) => '每分钟进 0.6，出 ' + H.num(out(v.t)) + '，盐净增 ' + H.num(.6 - out(v.t)) },
      dq: { from: { dt: 95 }, p: { tank: .3, t: 0, dt: 46, dA: 1, tan: 0 }, ms: 1900, say: '$\\Delta t$ 一缩，黄色那点误差缩得更快' },
      geo: { from: { gx: 3 }, p: { tank: 0, gr: 0, tan: 0, geo: 1 }, ms: 1800, say: '切线、法线、弧长、面积，都写得成导数' }
    },
    at: { stmt: 'go', 'step-0': 'dq', 'step-1': 'geo' },
    grab: { p: 't', at: v => [GX(v.t), GY(QQ(v.t))], range: [0, 112], set: x => (x - 5.05) / .0385 },
    draw(g, v, H) {
      const t = v.t, a = v.tank, q = QQ(t), o = out(t), lv = .62 + VV(t) / 215 * 3.1, den = (q / VV(t) - .1) / .09;
      H.rect(g, .75, .62, 3.35, lv, { c: 'third', fill: .16 + .42 * den, line: false, a }); H.seg(g, .75, lv, 3.35, lv, { c: 'third', w: 2, a });
      [[.75, 4.05, .75, .62], [.75, .62, 3.35, .62], [3.35, 4.05, 3.35, .62]].forEach(s => H.seg(g, s[0], s[1], s[2], s[3], { c: 'ink', w: 2.6, a }));
      H.arrow(g, 1.35, 5.1, 1.35, lv + .12, { c: 'sec', w: 7.5, z: 16, a }); H.t(g, 1.35, 4.75, '进 0.6', { c: 'sec', dx: 14, a });
      H.arrow(g, 2.75, .62, 2.75, .08, { c: 'third', w: Math.max(1.5, o * 12.5), z: 8 + o * 13, a }); H.t(g, 2.45, .3, '出 ' + H.num(o), { c: 'third', al: 'r', a });
      const b = v.gr; H.seg(g, 4.75, GY(0), 9.9, GY(0), { w: 1.3, a: b * .8 }); H.seg(g, GX(0), .5, GX(0), 5.2, { w: 1.3, a: b * .8 }); H.t(g, 9.85, GY(0), 't', { dy: 15, al: 'r', c: 'ink2', a: b }); H.t(g, GX(0), 5.05, 'Q', { dx: 9, c: 'ink2', a: b, size: 19 });
      H.fn(g, X => GY(QQ((X - 5.05) / .0385)), { from: GX(0), to: 9.75, w: 3.4, a: b });
      const r = (.6 - o) * .098 / .0385, X = GX(t), Y = GY(q); H.line(g, X, Y, r, { c: 'main', w: 3.4, len: 52, a: v.tan }); H.dot(g, X, Y, { c: 'main', r: 8, a: v.tan }); H.t(g, 9.8, 1.75, '坡度 ' + H.num(.6 - o), { c: 'main', al: 'r', a: v.tan });
      if (v.dA > .01) { const d = v.dt, X2 = GX(t + d), Y2 = GY(QQ(t + d)), Yt = Y + r * (X2 - X), A = v.dA; H.seg(g, X, Y, X2, Y, { c: 'ink2', w: 2, a: A }); H.seg(g, X, Y, X2, Yt, { c: 'sec', w: 3, a: A }); H.seg(g, X2, Y, X2, Y2, { c: 'sec', w: 3, a: A }); H.seg(g, X2, Y2, X2, Yt, { c: 'main', w: 6, a: A }); H.dot(g, X, Y, { r: 6, a: A }); H.dot(g, X2, Y2, { r: 5.5, a: A }); H.t(g, (X + X2) / 2, Y, 'Δt', { dy: 14, al: 'c', a: A, c: 'ink2' }); H.t(g, X2, (Y + Y2) / 2, 'ΔQ', { c: 'sec', dx: 9, a: A }); H.t(g, X2, Yt, 'o(Δt)', { c: 'main', dx: -10, dy: -12, al: 'r', a: A }); }
      if (v.geo > .01) {
        const A = v.geo, f = x => 1.35 + .055 * x * x, x = v.gx, y = f(x), k = .11 * x; H.seg(g, .3, .8, 9.7, .8, { w: 1.3, a: A * .8 }); H.area(g, f, 1.4, x, { h: () => .8, c: 'sec', fill: .3, a: A }); H.fn(g, f, { from: .7, to: 8.35, w: 2.6, a: A }); H.fn(g, f, { from: 1.4, to: x, c: 'third', w: 5.5, a: A });
        H.line(g, x, y, k, { c: 'main', w: 3.4, len: 74, a: A }); H.line(g, x, y, -1 / k, { c: 'ink2', w: 2.4, len: 62, a: A }); const n = Math.hypot(1, k), u = .26; H.par(g, s => s < .5 ? [x + u / n - 2 * s * u * k / n, y + u * k / n + 2 * s * u / n] : [x - u * k / n + (1 - 2 * (s - .5)) * u / n - 0, y + u / n + (1 - 2 * (s - .5)) * u * k / n], { c: 'ink2', w: 1.8, a: A });
        H.dot(g, x, y, { r: 7, a: A }); H.t(g, x + 1.1, y + k * 1.1, '切线', { c: 'main', dx: 12, dy: 16, a: A }); H.t(g, x - .95, y + .95 / k, '法线', { c: 'ink2', dx: -11, dy: 6, al: 'r', a: A }); H.t(g, 3.05, f(3.05), '弧长 s', { c: 'third', dy: -17, al: 'c', a: A }); H.t(g, 4.3, 1.45, '面积 A', { c: 'sec', al: 'c', a: A }); H.seg(g, x, .8, x, y, { c: 'ink2', dash: true, a: A }); H.t(g, x, .8, 'x', { dy: 16, al: 'c', c: 'ink2', a: A }); H.t(g, 1.4, .8, 'x_0', { dy: 16, al: 'c', c: 'ink2', a: A });
      }
    }
  };

  /* y⁽ⁿ⁾ = f(x)，取 n = 2：y = y0 + v0·x + I2(x)，I2 = ∫(x−t)f dt，f = 1.5cos(1.7x)，I2 = 1.5(1 − cos 1.7x)/1.7² */
  const I2 = x => 1.5 * (1 - C(1.7 * x)) / 2.89, d1 = 1.25;
  F['meth-reduce-1'] = {
    view: { x: [-.55, 4.7], y: [-.72, 3.6] },
    base: { y0: .9, v0: .38, mix: 1, lin: 1, arr: 1, sol: 1, dif: 0, low: 0, same: 0 },
    scenes: {
      go: { from: { v0: -.2 }, ms: 1900, drag: true, knob: { p: 'y0', min: .2, max: 2, step: .05, label: x => '起点高 ' + (+x).toFixed(2) }, say: '拖箭头改起步斜率，解只跟着换一条' },
      dif: { from: { low: 0 }, p: { lin: 0, arr: 0, dif: 1, low: 1, v0: .3, y0: 1.3 }, ms: 1900, say: '两个解一减，$f$ 抵掉，剩一条直线' },
      add: { from: { mix: 0 }, p: { mix: 1 }, ms: 2000, say: '直线管起点和斜率，再加上 $I_n$ 弯过去' },
      same: { from: { v0: .75, y0: 1.7 }, p: { lin: 0, dif: 1, low: 1, v0: .15, y0: .55, same: 1 }, ms: 1900, say: '初值全一样，差就趴在 0 上，两解重合' }
    },
    at: { stmt: 'go', 'step-1': 'dif', 'step-2': 'add', 'step-3': 'same' },
    grab: { p: 'v0', at: v => [d1, v.y0 + v.v0 * d1], range: [-.55, .8], set: (x, y, v) => (y - v.y0) / d1 },
    draw(g, v, H) {
      const L = x => v.y0 + v.v0 * x, Y = x => L(x) + v.mix * I2(x), a0 = .55, b0 = .15, Z = x => a0 + b0 * x + I2(x);
      H.axis(g, { marks: [[0, 'x_0']] }); H.seg(g, 0, 0, 0, g.y1, { w: 1.3, a: .8 });
      H.fn(g, L, { from: 0, c: 'sec', w: 2.4, dash: true, a: v.lin });
      if (v.lin > .01) for (let i = 1; i < 16; i++) { const x = i * .3; H.seg(g, x, L(x), x, Y(x), { c: 'sec', w: 1.6, a: v.lin * .65 }); }
      if (v.dif > .01) { const D = x => L(x) - a0 - b0 * x, z = v.low; for (let i = 0; i < 15; i++) { const x = i * .32; H.seg(g, x, Z(x) * (1 - z), x, Z(x) * (1 - z) + D(x), { c: 'main', w: 2.4, a: v.dif * .8 }); } H.fn(g, x => Z(x) * (1 - z) + D(x), { from: 0, c: 'main', w: 4, a: v.dif }); H.fn(g, Z, { from: 0, c: 'third', w: v.same > .5 ? 7 : 3.2, a: v.dif * (v.same > .5 ? .55 : 1) }); }
      H.fn(g, Y, { from: 0, w: 3.6, a: v.sol });
      H.arrow(g, 0, v.y0, d1, L(d1), { c: 'main', w: 3.2, z: 13, a: v.arr }); H.dot(g, 0, v.y0, { r: 7, a: v.sol }); H.t(g, 0, v.y0, 'y_0', { dx: -11, al: 'r' });
      H.t(g, d1, L(d1), 'y_1', { c: 'main', dx: 6, dy: 16, a: v.arr }); H.t(g, 4.6, L(4.6), 'y_0 + y_1(x − x_0)', { c: 'sec', al: 'r', dy: v.v0 > 0 ? 18 + 76 * v.v0 : 18, size: 16, a: v.lin * (v.v0 > -.1 ? 1 : 0) });
      H.t(g, 3.2, Y(3.2), 'y', { dy: -16, al: 'c', a: v.dif * (1 - v.same) }); H.t(g, 3.2, Z(3.2), 'Y', { c: 'third', dy: 18, al: 'c', a: v.dif * (1 - v.same) }); H.t(g, 3.7, L(3.7) - a0 - b0 * 3.7, v.same > .5 ? 'y − Y = 0' : 'y − Y', { c: 'main', dy: v.same > .5 ? 17 : -16, al: 'c', a: v.dif * (v.low > .95 ? 1 : 0) });
    }
  };

  /* 能量守恒式：y″ = −y，y = A sin x，右边 (y′, y) 走圆，斜边平方就是 2E */
  const FX = 3.0, fx = x => FX + .82 * x, CC = 8.1;
  F['prop-s72-first-integral'] = {
    view: { x: [0, 10], y: [-1.9, 1.9] },
    base: { x: -2.2, tri: 1, circ: 1, cut: 0, ok: 1, leg: 0 },
    scenes: {
      go: { from: { x: -3.1 }, p: { x: .75 }, ms: 2400, drag: true, say: '拖白点，右边绕着圈走，半径一点没变', read: (v, H) => '$y=' + H.num(S(v.x)) + '$，$y\'=' + H.num(C(v.x)) + '$，平方和还是 1' },
      legs: { p: { x: .75, leg: 1 }, say: '两条直角边，一条是 $y$，一条是 $y\'$' },
      swap: { from: { x: .1 }, p: { x: 1.35, leg: 1 }, ms: 2100, say: '一条变长，另一条就变短，斜边不动' },
      turn: { from: { x: .9 }, p: { x: PI / 2, leg: 1 }, ms: 1700, say: '$y\'=0$ 的转折点照样落在圆上' },
      cut: { from: { x: -2.4 }, p: { ok: 0, cut: 1, x: 1.2, tri: 1 }, ms: 2300, say: '过了缺口，半径从 1 跳到 2' }
    },
    at: { stmt: 'go', 'step-0': 'legs', 'step-1': 'swap', 'step-2': 'turn' },
    conds: [{ scene: 'cut', breaks: 'step-2', why: '两段各自都有 $E\'=0$，可中间断开了，导数为零推不出两段是同一个常数。' }],
    grab: { p: 'x', at: v => [fx(v.x), S(v.x)], range: [-3.3, 3.3], set: x => (x - FX) / .82 },
    draw(g, v, H) {
      const z = v.cut > .01, sc = 1 - .4 * v.cut, amp = x => (z && x > 0 ? 1 + v.cut : 1) * sc, x = v.x, A = amp(x), y = A * S(x), p = A * C(x), rx = q => CC + q * g.px / g.py, col = z && x > 0 ? 'bad' : 'main';
      H.seg(g, .15, 0, 5.85, 0, { w: 1.3, a: .8 }); H.seg(g, CC - 1.75, 0, 9.95, 0, { w: 1.3, a: .8 }); H.seg(g, CC, g.y0, CC, g.y1, { w: 1.3, a: .8 }); H.t(g, 5.85, 0, 'x', { dy: -13, al: 'r', c: 'ink2' }); H.t(g, 9.95, 0, 'y′', { dy: 15, al: 'r', c: 'ink2', a: 1 - v.cut }); H.t(g, CC, g.y1, 'y', { dx: 8, dy: 12, c: 'ink2', a: 1 - v.cut });
      const wv = k => q => k * sc * S((q - FX) / .82);
      H.fn(g, wv(1), { from: .25, to: z ? FX : 5.75, w: 3.4 }); if (z) { H.fn(g, wv(1), { from: FX, to: 5.75, w: 3.4, a: 1 - v.cut }); H.fn(g, wv(2), { from: FX, to: 5.75, w: 3.4, c: 'bad', a: v.cut }); H.dot(g, FX, 0, { hollow: true, r: 6, c: 'bad', a: v.cut }); H.t(g, FX, 0, '0', { c: 'bad', dy: 18, dx: 3, al: 'c', a: v.cut }); }
      H.par(g, t => [rx(sc * C(t)), sc * S(t)], { from: 0, to: 2 * PI, w: 3.2 }); H.par(g, t => [rx(2 * sc * C(t)), 2 * sc * S(t)], { from: 0, to: 2 * PI, w: 3.2, c: 'bad', a: v.cut });
      H.seg(g, fx(x), y, rx(p), y, { c: 'ink2', dash: true, a: .8 });
      H.seg(g, CC, 0, rx(p), y, { c: col, w: 3.6, a: v.tri }); H.seg(g, rx(p), 0, rx(p), y, { c: 'sec', w: 3.6, a: v.leg }); H.seg(g, CC, 0, rx(p), 0, { c: 'third', w: 3.6, a: v.leg });
      H.t(g, rx(p), y / 2, 'y', { c: 'sec', dx: 9, size: 19, a: v.leg * (y > .3 ? 1 : 0) }); H.t(g, rx(p / 2), 0, 'y′', { c: 'third', dy: 15, al: 'c', size: 19, a: v.leg * (p > .3 ? 1 : 0) });
      if (v.leg < .5) H.t(g, rx(p / 2), y / 2, z ? (x > 0 ? '2' : '1') : '√(2E)', { c: col, dx: -5, dy: -13, al: 'r', size: 16, a: v.tri });
      H.dot(g, fx(x), y, { r: 8 }); H.dot(g, rx(p), y, { c: col, r: 7 });
      H.t(g, .25, 1.55, 'y″ = −y', { size: 18, a: 1 - v.cut });
    }
  };

  /* 积分方程 f(x) = 1 + ∫₀ˣ f：f = eˣ。反例一 2eˣ 差 1；反例二 h = |x|，f = |eˣ − 1| */
  F['meth-integral-eq'] = {
    view: { x: [-1.75, 1.95], y: [-.85, 4.7] },
    base: { x: 1.1, main: 1, ar: 1, bar: 1, strip: 0, h0: 0, rhs: 0, c0: 0, c1: 0 },
    scenes: {
      go: { from: { x: .15 }, ms: 1900, drag: true, say: '竖条黄的那段，正好等于黄块的面积', read: (v, H) => '$f(x)$ 的高度 ' + H.num(E(v.x)) + '，就是 1 加面积 ' + H.num(E(v.x) - 1) },
      grow: { p: { strip: 1, bar: 0 }, say: '黄块往右长多快，就看右边界有多高' },
      zero: { from: { x: 1.1 }, p: { x: .0, h0: 1, bar: 0 }, ms: 1900, say: '$x$ 退回 $x_0$，面积没了，只剩 $h(x_0)$' },
      same: { from: { rhs: 0 }, p: { ar: 0, bar: 0, rhs: 1 }, ms: 1500, say: '两边之差从 0 出发，导数又是 0，就一直是 0' },
      gap: { p: { main: 0, ar: 0, bar: 0, c0: 1 }, say: '右边算出来处处矮 1，代不回去' },
      bend: { p: { main: 0, ar: 0, bar: 0, c1: 1 }, say: '$h$ 在 0 处折了角，$f$ 也跟着折' }
    },
    at: { stmt: 'go', 'step-0': 'grow', 'step-1': 'zero', 'step-2': 'same' },
    conds: [
      { scene: 'gap', breaks: 'step-2', why: '$R\'=0$ 还对，可起点 $R(0)=2-1=1$，于是 $R$ 恒等于 $1$，两边永远对不上。' },
      { scene: 'bend', breaks: 'step-0', why: '$h=|x|$ 在 $0$ 处没有导数，右端在那里求不了导，$f\'=h\'+g$ 写不出来。' }
    ],
    grab: { p: 'x', at: v => [v.x, E(v.x)], range: [.12, 1.42] },
    draw(g, v, H) {
      const x = v.x, a = v.main, y = E(x); H.axis(g, { marks: v.c0 > .5 || v.c1 > .5 ? [[0, '0', v.c1 > .5 ? 'bad' : 'ink2']] : v.h0 > .5 ? [[0, 'x_0']]   : v.rhs > .5 ? [[0, 'x_0']] : [[0, 'x_0'], [x, 'x']] }); H.seg(g, 0, 0, 0, g.y1, { w: 1.3, a: .8 });
      H.area(g, E, 0, x, { fill: .32, a: a * v.ar }); H.fn(g, E, { w: 3.5, a });
      H.seg(g, 0, 1, x, 1, { c: 'sec', dash: true, a: a * v.bar }); H.seg(g, x, 0, x, 1, { c: 'sec', w: 6, a: a * v.bar }); H.seg(g, x, 1, x, y, { c: 'main', w: 6, a: a * v.bar });
      const on = x > .55 ? 1 : 0; H.t(g, x / 2 + .03, .55, H.num(y - 1), { c: 'main', al: 'c', a: a * v.ar * v.bar * on }); H.t(g, x, .5, 'h = 1', { c: 'sec', dx: 11, a: a * v.bar }); H.t(g, x, (1 + y) / 2, H.num(y - 1), { c: 'main', dx: 11, dy: 6, a: a * v.bar * on });
      if (v.strip > .01) { H.area(g, E, x, x + .13, { fill: .95, a: v.strip }); H.seg(g, x, 0, x, y, { c: 'main', w: 3, a: v.strip }); H.t(g, x + .13, 1.3, 'f(x) dx', { c: 'main', dx: 9, a: v.strip }); H.line(g, x, y, y, { c: 'third', w: 3.4, len: 48, a: v.strip }); }
      H.dot(g, x, y, { r: 8, a: a * Math.max(v.bar, v.strip, v.h0) }); H.t(g, 0, 1, 'h(x_0) = 1', { c: 'sec', dx: -13, dy: -14, al: 'r', a: v.h0 }); H.seg(g, 0, 0, 0, 1, { c: 'sec', w: 6, a: v.h0 }); H.dot(g, 0, 1, { r: 8, a: v.h0 });
      if (v.rhs > .01) { H.fn(g, E, { c: 'main', w: 3.6, dash: [9, 9], a: v.rhs }); H.seg(g, g.x0, 0, g.x1, 0, { c: 'third', w: 5, a: v.rhs }); H.t(g, 1.08, 0, 'R = f − h − G = 0', { c: 'third', dy: -17, al: 'c', a: v.rhs }); H.t(g, 1.1, E(1.1), '左右两条叠在一起', { al: 'r', dx: -14, dy: -8, size: 16, c: 'main', a: v.rhs }); }
      H.t(g, g.x0, g.y1, 'f(x) = 1 + ∫f', { dx: 12, dy: 17, size: 18, a: Math.max(a, v.c0) });
      // 反例一
      const b = v.c0, f2 = q => 2 * E(q); H.fn(g, f2, { w: 3.4, a: b }); H.fn(g, q => f2(q) - 1, { c: 'bad', w: 3.4, a: b }); [-1.2, -.6, 0, .6].forEach(q => H.seg(g, q, f2(q) - 1, q, f2(q), { c: 'bad', w: 2.2, dash: true, a: b })); H.t(g, -1.2, f2(-1.2) - .5, '1', { c: 'bad', dx: 8, a: b }); H.t(g, .86, f2(.86), '左边 2e^x', { dx: -16, dy: -2, al: 'r', a: b }); H.t(g, .7, f2(.7) - 1, '右边 2e^x − 1', { c: 'bad', dx: 12, dy: 12, size: 16, a: b });
      // 反例二
      const d = v.c1; H.fn(g, ab, { c: 'sec', w: 2.4, dash: true, a: d }); H.fn(g, q => ab(E(q) - 1), { w: 3.5, a: d }); H.dot(g, 0, 0, { c: 'bad', r: 7, a: d }); H.t(g, -1.35, 1.35, 'h = |x|', { c: 'sec', dx: 8, dy: -13, a: d }); H.t(g, 1.35, E(1.35) - 1, 'f = |e^x − 1|', { dx: -14, dy: -4, al: 'r', a: d }); H.t(g, 0, 0, '折角', { c: 'bad', dx: 16, dy: -8, a: d * 0 });
    }
  };

  /* 切线、法线的截距和长度：y = .12x² + 1 */
  const cy = x => .12 * x * x + 1, ck = x => .24 * x;
  F['form-s72-tangent-quantities'] = {
    view: { x: [-1.75, 5.15], y: [-.62, 3.1], eq: true },
    base: { x: 2.5, tanA: 1, norA: 1, T: 1, N: 1, M: 1, B: 0, t1: 0, t2: 0, big: 0, segs: 1 },
    scenes: {
      go: { from: { x: 3.2 }, ms: 1800, drag: true, say: '拖动 $P$，看切线、法线踩在横轴哪儿', read: (v, H) => '次切距 $TM=' + H.num(cy(v.x) / ck(v.x)) + '$，次法距 $MN=' + H.num(cy(v.x) * ck(v.x)) + '$' },
      tan: { p: { norA: 0, N: 0, M: 0, segs: 0, B: 1 }, say: '切线撞上横轴在 $T$，撞上纵轴在 $B$' },
      nor: { from: { norA: 0 }, p: { tanA: .35, T: 0, M: 0, segs: 0 }, ms: 900, say: '法线跟切线垂直，踩在横轴的 $N$' },
      tri: { p: { t1: 1, t2: 1 }, say: '两个直角三角形，勾股定理算斜边' },
      big: { p: { norA: 0, N: 0, M: 0, segs: 0, B: 1, big: 1, x: 2.05 }, ms: 1000, say: '跟两轴围成的三角形，直角边是截距的绝对值' }
    },
    at: { stmt: 'go', 'step-0': 'tan', 'step-1': 'nor', 'step-2': 'tri', 'step-3': 'big' },
    grab: { p: 'x', at: v => [v.x, cy(v.x)], range: [2.05, 3.2] },
    draw(g, v, H) {
      const x = v.x, y = cy(x), k = ck(x), T = x - y / k, N = x + y * k, B = y - x * k, lab = (X, s, a, c) => { H.dot(g, X, 0, { r: 5, c, a }); H.t(g, X, 0, s, { dy: 17, al: 'c', c, a, size: 18 }); };
      H.par(g, t => t < 1 ? [T, 0] : t < 2 ? [x, y] : [x, 0], { from: 0, to: 3, n: 3, fill: .22, c: 'main', a: v.t1 }); H.par(g, t => t < 1 ? [N, 0] : t < 2 ? [x, y] : [x, 0], { from: 0, to: 3, n: 3, fill: .3, c: 'sec', a: v.t2 }); H.par(g, t => t < 1 ? [0, 0] : t < 2 ? [T, 0] : [0, B], { from: 0, to: 3, n: 3, fill: .4, c: 'main', a: v.big });
      H.axis(g, { marks: [] }); H.yaxis(g); H.fn(g, cy, { from: -1.4, w: 3.2 });
      H.seg(g, x, 0, x, y, { c: 'ink2', dash: true, a: v.M }); H.seg(g, T, 0, x, 0, { c: 'main', w: 4.5, a: v.segs }); H.seg(g, x, 0, N, 0, { c: 'sec', w: 4.5, a: v.segs });
      const L = 2.4 / Math.hypot(1, k); H.seg(g, Math.min(T, -.2) - .12, y + k * (Math.min(T, -.2) - .12 - x), x + .55, y + k * .55, { c: 'main', w: 3.2, a: v.tanA }); H.seg(g, x, y, N, 0, { c: 'sec', w: 3.2, a: v.norA });
      const n = Math.hypot(1, k), u = .15; H.par(g, s => s < 1 ? [x - u / n + s * u * k / n, y - u * k / n - s * u / n] : [x + u * k / n - (2 - s) * u / n, y - u / n - (2 - s) * u * k / n], { from: 0, to: 2, c: 'ink2', w: 1.6, a: v.norA });
      lab(T, 'T', v.T, 'main'); lab(x, 'M', v.M, 'ink'); lab(N, 'N', v.N, 'sec'); H.dot(g, 0, B, { r: 5, c: 'main', a: v.B }); H.t(g, 0, B, 'B', { c: 'main', dx: B > .1 ? -9 : 9, dy: B > .1 ? -10 : 12, al: B > .1 ? 'r' : 'l', size: 18, a: v.B });
      H.dot(g, x, y, { r: 8 }); H.t(g, x, y, 'P', { dy: -20, al: 'c', size: 19 });
      H.t(g, (T + x) / 2 + .2, 0, 'y/y′', { c: 'main', dy: -13, al: 'c', size: 16, a: v.segs * (1 - v.t1 * .0) }); H.t(g, (x + N) / 2, 0, 'yy′', { c: 'sec', dy: -13, al: 'c', size: 16, a: v.segs * (N - x > .75 ? 1 : 0) });
    }
  };

  F['prop-s72-poly-nth-zero'] = { conds: [{ breaks: 'step-1', why: '定义域缺了 $0$，$w\'$ 的导数处处为零，可它左边是 $-1$、右边是 $1$，不是同一个常数。' }] };
  F['form-s72-repeated-integral'] = { conds: [{ breaks: 'step-0', why: '$f$ 在 $0$ 处跳了一下，$I_1$ 左边斜率 $0$、右边斜率 $1$，$I_1\'(0)$ 不存在。' }] };
})();

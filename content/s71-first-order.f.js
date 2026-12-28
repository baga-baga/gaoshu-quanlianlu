/* 主图：7.1 微分方程的基本概念与一阶方程。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, C = Math.cos, E = Math.exp, L = Math.log, ab = Math.abs;

  // 斜率场：每个格点画一小段，斜率按方程算
  function field(g, H, f, o) {
    o = Object.assign({ gx: 27, gy: 25, len: 8, c: 'muted', w: 1.5, a: .75 }, o); if (o.a < .01) return;
    for (let i = 0, nx = Math.round(g.W / o.gx); i < nx; i++) for (let j = 0, ny = Math.round(g.H / o.gy); j < ny; j++) {
      const x = g.x0 + (i + .5) * g.W / nx * g.px, y = g.y1 - (j + .5) * g.H / ny * g.py; if (o.on && !o.on(x, y)) continue; tick(g, H, x, y, f(x, y), o);
    }
  }
  // 以 (x, y) 为中点的短线，斜率 k，半长 len 像素
  function tick(g, H, x, y, k, o) { const l = (o.len || 8) / Math.hypot(1 / g.px, k / g.py); H.seg(g, x - l, y - k * l, x + l, y + k * l, o); }

  /* 微分方程和它的解：y′ = y²，过 (x0, y0) 的解是 −1/(x − c)，c = x0 + 1/y0 */
  F['def-ode'] = {
    view: { x: [-3.2, 3.2], y: [-2.5, 2.5] },
    base: { x0: -1.35, y0: 1 / 1.35, grow: 1 },
    scenes: {
      go: { from: { grow: 0 }, ms: 1800, drag: true, say: '拖动起点，曲线一路顺着短线走', read: v => v.y0 === 0 ? '起点在横轴上，解是 $y=0$，管整条数轴' : '这条解只活在竖线' + (v.y0 > 0 ? '左' : '右') + '边，过不去' }
    },
    at: { stmt: 'go' },
    grab: { p: 'x0', at: v => [v.x0, v.y0], range: [-2.9, 2.9], set: (x, y, v) => { y = Math.max(-2.2, Math.min(2.2, y)); v.y0 = ab(y) < .12 ? 0 : y; return x; } },
    draw(g, v, H) {
      const { x0, y0 } = v, flat = y0 === 0, c = flat ? 99 : x0 + 1 / y0, f = x => flat ? 0 : -1 / (x - c), e = 1e-3, up = y0 > 0, r = v.grow * 6.6;
      field(g, H, (x, y) => y * y);
      H.axis(g, { marks: [] });
      if (!flat) {
        H.seg(g, c, g.y0, c, g.y1, { dash: true, c: 'ink2', a: v.grow });
        H.fn(g, x => -1 / (x - c), { from: up ? c + e : g.x0, to: up ? g.x1 : c - e, c: 'sec', w: 2.4, a: v.grow });
        H.t(g, up ? Math.min(c + .52, 2.3) : Math.max(c - .52, -2.3), up ? -1.9 : 1.9, '另一个解', { c: 'sec', al: up ? 'l' : 'r', size: 16, a: v.grow > .9 && (up ? c < 2.4 : c > -2.4) ? 1 : 0 });
      }
      const a = Math.max(x0 - r, up || flat ? g.x0 : c + e), b = Math.min(x0 + r, up && !flat ? c - e : g.x1);
      H.seg(g, a, 0, b, 0, { c: 'main', w: 5, a: .5 });
      H.fn(g, f, { from: a, to: b, c: 'main', w: 3.4 });
      H.t(g, c, 2.02, 'y = −1/x', { c: 'main', dx: 9, a: !flat && ab(c) < .02 && up ? v.grow : 0 });
      H.dot(g, x0, y0, { c: 'main', r: 7.5 });
      H.t(g, x0, y0, '(x_0, y_0)', { dx: up || flat ? -10 : 12, dy: up || flat ? -18 : 18, al: up || flat ? 'r' : 'l' });
      H.t(g, g.x0, g.y1, 'y′ = y^2', { dx: 12, dy: 18, size: 19 });
    }
  };

  /* 方向场与等倾线：y′ = x − y，等倾线 x − y = k */
  F['def-s71-direction-field'] = {
    view: { x: [-3, 3], y: [-1.75, 1.75], eq: true },
    base: { k: 0, x0: -1.2, on: 1 },
    scenes: { iso: { from: { k: -1.6 }, p: { k: .5 }, ms: 1800, drag: true, say: '拖动黄线，线上的短线段全都平行', read: (v, H) => '黄线上每一点，斜率都是 $' + H.num(v.k).replace('−', '-') + '$' + (ab(v.k - 1) < .06 ? '，跟黄线自己一样斜' : '') } },
    at: { stmt: 'iso' },
    grab: { p: 'k', at: v => [v.k + .35, .35], range: [-2.6, 3], set: (x, y) => { const k = x - y; return ab(k - 1) < .1 ? 1 : ab(k) < .08 ? 0 : k; } },
    draw(g, v, H) {
      field(g, H, (x, y) => x - y, { a: .8 });
      H.line(g, v.k, 0, 1, { c: 'main', w: 2.2, len: 400, a: .75 });
      for (let i = -9; i < 10; i++) { const x = v.k + .35 + i * .36, y = x - v.k; if (ab(i) > 0 && y > g.y0 && y < g.y1) tick(g, H, x, y, v.k, { c: 'main', w: 3.4, len: 11 }); }
      H.dot(g, v.k + .35, .35, { c: 'main', r: 8 });
      H.t(g, g.x0, g.y1, 'y′ = x − y', { dx: 12, dy: 18, size: 19 });
      H.t(g, v.k + 1.24, 1.24, 'x − y = ' + H.num(v.k), { c: 'main', dx: 18, dy: 14, a: v.k < 1.1 ? 1 : 0 }); H.t(g, v.k - 1.4, -1.4, 'x − y = ' + H.num(v.k), { c: 'main', dx: -12, dy: 0, al: 'r', a: v.k >= 1.1 ? 1 : 0 });
    }
  };

  /* 存在唯一性：y′ = .8(y − 1.7)cos x，解 y = 1.7 + C e^{.8 sin x}；反例都画在以 (3, …) 为原点的小坐标里 */
  const G = x => E(.8 * S(x));
  F['thm-existence-uniqueness'] = {
    view: { x: [-.7, 7], y: [-.72, 3.5] },
    base: { x0: 2.6, y0: 2.45, main: 0, c0: 0, c1: 0, grow: 1 },
    scenes: {
      one: { from: { grow: 0 }, p: { main: 1 }, ms: 1700, drag: true, say: '拖动那个点，过它的曲线永远只有一条' },
      split: { from: { grow: 0 }, p: { c0: 1 }, ms: 1700, say: '同一个起点，走出了两条' },
      none: { from: { grow: 0 }, p: { c1: 1 }, ms: 1500, say: '左边只许下坡，右边只许上坡，拼出个尖角' }
    },
    at: { stmt: 'one' }, conds: [{ scene: 'split' }, { scene: 'none' }],
    grab: { p: 'x0', at: v => [v.x0, v.y0], range: [.25, 6.05], set: (x, y, v) => { v.y0 = Math.max(.6, Math.min(3.1, y)); return x; } },
    draw(g, v, H) {
      const a = v.main, k = (v.y0 - 1.7) / G(v.x0), D = [0, .38, 6.3, 3.3], inD = (x, y) => x > D[0] && x < D[2] && y > D[1] && y < D[3], on = f => x => { const y = f(x); return y > D[1] && y < D[3] ? y : NaN; };
      H.axis(g, { marks: a > .5 ? [[v.x0, 'x_0']] : [], a: a });
      H.rect(g, D[0], D[1], D[2], D[3], { c: 'ink2', fill: .07, a });
      field(g, H, (x, y) => .8 * (y - 1.7) * C(x), { a: a * .7, on: inD });
      [-.8, -.45, -.18, 0, .18, .45, .8].forEach(q => H.fn(g, on(x => 1.7 + q * G(x)), { from: D[0], to: D[2], c: 'ink2', w: 1.4, a: a * .4 }));
      const r = v.grow * 6.4; H.fn(g, on(x => 1.7 + k * G(x)), { from: Math.max(D[0], v.x0 - r), to: Math.min(D[2], v.x0 + r), c: 'main', w: 3.6, a });
      H.dot(g, v.x0, v.y0, { c: 'main', r: 8, a }); H.t(g, v.x0, v.y0, '(x_0, y_0)', { dx: 13, dy: -16, a }); H.t(g, D[2], D[3], 'D', { dx: -9, dy: 14, al: 'r', c: 'ink2', a });
      const h = .55; H.seg(g, v.x0 - h, 0, v.x0 + h, 0, { c: 'main', w: 5, a: a * .55 });
      // 反例一：y′ = 2√|y|。横 1.6 倍，竖 1.05 倍
      const b = v.c0, ox = 3.15, oy = 1.4, X = 1.75, Y = 1.05, lim = v.grow * 1.45;
      field(g, H, (x, y) => Y / X * 2 * Math.sqrt(ab((y - oy) / Y)), { a: b * .75 });
      H.seg(g, ox - lim * X, oy, ox + lim * X, oy, { c: 'sec', w: 3.4, a: b }); H.fn(g, x => { const u = (x - ox) / X; return oy + Y * u * ab(u); }, { from: ox - lim * X, to: ox + lim * X, c: 'ink', w: 3.4, a: b });
      H.t(g, ox + 1.62, oy, 'y = 0', { c: 'sec', dy: 18, a: b }); H.t(g, ox + 1.42, oy + .72, 'y = x|x|', { al: 'r', dx: -14, dy: -8, a: b }); H.t(g, g.x0, g.y1, 'y′ = 2√|y|', { dx: 12, dy: 18, size: 19, a: b });
      H.dot(g, ox, oy, { c: 'bad', r: 7.5, a: b }); H.t(g, ox, oy, 'O', { c: 'bad', dx: -4, dy: -18, al: 'c', a: b });
      // 反例二：左边斜率 −1，右边斜率 1
      const d = v.c1, s = 1.02, oy2 = 1; field(g, H, x => x < ox ? -s : s, { a: d * .75 });
      const q = v.grow * 1.9; H.seg(g, ox, oy2, ox - q, oy2 + q * s, { c: 'ink', w: 3.4, a: d }); H.seg(g, ox, oy2, ox + q, oy2 + q * s, { c: 'ink', w: 3.4, a: d });
      H.dot(g, ox, oy2, { c: 'bad', r: 7.5, a: d }); H.t(g, ox, oy2, '尖角，没有导数', { c: 'bad', dy: 22, al: 'c', a: d }); H.t(g, .75, oy2, 'f = −1', { dy: 40, al: 'c', a: d }); H.t(g, 5.6, oy2, 'f = 1', { dy: 40, al: 'c', a: d });
    }
  };

  /* 分离变量：y′ = 2xy，y(0) = 1。横轴下面挂着 f = 2x，纵轴左边挂着 1/h = 1/y，两块用同一个比例 K，面积才看得出相等 */
  const K = .84, yy = x => E(x * x);
  F['meth-separable'] = {
    tall: 250, view: { x: [-1.0, 1.4], y: [-2.75, 5] },
    base: { x: 1.08, fA: 1, hA: 1, cv: 1, P: 1, num: 1, strip: 0, dx: .09, turn: 0, mono: 0, tag: 1 },
    scenes: {
      go: { from: { x: .3 }, ms: 1900, drag: true, say: '拖动 x，两块面积一直相等', read: (v, H) => '紫块是 $\\int f\\,dx$，绿块是 $\\int dy/h$，都是 ' + H.num(v.x * v.x) },
      two: { p: { cv: .25, P: 0, num: 0 }, say: '$f$ 和 $1/h$ 都连续，两块面积都算得出' },
      strip: { from: { dx: .3 }, p: { x: .92, fA: .35, hA: .35, strip: 1, num: 0, tag: 0 }, ms: 1500, say: 'x 走一小步，多出来的两细条一样大' },
      sum: { from: { x: .3 }, p: { x: 1.15 }, ms: 1700, say: '面积处处相等，求导就回到原方程' },
      mono: { from: { x: .35 }, p: { x: 1.15, fA: .2, cv: .25, P: 0, num: .0, mono: 1 }, ms: 1900, say: '$1/h$ 不变号，y 越高，绿块只增不减' },
      back: { from: { turn: 0 }, p: { x: 1, turn: 1 }, ms: 1500, say: '给了 x，紫块定了，绿块配齐就读出 y' }
    },
    at: { stmt: 'go', 'step-0': 'two', 'step-1': 'strip', 'step-2': 'sum', 'step-3': 'mono', 'step-4': 'back' },
    grab: { p: 'x', at: v => [v.x, yy(v.x)], range: [.12, 1.2] },
    draw(g, v, H) {
      const x = v.x, y = yy(x), fk = t => -2 * t * K, big = Math.max(0, Math.min(1, (x - .5) / .15));
      const left = (y0, y1, q) => H.par(g, t => { const u = t < .5 ? y0 + (y1 - y0) * t * 2 : y1 - (y1 - y0) * (t - .5) * 2; return [t < .5 ? 0 : -K / u, u]; }, Object.assign({ c: 'third', fill: .34 }, q));
      H.area(g, fk, 0, x, { c: 'sec', fill: .34, a: v.fA }); left(1, y, { a: v.hA });
      H.axis(g, { marks: [] }); H.yaxis(g);
      H.fn(g, fk, { from: 0, to: 1.27, c: 'sec', w: 2.6 }); H.par(g, t => { const u = .84 + (4.7 - .84) * t; return [-K / u, u]; }, { c: 'third', w: 2.6 });
      H.fn(g, yy, { from: 0, to: 1.255, c: 'ink', w: 1.6, a: .45 * v.cv }); H.fn(g, yy, { from: 0, to: x, c: 'ink', w: 3.4, a: v.cv });
      if (v.strip > .01) {
        const d = v.dx, Y = yy(x + d); H.area(g, fk, x, x + d, { fill: .95, a: v.strip }); left(y, Y, { c: 'main', fill: .95, a: v.strip });
        [[x, y], [x + d, Y]].forEach(p => { H.seg(g, p[0], 0, p[0], p[1], { dash: true, c: 'ink2', w: 1.3, a: v.strip }); H.seg(g, 0, p[1], p[0], p[1], { dash: true, c: 'ink2', w: 1.3, a: v.strip }); });
        H.t(g, x, fk(x), 'f dx', { c: 'main', dx: -12, dy: 12, al: 'r', a: v.strip }); H.t(g, -.42, (y + Y) / 2, 'dy/h', { c: 'main', al: 'r', a: v.strip });
      }
      H.seg(g, x, 0, x, y, { dash: true, c: 'ink2', a: v.P * (1 - v.strip) }); H.seg(g, 0, y, x, y, { dash: true, c: 'ink2', a: v.P * (1 - v.strip) });
      if (v.mono > .01) H.seg(g, -K / y, y, .12, y, { c: 'third', w: 2.4, a: v.mono });
      if (v.turn > .01) { const B = t => { const a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; return [.5 * a - .5 * b - .4 * c, -1.15 * a - 2.6 * b + .72 * c]; }, z = v.turn; H.par(g, t => B(t * z * .97), { c: 'main', w: 2.8, a: z }); const p = B(z * .94), q = B(z); H.arrow(g, p[0], p[1], q[0], q[1], { c: 'main', w: 2.8, a: z }); H.t(g, -.42, -1.35, '一样大', { c: 'main', al: 'r', a: z }); }
      H.t(g, x * .7, fk(x * .7) / 2, H.num(x * x), { c: 'main', al: 'c', dy: 1, a: v.num * big }); H.t(g, -.2, 1 + (y - 1) * .36, H.num(x * x), { c: 'main', al: 'c', a: v.num * big });
      H.t(g, 1.3, fk(1.27), 'f(x)', { c: 'sec', dy: 15, al: 'r' }); H.t(g, -.97, 1.72, '1/h(y)', { c: 'third' });
      H.t(g, x, 0, 'x', { dx: 9, dy: -11, a: v.P * v.tag }); H.t(g, 0, y, 'y', { dx: 9, dy: -12, a: Math.max(v.P * v.tag, v.mono) });
      H.dot(g, 0, 1, { r: 5 }); H.dot(g, x, y, { r: 8, a: v.P });
      H.t(g, g.x0, g.y1, 'y′ = 2xy', { dx: 12, dy: 18, size: 19 });
    }
  };

  /* 丢解与常数解：y′ = y(2 − y) 的墙；反例一 y′ = √|1−y²|（正弦贴墙），反例二 y′ = (2/x) y（抛物线碰墙） */
  F['prop-s71-constant-sol'] = {
    view: { x: [-3.4, 3.4], y: [-1.05, 3.05] },
    base: { y0: .7, main: 0, wall: 1, cv: 1, lie: 0, bandA: 0, c0: 0, c1: 0, grow: 1 },
    scenes: {
      go: { from: { grow: 0 }, p: { main: 1 }, ms: 1700, drag: true, say: '上下拖起点，曲线贴着黄墙走，就是碰不到', read: v => v.y0 === 0 || v.y0 === 2 ? '踩在墙上，整条解就躺平成常数' : v.y0 > 0 && v.y0 < 2 ? '夹在两堵墙中间，两头都贴墙' : '在墙外面，也穿不过来' },
      wall: { p: { main: 1, cv: 0 }, say: '$h$ 的零点 0 和 2，水平线就是解' },
      lie: { from: { lie: 0 }, p: { main: 1, cv: 0, lie: 1 }, ms: 1500, say: '碰到墙的那条，只能跟墙完全重合' },
      band: { from: { bandA: 0, y0: .25 }, p: { main: 1, bandA: 1, y0: 1.1 }, ms: 1500, say: '不碰墙的，一辈子待在同一条带子里' },
      sin: { from: { grow: 0 }, p: { c0: 1 }, ms: 1700, say: '贴地、起飞、又贴上顶，这也是解' },
      par: { from: { grow: 0 }, p: { c1: 1 }, ms: 1700, say: '抛物线碰了一下墙，又弹开了' }
    },
    at: { stmt: 'go', 'step-0': 'wall', 'step-1': 'lie', 'step-2': 'band' },
    conds: [
      { scene: 'sin', breaks: 'step-1', why: '$h$ 在 $\\pm1$ 处不可导，存在唯一性定理用不上，碰到墙的解可以再离开。' },
      { scene: 'par', breaks: 'step-1', why: '$f=\\frac2x$ 在 $0$ 处断开，而碰墙正好发生在 $x=0$，唯一性定理管不到那里。' }
    ],
    grab: { p: 'y0', at: v => [-.6, v.y0], range: [-.6, 2.8], set: (x, y) => ab(y) < .1 ? 0 : ab(y - 2) < .1 ? 2 : y },
    draw(g, v, H) {
      const a = v.main, y0 = v.y0, x0 = -.6, sol = x => { const q = 1 + (2 / y0 - 1) * E(-2 * (x - x0)); return y0 === 0 ? 0 : q * y0 > 0 || y0 > 0 && y0 < 2 ? 2 / q : NaN; }, r = v.grow * 7;
      const safe = x => { const y = sol(x); return y0 > 2 && y < 2 || y0 < 0 && y > 0 ? NaN : y; };
      H.rect(g, g.x0, 0, g.x1, 2, { c: 'third', fill: .2, line: false, a: v.bandA * a }); H.t(g, g.x1, 1, 'J′', { c: 'third', dx: -14, al: 'r', a: v.bandA * a, size: 19 });
      field(g, H, (x, y) => y * (2 - y), { a: a * .75 });
      [0, 2].forEach(k => { H.seg(g, g.x0, k, g.x1, k, { c: 'main', w: 3, a }); H.t(g, g.x1, k, 'y = ' + k, { c: 'main', dx: -12, dy: k ? -15 : 15, al: 'r', a }); });
      H.fn(g, safe, { from: x0 - r, to: x0 + r, w: 3.4, a: a * v.cv }); H.dot(g, x0, y0, { r: 8, a: a * v.cv });
      if (v.lie > .01) { H.seg(g, -.6 - 3 * v.lie, 0, -.6 + 4 * v.lie, 0, { c: 'ink', w: 6, a: a * v.lie }); H.dot(g, -.6, 0, { r: 7, a: a * v.lie }); H.t(g, -.6, 0, '(x_1, c)', { dy: -18, al: 'c', a: a * v.lie }); }
      // 反例一
      const b = v.c0, X = .86, Y = 1.15, oy = 1, T = x => { const u = x / X; return oy + Y * (u < -Math.PI / 2 ? -1 : u > Math.PI / 2 ? 1 : S(u)); }, lim = -3.4 + 6.8 * v.grow;
      field(g, H, (x, y) => Y / X * Math.sqrt(ab(1 - ((y - oy) / Y) ** 2)), { a: b * .6 });
      [[-1, 'y = −1'], [1, 'y = 1']].forEach(p => { H.seg(g, g.x0, oy + p[0] * Y, g.x1, oy + p[0] * Y, { c: 'main', w: 3, a: b }); H.t(g, p[0] < 0 ? g.x1 : g.x0, oy + p[0] * Y, p[1], { c: 'main', dx: p[0] < 0 ? -12 : 12, dy: -15, al: p[0] < 0 ? 'r' : 'l', a: b }); });
      H.fn(g, T, { to: lim, w: 3.6, a: b }); [-1, 1].forEach(q => { if (lim > q * X * Math.PI / 2) H.dot(g, q * X * Math.PI / 2, oy + q * Y, { c: 'bad', r: 6.5, a: b }); }); H.t(g, X * Math.PI / 2, oy + Y, '到这里又躺平', { c: 'bad', dy: 19, dx: 2, a: b * (v.grow > .9 ? 1 : 0) });
      // 反例二
      const d = v.c1, q = 1.9 * v.grow; field(g, H, (x, y) => ab(x) < .02 ? 0 : 2 / x * y, { a: d * .6 });
      H.seg(g, g.x0, 0, g.x1, 0, { c: 'main', w: 3, a: d }); H.t(g, g.x1, 0, 'y = 0', { c: 'main', dx: -12, dy: 16, al: 'r', a: d });
      H.fn(g, x => .75 * x * x, { from: -3.4, to: -3.4 + 6.8 * v.grow, w: 3.6, a: d }); H.t(g, 1.55, 1.8, 'y = x^2', { dx: -14, al: 'r', a: d * (v.grow > .9 ? 1 : 0) }); H.dot(g, 0, 0, { c: 'bad', r: 7, a: d }); H.t(g, 0, 0, '碰到了', { c: 'bad', dy: 19, al: 'c', a: d });
    }
  };

  /* 齐次方程：y′ = x/y + y/x，解 y = x√(2 ln(x/a))，每条都是别人的放大；射线 y = ux 上斜率都是 u + 1/u */
  const fam = [.58, 1.12, 1.95, 3.05], hx = (u, q) => q * E(u * u / 2), hh = (g, H, q, o) => H.par(g, u => [hx(u, q), u * hx(u, q)], Object.assign({ from: 0, to: 2.6, n: 160 }, o));
  F['meth-homogeneous'] = {
    view: { x: [-.22, 5.3], y: [-.42, 2.5], eq: true },
    base: { u: .5, all: 1, tan: 1, val: 1, un: 0, tri: 0 },
    scenes: {
      ray: { from: { u: .95 }, ms: 1800, drag: true, say: '转动黄射线，线上每条曲线都一样斜', read: (v, H) => '射线 $u=' + H.num(v.u) + '$ 上，斜率全是 $' + H.num(v.u + 1 / v.u) + '$' },
      u: { from: { u: .3 }, p: { all: .25, tan: 0, val: 0, u: .85, un: 1 }, ms: 1800, say: '点在哪条射线上，就记一个 $u=y/x$' },
      tri: { from: { tri: 0 }, p: { all: .25, tan: 0, val: 0, u: .68, tri: 1 }, ms: 1500, say: '绿线升的高，等于 $u\\,dx$ 加 $x\\,du$' }
    },
    at: { stmt: 'ray', 'step-0': 'u', 'step-1': 'tri' },
    grab: { p: 'u', at: v => { const x = 4.2 / Math.max(1, v.u * 1.9); return [x, v.u * x]; }, range: [.22, 1.25], set: (x, y) => y / Math.max(.1, x) },
    draw(g, v, H) {
      const u = v.u, k = u + 1 / u; H.axis(g, { marks: v.un > .5 ? [[1, '1']] : [] }); H.yaxis(g);
      fam.forEach(q => hh(g, H, q, { w: 2.2, a: v.all * .8 })); hh(g, H, fam[1], { a: v.un, w: 3.4 }); hh(g, H, fam[0], { a: v.tri, w: 3 });
      H.seg(g, 0, 0, 6, 6 * u, { c: 'main', w: 2.6 });
      fam.forEach(q => { const x = hx(u, q); H.line(g, x, u * x, k, { c: 'third', w: 3.8, len: 27, a: v.tan }); H.dot(g, x, u * x, { c: 'third', r: 4.5, a: v.tan }); });
      const q = F['meth-homogeneous'].grab.at(v); H.dot(g, q[0], q[1], { c: 'main', r: 8, a: v.val }); H.t(g, q[0], q[1], 'y = ux', { c: 'main', dx: 4, dy: 20, a: v.val });
      if (v.un > .01) { const x = hx(u, fam[1]), y = u * x; H.seg(g, 1, 0, 1, u, { c: 'main', w: 4.5, a: v.un }); H.t(g, 1, u / 2, 'u', { c: 'main', dx: -9, al: 'r', size: 20, a: v.un }); H.dot(g, x, y, { r: 7, a: v.un }); H.t(g, x, y, '(x, y)', { dx: 13, dy: 13, a: v.un }); }
      if (v.tri > .01) { const x = hx(u, fam[0]), y = u * x, d = .82 * v.tri, a = v.tri; H.seg(g, x, y, x + d, y, { c: 'ink2', w: 2, a }); H.seg(g, x, y, x + d, y + k * d, { c: 'third', w: 3.4, a }); H.seg(g, x + d, y, x + d, y + u * d, { c: 'main', w: 4.5, a }); H.seg(g, x + d, y + u * d, x + d, y + k * d, { c: 'sec', w: 4.5, a }); H.t(g, x + d, y + u * d / 2, 'u dx', { c: 'main', dx: 11, a, size: 19 }); H.t(g, x + d, y + (k + u) * d / 2, 'x du', { c: 'sec', dx: 11, a, size: 19 }); H.dot(g, x, y, { r: 7, a }); H.t(g, x + d / 2, y, 'dx', { al: 'c', dy: 14, c: 'ink2', a }); }
      H.t(g, g.x1, g.y0, 'y′ = x/y + y/x', { dx: -12, dy: -14, al: 'r', size: 18, a: v.val });
    }
  };

  /* 一阶线性：y′ + .45y = .45·1.5 + 2.4·.45·sin(1.9x)，解 y* + Ce^{−.45x}。mu 从 0 到 1：每条都乘上 μ = e^{.45x}（再统一缩小到放得下） */
  const kk = .45, ys = x => 1.5 + 2.4 * kk * (kk * S(1.9 * x) - 1.9 * C(1.9 * x)) / (kk * kk + 3.61);
  F['meth-first-linear'] = {
    view: { x: [-.55, 4.5], y: [-.72, 3.6] },
    base: { y0: 3.1, mu: 0, cv: 1, muA: 0, gap: 0, tag: 1, famA: 1 },
    scenes: {
      go: { from: { y0: .1 }, ms: 1900, drag: true, say: '上下拖起点，放哪儿都往黄线上靠' },
      mu: { p: { cv: .35, famA: .4, muA: 1, tag: 0 }, say: '绿线是 $\\mu=e^{\\int P\\,dx}$，一直在横轴上面' },
      mul: { from: { mu: 0 }, p: { mu: 1, tag: 0 }, ms: 2000, say: '每条都乘上 $\\mu$，高度重新量一遍' },
      eqgap: { p: { mu: 1, gap: 1, tag: 0 }, ms: 900, say: '乘完只差上下平移，间距处处是 $C$' },
      back: { from: { mu: 1, gap: 1 }, p: { mu: 0, gap: 1 }, ms: 2000, say: '再除回去，间距缩成 $Ce^{-\\int P\\,dx}$' },
      vary: { p: { mu: 1, gap: 1, tag: 0 }, ms: 1200, say: '$C(x)=\\mu y$ 画出来，还是这一族平移线' }
    },
    at: { stmt: 'go', 'step-0': 'mu', 'step-1': 'mul', 'step-2': 'eqgap', 'step-3': 'back', 'step-4': 'vary' },
    grab: { p: 'y0', at: v => [0, v.y0], range: [-.35, 3.4], set: (x, y) => y },
    draw(g, v, H) {
      const m = x => Math.pow(E(kk * x), v.mu) * Math.pow(.3, v.mu), T = c => x => (ys(x) + c * E(-kk * x)) * m(x), c0 = v.y0 - ys(0);
      H.axis(g, { marks: [[0, 'x_0']] }); H.seg(g, 0, 0, 0, g.y1, { w: 1.3, a: .8 });
      [-1.25, -.7, .5, 1, 1.5, 2].forEach(c => H.fn(g, T(c), { from: 0, w: 1.8, a: .42 * v.famA }));
      H.fn(g, x => .42 * E(kk * x), { from: 0, c: 'third', w: 3, a: v.muA }); H.t(g, 3.75, .42 * E(kk * 3.75), 'μ', { c: 'third', dx: 10, dy: 14, size: 20, a: v.muA });
      if (v.gap > .01) [.55, 1.45, 2.35, 3.25].forEach((x, i) => { H.seg(g, x, T(0)(x), x, T(c0)(x), { c: 'sec', w: 4, a: v.gap }); });
      if (v.gap > .01) { const on = v.gap * (ab(v.mu - .5) > .45 ? 1 : 0); if (v.mu > .5) H.t(g, 1.45, (T(0)(1.45) + T(c0)(1.45)) / 2, 'C', { c: 'sec', dx: 9, a: on, size: 19 }); else H.t(g, 2.35, T(c0)(2.35), 'Ce^{−∫P dx}', { c: 'sec', dx: 14, dy: -16, a: on, size: 19 }); }
      H.fn(g, T(0), { from: 0, c: 'main', w: 3.6, a: v.cv }); H.fn(g, T(c0), { from: 0, w: 3.4, a: v.cv });
      H.dot(g, 0, T(c0)(0), { r: 8, a: v.cv }); H.t(g, 0, v.y0, 'y_0', { dx: 13, dy: -13, a: v.tag });
      H.t(g, 3.95, ys(3.95), 'C = 0', { c: 'main', dy: 26, al: 'c', a: v.tag });
    }
  };

  /* 线性方程的初值问题：解铺满整个 I；y′ = y² 从同一点出发，走到 x0 + 1/y0 就没了 */
  const yp = x => 1.35 + .5 * S(1.4 * x), yh = x => E(-.15 * (x - 3));
  F['thm-s71-linear-ivp'] = {
    view: { x: [0, 6], y: [-.72, 3.4] },
    base: { x0: 1.9, y0: 1.15, main: 0, sq: 0, fam: 0, c0: 0, c1: 0, grow: 1 },
    scenes: {
      full: { from: { grow: 0 }, p: { main: 1, sq: 1 }, ms: 1800, drag: true, say: '拖动起点，黄线总能从头铺到尾', read: v => v.x0 + 1 / v.y0 < 5.5 ? '紫线走到半路就冲上天，黄线照样走完 $I$' : '黄线从左到右，铺满整个 $I$' },
      ab: { from: { grow: 0 }, p: { main: 1 }, ms: 1700, say: '$P$、$Q$ 在 $I$ 上连续，往两头都积得过去' },
      pick: { p: { main: 1, fam: 1 }, say: '一族里只有 $C=y_0$ 这条过起点' },
      fly: { from: { grow: 0 }, p: { c0: 1 }, ms: 1800, say: '白线从原点贴地起飞，起点相同却分了家' },
      drop: { from: { grow: 0 }, p: { c1: 1 }, ms: 1800, say: '从 1 往左走，到 0 就一头栽下去' }
    },
    at: { stmt: 'full', 'step-0': 'ab', 'step-1': 'pick' },
    conds: [
      { scene: 'fly', breaks: 'step-0', why: '$P=-\\frac1{x^2}$ 在 $0$ 附近冲向 $-\\infty$，从 $0$ 开始的积分 $A(x)$ 发散，不存在。' },
      { scene: 'drop', breaks: 'step-0', why: '$Q=\\frac1x$ 从 $1$ 往左积，到 $0$ 就发散，$B(x)$ 过不去。' }
    ],
    grab: { p: 'x0', at: v => [v.x0, v.y0], range: [.75, 5.25], set: (x, y, v) => { v.y0 = Math.max(.3, Math.min(2.9, y)); return x; } },
    draw(g, v, H) {
      const a = v.main, k = (v.y0 - yp(v.x0)) / yh(v.x0), A = .5, B = 5.5, r = v.grow * 5.2, f = c => x => yp(x) + c * yh(x);
      H.axis(g, { marks: a > .5 ? [[v.x0, 'x_0']] : [] , a }); H.rect(g, A, 0, B, g.y1, { c: 'ink2', fill: .08, line: false, a }); H.seg(g, A, 0, B, 0, { c: 'main', w: 5, a: a * .55 }); H.t(g, B, 0, 'I', { c: 'main', dx: -12, dy: -13, al: 'r', a, size: 19 });
      [-.9, -.45, .45, .9, 1.35].forEach(c => H.fn(g, f(k + c), { from: A, to: B, w: 1.6, a: .45 * v.fam * a }));
      const e = v.x0 + 1 / v.y0; H.fn(g, x => 1 / (e - x), { from: v.x0, to: Math.min(e - .001, v.x0 + r), c: 'sec', w: 2.6, a: v.sq * a, steep: true }); H.seg(g, e, 0, e, g.y1, { c: 'sec', dash: true, a: v.sq * a * v.grow });
      H.t(g, e, 2.95, 'y′ = y^2', { c: 'sec', dx: e > 4.4 ? -34 : 9, al: e > 4.4 ? 'r' : 'l', a: v.sq * a * (v.grow > .9 && e < 6 ? 1 : 0) });
      H.fn(g, f(k), { from: Math.max(A, v.x0 - r), to: Math.min(B, v.x0 + r), c: 'main', w: 3.6, a });
      H.dot(g, v.x0, v.y0, { c: 'main', r: 8, a }); H.t(g, v.x0, v.y0, '(x_0, y_0)', { dx: -7, dy: v.y0 < .9 ? -22 : 22, al: 'r', a });
      // 反例一：e^{−1/x}，横 1.05，竖 3.1
      const b = v.c0, ox = 2.9, oy = .75, X = 1.05, Y = 3.1, up = x => { const u = (x - ox) / X; return u <= 0 ? oy : oy + Y * E(-1 / u); };
      field(g, H, (x, y) => { const u = (x - ox) / X; return (y - oy) / Y / (u * u) * Y / X; }, { a: b * .65, on: x => ab(x - ox) > .1 });
      H.seg(g, 0, oy, 6, oy, { c: 'sec', w: 3.4, a: b }); H.fn(g, up, { from: ox, to: ox + v.grow * 3.1, w: 3.6, a: b }); H.dot(g, ox, oy, { c: 'bad', r: 7.5, a: b });
      H.t(g, 5.35, oy, 'y = 0', { c: 'sec', dy: 18, al: 'c', a: b }); H.t(g, 4.7, up(4.7), 'e^{−1/x}', { dx: -12, dy: -14, al: 'r', a: b }); H.t(g, ox, oy, 'O', { c: 'bad', dy: 19, al: 'c', a: b });
      // 反例二：ln x，横 1.5，竖 .8
      const d = v.c1, ax = 1.6, X2 = 1.5, h = 1.75, ln = x => h + .8 * L((x - ax) / X2), lo = ax + X2 * (1 - v.grow * .999);
      H.seg(g, 0, h, 6, h, { w: 1.3, a: d * .8 }); H.seg(g, ax, g.y0, ax, g.y1, { c: 'bad', dash: true, w: 2, a: d }); H.fn(g, ln, { from: lo, to: 6, w: 3.6, a: d, steep: true }); H.dot(g, ax + X2, h, { r: 7, a: d });
      H.t(g, ax + X2, h, '(1, 0)', { dy: 19, dx: 6, a: d }); H.t(g, 5.1, ln(5.1), 'ln x', { dy: -16, al: 'c', a: d, up: true }); H.t(g, ax, g.y1, '过不去', { c: 'bad', dx: -11, dy: 24, al: 'r', a: d }); H.t(g, ax, h, '0', { dx: -8, dy: 15, al: 'r', c: 'ink2', a: d });
    }
  };

  /* 解的结构：两个特解 y1、y2 之差是齐次解；y1 + C(y2 − y1) 扫出全部解 */
  const Y1 = ys, dd = x => 1.15 * E(-kk * x), Y2 = x => Y1(x) + dd(x);
  F['prop-s71-linear-structure'] = {
    view: { x: [-.5, 4.5], y: [-.62, 3.6] },
    base: { C: 1.75, res: 1, gap: 0, low: 0, fam: 0, two: 1, mult: 0 },
    scenes: {
      mix: { from: { C: 0 }, ms: 1900, knob: { p: 'C', min: -1, max: 2, step: .05, label: x => 'C = ' + (+x).toFixed(2).replace('-', '−') }, say: '拉 $C$，两个特解拼出别的解' },
      mult: { p: { res: 0, two: 0, mult: 1 }, say: '齐次方程的解，全是同一条乘个常数' },
      diff: { from: { low: 0 }, p: { res: 0, gap: 1, low: 1 }, ms: 1700, say: '两个特解的差落到横轴上，是齐次解' },
      all: { p: { res: 0, fam: 1 }, ms: 900, say: '$y^*$ 加上 $Cy_1$，一条也没漏' }
    },
    at: { stmt: 'mix', 'step-1': 'mult', 'step-2': 'diff', 'step-3': 'all' },
    draw(g, v, H) {
      const T = c => x => Y1(x) + c * dd(x); H.axis(g, { marks: [], a: .8 * (1 - v.mult) });
      [-1.6, -.8, .8, 1.6, 2.4].forEach(c => H.fn(g, x => c * .85 * dd(x) + 1.45, { from: 0, w: 2.2, a: v.mult * .9 })); H.seg(g, g.x0, 1.45, g.x1, 1.45, { w: 1.3, a: .8 * v.mult }); H.t(g, 0, 1.45, '0', { dx: -9, al: 'r', c: 'ink2', a: v.mult }); H.fn(g, x => .8 * .85 * dd(x) + 1.45, { from: 0, c: 'main', w: 3.4, a: v.mult }); H.t(g, 0, .8 * .85 * dd(0) + 1.45, 'y_1', { c: 'main', dx: -9, al: 'r', a: v.mult });
      [-1, -.5, .5, 1.4, 1.85].forEach(c => H.fn(g, T(c), { from: 0, w: 2, a: v.fam * .75 }));
      if (v.gap > .01) for (let i = 0; i < 12; i++) { const x = .1 + i * .38, s = v.low; H.seg(g, x, Y1(x) * (1 - s), x, Y1(x) * (1 - s) + dd(x), { c: 'main', w: 3.4, a: v.gap }); }
      H.fn(g, x => Y1(x) * (1 - v.low) + dd(x), { from: 0, c: 'main', w: 3, a: v.gap }); H.t(g, .9, dd(.9), 'y_2 − y_1', { c: 'main', dx: 16, dy: -14, a: v.gap * (v.low > .95 ? 1 : 0) });
      H.fn(g, Y1, { from: 0, c: v.fam > .5 ? 'main' : 'sec', w: 3, a: Math.max(v.two, v.fam) * (v.mult > .01 ? 1 - v.mult : 1) }); H.fn(g, Y2, { from: 0, c: 'third', w: 3, a: v.two * (1 - v.fam) });
      H.fn(g, T(v.C), { from: 0, c: 'main', w: 3.8, a: v.res });
      H.t(g, 0, Y1(0), v.fam > .5 ? 'y^*' : 'y_1', { c: v.fam > .5 ? 'main' : 'sec', dx: -9, dy: v.gap > .5 ? 5 : 0, al: 'r', a: v.two }); H.t(g, 0, Y2(0), 'y_2', { c: 'third', dx: -9, al: 'r', a: v.two * (1 - v.fam) });
      if (v.res > .01) { const x = 1.9; H.dot(g, x, T(v.C)(x), { c: 'main', r: 6, a: v.res }); H.dot(g, x, Y1(x), { c: 'sec', r: 5, a: v.res }); H.dot(g, x, Y2(x), { c: 'third', r: 5, a: v.res }); }
    }
  };

  /* 利普希茨：两个解在 x0 处差 d，之后差 d·exp(…)，斜率之差始终 ≤ .55·距离，所以关在 d·e^{L|x−x0|} 的带子里 */
  const LL = .55, bb = x => 1.55 + .34 * S(1.3 * x + .5), gp = x => E(LL * (1 - C(1.1 * x)) / 1.1), gs = x => LL * S(1.1 * x);
  F['thm-s71-lipschitz-unique'] = {
    view: { x: [-3.1, 3.1], y: [-.62, 3.5] },
    base: { d: .42, main: 0, band: 0, bl: 1, br: 1, sl: 0, c0: 0, c1: 0, grow: 1 },
    scenes: {
      go: { p: { main: 1, band: 1 }, drag: true, say: '把两个点并拢，黄带子会一起收没', read: v => v.d < .02 ? '起点一重合，两条解再也分不开' : '两条解的距离，出不了这条黄带子' },
      slope: { from: { d: .1 }, p: { main: 1, sl: 1, d: .5 }, ms: 1200, say: '离得越近，两边的斜率也越接近' },
      band: { from: { band: 0 }, p: { main: 1, band: 1 }, ms: 1200, say: '距离最多按 $e^{L|x-x_0|}$ 的速度张开' },
      right: { from: { d: .42 }, p: { main: 1, band: 1, d: 0, bl: 0 }, ms: 1900, say: '$x_0$ 处距离是 0，右边的带子没有宽度' },
      left: { from: { d: .42 }, p: { main: 1, band: 1, d: 0, br: 0 }, ms: 1900, say: '左边照样收没，两条解处处重合' },
      split: { from: { grow: 0 }, p: { c0: 1 }, ms: 1700, say: '同在原点出发，白线还是溜走了' },
      hole: { p: { c1: 1 }, say: '左边完全重合，隔着缺口，右边差了 1' }
    },
    at: { stmt: 'go', 'step-0': 'slope', 'step-1': 'band', 'step-2': 'right', 'step-3': 'left' },
    conds: [
      { scene: 'split', breaks: 'step-1', why: '两条解靠近时，斜率之差除以距离冲向无穷，找不到 $L$，$w\'\\le2Lw$ 写不出来。' },
      { scene: 'hole', breaks: 'step-2', why: '$x_0$ 在左段、$x$ 在右段，中间缺了 $0$，拉格朗日中值定理跨不过去。' }
    ],
    grab: { p: 'd', at: v => [0, bb(0) + v.d], range: [0, .85], set: (x, y) => { const d = y - bb(0); return d < .06 ? 0 : d; } },
    draw(g, v, H) {
      const a = v.main, d = v.d, w = x => d * E(LL * ab(x)), f1 = x => bb(x) + d * gp(x); H.axis(g, { marks: a > .5 ? [[0, 'x_0']] : [], a: Math.max(a, v.c1) });
      [[g.x0, 0, v.bl], [0, g.x1, v.br]].forEach(p => { H.area(g, x => bb(x) + w(x), p[0], p[1], { h: x => bb(x) - w(x), fill: .2, a: a * v.band * Math.max(.0, p[2]) }); [1, -1].forEach(s => H.fn(g, x => bb(x) + s * w(x), { from: p[0], to: p[1], c: 'main', w: 1.6, dash: true, a: a * v.band * p[2] })); });
      H.seg(g, 0, 0, 0, bb(0) + d, { c: 'ink2', dash: true, a });
      if (d < .02) [[g.x0, 0, v.bl], [0, g.x1, v.br]].forEach(p => H.fn(g, bb, { from: p[0], to: p[1], c: 'main', w: 10, a: a * v.band * p[2] * .7 }));
      H.fn(g, bb, { w: 3.4, a }); H.fn(g, f1, { c: 'sec', w: 3.2, a });
      if (v.sl > .01) { const x = 1.75, k = (f1(x + .01) - f1(x - .01)) / .02, m = (bb(x + .01) - bb(x - .01)) / .02; H.seg(g, x, bb(x), x, f1(x), { c: 'main', w: 3, a: v.sl }); H.line(g, x, f1(x), k, { c: 'main', w: 3.4, len: 44, a: v.sl }); H.line(g, x, bb(x), m, { c: 'main', w: 3.4, len: 44, a: v.sl }); H.dot(g, x, f1(x), { c: 'sec', r: 5.5, a: v.sl }); H.dot(g, x, bb(x), { r: 5.5, a: v.sl }); H.t(g, x, f1(x), '(x, y_2)', { al: 'c', dy: -22, a: v.sl }); H.t(g, x, bb(x), '(x, y_1)', { al: 'c', dy: 22, a: v.sl }); }
      H.dot(g, 0, bb(0), { r: 6, a }); H.dot(g, 0, bb(0) + d, { c: 'sec', r: 8, a });
      H.t(g, -2.75, bb(-2.75), 'φ_1', { dy: 17, al: 'c', a: a * (1 - v.sl) }); H.t(g, -2.75, f1(-2.75), 'φ_2', { c: 'sec', dy: -16, al: 'c', a: a * (1 - v.sl) * (d > .15 ? 1 : 0) });
      // 反例一：y′ = (3/2)∛y
      const b = v.c0, oy = 1.05, X = 1.35, Y = 1.1, r = v.grow * 3.1; field(g, H, (x, y) => Y / X * 1.5 * Math.cbrt((y - oy) / Y), { a: b * .7 });
      H.seg(g, -r, oy, r, oy, { c: 'sec', w: 3.4, a: b }); H.fn(g, x => oy + Y * Math.pow(x / X, 1.5), { from: 0, to: r, w: 3.6, a: b }); H.dot(g, 0, oy, { c: 'bad', r: 7.5, a: b }); H.t(g, 1.72, oy + Y * Math.pow(1.72 / X, 1.5), 'y = x^{3/2}', { dx: -12, dy: -10, al: 'r', a: b }); H.t(g, 2.55, oy, 'y = 0', { c: 'sec', dy: 18, al: 'c', a: b }); H.t(g, 0, oy, 'O', { c: 'bad', dy: 19, al: 'c', a: b });
      // 反例二：缺口
      const c = v.c1; if (c > .01) { const z = 2.6, m = .28; H.seg(g, -z, m, 0, m, { c: 'ink', w: 6, a: c }); H.seg(g, -z, m, 0, m, { c: 'sec', w: 2.4, a: c }); H.seg(g, 0, m, z, m, { c: 'ink', w: 3.4, a: c }); H.seg(g, 0, 2.3, z, 2.3, { c: 'sec', w: 3.4, a: c }); H.dot(g, 0, m, { hollow: true, r: 6, a: c }); H.dot(g, 0, 2.3, { hollow: true, r: 6, c: 'sec', a: c }); H.arrow(g, 1.4, m + .16, 1.4, 2.14, { c: 'bad', w: 2, a: c }); H.t(g, 1.4, 1.25, '差 1', { c: 'bad', dx: 12, a: c }); H.t(g, z, m, 'φ_1', { dy: -16, al: 'r', a: c }); H.t(g, z, 2.3, 'φ_2', { c: 'sec', dy: -16, al: 'r', a: c }); H.t(g, 0, 0, '0', { al: 'c', dy: 17, c: 'bad', a: c }); }
    }
  };

  /* 互换 x 与 y：y′ = y/(2x − y²) 的解是 x = y²(1 − ln y)。flip 把图绕对角线翻过来 */
  F['meth-s71-swap-xy'] = {
    view: { x: [-1.35, 4.65], y: [-.55, 2.72], eq: true },
    base: { flip: 0, x: .8, two: 0, one: 0 },
    scenes: {
      asis: { p: { two: 1 }, say: '一个 $x$ 对两个 $y$，哪一类都套不上' },
      turn: { from: { flip: 0 }, p: { flip: 1, one: 1, x: 1.7 }, ms: 1700, say: '翻过来让 $y$ 当底，$x$ 就是 $y$ 的函数' },
      both: { seq: ['asis', 'turn'], dwell: 2000 }
    },
    at: { stmt: 'both', 'step-0': 'turn' },
    draw(g, v, H) {
      const s = v.flip, P = (x, y) => [x * (1 - s) + y * s, y * (1 - s) + x * s], c = k => t => P(t * t * (k - L(t)), t);
      H.seg(g, g.x0, 0, g.x1, 0, { w: 1.3, a: .8 }); H.seg(g, 0, g.y0, 0, g.y1, { w: 1.3, a: .8 });
      H.t(g, g.x1, 0, s > .5 ? 'y' : 'x', { dx: -12, dy: 15, al: 'r', c: 'ink2' }); H.t(g, 0, g.y1, s > .5 ? 'x' : 'y', { dx: -10, dy: 14, al: 'r', c: 'ink2' });
      H.par(g, c(1), { from: .001, to: 3.6, w: 3.6, n: 300 });
      const x = v.x; if (v.two > .01) { H.seg(g, x, g.y0, x, g.y1, { c: 'main', dash: true, w: 2, a: v.two }); let q = null; for (let i = 1; i < 2600; i++) { const t = i / 1000, f = t * t * (1 - L(t)) - x; if (q != null && q * f < 0) H.dot(g, x, t, { c: 'main', r: 6.5, a: v.two }); q = f; } }
      if (v.one > .01) { const X = x * x * (1 - L(x)); H.seg(g, x, g.y0, x, g.y1, { c: 'main', dash: true, w: 2, a: v.one }); H.dot(g, x, X, { c: 'main', r: 6.5, a: v.one }); }
      H.t(g, g.x1, g.y1, s > .5 ? 'x′ = (2/y)x − y' : 'y′ = y/(2x − y^2)', { al: 'r', dx: -12, dy: 18, size: 19 });
    }
  };

  /* 可化为齐次：y′ = (x − y + 1)/(x + y − 3)，两条直线交在 (1, 2)，从那里看就是齐次方程；第 (1)(3) 种：y′ = (x + y)²，沿 x + y = c 斜率不变 */
  F['meth-s71-reducible-homog'] = {
    view: { x: [-1.7, 5.1], y: [-.5, 3.2], eq: true },
    base: { th: -.36, cen: 0, par: 0, ray: 0, ax: 0, c: 1.2 },
    scenes: {
      go: { from: { th: .35, ax: 0 }, p: { cen: 1, ray: 1, ax: 1 }, ms: 1900, drag: true, say: '转动黄线，从 (1,2) 出发一路斜率不变', read: (v, H) => { const k = Math.tan(v.th); return '这条射线上，斜率全是 $' + H.num((1 - k) / (1 + k)).replace('−', '-') + '$'; } },
      par: { from: { c: -.8 }, p: { par: 1, c: 2.0 }, ms: 2000, say: '右边只看 $x+y$，沿黄线斜率全相同' },
      move: { from: { ax: 0 }, p: { cen: 1, ax: 1, ray: 0 }, ms: 1700, say: '原点搬到两直线的交点，常数项就没了' }
    },
    at: { stmt: 'go', 'step-0': 'par', 'step-1': 'move', 'step-2': 'par' },
    grab: { p: 'th', at: v => [1 + 2.1 * C(v.th), 2 + 2.1 * S(v.th)], range: [-.72, .52], set: (x, y) => Math.atan2(y - 2, Math.max(.05, x - 1)) },
    draw(g, v, H) {
      const a = v.cen, b = v.par, f = (x, y) => (x - y + 1) / (x + y - 3), ox = v.ax, oy = 2 * v.ax;
      field(g, H, f, { a: a * .75 }); H.seg(g, g.x0, g.x0 + 1, g.x1, g.x1 + 1, { c: 'sec', w: 2, a: a * .75 }); H.seg(g, g.x0, 3 - g.x0, g.x1, 3 - g.x1, { c: 'third', w: 2, a: a * .75 });
      H.seg(g, g.x0, 0, g.x1, 0, { w: 1.2, a: .45 }); H.seg(g, 0, g.y0, 0, g.y1, { w: 1.2, a: .45 }); H.seg(g, g.x0, oy, g.x1, oy, { c: 'ink', w: 2, a: a * .9 * v.ax }); H.seg(g, ox, g.y0, ox, g.y1, { c: 'ink', w: 2, a: a * .9 * v.ax });
      if (v.ray > .01) { const c = C(v.th), s = S(v.th); H.seg(g, 1, 2, 1 + 7 * c, 2 + 7 * s, { c: 'main', w: 2.6, a: v.ray }); for (let i = 1; i < 12; i++) { const r = i * .42, x = 1 + r * c, y = 2 + r * s; if (ab(r - 2.1) > .1 && x < g.x1) tick(g, H, x, y, f(x, y), { c: 'main', w: 3.6, len: 11, a: v.ray }); } H.dot(g, 1 + 2.1 * c, 2 + 2.1 * s, { c: 'main', r: 8, a: v.ray }); }
      H.dot(g, 1, 2, { r: 6.5, a }); H.t(g, 1, 2, '(h, k)', { dx: -12, dy: -2, al: 'r', a });
      field(g, H, (x, y) => (x + y) * (x + y), { a: b * .75 }); [v.c].forEach(q => { H.seg(g, g.x0, q - g.x0, g.x1, q - g.x1, { c: 'main', w: 2.2, a: b * .8 }); for (let i = -14; i < 15; i++) { const x = q / 2 + i * .33; tick(g, H, x, q - x, q * q, { c: 'main', w: 3.6, len: 11, a: b }); } }); H.t(g, g.x1, g.y1, 'y′ = (x + y)^2', { al: 'r', dx: -12, dy: 18, size: 18, a: b });
    }
  };
})();

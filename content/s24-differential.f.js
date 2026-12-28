/* 主图：2.4 函数的微分。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* 微分的定义与几何意义：竖着看，切线涨了 dy，曲线涨了 Δy，中间那截是 o(Δx) */
  const X0 = 1.05, C2 = .19, f1 = x => .62 + .08 * x + C2 * x * x, K1 = .08 + 2 * C2 * X0, Y0 = f1(X0);
  function split(g, v, H) {
    const d = v.dx, x = X0 + d, yt = Y0 + K1 * d, y = f1(x), py = Math.abs(g.Y(0) - g.Y(1)), big = h => clamp((h * py - 11) / 5, 0, 1), side = Math.abs(d) * (g.X(1) - g.X(0)) > 70;
    H.axis(g, { marks: [[X0, 'x_0']] }); H.seg(g, X0, Y0, X0, 0, { dash: true }); H.seg(g, x, Y0, x, 0, { dash: true }); if (side) H.t(g, x, 0, 'x_0+Δx', { dy: 17, al: 'c', c: 'ink2' });
    H.fn(g, f1, { from: .06, to: 4.4, w: 3.2 }); H.fn(g, z => Y0 + K1 * (z - X0), { from: .2, to: v.alt > .5 ? 4.3 : x + .1, c: 'sec', w: 2.4, a: v.tan });
    if (v.alt > .01) H.fn(g, z => Y0 + v.k * (z - X0), { from: .5, to: 4.3, c: 'third', w: 2.2, dash: [8, 5], a: v.alt });
    H.seg(g, X0, Y0, x, Y0, { c: 'ink2', w: 2 }); H.t(g, X0 + d / 2, Y0, 'Δx', { al: 'c', dy: 15, c: 'ink2', a: d > .45 ? 1 : 0 });
    if (v.alt > .5) { const ya = Y0 + v.k * d; H.seg(g, x, y, x, ya, { c: 'third', w: 4.5, a: v.alt }); H.t(g, x, (y + ya) / 2, '差', { c: 'third', dx: 9, a: big(Math.abs(y - ya)) }); }
    else { H.seg(g, x, Y0, x, yt, { c: 'main', w: 5, a: v.dy }); H.seg(g, x, yt, x, y, { c: 'third', w: 5, a: v.gap }); H.t(g, x, (Y0 + yt) / 2, 'dy', { c: 'main', dx: 10, a: v.dy * big(yt - Y0), size: 19 }); H.t(g, x, (yt + y) / 2, 'o(Δx)', { c: 'third', dx: 10, a: v.gap * big(y - yt) }); }
    if (v.whole > .01) { const q = x + .82; H.seg(g, x, Y0, q + .06, Y0, { c: 'ink2', w: 1.2, dash: true, a: v.whole }); H.seg(g, x, y, q + .06, y, { c: 'ink2', w: 1.2, dash: true, a: v.whole }); H.seg(g, q, Y0, q, y, { c: 'ink', w: 2.4, a: v.whole }); H.t(g, q, (Y0 + y) / 2, 'Δy', { dx: 7, a: v.whole * big(y - Y0) }); }
    H.dot(g, X0, Y0, { r: 6 }); H.dot(g, x, y, { r: H.pin ? 5.5 : 8.5 });
    if (v.rat > .01) { const r = (y - Y0 - (v.alt > .5 ? v.k : K1) * d) / d; H.t(g, .2, 3.02, '差 ÷ Δx = ' + H.num(r), { c: 'third', a: v.rat }); }
    if (v.nm > .01) { H.t(g, X0, Y0, 'M_0', { al: 'r', dx: -6, dy: -15, a: v.nm }); }
  }
  const drag = { p: 'dx', at: v => [X0 + v.dx, f1(X0 + v.dx)], range: [.12, 2.2], set: x => x - X0, wide: true }, B1 = { dx: 2, dy: 1, gap: 1, whole: 1, tan: 1, rat: 1, alt: 0, k: 1.15, nm: 0 };
  F['def-differential'] = {
    view: { x: [-.02, 4.5], y: [-.62, 3.35] }, base: B1, grab: drag,
    scenes: { cut: { from: { dx: .9 }, p: { dx: 2 }, ms: 1300, drag: true, say: '往左拖，绿的那截缩得最快', read: (v, H) => 'Δx 剩 ' + H.num(v.dx) + '，绿的只有它的 ' + Math.round(C2 * v.dx * 100) + '%' } },
    at: { stmt: 'cut' }, draw: split
  };
  F['prop-s24-geom'] = {
    view: { x: [-.02, 4.5], y: [-.62, 3.35] }, base: B1, grab: drag,
    scenes: {
      all: { p: { nm: 1, dx: 1.9 }, drag: true, say: '切线上涨的是 $\\d y$，曲线上涨的是 Δy' },
      s0: { p: { dx: 1.9, gap: 0, whole: 0, rat: 0 }, say: '切线走过 Δx，正好升高 $\\d y$' },
      s1: { from: { dx: 1.9 }, p: { dx: .75, whole: 0 }, ms: 1800, say: '往左一靠，差 ÷ Δx 一路往 0 掉' },
      s2: { from: { dx: 1.9, alt: 1 }, p: { dx: .5, alt: 1, dy: 0, gap: 0, whole: 0 }, ms: 2000, say: '换一条斜率不对的线，差 ÷ Δx 去不了 0' }
    },
    at: { stmt: 'all', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' }, draw: split
  };

  /* 放大镜：把宽 Δx 的一小段放大到固定的宽 W。竖着的高就是 Δy ÷ Δx；z = 1 时按实际大小画 */
  const OX = .62, OY = .5, W = 2.6;
  function lens(g, v, H) {
    const q = v.dx, w = W * (1 - v.z + v.z * q), A = v.A * w, top = (v.A + v.c * q) * w, X = OX + w, Q = s => [OX + s * w, OY + (v.A * s + v.c * q * s * s) * w], py = Math.abs(g.Y(0) - g.Y(1)), big = h => clamp((Math.abs(h) * py - 10) / 5, 0, 1), sm = (4.4 - OX) / w;
    H.seg(g, OX, OY, X, OY, { c: 'ink2', w: 2 }); H.t(g, OX + w / 2, OY, v.z > .5 ? 'Δx' : '放大到 1', { al: 'c', dy: 16, c: 'ink2', size: 16 });
    const r = v.A * 1.0; H.seg(g, OX - .4, OY - .4 * r, X + (v.par > .5 ? .1 : .5), OY + r * (X + (v.par > .5 ? .1 : .5) - OX), { c: 'main', w: 3 });
    if (v.two > .01) { const B = v.B * w; H.seg(g, OX - .2, OY - .2 * v.B, Math.min(X + .4, OX + 2.75 / v.B), OY + v.B * (Math.min(X + .4, OX + 2.75 / v.B) - OX), { c: 'sec', w: 3, a: v.two }); H.seg(g, X, OY + top, X, OY + B, { c: 'sec', w: 3.4, a: v.two, dash: [4, 4] }); H.t(g, X, OY + (top + B) / 2, '差', { c: 'sec', dx: 9, a: v.two * big(B - top) }); H.dot(g, X, OY + B, { c: 'sec', r: 5, a: v.two }); }
    H.par(g, s => Q(s), { from: -.14 * (1 + 2 * v.z), to: Math.min(1.25 + 1.3 * v.z, sm), w: 3.2 });
    if (v.par > .01) {
      H.seg(g, X, OY, X, OY + A, { c: 'main', w: 5, a: v.par }); H.seg(g, X, OY + A, X, OY + top, { c: 'third', w: 5, a: v.par });
      H.t(g, X, OY + A / 2, v.eqx > .5 ? 'dx' : v.z > .5 ? 'A·Δx' : 'A', { c: 'main', dx: 11, size: 19, a: v.par * big(A) }); H.t(g, X, OY + (A + top) / 2, v.z > .5 ? 'o(Δx)' : 'o(Δx)/Δx', { c: 'third', dx: 11, a: v.par * big(top - A), size: 16 });
      if (v.hb > .01) { H.seg(g, X - .22, OY, X - .22, OY + top, { c: 'ink', w: 2, a: v.hb }); H.seg(g, X - .28, OY + top, X, OY + top, { c: 'ink2', w: 1.3, a: v.hb }); H.t(g, X - .22, OY + A * .62, v.z > .5 ? 'Δy' : 'Δy/Δx', { al: 'r', dx: -8, dy: 14, a: v.hb * big(top) }); }
    }
    if (v.two > .01) { H.seg(g, X, OY + A, X, OY + top, { c: 'third', w: 4, a: v.two }); H.t(g, X, OY + (A + top) / 2, '差', { c: 'third', dx: 9, a: v.two * big(top - A) }); { const same = v.B - v.A < .1; H.t(g, X, OY + A, v.n2 > .5 ? '斜率 2' : same ? '斜率 A = B' : '斜率 A', { c: 'main', dx: 8, dy: 17, size: 16, a: v.two }); H.t(g, X, OY + v.B * w, v.n2 > .5 ? '斜率 5' : '斜率 B', { c: 'sec', al: 'r', dx: -12, dy: -8, size: 16, a: same ? 0 : v.two }); } if (v.ab > .01) { const q = X + .58; H.seg(g, X, OY + A, q + .06, OY + A, { dash: true, a: v.ab }); H.seg(g, X, OY + v.B * w, q + .06, OY + v.B * w, { dash: true, a: v.ab }); H.seg(g, q, OY + A, q, OY + v.B * w, { c: 'ink', w: 2.6, a: v.ab }); H.t(g, q, OY + (A + v.B * w) / 2, 'B−A', { dx: 7, size: 16, a: v.ab }); } H.dot(g, X, OY + A, { c: 'main', r: 5, a: v.two }); }
    H.dot(g, OX, OY, { r: 6 }); H.dot(g, X, OY + top, { r: 6 });
    H.t(g, .16, 3.0, 'Δx = ' + H.num(q), { c: 'ink2', a: v.tag });
  }
  const B2 = { dx: .7, z: 0, A: .45, c: .44, par: 1, hb: 1, two: 0, B: 1.05, n2: 0, tag: 1, eqx: 0, ab: 0 }, kn = { p: 'dx', min: .02, max: 1, step: .02, label: x => 'Δx = ' + x.toFixed(2) };
  F['thm-differentiable-iff'] = {
    view: { x: [-.02, 4.5], y: [0, 3.35] }, base: B2,
    scenes: {
      zoom: { from: { dx: 1 }, p: { dx: .7 }, ms: 1200, knob: kn, say: '调小 Δx 再放大，曲线就贴成切线', read: (v, H) => '高 ' + H.num(v.A + v.c * v.dx) + '，其中 $A$ 占 ' + H.num(v.A) + '，多出的在消失' },
      s0: { from: { dx: .9 }, p: { dx: .06 }, ms: 2200, say: '绿的那截消失，Δy/Δx 就趋于 $A$' },
      s1: { from: { dx: .6, z: 0 }, p: { dx: .6, z: 1, hb: 0 }, ms: 1700, say: '两边乘回 Δx，绿的就是 $o(\\Delta x)$' },
      s2: { p: { dx: .62, A: 1.485, c: 0, z: 1, hb: 0, tag: 0, eqx: 1 }, ms: 1100, say: '换成 $y=x$：竖的 $\\d x$ 和横的 Δx 一样长' }
    },
    at: { stmt: 'zoom', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' }, draw: lens
  };
  F['lem-s24-unique-linear'] = {
    view: { x: [-.02, 4.5], y: [0, 3.35] }, base: Object.assign({}, B2, { par: 0, two: 1, hb: 0, A: .35, B: .95, c: .42 }),
    scenes: {
      zoom: { from: { dx: 1 }, p: { dx: .6 }, ms: 1200, knob: kn, say: '调小 Δx 再放大，曲线只肯贴住一条', read: v => (v.dx < .15 ? '贴住的只有黄线，另一条差得老远' : '调小 Δx 再放大，曲线只肯贴住一条') },
      s0: { p: { dx: .5 }, say: '假设两条线的差都比 Δx 小得多' },
      s1: { from: { dx: .5 }, p: { dx: .5, B: .95, ab: 1 }, say: '两个差一正一负，相减正好是两条线的间隔 $B-A$' },
      s2: { from: { dx: .5 }, p: { dx: .04, B: .35 }, ms: 1900, say: '两个差都得消失，间隔只能是 0，两条线重合' },
      loose: { from: { dx: 1 }, p: { dx: .55, z: 1, A: .4, B: 1, c: .2, n2: 1 }, ms: 1200, knob: kn, say: '按实际大小画，两个差都会缩成 0', read: v => (v.dx < .2 ? '斜率 2 和 5 都“误差趋于 0”，分不出谁对' : '按实际大小画，两个差都会缩成 0') }
    },
    at: { stmt: 'zoom', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [{ scene: 'loose', breaks: 'step-0', why: '取 $B=5$，$\\beta/\\Delta x=\\Delta x-3\\to-3$，不是 $0$。误差只是趋于 $0$，保证不了除以 $\\Delta x$ 以后还趋于 $0$。' }],
    draw: lens
  };

  /* 一阶微分形式不变性：dx 放大成 du，du 再放大成 dy；下面那一级从不过问 u 从哪来 */
  const G1 = 1.55, F1 = 1.6, LX = .85, RY = [2.72, 1.5, .28];
  function plotAt(cx, cy, s) { return (x, y) => [cx + x * s, cy + y * s]; }
  F['thm-diff-invariance'] = {
    view: { x: [-.02, 4.5], y: [-.35, 3.2] },
    base: { d: 1, up: 1, low: 1, dir: 0, cap: 0, gr: 0, bad: 0 },
    grab: { p: 'd', at: v => [LX + .82 * v.d, RY[0]], range: [.35, 1.45], set: x => (x - LX) / .82 },
    scenes: {
      two: { from: { up: 0 }, p: { up: 1 }, ms: 1500, drag: true, say: '拖长 $\\d x$，下面这一级永远是乘 $f\'(u)$', read: (v, H) => '$\\d y$ 总是 $\\d u$ 的 ' + F1 + ' 倍，上面怎么变都一样' },
      s0: { p: { up: 0 }, say: '$u$ 自己做主，$\\d y=f\'(u)\\,\\d u$' },
      s1: { p: { up: .25, low: .25, dir: 1 }, ms: 900, say: '链式法则：从 $\\d x$ 一口气放大到 $\\d y$' },
      s2: { p: { up: 1, low: 1 }, ms: 900, say: '前半截 $g\'(x)\\,\\d x$ 正好就是 $\\d u$' },
      noF: { p: { gr: 1, up: 0, low: 0, bad: 0 }, say: '合起来在 0 处是平的，$f$ 却是个尖角' },
      noG: { p: { gr: 1, up: 0, low: 0, bad: 1 }, say: '合起来在 0 处是平的，$g$ 却是个尖角' }
    },
    at: { stmt: 'two', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [
      { scene: 'noF', breaks: 'step-1', why: '这一步用链式法则，要求 $f$ 在 $u=0$ 处可导。$|u|$ 在那里是尖角，$f\'(u)$ 不存在。' },
      { scene: 'noG', breaks: 'step-1', why: '这一步用链式法则，要求 $g$ 在 $x=0$ 处可导。$|x|$ 在那里是尖角，$g\'(x)$ 不存在。' }
    ],
    draw(g, v, H) {
      const a0 = 1 - v.gr, L = [.82 * v.d, .82 * v.d * G1, .82 * v.d * G1 * F1], nm = ['x', 'u', 'y'], al = [Math.max(v.up, v.dir), Math.max(v.low, .3), 1];
      const beam = (i, j, c, a) => H.par(g, t => [[LX, RY[i]], [LX + L[i], RY[i]], [LX + L[j], RY[j]], [LX, RY[j]]][Math.min(3, Math.round(t * 3))], { n: 3, fill: .2, c, a });
      if (a0 > .01) {
        beam(0, 1, 'sec', v.up * a0); beam(1, 2, 'main', v.low * a0); beam(0, 2, 'main', v.dir * a0);
        RY.forEach((y, i) => { const a = a0 * al[i]; H.seg(g, .38, y, 4.42, y, { c: 'muted', w: 1.3, a: a * .8 }); H.t(g, .2, y, nm[i], { al: 'c', c: 'ink2', a }); });
        [['dx', 'ink'], ['du', 'sec'], ['dy', 'main']].forEach((q, i) => { const a = a0 * al[i]; H.seg(g, LX, RY[i], LX + L[i], RY[i], { c: q[1], w: 5.5, a }); H.dot(g, LX, RY[i], { r: 4.5, c: q[1], a }); H.dot(g, LX + L[i], RY[i], { r: i || H.pin ? 5 : 8.5, c: q[1], a }); H.t(g, LX + L[i], RY[i], q[0], { c: q[1], dx: 12, dy: -13, size: 19, a }); });
        H.t(g, LX + (L[0] + L[1]) / 2, (RY[0] + RY[1]) / 2, '乘 g′(x)', { c: 'sec', dx: 14, dy: 3, a: v.up * a0 * (v.dir > .5 ? 0 : 1) }); H.t(g, LX + (L[1] + L[2]) / 2, (RY[1] + RY[2]) / 2, '乘 f′(u)', { c: 'main', dx: 12, dy: 3, a: v.low * a0 * (v.dir > .5 ? 0 : 1) });
        H.t(g, LX + (L[0] + L[2]) / 2, (RY[0] + RY[2]) / 2, '乘 f′(u)g′(x)', { c: 'main', dx: 14, dy: 4, a: v.dir * a0 });
      }
      if (v.gr > .01) {
        const a = v.gr, P = plotAt(1.1, .72, 1), Q = plotAt(3.35, .72, 1), gp = v.bad > .5;
        [P, Q].forEach(p => { const o = p(0, 0); H.seg(g, o[0] - .98, o[1], o[0] + .98, o[1], { c: 'muted', w: 1.3, a }); H.seg(g, o[0], o[1] - .3, o[0], o[1] + 1.55, { c: 'muted', w: 1.3, a: a * .8 }); });
        H.par(g, t => P(t, Math.abs(t)), { from: -.95, to: .95, a, w: 3.2 }); H.dot(g, ...P(0, 0), { c: 'bad', r: 7, a }); H.t(g, 1.1, .72, '尖角，没有导数', { c: 'bad', al: 'c', dy: 21, size: 16, a });
        H.par(g, t => Q(t, t * t), { from: -.98, to: .98, a, w: 3.2 }); H.line(g, ...Q(0, 0), 0, { len: 34, w: 4.5, a }); H.dot(g, ...Q(0, 0), { c: 'main', r: 6, a }); H.t(g, 3.35, .72, 'dy = 0', { c: 'main', al: 'c', dy: 21, a });
        H.t(g, 1.1, 2.75, gp ? 'u = g(x) = |x|' : 'y = f(u) = |u|', { al: 'c', a }); H.t(g, 3.35, 2.75, gp ? '合成 y = |x|^2 = x^2' : '合成 y = |x^2| = x^2', { al: 'c', a });
      }
    }
  };

  /* 线性近似：用切线上的高度去猜曲线 */
  const sq = x => Math.sqrt(Math.max(0, x));
  F['meth-approx'] = {
    view: { x: [-.12, 4.2], y: [-.5, 2.85] }, base: { x: 2.6, r: 0, tan: 1 },
    grab: { p: 'x', at: v => [v.x, sq(v.x)], range: [.06, 3.9], wide: true, set: x => (Math.abs(x - 1.05) < .03 ? 1.05 : x) },
    scenes: {
      guess: { from: { x: 3.6 }, p: { x: 2.6 }, ms: 1300, drag: true, say: '往 1 那边拖，黄点的猜测越来越准', read: v => '$\\sqrt{' + v.x.toFixed(2) + '}$：猜 ' + (.5 + v.x / 2).toFixed(4) + '，真值 ' + sq(v.x).toFixed(4) },
      r: { from: { x: 3.8 }, p: { x: 2.9, r: 1 }, ms: 1700, say: '舍掉的只有绿的这一小截 $R(x)$' }
    },
    at: { stmt: 'guess', 'step-0': 'r' },
    draw(g, v, H) {
      const x = v.x, y = sq(x), e = .5 + x / 2, py = Math.abs(g.Y(0) - g.Y(1)), sep = (e - y) * py;
      H.axis(g, { marks: [[1, 'x_0 = 1']] }); H.fn(g, sq, { from: 0, to: 4.15, w: 3.2 }); H.fn(g, z => .5 + z / 2, { from: -.05, to: 4.15, c: 'sec', w: 2.4 }); H.seg(g, 1, 1, 1, 0, { dash: true });
      H.seg(g, x, 0, x, Math.min(e, y), { dash: true }); H.seg(g, x, y, x, e, { c: 'third', w: 5 }); if (Math.abs(x - 1) > .75) H.t(g, x, 0, 'x', { dy: 17, al: 'c' });
      H.dot(g, 1, 1, { r: 6 }); H.dot(g, x, y, { r: H.pin ? 5.5 : 7.5 }); H.dot(g, x, e, { c: 'main', r: 6.5 });
      H.t(g, x, e, '猜 ' + e.toFixed(2), { c: 'main', al: 'r', dx: -14, dy: -16, a: 1 - v.r }); H.t(g, x, y, '真值 ' + y.toFixed(2), { al: 'l', dx: 12, dy: 17, a: 1 - v.r });
      H.t(g, x, e, 'R(x)', { c: 'third', al: 'c', dx: 10, dy: -20, a: v.r }); H.t(g, 3.95, sq(3.95), '√x', { al: 'r', dy: 20, a: Math.abs(x - 3.4) > .7 ? 1 : 0 });
    }
  };

  /* 乘积的微分：长方形长大一圈，两根长条留下，角上那块扔掉 */
  F['prop-s24-diff-arith'] = {
    view: { x: [-.1, 4.5], y: [-.45, 3.2] }, base: { d: 1, s: 1, prod: 0 },
    grab: { p: 'd', at: v => [.55 + 2.5 + .8 * v.d, .25 + 1.75 + .62 * v.d], range: [.12, 1.25], set: (x, y) => ((x - 3.05) / .8 + (y - 2) / .62) / 2 },
    scenes: {
      grow: { from: { d: .1 }, p: { d: 1 }, ms: 1300, drag: true, say: '把右上角往回拖，角上那块消失得最快', read: v => '角上那块只剩两根长条的 ' + Math.round(100 * .8 * .62 * v.d / (1.75 * .8 + 2.5 * .62)) + '%' },
      s2: { from: { d: 1 }, p: { d: .55, prod: 1 }, ms: 1200, say: '留下两根长条：$v\\,\\d u+u\\,\\d v$' }
    },
    at: { stmt: 'grow', 'step-2': 's2' },
    draw(g, v, H) {
      const x = .55, y = .25, u = 2.5, w = 1.75, du = .8 * v.d, dv = .62 * v.d, X = x + u, Y = y + w;
      H.rect(g, x, y, X, Y, { c: 'ink', fill: .1, w: 2.4 }); H.rect(g, X, y, X + du, Y, { c: 'main', fill: .42, w: 1.6 }); H.rect(g, x, Y, X, Y + dv, { c: 'main', fill: .42, w: 1.6 }); H.rect(g, X, Y, X + du, Y + dv, { c: 'third', fill: .3, w: 1.6, a: 1 - .6 * v.prod });
      H.t(g, x + u / 2, y, 'u', { al: 'c', dy: 14 }); H.t(g, x, y + w / 2, 'v', { al: 'r', dx: -9 }); H.t(g, X + du / 2, y, 'du', { al: 'c', dy: 14, c: 'main', a: v.d > .3 ? 1 : 0 }); H.t(g, x, Y + dv / 2, 'dv', { al: 'r', dx: -7, c: 'main', a: v.d > .3 ? 1 : 0 });
      H.t(g, x + u / 2, y + w / 2, 'uv', { al: 'c', size: 20 }); H.t(g, X + du / 2, y + w / 2, 'v du', { al: 'c', a: v.d > .62 || v.prod > .5 ? 1 : 0, dx: v.d > .62 ? 0 : 22 + 30 * v.d }); H.t(g, x + u / 2, Y + dv / 2, 'u dv', { al: 'c', a: v.d > .45 ? 1 : 0 }); H.t(g, X + du / 2, Y + dv / 2, 'du dv', { al: 'c', c: 'third', size: 16, a: v.d > .75 ? 1 : 0 });
      if (!H.pin) H.dot(g, X + du, Y + dv, { r: 8.5 });
    }
  };

  /* 只有断点说明 */
  F['prop-s24-equiv-dy'] = { conds: [{ breaks: 'step-1', why: '这一步要除以 $\\d y=f\'(x_0)\\Delta x$。$x^3$ 在 $0$ 处导数是 $0$，$\\d y$ 恒为 $0$，不能当分母。' }] };
  F['cor-s24-equiv-gen'] = { conds: [{ breaks: 'step-0', why: '$\\varphi(h)$ 的分母是 $f\'(x_0)h$。$\\cos$ 在 $0$ 处导数为 $0$，分母恒为 $0$，$\\varphi$ 写不出来。' }, { breaks: 'step-1', why: '要把 $h=u-x_0$ 代进 $\\varphi$，得保证 $h\\ne0$。$u=x\\sin\\frac1x$ 在 $x=\\frac1{k\\pi}$ 处都等于 $0$。' }] };
  F['prop-s24-quad-bound'] = { conds: [{ breaks: 'step-0', why: '$[-1,1]$ 中间夹着 $0$，$|x|$ 在那里不可导，有限增量公式用不上。' }, { breaks: 'step-1', why: '这一步要用 $|f\'\'(\\zeta)|\\le M$，$\\zeta$ 落在中间。$f\'\'(\\zeta)=6\\zeta>0$，压不进 $M=0$。' }] };
})();

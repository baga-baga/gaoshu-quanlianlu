/* 主图：7.3 线性微分方程。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, C = Math.cos, E = Math.exp, L = Math.log, R = Math.sqrt, ab = Math.abs, PI = Math.PI;
  function tick(g, H, x, y, k, o) { const l = (o.len || 8) / Math.hypot(1 / g.px, k / g.py); H.seg(g, x - l, y - k * l, x + l, y + k * l, o); }
  const clip = (g, x0, y0, x1, y1, f) => { const c = g.ctx; c.save(); c.beginPath(); c.rect(g.X(x0), g.Y(y1), g.X(x1) - g.X(x0), g.Y(y0) - g.Y(y1)); c.clip(); f(); c.restore(); };

  /* 线性：输入放大 C 倍，x²y 也放大 C 倍，yy′ 放大 C² 倍。输入 y = .3 + x²/4，x ∈ [0, 2] */
  const u0 = x => .3 + x * x / 4;
  F['def-linear-ode'] = {
    view: { x: [0, 10], y: [0, 5.44] },
    base: { C: 1.75 },
    scenes: { go: { from: { C: 1 }, ms: 1900, knob: { p: 'C', min: .5, max: 2, step: .05, label: x => 'C = ' + (+x).toFixed(2) }, say: '拉大 $C$，$x^2y$ 跟得上，$yy\'$ 冲过了头', read: v => ab(v.C - 1) < .03 ? '还没放大，三条都在原处' : '$y$ 放大 ' + v.C.toFixed(2) + ' 倍，$x^2y$ 一样，$yy\'$ 却是 ' + (v.C * v.C).toFixed(2) + ' 倍' } },
    at: { stmt: 'go' },
    draw(g, v, H) {
      const c = v.C, by = 1.05, box = (X, f, k, c2, col, name) => {
        const T = m => q => by + m * k * f((q - X) / 1.22), a = X, b = X + 2.44; H.seg(g, a - .15, by, b + .1, by, { w: 1.3, a: .8 }); H.seg(g, a, by - .15, a, 5, { w: 1.3, a: .8 });
        H.fn(g, T(1), { from: a, to: b, c: 'ink2', w: 1.8, a: .6 }); H.fn(g, T(c2), { from: a, to: b, c: col, w: 3.8 }); H.fn(g, T(c), { from: a, to: b, c: 'ink', w: 2, dash: true });
        H.t(g, X + 1.2, .5, name, { al: 'c', c: col, size: 20 }); return T;
      };
      box(.45, u0, 1.15, c, 'ink', 'y'); box(3.85, x => x * x * u0(x), .285, c, 'main', 'x^2y'); const T = box(7.2, x => u0(x) * x / 2, .62, c * c, 'sec', 'yy′');
      H.arrow(g, 2.98, 4.6, 3.6, 4.6, { c: 'ink2', w: 2 });
      if (c > 1.25) { const e = 7.2 + 2.44, y1 = T(c)(e), y2 = T(c * c)(e); H.seg(g, e, y1, e, y2, { c: 'sec', w: 2, dash: true }); H.t(g, e - .18, y1, '该到这儿', { al: 'r', dx: -2, dy: -13, size: 15 }); }
      H.t(g, 1.65, 4.95, '× C', { al: 'c', size: 18 }); H.t(g, 5.05, 4.95, '× C', { al: 'c', c: 'main', size: 18 }); H.t(g, 8.3, 4.95, '× C^2', { al: 'c', c: 'sec', size: 18 });
    }
  };

  /* 叠加原理：上半画 y，下半把 y 代回方程左边。主图 y″ + y = 0；反例一 y″ + y = 1；反例二 y″ = 2y³ */
  F['thm-superposition'] = {
    tall: 250, view: { x: [0, 10], y: [0, 10] },
    base: { c1: 1.4, c2: .8, main: 0, c0: 0, cc: 0, m: 1, split: 0 },
    scenes: {
      go: { from: { c1: -1.6 }, p: { main: 1 }, ms: 2200, knob: { p: 'c1', min: -2, max: 2, step: .05, label: x => 'C₁ = ' + (+x).toFixed(2).replace('-', '−') }, say: '拉 $C_1$，曲线在变，代回去一直是 0' },
      sum: { p: { main: 1, split: 1 }, say: '两份代进去各是 0，拼起来还是 0' },
      two: { from: { m: 1 }, p: { c0: 1, m: 2 }, ms: 1700, say: '翻倍以后左边成了 2，右边还是 1' },
      cube: { from: { m: 1 }, p: { cc: 1, m: 2 }, ms: 1700, say: '翻倍以后，左边 4 份，右边要 16 份' }
    },
    at: { stmt: 'go', 'step-0': 'sum' },
    conds: [
      { scene: 'two', breaks: 'step-0', why: '右端是 $1$ 不是 $0$，乘 $2$ 就变成 $2$：$L[2y]=2L[y]=2$，跟方程要的 $1$ 对不上。' },
      { scene: 'cube', breaks: 'step-0', why: '$y^3$ 翻倍成 $8$ 倍，代入左边不再等于“常数乘各自代入”，第一个等号就断了。' }
    ],
    draw(g, v, H) {
      const w = X => X * .72, my = 6.95, k = 1.08, lo = 1.75, a = v.main; H.seg(g, 0, 3.95, 10, 3.95, { c: 'rule2', w: 1 });
      const base = (q, b) => { H.seg(g, 0, b, 10, b, { w: 1.3, a: q * .8 }); };
      if (a > .01) {
        base(a, my); base(a, lo); const y1 = X => my + k * v.c1 * C(w(X)), y2 = X => my + k * v.c2 * S(w(X)), y = X => y1(X) + y2(X) - my, X = 1.05;
        H.fn(g, y1, { c: 'sec', w: 2.4, a }); H.fn(g, y2, { c: 'third', w: 2.4, a }); H.fn(g, y, { w: 3.6, a });
        H.seg(g, X, my, X, y1(X), { c: 'sec', w: 5, a }); H.seg(g, X, y1(X), X, y(X), { c: 'third', w: 5, a }); H.dot(g, X, y(X), { r: 6, a });
        H.t(g, 4.36, y1(4.36), 'C_1y_1', { c: 'sec', al: 'c', dy: v.c1 > 0 ? 17 : -17, a: a * (ab(v.c1) > .5 ? 1 : 0) }); H.t(g, 7.15, y2(7.15), 'C_2y_2', { c: 'third', al: 'l', dx: 2, dy: 16, a: a * (v.c1 > .4 ? 1 : 0) });
        H.seg(g, 0, lo, 10, lo, { c: 'main', w: 4.5, a }); H.t(g, .3, lo, v.split > .5 ? 'C_1 · 0 + C_2 · 0 = 0' : 'y″ + y = 0', { c: 'main', dy: -19, size: 18, a });
      }
      const b = v.c0; if (b > .01) {
        const s = 1.35, m0 = 5; base(b, m0); base(b, .8); H.seg(g, 0, m0 + s, 10, m0 + s, { c: 'ink2', w: 2, a: b }); H.seg(g, 0, m0 + s * v.m, 10, m0 + s * v.m, { c: 'ink', w: 3.6, a: b }); H.arrow(g, 7.6, m0 + s, 7.6, m0 + s * v.m - .15, { w: 2.4, a: b * (v.m > 1.2 ? 1 : 0) });
        H.t(g, .3, m0 + s, 'y = 1', { dy: 16, c: 'ink2', a: b }); H.t(g, .3, m0 + 2 * s, 'y = 2', { dy: -15, a: b * (v.m > 1.9 ? 1 : 0) });
        H.seg(g, 0, .8 + s, 10, .8 + s, { c: 'main', w: 3, dash: true, a: b }); H.seg(g, 0, .8 + s * v.m, 10, .8 + s * v.m, { c: 'bad', w: 4, a: b }); H.t(g, .3, .8 + s, '右边 1', { c: 'main', dy: 15, size: 16, a: b }); H.t(g, 9.7, .8 + 2 * s, 'y″ + y = 2', { c: 'bad', al: 'r', dy: 17, a: b * (v.m > 1.9 ? 1 : 0) });
      }
      const d = v.cc; if (d > .01) {
        const q = X => .55 + X * .36, m0 = 4.35, b0 = .75, s = 1.15, z = .165; base(d, m0); base(d, b0); clip(g, 0, 3.95, 10, 10, () => { H.fn(g, X => m0 + s / q(X), { c: 'ink2', w: 2, a: d }); H.fn(g, X => m0 + s * v.m / q(X), { w: 3.6, a: d }); });
        H.t(g, 1.6, m0 + s / q(1.6), '1/x', { c: 'ink2', dx: -4, dy: 13, al: 'r', a: d }); H.t(g, 1.5, m0 + 2 * s / q(1.5), '2/x', { dx: 12, dy: -12, a: d * (v.m > 1.9 ? 1 : 0) });
        clip(g, 0, 0, 10, 3.9, () => { H.fn(g, X => b0 + z * 2 * v.m / q(X) ** 3, { c: 'bad', w: 3.6, a: d }); H.fn(g, X => b0 + z * 2 * v.m ** 3 / q(X) ** 3, { c: 'main', w: 3, dash: true, a: d }); });
        H.t(g, 1.05, b0 + z * 4 / q(1.05) ** 3, '左边 4/x^3', { c: 'bad', dx: -20, dy: 10, al: 'l', size: 16, a: 0 }); H.t(g, 9.7, 3.25, '左边 4/x^3', { c: 'bad', al: 'r', size: 17, a: d * (v.m > 1.9 ? 1 : 0) }); H.t(g, 9.7, 2.35, '右边 16/x^3', { c: 'main', al: 'r', size: 17, a: d * (v.m > 1.9 ? 1 : 0) });
      }
    }
  };

  /* 线性无关：左边 2eˣ 和 eˣ，右边 2eˣ 和 e⁻ˣ，同一个 k 去凑 y1 − k·y2 */
  F['def-linear-indep'] = {
    view: { x: [0, 10], y: [0, 5.44] },
    base: { k: 2 },
    scenes: { go: { from: { k: .3 }, ms: 2300, knob: { p: 'k', min: 0, max: 3, step: .05, label: x => 'k = ' + (+x).toFixed(2) }, say: '左边能压成平线，右边怎么拉 $k$ 都不行', read: v => ab(v.k - 2) < .03 ? '左边压平了，线性相关；右边还翘着' : '黄线是 $y_1-ky_2$，看哪边能压平' } },
    at: { stmt: 'go' },
    draw(g, v, H) {
      const by = 1.95, s = .43, half = (X0, f1, f2, n1, n2) => {
        const x = X => (X - X0) / 1.75, a = X0 - 2.15, b = X0 + 2.15; clip(g, a, 0, b, 5.44, () => {
          H.seg(g, a, by, b, by, { w: 1.3, a: .8 }); H.fn(g, X => by + s * f1(x(X)), { from: a, to: b, c: 'sec', w: 2.2, a: .85 }); H.fn(g, X => by + s * f2(x(X)), { from: a, to: b, c: 'third', w: 2.2, a: .85 }); H.fn(g, X => by + s * (f1(x(X)) - v.k * f2(x(X))), { from: a, to: b, c: 'main', w: 4 });
        }); H.t(g, X0 - .5, 5.05, n1, { c: 'sec', al: 'r', size: 18 }); H.t(g, X0 + .5, 5.05, n2, { c: 'third', al: 'l', size: 18 });
      };
      half(2.45, x => 2 * E(x), E, 'y_1 = 2e^x', 'y_2 = e^x'); half(7.55, x => 2 * E(x), x => E(-x), 'y_1 = 2e^x', 'y_2 = e^{−x}'); H.seg(g, 5, .2, 5, 5.2, { c: 'rule2', w: 1.4 });
      H.t(g, 2.45, .45, ab(v.k - 2) < .03 ? 'y_1 − 2y_2 = 0' : 'y_1 − ky_2', { c: 'main', al: 'c' }); H.t(g, 9.7, .45, ab(v.k - 2) < .03 ? 'y_1 − 2y_2' : 'y_1 − ky_2', { c: 'main', al: 'r' });
    }
  };

  /* 齐次通解结构：左边解曲线，右边初值平面 (y(x0), y′(x0))。y″ = y，基底 eˣ → (1,1)，e⁻ˣ → (1,−1) */
  const SX = 7.95, SY = 2.72, SK = .92, GX = 2.95, KX = 1.95, KY = .75, BY = 1.45;
  F['thm-homog-structure'] = {
    view: { x: [0, 10], y: [0, 5.44], eq: true },
    base: { a: 1.6, b: .55, main: 0, parts: 1, par: 1, std: 0, truth: 0, c0: 0, c1: 0, q: 1, lab: 1 },
    scenes: {
      go: { from: { a: .4, b: -1.5 }, p: { main: 1 }, ms: 1900, drag: true, say: '拖黄箭头换初值，两根基底总凑得出', read: (v, H) => '$C_1=' + H.num((v.a + v.b) / 2) + '$，$C_2=' + H.num((v.a - v.b) / 2) + '$，只有这一组' },
      comb: { from: { a: -1.2, b: 1.2 }, p: { main: 1 }, ms: 1800, say: '系数随便配，拼出来的都是解' },
      match: { from: { a: -.6, b: -1.4 }, p: { main: 1, truth: 1, parts: 0 }, ms: 2200, say: '高度和斜率一对上，整条就重合了' },
      uniq: { p: { main: 1, parts: .25 }, say: '黄箭头拆成两根基底，只有一种拆法' },
      std: { from: { std: 0 }, p: { main: 1, std: 1 }, ms: 1700, say: '初值取 (1,0) 和 (0,1)，就造出一对基底' },
      flat: { from: { q: -1.1 }, p: { c0: 1, q: .9 }, ms: 2000, say: '两根箭头同在一条线，红点够不着' },
      abs: { from: { q: 0 }, p: { c1: 1, q: 1 }, ms: 1700, say: '右半边跟 $x^3$ 重合，过了 0 又翘起来' }
    },
    at: { stmt: 'go', 'step-0': 'comb', 'step-1': 'match', 'step-2': 'uniq', 'step-3': 'std' },
    conds: [
      { scene: 'flat', breaks: 'step-1', why: '在 $0$ 处要 $C_1+2C_2=1$，又要 $C_1+2C_2=-1$，行列式是 $0$，这组系数解不出来。' },
      { scene: 'abs', breaks: 'step-1', why: '$P$ 在 $0$ 处断开，唯一性定理用不了：右边对上了 $x^3$，左边照样能分家。' }
    ],
    grab: { p: 'a', at: v => [SX + SK * v.a, SY + SK * v.b], range: [-1.9, 1.9], set: (x, y, v) => { v.b = Math.max(-2.3, Math.min(2.3, (y - SY) / SK)); return (x - SX) / SK; } },
    draw(g, v, H) {
      const sx = q => SX + SK * q, sy = q => SY + SK * q, xx = X => (X - GX) / KX, m = Math.max(v.main, v.c0), ch = q => (E(q) + E(-q)) / 2, sh = q => (E(q) - E(-q)) / 2, sol = (a, b) => X => BY + KY * (a * ch(xx(X)) + b * sh(xx(X))), A = GX - 2.85, B = GX + 2.7;
      const plane = a => { H.seg(g, SX - 1.85, SY, SX + 1.95, SY, { w: 1.3, a: a * .8 }); H.seg(g, SX, SY - 2.3, SX, SY + 2.3, { w: 1.3, a: a * .8 }); H.t(g, SX + 1.95, SY, 'y(x_0)', { al: 'r', dy: 15, c: 'ink2', size: 15, a: a * (1 - v.std) }); H.t(g, SX, SY + 2.35, 'y′(x_0)', { dx: -8, al: 'r', c: 'ink2', size: 15, a }); H.seg(g, A, BY, B, BY, { w: 1.3, a: a * .8 }); H.seg(g, GX, .3, GX, 5.3, { w: 1.3, a: a * .5 }); H.t(g, GX, BY, 'x_0', { dx: 7, dy: 15, c: 'ink2', a: a * v.main }); };
      plane(m);
      if (v.main > .01) {
        const a = v.main, s = v.std, v1 = [1, 1 - s], v2 = [1 - s, -1 + 2 * s], D = v1[0] * v2[1] - v1[1] * v2[0], c1 = (v.a * v2[1] - v2[0] * v.b) / D, c2 = (v1[0] * v.b - v1[1] * v.a) / D;
        clip(g, A, 0, B, 5.6, () => { H.fn(g, sol(c1 * v1[0], c1 * v1[1]), { from: A, to: B, c: 'sec', w: 2.2, a: a * v.parts }); H.fn(g, sol(c2 * v2[0], c2 * v2[1]), { from: A, to: B, c: 'third', w: 2.2, a: a * v.parts }); if (v.truth) H.fn(g, sol(1.6, .55), { from: A, to: B, w: 7, a: v.truth * .75 }); H.fn(g, sol(v.a, v.b), { from: A, to: B, c: 'main', w: 3.6, a }); });
        H.dot(g, GX, BY + KY * v.a, { c: 'main', r: 7, a }); const sl = KY * v.b / KX, l = 1.05 / Math.hypot(1, sl); H.arrow(g, GX, BY + KY * v.a, GX + l, BY + KY * v.a + sl * l, { c: 'main', w: 3, z: 11, a });
        if (v.truth > .01) { H.dot(g, sx(1.6), sy(.55), { hollow: true, r: 8, a: v.truth }); H.t(g, sx(1.6), sy(.55), '目标', { dx: -2, dy: -20, al: 'c', size: 16, a: v.truth }); }
        const P = [c1 * v1[0], c1 * v1[1]], Q = [c2 * v2[0], c2 * v2[1]]; H.seg(g, sx(P[0]), sy(P[1]), sx(v.a), sy(v.b), { c: 'third', dash: true, w: 2, a: a * v.par }); H.seg(g, sx(Q[0]), sy(Q[1]), sx(v.a), sy(v.b), { c: 'sec', dash: true, w: 2, a: a * v.par });
        H.arrow(g, SX, SY, sx(P[0]), sy(P[1]), { c: 'sec', w: 3.4, z: 11, a }); H.arrow(g, SX, SY, sx(Q[0]), sy(Q[1]), { c: 'third', w: 3.4, z: 11, a }); H.arrow(g, SX, SY, sx(v.a), sy(v.b), { c: 'main', w: 3.4, z: 13, a }); H.dot(g, sx(v.a), sy(v.b), { c: 'main', r: 7.5, a: a * (H.pin ? 0 : 1) });
        const tag = (U, t, c) => { const n = Math.hypot(U[0], U[1]); if (n < .5) return; const z = v.a * U[1] - v.b * U[0] > 0 ? 1 : -1; H.t(g, sx(U[0] / 2), sy(U[1] / 2), t, { c, al: 'c', size: 16, dx: -z * U[1] / n * 24, dy: -z * U[0] / n * 15, a }); }; tag(P, 'C_1y_1', 'sec'); tag(Q, 'C_2y_2', 'third');
      }
      if (v.c0 > .01) {
        const a = v.c0; H.seg(g, sx(-2), sy(-2), sx(2.3), sy(2.3), { c: 'ink2', dash: true, w: 2, a }); H.arrow(g, SX, SY, sx(2), sy(2), { c: 'third', w: 3.4, z: 11, a }); H.arrow(g, SX, SY, sx(1), sy(1), { c: 'sec', w: 4.4, z: 11, a }); H.t(g, sx(1), sy(1), 'e^x', { c: 'sec', dx: -10, dy: -8, al: 'r', a }); H.t(g, sx(2), sy(2), '2e^x', { c: 'third', dx: -13, dy: 0, al: 'r', a });
        H.dot(g, sx(1), sy(-1), { c: 'bad', r: 7.5, a }); H.t(g, sx(1), sy(-1), 'e^{−x}', { c: 'bad', dx: 12, dy: 8, a });
        clip(g, A, 0, B, 5.6, () => { [-1.4, -.7, .5, 1.6].forEach(q => H.fn(g, sol(q, q), { from: A, to: B, w: 1.7, a: a * .5 })); H.fn(g, sol(v.q, v.q), { from: A, to: B, c: 'main', w: 3.4, a }); H.fn(g, sol(1, -1), { from: A, to: B, c: 'bad', w: 3.6, a }); }); H.dot(g, sx(v.q), sy(v.q), { c: 'main', r: 6.5, a }); H.dot(g, GX, BY + KY, { c: 'bad', r: 6, a }); H.t(g, B, .55, 'C_1e^x + 2C_2e^x', { c: 'main', al: 'r', dx: -4, size: 16, a });
      }
      if (v.c1 > .01) {
        const a = v.c1, X = q => 5 + 2.7 * q, Y = q => 2.6 + .95 * q; H.seg(g, .3, Y(0), 9.7, Y(0), { w: 1.3, a: a * .8 }); H.seg(g, 5, .1, 5, 5.4, { w: 1.3, a: a * .6 }); const f = q => (q - 5) / 2.7;
        H.fn(g, q => Y(f(q) ** 3), { c: 'main', w: 6, from: .8, to: 9.2, a: a * .85 }); H.fn(g, q => Y(ab(f(q)) ** 3), { from: 5, to: 5 + 4.2 * v.q, w: 2.8, c: 'bad', a }); H.fn(g, q => Y(ab(f(q)) ** 3), { from: 5 - 4.2 * v.q, to: 5, w: 3.8, c: 'bad', a });
        H.dot(g, X(0), Y(0), { c: 'bad', r: 7, a }); H.dot(g, X(1), Y(1), { r: 6.5, a }); H.t(g, X(1), Y(1), 'x_0 = 1', { dx: 12, dy: 14, a }); H.t(g, X(-1.2), Y(1.73), '|x|^3 也是解', { c: 'bad', dx: 14, dy: -6, a }); H.t(g, X(-1.2), Y(-1.73), 'C_1 + C_2x^3', { c: 'main', dx: 14, dy: 6, a }); H.t(g, X(0), Y(0), '0', { c: 'bad', dy: 19, dx: 8, a });
      }
    }
  };

  /* 非齐次通解结构：y″ + y = 一次式，特解 y* 就是这条直线；y = y* + c1·cos x + c2·sin x。下半画差 y − y* */
  const NX = X => X * .82, ns = X => 5.0 + .24 * X, NK = 1.0;
  F['thm-nonhomog-structure'] = {
    tall: 250, view: { x: [-.65, 10], y: [0, 10] },
    base: { c1: 1.35, c2: .55, mix: 1, one: 1, low: 0, two: 0, lowY: 1, sup: 0, st: 1 },
    scenes: {
      go: { from: { c1: -1.2 }, ms: 2000, drag: true, say: '拖起点，变的只有绕着 $y^*$ 摆的那份' },
      two: { from: { low: 0 }, p: { two: 1, low: 1, lowY: 0 }, ms: 1900, say: '两个解一减，$f$ 抵掉，剩下齐次解' },
      add: { from: { mix: 0 }, p: { mix: 1 }, ms: 1900, say: '把齐次解叠到 $y^*$ 上，全部解都在这儿' },
      sup: { p: { one: 0, lowY: 0, st: 0, sup: 1 }, say: '右端拆两份各求各的，特解加起来就行' }
    },
    at: { stmt: 'go', 'step-0': 'two', 'step-1': 'add', 'step-2': 'sup' },
    grab: { p: 'c1', at: v => [0, ns(0) + NK * v.c1], range: [-1.35, 1.45], set: (x, y) => (y - ns(0)) / NK },
    draw(g, v, H) {
      const Y = X => NK * (v.c1 * C(NX(X)) + v.c2 * S(NX(X))), Y2 = X => NK * (.25 * C(NX(X)) - .3 * S(NX(X))), lo = 1.55, D = X => Y(X) - Y2(X), top = X => ns(X) + v.mix * Y(X);
      H.seg(g, g.x0, 3.35, g.x1, 3.35, { c: 'rule2', w: 1, a: 1 - v.sup }); H.seg(g, 0, lo, g.x1, lo, { w: 1.3, a: .8 * (1 - v.sup) });
      H.fn(g, ns, { from: 0, c: 'main', w: 3.2, a: v.st }); H.t(g, 9.6, ns(9.6), 'y^*', { c: 'main', dy: v.two > .5 ? 20 : 20, al: 'c', size: 19, a: v.st });
      if (v.lowY > .01) { for (let i = 0; i < 24; i++) { const X = i * .43; H.seg(g, X, ns(X), X, top(X), { c: 'sec', w: 1.8, a: v.lowY * .7 }); H.seg(g, X, lo, X, lo + Y(X), { c: 'sec', w: 1.8, a: v.lowY * .7 }); } H.fn(g, X => lo + Y(X), { from: 0, c: 'sec', w: 3.2, a: v.lowY }); H.t(g, 2.1, lo + 1.15, 'Y = C_1y_1 + C_2y_2', { c: 'sec', dx: 4, dy: -4, a: v.lowY * (v.c1 > .6 ? 1 : 0) }); }
      if (v.two > .01) { const z = v.low; H.fn(g, X => ns(X) + Y2(X), { from: 0, c: 'third', w: 3.2, a: v.two }); for (let i = 0; i < 24; i++) { const X = i * .43, b = (ns(X) + Y2(X)) * (1 - z) + lo * z; H.seg(g, X, b, X, b + D(X), { c: 'sec', w: 2, a: v.two * .8 }); } H.fn(g, X => (ns(X) + Y2(X)) * (1 - z) + lo * z + D(X), { from: 0, c: 'sec', w: 3.2, a: v.two }); H.t(g, 0, ns(0) + Y(0), 'φ', { dx: -9, al: 'r', size: 19, a: v.two }); H.t(g, 0, ns(0) + Y2(0), 'ψ', { c: 'third', dx: -9, al: 'r', size: 19, a: v.two }); H.t(g, 2.4, lo + 1.2, 'φ − ψ', { c: 'sec', a: v.two * (z > .95 ? 1 : 0) }); }
      H.fn(g, top, { from: 0, w: 3.6, a: v.one }); H.dot(g, 0, top(0), { r: 8, a: v.one * (1 - v.two) });
      if (v.sup > .01) { const a = v.sup, l1 = X => .12 * X, l2 = X => -.5 * C(1.9 * X) + .5, b1 = 6.9, b2 = 3.9, b3 = .55; [[b1, l1, 'sec', 'L[y_1^*] = f_1'], [b2, l2, 'third', 'L[y_2^*] = f_2'], [b3, X => l1(X) + l2(X), 'main', 'L[y_1^* + y_2^*] = f_1 + f_2']].forEach(q => { H.seg(g, 0, q[0], g.x1, q[0], { w: 1.2, a: a * .7 }); H.fn(g, X => q[0] + q[1](X), { from: 0, c: q[2], w: 3.2, a }); H.t(g, .1, q[0] + 2.15, q[3], { c: q[2], size: 17, a }); }); H.seg(g, g.x0, 3.62, g.x1, 3.62, { c: 'rule2', w: 1, a }); }
    }
  };

  /* 特征方程：y″ + py′ + 5y = 0，y(0) = 1，y′(0) = 0。右边复平面，根 −p/2 ± √(p²/4 − 5)；滑杆的 4.5 那一格当作 2√5，正好重根 */
  const PC = 2 * R(5), sn = p => ab(p - 4.5) < .049 ? PC : p, sol2 = (x, p, q) => { const a = p / 2, d = a * a - q; if (ab(d) < 1e-6) return (1 + a * x) * E(-a * x); if (d < 0) { const b = R(-d); return E(-a * x) * (C(b * x) + a / b * S(b * x)); } const b = R(d), r1 = -a + b, r2 = -a - b; return (r1 * E(r2 * x) - r2 * E(r1 * x)) / (r1 - r2); };
  F['form-char-eq'] = {
    view: { x: [0, 10], y: [0, 5.44], eq: true },
    base: { p: 2, cv: 1, two: 0, un: 0, env: 0, tr: .8, y0: 0, one: 0 },
    scenes: {
      go: { from: { p: 0 }, ms: 1500, knob: { p: 'p', min: 0, max: 6, step: .1, label: x => 'p = ' + (sn(+x) === PC ? '2√5' : (+x).toFixed(1)) }, say: '拉大 $p$，两个根碰头后曲线就不晃了', read: v => { const d = sn(v.p) ** 2 - 20; return ab(d) < .01 ? '$\\Delta=0$，两个根叠在一起，刚好不晃' : d < 0 ? '$\\Delta<0$，一对复根，曲线来回晃' : '$\\Delta>0$，两个实根，慢慢爬回去'; } },
      one: { from: { one: 0 }, p: { p: 6, cv: 0, one: 1 }, ms: 900, say: '根落在 $r$，$e^{rx}$ 就是一个解' },
      move: { from: { p: .3 }, p: { p: 6 }, ms: 3000, say: '$\\Delta$ 从负变正，两根碰头，再左右分开' },
      two: { p: { p: 6, two: 1 }, ms: 900, say: '两条不同的指数，配一配就是全部解' },
      dbl: { from: { un: 0 }, p: { p: 4.5, un: 1 }, ms: 2400, say: '重根时除掉 $e^{rx}$，剩下的是一条直线' },
      osc: { from: { env: 0 }, p: { p: 1, env: 1 }, ms: 1200, say: '虚部管来回晃，实部管一圈圈变小' }
    },
    at: { stmt: 'go', 'step-0': 'one', 'step-1': 'move', 'step-2': 'two', 'step-3': 'dbl', 'step-4': 'osc' },
    draw(g, v, H) {
      const p = sn(v.p), X = x => .45 + x * .86, K = 1.95, by = 2.6, xx = q => (q - .45) / .86, ox = 9.45, oy = 2.72, z = .54, d = p * p / 4 - 5, B = 6.0;
      H.seg(g, .2, by, B + .1, by, { w: 1.3, a: .8 }); H.seg(g, .45, .5, .45, 5.1, { w: 1.3, a: .8 });
      H.seg(g, 6.45, oy, 9.95, oy, { w: 1.3, a: .8 }); H.seg(g, ox, .75, ox, 4.7, { w: 1.3, a: .8 }); H.t(g, 6.45, oy, '实轴', { dy: 15, c: 'ink2', size: 15 }); H.t(g, ox, 4.95, '虚轴', { al: 'c', dx: -2, c: 'ink2', size: 15 });
      H.ring(g, ox, oy, R(5) * z, { from: PI / 2, to: 1.5 * PI, c: 'ink2', w: 1.6, dash: [3, 5], a: v.tr });
      if (v.env > .01 && d < 0) { const A = R(1 + (p / 2) ** 2 / -d); [1, -1].forEach(s => H.fn(g, q => by + s * K * A * E(-p / 2 * xx(q)), { from: .45, to: B, c: 'main', dash: true, w: 2, a: v.env })); H.t(g, 2.1, by + K * A * E(-p / 2 * xx(2.1)), 'e^{αx}', { c: 'main', dx: 10, dy: -10, a: v.env }); }
      const r1 = -p / 2 + R(Math.max(0, d)), r2 = -p / 2 - R(Math.max(0, d)), e = r => q => by + K * E(r * xx(q)), o1 = Math.max(v.one, v.two);
      H.fn(g, e(r1), { from: .45, to: B, c: 'sec', w: 3.2, a: o1 }); H.fn(g, e(r2), { from: .45, to: B, c: 'third', w: 3.2, a: o1 }); H.t(g, X(v.two > .5 ? 2 : 1.5), e(r1)(X(v.two > .5 ? 2 : 1.5)), 'e^{−x}', { c: 'sec', dx: 9, dy: v.two > .5 ? -28 : -13, a: o1 > .5 ? o1 : 0 }); H.t(g, X(.12), by, 'e^{−5x}', { c: 'third', dy: 17, a: o1 > .5 ? o1 : 0 });
      const mul = x => Math.pow(E(p / 2 * x) * .088, v.un); H.fn(g, q => by + K * sol2(xx(q), p, 5) * mul(xx(q)), { from: .45, to: B, c: v.un > .5 ? 'main' : 'ink', w: 3.6, a: v.cv }); H.t(g, B, by, 'u = ye^{−rx} = C_1 + C_2x', { c: 'main', al: 'r', dy: 21, a: v.un > .95 ? 1 : 0 }); H.dot(g, .45, by + K * mul(0), { r: 5.5, a: v.cv });
      const im = R(Math.max(0, -d)), P1 = [ox + z * r1, oy + z * im], P2 = [ox + z * r2, oy - z * im]; [P1, P2].forEach((q, i) => H.dot(g, q[0], q[1], { c: o1 > .5 ? (i ? 'third' : 'sec') : 'main', r: 7.5 }));
      if (ab(d) < .02) H.t(g, P1[0], P1[1], 'r_1 = r_2', { c: 'main', al: 'c', dy: -20 }); else if (d < 0) { const two = ab(p - 2) < .02; H.t(g, P1[0], P1[1], two ? '−1 + 2i' : 'r_1', { c: 'main', dx: -12, dy: two ? -3 : -10, al: 'r' }); H.t(g, P2[0], P2[1], two ? '−1 − 2i' : 'r_2', { c: 'main', dx: -12, dy: two ? 3 : 10, al: 'r' }); } else { H.t(g, P1[0], P1[1], o1 > .5 ? '−1' : 'r_1', { c: o1 > .5 ? 'sec' : 'main', al: 'c', dy: -19 }); H.t(g, P2[0], P2[1], o1 > .5 ? '−5' : 'r_2', { c: o1 > .5 ? 'third' : 'main', al: 'c', dy: -19 }); }
      if (v.env > .01) { H.seg(g, P1[0], oy, P1[0], P1[1], { c: 'sec', w: 3.4, a: v.env }); H.t(g, P1[0], (oy + P1[1]) / 2, 'β', { c: 'sec', dx: -8, al: 'r', size: 19, a: v.env }); H.t(g, P1[0], oy, 'α', { c: 'main', dx: -9, dy: 13, al: 'r', size: 19, a: v.env }); H.dot(g, P1[0], P1[1], { c: 'main', r: 7.5 }); }
      H.t(g, B + .05, 5.0, (p < .05 ? 'y″' : 'y″ + ' + (ab(p - 1) < .02 ? '' : p === PC ? '2√5' : p.toFixed(1).replace('.0', '')) + 'y′') + ' + 5y = 0', { al: 'r', size: 17, a: 1 - v.un });
    }
  };

  /* 待定系数（指数）：高度 P(λ) = λ² + pλ + q，斜率 P′(λ)。(p, q) = (−2, −3) 时根 −1、3；(−6, 9) 时重根 3 */
  F['meth-undetermined-1'] = {
    view: { x: [-2.5, 5.1], y: [-5.4, 6.6] },
    base: { p: -2, q: -3, la: 2, h: 1, tg: 0, k: 0, tag: 1 },
    scenes: {
      go: { from: { la: 4.2 }, p: { la: 1.8 }, ms: 1700, drag: true, say: '拖 $\\lambda$，撞上根时高度就成了 0', read: (v, H) => { const h = v.la * v.la - 2 * v.la - 3; return ab(h) < .001 ? '撞上根，高度是 0，斜率还在，多乘一个 $x$' : '高度 $P(\\lambda)=' + H.num(h) + '$，不是根，形状照抄'; } },
      both: { p: { la: 1.8, tg: 1, tag: 0 }, say: '$Q$ 前面乘的是高度，$Q\'$ 前面是斜率' },
      k0: { from: { la: 2.8 }, p: { la: .4, tg: .0, k: 0 }, ms: 1400, say: '高度不是 0，$Q$ 那项还在，$k=0$' },
      k1: { from: { la: .4 }, p: { la: 3, tg: 1 }, ms: 1700, say: '高度没了，斜率还在，靠 $Q\'$ 顶上' },
      k2: { from: { p: -2, q: -3 }, p: { p: -6, q: 9, la: 3, tg: 1 }, ms: 1900, say: '高度斜率都没了，只剩 $Q\'\'$ 能用' }
    },
    at: { stmt: 'go', 'step-0': 'both', 'step-2': 'k0', 'step-3': 'k1', 'step-4': 'k2' },
    grab: { p: 'la', at: v => [v.la, 0], range: [-2.05, 4.35], set: x => ab(x + 1) < .17 ? -1 : ab(x - 3) < .17 ? 3 : x },
    draw(g, v, H) {
      const f = x => x * x + v.p * x + v.q, x = v.la, y = f(x), k = 2 * x + v.p, hit = ab(y) < .02, dbl = ab(v.p + 6) < .02, d = v.p * v.p / 4 - v.q, r = d > .001 ? [-v.p / 2 - R(d), -v.p / 2 + R(d)] : [-v.p / 2];
      H.axis(g, { marks: [] }); H.fn(g, f, { w: 3.4 }); r.forEach((q, i) => { H.dot(g, q, 0, { r: 5 }); if (ab(q - x) > .4) H.t(g, q, 0, i ? 'r_2' : 'r_1', { dy: 18, dx: i ? 8 : -8, al: 'c', c: 'ink2' }); });
      H.seg(g, x, 0, x, y, { c: 'main', w: 6 }); H.line(g, x, y, k, { c: 'third', w: 3.4, len: 58, a: v.tg }); H.dot(g, x, y, { r: 5.5, c: 'ink' }); H.dot(g, x, 0, { c: 'main', r: 8.5 });
      H.t(g, x, 0, 'λ', { c: 'main', size: 20, al: 'c', dy: y < -.3 ? -20 : 21 });
      if (!hit) H.t(g, x, y / 2, 'P(λ)', { c: 'main', dx: x > .4 ? -11 : 11, dy: 0, al: x > .4 ? 'r' : 'l', a: ab(y) > .9 ? 1 : 0 });
      if (v.tg > .5 && !dbl) H.t(g, x, y, 'P′(λ)', { c: 'third', dx: hit ? -16 : 34, dy: hit ? -26 : 14, al: hit ? 'r' : 'l' }); if (dbl) H.t(g, x, 0, 'P′(λ) = 0', { c: 'third', dy: -22, al: 'c' });
      const tx = dbl ? -2.35 : -.05; H.t(g, tx, 5.6, hit ? (dbl ? 'k = 2' : 'k = 1') : 'k = 0', { c: 'main', size: 24, al: 'l', a: v.tg > .5 && !hit ? 0 : 1 }); H.t(g, tx, 3.7, hit ? (dbl ? 'y^* = x^2Q_me^{λx}' : 'y^* = xQ_me^{λx}') : 'y^* = Q_me^{λx}', { size: 18, a: v.tg > .5 && !hit ? 0 : 1 });
    }
  };

  /* 待定系数（三角）：y″ + y′ + 2y = sin x，y* = ½ sin x + B cos x，代入得 (½ − B) sin x + (½ + B) cos x，B = −½ 正好 */
  F['meth-undetermined-2'] = {
    tall: 250, view: { x: [0, 10], y: [0, 10] },
    base: { B: -.5, mix: 0, ph: 0, z: 0, th: 5.2, dec: 0 },
    scenes: {
      go: { from: { B: .5 }, p: { mix: 1 }, ms: 2300, knob: { p: 'B', min: -1, max: .5, step: .05, label: x => 'B = ' + (+x).toFixed(2).replace('-', '−') }, say: '拉 $B$，少了 $\\cos x$ 白线就压不上虚线', read: v => ab(v.B + .5) < .03 ? '$B=-0.5$，左边正好变成 $\\sin x$' : ab(v.B) < .03 ? '只有 $\\sin x$，$y\'$ 一求导就多出 $\\cos x$' : '白线跟虚线错开了，$B$ 还不对' },
      real: { from: { th: .3 }, p: { ph: 1 }, ms: 2600, say: '指针匀速转，读它的高度就是右端 $f$' },
      cplx: { from: { th: .3, z: 0 }, p: { ph: 1, z: 1 }, ms: 2600, say: '解的指针转得一样快，短一点，落后一点' },
      re: { from: { dec: 0 }, p: { ph: 1, z: 1, dec: 1 }, ms: 900, say: '落后的正弦，拆开必带一份 $\\cos x$' }
    },
    at: { stmt: 'go', 'step-0': 'real', 'step-1': 'cplx', 'step-2': 're' },
    draw(g, v, H) {
      const w = X => X * .95, m = v.mix;
      if (m > .01) {
        const t = 7.05, b = 2.1, y = X => t + 1.6 * (.5 * S(w(X)) + v.B * C(w(X))), l = X => b + 1.1 * ((.5 - v.B) * S(w(X)) + (.5 + v.B) * C(w(X))), hit = ab(v.B + .5) < .03;
        [t, b].forEach(q => H.seg(g, 0, q, 10, q, { w: 1.3, a: m * .8 })); H.seg(g, 0, 4.85, 10, 4.85, { c: 'rule2', w: 1, a: m });
        H.fn(g, X => t + 1.6 * .5 * S(w(X)), { c: 'sec', w: 2.2, a: m * .9 }); H.fn(g, X => t + 1.6 * v.B * C(w(X)), { c: 'third', w: 2.2, a: m * .9 }); H.fn(g, y, { w: 3.6, a: m });
        H.fn(g, l, { w: 3.8, a: m }); H.fn(g, X => b + 1.1 * S(w(X)), { c: 'main', w: 3, dash: [8, 7], a: m });
        H.t(g, .3, 9.35, 'y^* = 0.5 sin x + B cos x', { up: true, size: 17, a: m }); H.t(g, .3, 4.25, '代入左边', { size: 16, a: m }); H.t(g, 2.55, 4.25, hit ? '= 右端 sin x' : '≠ 右端 sin x', { c: 'main', up: true, size: 16, a: m });
      }
      const p = v.ph; if (p > .01) {
        const rx = 1.75, k = g.py / g.px, ry = 5, rr = 1.45,  T = X => (X - 3.75) * 1.02, X0 = 3.75, cur = X0 + v.th / 1.02, cy = q => ry + rr * k * q, pt = (A, lag) => [rx + rr * A * C(v.th - lag), cy(A * S(v.th - lag))];
        H.par(g, t => [rx + rr * C(t), cy(S(t))], { from: 0, to: 2 * PI, w: 1.6, c: 'ink2', a: p * .8 }); H.seg(g, rx, .6, rx, 9.4, { w: 1.3, a: p * .8 }); H.seg(g, .1, ry, 9.9, ry, { w: 1.3, a: p * .8 }); H.t(g, rx, 9.35, '实轴', { dx: 8, c: 'ink2', size: 15, a: p });
        H.fn(g, X => cy(S(T(X))), { from: X0, to: v.dec > .5 ? 9.9 : cur, c: 'main', w: 3.2, a: p * (1 - .6 * v.dec) }); const q = pt(1, 0); H.seg(g, q[0], q[1], cur, q[1], { c: 'main', dash: true, a: p * (1 - v.dec) }); H.arrow(g, rx, ry, q[0], q[1], { c: 'main', w: 3.6, z: 12, a: p }); H.dot(g, cur, q[1], { c: 'main', r: 6, a: p * (1 - v.dec) });
        const A = R(.5), s = pt(A, PI / 4); H.fn(g, X => cy(A * S(T(X) - PI / 4)), { from: X0, to: v.dec > .5 ? 9.9 : cur, w: 3.4, a: v.z }); H.arrow(g, rx, ry, s[0], s[1], { w: 3.6, z: 12, a: v.z }); H.dot(g, cur, s[1], { r: 6, a: v.z * (1 - v.dec) }); H.seg(g, s[0], s[1], cur, s[1], { c: 'ink2', dash: true, a: v.z * (1 - v.dec) });
        H.fn(g, X => cy(.5 * S(T(X))), { from: X0, c: 'sec', w: 2.4, dash: true, a: v.dec }); H.fn(g, X => cy(-.5 * C(T(X))), { from: X0, c: 'third', w: 2.4, dash: true, a: v.dec });
        H.t(g, X0 + PI / 2 / 1.02, cy(1), 'f', { c: 'main', al: 'c', dy: -16, size: 19, a: p * (1 - v.dec) }); H.t(g, 9.8, 1.0, v.dec > .5 ? 'y^* = 0.5 sin x − 0.5 cos x' : 'y^*', { al: 'r', up: v.dec > .5, a: v.z * Math.max(v.dec, 0), size: 17 });
      }
    }
  };

  /* 弹簧：x″ + 2n x′ + 4x = cos ωt，零初值；ω₀ = 2。res 无阻尼受迫，damp 三种阻尼，st 有阻尼受迫 */
  const OX = t => .4 + .46 * t, ot = X => (X - .4) / .46, forced = (t, w) => ab(w - 2) < 1e-3 ? t * S(2 * t) / 4 : (C(w * t) - C(2 * t)) / (4 - w * w);
  const fd = (t, w, n) => { const D = (4 - w * w) ** 2 + 4 * n * n * w * w, a = (4 - w * w) / D, b = 2 * n * w / D, wd = R(4 - n * n), c2 = (-n * a - w * b) / wd; return a * C(w * t) + b * S(w * t) + E(-n * t) * (-a * C(wd * t) + c2 * S(wd * t)); };
  F['meth-oscillation'] = {
    view: { x: [0, 10], y: [0, 5.6] },
    base: { w: 2, main: 0, damp: 0, st: 0, n: .22 },
    scenes: {
      go: { from: { w: 1.1 }, p: { main: 1 }, ms: 2600, knob: { p: 'w', min: 1, max: 3, step: .05, label: x => 'ω = ' + (+x).toFixed(2) }, say: '推力频率拉到 2，振幅就没有顶了', read: v => ab(v.w - 2) < .01 ? '$\\omega=\\omega_0=2$，共振，一圈比一圈大' : '频率错开，振幅顶多 ' + (2 / ab(4 - v.w * v.w)).toFixed(2) + '，封在黄线里' },
      damp: { p: { damp: 1 }, say: '白线来回晃，紫线慢慢爬，黄线不晃又最快' },
      res: { from: { w: 1.5 }, p: { main: 1 }, ms: 2200, say: '$\\omega$ 撞上特征根，特解多乘一个 $t$' },
      st: { from: { n: .02 }, p: { st: 1 }, ms: 2000, say: '有阻尼就封了顶，最后剩稳态那段振动' }
    },
    at: { stmt: 'go', 'step-0': 'damp', 'step-1': 'res', 'step-2': 'st' },
    draw(g, v, H) {
      const by = 3.35, K = .42, w = v.w, f = Math.max(v.main, v.st);
      H.seg(g, .1, by, 9.9, by, { w: 1.3, a: f * .8 }); H.seg(g, .4, .15, .4, 5.4, { w: 1.3, a: .8 }); H.t(g, 9.85, 1.8, 't', { al: 'r', dy: 15, c: 'ink2', a: v.damp }); H.t(g, .4, 5.25, 'x', { dx: 9, c: 'ink2' });
      H.fn(g, X => .62 + .3 * C(w * ot(X)), { from: .4, to: 9.9, c: 'sec', w: 2.6, a: f }); H.t(g, .5, 1.22, '推力 cos ωt', { c: 'sec', up: true, size: 16, a: f, dy: 1 });
      if (v.main > .01) {
        const a = v.main, r = ab(w - 2) < 1e-3; H.fn(g, X => by + K * forced(ot(X), w), { from: .4, to: 9.9, w: 2.8, a });
        if (r) [1, -1].forEach(s => H.seg(g, .4, by, 9.9, by + s * K * ot(9.9) / 4, { c: 'main', w: 2.4, dash: true, a })); else { const A = K * 2 / ab(4 - w * w); if (A < 1.95) [1, -1].forEach(s => H.seg(g, .4, by + s * A, 9.9, by + s * A, { c: 'main', w: 2.4, dash: true, a })); }
        if (r) H.t(g, 5.3, by + K * ot(5.3) / 4, '振幅 t/4', { c: 'main', al: 'r', dx: -8, dy: -14, a });
      }
      if (v.st > .01) { const n = v.n, Ks = .72, A = Ks / (2 * n * w); H.fn(g, X => by + Ks * fd(ot(X), w, n), { from: .4, to: 9.9, w: 2.8, a: v.st }); if (A < 2.2) { [1, -1].forEach(s => H.seg(g, .4, by + s * A, 9.9, by + s * A, { c: 'main', w: 2.4, dash: true, a: v.st })); H.t(g, .6, by + A, '稳态振幅', { c: 'main', dy: -14, a: v.st }); } }
      if (v.damp > .01) { const a = v.damp, b0 = 1.8, k = 2.75, fx = n => X => { const x = (X - .4) / 1.35; return b0 + k * sol2(x, 2 * n, 4); }; H.seg(g, .1, b0, 9.9, b0, { w: 1.3, a: a * .8 }); H.fn(g, fx(.45), { from: .4, w: 3.2, a }); H.fn(g, fx(3.8), { from: .4, c: 'sec', w: 3.2, a }); H.fn(g, fx(2), { from: .4, c: 'main', w: 3.8, a }); H.dot(g, .4, b0 + k, { r: 6, a }); H.t(g, 4.95, fx(.45)(4.65), '欠阻尼', { dy: -17, al: 'c', size: 16, a }); H.t(g, 2, fx(3.8)(2), '过阻尼', { c: 'sec', dx: 10, dy: -14, size: 16, a }); H.t(g, 9.7, 5.1, '黄线：临界阻尼', { c: 'main', al: 'r', size: 16, a }); }
    }
  };

  /* 高阶：1 是三重根，三个根 1−h、1、1+h 并拢，差商长成 xeˣ 和 x²eˣ */
  F['meth-higher-const'] = {
    view: { x: [-2.6, 1.75], y: [-.95, 4.9] },
    base: { h: .12, main: 1, pol: 0 },
    scenes: {
      go: { from: { h: 1 }, ms: 2600, knob: { p: 'h', min: .02, max: 1, step: .02, label: x => 'h = ' + (+x).toFixed(2) }, say: '三个根并到一起，差商就长成另外两个解', read: v => '根是 ' + (1 - v.h).toFixed(2) + '、1、' + (1 + v.h).toFixed(2) + (v.h < .1 ? '，差商已经贴住 $xe^x$ 和 $x^2e^x$' : '，差商还没贴住虚线') },
      cnt: { from: { h: 1 }, ms: 2600, say: '三个根并成一个，解照样有三个' },
      pol: { p: { main: 0, pol: 1 }, say: '每作用一次，$e^{rx}$ 前面只求一次导' }
    },
    at: { stmt: 'go', 'step-1': 'pol', 'step-2': 'pol', 'step-3': 'cnt' },
    draw(g, v, H) {
      const a = v.main, h = v.h, d1 = x => E(x) * (E(h * x) - 1) / h, d2 = x => E(x) * (E(h * x) + E(-h * x) - 2) / (h * h);
      H.axis(g, { marks: [[0, '0']] }); H.seg(g, 0, 0, 0, g.y1, { w: 1.3, a: .7 });
      H.fn(g, E, { w: 3.2, a }); H.fn(g, x => x * E(x), { c: 'ink2', w: 1.8, dash: true, a }); H.fn(g, x => x * x * E(x), { c: 'ink2', w: 1.8, dash: true, a }); H.fn(g, d1, { c: 'main', w: 3.4, a }); H.fn(g, d2, { c: 'sec', w: 3.4, a });
      H.t(g, -.62, E(-.62), 'e^x', { dx: -4, dy: -16, al: 'r', a }); H.t(g, 1.12, d1(1.12), 'xe^x', { c: 'main', dx: -9, dy: -9, al: 'r', a: a * (h < .2 ? 1 : 0) }); H.t(g, .98, d2(.98), 'x^2e^x', { c: 'sec', dx: 13, dy: 9, a: a * (h < .2 ? 1 : 0) });
      const nx = q => -1.65 + (q - 1) * .72, ny = 3.9; H.seg(g, -2.5, ny, -.8, ny, { w: 1.3, a: a * .9 }); [1 - h, 1, 1 + h].forEach((q, i) => H.dot(g, nx(q), ny, { c: ['sec', 'ink', 'main'][i], r: 6.5, a })); H.t(g, nx(1), ny, '根 r = 1', { al: 'c', dy: 21, size: 16, a });
      if (v.pol > .01) { const b = v.pol; [[x => x * x, 'ink', 'x^2', -1.75, -13, 0], [x => 2 * x, 'sec', '2x', 1.5, -12, -8], [x => 2, 'third', '2', -2.2, 0, 16], [x => 0, 'main', '0', -2.2, 0, 17]].forEach(q => { H.fn(g, q[0], { c: q[1], w: 3.4, a: b }); H.t(g, q[3], q[0](q[3]), q[2], { c: q[1], dx: q[4], dy: q[5], al: q[4] < 0 ? 'r' : 'l', size: 19, a: b }); }); }
    }
  };

  /* 二元方程组：两条直线。斜率不同必交于一点，平行就没有交点 */
  F['lem-s73-2x2'] = {
    view: { x: [-3.2, 4.4], y: [-1.7, 2.5], eq: true },
    base: { m: -.8, e: 1.1, f: 1, one: 1 },
    scenes: {
      go: { from: { m: .1 }, ms: 1800, drag: true, say: '转动紫线，转到平行，交点就跑没了', read: v => ab(v.m - .45) < .02 ? '$\\Delta=0$，两线平行，没有交点' : '$\\Delta\\ne0$，两线只交一点' },
      meet: { from: { m: .1 }, ms: 1800, say: '两条线不平行，就只交在一个点' },
      hom: { from: { f: 1 }, p: { m: .45, e: 0, f: 0 }, ms: 1800, say: '都过原点又平行，就叠成一条，全是解' }
    },
    at: { stmt: 'go', 'step-0': 'meet', 'step-1': 'hom' },
    grab: { p: 'm', at: v => [2.6, v.e * v.f + v.m * (2.6 - .4 * v.f)], range: [-1, .95], set: (x, y, v) => { const m = (y - v.e * v.f) / (2.6 - .4 * v.f); return ab(m - .45) < .06 ? .45 : m; } },
    draw(g, v, H) {
      const c = -.35 * v.f, l1 = x => c + .45 * x, l2 = x => v.e * v.f + v.m * (x - .4 * v.f), par = ab(v.m - .45) < .02, X = (v.e * v.f - v.m * .4 * v.f - c) / (.45 - v.m); H.axis(g, { marks: [] }); H.yaxis(g); H.t(g, g.x1, 0, 'u', { al: 'r', dx: -10, dy: 14, c: 'ink2' }); H.t(g, 0, g.y1, 'v', { dx: 9, dy: 14, c: 'ink2' });
      const same = par && v.f < .03; H.fn(g, l1, { w: same ? 7 : 3.4, c: same ? 'main' : 'ink' }); H.fn(g, l2, { c: 'sec', w: same ? 2.4 : 3.4 }); if (!same) H.dot(g, 2.6, l2(2.6), { c: 'sec', r: H.pin ? .1 : 8 });
      if (!par && ab(X) < 6) H.dot(g, X, l1(X), { c: 'main', r: 8 }); H.t(g, X, l1(X), '(u, v)', { c: 'main', dy: -21, al: 'c', a: !par && X > -2.6 && X < 3.8 ? 1 : 0 });
      H.t(g, g.x0, g.y1, par ? 'Δ = 0' : 'Δ ≠ 0', { c: 'main', dx: 12, dy: 18, size: 20 });
    }
  };

  /* 初值决定解：y″ + y = 0，y(x0) = d、y′(x0) = 0，E = y² + y′² 不变，|y| ≤ d */
  F['thm-s73-uniqueness'] = {
    view: { x: [-4.4, 4.4], y: [-1.75, 1.75] },
    base: { d: .75, main: 0, band: 1, l: 1, r: 1, cube: 0, sin: 0, nl: 0, grow: 1 },
    scenes: {
      go: { from: { d: 1.2 }, p: { main: 1 }, ms: 1700, drag: true, say: '把起点按回 0，整条曲线就趴平', read: v => v.d < .02 ? '位置和速度都是 0，它就永远不动' : '起点离 0 多远，它就在多宽的带子里晃' },
      band: { p: { main: 1 }, say: '能量 $E=y^2+y\'^2$ 管着它，出不了黄带' },
      right: { from: { d: .75, r: 1 }, p: { main: 1, d: 0, l: 0 }, ms: 1800, say: '起点能量是 0，右边没有本钱长起来' },
      left: { from: { d: .75, l: 1 }, p: { main: 1, d: 0, r: 0 }, ms: 1800, say: '左边倒着推一遍，也只能是 0' },
      cube: { from: { grow: 0 }, p: { cube: 1 }, ms: 1700, say: '值和斜率都是 0，白线还是溜走了' },
      cubeN: { from: { grow: 0 }, p: { cube: 1, nl: 1 }, ms: 1700, say: '同一组零初值，$y=0$ 和 $y=x^3$ 都是解' },
      sin: { from: { grow: 0 }, p: { sin: 1 }, ms: 1900, say: '位置是 0，速度是 1，照样晃个没完' }
    },
    at: { stmt: 'go', 'step-1': 'band', 'step-2': 'right', 'step-3': 'left' },
    conds: [
      { scene: 'cube', breaks: 'step-0', why: '$P=-\\frac2x$ 在含 $0$ 的闭区间上没有界，找不到那个 $M$，后面的 $K$ 也就没了。' },
      { scene: 'cubeN', breaks: 'step-1', why: '方程写不成 $y\'\'=-Py\'-Qy$，$y$ 靠近 $0$ 时推力比 $y$ 大得多，$|E\'|\\le KE$ 不成立。' },
      { scene: 'sin', breaks: 'step-2', why: '$E(0)=0^2+1^2=1$，起点能量不是 $0$，$G(x_1)\\le G(x_0)$ 推不出 $0$。' }
    ],
    grab: { p: 'd', at: v => [0, v.d], range: [0, 1.45], set: (x, y) => y < .08 ? 0 : y },
    draw(g, v, H) {
      const a = v.main, d = v.d; H.axis(g, { marks: [] }); H.t(g, 0, 0, v.sin > .5 || v.cube > .5 ? '0' : 'x_0', { dy: 17, dx: a > .5 && d > .1 ? 10 : 6, c: v.sin > .5 || v.cube > .5 ? 'bad' : 'ink2', al: 'l' });
      if (a > .01) { [[g.x0, 0, v.l], [0, g.x1, v.r]].forEach(q => { H.rect(g, q[0], -d, q[1], d, { fill: .18, line: false, a: a * q[2] }); [1, -1].forEach(s => H.seg(g, q[0], s * d, q[1], s * d, { c: 'main', dash: true, w: 1.8, a: a * q[2] })); }); H.fn(g, x => d * C(1.5 * x), { w: 3.6, a: a * (d < .02 && v.l < .5 ? .001 : 1) }); if (d < .02) { [[g.x0, v.l], [g.x1, v.r]].forEach(q => H.seg(g, 0, 0, q[0], 0, { c: 'main', w: 5.5, a: a * q[1] })); H.t(g, 0, 0, 'E(x_0) = 0', { c: 'main', dy: -22, al: 'c', a }); } H.seg(g, 0, 0, 0, d, { c: 'ink2', dash: true, a }); H.dot(g, 0, d, { c: 'main', r: 8, a }); H.t(g, g.x1, d, '√E', { c: 'main', al: 'r', dx: -12, dy: -14, a: a * (d > .15 ? 1 : 0) }); }
      if (v.cube > .01) { const b = v.cube, k = 1.55, f = x => (x / k) ** 3, q = v.grow * 2.6; H.seg(g, -4 * v.grow, 0, 4 * v.grow, 0, { c: 'sec', w: 3.6, a: b }); H.fn(g, f, { from: -q, to: q, w: 3.6, a: b }); H.dot(g, 0, 0, { c: 'bad', r: 7.5, a: b }); H.t(g, 1.5, f(1.5), 'y = x^3', { al: 'r', dx: -12, dy: -6, a: b }); H.t(g, 3.4, 0, 'y = 0', { c: 'sec', dy: 18, al: 'c', a: b }); H.t(g, g.x0, g.y1, v.nl > .5 ? 'y″ = 6y^{1/3}' : 'y″ − (2/x)y′ = 0', { dx: 12, dy: 18, size: 18, a: b }); }
      if (v.sin > .01) { const b = v.sin, q = 4.4 * v.grow; H.fn(g, x => 1.15 * S(1.5 * x), { from: -q, to: q, w: 3.6, a: b }); H.line(g, 0, 0, 1.15 * 1.5, { c: 'bad', w: 3.4, len: 40, a: b }); H.dot(g, 0, 0, { c: 'bad', r: 7, a: b }); H.t(g, .35, .6, 'y′(0) = 1', { c: 'bad', dx: -30, dy: -26, al: 'r', a: b }); }
    }
  };

  /* 朗斯基：左边两条解，右边状态箭头 (y, y′) 张成平行四边形，面积就是 W */
  const WX = 7.85, WY = 2.72, WK = 1.25;
  F['thm-wronskian'] = {
    view: { x: [0, 10], y: [0, 5.44], eq: true },
    base: { x: .7, main: 0, dep: 0, c0: 0, c1: 0 },
    scenes: {
      go: { from: { x: 0 }, p: { main: 1 }, ms: 2400, drag: true, say: '拖动 $x$，两根箭头一直撑着，面积是 1', read: v => '$W=\\cos^2x+\\sin^2x=1$，在哪儿量都一样' },
      dep: { p: { dep: 1, x: .7 }, say: '成比例的两个函数，箭头永远在一条线上' },
      zero: { p: { dep: 1, x: 0 }, ms: 900, say: '箭头共线，配一配就拼出零初值' },
      open: { from: { x: 0 }, p: { main: 1 }, ms: 1700, say: '有一处撑开了面积，两个函数就线性无关' },
      piece: { from: { x: -.9 }, p: { c0: 1, x: .75 }, ms: 2400, say: '箭头处处共线，左半边却是反着的' },
      pinch: { from: { x: 1.1 }, p: { c1: 1, x: 0 }, ms: 2200, say: '别处有面积，到 0 这一点压扁了' }
    },
    at: { stmt: 'go', 'step-0': 'dep', 'step-1': 'zero', 'step-2': 'open' },
    conds: [
      { scene: 'piece', breaks: 'step-1', why: '$x|x|$ 和 $x^2$ 不是同一个方程的解，拼出的 $z$ 也就不是解，唯一性定理用不上。' },
      { scene: 'pinch', breaks: 'step-1', why: '$P$ 在 $0$ 处断开，$z=x^3$ 的初值全是 $0$ 却不恒为零，唯一性定理在这儿不管用。' }
    ],
    grab: { p: 'x', at: v => [3 + 1.75 * v.x, 2.72], range: [-1.35, 1.35], set: x => (x - 3) / 1.75, wide: true },
    draw(g, v, H) {
      const x = v.x, X = q => 3 + 1.75 * q, xx = q => (q - 3) / 1.75, K = 1.3, set = v.main > .5 ? [C, q => S(q), q => -S(q), C, 'cos x', 'sin x', 1] : v.dep > .5 ? [q => .55 * E(q * .6), q => 1.1 * E(q * .6), q => .33 * E(q * .6), q => .66 * E(q * .6), 'y_1', 'y_2 = 2y_1', 1] : v.c0 > .5 ? [q => q * q, q => q * ab(q), q => 2 * q, q => 2 * ab(q), 'x^2', 'x|x|', .5] : [q => 1, q => q ** 3, q => 0, q => 3 * q * q, '1', 'x^3', .38], z = set[6] * WK, p = [set[0](x), set[2](x)], q = [set[1](x), set[3](x)], bad = v.c0 > .5 || v.c1 > .5;
      H.seg(g, .3, 2.72, 5.75, 2.72, { w: 1.3, a: .8 }); H.seg(g, 6.05, WY, 9.85, WY, { w: 1.3, a: .8 }); H.seg(g, WX, .35, WX, 5.1, { w: 1.3, a: .8 }); H.t(g, 9.85, WY, 'y', { al: 'r', dy: 15, c: 'ink2' }); H.t(g, WX, 5.1, 'y′', { dx: 8, dy: 4, c: 'ink2' });
      clip(g, .3, 0, 5.75, 5.44, () => { H.fn(g, t => 2.72 + K * set[0](xx(t)), { from: .3, to: 5.75, c: 'sec', w: v.c0 > .5 ? 5 : 3 }); H.fn(g, t => 2.72 + K * set[1](xx(t)), { from: .3, to: 5.75, c: 'third', w: 3 }); });
      H.seg(g, X(x), .5, X(x), 5, { c: 'ink2', dash: true }); H.dot(g, X(x), 2.72 + K * p[0], { c: 'sec', r: 6 }); H.dot(g, X(x), 2.72 + K * q[0], { c: 'third', r: 6 }); H.dot(g, X(x), 2.72, { r: 6.5, a: H.pin ? 0 : 1 });
      const w = u => [WX + z * u[0], WY + z * u[1]], P = w(p), Q = w(q), T = w([p[0] + q[0], p[1] + q[1]]); H.par(g, t => [[WX, WY], P, T, Q][Math.min(3, Math.round(t))], { from: 0, to: 3, n: 3, fill: .35, c: 'main' });
      if (Math.hypot(q[0], q[1]) * z > .1) H.arrow(g, WX, WY, Q[0], Q[1], { c: 'third', w: 3.6, z: 12 }); if (Math.hypot(p[0], p[1]) * z > .1) H.arrow(g, WX, WY, P[0], P[1], { c: 'sec', w: v.c0 > .5 || v.dep > .5 ? 5 : 3.6, z: 12 });
      if (v.c1 > .5 && ab(x) < .05) H.dot(g, WX, WY, { c: 'bad', r: 7 }); const W = p[0] * q[1] - p[1] * q[0]; H.t(g, 9.8, .6, 'W = ' + H.num(W), { al: 'r', c: bad && ab(W) < .01 ? 'bad' : 'main', size: 19 });
      const L1 = v.main > .5 ? [-.3, C(-.3), 0, -15, 'c'] : v.dep > .5 ? [-1.2, .55 * E(-.72), 0, 16, 'c'] : v.c0 > .5 ? [-1.2, 1.44, 13, 0, 'l'] : [-1.2, 1, 0, -15, 'c'], L2 = v.main > .5 ? [1.2, S(1.2), 0, -16, 'c'] : v.dep > .5 ? [-.7, 1.1 * E(-.42), 0, -17, 'c'] : v.c0 > .5 ? [-1.15, -1.32, 12, 2, 'l'] : [-1.05, -1.15, 12, 4, 'l'];
      H.t(g, X(L1[0]), 2.72 + K * L1[1], set[4], { c: 'sec', dx: L1[2], dy: L1[3], al: L1[4], up: v.main > .5 }); H.t(g, X(L2[0]), 2.72 + K * L2[1], set[5], { c: 'third', dx: L2[2], dy: L2[3], al: L2[4], up: v.main > .5 });
    }
  };

  F['prop-s73-two-fn'] = { conds: [{ breaks: 'step-1', why: '$x<0$ 时 $y_2=0$，比值根本没有；右半边比值是 $1$，推不出整段都有 $y_1=y_2$。' }] };

  /* 线性方程解的存在性：y″ + y = 0 从任意初值出发都铺满数轴；反例一 y″ − (2/x)y′ = 0；反例二 y″ = 2y³，y = 1/(1 − x) */
  F['thm-s73-existence'] = {
    view: { x: [-3.6, 3.6], y: [-1.6, 2.3] },
    base: { d: 1, k: 1, main: 0, c0: 0, c1: 0, grow: 1 },
    scenes: {
      go: { from: { grow: 0 }, p: { main: 1 }, ms: 1900, drag: true, say: '拖箭头换起步斜率，解总能铺满整条轴' },
      flat: { from: { grow: 0 }, p: { c0: 1 }, ms: 1700, say: '想以斜率 1 出发，可每条解在 0 处都是平的' },
      blow: { from: { grow: 0 }, p: { c1: 1 }, ms: 1900, say: '走到 $x=1$ 就冲上天，右边再也没有它' }
    },
    at: { stmt: 'go' }, conds: [{ scene: 'flat' }, { scene: 'blow' }],
    grab: { p: 'k', at: v => [.75, v.d * .7 + v.k * .75], range: [-1.6, 1.7], set: (x, y, v) => (y - v.d * .7) / .75 },
    draw(g, v, H) {
      H.axis(g, { marks: [] }); const a = v.main, r = 3.7 * v.grow;
      if (a > .01) { const h = v.d * .7, f = x => h * C(1.35 * x) + v.k / 1.35 * S(1.35 * x); H.fn(g, f, { from: -r, to: r, w: 3.6, a }); H.arrow(g, 0, h, .75, h + v.k * .75, { c: 'main', w: 3.4, z: 13, a }); H.dot(g, .75, h + v.k * .75, { c: 'main', r: 7, a }); H.dot(g, 0, h, { r: 6.5, a }); H.seg(g, 0, 0, 0, h, { c: 'ink2', dash: true, a }); H.t(g, 0, 0, 'x_0', { al: 'c', dy: 17, c: 'ink2', a }); H.t(g, 0, h, 'y_0', { dx: -11, dy: -10, al: 'r', a }); H.t(g, .75, h + v.k * .75, 'y_0′', { c: 'main', dx: 13, a }); }
      const b = v.c0; if (b > .01) { const o = .6; [-.8, -.35, -.14, .14, .35, .8].forEach(q => H.fn(g, x => o + q * x * x * x * .35, { from: -r, to: r, w: 2, a: b * .7 })); H.seg(g, -r, o, r, o, { c: 'ink', w: 2, a: b * .7 }); H.seg(g, 0, 0, 0, o, { c: 'ink2', dash: true, a: b }); H.arrow(g, 0, o, .95, o + .95, { c: 'bad', w: 3.4, z: 13, a: b }); H.dot(g, 0, o, { c: 'bad', r: 7, a: b }); H.t(g, .95, o + .95, '要的斜率 1', { c: 'bad', dx: 10, dy: -8, size: 16, a: b }); H.t(g, 0, 0, '0', { al: 'c', dy: 17, c: 'ink2', a: b }); H.t(g, g.x0, g.y1, 'y″ − (2/x)y′ = 0', { dx: 12, dy: 18, size: 18, a: b }); }
      const c = v.c1; if (c > .01) { const e = .985 * v.grow + .01; H.fn(g, x => .6 / (1 - x), { from: -r, to: Math.min(e, r), w: 3.6, a: c, steep: true }); H.seg(g, 1, g.y0, 1, g.y1, { c: 'bad', dash: true, w: 2, a: c }); H.seg(g, 1, 0, g.x1, 0, { c: 'bad', w: 4, a: c }); H.t(g, 2.3, 0, '走不到这边', { c: 'bad', al: 'c', dy: 18, size: 16, a: c }); H.t(g, 1, 0, '1', { c: 'bad', dx: -9, dy: 16, al: 'r', a: c }); H.dot(g, 0, .6, { r: 6.5, a: c }); H.t(g, -1.9, .3, 'y = 1/(1 − x)', { dy: -20, al: 'c', a: c }); H.t(g, g.x0, g.y1, 'y″ = 2y^3', { dx: 12, dy: 18, size: 18, a: c }); }
    }
  };
})();

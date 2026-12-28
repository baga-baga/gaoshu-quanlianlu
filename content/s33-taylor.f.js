/* 主图：3.3 泰勒公式。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, CO = Math.cos, PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const fac = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }, num = (x, d) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d == null ? 2 : d);
  const root = (f, a, b, n) => { n = n || 200; let p = f(a); for (let i = 1; i <= n; i++) { const x = a + (b - a) * i / n, q = f(x); if (p * q <= 0) { let l = a + (b - a) * (i - 1) / n, r = x; for (let j = 0; j < 50; j++) { const m = (l + r) / 2; if (p * f(m) > 0) l = m; else r = m; } return (l + r) / 2; } p = q; } return null; };

  /* f = sin，在 x_0 = π/4 处展开；n 可以是小数，这时最后一项只加上一部分，好让曲线平滑地贴过去 */
  const X0 = PI / 4, cf = k => S(X0 + k * PI / 2) / fac(k), pn = (u, n) => { let s = 0, m = Math.floor(n + 1e-9); for (let k = 0; k <= m; k++) s += cf(k) * Math.pow(u, k); const r = n - m; return r > 1e-6 ? s + r * cf(m + 1) * Math.pow(u, m + 1) : s; };
  const Rk = (u, n, k) => { let s = S(X0 + u + k * PI / 2); for (let j = k; j <= n; j++) s -= cf(j) * fac(j) / fac(j - k) * Math.pow(u, j - k); return s; };
  const hug = (n, d) => { let u = 0; while (Math.abs(u) < 7 && Math.abs(S(X0 + u) - pn(u, n)) < .05) u += d * .02; return u; };
  const xiOf = (n, u) => { const t = Rk(u, n, 0) * fac(n + 1) / Math.pow(u, n + 1), r = root(q => S(X0 + q + (n + 1) * PI / 2) - t, u * 1e-3, u * .999); return r; };
  const V = { x: [-5.3, 6.9], y: [-2.15, 2.35] };
  function base(g, v, H) {
    const n = v.n, ni = Math.round(n), a = v.main; H.axis(g, { marks: [[X0, 'x_0']], a: a });
    if (v.bar > .01) { const l = X0 + hug(n, -1), r = X0 + hug(n, 1); H.seg(g, Math.max(l, g.x0), -1.92, Math.min(r, g.x1), -1.92, { c: 'main', w: 5, a: a * v.bar }); }
    H.fn(g, S, { w: 3.4, a }); H.fn(g, x => { const y = pn(x - X0, n); return Math.abs(y) > 6 ? NaN : y; }, { c: 'main', w: 3, a }); H.t(g, -4.75, S(-4.75), 'f', { dy: -17, al: 'c', a });
    let u = .6; while (u < 5.7 && Math.abs(pn(u, ni)) < 1.72) u += .03; const y = pn(u, ni), out = u < 5.6; H.t(g, X0 + Math.min(u, 5.4), out ? clamp(y, -1.45, 1.95) : pn(5.4, ni), 'p_' + (ni > 9 ? '{' + ni + '}' : ni), { c: 'main', dx: out ? 11 : 0, dy: out ? 0 : -19, size: 19, a: a * v.nm });
    H.dot(g, X0, S(X0), { r: 6.5, a });
  }
  const kn = (a, b) => ({ p: 'n', min: a, max: b, step: 1, label: x => '展开到 ' + x + ' 阶' });

  F['thm-taylor-peano'] = {
    view: V, base: { n: 1, main: 1, bar: 1, nm: 1, loc: 0, k: 0, div: 0, abs: 0, gap: 0 },
    scenes: {
      hug: { from: { n: 0 }, p: { n: 3 }, ms: 2200, knob: kn(0, 12), say: '每加一阶，黄线多贴一段，下面粗条变长', read: v => '粗条是误差不到 0.05 的那一段' },
      s0: { from: { n: 0 }, p: { n: 1, gap: 1 }, ms: 900, say: '一阶就是切线，差得比 $x-x_0$ 小得多' },
      s1: { p: { main: 0, loc: 1 }, say: '$R_2$ 贴着横轴，比 $(x-x_0)^2$ 平得多' },
      s4: { p: { main: 0, loc: 1, k: 1 }, ms: 1000, say: '求过一次导，$R_2\'$ 在 $x_0$ 处还是平的' },
      s5: { p: { main: 0, loc: 1, div: 1 }, ms: 1200, say: '两个一除，走到 $x_0$ 就成了 0' },
      noD: { p: { main: 0, abs: 1 }, say: '右边要配 $x^3$，左边要配 $-x^3$，配不成一个' }
    },
    at: { stmt: 'hug', 'step-0': 's0', 'step-1': 's1', 'step-4': 's4', 'step-5': 's5' },
    conds: [{ scene: 'noD', breaks: 'step-4', why: '最后一层要用 $R_3\'\'$ 在 $0$ 处的导数。$f\'\'=6|x|$ 在 $0$ 处是尖角，$f\'\'\'(0)$ 不存在，这个极限没有。' }],
    draw(g, v, H) {
      if (v.main > .01) { base(g, v, H); if (v.gap > .01) { const x = X0 + 1.1; H.seg(g, x, S(x), x, pn(1.1, 1), { c: 'third', w: 5, a: v.gap }); H.t(g, x, (S(x) + pn(1.1, 1)) / 2, 'R_1(x)', { c: 'third', dx: 13, dy: 4, a: v.gap }); } }
      if (v.loc > .01) {
        const a = v.loc, O = .3, Y = -.55, X = u => O + 2.9 * u, k = v.k, d = v.div, R = u => (1 - k) * Rk(u, 2, 0) + k * Rk(u, 2, 1), G = u => (1 - k) * u * u + k * 2 * u, sc = .92 - .34 * k, q = u => (1 - d) * R(u) * sc + d * R(u) / (Math.abs(G(u)) < 1e-4 ? 1e-4 : G(u)) * 5;
        H.seg(g, g.x0, Y, g.x1, Y, { w: 1.3, a }); H.t(g, O, Y, 'x_0', { dy: 18, dx: k > .5 ? 12 : 0, al: 'c', c: 'ink2', a }); H.par(g, u => [X(u), Y + G(u) * sc], { from: -1.75, to: 1.75, c: 'sec', w: 3, a: a * (1 - d) }); H.par(g, u => [X(u), Y + q(u)], { from: -1.75, to: 1.75, c: 'main', w: 3.6, a });
        H.t(g, X(1.35), Y + G(1.35) * sc, k > .5 ? 'G′ = 2(x−x_0)' : 'G = (x−x_0)^2', { c: 'sec', al: 'r', dx: -14, dy: -8, a: a * (1 - d) }); H.t(g, X(-1.35), Y + q(-1.35), d > .5 ? 'R_2/G' : k > .5 ? 'R_2′' : 'R_2', { c: 'main', al: 'c', dy: d > .5 ? -20 : k > .5 ? 19 : -18, dx: d > .5 ? 14 : 0, a });
        if (k > .5) H.line(g, O, Y, 0, { c: 'main', len: 46, w: 4.5, a }); H.dot(g, O, Y, { r: 6.5, c: d > .5 ? 'main' : 'ink', hollow: d > .5, a });
      }
      if (v.abs > .01) {
        const a = v.abs, X = x => .8 + 3.1 * x, Y = y => -.15 + 1.35 * y; H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3, a }); H.par(g, x => [X(x), Y(x * x * x)], { from: -1.13, to: 1.2, c: 'main', w: 2.6, dash: true, a }); H.par(g, x => [X(x), Y(-x * x * x)], { from: -1.2, to: 1.13, c: 'sec', w: 2.6, dash: true, a }); H.par(g, x => [X(x), Y(Math.abs(x) ** 3)], { from: -1.2, to: 1.2, w: 3.6, a });
        H.dot(g, X(0), Y(0), { c: 'bad', r: 7, a }); H.t(g, X(0), Y(0), 'f‴(0) 不存在', { c: 'bad', al: 'c', dy: -24, a }); H.t(g, X(1.02), Y(1.06), 'x^3', { c: 'main', al: 'r', dx: -12, dy: -6, a }); H.t(g, X(-1.02), Y(1.06), '−x^3', { c: 'sec', dx: 12, dy: -6, a }); H.t(g, X(0), Y(1.3), 'f = |x|^3', { al: 'c', a });
      }
    }
  };

  /* 拉格朗日余项：误差是看得见的一截，它等于 ξ 处的 n+1 阶导数给出的那个数 */
  const ep = (u, n) => { let s = 0, t = 1; const m = Math.floor(n + 1e-9); for (let k = 0; k <= m; k++) { s += t; t *= u / (k + 1); } return s + (n - m) * t; }, eR = (u, n) => (n < 0 ? Math.exp(u) : Math.exp(u) - ep(u, n)), eXi = (u, n) => Math.log(eR(u, n) * fac(n + 1) / Math.pow(u, n + 1));
  // 剥洋葱：n = 2，从 x = 1.6 出发，R_2 的 k 阶导数就是 R_{2−k}，逐层解出 ξ_1、ξ_2、ξ_3
  const LX = [1.6]; for (let k = 0; k < 3; k++) { const G = (q, j) => 6 / fac(3 - j) * Math.pow(q, 3 - j), t = eR(LX[k], 2 - k) / G(LX[k], k); LX.push(root(q => eR(q, 1 - k) / G(q, k + 1) - t, LX[k] * .999, .02, 600)); }
  F['thm-taylor-lagrange'] = {
    view: { x: [-2.6, 2.75], y: [-1.35, 6.3] }, base: { n: 2, u: 1.6, main: 1, R: 1, xi: 1, lay: 0, bend: 0 },
    grab: { p: 'u', at: v => [v.u, Math.exp(v.u)], range: [-1.5, 1.72], wide: true, set: x => (Math.abs(x) < .3 ? (x < 0 ? -.3 : .3) : x) },
    scenes: {
      go: { from: { n: 0 }, p: { n: 2, u: 1.6 }, ms: 2000, drag: true, knob: kn(0, 6), say: '绿的一截是误差，加一阶缩一截', read: v => { const n = Math.round(v.n), r = eR(v.u, n); return '误差 ' + (Math.abs(r) < .0005 ? '已经小于 0.0005' : num(r, 3)) + '，在 ξ = ' + num(eXi(v.u, n)) + ' 处正好对上'; } },
      s0: { p: { n: 2, xi: 0 }, say: '固定这个 $x$，要算的就是绿的这一截' },
      l1: { from: { lay: 0 }, p: { main: 0, lay: 1 }, ms: 800, say: '第一层：$\\xi_1$ 落在 $x_0$ 和 $x$ 中间' },
      l2: { from: { lay: 1 }, p: { main: 0, lay: 2 }, ms: 800, say: '第二层：$\\xi_2$ 又缩进去一截' },
      l3: { from: { lay: 2 }, p: { main: 0, lay: 3 }, ms: 800, say: '每层求一次导，直到分母成了常数' },
      s6: { p: { n: 2 }, say: '最里面的 ξ 还夹在中间，误差由它算出' },
      noD: { p: { main: 0, bend: 1 }, say: '要 $f\'\'(\\xi)=-1$，左边全是 −2，右边全是 2' }
    },
    at: { stmt: 'go', 'step-0': 's0', 'step-3': 'l1', 'step-4': 'l2', 'step-5': 'l3', 'step-6': 's6' },
    conds: [{ scene: 'noD', breaks: 'step-1', why: '$f\'=2|x|$ 在 $0$ 处不可导，$R_1\'$ 在 $(-1,1)$ 内就不是处处可导，第 2 层的柯西中值定理用不上。' }],
    draw(g, v, H) {
      if (v.main > .01) {
        const x = v.u, y = Math.exp(x), n = Math.round(v.n), p = ep(x, v.n), py = Math.abs(g.Y(0) - g.Y(1)), a = v.main, s = Math.sign(x), xi = eXi(x, n);
        H.axis(g, { marks: [[0, 'x_0']], a }); H.fn(g, Math.exp, { w: 3.4, a }); H.fn(g, q => ep(q, v.n), { c: 'main', w: 3, a }); H.t(g, 1.72, 5.6, 'f', { al: 'r', dx: -14, a }); const l = [-2.2, ep(-2.2, n)]; H.t(g, l[0], clamp(l[1], -.75, 5.6), 'p_' + n, { c: 'main', al: 'c', dy: l[1] > 5 ? 14 : -18, dx: Math.abs(l[1]) > 2 || l[1] < -.7 ? 24 : 0, size: 19, a });
        H.seg(g, x, y, x, p, { c: 'third', w: 6, a: a * v.R }); H.seg(g, x, Math.min(y, p), x, 0, { dash: true, a }); H.t(g, x, 0, 'x', { al: 'c', dy: 17, a }); H.t(g, x, (y + p) / 2, 'R_' + n + '(x)', { c: 'third', dx: s * 12, al: s > 0 ? 'l' : 'r', a: a * v.R * clamp((Math.abs(p - y) * py - 15) / 3, 0, 1) }); H.dot(g, x, y, { r: H.pin ? 5.5 : 8.5, a }); H.dot(g, x, p, { c: 'main', r: 5, a });
        H.dot(g, 0, 1, { r: 6, a }); H.dot(g, xi, 0, { c: 'main', r: 6, a: a * v.xi }); H.t(g, xi, 0, 'ξ', { c: 'main', al: 'c', dy: Math.abs(xi) < .26 ? -17 : 17, size: 19, a: a * v.xi });
      }
      if (v.lay > .01) {
        const X = u => -1.55 + u * 1.95, nm = ['R/G', 'R′/G′', 'R″/G″', 'R‴/G‴'], xs = ['x', 'ξ_1', 'ξ_2', 'ξ_3 = ξ'];
        for (let k = 0; k <= 3; k++) { const a = clamp(v.lay - k + 1, 0, 1), y = 5.15 - k * 1.75, e = X(LX[k]); H.seg(g, X(0), y, e, y, { c: k === 3 ? 'main' : k ? 'sec' : 'ink', w: 4, a }); H.dot(g, X(0), y, { r: 5, a }); H.dot(g, e, y, { r: 6, c: k === 3 ? 'main' : k ? 'sec' : 'ink', a }); H.t(g, X(0), y, nm[k], { al: 'r', dx: -14, a, c: k === 3 ? 'main' : 'ink' }); H.t(g, e, y, xs[k], { dx: 11, a, c: k === 3 ? 'main' : k ? 'sec' : 'ink' }); if (k) H.seg(g, e, y, e, y + 1.75, { c: k === 3 ? 'main' : 'sec', dash: true, a }); }
        H.t(g, X(0), 5.15, 'x_0', { al: 'c', dy: -15, c: 'ink2', a: Math.min(1, v.lay) }); H.t(g, 2.3, -.1, '四个比值全相等', { al: 'r', c: 'main', size: 16, a: clamp(v.lay - 2, 0, 1) });
      }
      if (v.bend > .01) {
        const a = v.bend, X = x => -.4 + 1.25 * x, Y = y => 1.65 + 1.4 * y; H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3, a }); H.par(g, x => [X(x), Y(x * Math.abs(x))], { from: -1.35, to: 1.6, w: 3.4, a }); H.par(g, x => [X(x), Y(2 * x + 1)], { from: -1.45, to: 1.12, c: 'main', w: 2.8, a }); H.seg(g, X(1), Y(1), X(1), Y(3), { c: 'third', w: 5, a }); H.t(g, X(1), Y(2.75), 'R_1 = −2', { c: 'third', dx: 14, a }); H.t(g, X(.1), Y(2.1), 'p_1', { c: 'main', al: 'c', dy: -4, a });
        H.dot(g, X(-1), Y(-1), { r: 6, a }); H.t(g, X(-1), Y(-1), 'x_0 = −1', { dx: 10, dy: 15, a }); H.dot(g, X(1), Y(1), { r: 6, a }); H.t(g, X(1), Y(1), 'x = 1', { dx: 10, dy: 15, a }); H.dot(g, X(0), Y(0), { c: 'bad', r: 7, a }); H.t(g, X(0), Y(0), '这里没有 f″', { c: 'bad', al: 'l', dx: 6, dy: 19, size: 16, a }); H.t(g, X(-1.75), Y(.35), 'f″ = −2', { c: 'bad', size: 16, a }); H.t(g, X(1.4), Y(-.5), 'f″ = 2', { c: 'bad', size: 16, a });
      }
    }
  };

  /* 误差估计：不知道 ξ 在哪，就拿整段上最大的 M 撑开一条带子 */
  F['cor-s33-error-bound'] = {
    view: V, base: { n: 3, main: 1, bar: 0, nm: 1, zero: 0 },
    scenes: {
      band: { from: { n: 0 }, p: { n: 3 }, ms: 2000, knob: kn(0, 9), say: '真曲线永远待在绿带子里，加阶时近处先收窄' },
      zm: { p: { main: 0, zero: 1 }, say: '只查了 0 这一点就报误差 0，到 1 已差了 1' }
    },
    at: { stmt: 'band', 'step-0': 'band' }, conds: [{ scene: 'zm', breaks: 'step-0', why: '$|f\'\'(\\xi)|\\le M$ 要对中间那个 ξ 成立。$f\'\'(\\xi)=6\\xi>0$，$M=0$ 压不住它。' }],
    draw(g, v, H) {
      if (v.main > .01) { const n = v.n, m = Math.floor(n), w = u => { const e = k => Math.pow(Math.abs(u), k + 1) / fac(k + 1); return e(m) + (e(m + 1) - e(m)) * (n - m); }, c = y => clamp(y, -2.3, 2.5); H.area(g, x => c(pn(x - X0, n) + w(x - X0)), g.x0, g.x1, { h: x => c(pn(x - X0, n) - w(x - X0)), c: 'third', fill: .26 * v.main }); base(g, v, H); }
      if (v.zero > .01) { const a = v.zero, X = x => -1.6 + 4.2 * x, Y = y => -1 + 2.1 * y; H.seg(g, g.x0, Y(0), g.x1, Y(0), { c: 'main', w: 3, a }); H.par(g, x => [X(x), Y(x * x * x)], { from: -.7, to: 1.15, w: 3.4, a }); H.seg(g, X(1), Y(0), X(1), Y(1), { c: 'bad', w: 5, a }); H.dot(g, X(0), Y(0), { r: 6, a }); H.dot(g, X(1), Y(1), { c: 'bad', r: 6.5, a }); H.t(g, X(1), Y(.5), '实际误差 1', { c: 'bad', dx: 13, a }); H.t(g, X(0), Y(0), 'x_0 = 0', { al: 'c', dy: 18, a }); H.t(g, X(1), Y(0), '1', { al: 'c', dy: 18, a }); H.t(g, 6.7, Y(0), 'p_1 = 0', { c: 'main', al: 'r', dy: -14, a }); H.t(g, X(.62), Y(.62 ** 3), 'f = x^3', { al: 'r', dx: -10, dy: -16, a }); }
    }
  };

  /* 常用麦克劳林公式：同一套动作，换不同的函数 */
  const MC = {
    sin: { f: S, c: k => (k % 2 ? (k % 4 === 1 ? 1 : -1) / fac(k) : 0), v: [-6.6, 6.6, -2.4, 2.6], n: 'sin x', at: -4.9, dy: -18 },
    exp: { f: Math.exp, c: k => 1 / fac(k), v: [-4, 3, -1.6, 7], n: 'e^x', at: 1.3, dy: 0, al: 'r' },
    cos: { f: CO, c: k => (k % 2 ? 0 : (k % 4 ? -1 : 1) / fac(k)), v: [-6.6, 6.6, -2.4, 2.6], n: 'cos x', at: -6, dy: -18 },
    ln: { f: x => (x > -1 ? Math.log(1 + x) : NaN), c: k => (k ? (k % 2 ? 1 : -1) / k : 0), v: [-1.5, 3.2, -2.3, 2.2], n: 'ln(1+x)', at: 2.6, dy: 19 },
    sq: { f: x => (x >= -1 ? Math.sqrt(1 + x) : NaN), c: k => { let r = 1; for (let i = 0; i < k; i++) r *= (.5 - i) / (i + 1); return r; }, v: [-1.5, 3.2, -.7, 2.6], n: '√(1+x)', at: 2.5, dy: 19 },
    tan: { f: x => (Math.abs(x) < 1.55 ? Math.tan(x) : NaN), c: k => ({ 1: 1, 3: 1 / 3, 5: 2 / 15 }[k] || 0), v: [-2.2, 2.2, -3.2, 3.4], n: 'tan x', at: 1.18, dy: 0, al: 'r', yx: [1.85, 'c', 0, 19] },
    atan: { f: Math.atan, c: k => (k % 2 ? (k % 4 === 1 ? 1 : -1) / k : 0), v: [-3.4, 3.4, -1.9, 2.1], n: 'arctan x', at: 2.5, dy: 19, yx: [1.72, 'l', 12, 6] },
    asin: { f: x => (Math.abs(x) <= 1 ? Math.asin(x) : NaN), c: k => ({ 1: 1, 3: 1 / 6, 5: 3 / 40, 7: 15 / 336 }[k] || 0), v: [-1.7, 1.7, -1.9, 2.1], n: 'arcsin x', at: .62, dy: 14, al: 'l', pr: 1, yx: [1.52, 'c', 4, 21] }
  }, MK = Object.keys(MC), mc = (n, k, say, ex) => Object.assign({ from: { n: 0, k: MK.indexOf(k) }, p: { n, k: MK.indexOf(k) }, ms: 2000, say }, ex);
  F['form-maclaurin'] = {
    view: { x: [0, 1], y: [0, 1] }, base: { n: 5, k: 0 },
    scenes: {
      sin: mc(5, 'sin', '拉滑杆：只有奇数次项出力，一次多贴一截', { knob: { p: 'n', min: 0, max: 15, step: 1, label: x => '加到 x 的 ' + x + ' 次方' }, read: v => { const n = Math.round(v.n); return n % 2 || !n ? '拉滑杆：只有奇数次项出力，一次多贴一截' : '$x^{' + n + '}$ 的系数是 0，和上一阶一模一样'; } }),
      exp: mc(4, 'exp', '$\\e^x$：系数全是 $\\frac1{k!}$，两边都能贴很远'), s2: mc(7, 'sin', '$\\sin x$：只有奇数次，一正一负'), cos: mc(6, 'cos', '$\\cos x$：只有偶数次，一正一负'),
      ln: mc(8, 'ln', '$\\ln(1+x)$：过了 1 就贴不住，越加越偏'), sq: mc(6, 'sq', '$\\sqrt{1+x}$：也只在 −1 到 1 之间贴得住'), tan: mc(5, 'tan', '$\\tan x$：$x+\\frac13x^3+\\cdots$，0 的右边比 $x$ 高'), atan: mc(5, 'atan', '$\\arctan x$：$x-\\frac13x^3+\\cdots$，0 的右边比 $x$ 低'), asin: mc(5, 'asin', '$\\arcsin x$：$x+\\frac16x^3+\\cdots$，0 的右边比 $x$ 高一点')
    },
    at: { stmt: 'sin', 'step-1': 'exp', 'step-2': 's2', 'step-3': 'cos', 'step-4': 'ln', 'step-5': 'sq', 'step-7': 'tan', 'step-8': 'atan', 'step-9': 'asin' },
    draw(g, v, H) {
      const q = MC[MK[Math.round(v.k)]], w = q.v, X = x => (x - w[0]) / (w[1] - w[0]), Y = y => (y - w[2]) / (w[3] - w[2]), n = v.n, m = Math.floor(n + 1e-9), p = x => { let s = 0; for (let k = 0; k <= m; k++) s += q.c(k) * Math.pow(x, k); if (n - m > 1e-6) s += (n - m) * q.c(m + 1) * Math.pow(x, m + 1); return s; }, ni = Math.round(n);
      H.seg(g, 0, Y(0), 1, Y(0), { w: 1.3 }); H.seg(g, X(0), 0, X(0), 1, { w: 1.3, a: .7 });
      if (w[0] === -1.5) { H.strip(g, X(-1), X(1), { c: 'sec', fill: .13 }); H.t(g, X(1), Y(0), '1', { dy: 16, dx: 8, al: 'c', c: 'sec' }); H.t(g, X(-1), Y(0), '−1', { dy: 16, dx: -10, al: 'c', c: 'sec' }); }
      const lim = (w[3] - w[2]) * 2, un = f => t => { const x = w[0] + t * (w[1] - w[0]), y = f(x); return isFinite(y) && Math.abs(y) < lim ? Y(y) : NaN; };
      if (q.yx) { H.fn(g, un(x => x), { from: 0, to: 1, c: 'ink2', dash: true, w: 1.8 }); H.t(g, X(q.yx[0]), Y(q.yx[0]), 'y = x', { al: q.yx[1], dx: q.yx[2], dy: q.yx[3], c: 'ink2', size: 15 }); }
      H.fn(g, un(q.f), { from: 0, to: 1, w: 3.4 }); H.fn(g, un(p), { from: 0, to: 1, c: 'main', w: 3 });
      H.t(g, X(q.at), Y(q.f(q.at)), q.n, { al: q.al || 'c', dx: q.al === 'r' ? -13 : q.al === 'l' ? 12 : 0, dy: q.dy, up: q.n !== 'e^x' && true });
      let x = .3 * w[1] / 6; const st = w[1] / 240; while (x < w[1] * .93 && p(x) < w[3] - (w[3] - w[2]) * .1 && p(x) > w[2] + (w[3] - w[2]) * .13) x += st; const out = x < w[1] * .93, y = p(x); H.t(g, X(x), Y(y), 'p_' + (ni > 9 ? '{' + ni + '}' : ni), { c: 'main', size: 19, dx: out ? (q.al === 'r' || q.pr ? 10 : -11) : 0, al: out ? (q.al === 'r' || q.pr ? 'l' : 'r') : 'c', dy: out ? 0 : q.dy > 0 ? -18 : 20 });
      H.dot(g, X(0), Y(q.f(0)), { r: 6 });
    }
  };

  /* 用泰勒求极限：tan x 和 sin x 都像 x，差的那一截是 x³/2 */
  F['meth-taylor-limit'] = {
    view: { x: [-.12, 1.42], y: [-.24, 2.35] }, base: { x: 1.05, cube: 0 },
    grab: { p: 'x', at: v => [v.x, Math.tan(v.x)], range: [.16, 1.14], wide: true },
    scenes: {
      gap: { from: { x: .4 }, p: { x: 1.05 }, ms: 1500, drag: true, say: '往 0 拖：除以 $x^3$ 以后，越来越靠近 0.5', read: v => '都换成 $x$，这截黄的就被你抹成了 0' },
      s: { p: { x: .8, cube: 1 }, say: '一阶抵消了，剩下的头一项是 $\\frac12x^3$' }
    },
    at: { stmt: 'gap', 'step-1': 's' },
    draw(g, v, H) {
      const x = v.x, a = Math.tan(x), b = S(x); H.axis(g, { marks: [] }); H.fn(g, Math.tan, { from: 0, to: 1.165, w: 3.2 }); H.fn(g, S, { from: 0, to: 1.36, w: 3.2 }); H.fn(g, q => q, { from: 0, to: 1.36, c: 'ink2', dash: true, w: 1.8 }); if (v.cube > .01) H.fn(g, q => q * q * q / 2, { from: 0, to: 1.36, c: 'third', w: 3, a: v.cube });
      H.seg(g, x, b, x, 0, { dash: true }); H.seg(g, x, b, x, a, { c: 'main', w: 6 }); H.dot(g, x, a, { r: H.pin ? 5.5 : 8.5 }); H.dot(g, x, b, { r: 5.5 }); H.t(g, x, 0, 'x', { al: 'c', dy: 14 });
      H.t(g, 1.15, 2.2, 'tan x', { al: 'r', dx: -12, up: true }); H.t(g, 1.38, S(1.36), 'sin x', { al: 'r', dy: 19, up: true }); H.t(g, 1.38, 1.36, 'y = x', { al: 'r', dy: -15, dx: 4, c: 'ink2', size: 16 }); if (v.cube > .5) H.t(g, 1.1, .665, 'x^3/2', { c: 'third', dy: 19, dx: 10, a: v.cube });
      H.t(g, .02, 2.12, '(tan x − sin x) / x^3', { c: 'main', up: true, size: 16 }); H.t(g, .02, 1.78, '= ' + num((a - b) / (x * x * x), 3), { c: 'main', size: 20 });
    }
  };

  /* 唯一性：除掉 x²，靠近 0 时只能读出一个数 */
  const uq = x => (Math.abs(x) < 1e-3 ? .5 + x / 6 : (Math.exp(x) - 1 - x) / (x * x));
  F['thm-taylor-unique'] = {
    view: { x: [-1.5, 1.6], y: [-.35, 1.5] }, base: { c: .85, m: 0 },
    scenes: {
      read: { from: { c: 1.2 }, p: { c: .85 }, ms: 1200, knob: { p: 'c', min: 0, max: 1.2, step: .05, label: x => 'x² 前面写 ' + x.toFixed(2) }, say: '拉滑杆：只有 0.5 能让绿的缺口在 0 处合上', read: v => (Math.abs(v.c - .5) < .01 ? '写 0.5，走到 0 刚好没有缺口' : '写 ' + v.c.toFixed(2) + '，走到 0 还差 ' + Math.abs(v.c - .5).toFixed(2) + '，不是 $o(x^2)$') },
      s0: { p: { c: .85 }, say: '写成 0.85，绿的缺口走到 0 也合不上' },
      s1: { from: { c: 1 }, p: { c: .5 }, ms: 1600, say: '泰勒公式给的那个系数，就是唯一能写的' },
      loose: { p: { m: 1 }, say: '只除以 $x$：系数写几，走到 0 都是 0' },
      wild: { p: { m: 2 }, say: '黄线乖乖归 0，$f\'(x)/x$ 却没有极限' }
    },
    at: { stmt: 'read', 'step-0': 's0', 'step-1': 's1' },
    conds: [{ scene: 'loose', breaks: 'step-0', why: '第一步要两个余项除以 $x^2$ 都趋于 $0$。系数写 $5$ 时，余项除以 $x^2$ 趋于 $-4.5$。' }, { scene: 'wild', breaks: 'step-1', why: '这一步要套佩亚诺余项的泰勒公式，得先有 $f\'\'(0)$。这里 $f\'(x)/x$ 没有极限，$f\'\'(0)$ 不存在。' }],
    draw(g, v, H) {
      const m = Math.round(v.m); H.axis(g, { marks: [] }); H.yaxis(g);
      if (m === 0) { const ok = Math.abs(v.c - .5) < .012; H.fn(g, uq, { from: -1.45, to: 1.55, w: 3.4 }); H.seg(g, g.x0, v.c, g.x1, v.c, { c: 'sec', w: 2.6 }); H.seg(g, 0, .5, 0, v.c, { c: 'third', w: 5.5 }); H.dot(g, 0, .5, { c: 'main', r: 7, hollow: !ok }); H.t(g, 0, .5, '1/2', { c: 'main', al: 'r', dx: -13, dy: 17 }); H.t(g, -1.42, v.c, 'c = ' + v.c.toFixed(2), { c: 'sec', dy: -14 }); H.t(g, 1.5, 1.34, '白线 (e^x−1−x)/x^2', { al: 'r', size: 16, c: 'ink2' }); H.t(g, 0, 0, '0', { dy: 15, dx: 9, c: 'ink2', al: 'c' }); }
      else if (m === 1) { [[.5, 'ink'], [5, 'bad'], [-3, 'sec']].forEach(q => { const f = x => .1 * (x ? (Math.exp(x) - 1 - x - q[0] * x * x) / x : 0) * 1.9 + .62; H.fn(g, f, { from: -1.4, to: 1.4, c: q[1], w: 3 }); H.t(g, 1.15, f(1.15), 'c = ' + num(q[0], q[0] % 1 ? 1 : 0), { c: q[1], dy: q[0] > 1 ? 20 : -17, dx: q[0] > 1 ? -46 : -14, al: 'c' }); }); H.seg(g, g.x0, .62, g.x1, .62, { w: 1.3 }); H.dot(g, 0, .62, { c: 'bad', r: 7 }); H.t(g, 0, .62, '都到 0', { c: 'bad', dx: 105, dy: 24, al: 'c' }); H.t(g, -1.45, 1.38, '(e^x − 1 − x − c x^2) / x', { size: 16, c: 'ink2' }); }
      else { const O = .68, K = .42; H.seg(g, g.x0, O, g.x1, O, { w: 1.3 }); [-1, 1].forEach(z => H.par(g, t => { const s = z * t * t * .32; return [s * 4.4, O + K * (3 * s * S(1 / s) - CO(1 / s))]; }, { from: .12, to: 1, n: 1600, c: 'bad', w: 1.7, a: .85 })); [-1, 1].forEach(z => H.par(g, t => { const s = z * t * t * .32; return [s * 4.4, O + K * s * S(1 / s)]; }, { from: .05, to: 1, n: 900, c: 'main', w: 3 })); H.dot(g, 0, O, { c: 'main', r: 6 }); H.t(g, -1.45, 1.38, 'f′(x)/x', { c: 'bad' }); H.t(g, 1.5, 1.38, 'f(x)/x^2', { c: 'main', al: 'r' }); }
    }
  };

  /* 高阶导数判别极值：第一项不为零的次数是偶是奇 */
  F['prop-s33-high-extremum'] = {
    view: { x: [-1.45, 1.45], y: [-1.25, 1.75] }, base: { n: 4, m: 0, win: 0, sg: 1, tl: 0 },
    scenes: {
      pick: { from: { n: 2 }, p: { n: 4 }, ms: 1100, knob: { p: 'n', min: 2, max: 7, step: 1, label: x => '第一个不为 0 的是 ' + x + ' 阶' }, say: '偶数是个碗，奇数就穿过去', read: v => (Math.round(v.n) % 2 ? '奇数阶：一边低一边高，不是极值点' : '偶数阶：两边都高，极小值点') },
      s1: { p: { n: 2, win: 1, tl: 1 }, say: '窗口里，尾巴压不过第一项，符号听它的' }, s2: { p: { n: 4 }, say: '偶数次方两边都是正的' }, s3: { p: { n: 3 }, ms: 1100, say: '奇数次方左负右正，直接穿过去' },
      noZero: { p: { m: 1 }, say: '$x^3$ 那一项没清零，近处听它的' }, noA: { p: { m: 2 }, say: '4 阶也是 0，做主的轮到 $x^5$' }
    },
    at: { stmt: 'pick', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'noZero', breaks: 'step-0', why: '展开式里还留着 $\\frac{6}{3!}x^3$ 这一项，不能直接写成 $x^4[A+\\alpha(x)]$。' }, { scene: 'noA', breaks: 'step-1', why: '保号要求 $A\\ne0$。这里 $A=0$，$A+\\alpha(x)=x$，左边负右边正，没有固定的符号。' }],
    draw(g, v, H) {
      const m = Math.round(v.m), n = v.n, k = Math.floor(n), pw = (x, i) => Math.pow(x, i), f = m === 1 ? x => 2.4 * (x * x * x + x * x * x * x) : m === 2 ? x => pw(x, 5) : x => (1 - (n - k)) * pw(x, k) + (n - k) * pw(x, k + 1) - .9 * v.tl * pw(x, 3), odd = m ? true : Math.round(n) % 2 === 1, c = m ? 'bad' : 'main';
      if (v.win > .01) H.strip(g, -.6, .6, { c: 'sec', fill: .15 * v.win }); H.axis(g, { marks: [] }); if (v.tl > .01) { H.fn(g, x => x * x, { c: 'ink2', dash: true, w: 2, a: v.tl }); H.t(g, 1.1, 1.21, '第一项', { c: 'ink2', al: 'l', dx: 8, dy: 10, size: 15, a: v.tl }); H.t(g, 1.28, f(1.28), 'f', { al: 'r', dx: -9, dy: 12, a: v.tl }); } H.fn(g, f, { w: 3.4 });
      if (odd) { H.fn(g, f, { from: m === 1 ? -1 : -1.05, to: 0, c: 'sec', w: 5 }); H.fn(g, f, { from: 0, to: m === 1 ? .62 : 1.05, c: 'third', w: 5 }); H.t(g, m === 1 ? -.6 : -.95, m === 1 ? -.2 : f(-.95), '左边低', { c: 'sec', al: m === 1 ? 'c' : 'r', dx: m === 1 ? 0 : -12, dy: m === 1 ? 26 : 0 }); H.t(g, m === 1 ? .42 : .95, f(m === 1 ? .42 : .95), '右边高', { c: 'third', dx: 14 }); } else { const e = 1.05 - .45 * v.win; H.fn(g, f, { from: -e, to: e, c: 'third', w: 5 }); H.t(g, .98, f(.98), '两边都高', { c: 'third', dx: 10, dy: 12, a: 1 - v.win }); }
      H.dot(g, 0, 0, { c, r: 7 }); H.t(g, 0, 0, m ? '0' : 'x_0', { dy: 18, al: 'c', c }); H.t(g, 0, 0, odd ? '不是极值点' : '极小值点', { c, al: 'c', dy: odd ? (m === 1 ? 40 : -26) : -26, dx: odd ? (m === 1 ? 0 : -34) : 0 }); if (m) H.t(g, 1.4, -.95, m === 1 ? 'f = x^3 + x^4' : 'f = x^5', { al: 'r' });
    }
  };

  /* 欧拉公式：每一项都比前一项多转 90°，折线卷到单位圆上 */
  F['form-euler'] = {
    view: { x: [-2.6, 2.6], y: [-1.12, 1.78], eq: true }, base: { th: 1.2, N: 12, rot: 0, vel: 0, path: 1 },
    grab: { p: 'th', at: v => [CO(v.th), S(v.th)], range: [.15, 1.62], set: (x, y) => Math.atan2(y, x) },
    scenes: {
      roll: { from: { N: 0 }, p: { N: 12 }, ms: 2800, drag: true, say: '每加一项就左拐 90°，最后卷到圆上', read: v => 'θ = ' + num(v.th) + '，终点在圆上转了同样的角' },
      s0: { from: { N: 0, th: 1.5 }, p: { N: 12, th: 1.5 }, ms: 2800, say: '横着加的凑成 $\\cos\\theta$，竖着加的凑成 $\\sin\\theta$' },
      s1: { p: { path: 0, th: 1.0 }, say: '到原点的距离恒为 1，角度就是 θ' },
      s2: { from: { rot: 0 }, p: { path: 0, th: .8, rot: 1 }, ms: 1300, say: '两个相乘，角度相加' },
      s3: { p: { path: 0, th: 1.0, vel: 1 }, say: '求导乘一个 $\\mathrm i$，方向转 90°，正好沿着圆走' }
    },
    at: { stmt: 'roll', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    draw(g, v, H) {
      H.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); H.seg(g, 0, g.y0, 0, g.y1, { w: 1.3 }); H.ring(g, 0, 0, 1, { c: 'ink', w: 2.4, a: .85 }); const t = v.th, E = [CO(t), S(t)];
      if (v.path > .01) { let x = 0, y = 0; const nm = ['1', 'iθ', '−θ^2/2', '−iθ^3/6']; for (let k = 0; k <= 12; k++) { const a = clamp(v.N - k + 1, 0, 1); if (a < .01) break; const L = Math.pow(t, k) / fac(k) * a, d = k % 4, nx = x + (d === 0 ? L : d === 2 ? -L : 0), ny = y + (d === 1 ? L : d === 3 ? -L : 0); H.seg(g, x, y, nx, ny, { c: k % 2 ? 'third' : 'sec', w: 3.6, a: v.path }); if (k < 4 && L > .32 && !(k === 0 && 0)) H.t(g, (x + nx) / 2, (y + ny) / 2, nm[k], { c: k % 2 ? 'third' : 'sec', al: k === 1 ? 'l' : k === 3 ? 'r' : 'c', dx: k === 1 ? 9 : k === 3 ? -9 : 0, dy: k === 0 ? 15 : k === 2 ? -14 : 0, size: 15, a: v.path * a }); x = nx; y = ny; } }
      H.seg(g, 0, 0, E[0], E[1], { c: 'main', w: 2.6, a: v.path > .5 ? .6 : 1 }); H.ring(g, 0, 0, .24, { from: 0, to: t, c: 'main', w: 2, a: 1 }); H.t(g, .34 * CO(t / 2), .34 * S(t / 2), 'θ', { c: 'main', al: 'c', dx: 3, dy: -2, size: 16 });
      if (v.rot > .01) { const p = .75, q = t + p * v.rot, G = [CO(p), S(p)]; H.seg(g, 0, 0, CO(q), S(q), { c: 'third', w: 3, a: v.rot }); H.dot(g, CO(q), S(q), { c: 'third', r: 6.5, a: v.rot }); H.ring(g, 0, 0, .55, { from: t, to: q, c: 'third', w: 2, a: v.rot }); H.t(g, .7 * CO((t + q) / 2), .7 * S((t + q) / 2), 'φ', { c: 'third', al: 'c', a: v.rot, size: 16 }); H.t(g, CO(q), S(q), 'e^{i(θ+φ)}', { c: 'third', al: 'r', dx: 4, dy: -20, a: v.rot }); }
      if (v.vel > .01) { H.arrow(g, E[0], E[1], E[0] - .85 * E[1], E[1] + .85 * E[0], { c: 'third', w: 3.4, z: 11, a: v.vel }); H.t(g, E[0] - .85 * E[1], E[1] + .85 * E[0], 'i e^{iθ}', { c: 'third', al: 'r', dx: -8, dy: 0, a: v.vel }); }
      H.dot(g, E[0], E[1], { c: 'main', r: H.pin ? 6.5 : 8.5 }); H.t(g, E[0], E[1], 'e^{iθ}', { c: 'main', al: t > 1.57 ? 'r' : 'l', dx: t > 1.57 ? -12 : 12, dy: -10, size: 19 }); H.t(g, 1, 0, '1', { dy: 15, dx: 8, c: 'ink2' });
    }
  };

  /* 只有断点说明 */
  F['lem-s33-integrate'] = { conds: [{ breaks: 'step-2', why: '前面两步只用到 $x\\ne0$ 处的 $g\'$，还过得去。到这里 $g$ 在 $0$ 处跳了 $1$，不连续，以 $0$、$x$ 为端点的区间上用不了拉格朗日中值定理。' }] };

  // 换“第几张图”的参数不做补间，免得中途闪过别的图
  const snap = (id, p) => { const f = F[id]; for (const k in f.scenes) { const s = f.scenes[k]; if (!s.seq) s.from = Object.assign({ [p]: s.p && p in s.p ? s.p[p] : f.base[p] }, s.from); } };
  snap('thm-taylor-unique', 'm'); snap('prop-s33-high-extremum', 'm');
})();

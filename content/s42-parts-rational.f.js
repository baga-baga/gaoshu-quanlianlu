/* 主图：4.2 分部积分与有理函数的积分。写法见 v3/FIGS.md */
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
  const n2 = x => (abs(x) < .005 ? 0 : x).toFixed(2);

  /* 分部积分：uv 矩形被曲线分成两块 */
  const ss = z => z * z * (3 - 2 * z), U = v => .22 * v + 1.5 * ss(cl(v / 4, 0, 1)), dU = v => .22 + 1.5 * 6 * (v / 4) * (1 - v / 4) / 4, AU = (a, b) => quad(U, a, b, 200);
  const Hx = x => { const a = abs(x); return a < 1e-4 ? 0 : a + .25 * a * a * a * S(2 / (a * a)); };
  F['thm-parts'] = {
    view: { x: [-.5, 4.42], y: [-.42, 2.75] }, base: { m: 1, q: 3.1, sv: 1, st: 0, a: 0, box: 1, bad: 0 },
    scenes: {
      drag: { from: { q: .9 }, p: { q: 3.1 }, ms: 2300, drag: true, say: 'uv 是整个矩形，曲线把它切成两块', read: v => { const a = AU(0, v.q), r = v.q * U(v.q); return `$uv=${n2(r)}$，下面 $\\int u\\,dv=${n2(a)}$，左边 $\\int v\\,du=${n2(r - a)}$`; } },
      s0: { p: { q: 3.1, sv: 0 }, say: '左边这块会算，记作 $G$，剩下的就是 $uv-G$' },
      s1: { p: { q: 2.5, st: .55 }, say: '往前一小步，多出一条竖的、一条横的' },
      s2: { from: { q: 3.1, a: 0 }, p: { q: 3.1, a: 1.15 }, ms: 1500, say: '换个起点，只少左边固定一块，是个常数' },
      corner: { p: { m: 0, bad: 1 }, say: '$uv\'$ 的原函数只能长这样，0 处偏是个尖' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [{ scene: 'corner', breaks: 'step-0', why: '$u\'v$ 没有原函数，“设 $G$ 是它的一个原函数”这句就开不了头，$uv-G$ 也就无从写起。' }],
    grab: { p: 'q', at: v => [v.q, U(v.q)], range: [.4, 3.95], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), B = lay(H, v.bad), q = v.q, u = U(q);
      if (A.on) {
        A.par(g, s => (s < .9 ? [q * s / .9, U(q * s / .9)] : s < .95 ? [0, u] : [0, 0]), { n: 200, c: 'third', fill: .34, line: false, w: .01 }); A.area(g, U, v.a, q, { c: 'main', fill: .16 + .5 * v.sv }); if (v.a > .02) A.area(g, U, 0, v.a, { c: 'muted', fill: .3 });
        if (v.st > .01) { const d = v.st, w = U(q + d) - u; A.rect(g, q, 0, q + d, u, { c: 'main', fill: .85 }); A.rect(g, 0, u, q, u + w, { c: 'third', fill: .85 }); A.rect(g, q, u, q + d, u + w, { c: 'ink', fill: .18, w: 1.4 }); const e = cl(d * 2.4 - .3, 0, 1); A.t(g, q + d / 2, u / 2, 'u dv', { c: 'main', dx: d * 40 + 6, a: e }); A.t(g, q / 2, u + w, 'v du', { c: 'third', al: 'c', dy: -15, a: e }); }
        A.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); A.seg(g, 0, g.y0, 0, g.y1, { w: 1.3 }); A.fn(g, U, { from: 0, to: 4.05, w: 3.2 }); A.par(g, s => [[0, u], [q, u], [q, 0]][round(s * 2)], { n: 2, c: 'ink', w: 2.4 });
        A.t(g, q, 0, 'v', { al: 'c', dy: 17 }); A.t(g, 0, u, 'u', { al: 'r', dx: -9 }); if (v.st < .5) { const e = cl((q - 1.9) * 2.5, 0, 1) * cl(1 - v.st * 3, 0, 1); A.t(g, q * .33, u * .74, v.sv > .5 ? '∫ v du' : 'G', { al: 'c', c: 'ink', size: v.sv > .5 ? 18 : 22, a: e }); A.t(g, mix(v.a, q, .7), u * .24, v.sv > .5 ? '∫ u dv' : 'uv − G', { al: 'c', c: 'ink', a: e }); if (v.a > .5) A.t(g, v.a / 2, 0, '常数', { al: 'c', dy: 17, c: 'ink2', size: 15 }); }
        A.dot(g, q, u, { r: H.pin ? 5.5 : 8 });
      }
      if (B.on) { const X = z => 1.96 + z * 1.55, k = 1.45, y0 = .42, Z = X2 => (X2 - 1.96) / 1.55; B.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); B.par(g, s => [X(1.4 * (2 * s - 1)), y0 + k * abs(1.4 * (2 * s - 1))], { n: 2, w: 1.6, c: 'ink2', dash: true }); B.fn(g, z => y0 + k * Hx(Z(z)), { from: X(-1.35), to: X(1.35), w: 3.2, n: 1600 }); B.seg(g, X(-.42), y0, X(.42), y0, { c: 'main', w: 4 }); B.dot(g, X(0), y0, { r: 7, c: 'bad' }); B.t(g, X(0), y0, 'uv′(0) = 0', { c: 'main', al: 'c', dy: 18 }); B.t(g, X(.5), y0 + k * .5, '斜率 1', { dx: 16, dy: 8 }); B.t(g, X(-.5), y0 + k * .5, '斜率 −1', { al: 'r', dx: -16, dy: 8 }); B.t(g, X(0), 2.45, '|x| + ¼|x|^3 sin(2/x^2)', { al: 'c', up: true, size: 16 }); }
    }
  };

  /* 万能代换：从 (−1,0) 打一条直线，斜率就是 t */
  F['meth-weierstrass-sub'] = {
    view: { x: [-2.25, 2.25], y: [-1.22, 1.32], eq: true }, tall: 246, base: { x: 1.05, k: 0 },
    scenes: {
      drag: { from: { x: -.8 }, p: { x: 1.15 }, ms: 2300, drag: true, say: '转动直线：一个斜率 t，定住圆上一个点', read: v => { const t = Math.tan(v.x / 2), c = C(v.x), s = S(v.x); return `$t=${n2(t)}$，$\\sin x=\\frac{2t}{1+t^2}=${n2(s)}$，$\\cos x=\\frac{1-t^2}{1+t^2}=${n2(c)}$`; } },
      s0: { p: { x: 1.15 }, say: '圆周角是圆心角的一半，所以 $t=\\tan\\frac x2$' },
      s1: { p: { x: .95, k: 1 }, say: '$\\sin x\\,dx$ 凑给横坐标，剩下的只含 $\\cos x$' },
      s2: { p: { x: .95, k: 2 }, say: '$\\cos x\\,dx$ 凑给纵坐标，剩下的只含 $\\sin x$' },
      s3: { p: { x: .75, k: 3 }, say: '转过半圈，两个都变号，斜率 $\\tan x$ 没变' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' }, grab: { p: 'x', at: v => [C(v.x), S(v.x)], range: [-1.9, 1.9], set: (x, y) => Math.atan2(y, x) },
    draw(g, v, H) {
      const x = v.x, c = C(x), s = S(x), k = round(v.k), t = Math.tan(x / 2), q = j => cl(1 - abs(v.k - j), 0, 1); H.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); H.seg(g, 0, g.y0, 0, g.y1, { w: 1.3 }); H.ring(g, 0, 0, 1, { w: 2.6 });
      const a0 = q(0); if (a0 > .01) { H.seg(g, -1, 0, mix(-1, c, 1.1), s * 1.1, { c: 'sec', w: 3, a: a0 }); H.seg(g, 0, 0, 0, t, { c: 'main', w: 5.5, a: a0 }); H.dot(g, 0, t, { r: 5, c: 'main', a: a0 }); H.t(g, 0, t / 2, 't', { c: 'main', dx: -9, al: 'r', size: 20, a: abs(t) > .22 ? a0 : 0 }); H.dot(g, -1, 0, { r: 5.5, c: 'sec', a: a0 }); H.t(g, -1, 0, '−1', { al: 'r', dx: -7, dy: 16, c: 'ink2', a: a0 }); H.seg(g, 0, 0, c, s, { c: 'ink2', w: 1.8, a: a0 }); H.par(g, z => [.26 * C(x * z), .26 * S(x * z)], { c: 'ink2', w: 2, a: a0 }); H.t(g, .42 * C(x / 2), .42 * S(x / 2), 'x', { al: 'c', c: 'ink2', a: a0 }); H.par(g, z => [-1 + .42 * C(x / 2 * z), .42 * S(x / 2 * z)], { c: 'sec', w: 2, a: a0 }); H.t(g, -1 + .62 * C(x / 4), .62 * S(x / 4), 'x/2', { al: 'c', c: 'sec', size: 14, a: abs(x) > .7 ? a0 : 0, dy: -1 }); }
      const a1 = q(1), a2 = q(2), a3 = q(3), d = .3, c2 = C(x + d), s2 = S(x + d);
      if (a1 > .01 || a2 > .01) { const b = max(a1, a2); H.par(g, z => [C(x + d * z), S(x + d * z)], { c: 'ink', w: 6, a: b }); H.seg(g, c, s, k === 1 ? c : 0, k === 1 ? 0 : s, { c: 'ink2', dash: true, a: b }); H.seg(g, c2, s2, k === 1 ? c2 : 0, k === 1 ? 0 : s2, { c: 'ink2', dash: true, a: b }); H.t(g, c2, s2, 'dx', { dx: 10, dy: -8, a: b }); }
      if (a1 > .01) { H.seg(g, 0, 0, c2, 0, { c: 'sec', w: 5, a: a1 }); H.seg(g, c2, 0, c, 0, { c: 'main', w: 7, a: a1 }); H.t(g, c2, 0, 't = cos x', { c: 'main', al: 'c', dy: 18, up: true, a: a1, dx: -6 }); }
      if (a2 > .01) { H.seg(g, 0, 0, 0, s, { c: 'sec', w: 5, a: a2 }); H.seg(g, 0, s, 0, s2, { c: 'main', w: 7, a: a2 }); H.t(g, 0, s * .38, 't = sin x', { c: 'main', al: 'r', dx: -9, up: true, a: a2, size: 15 }); }
      if (a3 > .01) { const T = Math.tan(x); H.seg(g, -1.25 * c, -1.25 * s, 1.18, 1.18 * T, { c: 'sec', w: 3, a: a3 }); H.seg(g, 1, -.9, 1, 1.25, { c: 'ink2', dash: true, a: a3 }); H.seg(g, 1, 0, 1, T, { c: 'main', w: 5.5, a: a3 }); H.t(g, 1, T / 2, 'tan x', { c: 'main', dx: 11, up: true, a: a3 }); H.dot(g, -c, -s, { r: 6, a: a3 }); H.t(g, -c, -s, 'x + π', { al: 'r', dx: -12, a: a3 }); H.par(g, z => [.3 * C(x + PI * z), .3 * S(x + PI * z)], { c: 'ink2', w: 1.8, dash: true, a: a3 }); }
      H.dot(g, c, s, { r: k === 1 || k === 2 ? 4 : H.pin ? 6 : 8 }); if (k !== 1 && k !== 2) H.t(g, c, s, k === 3 ? 'x' : '(cos x, sin x)', { dx: 13, dy: k === 3 ? -12 : s < 0 ? 14 : -10, up: k !== 3, size: k === 3 ? 18 : 16, al: k === 3 ? 'r' : 'l', ...(k === 3 ? { dx: -10, dy: -14 } : {}) });
    }
  };

  /* 部分分式：高的那条就是两条叠起来 */
  const pa = x => 1 / (x - 1), pb = x => 4 / (x + 1), pf = x => pa(x) + pb(x), cut = (f, M) => x => { const y = f(x); return abs(y) > M ? NaN : y; };
  F['thm-partial-fraction'] = {
    view: { x: [-3.3, 4.6], y: [-4, 4.4] }, base: { m: 1, x: 1.8, sp: 1, bar: 1, sh: 0, near: 0, mu: 0, bad: 0 },
    scenes: {
      drag: { from: { x: 3.9 }, p: { x: 1.7 }, ms: 2300, drag: true, say: '白的那条，就是紫绿两条叠起来的高', read: v => `$\\frac{5x-3}{x^2-1}=\\frac1{x-1}+\\frac4{x+1}$：$${n2(pf(v.x))}=${n2(pa(v.x))}+${n2(pb(v.x))}$` },
      s0: { p: { bar: 0, sp: 0 }, say: '这个分母有两个一次因式，曲线在 1 和 −1 炸开' },
      s1: { p: { bar: 0, sp: 1, near: 1 }, say: '在 1 处炸开的只有紫的，绿的在那里好好的' },
      s2: { from: { sp: 0, bar: 0 }, p: { sp: 1, bar: 0 }, ms: 1700, say: '一刀切开，每条只在自己的地方炸' },
      s3: { p: { m: 0, sh: 1 }, say: '同一个因式带平方，再拆成高低两层' },
      s4: { p: { m: 0, mu: 1 }, say: '乘上 x−1 再走到 1，只剩一个 A，没得选' },
      inf: { p: { m: 0, bad: 1 }, say: '走远了，左边停在 1，右边只能掉到 0' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    conds: [{ scene: 'inf', breaks: 'step-2', why: '分家要靠 $\\deg P<\\deg Q$ 保证每一块仍是真分式，假分式多出来的常数 $1$ 没地方放。' }],
    grab: { p: 'x', at: v => [v.x, pf(v.x)], range: [1.46, 4.3], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), D = lay(H, v.sh), M = lay(H, v.mu), B = lay(H, v.bad), x = v.x, L = 7, asy = (K, ps) => ps.forEach(p => { K.seg(g, p, g.y0 + .5, p, g.y1, { c: 'ink2', dash: true, a: .7 }); });
      const br = (K, f, o) => [[g.x0, -1.001], [-.999, .999], [1.001, g.x1]].forEach(r => K.fn(g, cut(f, L), { from: r[0], to: r[1], n: 600, ...o }));
      if (A.on) { A.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); asy(A, [-1, 1]); if (v.sp > .01) { br(A, z => pa(z) * v.sp, { c: 'sec', w: 2.6 }); br(A, z => pb(z) * v.sp, { c: 'third', w: 2.6 }); } br(A, pf, { w: 3.4, a: v.near > .5 ? .35 : 1 }); A.t(g, -1, 0, '−1', { al: 'r', dx: -6, dy: -13, c: 'ink2' }); A.t(g, 1, 0, '1', { al: 'l', dx: 6, dy: 16, c: 'ink2' });
        if (v.bar > .01) { A.seg(g, x, 0, x, pa(x), { c: 'sec', w: 7, a: v.bar }); A.seg(g, x, pa(x), x, pf(x), { c: 'third', w: 7, a: v.bar }); A.dot(g, x, pf(x), { r: H.pin ? 5.5 : 8, a: v.bar }); }
        if (v.sp > .5) { A.t(g, 2.75, 3.75, '1/(x−1)', { c: 'sec' }); A.t(g, 2.75, 2.8, '4/(x+1)', { c: 'third' }); A.t(g, 2.62, 2.8, '+', { al: 'r' }); } if (v.near > .5) A.dot(g, 1, pb(1), { r: 7, c: 'third' }); }
      if (D.on) { const X = z => (z + 3) / 2.1, T = 1.15, y0 = -2, f1 = z => T / X(z), f2 = z => T / (X(z) * X(z)), c0 = z => y0 + z; D.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); D.seg(g, -3, y0, -3, g.y1, { c: 'ink2', dash: true }); D.area(g, z => c0(f1(z)), -2.55, 4.3, { h: () => y0, c: 'sec', fill: .4 }); D.area(g, z => c0(min(f1(z) + f2(z), 9)), -2.55, 4.3, { h: z => c0(f1(z)), c: 'third', fill: .5 }); D.fn(g, z => c0(f1(z)), { from: -2.8, to: 4.3, w: 2.6, c: 'sec' }); D.fn(g, z => c0(f1(z) + f2(z)), { from: -2.8, to: 4.3, w: 3.4 }); D.t(g, -.2, 2.4, 'x/(x−1)^2', { al: 'l' }); D.t(g, -1.72, y0 + .48, '1/(x−1)', { c: 'ink', al: 'c', size: 14 }); D.t(g, 1.4, .1, '1/(x−1)^2', { c: 'third', size: 16 }); D.t(g, -3, y0, 'x = 1', { al: 'l', dx: -4, dy: 17, c: 'ink2' }); }
      if (M.on) { const y0 = -2.2, h = z => 1 + 4 * (z - 1) / (z + 1), k = 1.3; M.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); M.fn(g, z => y0 + k * h(z), { from: .3, to: 4.4, w: 3.4 }); M.fn(g, z => y0 + k * 4 * (z - 1) / (z + 1), { from: .6, to: 4.4, w: 2.6, c: 'third' }); M.seg(g, 1, y0, 1, y0 + k, { c: 'sec', w: 5.5 }); M.dot(g, 1, y0 + k, { r: 7 }); M.dot(g, 1, y0, { r: 6, c: 'third' }); M.t(g, 1, y0 + k / 2, 'A', { c: 'sec', dx: -21, al: 'r', size: 20 }); M.t(g, 2.1, y0 + k * h(2.1), '(x−1)·P/Q', { al: 'r', dx: -10, dy: -14 }); M.t(g, 3.2, y0 + k * 4 * 2.2 / 4.2, '(x−1)·B/(x+1)', { c: 'third', al: 'c', dy: 34, size: 16 }); M.t(g, 1, y0, '1', { al: 'c', dy: 18, c: 'ink2' }); }
      if (B.on) { const y0 = -2.2, k = 1.9, f = z => 1 + pr(z), pr = z => .5 / (z - 1) - .5 / (z + 1), X = z => 1 + (z + 3.1) * .75; B.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); B.seg(g, -3.1, y0 + k, g.x1, y0 + k, { c: 'bad', dash: true, w: 2 }); B.fn(g, z => y0 + k * f(X(z)), { from: -2.9, to: 4.6, w: 3.4 }); B.fn(g, z => y0 + k * pr(X(z)), { from: -2.9, to: 4.6, w: 2.8, c: 'sec' }); B.arrow(g, 3.6, y0 + k * pr(X(3.6)) + .1, 3.6, y0 + k * f(X(3.6)) - .1, { c: 'bad', w: 3 }); B.t(g, 3.6, y0 + k * .55, '差 1', { c: 'bad', al: 'r', dx: -10 }); B.t(g, -1.5, 2.2, 'x^2/(x^2−1)', { dx: -10 }); B.t(g, .4, y0 + .1, 'A/(x−1) + B/(x+1)', { c: 'sec', al: 'c', dy: -24, size: 16 }); }
    }
  };

  F['lem-s42-division'] = { conds: [{ breaks: 'step-5', why: '$P-\\tilde P=x^2-1$ 次数是 $2$，根也只有 $2$ 个，没有比次数多，矛盾出不来。' }] };
  F['thm-real-factor'] = { conds: [{ breaks: 'step-1', why: '系数 $-\\mathrm i$ 取共轭变成 $\\mathrm i$，$\\overline{c_kz^k}\\ne c_k\\bar z^k$，推不出 $Q(\\bar z)=\\overline{Q(z)}$。' }] };
  F['lem-s42-bezout'] = { conds: [{ breaks: 'step-2', why: '最小的 $D$ 是 $x^2+1$，它的根 $\\mathrm i$ 就是公共根，没有矛盾，$D$ 也就不会是常数。' }] };
  F['lem-s42-parity'] = { conds: [{ breaks: 'step-1', why: '$R=u+u^2$ 对 $u$ 不奇也不偶，$N(-u,v)=-N(u,v)$ 不成立，提不出那个 $u$。' }, { breaks: 'step-3', why: '$S(k,v)=kv$，$v$ 变号它也变号，不是 $v$ 的偶函数，写不成只含 $v^2$ 的式子。' }] };
})();

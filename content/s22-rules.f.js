/* 主图：2.2 求导法则。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, PI = Math.PI, S = Math.sin, C = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  // 能拖的点：圆点加两个小箭头，v 上下，h 左右
  function grip(g, H, x, y, dir, c, s, q) {
    q = q || {}; H.dot(g, x, y, { c, r: H.pin ? 6 : 8, a: q.a, hollow: q.hollow }); if (H.pin || !s.drag) return; const k = g.ctx, X = g.X(x), Y = g.Y(y); k.save(); k.globalAlpha = (q.a == null ? 1 : q.a) * .9; k.fillStyle = H.col(c);
    [-1, 1].forEach(t => { k.beginPath(); if (dir === 'v') { k.moveTo(X, Y + t * 19); k.lineTo(X - 5, Y + t * 13); k.lineTo(X + 5, Y + t * 13); } else { k.moveTo(X + t * 19, Y); k.lineTo(X + t * 13, Y - 5); k.lineTo(X + t * 13, Y + 5); } k.closePath(); k.fill(); }); k.restore();
  }

  /* 四则运算：矩形长大一圈，多出两条边和一个小角 */
  const U0 = 2.05, V0 = 1.5, du = h => 1.05 * h + .1 * h * h, dv = h => .72 * h + .12 * h * h;
  F['thm-deriv-arith'] = {
    view: { x: [-.55, 4.05], y: [-.5, 2.75] },
    base: { h: .7, on: 1, sum: 0, fade: 1, inv: 0, osc: 0, hyp: 0, three: 0, plain: 0 },
    grab: { p: 'h', at: v => [U0 + du(v.h), V0 + dv(v.h)], range: [.03, 1.15], set: (x, y) => (-1.05 + Math.sqrt(1.1025 + .4 * max(0, x - U0))) / .2 },
    scenes: {
      grow: { from: { h: 0.05 }, p: { h: .85 }, ms: 1900, drag: true, say: '拖右上角往回收，小角比两条边消失得快', read: v => `$\\frac{\\Delta(uv)}{\\Delta x}=${((U0 + du(v.h)) * (V0 + dv(v.h)) / v.h - U0 * V0 / v.h).toFixed(2)}$，其中小角只占 $${(du(v.h) * dv(v.h) / v.h).toFixed(2)}$` },
      base: { from: { h: .05 }, p: { h: .8, plain: 1 }, ms: 1300, say: 'x 走一步，u 长出 Δu，v 长出 Δv' },
      sum: { from: { sum: 0 }, p: { h: .7, on: 0, sum: 1 }, say: '和的增量就是两段增量接起来' },
      prod: { from: { h: .95 }, p: { h: .3 }, ms: 2400, say: '除以 Δx 以后，两条边留下，小角归 0' },
      inv: { from: { h: 1.1 }, p: { on: 0, inv: 1, h: .5 }, ms: 1800, say: 'v 离 0 有距离，1/v 才有定义，斜率反着走' },
      three: { p: { h: .8, on: 0, three: 1 }, say: '每次只让一个因子长，其余不动，再加起来' },
      osc: { p: { on: 0, osc: 1 }, say: '过原点的割线斜率是 sin(1/h)，来回扫' },
      hyp: { p: { on: 0, hyp: 1 }, say: '0 处一边坠到底一边冲上天，补什么值都连不上' }
    },
    at: { stmt: 'grow', 'step-0': 'base', 'step-1': 'sum', 'step-2': 'prod', 'step-3': 'inv', 'step-4': 'three' },
    conds: [
      { scene: 'osc', breaks: 'step-0', why: '$v=\\sin\\frac1x$ 在 $0$ 处连连续都做不到，$\\frac{\\Delta v}{\\Delta x}$ 没有极限，$v\'(0)$ 写不出来。' },
      { scene: 'hyp', breaks: 'step-3', why: '$v(0)=0$，保号性帮不上忙，$\\frac1v$ 在 $0$ 处没有定义，差商列不出来。' }
    ],
    draw(g, v, H, s) {
      const h = v.h, a = du(h), b = dv(h);
      if (v.on > .01) {
        const o = v.on, sm = a / g.px < 26; H.rect(g, 0, 0, U0, V0, { c: 'ink2', fill: .16, w: 2, a: o }); H.rect(g, U0, 0, U0 + a, V0, { c: 'sec', fill: v.plain > .5 ? .12 : .6, w: 1.4, a: o }); H.rect(g, 0, V0, U0, V0 + b, { c: 'third', fill: v.plain > .5 ? .12 : .6, w: 1.4, a: o }); H.rect(g, U0, V0, U0 + a, V0 + b, { c: 'main', fill: v.plain > .5 ? .1 : .85, w: 1.4, a: o }); if (v.plain > .01) { H.seg(g, U0, 0, U0 + a, 0, { c: 'sec', w: 6, a: v.plain }); H.seg(g, 0, V0, 0, V0 + b, { c: 'third', w: 6, a: v.plain }); }
        H.t(g, U0 / 2, V0 / 2, 'uv', { al: 'c', a: o, size: 20 }); H.t(g, U0 / 2, 0, 'u', { dy: 16, al: 'c', c: 'ink2', a: o, size: 19 }); H.t(g, 0, V0 / 2, 'v', { dx: -10, al: 'r', c: 'ink2', a: o, size: 19 }); H.t(g, U0 + a / 2, 0, 'Δu', { dy: 16, dx: sm ? 6 : 0, al: 'c', c: 'sec', a: o }); H.t(g, 0, V0 + b / 2, 'Δv', { dx: -8, al: 'r', c: 'third', a: o });
        if (v.plain < .5) { if (!sm) H.t(g, U0 + a / 2, V0 / 2, 'v Δu', { al: 'c', a: o * (a / g.px > 48 ? 1 : 0) }); if (b / g.py > 20) H.t(g, U0 / 2, V0 + b / 2, 'u Δv', { al: 'c', a: o }); H.t(g, U0 + a, V0 + b / 2, 'Δu Δv', { dx: 13, dy: b / g.py > 30 ? 6 : 0, c: 'main', a: o }); } if (s.drag) grip(g, H, U0 + a, V0 + b, 'h', 'main', s);
      }
      if (v.sum > .01) { const q = v.sum, y0 = .35, w = .34, X = [.3, 1.35, 2.4], u = .8, vv = .55, A = a * .5, B = b * .5, bar = (x, y1, y2, c, f) => H.rect(g, x, y1, x + .62, y2, { c, fill: f, w: 1.2, a: q }); H.axis(g, { y: y0, a: q }); bar(X[0], y0, y0 + u, 'ink2', .25); bar(X[0], y0 + u, y0 + u + A, 'sec', .8); bar(X[1], y0, y0 + vv, 'ink2', .25); bar(X[1], y0 + vv, y0 + vv + B, 'third', .8); bar(X[2], y0, y0 + u + vv, 'ink2', .25); const t = y0 + u + vv; bar(X[2], t, t + A, 'sec', .8); bar(X[2], t + A, t + A + B, 'third', .8); [['u', 0], ['v', 1], ['u+v', 2]].forEach(p => H.t(g, X[p[1]] + .31, y0, p[0], { dy: 17, al: 'c', a: q, size: 18 })); H.t(g, X[0] + .62, y0 + u + A / 2, 'Δu', { dx: 7, c: 'sec', a: q }); H.t(g, X[1] + .62, y0 + vv + B / 2, 'Δv', { dx: 7, c: 'third', a: q }); H.t(g, X[2] + .62, t + (A + B) / 2, 'Δu+Δv', { dx: 7, c: 'main', a: q }); }
      if (v.inv > .01) { const q = v.inv, x0 = 1.35, f = x => .6 + .55 * x, r = x => 1 / f(x), x1 = x0 + 1.6 * h; H.axis(g, { marks: [[x0, 'x']], a: q }); H.fn(g, f, { c: 'sec', w: 2.8, a: q }); H.fn(g, r, { c: 'main', w: 3.2, a: q }); [[f, 'sec'], [r, 'main']].forEach(p => { const y0 = p[0](x0), y1 = p[0](x1), k = (y1 - y0) / (x1 - x0); H.seg(g, x0 - .5, y0 - .5 * k, x1 + .5, y1 + .5 * k, { c: 'ink', w: 1.8, a: q }); H.dot(g, x0, y0, { c: p[1], r: 6, a: q }); H.dot(g, x1, y1, { c: p[1], r: 5, a: q }); }); H.t(g, 2.9, f(2.9), 'v ≠ 0', { dx: -14, dy: -8, al: 'r', c: 'sec', a: q }); H.t(g, 3.1, r(3.1), '1/v', { dx: 8, dy: -15, c: 'main', a: q, size: 18 }); }
      if (v.three > .01) { const q = v.three, y = [2.15, 1.3, .45]; ['u_1', 'u_2', 'u_3'].forEach((n, i) => { [0, 1, 2].forEach(j => { const x = .55 + j * 1.05, w = .62, on = i === j; H.rect(g, x, y[i] - .24, x + w, y[i] + .24, { c: on ? 'main' : 'ink2', fill: on ? .5 : .2, w: on ? 2.2 : 1.2, a: q }); if (on) H.rect(g, x + w, y[i] - .24, x + w + .2, y[i] + .24, { c: 'main', fill: .9, a: q }); H.t(g, x + w / 2, y[i], ['u_1', 'u_2', 'u_3'][j] + (on ? '′' : ''), { al: 'c', a: q }); }); if (i) H.t(g, .3, y[i], '+', { al: 'c', a: q, size: 20 }); }); }
      const A = 1.75, y0 = 1.1;
      if (v.osc > .01) { const q = v.osc, k = .72; H.axis(g, { y: y0, a: q }); [-1, 1].forEach(t => H.fn(g, x => y0 + t * k * (x - A), { c: 'ink2', dash: true, a: q * .8 })); [1, -1].forEach(t => H.par(g, u => { const z = 3 / 2.35 + u * 66, d = t * 3 / z; return [A + d, y0 + k * d * S(3 / d)]; }, { n: 1800, w: 2.4, a: q })); [.5, 1.5, 1].forEach(w => { const d = 3 / (w * PI), sl = k * S(w * PI); H.seg(g, A, y0, A + 2.05, y0 + 2.05 * sl, { c: 'bad', w: 2.2, a: q }); H.dot(g, A + d, y0 + d * sl, { c: 'bad', r: 6, a: q }); }); H.dot(g, A, y0, { c: 'bad', r: 6.5, a: q }); H.t(g, A, y0, '0', { dy: 20, al: 'c', c: 'ink2', a: q }); H.t(g, g.x0, .1, 'x sin(1/x)', { dx: 12, a: q }); }
      if (v.hyp > .01) { const q = v.hyp, f = x => y0 + .36 / (x - A); H.axis(g, { y: y0, a: q }); H.seg(g, A, g.y0, A, g.y1, { c: 'bad', dash: true, w: 2, a: q }); [-1, 1].forEach(t => H.fn(g, x => (x - A) * t > .02 ? f(x) : NaN, { steep: true, a: q })); H.dot(g, A, y0, { hollow: true, c: 'bad', r: 7, a: q }); H.t(g, A, y0, '0 处没定义', { dx: 14, dy: 17, c: 'bad', a: q }); H.t(g, A + .62, f(A + .62), 'u/v = 1/x', { dx: 14, dy: -14, a: q }); }
    }
  };

  /* 三角函数的导数：点绕单位圆走，速度的竖直分量就是 cos x */
  const WX = 1.27, WS = 3.2;
  F['form-deriv-trig'] = {
    view: { x: [-1.35, 3.35], y: [-1.28, 1.28] }, tall: 236,
    base: { t: .8, v1: 1, cs: 0, tn: 0, wave: 1, h: 0 },
    grab: { p: 't', at: v => [WX + v.t / WS, S(v.t)], range: [0, 6.1], set: x => (x - WX) * WS, wide: true },
    scenes: {
      go: { from: { t: 0.05 }, p: { t: 1 }, ms: 2600, drag: true, say: '拖右边的点，看斜率和圆上的绿段一起变', read: v => `$x=${v.t.toFixed(2)}$，斜率 $=\\cos x=${C(v.t).toFixed(2)}$` },
      sin: { from: { h: 1.1 }, p: { t: .75, h: .22 }, ms: 2200, say: '走一小段弧 h，竖着升的就约是 h·cos x' },
      cos: { from: { h: 1.1 }, p: { t: .75, h: .22, cs: 1 }, ms: 2200, say: '同一小段弧，横着往左退约 h·sin x' },
      tan: { p: { t: .75, tn: 1, wave: 0, v1: 0 }, say: '角张大一点，竖线上的交点往上窜，越大窜得越快' }
    },
    at: { stmt: 'go', 'step-0': 'sin', 'step-1': 'cos', 'step-2': 'tan' },
    draw(g, v, H, s) {
      const R = g.py / g.px, O = -.32, k = .86, t = v.t, ex = a => O + k * C(a) * g.px / g.py * 1, X = a => O + C(a) * .86 * (g.px / g.py), Y = a => .86 * S(a), W = .86, wx = z => WX + z / WS; // 圆按像素画圆
      H.seg(g, O - 1.02 * .86 * (g.px / g.py), 0, O + 1.05 * .86 * (g.px / g.py), 0, { c: 'muted', w: 1.2, a: .8 }); H.par(g, u => [X(u * 2 * PI), Y(u * 2 * PI)], { c: 'ink2', w: 1.9 }); H.seg(g, O, 0, X(t), Y(t), { c: 'ink', w: 2 });
      if (v.wave > .01) {
        H.seg(g, wx(-.2), 0, g.x1, 0, { c: 'muted', w: 1.2, a: .8 }); H.seg(g, wx(0), -1.1, wx(0), 1.1, { c: 'muted', w: 1.2, a: .6 }); H.fn(g, x => W * S((x - WX) * WS), { from: wx(0), to: wx(2 * PI), a: v.wave * (v.cs > .5 ? .3 : 1) }); H.fn(g, x => W * C((x - WX) * WS), { from: wx(0), to: wx(2 * PI), c: v.cs > .5 ? 'ink' : 'third', w: v.cs > .5 ? 3 : 1.8, dash: v.cs < .5, a: v.wave * (v.cs > .5 ? 1 : .7) });
        const fy = v.cs > .5 ? C(t) : S(t), fk = v.cs > .5 ? -S(t) : C(t); H.line(g, wx(t), W * fy, W * fk * WS, { c: 'main', w: 4, len: 44 }); if (v.cs < .5) { H.seg(g, X(t), Y(t), wx(t), W * S(t), { c: 'ink2', dash: true, a: .6 }); H.seg(g, wx(t), 0, wx(t), W * C(t), { c: 'third', w: 4 }); }
        H.t(g, wx(2 * PI), 0, v.cs > .5 ? 'cos x' : 'sin x', { al: 'r', dx: -14, dy: v.cs > .5 ? 34 : 44, a: 1 }); if (v.cs < .5) H.t(g, wx(3.4), W * C(3.4), 'cos x', { dy: 14, al: 'c', c: 'third' });
      }
      if (v.v1 > .01 && v.h < .05) { const q = g.px / g.py, L = .72, vx = -S(t) * L * q * .86, vy = C(t) * L * .86; H.arrow(g, X(t), Y(t), X(t) + vx, Y(t) + vy, { c: 'main', w: 3.4, a: v.v1 }); H.seg(g, X(t) + vx, Y(t), X(t) + vx, Y(t) + vy, { c: 'third', w: 4.4, a: v.v1 }); H.seg(g, X(t), Y(t), X(t) + vx, Y(t), { c: 'ink2', dash: true, a: v.v1 }); if (abs(vy) / g.py > 22) H.t(g, X(t) + vx, Y(t) + vy / 2, 'cos x', { dx: -8, al: 'r', c: 'third', a: v.v1, size: 16 }); }
      if (v.h > .05) { const a = t, b = t + v.h * 1.6; H.par(g, u => [X(a + (b - a) * u), Y(a + (b - a) * u)], { c: 'main', w: 5 }); H.seg(g, X(b), Y(a), X(b), Y(b), { c: v.cs > .5 ? 'ink2' : 'third', w: v.cs > .5 ? 1.8 : 4.6 }); H.seg(g, X(a), Y(a), X(b), Y(a), { c: v.cs > .5 ? 'sec' : 'ink2', w: v.cs > .5 ? 4.6 : 1.8 }); H.dot(g, X(b), Y(b), { r: 5 }); H.t(g, X((a + b) / 2), Y((a + b) / 2), 'h', { dx: 9, dy: -8, c: 'main' }); if (v.cs < .5) H.dot(g, wx(b), W * S(b), { r: 5 }); else H.dot(g, wx(b), W * C(b), { r: 5 }); }
      if (v.tn > .01) { const q = g.px / g.py, T = O + .86 * q, a = t, b = t + .16, ty = z => .86 * Math.tan(z); H.seg(g, T, -1.1, T, 1.25, { c: 'ink2', w: 1.6, a: v.tn }); H.seg(g, T, 0, T, ty(a), { c: 'sec', w: 4.6, a: v.tn }); H.seg(g, T, ty(a), T, ty(b), { c: 'main', w: 6, a: v.tn }); H.seg(g, O, 0, T, ty(a), { w: 2, a: v.tn }); H.seg(g, O, 0, T, ty(b), { w: 2, a: v.tn * .7 }); H.t(g, T, ty(a) / 2, 'tan x', { dx: 10, c: 'sec', a: v.tn }); H.t(g, T, (ty(a) + ty(b)) / 2, '约 h / cos^2x', { dx: 12, c: 'main', a: v.tn }); H.par(g, u => [X(a + (b - a) * u), Y(a + (b - a) * u)], { c: 'main', w: 4, a: v.tn }); }
      H.dot(g, X(t), Y(t), { r: 6 }); if (v.wave > .5) grip(g, H, wx(t), W * (v.cs > .5 ? C(t) : S(t)), 'h', 'main', s); if (v.h < .05 && v.wave > .5) H.t(g, O, 0, 'x', { dx: 15, dy: -9, c: 'ink2', a: t > .4 && t < 2.4 ? 1 : 0 });
    }
  };

  /* 反函数求导：沿 y = x 翻过去，横竖对调，斜率变倒数 */
  const kf = t => .32 * t + .5 * t * t * t, kk = t => .32 + 1.5 * t * t, TM = 1.13, wig = y => abs(y) < 1e-5 ? 0 : y + 2 * y * y * S(1 / y), WK = 3.6;
  const wh = (() => { const r = [], c = .1245; let p = null; for (let i = 0; i <= 60000; i++) { const y = .03 + .3 * i / 60000, q = wig(y) - c; if (p !== null && p * q < 0) r.push(y); p = q; } return { c, r }; })();
  F['thm-deriv-inverse'] = {
    view: { x: [-2.35, 2.35], y: [-1.3, 1.26], eq: true },
    base: { t: .5, fl: 1, on: 1, inv: 1, tri: 1, sec: 0, d: .5, cube: 0, wg: 0, nolab: 0 },
    grab: { p: 't', at: v => [v.t, kf(v.t)], range: [-1.05, 1.05] },
    scenes: {
      flip: { from: { fl: 0, t: .5 }, p: { fl: 1, t: .5 }, ms: 2200, drag: true, say: '拖白点：白的平，黄的就陡，斜率互为倒数', read: v => `白线斜率 $${kk(v.t).toFixed(2)}$，黄线斜率 $${(1 / kk(v.t)).toFixed(2)}$，乘起来是 $1$` },
      s1: { from: { fl: 0 }, p: { tri: 0, nolab: 1 }, ms: 1500, say: '严格单调又连续，翻过来还是一条不断的线' },
      s2: { from: { d: .7 }, p: { tri: 0, sec: 1, d: .5, t: .35 }, ms: 900, say: '同一条割线，横竖对调，差商上下颠倒' },
      s3: { from: { d: .7 }, p: { tri: 0, sec: 1, d: .07, t: .35 }, ms: 2400, say: '两边一起往回缩，白边的差商停在 f′(y₀)' },
      s4: { p: { t: .35 }, say: '白边停在 k，黄边就停在 1/k，前提 k 不是 0' },
      cube: { from: { fl: 0 }, p: { on: 0, inv: 0, cube: 1 }, ms: 1900, say: '平着的切线翻过去就竖起来，斜率没了' },
      wig: { from: { fl: 0 }, p: { on: 0, inv: 0, wg: 1 }, ms: 1900, say: '0 旁边不停回头，翻过来同一个 x 对好几个 y' }
    },
    at: { stmt: 'flip', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    conds: [
      { scene: 'cube', breaks: 'step-4', why: '$f\'(0)=0$，分母的极限是 $0$，商的法则不能用，差商 $h^{-2/3}\\to+\\infty$。' },
      { scene: 'wig', breaks: 'step-1', why: '$f$ 在 $0$ 附近来回掉头，不是一一对应，$f^{-1}$ 在 $0$ 附近都定义不出来。' }
    ],
    draw(g, v, H, s) {
      const mir = (x, y) => { const m = (x + y) / 2, d = (x - y) / 2, c = 1 - 2 * v.fl; return [m + d * c, m - d * c]; }; H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.3, a: .7 }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.3, a: .7 }); H.seg(g, -1.3, -1.3, 1.3, 1.3, { c: 'ink2', dash: true, a: .9 });
      if (v.on > .01) {
        const t = v.t, y = kf(t), k = kk(t), cur = u => { const x = -TM + 2 * TM * u; return [x, kf(x)]; }; H.par(g, cur, { w: 2.8, a: v.on }); H.par(g, u => mir(...cur(u)), { c: 'main', w: 3.4, a: v.on * v.inv });
        const tri = (p, q, a) => { const A = mir(...p), B = mir(...q), M = mir(q[0], p[1]); H.seg(g, p[0], p[1], q[0], p[1], { c: 'sec', w: 4, a }); H.seg(g, q[0], p[1], q[0], q[1], { c: 'third', w: 4, a }); H.seg(g, A[0], A[1], M[0], M[1], { c: 'sec', w: 4, a: a * v.inv }); H.seg(g, M[0], M[1], B[0], B[1], { c: 'third', w: 4, a: a * v.inv }); return { A, B, M }; };
        if (v.tri > .01) { const L = .52, w = L / Math.hypot(1, k); H.line(g, t, y, k, { c: 'ink', w: 3.4, len: 62, a: v.tri }); const m = mir(t, y), e = mir(t + w * 1.1, y + k * w * 1.1), b = mir(t - w * 1.1, y - k * w * 1.1); H.seg(g, b[0], b[1], e[0], e[1], { c: 'main', w: 5, a: v.tri }); H.seg(g, t, y, m[0], m[1], { c: 'ink2', dash: true, a: v.tri }); H.dot(g, m[0], m[1], { c: 'main', r: 6.5, a: v.tri }); const e2 = t < 0; H.t(g, t, y, '斜率 k', { dx: e2 ? -20 : 20, dy: e2 ? -12 : 14, al: e2 ? 'r' : 'l', a: v.tri }); H.t(g, m[0], m[1], '斜率 1/k', { dx: e2 ? 18 : -18, dy: e2 ? 8 : -6, al: e2 ? 'l' : 'r', c: 'main', a: v.tri * (v.fl > .9 ? 1 : 0) }); }
        if (v.sec > .01) { const p = [t, y], q = [t + v.d, kf(t + v.d)], r = tri(p, q, v.sec); H.dot(g, q[0], q[1], { r: 5.5, a: v.sec }); H.seg(g, p[0], p[1], q[0], q[1], { w: 2, a: v.sec }); H.seg(g, r.A[0], r.A[1], r.B[0], r.B[1], { c: 'main', w: 2.4, a: v.sec }); H.dot(g, r.B[0], r.B[1], { c: 'main', r: 5.5, a: v.sec }); H.dot(g, r.A[0], r.A[1], { c: 'main', r: 6, a: v.sec }); if (v.d > .3) { H.t(g, (p[0] + q[0]) / 2, p[1], 'Δy', { dy: 15, al: 'c', c: 'sec', a: v.sec }); H.t(g, q[0], (p[1] + q[1]) / 2, 'Δx', { dx: 9, dy: 2, c: 'third', a: v.sec }); H.t(g, r.A[0], (r.A[1] + r.M[1]) / 2, 'Δy', { dx: -9, al: 'r', c: 'sec', a: v.sec }); H.t(g, (r.M[0] + r.B[0]) / 2, r.M[1], 'Δx', { dy: -13, dx: -4, al: 'c', c: 'third', a: v.sec }); } }
        H.t(g, -TM, kf(-TM), 'f', { dx: -12, dy: -2, al: 'r', size: 20, a: v.on * (v.tri > .5 && v.t < -.45 ? 0 : 1) }); H.t(g, kf(-1), -1, 'f^{−1}', { dx: 14, dy: 6, c: 'main', a: v.on * (v.fl > .9 && !(v.tri > .5 && v.t < -.45) ? 1 : 0) });
        grip(g, H, t, y, 'h', 'ink', s, { a: v.on * (v.nolab > .5 ? 0 : 1) });
      }
      if (v.cube > .01) { const q = v.cube, c = u => { const x = -1.08 + 2.16 * u; return [x, x * x * x]; }; H.par(g, c, { w: 2.6, a: q * .55 }); H.par(g, u => mir(...c(u)), { c: 'main', w: 3.6, a: q }); H.seg(g, -.6, 0, .6, 0, { w: 4, a: q * .55 }); const a = mir(-.75, 0), b = mir(.75, 0); H.seg(g, a[0], a[1], b[0], b[1], { c: 'bad', w: 5, a: q }); H.dot(g, 0, 0, { c: 'bad', r: 6.5, a: q }); H.t(g, .62, 0, 'f′(0) = 0', { dx: 8, dy: 15, a: q }); H.t(g, 0, .85, '竖着的切线', { dx: -12, al: 'r', c: 'bad', a: q * v.fl }); }
      if (v.wg > .01) { const q = v.wg, c = (u, t) => { const z = 1 / .32 + u * 60, y = t / z; return [WK * y, WK * wig(y)]; }; [1, -1].forEach(t => { H.par(g, u => c(u, t), { n: 1500, w: 2, a: q * .4 }); H.par(g, u => mir(...c(u, t)), { n: 1500, c: 'main', w: 3, a: q }); }); const X = WK * wh.c; H.seg(g, X, -1.2, X, 1.2, { c: 'bad', w: 2, dash: true, a: q * v.fl }); wh.r.forEach(y => { const m = mir(WK * y, X); H.dot(g, m[0], m[1], { c: 'bad', r: 5.5, a: q }); }); H.dot(g, 0, 0, { r: 5, a: q }); H.t(g, X, -.55, '一个 x，' + ['零', '一', '两', '三', '四', '五', '六', '七'][wh.r.length] + '个 y', { dx: 12, c: 'bad', a: q * v.fl }); }
    }
  };

  /* e^x：切线往左走 1 就落到轴上，斜率正好等于高度 */
  const E = Math.exp, L = Math.log;
  F['form-deriv-exp-log'] = {
    view: { x: [-2.6, 3.2], y: [-.85, 2.3], eq: true },
    base: { x: .35, on: 1, ex: 1, ln: 0, fl: 0, sc: 0, d: .5, sec: 0, lg: 0 },
    grab: { p: 'x', at: v => [v.x, E(v.x)], range: [-1.5, .78] },
    scenes: {
      foot: { from: { x: -1.4 }, p: { x: .45 }, ms: 2300, drag: true, say: '拖动点，切线总在左边 1 格处落地', read: v => `高度 $${E(v.x).toFixed(2)}$，走 $1$ 格升这么多，斜率也是 $${E(v.x).toFixed(2)}$` },
      scale: { from: { sc: 0 }, p: { x: .46, on: 0, sc: 1 }, ms: 1200, say: 'x 处的小三角，就是 0 处那个竖着放大 $a^x$ 倍' },
      flip: { from: { fl: 0 }, p: { x: .55, ln: 1, fl: 1 }, ms: 1700, say: '翻过来：横走 x 才升 1，斜率就是 1/x' },
      def: { from: { d: 1.1 }, p: { on: 0, ex: 0, ln: 1, fl: 1, x: .55, sec: 1, d: .3 }, ms: 1700, say: '直接收割线，斜率也停在 1/x' },
      log: { p: { on: 0, ex: 0, ln: 1, fl: 1, x: .55, lg: 1 }, say: '换底就是整体竖着乘一个常数 1/ln a' }
    },
    at: { stmt: 'foot', 'step-0': 'scale', 'step-1': 'flip', 'step-2': 'def', 'step-3': 'log' },
    draw(g, v, H, s) {
      const x = v.x, y = E(x); H.axis(g, { marks: v.on > .5 && v.ln < .5 ? [[x, 'x', 'ink']] : [] }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.3, a: .8 }); if (v.ln > .01) H.seg(g, -.85, -.85, 2.3, 2.3, { c: 'ink2', dash: true, a: v.ln * .7 * v.ex });
      H.fn(g, E, { to: 1.2, a: v.ex * (v.ln > .5 ? .4 : 1) }); if (v.ln > .01) H.fn(g, t => t > .02 ? L(t) : NaN, { from: .02, a: v.ln, steep: true });
      if (v.on > .01 && v.ln < .5) { const o = v.on; H.par(g, u => [[x - 1, 0], [x, 0], [x, y]][min(2, Math.floor(u * 3))], { n: 2, c: 'main', fill: .16, a: o }); H.seg(g, x - 1.35, -.35 * y, x + .5, y + .5 * y, { c: 'main', w: 3.8, a: o }); H.seg(g, x - 1, 0, x, 0, { c: 'sec', w: 5, a: o }); H.seg(g, x, 0, x, y, { c: 'third', w: 5, a: o }); H.t(g, x - .5, 0, '1', { dy: -13, al: 'c', c: 'sec', a: o, size: 18 }); H.t(g, x, y / 2, 'e^x', { dx: 11, c: 'third', a: o, size: 19 }); H.dot(g, x - 1, 0, { c: 'main', r: 5, a: o }); H.t(g, x - 1, 0, 'x−1', { dx: 0, dy: 17, c: 'ink2', a: o }); grip(g, H, x, y, 'h', 'main', s, { a: o }); }
      if (v.sc > .01) { const h = .32, q = v.sc, T = (a) => { const b = E(a); H.seg(g, a, b, a + h, b, { c: 'sec', w: 4.4, a: q }); H.seg(g, a + h, b, a + h, E(a + h), { c: 'third', w: 4.4, a: q }); H.seg(g, a, b, a + h, E(a + h), { c: 'main', w: 3, a: q }); H.dot(g, a, b, { a: q }); H.dot(g, a + h, E(a + h), { a: q }); }; T(0); T(x); H.t(g, h / 2, 1, 'h', { dy: 14, al: 'c', c: 'sec', a: q }); H.t(g, h, (1 + E(h)) / 2, 'a^h−1', { dx: 9, dy: 14, c: 'third', a: q }); H.t(g, x + h, (E(x) + E(x + h)) / 2, 'a^x(a^h−1)', { dx: 9, c: 'third', a: q }); H.t(g, 0, 1, '1', { dx: -10, al: 'r', dy: -4, c: 'ink2', a: q }); H.t(g, x, 0, 'x', { dy: 16, al: 'c', a: q }); H.seg(g, x, 0, x, E(x), { c: 'ink2', dash: true, a: q }); }
      if (v.ln > .5 || v.fl > .01) {
        const o = v.ln, X = y, Y = x; if (v.on > .5) { H.seg(g, 0, Y - 1, X + 1, Y + 1 / X, { c: 'main', w: 3.8, a: o }); H.seg(g, 0, Y, X, Y, { c: 'third', w: 5, a: o }); H.seg(g, 0, Y - 1, 0, Y, { c: 'sec', w: 5, a: o }); H.dot(g, 0, Y - 1, { c: 'main', r: 5, a: o }); H.t(g, 0, Y - .5, '1', { dx: -11, al: 'r', c: 'sec', a: o, size: 18 }); H.t(g, X * .5, Y, 'x', { dy: -13, al: 'c', c: 'third', a: o, size: 19 }); H.t(g, -1.35, E(-1.35), 'e^x', { dy: -17, al: 'c', c: 'ink2', a: o }); }
        else if (v.lg < .5) { const Q = X + v.d; H.line(g, X, Y, 1 / X, { c: 'main', w: 2.4, dash: true, len: 120, a: o }); H.seg(g, X - .9, Y - .9 * (L(Q) - Y) / v.d, Q + .5, L(Q) + .5 * (L(Q) - Y) / v.d, { c: 'sec', w: 3, a: v.sec }); H.dot(g, Q, L(Q), { c: 'sec', r: 6, a: v.sec }); H.seg(g, X, 0, X, Y, { c: 'ink2', dash: true, a: o }); H.t(g, X, 0, 'x', { dy: 17, al: 'c', a: o }); }
        else { H.fn(g, t => t > .02 ? L(t) / L(6) : NaN, { from: .02, c: 'sec', w: 3, a: v.lg, steep: true }); H.line(g, X, Y, 1 / X, { c: 'main', w: 3.6, len: 60, a: v.lg }); H.line(g, X, Y / L(6), 1 / X / L(6), { c: 'main', w: 3.6, len: 60, a: v.lg }); H.seg(g, X, Y, X, Y / L(6), { c: 'ink2', dash: true, a: v.lg }); H.dot(g, X, Y / L(6), { c: 'main', r: 5.5, a: v.lg }); H.t(g, 3.05, L(3.05) / L(6), 'log_a x', { al: 'r', dy: 18, c: 'sec', a: v.lg }); H.t(g, X, 0, 'x', { dy: 17, al: 'c', a: o }); }
        H.t(g, 2.75, L(2.75), 'ln x', { dy: v.on > .5 ? 20 : -18, dx: 0, al: 'c', a: o }); H.dot(g, X, Y, { c: 'main', r: 6.5, a: o });
      }
    }
  };

  /* e 的自然性：哪个底在 (0,1) 正好按 45 度穿过去 */
  F['prop-s22-e-slope'] = {
    view: { x: [-2.1, 2.1], y: [-.42, 1.87], eq: true },
    base: { a: 2.2 },
    scenes: { turn: { from: { a: 1.3 }, p: { a: 2 }, ms: 2200, say: '拉大 a，等黄线和虚线重合，那个底就是 e', knob: { p: 'a', min: 1, max: 5, step: .02, label: x => 'a = ' + x.toFixed(2) }, read: v => abs(v.a - Math.E) < .015 ? '斜率正好是 1，这个底就是 $\\mathrm e$' : `$a=${v.a.toFixed(2)}$，$(0,1)$ 处的斜率是 $${L(v.a).toFixed(2)}$` } },
    at: { stmt: 'turn' },
    draw(g, v, H) {
      const k = L(v.a), hit = abs(k - 1) < .006; H.axis(g, { marks: [] }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.3, a: .8 }); H.seg(g, -1.5, -.5, 1, 2, { c: 'ink2', dash: true, w: 2 }); H.fn(g, x => Math.pow(v.a, x), {}); H.seg(g, -1.05 / Math.hypot(1, k), 1 - 1.05 * k / Math.hypot(1, k), 1.05 / Math.hypot(1, k), 1 + 1.05 * k / Math.hypot(1, k), { c: 'main', w: hit ? 6 : 4 }); H.dot(g, 0, 1, { c: 'main', r: 6.5 }); H.t(g, 0, 1, '1', { dx: -13, dy: -12, al: 'r', c: 'ink2' }); H.t(g, -1.15, -.15, '斜率 1', { dx: -14, dy: -4, al: 'r', c: 'ink2' }); H.t(g, .72, 1 + .72 * k, '斜率 ln a', { dx: 14, dy: 20, c: 'main' }); H.t(g, -1.75, Math.pow(v.a, -1.75), 'a^x', { dy: -17, al: 'c' });
    }
  };

  /* 链式法则：同一小段，先被 g 放大一次，再被 f 放大一次 */
  const RY = [2.45, 1.25, .05], B0 = -1.75, gk = 1.55, fk = 1.6, gg = d => gk * d + .22 * d * d, ff = u => fk * u + .16 * u * u;
  F['thm-chain-rule'] = {
    view: { x: [-2.6, 2.6], y: [-.55, 3] }, tall: 236,
    base: { d: .8, on: 1, up: 1, lo: 1, tail: 0, tail1: 0, exp: 0, c1: 0, c2: 0, nm: 1, ztr: 0, nb: 0 },
    grab: { p: 'd', at: v => [B0 + v.d, RY[0]], range: [.06, 1.15], set: x => x - B0 },
    scenes: {
      two: { from: { d: .15 }, p: { d: .9 }, ms: 2000, drag: true, say: '拖短 Δx：先放大 g′ 倍，再放大 f′ 倍', read: v => `$${(gg(v.d) / v.d).toFixed(2)}\\times${(ff(gg(v.d)) / gg(v.d)).toFixed(2)}=${(ff(gg(v.d)) / v.d).toFixed(2)}$，往 $${gk}\\times${fk}=${(gk * fk).toFixed(2)}$ 靠` },
      s1: { from: { d: .9 }, p: { d: .38, lo: .35, nb: 1 }, ms: 1300, say: 'x 动得够少，u 就落在 f 有定义的黄框里' },
      s2: { p: { d: .9, up: .2, tail: 1 }, say: 'Δy 是 f′ 倍的 Δu，外加黄的一点尾巴' },
      s3: { p: { d: .9, tail: 1, tail1: 1 }, say: '把 Δu 代进去，整体除以 Δx' },
      s4: { from: { d: .9 }, p: { d: .22, tail: 1, tail1: 1 }, ms: 2400, say: 'Δx 一缩，尾巴缩得更快，只剩两个倍数相乘' },
      sq: { p: { on: 0, c1: 1 }, say: '里面的 x² 很平，套上 √|u| 又折成了尖' },
      ab: { p: { on: 0, c2: 1 }, say: '外面的 sin 再光滑，里面的尖还在' }
    },
    at: { stmt: 'two', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    conds: [
      { scene: 'sq', breaks: 'step-2', why: '$f(u)=\\sqrt{|u|}$ 在 $0$ 处差商冲到无穷大，$f\'(u_0)$ 不存在，外层那个等式写不出来。' },
      { scene: 'ab', breaks: 'step-4', why: '$\\frac{\\Delta u}{\\Delta x}=\\frac{|\\Delta x|}{\\Delta x}$，右边是 $1$，左边是 $-1$，$g\'(0)$ 不存在。' }
    ],
    draw(g, v, H, s) {
      if (v.on > .01) {
        const o = v.on, d = v.d, u = gg(d), y = ff(u), p = g.py * 6, quad = (a, b, ya, yb, c, q) => H.par(g, t => [[B0, ya], [B0 + a, ya], [B0 + b, yb], [B0, yb]][Math.round(t * 3)], { n: 3, c, fill: .2, a: q });
        quad(d, u, RY[0] - p, RY[1] + p, 'sec', o * v.up); quad(u, y, RY[1] - p, RY[2] + p, 'third', o * v.lo); ['x', 'u', 'y'].forEach((n, i) => { H.seg(g, g.x0 + .12, RY[i], g.x1 - .12, RY[i], { c: 'ink2', w: 1.5, a: o }); H.t(g, g.x1, RY[i], n, { al: 'r', dx: -12, dy: -14, c: 'ink2', size: 19, a: o }); H.seg(g, B0, RY[i] - g.py * 6, B0, RY[i] + g.py * 6, { c: 'ink', w: 2, a: o }); });
        H.rect(g, B0 - .78, RY[1] - g.py * 10, B0 + .78, RY[1] + g.py * 10, { c: 'main', fill: .22, w: 1.6, a: o * v.nb });
        H.seg(g, B0, RY[0], B0 + d, RY[0], { c: 'ink', w: 7, a: o }); H.seg(g, B0, RY[1], B0 + (v.tail1 > .5 ? gk * d : u), RY[1], { c: 'sec', w: 7, a: o }); if (v.tail1 > .01) H.seg(g, B0 + gk * d, RY[1], B0 + u, RY[1], { c: 'main', w: 7, a: o * v.tail1 });
        const y1 = v.tail > .5 ? (v.tail1 > .5 ? fk * gk * d : fk * u) : y; H.seg(g, B0, RY[2], B0 + y1, RY[2], { c: 'third', w: 7, a: o }); if (v.tail > .01) H.seg(g, B0 + y1, RY[2], B0 + y, RY[2], { c: 'main', w: 7, a: o * v.tail });
        H.t(g, B0 + d / 2, RY[0], 'Δx', { dy: -16, al: 'c', a: o }); H.t(g, B0 + u / 2, RY[1], 'Δu', { dy: v.up > .5 ? 15 : -15, al: 'c', c: 'sec', a: o }); H.t(g, B0 + y / 2, RY[2], 'Δy', { dy: 17, al: 'c', c: 'third', a: o }); H.t(g, B0 + (d + u) / 2, (RY[0] + RY[1]) / 2, '× g′(x)', { dx: 22, c: 'sec', a: o * (v.up > .5 ? 1 : 0), size: 19 }); H.t(g, B0 + (u + y) / 2, (RY[1] + RY[2]) / 2, '× f′(u)', { dx: 26, c: 'third', a: o * (v.lo > .5 ? 1 : 0), size: 19 });
        if (v.tail > .5) H.t(g, B0 + y, RY[2], '尾巴', { dx: 8, dy: -13, c: 'main', a: o, size: 16 }); grip(g, H, B0 + d, RY[0], 'h', 'ink', s, { a: o });
      }
      const y0 = .45; [[v.c1, x => .8 * x * x, x => .8 * abs(x), 'g = x^2', 'f(g(x)) = |x|', 1], [v.c2, x => 1.15 * abs(x), x => 1.15 * S(abs(x)), 'g = |x|', 'sin|x|', 0]].forEach(q => {
        const a = q[0]; if (a < .01) return; H.axis(g, { y: y0, a, marks: [[0, '0']] }); H.fn(g, x => y0 + q[1](x), { c: 'sec', w: 2.4, dash: true, a: a * .9 }); H.fn(g, x => y0 + q[2](x), { w: 3.4, a }); const k = q[5] ? .8 : 1.15; [[-1, 'sec'], [1, 'third']].forEach(t => H.seg(g, 0, y0, t[0] * .95, y0 + .95 * k, { c: 'bad', w: 4.4, a })); H.dot(g, 0, y0, { c: 'bad', r: 7, a });
        if (q[5]) { H.t(g, 1.9, y0 + q[2](1.9), q[4], { dx: 6, dy: 44, al: 'c', a }); H.t(g, -1.5, y0 + q[1](-1.5), q[3], { dx: 14, dy: -4, c: 'sec', a }); } else { H.t(g, 1.9, y0 + q[2](1.9), q[4], { dx: 0, dy: 20, al: 'c', a }); H.t(g, -1.75, y0 + q[1](-1.75), q[3], { dx: 12, dy: -8, c: 'sec', a }); }
        H.t(g, -.62, y0 + .3, '−1', { dx: -4, dy: 10, al: 'r', c: 'bad', a: a * 1 }); H.t(g, .62, y0 + .3, '斜率 1', { dx: 6, dy: 10, c: 'bad', a });
      });
    }
  };

  /* 幂函数：指数是几，在 (1,1) 的斜率就是几 */
  F['form-deriv-power'] = {
    view: { x: [-1.25, 2.55], y: [-1.15, 2.7] },
    base: { m: 2, neg: 0 },
    scenes: { mu: { from: { m: .3 }, p: { m: 1.5 }, ms: 2200, say: '拉 μ：曲线都过 (1,1)，在那儿的斜率就是 μ', knob: { p: 'm', min: -1.5, max: 4, step: .1, label: x => 'μ = ' + x.toFixed(1) } }, mul: { from: { m: .3 }, p: { m: 1.5 }, ms: 1700, say: '链式法则乘出一个 μ，(1,1) 处斜率正好是 μ' }, neg: { p: { m: 2 / 3, neg: 1 }, say: '$x^{2/3}$ 左边是右边的镜像，斜率跟着变号' } },
    at: { stmt: 'mu', 'step-0': 'mul', 'step-1': 'neg' },
    draw(g, v, H) {
      const m = v.m, f = x => x > .0005 ? Math.pow(x, m) : NaN, c = 1 / Math.hypot(1, m * .55); H.axis(g, { marks: [[1, '1']] }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.3, a: .8 }); H.seg(g, 1, 0, 1, 1, { c: 'ink2', dash: true }); H.fn(g, f, { from: .001, steep: true }); H.fn(g, x => f(-x), { to: -.001, c: 'sec', a: v.neg }); H.seg(g, 1 - c, 1 - m * c, 1 + c, 1 + m * c, { c: 'main', w: 4 }); H.dot(g, 1, 1, { c: 'main', r: 6.5 }); H.t(g, 1 + c * .7, 1 + m * c * .7, '斜率 μ', { dx: 13, dy: m > 0 ? 17 : -16, c: 'main' });
      if (v.neg > .01) { H.seg(g, -1 - .8, 1 + .8 * m, -1 + .8, 1 - .8 * m, { c: 'main', w: 4, a: v.neg }); H.dot(g, -1, 1, { c: 'main', r: 6, a: v.neg }); H.t(g, -1, 1, '斜率 −μ', { dx: 8, dy: 24, al: 'c', c: 'main', a: v.neg }); }
    }
  };

  /* 反三角函数的导数：同样升一格，越靠近 1 走的弧越长 */
  F['form-deriv-inv-trig'] = {
    view: { x: [-.45, 1.75], y: [-.12, 1.08], eq: true }, tall: 236,
    base: { x: .6, as: 1, ac: 0, at: 0 },
    grab: { p: 'x', at: v => [Math.sqrt(1 - v.x * v.x), v.x], range: [.02, .9], set: (x, y) => y },
    scenes: {
      sin: { from: { x: .1 }, p: { x: .72 }, ms: 2200, drag: true, say: '往上拖：同样升一格，黄弧越走越长', read: v => `$x=${v.x.toFixed(2)}$，弧长是高度的 $\\frac1{\\sqrt{1-x^2}}=${(1 / Math.sqrt(1 - v.x * v.x)).toFixed(2)}$ 倍` },
      up: { from: { x: .1 }, p: { x: .72 }, ms: 2200, say: '升同样的 Δx，越靠上，黄弧 Δy 越长' },
      cos: { p: { x: .72, as: 0, ac: 1 }, say: '横着量就是 arccos：x 往右，角往回缩，带负号' },
      tan: { from: { x: .2 }, p: { x: .62, as: 0, at: 1 }, ms: 1600, say: '竖线上同样升一格，越高张的角越小' }
    },
    at: { stmt: 'sin', 'step-0': 'up', 'step-1': 'cos', 'step-2': 'tan' },
    draw(g, v, H, s) {
      const x = v.x, D = .085, R = Math.asin, a = R(x), b = R(min(1, x + D)); H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.3, a: .8 }); H.seg(g, 0, 0, 0, 1.08, { c: 'muted', w: 1.2, a: .6 }); H.ring(g, 0, 0, 1, { from: 0, to: PI / 2, c: 'ink', w: 2.4, a: v.at > .5 ? .5 : 1 });
      if (v.as > .01) { const o = v.as; for (let i = 0; i < 12; i++) { const y = i / 12; H.seg(g, Math.sqrt(1 - y * y), y, 1.12, y, { c: 'ink2', w: 1, a: o * .3 }); } [x, x + D].forEach(y => H.seg(g, Math.sqrt(max(0, 1 - y * y)), y, 1.2, y, { c: 'sec', w: 1.6, dash: true, a: o })); H.seg(g, 1.2, x, 1.2, x + D, { c: 'sec', w: 6, a: o }); H.t(g, 1.2, x + D / 2, 'Δx', { dx: 10, c: 'sec', a: o }); H.seg(g, 0, 0, C(a), S(a), { w: 2, a: o }); H.seg(g, 0, 0, C(b), S(b), { w: 2, a: o * .6 }); H.ring(g, 0, 0, 1, { from: a, to: b, c: 'main', w: 7, a: o }); H.t(g, C((a + b) / 2), S((a + b) / 2), 'Δy', { dx: -12, dy: 10, al: 'r', c: 'main', a: o, size: 19 }); H.seg(g, 0, 0, C(a), 0, { c: 'third', w: 4.6, a: o }); H.seg(g, C(a), 0, C(a), x, { c: 'ink2', dash: true, a: o }); H.t(g, C(a) / 2, 0, '√(1−x^2)', { dy: H.pin ? -14 : -14, al: 'c', c: 'third', a: o }); grip(g, H, C(a), S(a), 'v', 'ink', s, { a: o }); }
      if (v.ac > .01) { const o = v.ac, p = Math.acos(x), q = Math.acos(x + D); [x, x + D].forEach(z => H.seg(g, z, 0, z, Math.sqrt(1 - z * z), { c: 'sec', w: 1.6, dash: true, a: o })); H.seg(g, x, 0, x + D, 0, { c: 'sec', w: 7, a: o }); H.t(g, x + D, 0, 'Δx', { dx: 8, dy: -13, c: 'sec', a: o }); H.seg(g, 0, 0, C(p), S(p), { w: 2, a: o }); H.seg(g, 0, 0, C(q), S(q), { w: 2, a: o * .6 }); H.ring(g, 0, 0, 1, { from: q, to: p, c: 'main', w: 7, a: o }); H.arrow(g, C(p) * 1.12, S(p) * 1.12, C(q) * 1.12, S(q) * 1.12, { c: 'main', w: 2.4, a: o }); H.t(g, C(q) * 1.14, S(q) * 1.14, 'Δy < 0', { dx: 8, c: 'main', a: o }); }
      if (v.at > .01) { const o = v.at, z = x * 1.2, w = D * 1.6, p = Math.atan(z), q = Math.atan(z + w); H.seg(g, 1, 0, 1, 1.08, { c: 'ink2', w: 1.8, a: o }); for (let i = 1; i < 8; i++) H.seg(g, 0, 0, 1, i * w, { c: 'ink2', w: 1, a: o * .35 }); H.seg(g, 1, z, 1, z + w, { c: 'sec', w: 7, a: o }); H.seg(g, 0, 0, 1, z, { w: 2, a: o }); H.seg(g, 0, 0, 1, z + w, { w: 2, a: o * .7 }); H.ring(g, 0, 0, 1, { from: p, to: q, c: 'main', w: 7, a: o }); H.t(g, 1, z + w / 2, 'Δx', { dx: 10, c: 'sec', a: o }); H.t(g, C((p + q) / 2), S((p + q) / 2), 'Δy', { dx: -14, dy: -12, al: 'r', c: 'main', a: o, size: 19 }); H.t(g, 1, 0, 'x = tan y', { dx: 10, dy: -14, c: 'ink2', a: o }); }
    }
  };

  /* 分段点求导：两段斜率一样，接不上也白搭 */
  F['meth-piecewise-deriv'] = {
    view: { x: [-.25, 4.35], y: [-.55, 3.4] },
    base: { c: .8, h: .5 },
    scenes: {
      gap: { from: { c: 1.1 }, p: { c: .7 }, ms: 1900, say: '两段斜率相同；拉滑杆把右段接上，才可导', knob: { p: 'c', min: 0, max: 1.1, step: .05, label: x => '错开 ' + x.toFixed(2) } },
      first: { p: { c: .7 }, say: '先看接没接上，没接上就到此为止' },
      side: { p: { c: 0 }, say: '接上了，再从 $f(x_0)$ 出发量左右两边的斜率' }
    },
    at: { stmt: 'gap', 'step-0': 'first', 'step-1': 'side' },
    draw(g, v, H) {
      const A = 2.05, y0 = 1.25, k = .62, l = d => y0 + k * d + .1 * d * d, r = d => y0 + v.c + k * d - .1 * d * d, ok = v.c < .02; H.axis(g, { marks: [[A, 'x_0']] }); H.seg(g, A, 0, A, y0, { c: 'ink2', dash: true, a: .7 }); H.fn(g, x => l(x - A), { to: A }); H.fn(g, x => r(x - A), { from: A }); H.line(g, A, y0, k, { c: 'sec', w: 2.6, len: ok ? 120 : 60, dash: true }); H.seg(g, A, y0 + v.c, A + .9, y0 + v.c + .9 * k, { c: 'sec', w: 2.6, dash: true });
      [.95, .5, .22].forEach((d, i) => { H.seg(g, A, y0, A + d, r(d), { c: 'main', w: i === 2 ? 4 : 2, a: .45 + .27 * i }); H.dot(g, A + d, r(d), { c: 'main', r: 5, a: .5 + .25 * i }); }); if (!ok) H.dot(g, A, y0 + v.c, { hollow: true, r: 6 }); H.dot(g, A, y0, { c: ok ? 'main' : 'ink', r: 6.5 });
      H.t(g, A, y0, 'f(x_0)', { dx: 12, dy: 16 }); H.t(g, .75, l(-1.3), 'g_1', { dy: -17, al: 'c', size: 19 }); H.t(g, 3.75, r(1.7), 'g_2', { dy: -17, al: 'c', size: 19 }); if (!ok && v.c > .3) H.t(g, A, y0 + v.c, '割线越收越竖', { dx: -12, dy: -14, al: 'r', c: 'main' });
    }
  };

  /* 绝对值因子：φ(a) 把两边斜率定成 ±φ(a) */
  F['prop-s22-abs-kink'] = {
    view: { x: [-.25, 4.35], y: [-.95, 2.5] },
    base: { p: .9, on: 1, one: 0 },
    scenes: {
      flat: { from: { p: 1.1 }, p: { p: .6 }, ms: 2000, say: '把 φ(a) 拉到 0，V 的两条边一起放平', knob: { p: 'p', min: 0, max: 1.1, step: .05, label: x => 'φ(a) = ' + x.toFixed(2) } },
      side: { p: { p: .9 }, say: '右边斜率收到 φ(a)，左边收到 −φ(a)' },
      one: { p: { on: 0, one: 1 }, say: 'φ 只在 0 那点改成 0，尖角一点没动' }
    },
    at: { stmt: 'flat', 'step-0': 'side' },
    conds: [{ scene: 'one', breaks: 'step-0', why: '$h\\ne0$ 时 $\\varphi(h)=1$，差商趋于 $\\pm1$。$\\varphi$ 在 $0$ 断开，这个极限和 $\\varphi(0)=0$ 对不上。' }],
    draw(g, v, H) {
      const A = 2.05, f = x => { const d = x - A; return abs(d) * (v.p + .2 * d + .1 * d * d); }; H.axis(g, { marks: [[A, v.one > .5 ? '0' : 'a']] });
      if (v.on > .01) { [[-1, 'sec', '左边斜率 −φ(a)'], [1, 'third', '右边斜率 φ(a)']].forEach(q => { H.seg(g, A, 0, A + q[0] * 1.5, 1.5 * v.p, { c: q[1], w: 3.8, a: v.on }); H.t(g, A + q[0] * 1.25, 0, q[2], { dy: 20, al: 'c', c: q[1], a: v.on, size: 16 }); }); H.fn(g, f, { a: v.on }); H.dot(g, A, 0, { c: 'main', r: 6.5, a: v.on }); }
      if (v.one > .01) { const q = v.one; H.seg(g, g.x0, 1.05, g.x1, 1.05, { c: 'sec', w: 2.6, dash: true, a: q }); H.dot(g, A, 1.05, { hollow: true, c: 'sec', r: 5.5, a: q }); H.fn(g, x => 1.05 * abs(x - A), { a: q }); [-1, 1].forEach(t => H.seg(g, A, 0, A + t * .85, .85 * 1.05, { c: 'bad', w: 4.6, a: q })); H.dot(g, A, 0, { c: 'bad', r: 7, a: q }); H.t(g, .1, 1.05, 'φ = 1', { dy: 16, c: 'sec', a: q }); H.t(g, A, 0, 'φ(0) = 0', { dx: 34, dy: 18, c: 'bad', a: q }); H.t(g, 3.6, 1.05 * 1.55, '|x|φ(x)', { dx: -12, dy: -12, al: 'r', a: q }); }
    }
  };

  /* 奇偶性：镜子里的上坡是下坡；转半圈，坡度不变 */
  F['prop-s22-parity-deriv'] = {
    view: { x: [-2.6, 2.6], y: [-1.25, 1.9] },
    base: { x: 1.3, even: 1, odd: 0, per: 0 },
    grab: { p: 'x', at: v => [v.x, v.even > .5 ? .55 * v.x * v.x - .06 * Math.pow(v.x, 4) + .12 : 0], range: [0, 2.2] },
    scenes: {
      even: { from: { x: .1 }, p: { x: 1.2 }, ms: 2000, drag: true, say: '拖右边的点：左边那条切线总是反着斜', read: v => { const k = 1.1 * v.x - .24 * Math.pow(v.x, 3); return v.x < .02 ? '到了中间，$k=-k$，只能是 $0$' : `右边斜率 $${k.toFixed(2)}$，左边 $${(-k).toFixed(2)}$`; } },
      mir: { from: { x: .4 }, p: { x: 1.3 }, ms: 1500, say: '偶函数照镜子：左边那条切线正好反着斜' },
      odd: { p: { even: 0, odd: 1, x: 1.1 }, say: '奇函数转半圈，两条切线互相平行' },
      per: { p: { even: 0, per: 1, x: -1.5 }, say: '挪过去一个 T，切线原样照搬' }
    },
    at: { stmt: 'even', 'step-1': 'mir', 'step-2': 'odd', 'step-3': 'per' },
    draw(g, v, H, s) {
      const T = 2.5, D = [[v.even, x => .55 * x * x - .06 * Math.pow(x, 4) + .12, x => 1.1 * x - .24 * x * x * x, -v.x, '−x_0'], [v.odd, x => .85 * S(1.1 * x) + .12 * x, x => .935 * C(1.1 * x) + .12, -v.x, '−x_0'], [v.per, x => .45 + .75 * S(2 * PI * x / T), x => .75 * 2 * PI / T * C(2 * PI * x / T), v.x + T, 'x_0+T']];
      D.forEach((q, i) => { const a = q[0]; if (a < .01) return; const x = v.x, z = q[3]; H.t(g, z, 0, q[4], { dy: i === 1 && v.x > 0 ? -15 : 17, al: 'c', c: 'sec', a }); H.axis(g, { marks: [[x, 'x_0', 'main']].concat(i < 2 && abs(x) > .5 ? [[0, '0']] : []), a }); if (i < 2) H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.3, dash: i === 0, a: a * .9 }); H.fn(g, q[1], { a }); [[x, 'main'], [z, 'sec']].forEach(p => { H.seg(g, p[0], 0, p[0], q[1](p[0]), { c: p[1], dash: true, a }); H.line(g, p[0], q[1](p[0]), q[2](p[0]), { c: p[1], w: 4, len: 56, a }); H.dot(g, p[0], q[1](p[0]), { c: p[1], r: 6, a }); }); if (i === 0) grip(g, H, x, q[1](x), 'h', 'main', s, { a }); });
    }
  };

  /* ln|x|：左半边往下掉，斜率 1/x 正好是负的 */
  F['prop-s22-ln-abs'] = {
    view: { x: [-3.3, 3.3], y: [-1.6, 1.75] },
    base: { x: 1.4 },
    grab: { p: 'x', at: v => [v.x, L(abs(v.x))], range: [-3.1, 3.1], set: x => abs(x) < .24 ? (x < 0 ? -.24 : .24) : x },
    scenes: { both: { from: { x: 2.8 }, p: { x: 1.4 }, ms: 1700, drag: true, say: '拖到左边去：线往下掉，1/x 也变负', read: v => `$x=${v.x.toFixed(2)}$，斜率 $\\frac1x=${(1 / v.x).toFixed(2)}$` },
      left: { from: { x: -2.8 }, p: { x: -1.4 }, ms: 1700, say: '左边是 $\\ln(-x)$，斜率还是 1/x，这里是负的' } },
    at: { stmt: 'both', 'step-0': 'left' },
    draw(g, v, H, s) {
      const x = v.x, y = L(abs(x)), z = -x; H.axis(g, { marks: [[x, 'x', 'main'], [z, '−x', 'sec']] }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.3, dash: true }); [1, -1].forEach(t => H.fn(g, u => u * t > .04 ? L(abs(u)) : NaN, { steep: true })); H.line(g, z, y, 1 / z, { c: 'sec', w: 2.6, len: 56 }); H.dot(g, z, y, { c: 'sec', r: 5 }); H.line(g, x, y, 1 / x, { c: 'main', w: 4.4, len: 62 }); H.t(g, 3.0, L(3), 'ln|x|', { dy: -17, al: 'c' }); grip(g, H, x, y, 'h', 'main', s);
    }
  };
})();

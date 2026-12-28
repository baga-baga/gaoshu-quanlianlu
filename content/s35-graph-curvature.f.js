/* 主图：3.5 渐近线、弧微分、曲率、方程的近似解。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, CO = Math.cos, PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), num = (x, d) => (x < 0 && Math.abs(x) > .0004 ? '−' : '') + Math.abs(x).toFixed(d == null ? 2 : d);
  const D = f => x => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4, D2 = f => x => (f(x + 1e-3) - 2 * f(x) + f(x - 1e-3)) / 1e-6, root = (f, a, b) => { let u = f(a); for (let i = 0; i < 60; i++) { const m = (a + b) / 2, w = f(m); if (u * w > 0) { a = m; u = w; } else b = m; } return (a + b) / 2; };
  const len = (f, a, b) => { let s = 0, n = 200, p = f(a); for (let i = 1; i <= n; i++) { const q = f(a + (b - a) * i / n); s += Math.hypot((b - a) / n, q - p); p = q; } return s; }, walk = (f, x, s) => { let q = x, r = 0, p = f(x); while (r < s) { const n = q + .004, y = f(n); r += Math.hypot(.004, y - p); p = y; q = n; } return q; };
  const EQ = { x: [-.1, 4.5], y: [-.45, 2.05], eq: true };

  /* 弧微分：切线上的小直角三角形，斜边就是 ds */
  const af = x => .22 + .17 * x * x, AM = 1.25;
  F['form-arc-diff'] = {
    view: EQ, base: { d: 1.7, main: 1, legs: 1, hyp: 1, arc: 1, sq: 0, ch: 0, acc: 0, k: 0, rd: 1, one: 0 },
    grab: { p: 'd', at: v => [AM + v.d, af(AM + v.d)], range: [.25, 1.95], set: x => x - AM, wide: true },
    scenes: {
      tri: { from: { d: .5 }, p: { d: 1.7 }, ms: 1500, drag: true, say: '往左拖，弧和斜边越来越像同一条', read: v => { const k = D(af)(AM), h = v.d * Math.hypot(1, k); return '弧长是斜边的 ' + num(len(af, AM, AM + v.d) / h, 3) + ' 倍'; } },
      s0: { from: { acc: 0 }, p: { acc: 1, legs: 0, hyp: 0, rd: 0, d: 1.2 }, ms: 900, say: '$s$ 从 $M_0$ 量起，多走的就是绿的这一小段' },
      s1: { p: { sq: 1, legs: 0, hyp: 0, rd: 0, d: 1.5 }, say: '最缓的坡给下界，最陡的坡给上界' },
      s2: { from: { d: 1.5 }, p: { sq: 1, legs: 0, hyp: 0, rd: 0, d: .7 }, ms: 1800, say: '缩短这一段，上下界挤到一起' },
      s3: { p: { d: 1.5, rd: 0 }, ms: 900, say: '夹出来的就是勾股：$\\d s^2=\\d x^2+\\d y^2$' },
      s4: { p: { d: 1.5, rd: 0, one: 1, arc: .4 }, say: '竖边是横边的 $y\'$ 倍，提出 $\\d x$ 就行' },
      s5: { p: { d: 1.7, ch: 1, legs: 0, hyp: 0, rd: 0 }, say: '弦和弧的长度之比，也趋于 1' },
      wig: { p: { main: 0, k: 1 }, say: '一路抖着走到 0，路程总比直线长两成' },
      fold: { p: { main: 0, k: 2 }, say: '在横轴上来回折返，走了很多，几乎没挪窝' }
    },
    at: { stmt: 'tri', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4', 'step-5': 's5' },
    conds: [
      { scene: 'wig', breaks: 'step-2', why: '上下界要挤到一起，靠 $y\'$ 在 $0$ 处连续。这里 $y\'$ 在 $\\pm1$ 之间甩，上界和下界一直差着一截。' },
      { scene: 'fold', breaks: 'step-5', why: '最后要除以 $\\sqrt{\\varphi\'^2(0)+\\psi\'^2(0)}$。两个导数在 $0$ 处都是 $0$，不能当分母。' }
    ],
    draw(g, v, H) {
      const kd = Math.round(v.k);
      if (v.main > .5) {
        const x = AM, y = af(x), k = D(af)(x), d = v.d, X = x + d, T = y + k * d, yy = af(X); H.axis(g, { marks: [] }); H.fn(g, af, { from: .1, to: 3.32, w: 3 });
        H.fn(g, af, { from: x, to: X, c: 'third', w: 5.5, a: v.arc });
        if (v.sq > .01) { const a = D(af)(x), b = D(af)(X); H.seg(g, x, y, X, y + a * d, { c: 'sec', w: 3, a: v.sq }); H.seg(g, x, y, X, y + b * d, { c: 'sec', w: 3, a: v.sq }); H.seg(g, X, y + a * d, X, y + b * d, { c: 'main', w: 3, a: v.sq }); H.t(g, X, y + b * d, '上界', { c: 'sec', dx: 10, dy: 2, a: v.sq * (y + b * d < 2 ? 1 : 0) }); H.t(g, X, y + a * d, '下界', { c: 'sec', dx: 10, dy: 8, a: v.sq }); H.seg(g, x, y, X, y, { dash: true, a: v.sq }); H.t(g, x + d / 2, y, 'h', { al: 'c', dy: 14, c: 'ink2', a: v.sq }); }
        H.seg(g, x, y, X, y, { c: 'ink2', w: 2.6, a: v.legs }); H.seg(g, X, y, X, T, { c: 'sec', w: 3.4, a: v.legs }); H.seg(g, X - .12, y, X - .12, y + .12, { c: 'ink2', a: v.legs }); H.seg(g, X - .12, y + .12, X, y + .12, { c: 'ink2', a: v.legs }); H.seg(g, x, y, X, T, { c: 'main', w: 4, a: v.hyp });
        if (v.legs > .5) { H.t(g, x + d / 2, y, 'dx', { al: 'c', dy: 14, c: 'ink2', a: d > .45 ? 1 : 0 }); H.t(g, X, (y + T) / 2, v.one > .5 ? 'y′ dx' : 'dy', { c: 'sec', dx: 9, a: d > .7 ? 1 : 0 }); H.t(g, x + d * .62, y + k * d * .62, 'ds', { c: 'main', al: 'c', dx: 8, dy: 14, size: 19, a: d > .8 ? 1 : 0 }); H.t(g, .05, 1.85, 'ds = √(1+y′^2) dx', { c: 'main', a: v.one }); H.t(g, x + d * .72, af(x + d * .72), 'Δs', { c: 'third', al: 'r', dx: -8, dy: -13, a: v.arc * (d > .8 ? 1 : 0) }); }
        if (v.acc > .01) { H.fn(g, af, { from: .3, to: x, c: 'main', w: 5, a: v.acc }); H.dot(g, .3, af(.3), { c: 'main', r: 6, a: v.acc }); H.t(g, .3, af(.3), 'M_0', { c: 'main', al: 'c', dy: -19, a: v.acc }); H.t(g, .85, af(.85), 's(t)', { c: 'main', al: 'c', dy: -20, a: v.acc }); H.t(g, x + d * .6, af(x + d * .6), 's(t+h) − s(t)', { c: 'third', al: 'r', dx: -10, dy: -16, a: v.acc }); }
        if (v.ch > .01) { H.seg(g, x, y, X, yy, { c: 'main', w: 3.4, a: v.ch }); H.t(g, x + d * .55, y + (yy - y) * .55, '弦', { c: 'main', al: 'r', dx: -6, dy: -14, a: v.ch }); H.t(g, X - .35, af(X - .35), '弧', { c: 'third', dx: 10, dy: 12, a: v.ch }); H.t(g, .15, 1.85, '弦 ÷ 弧 = ' + num(Math.hypot(d, yy - y) / len(af, x, X), 3), { c: 'main', a: v.ch }); }
        H.dot(g, x, y, { r: 6 }); H.t(g, x, y, 'M', { al: 'c', dx: -4, dy: v.acc > .5 ? 17 : -17 }); H.dot(g, X, yy, { r: H.pin ? 5.5 : 8.5 }); H.t(g, .15, 1.85, 'Δs/ds = ' + num(len(af, x, X) / (d * Math.hypot(1, k)), 3), { c: 'third', a: v.rd });
      }
      if (kd === 1) { const O = 1.05, Z = 13, f = x => { const u = x / Z; return u ? Z * u * u * S(1 / u) : 0; }; H.seg(g, g.x0, O, g.x1, O, { w: 1.2 }); H.par(g, t => [.25 + 4.1 * t * t, O + f(4.1 * t * t)], { from: .05, to: 1, n: 1500, w: 2.8, c: 'bad' }); H.seg(g, .25, O, 4.35, O, { c: 'main', w: 3.6 }); H.dot(g, .25, O, { r: 6 }); H.dot(g, 4.35, O + f(4.1), { r: 5 }); H.t(g, .25, O, '0', { al: 'c', dy: 17 }); H.t(g, 2.3, 1.85, '弧长 ÷ h 趋于 1.216', { c: 'bad', al: 'c' }); H.t(g, 2.3, .05, '公式说应当是 1', { c: 'main', al: 'c' }); }
      if (kd === 2) { const h = .32, B = .28, X = q => 2.2 + q * 62, Y = t => B + t / h * 1.42, f = t => t * t * t * S(1 / t); H.seg(g, .15, B, 4.35, B, { w: 1.3 }); H.seg(g, .55, B, .55, 1.95, { w: 1.3 }); H.t(g, .55, 1.95, 't', { al: 'r', dx: -7, c: 'ink2' }); H.t(g, 4.35, B, 'x', { al: 'r', dy: -13, c: 'ink2' }); H.par(g, q => { const t = h * (.02 + .98 * q); return [X(f(t)), Y(t)]; }, { n: 2000, c: 'bad', w: 2.6 }); let a = 0, b = 0; for (let t = .01; t <= h; t += .0005) { const q = f(t); a = Math.min(a, q); b = Math.max(b, q); } H.seg(g, X(a), B, X(b), B, { c: 'bad', w: 6 }); H.dot(g, X(0), B, { r: 5.5 }); H.dot(g, X(f(h)), B, { c: 'main', r: 5.5 }); H.t(g, 2.2, B, '实际只在横轴这一小段上来回', { c: 'bad', al: 'c', dy: 19, size: 15 }); H.t(g, .7, 1.75, '把 t 竖着摊开看', { c: 'ink2', size: 15 }); }
    }
  };

  /* 曲率：同样走一段路，方向转得多的地方弯得狠 */
  const kf = x => .35 + 1.25 / (1 + 1.9 * (x - 1.75) ** 2) + .05 * x, DS = .55, ang = x => Math.atan(D(kf)(x)), KK = f => x => D2(f)(x) / Math.pow(1 + D(f)(x) ** 2, 1.5);
  F['def-curvature'] = {
    view: EQ, base: { x: 1.5, s: DS },
    grab: { p: 'x', at: v => [v.x, kf(v.x)], range: [.15, 3.7], wide: true },
    scenes: { go: { from: { x: 3.4 }, p: { x: 1.47 }, ms: 2400, drag: true, knob: { p: 's', min: .1, max: .9, step: .05, label: x => '弧长 Δs = ' + x.toFixed(2) }, say: '拖着小段走，看它在哪儿转得最多', read: v => { const b = walk(kf, v.x, v.s), a = Math.abs(ang(b) - ang(v.x)); return '走 ' + num(v.s) + ' 转 ' + Math.round(a * 180 / PI) + '°，平均曲率 ' + num(a / v.s); } } },
    at: { stmt: 'go' },
    draw(g, v, H) {
      const a = v.x, b = walk(kf, a, v.s), A = ang(a), B = ang(b), O = [3.55, 1.45], R = .62; H.axis(g, { marks: [] }); H.fn(g, kf, { from: .02, to: 4.45, w: 3 }); H.fn(g, kf, { from: a, to: b, c: 'third', w: 6 });
      H.line(g, a, kf(a), Math.tan(A), { c: 'sec', w: 3, len: 58 }); H.line(g, b, kf(b), Math.tan(B), { c: 'sec', w: 3, len: 58 }); H.dot(g, a, kf(a), { r: H.pin ? 6 : 8.5 }); H.dot(g, b, kf(b), { r: 5.5 }); H.t(g, a, kf(a), 'M', { al: 'r', dx: -10, dy: -10 }); H.t(g, b, kf(b), 'M′', { dx: 9, dy: -10 });
      const m = (a + b) / 2; H.t(g, m, kf(m), 'Δs', { c: 'third', al: 'c', dy: 20 });
      if (b < 2.95) { H.ring(g, O[0], O[1], R, { from: Math.min(A, B), to: Math.max(A, B), c: 'main', fill: .4 }); H.seg(g, O[0], O[1], O[0] + R * CO(A), O[1] + R * S(A), { c: 'sec', w: 3 }); H.seg(g, O[0], O[1], O[0] + R * CO(B), O[1] + R * S(B), { c: 'sec', w: 3 }); H.dot(g, O[0], O[1], { r: 4 }); H.t(g, O[0], O[1], 'Δα = ' + Math.round(Math.abs(B - A) * 180 / PI) + '°', { c: 'main', al: 'r', dx: -13, dy: 0, size: 17 }); }
      else H.t(g, 3.3, 1.55, 'Δα = ' + Math.round(Math.abs(B - A) * 180 / PI) + '°', { c: 'main', al: 'c', size: 17 });
    }
  };

  /* 圆和直线的曲率 */
  F['prop-s35-circle-line'] = {
    view: { x: [-2.3, 2.3], y: [-.3, 2.2], eq: true }, base: { R: 1, line: 0, ray: 1 },
    scenes: {
      r: { from: { R: .4 }, p: { R: 1 }, ms: 1300, knob: { p: 'R', min: .4, max: 6, step: .1, label: x => '半径 R = ' + x.toFixed(1) }, say: '同样长的一段弧，圆越大转得越少', read: v => '走 0.6 转 ' + Math.round(.6 / v.R * 180 / PI) + '°，$K=1/R=' + num(1 / v.R) + '$' },
      s0: { p: { R: 400, ray: 0, line: 1 }, ms: 1, say: '直线走多远都不转，曲率是 0' }, s1: { p: { R: 1 }, say: '圆上转的角等于弧长除以 $R$，处处一样' }
    },
    at: { stmt: 'r', 'step-0': 's0', 'step-1': 's1' },
    draw(g, v, H) { const R = v.R, cy = R, th = .6 / R, P = a => [R * S(a), cy - R * CO(a)]; H.par(g, t => P((t - .5) * Math.min(2 * PI, 8 / R)), { n: 300, w: 3 }); H.par(g, t => P(t * th), { c: 'third', w: 6 }); [0, th].forEach(a => { const p = P(a); H.line(g, p[0], p[1], Math.tan(a), { c: 'sec', w: 3, len: 52 }); }); if (v.ray > .01 && R < 2.4) { const p = P(0), q = P(th); H.seg(g, 0, cy, p[0], p[1], { dash: true, a: v.ray }); H.seg(g, 0, cy, q[0], q[1], { dash: true, a: v.ray }); H.ring(g, 0, cy, Math.min(.3, R * .5), { from: -PI / 2, to: -PI / 2 + th, c: 'main', fill: .5, a: v.ray }); H.dot(g, 0, cy, { r: 4.5, a: v.ray }); H.t(g, 0, cy, 'R', { al: 'r', dx: -7, dy: 14, a: v.ray }); } H.dot(g, ...P(0), { r: 6 }); H.dot(g, ...P(th), { r: 6 }); H.t(g, .3, 0, 'Δs', { c: 'third', al: 'c', dy: 16 }); H.t(g, 1.15, 1.9, v.line > .5 ? 'Δα = 0' : 'Δα = ' + Math.round(th * 180 / PI) + '°', { c: 'main', size: 18 }); }
  };

  /* 曲率公式：抛物线的 y″ 处处一样，坡越陡曲率却越小 */
  const cf = x => .22 + .55 * (x - 1.75) ** 2, cK = x => 1.1 / Math.pow(1 + (1.1 * (x - 1.75)) ** 2, 1.5);
  F['form-curvature'] = {
    view: EQ, base: { x: 1.75, comb: 1, rd: 1, tri: 0, flip: 0 }, grab: { p: 'x', at: v => [v.x, cf(v.x)], range: [.1, 3.42], wide: true },
    scenes: {
      comb: { from: { x: .3 }, p: { x: 2.35 }, ms: 2200, drag: true, say: '$y\'\'$ 一直是 1.1，坡一陡，绿梳齿就短', read: v => { const p = 1.1 * (v.x - 1.75); return '$y\'=' + num(p) + '$，$K=\\frac{1.10}{(1+' + num(p * p) + ')^{3/2}}=' + num(cK(v.x)) + '$'; } },
      s0: { p: { x: 2.3, comb: 0, rd: 0, tri: 1 }, ms: 900, say: '转角 $\\d\\alpha$ 除以弧长 $\\d s$，都换成 $\\d x$' },
      s2: { from: { flip: 0 }, p: { x: 2.35, comb: 0, rd: 0, flip: 1 }, ms: 1500, say: '沿 $y=x$ 照镜子，弯的程度一点没变' }
    },
    at: { stmt: 'comb', 'step-0': 's0', 'step-2': 's2' },
    draw(g, v, H) {
      const f = cf, N = x => { const k = D(f)(x), n = Math.hypot(1, k); return [k / n, -1 / n]; }, L = x => cK(x) * .42;
      if (v.flip > .01) { const Q = 1.5, G = t => [t, .2 + .5 * (t - 1.05) ** 2], M = t => { const p = G(t); return [p[0] + (p[1] - p[0]) * v.flip, p[1] + (p[0] - p[1]) * v.flip]; }, sh = 1.2; H.seg(g, sh - .3, -.3, sh + 2, 2, { dash: true }); H.t(g, sh + 1.95, 1.95, 'y = x', { dx: 6, dy: 4, c: 'ink2', size: 15 }); H.par(g, t => { const p = G(t); return [sh + p[0], p[1]]; }, { from: -.6, to: 2.8, w: 3 }); H.par(g, t => { const p = M(t); return [sh + p[0], p[1]]; }, { from: -.4, to: 1.95, c: 'main', w: 3.4 }); const p = G(1.05), q = M(1.05); H.dot(g, sh + p[0], p[1], { r: 6 }); H.dot(g, sh + q[0], q[1], { c: 'main', r: 6 }); H.t(g, sh + 2.5, G(2.5)[1], 'L', { dx: 12 }); H.t(g, sh + M(1.8)[0], M(1.8)[1], 'L*', { c: 'main', dx: 2, dy: -18 }); return; }
      H.axis(g, { marks: [] });
      if (v.comb > .01) { for (let x = .1; x < 3.5; x += .1) { const n = N(x), l = L(x); H.seg(g, x, f(x), x + n[0] * l, f(x) + n[1] * l, { c: 'third', w: 2, a: v.comb * .8 }); } H.par(g, t => { const x = .1 + 3.35 * t, n = N(x), l = L(x); return [x + n[0] * l, f(x) + n[1] * l]; }, { c: 'third', w: 2, a: v.comb }); }
      H.fn(g, f, { from: -.02, to: 3.55, w: 3.4 }); const x = v.x, y = f(x), n = N(x), l = L(x);
      if (v.comb > .01) { H.seg(g, x, y, x + n[0] * l, y + n[1] * l, { c: 'main', w: 6, a: v.comb }); H.dot(g, x, y, { c: 'main', r: H.pin ? 6 : 8.5 }); }
      if (v.rd > .01) { H.t(g, 3.45, 1.0, 'y″ = 1.10', { c: 'ink2', a: v.rd }); H.t(g, 3.45, .62, 'y′ = ' + num(1.1 * (x - 1.75)), { c: 'ink2', a: v.rd }); H.t(g, 3.45, .2, 'K = ' + num(cK(x)), { c: 'main', size: 19, a: v.rd }); }
      if (v.tri > .01) { const X = x + .62, k = D(f)(x), k2 = D(f)(X), a = v.tri; H.fn(g, f, { from: x, to: X, c: 'third', w: 6, a }); H.line(g, x, y, k, { c: 'sec', len: 62, w: 3, a }); H.line(g, X, f(X), k2, { c: 'sec', len: 62, w: 3, a }); H.seg(g, x, y, X, y, { c: 'ink2', w: 2.4, a }); H.t(g, (x + X) / 2, y, 'dx', { al: 'c', dy: 14, c: 'ink2', a }); H.t(g, x + .25, f(x + .25), 'ds', { c: 'third', al: 'r', dx: -8, dy: -12, a }); const c = [f(X) - y + k * x - k2 * X, 0], ix = (y - f(X) + k2 * X - k * x) / (k2 - k), iy = y + k * (ix - x); H.ring(g, ix, iy, .5, { from: Math.atan(k), to: Math.atan(k2), c: 'main', fill: .5, a }); H.t(g, ix + .62, iy + .55, 'dα', { c: 'main', dx: 4, dy: 6, size: 19, a }); H.dot(g, x, y, { r: 6, a }); H.dot(g, X, f(X), { r: 6, a }); H.t(g, .1, 1.7, '', {}); }
    }
  };

  /* 曲率圆：沿着曲线滚，弯得狠的地方圆就小 */
  const wf = x => .82 + .5 * S(1.75 * x - .55) + .02 * x, wK = KK(wf), wC = x => { const p = D(wf)(x), q = D2(wf)(x); return [x - p * (1 + p * p) / q, wf(x) + (1 + p * p) / q, Math.pow(1 + p * p, 1.5) / Math.abs(q)]; };
  F['def-curvature-circle'] = {
    view: EQ, base: { x: 1.2 }, grab: { p: 'x', at: v => [v.x, wf(v.x)], range: [.1, 4.3], wide: true },
    scenes: { roll: { from: { x: 2.5 }, p: { x: 3.05 }, ms: 2200, drag: true, say: '拖 $M$ 沿曲线走，看圆变大变小、翻到另一侧', read: v => { const c = wC(v.x); return c[2] > 6 ? '快成直线了，曲率半径大得画不下' : '曲率半径 $\\rho=' + num(c[2]) + '$，$K=' + num(1 / c[2]) + '$'; } } },
    at: { stmt: 'roll' },
    draw(g, v, H) {
      const c = wC(v.x), x = v.x, y = wf(x), big = c[2] > 6; H.fn(g, wf, { from: -.05, to: 4.48, w: 3.4 });
      if (!big) { H.ring(g, c[0], c[1], c[2], { c: 'main', fill: .13 }); H.ring(g, c[0], c[1], c[2], { c: 'main', w: 3 }); H.seg(g, c[0], c[1], x, y, { c: 'third', w: 2.6 }); H.dot(g, c[0], c[1], { c: 'third', r: 5.5 }); H.t(g, c[0], c[1], 'D', { c: 'third', al: 'r', dx: -9, dy: c[1] > y ? -8 : 8 }); H.t(g, (c[0] + x) / 2, (c[1] + y) / 2, c[2] < .95 ? 'ρ' : 'ρ = 1/K', { c: 'third', dx: 10, size: 16 }); } else H.line(g, x, y, D(wf)(x), { c: 'main', len: 400, w: 3 });
      H.dot(g, x, y, { r: H.pin ? 6.5 : 8.5 }); H.t(g, x, y, 'M', { al: 'c', dy: c[1] > y ? 19 : -19, dx: 4 });
    }
  };

  /* 二阶密切：相切的圆有很多，贴得最紧的只有一个 */
  const of = x => .3 + .5 * (x - 1.9) ** 2 + .1 * (x - 1.9) ** 3 + .12 * (x - 1.9), OX = 1.9, op = .12, oq = 1, oR = Math.pow(1 + op * op, 1.5);
  F['prop-s35-osculating'] = {
    view: { x: [0, 4.2], y: [-.12, 2.16], eq: true }, base: { r: 1.6, k: 0, gap: 1 },
    scenes: {
      fit: { from: { r: .46 }, p: { r: 1.62 }, ms: 1600, knob: { p: 'r', min: .42, max: 2.42, step: .04, label: x => '半径 ' + x.toFixed(2) }, say: '调半径，看哪个圆贴得最紧', read: v => (Math.abs(v.r - oR) < .03 ? '就是它：半径 1.02，正好等于 $1/K$' : v.r < oR ? '圆太小，比曲线弯得急' : '圆太大，比曲线弯得缓') },
      s1: { from: { r: 1.8 }, p: { r: oR }, ms: 1300, say: '曲率圆：高度、斜率、二阶导全对上' }, s2: { from: { r: .6 }, p: { r: 1.5 }, ms: 1500, say: '半径换成别的，二阶导就对不上' }, s3: { p: { r: oR }, say: '缝隙是比 $(x-x_0)^2$ 更高阶的无穷小' },
      four: { from: { r: .6 }, p: { k: 1, r: 1.6 }, ms: 1600, knob: { p: 'r', min: .4, max: 4, step: .1, label: x => '半径 ' + x.toFixed(1) }, say: '$x^4$ 在原点太平了，多大的圆都贴不上', read: v => '还差着 $\\frac{x^2}{' + num(2 * v.r, 1) + '}$ 这么大的缝' }
    },
    at: { stmt: 'fit', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'four', breaks: 'step-0', why: '圆心和半径的式子里都要除以 $q=f\'\'(x_0)$。$x^4$ 在 $0$ 处 $q=0$，曲率圆根本画不出来。' }],
    draw(g, v, H) {
      const kd = v.k > .5, x0 = kd ? 2.1 : OX, f = kd ? x => .25 + .75 * (x - 2.1) ** 4 : of, y0 = f(x0), p = kd ? 0 : op, r = v.r, n = Math.hypot(1, p), cx = x0 - p / n * r, cy = y0 + r / n, hit = !kd && Math.abs(r - oR) < .03, c = kd ? 'bad' : hit ? 'main' : 'sec', gg = x => cy - Math.sqrt(Math.max(0, r * r - (x - cx) ** 2));
      const w = Math.min(r * .8, .95); H.area(g, f, x0 - w, x0 + w, { h: gg, c: hit ? 'main' : kd ? 'bad' : 'third', fill: .4 }); H.fn(g, f, { from: .1, to: 4.1, w: 3.4 }); H.ring(g, cx, cy, r, { c, w: hit ? 4 : 3 }); if (cy < 1.95) { H.dot(g, cx, cy, { c, r: 4.5 }); H.seg(g, cx, cy, x0, y0, { c, dash: true }); }
      H.dot(g, x0, y0, { c: hit ? 'main' : kd ? 'bad' : 'ink', r: 7 }); H.t(g, x0, y0, kd ? '0' : 'M', { al: 'c', dy: 18 }); H.t(g, 4.15, .08, kd ? 'f = x^4' : '曲率圆半径 ' + num(oR), { al: 'r', size: 16, c: 'ink2' });
    }
  };

  /* 弧长：折线加密，长度只增不减，顶着弧长这个上确界 */
  const lf = x => 1.05 + .72 * S(1.55 * x + .2) - .1 * x, LL = len(lf, .2, 4.25);
  F['lem-s35-arc-squeeze'] = {
    view: EQ, base: { n: 2, k: 0, tri: 0 },
    scenes: {
      poly: { from: { n: 0 }, p: { n: 2 }, ms: 1200, knob: { p: 'n', min: 0, max: 5, step: 1, label: x => '折成 ' + Math.pow(2, x) + ' 段' }, say: '多插分点，折线变长，永远超不过弧', read: v => { const n = Math.pow(2, Math.round(v.n)); let s = 0; for (let i = 0; i < n; i++) { const a = .2 + 4.05 * i / n, b = .2 + 4.05 * (i + 1) / n; s += Math.hypot(b - a, lf(b) - lf(a)); } return '折线长 ' + num(s, 3) + '，弧长 ' + num(LL, 3); } },
      s0: { p: { n: 0, tri: 1 }, say: '两边之和不小于第三边，插一个点不会变短' }, s3: { p: { n: 0 }, say: '最粗的折线就是弦，它不比弧长' },
      inf: { p: { k: 1 }, say: '越靠近 0 抖得越密，折线长度没有上界' }
    },
    at: { stmt: 'poly', 'step-0': 's0', 'step-3': 's3' },
    conds: [{ scene: 'inf', breaks: 'step-1', why: '这一步要 $|\\psi\'|$ 在闭区间上连续，才有有限的上界 $B$。这里 $y\'$ 在 $0$ 旁边无界，$B$ 找不到。' }],
    draw(g, v, H) {
      if (v.k > .5) { const O = .8, f = t => t * t * S(1 / (t * t)); H.seg(g, g.x0, O, g.x1, O, { w: 1.2 }); H.seg(g, .25, -.3, .25, 1.95, { w: 1.2 }); H.par(g, q => { const t = .035 + .965 * Math.pow(q, 1.6); return [.25 + 4 * t, O + 1.15 * f(t)]; }, { n: 5000, c: 'bad', w: 2 }); H.dot(g, .25, O, { c: 'bad', r: 5.5 }); H.t(g, .25, O, '0', { al: 'r', dx: -5, dy: 14 }); H.t(g, .5, 1.8, 'y = t^2 sin(1/t^2)', { size: 16 }); H.t(g, 2.6, .25, '弧长 = +∞', { c: 'bad', al: 'c', size: 18 }); return; }
      const n = Math.pow(2, Math.round(v.n)), P = i => { const x = .2 + 4.05 * i / n; return [x, lf(x)]; }; H.fn(g, lf, { from: .2, to: 4.25, w: 3 }); for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1); H.seg(g, a[0], a[1], b[0], b[1], { c: 'main', w: 3.4, a: v.tri > .5 ? .55 : 1 }); } if (v.tri > .01) { const m = [1.1, lf(1.1)], a = P(0), b = P(1); [a, b].forEach(q => H.seg(g, m[0], m[1], q[0], q[1], { c: 'third', w: 3.6, a: v.tri })); H.dot(g, m[0], m[1], { c: 'third', r: 7, a: v.tri }); H.t(g, m[0], m[1], '新插的点', { c: 'third', al: 'c', dy: -20, a: v.tri }); } for (let i = 0; i <= n; i++) H.dot(g, ...P(i), { c: 'main', r: n > 8 ? 4 : 5.5 });
    }
  };

  /* 渐近线：一条曲线把三种全占了。x→−∞ 贴横轴，x→0 贴竖线，x→+∞ 贴斜线 */
  const as = x => (x + Math.sqrt(x * x + 1.2)) / 2 + .7 / x;
  F['def-asymptote'] = {
    view: { x: [-4.2, 4.2], y: [-2.1, 3.9] }, base: { x: 2.6 },
    grab: { p: 'x', at: v => [v.x, as(v.x)], range: [-3.95, 3.35], set: (x, y, v) => { if (Math.abs(x) < .8 && Math.abs(y) > .9) { const s = y > 0 ? 1 : -1; let b = s * .6, m = 1e9; for (let i = 14; i <= 80; i++) { const q = s * i / 100, e = Math.abs(as(q) - y); if (e < m) { m = e; b = q; } } return b; } return Math.abs(x) < .17 ? .17 * (v.x < 0 ? -1 : 1) : x; } },
    scenes: { run: { from: { x: .9 }, p: { x: 1.75 }, ms: 1700, drag: true, say: '把点往三头拖，看绿的缝怎么缩没', read: v => (Math.abs(v.x) < .8 ? '钻向竖线 $x=0$，距离只剩 ' + num(Math.abs(v.x)) : v.x > 0 ? '和斜线 $y=x$ 只差 ' + num(as(v.x) - v.x, 3) : '和横线 $y=0$ 只差 ' + num(Math.abs(as(v.x)), 3)) } },
    at: { stmt: 'run' },
    draw(g, v, H) {
      const x = v.x, y = as(x); H.seg(g, -4.2, 0, 4.2, 0, { c: 'main', dash: [9, 6], w: 2.6 }); H.seg(g, 0, -2.1, 0, 3.9, { c: 'main', dash: [9, 6], w: 2.6 }); H.seg(g, -1.9, -1.9, 3.85, 3.85, { c: 'main', dash: [9, 6], w: 2.6 }); H.fn(g, as, { from: .075, to: 4, w: 3.4 }); H.fn(g, as, { from: -4.15, to: -.14, w: 3.4 });
      if (Math.abs(x) < .8) H.seg(g, x, y, 0, y, { c: 'third', w: 5 }); else if (x > 0) H.seg(g, x, y, x, x, { c: 'third', w: 5 }); else H.seg(g, x, y, x, 0, { c: 'third', w: 5 });
      H.dot(g, x, y, { r: 8.5 }); H.t(g, -2.6, 0, '水平 y = 0', { c: 'main', al: 'c', dy: -17, size: 16 }); H.t(g, 0, 3.4, '铅直 x = 0', { c: 'main', al: 'r', dx: -10, size: 16 }); H.t(g, 2.55, 2.55, '斜 y = x', { c: 'main', dx: 16, dy: 17, size: 16 });
    }
  };

  /* 斜渐近线公式：先从 OP 的斜率读出 k，再从竖直差读出 b */
  const oz = x => .5 * x + 1 + 1.6 / (x + .6);
  F['thm-s35-oblique'] = {
    view: { x: [-.12, 1.12], y: [-.1, .92] }, base: { q: 1.1, k: 0, op: 1, gap: 1, rest: 0 },
    scenes: {
      far: { from: { q: .5 }, p: { q: 1.1 }, ms: 1700, knob: { p: 'q', min: .5, max: 2, step: .05, label: x => '看到 x = ' + Math.round(Math.pow(10, x)) }, say: '拉远看，$OP$ 的斜率给出 $k$，差值给出 $b$', read: v => { const x = Math.pow(10, v.q); return '$f(x)/x=' + num(oz(x) / x) + '$，$f(x)-\\frac12x=' + num(oz(x) - .5 * x) + '$'; } },
      s0: { p: { op: 1, gap: 0, q: 1.7 }, say: '除以 $x$ 以后，$b$ 和缝都没了，只剩 $k$' }, s1: { p: { op: 0, rest: 1, q: .7 }, say: '减去 $kx$ 再减 $b$，剩下的缝趋于 0' },
      none: { from: { q: .8 }, p: { k: 1, q: 1.6 }, ms: 1700, knob: { p: 'q', min: .5, max: 3, step: .05, label: x => '看到 x = ' + Math.round(Math.pow(10, x)) }, say: '斜率是到 1 了，离 $y=x$ 却越来越远', read: v => { const x = Math.pow(10, v.q); return '$f(x)/x=' + num(1 + 1 / Math.sqrt(x)) + '$，$f(x)-x=' + num(Math.sqrt(x), 1) + '$，还在涨'; } }
    },
    at: { stmt: 'far', 'step-0': 's0', 'step-1': 's1' },
    conds: [{ scene: 'none', breaks: 'step-1', why: '$b=\\lim[f(x)-x]$ 是 $+\\infty$，不是一个数，$b-b=0$ 这一步写不出来。' }],
    draw(g, v, H) {
      const kd = v.k > .5, R = Math.pow(10, v.q), f = kd ? x => x + Math.sqrt(x) : oz, k = kd ? 1 : .5, sc = kd ? .5 : 1, X = x => x / R, Y = y => y / R * sc, P = [1, Y(f(R))]; H.axis(g, { marks: [] }); H.yaxis(g);
      if (kd) { H.par(g, t => [X(R * t * t), Y(f(R * t * t))], { from: 0, to: 1.05, w: 3.4 }); H.seg(g, 0, 0, 1.08, 1.08 * sc, { c: 'sec', dash: true, w: 2.4 }); H.seg(g, 1, P[1], 1, sc, { c: 'bad', w: 5.5 }); H.dot(g, 1, P[1], { c: 'bad', r: 6.5 }); H.t(g, 1, sc, '差 ' + num(Math.sqrt(R), 1), { c: 'bad', al: 'c', dy: 18 }); H.t(g, .55, .55 * sc, 'y = x', { c: 'sec', dx: 10, dy: 15 }); H.t(g, .5, Y(f(R * .5)), 'f = x + √x', { al: 'r', dx: -10, dy: -12 }); return; }
      H.seg(g, 0, Y(1), 1.08, Y(.5 * R * 1.08 + 1), { c: 'main', w: 2.8, dash: [9, 6] }); H.seg(g, 0, 0, 1.08, .54, { c: 'muted', w: 1.8, dash: true, a: v.gap }); H.par(g, t => [X(R * t), Y(f(R * t))], { from: 0, to: 1.05, w: 3.4 }); H.seg(g, 0, 0, 1, P[1], { c: 'sec', w: 3, a: v.op }); if (v.rest > .5) { const m = Y(.5 * R + 1); H.seg(g, 1, .5, 1, m, { c: 'sec', w: 5.5 }); H.seg(g, 1, m, 1, P[1], { c: 'third', w: 5.5 }); H.t(g, 1, (.5 + m) / 2, 'b', { c: 'sec', al: 'r', dx: -10, dy: 6 }); H.t(g, 1, .5, 'kx', { c: 'ink2', al: 'c', dy: 18, size: 16 }); H.t(g, 1, (m + P[1]) / 2, '缝', { c: 'third', dx: 11, dy: 3 }); } else if (v.gap > .01) { H.seg(g, 1, .5, 1, P[1], { c: 'third', w: 5.5, a: v.gap }); H.t(g, 1, .5, 'f−kx', { c: 'third', al: 'c', dy: 16, size: 16, a: v.gap * (P[1] - .5 > .06 ? 1 : 0) }); } H.dot(g, 1, P[1], { r: 6.5 }); H.dot(g, 0, 0, { r: 5 }); H.t(g, 1, P[1], 'P', { al: 'c', dy: -19 }); H.t(g, 0, 0, 'O', { al: 'r', dx: -7, dy: 13 }); H.t(g, .62, .62 * P[1], '斜率 f(x)/x', { c: 'sec', al: 'l', dx: 2, dy: 21, size: 15, a: v.op }); H.t(g, .66, Y(oz(.66 * R)), 'y = kx + b', { c: 'main', al: 'r', dx: 0, dy: -20, size: 16 });
    }
  };

  /* 二分法 */
  const bf = x => .16 * (x - .3) ** 2 - .5 + .1 * x, BA = .5, BB = 4, BR = root(bf, BA, BB), bis = n => { let a = BA, b = BB; const h = [[a, b]]; for (let i = 0; i < n; i++) { const c = (a + b) / 2; bf(a) * bf(c) < 0 ? b = c : a = c; h.push([a, b]); } return h; };
  F['meth-bisection'] = {
    view: { x: [-.1, 4.5], y: [-2.35, 2.2] }, base: { n: 3, mid: 0 },
    scenes: {
      cut: { from: { n: 0 }, p: { n: 3 }, ms: 1800, knob: { p: 'n', min: 0, max: 6, step: 1, label: x => '砍了 ' + x + ' 次' }, say: '每次留下两端异号的那一半，根跑不掉', read: v => '还剩 ' + num(3.5 / Math.pow(2, Math.round(v.n)), 3) + ' 宽，根一直在里面' },
      s2: { p: { n: 0, mid: 1 }, say: '看中点是正是负，就知道留哪半边' }, s3: { from: { n: 1 }, p: { n: 6 }, ms: 2200, say: '宽度每次减半，$n$ 次后剩 $\\frac{b-a}{2^n}$' }
    },
    at: { stmt: 'cut', 'step-2': 's2', 'step-3': 's3' },
    draw(g, v, H) { const n = Math.round(v.n), h = bis(n), q = h[n], sc = 1.0; H.strip(g, q[0], q[1], { c: 'main', fill: .17 }); H.axis(g, { marks: [] }); H.fn(g, x => bf(x) * sc, { from: .2, to: 4.12, w: 3.4 }); h.forEach((p, i) => { const y = -.85 - i * .2; H.seg(g, p[0], y, p[1], y, { c: i === n ? 'main' : 'sec', w: i === n ? 5.5 : 3.4, a: i === n ? 1 : .75 }); }); H.seg(g, BR, 0, BR, -2.3, { c: 'main', dash: true }); [q[0], q[1]].forEach((x, i) => { const s = bf(x) > 0; H.dot(g, x, bf(x), { c: s ? 'third' : 'sec', r: 6 }); if (n < 4) H.t(g, x, bf(x), s ? '+' : '−', { c: s ? 'third' : 'sec', al: 'c', size: 22, dy: s ? -18 : 19, dx: i ? 10 : -10 }); }); H.dot(g, BR, 0, { c: 'main', r: 6.5 }); H.t(g, BR, 0, 'ξ', { c: 'main', al: 'c', dx: n < 4 ? -11 : -16, dy: -18, size: 19 }); if (n < 1 || v.mid > .5) { H.t(g, BA, 0, 'a', { al: 'c', dy: -15, c: 'ink2' }); H.t(g, BB, 0, 'b', { al: 'c', dy: 16, c: 'ink2' }); } if (v.mid > .01) { const c = (q[0] + q[1]) / 2; H.seg(g, c, 0, c, bf(c), { c: 'third', dash: true, w: 2.4, a: v.mid }); H.dot(g, c, bf(c), { r: 6.5, a: v.mid }); H.t(g, c, 0, 'c_0', { al: 'c', dy: bf(c) < 0 ? -16 : 17, a: v.mid }); } }
  };

  /* 牛顿切线法 */
  const NT = [
    { f: x => .2 * x * x + .1 * x - .62, x0: 4.05, X: x => x, Y: y => .55 + y * .82, v: [.4, 4.2] },
    { f: x => x ** 5 - 3 * x ** 3 + 6 * x, x0: 1, X: x => 2.2 + 1.55 * x, Y: y => 1.45 + .36 * y, v: [-1.12, 1.12] },
    { f: Math.log, x0: 3, X: x => .95 + 1.05 * x, Y: y => 1.5 + 1.05 * y, v: [.17, 3.3] }
  ];
  const nseq = (q, n) => { const r = [q.x0]; for (let i = 0; i < n; i++) { const x = r[i], y = q.f(x); if (!isFinite(y)) break; r.push(x - y / D(q.f)(x)); } return r; };
  F['meth-newton'] = {
    view: { x: [-.1, 4.5], y: [-.35, 3.45] }, base: { n: 2, k: 0, lag: 0 },
    scenes: {
      go: { from: { n: 0 }, p: { n: 2 }, ms: 2200, knob: { p: 'n', min: 0, max: 5, step: 1, label: x => '走了 ' + x + ' 步' }, say: '沿切线滑到横轴，再上去，再滑', read: v => { const r = nseq(NT[0], 6), n = Math.round(v.n), e = r[n] - root(NT[0].f, .5, 4); return '$x_{' + n + '}=' + num(r[n], 4) + '$，离根还有 ' + (e < 1e-4 ? '不到 0.0001' : num(e, 4)); } },
      s0: { from: { n: 0 }, p: { n: 1 }, ms: 1300, say: '切线和横轴的交点就是下一个 $x_1$' }, s2: { p: { n: 0 }, say: '从 $f$ 和 $f\'\'$ 同号的那一端出发' }, s3: { p: { n: 1, lag: 1 }, say: '曲线在切线上方，所以怎么滑都到不了根左边' }, s4: { from: { n: 1 }, p: { n: 4 }, ms: 2200, say: '一路往左又过不了根，只能停在根上' },
      loop: { from: { n: 0 }, p: { k: 1, n: 2 }, ms: 1900, say: '从 1 滑到 −1，又滑回 1，没完没了' }, dead: { from: { n: 0 }, p: { k: 2, n: 1 }, ms: 1500, say: '第一步就滑到 −0.3，那儿没有 $\\ln$' }
    },
    at: { stmt: 'go', 'step-0': 's0', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    conds: [{ scene: 'loop', breaks: 'step-1', why: '这一步要把 $f\'\'$ 翻成处处为正。这里 $f\'\'$ 中途变号，怎么翻都有一段是负的，$f\'$ 也就不会一路增加：$f\'(0)=6$，到两端都掉回 $2$。' }, { scene: 'dead', breaks: 'step-2', why: '这一步把出发点定在 $f\\cdot f\'\'>0$ 的那一端。$x_0=3$ 处 $\\ln3>0$ 而 $f\'\'<0$，站错了头。' }],
    draw(g, v, H) {
      const kd = Math.round(v.k), Q = NT[kd], X = Q.X, Y = Q.Y, n = v.n, m = Math.floor(n + 1e-6), r = nseq(Q, Math.min(6, m + 1)), c = kd ? 'bad' : 'main', xi = kd === 2 ? 1 : kd ? 0 : root(Q.f, .5, 4); H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.4 }); H.par(g, t => { const x = Q.v[0] + (Q.v[1] - Q.v[0]) * t; return [X(x), Y(Q.f(x))]; }, { w: 3.4 }); if (kd === 2) { H.seg(g, X(0), g.y0, X(0), g.y1, { dash: true }); H.t(g, X(0), Y(0), '0', { al: 'l', dx: 5, dy: 15, c: 'ink2' }); }
      for (let i = 0; i <= m; i++) { const x = r[i]; if (x == null || !isFinite(Q.f(x))) break; const y = Q.f(x), nx = r[i + 1]; if (kd !== 1 || i < 2) { H.seg(g, X(x), Y(0), X(x), Y(y), { dash: true, c: 'ink2' }); } if (nx == null) break; const a = i < m ? 1 : n - m; if (a > .01) { const ex = x + (nx - x) * a, ey = y * (1 - a); H.seg(g, X(x), Y(y), X(ex), Y(ey), { c: i % 2 && kd ? 'sec' : c, w: 3.4 }); } }
      if (v.lag > .01) { const x = r[0], y = Q.f(x); H.seg(g, X(x), Y(y), X(xi), Y(0), { c: 'sec', w: 2.6, dash: true, a: v.lag }); H.t(g, X((x + xi) / 2), Y(y / 2), '弦，更缓', { c: 'sec', al: 'r', dx: -12, dy: -8, size: 16, a: v.lag }); }
      for (let i = 0; i <= m; i++) { const x = r[i]; if (x == null) break; const y = Q.f(x), last = i === m; if (isFinite(y)) H.dot(g, X(x), Y(y), { r: 5.5, c: last ? c : 'ink' }); H.dot(g, X(x), Y(0), { r: last ? 6.5 : 5, c: last ? c : 'ink' }); const near = i > 0 && Math.abs(X(x) - X(r[i - 1])) < .32; if (kd !== 1 && !near) H.t(g, X(x), Y(0), 'x_' + i, { al: 'c', dy: 17, c: last ? c : 'ink' }); }
      if (kd === 1) { H.t(g, X(1), Y(0), '1', { al: 'c', dy: 17 }); H.t(g, X(-1), Y(0), '−1', { al: 'c', dy: -15 }); H.dot(g, X(0), Y(0), { r: 5 }); H.t(g, X(0), Y(0), '根在 0', { dx: 10, dy: 16, size: 15, c: 'ink2' }); } else { H.dot(g, X(xi), Y(0), { c: 'third', r: 5.5 }); if (kd === 2 || m < 2) H.t(g, X(xi), Y(0), 'ξ', { c: 'third', al: 'c', dy: -16, dx: -6, size: 18 }); } if (kd === 2) { H.t(g, X(3), Y(Math.log(3)), 'f = ln x', { al: 'r', dx: -20, dy: -18, up: true }); H.t(g, X(-.3), Y(0), '−0.3，没定义', { c: 'bad', dy: 34, size: 16, dx: -26 }); }
    }
  };

  /* 只有断点说明 */
  F['prop-s35-newton-error'] = { conds: [{ breaks: 'step-0', why: '$x^3$ 在根 $0$ 处 $f\'=0$，最小值 $m_1=0$，后面处处要拿它当分母。' }, { breaks: 'step-0', why: '$f\'\'=\\frac34|x|^{-1/2}$ 在 $0$ 旁边无界，最大值 $M_2$ 取不到，$\\frac{M_2}{2m_1}$ 就没有了。' }] };

  // 换“第几张图”的参数不做补间，免得中途闪过别的图
  const snap = (id, p) => { const f = F[id]; for (const k in f.scenes) { const s = f.scenes[k]; if (!s.seq) s.from = Object.assign({ [p]: s.p && p in s.p ? s.p[p] : f.base[p] }, s.from); } };
  snap('form-arc-diff', 'k'); snap('meth-newton', 'k'); snap('thm-s35-oblique', 'k'); snap('prop-s35-osculating', 'k'); snap('lem-s35-arc-squeeze', 'k');
})();

/* 主图：6.2 物理应用与平均值。写法见 v3/FIGS.md */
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
  const n2 = x => (abs(x) < .005 ? 0 : x).toFixed(2), even = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));

  /* 变力做功：上面拉弹簧，下面是示功图；后四步换成抽水 */
  const Fw = x => .3 + .36 * x, Ww = (a, b) => .3 * (b - a) + .18 * (b * b - a * a), wd = y => .62 + .5 * (y - 40) / 110;
  F['form-work'] = {
    view: { x: [-.42, 4.42], y: [0, 250] }, tall: 250, base: { x: 2.6, m: 1, io: 0, tk: 0, buc: 0, ly: 0, y: 80, up: 0, gr: 0 },
    scenes: {
      pull: { from: { x: .1 }, p: { x: 2.6 }, ms: 2300, drag: true, say: '往右拉，越拉越费劲，功就是下面攒出的面积', read: v => `此刻的力 $F=${n2(Fw(v.x))}$，已经做功 $W=${n2(Ww(0, v.x))}$` },
      s0: { p: { x: 2.1, io: 1 }, say: '这一小段的功，夹在小长方形和大长方形之间' },
      s1: { from: { up: 0 }, p: { m: 0, tk: 1, buc: 1, up: 1 }, ms: 1500, say: '一小份水重 $G$，提上去 $h$，做功 $Gh$' },
      s2: { p: { m: 0, tk: 1, ly: 1, y: 84 }, say: '先看薄薄一层有多重：$\\rho gA(y)\\,dy$' },
      s3: { from: { up: 0 }, p: { m: 0, tk: 1, ly: 1, y: 84, up: 1 }, ms: 1700, say: '这一层整层提到出口，走的路都是 $H-y$' },
      s4: { from: { y: 42, gr: 1 }, p: { m: 0, tk: 1, ly: 1, y: 150, gr: 1 }, ms: 2600, say: '一层一层加起来，右边那块面积就是总功' }
    },
    at: { stmt: 'pull', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' }, grab: { p: 'x', at: v => [v.x, 196], range: [.05, 3.6], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), T = lay(H, v.tk), x = v.x, B = 34, k = 66, fy = t => B + k * Fw(t);
      if (A.on) {
        const y0 = 178, N = 9, w = .3; A.seg(g, -.42, y0, 4.42, y0, { w: 1.4 }); A.seg(g, -.36, y0, -.36, y0 + 44, { c: 'ink2', w: 4 }); A.par(g, t => { const i = round(t * (2 * N + 2)); return i === 0 ? [-.36, 196] : i === 2 * N + 2 ? [x, 196] : [mix(-.36, x, i / (2 * N + 2)), 196 + (i % 2 ? 9 : -9)]; }, { n: 2 * N + 2, w: 2, c: 'ink2' });
        A.rect(g, x, y0, x + w, y0 + 34, { c: 'ink', fill: .3, w: 2.4 }); A.arrow(g, x + w, 196, x + w + Fw(x) * .42, 196, { c: 'main', w: 3.6, z: 11 }); A.t(g, x + w + Fw(x) * .2, 196, 'F(x)', { c: 'main', al: 'c', dy: -20 });
        A.seg(g, -.42, B, 4.42, B, { w: 1.3 }); A.area(g, fy, 0, x, { h: () => B, c: 'main', fill: v.io > .5 ? .2 : .5 }); A.fn(g, fy, { from: 0, to: 4, w: 3.2 }); A.t(g, 0, B, 'a', { al: 'c', dy: 17, c: 'ink2' }); A.t(g, 4, B, 'b', { al: 'c', dy: 17, c: 'ink2' });
        if (v.io > .01) { const b = x + .7; A.area(g, fy, x, b, { h: () => B, c: 'sec', fill: .5, a: v.io }); A.rect(g, x, B, b, fy(b), { c: 'third', fill: 0, w: 2.6, a: v.io }); A.rect(g, x, B, b, fy(x), { c: 'main', fill: .4, w: 2.6, a: v.io }); A.t(g, x, B, 'α', { al: 'c', dy: 17, a: v.io }); A.t(g, b, B, 'β', { al: 'c', dy: 17, a: v.io }); A.t(g, b, fy(b), 'C', { c: 'third', dx: 7, dy: 4, a: v.io }); A.t(g, x, fy(x), 'c', { c: 'main', al: 'r', dx: -7, a: v.io }); }
        else { A.seg(g, x, B, x, fy(x), { c: 'ink', w: 2.2 }); A.dot(g, x, fy(x), { r: 5.5 }); A.seg(g, x, fy(x), x, y0, { c: 'ink2', dash: true }); A.t(g, x, B, 'x', { al: 'c', dy: 17 }); A.t(g, x * .6, B + 20, 'W', { c: 'main', al: 'c', size: 20, a: x > .7 ? 1 : 0 }); }
      }
      if (T.on) {
        const cx = v.gr > .5 ? 1.05 : 1.7, c = 40, d = 150, Hy = 214, L = y => cx - wd(y), R = y => cx + wd(y), dy = v.gr > .5 ? 11 : 12, y = v.y;
        T.par(g, t => { const q = t * 4; return q <= 1 ? [L(c), c] : q <= 2 ? [L(d), d] : q <= 3 ? [R(d), d] : [R(c), c]; }, { n: 4, c: 'sec', fill: .34 }); T.seg(g, L(c), c, L(Hy), Hy, { c: 'ink', w: 3 }); T.seg(g, R(c), c, R(Hy), Hy, { c: 'ink', w: 3 }); T.seg(g, L(c), c, R(c), c, { c: 'ink', w: 3 }); T.seg(g, L(Hy) - .12, Hy, R(Hy) + .12, Hy, { c: 'ink2', dash: true });
        T.t(g, R(Hy), Hy, 'H', { dx: 14 }); T.t(g, L(c), c, 'c', { al: 'r', dx: -8, c: 'ink2' }); T.t(g, L(d), d, 'd', { al: 'r', dx: -8, c: 'ink2' });
        const slab = (a, K, q) => K.par(g, t => { const i = round(t * 3); return [[L(y) , a], [R(y), a], [R(y + dy), a + dy], [L(y + dy), a + dy]][i]; }, Object.assign({ n: 3, c: 'main' }, q));
        if (v.ly > .01 && v.gr < .5) { slab(y, T, { fill: v.up > .02 ? .3 : .85, a: v.ly }); if (v.up > .02) { slab(mix(y, Hy, v.up), T, { fill: .85, a: v.ly }); T.arrow(g, cx, y + dy + 4, cx, mix(y, Hy, v.up) - 2, { c: 'main', w: 3 }); T.t(g, cx, (y + Hy) / 2 + 4, 'H − y', { c: 'main', dx: 10 }); } else T.t(g, R(y), y + 6, '重 ρgA(y)dy', { c: 'main', dx: 12 }); T.t(g, L(y), y + 6, 'y', { al: 'r', dx: -10 }); }
        if (v.buc > .01) { const u = mix(70, 190, v.up), K = lay(H, v.buc * v.tk); K.rect(g, cx - .11, 70, cx + .11, 88, { c: 'main', fill: .3 }); K.rect(g, cx - .11, u, cx + .11, u + 18, { c: 'main', fill: .85 }); K.arrow(g, cx + .24, 74, cx + .24, u + 12, { c: 'main', w: 3 }); K.t(g, cx + .24, (70 + u) / 2 + 8, 'h', { c: 'main', dx: 9 }); K.t(g, cx - .11, u + 8, 'G', { c: 'main', al: 'r', dx: -7 }); }
        if (v.gr > .01) { const K = lay(H, v.gr * v.tk), x0 = 2.75, q = z => wd(z) * wd(z) * (Hy - z) / 118 * 1.75; for (let i = 0; i * dy + c < y; i++) { const z = c + i * dy; K.par(g, t => { const j = round(t * 3); return [[L(z), z], [R(z), z], [R(z + dy), z + dy], [L(z + dy), z + dy]][j]; }, { n: 3, c: 'main', fill: i % 2 ? .55 : .75 }); } K.seg(g, x0, c - 14, x0, Hy, { w: 1.3 }); K.par(g, t => { const s = t * 1.0; return s < .02 ? [x0, c] : s > .98 ? [x0, y] : [x0 + q(mix(c, y, (s - .02) / .96)), mix(c, y, (s - .02) / .96)]; }, { fill: .5, c: 'main' }); K.par(g, t => [x0 + q(mix(c, d, t)), mix(c, d, t)], { w: 3.2 }); K.t(g, x0 + .1, c, 'ρgA(y)(H−y)', { dy: 17, size: 16 }); K.t(g, x0 + q(110) * .45, 96, 'W', { c: 'main', al: 'c', size: 20 }); }
      }
    }
  };

  /* 液体静压力：左边正面看闸门，右边侧面看水怎么推 */
  const PA = .42, PB = 2.2, pw = x => 1.95 - .5 * (x - PA) - .1 * S(3 * x), cumP = (a, b) => quad(x => x * pw(x), a, b, 200);
  F['form-pressure'] = {
    view: { x: [-.42, 4.42], y: [-2.55, .42] }, base: { x: 1.3, all: 1, ar: 0, io: 0, sum: 0, strip: 1, d: .14 },
    scenes: {
      dive: { from: { x: .5 }, p: { x: 1.45 }, ms: 2200, drag: true, say: '上下拖：越往下水推得越狠，板却可能变窄', read: v => `深 $x=${n2(v.x)}$，板宽 $w=${n2(pw(v.x))}$，这一条受力 $\\rho g\\cdot ${n2(v.x * pw(v.x))}\\,dx$` },
      s0: { p: { x: 1.45, all: .15, ar: 1 }, say: '先不管水，这一条的面积是 $w(x)\\,dx$' },
      s1: { p: { x: 1.45, all: 1, strip: .001 }, say: '全朝一个方向推，大小直接相加' },
      s2: { p: { x: 1.2, d: .5, all: .15, io: 1 }, say: '同一条里，上沿压强最小，下沿最大' },
      s3: { from: { sum: PA }, p: { x: PB, all: .5, strip: .001, sum: PB }, ms: 2400, say: '从上扫到下，压强乘宽，全部攒起来' }
    },
    at: { stmt: 'dive', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' }, grab: { p: 'x', at: v => [1.15, -v.x], range: [PA + .07, PB - .07], set: (x, y) => -y, wide: false },
    draw(g, v, H) {
      const cx = 1.15, X = 4.1, q = .78, x = v.x, d = v.d, L = t => cx - pw(t) / 2, R = t => cx + pw(t) / 2, Z = lay(H, v.strip), plate = (a, b, o) => H.par(g, t => (t < .5 ? [L(mix(a, b, t * 2)), -mix(a, b, t * 2)] : [R(mix(b, a, t * 2 - 1)), -mix(b, a, t * 2 - 1)]), Object.assign({ n: 80 }, o));
      H.rect(g, g.x0, 0, g.x1, g.y0, { c: 'sec', fill: .14, line: false }); H.par(g, t => [mix(g.x0, g.x1, t), .025 * S(60 * t)], { c: 'sec', w: 2.4 }); H.t(g, 2.45, 0, '水面', { c: 'sec', al: 'c', dy: -14, size: 16 });
      plate(PA, PB, { c: 'ink', fill: .2 }); if (v.sum > PA + .02) plate(PA, v.sum, { c: 'main', fill: .55 }); H.par(g, t => (t <= .5 ? [L(mix(PA, PB, t * 2)), -mix(PA, PB, t * 2)] : [R(mix(PB, PA, t * 2 - 1)), -mix(PB, PA, t * 2 - 1)]), { w: 3 }); H.seg(g, L(PA), -PA, R(PA), -PA, { c: 'ink', w: 3 });
      H.seg(g, X, -PA, X, -PB, { c: 'ink', w: 5 }); for (let i = 0; i <= 9; i++) { const t = mix(PA + .04, PB - .04, i / 9), on = v.sum > t; H.arrow(g, X - .06 - t * q, -t, X - .06, -t, { c: on ? 'main' : 'sec', w: 2.2, z: 7, a: v.all }); } H.seg(g, X - .06, 0, X - .06 - PB * q, -PB, { c: 'ink2', dash: true, a: max(v.all, .4) });
      if (Z.on) {
        Z.par(g, t => (t < .5 ? [L(mix(x - d / 2, x + d / 2, t * 2)), -mix(x - d / 2, x + d / 2, t * 2)] : [R(mix(x + d / 2, x - d / 2, t * 2 - 1)), -mix(x + d / 2, x - d / 2, t * 2 - 1)]), { n: 40, c: 'main', fill: .85 });
        if (v.io > .5) { [x - d / 2, x + d / 2].forEach((t, i) => { Z.arrow(g, X - .06 - t * q, -t, X - .06, -t, { c: i ? 'main' : 'third', w: 3.4 }); Z.seg(g, R(t), -t, X - .1 - t * q, -t, { c: 'ink2', dash: true }); Z.t(g, X - .1 - t * q, -t, i ? 'C' : 'c', { c: i ? 'main' : 'third', al: 'r', dx: -4, dy: i ? 12 : -12 }); }); }
        else { if (v.ar < .5) { Z.arrow(g, X - .06 - x * q, -x, X - .06, -x, { c: 'main', w: 4, z: 11 }); Z.t(g, X - .06 - x * q, -x, 'ρgx', { c: 'main', al: 'r', dx: -7 }); } Z.t(g, cx, -x, 'w(x)', { al: 'c', dy: -19 }); if (!H.pin) Z.dot(g, cx, -x, { r: 7 }); Z.t(g, L(x), -x, 'x', { al: 'r', dx: -9 }); }
      }
      H.t(g, L(PA), -PA, 'a', { al: 'r', dx: -7, c: 'ink2', dy: -4 }); H.t(g, L(PB), -PB, 'b', { al: 'r', dx: -7, c: 'ink2' }); if (v.sum > PB - .05) H.t(g, cx, -1.3, 'P', { al: 'c', c: 'main', size: 22 });
    }
  };

  /* 引力：细棒 [a, b]，质点在上方 */
  const GA = .35, GB = 3.65, GY = 1.55, GN = 11, DS = 1.3, gseg = (x0, i) => { const x = mix(GA, GB, (i + .5) / GN), dx = x - x0, r = Math.hypot(dx, GY), f = (GB - GA) / GN / (r * r); return [f * dx / r, -f * GY / r, f, x]; };
  F['form-gravity'] = {
    view: { x: [-.42, 4.42], y: [-.55, 2.08], eq: true }, base: { x0: 1.2, ch: 1, one: 0, cp: 0, fan: 0, k: 8, rod: 0 },
    scenes: {
      drag: { from: { x0: 3.3 }, p: { x0: 1.1 }, ms: 2000, drag: true, say: '左右拖质点，小箭头接成弯的，合力走直线', read: v => { let X = 0, Y = 0, L = 0; for (let i = 0; i < GN; i++) { const q = gseg(v.x0, i); X += q[0]; Y += q[1]; L += q[2]; } return `取 $Gm\\mu=1$：合力 $${n2(Math.hypot(X, Y))}$，各段大小硬加是 $${n2(L)}$`; } },
      s0: { p: { x0: 1.1, ch: 0, one: 1, k: 8 }, say: '只看一小段：力沿着连线，指向它' },
      s1: { p: { x0: 1.1, ch: 0, one: 1, rod: 1, k: 8 }, say: '这一小段有多重：线密度乘长度' },
      s2: { p: { x0: 1.1, ch: 0, one: 1, cp: 1, k: 8 }, say: '斜着的力没法直接加，先取它的水平部分' },
      s3: { p: { x0: 1.1, ch: 0, one: 1, cp: 2, k: 8 }, say: '再取竖直部分，两个分量各加各的' },
      s4: { p: { x0: 1.1, ch: 1 }, say: '弯着走的总比直着走的长' },
      s5: { p: { x0: 1.1, ch: 0, fan: 1 }, say: '每段指的方向都不同，所以一定短一截' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4', 'step-5': 's5' }, grab: { p: 'x0', at: v => [v.x0, GY], range: [.1, 3.9], wide: true },
    draw(g, v, H) {
      const x0 = v.x0, C1 = lay(H, v.ch), O = lay(H, v.one), Fn = lay(H, v.fan); H.seg(g, GA, 0, GB, 0, { c: 'ink', w: 8 }); H.t(g, GA, 0, 'a', { al: 'c', dy: 18, c: 'ink2' }); H.t(g, GB, 0, 'b', { al: 'c', dy: 18, c: 'ink2' }); even(GA, GB, GN).forEach(x => H.seg(g, x, -.05, x, .05, { c: 'bg', w: 1.6 }));
      if (C1.on) { let p = [x0, GY], q; for (let i = 0; i < GN; i++) { const f = gseg(x0, i); q = [p[0] + f[0] * DS, p[1] + f[1] * DS]; C1.arrow(g, p[0], p[1], q[0], q[1], { c: 'sec', w: 2.4, z: 6 }); p = q; } C1.arrow(g, x0, GY, p[0], p[1], { c: 'main', w: 3.6, z: 11 }); C1.t(g, (x0 + p[0]) / 2, (GY + p[1]) / 2, 'F', { c: 'main', dx: 12, dy: p[0] > x0 ? -8 : 8, size: 20 }); }
      if (Fn.on) for (let i = 0; i < GN; i++) { const f = gseg(x0, i), s = 6; Fn.seg(g, x0, GY, f[3], 0, { c: 'ink2', w: 1, a: .5 }); Fn.arrow(g, x0, GY, x0 + f[0] * s, GY + f[1] * s, { c: 'main', w: 2.4, z: 7 }); }
      if (O.on) { const f = gseg(x0, round(v.k)), s = 14, h = (GB - GA) / GN / 2, ex = x0 + f[0] * s, ey = GY + f[1] * s; O.seg(g, f[3] - h, 0, f[3] + h, 0, { c: 'main', w: 9 }); O.seg(g, x0, GY, f[3], 0, { c: 'ink2', dash: true }); if (v.cp < .5) O.t(g, (x0 + f[3]) / 2, GY / 2, 'r', { dx: 8, dy: -8 }); O.arrow(g, x0, GY, ex, ey, { c: v.cp > .5 ? 'sec' : 'main', w: 3.4, z: 10, a: 1 - v.rod }); if (v.cp > .5) { O.arrow(g, x0, GY, ex, GY, { c: 'main', w: 3.6, a: v.cp < 1.5 ? 1 : .35 }); O.arrow(g, x0, GY, x0, ey, { c: 'main', w: 3.6, a: v.cp > 1.5 ? 1 : .2 }); O.seg(g, ex, GY, ex, ey, { c: 'ink2', dash: true }); O.seg(g, x0, ey, ex, ey, { c: 'ink2', dash: true }); if (v.cp < 1.5) O.t(g, ex, GY, 'dF_x', { c: 'main', dx: 7 }); else O.t(g, x0, ey, 'dF_y', { c: 'main', al: 'r', dx: -7 }); } O.t(g, f[3], 0, v.rod > .5 ? 'μ(x)dx' : 'x', { c: 'main', al: 'c', dy: 19 }); }
      H.dot(g, x0, GY, { r: H.pin ? 6 : 8 }); H.t(g, x0, GY, 'm', { al: 'c', dy: -19 });
    }
  };

  /* 质心：把支点挪到不歪的地方 */
  const fc = x => .75 + .62 * S(1.15 * x + .25) + .1 * x, gc = x => .1 + .06 * x * (3.4 - x) * .5, CW = 3.4, AR0 = quad(x => fc(x) - gc(x), 0, CW), XB = quad(x => x * (fc(x) - gc(x)), 0, CW) / AR0, YB = quad(x => (fc(x) * fc(x) - gc(x) * gc(x)) / 2, 0, CW) / AR0;
  F['form-centroid'] = {
    view: { x: [-.6, 4.24], y: [-.62, 2.02], eq: true }, base: { p: XB, m: 1, piv: 1, st: 0, mid: 0, x: 2.2, lev: 0, rod: 0, hz: 0, two: 0 },
    scenes: {
      drag: { from: { p: .8 }, p: { p: XB }, ms: 2300, drag: true, say: '左右挪支点，找一个它不歪的地方', read: v => (abs(v.p - XB) < .03 ? '稳住了，支点正好在 $\\bar x$ 下面' : v.p < XB ? '右边太沉，往右挪' : '左边太沉，往左挪') },
      s0: { p: { m: 0, piv: 0, lev: 1 }, say: '两头的重量乘力臂一样大，就平了' },
      s1: { p: { m: 0, piv: 0, rod: 1 }, say: '细杆切成小段，每段的重量乘它的横坐标' },
      s2: { from: { x: .4 }, p: { piv: 0, st: 1, x: 1.7 }, ms: 1700, say: '竖条上每一点的横坐标都差不多是 $x$' },
      s3: { p: { piv: 0, st: 1, mid: 1, x: 1.5 }, say: '算高低时，整条当成它中点上的一个质点' },
      s4: { p: { piv: 0, hz: 1 }, say: '立体就换成一层一层，层里高度都差不多' },
      s5: { p: { m: 0, piv: 0, two: 1 }, say: '拆成两块，各自的质心再按重量平均一次' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4', 'step-5': 's5' },
    grab: { p: 'p', at: v => [v.p, -.15], range: [.3, 3.1], set: x => (abs(x - XB) < .05 ? XB : x), wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), L = lay(H, v.lev), R = lay(H, v.rod), T = lay(H, v.two), an = v.piv > .5 ? cl((v.p - XB) * .3, -.24, .24) : 0, r = (x, y) => { const X = x - v.p; return [v.p + X * C(an) - y * S(an), X * S(an) + y * C(an)]; }, tri = (K, x, y, c) => K.par(g, t => [[x, y], [x - .17, y - .32], [x + .17, y - .32]][round(t * 2)], { n: 2, fill: .95, c: c || 'main' });
      const shp = t => { const i = round(t * 240), u = i <= 120 ? i / 120 * CW : (240 - i) / 119 * CW; return r(u, i <= 120 ? fc(u) : gc(u)); };
      if (A.on) {
        A.seg(g, g.x0, v.piv > .5 ? -.34 : 0, g.x1, v.piv > .5 ? -.34 : 0, { w: 1.3 }); A.par(g, shp, { c: 'sec', fill: .42 }); A.par(g, shp, { w: 3 }); A.seg(g, ...r(0, fc(0)), ...r(0, gc(0)), { c: 'ink', w: 3 }); A.seg(g, ...r(CW, fc(CW)), ...r(CW, gc(CW)), { c: 'ink', w: 3 });
        if (v.piv > .5) { A.seg(g, ...r(0, 0), ...r(CW, 0), { c: 'ink2', w: 2.4 }); tri(A, v.p, -.02); const c = r(XB, YB); A.dot(g, c[0], c[1], { c: 'main', r: 7 }); A.seg(g, c[0], c[1], c[0], -.02, { c: 'main', dash: true }); if (abs(an) < .01) A.t(g, XB, YB, '(x̄, ȳ)', { c: 'main', dx: 12, up: true }); }
        if (v.st > .01) { const x = v.x, d = .09, m = (fc(x) + gc(x)) / 2; A.rect(g, x - d, gc(x), x + d, fc(x), { c: 'main', fill: .8, a: v.st }); A.seg(g, x, 0, x, gc(x), { c: 'ink2', dash: true, a: v.st }); A.t(g, x, 0, 'x', { al: 'c', dy: 17, a: v.st }); if (v.mid > .01) { A.fn(g, t => (fc(t) + gc(t)) / 2, { from: 0, to: CW, c: 'third', w: 2.4, dash: true, a: v.mid }); A.dot(g, x, m, { c: 'ink', r: 6.5, a: v.mid }); A.t(g, x + d, m, '(f+g)/2', { dx: 9, dy: 13, a: v.mid }); } else A.t(g, x + d, m, 'f − g', { c: 'main', dx: 9, a: v.st }); A.t(g, .3, fc(.3), 'f', { dy: -17, size: 19 }); A.t(g, .3, gc(.3), 'g', { dy: 14, dx: 4, size: 19, a: 0 }); }
        if (v.hz > .01) { const y = .72; let a = 0, b = CW; while (fc(a) < y && a < CW) a += .01; while (fc(b) < y && b > 0) b -= .01; A.rect(g, a, y - .07, b, y + .07, { c: 'main', fill: .8, a: v.hz }); A.t(g, 0, y, 'y', { al: 'r', dx: -9, a: v.hz }); A.t(g, (a + b) / 2, y, 'A(y)dy', { c: 'main', al: 'c', dy: -20, a: v.hz }); }
      }
      if (L.on) { const y = .55, p = 1.35, m1 = 2, m2 = 1, a = .35, b = 3.35; L.seg(g, a - .2, y, b + .2, y, { c: 'ink', w: 4 }); tri(L, p, y - .03); L.dot(g, a, y + .3, { r: 19, c: 'sec' }); L.dot(g, b, y + .2, { r: 13, c: 'third' }); L.t(g, a, y + .3, 'm_1', { al: 'c', c: 'ink' }); L.t(g, b, y + .2, 'm_2', { al: 'c', c: 'ink', size: 15 }); L.arrow(g, p, y + .1, a + .04, y + .1, { c: 'sec', w: 1.8, z: 7, a: 0 }); L.t(g, (a + p) / 2, y, '2 × 1', { c: 'sec', al: 'c', dy: 18 }); L.t(g, (b + p) / 2, y, '1 × 2', { c: 'third', al: 'c', dy: 18 }); L.t(g, p, y - .35, 'x̄', { c: 'main', al: 'c', dy: 14, up: true }); }
      if (R.on) { const y = .5, mu = x => .35 + .28 * x, xb = quad(x => x * mu(x), 0, CW) / quad(mu, 0, CW); even(0, CW, 34).slice(1).forEach(b => R.rect(g, b - .1, y, b, y + mu(b) * .55, { c: 'sec', fill: .4, line: false })); R.seg(g, 0, y, CW, y, { c: 'ink', w: 7 }); R.rect(g, 2.4, y, 2.58, y + mu(2.49) * .55, { c: 'main', fill: .85 }); R.t(g, 2.49, y + mu(2.49) * .55, 'μ(x)dx', { c: 'main', al: 'c', dy: -16 }); R.t(g, 2.49, y, 'x', { al: 'c', dy: 19 }); tri(R, xb, y - .05); R.t(g, xb, y - .4, 'x̄', { c: 'main', al: 'c', dy: 12, up: true }); R.t(g, 0, y, 'a', { al: 'c', dy: 18, c: 'ink2' }); R.t(g, CW, y, 'b', { al: 'c', dy: 18, c: 'ink2' }); }
      if (T.on) { const P = [[.2, .1, 1.5, 1.5, 'sec'], [1.5, .1, 3.5, .7, 'third']], c = P.map(p => [(p[0] + p[2]) / 2, (p[1] + p[3]) / 2, (p[2] - p[0]) * (p[3] - p[1])]), W = c[0][2] + c[1][2], q = [(c[0][0] * c[0][2] + c[1][0] * c[1][2]) / W, (c[0][1] * c[0][2] + c[1][1] * c[1][2]) / W]; P.forEach((p, i) => { T.rect(g, p[0], p[1], p[2], p[3], { c: p[4], fill: .4, w: 2.4 }); }); T.seg(g, c[0][0], c[0][1], c[1][0], c[1][1], { c: 'ink', dash: true, w: 2 }); P.forEach((p, i) => { T.dot(g, c[i][0], c[i][1], { c: p[4], r: 6.5 }); T.t(g, c[i][0], c[i][1], 'M_' + (i + 1), { c: p[4], al: 'c', dy: i ? -18 : -18 }); }); T.dot(g, q[0], q[1], { c: 'main', r: 7.5 }); T.t(g, q[0], q[1], '整块的质心', { c: 'main', dx: 4, dy: -40, size: 16 }); T.seg(g, q[0], q[1], q[0] + .12, q[1] + .4, { c: 'main', w: 1.4 }); }
    }
  };

  /* 平均量：平均速度与有效值 */
  const vf = t => 1.25 + .7 * S(1.45 * t - .3) + .06 * t, VB = quad(vf, 0, 4) / 4, VX = root(t => vf(t) - VB, 1.3, 3.2);
  F['form-average'] = {
    view: { x: [-.42, 4.42], y: [-1.35, 1.75] }, base: { sq: 1, m: 1, lev: 1, v: 0, cut: 0, osc: 0, pw: 0 },
    scenes: {
      heat: { from: { sq: 0, lev: 0 }, p: { sq: 1, lev: 1 }, ms: 2400, say: '电流一正一负抵成 0，平方以后全是发热' },
      s0: { p: { m: 0, v: 1 }, say: '位移除以时间，就是把速度抹平后的高度' },
      s1: { p: { m: 0, v: 1, pw: 1 }, say: '功率也一样：把 v 换成 p，位移换成功' },
      s2: { p: { sq: 1, lev: 1 }, say: '发热只认 $i^2$，拿一条平线顶替它' },
      s3: { from: { cut: 0 }, p: { sq: 1, lev: 1, cut: 1 }, ms: 1500, say: '高出一半的峰正好填进谷里，平均就是 1/2' },
      osc: { p: { m: 0, osc: 1 }, say: '位置好好的，速度在 0 旁边冲得没了边' }
    },
    at: { stmt: 'heat', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'osc', breaks: 'step-0', why: '$v$ 在 $0$ 旁边无界，$\\int_0^1v\\,dt$ 不存在，牛顿—莱布尼茨公式用不上，右边是空的。' }],
    draw(g, v, H) {
      const A = lay(H, v.m), V = lay(H, v.v), O = lay(H, v.osc), w = PI / 2, i = t => 1.15 * S(w * t), h = t => mix(i(t), 1.15 * S(w * t) * S(w * t), v.sq), M = .575;
      if (A.on) {
        A.axis(g, { marks: v.sq > .5 ? [[0, '0'], [4, 'T']] : [[0, '0'], [4, 'T']] }); A.area(g, h, 0, 4, { c: 'sec', fill: .34 }); if (v.cut > .01) { [[.5, 1.5], [2.5, 3.5]].forEach(p => A.area(g, h, p[0], p[1], { h: () => M, c: 'main', fill: .7, a: v.cut })); [[0, .5], [1.5, 2.5], [3.5, 4]].forEach(p => A.area(g, () => M, p[0], p[1], { h, c: 'main', fill: .3, a: v.cut })); }
        A.fn(g, i, { from: 0, to: 4, w: 2, a: v.sq * .45, dash: true }); A.fn(g, h, { from: 0, to: 4, w: 3.2 }); A.seg(g, 0, M, 4, M, { c: 'main', w: 3, a: v.lev }); A.t(g, 2, M, 'I_m^2/2', { c: 'main', al: 'c', dy: -15, size: 16, a: v.lev }); A.t(g, 1.3, 1.1, 'i^2', { dx: 14, a: v.sq > .9 ? 1 : 0 }); A.t(g, 3.35, i(3.3), 'i', { dx: 10, dy: 10, c: 'ink2', a: v.sq }); if (v.cut < .5) A.t(g, 1.1, -.8, '有效值 = I_m/√2', { al: 'c', c: 'main', a: v.lev });
      }
      if (V.on) { const y0 = -.95, f = t => y0 + vf(t), m = y0 + VB; V.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); V.area(g, f, 0, 4, { h: () => y0, c: 'sec', fill: .4 }); V.rect(g, 0, y0, 4, m, { c: 'main', fill: .14, w: 2.6 }); V.fn(g, f, { from: 0, to: 4, w: 3.2 }); V.dot(g, VX, m, { c: 'main', r: 6.5 }); V.seg(g, VX, m, VX, y0, { c: 'main', dash: true }); V.t(g, VX, y0, 'ξ', { c: 'main', al: 'c', dy: 17 }); V.t(g, 0, y0, v.pw > .5 ? '0' : 'T_1', { al: 'c', dy: 17, c: 'ink2' }); V.t(g, 4, y0, v.pw > .5 ? 'T' : 'T_2', { al: 'c', dy: 17, c: 'ink2' }); V.t(g, 1.9, f(1.9), v.pw > .5 ? 'p(t)' : 'v(t)', { dx: 8, dy: -14 }); V.t(g, 3.55, m, '平均', { c: 'main', al: 'c', dy: -14, size: 16 }); }
      if (O.on) { const U = 300, X = s => 1 / sqrt(1 + U * (1 - s)), ss = t => t * t * S(1 / (t * t)), sv = t => 2 * t * S(1 / (t * t)) - 2 / t * C(1 / (t * t)), y1 = .85, y2 = -.75; O.seg(g, g.x0, y1, g.x1, y1, { w: 1.3 }); O.seg(g, g.x0, y2, g.x1, y2, { w: 1.3 }); O.par(g, s => { const t = X(s); return [4 * t, y1 + cl(sv(t) * .085, -.82, .82)]; }, { n: 3000, c: 'bad', w: 1.6 }); O.par(g, s => { const t = X(s); return [4 * t, y2 + .5 * ss(t)]; }, { n: 3000, w: 3 }); O.seg(g, 0, y2, 4 * X(0), y2, { c: 'ink', w: 3 }); O.dot(g, 0, y2, { r: 5 }); O.t(g, 2.9, y1 + .45, 'v(t) 无界', { c: 'bad', al: 'c' }); O.t(g, 3.6, y2 + .42, 's(t)', { al: 'c', dy: -14 }); O.t(g, 0, y2, '0', { al: 'c', dy: 17, c: 'ink2' }); O.t(g, 4, y2, '1', { al: 'c', dy: 17, c: 'ink2' }); }
    }
  };

  /* 只写断点的两站 */
  F['lem-s62-sandwich'] = { conds: [{ breaks: 'step-1', why: '不可加的话 $\\Phi(\\beta)-\\Phi(\\alpha)$ 就不等于 $U[\\alpha,\\beta]$，后面拿 $\\Phi$ 求导，跟 $U$ 没有关系了。' }, { breaks: 'step-4', why: '每一小段长 $\\sqrt2(\\beta-\\alpha)$，已经超过上界 $1\\cdot(\\beta-\\alpha)$，那条夹住它的不等式写不出来。' }, { breaks: 'step-4', why: '$f$ 处处间断，找不到 $\\delta$ 让 $f(t)$ 贴着 $f(x)$，夹缝永远宽 $1$，压不窄。' }] };
  F['thm-pappus'] = { conds: [{ breaks: 'step-0', why: '图形骑在轴上，截面是整个圆，“内半径 $g$、外半径 $f$ 的圆环”对不上，体积公式先错了。' }, { breaks: 'step-1', why: '$x<0$ 的那半边，到轴的距离是 $|x|$，写成 $x$ 就成了负的，左右两半抵消成 $0$。' }] };
})();

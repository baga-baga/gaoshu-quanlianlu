/* 主图：3.2 洛必达法则。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, CO = Math.cos, PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* 比值图：横着是 x，黄线是 f/g，绿线是 f′/g′。每种情形自带横纵坐标的摆法 */
  const RG = {
    fin: { X: x => .55 + x * 1.25, Y: y => .1 + y * 1.12, x: [.02, 3.05], r: s => (1.15 - .12 * s) / (.5 + .09 * s), d: s => (1.15 - .24 * s) / (.5 + .18 * s), A: 2.3 },
    inf: { X: x => .55 + x * 1.25, Y: y => .1 + y * .52, x: [.13, 3.05], r: s => 2 / s + .3, d: s => 1 / s + .2, A: null },
    osc: { X: x => 2.2 + x * 9, Y: y => 1.5 + y * .62, x: [-.235, .235], r: s => S(1 / s), d: s => S(1 / s) - CO(1 / s) / s, two: 1 },
    can0: { X: x => .35 + (x - 6) * .098, Y: y => .42 + y * .84, x: [6, 47], r: s => Math.exp(-S(s)), d: s => -2 * CO(s) * Math.exp(-S(s)) / (s + S(s) * CO(s) - 2 * CO(s)) },
    can8: { X: x => .35 + (x - 6) * .098, Y: y => .42 + y * .84, x: [6, 47], r: s => Math.exp(-S(s)), d: s => 2 * CO(s) * Math.exp(-S(s)) / (s + S(s) * CO(s) + 2 * CO(s)) },
    fly: { X: x => .3 + x * .088, Y: y => 1.5 + y * .55, x: [.02, 46], r: s => S(s), d: s => S(s) + s * CO(s) },
    stop: { X: x => .3 + x * .2, Y: y => .2 + (y - 1.2) * 1.32, x: [.62, 20.6], r: s => (1 + 2 * Math.atan(s)) / Math.atan(s), d: () => 2 },
    na: { X: x => .3 + x * .11, Y: y => .35 + y * 1.05, x: [.05, 37], r: s => 1 + S(s) / s, d: s => 1 + CO(s) },
    nb: { X: x => 2.2 + x * 6.5, Y: y => 1.45 + y * .85, x: [-.32, .32], r: s => s * s * S(1 / s) / S(s), d: s => (2 * s * S(1 / s) - CO(1 / s)) / CO(s), two: 1 }
  };
  function ratio(g, H, n, a, o) {
    if (a < .01) return; const q = RG[n]; o = o || {}; const P = (f, t) => { const s = q.x[0] + (q.x[1] - q.x[0]) * t; return [q.X(s), clamp(q.Y(f(s)), -4, 7)]; };
    const run = (f, c, w, a2) => { if (q.two) { const e = q.x[1]; [-1, 1].forEach(z => H.par(g, t => { const s = z * e * t * t; return [q.X(s), clamp(q.Y(f(s)), -4, 7)]; }, { from: .13, to: 1, n: 1600, c, w, a: a * a2 })); } else H.par(g, t => P(f, t), { n: 900, c, w, a: a * a2 }); };
    run(q.d, 'third', o.thin ? 1.5 : 2.2, o.thin ? .6 : 1); run(q.r, o.bad ? 'bad' : 'main', 3, o.r == null ? 1 : o.r);
  }

  /* 0/0 型：两条曲线都穿过 a，高度之比被逼成斜率之比 */
  const AX = 1.15, LF = { f: s => 1.15 * s - .12 * s * s, g: s => .5 * s + .09 * s * s, fd: s => 1.15 - .24 * s, gd: s => .5 + .18 * s }, LN = { f: s => 1 + s, g: s => 2 + s, fd: () => 1, gd: () => 1 };
  F['thm-lhopital-00'] = {
    view: { x: [-.05, 4.5], y: [-.95, 3.2] },
    base: { s: 2.4, hm: 1, rm: 0, kind: 0, bar: 1, tan: 1, hole: 0, xi: 0, band: 0, val: 1, rd: 1, nonz: 0, one: 0, flip: 0, bad: 0, Rr: 1, w: .8 },
    grab: { p: 's', at: v => [AX + v.s, v.nonz > .5 ? LN.g(v.s) * .8 : LF.f(v.s)], range: [.1, 2.95], set: x => x - AX, wide: true },
    scenes: {
      run: { from: { s: 2.9 }, p: { s: 1.9 }, ms: 1500, drag: true, say: '把 $x$ 拖向 $a$，看两个比值往哪儿靠', read: (v, H) => '高度之比 ' + H.num(LF.f(v.s) / LF.g(v.s)) + '，斜率之比 ' + H.num(LF.fd(v.s) / LF.gd(v.s)) + '，都在靠近 2.30' },
      s0: { from: { hole: 1 }, p: { hole: 2, bar: 0, tan: 0, val: 0, rd: 0, s: 2.4 }, ms: 1100, say: '$a$ 那点本来是空的，补上 0，就连上了' },
      s1: { from: { s: 2.9 }, p: { s: 2.2, xi: 1, tan: 0 }, ms: 1500, say: '柯西中值定理：高度之比等于 ξ 处斜率之比' },
      s2: { from: { w: 2.2 }, p: { hm: 0, rm: 1, band: 1, w: .55, rd: 0 }, ms: 1600, say: '绿线进了带子，黄线也跟着进' },
      s3: { p: { hm: 0, rm: 1, kind: 1, rd: 0, band: 0 }, say: '绿线冲上天，黄线也被带上天' },
      s4: { from: { one: 0 }, p: { one: 1, s: 1.9, rd: 0, xi: 1, tan: 0 }, say: '只看右边：ξ 还是夹在 $a$ 和 $x$ 中间' },
      s5: { from: { flip: 0 }, p: { hm: 0, flip: 1, rd: 0 }, ms: 900, say: '令 $t=1/x$，无穷远搬到了 0 的右边' },
      not0: { from: { s: 2.4 }, p: { nonz: 1, s: 1.1, tan: 0 }, ms: 1300, drag: true, say: '两条线根本没归零，斜率之比说了不算', read: (v, H) => '高度之比 ' + H.num(LN.f(v.s) / LN.g(v.s)) + '，要去 0.50；斜率之比一直是 1' },
      gz: { p: { hm: 0, rm: 1, kind: 3, rd: 0, bad: 1 }, say: '约分后绿线趋于 0，$f/g$ 却一直晃' },
      nolim: { p: { hm: 0, rm: 1, kind: 2, rd: 0, bad: 1 }, say: '绿线乱甩没有极限，$f/g$ 也抖个没完' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4', 'step-5': 's5' },
    conds: [
      { scene: 'not0', breaks: 'step-0', why: '第一步把 $a$ 处的值补成 $0$，要求 $f,g$ 的极限就是 $0$。这里极限是 $1$ 和 $2$，补上 $0$ 就断开了。' },
      { scene: 'gz', breaks: 'step-1', why: '$g\'$ 含因子 $\\cos x$，走多远都还有零点。柯西中值定理要求中间 $g\'\\ne0$，这里用不上。' },
      { scene: 'nolim', breaks: 'step-2', why: '第三步要先有 $A$，才能取 $\\delta$ 让 $f\'/g\'$ 离 $A$ 不到 $\\varepsilon$。这里 $f\'/g\'$ 没有极限，也不趋于 $\\infty$。' }
    ],
    draw(g, v, H) {
      const m = v.hm, s = v.s, x = AX + s, L = v.nonz > .5 ? LN : LF, z = v.nonz > .5 ? .8 : 1, kd = Math.round(v.kind);
      if (m > .01) {
        if (v.one > .01) H.strip(g, g.x0, AX, { c: 'muted', fill: .16 * v.one });
        H.axis(g, { marks: [], a: m * .8 }); H.t(g, AX, 0, v.nonz > .5 ? '0' : 'a', { dy: 17, dx: v.nonz > .5 ? 0 : 6, al: 'c', a: m }); if (s > .35) H.t(g, x, 0, 'x', { dy: 17, al: 'c', a: m * v.bar });
        const lo = v.one > .5 ? 0 : -1.05; H.fn(g, q => z * L.f(q - AX), { from: AX + lo, to: 4.4, w: 3.2, a: m }); H.fn(g, q => z * L.g(q - AX), { from: AX + lo, to: 4.4, w: 3.2, c: 'sec', a: m }); { const nz = v.nonz > .5, p = nz ? 3.5 : 4.1, u = nz ? .45 : 4.1; H.t(g, p, z * L.f(p - AX), 'f', { al: 'c', dy: nz ? 22 : -17, a: m }); H.t(g, u, z * L.g(u - AX), 'g', { al: 'c', dy: nz ? -19 : 19, c: 'sec', a: m }); }
        if (v.tan > .01) { H.seg(g, AX - .55, -.55 * 1.15, AX + 1.9, 1.9 * 1.15, { c: 'ink', dash: true, a: m * v.tan * .75 }); H.seg(g, AX - .9, -.45, AX + 2.6, 1.3, { c: 'sec', dash: true, a: m * v.tan * .85 }); }
        if (v.bar > .01) { const o = .035; H.seg(g, x - o, 0, x - o, z * L.f(s), { c: 'ink', w: 4.5, a: m * v.bar }); H.seg(g, x + o, 0, x + o, z * L.g(s), { c: 'sec', w: 4.5, a: m * v.bar }); H.dot(g, x, z * L.f(s), { r: v.nonz > .5 || H.pin ? 5.5 : 8.5, a: m * v.bar }); H.dot(g, x, z * L.g(s), { c: 'sec', r: v.nonz > .5 && !H.pin ? 8.5 : 5.5, a: m * v.bar }); }
        if (v.xi > .01) { const q = s / 2, X = AX + q; H.seg(g, X, L.f(q), X, 0, { c: 'main', dash: true, a: m * v.xi }); H.line(g, X, L.f(q), L.fd(q), { len: 44, w: 4, a: m * v.xi }); H.line(g, X, L.g(q), L.gd(q), { len: 44, w: 4, a: m * v.xi }); [L.f(q), L.g(q)].forEach(y => H.dot(g, X, y, { c: 'main', r: 6, a: m * v.xi })); H.t(g, X, 0, 'ξ', { c: 'main', dy: 17, al: 'c', size: 19, a: m * v.xi }); }
        if (v.hole > .01) { H.dot(g, AX, 0, { hollow: true, r: 6.5, a: m * clamp(2 - v.hole, 0, 1) }); H.dot(g, AX, 0, { c: 'main', r: 7, a: m * clamp(v.hole - 1, 0, 1) }); H.t(g, AX, 0, 'F(a) = G(a) = 0', { c: 'main', dx: 24, dy: 30, al: 'l', a: m * clamp(v.hole - 1, 0, 1) }); } else if (v.nonz < .5) H.dot(g, AX, 0, { r: 5.5, a: m });
        if (v.nonz > .5) { H.dot(g, AX, z, { c: 'bad', r: 6.5, a: m }); H.dot(g, AX, 2 * z, { c: 'bad', r: 6.5, a: m }); H.t(g, AX, z, '1', { c: 'bad', al: 'r', dx: -10, dy: -8, a: m }); H.t(g, AX, 2 * z, '2', { c: 'bad', al: 'r', dx: -10, dy: -10, a: m }); }
        const nz = v.nonz > .5, a = m * v.rd; H.t(g, nz ? 2.5 : .1, nz ? .95 : 2.9, 'f/g = ' + H.num(L.f(s) / L.g(s)), { c: 'main', size: 18, a, dy: nz ? 8 : 0 }); H.t(g, nz ? 2.5 : .1, nz ? .5 : 2.4, 'f′/g′ = ' + H.num(L.fd(v.xi > .5 ? s / 2 : s) / L.gd(v.xi > .5 ? s / 2 : s)) + (v.xi > .5 ? '（ξ 处）' : ''), { c: 'third', a, dy: nz ? 8 : 0 });
      }
      if (v.rm > .01) {
        const a = v.rm, n = ['fin', 'inf', 'osc', 'can0'][kd], q = RG[n]; H.seg(g, g.x0, q.Y(0), g.x1, q.Y(0), { w: 1.3, a: a * .8 });
        if (kd < 2) { H.seg(g, .55, q.Y(0), .55, 3.1, { w: 1.3, a: a * .8 }); H.t(g, .55, q.Y(0), 'a', { dy: 17, al: 'c', a }); }
        if (kd === 0) { const e = .62, A = 2.3; H.band(g, q.Y(A - e), q.Y(A + e), { c: 'main', fill: .15 * v.band * a }); H.seg(g, g.x0, q.Y(A), g.x1, q.Y(A), { c: 'main', dash: true, a: a * .9 }); H.strip(g, .55, .55 + v.w * 1.25, { c: 'sec', fill: .15 * a }); H.t(g, .55 + v.w * 1.25, q.Y(0), 'a+δ', { dy: 17, al: 'c', c: 'sec', a }); H.t(g, 4.4, q.Y(A), 'A', { al: 'r', dy: -13, c: 'main', a }); H.t(g, 4.4, q.Y(A - e), 'A−ε', { al: 'r', dy: 13, size: 15, c: 'ink2', a }); }
        ratio(g, H, n, a, { bad: v.bad > .5, thin: kd === 2 });
        if (kd === 0) { H.dot(g, .55, q.Y(2.3), { c: 'main', hollow: true, a }); H.t(g, q.X(2.4), q.Y(q.r(2.4)), 'f/g', { c: 'main', dx: 0, dy: -17, a }); H.t(g, q.X(2.4), q.Y(q.d(2.4)), 'f′/g′', { c: 'third', dx: 0, dy: -17, a }); }
        if (kd === 1) { H.t(g, q.X(1.3), q.Y(q.r(1.3)), 'f/g', { c: 'main', dx: 8, dy: -15, a }); H.t(g, q.X(.4), q.Y(q.d(.4)), 'f′/g′', { c: 'third', al: 'r', dx: -5, dy: 14, size: 15, a }); H.seg(g, .55, q.Y(4.2), 4.3, q.Y(4.2), { dash: true, a }); H.t(g, .55, q.Y(4.2), 'M', { al: 'r', dx: -8, a }); }
        if (kd === 2) { H.t(g, 2.2, q.Y(0), '0', { dy: 0, dx: 0, al: 'c', c: 'ink2', a: 0 }); H.t(g, .1, 2.95, 'f/g = sin(1/x)', { c: 'bad', a, up: true, size: 16 }); H.t(g, 4.4, 2.95, 'f′/g′', { c: 'third', al: 'r', a }); }
        if (kd === 3) { H.t(g, 1.3, 2.95, 'f/g', { c: 'bad', al: 'r', a, dy: 2, dx: -10 }); H.t(g, 4.4, q.Y(0), 'f′/g′，趋于 0', { c: 'third', al: 'r', dy: 19, a }); H.t(g, 4.4, -.45, 'x 往右趋于 +∞', { c: 'ink2', al: 'r', size: 15, a }); }
      }
      if (v.flip > .01) { const a = v.flip, Y1 = 2.35, Y2 = .55; H.seg(g, .3, Y1, 4.4, Y1, { a, c: 'ink2' }); H.seg(g, .3, Y2, 4.4, Y2, { a, c: 'ink2' }); H.t(g, .16, Y1, 'x', { al: 'c', a }); H.t(g, .16, Y2, 't', { al: 'c', c: 'main', a }); const Q = n => .75 + (n - 1) * .62; for (let n = 1; n <= 6; n++) { const X = Q(n), T = .75 + 3.3 / n; H.seg(g, X, Y1, X + (T - X) * a, Y1 + (Y2 - Y1) * a, { c: 'main', dash: true, w: 1.4, a: a * .8 }); H.dot(g, X, Y1, { r: 4.5, a }); H.dot(g, T, Y2, { r: 4.5, c: 'main', a }); H.t(g, X, Y1, String(n), { al: 'c', dy: -16, size: 15, a }); if (n < 4) H.t(g, T, Y2, n < 2 ? '1' : '1/' + n, { al: 'c', dy: 17, size: 15, c: 'main', a }); } H.arrow(g, 4.0, Y1, 4.42, Y1, { c: 'ink2', a }); H.t(g, 4.4, Y1, '+∞', { al: 'r', dy: -16, a }); H.dot(g, .75, Y2, { hollow: true, r: 5.5, c: 'main', a }); H.t(g, .75, Y2, '0', { al: 'c', dy: 17, size: 15, c: 'main', a }); }
    }
  };

  /* 朴素版本：两头都除以 x − a，割线变切线 */
  F['prop-s32-naive'] = {
    view: { x: [-.05, 4.5], y: [-.95, 3.2] }, base: { s: 1.9, flat: 0, cone: 0, tan: 1, sec: 1 },
    grab: { p: 's', at: v => [AX + v.s, LF.f(v.s)], range: [.1, 2.7], set: x => x - AX, wide: true },
    scenes: {
      run: { from: { s: 2.6 }, p: { s: 1.7 }, ms: 1400, drag: true, say: '拖 $x$ 到 $a$，高度之比变成两条切线的斜率之比', read: (v, H) => '$f/g=' + H.num(LF.f(v.s) / LF.g(v.s)) + '$，切线斜率之比是 $2.30$' },
      s0: { p: { cone: 1, sec: 0, tan: 0, s: 2.4 }, say: '$g$ 有斜率，离开 $a$ 一点点就不再是 0' },
      s1: { p: { tan: 0, s: 1.9 }, say: '同除以 $x-a$：两个高度变成两条割线的斜率' },
      s2: { from: { s: 1.9 }, p: { s: .3 }, ms: 1700, say: '两条割线各自倒向自己的切线' },
      flat: { p: { flat: 1, sec: 0, tan: 0 }, say: '两条在 0 处都躺平，斜率之比是 0 比 0' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [{ scene: 'flat', breaks: 'step-0', why: '第一步靠 $g\'(a)\\ne0$ 说差商在附近不为 $0$。$x^3$ 在 $0$ 处导数是 $0$，这句保号的话说不出来。' }],
    draw(g, v, H) {
      if (v.flat > .5) { const X = x => 2.2 + 1.55 * x, Y = y => .75 + 1.55 * y; H.axis(g, { y: .75, marks: [] }); H.t(g, 2.2, .75, '0', { dy: 17, dx: 12, al: 'c' }); H.par(g, t => [X(t), Y(t * t)], { from: -1.25, to: 1.25 }); H.par(g, t => [X(t), Y(t * t * t)], { from: -1.02, to: 1.16, c: 'sec' }); H.line(g, 2.2, .75, 0, { c: 'bad', w: 4.5, len: 52 }); H.dot(g, 2.2, .75, { c: 'bad', r: 7 }); H.t(g, 2.2, .75, '两条切线都是平的', { c: 'bad', al: 'c', dy: -22, size: 16 }); H.t(g, X(-1), Y(1), 'f = x^2', { dx: 14, dy: 0 }); H.t(g, X(-.85), Y(-.62), 'g = x^3', { c: 'sec', dx: 18, dy: 6 }); return; }
      const s = v.s, x = AX + s, y = LF.f(s), w = LF.g(s); H.axis(g, { marks: [[AX, 'a']] }); if (s > .4) H.t(g, x, 0, 'x', { dy: 17, al: 'c' });
      if (v.cone > .01) H.strip(g, AX - .8, AX + .8, { c: 'sec', fill: .15 * v.cone });
      H.fn(g, q => LF.f(q - AX), { from: .15, to: 4.4, w: 3.2, a: 1 - v.cone * .6 }); H.fn(g, q => LF.g(q - AX), { from: .15, to: 4.4, w: v.cone > .5 ? 4 : 3.2, c: 'sec' }); H.t(g, 4.1, LF.f(4.1 - AX), 'f', { al: 'c', dy: -17 }); H.t(g, 4.1, LF.g(4.1 - AX), 'g', { al: 'c', dy: 19, c: 'sec' });
      [[1.15, 'main'], [.5, 'main']].forEach(q => H.seg(g, AX - .6, -.6 * q[0], AX + 1.9, 1.9 * q[0], { c: q[1], w: 3, a: v.tan }));
      if (v.sec > .01) { [[y, 'ink'], [w, 'sec']].forEach(q => H.seg(g, AX, 0, x + .4, q[0] * (s + .4) / s, { c: q[1], w: 2, dash: true, a: v.sec })); H.seg(g, x - .03, 0, x - .03, y, { c: 'ink', w: 4, a: v.sec }); H.seg(g, x + .03, 0, x + .03, w, { c: 'sec', w: 4, a: v.sec }); H.dot(g, x, y, { r: H.pin ? 5.5 : 8.5, a: v.sec }); H.dot(g, x, w, { c: 'sec', r: 5.5, a: v.sec }); }
      if (v.tan > .5) { H.t(g, .1, 2.9, 'f/g = ' + H.num(y / w), { c: 'ink' }); H.t(g, .1, 2.4, 'f′(a)/g′(a) = 2.30', { c: 'main' }); } else if (v.sec > .5) { H.t(g, .1, 2.9, '割线斜率 ' + H.num(y / s), { size: 16 }); H.t(g, .1, 2.4, '割线斜率 ' + H.num(w / s), { c: 'sec', size: 16 }); H.t(g, .1, 1.9, '相除 ' + H.num(y / w), { c: 'main', size: 16 }); }
      if (v.cone > .5) [-.55, -.3, .3, .55].forEach(q => H.seg(g, AX + q, 0, AX + q, LF.g(q), { c: 'main', w: 4, a: v.cone }));
      H.dot(g, AX, 0, { r: 6 });
    }
  };

  /* ∞/∞ 型：拉远看，原点 O 和锚点 C 挤成一点 */
  const pf = t => .55 * t + 1.25 * Math.log(1 + t), pd = t => .55 + 1.25 / (1 + t), CG = 1.1;
  F['thm-lhopital-inf'] = {
    view: { x: [-.5, 4.45], y: [-.5, 2.95] },
    base: { q: .95, op: 1, cp: 1, xi: 0, dir: 1, rm: 0, kind: 0, hm: 1, rd: 1 },
    scenes: {
      far: { from: { q: .75 }, p: { q: .95 }, ms: 1500, knob: { p: 'q', min: .75, max: 2.6, step: .05, label: x => 'g(x) = ' + Math.round(Math.pow(10, x)) }, say: '把 $P$ 往远处推，$O$ 和 $C$ 挤到一起', read: (v, H) => { const R = Math.pow(10, v.q); return '$f/g=' + H.num(pf(R) / R) + '$，$f\'/g\'=' + H.num(pd(R)) + '$，都往 $0.55$ 走'; } },
      s1: { p: { q: .75, xi: 1, op: 0, dir: 0, rd: 0 }, say: '弦 $CP$ 平行于中间某一点的切线' },
      s2: { p: { q: .75, op: 1, dir: 0, rd: 0 }, say: '要的是 $OP$ 的斜率，手里有的是 $CP$ 的' },
      s3: { from: { q: .75 }, p: { q: 2.4, rd: 0 }, ms: 2600, say: '$C$ 定住不动，$P$ 跑远，两条弦合成一条' },
      stop: { p: { hm: 0, rm: 1, kind: 0, rd: 0 }, say: '绿线恒为 2，$f/g$ 却停在 2.64' },
      gz: { p: { hm: 0, rm: 1, kind: 1, rd: 0 }, say: '约分后绿线趋于 0，$f/g$ 却一直晃' },
      wild: { p: { hm: 0, rm: 1, kind: 2, rd: 0 }, say: '绿线越甩越大，$f/g=\\sin x$ 也停不下来' }
    },
    at: { stmt: 'far', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [
      { scene: 'stop', breaks: 'step-3', why: '锚点 $c$ 定好以后，要让 $|g(x)|$ 大到把 $f(c)$、$g(c)$ 冲淡。$\\arctan x$ 过不了 $\\frac\\pi2$，冲不掉。' },
      { scene: 'gz', breaks: 'step-1', why: '$g\'$ 含因子 $\\cos x$，走多远都还有零点，锚点上的柯西中值定理用不了。' },
      { scene: 'wild', breaks: 'step-3', why: '定锚点 $c$ 靠的是 $f\'/g\'$ 贴住 $A$。这里 $\\sin x+x\\cos x$ 越甩越大又反复过零，没有极限，也不趋于 $\\infty$，$c$ 定不下来。' }
    ],
    draw(g, v, H) {
      const m = v.hm;
      if (m > .01) {
        const R = Math.pow(10, v.q), k = 3.75 / R, X = t => t * k, Y = y => y * k * .72, P = [X(R), Y(pf(R))], C = [X(CG), Y(pf(CG))], A = .55 * .72;
        H.axis(g, { marks: [], a: m * .8 }); H.yaxis(g, { a: m * .8 }); H.t(g, 4.4, 0, 'g', { al: 'r', dy: 15, c: 'ink2', a: m }); H.t(g, 0, 2.65, 'f', { al: 'r', dx: -9, c: 'ink2', a: m });
        H.par(g, t => [X(t), Y(pf(t))], { from: .02, to: R * 1.12, w: 3.2, a: m });
        H.seg(g, 0, 0, 4.4, 4.4 * A, { c: 'third', dash: true, w: 2, a: m * v.dir }); H.t(g, 3.4, 3.4 * A, '斜率 A', { c: 'third', dy: 19, size: 16, a: m * v.dir * v.rd });
        H.seg(g, 0, 0, P[0], P[1], { c: 'main', w: 3, a: m * v.op }); H.seg(g, C[0], C[1], P[0], P[1], { c: 'sec', w: 3, a: m * v.cp });
        if (v.xi > .01) { const kk = (pf(R) - pf(CG)) / (R - CG), xi = 1.25 / (kk - .55) - 1; H.line(g, X(xi), Y(pf(xi)), kk * .72, { c: 'main', len: 56, w: 4, a: m * v.xi }); H.dot(g, X(xi), Y(pf(xi)), { c: 'main', r: 6, a: m * v.xi }); H.t(g, X(xi), Y(pf(xi)), 'ξ', { c: 'main', al: 'c', dy: -19, dx: -4, size: 19, a: m * v.xi }); }
        H.dot(g, 0, 0, { r: 5.5, a: m }); H.dot(g, C[0], C[1], { c: 'sec', r: 6, a: m }); H.dot(g, P[0], P[1], { r: 6.5, a: m });
        H.t(g, 0, 0, 'O', { al: 'r', dx: -7, dy: 13, a: m }); H.t(g, C[0], C[1], 'C', { c: 'sec', dx: C[0] > .35 ? 6 : -4, al: C[0] > .35 ? 'l' : 'c', dy: C[0] > .35 ? 15 : -18, a: m }); H.t(g, P[0], P[1], 'P', { dy: -17, al: 'c', a: m });
        if (v.rd > .01) { H.t(g, .5, 2.7, 'OP 斜率 = f/g = ' + H.num(pf(R) / R), { c: 'main', size: 16, a: m * v.rd }); H.t(g, 2.5, .5, 'A = 0.55', { c: 'third', size: 16, a: 0 }); }
      }
      if (v.rm > .01) {
        const a = v.rm, kd = Math.round(v.kind), n = ['stop', 'can8', 'fly'][kd], q = RG[n]; H.seg(g, g.x0, kd ? q.Y(0) : -.28, g.x1, kd ? q.Y(0) : -.28, { w: 1.3, a: a * .8 }); H.t(g, 4.4, kd === 2 ? -.42 : kd ? q.Y(0) : -.28, 'x 往右趋于 +∞', { al: 'r', dy: kd === 1 ? 17 : kd ? 0 : -12, size: 15, c: 'ink2', a }); ratio(g, H, n, a, { bad: 1, thin: kd === 2 });
        if (kd === 0) { H.t(g, 4.4, q.Y(2.64), 'f/g 趋于 2 + 2/π', { c: 'bad', al: 'r', dy: -17, a }); H.t(g, 4.4, q.Y(2), 'f′/g′ = 2', { c: 'third', al: 'r', dy: 18, a }); }
        if (kd === 1) { H.t(g, .1, 2.55, 'f/g', { c: 'bad', a, dy: -4 }); H.t(g, .1, q.Y(0), 'f′/g′，趋于 0', { c: 'third', dy: 34, a }); }
        if (kd === 2) { H.t(g, .1, 2.5, 'f/g = sin x', { c: 'bad', up: true, a }); H.t(g, .1, 2.05, 'f′/g′', { c: 'third', a }); }
      }
    }
  };

  /* 充分不必要：导数之比乱跳，原来的比值照样安静 */
  F['prop-s32-not-necessary'] = {
    view: { x: [-.05, 4.5], y: [-.25, 3.1] }, base: { a: 1, b: 0 },
    scenes: {
      a: { p: {}, say: '绿线跳个不停，黄线自己走到了 1' }, s0: { p: {}, say: '$f\'/g\'$ 在 0 和 2 之间来回，$f/g$ 收到 1' }, b: { p: { a: 0, b: 1 }, say: '靠近 0 时绿线狂甩，黄线安静地归 0' }
    },
    at: { stmt: 'a', 'step-0': 's0', 'step-1': 'b' },
    draw(g, v, H) {
      const A = RG.na, B = RG.nb; H.seg(g, .3, A.Y(1), 4.45, A.Y(1), { dash: true, a: v.a }); H.seg(g, g.x0, A.Y(0), g.x1, A.Y(0), { a: v.a, w: 1.3 }); ratio(g, H, 'na', v.a); H.t(g, .22, A.Y(1), '1', { al: 'r', a: v.a }); H.t(g, 1.05, 2.85, 'f/g = 1 + sin x / x', { c: 'main', a: v.a, up: true, size: 16 }); H.t(g, 4.4, 2.85, 'f′/g′ = 1 + cos x', { c: 'third', al: 'r', a: v.a, up: true, size: 16 }); H.t(g, 4.4, A.Y(0), 'x 往右趋于 +∞', { al: 'r', dy: 13, size: 15, c: 'ink2', a: v.a });
      H.seg(g, g.x0, B.Y(0), g.x1, B.Y(0), { a: v.b, w: 1.3 }); ratio(g, H, 'nb', v.b); H.dot(g, 2.2, B.Y(0), { c: 'main', r: 6, hollow: true, a: v.b }); H.t(g, .12, 2.8, 'f′/g′', { c: 'third', a: v.b }); H.t(g, .12, B.Y(0), 'f/g', { c: 'main', dy: -16, a: v.b });
    }
  };

  /* 增长阶梯：把画面拉远，谁慢谁就趴到地上 */
  const GS3 = [[x => Math.log(x), 'ln x', 'third'], [x => x * x, 'x^2', 'sec'], [x => Math.pow(2, x), '2^x', 'main']];
  F['prop-growth-scale'] = {
    view: { x: [-.15, 4.5], y: [-.35, 3.1] }, base: { X: 4, k: 0, L: 30, m: 0 },
    scenes: {
      race: { from: { X: 3 }, p: { X: 7 }, ms: 1600, knob: { p: 'X', min: 3, max: 16, step: .5, label: x => '看到 x = ' + x }, say: '拉远一点，慢的一个个趴到地上', read: v => { const a = v.X * v.X / Math.pow(2, v.X); return a > 1 ? '这时候 $x^2$ 还领先' : a === 1 ? '在 $x=4$ 打平，都是 16' : '$x^2$ 只剩 $2^x$ 的 ' + (a * 100).toFixed(a < .1 ? 1 : 0) + '%'; } },
      s0: { from: { L: 8 }, p: { k: 1, L: 200 }, ms: 2400, say: '$\\ln x$ 对 $\\sqrt x$：越远差得越多' },
      s2: { from: { L: 2 }, p: { k: 2, L: 9 }, ms: 2200, say: '$x$ 对 $1.8^x$：一次都追不上' }
    },
    at: { stmt: 'race', 'step-0': 's0', 'step-2': 's2' },
    draw(g, v, H) {
      const kd = Math.round(v.k), L = kd ? v.L : v.X, fs = kd === 1 ? [[x => Math.log(x), 'ln x', 'third'], [Math.sqrt, '√x', 'main']] : kd === 2 ? [[x => x, 'x', 'sec'], [x => Math.pow(1.8, x), '1.8^x', 'main']] : GS3, top = Math.max(...fs.map(f => f[0](L))), X = x => x / L * 3.75, Y = y => y / top * 2.7;
      H.axis(g, { marks: [] }); H.yaxis(g); H.t(g, 3.75, 0, String(Math.round(L * 10) / 10), { al: 'c', dy: 14, c: 'ink2' });
      const ys = fs.map(f => Y(f[0](L))); fs.forEach((f, i) => { const s0 = f[1] === 'ln x' ? .8 : .001; H.par(g, t => [X(s0 + (L - s0) * t), Y(f[0](s0 + (L - s0) * t))], { c: f[2], w: 3.2, n: 300 }); H.dot(g, 3.75, ys[i], { c: f[2], r: 5 }); });
      const ord = fs.map((f, i) => i).sort((a, b) => ys[a] - ys[b]); let last = -9; ord.forEach(i => { let y = Math.max(ys[i], last + .36); last = y; H.t(g, 3.75, y, fs[i][1], { c: fs[i][2], dx: 11, dy: y < .2 ? -9 : 0, up: fs[i][1] === 'ln x' }); });
    }
  };

  /* 只有断点说明 */
  F['cor-s32-repeated'] = { conds: [{ breaks: 'step-1', why: '求一次导后是 $\\frac{2x+3}{2x+1}$，分子分母都不趋于 $0$，不是未定式，法则不能再用。' }] };
  F['thm-s32-stolz'] = { conds: [{ breaks: 'step-2', why: '第一步只借它让 $y_N>0$，这里也成立。到这一步要靠 $y_n\\to+\\infty$ 把固定的 $K$ 冲淡。$y_n$ 只到 $1$，$K/y_n$ 留在那里消不掉。' }, { breaks: 'step-0', why: '去分母要 $y_{n+1}-y_n>0$。这里 $y$ 从 $m+m^2$ 掉回 $m+1$，差是负的，不等号得反过来。' }] };

  // 换“第几张图”的参数不做补间，免得中途闪过别的图
  const snap = (id, p) => { const f = F[id]; for (const k in f.scenes) { const s = f.scenes[k]; if (!s.seq) s.from = Object.assign({ [p]: s.p && p in s.p ? s.p[p] : f.base[p] }, s.from); } };
  snap('thm-lhopital-00', 'kind'); snap('thm-lhopital-inf', 'kind'); snap('prop-growth-scale', 'k');
})();

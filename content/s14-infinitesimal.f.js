/* 主图：1.4 无穷小与无穷大。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, PI = Math.PI, S = Math.sin, abs = Math.abs, min = Math.min, max = Math.max;
  const reach = (f, A, e, x0, s, m) => { let d = 0; const st = .004; while (d < m && abs(f(x0 + s * (d + st)) - A) < e) d += st; return min(d, m); };
  const both = (f, A, e, x0, m) => min(reach(f, A, e, x0, 1, m), reach(f, A, e, x0, -1, m));
  // 能拖的点：圆点加两个小箭头，v 上下，h 左右
  function grip(g, H, x, y, dir, c, s, q) {
    q = q || {}; H.dot(g, x, y, { c, r: H.pin ? 6 : 8, a: q.a, hollow: q.hollow }); if (H.pin || !s.drag) return; const k = g.ctx, X = g.X(x), Y = g.Y(y); k.save(); k.globalAlpha = (q.a == null ? 1 : q.a) * .9; k.fillStyle = H.col(c);
    [-1, 1].forEach(t => { k.beginPath(); if (dir === 'v') { k.moveTo(X, Y + t * 19); k.lineTo(X - 5, Y + t * 13); k.lineTo(X + 5, Y + t * 13); } else { k.moveTo(X + t * 19, Y); k.lineTo(X + t * 13, Y - 5); k.lineTo(X + t * 13, Y + 5); } k.closePath(); k.fill(); }); k.restore();
  }
  function epsBand(g, H, A, e, a, q) { q = q || {}; const c = q.c || 'sec'; H.band(g, A - e, A + e, { c, fill: .2, a }); [A - e, A + e].forEach(y => H.seg(g, g.x0, y, g.x1, y, { c, w: 1.7, a })); }

  /* 无穷小：ε 压到多小都关得住；常数再小，迟早出局 */
  const Z0 = 2.1, zf = x => { const d = x - Z0; return .6 * d + .13 * d * d; }, ZC = .72;
  F['def-infinitesimal'] = {
    view: { x: [-.25, 4.35], y: [-1.4, 1.95] },
    base: { eps: .5 },
    grab: { p: 'eps', at: v => [.45, v.eps], range: [.1, 1.4], set: (x, y) => y },
    scenes: { eps: { from: { eps: 1.25 }, p: { eps: .5 }, ms: 2200, drag: true, say: '往下压 ε：曲线总能进带，常数早晚出局', read: v => v.eps > ZC ? 'ε 还大，常数暂时混在带里' : `常数出局；曲线在 $\\delta=${(Math.floor(both(zf, 0, v.eps, Z0, 2) * 100) / 100).toFixed(2)}$ 以内照样在带里` } },
    at: { stmt: 'eps' },
    draw(g, v, H, s) {
      const e = v.eps, d = both(zf, 0, e, Z0, 2), out = e <= ZC;
      epsBand(g, H, 0, e, 1); H.rect(g, Z0 - d, -e, Z0 + d, e, { c: 'main', fill: .2, line: false }); [-d, d].forEach(t => H.seg(g, Z0 + t, -e, Z0 + t, e, { c: 'main', dash: true, w: 1.5 })); H.axis(g, { marks: [[Z0, 'x_0']] });
      H.seg(g, g.x0, ZC, g.x1, ZC, { c: 'third', w: 3, a: out ? .55 : 1 }); H.t(g, 1.25, ZC, out ? '常数，出局' : '常数', { dy: -15, c: 'third' });
      H.fn(g, zf); H.fn(g, zf, { from: Z0 - d, to: Z0 + d, c: 'main', w: 5 }); H.dot(g, Z0, 0, { hollow: true, c: 'main', r: 6 });
      H.t(g, .45, e, 'ε', { dx: 24, dy: -13, c: 'sec', size: 19 }); H.t(g, .45, -e, '−ε', { dx: 22, dy: 14, c: 'sec' }); H.t(g, g.x1 - .55, zf(3.8), 'f(x)', { al: 'r', dx: -18, dy: 0 }); grip(g, H, .45, e, 'v', 'sec', s);
    }
  };

  /* f = A + α：把曲线整条往下移 A，剩下的就是 α */
  const MA = 1.75, ma = x => { const d = x - Z0; return .5 * d + .1 * d * d * d - .06 * d * d; };
  F['thm-limit-infinitesimal'] = {
    view: { x: [-.25, 4.35], y: [-1.15, 3.2] },
    base: { tx: .8, up: 1, dn: 1, bar: 1, mv: 0, mvA: 0, near: 0 },
    grab: { p: 'tx', at: v => [v.tx, MA + ma(v.tx)], range: [.3, 3.45] },
    scenes: {
      gap: { from: { tx: .45 }, p: { tx: 3.05 }, ms: 2200, drag: true, say: '拖动 x，曲线离 A 多远，α 就有多大' },
      down: { from: { mv: 0 }, p: { dn: 0, bar: 0, mvA: 1, mv: 1 }, ms: 1800, say: '整条往下移 A，趋于 A 就成了趋于 0' },
      upp: { from: { mv: 1 }, p: { up: 0, bar: 0, mvA: 1, mv: 0 }, ms: 1800, say: '抬回去 A，趋于 0 又成了趋于 A' }
    },
    at: { stmt: 'gap', 'step-0': 'down', 'step-1': 'upp' },
    draw(g, v, H, s) {
      const x = v.tx, a = ma(x), f = t => MA + ma(t), k = MA * (1 - v.mv); H.axis(g, { marks: [[Z0, 'x_0']] }); H.seg(g, g.x0, MA, g.x1, MA, { c: 'sec', dash: true, w: 1.8 }); H.seg(g, Z0, 0, Z0, MA, { c: 'ink2', dash: true, a: .6 });
      H.fn(g, f, { a: v.up * (v.mvA > .5 ? .35 : 1) }); H.fn(g, ma, { c: 'third', a: v.dn * (v.mvA > .5 ? .35 : 1) }); H.t(g, g.x1, f(3.9), 'f(x)', { al: 'r', dx: -42, dy: -12, a: v.up }); H.t(g, g.x1, ma(3.6), 'α(x)', { al: 'r', dx: -8, dy: 22, c: 'third', a: v.dn }); H.t(g, g.x0, MA, 'A', { dx: 8, dy: -14, c: 'sec', size: 19 });
      if (v.mvA > .01) { H.fn(g, t => ma(t) + k, { c: 'main', w: 4, a: v.mvA }); [.4, 1.2, 3, 3.6].forEach(t => H.arrow(g, t, ma(t) + (v.up > .5 ? MA : 0), t, ma(t) + k, { c: 'main', w: 1.6, a: v.mvA * .8 })); H.dot(g, Z0, k, { hollow: true, c: 'main', r: 6, a: v.mvA }); }
      if (v.bar > .01) { H.seg(g, x, MA, x, MA + a, { c: 'main', w: 5, a: v.bar }); H.seg(g, x, 0, x, a, { c: 'main', w: 5, a: v.bar }); H.seg(g, x, min(MA, MA + a), x, max(0, a), { c: 'main', dash: true, a: v.bar * .5 }); H.dot(g, Z0, MA, { hollow: true, r: 6 }); H.dot(g, Z0, 0, { hollow: true, c: 'third', r: 5.5 }); H.dot(g, x, a, { c: 'main', r: 5, a: v.bar }); grip(g, H, x, MA + a, 'h', 'main', s, { a: v.bar }); if (abs(a) > .25) H.t(g, x, MA + a / 2, 'α', { dx: 11, c: 'main', a: v.bar, size: 19 }); }
    }
  };

  /* 无穷小的运算：乱晃的 sin(1/x) 乘上 x，被两条斜线夹扁 */
  const AX = 1.98, spin = (g, H, amp, q) /* x 轴一格是 1/3，所以是 sin(3/X) */ => { q = q || {}; [1, -1].forEach(s => H.par(g, u => { const t = 3 / 2.4 + u * 75, x = s * 3 / t; return [Z0 + x, amp(x) * S(3 / x)]; }, Object.assign({ n: 2200, w: 2.2 }, q))); };
  F['thm-infinitesimal-ops'] = {
    view: { x: [-.25, 4.35], y: [-1.6, 1.75] },
    base: { sq: 1, wave: 1, lines: 1, two: 0, epsM: 0, pr: 0, stack: 0, N: 7, rec: 0 },
    scenes: {
      squash: { from: { sq: 0 }, p: { sq: 1 }, ms: 2200, say: '$\\sin\\frac1x$ 一直晃，乘上 $x$ 就被压进两条线里' },
      add: { from: { two: 0 }, p: { wave: 0, lines: 0, two: 1 }, say: '两个误差各占半条带，加起来出不了整条带' },
      mul: { p: { sq: 1, lines: 1, epsM: 1 }, say: '晃得再凶也不超过 M 倍的 α，α 先压到 ε/M' },
      prod: { p: { wave: 0, lines: 0, pr: 1 }, say: 'β 自己不到 1，乘上它，α 只会更矮' },
      many: { from: { N: 1 }, p: { wave: 0, lines: 0, stack: 1, N: 9 }, ms: 2400, say: '砖越来越薄，块数越来越多，总高一直是 1' },
      unb: { p: { wave: 0, lines: 0, rec: 1 }, say: '$\\alpha=x$ 往 0 缩，$u=\\frac1x$ 冲没影，乘积不动' }
    },
    at: { stmt: 'squash', 'step-0': 'add', 'step-1': 'mul', 'step-2': 'prod' },
    conds: [
      { scene: 'many', breaks: 'step-0', why: '归纳法只管得了固定的 $k$ 个。这里个数跟着 $n$ 一起涨，$n$ 一超过 $k$ 就管不到了。' },
      { scene: 'unb', breaks: 'step-1', why: '$u=\\frac1x$ 在 $0$ 旁边没有界，$M$ 找不出来，$\\frac\\varepsilon M$ 也就无从谈起。' }
    ],
    draw(g, v, H) {
      if (v.stack < .5) H.axis(g, { marks: v.rec > .5 || v.wave > .5 ? [] : [[Z0, 'x_0']] });
      if (v.wave > .01) {
        const amp = x => (1 - v.sq) + v.sq * x * .72; if (v.epsM > .01) { epsBand(g, H, 0, .5, v.epsM); H.rect(g, Z0 - .5 / .72, -1.5, Z0 + .5 / .72, 1.6, { c: 'main', fill: .14, line: false, a: v.epsM }); [-1, 1].forEach(t => H.seg(g, Z0 + t * .5 / .72, -1.5, Z0 + t * .5 / .72, 1.6, { c: 'main', dash: true, w: 1.5, a: v.epsM })); H.t(g, g.x1, .5, 'ε', { al: 'r', dx: -8, dy: -13, c: 'sec', a: v.epsM, size: 19 }); H.t(g, Z0 + .5 / .72, -1.3, 'δ', { dx: 8, c: 'main', a: v.epsM, size: 19 }); }
        if (v.sq < .99) { [-1, 1].forEach(t => H.seg(g, g.x0, t, g.x1, t, { c: 'ink2', dash: true, a: 1 - v.sq })); } [-1, 1].forEach(t => H.fn(g, x => t * .72 * abs(x - Z0), { c: 'sec', w: 2.4, a: v.lines * v.sq }));
        spin(g, H, amp, { c: 'main', a: v.wave }); if (v.sq < .5) H.rect(g, Z0 - 3 / 75, -1, Z0 + 3 / 75, 1, { c: 'main', fill: 1, line: false }); H.t(g, 3.85, .72 * 1.75, v.epsM > .5 ? 'M|α|' : '|x|', { dx: -6, dy: -16, al: 'r', c: 'sec', a: v.lines * v.sq }); H.t(g, 3.85, -.72 * 1.75, v.epsM > .5 ? '−M|α|' : '−|x|', { dx: -10, dy: 14, al: 'r', c: 'sec', a: v.lines * v.sq * (v.epsM > .5 ? 0 : 1) }); H.t(g, g.x0, 0, v.epsM > .5 ? 'uα' : 'x sin(1/x)', { dx: 14, dy: v.epsM > .5 ? 34 : 17, c: 'main', a: v.sq > .9 ? 1 : 0 }); H.t(g, Z0, 0, '0', { dy: 17, dx: 12, al: 'c', c: 'ink2', a: v.sq * (1 - v.epsM) });
      }
      if (v.two > .01) {
        const al = x => .42 * (x - Z0) + .05 * (x - Z0) * (x - Z0), be = x => .3 * (x - Z0) - .1 * Math.pow(x - Z0, 2), sm = x => al(x) + be(x), e = .9, d = min(both(al, 0, e / 2, Z0, 2), both(be, 0, e / 2, Z0, 2)); epsBand(g, H, 0, e, v.two); H.band(g, -e / 2, e / 2, { c: 'sec', fill: .2, a: v.two }); [-1, 1].forEach(t => H.seg(g, g.x0, t * e / 2, g.x1, t * e / 2, { c: 'sec', dash: true, a: v.two }));
        H.rect(g, Z0 - d, -1.45, Z0 + d, 1.6, { c: 'main', fill: .1, line: false, a: v.two }); H.fn(g, al, { c: 'third', w: 2.6, a: v.two }); H.fn(g, be, { w: 2.6, a: v.two }); H.fn(g, sm, { from: Z0 - d, to: Z0 + d, c: 'main', w: 4.6, a: v.two }); H.t(g, g.x0, e, 'ε', { dx: 8, dy: -13, c: 'sec', a: v.two, size: 19 }); H.t(g, g.x0, e / 2, 'ε/2', { dx: 8, dy: -13, c: 'sec', a: v.two });
        H.t(g, 3.75, al(3.75), 'α', { al: 'r', dx: -8, dy: -16, c: 'third', a: v.two, size: 19 }); H.t(g, g.x1, be(4.1), 'β', { al: 'r', dx: -10, dy: 16, a: v.two, size: 19 }); H.t(g, Z0 - d, sm(Z0 - d), 'α+β', { dx: -8, dy: 12, al: 'r', c: 'main', a: v.two }); H.dot(g, Z0, 0, { hollow: true, c: 'main', r: 6, a: v.two });
      }
      if (v.pr > .01) {
        const al = x => .36 * (x - Z0), be = x => .72 * (x - Z0) - .06 * Math.pow(x - Z0, 3), d = 1 / .69; H.rect(g, Z0 - d, -1.45, Z0 + d, 1.6, { c: 'main', fill: .1, line: false, a: v.pr }); [-1, 1].forEach(t => H.seg(g, g.x0, t, g.x1, t, { c: 'ink2', dash: true, a: v.pr })); H.fn(g, al, { c: 'third', w: 2.6, a: v.pr }); H.fn(g, be, { c: 'sec', w: 2.6, a: v.pr }); H.fn(g, x => al(x) * be(x), { from: Z0 - d, to: Z0 + d, c: 'main', w: 4.6, a: v.pr });
        H.t(g, g.x0, 1, '1', { dx: 8, dy: -13, c: 'ink2', a: v.pr }); H.t(g, g.x0, -1, '−1', { dx: 8, dy: 14, c: 'ink2', a: v.pr }); H.t(g, g.x1, al(4.35), 'α', { al: 'r', dx: -10, dy: 20, c: 'third', a: v.pr, size: 19 }); H.t(g, Z0 - 1.15, be(Z0 - 1.15), 'β', { dx: 12, dy: 12, c: 'sec', a: v.pr, size: 19 }); H.t(g, Z0 - 1.05, al(Z0 - 1.05) * be(Z0 - 1.05), 'αβ', { dx: 0, dy: -18, al: 'c', c: 'main', a: v.pr }); H.dot(g, Z0, 0, { hollow: true, c: 'main', r: 6, a: v.pr });
      }
      if (v.stack > .01) {
        const b = -1.1, u = 2.05, N = Math.round(v.N), w = 4.1 / 9; H.axis(g, { y: b, a: v.stack }); H.seg(g, g.x0, b + u, g.x1, b + u, { c: 'bad', dash: true, w: 2, a: v.stack }); H.t(g, g.x1, b + u, '和 = 1，不去 0', { al: 'r', dx: -8, dy: -16, c: 'bad', a: v.stack });
        for (let n = 1; n <= N; n++) { const x = (n - 1) * w + .02; for (let i = 0; i < n; i++) H.rect(g, x, b + u * i / n + g.py, x + w * .74, b + u * (i + 1) / n - g.py, { c: i ? 'ink2' : 'main', fill: i ? .25 : .85, w: 1, a: v.stack }); H.t(g, x + w * .37, b, '' + n, { dy: 15, al: 'c', c: 'ink2', a: v.stack, size: 15 }); }
        H.t(g, w * 1.2, b + u, '一块高 1/n', { dx: 0, dy: -16, c: 'main', a: v.stack });
      }
      if (v.rec > .01) {
        const L = f => x => f((x - Z0) / .8) * .8, o = v.rec; H.fn(g, L(t => t), { c: 'third', w: 2.6, a: o }); [-1, 1].forEach(k => H.fn(g, x => (x - Z0) * k > .02 ? L(t => 1 / t)(x) : NaN, { c: 'sec', w: 2.6, a: o, steep: true })); H.seg(g, g.x0, .8, g.x1, .8, { c: 'bad', w: 4, a: o }); H.dot(g, Z0, .8, { hollow: true, c: 'bad', r: 6.5, a: o }); H.dot(g, Z0, 0, { hollow: true, c: 'third', a: o });
        H.t(g, Z0, 0, '0', { dx: 13, dy: 16, c: 'ink2', a: o }); H.t(g, g.x0, .8, 'uα = 1', { dx: 10, dy: -17, c: 'bad', a: o }); H.t(g, Z0 + 1.35, 1.35, 'α = x', { dx: 12, dy: 8, c: 'third', a: o }); H.t(g, Z0 + .42, 1.52, 'u = 1/x', { dx: 7, dy: -6, c: 'sec', a: o });
      }
    }
  };

  /* 无穷大：报一个高度 M，附近的图像全在它上面 */
  const IK = .62, ih = x => IK / Math.pow(x - Z0, 2);
  F['def-infinity'] = {
    view: { x: [-.25, 4.35], y: [-.85, 4.6] },
    base: { M: 2 },
    grab: { p: 'M', at: v => [.5, v.M], range: [.5, 4.1], step: .1, set: (x, y) => y },
    scenes: { raise: { from: { M: .7 }, p: { M: 2.3 }, ms: 2000, drag: true, say: '往上抬 M，δ 缩一缩，图像照样在它上面', read: v => `$M=${v.M.toFixed(1)}$，$\\delta=${(Math.floor(Math.sqrt(IK / v.M) * 100) / 100).toFixed(2)}$ 以内全高过 $M$` } },
    at: { stmt: 'raise' },
    draw(g, v, H, s) {
      const d = Math.sqrt(IK / v.M); H.rect(g, g.x0, v.M, g.x1, g.y1, { c: 'sec', fill: .16, line: false }); H.seg(g, g.x0, v.M, g.x1, v.M, { c: 'sec', w: 2.2 }); H.rect(g, Z0 - d, 0, Z0 + d, g.y1, { c: 'main', fill: .13, line: false }); [-d, d].forEach(t => H.seg(g, Z0 + t, 0, Z0 + t, g.y1, { c: 'main', dash: true, w: 1.5 }));
      H.axis(g, { marks: [[Z0, 'x_0']] }); H.seg(g, Z0 - d, 0, Z0 + d, 0, { c: 'main', w: 5 }); H.dot(g, Z0, 0, { hollow: true, c: 'main', r: 5 });
      [-1, 1].forEach(t => { H.fn(g, x => (x - Z0) * t > .05 ? ih(x) : NaN, { steep: true }); H.fn(g, ih, { from: Z0 + t * .1, to: Z0 + t * d, c: 'main', w: 5, steep: true }); });
      H.t(g, .5, v.M, 'M', { dx: 24, dy: -14, c: 'sec', size: 19 }); H.t(g, Z0 + d, 0, 'δ', { dy: 17, dx: d / g.px < 24 ? 10 : 0, al: 'c', c: 'main', size: 19 }); H.t(g, 3.7, ih(3.7), 'f(x)', { dy: -20, al: 'c' }); grip(g, H, .5, v.M, 'v', 'sec', s);
    }
  };

  /* 无穷大和无穷小互倒：同一个 δ，一个飞出 M，一个缩进 1/M */
  F['thm-s14-reciprocal'] = {
    view: { x: [-.25, 4.35], y: [-.85, 3.9] },
    base: { M: 2, on: 1, zero: 0 },
    grab: { p: 'M', at: v => [.5, v.M], range: [1.15, 3.5], set: (x, y) => y },
    scenes: {
      pair: { from: { M: 1.2 }, p: { M: 2 }, ms: 1900, drag: true, say: '往上抬 M，倒数那条就被压到 1/M 下面' },
      zero: { p: { on: 0, zero: 1 }, say: '它一路踩着 0 过来，踩到的地方没有倒数' }
    },
    at: { stmt: 'pair' },
    conds: [{ scene: 'zero', breaks: 'step-2', why: '在 $x=\\frac1{k\\pi}$ 处 $f=0$，$0<|f(x)|$ 不成立，$\\frac1f$ 没定义，更别说大过 $M$。' }],
    draw(g, v, H, s) {
      const u = 1.05, d = u / v.M, o = v.on; H.axis(g, { marks: v.zero > .5 ? [] : [[Z0, 'x_0']], y: 0 });
      if (o > .01) {
        H.rect(g, g.x0, v.M, g.x1, g.y1, { c: 'sec', fill: .14, line: false, a: o }); H.rect(g, g.x0, 0, g.x1, 1 / v.M, { c: 'third', fill: .2, line: false, a: o }); H.seg(g, g.x0, v.M, g.x1, v.M, { c: 'sec', w: 2, a: o }); H.seg(g, g.x0, 1 / v.M, g.x1, 1 / v.M, { c: 'third', w: 2, a: o }); [-d, d].forEach(t => H.seg(g, Z0 + t, 0, Z0 + t, g.y1, { c: 'main', dash: true, w: 1.6, a: o })); H.seg(g, Z0 - d, 0, Z0 + d, 0, { c: 'main', w: 5, a: o });
        [-1, 1].forEach(t => H.fn(g, x => (x - Z0) * t > .03 ? u / abs(x - Z0) : NaN, { c: 'sec', steep: true, a: o })); H.fn(g, x => abs(x - Z0) / u, { c: 'third', a: o }); H.dot(g, Z0, 0, { hollow: true, c: 'third', r: 6, a: o });
        H.t(g, .5, v.M, 'M', { dx: 24, dy: -14, c: 'sec', size: 19, a: o }); H.t(g, g.x1, 1 / v.M, '1/M', { al: 'r', dx: -8, dy: -13, c: 'third', a: o }); H.t(g, Z0 + d, 0, 'δ', { dy: 17, al: 'c', dx: 6, c: 'main', size: 19, a: o }); H.t(g, Z0 + u / 3.2, 3.2, 'f', { dx: 14, dy: -6, c: 'sec', size: 19, a: o }); H.t(g, 3.85, 1.75 / u, '1/f', { dx: -8, dy: -12, al: 'r', c: 'third', a: o }); grip(g, H, .5, v.M, 'v', 'sec', s, { a: o });
      }
      if (v.zero > .01) {
        const k = 1.35, c0 = 1.55; H.rect(g, g.x0, g.y0, g.x1, g.y1, { c: 'bg', fill: v.zero, line: false }); H.axis(g, { y: c0, a: v.zero }); [1, -1].forEach(q => H.par(g, u => { const t = 3 / 2.4 + u * 75, x = q * 3 / t; return [Z0 + x, c0 + k * x * S(3 / x)]; }, { n: 2200, w: 2.4, a: v.zero })); for (let i = 14; i >= 1; i--) [-1, 1].forEach(q => H.dot(g, Z0 + q * 3 / (i * PI), c0, { c: 'bad', r: i < 5 ? 6 : 4, a: v.zero }));
        H.t(g, Z0 + 3 / PI, c0, '1/π', { dy: 19, al: 'c', c: 'bad', a: v.zero }); H.t(g, g.x0, c0 - 1.35, 'x sin(1/x)', { dx: 12, a: v.zero }); H.t(g, Z0, c0 - 1.35, '红点处 f = 0', { dx: 24, c: 'bad', a: v.zero });
      }
    }
  };

  /* 无穷小的比较：对着 0 放大，看谁先趴平 */
  const zw = z => 1.5 / Math.pow(2, z), times = z => { const k = Math.pow(2, z); return k < 10 ? k.toFixed(k < 3 ? 1 : 0) : Math.round(k); };
  F['def-infinitesimal-order'] = {
    view: { x: [-.1, 1.22], y: [-.17, 1.22] },
    base: { z: 0 },
    scenes: { zoom: { from: { z: 0 }, p: { z: 1.5 }, ms: 2200, say: '拉滑杆对着 0 放大，看谁贴上 $x$，谁趴平', knob: { p: 'z', min: 0, max: 6, step: .1, label: z => '放大 ' + times(z) + ' 倍' }, read: v => `$x^2$ 是 $x$ 的 ${Math.round(zw(v.z) * 100)}%，$\\sin x$ 是 $x$ 的 ${(S(zw(v.z)) / zw(v.z) * 100).toFixed(v.z > 2 ? 1 : 0)}%` } },
    at: { stmt: 'zoom' },
    draw(g, v, H) {
      const w = zw(v.z), f = [t => t, t => S(t * w) / w, t => t * t * w, t => t < 0 ? NaN : Math.sqrt(t * w) / w]; H.axis(g, { marks: [] }); H.yaxis(g, {}); H.seg(g, 1, 0, 1, 1.2, { dash: true, c: 'ink2', a: .7 });
      H.fn(g, f[3], { from: 0, c: 'third', w: 2.8, steep: true }); H.fn(g, f[0], { from: 0, w: 3.4 }); H.fn(g, f[1], { from: 0, c: 'sec', w: 3 }); H.fn(g, f[2], { from: 0, c: 'main', w: 4 });
      H.dot(g, 1, f[0](1), { r: 5 }); H.dot(g, 1, f[1](1), { c: 'sec', r: 5 }); if (f[2](1) < 1.3) H.dot(g, 1, f[2](1), { c: 'main', r: 6.5 }); if (f[3](1) < 1.15) H.dot(g, 1, f[3](1), { c: 'third', r: 5 }); H.dot(g, 0, 0, { r: 5 }); H.t(g, 0, 0, '0', { dy: 17, dx: -4, al: 'r', c: 'ink2' });
      const y1 = f[1](1), y2 = f[2](1), near = abs(1 - y1) / g.py < 22; H.t(g, 1, 1, 'x', { dx: 14, dy: near ? -12 : -2, size: 20 }); H.t(g, 1, y1, 'sin x', { dx: 14, dy: near ? 10 : 4, c: 'sec' }); H.t(g, .68, f[2](.68), 'x^2', { dx: 12, dy: f[2](.68) / g.py > 26 ? 11 : -15, c: 'main', size: 20 });
      const t3 = min(.9, .92 * .92 * w); H.t(g, t3, min(1.02, f[3](t3)), '√x', { dx: w > .7 ? -10 : 12, dy: w > .7 ? -14 : -2, al: w > .7 ? 'r' : 'l', c: 'third' });
    }
  };

  /* 等价就是“差比自己小得多”：放大以后 sin x 的差没了，1.5x 的差还在 */
  F['thm-equiv-iff'] = {
    view: { x: [-.1, 1.3], y: [-.17, 1.62] },
    base: { z: 0, other: 1, swap: 0 },
    scenes: {
      zoom: { from: { z: 0 }, p: { z: 1.4 }, ms: 2400, say: '放大看差：$\\sin x$ 的差缩没了，$1.5x$ 的还在', knob: { p: 'z', min: 0, max: 5, step: .1, label: z => '放大 ' + times(z) + ' 倍' } },
      gap: { p: { z: .5, other: 0 }, say: '黄色这段是 $\\beta-\\alpha$，除以 $\\alpha$ 就是 $\\frac\\beta\\alpha-1$' },
      swap: { p: { z: .5, other: 0, swap: 1 }, say: '拿 $\\beta$ 当尺子量同一段差，也照样可忽略' }
    },
    at: { stmt: 'zoom', 'step-0': 'gap', 'step-1': 'swap' },
    draw(g, v, H) {
      const w = zw(v.z), b = t => S(t * w) / w, y = b(1); H.axis(g, { marks: [] }); H.yaxis(g, {}); H.area(g, t => t, 0, 1, { h: b, fill: .3 }); H.area(g, t => 1.5 * t, 0, 1, { h: t => t, c: 'third', fill: .13, a: v.other });
      H.fn(g, t => 1.5 * t, { from: 0, to: 1.05, c: 'third', w: 2.8, a: v.other }); H.fn(g, t => t, { from: 0, to: 1.15, w: 3.2 }); H.fn(g, b, { from: 0, to: 1.15, c: 'sec', w: 3 });
      H.seg(g, 1, 1, 1, y, { c: 'main', w: 6 }); H.seg(g, 1, 1, 1, 1.5, { c: 'third', w: 5, a: v.other * .8 }); H.seg(g, 1, 0, 1, y, { c: v.swap > .5 ? 'sec' : 'ink2', dash: v.swap < .5, w: v.swap > .5 ? 4 : 1.6 }); H.seg(g, .955, 0, .955, .955, { w: 4, a: 1 - v.swap - v.other });
      H.dot(g, 0, 0, { r: 5 }); H.t(g, 0, 0, '0', { dy: 17, dx: -4, al: 'r', c: 'ink2' }); const near = (1 - y) / g.py < 24; H.t(g, 1.15, 1.15, H.pin ? 'α' : 'α=x', { al: H.pin ? 'l' : 'c', dx: H.pin ? 8 : 0, dy: H.pin ? -4 : -14 }); H.t(g, 1.15, b(1.15), H.pin ? 'β' : 'sin x', { dx: H.pin ? 8 : -2, dy: 16, al: H.pin ? 'l' : 'c', c: 'sec' }); H.t(g, 1, 1.5, '1.5x', { dx: -12, dy: 0, al: 'r', c: 'third', a: v.other }); if (!near) H.t(g, 1, (1 + y) / 2, '差', { dx: -8, dy: 0, al: 'r', c: 'main' });
    }
  };

  /* 三角类等价：单位圆上，半弦、弧、切线段三条线挤成一条 */
  F['form-equiv-trig'] = {
    view: { x: [-.35, 1.6], y: [-.15, 1.1], eq: true }, pinView: { x: [-.8, 1.72], y: [-.15, 1.1], eq: true }, tall: 250,
    base: { t: .7, s: 1, a: 1, n: 1, m: 0, one: 0, par: 0, ax: 1, half: 0 },
    grab: { p: 't', at: v => [Math.cos(v.t), S(v.t)], range: [.06, .8], set: (x, y) => Math.atan2(max(y, .001), max(x, .01)) },
    scenes: {
      small: { from: { t: .8 }, p: { t: .6 }, ms: 2000, drag: true, say: '把角拖小，半弦、弧、切线段挤成一条', read: v => `$\\frac{\\sin x}x=${(S(v.t) / v.t).toFixed(3)}$，$\\frac{\\tan x}x=${(Math.tan(v.t) / v.t).toFixed(3)}$` },
      cos0: { p: { t: .7, n: .25, one: 1, half: 1 }, say: '黄的 1−cos x 不超过蓝的 x²/2，跟着到 0' },
      sin1: { from: { t: .78 }, p: { t: .5, n: .2 }, ms: 1300, say: '半弦比上弧，趋于 1' },
      tan2: { from: { t: .78 }, p: { t: .5, s: .3 }, ms: 1300, say: '切线段是半弦除以 cos x，也贴上弧' },
      cos3: { from: { par: 0 }, p: { t: .6, n: .15, one: 1, par: 1 }, ms: 1200, say: '虚线抛物线贴着圆，黄段就约是 x²/2' },
      asin4: { from: { t: .75 }, p: { t: .6, m: 1 }, ms: 1200, say: '换个读法：高是 x，弧就是 arcsin x' },
      atan5: { from: { t: .75 }, p: { t: .6, m: 2, s: .3 }, ms: 1200, say: '再换：切线段是 x，弧就是 arctan x' }
    },
    at: { stmt: 'small', 'step-0': 'cos0', 'step-1': 'sin1', 'step-2': 'tan2', 'step-3': 'cos3', 'step-4': 'asin4', 'step-5': 'atan5' },
    draw(g, v, H, s) {
      const t = v.t, c = Math.cos(t), y = S(t), T = Math.tan(t), m = Math.round(v.m), big = t > .34, L = m === 1 ? ['x', 'arcsin x', 'x/√(1−x^2)'] : m === 2 ? ['', 'arctan x', 'x'] : ['sin x', 'x', 'tan x'], arcOn = v.one < .5;
      H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.3, a: .8 }); H.ring(g, 0, 0, 1, { from: -.12, to: m ? t + .04 : 1.35, c: 'ink2', w: 1.6, a: .8 }); H.seg(g, 0, 0, 1, T, { c: 'ink', w: 2, a: .35 + .5 * v.n }); H.seg(g, 0, 0, c, y, { c: 'ink', w: 2.2 }); H.seg(g, 0, 0, 1, 0, { c: 'ink', w: 2.2 }); H.seg(g, 1, 0, 1, 1.05, { c: 'ink2', dash: true, a: .5 });
      H.seg(g, c, 0, c, y, { c: 'sec', w: 4.6, a: v.s }); H.seg(g, 1, 0, 1, T, { c: 'third', w: 4.6, a: v.n }); H.ring(g, 0, 0, 1, { from: 0, to: t, c: arcOn ? 'main' : 'ink', w: arcOn ? 5 : 3 });
      if (v.par > .01) H.par(g, u => { const Y = -.12 + 1.15 * u; return [1 - Y * Y / 2, Y]; }, { c: 'main', dash: true, w: 3, a: v.par });
      if (v.one > .01) { H.seg(g, c, 0, 1, 0, { c: 'main', w: 7, a: v.one }); H.t(g, (c + 1) / 2, 0, '1−cos x', { dy: v.half > .5 ? 0 : 19, dx: v.half > .5 ? 34 : 0, al: v.half > .5 ? 'l' : 'c', c: 'main', a: v.one }); }
      if (v.half > .01) { H.seg(g, 1 - t * t / 2, -.075, 1, -.075, { c: 'sec', w: 5, a: v.half }); H.t(g, 1 - t * t / 2, -.075, 'x^2/2', { dx: -9, dy: 2, al: 'r', c: 'sec', a: v.half }); }
      if (big) { H.t(g, c, y * .42, L[0], { dx: -9, al: 'r', c: 'sec', a: v.s > .5 ? 1 : 0, size: m === 1 ? 20 : 17 }); H.t(g, 1, T * .72, L[2], { dx: 10, c: 'third', a: v.n > .5 ? 1 : 0, size: m === 2 ? 20 : 17 }); }
      if (m) H.t(g, Math.cos(t * 1.18), S(t * 1.18), L[1], { dx: -14, dy: -16, al: 'r', c: 'main' }); else if (arcOn && big) H.t(g, c, y, '弧 x', { dx: -2, dy: -22, al: 'c', c: 'main', size: 18 });
      if (m) H.t(g, .24, 0, '', {}); else H.t(g, .2 * Math.cos(t / 2), .2 * S(t / 2), 'x', { dx: 6, dy: -1, c: 'ink2', a: big ? 1 : 0 }); if (!m && big) H.ring(g, 0, 0, .16, { from: 0, to: t, c: 'ink2', w: 1.6 });
      H.dot(g, 0, 0, { r: 4 }); H.dot(g, 1, 0, { r: 4 }); grip(g, H, c, y, 'h', 'ink', s);
    }
  };

  /* 等价替换：换完是另一条线，在 0 那一点却是同一个洞 */
  const RK = 5, r2 = x => Math.tan(2 * x) / S(5 * x), r1 = x => 2 * x / S(5 * x), rg = x => Math.tan(2 * x) / (2 * x), C2 = { k: 1.1, y: 2.1, s: 6.2, f: x => x > -.985 ? (Math.sqrt(1 + x) - 1 - x / 2) / (x * x) : NaN }, C3 = { k: 1.15, y: 0, s: 1.12, f: x => S(2 * x) / x };
  F['thm-equiv-replace'] = {
    view: { x: [-.25, 4.35], y: [-.62, 2.75] },
    base: { tx: 3.4, on: 1, mid: 0, lem: 0, flat: 1, dots: 0, add: 0, same: 0 },
    grab: { p: 'tx', at: v => [v.tx, 2 * r2((v.tx - Z0) / RK)], range: [.3, 3.95], set: x => abs(x - Z0) < .05 ? Z0 + .05 : x },
    scenes: {
      meet: { from: { tx: 3.9 }, p: { tx: 2.9, dots: 1 }, ms: 2000, drag: true, say: '拖动 x 往 0 靠，换前换后走到同一个数' },
      lem: { p: { lem: 1, flat: 0 }, say: '一个趋于 1，一个趋于 A，乘起来还是趋于 A' },
      num: { p: { mid: 1, flat: 0 }, say: '先换分子：$\\tan2x$ 换成 $2x$，洞没动' },
      den: { p: { mid: 1 }, say: '再换分母：$\\sin5x$ 换成 $5x$，洞还没动' },
      all: { p: {}, say: '两个一起换，还是同一个 2/5' },
      add: { p: { on: 0, flat: 0, add: 1 }, say: '加减里换一项，真值 −1/8 被换成了 0' },
      same: { p: { on: 0, flat: 0, same: 1 }, say: '只同阶就换，真值 2 被换成了 1' }
    },
    at: { stmt: 'meet', 'step-0': 'lem', 'step-1': 'num', 'step-2': 'den', 'step-3': 'all' },
    conds: [
      { scene: 'add', breaks: 'step-1', why: '$\\sqrt{1+x}-1$ 是加减的一项，当不成因子 $\\alpha$。只换这一项，不等于把 $\\alpha f$ 换成 $\\alpha^\\prime f$，这一步用不上。' },
      { scene: 'same', breaks: 'step-1', why: '$\\sin2x$ 和 $x$ 的比趋于 $2$，第一个因子趋于 $2$，引理要的是 $1$。' }
    ],
    draw(g, v, H, s) {
      const L = f => X => 2 * f((X - Z0) / RK), o = v.on; H.axis(g, { marks: o > .5 ? [[Z0, '0']] : [], y: v.add > .5 ? C2.y : 0 });
      if (o > .01) {
        H.fn(g, L(r2), { w: 3.2, a: o, c: v.lem > .5 ? 'main' : 'ink' }); H.fn(g, L(r1), { w: 2.8, c: v.lem > .5 ? 'third' : 'sec', a: o * max(v.mid, v.lem) }); H.fn(g, L(rg), { w: 2.8, c: 'sec', a: o * v.lem }); H.seg(g, g.x0, .8, g.x1, .8, { c: v.mid > .5 ? 'third' : 'sec', w: 3, a: o * v.flat });
        if (v.lem > .01) { H.dot(g, Z0, 2, { hollow: true, c: 'sec', r: 6, a: v.lem }); H.t(g, Z0, 2, 'g → 1', { dy: -17, al: 'c', c: 'sec', a: v.lem }); H.t(g, .3, L(r1)(.3), 'h', { dx: -4, dy: 16, al: 'c', c: 'third', a: v.lem, size: 19 }); H.t(g, .55, L(r2)(.55), 'gh', { dx: 12, dy: -10, c: 'main', a: v.lem, size: 19 }); }
        else { H.t(g, .5, L(r2)(.5), 'tan 2x / sin 5x', { dx: 14, dy: -8, a: o }); H.t(g, g.x1, .8, '2x / 5x', { al: 'r', dx: -8, dy: v.mid > .5 ? 18 : -14, c: v.mid > .5 ? 'third' : 'sec', a: o * v.flat }); H.t(g, .62, L(r1)(.62), '', {}); if (v.mid > .01) H.t(g, g.x1, .8, '2x / sin 5x', { al: 'r', dx: -8, dy: v.flat > .5 ? -13 : 8, c: 'sec', a: o * v.mid }); }
        H.dot(g, Z0, .8, { hollow: true, c: 'main', r: 7, a: o }); H.t(g, Z0, .8, v.lem > .5 ? 'A' : '2/5', { dy: 21, al: 'c', c: 'main', a: o, size: 18 });
        if (v.dots > .01) { const y = L(r2)(v.tx); H.seg(g, v.tx, .8, v.tx, y, { c: 'ink2', dash: true, a: v.dots }); H.dot(g, v.tx, .8, { c: 'sec', r: 6, a: v.dots }); grip(g, H, v.tx, y, 'h', 'ink', s, { a: v.dots }); }
      }
      [[v.add, C2, 0, -1 / 8, '换完：0', '真值 −1/8'], [v.same, C3, 1, 2, '换完：1', '真值 2']].forEach(q => {
        const a = q[0], C = q[1], Y = t => C.y + C.s * t; if (a < .01) return; H.fn(g, X => Y(C.f((X - Z0) / C.k)), { a }); H.seg(g, g.x0, Y(q[2]), g.x1, Y(q[2]), { c: 'bad', w: 3, a }); H.arrow(g, Z0, Y(q[3]), Z0, Y(q[2]) - Math.sign(q[2] - q[3]) * g.py * 7, { c: 'bad', w: 2.6, a }); H.dot(g, Z0, Y(q[3]), { hollow: true, c: 'main', r: 7, a }); H.dot(g, Z0, Y(q[2]), { hollow: true, c: 'bad', r: 6, a });
        H.t(g, g.x0, Y(q[2]), q[4], { dx: 12, dy: q[2] ? 16 : -15, c: 'bad', a }); H.t(g, Z0, Y(q[3]), q[5], { dy: q[2] ? -19 : 21, dx: q[2] ? 0 : 18, al: q[2] ? 'c' : 'l', c: 'main', a });
      }); H.t(g, Z0, C3.y, '0', { dy: 17, al: 'c', c: 'ink2', a: v.same }); H.t(g, Z0, C2.y, '0', { dy: -17, al: 'c', c: 'ink2', a: v.add });
    }
  };

  /* 和差替换：主部加起来还在，主部抵消掉就只剩零头 */
  const BL = 1.62;
  F['thm-s14-sum-replace'] = {
    view: { x: [-.2, 4.4], y: [-.35, 3.05] },
    base: { t: .8, sum: 1, dif: 0, slide: 1 },
    scenes: {
      sum: { from: { t: 1 }, p: { t: .7 }, ms: 1800, say: 'x 一小，黄的零头就没了，剩下正好两个 $x$', knob: { p: 't', min: .1, max: 1, step: .05, label: x => 'x = ' + x.toFixed(2) } },
      s0: { from: { t: .9 }, p: { t: .5 }, ms: 1500, say: '主部两块相加没抵消，零头比不过它' },
      cancel: { from: { slide: 0 }, p: { t: .8, sum: 0, dif: 1 }, ms: 1700, say: '两块 $x$ 对消干净，剩的全是被扔掉的零头' }
    },
    at: { stmt: 'sum', 'step-0': 's0' },
    conds: [{ scene: 'cancel', breaks: 'step-0', why: '$c=-1$，修正因子 $\\frac\\alpha\\beta+1\\to0$，换完的 $\\frac{\\alpha^\\prime}{\\beta^\\prime}+1$ 恒等于 $0$，它在分母上，比值写不出来。' }],
    draw(g, v, H) {
      const t = v.t, a = BL * Math.tan(t) / t, b = BL * S(t) / t, h = .46, bar = (x1, x2, y, c, q) => H.rect(g, x1, y, x2, y + h, Object.assign({ c, fill: .75, w: 1 }, q)), X0 = .72;
      const lab = (y, s2, c, q) => H.t(g, X0, y + h / 2, s2, Object.assign({ dx: -9, al: 'r', c, size: 15 }, q));
      bar(X0, X0 + BL, 2.42, 'sec'); bar(X0 + BL, X0 + a, 2.42, 'main'); lab(2.42, 'tan x', 'sec'); H.t(g, X0 + BL / 2, 2.42 + h / 2, 'x', { al: 'c' }); H.t(g, X0 + a, 2.42 + h / 2, '零头', { dx: 8, c: 'main', a: (a - BL) / g.px > 6 ? 1 : 0, size: 16 });
      bar(X0, X0 + b, 1.6, 'third'); H.rect(g, X0 + b, 1.6, X0 + BL, 1.6 + h, { c: 'main', fill: 0, w: 1.6 }); lab(1.6, 'sin x', 'third'); H.t(g, X0 + b / 2, 1.6 + h / 2, 'x', { al: 'c' });
      if (v.sum > .01) { const y = .5, o = v.sum; bar(X0, X0 + BL, y, 'sec', { a: o }); bar(X0 + BL, X0 + 2 * BL, y, 'third', { a: o }); const e = a + b - 2 * BL; bar(X0 + 2 * BL, X0 + 2 * BL + e, y, 'main', { a: o }); lab(y, '相加', 'ink', { a: o }); H.t(g, X0 + BL / 2, y + h / 2, 'x', { al: 'c', a: o }); H.t(g, X0 + BL * 1.5, y + h / 2, 'x', { al: 'c', a: o }); H.seg(g, X0, y - .16, X0 + 2 * BL, y - .16, { c: 'ink', w: 2, a: o }); H.t(g, X0 + BL, y - .16, '换完：2x', { dy: 16, al: 'c', a: o, size: 16 }); }
      if (v.dif > .01) { const y = .5, o = v.dif, k = v.slide; H.seg(g, X0 + b, 1.6, X0 + b, y, { c: 'bad', dash: true, a: o * k }); H.seg(g, X0 + a, 2.42, X0 + a, y, { c: 'bad', dash: true, a: o * k }); bar(X0, X0 + b, y, 'ink2', { a: o * (1 - .82 * k), fill: .35 }); bar(X0 + b, X0 + a, y, 'bad', { a: o }); lab(y, '相减', 'ink', { a: o }); H.t(g, X0 + a, y + h / 2, '约 x^3/2', { dx: 9, c: 'bad', a: o }); H.t(g, X0, y, '换完：x − x = 0，它没了', { dy: 19, c: 'bad', a: o, size: 16 }); }
      H.seg(g, X0, .3, X0, 2.98, { c: 'ink2', w: 1.4 });
    }
  };

  /* 无界不等于无穷大：峰一个比一个高，可总要回到 0 */
  const wx = x => x * S(x);
  F['prop-s14-infinity-unbounded'] = {
    view: { x: [-1.4, 27], y: [-29, 30] },
    base: { M: 12, far: 1, near: 0, peaks: 1, zeros: 1 },
    grab: { p: 'M', at: v => [24.6, v.M], range: [2, 22], set: (x, y) => y },
    scenes: {
      far: { from: { M: 3 }, p: { M: 12 }, ms: 1900, drag: true, say: '抬高 M，总有更高的峰，也总有落回 0 的点' },
      up: { p: { far: 0, near: 1, zeros: 0 }, say: '往 0 靠，峰越来越高，哪个 K 都压不住' },
      zero: { p: { far: 0, near: 1, peaks: 0 }, say: '可每晃一次都要穿过 0，够不上无穷大' },
      far2: { p: { M: 12 }, say: 'x sin x 往右也一样：峰过得去，零点也在' }
    },
    at: { stmt: 'far', 'step-1': 'up', 'step-2': 'zero', 'step-3': 'far2' },
    draw(g, v, H, s) {
      if (v.far > .01) {
        const o = v.far; H.axis(g, { marks: [[0, '0']] }); H.fn(g, x => x, { from: 0, c: 'ink2', w: 1.4, dash: true, a: o * .8 }); H.fn(g, x => -x, { from: 0, c: 'ink2', w: 1.4, dash: true, a: o * .8 }); H.seg(g, g.x0, v.M, g.x1, v.M, { c: 'sec', w: 2.2, a: o }); H.fn(g, wx, { from: 0, a: o }); H.t(g, 1, v.M, 'M', { dy: -14, c: 'sec', size: 19, a: o });
        for (let k = 0; k < 5; k++) { const x = 2 * k * PI + PI / 2; H.dot(g, x, x, { c: x > v.M ? 'main' : 'ink2', r: x > v.M ? 6.5 : 4, a: o }); } for (let k = 1; k <= 8; k++) H.dot(g, k * PI, 0, { c: 'third', r: 5.5, a: o }); grip(g, H, 24.6, v.M, 'v', 'sec', s, { a: o });
      }
      if (v.near > .01) {
        const o = v.near, X = x => 1.2 + x * 78; H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.3, a: o }); H.t(g, X(0), 0, '0', { dy: 17, dx: -8, al: 'r', c: 'ink2', a: o }); [1, -1].forEach(t => H.par(g, u => { const z = 3 + 27 * u; return [X(1 / z), t * z]; }, { c: 'ink2', w: 1.4, dash: true, a: o * .8 })); H.par(g, u => { const z = 3 + 40 * u; return [X(1 / z), z * S(z)]; }, { n: 900, w: 2.6, a: o });
        for (let k = 1; k < 7; k++) { const z = k * PI; H.dot(g, X(1 / z), 0, { c: 'third', r: 5.5, a: o * v.zeros }); } for (let k = 1; k < 5; k++) { const z = 2 * k * PI + PI / 2; H.dot(g, X(1 / z), z, { c: 'main', r: 6, a: o * v.peaks }); }
        H.t(g, 15, 18, '(1/x) sin(1/x)', { a: o }); H.seg(g, g.x0, 12, g.x1, 12, { c: 'sec', w: 2, a: o * v.peaks }); H.t(g, g.x1, 12, 'K', { al: 'r', dx: -8, dy: 16, c: 'sec', size: 19, a: o * v.peaks });
      }
    }
  };

  // 画不出新东西，只标断点
  F['cor-s14-power-order'] = { conds: [{ breaks: 'step-3', why: '$a+b=0$，$(a+b)x$ 就是 $0$，和里只剩 $o(x)$，它是几阶这条规则答不了。' }] };
})();

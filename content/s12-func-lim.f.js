/* 主图：1.2 函数的极限。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, PI = Math.PI, abs = Math.abs, min = Math.min, max = Math.max;
  // 从 x0 往 s 方向走多远，|f − A| 才会碰到 e
  const reach = (f, A, e, x0, s, m) => { let d = 0; const st = .004; while (d < m && abs(f(x0 + s * (d + st)) - A) < e) d += st; return min(d, m); };
  const both = (f, A, e, x0, m) => min(reach(f, A, e, x0, 1, m), reach(f, A, e, x0, -1, m));
  // 能拖的点：圆点加两个小箭头，v 上下，h 左右
  function grip(g, H, x, y, dir, c, s, q) {
    q = q || {}; H.dot(g, x, y, { c, r: H.pin ? 6 : 8, a: q.a, hollow: q.hollow }); if (H.pin || !s.drag) return; const k = g.ctx, X = g.X(x), Y = g.Y(y); k.save(); k.globalAlpha = (q.a == null ? 1 : q.a) * .9; k.fillStyle = H.col(c);
    [-1, 1].forEach(t => { k.beginPath(); if (dir === 'v') { k.moveTo(X, Y + t * 19); k.lineTo(X - 5, Y + t * 13); k.lineTo(X + 5, Y + t * 13); } else { k.moveTo(X + t * 19, Y); k.lineTo(X + t * 13, Y - 5); k.lineTo(X + t * 13, Y + 5); } k.closePath(); k.fill(); }); k.restore();
  }
  // ε 带：上下沿、中线
  function epsBand(g, H, A, e, a, q) { q = q || {}; const c = q.c || 'sec'; H.band(g, A - e, A + e, { c, fill: .2, a }); [A - e, A + e].forEach(y => H.seg(g, g.x0, y, g.x1, y, { c, w: 1.7, a })); if (q.mid !== 0) H.seg(g, g.x0, A, g.x1, A, { c, w: 1.3, dash: true, a: a * .9 }); }
  // δ 带：从横轴往上，轴上一根粗条，中间是空心（去心）
  function delStrip(g, H, x0, l, r, a, q) {
    q = q || {}; const c = q.c || 'main'; if (a < .01) return; H.rect(g, x0 - l, 0, x0 + r, g.y1, { c, fill: q.fill || .13, line: false, a }); if (l > 0) H.seg(g, x0 - l, 0, x0 - l, g.y1, { c, w: 1.5, dash: true, a }); if (r > 0) H.seg(g, x0 + r, 0, x0 + r, g.y1, { c, w: 1.5, dash: true, a });
    H.seg(g, x0 - l, 0, x0 + r, 0, { c, w: 5, a });
  }

  /* 函数极限的定义：拖 ε，δ 自己算出来 */
  const LX = 2.1, LA = 1.5, lf = x => { const d = x - LX; return LA + .62 * d + .11 * d * d; };
  F['def-func-limit'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.3] },
    base: { eps: .62, st: 1 },
    grab: { p: 'eps', at: v => [.5, LA + v.eps], range: [.1, 1.2], set: (x, y) => y - LA },
    scenes: { eps: { from: { eps: 1.15, st: 0 }, p: { eps: .62, st: 1 }, ms: 1900, drag: true, say: '往下压 ε，看 δ 跟着缩，图像总在带里', read: v => `$\\varepsilon=${v.eps.toFixed(2)}$，配一个 $\\delta=${(Math.floor(both(lf, LA, v.eps, LX, 2) * 100) / 100).toFixed(2)}$ 就够` } },
    at: { stmt: 'eps' },
    draw(g, v, H, s) {
      const e = v.eps, d = both(lf, LA, e, LX, 2);
      epsBand(g, H, LA, e, 1); delStrip(g, H, LX, d, d, v.st); H.axis(g, { marks: [[LX, 'x_0']] }); H.seg(g, LX - d, 0, LX + d, 0, { c: 'main', w: 5, a: v.st });
      H.fn(g, lf, { w: 3.2 }); H.fn(g, lf, { from: LX - d, to: LX + d, c: 'main', w: 5, a: v.st }); H.seg(g, LX, LA, LX, 0, { dash: true, c: 'ink2', a: .7 });
      H.dot(g, LX, LA, { hollow: true, c: 'main', r: 6 }); H.dot(g, LX, 0, { hollow: true, c: 'main', r: 5, a: v.st });
      if (d / g.px > 50) { H.t(g, LX - d, 0, 'x_0−δ', { dy: 17, al: 'c', c: 'main', a: v.st }); H.t(g, LX + d, 0, 'x_0+δ', { dy: 17, al: 'c', c: 'main', a: v.st }); } else H.t(g, LX + d, 0, 'δ', { dy: -13, dx: 8, c: 'main', a: v.st });
      H.t(g, g.x1, LA, 'A', { al: 'r', dx: -8, dy: 0, c: 'sec' }); H.t(g, .5, LA + e, 'A+ε', { dx: 24, dy: -13, c: 'sec' }); H.t(g, g.x1, LA - e, 'A−ε', { al: 'r', dx: -8, dy: 14, c: 'sec' });
      grip(g, H, .5, LA + e, 'v', 'sec', s);
    }
  };

  /* 无穷远处的极限 */
  const IA = 1.35, inf = x => IA + 1.45 * Math.cos(1.25 * x + .3) / (1 + .11 * x * x), lastOut = e => { let X = 11; while (X > .2 && abs(inf(X) - IA) < e && abs(inf(-X) - IA) < e) X -= .01; return X; };
  F['def-limit-at-inf'] = {
    view: { x: [-11, 11], y: [-.72, 3.1] },
    base: { eps: .5, st: 1 },
    grab: { p: 'eps', at: v => [-9.2, IA + v.eps], range: [.13, 1.1], set: (x, y) => y - IA },
    scenes: { eps: { from: { eps: 1.05 }, p: { eps: .36 }, ms: 2000, drag: true, say: '压窄 ε，X 往外退，出了 X 就不再出带', read: v => `$\\varepsilon=${v.eps.toFixed(2)}$，取 $X=${(Math.ceil(lastOut(v.eps) * 10) / 10).toFixed(1)}$，外面全在带里` } },
    at: { stmt: 'eps' },
    draw(g, v, H, s) {
      const e = v.eps, X = lastOut(e);
      epsBand(g, H, IA, e, 1); [[g.x0, -X], [X, g.x1]].forEach(q => H.rect(g, q[0], 0, q[1], g.y1, { c: 'main', fill: .13, line: false })); H.axis(g, { marks: [[-X, '−X', 'main'], [X, 'X', 'main']].concat(X / g.px > 44 ? [[0, '0']] : []) });
      [-1, 1].forEach(t => { H.seg(g, t * X, 0, t * X, g.y1, { c: 'main', w: 1.5, dash: true }); H.seg(g, t * X, 0, t * 11, 0, { c: 'main', w: 5 }); });
      H.fn(g, inf, { w: 3.2 }); H.fn(g, inf, { to: -X, c: 'main', w: 4.6 }); H.fn(g, inf, { from: X, c: 'main', w: 4.6 });
      H.t(g, -9.2, IA + e, 'A+ε', { dx: 24, dy: -13, c: 'sec' }); H.t(g, g.x1, IA - e, 'A−ε', { al: 'r', dx: -8, dy: e > .7 ? -13 : 14, c: 'sec' }); grip(g, H, -9.2, IA + e, 'v', 'sec', s);
    }
  };

  /* 单侧极限：同一个 x0，两边停的高度不同 */
  const OL = 1, OR = 2.25, ol = d => OL + .3 * d * d + .1 * d, or = d => OR - .62 * d + .1 * d * d, of = x => x < LX ? ol(x - LX) : or(x - LX);
  F['def-one-sided-limit'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.1] },
    base: { tx: .5 },
    grab: { p: 'tx', at: v => [v.tx, of(v.tx)], range: [.1, 4.1], set: x => abs(x - LX) < .03 ? LX + (x < LX ? -.03 : .03) : x },
    scenes: { walk: { from: { tx: .3 }, p: { tx: 1.45 }, ms: 1900, drag: true, say: '拖动 x，从左靠近和从右靠近，停的高度不同', read: v => v.tx < LX ? `从左边来，高度 $${of(v.tx).toFixed(2)}$，往 $f(x_0^-)$ 靠` : `从右边来，高度 $${of(v.tx).toFixed(2)}$，往 $f(x_0^+)$ 靠` } },
    at: { stmt: 'walk' },
    draw(g, v, H, s) {
      const L = v.tx < LX, c = L ? 'sec' : 'third', y = of(v.tx); H.axis(g, { marks: [[LX, 'x_0']] }); H.seg(g, LX, 0, LX, g.y1, { dash: true, c: 'ink2', a: .6 });
      H.seg(g, g.x0, OL, LX, OL, { c: 'sec', dash: true }); H.seg(g, LX, OR, g.x1, OR, { c: 'third', dash: true });
      H.fn(g, x => ol(x - LX), { to: LX }); H.fn(g, x => or(x - LX), { from: LX });
      H.arrow(g, v.tx, 0, LX + (L ? -.06 : .06), 0, { c, w: 4, z: 11 }); H.seg(g, v.tx, 0, v.tx, y, { c, dash: true });
      H.dot(g, LX, OL, { hollow: true, c: 'sec', r: 6 }); H.dot(g, LX, OR, { hollow: true, c: 'third', r: 6 });
      H.t(g, LX, OL, 'f(x_0^−)', { dx: 13, c: 'sec' }); H.t(g, LX, OR, 'f(x_0^+)', { dx: -13, al: 'r', c: 'third' }); H.t(g, v.tx, 0, 'x', { dy: 17, al: 'c', c }); grip(g, H, v.tx, y, 'h', c, s);
    }
  };

  /* 左右极限：两半各有一个 δ，取小的那个 */
  const TA = 1.45, tl = d => TA + .42 * d + .02 * d * d, tr = d => TA + 1.05 * d - .12 * d * d, tf = x => x < LX ? tl(x - LX) : tr(x - LX), TE = .55, D1 = reach(tf, TA, TE, LX, -1, 2.2), D2 = reach(tf, TA, TE, LX, 1, 2.2), DM = min(D1, D2);
  F['thm-one-sided'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.1] },
    base: { tx: .5, pt: 0, band: 0, l: 0, r: 0, la: 0, ra: 0, ma: 0, n1: 0 },
    grab: { p: 'tx', at: v => [v.tx, tf(v.tx)], range: [.1, 4.1], set: x => abs(x - LX) < .03 ? LX + (x < LX ? -.03 : .03) : x },
    scenes: {
      walk: { from: { tx: .3 }, p: { tx: 1.4, pt: 1 }, ms: 1900, drag: true, say: '拖动 x，从哪边来都停在同一个 A' },
      nec: { from: { l: 0, r: 0 }, p: { band: 1, l: DM, r: DM, la: 1, ra: 1 }, ms: 1200, say: '一个 δ 管住两边，每一半自然也管住' },
      suf: { from: { l: D1, r: D2 }, p: { band: 1, l: D1, r: D2, la: 1, ra: 1, n1: 1, ma: 1 }, ms: 1500, say: '左边宽，右边窄，取窄的那个，两边都管住' }
    },
    at: { stmt: 'walk', 'step-0': 'nec', 'step-1': 'suf' },
    draw(g, v, H, s) {
      const L = v.tx < LX, c = L ? 'sec' : 'third'; epsBand(g, H, TA, TE, v.band, { c: 'ink2' });
      if (v.la > .01) { delStrip(g, H, LX, v.l, 0, v.la, { c: 'sec', fill: .2 }); delStrip(g, H, LX, 0, v.r, v.ra, { c: 'third', fill: .2 }); }
      H.axis(g, { marks: [[LX, 'x_0']] }); H.seg(g, LX, 0, LX, g.y1, { dash: true, c: 'ink2', a: .6 });
      if (v.la > .01) { H.seg(g, LX - v.l, 0, LX, 0, { c: 'sec', w: 5, a: v.la }); H.seg(g, LX, 0, LX + v.r, 0, { c: 'third', w: 5, a: v.ra }); }
      H.fn(g, tf);
      if (v.la > .01) { H.fn(g, tf, { from: LX - v.l, to: LX, c: 'sec', w: 5, a: v.la }); H.fn(g, tf, { from: LX, to: LX + v.r, c: 'third', w: 5, a: v.ra }); H.t(g, LX - v.l, 0, v.n1 > .5 ? 'δ_1' : 'δ', { dy: 17, al: 'c', c: 'sec', a: v.la }); H.t(g, LX + v.r, 0, v.n1 > .5 ? 'δ_2' : 'δ', { dy: 17, al: 'c', c: 'third', a: v.ra }); H.t(g, g.x1, TA, 'A', { al: 'r', dx: -8, c: 'ink2', a: v.band }); }
      if (v.ma > .01) { H.seg(g, LX - DM * v.ma, 2.72, LX + DM * v.ma, 2.72, { c: 'main', w: 5, a: v.ma }); H.t(g, LX - DM, 2.72, '取小的 δ', { dx: -12, al: 'r', c: 'main', a: v.ma }); }
      if (v.pt > .01) { const y = tf(v.tx); H.arrow(g, v.tx, 0, LX + (L ? -.06 : .06), 0, { c, w: 4, z: 11, a: v.pt }); H.seg(g, v.tx, 0, v.tx, y, { c, dash: true, a: v.pt }); H.t(g, LX, TA, 'A', { dx: -8, dy: -20, al: 'r', c: 'main', a: v.pt, size: 19 }); H.t(g, v.tx, 0, 'x', { dy: 17, al: 'c', c, a: v.pt }); H.dot(g, LX, TA, { hollow: true, c: 'main', r: 6.5 }); grip(g, H, v.tx, y, 'h', c, s, { a: v.pt }); } else H.dot(g, LX, TA, { hollow: true, c: 'ink', r: 6 });
    }
  };

  /* 唯一性：两条带子不相交，图像没法同时待在里面 */
  const UA = 2.35, UB = .95, UE = (UA - UB) / 2, uf = (x, y) => y + .16 * (x - LX) + .1 * Math.sin(2.2 * (x - LX));
  F['thm-flim-unique'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.35] }, pinView: { x: [-.25, 4.35], y: [-.72, 3.95] },
    base: { y: 1.5, band: 1, st: .9, pick: 0, sum: 0, tag: 0, half: 0, d1: .95, d2: .95 },
    grab: { p: 'y', at: v => [LX + .45, uf(LX + .45, v.y)], range: [.35, 2.9], set: (x, y) => y - .16 * .45 - .1 * Math.sin(.99) },
    scenes: {
      try: { from: { y: .5 }, p: { y: 2.2 }, ms: 2000, drag: true, say: '上下拖这条曲线，看它能不能同时进两条带', read: v => { const y = uf(LX + .45, v.y), a = abs(y - UA) < UE, b = abs(y - UB) < UE; return a ? '进了 A 的带，就出了 B 的带' : b ? '进了 B 的带，就出了 A 的带' : '两条带都没进'; } },
      two: { p: { st: 0, y: 1.6, half: 1 }, say: '各取一半距离当半宽，两条带刚好不重叠' },
      need: { from: { d1: 1.7, d2: 1.7 }, p: { d1: 1.35, d2: .8, y: 1.6, pick: 1, tag: 1 }, ms: 1400, say: '两个 δ 取小的，里面挑一点 x' },
      clash: { p: { y: 1.6, pick: 1, sum: 1 }, say: '两段接起来就是 AB，不可能都不到一半' }
    },
    at: { stmt: 'try', 'step-0': 'two', 'step-1': 'need', 'step-2': 'clash' },
    draw(g, v, H, s) {
      const X = LX + .45, y = uf(X, v.y), inA = abs(y - UA) < UE, inB = abs(y - UB) < UE, d = min(v.d1, v.d2);
      epsBand(g, H, UA, UE, v.band, { c: 'sec' }); epsBand(g, H, UB, UE, v.band, { c: 'third' }); delStrip(g, H, LX, d, d, v.st, { fill: .1 });
      if (v.tag > .01) { H.seg(g, LX - v.d1, 3.72, LX + v.d1, 3.72, { c: 'sec', w: 4, a: v.tag }); H.seg(g, LX - v.d2, 3.38, LX + v.d2, 3.38, { c: 'third', w: 4, a: v.tag }); H.t(g, LX + v.d1, 3.72, 'δ_1', { dx: 8, c: 'sec', a: v.tag }); H.t(g, LX + v.d2, 3.38, 'δ_2', { dx: 8, c: 'third', a: v.tag }); }
      H.axis(g, { marks: [[LX, 'x_0']] }); H.seg(g, LX - d, 0, LX + d, 0, { c: 'main', w: 5, a: v.st });
      if (!v.sum) H.fn(g, x => uf(x, v.y), { a: 1 - v.sum }); if (v.st > .5 && !v.sum) H.fn(g, x => uf(x, v.y), { from: LX - d, to: LX + d, w: 5, c: inA ? 'sec' : inB ? 'third' : 'ink' });
      H.t(g, g.x1, UA, 'A', { al: 'r', dx: -8, c: 'sec', size: 19 }); H.t(g, g.x1, UB, 'B', { al: 'r', dx: -8, c: 'third', size: 19 });
      if (v.half > .01) [[UA, 'sec'], [UB, 'third']].forEach(q => { H.arrow(g, .55, q[0], .55, q[0] + (q[0] > 1.6 ? -UE : UE), { c: q[1], w: 2.2, a: v.half }); H.t(g, .55, q[0] + (q[0] > 1.6 ? -UE / 2 : UE / 2), 'ε', { dx: 11, c: q[1], a: v.half }); });
      if (v.pick > .01) { H.seg(g, X, 0, X, y, { c: 'ink2', dash: true, a: v.pick }); H.t(g, X, 0, 'x', { dy: 17, al: 'c', c: 'main', a: v.pick }); }
      if (v.sum > .01) { H.seg(g, X, UA, X, y, { c: 'sec', w: 4, a: v.sum }); H.seg(g, X, UB, X, y, { c: 'third', w: 4, a: v.sum }); H.t(g, X, (UA + y) / 2, '|f(x)−A|', { dx: 11, c: 'sec', a: v.sum }); H.t(g, X, (UB + y) / 2, '|f(x)−B|', { dx: 11, c: 'third', a: v.sum }); H.t(g, X, y, 'f(x)', { dx: -12, al: 'r', a: v.sum }); }
      grip(g, H, X, y, 'v', 'ink', s);
    }
  };

  /* 局部有界性：同一个 1/x，在 1 附近关得住，在 0 附近关不住 */
  const rec = x => 1 / x;
  F['thm-flim-local-bounded'] = {
    view: { x: [-1.15, 3.45], y: [-1.15, 4.6] },
    base: { M: 2, st: 0, d: .5, band: 0, bad: 0, lab: 1, mm: 0, hole: 0 },
    grab: { p: 'M', at: v => [2.6, v.M], range: [.8, 4.1], step: .1, set: (x, y) => y },
    scenes: {
      ok: { from: { st: 0, d: .95 }, p: { band: 1, st: 1, mm: 1 }, ms: 1500, say: 'x_0=1 附近的函数值都关在 M 下面'.replace('x_0', '$x_0$') },
      take: { from: { band: 0 }, p: { band: 1 }, ms: 1000, say: '取 ε=1，画出 A 上下各 1 的带' },
      in: { from: { d: .95, st: 0 }, p: { band: 1, st: 1, mm: 1 }, ms: 1200, say: 'δ 带里 f 不超过 1+|A|，这就是 M' },
      noLim: { from: { M: 1.2 }, p: { M: 2.4, bad: 1, lab: 0 }, ms: 1500, drag: true, say: '往上抬 M，0 旁边总有点冲过去', read: v => `$M=${v.M.toFixed(1)}$，在 $x=\\frac1{${Math.floor(v.M) + 1}}$ 处函数值是 $${Math.floor(v.M) + 1}$，又冲过去了` }
    },
    at: { stmt: 'ok', 'step-0': 'take', 'step-1': 'in' },
    conds: [{ scene: 'noLim', breaks: 'step-0', why: '$x\\to0$ 时 $\\frac1x$ 没有极限 $A$，“离 $A$ 不到 $1$ 的带”根本画不出来。' }],
    draw(g, v, H, s) {
      epsBand(g, H, 1, 1, v.band); delStrip(g, H, 1, v.d, v.d, v.st);
      H.axis(g, { marks: v.bad > .5 ? [[0, '0']] : [[1, 'x_0=1'], [0, '0']] }); H.seg(g, 1 - v.d, 0, 1 + v.d, 0, { c: 'main', w: 5, a: v.st });
      H.fn(g, x => x > .02 ? rec(x) : NaN, { steep: true }); H.fn(g, x => x < -.02 ? rec(x) : NaN, { steep: true, a: v.bad });
      H.fn(g, rec, { from: 1 - v.d, to: 1 + v.d, c: 'main', w: 5, a: v.st });
      H.dot(g, 1, 1, { hollow: true, c: 'main', a: 1 - v.bad }); H.t(g, g.x1, 1, 'A', { al: 'r', dx: -8, c: 'sec', a: v.band });
      if (v.mm > .01) { H.seg(g, g.x0, 2, g.x1, 2, { c: 'sec', w: 2.6, a: v.mm }); H.t(g, g.x1, 2, 'M = 2', { al: 'r', dx: -8, dy: -15, c: 'sec', a: v.mm }); }
      if (v.bad > .01) { H.seg(g, g.x0, v.M, g.x1, v.M, { c: 'sec', w: 2.4, a: v.bad }); H.t(g, 2.6, v.M, 'M', { dx: 24, dy: -14, c: 'sec', a: v.bad }); for (let n = 1; n <= 6; n++) { const o = n > v.M; H.dot(g, 1 / n, min(n, 9), { c: o ? 'bad' : 'ink', r: 5, a: v.bad }); } H.fn(g, rec, { from: .1, to: 1 / v.M, c: 'bad', w: 4.6, a: v.bad, steep: true }); H.t(g, 1 / v.M, v.M, '冲过去了', { c: 'bad', dx: 16, dy: -22, a: v.bad }); grip(g, H, 2.6, v.M, 'v', 'sec', s, { a: v.bad }); }
    }
  };

  /* 局部保号性：把 A 往下压，δ 跟着变小，可是一直都有 */
  const sg = d => .9 * d + .08 * d * d, SD = A => min(reach(d => sg(d), 0, abs(A) / 2, 0, 1, 2.2), reach(d => sg(d), 0, abs(A) / 2, 0, -1, 2.2));
  F['thm-flim-sign'] = {
    view: { x: [-.25, 4.35], y: [-.95, 3.1] }, pinView: { x: [-.25, 4.35], y: [-1.75, 3.05] },
    base: { A: 1.35, f: 1, band: 1, st: 1, zero: 0, neg: 0, cmp: 0 },
    grab: { p: 'A', at: v => [LX, v.A], range: [.12, 2.1], set: (x, y) => y },
    scenes: {
      push: { from: { A: 2 }, p: { A: 1.2 }, ms: 1900, drag: true, say: '往下压 A，带子变窄，但一直在轴上方', read: v => `$A=${v.A.toFixed(2)}$，附近 $\\delta=${(Math.floor(SD(v.A) * 100) / 100).toFixed(2)}$ 以内 $f$ 全是正的` },
      one: { from: { band: 0, st: 0 }, p: { A: 1.35 }, ms: 1300, say: '半宽取 A 的一半，下沿 A/2 还在轴上方' },
      two: { p: { A: 1.35, f: 0, band: 0, st: 0, neg: 1 }, say: '假设 A<0，带子全在轴下，f 却不低于 0' },
      three: { p: { A: 1.35, f: 0, band: 0, st: 0, cmp: 1 }, say: 'f 被赶到中线上面，g 被赶到中线下面' },
      zero: { p: { A: 1.2, f: 0, band: 0, st: 0, zero: 1 }, say: '带子骑在轴上，左边全负，右边全正' }
    },
    at: { stmt: 'push', 'step-0': 'one', 'step-1': 'two', 'step-2': 'three' },
    conds: [{ scene: 'zero', breaks: 'step-0', why: '半宽要取 $\\frac{|A|}2$，$A=0$ 时它是 $0$，不是正数，带子画不出来。' }],
    draw(g, v, H, s) {
      const A = v.A, e = A / 2, f = x => A + sg(x - LX), d = SD(A), h = (x, a) => a;
      epsBand(g, H, A, e, v.band * v.f); delStrip(g, H, LX, d, d, v.st * v.f);
      if (v.neg > .01) { epsBand(g, H, -.98, .4, v.neg); H.rect(g, LX - .75, g.y0, LX + .75, g.y1, { c: 'main', fill: .12, line: false, a: v.neg }); }
      if (v.zero > .01) { epsBand(g, H, 0, .45, v.zero, { mid: 0 }); }
      const mid = 1.35; if (v.cmp > .01) { H.rect(g, LX - .8, 0, LX + .8, g.y1, { c: 'main', fill: .1, line: false, a: v.cmp }); H.rect(g, g.x0, mid, g.x1, mid + 1.1, { c: 'sec', fill: .17, line: false, a: v.cmp }); H.rect(g, g.x0, mid - 1.1, g.x1, mid, { c: 'third', fill: .15, line: false, a: v.cmp }); H.seg(g, g.x0, mid, g.x1, mid, { c: 'main', w: 2.4, a: v.cmp }); }
      H.axis(g, { marks: v.zero > .5 ? [] : [[LX, 'x_0']] });
      if (v.f > .01) {
        H.fn(g, f, { a: v.f }); H.fn(g, f, { from: LX - d, to: LX + d, c: 'main', w: 5, a: v.st * v.f }); H.seg(g, LX - d, 0, LX + d, 0, { c: 'main', w: 5, a: v.st * v.f });
        H.t(g, g.x1, A, 'A', { al: 'r', dx: -8, c: 'sec', a: v.f }); H.t(g, g.x1, e, 'A/2', { al: 'r', dx: -8, dy: e / g.py > 24 ? 14 : -11, c: 'sec', a: v.band * v.f * (A / 2 / g.py > 22 ? 1 : 0) }); H.t(g, LX + d, 0, 'δ', { dy: 17, dx: d / g.px < 22 ? 14 : 0, al: 'c', c: 'main', a: v.st * v.f });
        grip(g, H, LX, A, 'v', 'sec', s, { a: v.f });
      }
      if (v.neg > .01) { const q = x => .1 + .42 * (x - LX) * (x - LX); H.fn(g, q, { a: v.neg }); H.fn(g, q, { from: LX - .75, to: LX + .75, c: 'main', w: 5, a: v.neg }); H.t(g, LX + 1.3, q(LX + 1.3), 'f ≥ 0', { dx: -12, dy: -14, al: 'r', a: v.neg }); H.t(g, g.x1, -.98, 'A', { al: 'r', dx: -8, c: 'sec', a: v.neg }); H.dot(g, LX, -.98, { hollow: true, c: 'sec', r: 6, a: v.neg }); }
      if (v.cmp > .01) { const p = x => mid + .55 + .3 * Math.sin(1.7 * (x - LX)), q = x => mid - .55 + .24 * Math.sin(1.9 * (x - LX) + .4); H.fn(g, p, { from: LX - .8, to: LX + .8, c: 'sec', w: 4.4, a: v.cmp }); H.fn(g, q, { from: LX - .8, to: LX + .8, c: 'third', w: 4.4, a: v.cmp }); H.t(g, LX + .8, p(LX + .8), 'f', { dx: 12, c: 'sec', a: v.cmp, size: 19 }); H.t(g, LX + .8, q(LX + .8), 'g', { dx: 12, c: 'third', a: v.cmp, size: 19 }); H.t(g, g.x0, mid + .55, 'A', { dx: 10, c: 'sec', a: v.cmp }); H.t(g, g.x0, mid - .55, 'B', { dx: 10, c: 'third', a: v.cmp }); H.t(g, g.x1, mid, '(A+B)/2', { al: 'r', dx: -8, dy: -14, c: 'main', a: v.cmp }); }
      if (v.zero > .01) { const q = x => x - LX; H.fn(g, q, { from: LX, a: v.zero }); H.fn(g, q, { to: LX, c: 'bad', w: 4, a: v.zero }); H.dot(g, LX, 0, { hollow: true, c: 'bad', r: 6, a: v.zero }); H.t(g, LX, 0, 'A = 0', { dx: 16, dy: 18, c: 'bad', a: v.zero }); H.t(g, LX - .45, -.45, '负', { al: 'r', dx: -12, dy: -2, c: 'bad', a: v.zero }); H.t(g, LX + 1.3, 1.3, '正', { al: 'r', dx: -12, dy: -8, a: v.zero }); H.t(g, LX + 2, 1.95, 'f(x) = x', { al: 'r', dx: -14, dy: -12, a: v.zero }); }
    }
  };

  /* 海涅定理：点列一格一格往 x0 跳，高度跟着往 A 跳 */
  const HA = 1.45, hf = x => { const d = x - LX; return HA + .55 * d + .1 * d * d; }, hx = n => LX + 2.05 * Math.pow(-.76, n - 1), HE = .42, HD = both(hf, HA, HE, LX, 2);
  // 没有极限的函数：在 x0 旁边一直晃；第 n 个点取在半径 1/n 里、又在 ε0 带外面
  const wb = d => abs(d) < 1e-6 ? NaN : HA + .95 * Math.sin(3.2 / d), wd = n => 3.2 / ((n + .5) * PI), WE = .55;
  function wild(g, H, a) { if (a < .01) return; H.par(g, u => { const t = 3.2 / 2.6 + u * 60; return [LX + 3.2 / t, HA + .95 * Math.sin(t)]; }, { n: 1200, w: 2.2, a }); H.par(g, u => { const t = 3.2 / 2.6 + u * 60; return [LX - 3.2 / t, HA - .95 * Math.sin(t)]; }, { n: 1200, w: 2.2, a }); H.rect(g, LX - .052, HA - .95, LX + .052, HA + .95, { c: 'ink', fill: 1, line: false, a }); }
  // cos(π/x)：0 在 OX，右边一格是 OS
  const OX = .62, OS = 3.45, oy = y => 1.42 + 1.05 * y;
  function cosWave(g, H, a) { if (a < .01) return; const p = s => H.par(g, u => { const t = PI * .92 + u * 34 * PI; return [OX + s * OS * PI / t, oy(Math.cos(t))]; }, { n: 2400, w: 2.2, a }); p(1); g.ctx.save(); p(-1); g.ctx.restore(); H.rect(g, OX - OS / 34, oy(-1), OX + OS / 34, oy(1), { c: 'ink', fill: .9, line: false, a }); }
  F['thm-heine'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.1] },
    base: { n: 9, f: 1, seq: 1, band: 0, st: 0, wild: 0, wb: 0, ws: 0, k: 0, onx: 0, out: 0, cosA: 0, two: 0, sq: 0 },
    scenes: {
      hop: { from: { n: 1 }, p: { n: 9 }, ms: 2600, say: '点列往 $x_0$ 跳，高度跟着往 A 跳', knob: { p: 'n', min: 1, max: 24, step: 1, label: x => '前 ' + Math.round(x) + ' 项' } },
      nec: { from: { n: 1, band: 0, st: 0 }, p: { n: 14, band: 1, st: 1 }, ms: 1800, say: 'x_n 进了 δ 带，高度就进了 ε 带'.replace('x_n', '$x_n$') },
      neg: { p: { f: 0, seq: 0, wild: 1, wb: 1 }, say: '反过来设极限不是 A：总有点在带外' },
      pick: { from: { k: 0, ws: 0 }, p: { f: 0, seq: 0, wild: .35, wb: 1, ws: 1, k: 6 }, ms: 2400, say: '半径 1、1/2、1/3，每个圈里抓一个越界点' },
      come: { p: { f: 0, seq: 0, wild: .3, wb: .35, k: 6, onx: 1 }, say: '看横轴：这列点自己往 $x_0$ 靠' },
      stuck: { p: { f: 0, seq: 0, wild: .3, wb: 1, k: 6, out: 1 }, say: '看高度：一个也没进带，和假设撞上了' },
      oneSeq: { from: { two: 0 }, p: { f: 0, seq: 0, cosA: 1, two: 1 }, ms: 1600, say: '蓝的一列恒为 1，红的一列恒为 −1' },
      atX0: { p: { f: 0, seq: 0, sq: 1 }, say: '隔一项踩到 $x_0$ 上，高度就跳回 1' }
    },
    at: { stmt: 'hop', 'step-0': 'nec', 'step-1': 'neg', 'step-2': 'pick', 'step-3': 'come', 'step-4': 'stuck' },
    conds: [
      { scene: 'oneSeq', breaks: 'step-4', why: '假设只管 $x_n=\\frac1{2n}$ 这一列。抓出来的越界点（红点）是另一列，假设管不到它，矛盾出不来。' },
      { scene: 'atX0', breaks: 'step-0', why: '$x_n=0$ 时 $0<|x_n-x_0|$ 不成立，$\\delta$ 带那句话管不到它，$f(x_n)$ 可以是 $1$。' }
    ],
    draw(g, v, H) {
      const n = Math.round(v.n), YX = .02;
      epsBand(g, H, HA, HE, v.band); delStrip(g, H, LX, HD, HD, v.st); epsBand(g, H, HA, WE, v.wb);
      if (v.cosA < .5) H.axis(g, { marks: [[LX, v.sq > .5 ? '0' : 'x_0']] });
      if (v.f > .01) {
        H.yaxis(g, { x: YX, a: .8 * v.f }); H.fn(g, hf, { a: v.f }); H.seg(g, YX, HA, LX, HA, { c: 'main', dash: true, a: v.f }); H.seg(g, LX, 0, LX, HA, { dash: true, c: 'ink2', a: .6 * v.f });
        for (let i = 1; i <= n; i++) { const x = hx(i), y = hf(x), last = i === n, a = v.f * (last ? 1 : .75), c = v.st > .5 ? (abs(x - LX) < HD ? 'main' : 'ink2') : 'sec'; if (last && v.st < .5) { H.seg(g, x, 0, x, y, { c: 'sec', dash: true, a }); H.seg(g, x, y, YX, y, { c: 'main', dash: true, a: a * .8 }); } H.dot(g, x, 0, { c: 'sec', r: last ? 5.5 : 4, a }); H.dot(g, x, y, { c: v.st > .5 ? c : 'sec', r: last ? 6 : 4.6, a }); H.dot(g, YX, y, { c: 'main', r: last ? 5.5 : 4, a }); }
        H.dot(g, LX, HA, { hollow: true, r: 6, a: v.f }); H.t(g, YX, HA, 'A', { dx: 12, dy: -13, c: 'main', a: v.f });
        if (v.st < .5) { [1, 2].forEach(i => { if (i <= n) H.t(g, hx(i), 0, i === 1 ? 'x_1' : 'x_2', { dy: 17, al: 'c', c: 'sec', a: v.f }); }); }
        else H.t(g, LX + HD, 0, 'δ', { dy: 17, al: 'c', c: 'main', a: v.st });
      }
      wild(g, H, v.wild);
      if (v.wb > .01) { H.t(g, g.x1, HA + WE, 'A+ε_0', { al: 'r', dx: -8, dy: 13, c: 'sec', a: v.wb }); H.t(g, g.x1, HA - WE, 'A−ε_0', { al: 'r', dx: -8, dy: -13, c: 'sec', a: v.wb }); H.dot(g, LX, HA, { hollow: true, r: 6, a: v.wb * (1 - v.k / 6) }); }
      if (v.ws > .01) for (let i = 1; i <= 3; i++) { const r = 1.95 / i; H.rect(g, LX - r, 0, LX + r, g.y1, { c: 'main', fill: .07, line: false, a: v.ws }); [-1, 1].forEach(t => H.seg(g, LX + t * r, 0, LX + t * r, g.y1, { c: 'main', w: 1.3, dash: true, a: v.ws * .8 })); H.t(g, LX - r, 0, ['1', '1/2', '1/3'][i - 1], { dy: 17, al: 'c', c: 'main', size: 15, a: v.ws }); }
      for (let i = 1; i <= Math.round(v.k); i++) { const d = wd(i), y = wb(d); H.seg(g, LX + d, 0, LX + d, y, { c: 'third', dash: true, a: (v.onx || v.ws) * .8 }); if (v.onx > .01 || v.ws > .01) H.dot(g, LX + d, 0, { c: 'third', r: 4.6, a: max(v.onx, v.ws) }); H.dot(g, LX + d, y, { c: v.out > .5 ? 'main' : 'third', r: 6 }); if (i < 3) H.t(g, LX + d, y, 'x_' + i, { dy: y > HA ? -18 : 18, dx: i === 1 ? 8 : 0, al: 'c', c: v.out > .5 ? 'main' : 'third', a: v.ws }); }
      if (v.onx > .01) H.arrow(g, LX + 1.5, -.32, LX + .12, -.32, { c: 'main', w: 3, a: v.onx });
      if (v.cosA > .01) {
        H.axis(g, { y: oy(0), a: v.cosA * .8 }); H.seg(g, OX, oy(-1), OX, oy(-1) - g.py * 7, { c: 'ink2', w: 2, a: v.cosA }); H.t(g, OX, oy(-1), '0', { dy: 19, al: 'c', c: 'ink2', a: v.cosA }); cosWave(g, H, v.cosA * .55); H.seg(g, g.x0, oy(1), g.x1, oy(1), { c: 'sec', dash: true, a: v.two }); H.seg(g, g.x0, oy(-1), g.x1, oy(-1), { c: 'bad', dash: true, a: v.two });
        for (let i = 9; i >= 1; i--) { const a = OX + OS / (2 * i), b = OX + OS / (2 * i + 1); H.dot(g, a, oy(1), { c: 'sec', r: i < 4 ? 6 : 4.5, a: v.two }); H.dot(g, b, oy(-1), { c: 'bad', r: i < 4 ? 6 : 4.5, a: v.two }); }
        H.t(g, g.x1, oy(1), 'x = 1/(2n)，高度 1', { al: 'r', dx: -8, dy: -16, c: 'sec', a: v.two }); H.t(g, g.x1, oy(-1), 'x = 1/(2n+1)，高度 −1', { al: 'r', dx: -8, dy: 18, c: 'bad', a: v.two });
      }
      if (v.sq > .01) {
        const k = 1.75, q = x => 1.7 * Math.pow((x - LX) / k, 2), Y1 = 1.7; H.yaxis(g, { x: YX, a: .8 * v.sq }); H.fn(g, q, { from: LX - 1.55, a: v.sq }); H.seg(g, LX, .12, LX, Y1, { c: 'bad', dash: true, a: v.sq }); H.seg(g, YX, Y1, LX, Y1, { c: 'bad', dash: true, a: v.sq });
        for (let i = 1; i <= 13; i += 2) { const x = LX + k / i, y = q(x); H.seg(g, YX, y, x, y, { c: 'sec', dash: true, a: v.sq * (i < 4 && i > 1 ? .8 : 0) }); H.dot(g, x, y, { c: 'sec', r: i < 5 ? 6 : 4.6, a: v.sq }); if (i > 1) H.dot(g, YX, y, { c: 'sec', r: 5, a: v.sq }); }
        H.dot(g, LX, 0, { hollow: true, r: 6, a: v.sq }); H.dot(g, LX, Y1, { c: 'bad', r: 7, a: v.sq }); H.dot(g, YX, Y1, { c: 'bad', r: 5.5, a: v.sq }); H.t(g, LX, Y1, 'x_2，x_4，x_6，…', { dy: -20, al: 'c', c: 'bad', a: v.sq }); H.t(g, LX + k, q(LX + k), 'x_1', { dx: 12, dy: 4, c: 'sec', a: v.sq }); H.t(g, LX + k / 3, q(LX + k / 3), 'x_3', { dx: 8, dy: -16, c: 'sec', a: v.sq }); H.t(g, YX, Y1, '1', { dx: 12, dy: -14, c: 'bad', a: v.sq });
      }
    }
  };

  /* 两列法：同一个函数，两列点走到两个高度 */
  F['cor-s12-two-seq'] = {
    view: { x: [-.25, 4.35], y: [-.1, 3.1] },
    base: { cosA: 1, n: 7, L: 0, pull: 0, atan: 0, right: 0, wrong: 0 },
    scenes: {
      both: { from: { n: 0 }, p: { n: 9 }, ms: 2000, say: '两列点都往 0 走，一列停在 1，一列停在 −1' },
      sup: { from: { L: 0 }, p: { n: 9, L: 1 }, say: '假设极限是 L，两列高度都得去找 L' },
      split: { from: { pull: 0 }, p: { n: 9, L: 1, pull: 1 }, ms: 1000, say: '一列只认 1，一列只认 −1，L 没法两头都当' },
      wrong: { from: { right: 0, wrong: 0 }, p: { cosA: 0, atan: 1, right: 1, wrong: 1 }, ms: 1500, say: '题目问的是往右走，红的一列却往左跑了' }
    },
    at: { stmt: 'both', 'step-0': 'sup', 'step-1': 'split' },
    conds: [{ scene: 'wrong', breaks: 'step-0', why: '$x_n\'=-n$ 往 $-\\infty$ 走，不沿 $x\\to+\\infty$，海涅定理推不出 $f(x_n\')\\to L$。' }],
    draw(g, v, H) {
      if (v.cosA > .01) {
        H.axis(g, { y: oy(0), a: v.cosA * .8 }); H.seg(g, OX, oy(-1), OX, oy(-1) - g.py * 7, { c: 'ink2', w: 2, a: v.cosA }); H.t(g, OX, oy(-1), '0', { dy: 19, al: 'c', c: 'ink2', a: v.cosA }); cosWave(g, H, v.cosA * .55); [[1, 'sec'], [-1, 'third']].forEach(q => H.seg(g, g.x0, oy(q[0]), g.x1, oy(q[0]), { c: q[1], dash: true, a: v.cosA }));
        for (let i = Math.round(v.n); i >= 1; i--) { H.dot(g, OX + OS / (2 * i), oy(1), { c: 'sec', r: i < 4 ? 6 : 4.5, a: v.cosA }); H.dot(g, OX + OS / (2 * i + 1), oy(-1), { c: 'third', r: i < 4 ? 6 : 4.5, a: v.cosA }); }
        H.t(g, g.x1, oy(1), 'f(x_n) = 1', { al: 'r', dx: -8, dy: -16, c: 'sec', a: v.cosA }); H.t(g, g.x1, oy(-1), 'f(x′_n) = −1', { al: 'r', dx: -8, dy: 18, c: 'third', a: v.cosA }); H.t(g, OX + OS, oy(-1), 'f = cos(π/x)', { al: 'r', dx: 0, dy: -30, a: v.cosA * (1 - v.L), c: 'ink' });
        if (v.L > .01) { H.seg(g, g.x0, oy(.3), g.x1, oy(.3), { c: 'main', w: 2.6, a: v.L }); H.t(g, g.x1, oy(.3), 'L', { al: 'r', dx: -8, dy: -14, c: 'main', size: 19, a: v.L }); [[1, 'sec', 3.2], [-1, 'third', 3.2]].forEach(q => H.arrow(g, q[2], oy(.3), q[2], oy(.3) + (oy(q[0]) - oy(.3)) * (.08 + .84 * v.pull), { c: q[1], w: 3, a: v.pull })); }
      }
      if (v.atan > .01) {
        const y0 = 1.42, k = 1.12 / (PI / 2), q = x => y0 + k * Math.atan((x - LX) * 3.2), T = 1.12; H.axis(g, { y: y0, a: v.atan * .8 }); H.fn(g, q, { a: v.atan }); H.seg(g, g.x0, y0 + T, g.x1, y0 + T, { c: 'sec', dash: true, a: v.atan }); H.seg(g, g.x0, y0 - T, g.x1, y0 - T, { c: 'bad', dash: true, a: v.atan });
        for (let i = 1; i <= 7; i++) { const x = LX + i / 3.2; H.dot(g, x, y0, { c: 'sec', r: 4.5, a: v.right }); H.dot(g, x, q(x), { c: 'sec', r: 5.5, a: v.right }); const z = LX - i / 3.2; H.dot(g, z, y0, { c: 'bad', r: 4.5, a: v.wrong }); H.dot(g, z, q(z), { c: 'bad', r: 5.5, a: v.wrong }); }
        H.arrow(g, LX + 1.1, y0 - .34, LX + 2, y0 - .34, { c: 'sec', w: 3.4, a: v.right }); H.arrow(g, LX - 1.1, y0 + .34, LX - 2, y0 + .34, { c: 'bad', w: 3.4, a: v.wrong }); H.t(g, g.x1, y0 + T, 'π/2', { al: 'r', dx: -8, dy: -15, c: 'sec', a: v.atan }); H.t(g, g.x0, y0 - T, '−π/2', { dx: 8, dy: 17, c: 'bad', a: v.atan });
      }
    }
  };

  /* 四则运算：两根柱子叠起来，总高度走向 A + B */
  const QA = .72, QB = 1.28, qf = x => { const d = x - LX; return QA + .12 * d + .06 * d * d; }, qg = x => { const d = x - LX; return QB - .3 * d - .02 * d * d * d; }, qs = x => qf(x) + qg(x), qn = n => LX + 1.9 * Math.pow(-.74, n - 1), QD = reach(qg, QB, QB / 2, LX, 1, 1.75);
  F['thm-flim-arith'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.5] },
    base: { tx: .7, two: 1, bars: 1, sum: 1, away: 0, sq: 0, sqs: 0, n: 0, prod: 0, quo: 0, lim: 0 },
    grab: { p: 'tx', at: v => [v.tx, qs(v.tx)], range: [.05, 4.05], set: x => abs(x - LX) < .03 ? LX + .03 : x },
    scenes: {
      stack: { from: { tx: .2 }, p: { tx: 1.35, lim: 1 }, ms: 2000, drag: true, say: '拖动 x，蓝柱到 A，绿柱到 B，总高到 A+B' },
      away: { p: { bars: 0, sum: 0, away: 1 }, say: '做商之前先看 g：附近都比 |B|/2 高，除得动' },
      seq: { from: { n: 0 }, p: { bars: 0, sum: 0, sq: 1, n: 12 }, ms: 1800, say: '沿一列 $x_n$ 走，两排点各去各的 A 和 B' },
      seqs: { from: { sqs: 0 }, p: { bars: 0, sum: .25, sq: 1, sqs: 1, n: 12 }, ms: 1000, say: '同一列上把两个高度相加，走向 A+B' },
      all: { p: { bars: 0, sum: 1, lim: 1 }, ms: 900, say: '哪一列都这样，整条 f+g 就走向 A+B' },
      prod: { from: { tx: .3 }, p: { two: 0, bars: 0, sum: 0, prod: 1 }, ms: 900, say: '一个趋于 0，一个冲没影，乘积恒为 1' },
      quo: { p: { two: 0, bars: 0, sum: 0, quo: 1 }, say: '分母走到 0，商在 0 两边一个冲天一个坠地' }
    },
    at: { stmt: 'stack', 'step-1': 'away', 'step-2': 'seq', 'step-3': 'seqs', 'step-4': 'all' },
    conds: [
      { scene: 'prod', breaks: 'step-2', why: '$g=\\frac1x$ 没有极限，沿数列 $g(x_n)\\to B$ 这句话写不出来。' },
      { scene: 'quo', breaks: 'step-1', why: '$B=0$ 时 $\\frac{|B|}2=0$，保号性不能把 $g$ 推离 $0$，后面也除不下去。' }
    ],
    draw(g, v, H, s) {
      const x = v.tx, y1 = qf(x), y2 = qs(x), T = v.two;
      if (v.away > .01) { H.band(g, QB / 2, QB * 1.5, { c: 'third', fill: .16, a: v.away }); H.seg(g, g.x0, QB / 2, g.x1, QB / 2, { c: 'main', w: 2.4, a: v.away }); H.t(g, g.x0, QB / 2, '|B|/2', { dx: 6, dy: 15, c: 'main', a: v.away }); delStrip(g, H, LX, QD, QD, v.away, { fill: .1 }); }
      if (T > .5) H.axis(g, { marks: [[LX, 'x_0']] }); else H.axis(g, { y: 1.1, marks: [] });
      if (T > .01) {
        H.seg(g, LX, 0, LX, QA + QB, { dash: true, c: 'ink2', a: .7 * T }); H.fn(g, qf, { c: 'sec', w: v.away > .5 ? 1.5 : 2.6, a: T * (1 - .75 * v.away) }); H.fn(g, qg, { c: 'third', w: 2.6, a: T * (v.bars > .5 ? .45 : 1) }); H.fn(g, qs, { c: 'main', a: T * v.sum });
        if (v.away > .01) H.fn(g, qg, { from: LX - QD, to: LX + QD, c: 'third', w: 5, a: v.away });
        const w = g.px * 6; H.rect(g, x - w, 0, x + w, y1, { c: 'sec', fill: .75, line: false, a: v.bars * T }); H.rect(g, x - w, y1, x + w, y2, { c: 'third', fill: .75, line: false, a: v.bars * T });
        H.dot(g, LX, QA, { hollow: true, c: 'sec', a: T * (1 - v.away) }); H.dot(g, LX, QB, { hollow: true, c: 'third', a: T }); H.dot(g, LX, QA + QB, { hollow: true, c: 'main', r: 6, a: T * max(v.lim, v.sqs) });
        H.t(g, g.x1, qf(4.2), 'f', { al: 'r', dx: -10, dy: -17, c: 'sec', a: T * (1 - v.away), size: 19 }); H.t(g, g.x1, qg(4.2), 'g', { al: 'r', dx: -10, dy: v.away > .5 ? 34 : -17, c: 'third', a: T * (1 - v.away), size: 19 }); H.t(g, LX, QA + QB, 'A+B', { dx: 6, dy: -20, al: 'c', c: 'main', a: T * max(v.lim, v.sqs) }); if (v.lim > .01 && v.bars < .5) H.t(g, 3.75, qs(3.75), 'f+g', { dy: -20, al: 'c', c: 'main', a: T * v.sum * (v.sum > .9 ? 1 : 0) });
        if (v.away < .5) { H.t(g, LX, QB, 'B', { dx: 9, dy: -13, c: 'third', a: T }); H.t(g, LX, QA, 'A', { dx: 9, dy: 14, c: 'sec', a: T }); }
        for (let i = 1; i <= Math.round(v.n); i++) { const z = qn(i), a = v.sq * T; H.dot(g, z, 0, { c: 'ink', r: 4, a }); H.dot(g, z, qf(z), { c: 'sec', r: 4.8, a }); H.dot(g, z, qg(z), { c: 'third', r: 4.8, a }); if (v.sqs > .01) { H.seg(g, z, qg(z), z, qg(z) + (qs(z) - qg(z)) * v.sqs, { c: 'main', dash: true, a: v.sqs * .7 }); H.dot(g, z, qg(z) + (qs(z) - qg(z)) * v.sqs, { c: 'main', r: 5, a: v.sqs }); } if (i < 3) H.t(g, z, 0, 'x_' + i, { dy: 17, al: 'c', a }); }
        if (v.bars > .5) grip(g, H, x, y2, 'h', 'main', s, { a: T * v.bars });
      }
      // 反例：横轴抬到 1.1，x = 0 在 LX 处，一格 .8
      const c0 = 1.1, u = .8, X = t => LX + u * t, Y = t => c0 + u * t, L = f => z => Y(f((z - LX) / u));
      if (v.prod > .01) {
        H.fn(g, L(t => t), { c: 'sec', w: 2.6, a: v.prod }); [-1, 1].forEach(k => H.fn(g, z => (z - LX) * k > .02 ? L(t => 1 / t)(z) : NaN, { c: 'third', w: 2.6, a: v.prod, steep: true })); H.seg(g, g.x0, Y(1), g.x1, Y(1), { c: 'bad', w: 4, a: v.prod }); H.dot(g, X(0), Y(1), { hollow: true, c: 'bad', r: 6.5, a: v.prod }); H.dot(g, X(0), Y(0), { hollow: true, c: 'sec', a: v.prod });
        H.t(g, X(0), Y(0), '0', { dx: 13, dy: 16, c: 'ink2', a: v.prod }); H.t(g, X(1.75), Y(1.75), 'f = x', { dx: 12, dy: 12, c: 'sec', a: v.prod }); H.t(g, X(.42), Y(2.45), 'g = 1/x', { dx: 8, dy: -8, c: 'third', a: v.prod }); H.t(g, g.x0, Y(1), 'fg = 1，没去 0', { dx: 10, dy: -17, c: 'bad', a: v.prod });
      }
      if (v.quo > .01) {
        H.fn(g, L(t => t + 1), { c: 'sec', w: 2.4, a: v.quo * .8 }); H.fn(g, L(t => t), { c: 'third', w: 2.4, a: v.quo * .8 }); [-1, 1].forEach(k => H.fn(g, z => (z - LX) * k > .02 ? L(t => 1 + 1 / t)(z) : NaN, { c: 'bad', w: 3.6, a: v.quo, steep: true })); H.dot(g, X(0), Y(1), { hollow: true, c: 'sec', a: v.quo }); H.dot(g, X(0), Y(0), { hollow: true, c: 'third', a: v.quo });
        H.t(g, X(0), Y(0), '0', { dx: 13, dy: 16, c: 'ink2', a: v.quo }); H.t(g, X(-1.5), Y(-.5), 'f = x+1', { dx: -14, dy: -14, al: 'r', c: 'sec', a: v.quo }); H.t(g, X(2.3), Y(2.3), 'g = x', { dx: -4, dy: 18, al: 'l', c: 'third', a: v.quo }); H.t(g, X(-2.6), Y(.62), 'f/g', { dx: 0, dy: -18, al: 'c', c: 'bad', a: v.quo });
      }
    }
  };

  /* 复合函数的极限：三条数轴的接力，x 送到 u，u 送到 y */
  const RY = [2.5, 1.25, 0], G1 = d => .5 * d + .06 * d * d, G2 = u => 1.75 * u - .22 * u * u, EP = .78, ET = min(reach(G2, 0, EP, 0, 1, 3), reach(G2, 0, EP, 0, -1, 3)), DL = min(reach(G1, 0, ET, 0, 1, 3), reach(G1, 0, ET, 0, -1, 3)), HOLE = 1.35;
  F['thm-composite-limit'] = {
    view: { x: [-2.6, 2.6], y: [-.62, 3.05] }, tall: 236,
    base: { d: 1.5, one: 0, e: 0, h: 0, dl: 0, fan: 0, bad: 0, fix: 0, dim: 0 },
    grab: { p: 'd', at: v => [v.d, RY[0]], range: [-2, 2], set: x => abs(x) < .06 ? (x < 0 ? -.06 : .06) : x },
    scenes: {
      run: { from: { d: 1.9 }, p: { d: .8, one: 1 }, ms: 2000, drag: true, say: '拖动 x 往 $x_0$ 靠，u 和 y 一级一级跟着靠' },
      s0: { p: { e: 1 }, say: '对手先在最下面 A 旁边画一圈 ε' },
      s1: { from: { h: 0 }, p: { e: 1, h: 1 }, ms: 900, say: '外层 f 往上要一圈 η：u 进圈，y 就进 ε' },
      s2: { from: { dl: 0 }, p: { e: 1, h: 1, dl: 1 }, ms: 900, say: '内层 g 再往上要一圈 δ：x 进圈，u 就进 η' },
      s3: { from: { fan: 0 }, p: { e: 1, h: 1, dl: 1, fan: 1 }, ms: 1200, say: 'δ 里的点全到了 ε 里，没一个踩中 $u_0$ 的洞' },
      s5: { p: { e: 1, h: 1, dl: 1, fan: 1, fix: 1 }, say: '洞里要是正好填着 A，踩中也不出事' },
      hit: { from: { bad: 0 }, p: { bad: 1 }, ms: 1300, say: '左边的 x 全踩进 $u_0$，被送到 1，去不了 2' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-5': 's5' },
    conds: [{ scene: 'hit', breaks: 'step-3', why: '左边的 $g(x)$ 恒等于 $u_0=0$，$0<|g(x)-u_0|$ 不成立，① 那句话管不到它。' }],
    draw(g, v, H, s) {
      const B = v.bad, X0 = g.x0 + .1, X1 = g.x1 - .1, nm = [['x', 'x_0', 'sec'], ['u', 'u_0', 'third'], ['y', 'A', 'main']], R = [[DL, v.dl, 'δ'], [ET, v.h, 'η'], [EP, v.e, 'ε']];
      const path = (d, a, w, c, c2) => { const l = B > .5 && d <= 0, u = l ? 0 : B > .5 ? d : G1(d), y = l ? -HOLE : B > .5 ? 0 : G2(u); H.arrow(g, d, RY[0] - g.py * 7, u, RY[1] + g.py * 7, { c: c || (l ? 'bad' : 'sec'), w, a, z: 8 }); H.arrow(g, u, RY[1] - g.py * 7, y, RY[2] + g.py * 8, { c: c2 || (l ? 'bad' : 'third'), w, a, z: 8 }); return [u, y]; };
      R.forEach((r, i) => { H.rect(g, -r[0], RY[i] - g.py * 10, r[0], RY[i] + g.py * 10, { c: nm[i][2], fill: .28, a: r[1], w: 1.4 }); H.t(g, r[0], RY[i], r[2], { dx: 9, dy: -13, c: nm[i][2], a: r[1], size: 19 }); });
      nm.forEach((q, i) => { H.seg(g, X0, RY[i], X1, RY[i], { c: 'ink2', w: 1.6 }); H.t(g, X1, RY[i], q[0], { al: 'r', dy: -14, dx: -2, c: q[2], size: 18 }); });
      H.t(g, X0, (RY[0] + RY[1]) / 2, 'g', { dx: 2, c: 'ink2', size: 18 }); H.t(g, X0, (RY[1] + RY[2]) / 2, 'f', { dx: 2, c: 'ink2', size: 18 });
      if (v.fan > .01) { for (let i = -4; i <= 4; i++) if (i) { const d = i / 4 * DL * .92, q = path(d, v.fan * .75, 1.5); H.dot(g, d, RY[0], { c: 'sec', r: 3.6, a: v.fan }); H.dot(g, q[0], RY[1], { c: 'third', r: 3.6, a: v.fan }); H.dot(g, q[1], RY[2], { c: 'main', r: 3.6, a: v.fan }); } if (v.fix > .01) { H.arrow(g, 0, RY[1] - g.py * 9, 0, RY[2] + g.py * 9, { c: 'third', w: 3.4, a: v.fix }); } }
      if (B > .01) for (let i = -5; i <= 5; i++) if (i) { const d = i * .36, q = path(d, B * .85, 1.8); H.dot(g, d, RY[0], { c: i < 0 ? 'bad' : 'sec', r: 4, a: B }); if (i > 0) H.dot(g, q[0], RY[1], { c: 'third', r: 4, a: B }); }
      if (v.one > .01) { const q = path(v.d, v.one, 2.6); H.dot(g, q[0], RY[1], { c: 'third', r: 6.5, a: v.one }); H.dot(g, q[1], RY[2], { c: 'main', r: 7, a: v.one }); grip(g, H, v.d, RY[0], 'h', 'sec', s, { a: v.one }); }
      H.dot(g, 0, RY[0], { hollow: true, c: 'sec', r: 5.5 }); H.dot(g, 0, RY[1], { hollow: v.fix < .5, c: B > .5 ? 'bad' : 'third', r: 5.5 }); H.dot(g, 0, RY[2], { hollow: v.fix < .5, c: 'main', r: 5.5 });
      H.t(g, 0, RY[0], B > .5 ? '0' : 'x_0', { dy: -20, al: 'c', c: 'sec' }); H.t(g, 0, RY[1], B > .5 ? 'u_0=0' : 'u_0', { dx: B > .5 ? -13 : 10, dy: B > .5 ? 0 : v.h > .3 ? -22 : -14, al: B > .5 ? 'r' : 'l', c: B > .5 ? 'bad' : 'third', a: v.fan > .5 ? 0 : 1 }); H.t(g, 0, RY[2], B > .5 ? 'A=2' : 'A', { dy: 18, al: 'c', c: 'main' });
      if (B > .01) { H.dot(g, -HOLE, RY[2], { c: 'bad', r: 6.5, a: B }); H.t(g, -HOLE, RY[2], 'f(0)=1', { dy: 18, al: 'c', c: 'bad', a: B }); }
    }
  };
})();

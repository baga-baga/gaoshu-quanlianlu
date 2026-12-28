/* 主图：1.5 连续性。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, PI = Math.PI;
  const wave = t => 1.42 + 1.12 * S(2 * PI * t) + .2 * S(PI * t);

  /* 最大值最小值定理 */
  F['thm-extreme-value'] = {
    view: { x: [-.42, 4.42], y: [-.62, 3.35] },
    shapes: {
      wave: { xy: t => [4 * t, wave(t)] },
      open: { xy: t => [4 * t, 2.5 * t], ends: ['0', '1'] },
      bowl: { xy: t => [4 * t, 2.4 * (2 * t - 1) * (2 * t - 1)], ends: ['−1', '1'] },
      atan: { xy: t => [4.42 * t, 2.4 * Math.atan(20 * t) / (PI / 2)], ends: ['0', ''] },
      vee: { xy: t => [4 * t, 2.4 * Math.abs(2 * t - 1)], ends: ['−1', '1'] }
    },
    base: { up: 0, upA: 0, dn: 0, dnA: 0, hi: 0, lo: 0, hole: 0, rec: 0, range: 0, ends: 0, cut: 0, line: 0, moved: 0, sup: 0, tail: 0 },
    scenes: {
      open: { shape: 'open', p: { cut: 1, line: 2.5 }, say: '上确界是 1，没有哪一点取到 1' },
      both: { shape: 'wave', from: { up: 0, dn: 0 }, p: { up: 1, upA: 1, dn: 1, dnA: 1, hi: 1, lo: 1, ends: 1 }, ms: 1500, say: '最高和最低都落在曲线上，碰得到' },
      rec: { shape: 'wave', p: { up: 1, upA: .8, hole: 1, rec: 1, sup: 1, ends: 1 }, ms: 1400, say: '假设 M 取不到，倒数 F 就没有上界' },
      sup: { shape: 'wave', from: { up: 0 }, p: { up: 1, upA: 1, range: 1, sup: 1, ends: 1 }, ms: 1400, say: 'M 是全部函数值的最小上界', use: [0, 1, 2] },
      s2: { shape: 'wave', from: { rec: 0 }, p: { up: 1, upA: .8, hole: 1, rec: 1, sup: 1, ends: 1 }, ms: 1600, say: '假设 M 取不到，倒数 F 就没有上界', use: [0, 1, 2] },
      low: { shape: 'wave', from: { dn: 0 }, p: { dn: 1, dnA: 1, hi: 1, lo: 1, ends: 1 }, ms: 1400, say: '倒过来看 −f，最低点也取得到', use: [0, 1, 2] },
      noEnd: { shape: 'bowl', p: { cut: 1, lo: 1, line: 2.4 }, say: '两头挖掉了，1 就没有点取到' },
      noBound: { shape: 'atan', p: { ends: 0, line: 2.4, tail: 1 }, say: '一直往上靠，永远差一点' },
      noCont: { shape: 'vee', p: { moved: 1, ends: 1 }, say: '该取 0 的那一点被挪走了' }
    },
    at: { stmt: 'both', 'step-0': 'sup', 'step-1': 's2', 'step-2': 'low' },
    conds: [
      { scene: 'noEnd', breaks: 'step-1', why: '第一步没事，$x^2$ 在开区间上本来就有上界。$F=\\frac1{1-x^2}$ 连续却没有上界，有界性定理管不到它。' },
      { scene: 'noBound', breaks: 'step-1', why: '第一步没事，$\\arctan x$ 本来就有上界。$F=\\frac1{\\pi/2-\\arctan x}$ 连续却没有上界，有界性定理管不到它。' },
      { scene: 'noCont', breaks: 'step-2', why: '−f 在 0 处断开，前两步不能用在它身上。' }
    ],
    draw(g, v, H) {
      const M = H.max(), m = H.min(), yt = g.y1 + (M.y - g.y1) * v.up, yb = g.y0 + (m.y - g.y0) * v.dn;
      H.axis(g);
      if (v.line > .1) { H.seg(g, g.x0, v.line, g.x1, v.line, { c: 'no', dash: true, w: 1.6 }); H.t(g, H.shape === 'atan' ? 3.6 : 2, v.line, H.shape === 'atan' ? 'π/2，取不到' : '1，取不到', { c: 'no', al: 'c', dy: -16, a: H.mix }); }
      H.seg(g, g.x0, yt, g.x1, yt, { c: 'hi', w: 2, a: v.upA }); H.seg(g, g.x0, yb, g.x1, yb, { c: 'lo', w: 2, a: v.dnA });
      if (v.rec > .01) { g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(0, 0, g.W, g.Y(0)); g.ctx.clip(); H.curve(g, { c: 'lo', w: 2.6, a: v.rec, map: (x, y) => .17 / (M.y - y + .004 + (1 - v.rec) * 2) }); g.ctx.restore(); H.t(g, M.x + .3, 3.02, 'F = 1/(M−f)', { c: 'lo', dx: 4, a: v.rec > .9 ? 1 : 0 }); }
      H.curve(g);
      if (v.range > .01) { H.seg(g, H.x0 - .24, m.y, H.x0 - .24, M.y, { c: 'hi', w: 5, a: v.range }); H.t(g, H.x0 - .24, m.y, 'E', { c: 'hi', dy: 17, al: 'c', a: v.range }); }
      H.dot(g, H.x0, H.y0, { r: 5.5, a: v.ends }); H.dot(g, H.x1, H.y1, { r: 5.5, a: v.ends });
      H.t(g, M.x, M.y, 'M', { c: 'hi', dy: -18, al: 'c', size: 19, a: v.sup * (v.up > .9 ? 1 : 0) });
      H.dot(g, M.x, M.y, { c: 'hi', r: 6.5, a: v.hi }); H.dot(g, m.x, m.y, { c: 'lo', r: 6.5, a: v.lo });
      if (H.shape === 'wave') { H.seg(g, M.x, M.y, M.x, 0, { c: 'hi', dash: true, a: v.hi }); H.t(g, M.x, 0, 'ξ_1', { c: 'hi', dy: 17, al: 'c', a: v.hi }); H.seg(g, m.x, m.y, m.x, 0, { c: 'lo', dash: true, a: v.lo }); H.t(g, m.x, 0, 'ξ_2', { c: 'lo', dy: 17, al: 'c', a: v.lo }); H.dot(g, M.x, M.y, { c: 'hi', r: 6.5, a: v.hi }); }
      H.dot(g, M.x, M.y, { c: 'hi', r: 6.5, hollow: true, a: v.hole });
      if (v.cut > .01) { H.dot(g, H.x0, H.y0, { r: 5.5, hollow: true, a: v.cut }); H.dot(g, H.x1, H.y1, { r: 5.5, hollow: true, a: v.cut }); }
      if (v.moved > .01) { H.dot(g, 2, 0, { r: 6, hollow: true, a: v.moved }); H.seg(g, 2, .16, 2, 2.4, { c: 'no', dash: true, a: v.moved }); H.dot(g, 2, 2.4, { r: 6, c: 'no', a: v.moved }); H.t(g, 2, 2.4, 'f(0)=1', { c: 'no', al: 'c', dy: -19, a: v.moved }); H.t(g, 2, 0, '0', { al: 'c', dy: 17, c: 'ink2', a: v.moved }); }
    }
  };

  const abs = Math.abs, min = Math.min, max = Math.max;
  const reach = (f, A, e, x0, s, m) => { let d = 0; const st = .004; while (d < m && abs(f(x0 + s * (d + st)) - A) < e) d += st; return min(d, m); };
  const root = (f, a, b) => { let p = f(a) > 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((f(m) > 0) === p) a = m; else b = m; } return (a + b) / 2; };
  // 能拖的点：圆点加两个小箭头，v 上下，h 左右
  function grip(g, H, x, y, dir, c, s, q) {
    q = q || {}; H.dot(g, x, y, { c, r: H.pin ? 6 : 8, a: q.a, hollow: q.hollow }); if (H.pin || !s.drag) return; const k = g.ctx, X = g.X(x), Y = g.Y(y); k.save(); k.globalAlpha = (q.a == null ? 1 : q.a) * .9; k.fillStyle = H.col(c);
    [-1, 1].forEach(t => { k.beginPath(); if (dir === 'v') { k.moveTo(X, Y + t * 19); k.lineTo(X - 5, Y + t * 13); k.lineTo(X + 5, Y + t * 13); } else { k.moveTo(X + t * 19, Y); k.lineTo(X + t * 13, Y - 5); k.lineTo(X + t * 13, Y + 5); } k.closePath(); k.fill(); }); k.restore();
  }

  /* 连续：横的 Δx 缩到 0，竖的 Δy 也跟着到 0 */
  const C0 = 1.7, cf = x => 1.4 + 1.05 * S(1.05 * (x - 1.75)) + .04 * x;
  F['def-continuity'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.1] },
    base: { tx: 3.1 },
    grab: { p: 'tx', at: v => [v.tx, cf(v.tx)], range: [.2, 4.1] },
    scenes: { inc: { from: { tx: 3.6 }, p: { tx: 2.85 }, ms: 1900, drag: true, say: '拖动 x，横的缩到 0，竖的也跟着到 0', read: v => `$\\Delta x=${(v.tx - C0).toFixed(2)}$，$\\Delta y=${(cf(v.tx) - cf(C0)).toFixed(2)}$` } },
    at: { stmt: 'inc' },
    draw(g, v, H, s) {
      const x = v.tx, y = cf(x), y0 = cf(C0), rt = x > C0; H.axis(g, { marks: [[C0, 'x_0']].concat(abs(x - C0) / g.px > 24 ? [[x, 'x', 'sec']] : []) }); H.seg(g, C0, 0, C0, y0, { c: 'ink2', dash: true, a: .7 }); H.seg(g, x, 0, x, min(y, y0), { c: 'ink2', dash: true, a: .7 });
      H.fn(g, cf); H.seg(g, C0, y0, x, y0, { c: 'sec', w: 4 }); H.seg(g, x, y0, x, y, { c: 'main', w: 5 }); H.seg(g, C0, 0, x, 0, { c: 'sec', w: 4 });
      if (abs(x - C0) / g.px > 34) H.t(g, (C0 + x) / 2, y0, 'Δx', { dy: y > y0 ? 16 : -15, al: 'c', c: 'sec', size: 18 }); if (abs(y - y0) / g.py > 20) H.t(g, x, (y + y0) / 2, 'Δy', { dx: rt ? 12 : -12, al: rt ? 'l' : 'r', c: 'main', size: 18 });
      H.dot(g, C0, y0, { r: 6.5 }); H.t(g, C0, y0, 'f(x_0)', { dx: rt ? -10 : 10, dy: rt ? -14 : 15, al: rt ? 'r' : 'l' }); grip(g, H, x, y, 'h', 'main', s);
    }
  };

  /* 间断点的四种样子：左右两点一起往中间靠 */
  const DK = [
    { n: '可去', f: d => 1.75 - 3.2 * d * d + .7 * d, l: 1.75, r: 1.75 },
    { n: '跳跃', f: d => d < 0 ? 1.05 - .9 * d : 2.3 - 1.1 * d, l: 1.05, r: 2.3 },
    { n: '无穷', f: d => d < 0 ? 1.55 + .062 / d : 1.55 + .062 / d },
    { n: '振荡', f: d => 1.65 + .8 * S(.62 / d) }
  ];
  F['def-discontinuity'] = {
    view: { x: [0, 4], y: [-.25, 3.05] },
    base: { h: .14 },
    scenes: { four: { from: { h: .4 }, p: { h: .13 }, ms: 2400, say: '拉近左右两点，看高度各去哪', knob: { p: 'h', min: .01, max: .4, step: .01, label: h => '离断点 ' + (h / .4).toFixed(2) } } },
    at: { stmt: 'four' },
    draw(g, v, H) {
      DK.forEach((k, i) => {
        const c = i + .5, h = v.h, w = .43; if (i) H.seg(g, i, .5, i, 2.95, { c: 'muted', w: 1, a: .45 }); H.seg(g, c - w, .5, c + w, .5, { c: 'muted', w: 1.3, a: .8 }); H.seg(g, c, .5, c, 2.95, { c: 'ink2', dash: true, a: .5 }); H.t(g, c, .5, k.n, { dy: 26, al: 'c', c: 'ink', size: 17 });
        g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(g.X(c - w), 0, g.X(c + w) - g.X(c - w), g.Y(.5)); g.ctx.clip();
        if (i === 3) { [-1, 1].forEach(t => H.par(g, u => { const z = .62 / w + u * 34; return [c + t * .62 / z, 1.65 + t * .8 * S(z)]; }, { n: 900, w: 2 })); H.rect(g, c - .017, .85, c + .017, 2.45, { c: 'ink', fill: 1, line: false }); }
        else { H.fn(g, x => k.f(x - c), { from: c - w, to: c - .004, w: 2.8, steep: true }); H.fn(g, x => k.f(x - c), { from: c + .004, to: c + w, w: 2.8, steep: true }); }
        g.ctx.restore(); if (k.l != null) { H.dot(g, c, k.l, { hollow: true, r: 5 }); if (k.r !== k.l) H.dot(g, c, k.r, { hollow: true, r: 5 }); }
        [[-1, 'sec'], [1, 'third']].forEach(q => { const y = k.f(q[0] * h), z = max(.62, min(2.92, y)); H.seg(g, c + q[0] * h, .5, c + q[0] * h, z, { c: q[1], dash: true, a: .55 }); if (z !== y) H.arrow(g, c + q[0] * h, y > z ? 2.6 : .95, c + q[0] * h, y > z ? 3 : .55, { c: q[1], w: 3 }); else H.dot(g, c + q[0] * h, y, { c: q[1], r: 6 }); });
      });
    }
  };

  /* 有界性：两把尺子关得住；坏点溜到区间外就关不住 */
  const bf = x => .25 + 1.25 * S(1.55 * x) + .22 * x - .3, BM = (() => { let m = 0; for (let i = 0; i <= 800; i++) m = max(m, abs(bf(i / 200))); return m; })(), BX = 2.45, bx = n => n % 2 ? BX + 1.55 / (n * .8 + .3) * (n % 4 === 1 ? -1 : 1) : [.5, 3.6, 1.25, 3.15, .85][(n / 2 - 1) % 5], by = n => .42 * n + .16;
  F['thm-bounded-closed'] = {
    view: { x: [-.42, 4.42], y: [-2.35, 2.45] }, pinView: { x: [-.42, 4.42], y: [-.62, 3.6] },
    base: { K: 2, cur: 1, lev: 0, pts: 0, sub: 0, xi: 0, loc: 0, L: 0, tan: 0, xs: 0, inv: 0 },
    grab: { p: 'K', at: v => [v.tan > .5 ? .55 : v.xs > .5 ? 3.9 : v.inv > .5 ? .45 : 3.95, v.K], range: [.35, 1.9], set: (x, y) => y },
    scenes: {
      lid: { from: { K: 1.9 }, p: { K: BM + .03 }, ms: 1700, drag: true, say: '上下拖 K，找一对关得住整条曲线的线', read: v => v.K >= BM ? `$K=${v.K.toFixed(2)}$，整条都关在 $[-K,K]$ 里` : `$K=${v.K.toFixed(2)}$ 小了，蓝的那段冒出去了` },
      boom: { from: { pts: 0 }, p: { cur: 0, lev: 1, pts: 6 }, ms: 2000, say: '假设无界：第 n 个点的高度超过 n' },
      sub: { p: { cur: 0, lev: .4, pts: 9, sub: 1 }, say: '挑出黄的一串，它们往同一处挤' },
      stay: { p: { cur: 0, lev: .4, pts: 9, sub: 1, xi: 1 }, say: '挤向的 $\\xi$ 跑不出 $[a,b]$，端点也算在内' },
      local: { from: { loc: 0 }, p: { cur: 0, lev: 0, pts: 9, sub: .4, xi: 1, loc: 1, L: 1 }, ms: 900, say: 'f 在 $\\xi$ 连续，旁边的高度都不超过 L' },
      clash: { p: { cur: 0, lev: .5, pts: 9, sub: 1, xi: 1, loc: 1, L: 1 }, say: '同一串点，又得不过 L，又得一路冲高' },
      tan: { from: { K: .6 }, p: { cur: 0, tan: 1, K: 1.2 }, ms: 1500, drag: true, say: '抬高 K 试试，π/2 旁边总有一段冲过去' },
      xsin: { from: { K: .5 }, p: { cur: 0, xs: 1, K: 1.2 }, ms: 1500, drag: true, say: '抬高 K 试试，往右总有更高的峰' },
      inv: { from: { K: .5 }, p: { cur: 0, inv: 1, K: 1.2 }, ms: 1500, drag: true, say: '抬高 K 试试，0 两边照样冲过去' }
    },
    at: { stmt: 'lid', 'step-0': 'boom', 'step-1': 'sub', 'step-2': 'stay', 'step-3': 'local', 'step-4': 'clash' },
    conds: [
      { scene: 'tan', breaks: 'step-2', why: '这列点挤向 $\\xi=\\frac\\pi2$，它不在 $[0,\\frac\\pi2)$ 里，$f$ 在那儿没有定义。' },
      { scene: 'xsin', breaks: 'step-1', why: '$x_n$ 一路往右跑，数列无界，致密性定理挑不出收敛的子列。' },
      { scene: 'inv', breaks: 'step-3', why: '$\\xi=0$ 在区间里，可 $f$ 在 $0$ 处断开，$f(x_{n_k})$ 不会收敛到 $f(0)=0$。' }
    ],
    draw(g, v, H, s) {
      const o = v.cur, pr = v.pts + v.loc > .01, lab = (x, t, dx) => H.t(g, x, v.K, t, { dx: dx || 24, dy: -13, c: 'main', size: 19 });
      if (o > .01) { H.band(g, -v.K, v.K, { c: 'main', fill: .1, a: o }); [-1, 1].forEach(t => H.seg(g, g.x0, t * v.K, g.x1, t * v.K, { c: 'main', w: 2.4, a: o })); }
      if (o > .5 || pr) H.axis(g, { marks: [[0, 'a'], [4, 'b']] });
      if (o > .01) { H.fn(g, bf, { from: 0, to: 4, a: o }); H.fn(g, x => abs(bf(x)) > v.K ? bf(x) : NaN, { from: 0, to: 4, c: 'sec', w: 5, a: o }); H.dot(g, 0, bf(0), { a: o }); H.dot(g, 4, bf(4), { a: o }); H.t(g, 3.95, v.K, 'K', { dx: -24, dy: -14, al: 'r', c: 'main', size: 19, a: o }); H.t(g, 3.95, -v.K, '−K', { dx: -24, dy: 14, al: 'r', c: 'main', a: o }); grip(g, H, 3.95, v.K, 'v', 'main', s, { a: o }); }
      for (let n = 1; n <= 6; n++) { H.seg(g, 0, .42 * n, 4, .42 * n, { c: 'ink2', w: 1, dash: true, a: v.lev * .6 }); H.t(g, 0, .42 * n, '' + n, { dx: -8, al: 'r', c: 'ink2', size: 14, a: v.lev }); }
      if (v.loc > .01) { const q = x => .62 + .4 * (x - BX) - .2 * Math.pow(x - BX, 2); H.rect(g, BX - .7, 0, BX + .7, 1.12, { c: 'third', fill: .2, line: false, a: v.loc }); H.fn(g, q, { from: BX - .7, to: BX + .7, c: 'third', w: 4.4, a: v.loc }); H.seg(g, 0, 1.12, 4, 1.12, { c: 'third', w: 2.2, a: v.L }); H.t(g, 4, 1.12, 'L', { dx: 7, c: 'third', size: 19, a: v.L }); H.dot(g, BX, q(BX), { c: 'third', r: 6, a: v.loc }); }
      for (let n = 1; n <= Math.round(v.pts); n++) { const x = bx(n), y = by(n), k = n % 2, c = v.sub > .3 && k ? 'main' : 'ink', a = v.sub > .3 && !k ? .3 : v.sub > .3 ? max(.35, v.sub) : 1; if (y < g.y1 + .4) { H.seg(g, x, 0, x, y, { c, dash: true, a: a * .6 }); H.dot(g, x, y, { c, r: 5.5, a }); } H.dot(g, x, 0, { c, r: 4, a }); if (n <= 3 && v.sub < .3) H.t(g, x, 0, 'x_' + n, { dy: 17, al: 'c', c, a }); }
      if (v.xi > .01) { H.seg(g, BX, 0, BX, g.y1, { c: 'main', w: 1.6, dash: true, a: v.xi * .7 }); H.t(g, BX, 0, 'ξ', { dy: 17, al: 'c', c: 'main', size: 20, a: v.xi }); }
      const bad = (f, a, b, q) => { H.fn(g, f, Object.assign({ from: a, to: b, steep: true }, q)); H.fn(g, x => f(x) > v.K ? f(x) : NaN, Object.assign({ from: a, to: b, c: 'bad', w: 5, steep: true }, q)); }, line = a => H.seg(g, g.x0, v.K, g.x1, v.K, { c: 'main', w: 2.4, a });
      if (v.tan > .01) { const k = 3.4 / (PI / 2), y0 = -1.3, f = x => y0 + .5 * Math.tan(x / k); H.axis(g, { y: y0, marks: [[0, '0'], [3.4, 'π/2', 'bad']], a: v.tan }); H.seg(g, 3.4, y0, 3.4, g.y1, { c: 'bad', dash: true, a: v.tan }); line(v.tan); bad(f, 0, 3.395, { a: v.tan }); H.dot(g, 0, y0, { a: v.tan }); H.dot(g, 3.4, y0, { hollow: true, c: 'bad', a: v.tan }); lab(.55, 'K'); grip(g, H, .55, v.K, 'v', 'main', s, { a: v.tan }); }
      if (v.xs > .01) { const f = x => .072 * 7.2 * x * S(7.2 * x); H.axis(g, { marks: [[0, '0']], a: v.xs }); H.seg(g, 0, 0, 4.42, 2.29, { c: 'ink2', dash: true, a: v.xs * .7 }); H.seg(g, 0, 0, 4.42, -2.29, { c: 'ink2', dash: true, a: v.xs * .7 }); line(v.xs); H.fn(g, f, { from: 0, a: v.xs }); H.fn(g, x => f(x) > v.K ? f(x) : NaN, { from: 0, c: 'bad', w: 5, a: v.xs }); H.t(g, .3, v.K, 'K', { dy: -14, c: 'main', size: 19, a: v.xs }); grip(g, H, 3.9, v.K, 'v', 'main', s, { a: v.xs }); }
      if (v.inv > .01) { const y0 = -1.3, f = x => abs(x - 2) < .02 ? NaN : y0 + .16 * 4 / Math.pow(x - 2, 2); H.axis(g, { y: y0, marks: [[0, '−1'], [4, '1'], [2, '0']], a: v.inv }); line(v.inv); bad(f, 0, 1.98, { a: v.inv }); bad(f, 2.02, 4, { a: v.inv }); H.dot(g, 0, f(0), { a: v.inv }); H.dot(g, 4, f(4), { a: v.inv }); H.dot(g, 2, y0, { c: 'bad', r: 7, a: v.inv }); H.t(g, 2, y0, 'f(0)=0', { dy: -20, al: 'c', c: 'bad', a: v.inv }); lab(.45, 'K'); grip(g, H, .45, v.K, 'v', 'main', s, { a: v.inv }); }
    }
  };

  /* 零点定理：中间怎么拽都行，甩不掉横轴 */
  const zv = (t, m) => -1.15 + 2.55 * t + m * 4 * t * (1 - t) * (1 + .35 * S(2 * PI * t)), zf = (x, m) => zv(x / 4, m), ZM = .2;
  // 只有有理点的曲线：画成一串小点
  function dots(g, H, f, a, b, n, q) { q = q || {}; if (q.a != null && q.a < .01) return; const c = g.ctx; c.save(); c.globalAlpha = q.a == null ? 1 : q.a; c.fillStyle = H.col(q.c || 'ink'); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; c.beginPath(); c.arc(g.X(x), g.Y(f(x)), q.r || 1.9, 0, 7); c.fill(); } c.restore(); }
  // 二分：每次留下两端异号的那一半
  const NEST = (() => { const q = [[0, 4]]; for (let i = 0; i < 12; i++) { const [a, b] = q[i], c = (a + b) / 2; q.push(zf(c, ZM) < 0 ? [c, b] : [a, c]); } return q; })();
  F['thm-zero'] = {
    view: { x: [-.42, 4.42], y: [-1.75, 2.05] }, pinView: { x: [-.42, 4.42], y: [-2.75, 1.95] },
    base: { m: ZM, on: 1, xi: 1, sg: 0, n: 0, bars: 0, mid: 0, pts: 0, open: 0, jump: 0, up: 0, rat: 0 },
    grab: { p: 'm', at: v => [2, zf(2, v.m)], range: [-1.4, 1.5], set: (x, y) => y - (-1.15 + 2.55 * .5) },
    scenes: {
      pull: { from: { m: -1.3 }, p: { m: .3 }, ms: 2300, drag: true, say: '上下拽这条线，看它能不能躲开横轴', read: () => '怎么拽都碰着轴，$\\xi$ 只是换了个地方' },
      sign: { p: { sg: 1, xi: 0 }, say: '不妨设左端在轴下，右端在轴上' },
      half: { from: { mid: 0 }, p: { sg: 1, xi: 0, mid: 1, bars: 1, n: 1 }, ms: 1200, say: '取中点，看它在轴上还是轴下，留异号的那半' },
      nest: { from: { n: 1 }, p: { sg: 0, xi: 0, bars: 1, n: 6 }, ms: 2600, say: '一直对半砍，每一段两端都是一下一上' },
      thin: { from: { n: 6 }, p: { xi: 0, bars: 1, n: 9 }, ms: 1200, say: '看下面的条：每次短一半，长度趋于 0' },
      point: { p: { xi: .001, open: 1, bars: 1, n: 9 }, say: '所有的条只夹住一个点 $\\xi$' },
      squeeze: { from: { pts: 0 }, p: { bars: .35, n: 9, pts: 1 }, ms: 1300, say: '蓝点从下面来，绿点从上面来，高度只能是 0' },
      inside: { p: { sg: 1 }, say: '两头都不是 0，$\\xi$ 只能在中间' },
      jump: { p: { on: 0, xi: 0, jump: 1 }, say: '从 −1 直接跳到 1，没踩过 0' },
      above: { p: { on: 0, xi: 0, up: 1 }, say: '两头都在轴上方，整条飘着，不碰轴' },
      ratio: { p: { on: 0, xi: 0, rat: 1 }, say: '该穿过轴的地方是 √2，正好是个洞' }
    },
    at: { stmt: 'pull', 'step-0': 'sign', 'step-1': 'half', 'step-2': 'nest', 'step-3': 'thin', 'step-4': 'point', 'step-5': 'squeeze', 'step-6': 'inside' },
    conds: [
      { scene: 'jump', breaks: 'step-5', why: '区间套缩到 $\\xi=1$，$f$ 在那里断开：$f(a_n)\\to-1$，可 $f(1)=1$，两边对不上，“$f(\\xi)\\le0$”推不出来。' },
      { scene: 'above', breaks: 'step-0', why: '$f(-1)=f(1)=\\frac32$，都是正的，“$f(a)<0<f(b)$”一开头就摆不出来。' },
      { scene: 'ratio', breaks: 'step-4', why: '区间套要靠实数没有缝。只有有理数时，那些区间夹住的 $\\sqrt2$ 不在里面。' }
    ],
    draw(g, v, H, s) {
      const o = v.on, m = v.m, f = x => zf(x, m), xi = root(f, 0, 4), n = Math.round(v.n);
      H.axis(g, { marks: v.jump > .5 ? [[0, '0'], [4, '2']] : v.up > .5 ? [[0, '−1'], [4, '1']] : v.rat > .5 ? [[0, '1'], [4, '2']] : v.bars > .3 ? [] : [[0, 'a'], [4, 'b']] });
      if (o > .01) {
        if (v.bars > .01 && n < 12) { const q = NEST[n]; H.rect(g, q[0], g.y0, q[1], g.y1, { c: 'main', fill: .13, line: false, a: v.bars }); for (let i = 0; i <= n; i++) { const w = NEST[i], y = -1.72 - i * .1; H.seg(g, w[0], y, w[1], y, { c: i === n ? 'main' : 'ink2', w: i === n ? 5 : 3, a: v.bars * (i === n ? 1 : .6) }); } if (v.sg < .5 && n < 8) { H.t(g, q[0], 0, 'a_n', { dx: -3, dy: -14, al: 'r', c: 'sec', a: v.bars }); H.t(g, q[1], 0, 'b_n', { dx: 3, dy: 16, c: 'third', a: v.bars }); } H.t(g, 0, 0, 'a', { dx: -9, al: 'r', c: 'ink2', a: v.bars }); H.t(g, 4, 0, 'b', { dx: 9, c: 'ink2', a: v.bars }); }
        H.fn(g, f, { from: 0, to: 4, a: o * (v.bars > .5 && v.pts < .5 ? .85 : 1) });
        if (v.bars > .5 && v.sg < .5 && n < 8) { const q = NEST[n]; [[q[0], 'sec'], [q[1], 'third']].forEach(w => { H.seg(g, w[0], 0, w[0], f(w[0]), { c: w[1], dash: true }); H.dot(g, w[0], f(w[0]), { c: w[1], r: 5.5 }); }); }
        if (v.mid > .01) { H.seg(g, 2, 0, 2, f(2), { c: 'main', dash: true, a: v.mid }); H.dot(g, 2, f(2), { c: 'main', r: 6.5, a: v.mid }); H.t(g, 2, 0, 'c_1', { dy: 17, al: 'c', c: 'main', a: v.mid }); }
        if (v.pts > .01) for (let i = 0; i < 9; i++) { const q = NEST[i]; [[q[0], 'sec'], [q[1], 'third']].forEach(w => H.dot(g, w[0], f(w[0]), { c: w[1], r: 5, a: v.pts })); }
        H.dot(g, 0, f(0), { c: v.sg > .5 ? 'sec' : 'ink', r: 6, a: o }); H.dot(g, 4, f(4), { c: v.sg > .5 ? 'third' : 'ink', r: 6, a: o }); if (v.sg > .01) { H.t(g, 0, f(0), 'f(a) < 0', { dx: 12, dy: 6, c: 'sec', a: v.sg }); H.t(g, 4, f(4), 'f(b) > 0', { dx: -12, dy: -8, al: 'r', c: 'third', a: v.sg }); }
        if (s.drag) grip(g, H, 2, f(2), 'v', 'ink', s); const z = max(v.xi > .5 ? 1 : 0, v.open); H.dot(g, xi, 0, { c: 'main', r: 7, a: z }); H.t(g, xi, 0, 'ξ', { dy: v.open > .5 ? -18 : 18, al: 'c', c: 'main', size: 20, a: z });
      }
      if (v.jump > .01) { const k = .72, q = v.jump; H.seg(g, 0, -2 * k, 2, -k, { c: 'ink', w: 3.2, a: q }); H.seg(g, 2, k, 4, 2 * k, { c: 'ink', w: 3.2, a: q }); H.seg(g, 2, -k, 2, k, { c: 'bad', dash: true, w: 2, a: q }); H.dot(g, 2, -k, { hollow: true, c: 'bad', r: 6, a: q }); H.dot(g, 2, k, { c: 'bad', r: 6, a: q }); H.dot(g, 0, -2 * k, { a: q }); H.dot(g, 4, 2 * k, { a: q }); H.t(g, 2, 0, '1', { dx: 10, dy: 16, c: 'bad', a: q }); H.t(g, 2, -k, '−1', { dx: 11, dy: 6, c: 'bad', a: q }); H.t(g, 2, k, '1', { dx: -12, dy: -4, al: 'r', c: 'bad', a: q }); }
      if (v.up > .01) { const k = 1.12, q = v.up; H.fn(g, x => k * (Math.pow(x / 2 - 1, 2) + .5), { from: 0, to: 4, a: q }); H.dot(g, 0, 1.5 * k, { c: 'bad', r: 6, a: q }); H.dot(g, 4, 1.5 * k, { c: 'bad', r: 6, a: q }); H.t(g, 0, 1.5 * k, '3/2', { dx: 13, dy: 0, c: 'bad', a: q }); H.t(g, 4, 1.5 * k, '3/2', { dx: -13, dy: 0, al: 'r', c: 'bad', a: q }); H.arrow(g, 2, .06, 2, .5 * k - .07, { c: 'bad', w: 2.2, a: q }); H.t(g, 2, .5 * k / 2, '差 1/2', { dx: 10, c: 'bad', a: q }); }
      if (v.rat > .01) { const k = .85, q = v.rat, X = 4 * (Math.SQRT2 - 1); dots(g, H, x => k * (Math.pow(1 + x / 4, 2) - 2), 0, 4, 62, { a: q }); H.dot(g, 0, -k, { a: q }); H.dot(g, 4, 2 * k, { a: q }); H.dot(g, X, 0, { hollow: true, c: 'bad', r: 7, a: q }); H.t(g, X, 0, '√2 不是有理数', { dx: 12, dy: 18, c: 'bad', a: q }); H.t(g, 4, 2 * k, 'x^2 − 2', { dx: -16, dy: 4, al: 'r', a: q }); }
    }
  };

  /* 介值定理：拖一条水平线，数交点 */
  const iv = x => .75 + .3 * x + .8 * S(2.2 * x + .5), IA = iv(0), IB = iv(4), hits = (f, C, a, b) => { const r = []; let p = f(a) - C; for (let i = 1; i <= 400; i++) { const x = a + (b - a) * i / 400, q = f(x) - C; if (p === 0 || p * q < 0) r.push(root(z => f(z) - C, x - (b - a) / 400, x)); p = q; } return r; };
  const EX = (() => { let a = 0, b = 0; for (let i = 0; i <= 2000; i++) { const x = i / 500; if (iv(x) < iv(a)) a = x; if (iv(x) > iv(b)) b = x; } return [a, b]; })();
  F['thm-ivt'] = {
    view: { x: [-.42, 4.42], y: [-.62, 3.1] }, pinView: { x: [-.42, 4.42], y: [-1.45, 3] },
    base: { C: 1.5, on: 1, ab: 1, sh: 0, mm: 0, stp: 0, sq: 0 },
    grab: { p: 'C', at: v => [3.6, v.C], range: [min(IA, IB) + .03, max(IA, IB) - .03], set: (x, y) => y },
    scenes: {
      line: { from: { C: 1.2 }, p: { C: 1.55 }, ms: 2000, drag: true, say: '上下拖这条线，数它和曲线碰几次', read: v => { const n = hits(iv, v.C, 0, 4).length; return `碰了 ${n} 次，每一次都是一个 $\\xi$`; } },
      drop: { from: { sh: 0 }, p: { C: 1.55, sh: 1 }, ms: 1600, say: '整条往下移 C，找 C 就变成了找零点' },
      full: { from: { C: iv(EX[0]) + .05 }, p: { C: 2.1, ab: 0, mm: 1 }, ms: 2200, say: '从最低点走到最高点，中间哪个高度都路过' },
      step: { p: { on: 0, ab: 0, stp: 1, C: 1.05 }, say: '前面全是 0，最后一点跳到 1，1/2 没人取' },
      out: { p: { on: 0, ab: 0, sq: 1, C: 2.4 }, say: '6/5 比两头都高，这条线够不着曲线' }
    },
    at: { stmt: 'line', 'step-0': 'drop', 'step-1': 'full' },
    conds: [
      { scene: 'step', breaks: 'step-0', why: '$\\varphi(x)=[x]-\\frac12$ 在 $x=1$ 处断开，不连续，零点定理不收。' },
      { scene: 'out', breaks: 'step-0', why: '$\\varphi(0)=-\\frac65$，$\\varphi(1)=-\\frac15$，两个都是负的，不异号，零点定理用不上。' }
    ],
    draw(g, v, H, s) {
      const o = v.on, C = v.C, sh = C * v.sh, f = x => iv(x) - sh; H.axis(g, { marks: v.stp > .5 || v.sq > .5 ? [[0, '0'], [4, '1']] : [[0, 'a'], [4, 'b']] });
      if (o > .01) {
        if (v.sh > .01) { H.fn(g, iv, { from: 0, to: 4, w: 2, a: o * .3 }); H.t(g, 1.82, f(1.82), 'φ = f − C', { dx: 0, dy: 19, al: 'c', a: v.sh > .9 ? 1 : 0 }); [.6, 2.5, 3.44].forEach(x => H.arrow(g, x, iv(x), x, f(x), { c: 'main', w: 1.6, a: v.sh * .8 })); }
        if (v.mm > .01) { [[EX[0], 'x_1', 'm', 'sec'], [EX[1], 'x_2', 'M', 'third']].forEach(q => { H.seg(g, g.x0, iv(q[0]), g.x1, iv(q[0]), { c: q[3], w: 1.8, dash: true, a: v.mm }); H.seg(g, q[0], 0, q[0], iv(q[0]), { c: q[3], dash: true, a: v.mm }); H.t(g, g.x0, iv(q[0]), q[2], { dx: 8, dy: q[2] === 'M' ? 15 : -14, c: q[3], size: 19, a: v.mm }); H.t(g, q[0], 0, q[1], { dy: 17, al: 'c', c: q[3], a: v.mm }); }); }
        H.seg(g, g.x0, C - sh, g.x1, C - sh, { c: 'main', w: 2.6, a: o }); H.fn(g, f, { from: 0, to: 4, a: o }); if (v.mm > .5) H.fn(g, f, { from: min(EX[0], EX[1]), to: max(EX[0], EX[1]), w: 5, a: v.mm }); H.dot(g, 0, f(0), { a: o }); H.dot(g, 4, f(4), { a: o });
        const r = v.mm > .5 ? hits(iv, C, min(EX[0], EX[1]), max(EX[0], EX[1])) : hits(iv, C, 0, 4); r.forEach((x, i) => { H.seg(g, x, 0, x, C - sh, { c: 'main', dash: true, a: o }); H.dot(g, x, C - sh, { c: 'main', r: 6.5, a: o }); if (i === 0 || v.mm > .5 || r.length < 4) H.t(g, x, 0, i ? 'ξ′' : 'ξ', { dy: 17, al: 'c', c: 'main', size: 19, a: i ? 0 : o }); });
        H.t(g, 0, f(0), 'A', { dx: -10, al: 'r', dy: 0, c: 'ink2', a: v.ab * (1 - v.sh) }); H.t(g, 4, f(4), 'B', { dx: 10, dy: 0, c: 'ink2', a: v.ab * (1 - v.sh) }); H.t(g, g.x1, C - sh, v.sh > .5 ? '' : 'C', { al: 'r', dx: v.mm > .5 ? -8 : -14, dy: 16, c: 'main', size: 19, a: o * (1 - v.sh) }); if (s.drag) grip(g, H, 3.6, C, 'v', 'main', s);
      }
      if (v.stp > .01) { const k = 2.1, q = v.stp; H.seg(g, g.x0, k / 2, g.x1, k / 2, { c: 'main', w: 2.6, a: q }); H.t(g, 0, k / 2, 'C = 1/2', { dx: 6, dy: -15, c: 'main', a: q }); H.seg(g, 0, 0, 4, 0, { c: 'ink', w: 4, a: q }); H.seg(g, 4, .12, 4, k, { c: 'bad', dash: true, w: 2, a: q }); H.dot(g, 0, 0, { a: q }); H.dot(g, 4, 0, { hollow: true, c: 'bad', r: 6, a: q }); H.dot(g, 4, k, { c: 'bad', r: 6.5, a: q }); H.t(g, 4, k, 'f(1)=1', { dx: -12, dy: -4, al: 'r', c: 'bad', a: q }); }
      if (v.sq > .01) { const k = 2, q = v.sq; H.fn(g, x => k * x * x / 16, { from: 0, to: 4, a: q }); H.seg(g, g.x0, k * 1.2, g.x1, k * 1.2, { c: 'bad', w: 2.6, a: q }); H.t(g, .4, k * 1.2, 'C = 6/5', { dy: -15, c: 'bad', a: q }); H.dot(g, 0, 0, { a: q }); H.dot(g, 4, k, { a: q }); H.t(g, 4, k, 'f(1) = 1', { dx: -14, dy: 10, al: 'r', a: q }); }
    }
  };

  /* 一致连续：一个固定大小的窗口，滑到哪儿都不许从上下边穿出去 */
  const wf = x => .1 + .145 * x * x + .012 * x * x * x, WE = .55, wOk = (x, d) => abs(wf(min(4, x + d)) - wf(x)) < WE && abs(wf(max(0, x - d)) - wf(x)) < WE, WD = (() => { let d = .9; while (d > .05 && !wOk(4 - d, d)) d -= .002; return d; })();
  function win(g, H, x, y, d, e, ok, a) { H.rect(g, x - d, y - e, x + d, y + e, { c: ok ? 'main' : 'ink2', fill: ok ? .2 : .1, w: 2.4, a }); if (!ok) [-1, 1].forEach(t => H.seg(g, x - d, y + t * e, x + d, y + t * e, { c: 'main', w: 5, a })); }
  F['def-uniform-cont'] = {
    view: { x: [-.42, 4.42], y: [-.62, 3.6] },
    base: { d: .42, tx: 3.3 },
    grab: { p: 'tx', at: v => [v.tx, wf(v.tx)], range: [0, 4], wide: true },
    scenes: { slide: { from: { tx: .5 }, p: { tx: 3.35, d: .3 }, ms: 2400, drag: true, say: '拖窗口走一遍；δ 太大，陡的地方就顶破上下边', knob: { p: 'd', min: .15, max: .8, step: .01, label: x => 'δ = ' + x.toFixed(2) }, read: v => wOk(v.tx, v.d) ? '这里没破，再往陡的地方拖' : '曲线从上下边穿出去了，把 δ 拉小' } },
    at: { stmt: 'slide' },
    draw(g, v, H, s) {
      const x = v.tx, y = wf(x), ok = wOk(x, v.d); H.axis(g, { marks: [[0, 'a'], [4, 'b']] }); win(g, H, x, y, v.d, WE, ok); H.fn(g, wf, { from: 0, to: 4 }); H.dot(g, 0, wf(0)); H.dot(g, 4, wf(4));
      H.t(g, x, y - WE, '2δ', { dy: 14, al: 'c', c: 'main' }); H.t(g, x - v.d, y, '2ε', { dx: -9, al: 'r', c: 'main' }); grip(g, H, x, y, 'h', 'ink', s);
    }
  };

  /* 一致连续性定理：坏点对挤到同一个 ξ，连续性不许它们还隔着 ε0 */
  const KX = 2.35, kx = n => KX + 1.22 * Math.pow(-.68, n - 1), kd = n => .62 * Math.pow(.66, n - 1), KP = [[.95, .5, 1], [2.75, .62, -1]];
  F['thm-cantor'] = {
    view: { x: [-.42, 4.42], y: [-.62, 3.6] },
    base: { d: .3, tx: 1, on: 1, pr: 0, sub: 0, y: 1, xi: 0, loc: 0, osc: 0, ex: 0, st: 0, n: 3 },
    grab: { p: 'tx', at: v => [v.tx, wf(v.tx)], range: [0, 4], wide: true },
    scenes: {
      slide: { from: { tx: .2 }, p: { tx: 3.55, d: .27 }, ms: 2800, drag: true, say: '同一个窗口从头滑到尾，拖一遍，哪儿都不破' },
      bad: { p: { on: 0, pr: 1, n: 5 }, say: '假设不行：每对点越挤越近，高度至少差 ε₀' },
      sub: { p: { on: 0, pr: 1, sub: 1, y: .25, xi: 1, n: 6 }, say: '先看蓝点，挑出的一串挤向 $\\xi$，还在 $[a,b]$ 里' },
      follow: { p: { on: 0, pr: 1, sub: 1, xi: 1, n: 6 }, say: '绿点离蓝点越来越近，也被带到 $\\xi$' },
      same: { from: { loc: 0 }, p: { on: 0, pr: .25, sub: 1, xi: 1, loc: 1, n: 6 }, ms: 1200, say: 'f 在 $\\xi$ 连续：两串高度都只能走到 f(ξ)' },
      clash: { p: { on: 0, pr: 1, sub: 1, xi: 1, loc: 1, n: 6 }, say: '一边说差到 0，一边说至少差 ε₀，撞上了' },
      osc: { p: { on: 0, osc: 1 }, say: '越往 0 走两点挤得越近，高度还是差 1' },
      ex: { p: { on: 0, ex: 1 }, say: '越往右两点挤得越近，高度还是差 1' },
      st: { p: { on: 0, st: 1 }, say: '一左一右挤到 0 旁边，高度还是差 1' }
    },
    at: { stmt: 'slide', 'step-0': 'bad', 'step-1': 'sub', 'step-2': 'follow', 'step-3': 'same', 'step-4': 'clash' },
    conds: [
      { scene: 'osc', breaks: 'step-1', why: '点对挤向 $\\xi=0$，$0$ 不在 $(0,1]$ 里，“$a\\le\\xi\\le b$”保不住 $\\xi$ 在区间内。' },
      { scene: 'ex', breaks: 'step-1', why: '$x_n=\\ln(n+1)$ 跑向 $+\\infty$，数列无界，致密性定理挑不出收敛的子列。' },
      { scene: 'st', breaks: 'step-3', why: '$\\xi=0$ 在区间里，可 $f$ 在 $0$ 处跳了一下，$f(-\\frac1n)=0$ 不会趋于 $f(0)=1$。' }
    ],
    draw(g, v, H, s) {
      const o = v.on; if (o > .01) { H.axis(g, { marks: [[0, 'a'], [4, 'b']], a: o }); const x = v.tx; for (let i = 0; i < 9; i++) { const z = i / 8 * 4; H.rect(g, z - v.d, wf(z) - WE, z + v.d, wf(z) + WE, { c: 'main', fill: 0, w: 1, a: o * .28 }); } win(g, H, x, wf(x), v.d, WE, wOk(x, v.d), o); H.fn(g, wf, { from: 0, to: 4, a: o }); H.dot(g, 0, wf(0), { a: o }); H.dot(g, 4, wf(4), { a: o }); grip(g, H, x, wf(x), 'h', 'ink', s, { a: o }); }
      const e = .95, h0 = 1.35; if (v.pr > .01 || v.loc > .01) {
        H.axis(g, { marks: [[0, 'a'], [4, 'b']] }); if (v.xi > .01) { H.seg(g, KX, 0, KX, 3.2, { c: 'main', dash: true, a: v.xi * .8 }); H.t(g, KX, 0, 'ξ', { dy: 18, al: 'c', c: 'main', size: 20, a: v.xi }); }
        if (v.loc > .01) { const q = x => h0 + e / 2 + .5 * (x - KX) + .1 * Math.pow(x - KX, 2); H.fn(g, q, { from: KX - .75, to: KX + .75, c: 'main', w: 4.4, a: v.loc }); H.dot(g, KX, q(KX), { c: 'main', r: 6.5, a: v.loc }); }
        KP.forEach(q => { const a = v.pr * (v.sub > .5 ? .28 : 1); H.seg(g, q[0], h0, q[0], 0, { c: 'sec', dash: true, a: a * .6 }); H.dot(g, q[0], h0, { c: 'sec', a }); H.dot(g, q[0] + q[1] * q[2], h0 + e, { c: 'third', a: a * v.y }); H.seg(g, q[0], h0, q[0] + q[1] * q[2], h0 + e, { c: 'ink2', w: 1.6, a: a * v.y }); });
        for (let i = 1; i <= Math.round(v.n); i++) { const t = i % 2 ? 1 : -1, x = kx(i), y = x - t * kd(i), Y1 = h0 - .08 * (i % 3), Y2 = Y1 + e + .05 * (i % 2), a = v.pr; if (i < 5) { H.seg(g, x, 0, x, Y1, { c: 'sec', dash: true, a: a * .55 }); } H.seg(g, x, Y1, y, Y2, { c: 'ink2', w: 1.6, a: a * v.y }); H.dot(g, x, Y1, { c: 'sec', r: 5.5, a }); H.dot(g, y, Y2, { c: 'third', r: 5.5, a: a * v.y }); H.dot(g, x, 0, { c: 'sec', r: 4, a: max(a, .5) }); H.dot(g, y, 0, { c: 'third', r: 4, a: max(a, .5) * v.y }); }
        if (v.y > .5) { H.arrow(g, .32, h0 + e / 2, .32, h0 + e, { c: 'ink', w: 1.8, a: v.pr }); H.arrow(g, .32, h0 + e / 2, .32, h0, { c: 'ink', w: 1.8, a: v.pr }); H.t(g, .32, h0 + e / 2, 'ε_0', { dx: -9, al: 'r', a: v.pr }); } if (v.sub < .5) { H.t(g, kx(1), 0, 'x_1', { dy: 17, al: 'c', c: 'sec', a: v.pr }); H.t(g, kx(1) - kd(1), 0, 'y_1', { dy: 17, al: 'c', c: 'third', a: v.pr }); }
      }
      const pair = (x, y1, z, y2, a, big) => { H.seg(g, x, y1, x, y2, { c: 'bad', w: 1.8, a }); H.seg(g, z, y2, x, y2, { c: 'bad', w: 1.2, a: a * .7 }); H.dot(g, x, y1, { c: 'sec', r: big ? 6 : 4.4, a }); H.dot(g, z, y2, { c: 'third', r: big ? 6 : 4.4, a }); };
      if (v.osc > .01) { const y0 = 1.5, k = 1.35, X = x => .12 + 17 * x, q = v.osc; H.axis(g, { y: y0, a: q }); H.par(g, u => { const z = 1 / .25 + u * 62; return [X(1 / z), y0 + k * S(z)]; }, { n: 1600, w: 2.2, a: q * .85 }); H.rect(g, X(0) + .06, y0 - k, X(1 / 66), y0 + k, { c: 'ink', fill: .85, line: false, a: q }); for (let n = 4; n >= 1; n--) pair(X(1 / (2 * n * PI + PI / 2)), y0 + k, X(1 / (2 * n * PI)), y0, q, n < 3); H.dot(g, X(0), y0, { hollow: true, c: 'bad', r: 6, a: q }); H.t(g, X(0), y0, '0', { dy: 19, dx: 0, al: 'c', c: 'bad', a: q }); H.t(g, X(1 / (2.5 * PI)), y0 + k, 'x_1', { dy: -16, al: 'c', c: 'sec', a: q }); H.t(g, X(1 / (2 * PI)), y0, 'y_1', { dy: 18, al: 'c', c: 'third', a: q }); H.t(g, X(1 / (2.5 * PI)), y0 + k / 2, '差 1', { dx: -9, al: 'r', c: 'bad', a: q }); }
      if (v.ex > .01) { const q = v.ex, kX = 2.35, u = .5, X = t => .25 + kX * t, Y = t => u * t - .1; H.axis(g, { marks: [[X(0), '0']], a: q }); H.fn(g, x => Y(Math.exp((x - .25) / kX)), { from: X(0), a: q }); H.dot(g, X(0), Y(1), { a: q }); for (let n = 1; n <= 5; n++) pair(X(Math.log(n + 1)), Y(n + 1), X(Math.log(n)), Y(n), q, true); H.t(g, X(Math.log(3)), Y(2.5), '差 1', { dx: 10, dy: 2, c: 'bad', a: q }); for (let n = 1; n <= 5; n++) { H.seg(g, X(Math.log(n)), 0, X(Math.log(n)), .1, { c: 'third', w: 2, a: q }); } H.arrow(g, 2.7, .5, 4.1, .5, { c: 'bad', w: 3, a: q }); H.t(g, 1.35, 3.1, 'e^x', { a: q, size: 20 }); }
      if (v.st > .01) { const q = v.st, y1 = 2.1; H.axis(g, { marks: [[.1, '−1'], [2, '0', 'bad'], [3.9, '1']], a: q }); H.seg(g, .1, 0, 2, 0, { c: 'ink', w: 3.4, a: q }); H.seg(g, 2, y1, 3.9, y1, { c: 'ink', w: 3.4, a: q }); H.dot(g, 2, 0, { hollow: true, c: 'bad', r: 6, a: q }); for (let n = 8; n >= 1; n--) { const x = 2 - 1.9 / n; H.seg(g, x, 0, 2, y1, { c: 'bad', w: 1.2, a: q * .7 }); H.dot(g, x, 0, { c: 'sec', r: n < 5 ? 5.5 : 4, a: q }); } H.dot(g, 2, y1, { c: 'third', r: 7, a: q }); H.t(g, 2, y1, 'f(0)=1', { dy: -19, al: 'c', c: 'third', a: q }); H.t(g, 1.05, 0, '−1/n', { dy: -17, al: 'c', c: 'sec', a: q }); H.t(g, 2, y1 / 2, '差 1', { dx: 10, c: 'bad', a: q }); }
    }
  };

  /* 初等函数在定义区间里连续；孤零零的一点不算区间 */
  F['thm-elementary-cont'] = {
    view: { x: [-.55, 3.2], y: [-.62, 3.1] },
    base: { tx: 2.2 },
    grab: { p: 'tx', at: v => [v.tx, .95 * Math.sqrt(v.tx * v.tx * (v.tx - 1))], range: [1.02, 2.55] },
    scenes: { iso: { from: { tx: 2.5 }, p: { tx: 1.75 }, ms: 1800, drag: true, say: '右边这段随便代入；0 那点旁边没人，没法靠近', read: v => `$x\\to${v.tx.toFixed(2)}$，直接代入，$f(${v.tx.toFixed(2)})=${Math.sqrt(v.tx * v.tx * (v.tx - 1)).toFixed(2)}$` } },
    at: { stmt: 'iso' },
    draw(g, v, H, s) {
      const f = x => x < 1 ? NaN : .95 * Math.sqrt(x * x * (x - 1)), x = v.tx; H.axis(g, { marks: [[0, '0'], [1, '1'], [x, 'x_0', 'main']] }); H.seg(g, 1, 0, g.x1, 0, { c: 'third', w: 5 }); H.fn(g, f, { from: 1.0001 }); H.dot(g, 1, 0, { r: 5.5 });
      H.dot(g, 0, 0, { c: 'sec', r: 7 }); H.t(g, 0, 0, '孤立点', { dy: -21, al: 'c', c: 'sec' }); H.t(g, 1.25, 0, '', {}); H.t(g, g.x1, 0, '定义区间', { al: 'r', dx: -6, dy: -16, c: 'third' }); H.t(g, 2.1, f(2.1), '√(x^2(x−1))', { al: 'r', dx: -14, dy: -10 });
      H.seg(g, x, 0, x, f(x), { c: 'main', dash: true }); grip(g, H, x, f(x), 'h', 'main', s);
    }
  };

  /* 指数对数类等价：放大 0 附近，两条弯线都贴上 y = x */
  const zw = z => 1.35 / Math.pow(2, z), times = z => { const k = Math.pow(2, z); return k < 10 ? k.toFixed(k < 3 ? 1 : 0) : Math.round(k); };
  F['form-equiv-exp-log'] = {
    view: { x: [-1.7, 1.7], y: [-.95, 1.02], eq: true },
    base: { z: 0, ln: 1, ex: 1, two: 0, rt: 0, tx: .85, bar: 0, mir: 0 },
    scenes: {
      zoom: { from: { z: 0 }, p: { z: 1 }, ms: 2400, say: '拉滑杆放大 0 附近，两条弯线都贴上 $y=x$', knob: { p: 'z', min: 0, max: 6, step: .1, label: z => '放大 ' + times(z) + ' 倍' } },
      log: { from: { z: 0 }, p: { ex: 0, z: 1.2, bar: 1 }, ms: 1800, say: '先看 ln(1+x)，它和 x 的比趋于 1' },
      exp: { from: { mir: 0 }, p: { z: .7, mir: 1 }, ms: 1400, say: '$\\mathrm e^x-1$ 是它沿 $y=x$ 翻过去的，也贴着' },
      any: { from: { z: 0 }, p: { ln: 0, ex: 0, z: .8, two: 1 }, ms: 1800, say: '换底数 a，贴的线斜率变成 ln a' },
      pow: { from: { z: 0 }, p: { ln: 0, ex: 0, z: 1.2, rt: 1 }, ms: 1800, say: '$(1+x)^\\alpha-1$ 贴的是斜率为 $\\alpha$ 的线' }
    },
    at: { stmt: 'zoom', 'step-0': 'log', 'step-1': 'exp', 'step-2': 'any', 'step-3': 'pow' },
    draw(g, v, H) {
      const w = zw(v.z), L = f => x => { const y = f(x * w); return isFinite(y) ? y / w : NaN; }, ln = L(x => x > -.999 ? Math.log(1 + x) : NaN), ex = L(x => Math.exp(x) - 1), l2 = Math.LN2; H.axis(g, { marks: [] }); H.yaxis(g, {}); H.t(g, 0, 0, '0', { dx: 7, dy: 16, c: 'ink2' });
      H.fn(g, x => x, { c: 'main', w: 4, a: max(v.ln, v.ex) }); H.t(g, .55, .55, 'y = x', { dx: 16, dy: 26, c: 'main', a: v.bar > .5 ? 0 : max(v.ln, v.ex) });
      H.fn(g, ln, { c: 'sec', a: v.ln, steep: true }); H.fn(g, ex, { c: 'third', a: v.ex }); H.t(g, 1.2, ln(1.2), 'ln(1+x)', { dx: 6, dy: 20, c: 'sec', a: v.ln }); H.t(g, .5, ex(.5), 'e^x−1', { dx: -12, dy: -14, al: 'r', c: 'third', a: v.ex });
      if (v.two > .01) { H.fn(g, x => x * l2, { c: 'main', w: 4, a: v.two }); H.fn(g, L(x => Math.pow(2, x) - 1), { a: v.two }); H.t(g, .8, l2 * .8, '斜率 ln a', { dx: 14, dy: 14, c: 'main', a: v.two }); H.t(g, .95, L(x => Math.pow(2, x) - 1)(.95), 'a^x−1', { dx: -14, dy: -8, al: 'r', a: v.two }); }
      if (v.rt > .01) { [[.5, 'main', '斜率 1/2', '√(1+x)−1'], [2, 'main', '斜率 2', '(1+x)^2−1']].forEach(q => { H.fn(g, x => q[0] * x, { c: q[1], w: 4, a: v.rt }); H.fn(g, L(x => x > -1 ? Math.pow(1 + x, q[0]) - 1 : NaN), { w: 2.4, a: v.rt }); }); H.t(g, 1.1, .5, '√(1+x)−1', { dy: 24, al: 'c', a: v.rt }); H.t(g, -1.1, -.55, '斜率 1/2', { dy: -16, dx: -6, al: 'c', c: 'main', a: v.rt }); H.t(g, .38, .86, '(1+x)^2−1', { dx: -14, dy: -2, al: 'r', a: v.rt }); H.t(g, -.38, -.76, '斜率 2', { dx: 14, c: 'main', a: v.rt }); }
      if (v.mir > .01) [.35, .62].forEach(t => { const y = ln(t); H.seg(g, t, y, y, t, { c: 'ink2', dash: true, a: v.mir }); H.dot(g, t, y, { c: 'sec', r: 5, a: v.mir }); H.dot(g, y, t, { c: 'third', r: 5, a: v.mir }); });
      if (v.bar > .01) { const t = .8; H.seg(g, t, 0, t, t, { c: 'main', dash: true, a: v.bar }); H.dot(g, t, t, { c: 'main', a: v.bar }); H.seg(g, t, 0, t, ln(t), { c: 'sec', w: 4, a: v.bar }); H.dot(g, t, ln(t), { c: 'sec', a: v.bar }); }
      H.dot(g, 0, 0, { r: 5 });
    }
  };

  /* 单调 + 值域不缺口 = 连续：一跳，左边的值域条就断开 */
  const mv = (x, j) => .35 + .32 * x + .035 * x * x + (x >= 2 ? j : 0);
  F['lem-s15-mono-range'] = {
    view: { x: [-.75, 4.35], y: [-.62, 3.3] },
    base: { j: 0, on: 1, fill: 0, gap: 0, caseA: 0, caseB: 0 },
    grab: { p: 'j', at: v => [3.2, mv(3.2, v.j)], range: [0, 1], set: (x, y) => { const q = y - mv(3.2, 0); return q < .06 ? 0 : q; } },
    scenes: {
      pull: { from: { j: 0 }, p: { j: .85 }, ms: 1900, drag: true, say: '往上拽右半段，左边的值域条立刻断开', read: v => v.j ? '一跳就缺一截，单调的线再也补不回来' : '接上了，值域条也接上了' },
      right: { p: { caseB: 1 }, say: '带子里挑个高度，值域没缺口，必有 $x^*$ 取到' },
      filled: { p: { on: 0, fill: 1 }, say: '0 处蹦了一下，缺口却被往下走的那段填上' },
      gap: { p: { on: 0, gap: 1 }, say: '值域缺了 1 到 2 那一截，断口就在 1' }
    },
    at: { stmt: 'pull', 'step-2': 'right' },
    conds: [
      { scene: 'filled', breaks: 'step-1', why: '不单调时，$\\varphi(x)$ 不再夹在 $\\varphi(x_0)$ 和 $\\varphi(x_1)$ 之间，两头近，中间照样能飞出去。' },
      { scene: 'gap', breaks: 'step-2', why: '$x=1$ 左边的高度挨着 $1$，右边从 $2$ 起。中间挑 $y^*=\\frac32$，它落在缺口里，$x^*$ 找不到。' }
    ],
    draw(g, v, H, s) {
      const Yx = -.3, o = v.on, f = x => mv(x, v.j); H.axis(g, { marks: v.fill > .5 ? [[0, '0'], [4, '1']] : v.gap > .5 ? [[0, '0'], [2, '1', 'bad'], [4, '2']] : [[2, 'x_0']] }); H.yaxis(g, { x: Yx }); const bar = (a, b, c, q) => H.seg(g, Yx, a, Yx, b, { c, w: 8, a: q });
      if (o > .01) {
        bar(f(0), mv(2, 0), 'main', o); bar(f(2), f(4), 'main', o); H.fn(g, x => mv(x, 0), { from: 0, to: 2, a: o }); H.fn(g, f, { from: 2, to: 4, a: o }); if (v.j > .05) { H.seg(g, Yx, mv(2, 0), 2, mv(2, 0), { c: 'ink2', dash: true, a: o }); H.seg(g, Yx, f(2), 2, f(2), { c: 'ink2', dash: true, a: o }); H.dot(g, 2, mv(2, 0), { hollow: true, a: o }); H.t(g, Yx, (mv(2, 0) + f(2)) / 2, '缺口', { dx: 14, c: 'main', a: o * (v.j > .4 ? 1 : 0) }); } H.dot(g, 2, f(2), { a: o });
        if (v.caseB > .01) { const y0 = f(2), e = .62, y = y0 + e / 2; let x = 2; while (f(x) < y) x += .005; H.band(g, y0, y0 + e, { c: 'sec', fill: .2, a: v.caseB }); H.seg(g, Yx, y, x, y, { c: 'main', dash: true, a: v.caseB }); H.seg(g, x, y, x, 0, { c: 'main', dash: true, a: v.caseB }); H.seg(g, 2, 0, x, 0, { c: 'main', w: 5, a: v.caseB }); H.fn(g, f, { from: 2, to: x, c: 'main', w: 5, a: v.caseB }); H.dot(g, x, y, { c: 'main', r: 6, a: v.caseB }); H.t(g, x, 0, 'x^*', { dy: 17, al: 'c', c: 'main', a: v.caseB }); H.t(g, Yx, y, 'y^*', { dx: 14, dy: 0, c: 'main', a: v.caseB }); H.t(g, g.x1, y0 + e, 'ε', { al: 'r', dx: -8, dy: -13, c: 'sec', size: 19, a: v.caseB }); H.dot(g, 2, f(2), { a: v.caseB }); }
        if (s.drag) grip(g, H, 3.2, f(3.2), 'v', 'ink', s);
      }
      if (v.fill > .01) { const q = v.fill, k = 2.3; bar(0, k, 'main', q); H.seg(g, 0, k, 4, 0, { c: 'ink', w: 3.2, a: q }); H.seg(g, 0, 0, 0, k, { c: 'bad', dash: true, w: 2, a: q }); H.dot(g, 0, k, { hollow: true, c: 'bad', r: 6.5, a: q }); H.dot(g, 0, 0, { c: 'bad', r: 6.5, a: q }); H.dot(g, 4, 0, { a: q }); H.t(g, 0, k, '跳到 1 旁边', { dx: 14, dy: -8, c: 'bad', a: q }); }
      if (v.gap > .01) { const q = v.gap, k = .88; bar(0, k, 'main', q); bar(2 * k, 3 * k, 'main', q); H.seg(g, Yx, k, Yx, 2 * k, { c: 'bad', w: 2.4, dash: true, a: q }); H.seg(g, 0, 0, 2, k, { c: 'ink', w: 3.2, a: q }); H.seg(g, 2, 2 * k, 4, 3 * k, { c: 'ink', w: 3.2, a: q }); H.seg(g, 2, k, 2, 2 * k, { c: 'bad', dash: true, w: 2, a: q }); H.dot(g, 2, k, { hollow: true, c: 'bad', r: 6, a: q }); H.dot(g, 2, 2 * k, { c: 'bad', r: 6, a: q }); H.dot(g, 0, 0, { a: q }); H.dot(g, 4, 3 * k, { a: q }); H.t(g, Yx, 1.5 * k, '缺一截', { dx: 14, c: 'bad', a: q }); }
    }
  };

  /* 反函数的连续性：沿 y = x 翻过去，没断的还是没断 */
  const qf = x => .42 * x + .4 * x * x * x, QM = 1.12;
  F['thm-inverse-cont'] = {
    view: { x: [-2.35, 2.35], y: [-1.34, 1.22], eq: true },
    base: { tx: .9, fl: 1, on: 1, inv: 1, pt: 0, iv: 0, one: 0, iv2: 0, cut: 0, par: 0 },
    grab: { p: 'tx', at: v => [v.tx, qf(v.tx)], range: [-QM, QM] },
    scenes: {
      flip: { from: { fl: 0, tx: -.9 }, p: { fl: 1, pt: 1, tx: .95 }, ms: 2300, drag: true, say: '拖白点，看它的镜像走出的黄线断不断' },
      ij: { p: { inv: 0, iv: 1 }, say: '横轴上一整段 I，送到竖轴上一整段 J' },
      one: { p: { inv: 0, one: 1 }, say: '严格单调：每个高度只碰一次，倒得回去' },
      back: { from: { fl: 0 }, p: { iv2: 1 }, ms: 1500, say: '翻过来，黄线的高度填满整个 I，没处可跳' },
      cut: { from: { fl: 0 }, p: { on: 0, inv: 0, cut: 1 }, ms: 1700, say: '白线中间缺一段，翻过去就成了一跳' },
      twice: { from: { fl: 0 }, p: { on: 0, inv: 0, par: 1 }, ms: 1700, say: '翻过来以后，同一个 1/4 对着两个高度' }
    },
    at: { stmt: 'flip', 'step-0': 'ij', 'step-1': 'one', 'step-2': 'back' },
    conds: [
      { scene: 'cut', breaks: 'step-2', why: '$f^{-1}$ 的值域就是 $f$ 的定义域 $(-\\infty,-1)\\cup[0,+\\infty)$，缺了一截，不是区间。' },
      { scene: 'twice', breaks: 'step-1', why: '$f(-\\frac12)=f(\\frac12)=\\frac14$，不是一一对应，反函数从这一步起就不存在。' }
    ],
    draw(g, v, H, s) {
      const mir = (x, y) => { const m = (x + y) / 2, d = (x - y) / 2, c = 1 - 2 * v.fl; return [m + d * c, m - d * c]; }, D = -1.34; H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.3, a: .8 }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.3, a: .8 }); H.seg(g, D, D, 1.3, 1.3, { c: 'ink2', dash: true, a: v.inv + v.cut + v.par }); H.t(g, 1.02, 1.02, 'y=x', { dx: 14, dy: 0, c: 'ink2', a: max(v.cut, v.par, v.inv) });
      if (v.on > .01) {
        if (v.iv > .01) { H.seg(g, -QM, 0, QM, 0, { c: 'sec', w: 6, a: v.iv }); H.seg(g, 0, qf(-QM), 0, qf(QM), { c: 'third', w: 6, a: v.iv }); [-QM, QM].forEach(x => { H.seg(g, x, 0, x, qf(x), { c: 'sec', dash: true, a: v.iv }); H.seg(g, x, qf(x), 0, qf(x), { c: 'third', dash: true, a: v.iv }); }); H.t(g, -.62, 0, 'I', { dy: 17, al: 'c', c: 'sec', size: 20, a: v.iv }); H.t(g, 0, -.62, 'J', { dx: -12, al: 'r', c: 'third', size: 20, a: v.iv }); }
        if (v.one > .01) [-.55, .2, .7].forEach(y => { const x = root(t => qf(t) - y, -QM, QM); H.seg(g, -1.6, y, 1.6, y, { c: 'third', dash: true, a: v.one * .8 }); H.dot(g, x, y, { c: 'main', r: 6, a: v.one }); H.seg(g, x, y, x, 0, { c: 'main', dash: true, a: v.one }); });
        H.par(g, u => { const x = -QM + 2 * QM * u; return mir(x, qf(x)); }, { c: 'main', w: 4, a: v.on * v.inv }); H.par(g, u => { const x = -QM + 2 * QM * u; return [x, qf(x)]; }, { w: 3.2, a: v.on * (v.iv2 > .5 ? .4 : 1) });
        if (v.iv2 > .01) { H.seg(g, 0, -QM, 0, QM, { c: 'sec', w: 6, a: v.iv2 }); H.t(g, 0, .7, 'I', { dx: -12, al: 'r', c: 'sec', size: 20, a: v.iv2 }); H.seg(g, qf(-QM), 0, qf(QM), 0, { c: 'third', w: 6, a: v.iv2 }); H.t(g, .72, 0, 'J', { dy: 17, al: 'c', c: 'third', size: 20, a: v.iv2 }); H.par(g, u => { const x = -QM + 2 * QM * u; return mir(x, qf(x)); }, { c: 'main', w: 4, a: v.iv2 }); }
        if (v.pt > .01) { const x = v.tx, y = qf(x), m = mir(x, y); H.seg(g, x, y, m[0], m[1], { c: 'ink2', dash: true, a: v.pt }); H.dot(g, m[0], m[1], { c: 'main', r: 7, a: v.pt }); H.t(g, -QM, qf(-QM), 'f', { dx: -10, dy: -4, al: 'r', size: 19, a: v.pt }); H.t(g, qf(-QM), -QM, 'f^{−1}', { dx: 14, dy: 2, c: 'main', a: v.pt * v.fl }); grip(g, H, x, y, 'h', 'ink', s, { a: v.pt }); }
      }
      if (v.cut > .01) { const k = .62, q = v.cut, P = [[-3, -2 * k / k, 0]]; H.seg(g, -2.35, -2.35 + k, -k, 0, { w: 2.6, a: q * .55 }); H.seg(g, 0, 0, 1.3, 1.3, { w: 2.6, a: q * .55 }); H.dot(g, -k, 0, { hollow: true, r: 5, a: q * .8 }); H.t(g, -k, 0, '−1', { dx: -4, dy: -15, al: 'r', c: 'ink2', a: q }); H.t(g, -1.15, -.53, 'f', { dx: -14, dy: -6, al: 'r', size: 19, a: q });
        const A = mir(-1.7, -1.7 + k), B = mir(-k, 0); H.seg(g, A[0], A[1], B[0], B[1], { c: 'main', w: 4, a: q }); H.seg(g, 0, 0, 1.3, 1.3, { c: 'main', w: 4, a: q }); H.seg(g, 0, -k, 0, 0, { c: 'bad', w: 3, dash: true, a: q * v.fl }); H.dot(g, B[0], B[1], { hollow: true, c: 'bad', r: 6, a: q }); H.dot(g, 0, 0, { c: 'bad', r: 6, a: q }); H.t(g, .1, -k * .55, 'f^{−1} 在 0 跳了', { dx: 6, dy: 2, c: 'bad', a: q * v.fl }); }
      if (v.par > .01) { const q = v.par, k = 1.05; H.par(g, u => { const x = -1 + 2 * u; return [k * x, k * x * x]; }, { w: 2.6, a: q * .55 }); H.par(g, u => { const x = -1 + 2 * u; return mir(k * x, k * x * x); }, { c: 'main', w: 4, a: q }); H.seg(g, k / 4, -1.25, k / 4, 1.15, { c: 'bad', w: 2, dash: true, a: q * v.fl }); [-.5, .5].forEach(x => { const m = mir(k * x, k / 4); H.dot(g, m[0], m[1], { c: 'bad', r: 6.5, a: q }); }); H.t(g, k / 4, k / 2, '1/2', { dx: -11, dy: -10, al: 'r', c: 'bad', a: q * v.fl }); H.t(g, k / 4, -k / 2, '−1/2', { dx: -11, dy: 10, al: 'r', c: 'bad', a: q * v.fl }); H.t(g, -k, k, 'x^2', { dx: -12, dy: 4, al: 'r', a: q }); }
    }
  };

  /* 三角函数连续：高度差再大，也大不过走过的那段弧 */
  F['thm-trig-cont'] = {
    view: { x: [-.45, 1.62], y: [-.13, 1.1], eq: true },
    base: { t: 1.15, sn: 1, cs: 0 },
    grab: { p: 't', at: v => [Math.cos(v.t), S(v.t)], range: [.05, 1.5], set: (x, y) => Math.atan2(max(y, .001), x) },
    scenes: {
      sin: { from: { t: 1.4 }, p: { t: 1.05 }, ms: 1900, drag: true, say: '拖动点，高度差总比走过的弧短', read: v => `弧长 $${abs(v.t - .45).toFixed(2)}$，高度差 $${abs(S(v.t) - S(.45)).toFixed(2)}$` },
      s0: { p: { t: 1.05 }, say: '竖的一段是 sin 的差，弧是 x 的差' },
      s1: { p: { t: 1.05, sn: .25, cs: 1 }, say: '横的一段是 cos 的差，也比弧短' },
      s2: { from: { t: 1.05 }, p: { t: .62, cs: 1 }, ms: 1500, say: '弧缩到 ε 以内，两段差自然都在 ε 以内' }
    },
    at: { stmt: 'sin', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    draw(g, v, H, s) {
      const a = .45, t = v.t, P = [Math.cos(a), S(a)], Q = [Math.cos(t), S(t)]; H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.3, a: .8 }); H.ring(g, 0, 0, 1, { from: -.1, to: 1.95, c: 'ink2', w: 1.8, a: .9 }); H.seg(g, 0, 0, P[0], P[1], { c: 'ink2', w: 1.6 }); H.seg(g, 0, 0, Q[0], Q[1], { c: 'ink2', w: 1.6 });
      H.ring(g, 0, 0, 1, { from: min(a, t), to: max(a, t), c: 'main', w: 6 }); H.seg(g, P[0], P[1], Q[0], P[1], { c: v.cs > .3 ? 'third' : 'ink2', w: v.cs > .3 ? 4.6 : 1.6, dash: v.cs < .3 }); H.seg(g, Q[0], P[1], Q[0], Q[1], { c: 'sec', w: 5, a: v.sn });
      const m = (a + t) / 2, big = abs(t - a) > .22; H.t(g, Math.cos(m), S(m), '|x−x_0|', { dx: 12, dy: -8, c: 'main' }); if (big) H.t(g, Q[0], (P[1] + Q[1]) / 2, '|sin x−sin x_0|', { dx: -10, al: 'r', c: 'sec', a: v.sn > .5 ? 1 : 0 }); if (big) H.t(g, (P[0] + Q[0]) / 2, P[1], '|cos x−cos x_0|', { dy: 17, dx: -14, al: 'c', c: 'third', a: v.cs });
      H.dot(g, 0, 0, { r: 4 }); H.dot(g, P[0], P[1], { r: 6 }); H.t(g, P[0], P[1], 'x_0', { dx: 12, dy: 6 }); H.t(g, Q[0], Q[1], 'x', { dx: -2, dy: -19, al: 'c' }); grip(g, H, Q[0], Q[1], 'h', 'ink', s);
    }
  };

  /* 指数函数连续：框越窄就越扁 */
  const ea = 2.6, ep = t => Math.pow(ea, t);
  F['thm-exp-cont'] = {
    view: { x: [-1.45, 1.45], y: [-.42, 2.95] },
    base: { n: 3, box: 1, ch: 0, mir: 0, c: 0 },
    scenes: {
      box: { from: { n: 1 }, p: { n: 3 }, ms: 2200, say: '$|x|<\\frac1n$ 时曲线关在框里，n 越大框越扁', knob: { p: 'n', min: 1, max: 15, step: 1, label: x => 'n = ' + Math.round(x) } },
      chord: { p: { box: 0, ch: 1 }, say: '这些点都不高过斜线，斜线到 1，它们也到 1' },
      sq: { from: { n: 1.2 }, p: { n: 4 }, ms: 1700, say: '两头夹到 1，中间的 $a^t$ 只能到 1' },
      mir: { p: { n: 4, mir: 1 }, say: '底小于 1 就左右翻个面，框照样扁下去' },
      move: { from: { c: 0 }, p: { n: 4, c: .72 }, ms: 1500, say: '换到 $x_0$，框只是整体放大 $a^{x_0}$ 倍' }
    },
    at: { stmt: 'box', 'step-0': 'chord', 'step-1': 'sq', 'step-2': 'mir', 'step-3': 'move' },
    draw(g, v, H) {
      const n = max(1, v.n), h = 1 / n, c = v.c, y0 = ep(c), hi = y0 * ep(h), lo = y0 * ep(-h); H.axis(g, { marks: c > .4 ? [[c, 'x_0', 'main']] : [] }); H.yaxis(g, {});
      if (v.box > .01) { H.rect(g, c - h, lo, c + h, hi, { c: 'main', fill: .22, w: 2.4, a: v.box }); H.seg(g, c - h, 0, c + h, 0, { c: 'main', w: 5, a: v.box }); if (c < .1) { H.t(g, h, 0, '1/n', { dy: 17, al: 'c', c: 'main', a: v.box }); H.t(g, -h, 0, '−1/n', { dy: 17, al: 'c', c: 'main', a: v.box * (h > .16 ? 1 : 0) }); if (hi - lo > .5) { H.t(g, -h, hi, 'a^{1/n}', { dx: -8, dy: 0, al: 'r', c: 'main', a: v.box }); H.t(g, h, lo, 'a^{−1/n}', { dx: 8, dy: 6, c: 'main', a: v.box }); } } }
      H.fn(g, ep, { a: 1 - .65 * v.mir }); H.fn(g, t => ep(-t), { c: 'sec', a: v.mir }); if (v.ch > .01) { H.seg(g, 0, 1, 1, ea, { c: 'sec', w: 2.6, a: v.ch }); for (let i = 9; i >= 1; i--) { H.seg(g, 1 / i, 0, 1 / i, ep(1 / i), { c: 'ink2', dash: true, a: v.ch * .6 }); H.dot(g, 1 / i, ep(1 / i), { c: 'main', r: i < 4 ? 6 : 4.4, a: v.ch }); if (i < 3) H.t(g, 1 / i, 0, i > 1 ? '1/' + i : '1', { dy: 17, al: 'c', c: 'ink2', a: v.ch }); } H.t(g, .62, 1 + .62 * (ea - 1), '1+(a−1)/n', { dx: -12, dy: -4, al: 'r', c: 'sec', a: v.ch }); }
      H.t(g, c > .4 ? -1.05 : 1.02, c > .4 ? ep(-1.05) : ep(1.02), 'a^x', { dx: c > .4 ? 0 : 12, dy: c > .4 ? -16 : 14, a: v.mir > .5 ? 0 : 1 }); H.dot(g, c, y0, { c: 'main', r: 6 }); if (c < .1) H.t(g, 0, 1, '1', { dx: -9, dy: v.box > .5 && h > .3 ? -12 : -14, al: 'r', c: 'ink2', a: 1 }); if (v.mir > .01) { H.t(g, -.98, ep(.98), 'a<1', { dx: 12, dy: -4, c: 'sec', a: v.mir }); }
    }
  };

  /* 复合：两级接力，圆心都是实心的，踩中也不怕 */
  const RY = [2.5, 1.25, 0], G1 = d => .5 * d + .06 * d * d, G2 = u => 1.75 * u - .22 * u * u, EP = .78, ET = min(reach(G2, 0, EP, 0, 1, 3), reach(G2, 0, EP, 0, -1, 3)), DL = min(reach(G1, 0, ET, 0, 1, 3), reach(G1, 0, ET, 0, -1, 3));
  F['thm-composite-cont'] = {
    view: { x: [-2.6, 2.6], y: [-.62, 3.05] }, tall: 236,
    base: { d: 1.5, one: 0, e: 0, h: 0, dl: 0, fan: 0, mid: 0 },
    grab: { p: 'd', at: v => [v.d, RY[0]], range: [-2, 2] },
    scenes: {
      run: { from: { d: 1.9 }, p: { d: .8, one: 1, mid: 1 }, ms: 2000, drag: true, say: '拖 x 靠 $x_0$，u 靠 $g(x_0)$，y 靠最下面那点' },
      relay: { from: { h: 0, dl: 0 }, p: { e: 1, h: 1, dl: 1 }, ms: 1300, say: '从下往上要：ε 换 η，η 再换 δ' },
      hit: { from: { fan: 0 }, p: { e: 1, h: 1, dl: 1, fan: 1, mid: .5 }, ms: 1200, say: 'u 正好踩中 $u_0$ 也没事，送到的就是 $f(u_0)$' },
      all: { p: { e: 1, h: 1, dl: 1, fan: 1, mid: 1 }, say: '$x_0$ 自己也走这条路，两级都不断' }
    },
    at: { stmt: 'run', 'step-0': 'relay', 'step-1': 'hit', 'step-2': 'all' },
    draw(g, v, H, s) {
      const X0 = g.x0 + .1, X1 = g.x1 - .1, nm = [['x', 'x_0', 'sec'], ['u', 'u_0', 'third'], ['y', 'f(u_0)', 'main']], R = [[DL, v.dl, 'δ'], [ET, v.h, 'η'], [EP, v.e, 'ε']];
      const path = (d, a, w) => { const u = G1(d), y = G2(u); H.arrow(g, d, RY[0] - g.py * 7, u, RY[1] + g.py * 7, { c: 'sec', w, a, z: 8 }); H.arrow(g, u, RY[1] - g.py * 7, y, RY[2] + g.py * 8, { c: 'third', w, a, z: 8 }); return [u, y]; };
      R.forEach((r, i) => { H.rect(g, -r[0], RY[i] - g.py * 10, r[0], RY[i] + g.py * 10, { c: nm[i][2], fill: .28, a: r[1], w: 1.4 }); H.t(g, r[0], RY[i], r[2], { dx: 9, dy: -13, c: nm[i][2], a: r[1], size: 19 }); });
      nm.forEach((q, i) => { H.seg(g, X0, RY[i], X1, RY[i], { c: 'ink2', w: 1.6 }); H.t(g, X1, RY[i], q[0], { al: 'r', dy: -14, dx: -2, c: q[2], size: 18 }); }); H.t(g, X0, (RY[0] + RY[1]) / 2, 'g', { dx: 2, c: 'ink2', size: 18 }); H.t(g, X0, (RY[1] + RY[2]) / 2, 'f', { dx: 2, c: 'ink2', size: 18 });
      if (v.fan > .01) { for (let i = -4; i <= 4; i++) if (i) { const d = i / 4 * DL * .92, q = path(d, v.fan * .7, 1.5); H.dot(g, d, RY[0], { c: 'sec', r: 3.6, a: v.fan }); H.dot(g, q[0], RY[1], { c: 'third', r: 3.6, a: v.fan }); H.dot(g, q[1], RY[2], { c: 'main', r: 3.6, a: v.fan }); } H.arrow(g, 0, RY[1] - g.py * 8, 0, RY[2] + g.py * 9, { c: 'third', w: 3.4, a: v.fan }); if (v.mid > .8) H.arrow(g, 0, RY[0] - g.py * 8, 0, RY[1] + g.py * 9, { c: 'sec', w: 3.4, a: v.fan }); }
      if (v.one > .01) { const q = path(v.d, v.one, 2.6); H.dot(g, q[0], RY[1], { c: 'third', r: 6.5, a: v.one }); H.dot(g, q[1], RY[2], { c: 'main', r: 7, a: v.one }); }
      nm.forEach((q, i) => H.dot(g, 0, RY[i], { c: q[2], r: 5.5, hollow: i === 0 && v.mid < .8 })); if (v.one > .01) grip(g, H, v.d, RY[0], 'h', 'sec', s, { a: v.one });
      H.t(g, 0, RY[0], 'x_0', { dy: -20, al: 'c', c: 'sec' }); H.t(g, 0, RY[1], 'u_0', { dx: v.fan > .5 ? 26 : 10, dy: v.h > .3 ? -22 : -14, c: 'third', a: v.fan > .5 ? 0 : 1 }); H.t(g, 0, RY[2], 'f(u_0)', { dy: 19, al: 'c', c: 'main' });
    }
  };

  /* 四则运算保持连续：总误差就是两段误差叠起来 */
  const ZX = 1.75, af = x => .68 + .08 * (x - ZX) + .045 * Math.pow(x - ZX, 2), ag = x => 1.12 + .25 * (x - ZX) - .015 * Math.pow(x - ZX, 3);
  F['thm-cont-arith'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.2] },
    base: { tx: 3.6 },
    grab: { p: 'tx', at: v => [v.tx, af(v.tx) + ag(v.tx)], range: [.1, 4.1] },
    scenes: { add: { from: { tx: 4 }, p: { tx: 3.35 }, ms: 1700, drag: true, say: '拖动 x，上面的差总是下面两段差之和', read: v => `$f$ 差 $${(af(v.tx) - af(ZX)).toFixed(2)}$，$g$ 差 $${(ag(v.tx) - ag(ZX)).toFixed(2)}$，和差 $${(af(v.tx) + ag(v.tx) - af(ZX) - ag(ZX)).toFixed(2)}$` } },
    at: { stmt: 'add' },
    draw(g, v, H, s) {
      const x = v.tx, F1 = af(ZX), G = ag(ZX), sm = t => af(t) + ag(t), d1 = af(x) - F1, d2 = ag(x) - G; H.axis(g, { marks: [[ZX, 'x_0'], [x, 'x', 'ink']] }); H.seg(g, ZX, 0, ZX, F1 + G, { c: 'ink2', dash: true, a: .6 }); H.seg(g, x, 0, x, sm(x), { c: 'ink2', dash: true, a: .6 });
      [F1, G, F1 + G].forEach((y, i) => H.seg(g, ZX, y, x, y, { c: ['sec', 'third', 'ink2'][i], dash: true, a: .8 })); H.fn(g, af, { c: 'sec', w: 2.6 }); H.fn(g, ag, { c: 'third', w: 2.6 }); H.fn(g, sm, { c: 'main' });
      H.seg(g, x, F1, x, F1 + d1, { c: 'sec', w: 6 }); H.seg(g, x + g.px * 0, G, x, G + d2, { c: 'third', w: 6 }); H.seg(g, x, F1 + G, x, F1 + G + d1, { c: 'sec', w: 6 }); H.seg(g, x, F1 + G + d1, x, F1 + G + d1 + d2, { c: 'third', w: 6 });
      H.dot(g, ZX, F1, { c: 'sec' }); H.dot(g, ZX, G, { c: 'third' }); H.dot(g, ZX, F1 + G, { c: 'main', r: 6 }); H.t(g, .1, af(.1), 'f', { dy: 15, c: 'sec', size: 19 }); H.t(g, .1, ag(.1), 'g', { dy: -14, c: 'third', size: 19 }); H.t(g, .1, sm(.1), 'f+g', { dy: -16, c: 'main' }); grip(g, H, x, sm(x), 'h', 'main', s);
    }
  };

  /* 1 的无穷次方：都是 1^∞，落点却听 v(u−1) 的 */
  const pw = [[2, 'third', '(1+2x)^{1/x}', 'e^2'], [1, 'main', '(1+x)^{1/x}', 'e'], [0, 'sec', '(1+x^2)^{1/x}', '1']], pf = [x => Math.pow(1 + 2 * x, 1 / x), x => Math.pow(1 + x, 1 / x), x => Math.pow(1 + x * x, 1 / x)];
  F['meth-1-inf'] = {
    view: { x: [-.09, 1], y: [-1, 8.4] },
    base: { tx: .3, fin: 1, inf: 0 },
    grab: { p: 'tx', at: v => [v.tx, pf[1](v.tx)], range: [.01, .92], wide: true },
    scenes: {
      land: { from: { tx: .85 }, p: { tx: .22 }, ms: 2200, drag: true, say: '底都趋于 1，指数都趋于 ∞，落点各不相同', read: v => `$x=${v.tx.toFixed(2)}$：三个高度 $${pf[0](v.tx).toFixed(2)}$、$${pf[1](v.tx).toFixed(2)}$、$${pf[2](v.tx).toFixed(2)}$` },
      three: { p: { tx: .08 }, say: '看 v(u−1)：趋于 2、1、0，落在 e²、e、1' },
      inf: { p: { fin: 0, inf: 1 }, say: 'v(u−1) 冲到 +∞，它也冲天；到 −∞，它就归 0' }
    },
    at: { stmt: 'land', 'step-2': 'three', 'step-4': 'inf' },
    draw(g, v, H, s) {
      H.axis(g, { marks: [[0, '0']] }); H.yaxis(g, {}); const x = v.tx;
      if (v.fin > .01) { H.seg(g, x, 0, x, pf[0](x), { c: 'ink2', dash: true, a: v.fin }); pf.forEach((f, i) => { const q = pw[i], y = Math.exp(q[0]); H.fn(g, f, { from: .004, c: q[1], w: i === 1 ? 4 : 2.8, a: v.fin }); H.dot(g, 0, y, { hollow: true, c: q[1], r: 6, a: v.fin }); H.t(g, 0, y, q[3], { dx: 12, dy: i === 0 ? -6 : i === 1 ? -12 : 14, c: q[1], size: 19, a: v.fin }); H.dot(g, x, f(x), { c: q[1], r: 6, a: v.fin }); }); H.t(g, .5, pf[0](.5), pw[0][2], { dx: 4, dy: -14, c: 'third', a: v.fin }); H.t(g, .5, pf[1](.5), pw[1][2], { dy: -15, c: 'main', a: v.fin }); H.t(g, .5, pf[2](.5), pw[2][2], { dy: 19, c: 'sec', a: v.fin }); grip(g, H, x, pf[1](x), 'h', 'main', s, { a: v.fin }); }
      if (v.inf > .01) { H.fn(g, t => Math.pow(1 + Math.sqrt(t), 1 / t), { from: .06, c: 'main', w: 4, a: v.inf, steep: true }); H.fn(g, t => Math.pow(1 / (1 + Math.sqrt(t)), 1 / t), { from: .003, c: 'sec', w: 4, a: v.inf }); H.t(g, .36, Math.pow(1 + Math.sqrt(.36), 1 / .36), '(1+√x)^{1/x}', { dx: 10, dy: -8, c: 'main', a: v.inf }); H.t(g, .5, Math.pow(1 / (1 + Math.sqrt(.5)), 2), '(1+√x)^{−1/x}', { dy: -16, c: 'sec', a: v.inf }); H.dot(g, 0, 0, { hollow: true, c: 'sec', r: 6, a: v.inf }); }
    }
  };

  /* 不一致连续：两点越挤越近，高度差就是不减 */
  F['prop-s15-not-uniform'] = {
    view: { x: [-.25, 4.35], y: [-.62, 3.35] },
    base: { n: 3, a: 1, b: 0, c: 0 },
    scenes: {
      inv: { from: { n: 1 }, p: { n: 4 }, ms: 2000, say: '两点越挤越近，高度差一直是 1', knob: { p: 'n', min: 1, max: 6, step: 1, label: x => '第 ' + Math.round(x) + ' 对' } },
      sq: { from: { n: 1 }, p: { n: 4, a: 0, b: 1 }, ms: 1500, say: 'x² 越往右越陡，横着差一点，竖着差 2 多' },
      osc: { from: { n: 1 }, p: { n: 4, a: 0, c: 1 }, ms: 1500, say: '一点在峰顶，一点在 0，越靠 0 挤得越近' }
    },
    at: { stmt: 'inv', 'step-2': 'inv', 'step-3': 'sq', 'step-4': 'osc' },
    draw(g, v, H) {
      const n = Math.round(v.n), pair = (x, y1, z, y2, a, hot) => { if (a < .01) return; H.rect(g, x, y1, z, y2, { c: 'main', fill: hot ? .3 : .1, w: hot ? 2 : 1, a: a * (hot ? 1 : .5) }); H.dot(g, x, y1, { c: 'sec', r: hot ? 6 : 4.4, a }); H.dot(g, z, y2, { c: 'third', r: hot ? 6 : 4.4, a }); };
      if (v.a > .01) { const X = x => 6.6 * x, Y = y => .42 * y; H.axis(g, { marks: [[0, '0']], a: v.a }); H.yaxis(g, { a: v.a }); H.fn(g, x => x > .02 ? Y(6.6 / x) : NaN, { from: .03, a: v.a, steep: true }); for (let i = 1; i <= n; i++) pair(X(1 / (i + 1)), Y(i + 1), X(1 / (i + 2)), Y(i + 2), v.a, i === n); const i = n; H.seg(g, X(1 / (i + 1)), 0, X(1 / (i + 2)), 0, { c: 'main', w: 5, a: v.a }); H.t(g, X(1 / (i + 1)), Y(i + 1.5), '差 1', { dx: 12, dy: 0, c: 'main', a: v.a }); H.t(g, 2.3, Y(6.6 / 2.3), '1/x', { dx: -12, dy: 20, al: 'r', a: v.a, size: 18 }); }
      if (v.b > .01) { const X = x => .72 * x, Y = y => .118 * y; H.axis(g, { marks: [[0, '0'], [X(n), 'n', 'third']], a: v.b }); H.fn(g, x => Y(Math.pow(x / .72, 2)), { from: 0, a: v.b }); for (let i = 1; i <= n; i++) pair(X(i + 1 / i), Y(Math.pow(i + 1 / i, 2)), X(i), Y(i * i), v.b, i === n); H.t(g, X(n), Y(n * n + 1), '差 2 多', { dx: -10, al: 'r', c: 'main', a: v.b }); H.t(g, X(5.1), Y(26), 'x^2', { dx: -12, dy: -2, al: 'r', a: v.b, size: 18 }); }
      if (v.c > .01) { const y0 = 1.5, k = 1.35, X = x => .12 + 17 * x; H.axis(g, { y: y0, a: v.c }); H.par(g, u => { const z = 1 / .25 + u * 62; return [X(1 / z), y0 + k * S(z)]; }, { n: 1600, w: 2.2, a: v.c * .8 }); H.rect(g, X(0) + .06, y0 - k, X(1 / 66), y0 + k, { c: 'ink', fill: .8, line: false, a: v.c }); for (let i = n; i >= 1; i--) pair(X(1 / (2 * i * PI + PI / 2)), y0 + k, X(1 / (2 * i * PI)), y0, v.c, true); H.t(g, X(0), y0, '0', { dy: 19, al: 'c', c: 'ink2', a: v.c }); H.t(g, X(1 / (2 * PI)), y0 + k / 2, '差 1', { dx: 10, c: 'main', a: v.c }); }
    }
  };
})();

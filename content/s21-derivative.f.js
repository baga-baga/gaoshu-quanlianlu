/* 主图：2.1 导数的概念。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, PI = Math.PI, S = Math.sin, C = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  // 能拖的点：圆点加两个小箭头，v 上下，h 左右
  function grip(g, H, x, y, dir, c, s, q) {
    q = q || {}; H.dot(g, x, y, { c, r: H.pin ? 6 : 8, a: q.a, hollow: q.hollow }); if (H.pin || !s.drag) return; const k = g.ctx, X = g.X(x), Y = g.Y(y); k.save(); k.globalAlpha = (q.a == null ? 1 : q.a) * .9; k.fillStyle = H.col(c);
    [-1, 1].forEach(t => { k.beginPath(); if (dir === 'v') { k.moveTo(X, Y + t * 19); k.lineTo(X - 5, Y + t * 13); k.lineTo(X + 5, Y + t * 13); } else { k.moveTo(X + t * 19, Y); k.lineTo(X + t * 13, Y - 5); k.lineTo(X + t * 13, Y + 5); } k.closePath(); k.fill(); }); k.restore();
  }

  /* 导数：割线绕着 M0 转，转成切线 */
  const DX = 1.55, df = x => .42 + .1 * x + .165 * x * x, dk = x => .1 + .33 * x, ratio = (f, a, h) => (f(a + h) - f(a)) / h;
  F['def-derivative'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.35] },
    base: { h: 1.9 },
    grab: { p: 'h', at: v => [DX + v.h, df(DX + v.h)], range: [-1.4, 2.15], set: x => { const h = x - DX; return abs(h) < .012 ? .012 : h; } },
    scenes: { turn: { from: { h: 2.1 }, p: { h: 1.45 }, ms: 2000, drag: true, say: '拖动 M 往 $M_0$ 靠，看割线转成切线', read: v => `割线斜率 $\\frac{\\Delta y}{\\Delta x}=${ratio(df, DX, v.h).toFixed(3)}$，切线斜率 $${dk(DX).toFixed(3)}$` } },
    at: { stmt: 'turn' },
    draw(g, v, H, s) {
      const h = v.h, x = DX + h, y = df(x), y0 = df(DX), k = ratio(df, DX, h), near = abs(h) < .1, up = h > 0; H.axis(g, { marks: [[DX, 'x_0']].concat(abs(h) / g.px > 46 ? [[x, 'x_0+Δx']] : []) }); H.seg(g, DX, 0, DX, y0, { c: 'ink2', dash: true, a: .6 }); H.seg(g, x, 0, x, min(y, y0), { c: 'ink2', dash: true, a: .6 });
      H.fn(g, df); H.line(g, DX, y0, dk(DX), { c: 'main', w: near ? 5 : 2.4, dash: !near, len: 190 }); if (!near) H.seg(g, DX - 1.6, y0 - 1.6 * k, max(DX, x) + .7, y0 + (max(DX, x) + .7 - DX) * k, { c: 'sec', w: 2.8 });
      if (!near) { H.seg(g, DX, y0, x, y0, { c: 'ink2', w: 2.4 }); H.seg(g, x, y0, x, y, { c: 'third', w: 3.6 }); if (abs(h) / g.px > 34) H.t(g, (DX + x) / 2, y0, 'Δx', { dy: up ? 15 : -14, al: 'c', c: 'ink2' }); if (abs(y - y0) / g.py > 22) H.t(g, x, (y + y0) / 2, 'Δy', { dx: up ? 11 : -11, al: up ? 'l' : 'r', c: 'third' }); }
      H.dot(g, DX, y0, { c: near ? 'main' : 'ink', r: 6.5 }); H.t(g, DX, y0, 'M_0', { dx: up ? -8 : 10, dy: up ? -17 : 16, al: up ? 'r' : 'l' }); if (!near) H.t(g, x, y, 'M', { dx: -10, dy: -14, al: 'r', c: 'sec', size: 19 }); H.t(g, 3.75, y0 + dk(DX) * (3.75 - DX), near ? '切线' : '切线', { dy: 20, al: 'c', c: 'main', a: !near && x > 3.4 && false ? 0 : 1 }); grip(g, H, x, y, 'h', near ? 'main' : 'sec', s);
    }
  };

  /* 单侧导数：同一个 h，光滑处两条割线并成一条，尖角处各停各的 */
  const PA = { c: 1.02, f: d => 1.5 + .55 * d - .5 * d * d + .2 * d * d * d }, PB = { c: 3.08, f: d => d < 0 ? .95 - .75 * d - .25 * d * d : .95 + 1.05 * d - .3 * d * d };
  F['def-one-sided-deriv'] = {
    view: { x: [0, 4.1], y: [-.5, 2.95] },
    base: { h: .2 },
    scenes: { two: { from: { h: .85 }, p: { h: .22 }, ms: 2400, say: '拉近两点：左图并成一条，右图各停各的', knob: { p: 'h', min: .02, max: .85, step: .01, label: x => 'h = ' + x.toFixed(2) }, read: v => `左图斜率 $${ratio(PA.f, 0, -v.h).toFixed(2)}$ 和 $${ratio(PA.f, 0, v.h).toFixed(2)}$；右图 $${ratio(PB.f, 0, -v.h).toFixed(2)}$ 和 $${ratio(PB.f, 0, v.h).toFixed(2)}$` },
      near: { from: { h: .85 }, p: { h: .12 }, ms: 2400, say: '左右极限各算各的：左图相等，右图不相等' } },
    at: { stmt: 'two', 'step-0': 'near' },
    draw(g, v, H) {
      H.seg(g, 2.05, .1, 2.05, 2.8, { c: 'muted', w: 1, a: .5 }); [[PA, '可导', 0], [PB, '尖角，不可导', 1]].forEach(p => {
        const c = p[0].c, f = p[0].f, h = v.h, y0 = f(0); H.seg(g, c - .92, 0, c + .92, 0, { c: 'muted', w: 1.3, a: .8 }); H.fn(g, x => f(x - c), { from: c - .9, to: c + .9 }); H.t(g, c, 0, p[1], { dy: 20, al: 'c', size: 17 });
        [[-1, 'sec'], [1, 'third']].forEach(q => { const k = ratio(f, 0, q[0] * h), L = .98 / Math.hypot(1, k * .62); H.seg(g, c, y0, c + q[0] * L, y0 + q[0] * k * L, { c: q[1], w: 3.4 }); H.dot(g, c + q[0] * h, f(q[0] * h), { c: q[1], r: 6 }); }); H.dot(g, c, y0, { c: 'main', r: 6 }); H.t(g, c, y0, 'M_0', { dy: p[2] ? 18 : 18, dx: p[2] ? 0 : 6, al: p[2] ? 'c' : 'l', c: 'main' });
      });
    }
  };

  /* 可导必连续：图像被夹在两把扇子里，扇子在 x0 收成一点 */
  const QX = 2.05, qk = .5, qf = x => { const d = x - QX; return 1.5 + qk * d + .16 * d * d * S(2.2 * d); }, qK = 1.05;
  F['thm-diff-cont'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.4] },
    base: { h: 1.2, fan: 1, L: 1, R: 1, prod: 0, sg: 0, on: 1 },
    grab: { p: 'h', at: v => v.sg > .5 ? [QX + v.h, 2.5] : [QX + v.h, qf(QX + v.h)], range: [-1.75, 2], set: (x, y, v) => { const h = x - QX; return v.sg > .5 ? max(.05, h) : abs(h) < .02 ? .02 : h; } },
    scenes: {
      fan: { from: { h: 1.8 }, p: { h: 1.15 }, ms: 2000, drag: true, say: '拖动 x，扇子口越来越窄，Δy 没处可跳', read: v => `$|\\Delta y|=${abs(qf(QX + v.h) - 1.5).toFixed(2)}$，扇子只给到 $${(qK * abs(v.h)).toFixed(2)}$` },
      prod: { from: { h: 1.7 }, p: { h: .8, prod: 1, fan: .5 }, ms: 1700, say: '斜率停在有限数，横的到 0，竖的只能到 0' },
      right: { p: { h: .9, L: 0, prod: 1 }, say: '只看右边：右导数在，就右连续' },
      left: { p: { h: -.9, R: 0, prod: 1 }, say: '只看左边：左导数在，就左连续' },
      sgn: { from: { h: 1.7 }, p: { on: 0, sg: 1, h: .45 }, ms: 2000, drag: true, say: '拖点往 0 靠：割线一路立起来，高度还差 1', read: v => `割线斜率 $\\frac1{|h|}=${(1 / v.h * 1.05).toFixed(1)}$，越来越陡；高度差一直是 $1$` }
    },
    at: { stmt: 'fan', 'step-0': 'prod', 'step-1': 'right', 'step-2': 'left' },
    conds: [{ scene: 'sgn', breaks: 'step-0', why: '第一个因子 $\\frac1{|h|}\\to+\\infty$，不是有限数，乘积法则不收。$\\infty\\cdot0$ 得不出 $0$，这里它恒为 $\\pm1$。' }],
    draw(g, v, H, s) {
      const o = v.on, h = v.h, x = QX + h, y0 = 1.5; H.axis(g, { marks: v.sg > .5 ? [] : [[QX, 'x_0'], [x, 'x', 'sec']], y: 0, a: o > .5 ? 1 : 0 });
      if (o > .01) {
        const y = qf(x), k = h ? (y - y0) / h : qk; [[-1, v.L], [1, v.R]].forEach(q => { if (q[1] < .01) return; const X = q[0] < 0 ? g.x0 : g.x1; H.par(g, u => u < .34 ? [QX, y0] : u < .67 ? [X, y0 + qK * abs(X - QX)] : [X, y0 - qK * abs(X - QX)], { c: 'sec', fill: .2, n: 60, a: v.fan * q[1] * o }); [-1, 1].forEach(t => H.seg(g, QX, y0, X, y0 + t * qK * abs(X - QX), { c: 'sec', w: 1.8, a: v.fan * q[1] * o })); H.fn(g, qf, { from: q[0] < 0 ? g.x0 : QX, to: q[0] < 0 ? QX : g.x1, a: o * q[1] }); });
        [[-1, v.L], [1, v.R]].forEach(q => H.fn(g, qf, { from: q[0] < 0 ? g.x0 : QX, to: q[0] < 0 ? QX : g.x1, a: o * max(.25, q[1]) })); H.seg(g, QX, 0, QX, y0, { c: 'ink2', dash: true, a: .6 * o }); H.seg(g, x, 0, x, min(y, y0), { c: 'ink2', dash: true, a: .5 * o });
        if (v.prod < .5) { H.seg(g, x, y0 - qK * abs(h), x, y0 + qK * abs(h), { c: 'sec', w: 2.4, a: o }); } H.seg(g, QX, y0, x, y0, { c: 'ink2', w: 2, dash: v.prod < .5, a: o }); H.seg(g, x, y0, x, y, { c: 'main', w: 6, a: o }); if (abs(y - y0) / g.py > 20) H.t(g, x, (y + y0) / 2, 'Δy', { dx: h > 0 ? 11 : -11, al: h > 0 ? 'l' : 'r', c: 'main', size: 18, a: o });
        if (v.prod > .01) { H.line(g, QX, y0, k, { c: 'third', w: 2.6, len: 130, a: v.prod }); if (abs(h) / g.px > 40) H.t(g, QX + h / 2, y0, 'Δx', { dy: h > 0 ? 16 : -15, al: 'c', c: 'ink2', a: v.prod }); H.t(g, h > 0 ? .35 : 3.7, h > 0 ? .35 : 2.95, '斜率 → f′(x_0)', { dx: 0, dy: 0, al: h > 0 ? 'l' : 'c', c: 'third', a: v.prod }); }
        H.dot(g, QX, y0, { r: 6.5, a: o }); grip(g, H, x, y, 'h', 'main', s, { a: o });
      }
      if (v.sg > .01) { const q = v.sg, m = 1.45, u = 1.05; H.seg(g, g.x0, m, g.x1, m, { c: 'muted', w: 1.3, a: q }); H.seg(g, g.x0, m - u, QX, m - u, { w: 3.2, a: q }); H.seg(g, QX, m + u, g.x1, m + u, { w: 3.2, a: q }); const k = u / h, L = 1.75 / Math.hypot(1, k); H.seg(g, QX - L, m - k * L, QX + L, m + k * L, { c: 'sec', w: 3, a: q }); H.seg(g, QX, m + .1, QX, m + u, { c: 'bad', dash: true, w: 2, a: q }); H.seg(g, QX, m - .1, QX, m - u, { c: 'bad', dash: true, w: 2, a: q });
        H.dot(g, QX, m + u, { hollow: true, c: 'bad', r: 6, a: q }); H.dot(g, QX, m - u, { hollow: true, c: 'bad', r: 6, a: q }); H.dot(g, QX, m, { c: 'bad', r: 6.5, a: q }); H.t(g, QX, m, '0', { dx: 12, dy: 15, c: 'ink2', a: q }); H.t(g, g.x1, m + u, '1', { al: 'r', dx: -8, dy: -15, a: q }); H.t(g, g.x0, m - u, '−1', { dx: 8, dy: 16, a: q }); H.t(g, QX - .1, m + u, '断开', { al: 'r', dx: -12, dy: 0, c: 'bad', a: q }); H.seg(g, QX, m, QX + h, m, { c: 'ink2', w: 3, a: q }); if (h / g.px > 26) H.t(g, QX + h, m, 'h', { dy: 16, al: 'c', c: 'ink2', a: q }); H.seg(g, QX + h, m, QX + h, m + u, { c: 'ink2', dash: true, a: q }); grip(g, H, QX + h, m + u, 'h', 'sec', s, { a: q }); }
    }
  };

  /* 导函数：一把尺子贴着曲线走，把每一点的斜率记到下面 */
  const nf = x => 2.75 + .95 * S(1.5 * x + .1) + .1 * x, nk = x => 1.425 * C(1.5 * x + .1) + .1;
  F['def-derived-fn'] = {
    view: { x: [-.25, 4.35], y: [-1.75, 4.05] }, tall: 256,
    base: { tx: 2 },
    grab: { p: 'tx', at: v => [v.tx, nf(v.tx)], range: [0, 4.2] },
    scenes: { walk: { from: { tx: 0 }, p: { tx: 2.75 }, ms: 3200, drag: true, say: '拖着尺子走，上面的斜率就是下面的高度', read: v => `这里斜率 $${nk(v.tx).toFixed(2)}$，下面高度也是 $${nk(v.tx).toFixed(2)}$` } },
    at: { stmt: 'walk' },
    draw(g, v, H, s) {
      const x = v.tx, y = nf(x), k = nk(x); H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.3, a: .9 }); H.fn(g, nf); H.fn(g, nk, { c: 'sec', w: 1.6, a: .35 }); H.fn(g, nk, { from: g.x0, to: x, c: 'sec', w: 3.4 }); H.line(g, x, y, k, { c: 'main', w: 4, len: 66 }); H.seg(g, x, y, x, k, { c: 'ink2', dash: true, a: .7 }); H.seg(g, x, 0, x, k, { c: 'main', w: 5 }); H.dot(g, x, k, { c: 'main', r: 6.5 });
      H.t(g, g.x1, nf(4.3), 'f', { al: 'r', dx: -8, dy: -20, size: 20 }); H.t(g, g.x1, nk(4.3), 'f′', { al: 'r', dx: -8, dy: -20, c: 'sec', size: 20 }); H.t(g, g.x0, 0, '0', { dx: 8, dy: 14, c: 'ink2' }); grip(g, H, x, y, 'h', 'main', s);
    }
  };

  /* 切线与法线 */
  const uf = x => .55 * S(1.35 * x) + .1 * x, uk = x => .7425 * C(1.35 * x) + .1;
  F['def-tangent'] = {
    view: { x: [-2.2, 2.2], y: [-1.2, 1.2], eq: true },
    base: { tx: -.4 },
    grab: { p: 'tx', at: v => [v.tx, uf(v.tx)], range: [-1.95, 1.95] },
    scenes: { slide: { from: { tx: -1.8 }, p: { tx: .55 }, ms: 2500, drag: true, say: '拖动切点，黄的贴着走，蓝的始终垂直它', read: v => { const k = uk(v.tx); return abs(k) < .02 ? '切线平了，法线竖直，没有斜率' : `切线斜率 $${k.toFixed(2)}$，法线斜率 $${(-1 / k).toFixed(2)}$，乘起来是 $-1$`; } } },
    at: { stmt: 'slide' },
    draw(g, v, H, s) {
      const x = v.tx, y = uf(x), k = uk(x), n = Math.hypot(1, k), t = [1 / n, k / n], m = [-k / n, 1 / n], q = .13; H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.3, a: .7 }); H.fn(g, uf); H.seg(g, x - 1.15 * m[0], y - 1.15 * m[1], x + 1.15 * m[0], y + 1.15 * m[1], { c: 'sec', w: 3 }); H.seg(g, x - 1.5 * t[0], y - 1.5 * t[1], x + 1.5 * t[0], y + 1.5 * t[1], { c: 'main', w: 4 });
      H.seg(g, x + q * t[0], y + q * t[1], x + q * (t[0] + m[0]), y + q * (t[1] + m[1]), { c: 'ink', w: 1.6 }); H.seg(g, x + q * m[0], y + q * m[1], x + q * (t[0] + m[0]), y + q * (t[1] + m[1]), { c: 'ink', w: 1.6 });
      const e = x > .6 ? -1 : 1; H.t(g, x + e * 1.3 * t[0], y + e * 1.3 * t[1], '切线', { dy: k * e > 0 ? 20 : -16, dx: 6 * e, al: 'c', c: 'main' }); const w = y > .35 ? -1 : 1; H.t(g, x + w * .78 * m[0], y + w * .78 * m[1], '法线', { dx: -13, al: 'r', c: 'sec' }); H.t(g, x, y, 'M_0', { dx: 13, dy: 19 }); grip(g, H, x, y, 'h', 'ink', s);
    }
  };

  /* x²sin(1/x)：曲线被两条抛物线压平，斜率却一直在晃 */
  F['prop-s21-deriv-not-cont'] = {
    view: { x: [-.25, 4.35], y: [-1.75, 1.8] },
    base: { f: 1, d: 0, sec: 0, env: 1, seq: 0, h: .9, flat: 1, neg: 0 },
    grab: { p: 'h', at: v => [2.05 + v.h, .42 * v.h * v.h * S(3.2 / v.h)], range: [.05, 2.1], wide: true },
    scenes: {
      two: { from: { h: 2 }, p: { h: .75, sec: 1 }, ms: 2200, drag: true, say: '拖点往 0 靠，过原点的割线越晃越平', read: v => `$h=${(v.h / 3.2).toFixed(2)}$，割线斜率 $h\\sin\\frac1h=${(v.h / 3.2 * S(3.2 / v.h)).toFixed(3)}$` },
      zero: { from: { h: 1.8 }, p: { h: .42, sec: 1 }, ms: 1700, say: '割线斜率 $h\\sin\\frac1h$ 被 h 压到 0' },
      der: { p: { f: 0, env: 0, flat: 0, d: 1 }, say: '离开原点，斜率是 $2x\\sin\\frac1x-\\cos\\frac1x$' },
      pick: { p: { f: 0, env: 0, flat: 0, d: .7, seq: 1 }, say: '一列点上斜率全是 −1，另一列全是 1' },
      pickL: { p: { f: 0, env: 0, flat: 0, d: .7, seq: 1, neg: 1 }, say: '左边照样两列两个数，也没有极限' }
    },
    at: { stmt: 'two', 'step-0': 'zero', 'step-1': 'der', 'step-2': 'pick', 'step-3': 'pickL' },
    draw(g, v, H, s) {
      const O = 2.05, k = .42, f = d => k * d * d * S(3.2 / d), wav = (h, q) => [1, -1].forEach(t => H.par(g, u => { const z = 3.2 / 2.35 + u * 64, d = t * 3.2 / z; return [O + d, h(d)]; }, Object.assign({ n: 1800, w: 2.4 }, q))); H.axis(g, { marks: [] }); H.seg(g, O, g.y0, O, g.y1, { c: 'muted', w: 1.2, a: .5 }); H.t(g, O, 0, '0', { dx: 10, dy: 17, c: 'ink2', a: 1 - v.seq });
      if (v.f > .01) {
        [-1, 1].forEach(t => H.fn(g, x => t * k * (x - O) * (x - O), { c: 'sec', w: 1.8, dash: true, a: v.env * v.f })); wav(f, { a: v.f }); H.line(g, O, 0, 0, { c: 'main', w: 3.4, len: 52, a: v.flat * v.f * .8 }); H.t(g, 3.65, k * 2.56, 'x^2', { dx: -14, dy: -6, al: 'r', c: 'sec', a: v.f }); H.t(g, 3.65, -k * 2.56, '−x^2', { dx: -14, dy: 6, al: 'r', c: 'sec', a: v.f });
        if (v.sec > .01) { const h = v.h, y = f(h), q = y / h; H.seg(g, O - 1.7, -1.7 * q, O + 1.7, 1.7 * q, { c: 'third', w: 2.8, a: v.sec }); H.dot(g, O, 0, { c: 'main', r: 6 }); grip(g, H, O + h, y, 'h', 'third', s, { a: v.sec }); }
      }
      if (v.d > .01) {
        const K = 1.05, e = d => K * (2 * d / 3.2 * S(3.2 / d) - C(3.2 / d)); wav(e, { a: v.d, c: v.seq > .5 ? 'ink2' : 'sec', w: 1.9 }); H.rect(g, O - .05, -K, O + .05, K, { c: v.seq > .5 ? 'ink2' : 'sec', fill: .9 * v.d, line: false }); [-1, 1].forEach(t => H.seg(g, g.x0, t * K, g.x1, t * K, { c: 'ink2', dash: true, a: v.d * .8 })); H.t(g, g.x1, K, '1', { al: 'r', dx: -8, dy: 14, c: 'ink2', a: v.d }); H.t(g, g.x1, -K, '−1', { al: 'r', dx: -8, dy: -13, c: 'ink2', a: v.d }); H.t(g, g.x0, K, 'f′(x)', { dx: 10, dy: 16, c: 'sec', a: v.d * (1 - v.seq) });
        if (v.seq > .01) for (let n = 6; n >= 1; n--) { const t = v.neg > .5 ? -1 : 1, a = t * 3.2 / (2 * n * PI), b = t * 3.2 / ((2 * n + 1) * PI); H.dot(g, O + a, e(a), { c: 'main', r: n < 4 ? 6 : 4.4, a: v.seq }); H.dot(g, O + b, e(b), { c: 'third', r: n < 4 ? 6 : 4.4, a: v.seq }); }
        H.dot(g, O, 0, { c: 'main', r: 6.5, a: v.d }); H.t(g, O, 0, 'f′(0)=0', { dx: v.neg > .5 ? 16 : -16, dy: 0, al: v.neg > .5 ? 'l' : 'r', c: 'main', a: v.d * (v.seq > .5 ? 0 : 1) });
      }
    }
  };

  /* |f| 的可导性：下半截翻上来，斜着穿过轴才会折出尖 */
  F['prop-s21-abs-f'] = {
    view: { x: [-.25, 4.35], y: [-1.75, 2.35] },
    base: { k: .9, on: 1, fold: 1, pos: 0, st: 0, sec: 0 },
    scenes: {
      fold: { from: { fold: 0, k: .9 }, p: { fold: 1, k: .9 }, ms: 2000, say: '把穿轴的斜率拉到 0，尖角就没了', knob: { p: 'k', min: 0, max: 1.1, step: .05, label: x => 'f′(a) = ' + x.toFixed(2) } },
      away: { p: { pos: 1, fold: 1 }, say: 'f(a)>0，附近整段在轴上方，翻不翻一个样' },
      tip: { p: { fold: 1, sec: 1 }, say: '右边斜率 |f′(a)|，左边是它的相反数' },
      st: { from: { fold: 0 }, p: { on: 0, st: 1 }, ms: 1800, say: '翻上来恒为 1，处处平；可 f 自己在 0 断开' }
    },
    at: { stmt: 'fold', 'step-1': 'away', 'step-2': 'tip' },
    conds: [{ scene: 'st', breaks: 'step-0', why: '$f$ 在 $0$ 处跳了一下，$Q(h)$ 没有极限，$f\'(0)$ 这个数从头就不存在。' }],
    draw(g, v, H) {
      const A = 2.05, sh = 1.05 * v.pos, f = x => { const d = x - A; return v.k * d + .16 * d * d * d + sh; }, up = y => y < 0 ? y * (1 - 2 * v.fold) : y; H.axis(g, { marks: v.st > .5 ? [] : [[A, 'a']] }); H.t(g, A, 0, '0', { dx: 12, dy: 15, c: 'ink2', a: v.st });
      if (v.on > .01) { H.fn(g, f, { w: 2.4, dash: true, a: v.on * .6 }); H.fn(g, x => up(f(x)), { c: 'main', w: 4, a: v.on }); H.t(g, .45, f(.45), 'f', { dx: 14, dy: 6, a: v.on * .9 * (f(.45) < -.3 ? 1 : 0), size: 19 }); H.t(g, 3.45, up(f(3.45)), '|f|', { dx: -12, dy: -10, al: 'r', c: 'main', a: v.on, size: 18 }); if (v.pos > .01) { H.seg(g, A, 0, A, f(A), { c: 'ink2', dash: true, a: v.pos }); H.t(g, A, f(A), 'f(a) > 0', { dx: 12, dy: 16, a: v.pos }); H.rect(g, A - .6, 0, A + .6, 2.35, { c: 'main', fill: .13, line: false, a: v.pos }); }
        if (v.sec > .01) { [[-1, 'sec'], [1, 'third']].forEach(q => H.seg(g, A, 0, A + q[0] * 1.35, 1.35 * v.k, { c: q[1], w: 4, a: v.sec })); H.t(g, A + 1.35, 1.35 * v.k, '|f′(a)|', { dx: 10, dy: 12, c: 'third', a: v.sec }); H.t(g, A - 1.35, 1.35 * v.k, '−|f′(a)|', { dx: -8, dy: 12, al: 'r', c: 'sec', a: v.sec }); } H.dot(g, A, f(A), { c: 'main', r: 6, a: v.on }); }
      if (v.st > .01) { const q = v.st, u = 1.15; H.seg(g, A, u, g.x1, u, { w: 3.2, a: q }); H.seg(g, g.x0, -u, A, -u, { w: 2.4, dash: true, a: q * .7 }); H.seg(g, g.x0, up(-u), A, up(-u), { c: 'main', w: 4, a: q }); H.seg(g, A, u, g.x1, u, { c: 'main', w: 4, a: q * v.fold }); H.seg(g, A, -u, A, u, { c: 'bad', dash: true, w: 2, a: q }); H.dot(g, A, -u, { hollow: true, c: 'bad', r: 6, a: q }); H.dot(g, A, u, { c: 'bad', r: 6.5, a: q }); H.t(g, .4, -u, 'f = −1', { dy: 17, a: q }); H.t(g, 3.3, u, 'f = 1', { dy: 17, a: q }); H.t(g, .4, u, '|f| = 1', { dy: -16, c: 'main', a: q * v.fold }); }
    }
  };

  /* |x−a| 乘 φ：φ(a) 把 V 的两条边一起压平 */
  F['prop-s21-abs-factor'] = {
    view: { x: [-.25, 4.35], y: [-1.6, 2.4] },
    base: { p: .9, on: 1, osc: 0, lines: 1 },
    scenes: {
      flat: { from: { p: 1.1 }, p: { p: .55 }, ms: 2000, say: '把 φ(a) 拉到 0，尖角两边一起放平', knob: { p: 'p', min: 0, max: 1.1, step: .05, label: x => 'φ(a) = ' + x.toFixed(2) } },
      side: { p: { p: .9 }, say: '右边斜率趋于 φ(a)，左边趋于 −φ(a)' },
      osc: { p: { on: 0, osc: 1 }, say: '过原点的割线在两条斜线间来回扫，停不下来' }
    },
    at: { stmt: 'flat', 'step-1': 'side' },
    conds: [{ scene: 'osc', breaks: 'step-1', why: '$\\sin\\frac1h$ 在 $h\\to0$ 时一直晃，$\\varphi(a+h)\\to\\varphi(a)$ 不成立，单侧导数读不出来。' }],
    draw(g, v, H) {
      const A = 2.05, f = x => { const d = x - A; return abs(d) * (v.p + .22 * d + .12 * d * d); }; H.axis(g, { marks: [[A, v.osc > .5 ? '0' : 'a']] });
      if (v.on > .01) { [[-1, 'sec', '左边斜率 −φ(a)'], [1, 'third', '右边斜率 φ(a)']].forEach(q => { H.seg(g, A, 0, A + q[0] * 1.5, 1.5 * v.p, { c: q[1], w: 3.6, a: v.on }); H.t(g, A + q[0] * 1.25, 0, q[2], { dy: 20, al: 'c', c: q[1], a: v.on, size: 16 }); }); H.fn(g, f, { a: v.on }); H.dot(g, A, 0, { c: 'main', r: 6.5, a: v.on }); }
      if (v.osc > .01) { const k = .85, q = v.osc; [-1, 1].forEach(t => H.fn(g, x => t * k * (x - A), { c: 'ink2', dash: true, a: q * .8 })); [1, -1].forEach(t => H.par(g, u => { const z = 3 / 2.35 + u * 66, d = t * 3 / z; return [A + d, k * abs(d) * S(3 / d)]; }, { n: 1800, w: 2.4, a: q })); [[.5, 0], [1.5, 1], [1, 2]].forEach(w => { const d = 3 / (w[0] * PI), sl = k * S(w[0] * PI); H.seg(g, A, 0, A + 2, 2 * sl, { c: 'bad', w: 2, a: q * .9 }); H.dot(g, A + d, d * sl, { c: 'bad', r: 6, a: q * (d < 2.2 ? 1 : 0) }); }); H.dot(g, A, 0, { c: 'bad', r: 6.5, a: q }); H.t(g, .1, -1.15, '|x| sin(1/x)', { a: q }); }
    }
  };

  /* 比值有有限极限，曲线就得钻过 (x0, 0) */
  const lf = d => .62 * d + .13 * d * d;
  F['prop-s21-limit-over-x'] = {
    view: { x: [-.25, 4.35], y: [-1.5, 2.6] },
    base: { h: 1.4, on: 1, hole: 0, one: 0 },
    grab: { p: 'h', at: v => [2.05 + v.h, lf(v.h)], range: [-1.8, 1.9], set: x => { const h = x - 2.05; return abs(h) < .03 ? .03 : h; } },
    scenes: {
      thru: { from: { h: 1.8 }, p: { h: 1.15 }, ms: 1900, drag: true, say: '连着 $(x_0,0)$ 的线停在斜率 A，曲线只能从这点过', read: v => `$\\frac{f(x)}{x-x_0}=${(lf(v.h) / v.h).toFixed(2)}$，停在 $A=0.62$` },
      s0: { from: { h: 1.6 }, p: { h: .5 }, ms: 1500, say: '横的到 0，斜率有限，高度只能到 0' },
      s1: { p: { h: 1.15 }, say: '高度就是 $f(x)-f(x_0)$，斜率就是增量比' },
      hole: { p: { on: 0, hole: 1 }, say: '极限照样是 1，可 f(0) 被挪到 1，断开了' },
      one: { p: { on: 0, one: 1 }, say: '斜率冲到无穷大时，高度可以一直是 1' }
    },
    at: { stmt: 'thru', 'step-0': 's0', 'step-1': 's1' },
    conds: [
      { scene: 'hole', breaks: 'step-0', why: '$\\lim f(x)=0$ 没错，可 $f$ 在 $0$ 处不连续，$f(0)=\\lim f(x)$ 这一步过不去，$f(0)=1$。' },
      { scene: 'one', breaks: 'step-0', why: '$\\frac{f(x)}x=\\frac1x$ 没有有限极限，乘积法则不能用，$\\infty\\cdot0$ 推不出 $0$。' }
    ],
    draw(g, v, H, s) {
      const A = 2.05, f = x => lf(x - A), h = v.h, y = lf(h), k = y / h; H.axis(g, { marks: [[A, v.on > .5 ? 'x_0' : '0']] });
      if (v.on > .01) { H.fn(g, f, { a: v.on }); H.line(g, A, 0, .62, { c: 'main', w: 2.4, dash: true, len: 150, a: v.on }); H.seg(g, A - 1.2, -1.2 * k, A + 1.9, 1.9 * k, { c: 'sec', w: 2.8, a: v.on }); H.seg(g, A + h, 0, A + h, y, { c: 'third', w: 4, a: v.on }); H.seg(g, A, 0, A + h, 0, { c: 'ink2', w: 3, a: v.on }); H.dot(g, A, 0, { c: 'main', r: 6.5, a: v.on }); if (abs(y) / g.py > 24) H.t(g, A + h, y / 2, 'f(x)', { dx: h > 0 ? 11 : -11, al: h > 0 ? 'l' : 'r', c: 'third', a: v.on }); if (abs(h) / g.px > 40) H.t(g, A + h, 0, 'x', { dy: h > 0 ? 17 : -15, al: 'c', c: 'ink2', a: v.on }); H.t(g, A - 1.25, -1.25 * .62, '斜率 A', { dx: 8, dy: 22, al: 'l', c: 'main', a: v.on }); grip(g, H, A + h, y, 'h', 'sec', s, { a: v.on }); }
      if (v.hole > .01) { const q = v.hole, u = 1; H.fn(g, x => u * (x - A), { a: q }); H.seg(g, A, .12, A, u, { c: 'bad', dash: true, w: 2, a: q }); H.dot(g, A, 0, { hollow: true, c: 'bad', r: 6, a: q }); H.dot(g, A, u, { c: 'bad', r: 7, a: q }); H.t(g, A, u, 'f(0) = 1', { dx: -13, dy: -8, al: 'r', c: 'bad', a: q }); H.t(g, A + 1.7, 1.7, 'f(x) = x', { dx: 10, dy: 14, a: q }); }
      if (v.one > .01) { const q = v.one, u = 1.25; H.seg(g, g.x0, u, g.x1, u, { w: 3.2, a: q }); [1.7, .85, .4, .18].forEach((d, i) => { const m = u / d, L = min(1.35, 1.12 * 1); H.seg(g, A, 0, A + d * 1.6, u * 1.6, { c: 'bad', w: 2.2, a: q * (.4 + .2 * i) }); H.dot(g, A + d, u, { c: 'bad', r: 5.5, a: q }); }); H.dot(g, A, 0, { hollow: true, c: 'ink2', r: 5.5, a: q }); H.dot(g, A, u, { c: 'bad', r: 7, a: q }); H.t(g, A, u, 'f(0) = 1', { dx: -12, dy: -16, al: 'r', c: 'bad', a: q }); H.t(g, A - .2, .35, '斜率 1/x', { al: 'r', dx: -4, dy: 0, c: 'bad', a: q }); }
    }
  };

  /* 增量比的变形：两头都动，斜率照样停在 f'(x0) */
  const vf = d => 1.25 + .4 * d + .12 * d * d + .09 * d * d * d;
  F['prop-s21-increment-variants'] = {
    view: { x: [-.25, 4.35], y: [-.72, 3.1] },
    base: { h: 1.2, on: 1, sym: 1, abs: 0, al: 0, far: 0, spl: 0 },
    grab: { p: 'h', at: v => [2.05 + v.h, vf(v.h)], range: [.04, 1.8] },
    scenes: {
      sym: { from: { h: 1.8 }, p: { h: 1.05 }, ms: 1900, drag: true, say: '两头一起往中间收，割线停在切线的方向', read: v => `割线斜率 $${((vf(v.h) - vf(-v.h)) / 2 / v.h).toFixed(3)}$，$f'(x_0)=0.40$` },
      one: { from: { h: 1.6 }, p: { h: .7, sym: 0 }, ms: 1500, say: '增量叫什么都行，只要它趋于 0 又不等于 0' },
      two: { p: { h: 1.05, spl: 1 }, say: '拆成两段：各自从 $x_0$ 出发，再相减' },
      abs: { p: { on: 0, abs: 1 }, say: '|x| 的对称割线永远是平的，尖角它看不见' },
      zero: { p: { on: 0, al: 1 }, say: '红点处 α(h)=0，拿它当分母就没定义了' },
      far: { p: { on: 0, far: 1 }, say: '点停在 1 旁边没过来，算的是割线斜率 1' }
    },
    at: { stmt: 'sym', 'step-0': 'one', 'step-1': 'two', 'step-2': 'abs' },
    conds: [
      { scene: 'zero', breaks: 'step-0', why: '复合函数的极限要求内层 $\\alpha(h)\\ne0$。这里 $0$ 旁边有无穷多个 $h=\\frac1{n\\pi}$ 让它等于 $0$。' },
      { scene: 'far', breaks: 'step-0', why: '$\\alpha(h)=1+h\\to1$，内层没有趋于 $0$，$Q(u)$ 在 $u\\to0$ 的极限用不上。' }
    ],
    draw(g, v, H, s) {
      const A = 2.05, h = v.h; if (v.on > .5) H.axis(g, { marks: [[A, 'x_0'], [A + h, v.sym > .5 ? 'x_0+h' : 'x_0+α', 'sec']].concat(v.sym > .5 ? [[A - h, 'x_0−h', 'sec']] : []).filter((m, i) => i === 0 || h / g.px > 48) });
      if (v.on > .01) { const o = v.on, y1 = vf(-h), y2 = vf(h), y0 = vf(0), a = v.sym > .5 ? -h : 0, ya = v.sym > .5 ? y1 : y0, k = (y2 - ya) / (h - a); H.fn(g, x => vf(x - A), { a: o }); H.line(g, A, y0, .4, { c: 'main', w: 2.6, dash: true, len: 130, a: o }); H.seg(g, A + a - .35, ya - .35 * k, A + h + .35, y2 + .35 * k, { c: 'sec', w: 3, a: o }); H.seg(g, A + h, 0, A + h, y2, { c: 'ink2', dash: true, a: o * .6 }); if (v.sym > .5) { H.seg(g, A - h, 0, A - h, y1, { c: 'ink2', dash: true, a: o * .6 }); H.dot(g, A - h, y1, { c: 'sec', r: 6.5, a: o }); } H.seg(g, A, y0, A + h, y2, { c: 'third', w: 4, a: v.spl }); H.seg(g, A, y0, A - h, y1, { c: 'third', w: 4, a: v.spl }); H.dot(g, A, y0, { c: 'main', r: 6.5, a: o }); H.t(g, 3.85, y0 + .4 * 1.72, '切线', { dy: 19, al: 'c', c: 'main', a: o }); grip(g, H, A + h, y2, 'h', 'sec', s, { a: o }); }
      if (v.abs > .01) { const q = v.abs; H.axis(g, { marks: [[A, '0']], a: q }); H.fn(g, x => 1.1 * abs(x - A), { a: q }); [1.7, 1.1, .5].forEach(d => { H.seg(g, A - d, 1.1 * d, A + d, 1.1 * d, { c: 'sec', w: 2.8, a: q }); [-1, 1].forEach(t => H.dot(g, A + t * d, 1.1 * d, { c: 'sec', r: 5.5, a: q })); }); H.dot(g, A, 0, { c: 'main', r: 6.5, a: q }); H.t(g, A, 1.1 * 1.7, '斜率 0', { dy: -15, al: 'c', c: 'sec', a: q }); }
      if (v.al > .01) { const q = v.al, y0 = 1.25, k = .8; H.axis(g, { y: y0, a: q }); [-1, 1].forEach(t => H.fn(g, x => y0 + t * k * (x - A), { c: 'ink2', dash: true, a: q * .7 })); [1, -1].forEach(t => H.par(g, u => { const z = 3 / 2.35 + u * 66, d = t * 3 / z; return [A + d, y0 + k * d * S(3 / d)]; }, { n: 1800, w: 2.4, a: q })); for (let i = 12; i >= 1; i--) [-1, 1].forEach(t => H.dot(g, A + t * 3 / (i * PI), y0, { c: 'bad', r: i < 5 ? 6 : 4, a: q })); H.t(g, g.x0, .1, 'α(h) = h sin(1/h)', { dx: 12, a: q }); H.t(g, A + 3 / PI, y0, '1/π', { dy: 19, al: 'c', c: 'bad', a: q }); }
      if (v.far > .01) { const q = v.far, u = 1.6, X = t => A - .55 + u * t, Y = t => 1.55 * t * t; H.axis(g, { marks: [[X(0), '0'], [X(1), '1', 'bad']], a: q }); H.fn(g, x => Y((x - X(0)) / u), { a: q }); H.line(g, X(0), 0, 0, { c: 'main', w: 3.6, len: 70, a: q }); H.seg(g, X(-.3), 1.55 * -.3, X(1.35), 1.55 * 1.35, { c: 'bad', w: 3, a: q }); [.82, 1.2].forEach(t => H.dot(g, X(t), Y(t), { c: 'sec', r: 5, a: q * .7 })); H.dot(g, X(1), Y(1), { c: 'bad', r: 6.5, a: q }); H.dot(g, X(0), 0, { c: 'main', r: 6.5, a: q }); H.t(g, X(0), 0, '切线是平的', { dx: -14, dy: 17, al: 'r', c: 'main', a: q }); H.t(g, X(.55), Y(.74), '割线斜率 1', { dx: -14, dy: -4, al: 'r', c: 'bad', a: q }); }
    }
  };

  // 画不出新东西，只标断点
  F['prop-s21-func-eq'] = { conds: [{ breaks: 'step-0', why: '方程不成立，$f(x+h)-f(x)$ 换不成 $f(h)$。$0$ 处的导数搬不到 $x$ 处，那里 $f$ 本来就断着。' }] };
})();

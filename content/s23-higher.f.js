/* 主图：2.3 高阶导数、隐函数与参数方程求导。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, CO = Math.cos, PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const root = (f, a, b) => { let u = f(a); for (let i = 0; i < 60; i++) { const m = (a + b) / 2, w = f(m); if (u * w > 0) { a = m; u = w; } else b = m; } return (a + b) / 2; };
  const sgn = (x, d) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d == null ? 2 : d);

  /* 高阶导数：上面一条的斜率，就是下面一条的高度 */
  const hd = [x => .62 * S(1.55 * x - .5) + .16 * x, x => .961 * CO(1.55 * x - .5) + .16, x => -1.48955 * S(1.55 * x - .5)], HY = [2.35, .75, -.95], HS = [.95, .5, .36];
  F['def-higher-deriv'] = {
    view: { x: [-.1, 4.5], y: [-1.75, 3.3] }, tall: 258,
    base: { x: 1.1 }, grab: { p: 'x', at: v => [v.x, HY[0] + HS[0] * hd[0](v.x)], range: [.35, 4.1], wide: true },
    scenes: { go: { from: { x: 3.6 }, p: { x: .75 }, ms: 2400, drag: true, say: '左右拖：上面的斜率，就是下面的高度', read: v => '$f\'=' + sgn(hd[1](v.x)) + '$，$f\'\'=' + sgn(hd[2](v.x)) + '$' } },
    at: { stmt: 'go' },
    draw(g, v, H) {
      const c = ['ink', 'sec', 'third'], n = ['f', 'f′', 'f″'];
      H.seg(g, v.x, HY[0] + HS[0] * hd[0](v.x), v.x, HY[2], { dash: true });
      hd.forEach((f, i) => { if (i) H.seg(g, .3, HY[i], 4.4, HY[i], { c: 'muted', w: 1.2, a: .8 }); H.fn(g, x => HY[i] + HS[i] * f(x), { from: .3, to: 4.4, c: c[i], w: 3 }); H.t(g, .1, HY[i] + HS[i] * f(.3), n[i], { al: 'c', c: c[i], dx: -2 }); });
      [0, 1].forEach(i => { const y = HY[i] + HS[i] * hd[i](v.x), k = HS[i] * hd[i + 1](v.x), y2 = HY[i + 1] + HS[i + 1] * hd[i + 1](v.x); H.line(g, v.x, y, k, { len: 40, w: 4 }); H.seg(g, v.x, HY[i + 1], v.x, y2, { c: 'main', w: 5 }); });
      hd.forEach((f, i) => H.dot(g, v.x, HY[i] + HS[i] * f(v.x), { r: i || H.pin ? 5.5 : 8.5, c: i ? c[i] : 'ink' }));
      const e = v.x > 3.2 ? -1 : 1; [1, 2].forEach(i => H.t(g, v.x, HY[i] + (hd[i](v.x) > 0 ? -.2 : .2), sgn(hd[i](v.x)), { al: e > 0 ? 'l' : 'r', dx: e * 11, dy: 0, size: 15, c: 'main' }));
    }
  };

  /* sin 的 n 阶导数：每求一次导，整条曲线往左挪 π/2 */
  F['form-nth-deriv'] = {
    view: { x: [-1.2, 9.2], y: [-1.75, 1.6] }, base: { n: 1, g: 1 },
    scenes: {
      sin: { from: { n: 0 }, p: { n: 1 }, ms: 1300, knob: { p: 'n', min: 0, max: 8, step: 1, label: x => (x ? '求了 ' + x + ' 次导' : '还没求导') }, say: '每求一次导，$\\sin x$ 往左挪 $\\frac\\pi2$', read: v => { const n = Math.round(v.n); return '$\\sin^{(' + n + ')}x=' + ['\\sin x', '\\cos x', '-\\sin x', '-\\cos x'][n % 4] + '$' + (n % 4 || !n ? '' : '，转回原样了'); } },
      s2: { from: { n: 0 }, p: { n: 2 }, ms: 2200, say: '求两次导挪 π，正好上下翻过来' }
    },
    at: { stmt: 'sin', 'step-2': 's2' },
    draw(g, v, H) {
      const n = v.n, f = x => S(x + n * PI / 2), c0 = PI / 2 + 2 * PI, c = c0 - (n % 4) * PI / 2;
      H.axis(g, { marks: [[PI, 'π'], [2 * PI, '2π']] }); H.yaxis(g, { x: 0 }); H.fn(g, S, { c: 'ink2', w: 2, dash: true, a: .8 }); H.fn(g, f, { c: 'main', w: 3.4 });
      if (n % 4 > .3) { H.arrow(g, c0, 1.26, c + .1, 1.26, { c: 'sec', w: 2.4, z: 8 }); H.t(g, (c0 + c) / 2, 1.26, Math.round(n % 4) + '·π/2', { c: 'sec', al: 'c', dy: -13, size: 15 }); }
      H.dot(g, c0, 1, { r: 4.5, c: 'ink2' }); H.dot(g, c, 1, { r: 6.5, c: 'main' }); H.t(g, 3 * PI / 2, -1, 'sin x', { c: 'ink2', al: 'c', dy: 19, dx: n % 4 > .5 && n % 4 < 1.5 ? 34 : 0, size: 16, up: true, a: Math.abs(n % 4) < .5 ? 0 : 1 });
    }
  };

  /* 莱布尼茨公式：每一项求一次导裂成两份，系数就是两个肩膀相加 */
  const Cn = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }, der = (s, k) => (k < 4 ? s + ['', '′', '″', '‴'][k] : s + '^{(' + k + ')}');
  F['thm-leibniz'] = {
    view: { x: [-2.65, 2.65], y: [-.55, 5.35] }, base: { n: 3, split: 0, add: 0, tri: 1, kink: 0, dv: 1 },
    scenes: {
      tri: { from: { n: 1 }, p: { n: 3 }, ms: 1100, knob: { p: 'n', min: 1, max: 5, step: 1, label: x => 'uv 求 ' + x + ' 次导，' + (x + 1) + ' 项' }, say: '求一次导多一行，系数是两个肩膀相加' },
      s0: { p: { n: 1 }, say: '求一次导：$u\'v+uv\'$，两项系数都是 1' },
      s1: { p: { n: 3 }, say: '假设这一行已经对了，看下一行' },
      s2: { from: { split: 0 }, p: { n: 4, split: 1 }, ms: 1100, say: '每一项裂成两份：$u$ 多求一次，或 $v$ 多求一次' },
      s4: { from: { add: 0 }, p: { n: 4, add: 1 }, ms: 1000, say: '落到同一格的两份合起来，$3+3=6$' },
      noV: { p: { tri: 0, kink: 1 }, say: '$uv=x|x|$ 求一次导是 $2|x|$，再求就卡在尖角' }
    },
    at: { stmt: 'tri', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-4': 's4' },
    conds: [{ scene: 'noV', breaks: 'step-0', why: '乘积法则要求 $v$ 可导。$|x|$ 在 $0$ 处没有导数，$n=1$ 这一步在 $0$ 处就写不出来。' }],
    draw(g, v, H) {
      const n = Math.round(v.n), dx = n > 4 ? .9 : 1.02, two = v.split > .5 || v.add > .5, Y = r => two ? (r < n ? 3.75 : 1.15) : n < 2 ? 3.7 - r * 2 : 4.75 - r * (n > 4 ? .93 : n > 3 ? 1.12 : 1.35), X = (r, k) => (k - r / 2) * dx, a = v.tri;
      if (a > .01) {
        for (let r = two ? n : 1; r <= n; r++) for (let k = 0; k <= r; k++) {
          const last = r === n, y = Y(r), hot = v.add > .5 && last && k === 2; [k - 1, k].forEach(j => { if (j < 0 || j > r - 1) return; H.arrow(g, X(r - 1, j) + (X(r, k) - X(r - 1, j)) * .24, Y(r - 1) + (y - Y(r - 1)) * .24, X(r - 1, j) + (X(r, k) - X(r - 1, j)) * .74, Y(r - 1) + (y - Y(r - 1)) * .74, { c: hot ? 'main' : last && v.split > .5 ? (j === k ? 'sec' : 'third') : 'muted', w: hot || last && v.split > .5 ? 2.4 : 1.4, z: 6, a: a * (last || r === n ? 1 : .6) }); });
        }
        for (let r = two ? n - 1 : 0; r <= n; r++) for (let k = 0; k <= r; k++) { const last = r === n, hot = v.add > .5 && last && k === 2, hs = v.add > .5 && r === n - 1 && (k === 1 || k === 2), c = Cn(r, k); H.t(g, X(r, k), Y(r), v.split > .5 && last ? '' : String(c), { al: 'c', size: hot ? 23 : last ? 20 : 16, c: hot || hs || last && v.add < .5 ? 'main' : 'ink2', a: a * (v.add > .5 && last && !hot ? .5 : 1) }); if (last || two) H.t(g, X(r, k), Y(r), der('u', r - k) + der('v', k), { al: 'c', dy: last ? (v.split > .5 ? 4 : 20) : -20, size: n > 4 ? 12.5 : 14.5, c: 'ink', a: a * (last ? 1 : .9) }); }
        if (!two) H.t(g, X(0, 0), Y(0), 'uv', { dx: 12, dy: -2, size: 15, a });
      }
      if (v.kink > .01) { const o = 2.1, k = v.kink; H.seg(g, g.x0, o, g.x1, o, { w: 1.3, a: k }); H.par(g, t => [2.1 * t, o + 1.5 * 1.4 * t * Math.abs(t)], { from: -1.02, to: 1.2, a: k }); H.par(g, t => [2.1 * t, o + 1.45 * 2 * Math.abs(t)], { from: -1.05, to: 1.05, a: k, c: 'sec', dash: true }); H.dot(g, 0, o, { c: 'bad', r: 7, a: k }); H.t(g, 0, o, '尖角，(uv)″ 没有了', { c: 'bad', al: 'l', dx: 6, dy: 20, a: k }); H.t(g, -1.75, o - 1.45, 'uv = x|x|', { dx: 26, dy: 4, a: k }); H.t(g, -1.35, o + 1.86, '(uv)′ = 2|x|', { c: 'sec', dx: 14, dy: -6, a: k }); }
    }
  };

  /* 隐函数求导：x² − xy + y² = 3。每一点都给出一个关于 y′ 的一次方程 */
  const R3 = Math.sqrt(3), OX = -2.2, ip = t => [R3 * CO(t) + S(t), R3 * CO(t) - S(t)], iA = p => 2 * p[1] - p[0], iB = p => 2 * p[0] - p[1], TV = Math.atan2(1, R3); // TV: x 最大的那一点
  F['meth-implicit-diff'] = {
    view: { x: [-4.35, 4.4], y: [-2.45, 2.45], eq: true },
    base: { t: .1, eq: 1, tan: 1, br: 0, zero: 0, tri: 0, turn: 0, val: 1 },
    grab: { p: 't', at: v => { const p = ip(v.t); return [OX + p[0], p[1]]; }, set: (x, y) => { let b = 0, m = 1e9; for (let i = 0; i <= 720; i++) { const t = -PI + i * PI / 360, p = ip(t), d = (OX + p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < m) { m = d; b = t; } } return Math.abs(b - TV) < .05 ? TV : Math.abs(b - TV + PI) < .05 ? TV - PI : b; } },
    scenes: {
      run: { from: { t: -2.2 }, p: { t: -1.3 }, ms: 2600, drag: true, say: '拖着点走，$y$ 没解出来，斜率照样有', read: v => { const p = ip(v.t); return Math.abs(iA(p)) < .05 ? '$y\'$ 前面的系数成了 0，解不出来，切线竖着' : '在 $(' + sgn(p[0]) + ',\\,' + sgn(p[1]) + ')$ 处，$y\'=' + sgn(-iB(p) / iA(p)) + '$'; } },
      s0: { p: { t: -1, br: 1, eq: 0, tan: 0, zero: 1 }, say: '沿着这段走，左边代进去永远是 3' },
      s2: { p: { t: -1.3, br: .6, tri: 1 }, say: '求导后是 $y\'$ 的一次方程，移项就解出来' },
      s3: { from: { turn: 0 }, p: { t: -1.05, br: .6, turn: 1, eq: 0, val: 0, tan: 0 }, ms: 900, say: '斜率自己也跟着点在变，再求一次导就是 $y\'\'$' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-2': 's2', 'step-3': 's3' },
    draw(g, v, H) {
      const p = ip(v.t), x = OX + p[0], y = p[1], A = iA(p), B = iB(p), k = -B / A, up = Math.abs(A) < .05, TX = .28;
      H.seg(g, OX - 2.25, 0, OX + 2.3, 0, { w: 1.2, a: .6 }); H.seg(g, OX, -2.3, OX, 2.3, { w: 1.2, a: .6 });
      H.par(g, t => { const q = ip(t); return [OX + q[0], q[1]]; }, { from: 0, to: 2 * PI, w: 3, a: 1 - v.br * .5 }); H.par(g, t => { const q = ip(t); return [OX + q[0], q[1]]; }, { from: TV - PI + .02, to: TV - .02, w: 4.2, a: v.br }); if (v.br > .5) H.t(g, -4.35, 2.05, 'y = y(x)', { a: v.br });
      H.t(g, TX, 2.0, 'x^2 − xy + y^2 = 3', {});
      if (v.eq > .01) { H.t(g, TX, 1.1, '(2y−x) y′ + (2x−y) = 0', { c: 'ink2', size: H.pin ? 14.5 : 15.5, a: v.eq }); H.t(g, TX, .2, sgn(A) + ' · y′ ' + (B < 0 ? '−' : '+') + ' ' + Math.abs(B).toFixed(2) + ' = 0', { c: up ? 'ink' : 'sec', a: v.eq }); H.t(g, TX, -.75, up ? 'y′ 解不出来' : 'y′ = ' + sgn(k), { c: up ? 'ink' : 'main', size: 20, a: v.eq * v.val }); }
      if (v.zero > .01) { H.t(g, TX, 1.0, 'F(x, y(x)) 恒等于 0', { c: 'main', a: v.zero }); H.t(g, TX, .1, '所以导数也恒等于 0', { c: 'ink2', size: 16, a: v.zero }); }
      const vis = up ? 1e4 : k; if (v.tan > .01) { if (up) H.seg(g, x, y - 1.15, x, y + 1.15, { c: 'ink', w: 4, a: v.tan }); else H.line(g, x, y, vis, { len: 56, w: 4, a: v.tan }); }
      if (v.turn > .01) [-1.95, -1.35, -.7, -.05].forEach(t => { const q = ip(t); H.line(g, OX + q[0], q[1], -iB(q) / iA(q), { len: 27, w: 4, a: v.turn }); H.dot(g, OX + q[0], q[1], { r: 4.5, c: 'main', a: v.turn }); });
      if (v.turn > .5) { H.t(g, TX, 1.0, '从左往右走，', { c: 'ink2', a: v.turn, size: 16 }); H.t(g, TX, .3, '切线一路往下转', { c: 'main', a: v.turn }); H.t(g, TX, -.45, 'y″ < 0', { c: 'main', size: 19, a: v.turn }); } else H.dot(g, x, y, { r: H.pin ? 6.5 : 8.5, c: up || v.tan < .5 ? 'ink' : 'main' });
    }
  };

  /* 隐函数存在定理：点上开一个小窗口，里面一个 x 只许配一个 y */
  const wig = y => (y ? y / 2 + y * y * S(1 / y) : 0), WS = 14, wx = .078, wr = (() => { const r = []; let q = wig(-.27) - wx; for (let i = 1; i <= 60000; i++) { const y = -.27 + .54 * i / 60000, w = wig(y) - wx; if (q * w < 0) r.push(y); q = w; } return r; })();
  F['thm-s23-implicit-exist'] = {
    view: { x: [-3.6, 3.6], y: [-1.95, 1.95], eq: true },
    base: { t: .72, circ: 1, wig: 0, win: 1, two: 0 },
    grab: { p: 't', at: v => [1.6 * CO(v.t), 1.6 * S(v.t)], range: [0, PI], set: (x, y) => { const t = Math.atan2(y, x); return t < -1.6 ? PI : t < .06 ? 0 : t; } },
    scenes: {
      win: { from: { t: 2.3 }, p: { t: .72 }, ms: 1700, drag: true, say: '拖到最右端看看，小窗口里还成不成函数', read: v => (Math.abs(S(v.t)) < .33 ? '窗口里同一个 $x$ 配了一上一下两个 $y$' : '窗口里每个 $x$ 只配一个 $y$，是函数') },
      noFy: { from: { t: .72 }, p: { t: 0, two: 1 }, ms: 1300, say: '$(1,0)$ 左边配两个 $y$，右边一个也没有' },
      noC: { p: { circ: 0, wig: 1, win: 0 }, say: '窗口再小也有折返，一个 $x$ 配几个 $y$' }
    },
    at: { stmt: 'win' }, conds: [{ scene: 'noFy' }, { scene: 'noC' }],
    draw(g, v, H) {
      const R = 1.6, x = R * CO(v.t), y = R * S(v.t), w = .52, a = v.circ;
      if (a > .01) {
        H.seg(g, -3, 0, 3, 0, { w: 1.2, a: a * .7 }); H.par(g, t => [R * CO(t), R * S(t)], { from: 0, to: 2 * PI, a: a * .75, w: 2.8 });
        const bad = Math.abs(S(v.t)) < .33, c = v.two > .5 ? 'bad' : bad ? 'ink' : 'main', cx = g.ctx; H.rect(g, x - w, y - w, x + w, y + w, { c: v.two > .5 ? 'bad' : 'sec', fill: .14, w: 1.6, a: a * v.win });
        cx.save(); cx.beginPath(); cx.rect(g.X(x - w), g.Y(y + w), g.X(x + w) - g.X(x - w), g.Y(y - w) - g.Y(y + w)); cx.clip(); H.par(g, t => [R * CO(t), R * S(t)], { from: 0, to: 2 * PI, w: 5, c: bad ? 'ink' : 'main', a }); cx.restore();
        const q = v.two > .5 || bad ? Math.sign(x) * Math.sqrt(R * R - (.8 * (w - Math.abs(y))) ** 2) : x + .2, h = Math.sqrt(Math.max(0, R * R - q * q)); H.seg(g, q, y - w, q, y + w, { c, dash: true, a, w: 2 });
        [h, -h].forEach(z => { if (Math.abs(z - y) < w) H.dot(g, q, z, { r: 5, c, a }); });
        if (v.two > .5) { H.seg(g, x + .28, y - w, x + .28, y + w, { c: 'bad', dash: true, a, w: 2 }); H.t(g, x + w, .28, '这里没有 y', { c: 'bad', dx: 12, dy: -12, a }); H.t(g, x - w, .28, '这里有两个', { c: 'bad', al: 'r', dx: -12, dy: -12, a }); }
        H.dot(g, x, y, { r: H.pin ? 6 : 8, a }); H.t(g, x, y, v.two > .5 ? '(1, 0)' : '(x_0, y_0)', v.two > .5 ? { dx: 10, dy: 44, a } : { al: x < 0 ? 'r' : 'l', dx: x < 0 ? -50 : 50, dy: -8, a }); H.t(g, -R, -R, 'x^2 + y^2 = 1', { al: 'c', dx: -70, dy: -20, c: 'ink2', size: 16, a });
      }
      if (v.wig > .01) {
        const b = v.wig, P = u => [WS * wig(u), 6.6 * u]; H.seg(g, g.x0, 0, g.x1, 0, { w: 1.2, a: b * .7 }); H.seg(g, 0, g.y0, 0, g.y1, { w: 1.2, a: b * .7 });
        H.par(g, t => P(Math.sign(t) * t * t * .272), { from: -1, to: 1, n: 3000, a: b, w: 2.6 }); H.seg(g, WS * wx, -.2, WS * wx, 1.75, { c: 'bad', dash: true, w: 2, a: b }); wr.forEach(u => H.dot(g, ...P(u), { c: 'bad', r: 5.5, a: b })); H.dot(g, 0, 0, { r: 6.5, a: b }); H.t(g, WS * wx, .95, '同一个 x，' + wr.length + ' 个 y', { c: 'bad', dx: 34, dy: 0, a: b }); H.t(g, -3.3, 1.5, 'x = y/2 + y^2 sin(1/y)', { size: 16, c: 'ink2', a: b });
      }
    }
  };

  /* 参数方程求导：摆线。速度的竖分量除以横分量，就是切线斜率 */
  const cy = t => [t - S(t), 1 - CO(t)], cd = t => [1 - CO(t), S(t)];
  F['meth-param-diff'] = {
    view: { x: [-.55, 7], y: [-.85, 2.95], eq: true },
    base: { t: 2, wheel: 1, vel: 1, drop: 0, k: 1, two: 0, lab: 1 },
    grab: { p: 't', at: v => cy(v.t), range: [.55, 5.73], set: (x, y) => { let b = 0, m = 1e9; for (let i = 0; i <= 500; i++) { const t = 2 * PI * i / 500, p = cy(t), d = (p[0] - x) ** 2 + .6 * (p[1] - y) ** 2; if (d < m) { m = d; b = t; } } return Math.abs(b - PI) < .06 ? PI : b; } },
    scenes: {
      roll: { from: { t: .55 }, p: { t: 2 }, ms: 2200, drag: true, say: '拖着轮子滚，斜率就是竖速度除以横速度', read: v => { const d = cd(v.t); return '竖着 ' + sgn(d[1]) + '，横着 ' + sgn(d[0]) + '，相除得斜率 ' + sgn(d[1] / d[0]); } },
      s0: { from: { drop: 0 }, p: { drop: 1, wheel: 0, vel: 0, k: 0 }, ms: 900, say: '$x$ 一直往右走，每个 $x$ 只对应一个 $t$' },
      s1: { p: { drop: 1, wheel: 0, vel: .001, k: 0, lab: 0, t: 1.25 }, say: '横速度不为 0，倒过来 $t$ 也能对 $x$ 求导' },
      s2: { p: { t: 1.7, wheel: 0 }, say: '同一段时间里，竖着走的除以横着走的' },
      s3: { from: { two: 0 }, p: { t: 1.7, wheel: 0, vel: 0, two: 1 }, ms: 1000, say: '斜率对 $t$ 的变化，还要再除一次 $\\varphi\'(t)$' }
    },
    at: { stmt: 'roll', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    draw(g, v, H) {
      const t = v.t, p = cy(t), d = cd(t), k = d[1] / d[0], z = .92, vx = d[0] * z, vy = d[1] * z;
      H.axis(g, { marks: [] }); H.par(g, cy, { from: 0, to: 2 * PI, w: 3.2 });
      if (v.wheel > .01) { H.ring(g, t, 1, 1, { c: 'muted', w: 1.8, a: v.wheel * .8 }); H.seg(g, t, 1, p[0], p[1], { c: 'muted', a: v.wheel * .8 }); H.dot(g, t, 1, { r: 3, c: 'muted', a: v.wheel }); }
      if (v.drop > .01) for (let i = 1; i < 12; i++) { const s = 2 * PI * i / 12, q = cy(s); H.seg(g, q[0], q[1], q[0], q[1] * (1 - v.drop), { c: 'sec', dash: true, a: v.drop }); H.dot(g, q[0], q[1], { r: 4.5, a: v.drop }); H.dot(g, q[0], 0, { r: 4, c: 'sec', a: v.drop }); }
      if (v.drop > .5 && v.lab > .5) { H.t(g, cy(PI / 2)[0], cy(PI / 2)[1], 't', { al: 'r', dx: -10, dy: -12, a: v.drop }); H.t(g, cy(PI / 2)[0], 0, 'x = φ(t)', { al: 'c', dy: 17, c: 'sec', a: v.drop }); }
      if (v.lab < .5) { const s0 = PI * 2 / 3, s1 = PI * 5 / 6, a = cy(s0), b = cy(s1); H.seg(g, a[0], 0, b[0], 0, { c: 'main', w: 6 }); H.t(g, (a[0] + b[0]) / 2, 0, 'dx = φ′(t) dt', { c: 'main', al: 'c', dy: 18 }); H.par(g, cy, { from: s0, to: s1, c: 'main', w: 5 }); H.t(g, (a[0] + b[0]) / 2, b[1], 'dt', { c: 'main', al: 'r', dx: -14, dy: -8 }); }
      const T = (s, a, L) => { const q = cy(s), e = cd(s); H.line(g, q[0], q[1], e[1] / e[0], { len: L || 82, w: 3.4, a }); H.dot(g, q[0], q[1], { r: 6.5, c: 'main', a }); };
      if (v.two > .01) { const t2 = t + .75, a = cy(t), b = cy(t2); H.seg(g, a[0], a[1], a[0], 0, { dash: true, a: v.two }); H.seg(g, b[0], b[1], b[0], 0, { dash: true, a: v.two }); H.seg(g, a[0], 0, b[0], 0, { c: 'sec', w: 5, a: v.two }); H.t(g, (a[0] + b[0]) / 2, 0, 'Δx', { c: 'sec', al: 'c', dy: 17, a: v.two }); T(t, v.two, 54); T(t2, v.two, 54); H.t(g, a[0], a[1], '斜率 ' + sgn(k), { c: 'main', al: 'r', dx: 0, dy: -27, size: 16, a: v.two }); const k2 = cd(t2)[1] / cd(t2)[0]; H.t(g, b[0], b[1], '斜率 ' + sgn(k2), { c: 'main', al: 'l', dx: 8, dy: 22, size: 16, a: v.two }); }
      else {
        T(t, v.k); if (v.vel > .01) { H.arrow(g, p[0], p[1], p[0] + vx, p[1], { c: 'sec', w: 3, a: v.vel }); H.arrow(g, p[0] + vx, p[1], p[0] + vx, p[1] + vy, { c: 'third', w: 3, a: v.vel }); H.t(g, p[0] + vx / 2, p[1], 'φ′(t)', { c: 'sec', al: 'c', dy: vy >= -.02 ? 17 : -16, a: v.vel * (vx > .3 ? 1 : 0) }); H.t(g, p[0] + vx, p[1] + vy * (vy > 0 ? .3 : .6), 'ψ′(t)', { c: 'third', dx: 9, a: v.vel * (Math.abs(vy) > .2 ? 1 : 0) }); }
        if (v.k > .5 || v.vel > .5) H.dot(g, p[0], p[1], { r: H.pin ? 6.5 : 8.5, c: 'main', a: Math.max(v.k, v.vel) });
      }
    }
  };

  /* 相关变化率：梯子。梯脚匀速往外，梯顶越掉越快 */
  const LL = 3;
  F['meth-related-rates'] = {
    view: { x: [-.55, 6.35], y: [-.45, 3.25], eq: true }, base: { x: 1.35, txt: 1, sum: 0 },
    grab: { p: 'x', at: v => [v.x, 0], range: [.35, 2.72], wide: true },
    scenes: {
      fall: { from: { x: .5 }, p: { x: 1.6 }, ms: 1900, drag: true, say: '匀速往外拖梯脚，看梯顶掉得多快', read: v => '梯脚速度一直是 1，梯顶往下掉的速度是 ' + (v.x / Math.sqrt(LL * LL - v.x * v.x)).toFixed(2) },
      s0: { from: { x: .6 }, p: { x: 2.2, sum: 1, txt: 0 }, ms: 1800, say: '怎么滑都有 $x^2+y^2=9$，这个和不动' },
      s1: { p: { x: 1.6 }, say: '两边对 $t$ 求导，解出 $y\'(t)$' }
    },
    at: { stmt: 'fall', 'step-0': 's0', 'step-1': 's1' },
    draw(g, v, H) {
      const x = v.x, y = Math.sqrt(LL * LL - x * x), s = .6, k = x / y, TX = 3.35;
      H.seg(g, 0, 0, 0, g.y1, { c: 'ink2', w: 2 }); H.seg(g, g.x0, 0, g.x1, 0, { c: 'ink2', w: 2 });
      H.seg(g, 0, y, x, 0, { c: 'ink', w: 4.5 }); H.arrow(g, x, 0, x + s, 0, { c: 'sec', w: 3.6, z: 11 }); H.arrow(g, 0, y, 0, y - s * k, { c: 'main', w: 4, z: 11 }); H.dot(g, 0, y, { c: 'main', r: 6.5 }); H.dot(g, x, 0, { c: 'sec', r: H.pin ? 6.5 : 8.5 });
      H.t(g, x / 2, 0, 'x', { al: 'c', dy: 14, c: 'ink2' }); H.t(g, 0, y / 2, 'y', { al: 'r', dx: -9, c: 'ink2' });
      if (v.txt > .01) { H.t(g, TX, 2.6, 'x x′ + y y′ = 0', { a: v.txt }); H.t(g, TX, 1.95, 'x′ = 1', { c: 'sec', a: v.txt }); H.t(g, TX, 1.3, 'y′ = −x/y = −' + k.toFixed(2), { c: 'main', size: 19, a: v.txt }); }
      if (v.sum > .01) { const w = 3.2, q = x * x / 9; H.t(g, TX - .2, 2.6, 'x^2 + y^2 = 9', { a: v.sum }); H.rect(g, TX - .2, 1.55, TX - .2 + (w - .4) * q, 2.0, { c: 'sec', fill: .5, a: v.sum }); H.rect(g, TX - .2 + (w - .4) * q, 1.55, TX - .2 + w - .4, 2.0, { c: 'main', fill: .5, a: v.sum }); H.t(g, TX - .2 + (w - .4) * q / 2, 1.55, 'x^2', { al: 'c', dy: 14, c: 'sec', a: v.sum * (q > .12 ? 1 : 0) }); H.t(g, TX - .2 + (w - .4) * (1 + q) / 2, 1.55, 'y^2', { al: 'c', dy: 14, c: 'main', a: v.sum }); }
    }
  };

  /* 导数的局部性：窗口里一模一样，切线就一模一样 */
  F['prop-s23-identity-diff'] = {
    view: { x: [-.05, 4.45], y: [-.55, 3.2] }, base: { w: .8, same: 1, touch: 0, edge: 0 },
    scenes: {
      same: { from: { w: 1.5 }, p: { w: .8 }, ms: 1200, say: '窗口里两条是同一条，切线当然也是同一条' },
      s0: { from: { w: .8 }, p: { w: .35 }, ms: 1300, say: '差商只用得着窗口里的点，外面怎么分家都无所谓' },
      touch: { p: { same: 0, touch: 1 }, say: '$x=1$ 处只碰一下头，两条切线一斜一更斜' },
      edge: { p: { same: 0, edge: 1 }, say: '$[0,1]$ 上完全重合，$0$ 的左边却分了家' }
    },
    at: { stmt: 'same', 'step-0': 's0' },
    conds: [{ scene: 'touch', breaks: 'step-0', why: '这一步要求附近每个 $x$ 都有 $f(x)=g(x)$，差商才相等。这里 $1$ 的旁边 $x$ 和 $x^2$ 就不相等了。' }, { scene: 'edge', breaks: 'step-1', why: '$0$ 是 $[0,1]$ 的端点，没有哪个邻域整个落在 $I$ 里，（1）用不到 $0$ 上。' }],
    draw(g, v, H) {
      if (v.same > .5) {
        const x0 = 2.2, f = x => 1.35 + .5 * S(1.1 * (x - 1.3)), e = u => Math.max(0, Math.abs(u) - .8), h = x => f(x) + (x > x0 ? .9 : -.8) * e(x - x0) ** 1.7, k = .55 * CO(1.1 * .9);
        H.strip(g, x0 - v.w, x0 + v.w, { c: 'sec', fill: .15 }); H.axis(g, { marks: [[x0, 'x_0']] }); H.fn(g, h, { c: 'third', from: .1, to: 4.35, w: 3 }); H.fn(g, f, { from: .1, to: 4.35 }); H.fn(g, f, { from: x0 - .8, to: x0 + .8, w: 3 }); H.fn(g, f, { from: x0 - .8, to: x0 + .8, w: 3, c: 'third', dash: [7, 8] });
        H.line(g, x0, f(x0), k, { len: 50, w: 4 }); H.dot(g, x0, f(x0), { c: 'main', r: 6.5 }); H.t(g, x0, f(x0), 'f′ = g′', { c: 'main', al: 'c', dy: -28 }); H.t(g, 4.15, f(4.15), 'f', { al: 'c', dy: 17 }); H.t(g, 4.15, h(4.15), 'g', { al: 'r', dx: -14, dy: -4, c: 'third' });
      } else if (v.touch > .5) {
        const X = x => .9 + 1.55 * x, Y = y => 1.25 * y, fi = x => (x - .9) / 1.55; H.axis(g, { marks: [[X(1), '1']] }); H.fn(g, x => Y(fi(x)), { from: X(-.2), to: X(2.2) }); H.fn(g, x => Y(fi(x) ** 2), { from: X(-.55), to: X(1.56), c: 'third' }); H.seg(g, X(1), 0, X(1), Y(1), { dash: true });
        H.line(g, X(1), Y(1), 2 * 1.25 / 1.55, { c: 'bad', len: 62, w: 3.6 }); H.dot(g, X(1), Y(1), { c: 'bad', r: 7 }); H.t(g, 4.4, Y(1.2), 'f = x，斜率 1', { al: 'r', size: 16 }); H.t(g, X(1.3), Y(1.69), 'g = x^2，斜率 2', { c: 'bad', al: 'r', dx: -12, dy: -14, size: 16 });
      } else {
        const X = x => 2 + 1.45 * x, Y = y => 1.0 + 1.25 * y; H.axis(g, { y: 1, marks: [] }); H.t(g, X(0), 1, '0', { dy: 17, dx: 10, c: 'ink2', al: 'c' }); H.t(g, X(1), 1, '1', { dy: 17, c: 'ink2', al: 'c' }); H.seg(g, X(0), 1, X(1), 1, { c: 'sec', w: 5 }); H.t(g, X(.5), 1, 'I', { c: 'sec', dy: 17, al: 'c' });
        H.fn(g, x => Y((x - 2) / 1.45), { from: X(-1.15), to: X(1.6) }); H.par(g, t => [X(t), Y(Math.abs(t))], { from: -1.3, to: 0, c: 'third' }); H.par(g, t => [X(t), Y(t)], { from: 0, to: 1.6, c: 'third', dash: [7, 8] }); H.dot(g, X(0), Y(0), { c: 'bad', r: 7 }); H.t(g, X(0), Y(0), '尖角', { c: 'bad', al: 'c', dy: -26 }); H.t(g, X(-1.1), Y(1.1), 'g = |x|', { c: 'third', dx: 16, dy: -6 }); H.t(g, X(-.8), Y(-.8), 'f = x', { dx: 14, dy: 6 });
      }
    }
  };

  /* 只有断点说明 */
  F['prop-s23-nth-implies'] = { conds: [{ breaks: 'step-0', why: '第一句就要 $f\'$ 在 $0$ 处可导，才换来 $f\'$ 在 $0$ 处连续。这里 $f\'\'(0)$ 不存在，$f\'$ 也确实不连续。' }] };
  F['prop-s23-poly-coeff'] = { conds: [{ breaks: 'step-3', why: '从 $P=Q$ 推出各阶导数相等，要在一整个邻域里相等。只在三个点相等，一阶导数就对不上。' }] };
})();

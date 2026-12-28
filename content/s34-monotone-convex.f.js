/* 主图：3.4 单调性、极值、凹凸性。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, CO = Math.cos, PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), num = (x, d) => (x < 0 && Math.abs(x) > .004 ? '−' : '') + Math.abs(x).toFixed(d == null ? 2 : d);
  const root = (f, a, b) => { let u = f(a); for (let i = 0; i < 60; i++) { const m = (a + b) / 2, w = f(m); if (u * w > 0) { a = m; u = w; } else b = m; } return (a + b) / 2; }, scan = (f, a, b) => { let p = f(a); for (let i = 1; i <= 300; i++) { const x = a + (b - a) * i / 300, q = f(x); if (p * q <= 0) return root(f, x - (b - a) / 300, x); p = q; } return (a + b) / 2; };
  const D = f => x => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4, D2 = f => x => (f(x + 1e-3) - 2 * f(x) + f(x - 1e-3)) / 1e-6;
  const herm = P => x => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, p, m] = P[i], [b, q, n] = P[i + 1], h = b - a, t = (x - a) / h, u = 1 - t; return u * u * (1 + 2 * t) * p + t * t * (3 - 2 * t) * q + h * t * u * (u * m - t * n); };
  const V = { x: [-.1, 4.5], y: [-.68, 3.3] };
  // 按 d 的正负给曲线分段上色，正的一种颜色，负的一种
  function signed(g, H, f, d, a, b, o) { o = o || {}; let s = a, p = d(a + 1e-3) > 0; const n = 240, end = (x, q) => { H.fn(g, f, { from: s, to: x, c: q ? o.p || 'main' : o.n || 'sec', w: o.w || 4, a: o.a }); if (o.bar) H.seg(g, s, o.y || 0, x, o.y || 0, { c: q ? o.p || 'main' : o.n || 'sec', w: 6, a: o.a }); s = x; }; for (let i = 1; i <= n; i++) { const x = a + (b - a) * i / n, q = d(x - 1e-4) > 0; if (q !== p) { const r = root(d, x - (b - a) / n, x); end(r, p); p = q; } } end(b, p); }

  /* 单调性判定 */
  const mw = x => 1.55 + .98 * S(1.55 * x - .25), mr = x => .4 + .5 * x + .24 * S(1.9 * x), mz = x => .42 + .52 * x - .52 * S(3 * x) / 3, mf = herm([[.15, .45, 1], [1.4, 1.45, 0], [2.9, 1.45, 0], [4.25, 2.7, 1.2]]);
  const M1 = 1, M2 = 3.45, MX = scan(x => D(mr)(x) - (mr(M2) - mr(M1)) / (M2 - M1), M1 + .01, M2 - .01);
  F['thm-monotone-test'] = {
    view: V, shapes: { wave: { xy: t => [.2 + 4.05 * t, mw(.2 + 4.05 * t)] }, rise: { xy: t => [.2 + 4.05 * t, mr(.2 + 4.05 * t)] }, rise2: { xy: t => [.2 + 4.05 * t, mz(.2 + 4.05 * t)] }, step: { xy: t => [.2 + 4.05 * t, mf(.2 + 4.05 * t)] } },
    base: { tx: .8, main: 1, two: 0, xi: 0, up: 0, z: 0, flat: 0, k: 0, sec: 0 },
    scenes: {
      sweep: { shape: 'wave', from: { tx: 3.9 }, p: { tx: .62 }, ms: 2400, drag: true, free: true, say: '拖动切点：往上斜的那段，曲线就在爬', read: (v, H) => { const k = H.k(v.tx); return Math.abs(k) < .05 ? '切线放平，正在换方向' : k > 0 ? '斜率为正，这一段在往上爬' : '斜率为负，这一段在往下滑'; } },
      s0: { shape: 'rise', p: { main: 0, two: 1, xi: 1, sec: 1 }, ms: 900, say: '任取两点，弦的斜率等于某处 $f\'(\\xi)$' },
      s1: { shape: 'rise', from: { up: 0 }, p: { main: 0, two: 1, xi: 1, sec: .4, up: 1 }, say: '$f\'(\\xi)>0$，右边那点就更高' },
      s2: { shape: 'rise2', p: { main: 0, two: 1, z: 1 }, ms: 900, say: '允许有几处放平，照样不会往下掉' },
      s3: { shape: 'step', p: { main: 0, two: 1, flat: 1 }, ms: 900, say: '假设有两点一样高，中间就被压成平的' },
      s4: { shape: 'step', p: { main: 0, two: 1, flat: 2 }, say: '那一整段导数都是 0，正好是假设不许的' },
      noInt: { p: { main: 0, k: 1 }, say: '两支都在往上爬，跨过断口反而低了' },
      noCont: { p: { main: 0, k: 2 }, say: '里面一路往上，左端点自己飘在天上' },
      noStr: { p: { main: 0, k: 3 }, say: '左半边躺平，$f(-1)$ 和 $f(0)$ 一样高' }
    },
    at: { stmt: 'sweep', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    conds: [
      { scene: 'noInt', breaks: 'step-0', why: '取 $x_1=-1$，$x_2=1$，中间夹着没有定义的 $0$，$[x_1,x_2]$ 不在定义域里，中值定理用不上。' },
      { scene: 'noCont', breaks: 'step-0', why: '取 $x_1=0$，$f$ 在这个左端点断开，$[x_1,x_2]$ 上不连续，中值定理用不上。' },
      { scene: 'noStr', breaks: 'step-4', why: '这里 $f\'$ 在 $(-1,0)$ 上恒为零，正是假设不许的情形。假设一去掉，矛盾就没了。' }
    ],
    draw(g, v, H) {
      const kd = Math.round(v.k), m = kd ? 0 : 1;
      if (m) {
        H.axis(g, { marks: [] });
        if (v.main > .01) { H.curve(g, { a: 1 - v.main }); const mm = v.main * H.mix; if (H.shape === 'wave') { signed(g, H, mw, D(mw), .2, 4.25, { bar: 1, a: mm }); H.t(g, .72, 0, 'f′ > 0', { c: 'main', al: 'c', dy: 18, a: mm }); H.t(g, 2.3, 0, 'f′ < 0', { c: 'sec', al: 'c', dy: 18, a: mm }); H.t(g, 3.88, 0, 'f′ > 0', { c: 'main', al: 'c', dy: 18, a: mm }); const y = H.f(v.tx), k = H.k(v.tx); H.line(g, v.tx, y, k, { c: 'ink', w: 3, len: 66, a: mm }); H.dot(g, v.tx, y, { r: 8, a: mm }); H.t(g, v.tx, y, '斜率 ' + num(k), { al: k > 0 ? 'r' : 'l', dx: k > 0 ? -16 : 16, dy: -20, size: 16, a: mm }); } }
        else H.curve(g);
        if (v.two > .01) {
          const a = H.shape === 'step' ? 1.4 : M1, b = H.shape === 'step' ? 2.9 : M2, ya = H.f(a), yb = H.f(b), q = v.two;
          H.seg(g, a, ya, a, 0, { dash: true, a: q }); H.seg(g, b, yb, b, 0, { dash: true, a: q }); H.t(g, a, 0, 'x_1', { al: 'c', dy: 17, a: q }); H.t(g, b, 0, 'x_2', { al: 'c', dy: 17, a: q }); H.seg(g, a, ya, b, yb, { c: 'sec', w: 2.6, a: v.sec });
          if (v.xi > .01) { const y = H.f(MX); H.line(g, MX, y, H.k(MX), { w: 4, a: v.xi }); H.dot(g, MX, y, { c: 'main', r: 6.5, a: v.xi }); H.seg(g, MX, y, MX, 0, { c: 'main', dash: true, a: v.xi }); H.t(g, MX, 0, 'ξ', { c: 'main', al: 'c', dy: 17, size: 19, a: v.xi }); H.t(g, MX, y, 'f′(ξ)' + (v.up > .5 ? ' > 0' : ''), { c: 'main', al: 'r', dx: -12, dy: -20, a: v.xi }); }
          if (v.up > .01) { H.seg(g, a, ya, b, ya, { dash: true, a: v.up }); H.arrow(g, b, ya, b, ya + (yb - ya) * v.up, { c: 'main', w: 4, z: 11, a: v.up }); H.t(g, b, (ya + yb) / 2, '更高', { c: 'main', dx: 11, a: v.up }); }
          if (v.z > .01) [2 * PI / 3, 4 * PI / 3].forEach(x => { if (x < 4.25) { H.line(g, x, mz(x), 0, { len: 34, w: 4.5, a: v.z }); H.dot(g, x, mz(x), { c: 'main', r: 5.5, a: v.z }); } });
          if (v.flat > .01) { H.seg(g, a, ya, b, yb, { c: 'main', w: 5, a: clamp(v.flat, 0, 1) }); H.t(g, (a + b) / 2, ya, v.flat > 1.5 ? '这段 f′ = 0' : 'f(x_1) = f(x_2)', { c: 'main', al: 'c', dy: -22, a: clamp(v.flat, 0, 1) }); if (v.flat > 1.5) H.seg(g, a, 0, b, 0, { c: 'main', w: 6, a: v.flat - 1 }); }
          H.dot(g, a, ya, { r: 6, a: q }); H.dot(g, b, yb, { r: 6, a: q });
        }
      }
      if (kd === 1) { const X = x => 2.2 + x * .95, Y = y => 1.45 + y * .72; H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3 }); H.fn(g, x => Y(-.95 / (x - 2.2)), { from: .05, to: 2.2 - .36, c: 'main', w: 3.6 }); H.fn(g, x => Y(-.95 / (x - 2.2)), { from: 2.2 + .33, to: 4.45, c: 'main', w: 3.6 }); H.seg(g, 2.2, g.y0, 2.2, g.y1, { c: 'bad', dash: true }); H.dot(g, 2.2, Y(0), { c: 'bad', hollow: true, r: 6 }); [[-1, 1], [1, -1]].forEach(p => { H.seg(g, X(p[0]), Y(p[1]), X(p[0]), Y(0), { dash: true }); H.dot(g, X(p[0]), Y(p[1]), { c: 'bad', r: 6.5 }); H.t(g, X(p[0]), Y(0), num(p[0], 0), { al: 'c', dy: p[0] < 0 ? 17 : -15 }); }); H.t(g, X(-1), Y(1), 'f(−1) = 1', { c: 'bad', al: 'r', dx: -6, dy: -18 }); H.t(g, X(1), Y(-1), 'f(1) = −1', { c: 'bad', dx: 12, dy: 15 }); }
      if (kd === 2) { const X = x => .7 + 3 * x, Y = y => .1 + 1.42 * y; H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3 }); H.seg(g, X(0), Y(0), X(1), Y(1), { c: 'main', w: 3.6 }); H.dot(g, X(0), Y(0), { hollow: true }); H.dot(g, X(1), Y(1), {}); H.seg(g, X(0), Y(.1), X(0), Y(2), { c: 'bad', dash: true }); H.dot(g, X(0), Y(2), { c: 'bad', r: 7 }); H.t(g, X(0), Y(2), 'f(0) = 2', { c: 'bad', dx: 13 }); H.t(g, X(1), Y(1), 'f(1) = 1', { al: 'r', dx: -6, dy: -19 }); H.t(g, X(0), Y(0), '0', { al: 'c', dy: 17, c: 'ink2' }); H.t(g, X(1), Y(0), '1', { al: 'c', dy: 17, c: 'ink2' }); H.t(g, X(.5), Y(.5), 'f′ = 1', { c: 'main', dx: 12, dy: 14 }); }
      if (kd === 3) { const X = x => 2.2 + 1.5 * x, Y = y => .3 + 1.25 * y; H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3 }); H.fn(g, x => Y(((x - 2.2) / 1.5) ** 2), { from: 2.2, to: 4.45, w: 3.6 }); H.seg(g, .1, Y(0), 2.2, Y(0), { c: 'bad', w: 4.5 }); [-1, 0].forEach(q => { H.dot(g, X(q), Y(0), { c: 'bad', r: 6.5 }); H.t(g, X(q), Y(0), num(q, 0), { al: 'c', dy: 17 }); }); H.t(g, X(-.5), Y(0), '这段 f′ = 0，没有涨', { c: 'bad', al: 'c', dy: -20 }); }
    }
  };

  /* 极值第一充分条件：上坡走到 x_0，过了就下坡；山顶尖不尖无所谓 */
  const E0 = 2.2, e1 = (u, s) => 2.55 - (1 - s) * (.62 * u * u) / (1 + .12 * u * u) - s * (.95 * Math.abs(u)) - .03 * u;
  F['thm-extremum-1st'] = {
    view: V, base: { s: 0, k: 0, L: 1, R: 1, flip: 1, flat: 0, same: 0, tag: 1 },
    scenes: {
      peak: { from: { s: 1 }, p: { s: 0 }, ms: 1400, knob: { p: 's', min: 0, max: 1, step: .05, label: x => (x < .03 ? '山顶是圆的' : '山顶变尖了') }, say: '先上坡后下坡，中间就是峰，尖不尖都行', read: v => (v.s > .03 ? '$x_0$ 处没有导数，它照样是峰' : '先上坡后下坡，中间就是峰') },
      s0: { from: { R: 0 }, p: { L: 1, R: 1 }, ms: 1200, say: '左边一路升到 $x_0$，右边一路降下去' },
      s1: { p: { flip: -1 }, ms: 1100, say: '先下坡后上坡，中间就是谷' },
      s2: { p: { same: 1 }, ms: 900, say: '两边都上坡：左边更低，右边更高' },
      s3: { p: { flat: 1 }, ms: 900, say: '顶上允许有一段平的，只是不再严格' },
      pit: { p: { k: 1 }, say: '左边在升右边在降，山顶却被挖了个坑' },
      cube: { p: { k: 2 }, say: '$x^3$：两边都在升，歇了一下接着爬' }
    },
    at: { stmt: 'peak', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [
      { scene: 'pit', breaks: 'step-0', why: '要把 $x_0$ 并进左半段比高低，得在 $x_0$ 处连续。这里 $f(0)$ 掉到 $0$，“升到 $x_0$”的“到”没了。' },
      { scene: 'cube', breaks: 'step-0', why: '右边那半句要 $f\'<0$ 才能往下走。$3x^2$ 在右边还是正的，$f$ 继续往上。' }
    ],
    draw(g, v, H) {
      const kd = Math.round(v.k), x0 = E0;
      const arrowOn = (f, x, c, a, dn) => { const h = .3, k = D(f)(x), n = Math.hypot(1, k * .6), dx = .62 / n, off = .34, sg = dn ? -1 : 1, nx = -k * .55 / Math.hypot(1, k * .55), ny = 1 / Math.hypot(1, k * .55); H.arrow(g, x - dx / 2 + nx * off * sg, f(x) - k * dx / 2 + ny * off * sg, x + dx / 2 + nx * off * sg, f(x) + k * dx / 2 + ny * off * sg, { c, w: 3.4, z: 11, a }); };
      if (kd === 0) {
        const f = x => { const u = x - x0; if (v.same > .5) return 1.55 + .11 * u * u * u + .26 * u; let y = e1(v.flat > .01 ? Math.sign(u) * Math.max(0, Math.abs(u) - .5 * v.flat) : u, v.s); if (v.flat > .01 && Math.abs(u) < .5 * v.flat) y = 2.55; return v.flip > 0 ? y * v.flip + (1 - v.flip) * 1.6 : (3.35 - y) * -v.flip + (1 + v.flip) * 1.6; }, up = v.flip > 0 || v.same > .5, y0 = f(x0), xl = .25, xr = 4.2;
        H.axis(g, { marks: [[x0, 'x_0', 'main']] }); H.seg(g, x0, y0, x0, 0, { c: 'main', dash: true });
        H.fn(g, f, { from: xl, to: x0, c: up ? 'sec' : 'third', w: 4, a: v.L }); H.fn(g, f, { from: x0, to: xr, c: up && v.same < .5 ? 'third' : 'sec', w: 4, a: v.R }); if (v.flat > .5) H.seg(g, x0 - .5, y0, x0 + .5, y0, { c: 'main', w: 5, a: v.flat });
        arrowOn(f, x0 - 1.15, up ? 'sec' : 'third', v.L, !up); arrowOn(f, x0 + 1.15, up && v.same < .5 ? 'third' : 'sec', v.R, !up && v.same < .5); const F0 = v.flat > .5;
        H.seg(g, xl, 0, x0 - .1, 0, { c: up ? 'sec' : 'third', w: 5, a: v.L }); H.seg(g, x0 + .1, 0, xr, 0, { c: up && v.same < .5 ? 'third' : 'sec', w: 5, a: v.R }); H.t(g, 1, 0, up ? (F0 ? 'f′ ≥ 0' : 'f′ > 0') : 'f′ < 0', { c: up ? 'sec' : 'third', al: 'c', dy: 18, a: v.L }); H.t(g, 3.4, 0, v.same > .5 ? 'f′ > 0' : up ? (F0 ? 'f′ ≤ 0' : 'f′ < 0') : 'f′ > 0', { c: up && v.same < .5 ? 'third' : 'sec', al: 'c', dy: 18, a: v.R });
        H.dot(g, x0, y0, { c: 'main', r: 7 }); H.t(g, x0, y0, v.same > .5 ? '不是极值' : up ? '极大值' : '极小值', { c: 'main', al: v.same > .5 ? 'r' : 'c', dx: v.same > .5 ? -10 : 0, dy: up ? -20 : 21, size: 18 });
      } else if (kd === 1) {
        const X = x => 2.2 + 1.65 * x, Y = y => .25 + 2.3 * y; H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3 }); H.seg(g, X(-1.1), Y(-.1), X(0), Y(1), { c: 'sec', w: 4 }); H.seg(g, X(0), Y(1), X(1.1), Y(-.1), { c: 'third', w: 4 }); H.seg(g, X(0), Y(.06), X(0), Y(.95), { c: 'bad', dash: true }); H.dot(g, X(0), Y(1), { hollow: true, r: 6.5 }); H.dot(g, X(0), Y(0), { c: 'bad', r: 7 }); H.t(g, X(0), Y(0), 'f(0) = 0，附近最低', { c: 'bad', al: 'c', dy: 19 }); H.t(g, X(-.6), Y(.4), 'f′ = 1', { c: 'sec', al: 'r', dx: -14, dy: -8 }); H.t(g, X(.6), Y(.4), 'f′ = −1', { c: 'third', dx: 14, dy: -8 });
      } else {
        const X = x => 2.2 + 1.75 * x, Y = y => 1.35 + 1.25 * y; H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3 }); H.par(g, t => [X(t), Y(t * t * t)], { from: -1.14, to: 1.14, c: 'sec', w: 4 }); H.line(g, X(0), Y(0), 0, { c: 'bad', w: 4.5, len: 44 }); H.dot(g, X(0), Y(0), { c: 'bad', r: 7 }); H.t(g, X(0), Y(0), '0，不是极值点', { c: 'bad', al: 'c', dy: 22 }); H.t(g, X(-.85), Y(-.6), 'f′ > 0', { c: 'sec', al: 'r', dx: -10, dy: -4 }); H.t(g, X(.85), Y(.6), 'f′ > 0', { c: 'sec', dx: 13, dy: 6 });
      }
    }
  };

  /* 极值第二充分条件：上面是 f，下面是 f′；f″ 就是 f′ 在 x_0 处穿过横轴的斜率 */
  F['thm-extremum-2nd'] = {
    view: { x: [-.1, 4.5], y: [-1.75, 3.05] }, tall: 256, base: { q: .75, k: 0, sg: 0, par: 0, sec: 0, top: 1 },
    scenes: {
      bend: { from: { q: -.7 }, p: { q: .75 }, ms: 1900, knob: { p: 'q', min: -1, max: 1, step: .05, label: x => 'f″(x₀) = ' + num(2 * x, 1) }, say: '拉 $f\'\'$：正的是谷，负的是峰', read: v => (Math.abs(v.q) < .04 ? '$f\'\'(x_0)=0$，这条定理弃权' : v.q > 0 ? '$f\'$ 从负变正，$x_0$ 是谷底' : '$f\'$ 从正变负，$x_0$ 是峰顶') },
      s0: { p: { top: .35, sec: 1 }, say: '$f\'(x)$ 除以 $x-x_0$，极限就是 $f\'\'(x_0)$' },
      s1: { p: { sg: 1, top: .35 }, say: '极限为正，$f\'$ 就左负右正' },
      s2: { p: { sg: 1 }, say: '左边下坡右边上坡，$x_0$ 是谷底' },
      s3: { p: { q: -.75, sg: 1 }, ms: 1300, say: '$f\'\'<0$，全部反过来，$x_0$ 是峰顶' },
      notF: { p: { k: 1 }, say: '$\\e^x$ 在 0 处弯是往上弯，人却一直在爬' },
      zero: { p: { k: 2, q: 0 }, say: '$f\'$ 碰到 0 又弹回去，两边都是正的' }
    },
    at: { stmt: 'bend', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [
      { scene: 'notF', breaks: 'step-0', why: '第一步把 $f\'(x)-f\'(x_0)$ 写成 $f\'(x)$，靠的就是 $f\'(x_0)=0$。这里 $f\'(0)=1$，少减了一个 $1$。' },
      { scene: 'zero', breaks: 'step-1', why: '保号要求极限不为 $0$。$f\'\'(0)=0$，推不出 $f\'(x)/x$ 是什么符号。实际上 $3x^2$ 两侧都为正。' }
    ],
    draw(g, v, H) {
      const kd = Math.round(v.k), x0 = 2.2, q = v.q, B = -.85, c3 = .1, f = kd === 1 ? x => .95 + .62 * Math.exp((x - x0) * .75) : kd === 2 ? x => 1.65 + .28 * (x - x0) ** 3 : x => 1.75 - Math.sign(q || 1) * 0 + (q * .5 * (x - x0) ** 2 + c3 * .5 * (x - x0) ** 3) * .85 - q * .75, d = kd === 1 ? x => .72 * Math.exp((x - x0) * .75) * .55 : kd === 2 ? x => .3 * (x - x0) ** 2 : x => (q * (x - x0) + c3 * 1.5 * (x - x0) ** 2) * .55, z = kd === 0 && Math.abs(q) < .03, hot = kd ? 'bad' : z ? 'ink' : 'main';
      H.seg(g, .1, B, 4.4, B, { w: 1.3 }); H.seg(g, x0, f(x0), x0, B, { dash: true, c: hot }); H.fn(g, f, { from: .35, to: 4.05, w: 3.4, a: v.top }); H.fn(g, x => B + d(x), { from: .35, to: 4.05, c: 'sec', w: 3.2 }); H.t(g, .15, f(.35), 'f', { al: 'c', a: v.top }); H.t(g, .15, B + clamp(d(.35), -.7, .7), 'f′', { al: 'c', c: 'sec', dy: Math.abs(d(.35)) < .15 ? -14 : 0 });
      if (kd === 0 && !z) { const s = q > 0; H.line(g, x0, B, q * .55, { len: 38, w: 4 }); H.t(g, x0, B, '斜率 f″(x_0) ' + (s ? '> 0' : '< 0'), { c: 'main', dx: 10, dy: s ? 20 : -22, size: 16, a: 1 - v.sec }); if (v.sg > .01) [[1.35, s ? '−' : '+', s ? 'third' : 'main'], [3.05, s ? '+' : '−', s ? 'main' : 'third']].forEach(p => H.t(g, p[0], B + d(p[0]), p[1], { al: 'c', dy: d(p[0]) > 0 ? -17 : 17, size: 22, c: 'third', a: v.sg })); }
      if (v.sec > .01) { const x = x0 + 1.25; H.seg(g, x0, B, x, B + d(x), { c: 'third', w: 2.4, dash: true, a: v.sec }); H.seg(g, x, B, x, B + d(x), { c: 'third', w: 4, a: v.sec }); H.t(g, x, B + d(x), 'f′(x)', { c: 'third', dx: 10, dy: 8, a: v.sec }); H.t(g, x, B, 'x', { al: 'c', dy: 16, a: v.sec }); H.dot(g, x, B + d(x), { c: 'third', r: 5.5, a: v.sec }); }
      H.dot(g, x0, f(x0), { c: hot, r: 7, a: v.top }); H.dot(g, x0, B + d(x0), { c: hot, r: 6 }); H.t(g, x0, B, kd ? '0' : 'x_0', { al: 'r', dx: -9, dy: kd === 0 && q < 0 || kd ? 17 : -16, c: hot });
      if (kd === 0) H.t(g, x0, f(x0), z ? '判断不了' : q > 0 ? '谷，极小值' : '峰，极大值', { c: hot, al: 'c', dy: q > 0 || z ? 21 : -20, size: 17, a: v.top > .5 ? 1 : 0 });
      if (kd === 1) { H.line(g, x0, f(x0), .62 * .75, { c: 'bad', w: 4, len: 50 }); H.t(g, x0, f(x0), '斜率 1，左边更低', { c: 'bad', al: 'r', dx: -14, dy: -18, size: 16 }); H.t(g, x0, B + d(x0), 'f′(0) = 1', { c: 'bad', al: 'r', dx: -12, dy: -12, size: 16 }); H.t(g, 3.7, f(3.7), 'f = e^x', { al: 'r', dx: -14, dy: -6 }); }
      if (kd === 2) { H.t(g, x0, f(x0), '左低右高', { c: 'bad', al: 'c', dy: -22 }); H.t(g, 3.5, B + d(3.5), 'f′ = 3x^2', { c: 'sec', dx: 0, al: 'r', dy: -14 }); H.t(g, 3.9, f(3.55), 'f = x^3', { al: 'l', dx: -4, dy: 12 }); }
    }
  };

  /* 最值的求法：候选只有驻点、尖点、两端 */
  const gx = herm([[.35, 1.25, 2.3], [1.15, 2.45, 0], [2.05, .75, -2.6]]), gx2 = herm([[2.05, .75, 2.4], [2.85, 1.75, 0], [3.4, 1.35, -.4], [4.3, 2.9, 3.2]]), gg = x => (x < 2.05 ? gx(x) : gx2(x)), GC = [1.15, 2.05, 2.85, scan(D(gx2), 3.05, 3.9)];
  F['meth-global-extrema'] = {
    view: V, base: { b: 4.05, rule: 1, one: 0, cand: 1, lab: 1 }, grab: { p: 'b', at: v => [v.b, gg(v.b)], range: [1.35, 4.22], wide: true },
    scenes: {
      pick: { from: { b: 2.6 }, p: { b: 4.05 }, ms: 1700, drag: true, say: '拖右端点，看最大值换不换人', read: v => { const e = gg(v.b); return e > gg(1.15) ? '右端点最高，驻点输了' : '驻点最高，端点也得算出来比一比'; } },
      s0: { p: { b: 3.95, rule: 0 }, say: '藏得住最值的只有：驻点、尖点、两端' },
      s1: { from: { rule: 0 }, p: { b: 3.95, rule: 1 }, ms: 1200, say: '把候选的高度排一排，头名和末名就是答案' },
      s3: { p: { one: 1 }, say: '驻点只有一个，最值又一定在里面，就是它' }
    },
    at: { stmt: 'pick', 'step-0': 's0', 'step-1': 's1', 'step-3': 's3' },
    draw(g, v, H) {
      if (v.one > .5) { const f = x => 2.5 - .5 * (x - 2.1) ** 2 + .03 * (x - 2.1) ** 3; H.axis(g, { marks: [[.35, 'a'], [3.95, 'b'], [2.1, 'x_0', 'main']] }); H.fn(g, f, { from: .35, to: 3.95 }); H.seg(g, 2.1, 2.5, 2.1, 0, { c: 'main', dash: true }); H.line(g, 2.1, 2.5, 0, { len: 50, w: 4.5 }); H.dot(g, 2.1, 2.5, { c: 'main', r: 7 }); H.t(g, 2.1, 2.5, '唯一的驻点，最大值', { c: 'main', al: 'c', dy: -21 }); H.dot(g, .35, f(.35), { hollow: true }); H.dot(g, 3.95, f(3.95), { hollow: true }); return; }
      const b = v.b, a = .35, C = [[a, gg(a), '端点']].concat(GC.filter(x => x < b - .03).map(x => [x, gg(x), x === 2.05 ? '尖点' : '驻点']), [[b, gg(b), '端点']]), M = C.reduce((p, q) => (q[1] > p[1] ? q : p)), m = C.reduce((p, q) => (q[1] < p[1] ? q : p));
      H.axis(g, { marks: [[a, 'a'], [b, 'b']] }); H.fn(g, gg, { from: b, to: 4.25, c: 'muted', w: 1.6, a: .5 }); H.fn(g, gg, { from: a, to: b, w: 3.4 });
      const yt = g.y1 + (M[1] - g.y1) * v.rule, yb = 0 + (m[1] - 0) * v.rule; H.seg(g, g.x0, yt, g.x1, yt, { c: 'main', w: 2, a: v.rule }); H.seg(g, g.x0, yb, g.x1, yb, { c: 'third', w: 2, a: v.rule });
      C.forEach(q => { const top = q === M && v.rule > .5, low = q === m && v.rule > .5; if (q[2] === '驻点') H.line(g, q[0], q[1], 0, { len: 26, w: 3, c: top ? 'main' : low ? 'third' : 'sec' }); H.dot(g, q[0], q[1], { c: top ? 'main' : low ? 'third' : 'sec', r: q[0] === b && !H.pin ? 8.5 : top || low ? 7 : 6 }); H.t(g, q[0], q[1], top ? '最大' : low ? '最小' : q[2], { c: top ? 'main' : low ? 'third' : 'sec', al: 'c', dx: q[0] === a ? 6 : q[0] === b ? -4 : 0, dy: q[0] === 2.05 || low || q[0] === GC[3] || q[0] === a ? 20 : -19, size: top || low ? 17 : 15 }); });
    }
  };

  /* 凹凸性：弦的中点和弧上对应的点，谁在上面 */
  const cv = (x, q) => 1.45 + q * (.42 * (x - 2.05) ** 2 - .72) + .12 * (x - 2.05);
  const mid = (g, v, H, f, a, b, l, o) => { o = o || {}; const m = l * a + (1 - l) * b, ya = f(a), yb = f(b), yc = l * ya + (1 - l) * yb, ym = f(m); H.seg(g, a, ya, b, yb, { c: 'sec', w: 3 }); H.seg(g, m, Math.min(ym, yc), m, o.y0 || 0, { dash: true }); H.seg(g, m, ym, m, yc, { c: 'main', w: 5 }); H.dot(g, m, ym, { r: 6 }); H.dot(g, m, yc, { c: 'main', r: 6.5 }); return { m, ym, yc, ya, yb }; };
  F['def-convex'] = {
    view: V, base: { a: .65, b: 3.75, q: 1 }, grab: { p: 'b', at: v => [v.b, cv(v.b, v.q)], range: [1.4, 4.2], wide: true },
    scenes: { bowl: { from: { q: -1 }, p: { q: 1 }, ms: 1700, drag: true, knob: { p: 'q', min: -1, max: 1, step: .1, label: x => (x > .04 ? '凹，像碗' : x < -.04 ? '凸，像倒扣的碗' : '拉直了') }, say: '弦的中点总在弧上方，这段就是凹的', read: v => (v.q > .04 ? '弦悬在弧上面：凹，碗里能盛水' : v.q < -.04 ? '弦压在弧下面：凸' : '弦和弧重合：既不凹也不凸') } },
    at: { stmt: 'bowl' },
    draw(g, v, H) { const f = x => cv(x, v.q), s = v.q > .04 ? 1 : v.q < -.04 ? -1 : 0; H.axis(g, { marks: [[v.a, 'x_1'], [v.b, 'x_2']] }); H.fn(g, f, { from: .2, to: 4.35, w: 3.4 }); H.seg(g, v.a, f(v.a), v.a, 0, { dash: true }); H.seg(g, v.b, f(v.b), v.b, 0, { dash: true }); const r = mid(g, v, H, f, v.a, v.b, .5); H.dot(g, v.a, r.ya, { r: 6 }); H.dot(g, v.b, r.yb, { r: 8.5 }); H.t(g, r.m, 0, '中点', { al: 'c', dy: 17, size: 15, c: 'ink2' }); H.t(g, r.m, r.yc, '弦', { c: 'main', al: 'c', dy: s < 0 ? 20 : -19, a: 1 }); if (Math.abs(r.yc - r.ym) > .3) H.t(g, r.m, r.ym, '弧', { al: s < 0 ? 'c' : 'l', dx: s < 0 ? 0 : 11, dy: s < 0 ? -18 : 14 }); }
  };

  /* 凹凸判定：f″ > 0 让斜率一路变大，后半段就比前半段爬得多 */
  const ct = x => .62 + .33 * (x - 1.35) ** 2 + .02 * (x - 1.35) ** 3 + .02 * x, ctD = D(ct), CA = .55, CB = 3.75, CM = (CA + CB) / 2, CK1 = (ct(CM) - ct(CA)) / (CM - CA), CK2 = (ct(CB) - ct(CM)) / (CB - CM), C1 = scan(x => ctD(x) - CK1, CA, CM), C2 = scan(x => ctD(x) - CK2, CM, CB);
  F['thm-convex-test'] = {
    view: V, base: { x: 1.2, k: 0, tan: 1, fan: 0, two: 0, bars: 0, cmp: 0, flip: 1 }, grab: { p: 'x', at: v => [v.x, ct(v.x)], range: [.3, 3.95], wide: true },
    scenes: {
      turn: { from: { x: .45 }, p: { x: 3.1, fan: 1 }, ms: 2200, drag: true, say: '往右拖，切线一路往上转，弧就成了碗', read: (v, H) => '斜率 ' + num(ctD(v.x)) + '，越往右越大' },
      s0: { from: { fan: 0 }, p: { tan: 0, fan: 1 }, ms: 1100, say: '$f\'\'>0$，所以 $f\'$ 越往右越大' },
      s1: { p: { tan: 0, two: 1 }, say: '左右两半各用一次中值定理' },
      s2: { from: { bars: 0 }, p: { tan: 0, bars: 1, cmp: 1 }, ms: 1000, say: '后半段涨得多，中点就落在弦下面' },
      s3: { p: { tan: 0, cmp: 1, flip: -1 }, ms: 1200, say: '$f\'\'<0$ 全部翻过来，弦跑到弧下面' },
      noCont: { p: { tan: 0, k: 1 }, say: '左端点掉下去，弧反倒在弦上面' },
      noD: { p: { tan: 0, k: 2 }, say: '两边都往上弯，中间那个尖顶破了弦' },
      noStr: { p: { tan: 0, k: 3 }, say: '左半边是直的，弦和弧重合，够不上凹' }
    },
    at: { stmt: 'turn', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [
      { scene: 'noCont', breaks: 'step-1', why: '取 $x_1=0$，$f$ 在这个端点断开，$[x_1,m]$ 上的中值定理用不上。' },
      { scene: 'noD', breaks: 'step-0', why: '$0$ 处没有 $f\'$，说不成“$f\'$ 在整个 $(a,b)$ 内严格增加”。实际上它从 $2$ 一下掉到 $-2$。' },
      { scene: 'noStr', breaks: 'step-0', why: '左半边 $f\'\'=0$，$f\'$ 一直是 $0$，没有增加，“严格增加”这句话得不到。' }
    ],
    draw(g, v, H) {
      const kd = Math.round(v.k);
      if (!kd) {
        const f = x => (1 + v.flip) / 2 * ct(x) + (1 - v.flip) / 2 * (3.1 - ct(x)); H.axis(g, { marks: v.two > .1 || v.cmp > .5 ? [[CA, 'x_1'], [CM, 'm'], [CB, 'x_2']] : [] }); H.fn(g, f, { from: .15, to: 4.2, w: 3.4 });
        if (v.fan > .01) [.45, 1.2, 1.95, 2.7, 3.45].forEach((x, i) => { const a = clamp(v.fan * 5 - i, 0, 1); H.line(g, x, f(x), D(f)(x), { len: v.tan > .5 ? 54 : 36, w: v.tan > .5 ? 1.8 : 4, c: v.tan > .5 ? 'sec' : 'main', a: a * (v.tan > .5 ? .8 : 1) }); if (v.tan < .5) H.dot(g, x, f(x), { c: 'main', r: 5, a }); });
        if (v.tan > .5) { H.line(g, v.x, f(v.x), D(f)(v.x), { len: 62, w: 4 }); H.dot(g, v.x, f(v.x), { c: 'main', r: 8 }); H.t(g, v.x, f(v.x), '斜率 ' + num(ctD(v.x)), { c: 'main', al: v.x > 2.2 ? 'r' : 'c', dx: v.x > 2.2 ? -16 : 0, dy: v.x > 2.2 ? -14 : -24 }); }
        const y1 = f(CA), ym = f(CM), y2 = f(CB);
        if (v.two > .01) { [[CA, CM, C1, 'ξ_1', 'third'], [CM, CB, C2, 'ξ_2', 'main']].forEach(p => { H.seg(g, p[0], f(p[0]), p[1], f(p[1]), { c: 'sec', w: 2, a: v.two }); H.line(g, p[2], f(p[2]), D(f)(p[2]), { len: 38, w: 4, c: p[4], a: v.two }); H.dot(g, p[2], f(p[2]), { c: p[4], r: 5.5, a: v.two }); H.t(g, p[2], f(p[2]), p[3], { c: p[4], al: 'c', dy: 19, dx: 8, a: v.two > .5 ? v.two : 0 }); }); [CA, CM, CB].forEach(x => { H.seg(g, x, f(x), x, 0, { dash: true, a: v.two }); }); }
        if (v.bars > .01) { H.seg(g, CM - .02, y1, CM - .02, ym, { c: 'third', w: 5.5, a: v.bars }); H.seg(g, CA, y1, CM, y1, { dash: true, a: v.bars }); H.seg(g, CM, ym, CB, ym, { dash: true, a: v.bars }); H.seg(g, CB, ym, CB, ym + (y2 - ym) * v.bars, { c: 'main', w: 5.5, a: v.bars }); H.t(g, CB, (ym + y2) / 2, 'f′(ξ_2)h', { c: 'main', al: 'l', dx: -8, dy: 0, size: 15, a: 0 }); H.t(g, CB, (ym + y2) / 2, '涨得多', { c: 'main', al: 'l', dx: 9, size: 15, a: v.bars }); H.t(g, CM, (y1 + ym) / 2, y1 > ym ? '还在掉' : '涨得少', { c: 'third', al: 'r', dx: -10, dy: 12, size: 15, a: v.bars }); }
        if (v.cmp > .01) { const yc = (y1 + y2) / 2; H.seg(g, CA, y1, CB, y2, { c: 'sec', w: 2.8, a: v.cmp }); if (v.bars < .5) H.seg(g, CM, ym, CM, yc, { c: 'main', w: 5, a: v.cmp }); H.dot(g, CM, yc, { c: 'sec', r: 6, a: v.cmp }); H.t(g, CM, yc, '弦', { c: 'sec', al: 'c', dy: v.flip > 0 ? -18 : 19, a: v.cmp }); }
        if (v.two > .3 || v.cmp > .5) [CA, CM, CB].forEach(x => H.dot(g, x, f(x), { r: 5.5 }));
      } else {
        const Q = [null, { X: x => .7 + 3.1 * x, Y: y => 1.25 + 1.45 * y, f: x => x * x, a: 0, b: 1, ya: -1, seg: [[.001, 1.08]] }, { X: x => 2.2 + 1.35 * x, Y: y => 2 + 1.5 * y, f: x => x * x - 2 * Math.abs(x), a: -1, b: 1, seg: [[-1.6, 0], [0, 1.6]] }, { X: x => 2.6 + 1.5 * x, Y: y => .55 + 1.35 * y, f: x => (x > 0 ? x * x * x : 0), a: -1.4, b: -.2, seg: [[-1.7, 1.2]] }][kd], X = Q.X, Y = Q.Y, ya = Q.ya == null ? Q.f(Q.a) : Q.ya, yb = Q.f(Q.b), m = (Q.a + Q.b) / 2, yc = (ya + yb) / 2, ym = Q.f(m);
        H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3 }); Q.seg.forEach(s => H.par(g, t => [X(t), Y(Q.f(t))], { from: s[0], to: s[1], w: 3.4 })); H.seg(g, X(Q.a), Y(ya), X(Q.b), Y(yb), { c: 'sec', w: kd === 3 ? 6 : 3 }); if (kd !== 3) H.seg(g, X(m), Y(ym), X(m), Y(yc), { c: 'bad', w: 5 }); H.dot(g, X(Q.a), Y(ya), { r: 6, c: kd === 1 ? 'bad' : 'ink' }); H.dot(g, X(Q.b), Y(yb), { r: 6 }); H.dot(g, X(m), Y(ym), { c: 'bad', r: 6.5 }); if (kd !== 3) H.dot(g, X(m), Y(yc), { c: 'sec', r: 6 });
        if (kd === 1) { H.dot(g, X(0), Y(0), { hollow: true }); H.t(g, X(0), Y(-1), 'f(0) = −1', { c: 'bad', dx: 13, dy: 6 }); H.t(g, X(m), Y(ym), '弧上 1/4', { c: 'bad', al: 'c', dy: -21 }); H.t(g, X(m), Y(yc), '弦上 0', { c: 'sec', dx: 12, dy: 15 }); H.t(g, X(1), Y(0), '1', { al: 'c', dy: 16, c: 'ink2' }); }
        if (kd === 2) { H.t(g, X(0), Y(0), '尖角，弧在弦上面', { c: 'bad', al: 'c', dy: -21 }); H.t(g, X(0), Y(-1), '弦', { c: 'sec', al: 'c', dy: 19 }); H.t(g, X(-1), Y(0), '−1', { al: 'c', dy: -13, c: 'ink2' }); H.t(g, X(1), Y(0), '1', { al: 'c', dy: -13, c: 'ink2' }); }
        if (kd === 3) { H.t(g, X(m), Y(0), '弦和弧重合', { c: 'bad', al: 'c', dy: -22 }); H.t(g, X(0), Y(0), '0', { al: 'c', dy: 17, c: 'ink2' }); H.t(g, X(-1.4), Y(0), 'x_1', { al: 'c', dy: 18 }); H.t(g, X(-.2), Y(0), 'x_2', { al: 'c', dy: 18, dx: -5 }); }
      }
    }
  };

  /* 切线不等式 */
  F['prop-convex-tangent'] = {
    view: V, base: { x: 1.6, gap: 1, k: 0, r: 0 }, grab: { p: 'x', at: v => [v.x, ct(v.x)], range: [.35, 3.7], wide: true },
    scenes: {
      roll: { from: { x: 3.4 }, p: { x: 2 }, ms: 1900, drag: true, say: '拖切点，曲线从来不钻到切线下面' },
      s0: { p: { x: 1.3, r: 1 }, ms: 900, say: '曲线比切线高出的，正是泰勒的余项' },
      s1: { p: { x: 1.3, r: 1, gap: 2 }, say: '$f\'\'(\\xi)>0$，平方也为正，两边都高' },
      cube: { p: { k: 1, gap: 0 }, say: '在 1 处弯得挺好，走到 −3 早掉到下面去了' }
    },
    at: { stmt: 'roll', 'step-0': 's0', 'step-1': 's1' },
    conds: [{ scene: 'cube', breaks: 'step-1', why: '$\\xi$ 夹在 $-3$ 和 $1$ 中间，$f\'\'(\\xi)=6\\xi$ 可以是负的，余项的符号就保不住了。' }],
    draw(g, v, H) {
      if (v.k > .5) { const X = x => 3.05 + .82 * x, Y = y => 2.35 + y * .098; H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3 }); H.par(g, t => [X(t), Y(t * t * t)], { from: -3.12, to: 1.75, w: 3.4 }); H.par(g, t => [X(t), Y(3 * t - 2)], { from: -3.6, to: 1.75, c: 'main', w: 3 }); H.seg(g, X(-3), Y(-11), X(-3), Y(-27), { c: 'bad', w: 5 }); H.dot(g, X(-3), Y(-27), { c: 'bad', r: 6.5 }); H.dot(g, X(-3), Y(-11), { c: 'main', r: 5.5 }); H.dot(g, X(1), Y(1), { c: 'main', r: 6.5 }); H.t(g, X(1), Y(0), '1', { al: 'c', dy: 17 }); H.t(g, X(-3), Y(0), '−3', { al: 'c', dy: -14 }); H.t(g, X(-3), Y(-11), '切线 −11', { c: 'main', al: 'c', dx: 16, dy: -17 }); H.t(g, X(-3), Y(-27), '曲线 −27', { c: 'bad', dx: 14, dy: -2 }); H.t(g, X(-.1), Y(9), 'f = x^3', { al: 'c', dy: 0 }); return; }
      const x = v.x, y = ct(x), k = ctD(x), T = z => y + k * (z - x); H.axis(g, { marks: [[x, 'x_0', 'main']] }); H.area(g, ct, .15, 4.2, { h: T, c: 'third', fill: .2 }); H.fn(g, T, { c: 'main', w: 3.2 }); H.fn(g, ct, { from: .15, to: 4.2, w: 3.4 }); H.seg(g, x, y, x, 0, { c: 'main', dash: true });
      if (v.r > .01) (v.gap > 1.5 ? [.35, 3.4] : [3.4]).forEach(z => { H.seg(g, z, T(z), z, ct(z), { c: 'third', w: 5, a: v.r }); H.dot(g, z, ct(z), { r: 5.5, a: v.r }); }); if (v.r > .01) H.t(g, 2.0, 2.0, '高出 f″(ξ)(x−x_0)^2/2', { c: 'third', al: 'c', size: 16, a: v.r });
      H.dot(g, x, y, { c: 'main', r: H.pin ? 6.5 : 8.5 });
    }
  };

  /* 拐点：弯的方向换手的那一点 */
  const IP = 2.15, ip = x => 1.5 + .17 * (x - IP) ** 3 - .62 * (x - IP), ipD = D(ip), ipDD = x => 1.02 * (x - IP), iq = x => 3 - ip(x), iqD = D(iq), iqDD = x => -ipDD(x);
  F['def-inflection'] = {
    view: V, shapes: { s: { xy: t => [.15 + 4.05 * t, ip(.15 + 4.05 * t)] } }, base: { tx: IP },
    scenes: { cross: { shape: 's', from: { tx: .5 }, p: { tx: IP }, ms: 2400, drag: true, free: true, say: '拖切点：切线先往下转，过了拐点往上转', read: v => (Math.abs(v.tx - IP) < .07 ? '换手的地方：切线从曲线中间穿过去' : v.tx < IP ? '凸的一段：斜率越来越小，曲线在切线下面' : '凹的一段：斜率越来越大，曲线在切线上面') } },
    at: { stmt: 'cross' },
    draw(g, v, H) { const x = Math.abs(v.tx - IP) < .05 ? IP : v.tx, y = ip(x), hit = x === IP; H.axis(g, { marks: [[IP, 'x_0', 'main']] }); H.seg(g, IP, ip(IP), IP, 0, { c: 'main', dash: true }); H.fn(g, ip, { from: .15, to: IP, c: 'sec', w: 4 }); H.fn(g, ip, { from: IP, to: 4.2, c: 'third', w: 4 }); H.line(g, x, y, ipD(x), { c: hit ? 'main' : 'ink', len: 82, w: hit ? 4 : 3 }); if (!hit) H.dot(g, IP, ip(IP), { c: 'main', r: 6.5 }); H.dot(g, x, y, { c: hit ? 'main' : 'ink', r: 8 }); H.t(g, .62, ip(.62), '凸', { c: 'sec', al: 'c', dy: 24, dx: 8, size: 19 }); H.t(g, 3.7, ip(3.7), '凹', { c: 'third', al: 'c', dy: -24, dx: -8, size: 19 }); H.t(g, IP, ip(IP), '拐点', { c: 'main', dx: 12, dy: -20, size: 18 }); }
  };

  /* 拐点的必要条件：f 的拐点，就是 f′ 的峰或谷 */
  F['thm-s34-inflection-nec'] = {
    view: { x: [-.1, 4.5], y: [-1.9, 3.05] }, tall: 256, base: { x: 1, k: 0, top: 1, tan: 1, fl: 0 }, grab: { p: 'x', at: v => [v.x, iq(v.x) * .85 + .25], range: [.4, 3.95], wide: true },
    scenes: {
      two: { from: { x: .6 }, p: { x: IP }, ms: 2400, drag: true, say: '走到拐点，下面的 $f\'$ 正好到顶', read: v => '$f\'=' + num(iqD(v.x)) + '$，$f\'\'=' + num(iqDD(v.x)) + '$' },
      s1: { p: { x: IP, fl: 1 }, say: '$f\'$ 左边一直在增，右边一直在减' }, s2: { p: { x: IP, fl: 1, top: .4 }, say: '$f\'$ 的极大值点，它自己的导数就得是 0' },
      noD: { p: { k: 1, x: IP }, say: '$x|x|$ 是拐点没错，$f\'$ 的谷底却是个尖' }
    },
    at: { stmt: 'two', 'step-1': 's1', 'step-2': 's2' },
    conds: [{ scene: 'noD', breaks: 'step-2', why: '对 $f\'$ 用费马引理，要 $f\'$ 在 $0$ 处可导。$f\'=2|x|$ 在那里是尖角，用不上。' }],
    draw(g, v, H) {
      const kd = v.k > .5, B = kd ? -1 : -.95, f = kd ? x => 1.6 + .42 * (x - IP) * Math.abs(x - IP) : x => iq(x) * .85 + .25, d = kd ? x => .5 * Math.abs(x - IP) : x => iqD(x) * .62, L = kd ? 'sec' : 'third', R = kd ? 'third' : 'sec', x = v.x, hit = Math.abs(x - IP) < .05, c = kd ? 'bad' : 'main'; H.seg(g, .1, B, 4.4, B, { w: 1.3 }); H.fn(g, f, { from: .3, to: IP, c: L, w: 3.6, a: v.top }); H.fn(g, f, { from: IP, to: 4.1, c: R, w: 3.6, a: v.top }); H.fn(g, z => B + d(z), { from: .3, to: 4.1, w: 3.4 }); H.seg(g, x, f(x), x, B, { c: hit ? c : 'ink2', dash: true }); H.t(g, .1, f(.3), 'f', { al: 'c', dy: kd ? -14 : 14, a: v.top }); H.t(g, .1, B + d(.3), 'f′', { al: 'c' });
      if (!kd) { H.line(g, x, f(x), D(f)(x), { c: hit ? 'main' : 'ink', len: 48, w: 3.4, a: v.top }); H.line(g, x, B + d(x), D(d)(x), { c: hit ? 'main' : 'ink', len: 44, w: hit ? 4.5 : 3 }); } H.dot(g, x, f(x), { c: hit ? c : 'ink', r: H.pin ? 6 : 8, a: v.top }); H.dot(g, x, B + d(x), { c: hit ? c : 'ink', r: 6.5 }); if (hit) { H.t(g, x, f(x), '拐点', { c, dx: 13, dy: 17, a: v.top }); H.t(g, x, B + d(x), kd ? '尖角，f″ 不存在' : 'f″(x_0) = 0', { c, al: 'c', dy: kd ? 21 : -19 }); }
      if (v.fl > .01) { H.arrow(g, .95, B + d(.95) + .25, 1.5, B + d(1.5) + .25, { c: L, w: 3, a: v.fl }); H.arrow(g, 2.85, B + d(2.85) + .25, 3.4, B + d(3.4) + .25, { c: R, w: 3, a: v.fl }); }
    }
  };

  /* 拐点的充分条件：f″ 变号就是换手 */
  F['thm-s34-inflection-suff'] = {
    view: V, base: { k: 0, w: 1 },
    scenes: {
      ok: { from: { w: 0 }, p: { w: 1 }, ms: 900, say: '左边 $f\'\'>0$ 右边 $f\'\'<0$，中间就换了手' }, s1: { p: { k: 4 }, say: '两边 $f\'\'$ 同号，弯的方向没变，不是拐点' }, s2: { p: { k: 5 }, say: '$f\'\'$ 以不为 0 的斜率穿过 0，两边必然异号' },
      gap: { p: { k: 1 }, say: '弯的方向是换了，曲线却在 0 处断开' }, four: { p: { k: 2 }, say: '$x^4$：$f\'\'$ 碰到 0 就弹回去，两边都是凹' }, shift: { p: { k: 3 }, say: '0 附近两边都凹，换手的地方在 $-\\frac13$' }
    },
    at: { stmt: 'ok', 'step-0': 'ok', 'step-1': 's1', 'step-2': 's2' },
    conds: [{ scene: 'gap', breaks: 'step-0', why: '判定凹凸要在 $[x_0-\\delta\',x_0]$ 上连续。$f$ 在 $0$ 处从 $0$ 跳到 $1$，左边那段的端点接不上。' }, { scene: 'four', breaks: 'step-2', why: '保号靠 $f\'\'\'(x_0)\\ne0$。这里 $f\'\'\'(0)=0$，推不出 $f\'\'$ 在两侧异号。实际上 $12x^2$ 两侧都为正。' }, { scene: 'shift', breaks: 'step-2', why: '把 $f\'\'(x)-f\'\'(x_0)$ 写成 $f\'\'(x)$，靠的是 $f\'\'(x_0)=0$。这里 $f\'\'(0)=2$，少减了 $2$。' }],
    draw(g, v, H) {
      const kd = Math.round(v.k), Q = [{ f: x => .35 * x - .55 * x * x * x, d: x => -x, X: 1.35, Y: [1.55, 1], t: '拐点', c: 'main' }, { X: 1.45, Y: [.95, 1.05], t: '断开了', c: 'bad' }, { f: x => x ** 4, d: () => 1, X: 1.5, Y: [.7, 1.15], t: '不是拐点', c: 'bad' }, { f: x => x * x * x + x * x, d: x => x + 1 / 3, X: 1.75, Y: [.95, 1.35], t: '不是拐点', c: 'bad' }, { f: x => .5 * x * x + .12 * x ** 4, d: () => 1, X: 1.45, Y: [.8, 1.1], t: '不是拐点', c: 'main' }, { f: x => 1.05 * x + .12 * x * x * x, d: x => x, X: 1.4, Y: [1.45, .95], t: '', c: 'main' }][kd], X = x => 2.2 + Q.X * x, Y = y => Q.Y[0] + Q.Y[1] * y, zone = (a, b, up) => { H.rect(g, X(a), -.62, X(b), -.3, { c: up ? 'third' : 'sec', fill: .35, w: 1.2, a: v.w }); H.t(g, X((a + b) / 2), -.46, up ? 'f″ > 0' : 'f″ < 0', { c: up ? 'third' : 'sec', al: 'c', size: 15, a: v.w }); };
      const L = -1.45, R = 1.45; if (kd !== 4) H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.2, a: .7 });
      if (kd === 1) { H.par(g, t => [X(t), Y(t * t)], { from: -1.3, to: 0, c: 'third', w: 4 }); H.par(g, t => [X(t), Y(1 - t * t)], { from: 0, to: 1.42, c: 'sec', w: 4 }); H.seg(g, X(0), Y(.06), X(0), Y(.94), { c: 'bad', dash: true }); H.dot(g, X(0), Y(0), { hollow: true, r: 6 }); H.dot(g, X(0), Y(1), { c: 'bad', r: 6.5 }); H.t(g, X(0), Y(.5), '断开了', { c: 'bad', dx: 12 }); zone(L, 0, 1); zone(0, R, 0); return; }
      if (kd === 5) { H.par(g, t => [X(t), Y(Q.f(t))], { from: -1.35, to: 0, c: 'sec', w: 4 }); H.par(g, t => [X(t), Y(Q.f(t))], { from: 0, to: 1.35, c: 'third', w: 4 }); H.line(g, X(0), Y(0), 1.05 * .95 / 1.4, { len: 56, w: 4 }); H.dot(g, X(0), Y(0), { c: 'main', r: 7 }); H.t(g, X(0), Y(0), '斜率 f‴(x_0) ≠ 0', { c: 'main', dx: 14, dy: 18 }); H.t(g, X(1.2), Y(Q.f(1.2)), 'f″', { al: 'r', dx: -14, dy: -6 }); H.t(g, X(-1), Y(Q.f(-1)), '负', { c: 'sec', al: 'c', dy: -20 }); H.t(g, X(1), Y(Q.f(1)), '正', { c: 'third', al: 'l', dx: 12, dy: 14 }); return; }
      const e = kd === 3 ? -1 / 3 : 0, lo = kd === 3 ? -1.25 : kd === 0 ? -1.45 : -1.18, hi = kd === 3 ? .85 : kd === 0 ? 1.45 : 1.18; signed(g, H, x => Y(Q.f((x - 2.2) / Q.X)), x => Q.d((x - 2.2) / Q.X), X(lo), X(hi), { p: 'third', n: 'sec' });
      if (kd === 3) { zone(-1.25, -1 / 3, 0); zone(-1 / 3, 1.2, 1); H.dot(g, X(-1 / 3), Y(Q.f(-1 / 3)), { c: 'main', r: 6.5 }); H.t(g, X(-1 / 3), Y(Q.f(-1 / 3)), '拐点在 −1/3', { c: 'main', al: 'c', dy: -22 }); H.t(g, X(-1.2), 2.7, 'f = x^3 + x^2', {}); } else if (kd === 0) { zone(L, 0, 1); zone(0, R, 0); } else { zone(L, 0, 1); zone(0, R, 1); }
      H.dot(g, X(0), Y(0), { c: Q.c, r: 7 }); H.t(g, X(0), Y(0), Q.t, { c: Q.c, al: kd === 0 ? 'r' : 'c', dx: kd === 0 ? -12 : kd === 3 ? 30 : 0, dy: kd === 0 ? -18 : kd === 3 ? 19 : -21, size: 17 }); if (kd === 2) H.t(g, X(0), 2.4, 'f = x^4', { al: 'c' });
    }
  };

  /* 琴生：在碗上挂 n 个重物，重心一定悬在碗面上方 */
  const JX = [[.55, .22], [3.85, .18], [2.75, .2], [1.2, .15], [3.35, .13], [2.0, .12]];
  F['thm-jensen'] = {
    view: V, base: { n: 4, two: 0, eq: 0 },
    scenes: {
      bowl: { from: { n: 2 }, p: { n: 4 }, ms: 900, knob: { p: 'n', min: 2, max: 6, step: 1, label: x => x + ' 个点' }, say: '几个点的重心，总悬在弧的上方' },
      s1: { p: { n: 2 }, say: '两个点：重心在弦上，弦在弧上方' }, s2: { p: { n: 4, two: 1 }, say: '前几个先合成一个 $y$，再和最后一个配' }, s3: { from: { eq: 0 }, p: { n: 4, eq: 1 }, ms: 1700, say: '全部挤到一点，缝才会合上' }
    },
    at: { stmt: 'bowl', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    draw(g, v, H) {
      const n = Math.round(v.n), P = JX.slice(0, n).map(p => [p[0] + (2.2 - p[0]) * v.eq * .97, p[1]]), W = P.reduce((s, p) => s + p[1], 0), mx = P.reduce((s, p) => s + p[0] * p[1], 0) / W, my = P.reduce((s, p) => s + ct(p[0]) * p[1], 0) / W, s = P.slice().sort((a, b) => a[0] - b[0]);
      H.axis(g, { marks: [] }); if (n > 2) H.par(g, t => { const q = s[Math.min(n - 1, Math.round(t * (n - 1)))]; return [q[0], ct(q[0])]; }, { n: n - 1, fill: .16, c: 'sec' }); for (let i = 0; i < (n > 2 ? n : 1); i++) { const a = s[i], b = s[(i + 1) % n]; H.seg(g, a[0], ct(a[0]), b[0], ct(b[0]), { c: 'sec', w: 2 }); } H.fn(g, ct, { from: .15, to: 4.2, w: 3.4 });
      if (v.two > .01) { const Q = P.slice(0, n - 1), w = W - P[n - 1][1], yx = Q.reduce((r, p) => r + p[0] * p[1], 0) / w, yy = Q.reduce((r, p) => r + ct(p[0]) * p[1], 0) / w, l = P[n - 1]; H.seg(g, yx, yy, l[0], ct(l[0]), { c: 'third', w: 3, a: v.two }); H.dot(g, yx, yy, { c: 'third', r: 6, a: v.two }); H.t(g, yx, yy, '前三个合成 y', { c: 'third', al: 'c', dx: 20, dy: -19, size: 15, a: v.two }); }
      H.seg(g, mx, ct(mx), mx, my, { c: 'main', w: 5 }); H.seg(g, mx, ct(mx), mx, 0, { dash: true }); P.forEach((p, i) => { H.dot(g, p[0], ct(p[0]), { r: 4 + p[1] * 14, c: 'sec' }); if (v.eq < .3) H.t(g, p[0], ct(p[0]), 'x_' + (i + 1), { al: p[0] > 1.6 ? 'l' : 'c', dx: p[0] > 1.6 ? 12 : -3, dy: p[0] > 1.6 ? 12 : 21, size: 15, c: 'ink2' }); }); H.dot(g, mx, ct(mx), { r: 6 }); H.dot(g, mx, my, { c: 'main', r: 7 }); if (v.two < .5) H.t(g, mx, my, '重心', { c: 'main', al: 'c', dy: -20 });
    }
  };

  /* 唯一极值点 */
  F['prop-s34-unique-extremum'] = {
    view: V, base: { x: 3.3, k: 0, turn: 0 }, grab: { p: 'x', at: v => [v.x, ct(v.x)], range: [.2, 4.15], wide: true },
    scenes: {
      low: { from: { x: .4 }, p: { x: 3.2 }, ms: 1700, drag: true, say: '拖到哪儿都比谷底高' },
      s1: { from: { turn: 0 }, p: { turn: 1 }, ms: 900, say: '假设右边还有个不更高的点，那中间必有个峰' },
      two: { p: { k: 1 }, say: '翻过 −1 那个峰，左边低得没底' }, jump: { p: { k: 2 }, say: '曲线一跳就掉到下面，根本不用先翻山' }, cube: { p: { k: 3 }, say: '驻点只有 0，却不是极值点，往上往下都没界' }
    },
    at: { stmt: 'low', 'step-1': 's1' },
    conds: [{ scene: 'two', breaks: 'step-2', why: '这一步在中间找到另一个极大值点，说它和“唯一”矛盾。这里 $-1$ 本来就是，矛盾没了。' }, { scene: 'jump', breaks: 'step-1', why: '在 $[0,2]$ 上用最值定理要连续。$f$ 在 $1$ 处从 $1$ 跳到 $-1$，中间的峰取不到。' }, { scene: 'cube', breaks: 'step-0', why: '取 $x_1=-1$，按左右对调的写法，要 $0$ 左边附近 $f(x)\\ge f(0)$。$x^3$ 在那里是负的，$\\delta$ 找不到。' }],
    draw(g, v, H) {
      const kd = Math.round(v.k);
      if (!kd) { const x0 = root(ctD, .8, 2), y0 = ct(x0), f = v.turn > .01 ? herm([[.15, ct(.15), ctD(.15)], [x0, y0, 0], [2.5, y0 + 1.5 * v.turn, 0], [3.7, y0 - .05, -1.2]]) : ct, x = v.turn > .5 ? 3.7 : v.x; H.axis(g, { marks: [[x0, 'x_0', 'main']] }); H.fn(g, f, { from: .15, to: v.turn > .01 ? 3.95 : 4.2, w: 3.4 }); H.seg(g, g.x0, y0, g.x1, y0, { c: 'main', dash: true }); H.seg(g, x0, y0, x0, 0, { c: 'main', dash: true }); if (v.turn < .5) { H.seg(g, x, y0, x, ct(x), { c: 'third', w: 4.5 }); H.dot(g, x, ct(x), { r: 8.5 }); if (ct(x) - y0 > .45) H.t(g, x, (y0 + ct(x)) / 2, '高出这么多', { c: 'third', al: x > 3.3 ? 'r' : 'l', dx: x > 3.3 ? -10 : 10, dy: x > 3.3 ? 16 : 0, size: 16 }); } else { H.dot(g, 2.5, f(2.5), { c: 'third', r: 7, a: v.turn }); H.t(g, 2.5, f(2.5), '又一个极值点，矛盾', { c: 'third', al: 'c', dy: -20, a: v.turn }); H.dot(g, 3.7, f(3.7), { r: 6 }); H.t(g, 3.7, 0, 'x_1', { al: 'c', dy: 17 }); } H.dot(g, x0, y0, { c: 'main', r: 7 }); return; }
      const Q = [null, { X: x => 3 + .84 * x, Y: y => 2.35 + .155 * y, s: [[x => x ** 3 - 3 * x, -3.02, 1.7]], p: [[1, -2]] }, { X: x => 1.7 + 1.1 * x, Y: y => 1.2 + .78 * y, s: [[x => x * x, -1.35, 1], [x => -x, 1, 2.25]], p: [[0, 0]] }, { X: x => 2.2 + 1.7 * x, Y: y => 1.35 + 1.1 * y, s: [[x => x ** 3, -1.2, 1.2]], p: [[0, 0]] }][kd], X = Q.X, Y = Q.Y; H.seg(g, g.x0, Y(0), g.x1, Y(0), { w: 1.3 }); Q.s.forEach(s => H.par(g, t => [X(t), Y(s[0](t))], { from: s[1], to: s[2], w: 3.4 })); Q.p.forEach(p => { H.dot(g, X(p[0]), Y(p[1]), { c: kd === 3 ? 'bad' : 'main', r: 7 }); });
      if (kd === 1) { H.dot(g, X(-1), Y(2), { c: 'bad', r: 6.5 }); H.t(g, X(-1), Y(2), '还有个峰', { c: 'bad', al: 'c', dy: -19 }); H.t(g, X(1), Y(-2), 'f(1) = −2', { c: 'main', al: 'c', dy: 20 }); H.dot(g, X(-3), Y(-18), { c: 'bad', r: 6.5 }); H.t(g, X(-3), Y(-18), 'f(−3) = −18', { c: 'bad', dx: 13, dy: -4 }); }
      if (kd === 2) { H.dot(g, X(1), Y(1), { hollow: true }); H.dot(g, X(1), Y(-1), {}); H.seg(g, X(1), Y(.88), X(1), Y(-.88), { c: 'bad', dash: true }); H.t(g, X(0), Y(0), '极小值点', { c: 'main', al: 'c', dy: 19 }); H.dot(g, X(2), Y(-2), { c: 'bad', r: 6.5 }); H.t(g, X(2), Y(-2), 'f(2) = −2', { c: 'bad', al: 'r', dx: -13, dy: 2 }); H.t(g, X(1), Y(0), '1', { dx: 9, dy: -13, c: 'ink2' }); }
      if (kd === 3) { H.line(g, X(0), Y(0), 0, { c: 'bad', w: 4.5, len: 42 }); H.t(g, X(0), Y(0), '驻点，不是极值点', { c: 'bad', al: 'c', dy: 22, dx: 30 }); }
    }
  };

  /* 用单调性证不等式：差从 0 起步，一路变大 */
  F['meth-ineq-proof'] = {
    view: { x: [-.15, 4.45], y: [-.5, 3.4] }, base: { x: 2.4, F: 0 }, grab: { p: 'x', at: v => [v.x, v.x * .78], range: [.25, 4], wide: true },
    scenes: { open: { from: { x: .3 }, p: { x: 2.6 }, ms: 1900, drag: true, say: '起点没有差距，之后越拉越开', read: v => '$x=' + num(v.x, 1) + '$ 时，$x-\\ln(1+x)=' + num(v.x - Math.log(1 + v.x)) + '>0$' }, s0: { p: { x: 2.8, F: 1 }, ms: 900, say: '差 $F$ 从 0 出发，$F\'>0$，再也回不到 0' } },
    at: { stmt: 'open', 'step-0': 's0' },
    draw(g, v, H) { const s = .78, f = x => x * s, h = x => Math.log(1 + x) * s, x = v.x; H.axis(g, { marks: [] }); H.fn(g, f, { from: 0, to: 4.2, w: 3.2, a: 1 - v.F * .55 }); H.fn(g, h, { from: 0, to: 4.3, c: 'sec', w: 3.2, a: 1 - v.F * .4 }); if (v.F > .01) H.fn(g, z => f(z) - h(z), { from: 0, to: 4.3, c: 'main', w: 3.8, a: v.F }); H.seg(g, x, h(x), x, f(x), { c: 'main', w: 5.5 }); if (v.F > .01) H.seg(g, x, 0, x, f(x) - h(x), { c: 'main', w: 5.5, a: v.F }); H.dot(g, x, f(x), { r: H.pin ? 5.5 : 8 }); H.dot(g, x, h(x), { c: 'sec', r: 5.5 }); H.dot(g, 0, 0, { r: 6 }); H.t(g, 3.7, f(3.7), 'x', { al: 'r', dx: -10, dy: -12, a: 1 - v.F * .5 }); H.t(g, 4.1, h(4.1), 'ln(1+x)', { c: 'sec', al: 'r', dy: v.F > .5 ? -17 : 19, dx: 10, up: true, a: 1 - v.F }); if (v.F > .5) H.t(g, 4.2, f(4.2) - h(4.2), 'F', { c: 'main', al: 'r', dy: 21 }); if (f(x) - h(x) > .3) H.t(g, x, (f(x) + h(x)) / 2, 'F(x)', { c: 'main', al: 'l', dx: 11, dy: 2, a: 1 - v.F }); }
  };

  /* 一点处导数为正：附近左低右高，可未必单调 */
  F['prop-s34-point-sign'] = {
    view: { x: [-2.2, 2.2], y: [-1.6, 1.6] }, base: { z: 0 },
    scenes: {
      sect: { p: { z: 0 }, say: '左边全低右边全高，可它一路都在抖', knob: { p: 'z', min: 0, max: 2, step: .1, label: x => '放大 ' + Math.pow(4, x).toFixed(1) + ' 倍' }, read: v => '再放大，整体还是往上，细看还是在抖' },
      s0: { p: { z: 0 }, say: '差商为正，曲线只能待在绿的两块里' }, s2: { from: { z: 0 }, p: { z: 1.4 }, ms: 1800, say: '离 0 再近，也有一小段在往下走' }
    },
    at: { stmt: 'sect', 'step-0': 's0', 'step-2': 's2' },
    draw(g, v, H) { const K = 5.2 * Math.pow(4, v.z), f = x => { const u = x / K; return K * (u ? u + 2 * u * u * S(1 / u) : 0) * .72; }; H.rect(g, 0, 0, 2.2, 1.6, { c: 'third', fill: .14, line: false }); H.rect(g, -2.2, -1.6, 0, 0, { c: 'third', fill: .14, line: false }); H.seg(g, -2.2, 0, 2.2, 0, { w: 1.3 }); H.seg(g, 0, -1.6, 0, 1.6, { w: 1.3 }); H.fn(g, x => x * .72, { c: 'main', w: 2, dash: true }); const n = 1600, d = D(f); let s = -2.2, up = null; [-1, 1].forEach(z => H.par(g, t => [z * 2.2 * t * t, f(z * 2.2 * t * t)], { from: .02, to: 1, n, w: 3 })); for (let i = 1; i < 700; i++) { const x = .02 + 2.18 * i / 700; if (d(x) < 0 && d(x - 2.18 / 700) < 0) { H.seg(g, x - 2.18 / 700, f(x - 2.18 / 700), x, f(x), { c: 'sec', w: 4.6 }); H.seg(g, -x + 2.18 / 700, f(-x + 2.18 / 700), -x, f(-x), { c: d(-x) < 0 ? 'sec' : 'ink', w: d(-x) < 0 ? 4.6 : 3 }); } } H.dot(g, 0, 0, { c: 'main', r: 6.5 }); H.t(g, 0, 0, '斜率 1', { c: 'main', al: 'r', dx: -12, dy: -18 }); H.t(g, 2.1, -1.2, '蓝的是下坡', { c: 'sec', al: 'r', size: 16 }); }
  };

  /* 三弦：左弦最缓，整弦居中，右弦最陡 */
  F['lem-s34-three-chord'] = {
    view: V, base: { x: 2 }, grab: { p: 'x', at: v => [v.x, ct(v.x)], range: [.85, 3.5], wide: true },
    scenes: { chords: { from: { x: 3.3 }, p: { x: 2.1 }, ms: 1500, drag: true, say: '拖中间的点，三条弦的陡缓次序不变', read: v => { const a = ct(.55), b = ct(3.8), y = ct(v.x); return '斜率从左到右：' + num((y - a) / (v.x - .55)) + '，' + num((b - a) / 3.25) + '，' + num((b - y) / (3.8 - v.x)); } } },
    at: { stmt: 'chords' },
    draw(g, v, H) { const a = .55, b = 3.8, x = v.x, A = ct(a), B = ct(b), y = ct(x); H.axis(g, { marks: [[a, 'x_1'], [x, 'x'], [b, 'x_2']] }); [[a, A], [x, y], [b, B]].forEach(p => H.seg(g, p[0], p[1], p[0], 0, { dash: true })); H.fn(g, ct, { from: .15, to: 4.2, w: 2.6, a: .7 }); H.seg(g, a, A, b, B, { c: 'main', w: 3.4 }); H.seg(g, a, A, x, y, { c: 'sec', w: 3.4 }); H.seg(g, x, y, b, B, { c: 'third', w: 3.4 }); H.dot(g, a, A, { r: 6 }); H.dot(g, b, B, { r: 6 }); H.dot(g, x, y, { r: 8.5 }); H.t(g, (a + b) / 2 - .3, (A + B) / 2 - .15, '居中', { c: 'main', al: 'c', dy: -18, size: 16 }); H.t(g, (a + x) / 2, (A + y) / 2, '最缓', { c: 'sec', al: 'c', dy: 18, size: 16 }); H.t(g, (x + b) / 2, (y + B) / 2, '最陡', { c: 'third', dx: 14, dy: 12, size: 16 }); }
  };

  /* 加权形式：弦上任意一点都压在弧上方 */
  F['prop-s34-weighted'] = {
    view: V, base: { l: .3 }, grab: { p: 'l', at: v => { const m = .6 * v.l + 3.8 * (1 - v.l); return [m, v.l * ct(.6) + (1 - v.l) * ct(3.8)]; }, range: [.03, .97], wide: true, set: x => (3.8 - x) / 3.2 },
    scenes: { slide: { from: { l: .9 }, p: { l: .35 }, ms: 1500, drag: true, say: '沿着弦滑，不只中点，处处都在弧上方', read: v => '$\\lambda=' + num(v.l) + '$，黄的那截还是正的' } }, at: { stmt: 'slide' },
    draw(g, v, H) { H.axis(g, { marks: [[.6, 'x_1'], [3.8, 'x_2']] }); H.fn(g, ct, { from: .15, to: 4.2, w: 3.4 }); [.6, 3.8].forEach(x => H.seg(g, x, ct(x), x, 0, { dash: true })); const r = mid(g, v, H, ct, .6, 3.8, v.l); H.dot(g, .6, r.ya, { r: 6 }); H.dot(g, 3.8, r.yb, { r: 6 }); H.dot(g, r.m, r.yc, { c: 'main', r: 8.5 }); if (r.m > 1.3 && r.m < 3.1) H.t(g, r.m, 0, 'λx_1+(1−λ)x_2', { al: 'c', dy: 17, size: 15, c: 'ink2' }); H.t(g, r.m, r.yc, '弦', { c: 'main', al: 'c', dy: -21 }); }
  };

  // 换“第几张图”的参数不做补间，免得中途闪过别的图
  const snap = (id, p) => { const f = F[id]; for (const k in f.scenes) { const s = f.scenes[k]; if (!s.seq) s.from = Object.assign({ [p]: s.p && p in s.p ? s.p[p] : f.base[p] }, s.from); } };
  snap('thm-monotone-test', 'k'); snap('thm-extremum-1st', 'k'); snap('thm-extremum-2nd', 'k'); snap('thm-convex-test', 'k'); snap('thm-s34-inflection-suff', 'k'); snap('prop-s34-unique-extremum', 'k'); snap('thm-s34-inflection-nec', 'k'); snap('prop-convex-tangent', 'k');
})();

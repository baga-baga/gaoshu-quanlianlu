/* 主图：6.1 元素法与几何应用。写法见 v3/FIGS.md */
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
  // 竖着立起来的圆（侧面看成椭圆）：半径 r，k 是横向压扁的宽度（像素）
  const disk = (K, g, x, y, r, q) => { q = q || {}; const rx = (q.k == null ? .2 : q.k) * r / g.py * g.px, f = t => [x + rx * C(2 * PI * t), y + r * S(2 * PI * t)]; if (q.fill) K.par(g, f, { fill: q.fill, c: q.c, a: q.a, n: 60 }); if (q.w !== 0) { if (q.back) { K.par(g, f, { from: .25, to: .75, c: q.c, a: (q.a == null ? 1 : q.a) * .45, w: q.w || 2, n: 40, dash: true }); K.par(g, f, { from: -.25, to: .25, c: q.c, a: q.a, w: q.w || 2, n: 40 }); } else K.par(g, f, { c: q.c, a: q.a, w: q.w || 2, n: 60 }); } };
  // 平躺的圆：半径 r（横向单位），高低压成 k 倍
  const flat = (K, g, x, y, r, q) => { q = q || {}; const ry = (q.k == null ? .22 : q.k) * r / g.px * g.py, f = t => [x + r * C(2 * PI * t), y + ry * S(2 * PI * t)]; if (q.fill) K.par(g, f, { fill: q.fill, c: q.c, a: q.a, n: 60 }); if (q.w !== 0) { if (q.back) { K.par(g, f, { from: 0, to: .5, c: q.c, a: (q.a == null ? 1 : q.a) * .45, w: q.w || 2, n: 40, dash: true }); K.par(g, f, { from: .5, to: 1, c: q.c, a: q.a, w: q.w || 2, n: 40 }); } else K.par(g, f, { c: q.c, a: q.a, w: q.w || 2, n: 60 }); } };

  /* 元素法 */
  const fe = x => .75 + .42 * x - .02 * x * x, Ue = (a, b) => .75 * (b - a) + .21 * (b * b - a * a) - .02 / 3 * (b * b * b - a * a * a), XE = 1.5;
  F['meth-element'] = {
    view: { x: [-.42, 4.42], y: [-.46, 2.65] }, base: { d: .9, el: 1, U: 0, all: 0 },
    scenes: {
      drag: { from: { d: 1.9 }, p: { d: .9 }, ms: 1800, drag: true, say: '把条拖窄，绿的边角料比宽度缩得还快', read: v => `$\\Delta x=${n2(v.d)}$，边角料 ÷ $\\Delta x=${n2((Ue(XE, XE + v.d) - fe(XE) * v.d) / v.d)}$` },
      s0: { from: { d: 1.4 }, p: { d: .22, U: 1 }, ms: 2100, say: '条窄下去，绿的不算数了，变化率就是 $f(x)$' },
      s1: { p: { el: .001, all: 1, d: .3 }, say: '知道每一处攒得多快，起点是 0，总数就定了' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1' }, grab: { p: 'd', at: v => [XE + v.d, fe(XE + v.d)], range: [.05, 2.4], set: x => x - XE, wide: true },
    draw(g, v, H) {
      const x = XE, b = x + v.d, A = lay(H, 1 - v.all), B = lay(H, v.all); H.axis(g, { marks: [[0, 'a'], [4, 'b']] }); A.area(g, fe, 0, x, { c: 'sec', fill: .3 }); A.rect(g, x, 0, b, fe(x), { fill: .6, w: 2 }); A.area(g, fe, x, b, { h: () => fe(x), c: 'third', fill: .9 });
      B.area(g, fe, 0, 4, { c: 'main', fill: .26 }); if (B.on) even(0, 4, 16).slice(1).forEach(z => B.rect(g, z - .25, 0, z, fe(z - .25), { fill: .3, w: 1 }));
      H.fn(g, fe, { from: 0, to: 4, w: 3.2 }); A.seg(g, b, 0, b, fe(b), { c: 'ink', w: 2.2 }); A.dot(g, b, fe(b), { r: H.pin ? 5 : 7.5 }); A.t(g, x, 0, 'x', { al: 'c', dy: 17 }); if (v.d > .35) A.t(g, b, 0, 'x+Δx', { al: 'c', dy: 17, dx: 10 }); A.t(g, x * .5, .42, 'U(x)', { c: 'sec', al: 'c' }); A.t(g, (x + b) / 2, .55, v.d > .75 ? 'f(x)Δx' : '', { c: 'main', al: 'c' }); A.t(g, x, fe(x), 'f(x)', { al: 'r', dx: -8, dy: -14 }); B.t(g, 2, .6, 'U = 全部加起来', { c: 'main', al: 'c' });
    }
  };

  /* 直角坐标面积 */
  const fu = x => 1.75 + .5 * S(1.25 * x + .2) + .06 * x, gl = x => .75 - .42 * S(1.1 * x - .2) + .05 * x, gx = x => 1.2 + .85 * C(1.05 * x), hx = x => .75 + .22 * x, XC = root(x => gx(x) - hx(x), .5, 2.5), XC2 = root(x => gx(x) - hx(x), 3, 4.4);
  const extr = (f, a, b) => { let M = -1e9, m = 1e9; for (let i = 0; i <= 30; i++) { const y = f(mix(a, b, i / 30)); M = max(M, y); m = min(m, y); } return [m, M]; };
  F['form-area-cartesian'] = {
    view: { x: [-.42, 4.42], y: [-.46, 2.65] }, base: { x: 1.6, m: 1, d: .16, io: 0, y: 0, cr: 0, sw: 1 },
    scenes: {
      drag: { from: { x: .2 }, p: { x: 1.9 }, ms: 2300, drag: true, say: '竖条扫过去，长度永远是上减下', read: v => `这根条长 $f-g=${n2(fu(v.x) - gl(v.x))}$，扫过的面积 $${n2(quad(x => fu(x) - gl(x), 0, v.x))}$` },
      s0: { from: { d: .7 }, p: { x: 1.95, d: .6, io: 1, sw: 0 }, say: '外面套一个大的，里面塞一个小的，真的夹在中间' },
      s1: { p: { m: 0, y: 1 }, say: '横着切就是右减左，道理一字不改' },
      s2: { p: { m: 0, cr: 1 }, say: '谁在上面换了人，就在交点处分开算' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' }, grab: { p: 'x', at: v => [v.x, fu(v.x)], range: [.08, 3.92], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), Y = lay(H, v.y), Q = lay(H, v.cr), x = v.x, d = v.d;
      if (A.on) {
        A.axis(g, { marks: [[0, 'a'], [4, 'b']] }); A.area(g, fu, 0, 4, { h: gl, c: 'ink', fill: .1 }); A.area(g, fu, 0, x, { h: gl, c: 'sec', fill: .42, a: v.sw });
        if (v.io > .01) { const p = extr(fu, x, x + d), q = extr(gl, x, x + d); A.area(g, fu, x, x + d, { h: gl, c: 'sec', fill: .5, a: v.io }); A.rect(g, x, q[0], x + d, p[1], { c: 'third', fill: 0, w: 2.8, a: v.io }); A.rect(g, x, q[1], x + d, p[0], { c: 'main', fill: .5, w: 2.4, a: v.io }); A.t(g, x + d, p[1], '外面的', { c: 'third', dx: 8, dy: -4, a: v.io, size: 16 }); A.t(g, x + d, (p[0] + q[1]) / 2, '里面的', { c: 'main', dx: 8, a: v.io, size: 16 }); A.t(g, x, 0, 'α', { al: 'c', dy: 17, a: v.io }); A.t(g, x + d, 0, 'β', { al: 'c', dy: 17, a: v.io }); }
        else { A.rect(g, x - d / 2, gl(x), x + d / 2, fu(x), { fill: .85, w: 1 }); A.t(g, x, 0, 'x', { al: 'c', dy: 17 }); A.seg(g, x, 0, x, gl(x), { c: 'ink2', dash: true }); A.t(g, x + d / 2, (fu(x) + gl(x)) / 2, 'f(x)−g(x)', { c: 'main', dx: 8 }); }
        A.fn(g, fu, { from: 0, to: 4, w: 3.2 }); A.fn(g, gl, { from: 0, to: 4, w: 3.2 }); A.dot(g, x, fu(x), { r: 7.5, a: v.io > .5 || H.pin ? 0 : 1 }); A.t(g, .35, fu(.35), 'f', { dy: -19, size: 19 }); A.t(g, .35, gl(.35), 'g', { dy: 19, size: 19 });
      }
      if (Y.on) { const L = y => .75 + .35 * S(2.2 * y), R = y => 3.1 + .5 * C(1.7 * y - .6), a = .3, b = 2.3, y = 1.35; Y.seg(g, 0, g.y0, 0, g.y1, { w: 1.3 }); Y.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); Y.par(g, t => (t < .5 ? [L(mix(a, b, t * 2)), mix(a, b, t * 2)] : [R(mix(b, a, t * 2 - 1)), mix(b, a, t * 2 - 1)]), { fill: .42, c: 'sec' }); Y.par(g, t => [L(mix(a, b, t)), mix(a, b, t)], { w: 3.2 }); Y.par(g, t => [R(mix(a, b, t)), mix(a, b, t)], { w: 3.2 }); Y.rect(g, L(y), y - .07, R(y), y + .07, { fill: .85, w: 1 });[a, b].forEach((z, i) => { Y.seg(g, L(z), z, R(z), z, { c: 'ink2', w: 1.6 }); Y.t(g, 0, z, i ? 'd' : 'c', { al: 'r', dx: -7, c: 'ink2' }); }); Y.t(g, 0, y, 'y', { al: 'r', dx: -7 }); Y.seg(g, 0, y, L(y), y, { c: 'ink2', dash: true }); Y.t(g, 2, y, 'ψ(y)−φ(y)', { c: 'main', al: 'c', dy: -19 }); Y.t(g, L(1.9), 1.9, 'φ', { al: 'r', dx: -8 }); Y.t(g, R(1.9), 1.9, 'ψ', { dx: 9 }); }
      if (Q.on) { Q.axis(g, { marks: [[0, 'a'], [4, 'b']] }); Q.area(g, gx, 0, XC, { h: hx, c: 'main', fill: .5 }); Q.area(g, hx, XC, 4, { h: gx, c: 'sec', fill: .5 }); Q.seg(g, XC, 0, XC, hx(XC), { c: 'ink', dash: true }); Q.fn(g, gx, { from: 0, to: 4, w: 3.2 }); Q.fn(g, hx, { from: 0, to: 4, w: 3.2 }); Q.dot(g, XC, hx(XC), { r: 6 }); Q.t(g, .55, 1.4, 'f − g', { al: 'c', c: 'main' }); Q.t(g, 2.95, 1.0, 'g − f', { al: 'c', c: 'sec' }); Q.t(g, .5, gx(.5), 'f', { dy: -18, dx: 6, size: 19 }); Q.t(g, 3.4, hx(3.4), 'g', { dy: -18, size: 19 }); }
    }
  };

  /* 参数曲线面积：点逆时针绕一圈 */
  const EA = 1.55, EB = .82, ex = t => 2.05 - EA * C(t), ey = t => 1.42 - EB * S(t) - .18 * S(2 * t);
  F['form-area-param'] = {
    view: { x: [-.55, 4.6], y: [-.42, 2.65] }, base: { t: 2 * PI, sw: 1, fan: 0, one: 0 },
    scenes: {
      run: { from: { t: .1 }, p: { t: 6.28 }, ms: 3200, drag: true, say: '去程扫下面，回程扫上面，一减就剩中间', read: v => (v.t < PI ? '往右走，扫的是下面这块' : '往左走，扫的是上边界以下，符号相反') },
      s0: { p: { t: PI, one: 1 }, say: '只走一段：把 $x=\\varphi(t)$ 代进 $\\int y\\,dx$ 就行' },
      s1: { from: { t: PI }, p: { t: 6.28 }, ms: 2200, say: '回程 x 倒着走，$\\int y\\,dx$ 是负的，相减得环里' },
      s2: { from: { t: .1 }, p: { t: 6.28, sw: 0, fan: 1 }, ms: 2600, say: '换个扫法：从 O 拉一根线，跟着点转一圈' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' }, grab: { p: 't', at: v => [ex(v.t), ey(v.t)], range: [.05, 6.28], set: (x, y, v) => { let b = v.t, w = 1e9; for (let i = -40; i <= 40; i++) { const t = cl(v.t + i * .03, .05, 6.28), d = (ex(t) - x) * (ex(t) - x) + 2 * (ey(t) - y) * (ey(t) - y); if (d < w) { w = d; b = t; } } return b; } },
    draw(g, v, H) {
      const t = v.t, A = lay(H, v.sw), B = lay(H, v.fan); H.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); H.seg(g, 0, g.y0, 0, g.y1, { w: 1.3 }); const cl2 = (K, a, b, q) => K.par(g, s => (s < .02 ? [ex(a), 0] : s > .98 ? [ex(b), 0] : [ex(mix(a, b, (s - .02) / .96)), ey(mix(a, b, (s - .02) / .96))]), Object.assign({ n: 200 }, q));
      if (A.on) { if (t > PI) { cl2(A, PI, t, { c: 'main', fill: .5 }); A.par(g, s => (s < .02 ? [ex(2 * PI - t), 0] : s > .98 ? [ex(PI), 0] : [ex(mix(2 * PI - t, PI, (s - .02) / .96)), ey(mix(2 * PI - t, PI, (s - .02) / .96))]), { n: 200, c: 'bg', fill: .8 }); } cl2(A, 0, t > PI ? 2 * PI - t : t, { c: 'sec', fill: .45 }); if (t > PI) cl2(A, 2 * PI - t, PI, { c: 'sec', fill: .16 }); }
      if (B.on) { B.par(g, s => (s < .01 ? [0, 0] : [ex(t * s), ey(t * s)]), { n: 240, fill: t < PI ? .22 : .5, c: 'main' }); for (let i = 0; i < t; i += .2618) B.seg(g, 0, 0, ex(i), ey(i), { c: 'main', w: 1, a: .55 }); B.seg(g, 0, 0, ex(t), ey(t), { c: 'main', w: 2.6 }); B.t(g, 0, 0, 'O', { al: 'r', dx: -6, dy: 14 }); }
      H.par(g, s => [ex(2 * PI * s), ey(2 * PI * s)], { w: 3.2, a: v.one > .5 ? .3 : 1 }); if (v.one > .01) H.par(g, s => [ex(PI * s), ey(PI * s)], { w: 3.4, a: v.one }); H.arrow(g, ex(1.35), ey(1.35) + .13, ex(1.8), ey(1.8) + .13, { c: 'ink', w: 2.2 }); if (v.one < .5) H.arrow(g, ex(4.55), ey(4.55) + .16, ex(5), ey(5) + .16, { c: 'ink', w: 2.2 }); H.dot(g, ex(t), ey(t), { r: H.pin ? 5.5 : 7.5 });
      [[0, 'a'], [PI, 'b']].forEach(p => H.t(g, ex(p[0]), 0, p[1], { al: 'c', dy: 17, c: 'ink2', a: v.sw })); H.t(g, ex(4.2), ey(4.2), v.one > .5 ? '' : 'y = f(x)', { dx: 10, dy: -14, a: v.sw, size: 16 }); H.t(g, ex(PI / 2), .35, '下面这块', { c: 'sec', al: 'c', a: v.sw, size: 16 });
    }
  };

  /* 极坐标面积 */
  const rp = th => 1.62 + .62 * C(1.15 * th - .7) + .1 * S(3 * th), rq = th => .72 + .14 * C(2 * th), AL = .22, BE = 2.55, pol = (r, t) => [r * C(t), r * S(t)];
  const sect = (K, g, r, a, b, q) => K.par(g, s => (s < .01 ? [0, 0] : pol(r(mix(a, b, (s - .01) / .99)), mix(a, b, (s - .01) / .99))), Object.assign({ n: 160 }, q)), ring = (K, g, r1, r2, a, b, q) => K.par(g, s => (s < .5 ? pol(r2(mix(a, b, s * 2)), mix(a, b, s * 2)) : pol(r1(mix(b, a, s * 2 - 1)), mix(b, a, s * 2 - 1))), Object.assign({ n: 200 }, q));
  F['form-area-polar'] = {
    view: { x: [-2.1, 2.6], y: [-.42, 2.3], eq: true }, base: { th: 1.4, m: 1, d: .13, io: 0, rg: 0, two: 0, neg: 0, tt: 4 * PI },
    scenes: {
      drag: { from: { th: .3 }, p: { th: 1.7 }, ms: 2500, drag: true, say: '像开扇子一样扫过去，每片都是一个细扇形', read: v => `这一片 $r=${n2(rp(v.th))}$，扫过的面积 $${n2(quad(t => rp(t) * rp(t) / 2, AL, v.th))}$` },
      s0: { p: { th: 1.0, d: .42, io: 1 }, say: '小扇形塞在里面，大扇形套在外面' },
      s1: { p: { rg: 1, th: 1.35, d: .2 }, say: '两条曲线中间的一片，就是大扇形减小扇形' },
      twice: { from: { tt: .1 }, p: { m: 0, two: 1, tt: 4 * PI }, ms: 2600, say: '转了两圈，同一块地方算了两遍' },
      minus: { from: { tt: .1 }, p: { m: 0, neg: 1, tt: 2 * PI }, ms: 2600, say: 'r 变负的那半程，把同一个圆又扫了一遍' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1' },
    conds: [{ scene: 'twice', breaks: 'step-0', why: '转过 $2\\pi$ 以后，扇形片一片盖着一片，“各片只在边上相接”不成立，$U$ 就不可加了。' }, { scene: 'minus', breaks: 'step-0', why: '$r<0$ 时点跑到对面去了，$0\\le\\rho\\le r(\\theta)$ 里一个点都没有，$D$ 和扇形对不上。' }],
    grab: { p: 'th', at: v => pol(rp(v.th), v.th), range: [AL + .05, BE], set: (x, y) => (Math.atan2(y, x) < -.8 ? PI : Math.atan2(y, x)) },
    draw(g, v, H) {
      const A = lay(H, v.m), T = lay(H, v.two), N = lay(H, v.neg), th = v.th, d = v.d;
      if (A.on) {
        A.arrow(g, 0, 0, g.x1 - .1, 0, { c: 'muted', w: 1.4 }); if (v.rg > .01) { ring(A, g, rq, rp, AL, BE, { c: 'ink', fill: .1 }); ring(A, g, rq, rp, AL, th - d, { c: 'sec', fill: .42, a: v.rg }); ring(A, g, rq, rp, th - d, th, { c: 'main', fill: .85, a: v.rg }); A.par(g, s => pol(rq(mix(AL, BE, s)), mix(AL, BE, s)), { w: 3.2 }); A.t(g, ...pol(rq(2.1), 2.1), 'r_1', { al: 'c', dy: 16, dx: 4 }); }
        else { sect(A, g, rp, AL, BE, { c: 'ink', fill: .1 }); sect(A, g, rp, AL, v.io > .5 ? th : th - d, { c: 'sec', fill: .42, a: 1 - v.io }); if (v.io < .5) { sect(A, g, rp, th - d, th, { c: 'main', fill: .85 }); } }
        if (v.io > .01) { const e = extr(rp, th, th + d); sect(A, g, rp, th, th + d, { c: 'sec', fill: .5, a: v.io }); sect(A, g, () => e[0], th, th + d, { c: 'main', fill: .5, a: v.io }); A.par(g, s => pol(e[0], th + d * s), { c: 'main', w: 3.4, a: v.io }); A.par(g, s => pol(e[1], th + d * s), { c: 'third', w: 3.4, a: v.io }); [th, th + d].forEach(t => A.seg(g, 0, 0, ...pol(e[1], t), { c: 'third', w: 2, a: v.io })); A.t(g, ...pol(e[1], th + d / 2), 'max r', { c: 'third', dx: 6, dy: -14, a: v.io, up: true, size: 16 }); A.t(g, ...pol(e[0] * .62, th + d / 2), 'min r', { c: 'main', al: 'c', a: v.io, up: true, size: 16 }); }
        [AL, BE].forEach((t, i) => { A.seg(g, 0, 0, ...pol(rp(t), t), { c: 'ink', w: 2 }); A.t(g, ...pol(rp(t), t), i ? 'θ = β' : 'θ = α', { al: i ? 'r' : 'l', dx: i ? -7 : 8, dy: i ? 2 : 10, size: 16, c: 'ink2' }); }); A.par(g, s => pol(rp(mix(AL, BE, s)), mix(AL, BE, s)), { w: 3.2 });
        if (v.io < .5 && v.rg < .5) { A.dot(g, ...pol(rp(th), th), { r: H.pin ? 5 : 7.5 }); A.t(g, ...pol(rp(th) * .55, th), 'r(θ)', { c: 'main', dx: 10, dy: 6 }); A.par(g, s => pol(.42, th * s), { c: 'ink2', w: 1.6 }); A.t(g, .46, .16, 'θ', { dx: 6, c: 'ink2' }); } else if (v.rg > .5) A.t(g, ...pol(rp(th), th), 'r_2', { al: 'c', dy: -16 }); A.dot(g, 0, 0, { r: 4 }); A.t(g, 0, 0, 'O', { al: 'c', dy: 16 });
      }
      if (T.on) { const c = [.25, .95], R = 1.1, a = min(v.tt, 2 * PI), b = max(0, v.tt - 2 * PI); T.ring(g, c[0], c[1], R, { from: 0, to: max(.02, a), fill: .45, c: 'sec' }); if (b > .02) T.ring(g, c[0], c[1], R, { from: 0, to: b, fill: .5, c: 'bad' }); T.ring(g, c[0], c[1], R, { w: 3.2 }); T.par(g, s => { const t = v.tt * s, r = .22 + .035 * t; return [c[0] + r * C(t), c[1] + r * S(t)]; }, { c: 'bad', w: 2.4 }); T.dot(g, c[0] + R * C(v.tt), c[1] + R * S(v.tt), { r: 5.5 }); T.t(g, 1.55, 1.75, '公式给 2π', { c: 'bad' }); T.t(g, 1.55, 1.35, '圆盘才 π', {}); }
      if (N.on) { const k = 2.1, O = [-1.15, .95], P = t => [O[0] + k * C(t) * C(t), O[1] + k * C(t) * S(t)], a = min(v.tt, PI / 2), b = cl(v.tt - PI / 2, 0, PI), e = max(0, v.tt - 1.5 * PI); N.arrow(g, O[0] - .4, O[1], 1.9, O[1], { c: 'muted', w: 1.4 }); N.ring(g, O[0] + k / 2, O[1], k / 2, { fill: b > .1 ? .5 : .3, c: b > .1 ? 'bad' : 'sec' }); N.par(g, s => P(s * a), { w: 3.2 }); if (e > .01) N.par(g, s => P(1.5 * PI + s * e), { w: 3.2 }); if (b > .01) N.par(g, s => { const p = P(PI / 2 + b * s), q = [p[0] - O[0] - k / 2, p[1] - O[1]]; return [O[0] + k / 2 + q[0] * .91, O[1] + q[1] * .91]; }, { c: 'bad', w: 2.6, dash: true }); const p = P(v.tt); N.dot(g, p[0], p[1], { r: 5.5 }); N.dot(g, O[0], O[1], { r: 4 }); N.t(g, O[0], O[1], 'O', { al: 'c', dy: 16 }); N.t(g, 1.25, 1.75, '公式给 π/2', { c: 'bad' }); N.t(g, 1.25, 1.35, '圆才 π/4', {}); N.t(g, -1.75, 1.85, 'r = cos θ', { up: true, size: 16 }); }
    }
  };

  /* 旋转体：圆盘和垫圈，轴是横着的 */
  const fd = x => .82 + .36 * S(1.35 * x - .4) + .05 * x, gd = x => .3 + .12 * C(1.2 * x);
  const body = (K, g, f, a, b, y0) => {
    K.area(g, x => y0 + f(x), a, b, { h: x => y0 - f(x), c: 'ink', fill: .12 }); K.fn(g, x => y0 + f(x), { from: a, to: b, w: 3.2 }); K.fn(g, x => y0 - f(x), { from: a, to: b, w: 1.8, a: .55 });
    disk(K, g, a, y0, f(a), { w: 1.8, a: .7 }); disk(K, g, b, y0, f(b), { w: 2.2 });
  };
  F['form-volume-disk'] = {
    view: { x: [-.45, 4.6], y: [-1.42, 1.42] }, base: { x: 2, m: 1, g0: 0, slab: 0, c: 0, cyl: 0 },
    scenes: {
      drag: { from: { x: .1 }, p: { x: 1.7 }, ms: 2300, drag: true, say: '拖动这枚硬币，它的半径就是曲线的高', read: v => `半径 $${n2(fd(v.x))}$，硬币面积 $\\pi f^2=${n2(PI * fd(v.x) * fd(v.x))}$，厚 $dx$` },
      s0: { p: { x: 1.7, g0: 1 }, say: '中间有洞就成了垫圈：大圆面减掉小圆面' },
      s1: { from: { g0: 1 }, p: { x: 1.7, g0: 0, slab: 1 }, say: '洞没了就是实心片，夹在细柱和粗柱之间' },
      s2: { from: { c: 0 }, p: { x: 1.7, c: 1 }, ms: 1400, say: '换一根轴，只要重新量到轴的距离' },
      cyl: { p: { m: 0, cyl: 1 }, say: '明明是一整根柱子，公式却报 0' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [{ scene: 'cyl', breaks: 'step-0', why: '区域骑在轴上，截面是半径 $1$ 的整个圆，“圆环 $g\\le\\rho\\le f$”对不上，后面的体积全错。' }],
    grab: { p: 'x', at: v => [v.x, fd(v.x)], range: [.05, 3.95], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), Y = lay(H, v.cyl), x = v.x;
      if (A.on) {
        const y0 = -.25 * v.c, k = 1 - .5 * v.c, lift = .4 * v.c, f = t => fd(t) * k + lift, G = t => (v.c > .01 ? lift : gd(t)), hole = max(v.g0, v.c);
        A.seg(g, g.x0, y0, g.x1, y0, { c: v.c > .5 ? 'third' : 'muted', w: v.c > .5 ? 2.4 : 1.3, dash: [10, 5] });
        A.t(g, 4.5, y0, v.c > .5 ? 'y=c' : 'x', { al: 'r', dy: 14, c: v.c > .5 ? 'third' : 'ink2', size: 16 });
        body(A, g, f, 0, 4, y0);
        if (hole > .01) { A.fn(g, t => y0 + G(t), { from: 0, to: 4, c: 'sec', w: 2.8, a: hole }); A.fn(g, t => y0 - G(t), { from: 0, to: 4, c: 'sec', w: 1.6, a: hole * .5 }); }
        if (v.slab > .01) {
          const a = x, b = x + .62, e = extr(f, a, b);
          [[e[1], 'third'], [e[0], 'main']].forEach((p, i) => { A.rect(g, a, y0 - p[0], b, y0 + p[0], { c: p[1], fill: i ? .42 : .16, w: 2.4, a: v.slab }); disk(A, g, b, y0, p[0], { c: p[1], fill: i ? .5 : .18, w: 2.4, a: v.slab }); });
          A.t(g, x + .62, y0 + .3, '外面的', { c: 'third', dx: 26, a: v.slab, size: 16 }); A.t(g, x + .31, y0 - .25, '里面的', { c: 'main', al: 'c', a: v.slab, size: 16 });
        } else {
          disk(A, g, x - .1, y0, f(x), { c: 'main', w: 1.6, a: .6 }); disk(A, g, x, y0, f(x), { c: 'main', fill: .62, w: 3 });
          if (hole > .01) { disk(A, g, x, y0, G(x), { c: 'bg', fill: hole, w: 0 }); disk(A, g, x, y0, G(x), { c: 'sec', w: 2.6, a: hole }); }
          A.seg(g, x, y0, x, y0 + f(x), { c: 'ink', w: 2.4 }); A.t(g, x, y0 + f(x) * (hole > .5 ? .72 : .55), v.c > .5 ? 'ρ_2' : hole > .5 ? 'f' : 'f(x)', { dx: 9 });
          if (hole > .5) { A.seg(g, x, y0, x, y0 - G(x), { c: 'sec', w: 2.4 }); A.t(g, x, y0 - G(x) * .55, v.c > .5 ? 'ρ_1' : 'g', { c: 'sec', dx: 10 }); }
          A.dot(g, x, y0 + f(x), { r: H.pin ? 5 : 7.5 });
        }
        A.t(g, 3.3, y0 + f(3.3), 'y = f(x)', { dy: -20, al: 'c', size: 16 });
      }
      if (Y.on) {
        const a = .9, b = 3.1, r = .95; Y.seg(g, g.x0, 0, g.x1, 0, { w: 1.3, dash: [10, 5] }); Y.rect(g, a, -r, b, r, { c: 'bad', fill: .4, line: false });
        disk(Y, g, a, 0, r, { c: 'bad', fill: .3, w: 2 }); disk(Y, g, b, 0, r, { c: 'bad', fill: .4, w: 2.6 }); Y.seg(g, a, r, b, r, { c: 'ink', w: 3.2 }); Y.seg(g, a, -r, b, -r, { c: 'ink', w: 3.2 });
        Y.t(g, 2, r, 'f = 1', { al: 'c', dy: -15 }); Y.t(g, 2, -r, 'g = −1', { al: 'c', dy: 16 }); Y.t(g, 3.42, .45, '体积 π', {}); Y.t(g, 3.42, -.4, '公式 0', { c: 'bad' });
      }
    }
  };

  /* 旋转体：柱壳，轴是竖着的；右边是剪开摊平的那张皮 */
  const fs = x => 1.95 - .42 * (x - .9) * (x - .9), SA = .35, SB = 1.75;
  F['form-volume-shell'] = {
    view: { x: [-2.15, 3.05], y: [-.62, 2.55] }, base: { x: 1.2, m: 1, open: 1, io: 0, oth: 0, d: .1 },
    scenes: {
      drag: { from: { x: .4, open: 0 }, p: { x: 1.2, open: 1 }, ms: 2400, drag: true, say: '圆筒剪开摊平：长是周长，高是曲线的高', read: v => `半径 $x=${n2(v.x)}$，周长 $2\\pi x=${n2(2 * PI * v.x)}$，高 $f(x)=${n2(fs(v.x))}$` },
      s0: { p: { x: 1.2, open: 0 }, say: '细条绕轴转一圈，扫出来的就是一只圆筒' },
      s1: { p: { x: 1.1, d: .42, open: 0, io: 1 }, say: '两只筒壁一样厚：矮的塞得进，高的套得住' },
      s2: { from: { d: .42, io: 1 }, p: { x: 1.1, d: .06, open: 0, io: 1 }, ms: 1800, say: '壁越薄，高矮越贴，$m$、$M$ 都收到 $2\\pi x f(x)$' },
      s3: { p: { x: 1.2, open: 0, oth: 1 }, say: '区域跑到左边也一样，只认离轴多远' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    grab: { p: 'x', at: v => [v.x, fs(v.x)], range: [SA + .02, SB], wide: true },
    draw(g, v, H) {
      const x = v.x, sg = v.oth > .5 ? -1 : 1, L = lay(H, 1);
      H.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); H.seg(g, 0, g.y0, 0, g.y1, { w: 1.6, dash: [10, 5] });
      [1, -1].forEach(s => { const on = s === sg; L.area(g, t => fs(abs(t)), s * SA, s * SB, { c: on ? 'sec' : 'ink', fill: on ? .4 : .1 }); L.fn(g, t => fs(abs(t)), { from: min(s * SA, s * SB), to: max(s * SA, s * SB), w: on ? 3.2 : 1.6, a: on ? 1 : .5 }); });
      flat(L, g, 0, 0, SB, { w: 1.4, a: .45 }); flat(L, g, 0, fs(SB), SB, { w: 1.4, a: .45 });
      const tube = (r, h, q) => { const w = q.w || 2.6; L.rect(g, -r, 0, r, h, { c: q.c, fill: q.fill, line: false, a: q.a }); flat(L, g, 0, h, r, { c: q.c, w, a: q.a }); flat(L, g, 0, 0, r, { c: q.c, w, a: q.a, back: true }); [-r, r].forEach(z => L.seg(g, z, 0, z, h, { c: q.c, w, a: q.a })); };
      if (v.io > .01) {
        const b = x + v.d, e = extr(fs, x, b), la = v.d > .2 ? v.io : 0; [[e[1], 'third', .3], [e[0], 'main', .55]].forEach(p => { [1, -1].forEach(s => L.rect(g, s * x, 0, s * b, p[0], { c: p[1], fill: p[2], w: 2.2, a: v.io })); [x, b].forEach(r => flat(L, g, 0, p[0], r, { c: p[1], w: 2.2, a: v.io })); }); flat(L, g, 0, 0, b, { c: 'main', w: 2.2, a: v.io, back: true });
        L.t(g, x, 0, 'α', { al: 'c', dy: 26, c: 'main', a: la }); L.t(g, x + v.d, 0, 'β', { al: 'c', dy: 26, c: 'third', a: la });
      } else { tube(x, fs(x), { c: 'main', fill: .3 }); L.seg(g, sg * x, 0, sg * x, fs(x), { c: 'main', w: 6 }); L.t(g, sg * x, 0, 'x', { al: 'c', dy: 28 }); L.dot(g, sg * x, fs(x), { r: H.pin ? 5 : 7.5 }); }
      if (v.oth < .5) L.t(g, SB, fs(SB), 'y = f(x)', { dy: -10, dx: 6, size: 16, a: v.open > .5 ? 0 : 1 });
      if (v.open > .01) {
        const w = 2 * PI * x * .088, a = 2.44 - w / 2, h = fs(x), K = lay(H, v.open); K.rect(g, a, 0, a + w * v.open, h, { c: 'main', fill: .6, w: 2.4 });
        K.t(g, a + w / 2, 0, '2πx', { c: 'main', al: 'c', dy: 17 }); K.t(g, a + w / 2, h, 'f(x)', { c: 'main', al: 'c', dy: -15 });
      }
    }
  };

  /* 截面法：直的一摞和推斜的一摞 */
  const Rk = h => .78 - .22 * S(2.2 * h - .3), sh = h => .55 * S(1.6 * h);
  F['form-volume-section'] = {
    view: { x: [-1.35, 3.6], y: [-.35, 2.55] }, base: { h: 1.1, tw: 1, io: 0 },
    scenes: {
      drag: { from: { h: .1, tw: 0 }, p: { h: 1.2, tw: 1 }, ms: 2300, drag: true, say: '上下拖：同一高度两边一样大，推斜了体积不变', read: v => `这一层截面积 $A=${n2(PI * Rk(v.h) * Rk(v.h))}$，两边一样` },
      s0: { p: { h: 1.1, io: 1, tw: 1 }, say: '薄薄一层，夹在小柱和大柱中间' },
      s1: { from: { tw: 0 }, p: { h: 1.2, tw: 1 }, ms: 1600, say: '一摞牌推斜：每张没变，整摞也没变' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1' }, grab: { p: 'h', at: v => [2.35 + sh(v.h) * v.tw, v.h], range: [.05, 2.15], set: (x, y) => y },
    draw(g, v, H) {
      const c = [0, 2.35], N = 18, off = (i, h) => c[i] + (i ? sh(h) * v.tw : 0), two = [0, 1], side = [-1, 1];
      two.forEach(i => { for (let k = 0; k <= N; k++) { const h = 2.2 * k / N; flat(H, g, off(i, h), h, Rk(h), { fill: .13, c: 'ink', w: 1, k: .2 }); } side.forEach(s => H.par(g, t => [off(i, 2.2 * t) + s * Rk(2.2 * t), 2.2 * t], { w: 2.4 })); });
      if (v.io > .5) {
        const a = v.h, b = a + .42, e = extr(Rk, a, b), P = [[e[1], 'third', .2], [e[0], 'main', .4]];
        P.forEach(p => { H.rect(g, -p[0], a, p[0], b, { c: p[1], fill: p[2], line: false }); flat(H, g, 0, b, p[0], { c: p[1], w: 2.6 }); flat(H, g, 0, a, p[0], { c: p[1], w: 2.6 }); side.forEach(s => H.seg(g, s * p[0], a, s * p[0], b, { c: p[1], w: 2.6 })); });
      } else {
        two.forEach(i => flat(H, g, off(i, v.h), v.h, Rk(v.h), { fill: .75, c: 'main', w: 2.4, k: .2 })); H.seg(g, g.x0, v.h, g.x1, v.h, { c: 'main', dash: true, w: 1.4 });
        H.t(g, 1.12, v.h, 'A(x)', { c: 'main', al: 'c', dy: -14 }); if (!H.pin) H.dot(g, off(1, v.h), v.h, { r: 7 });
      }
    }
  };

  /* 弧长的定义：内接折线 */
  const PX = t => .2 + 3.6 * t + .3 * S(2 * PI * t), PY = t => .95 + .82 * S(5.4 * t - .5) - .1 * t, len = (X, Y, P) => P.slice(1).reduce((s, b, i) => s + Math.hypot(X(b) - X(P[i]), Y(b) - Y(P[i])), 0), LEN = len(PX, PY, even(0, 1, 4000)), HALF = i => { let r = 0, f = .5; for (; i; i >>= 1, f /= 2) if (i & 1) r += f; return r; }, nest = n => [0, 1].concat(Array.from({ length: n - 1 }, (_, i) => HALF(i + 1))).sort((a, b) => a - b);
  F['def-arc-length'] = {
    view: { x: [-.42, 4.42], y: [-.18, 2.35], eq: true }, base: { n: 3 },
    scenes: { fit: { from: { n: 1 }, p: { n: 3 }, ms: 1700, knob: { p: 'n', min: 1, max: 40, step: 1, label: x => '折成 ' + x + ' 段' }, say: '旧顶点不动，往里添新的，折线只涨，越不过弧', read: v => `$n=${round(v.n)}$：折线 $${len(PX, PY, nest(round(v.n))).toFixed(3)}$，弧长 $${LEN.toFixed(3)}$` } },
    at: { stmt: 'fit' },
    draw(g, v, H) { const n = round(v.n), P = nest(n); H.par(g, t => [PX(t), PY(t)], { w: 3.2 }); P.slice(1).forEach((b, i) => H.seg(g, PX(P[i]), PY(P[i]), PX(b), PY(b), { c: 'main', w: 3 })); P.forEach(t => H.dot(g, PX(t), PY(t), { c: 'main', r: n > 16 ? 3.2 : 5 })); if (n < 9) { H.t(g, PX(0), PY(0), 'P_0', { al: 'r', dx: -6, dy: 10 }); H.t(g, PX(P[1]), PY(P[1]), n > 1 ? 'P_1' : 'P_n', { al: 'c', dy: -18 }); if (n > 1) H.t(g, PX(1), PY(1), 'P_n', { dx: 8, dy: 6 }); } }
  };

  /* 弧长公式 */
  const fa = x => 1.02 + .78 * S(1.5 * x - .5), fa1 = x => 1.17 * C(1.5 * x - .5), ga = x => sqrt(1 + fa1(x) * fa1(x)), IA = quad(ga, 0, 4, 2000);
  const ph = t => .25 + .75 * (1 - exp(-2 * (t - .9))), ps = t => 1.3 + .018 * exp(2 * (t - .9)), slopeAt = (f, a, b) => { const m = (f(b) - f(a)) / (b - a); let s = a, w = 1e9; for (let i = 1; i < 200; i++) { const x = mix(a, b, i / 200), d = abs((f(x + 1e-4) - f(x - 1e-4)) / 2e-4 - m); if (d < w) { w = d; s = x; } } return [s, m]; };
  F['form-arc-length'] = {
    view: { x: [-.42, 4.42], y: [-.42, 2.25], eq: true }, base: { x: 2.4, m: 1, tri: 1, gf: 0, n: 0, mv: 0, sl: 0, h: 1.7, pl: 0, k: 3, po: 0, wild: 0 },
    scenes: {
      drag: { from: { x: .2 }, p: { x: 2.35 }, ms: 2300, drag: true, say: '每一小段都是斜边：$ds$ 由 $dx$、$dy$ 勾出来', read: v => `这里斜率 $${n2(fa1(v.x))}$，$ds=${n2(ga(v.x))}\\,dx$，已经走了 $${n2(quad(ga, 0, v.x))}$` },
      s0: { p: { m: 0, gf: 1 }, say: '把每处的 $ds/dt$ 画成高，弧长就是这块面积' },
      s1: { p: { m: 0, mv: 1 }, say: 'x 方向的中值点是 $\\xi_i$，y 方向的是 $\\eta_i$，一般不同' },
      s2: { from: { sl: 0, h: 1.7 }, p: { m: 0, mv: 1, sl: 1, h: .8 }, ms: 1800, say: '格子一窄，$\\eta_i$ 换成 $\\xi_i$ 几乎不差什么' },
      s3: { from: { n: 5 }, p: { m: 0, gf: 1, n: 24 }, ms: 1800, say: '换到同一点，就是黎曼和，趋于积分 $I$' },
      s4: { from: { k: 2 }, p: { tri: 0, pl: 1, k: 12 }, ms: 2200, say: '折线越加越长，顶到 $I$ 为止，$I$ 就是上确界' },
      s5: { p: { m: 0, po: 1 }, say: '极坐标里两条直角边换成 $r\\,d\\theta$ 和 $dr$' },
      wild: { p: { m: 0, wild: 1 }, say: '越靠近 0 上下跑得越勤，路程加不完' }
    },
    at: { stmt: 'drag', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4', 'step-5': 's5' },
    conds: [{ scene: 'wild', breaks: 'step-0', why: '导数在 $0$ 旁边无界，$g(t)$ 不连续，“连续函数可积”用不上，$I$ 这个数就没有。' }],
    grab: { p: 'x', at: v => [v.x, fa(v.x)], range: [.02, 3.6], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), G = lay(H, v.gf), V = lay(H, v.mv), O = lay(H, v.po), W = lay(H, v.wild), x = v.x, dx = .62;
      if (A.on) {
        A.axis(g, { marks: [[0, 'a'], [4, 'b']] }); A.fn(g, fa, { from: 0, to: 4, w: 3.2 });
        if (v.tri > .01) { const k = fa1(x), y = fa(x), up = k > 0 ? 1 : -1; A.fn(g, fa, { from: 0, to: x, w: 5, c: 'sec', a: v.tri }); A.seg(g, x, y, x + dx, y, { c: 'ink', w: 2.2, a: v.tri }); A.seg(g, x + dx, y, x + dx, y + k * dx, { c: 'ink', w: 2.2, a: v.tri }); A.seg(g, x, y, x + dx, y + k * dx, { c: 'main', w: 4.4, a: v.tri }); A.dot(g, x, y, { r: H.pin ? 5 : 7.5, a: v.tri }); A.t(g, x + dx / 2, y, 'dx', { al: 'c', dy: up > 0 ? 15 : -15, a: v.tri }); A.t(g, x + dx, y + k * dx / 2, 'dy', { dx: 7, a: v.tri }); A.t(g, x + dx / 2, y + k * dx / 2, 'ds', { c: 'main', al: 'r', dx: -7, dy: up > 0 ? -14 : 14, a: v.tri }); }
        if (v.pl > .01) { const P = even(0, 4, round(v.k)); P.slice(1).forEach((b, i) => A.seg(g, P[i], fa(P[i]), b, fa(b), { c: 'main', w: 3.2, a: v.pl })); P.forEach(t => A.dot(g, t, fa(t), { c: 'main', r: 4.5, a: v.pl })); A.t(g, 2, 2.05, '折线 ' + n2(len(t => t, fa, P)) + '，弧长 ' + n2(IA), { al: 'c', a: v.pl, size: 16 }); }
      }
      if (G.on) { const n = round(v.n), k = 1.05, f = t => ga(t) * k; G.axis(g, { marks: [[0, 'α'], [4, 'β']] }); if (n > 1) even(0, 4, n).slice(1).forEach(b => G.rect(g, b - 4 / n, 0, b, f(b - 2 / n), { fill: .36, w: 1 })); else G.area(g, f, 0, 4, { fill: .42 }); G.fn(g, f, { from: 0, to: 4, w: 3.2 }); G.t(g, 2, .5, n > 1 ? '' : '面积 = 弧长', { c: 'main', al: 'c' }); G.t(g, 2.6, 1.95, 'g(t) = √(φ′^2+ψ′^2)', { al: 'c', size: 16 }); }
      if (V.on) {
        const a = 1.05, b = a + v.h, q = [[ph, 'sec', 'φ', 'ξ_i'], [ps, 'main', 'ψ', 'η_i']], xi = slopeAt(ph, a, b)[0]; V.axis(g, { marks: [[a, 't_{i−1}', 'ink2'], [b, 't_i', 'ink2']] }); [a, b].forEach(z => V.seg(g, z, 0, z, 2.15, { dash: true, c: 'ink2' }));
        q.forEach((p, i) => { const f = p[0], r = slopeAt(f, a, b), s = i ? mix(r[0], xi, v.sl) : r[0], k = i ? (f(s + 1e-4) - f(s - 1e-4)) / 2e-4 : r[1]; V.fn(g, f, { from: .96, to: 2.86, w: 3, c: 'ink' }); V.seg(g, a, f(a), b, f(b), { c: 'ink2', w: 1.8 }); V.line(g, s, f(s), k, { c: p[1], w: 3.6, len: 36 }); V.seg(g, s, 0, s, f(s), { c: p[1], dash: true }); V.dot(g, s, f(s), { c: p[1], r: 6 }); V.t(g, s, 0, p[3], { c: p[1], al: 'c', dy: 17, a: i && v.sl > .5 ? 0 : 1 }); V.t(g, 2.86, f(2.86), p[2] + '(t)', { dx: 8 }); });
      }
      if (O.on) { const r = t => 1.55 + .5 * S(1.6 * t), t1 = .62, d = .36, r1 = r(t1), r2 = r(t1 + d), c = [.35, .1], P = (q, t) => [c[0] + q * C(t), c[1] + q * S(t)], p1 = P(r1, t1), p2 = P(r2, t1 + d), p3 = P(r1, t1 + d); O.arrow(g, c[0], c[1], 4.2, c[1], { c: 'muted', w: 1.4 }); O.par(g, s => P(r(s * 1.75), s * 1.75), { w: 3.2 }); O.seg(g, c[0], c[1], p1[0], p1[1], { c: 'ink2' }); O.seg(g, c[0], c[1], p3[0], p3[1], { c: 'ink2' }); O.par(g, s => P(r1, t1 + d * s), { c: 'sec', w: 3.6 }); O.seg(g, p3[0], p3[1], p2[0], p2[1], { c: 'third', w: 3.6 }); O.seg(g, p1[0], p1[1], p2[0], p2[1], { c: 'main', w: 4 }); O.dot(g, p1[0], p1[1], { r: 5 }); O.dot(g, p2[0], p2[1], { r: 5 }); O.t(g, (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, 'ds', { c: 'main', dx: 10, dy: -8 }); O.t(g, ...P(r1 * .94, t1 + d * .5), 'r dθ', { c: 'sec', al: 'r', dx: 0, dy: 12 }); O.t(g, (p3[0] + p2[0]) / 2, (p3[1] + p2[1]) / 2, 'dr', { c: 'third', al: 'r', dx: -7, dy: -2 }); O.t(g, c[0], c[1], 'O', { al: 'r', dx: -6 }); O.t(g, ...P(.55, t1 + d / 2), 'dθ', { al: 'c', dy: 0, size: 15 }); }
      if (W.on) { const X = s => .15 + 3.7 * s, y0 = 1.05, k = 1.0, U = 150, u = s => 1 / sqrt(1 + U * (1 - s)), f = z => z * z * C(PI / (z * z)); W.seg(g, g.x0, y0, g.x1, y0, { w: 1.3 }); [1, -1].forEach(s => W.fn(g, z => { const q = (z - .15) / 3.7; return y0 + s * k * q * q; }, { from: X(0), to: X(1), c: 'ink2', dash: true, w: 1.6 })); W.par(g, s => { const z = u(s); return [X(z), y0 + k * f(z)]; }, { n: 3000, w: 2.4 }); W.seg(g, X(0), y0, X(u(0)), y0, { c: 'ink', w: 3 }); for (let i = 1; i < 60; i++) { const z = 1 / sqrt(i), z2 = 1 / sqrt(i + 1); W.seg(g, X(z), y0 + k * f(z), X(z2), y0 + k * f(z2), { c: 'bad', w: i < 12 ? 2.4 : 1.4 }); if (i < 9) W.dot(g, X(z), y0 + k * f(z), { c: 'bad', r: 4 }); } W.dot(g, X(0), y0, { r: 5 }); W.t(g, X(0), y0, '0', { al: 'c', dy: 17, c: 'ink2' }); W.t(g, X(1), y0, '1', { al: 'c', dy: -15, c: 'ink2' }); W.t(g, .3, 1.95, '1 + 1/2 + 1/3 + …', { c: 'bad' }); }
    }
  };

  /* 旋转曲面的面积：折线转出来的一节节圆台 */
  const fr2 = x => .78 + .42 * S(1.3 * x - .2) + .03 * x, fr1 = x => .546 * C(1.3 * x - .2) + .03, SURF = 2 * PI * quad(x => fr2(x) * sqrt(1 + fr1(x) * fr1(x)), 0, 4, 2000), SN = n => { const P = even(0, 4, n); return P.slice(1).reduce((s, b, i) => s + PI * (fr2(P[i]) + fr2(b)) * Math.hypot(b - P[i], fr2(b) - fr2(P[i])), 0); };
  F['form-surface-rev'] = {
    view: { x: [-.45, 4.6], y: [-1.42, 1.42] }, base: { n: 5, hi: 1, sm: 0, arc: 0 },
    scenes: {
      cut: { from: { n: 1 }, p: { n: 5 }, ms: 1700, knob: { p: 'n', min: 1, max: 40, step: 1, label: x => '分成 ' + x + ' 节' }, say: '一节一节圆台拼起来，量的是斜着的那条边', read: v => `$n=${round(v.n)}$：圆台侧面共 $${n2(SN(round(v.n)))}$，曲面 $${n2(SURF)}$` },
      s0: { p: { n: 30, hi: 0, sm: 1 }, say: '先确认要积的那个函数连续，积分存在' },
      s1: { p: { n: 4, hi: 1 }, say: '一节的面积：$\\pi$ 乘两头半径之和，再乘斜边' },
      s2: { from: { n: 4 }, p: { n: 11, hi: 1 }, ms: 1300, say: '节一短，两头半径都贴着 $\\psi(\\xi_i)$' },
      s3: { from: { n: 5 }, p: { n: 32, hi: 0 }, ms: 1900, say: '节数往上加，拼出来的就是光滑曲面' },
      s4: { p: { n: 32, hi: 0, arc: 1 }, say: '记成一圈周长 $2\\pi y$，乘斜着的宽 $ds$' }
    },
    at: { stmt: 'cut', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    draw(g, v, H) {
      const n = round(v.n), P = even(0, 4, n), y = i => fr2(P[i]), k = n > 2 ? floor(n * .55) : 0; H.seg(g, g.x0, 0, g.x1, 0, { w: 1.3, dash: [10, 5] });
      P.slice(1).forEach((b, i) => { const a = P[i], on = v.hi > .5 && i === k; H.par(g, t => [[a, y(i)], [b, y(i + 1)], [b, -y(i + 1)], [a, -y(i)]][min(3, round(t * 3))], { n: 3, fill: on ? .5 : .1, c: on ? 'main' : 'ink' }); });
      P.forEach((x, i) => disk(H, g, x, 0, y(i), { w: n > 12 ? 1 : 1.8, a: n > 12 ? .4 : .7 })); H.par(g, t => { const i = round(t * n); return [P[i], y(i)]; }, { n, w: 3.2 }); H.par(g, t => { const i = round(t * n); return [P[i], -y(i)]; }, { n, w: 1.8, a: .6 }); if (n < 12) H.fn(g, fr2, { from: 0, to: 4, c: 'sec', w: 1.8, dash: true });
      if (v.hi > .5) { const a = P[k], b = P[k + 1]; disk(H, g, a, 0, y(k), { c: 'main', w: 2.6 }); disk(H, g, b, 0, y(k + 1), { c: 'main', w: 2.6 }); H.seg(g, a, y(k), b, y(k + 1), { c: 'main', w: 5 }); if (n < 9) { H.seg(g, a, 0, a, y(k), { c: 'ink', w: 2 }); H.seg(g, b, 0, b, y(k + 1), { c: 'ink', w: 2 }); H.t(g, a, .42, 'y_{i−1}', { al: 'l', dx: 5, size: 15 }); H.t(g, b, .42, 'y_i', { dx: 5, size: 15 }); H.t(g, (a + b) / 2, (y(k) + y(k + 1)) / 2, '斜边', { c: 'main', al: 'c', dy: -17, size: 16 }); } }
      if (v.arc > .01) { const x = 2.1, d = .22; H.par(g, t => [[x, fr2(x)], [x + d, fr2(x + d)], [x + d, -fr2(x + d)], [x, -fr2(x)]][min(3, round(t * 3))], { n: 3, fill: .5, c: 'main', a: v.arc }); disk(H, g, x, 0, fr2(x), { c: 'main', w: 2.6, a: v.arc }); disk(H, g, x + d, 0, fr2(x + d), { c: 'main', w: 2.6, a: v.arc }); H.seg(g, x, fr2(x), x + d, fr2(x + d), { c: 'main', w: 5, a: v.arc }); H.t(g, x + d, fr2(x + d), 'ds', { c: 'main', dy: -16, a: v.arc }); H.seg(g, x, 0, x, fr2(x), { c: 'ink', w: 2, a: v.arc }); H.t(g, x, fr2(x) / 2, 'y', { al: 'r', dx: -7, a: v.arc }); }
    }
  };

  /* 不可求长的曲线：x cos(π/x) */
  const nf = x => (x > 1e-9 ? x * C(PI / x) : 0), NL = n => { const P = [0].concat(Array.from({ length: n }, (_, i) => 1 / (n - i))); return len(x => x, nf, P); };
  F['prop-s61-nonrectifiable'] = {
    view: { x: [-.09, 1.09], y: [-1.12, 1.12] }, base: { n: 6, env: 0, pl: 1 },
    scenes: {
      run: { from: { n: 2 }, p: { n: 8 }, ms: 1700, knob: { p: 'n', min: 2, max: 200, step: 1, label: x => '取 ' + x + ' 个点' }, say: '点 $\\frac1k$ 越取越多，折线一直变长，没有封顶', read: v => `取到 $\\frac1{${round(v.n)}}$，折线长 $${n2(NL(round(v.n)))}$，还在涨` },
      s0: { p: { env: 1, pl: 0 }, say: '夹在 $\\pm x$ 之间收回到 0，所以在 0 处连续' },
      s1: { from: { n: 2 }, p: { n: 30 }, ms: 2000, say: '第 k 段上下至少跑 $\\frac1k$，加起来是调和级数' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1' },
    draw(g, v, H) { const n = round(v.n), U = 90, u = s => 1 / (1 + U * (1 - s)); H.axis(g, { marks: [[0, '0']] }); H.t(g, 1, 0, '1', { al: 'c', dy: -14, c: 'ink2' }); [1, -1].forEach(s => H.seg(g, 0, 0, 1, s, { c: 'main', dash: true, w: 2.2, a: v.env })); H.par(g, s => { const z = u(s); return [z, nf(z)]; }, { n: 2600, w: 2.4 }); H.dot(g, 0, 0, { r: 5 }); for (let k = 1; k <= n; k++) { const a = 1 / k, b = k === n ? 0 : 1 / (k + 1); H.seg(g, a, nf(a), b, nf(b), { c: 'main', w: k > 14 ? 1.4 : 2.8, a: v.pl }); if (k < 12) H.dot(g, a, nf(a), { c: 'main', r: 4.5, a: v.pl }); } tt(H, g, .32, .8, [['y = x '], ['cos', 1], ['(π/x)']], { al: 'c' }); H.t(g, .8, .8, 'y = x', { c: 'main', al: 'r', dx: -8, dy: -8, a: v.env }); }
  };

  /* 加百列号角 */
  const GS2 = b => 2 * PI * quad(x => 1 / x * sqrt(1 + 1 / pow(x, 4)), 1, b, 300);
  F['prop-s61-gabriel'] = {
    view: { x: [.55, 9.6], y: [-1.25, 1.35] }, base: { b: 5, v: 1, s: 1 },
    scenes: {
      run: { from: { b: 1.05 }, p: { b: 6 }, ms: 2400, drag: true, say: '号角越拉越长，肚子装不满，皮却越来越多', read: v => `$b=${n2(v.b)}$：体积 $${n2(PI * (1 - 1 / v.b))}$，封顶 $\\pi$；表面积 $${n2(GS2(v.b))}$` },
      s0: { from: { b: 2 }, p: { b: 6.4, s: .15 }, ms: 1600, say: '切片是 $\\pi/x^2$，缩得快，总量不过 $\\pi$' },
      s1: { from: { b: 2 }, p: { b: 6.4, v: .15 }, ms: 1600, say: '周长是 $2\\pi/x$，缩得慢，怎么加都没完' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1' }, grab: { p: 'b', at: v => [v.b, 1 / v.b], range: [1.02, 6.6], wide: true },
    draw(g, v, H) {
      const b = v.b, f = x => 1 / x, V = 1 - 1 / b, S2 = GS2(b) / PI / 3.4; H.seg(g, g.x0, 0, 7, 0, { w: 1.3, dash: [10, 5] }); H.area(g, f, 1, 7, { h: x => -f(x), c: 'ink', fill: .08 }); H.area(g, f, 1, b, { h: x => -f(x), c: 'sec', fill: .45, a: v.v }); [1, -1].forEach(s => { H.fn(g, x => s / x, { from: 1, to: 7, w: 1.6, a: .5 }); H.fn(g, x => s / x, { from: 1, to: b, c: 'main', w: 4, a: v.s }); }); disk(H, g, 1, 0, 1, { w: 2.2 }); disk(H, g, b, 0, 1 / b, { c: 'main', w: 2.4 }); if (!H.pin) H.dot(g, b, 1 / b, { r: 7.5 }); H.t(g, b, -1 / b, 'b', { al: 'c', dy: 17 }); H.t(g, 1.7, .62, 'y = 1/x', { dx: 6, dy: -16 });
      [[7.35, V, 'sec', '体积', v.v], [8.55, S2, 'main', '皮', v.s]].forEach((p, i) => { H.rect(g, p[0], -.95, p[0] + .75, -.95 + 1.9 * min(1.17, p[1]), { c: p[2], fill: .6, line: false, a: p[4] }); H.t(g, p[0] + .38, -.95, p[3], { c: p[2], al: 'c', dy: 14, size: 16, a: p[4] }); if (!i) { H.seg(g, p[0] - .1, .95, p[0] + .85, .95, { c: 'ink', w: 2.4, a: p[4] }); H.t(g, p[0] + .38, .95, 'π', { al: 'c', dy: -13, a: p[4] }); } });
    }
  };

  /* 只写断点的三站 */
  F['prop-s61-squeeze'] = { conds: [{ breaks: 'step-1', why: '不可加的话，$U[a,x+h]-U[a,x]$ 就不等于弦长 $U[x,x+h]$，$\\Delta U$ 换不成小区间上的量。' }, { breaks: 'step-1', why: '$m=1$、$M=2$ 收不到一处，只夹出 $h\\le U\\le2h$，“上下只差 $\\varepsilon h$”写不出来。' }] };
  F['lem-s61-refine'] = { conds: [{ breaks: 'step-0', why: '尖角那个分点 $0$ 被丢掉了，新折线没法由旧折线插点得到，三角不等式用不上。' }] };
  F['cor-s61-arc-diff'] = { conds: [{ breaks: 'step-1', why: '$s\'(t_0)=0$，分母的极限是 $0$，商的极限法则用不上，比值就管不住了。' }] };
})();

/* 主图：1.1 数列极限。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, C = Math.cos, PI = Math.PI;
  // 从后往前找最后一项还在外面的下标，门槛 N 就是它（至少是 1）
  const last = (out, K) => { for (let n = K || 600; n >= 1; n--) if (out(n)) return n; return 1; };
  const dots = (g, H, f, o) => { o = o || {}; for (let n = o.from || 1; n <= (o.n || 40); n++) { const y = f(n), k = o.col ? o.col(n) : o.c; if (y > g.y0 - .5 && y < g.y1 + .5) H.dot(g, n, y, { r: o.r || 4.2, c: k || 'ink', a: (o.a == null ? 1 : o.a) * (o.al ? o.al(n) : 1) }); } };
  const gate = (g, H, N, o) => { o = o || {}; const y = o.y || 0; H.seg(g, N, y, N, o.top == null ? g.y1 : o.top, { c: o.c || 'ink2', dash: true, w: 1.8, a: o.a }); H.seg(g, N, y - g.py * 5, N, y + g.py * 5, { c: o.c || 'ink2', w: 2, a: o.a }); H.t(g, N, y, o.s || 'N', { dy: 17, al: 'c', c: o.c || 'ink', size: 18, a: o.a }); };
  const level = (g, H, y, s, o) => { o = o || {}; H.seg(g, 0, y, g.x1, y, { c: o.c || 'main', w: o.w || 1.8, dash: o.dash !== false, a: o.a }); H.t(g, 0, y, s, { dx: -8, dy: o.dy || 0, al: 'r', c: o.c || 'main', size: o.size || 18, a: o.a }); };
  // 中线 a、上下各宽 e 的带子，左边写字
  const belt = (g, H, a, e, o) => { o = o || {}; const c = o.c || 'main', q = o.a == null ? 1 : o.a, s = o.s || 'a', E = o.e || 'ε'; H.rect(g, 0, a - e, g.x1, a + e, { c, fill: o.fill || .17, line: false, a: q }); [1, -1].forEach(k => H.seg(g, 0, a + k * e, g.x1, a + k * e, { c, w: 1.5, a: q * .9 })); level(g, H, a, s, { c, a: q }); if (o.edge !== 0) { H.t(g, 0, a + e, s + '+' + E, { dx: -8, dy: -10, al: 'r', c, size: 15, a: q }); H.t(g, 0, a - e, s + '−' + E, { dx: -8, dy: 10, al: 'r', c, size: 15, a: q }); } };

  /* 数列极限的定义：给一条带子，N 自己算出来 */
  {
    const a = 1.42, f = n => a + 1.3 * C(2.4 * n) / Math.pow(n, .72), NN = e => last(n => Math.abs(f(n) - a) >= e);
    F['def-seq-limit'] = {
      view: { x: [-3.2, 27.4], y: [-.6, 2.95] },
      base: { eps: .45 },
      scenes: { belt: { from: { eps: 1.3 }, p: { eps: .45 }, ms: 2200, drag: true, say: '把带子的上边往下压，看 $N$ 往哪儿跑', read: v => { const N = NN(v.eps); return '$\\varepsilon=' + v.eps.toFixed(2) + '$，$N=' + N + '$，它右边的点全在带子里'; } } },
      at: { stmt: 'belt' },
      grab: { p: 'eps', at: v => [25.6, a + v.eps], range: [.14, 1.35], set: (x, y) => y - a },
      draw(g, v, H) {
        const N = NN(v.eps); H.axis(g, { marks: [] }); belt(g, H, a, v.eps);
        gate(g, H, N); dots(g, H, f, { n: 27, col: n => n > N ? 'main' : 'ink', r: 4.6 });
        H.t(g, g.x1, 0, 'n', { dx: -10, dy: 17, al: 'r', c: 'ink2' }); H.dot(g, 25.6, a + v.eps, { c: 'main', r: 9 });
      }
    };
  }

  /* 保号性 */
  {
    const P = 1.6, w = n => -2.5 * C(1.3 * (n - 1)) / Math.pow(n, .6), f = n => P + w(n), Nc = c => last(n => f(n) <= c, 900);
    const u = n => C(2.1 * n + .6) / Math.pow(n, .62), t = n => C(1.7 * n + 2.4) / Math.pow(n, .62);
    F['thm-seq-sign'] = {
      view: { x: [-3.2, 27.4], y: [-1.15, 3.1] },
      base: { c: .8, one: 1, gap: 0, neg: 0, two: 0, a: .75, b: 2.05, bands: 0, alt: 0, same: 0, half: 0, hand: 0 },
      scenes: {
        find: { from: { c: .12 }, p: { c: .8, hand: 1 }, ms: 1800, drag: true, say: '把 $c$ 往上拖，看 $N$ 往哪儿跑', read: v => '$n>' + Nc(v.c) + '$ 以后，$x_n$ 全在 $c=' + v.c.toFixed(2) + '$ 上面' },
        gap: { from: { gap: 0 }, p: { gap: 1, c: .8 }, ms: 900, say: '取 $\\varepsilon=a-c$，带子的下边正好压在 $c$ 上' },
        neg: { from: { neg: 0 }, p: { one: 0, neg: 1 }, ms: 1000, say: '假设 $a\\lt0$：带子全在 0 下面，点进不来' },
        lt: { p: { one: 0, two: 1, bands: 1, a: .75, b: 2.05 }, ms: 1000, say: '假设 $a\\lt b$：最后 $x_n$ 在 $c$ 下，$y_n$ 在 $c$ 上' },
        gt: { p: { one: 0, two: 1, bands: 1, a: 2.05, b: .75 }, ms: 1500, say: '$a>b$ 时倒过来，$x_n$ 最后全在 $y_n$ 上面' },
        zero: { from: { alt: 0 }, p: { one: 0, alt: 1 }, ms: 900, say: '极限是 0，后面永远一正一负' },
        same: { from: { same: 0 }, p: { one: 0, same: 1 }, ms: 900, say: '极限都是 1，$x_n$ 却每一项都在 $y_n$ 下面' }
      },
      at: { stmt: 'find', 'step-0': 'gap', 'step-1': 'neg', 'step-2': 'lt', 'step-3': 'gt' },
      conds: [
        { scene: 'zero', breaks: 'step-0', why: '$a=0$ 时取 $c=\\frac a2$ 还是 0，$\\varepsilon=a-c=0$，带子没有宽度，$N$ 找不出来。' },
        { scene: 'same', breaks: 'step-3', why: '$a=b=1$，中点 $c$ 也是 1，塞不进两个极限中间，两列分不到 $c$ 的两边。' }
      ],
      grab: { p: 'c', at: v => [25.6, v.c], range: [.08, 1.22], set: (x, y) => y },
      draw(g, v, H) {
        H.axis(g, { marks: [] }); H.t(g, 0, 0, '0', { dx: -8, dy: 0, al: 'r', c: 'ink2' });
        if (v.one > .01) {
          const N = Nc(v.c), e = P - v.c; H.rect(g, 0, v.c, g.x1, g.y1, { c: 'main', fill: .1, line: false, a: v.one * (1 - v.gap) });
          if (v.gap > .01) { H.rect(g, 0, v.c, g.x1, P + e, { c: 'main', fill: .18, line: false, a: v.gap }); H.seg(g, 0, P + e, g.x1, P + e, { c: 'main', w: 1.5, a: v.gap }); H.arrow(g, .4, P, .4, v.c, { c: 'main', a: v.gap }); H.t(g, 0, (P + v.c) / 2, 'ε', { c: 'main', dx: -8, al: 'r', size: 18, a: v.gap }); }
          level(g, H, P, 'a', { a: v.one }); H.seg(g, 0, v.c, g.x1, v.c, { c: 'main', w: 2.4, a: v.one }); H.t(g, 0, v.c, 'c', { dx: -8, al: 'r', c: 'main', size: 18, a: v.one });
          gate(g, H, N, { a: v.one, top: g.y1 }); dots(g, H, f, { n: 27, a: v.one, col: n => n > N ? 'main' : 'ink', r: 4.6 }); H.dot(g, 25.6, v.c, { c: 'main', r: 9, a: v.one * v.hand });
        }
        if (v.neg > .01) { const q = v.neg, a = -.62; belt(g, H, a, .6, { a: q, edge: 0 }); dots(g, H, n => .12 + 2.2 * Math.abs(C(1.9 * n)) / Math.pow(n, .5) + .12 * (1 + C(2.7 * n)), { n: 27, a: q }); H.t(g, 13, .95, 'x_n ≥ 0', { al: 'l', a: q, size: 18, dy: -20 }); }
        if (v.two > .01) {
          const q = v.two, c = (v.a + v.b) / 2, d = Math.abs(v.a - v.b) / 2; H.rect(g, 0, v.a - d, g.x1, v.a + d, { c: 'ink', fill: .1, line: false, a: q * v.bands }); H.rect(g, 0, v.b - d, g.x1, v.b + d, { c: 'sec', fill: .17, line: false, a: q * v.bands });
          const X = n => v.a + 2.1 * u(n), Y = n => v.b + 2.1 * t(n), up = v.a > v.b ? 1 : -1, N = last(n => (X(n) - c) * up <= 0 || (Y(n) - c) * up >= 0);
          level(g, H, v.a, 'a', { c: 'ink', a: q, w: 1.3 }); level(g, H, v.b, 'b', { c: 'sec', a: q, w: 1.3 }); H.seg(g, 0, c, g.x1, c, { c: 'main', w: 2.6, a: q }); H.t(g, 0, c, 'c', { dx: -8, al: 'r', c: 'main', size: 18, a: q });
          gate(g, H, N, { a: q }); dots(g, H, X, { n: 27, a: q, r: 4.4 }); dots(g, H, Y, { n: 27, c: 'sec', a: q, r: 4.4 });
          H.t(g, 27, v.a, 'x_n', { al: 'r', dy: v.a > v.b ? -17 : 17, a: q }); H.t(g, 27, v.b, 'y_n', { al: 'r', dy: v.a > v.b ? 17 : -17, c: 'sec', a: q });
        }
        if (v.alt > .01) { const h = n => (n % 2 ? -1 : 1) / n; H.fn(g, x => 1.0 * 2.3 / x, { from: .75, c: 'muted', w: 1.2, dash: true, a: v.alt }); H.fn(g, x => -1.0 * 2.3 / x, { from: .75, c: 'muted', w: 1.2, dash: true, a: v.alt }); dots(g, H, n => 2.3 * h(n), { n: 27, a: v.alt, r: 4.8, col: n => n % 2 ? 'bad' : 'ink' }); H.t(g, 6, 1.5, 'x_n = (−1)^n/n', { a: v.alt, size: 18 }); }
        if (v.same > .01) { const k = 2.1, q = v.same; level(g, H, k, '1', { c: 'sec', a: q }); dots(g, H, n => k * (1 - 1 / n), { n: 27, a: q, c: 'bad', r: 4.6 }); dots(g, H, () => k, { n: 27, c: 'sec', a: q, r: 4.4 }); H.t(g, 13, k, 'y_n = 1', { c: 'sec', dy: -18, a: q }); H.t(g, 8, 1.2, 'x_n = 1 − 1/n', { c: 'bad', a: q }); }
      }
    };
  }

  /* 四则运算：两列叠起来、相乘、相除；一台竖直镜头 oy + sy·y */
  {
    const A = 2, B = .7, wx = [-1, -.45, .8, .15, -.5, .35], wy = [.9, -1, .5, -.72, .28, -.4];
    const X = n => A + .9 * (n <= 6 ? wx[n - 1] * (n > 2 ? .8 : 1) : .95 * C(2.1 * n) / Math.pow(n, .75)), W = n => n <= 6 ? wy[n - 1] : .9 * C(1.7 * n) / Math.pow(n, .75);
    const three = [n => 1.15 + .5 * C(2.2 * n) / n, n => .85 + .45 * C(1.5 * n + 1) / n, n => .8 + .4 * C(2.7 * n + 2) / n];
    F['thm-seq-arith'] = {
      view: { x: [-3.6, 21.4], y: [-.68, 3.95] },
      base: { oy: 0, sy: 1, ya: .24, seq: 1, res: 0, op: 0, lev: 1, sum: 0, eps: .22, box: 0, ex: .42, ey: .16, inv: 0, away: 0, rec: 0, pile: 0, k: 3, zero: 0, jump: 0, many: 0, names: 1 },
      scenes: {
        find: { p: { res: 1 }, ms: 900, say: '拨一下运算，看黄点停在哪条线上', knob: { p: 'op', min: 0, max: 2, step: 1, label: x => ['相加', '相乘', '相除'][Math.round(x)] }, read: v => ['$x_n+y_n$ 停在 $a+b$', '$x_ny_n$ 停在 $ab$', '$\\frac{x_n}{y_n}$ 停在 $\\frac ab$，靠的是 $b\\ne0$'][Math.round(v.op)] },
        sum: { from: { sum: 0 }, p: { res: 1, sum: 1, names: 0 }, ms: 1000, say: '误差各小于 $\\varepsilon$，加起来小于 $2\\varepsilon$' },
        prod: { from: { ex: .95, ey: .42 }, p: { seq: 0, lev: 0, box: 1, ex: .34, ey: .13 }, ms: 1900, say: '多出来的面积是两条边，都越来越薄' },
        away: { p: { ya: .62, oy: 0, sy: 2.7, away: 1, lev: 0, names: 0 }, ms: 1000, say: '过了 $N_0$，分母全在 $b/2$ 上面，离 0 远远的' },
        rec: { from: { rec: 0 }, p: { seq: 0, lev: 0, rec: 1 }, ms: 1000, say: '$b/2$ 右边曲线不陡，倒数的误差压得住' },
        quot: { from: { ex: .95, ey: .42 }, p: { seq: 0, lev: 0, box: 1, inv: 1, ex: .34, ey: .13 }, ms: 1700, say: '把 $\\frac1{y_n}$ 当成第二条边，再算一次乘积' },
        pile: { from: { pile: 1, k: 2 }, p: { seq: 0, lev: 0, pile: 1, k: 3 }, ms: 1500, say: '两列会了，再摞一列上去，还是两列相加' },
        zero: { p: { seq: 0, lev: 0, zero: 1 }, ms: 900, say: '$x_n$、$y_n$ 都贴在 0 上，商是 1、2、3…' },
        jump: { p: { seq: 0, lev: 0, jump: 1, oy: 1.75, sy: 1.25 }, ms: 900, say: '$y_n$ 上下跳，乘积跟着跳，停不下来' },
        many: { p: { seq: 0, lev: 0, many: 1 }, ms: 900, say: '第 $n$ 列切成 $n$ 块，每块变薄，总高不变' }
      },
      at: { stmt: 'find', 'step-0': 'sum', 'step-1': 'prod', 'step-2': 'away', 'step-3': 'rec', 'step-4': 'quot', 'step-5': 'pile' },
      conds: [
        { scene: 'zero', breaks: 'step-2', why: '$b=0$ 时 $\\frac b2$ 也是 0，推不出分母离 0 还有一段距离。' },
        { scene: 'jump', breaks: 'step-0', why: '$y_n$ 一直在 $-1$ 和 1 之间跳，没有极限 $b$，$N_2$ 根本找不到。' },
        { scene: 'many', breaks: 'step-5', why: '归纳只走得到固定的 $k$ 个。这里第 $n$ 步有 $n$ 个，个数跟着 $n$ 涨，哪个 $k$ 都管不住。' }
      ],
      draw(g, v, H) {
        const q = y => v.oy + v.sy * y, Y = n => B + v.ya * W(n), flat = 1 - Math.max(v.box, v.rec);
        H.axis(g, { y: q(0), marks: [], a: flat }); H.t(g, 0, q(0), '0', { dx: -8, al: 'r', c: 'ink2', a: flat * (1 - v.pile) * (1 - v.many) });
        if (v.seq > .01) {
          const op = Math.round(v.op), R = n => op === 0 ? X(n) + Y(n) : op === 1 ? X(n) * Y(n) : X(n) / Y(n), L = [A + B, A * B, A / B][op], ab = v.seq * v.lev;
          if (v.sum > .01) { const e = v.eps; H.rect(g, 0, A - e, g.x1, A + e, { c: 'ink', fill: .13, line: false, a: v.sum }); H.rect(g, 0, B - e, g.x1, B + e, { c: 'sec', fill: .24, line: false, a: v.sum }); H.rect(g, 0, L - 2 * e, g.x1, L + 2 * e, { c: 'main', fill: .2, line: false, a: v.sum }); gate(g, H, last(n => Math.abs(X(n) - A) >= e || Math.abs(Y(n) - B) >= e), { a: v.sum }); H.t(g, 16.5, B + e, 'ε', { c: 'sec', dy: -11, a: v.sum }); H.t(g, 11.5, A - e, 'ε', { dy: 12, a: v.sum }); H.t(g, 16.5, L + 2 * e, '2ε', { c: 'main', dy: -11, a: v.sum }); }
          level(g, H, q(A), 'a', { c: 'ink', w: 1.3, a: ab }); level(g, H, q(B), 'b', { c: 'sec', w: 1.3, a: v.seq * Math.max(v.lev, v.away) }); level(g, H, q(L), ['a+b', 'ab', 'a/b'][op], { a: v.res * v.seq, w: 2, dy: op === 1 ? 2 : 0 });
          if (v.away > .01) { H.rect(g, 0, q(B / 2), g.x1, g.y1, { c: 'main', fill: .12, line: false, a: v.away }); H.seg(g, 0, q(B / 2), g.x1, q(B / 2), { c: 'main', w: 2.4, a: v.away }); H.t(g, 0, q(B / 2), 'b/2', { dx: -8, al: 'r', c: 'main', a: v.away }); gate(g, H, last(n => Y(n) <= B / 2), { s: 'N_0', a: v.away }); H.t(g, 12, q(B), 'y_n', { c: 'sec', dy: -24, a: v.away }); }
          dots(g, H, n => q(X(n)), { n: 21, a: ab, r: 4.2 }); dots(g, H, n => q(Y(n)), { n: 21, c: 'sec', a: v.seq, r: 4.2 }); dots(g, H, n => q(R(n)), { n: 21, c: 'main', a: v.seq * v.res, r: 5 });
          H.t(g, 21, q(A), 'x_n', { al: 'r', dy: op === 1 ? -16 : 18, a: ab * v.names }); H.t(g, 21, q(B), 'y_n', { al: 'r', dy: -17, c: 'sec', a: ab * v.names });
        }
        if (v.box > .01) { // 面积：a×b 外面多出两条边
          const o = v.box, x0 = 2.2, y0 = .12, w = A * 4.1, h = 2.25, dx = v.ex * 4.1, dy = v.ey * 4.2, s = v.inv > .5 ? '1/b' : 'b';
          H.rect(g, x0, y0, x0 + w, y0 + h, { c: 'ink', fill: .1, a: o, w: 1.8 }); H.rect(g, x0 + w, y0, x0 + w + dx, y0 + h, { c: 'main', fill: .4, a: o, w: 1.4 }); H.rect(g, x0, y0 + h, x0 + w + dx, y0 + h + dy, { c: 'sec', fill: .45, a: o, w: 1.4 });
          H.t(g, x0 + w / 2, y0, 'a', { dy: 15, al: 'c', a: o, size: 19 }); H.t(g, x0, y0 + h / 2, s, { dx: -9, al: 'r', a: o, size: 19 }); H.t(g, x0 + w / 2, y0 + h / 2, v.inv > .5 ? 'a/b' : 'ab', { al: 'c', a: o, size: 20 });
          H.t(g, x0 + w + dx, y0 + h / 2, v.inv > .5 ? '(x_n−a)/b' : 'b(x_n−a)', { dx: 10, c: 'main', a: o }); H.t(g, x0 + w + dx, y0 + h + dy / 2, v.inv > .5 ? 'x_n(1/y_n−1/b)' : 'x_n(y_n−b)', { dx: 10, c: 'sec', a: o });
        }
        if (v.rec > .01) { // u = 1/y，横轴上 b 旁边一小段变成纵轴上 1/b 旁边一小段
          const o = v.rec, kx = 11, ky = 1.3, x0 = .6, m = y => x0 + kx * y, e = .13, f = x => ky * kx / (x - x0); H.axis(g, { marks: [], a: o }); H.seg(g, x0, 0, x0, g.y1, { c: 'muted', w: 1.3, a: o }); H.t(g, x0, 0, '0', { dy: 17, al: 'c', c: 'ink2', a: o });
          H.rect(g, x0, g.y0 + .68, m(B / 2), g.y1, { c: 'muted', fill: .22, line: false, a: o }); H.rect(g, m(B - e), 0, m(B + e), f(m(B)), { c: 'sec', fill: .3, line: false, a: o }); H.rect(g, x0, f(m(B + e)), m(B), f(m(B - e)), { c: 'main', fill: .3, line: false, a: o });
          H.fn(g, f, { from: x0 + .5, a: o, w: 3.2 }); H.dot(g, m(B), f(m(B)), { c: 'main', r: 5.5, a: o }); H.seg(g, m(B / 2), 0, m(B / 2), g.y1, { c: 'ink2', dash: true, a: o }); H.t(g, m(B / 2), 0, 'b/2', { dy: 17, al: 'c', a: o }); H.t(g, m(B), 0, 'b', { dy: 17, al: 'c', c: 'sec', a: o }); H.t(g, x0, f(m(B)), '1/b', { dx: -8, al: 'r', c: 'main', a: o }); H.t(g, 15, f(15), 'u = 1/y', { dy: -22, a: o });
        }
        if (v.pile > .01) { const o = v.pile, cs = ['ink', 'sec', 'main']; level(g, H, 2.8, '极限', { a: o * Math.max(0, v.k - 2) }); H.axis(g, { marks: [], a: o }); for (let n = 1; n <= 20; n++) { let y = 0; three.forEach((f, i) => { const h = f(n), on = i < 2 ? 1 : v.k - 2, lift = (1 - on) * 1.6; H.rect(g, n - .36, y + lift, n + .36, y + h + lift, { c: cs[i], fill: i ? .75 : .55, line: false, a: o * on }); y += h + .02; }); } }
        if (v.zero > .01) { const o = v.zero, k = .19; dots(g, H, n => k / n, { n: 21, a: o }); dots(g, H, n => k / n / n, { n: 21, c: 'sec', a: o }); dots(g, H, n => k * n, { n: 21, c: 'bad', a: o, r: 5 }); H.t(g, 9.5, 2.9, 'x_n/y_n = n', { c: 'bad', al: 'r', a: o, size: 19 }); H.t(g, 15, .1, 'x_n = 1/n，y_n = 1/n^2', { dy: 18, al: 'c', a: o, size: 16 }); }
        if (v.jump > .01) { const o = v.jump, s = n => n % 2 ? -1 : 1; H.t(g, 0, q(1), '1', { dx: -8, al: 'r', c: 'ink2', a: o }); H.t(g, 0, q(-1), '−1', { dx: -8, al: 'r', c: 'ink2', a: o }); for (let n = 1; n < 21; n++) H.seg(g, n, q(s(n)), n + 1, q(-s(n)), { c: 'bad', w: 1.4, a: o * .55 }); dots(g, H, () => q(1), { n: 21, a: o, r: 3.4 }); dots(g, H, n => q(s(n)), { n: 21, a: o, c: 'bad', r: 5 }); H.t(g, 21, q(1), 'x_n = 1', { al: 'r', dy: -17, a: o }); H.t(g, 11, q(-1), 'x_ny_n = (−1)^n', { al: 'c', dy: 18, c: 'bad', a: o }); }
        if (v.many > .01) { const o = v.many, h = 3.0; H.axis(g, { marks: [], a: o }); H.seg(g, 0, h, g.x1, h, { c: 'bad', w: 2.4, a: o }); H.t(g, 0, h, '1', { dx: -8, al: 'r', c: 'bad', a: o, size: 19 }); H.t(g, 0, 0, '0', { dx: -8, al: 'r', c: 'ink2', a: o }); for (let n = 1; n <= 20; n++) { for (let i = 0; i < n; i++) H.rect(g, n - .4, h * i / n, n + .4, h * (i + 1) / n, { c: 'ink', fill: i % 2 ? .3 : .55, line: false, a: o }); } H.t(g, 10.5, h, '每块 1/n，一共 n 块', { al: 'c', dy: -18, a: o }); H.t(g, 1, 0, 'n=1', { dy: 17, al: 'c', size: 15, c: 'ink2', a: o }); H.t(g, 20, 0, 'n=20', { dy: 17, al: 'c', size: 15, c: 'ink2', a: o }); }
      }
    };
  }

  /* 极限唯一：两条带子 */
  {
    const a = .92, b = 2.28, d = (b - a) / 2, f = n => a + 1.75 * C(2 * n - 3.4) / Math.pow(n, .75), n1 = e => last(n => Math.abs(f(n) - a) >= e);
    F['thm-seq-unique'] = {
      view: { x: [-3.4, 27.4], y: [-.6, 3.45] },
      base: { eps: .45, N: 1, ghost: 0, pick: 0, hand: 0, edge: 0, dim: 0 },
      scenes: {
        find: { from: { eps: 1.2 }, p: { eps: .5, hand: 1 }, ms: 2200, drag: true, say: '把带子压窄，看点进得了几条', read: v => v.eps < d ? '两条带子分开了，后面的点只进得了 $a$ 这条' : '两条带子还叠着，点能同时占两条' },
        half: { p: { eps: d, N: 0, edge: 1, dim: .7 }, ms: 1200, say: '取 $\\varepsilon$ 是间距的一半，两条带子刚好挨上' },
        both: { from: { ghost: 0 }, p: { eps: d, ghost: 1 }, ms: 1000, say: '过了 $N$，同一个 $x_n$ 要同时待在两条里' },
        clash: { from: { pick: 0 }, p: { eps: d, pick: 1, dim: 1 }, ms: 1400, say: '两段都不到 $\\varepsilon$，接不上，$x_n$ 没地方放' }
      },
      at: { stmt: 'find', 'step-0': 'half', 'step-1': 'both', 'step-2': 'clash' },
      grab: { p: 'eps', at: v => [25.6, a + v.eps], range: [.14, 1.3], set: (x, y) => y - a },
      draw(g, v, H) {
        const N = n1(v.eps), m = 15; H.axis(g, { marks: [] });
        belt(g, H, b, v.eps, { c: 'sec', s: 'b', edge: 0 }); belt(g, H, a, v.eps, { edge: 0 });
        if (v.edge > .01) [[a, 'main', 1], [b, 'sec', -1]].forEach(q => { H.arrow(g, 13, q[0], 13, q[0] + q[2] * v.eps, { c: q[1], a: v.edge }); H.t(g, 13, q[0] + q[2] * v.eps / 2, 'ε', { c: q[1], dx: 9, size: 19, a: v.edge }); });
        gate(g, H, N, { a: v.N }); dots(g, H, f, { n: 27, a: 1 - .8 * v.dim, col: n => n > N ? 'main' : 'ink', r: 4.6 });
        if (v.ghost > .01) {  for (let n = N + 1; n <= 27; n++) H.dot(g, n, b + .9 * d * C(1.9 * n) / Math.pow(n - N, .4), { hollow: true, c: 'sec', r: 4.6, a: v.ghost }); H.t(g, 15, b + d, '也得在这里', { al: 'c', dy: -14, c: 'sec', a: v.ghost }); }
        if (v.pick > .01) { const L = .84 * v.eps * v.pick; H.seg(g, m, 0, m, g.y1, { c: 'ink2', dash: true, a: v.pick }); H.t(g, m, 0, 'n', { dy: 17, al: 'c', size: 18, a: v.pick }); H.arrow(g, m, a, m, a + L, { c: 'main', w: 5, z: 13, a: v.pick }); H.arrow(g, m, b, m, b - L, { c: 'sec', w: 5, z: 13, a: v.pick }); H.t(g, m, a + L / 2, '|x_n−a| < ε', { c: 'main', dx: 12, a: v.pick }); H.t(g, m, b - L / 2, '|x_n−b| < ε', { c: 'sec', dx: 12, a: v.pick }); H.t(g, m, a + d, 'x_n ?', { al: 'r', dx: -12, size: 19, a: v.pick }); }
        H.dot(g, 25.6, a + v.eps, { c: 'main', r: 9, a: v.hand });
      }
    };
  }

  /* 有界性：头有限个，尾巴归带子管 */
  {
    const a = 1, head = [1.9, -1.3, 0, -.7, 2.6, 2.25], f = (n, h) => n === 3 ? h : n <= 6 ? head[n - 1] : a + 1.6 * C(2.2 * n) / Math.pow(n, .6), N = last(n => Math.abs(f(n, 3) - a) >= 1);
    F['thm-seq-bounded'] = {
      view: { x: [-3.4, 27.4], y: [-3.6, 3.75] },
      base: { h: -2.7, belt: 0, tail: 0, M: 0, hand: 0, N: 1 },
      scenes: {
        find: { from: { h: -.6 }, p: { h: -2.7, M: 1, hand: 1, belt: .8 }, ms: 1800, drag: true, say: '把 $x_3$ 拖高拖低，看 $M$ 怎么跟', read: v => { const M = Math.max(...[1, 2, 3, 4, 5, 6].map(n => Math.abs(f(n, v.h))), 2); return '$M=' + M.toFixed(2) + '$，' + (M > Math.abs(v.h) + .001 ? '这会儿不归 $x_3$ 管' : '就是 $|x_3|$') + '，全部点都在里面'; } },
        belt: { from: { belt: 0 }, p: { belt: 1 }, ms: 900, say: '取 $\\varepsilon=1$，过了 $N$ 尾巴全在带子里' },
        tail: { p: { belt: .5, tail: 1 }, ms: 900, say: '尾巴的高度都不超过 $|a|+1$' },
        all: { from: { M: 0 }, p: { belt: .35, tail: .7, M: 1 }, ms: 1300, say: '头上只有 $N$ 个，和 $|a|+1$ 比，最大的当 $M$' }
      },
      at: { stmt: 'find', 'step-0': 'belt', 'step-1': 'tail', 'step-2': 'all' },
      grab: { p: 'h', at: v => [3, v.h], range: [-3.3, 3.3], set: (x, y) => y },
      draw(g, v, H) {
        const M = Math.max(2, ...[1, 2, 3, 4, 5, 6].map(n => Math.abs(f(n, v.h)))), o = g.y1 + (M - g.y1) * v.M; H.axis(g, { marks: [] });
        H.rect(g, 0, 0, g.x1, 2, { c: 'sec', fill: .2, line: false, a: v.belt }); level(g, H, a, 'a', { c: 'sec', a: Math.max(.6, v.belt) });
        H.seg(g, 0, 2, g.x1, 2, { c: 'sec', w: 2.4, a: v.tail }); H.seg(g, 0, -2, g.x1, -2, { c: 'sec', w: 2.4, a: v.tail }); H.t(g, 0, 2, '|a|+1', { c: 'sec', dx: -6, dy: 2, al: 'r', size: 14.5, a: v.tail });
        [1, -1].forEach(k => { H.seg(g, 0, k * o, g.x1, k * o, { c: 'main', w: 2.8, a: v.M }); H.t(g, 0, k * o, k > 0 ? 'M' : '−M', { dx: -8, al: 'r', c: 'main', size: 18, a: v.M }); });
        gate(g, H, N, { a: v.N, top: 3.2 }); dots(g, H, n => f(n, v.h), { n: 27, r: 4.6, col: n => n > N ? 'sec' : 'ink' }); H.dot(g, 3, v.h, { r: 9, a: v.hand }); H.t(g, 3, v.h, 'x_3', { dx: 13, dy: v.h > 0 ? 6 : 2, a: v.hand });
      }
    };
  }

  /* 子数列：挑出来，往左挪，排成新的一列 */
  {
    const idx = [2, 5, 8, 11, 12, 15, 17, 20, 21, 24, 26], a = 1.5, f = n => a + 1.25 * C(2.4 * n + 1) / Math.pow(n, .66), Nn = e => last(n => Math.abs(f(n) - a) >= e), has = n => idx.indexOf(n) >= 0;
    const pick = (g, H, v, o) => { // 挑中的点从第 n_k 格滑到第 k 格
      idx.forEach((n, i) => { const x = n + (i + 1 - n) * v.sq; H.seg(g, x, 0, x, f(n), { c: 'main', w: 1.4, dash: true, a: o * .7 }); H.dot(g, x, f(n), { c: 'main', r: 5.4, a: o }); });
    };
    F['def-subsequence'] = {
      view: { x: [-.6, 27.4], y: [-.62, 3.05] }, base: { sq: 0 },
      scenes: { find: { p: { sq: 0 }, say: '拨到头，看挑出来的几项怎么重新排队', knob: { p: 'sq', min: 0, max: 1, step: .01, label: x => x < .02 ? '原来的位置' : x > .98 ? '新的一列' : '往左挪' }, read: v => v.sq > .98 ? '$x_{n_k}$ 现在排第 $k$，先后次序一点没乱' : '只往左挪，谁也没有插队' } }, at: { stmt: 'find' },
      draw(g, v, H) {
        H.axis(g, { marks: [] }); dots(g, H, f, { n: 27, r: 4.2, al: n => has(n) ? 0 : 1 - .75 * v.sq }); pick(g, H, v, 1);
        const lab = Math.abs(v.sq - .5) * 2, near = v.sq > .5; idx.slice(0, near ? 6 : 4).forEach((n, i) => { const x = n + (i + 1 - n) * v.sq; H.t(g, x, 0, near ? String(i + 1) : 'n_' + (i + 1), { dy: 17, al: 'c', c: 'main', a: lab }); });
        H.t(g, 17, 2.75, near ? '第 k 项是 x_n' : '黄的是挑中的', { al: 'c', c: 'main', a: lab }); if (near) H.t(g, 17, 2.75, 'k', { dx: 46, dy: 7, size: 11, c: 'main', a: lab });
      }
    };
    F['thm-subseq'] = {
      view: { x: [-3.4, 27.4], y: [-.62, 3.05] },
      base: { sq: 0, eps: .4, one: 1, belt: 1, N: 1, hand: 0, kk: 0, two: 0, stuck: 0, all: 1 },
      scenes: {
        find: { from: { eps: 1.2 }, p: { eps: .4, hand: 1 }, ms: 2000, drag: true, say: '压窄带子，看黄点有没有漏在外面的', read: v => { const N = Nn(v.eps), k = idx.filter(n => n <= N).length; return '过了 $N=' + N + '$，白点黄点全在带子里'; } },
        left: { from: { sq: 0 }, p: { sq: 1, belt: 0, N: 0, kk: 1, all: .25 }, ms: 2200, say: '重新排队只会往左挪，所以 $n_k\\ge k$' },
        gate: { from: { sq: 1 }, p: { sq: 1, eps: .4, all: .12 }, ms: 900, say: '门槛照搬：$k>N$ 时 $n_k>N$，早进带子了' },
        two: { p: { one: 0, two: 1 }, ms: 1000, say: '两拨各奔一处，整列就没有极限' },
        stuck: { from: { stuck: 0 }, p: { one: 0, stuck: 1 }, ms: 1000, say: '反复抽第一项，抽出来的停在 1' }
      },
      at: { stmt: 'find', 'step-0': 'left', 'step-1': 'gate', 'step-2': 'two' },
      conds: [{ scene: 'stuck', breaks: 'step-0', why: '$n_k$ 恒为 1，$k=2$ 时 $n_k\\ge k$ 就不成立，后面照搬门槛 $K=N$ 也就不作数。' }],
      grab: { p: 'eps', at: v => [25.6, a + v.eps], range: [.14, 1.3], set: (x, y) => y - a },
      draw(g, v, H) {
        H.axis(g, { marks: [] });
        if (v.one > .01) {
          const N = Nn(v.eps); H.rect(g, 0, a - v.eps, g.x1, a + v.eps, { c: 'sec', fill: .22, line: false, a: v.one * v.belt }); level(g, H, a, 'a', { c: 'sec', a: v.one }); [1, -1].forEach(k => H.seg(g, 0, a + k * v.eps, g.x1, a + k * v.eps, { c: 'sec', w: 1.5, a: v.one * v.belt }));
          gate(g, H, N, { a: v.one * v.N }); dots(g, H, f, { n: 27, r: 4.2, a: v.one * v.all, al: n => has(n) && v.sq < .02 ? 0 : 1 }); pick(g, H, v, v.one);
          if (v.kk > .01) [1, 2, 3, 4, 5].forEach(k => H.t(g, k, 0, String(k), { dy: 17, al: 'c', c: 'main', a: v.kk * v.one })), H.t(g, 18, 0, 'k', { dy: 17, al: 'c', c: 'main', a: v.kk * v.one });
          H.dot(g, 25.6, a + v.eps, { c: 'sec', r: 9, a: v.hand * v.one });
        }
        if (v.two > .01) { const o = v.two, h = n => (n % 2 ? .75 : 2.2) + .7 * C(2 * n) / n; level(g, H, 2.2, 'b', { c: 'main', a: o }); level(g, H, .75, 'c', { c: 'sec', a: o }); dots(g, H, h, { n: 27, r: 4.8, a: o, col: n => n % 2 ? 'sec' : 'main' }); }
        if (v.stuck > .01) { const o = v.stuck, k = 2.35; level(g, H, k, '1', { c: 'bad', a: o }); H.t(g, 0, 0, '0', { dx: -8, al: 'r', c: 'ink2', a: o }); dots(g, H, n => k / n, { n: 27, r: 4.2, a: o }); dots(g, H, () => k, { n: 27, r: 5, c: 'bad', a: o }); H.t(g, 14, k, '1, 1, 1, …', { c: 'bad', dy: -18, al: 'c', a: o }); H.t(g, 7, .8, 'x_n = 1/n', { a: o }); }
      }
    };
  }

  /* 数列：平面上的点列，压到左边就是数轴上的几个数 */
  F['def-sequence'] = {
    view: { x: [-4.2, 21.4], y: [-1.75, 1.75] }, base: { n: 20, j: 0 },
    scenes: { find: { from: { n: 1 }, p: { n: 20 }, ms: 2000, say: '右边一项一个点，压到左边只剩两个数', knob: { p: 'n', min: 1, max: 20, step: 1, label: x => '前 ' + Math.round(x) + ' 项' }, read: v => '已经有 ' + Math.round(v.n) + ' 项，左边还是' + (v.n < 1.5 ? '一个数' : '两个数') } }, at: { stmt: 'find' },
    draw(g, v, H) {
      const N = Math.round(v.n), f = n => n % 2 ? 1 : -1, x0 = -1.6; H.axis(g, { marks: [] }); H.seg(g, x0, g.y0 + .1, x0, g.y1 - .1, { c: 'ink2', w: 1.6 });
      for (let n = 1; n <= N; n++) H.seg(g, x0, f(n), n, f(n), { c: 'main', w: 1.1, dash: true, a: .55 }); dots(g, H, f, { n: N, r: 5 });
      H.dot(g, x0, 1, { c: 'main', r: 7 }); H.t(g, x0, 1, '1', { dx: -11, al: 'r', c: 'main', size: 18 }); if (N > 1) { H.dot(g, x0, -1, { c: 'main', r: 7 }); H.t(g, x0, -1, '−1', { dx: -11, al: 'r', c: 'main', size: 18 }); }
      [1, 2, 3, 4].forEach(n => n <= N && H.t(g, n, f(n), 'x_' + n, { dy: n % 2 ? -17 : 17, al: 'c', size: 16 })); H.t(g, g.x1, 0, 'n', { dx: -10, dy: 15, al: 'r', c: 'ink2' });
    }
  };

  /* 邻域刻画：只数带子外面有几个 */
  {
    const a = 1.42, f = n => a + 1.35 * C(2.4 * n + .4) / Math.pow(n, .6), out = e => { let c = 0; for (let n = 1; n < 900; n++) if (Math.abs(f(n) - a) >= e) c++; return c; };
    F['prop-s11-nbhd'] = {
      view: { x: [-3.2, 27.4], y: [-.6, 2.95] }, base: { eps: .45, one: 1, N: 0, no: 0, hand: 0 },
      scenes: {
        find: { from: { eps: 1.3 }, p: { eps: .45, hand: 1 }, ms: 2000, drag: true, say: '压窄带子，数数外面有几个黄点', read: v => '带子外面有 ' + out(v.eps) + ' 个点，数得完' },
        left: { p: { eps: .45, N: 1 }, ms: 800, say: '外面的下标都不超过 $N$，至多 $N$ 个' },
        right: { from: { N: 0 }, p: { eps: .3, N: 1 }, ms: 1300, say: '外面只有有限个，最靠右的那个就当 $N$' },
        no: { from: { no: 0 }, p: { one: 0, no: 1 }, ms: 900, say: '不收敛：有一条带子，外面的点数不完' }
      },
      at: { stmt: 'find', 'step-0': 'left', 'step-1': 'right', 'step-2': 'no' },
      grab: { p: 'eps', at: v => [25.6, a + v.eps], range: [.2, 1.3], set: (x, y) => y - a },
      draw(g, v, H) {
        H.axis(g, { marks: [] }); const o = v.one, e = v.eps; belt(g, H, a, e, { c: 'sec', a: o, edge: 0 }); gate(g, H, last(n => Math.abs(f(n) - a) >= e), { a: o * v.N }); dots(g, H, f, { n: 27, a: o, r: 5, col: n => Math.abs(f(n) - a) >= e ? 'main' : 'ink' }); H.dot(g, 25.6, a + e, { c: 'sec', r: 9, a: o * v.hand }); H.t(g, 16, a + e, 'U(a, ε)', { c: 'sec', dy: -14, a: o });
        if (v.no > .01) { const h = n => a + (n % 2 ? -1 : 1) * (.95 + .3 / n); belt(g, H, a, .5, { c: 'sec', a: v.no, e: 'ε_0' }); dots(g, H, h, { n: 27, a: v.no, r: 5, c: 'main' }); }
      }
    };
  }

  /* 几何数列 */
  {
    F['prop-s11-qn'] = {
      view: { x: [-3.2, 30.6], y: [-.2, 1.2] },
      base: { q: .85, eps: .1, belt: 1, std: 1, up: 0, one: 0, var: 0, N: 1 },
      scenes: {
        find: { from: { q: .55 }, p: { q: .85 }, ms: 1800, say: '拨 $q$：越靠近 1 掉得越慢，照样掉进带子', knob: { p: 'q', min: .3, max: .98, step: .01, label: x => 'q = ' + x.toFixed(2) }, read: v => { const N = Math.max(1, Math.ceil(Math.log(.1) / Math.log(v.q)) - 1); return '$q=' + v.q.toFixed(2) + '$：第 ' + (N + 1) + ' 项起全都小于 0.1'; } },
        up: { from: { up: 0 }, p: { up: 1, belt: 0, N: 0 }, ms: 1000, say: '伯努利给的盖子 $\\frac1{nh}$ 一直压在上面' },
        gate: { p: { up: 1, eps: .22, N: 2 }, ms: 1000, say: '盖子掉进带子，下面的 $q^n$ 早就进来了' },
        one: { p: { std: 0, one: 1, belt: 0, N: 0 }, ms: 900, say: '$q=-1$：来回跳，一点没缩' },
        var: { p: { std: 0, var: 1, belt: 0, N: 0 }, ms: 900, say: '底数跟着 $n$ 往 1 挪，乘多少次都掉不下来' }
      },
      at: { stmt: 'find', 'step-1': 'up', 'step-2': 'gate' },
      conds: [{ scene: 'one', breaks: 'step-1', why: '$|q|=1$ 时 $\\frac1{|q|}=1$，$h$ 只能是 0，盖子 $\\frac1{nh}$ 没有了。' }, { scene: 'var', breaks: 'step-2', why: '$h$ 跟着 $n$ 变成 $\\frac1{n^2-1}$，$nh$ 自己都趋于 0，$N>\\frac1{h\\varepsilon}$ 定不下来。' }],
      draw(g, v, H) {
        const h = 1 / v.q - 1, o = v.std; H.axis(g, { marks: [], a: 1 - v.one }); H.t(g, 0, 0, '0', { dx: -8, al: 'r', c: 'ink2', a: 1 - v.one });
        H.rect(g, 0, 0, g.x1, v.eps, { c: 'sec', fill: .3, line: false, a: v.belt * o }); H.seg(g, 0, v.eps, g.x1, v.eps, { c: 'sec', w: 1.8, a: v.belt * o }); H.t(g, 0, v.eps, 'ε', { dx: -8, dy: -3, al: 'r', c: 'sec', size: 18, a: v.belt * o });
        H.fn(g, x => 1 / (x * h), { from: .5, c: 'third', w: 2.4, a: v.up * o }); H.t(g, 12.5, 1 / (12.5 * h), '1/(nh)', { c: 'third', dx: 8, dy: -18, a: v.up * o });
        const N = v.N > 1.5 ? Math.ceil(1 / (h * v.eps)) : last(n => Math.pow(v.q, n) >= v.eps); if (N < 30) gate(g, H, N, { a: Math.min(1, v.N) * o, top: 1.1 });
        dots(g, H, n => Math.pow(v.q, n), { n: 30, c: 'main', a: o, r: 5 }); H.t(g, 3.2, Math.pow(v.q, 3), 'q^n', { c: 'main', dx: 6, dy: -20, size: 19, a: o * (v.up < .5 ? 1 : 0) });
        if (v.one > .01) { const m = .5, k = .38, t = n => m + (n % 2 ? -k : k); H.seg(g, 0, m, g.x1, m, { c: 'muted', w: 1.3, a: v.one }); [[m + k, '1'], [m, '0'], [m - k, '−1']].forEach(q => H.t(g, 0, q[0], q[1], { dx: -8, al: 'r', c: 'ink2', a: v.one })); for (let n = 1; n < 30; n++) H.seg(g, n, t(n), n + 1, t(n + 1), { c: 'bad', w: 1.4, a: v.one * .5 }); dots(g, H, t, { n: 30, c: 'bad', a: v.one, r: 5 }); }
        if (v.var > .01) { H.seg(g, 0, 1, g.x1, 1, { c: 'ink2', dash: true, a: v.var }); H.t(g, 0, 1, '1', { dx: -8, al: 'r', c: 'ink2', a: v.var }); dots(g, H, n => Math.pow(1 - 1 / n / n, n), { n: 30, c: 'bad', a: v.var, r: 5 }); H.t(g, 13, .72, '(1 − 1/n^2)^n', { c: 'bad', size: 19, a: v.var }); }
      }
    };
  }

  /* 奇偶子列 */
  {
    const a = 1.42, f = n => a + (n % 2 ? -1.35 / Math.pow(n, .62) : 1.5 / Math.pow(n, .8)), No = (e, r) => last(n => n % 2 === r && Math.abs(f(n) - a) >= e);
    F['thm-s11-odd-even'] = {
      view: { x: [-3.2, 27.4], y: [-.62, 2.95] },
      base: { eps: .34, std: 1, belt: 1, N: 1, two: 0, odd: 1, even: 1, apart: 0, third: 0, hand: 0 },
      scenes: {
        find: { from: { eps: 1.2 }, p: { eps: .34, hand: 1 }, ms: 1900, drag: true, say: '压窄带子：两拨点各进各的，都进得来', read: v => { const p = No(v.eps, 1), q = No(v.eps, 0); return '第 ' + p + ' 项往后的奇数项、第 ' + q + ' 项往后的偶数项都在带子里，$N$ 取大的'; } },
        part: { p: { belt: .5, N: 0 }, say: '两拨都是子列，跟着整列进同一条带子' },
        gates: { from: { two: 0 }, p: { two: 1, N: 0 }, ms: 900, say: '两拨各有门槛，$N$ 取靠右的那个' },
        odd: { p: { N: 1, even: .22 }, say: '$N$ 右边的奇数项，全在带子里' },
        even: { p: { N: 1, odd: .22 }, say: '$N$ 右边的偶数项，也全在带子里' },
        all: { p: { N: 1 }, say: '不是奇数就是偶数，一个都没漏' },
        apart: { p: { std: 0, apart: 1 }, ms: 900, say: '各自都停得下来，停的地方不一样' },
        third: { p: { std: 0, third: 1 }, ms: 900, say: '第 1、5、7、11 项两边都没管到，全是 1' }
      },
      at: { stmt: 'find', 'step-0': 'part', 'step-1': 'gates', 'step-2': 'odd', 'step-3': 'even', 'step-4': 'all' },
      conds: [{ scene: 'apart', breaks: 'step-1', why: '偶数项奔 1，奇数项奔 $-1$，没有同一个 $a$ 能让 $K_1$、$K_2$ 都存在。' }, { scene: 'third', breaks: 'step-2', why: '$n=7$ 既不是 $2k$ 也不是 $3k$，分类时没人认领，它停在 1，离 0 远得很。' }],
      grab: { p: 'eps', at: v => [25.6, a + v.eps], range: [.18, 1.3], set: (x, y) => y - a },
      draw(g, v, H) {
        const o = v.std, p = No(v.eps, 1), q = No(v.eps, 0); H.axis(g, { marks: [], a: 1 - v.apart }); belt(g, H, a, v.eps, { a: o * v.belt, edge: 0 });
        gate(g, H, Math.max(p, q), { a: o * v.N }); gate(g, H, p, { s: '奇', a: o * v.two }); gate(g, H, q, { s: '偶', c: 'sec', a: o * v.two });
        dots(g, H, f, { n: 27, r: 5, a: o, col: n => n % 2 ? 'ink' : 'sec', al: n => n % 2 ? v.odd : v.even }); H.dot(g, 25.6, a + v.eps, { c: 'main', r: 9, a: v.hand * o });
        if (v.apart > .01) { const m = 1.2, k = 1.05; H.seg(g, 0, m, g.x1, m, { c: 'muted', w: 1.3, a: v.apart }); H.t(g, 0, m, '0', { dx: -8, al: 'r', c: 'ink2', a: v.apart }); level(g, H, m + k, '1', { c: 'bad', a: v.apart }); level(g, H, m - k, '−1', { c: 'bad', a: v.apart }); dots(g, H, n => m + k * ((n % 2 ? -1 : 1) + 1 / n), { n: 27, r: 5, a: v.apart, col: n => n % 2 ? 'ink' : 'sec' }); }
        if (v.third > .01) { const w = n => n % 2 && n % 3; level(g, H, 2, '1', { c: 'bad', a: v.third }); H.t(g, 0, 0, '0', { dx: -8, al: 'r', c: 'ink2', a: v.third }); dots(g, H, n => w(n) ? 2 : 0, { n: 27, r: 5, a: v.third, col: n => w(n) ? 'bad' : n % 2 ? 'ink' : 'sec' }); H.t(g, 13, 1.0, '蓝的是 x_{2k}，白的是剩下的 x_{3k}', { al: 'c', a: v.third }); }
      }
    };
  }

  /* 有界乘趋于零 */
  {
    const M = 1.15, x = n => M * C(2.4 * n + .7) * (.72 + .28 * C(5 * n)), y = n => 1.9 / (n + .9);
    F['prop-s11-bounded-null'] = {
      view: { x: [-3.2, 27.4], y: [-1.62, 1.62] },
      base: { m: 1, wall: 0, horn: 1, std: 1, belt: 0, one: 0, flip: 0 },
      scenes: {
        find: { from: { m: 0, horn: 0 }, p: { m: 1, horn: 1 }, ms: 2600, say: '拨一下：乱跳的 $x_n$ 被 $y_n$ 压扁', knob: { p: 'm', min: 0, max: 1, step: .01, label: t => t < .02 ? '只有 xₙ' : t > .98 ? '乘上 yₙ' : '正在压' } },
        wall: { from: { wall: 0 }, p: { m: 0, wall: 1, horn: 0 }, ms: 1000, say: '$x_n$ 怎么跳，都在 $\\pm M$ 两条线里' },
        horn: { from: { belt: 0 }, p: { m: 1, belt: 1 }, ms: 1700, say: '乘积关在 $\\pm M|y_n|$ 里，喇叭口缩进带子' },
        one: { p: { std: 0, one: 1, horn: 0 }, ms: 900, say: '$x_n=n$ 跑得刚好，乘积一直是 1' },
        flip: { p: { std: 0, flip: 1, horn: 0 }, ms: 900, say: '$y_n=1$ 不往 0 压，乘积照跳不误' }
      },
      at: { stmt: 'find', 'step-0': 'wall', 'step-1': 'horn' },
      conds: [{ scene: 'one', breaks: 'step-0', why: '$x_n=n$ 越跑越高，找不到一个 $M$ 罩住全部项。' }, { scene: 'flip', breaks: 'step-1', why: '$y_n$ 恒为 1，等不到 $|y_n|\\lt\\frac{\\varepsilon}M$ 的那一天，$N$ 不存在。' }],
      draw(g, v, H) {
        const o = v.std; H.axis(g, { marks: [] }); H.t(g, 0, 0, '0', { dx: -8, al: 'r', c: 'ink2' });
        [1, -1].forEach(k => { H.fn(g, t => k * M * Math.min(1, 1.9 / (t + .9)) * v.m + k * M * (1 - v.m), { from: v.wall > .5 ? 0 : 1, c: 'main', w: 2.6, a: o * Math.max(v.horn, v.wall) }); });
        H.t(g, 0, M, 'M', { dx: -8, al: 'r', c: 'main', size: 18, a: o * v.wall }); H.t(g, 0, -M, '−M', { dx: -8, al: 'r', c: 'main', size: 18, a: o * v.wall }); H.t(g, 5, M * y(5), 'M|y_n|', { c: 'main', dx: 4, dy: -20, a: o * (v.m > .95 ? v.horn : 0) });
        if (v.belt > .01) { H.rect(g, 0, -.2, g.x1, .2, { c: 'sec', fill: .3, line: false, a: v.belt * o }); H.t(g, 0, .2, 'ε', { dx: -8, dy: -6, al: 'r', c: 'sec', size: 18, a: v.belt * o }); gate(g, H, last(n => M * y(n) >= .2), { a: v.belt * o, top: 1.35, y: -1.1 }); }
        dots(g, H, n => x(n) * (1 - v.m + v.m * Math.min(1, y(n))), { n: 27, a: o, r: 5 });
        if (v.one > .01) { const k = .155, a = v.one; level(g, H, 1 * .9, '1', { c: 'bad', a }); dots(g, H, n => k * n * .9, { n: 27, a, r: 4.4 }); dots(g, H, n => .9 / n, { n: 27, a, r: 4.2, c: 'sec' }); dots(g, H, () => .9, { n: 27, a, r: 5, c: 'bad' }); H.t(g, 12.6, 1.4, 'x_n = n（压扁了画）', { a, al: 'l' }); H.t(g, 12, .08, 'y_n = 1/n', { a, c: 'sec', dy: 20 }); H.t(g, 21, .9, 'x_ny_n', { a, c: 'bad', dy: 19, al: 'c' }); }
        if (v.flip > .01) { const a = v.flip, t = n => n % 2 ? -1.1 : 1.1; H.t(g, 0, 1.1, '1', { dx: -8, al: 'r', c: 'ink2', a }); H.t(g, 0, -1.1, '−1', { dx: -8, al: 'r', c: 'ink2', a }); for (let n = 1; n < 27; n++) H.seg(g, n, t(n), n + 1, t(n + 1), { c: 'bad', w: 1.4, a: a * .5 }); dots(g, H, t, { n: 27, a, r: 5, c: 'bad' }); }
      }
    };
  }

  /* 开 n 次方 */
  {
    const r = n => Math.pow(n, 1 / n), s = n => Math.pow(5, 1 / n);
    F['prop-s11-root'] = {
      view: { x: [-3.2, 41], y: [-.32, 1.9] },
      base: { up: 0, a5: 0, rn: 1, capA: 0, capN: 0, low: 0, belt: 0, N: 0, eN: 1 },
      scenes: {
        find: { from: { rn: 0, a5: 0 }, p: { rn: 1, a5: 1 }, ms: 1100, say: '两列都往 1 落，$\\sqrt[n]n$ 先涨一下再落' },
        capA: { from: { capA: 0 }, p: { rn: 0, a5: 1, capA: 1 }, ms: 1000, say: '伯努利给的盖子：$1+\\frac{a-1}n$' },
        gateA: { p: { rn: 0, a5: 1, capA: 1, belt: 1, N: 1 }, ms: 900, say: '盖子进带子，$\\sqrt[n]a$ 跟着进' },
        low: { from: { low: 0 }, p: { rn: 0, a5: 1, low: 1, up: .98 }, ms: 1000, say: '$a\\lt1$ 翻下来看，离 1 比上面那列还近' },
        capN: { from: { capN: 0 }, p: { a5: 0, capN: 1 }, ms: 1000, say: '平方项给的盖子：$1+\\sqrt{\\frac2{n-1}}$' },
        gateN: { p: { a5: 0, capN: 1, belt: 1, N: 2 }, ms: 900, say: '盖子落得慢一点，迟早也进带子' }
      },
      at: { stmt: 'find', 'step-0': 'capA', 'step-1': 'gateA', 'step-2': 'low', 'step-3': 'capN', 'step-4': 'gateN' },
      draw(g, v, H) {
        const e = .26, y = t => (t - 1) * 1.05 + v.up; H.seg(g, 0, y(1), g.x1, y(1), { c: 'main', w: 2 }); H.t(g, 0, y(1), '1', { dx: -8, al: 'r', c: 'main', size: 19 });
        H.rect(g, 0, y(1 - e), g.x1, y(1 + e), { c: 'main', fill: .16, line: false, a: v.belt }); H.t(g, 0, y(1 + e), '1+ε', { dx: -8, dy: -4, al: 'r', c: 'main', size: 16, a: v.belt });
        H.fn(g, t => y(1 + 4 / t), { from: 1, c: 'third', w: 2.4, a: v.capA }); H.fn(g, t => y(1 + Math.sqrt(2 / (t - 1))), { from: 1.4, c: 'third', w: 2.4, a: v.capN });
        if (v.N > .01) { const N = v.N > 1.5 ? Math.floor(1 + 2 / e / e) : Math.ceil(4 / e); H.seg(g, N, y(1), N, g.y1, { c: 'ink2', dash: true, a: Math.min(1, v.N) }); H.t(g, N, y(1), 'N', { dy: 17, al: 'c', size: 18, a: Math.min(1, v.N) }); }
        dots(g, H, n => y(s(n)), { n: 41, a: v.a5, r: 4.4, c: 'sec' }); dots(g, H, n => y(r(n)), { n: 41, a: v.rn, r: 4.4 });
        H.t(g, 3.4, y(s(3)), '^n√a，a = 5', { c: 'sec', dx: 10, dy: -14, a: v.a5 * (1 - v.capA) * (1 - v.low) }); H.t(g, 9, y(1.42), '^n√n', { dx: 0, dy: -14, a: v.rn * (1 - v.capN) * (1 - v.a5) });
        if (v.low > .01) { dots(g, H, n => y(Math.pow(.2, 1 / n)), { n: 41, a: v.low, r: 4.6 }); H.t(g, 3.4, y(s(3)), '^n√b，b = 1/a', { c: 'sec', dx: 10, dy: -14, a: v.low }); H.t(g, 4, y(Math.pow(.2, 1 / 4)), '^n√a', { dx: 10, dy: 20, a: v.low }); }
      }
    };
  }

  /* 改动有限项：后面一动不动 */
  {
    const a = 1.55, f = n => a + 1.2 * C(2.4 * n + .6) / Math.pow(n, .62), e = .42;
    F['prop-s11-finite-change'] = {
      view: { x: [-3.2, 27.4], y: [-.6, 2.95] }, base: { k: 6, belt: 1, cnt: 0, sh: 0, back: 0, col: 1 },
      scenes: {
        find: { from: { k: 0 }, p: { k: 6 }, ms: 1600, say: '拨一下：前几项全改成 0，后面照样进带子', knob: { p: 'k', min: 0, max: 12, step: 1, label: x => '改掉前 ' + Math.round(x) + ' 项' }, read: v => { let c = 0; const k = Math.round(v.k); for (let n = 1; n < 600; n++) if ((n <= k ? a : Math.abs(f(n) - a)) >= e) c++; return '带子外面一共 ' + c + ' 项，还是数得完，极限没动'; } },
        two: { p: { k: 5, belt: .5 }, ms: 800, say: '黄的是动过的，白的原封不动，黄的只有有限个' },
        cnt: { p: { k: 3, cnt: 1 }, ms: 900, say: '带子外面最多是黄的加上原来就在外面的' },
        back: { from: { k: 5 }, p: { k: 0 }, ms: 1400, say: '改过去能改回来，两列要停一起停' },
        sh: { from: { sh: 0 }, p: { k: 0, sh: 5 }, ms: 1700, say: '砍掉前几项，整列往左挪，该进带子还进带子' }
      },
      at: { stmt: 'find', 'step-0': 'two', 'step-1': 'cnt', 'step-2': 'back', 'step-3': 'sh' },
      draw(g, v, H) {
        H.axis(g, { marks: [] }); belt(g, H, a, e, { c: 'sec', a: v.belt, edge: 0 }); H.t(g, 0, 0, '0', { dx: -8, al: 'r', c: 'ink2' });
        for (let n = 1; n <= 33; n++) { const w = Math.max(0, Math.min(1, v.k - n + 1)), y = f(n) * (1 - w), x = n - v.sh, gone = n <= Math.round(v.sh) && v.sh > .1; if (x > 27.6) continue; if (gone && x < .6) continue; const out = Math.abs(y - a) >= e; if (v.cnt > .5 && out) H.ring(g, x, y, .55, { a: 0 }); H.dot(g, x, y, { r: v.cnt > .5 && out ? 6.4 : 4.8, c: w > .5 ? 'main' : v.cnt > .5 && out ? 'third' : 'ink' }); }
      }
    };
  }
})();

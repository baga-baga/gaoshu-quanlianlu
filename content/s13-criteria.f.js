/* 主图：1.3 极限存在准则与两个重要极限。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, C = Math.cos, S = Math.sin, PI = Math.PI, E = Math.E, max = Math.max, min = Math.min, abs = Math.abs;
  // 从后往前找最后一项还在外面的下标，门槛 N 就是它（至少是 1）
  const last = (out, K) => { for (let n = K || 600; n >= 1; n--) if (out(n)) return n; return 1; };
  const dots = (g, H, f, o) => { o = o || {}; for (let n = o.from || 1; n <= (o.n || 27); n++) { const y = f(n), k = o.col ? o.col(n) : o.c; if (y > g.y0 - .5 && y < g.y1 + .5) H.dot(g, n, y, { r: o.r || 4.6, c: k || 'ink', hollow: o.hollow, a: (o.a == null ? 1 : o.a) * (o.al ? o.al(n) : 1) }); } };
  const gate = (g, H, N, o) => { o = o || {}; const y = o.y || 0; H.seg(g, N, y, N, o.top == null ? g.y1 : o.top, { c: o.c || 'ink2', dash: true, w: 1.8, a: o.a }); H.seg(g, N, y - g.py * 5, N, y + g.py * 5, { c: o.c || 'ink2', w: 2, a: o.a }); H.t(g, N, y, o.s || 'N', { dy: 17, dx: o.dx || 0, al: 'c', c: o.c || 'ink', size: 18, a: o.a }); };
  const level = (g, H, y, s, o) => { o = o || {}; H.seg(g, 0, y, g.x1, y, { c: o.c || 'main', w: o.w || 1.8, dash: o.dash !== false, a: o.a }); H.t(g, 0, y, s, { dx: -8, dy: o.dy || 0, al: 'r', c: o.c || 'main', size: o.size || 18, a: o.a }); };

  // 带函数名的字：sin、cos、ln 这些要正体，变量斜体。逐段量宽、逐段写
  const NM = /(arcsin|arccos|arctan|sin|cos|tan|ln|max|min|sup|inf)/, tx = (g, H, x, y, str, o) => {
    o = o || {}; const c = g.ctx, z = o.size || (H.pin ? 16 : 17), ps = str.split(NM).filter(Boolean).map(p => ({ p: p.trim(), up: NM.test(p) }));
    const wd = q => { let w = 0; const t = q.p.replace(/[_^](\{[^}]*\}|.)/g, (m, k) => { c.font = z * .74 + 'px KaTeX_Main'; w += c.measureText(k.replace(/[{}]/g, '')).width + 1; return ''; }); for (const ch of t) { c.font = !q.up && /[A-Za-zα-ω]/.test(ch) ? 'italic ' + z * 1.06 + 'px KaTeX_Math' : z * 1.02 + 'px KaTeX_Main'; w += c.measureText(ch).width; } return w + 1; };
    c.save(); ps.forEach(q => { q.w = wd(q); }); c.restore(); const gap = z * .2, tot = ps.reduce((a, q) => a + q.w + gap, -gap); let X = (o.dx || 0) - (o.al === 'r' ? tot : o.al === 'c' ? tot / 2 : 0); ps.forEach(q => { H.t(g, x, y, q.p, Object.assign({}, o, { dx: X, al: 'l', up: q.up })); X += q.w + gap; });
  };

  /* 夹逼准则 */
  {
    const a = 1.42, Y = n => a - 1.2 / Math.pow(n, .62), Z = n => a + 1.42 / Math.pow(n, .58), X = n => { const t = .5 + .48 * C(2.4 * n + .5); return Y(n) + (Z(n) - Y(n)) * t; };
    F['thm-squeeze'] = {
      view: { x: [-3.4, 27.4], y: [-.6, 3.05] },
      base: { eps: .42, std: 1, belt: 1, lowL: 0, upL: 0, N1: 0, N2: 0, N: 0, x: 1, y: 1, z: 1, names: 0, hand: 0, walls: 0, out: 0 },
      scenes: {
        find: { from: { eps: 1.45 }, p: { eps: .42, N: 1, hand: 1, names: 1 }, ms: 2200, drag: true, say: '把带子压窄：两堵墙进来，中间的跑不掉', read: v => '过了 $N=' + max(last(n => Y(n) <= a - v.eps), last(n => Z(n) >= a + v.eps)) + '$，两堵墙都在带子里，$x_n$ 也在' },
        belt: { from: { belt: 0 }, p: { x: .35, y: .35, z: .35 }, ms: 800, say: '别人给一条带子，要把 $x_n$ 关进去' },
        low: { p: { belt: .35, lowL: 1, N1: 1, x: .3, z: .2, names: 1 }, ms: 900, say: '下面那堵墙过了 $N_1$ 就升到 $a-\\varepsilon$ 上面' },
        up: { p: { belt: .35, upL: 1, N2: 1, x: .3, y: .2, names: 1 }, ms: 900, say: '上面那堵墙过了 $N_2$ 就降到 $a+\\varepsilon$ 下面' },
        both: { p: { N: 1, lowL: 1, upL: 1, names: 1 }, ms: 900, say: '取大的当 $N$，右边每个 $x_n$ 都被夹在带子里' },
        walls: { p: { std: 0, walls: 1 }, ms: 900, say: '墙隔着 2，$x_n$ 在中间来回撞' },
        out: { p: { std: 0, out: 1 }, ms: 900, say: '两堵墙合拢了，偶数项全站在墙外' }
      },
      at: { stmt: 'find', 'step-0': 'belt', 'step-1': 'low', 'step-2': 'up', 'step-3': 'both' },
      conds: [
        { scene: 'walls', breaks: 'step-2', why: '$y_n$ 奔 $-1$，$a$ 只能是 $-1$。可 $z_n$ 恒为 1，$\\varepsilon\\le2$ 时永远降不到 $a+\\varepsilon$ 下面，$N_2$ 没有。' },
        { scene: 'out', breaks: 'step-3', why: '偶数项 $x_n=1$ 一直在 $z_n$ 上面，$N_0$ 找不到，$x_n\\le z_n$ 这一环接不上。' }
      ],
      grab: { p: 'eps', at: v => [25.6, a + v.eps], range: [.22, 1.5], set: (x, y) => y - a },
      draw(g, v, H) {
        H.axis(g, { marks: [], a: 1 - max(v.walls, v.out) }); const o = v.std, e = v.eps, n1 = last(n => Y(n) <= a - e), n2 = last(n => Z(n) >= a + e), N = max(n1, n2);
        if (o > .01) {
          H.rect(g, 0, a - e, g.x1, a + e, { c: 'main', fill: .17, line: false, a: o * v.belt }); H.seg(g, 0, a - e, g.x1, a - e, { c: 'main', w: 1.4 + 1.4 * v.lowL, a: o * max(v.belt, v.lowL) }); H.seg(g, 0, a + e, g.x1, a + e, { c: 'main', w: 1.4 + 1.4 * v.upL, a: o * max(v.belt, v.upL) });
          level(g, H, a, 'a', { a: o }); H.t(g, 0, a - e, 'a−ε', { dx: -7, dy: 9, al: 'r', c: 'main', size: 15, a: o * v.lowL }); H.t(g, 0, a + e, 'a+ε', { dx: -7, dy: -9, al: 'r', c: 'main', size: 15, a: o * v.upL });
          H.fn(g, Y, { from: .7, c: 'sec', w: 2.4, a: o * v.y }); H.fn(g, Z, { from: .7, c: 'third', w: 2.4, a: o * v.z });
          dots(g, H, Y, { r: 3.6, c: 'sec', a: o * v.y }); dots(g, H, Z, { r: 3.6, c: 'third', a: o * v.z }); dots(g, H, X, { r: 5, a: o * v.x, col: n => n > N && v.N > .5 ? 'main' : 'ink' });
          gate(g, H, n1, { s: 'N_1', c: 'sec', a: o * v.N1, top: a - e }); gate(g, H, n2, { s: 'N_2', c: 'third', a: o * v.N2 }); gate(g, H, N, { a: o * v.N });
          H.t(g, 1, Z(1), 'z_n', { dx: 12, dy: 0, c: 'third', a: o * v.names * v.z }); H.t(g, 1.6, Y(1.6), 'y_n', { dx: 12, dy: 12, c: 'sec', a: o * v.names * v.y }); H.dot(g, 25.6, a + e, { c: 'main', r: 9, a: o * v.hand });
        }
        if (v.walls > .01) { const q = v.walls, m = 1.35, k = 1.05, s = n => n % 2 ? -1 : 1; H.seg(g, 0, m, g.x1, m, { c: 'muted', w: 1.2, a: q }); H.t(g, 0, m, '0', { dx: -8, al: 'r', c: 'ink2', a: q }); level(g, H, m + k, '1', { c: 'third', dash: false, w: 3, a: q }); level(g, H, m - k, '−1', { c: 'sec', dash: false, w: 3, a: q }); for (let n = 1; n < 27; n++) H.seg(g, n, m + k * s(n), n + 1, m - k * s(n), { c: 'bad', w: 1.4, a: q * .55 }); dots(g, H, n => m + k * s(n), { c: 'bad', r: 5, a: q }); }
        if (v.out > .01) { const q = v.out, m = 1.1, k = 1.55; H.t(g, 0, m + k, '1', { dx: -8, al: 'r', c: 'bad', a: q }); H.seg(g, 0, m, g.x1, m, { c: 'muted', w: 1.2, a: q }); H.t(g, 0, m, '0', { dx: -8, al: 'r', c: 'ink2', a: q }); H.fn(g, x => m + k / x, { from: .8, c: 'third', w: 2.6, a: q }); H.fn(g, x => m - k / x, { from: .8, c: 'sec', w: 2.6, a: q }); dots(g, H, n => n % 2 ? m : m + k, { r: 5, a: q, col: n => n % 2 ? 'ink' : 'bad' }); H.t(g, 4, m + k / 4, 'z_n = 1/n', { dx: 8, dy: -14, c: 'third', a: q }); H.t(g, 4, m - k / 4, 'y_n = −1/n', { dx: 8, dy: 15, c: 'sec', a: q }); }
      }
    };
  }

  /* 单调有界准则 */
  {
    const a = 2.15, X = n => a - 1.9 * (.5 * Math.pow(.8, n - 1) + .5 / n) + .0 * n, mid = 1.2;
    F['thm-monotone-bounded'] = {
      view: { x: [-3.4, 27.4], y: [-.6, 3.05] },
      base: { M: 2.75, std: 1, ceil: 1, eps: 0, e: .42, N: 0, tail: 0, fl: 1, sup: 1, hand: 0, osc: 0, root: 0, hole: 0 },
      scenes: {
        find: { p: { hand: 1 }, ms: 900, drag: true, say: '把上界 $M$ 往下压，看压到哪儿就卡住', read: v => v.M < a + .015 ? '卡住了：再往下就有项冒出去，这里就是极限 $a$' : '还压得动，$M$ 还不是最小的上界' },
        press: { from: { M: 2.9 }, p: { M: a, ceil: .001 }, ms: 1700, say: '压到最低的那条上界，就是 $a=\\sup\\{x_n\\}$' },
        pass: { from: { eps: 0 }, p: { M: a, ceil: 0, eps: 1, N: 1 }, ms: 1000, say: '$a-\\varepsilon$ 不是上界，总有一项 $x_N$ 越过它' },
        tail: { p: { M: a, ceil: 0, eps: 1, N: 1, tail: 1 }, ms: 900, say: '只涨不跌：后面的项回不到 $a-\\varepsilon$ 下面' },
        flip: { from: { fl: 1 }, p: { M: a, ceil: 0, fl: -1 }, ms: 1500, say: '上下翻个面：一路往下走，停在最高的地板上' },
        osc: { p: { std: 0, osc: 1 }, ms: 900, say: '关得住，可它一步一回头，停不下来' },
        root: { p: { std: 0, root: 1 }, ms: 900, say: '涨得越来越慢，天花板却放哪儿都被顶穿' },
        hole: { p: { std: 0, hole: 1 }, ms: 900, say: '一路往上贴，贴着的地方是个洞' }
      },
      at: { stmt: 'find', 'step-0': 'press', 'step-1': 'pass', 'step-2': 'tail', 'step-3': 'flip' },
      conds: [
        { scene: 'osc', breaks: 'step-2', why: '$x_2=1$ 越过了 $a-\\varepsilon$，下一项又掉回 $-1$，“后面都不低于 $x_N$”不成立。' },
        { scene: 'root', breaks: 'step-0', why: '$\\sqrt n$ 没有上界，上确界不存在，候选的 $a$ 从第一步就没有。' },
        { scene: 'hole', breaks: 'step-0', why: '只许用有理数时，这些项没有最小的上界，确界原理用不了，$a$ 找不出来。' }
      ],
      grab: { p: 'M', at: v => [25, v.M], range: [a, 2.95], set: (x, y) => y },
      draw(g, v, H) {
        const o = v.std, f = y => mid + (y - mid) * v.fl, lim = f(a), N = last(n => X(n) <= a - v.e) + 1; H.axis(g, { marks: [], a: 1 - v.osc });
        if (o > .01) {
          if (v.eps > .01) { H.rect(g, v.tail > .5 ? N : 0, a - v.e, g.x1, a, { c: 'main', fill: .2, line: false, a: o * v.eps }); H.seg(g, 0, a - v.e, g.x1, a - v.e, { c: 'main', w: 1.8, a: o * v.eps }); H.t(g, 0, a - v.e, 'a−ε', { dx: -7, dy: 4, al: 'r', c: 'main', size: 15, a: o * v.eps }); }
          H.seg(g, 0, f(v.M), g.x1, f(v.M), { c: 'sec', w: 3, a: o * v.ceil }); H.t(g, 0, f(v.M), 'M', { dx: -8, dy: v.M - a < .32 ? -10 : 0, al: 'r', c: 'sec', size: 18, a: o * v.ceil });
          level(g, H, lim, 'a', { a: o * v.sup, w: 2.2 }); gate(g, H, N, { a: o * v.N, top: X(N) });
          dots(g, H, n => f(X(n)), { r: 5, a: o, col: n => v.tail > .5 && n >= N ? 'main' : 'ink' }); if (v.N > .5) { H.dot(g, N, X(N), { r: 7, c: 'main', a: o }); H.t(g, N, X(N), 'x_N', { c: 'main', dx: 2, dy: 19, a: o * v.N }); }
          H.t(g, 4, f(X(4)), 'x_n', { dx: 8, dy: 17, a: o * (v.N < .5 && v.fl > .5 ? 1 : 0) }); H.dot(g, 25, v.M, { c: 'sec', r: 9, a: o * v.hand });
        }
        if (v.osc > .01) { const q = v.osc, m = 1.2, k = 1.05, s = n => n % 2 ? -1 : 1; H.seg(g, 0, m, g.x1, m, { c: 'muted', w: 1.2, a: q }); H.t(g, 0, m, '0', { dx: -8, al: 'r', c: 'ink2', a: q }); level(g, H, m + k, '1', { c: 'sec', dash: false, w: 2.6, a: q }); level(g, H, m - k, '−1', { c: 'sec', dash: false, w: 2.6, a: q }); for (let n = 1; n < 27; n++) H.seg(g, n, m + k * s(n), n + 1, m - k * s(n), { c: 'bad', w: 1.4, a: q * .55 }); dots(g, H, n => m + k * s(n), { c: 'bad', r: 5, a: q }); }
        if (v.root > .01) { const q = v.root, k = .56; level(g, H, k * 4, 'M=4', { c: 'sec', dash: false, w: 2.6, a: q, size: 16 }); dots(g, H, n => k * Math.sqrt(n), { r: 5, a: q, col: n => n > 16 ? 'bad' : 'ink' }); H.t(g, 8, k * Math.sqrt(8), 'x_n = √n', { dx: 4, dy: 20, a: q, size: 18 }); H.t(g, 21, k * Math.sqrt(21), '顶穿了', { c: 'bad', al: 'c', dy: 24, a: q }); }
        if (v.hole > .01) { const q = v.hole, L = 2.35, t = [1, 1.4, 1.41, 1.414, 1.4142, 1.41421], y = u => .55 + (u - 1) * (L - .55) / (Math.SQRT2 - 1), h = n => y(Math.floor(Math.SQRT2 * Math.pow(10, n - 1) + 1e-9) / Math.pow(10, n - 1)); level(g, H, L, '√2', { c: 'bad', a: q }); H.t(g, 0, y(1), '1', { dx: -8, al: 'r', c: 'ink2', a: q }); for (let n = 1; n <= 7; n++) H.dot(g, n * 3.3 - 1.6, h(n), { r: 5.5, a: q }); ['1', '1.4', '1.41', '1.414'].forEach((w, i) => H.t(g, 3.3 * (i + 1) - 1.6, h(i + 1), w, { dy: 20, al: 'c', size: 15, a: q })); H.dot(g, g.x1 - .9, L, { r: 7, hollow: true, c: 'bad', a: q }); H.t(g, g.x1 - .9, L, '有理数里没有它', { c: 'bad', al: 'r', dy: -18, a: q }); }
      }
    };
  }

  /* 数 e：上面一层是点列，下面一层是一块一块的横条 */
  {
    const A = n => Math.pow(1 + 1 / n, n), T = (n, k) => { let p = 1; for (let j = 0; j < k; j++) p *= (n - j) / n / (j + 1); return p; };
    const VX = u => 1.6 + (u - 2) * 7.7, NX = n => 1 + n * .222, VY = u => .85 + (u - 1.9) * 3.72, cs = ['main', 'sec', 'third', 'ink', 'main', 'sec', 'third'];
    F['thm-e'] = {
      view: { x: [0, 10], y: [0, 5.2] },
      base: { n: 12, seq: 1, cap: 1, bars: 0, one: 0, rows: 0, geo: 0, tri: 0, cur: 1, all: 0 },
      scenes: {
        find: { from: { n: 1 }, p: { n: 12 }, ms: 2200, say: '拨 $n$：一直在涨，怎么也涨不过 3', knob: { p: 'n', min: 1, max: 38, step: 1, label: x => 'n = ' + Math.round(x) }, read: v => { const n = Math.round(v.n); return '$\\left(1+\\frac1{' + n + '}\\right)^{' + n + '}=' + A(n).toFixed(4) + '$'; } },
        open: { from: { one: 0 }, p: { seq: 0, cap: 0, bars: 1, one: 1 }, ms: 1000, say: '$a_5$ 拆成一块一块，每块都是正的' },
        grow: { from: { rows: 0 }, p: { seq: 0, cap: 0, bars: 1, rows: 5 }, ms: 1800, say: '往下一行，同色的块变长，末尾还多一块' },
        capped: { from: { geo: 0 }, p: { seq: 0, cap: 1, bars: 1, geo: 1 }, ms: 1300, say: '每块换成 $\\frac12,\\frac14,\\frac18,\\dots$ 还是到不了 3' },
        lim: { from: { n: 1 }, p: { n: 38, all: 1 }, ms: 1900, say: '只涨不跌、上面有 3 挡着，停在一个数上：$\\mathrm e$' },
        tight: { from: { tri: 0 }, p: { seq: 0, cap: 1, bars: 1, tri: 1 }, ms: 1300, say: '换成公比 $\\frac13$ 的，最多到 2.75，离 3 还远' }
      },
      at: { stmt: 'find', 'step-0': 'open', 'step-1': 'grow', 'step-2': 'capped', 'step-3': 'lim', 'step-4': 'tight' },
      draw(g, v, H) {
        if (v.seq > .01) {
          const o = v.seq, n = Math.round(v.n), y = VY; H.seg(g, 0, .75, 10, .75, { c: 'muted', w: 1.3, a: o }); H.t(g, 10, .75, 'n', { dx: -10, dy: 16, al: 'r', c: 'ink2', a: o });
          H.seg(g, .8, y(3), 10, y(3), { c: 'sec', w: 2.4, a: o }); H.t(g, .8, y(3), '3', { dx: -8, al: 'r', c: 'sec', size: 19, a: o }); H.seg(g, .8, y(E), 10, y(E), { c: 'main', dash: true, w: 2.2, a: o }); H.t(g, .8, y(E), 'e', { dx: -8, al: 'r', c: 'main', size: 20, up: true, a: o }); H.t(g, .8, y(2), '2', { dx: -8, al: 'r', c: 'ink2', a: o });
          for (let i = 1; i <= n; i++) H.dot(g, NX(i), y(A(i)), { r: 4, a: o }); H.dot(g, NX(n), y(A(n)), { r: 7, c: 'main', a: o * (1 - v.all) }); H.seg(g, NX(n), .75, NX(n), y(A(n)), { c: 'main', dash: true, a: o * (1 - v.all) }); H.t(g, NX(n), y(A(n)), 'a_n', { c: 'main', dy: 20, dx: 12, a: o * (1 - v.all) });
        }
        if (v.bars > .01) {
          const o = v.bars, bx = 1.14, row = (y, h, name, parts, al, lab) => { let x = VX(2), q = o * al; H.rect(g, bx, y, x - .03, y + h, { c: 'muted', fill: .55, line: false, a: q }); H.t(g, bx, y + h / 2, name, { dx: -7, al: 'r', size: 17, a: q }); parts.forEach((w, i) => { const X = x + w * 7.7; if (w * 7.7 > .012) H.rect(g, x, y, X - (w > .02 ? .03 : 0), y + h, { c: cs[i], fill: .85, line: false, a: q }); if (lab && lab[i]) H.t(g, (x + X) / 2, y, lab[i], { dy: 17, al: 'c', c: cs[i], size: 16, a: q }); x = X; }); return x; };
          const mark = (u, s, c, al, top) => { H.seg(g, VX(u), .72, VX(u), top || 5.2, { c, w: 2, dash: true, a: o * al }); H.t(g, VX(u), .72, s, { dy: 15, al: 'c', c, size: 17, a: o * al }); };
          H.seg(g, 0, .72, 10, .72, { c: 'muted', w: 1.3, a: o }); mark(2, '2', 'ink2', 1, .72 + .1); mark(3, '3', 'sec', v.cap);
          if (v.one > .01) row(2.2, 1.0, 'a_5', [2, 3, 4, 5].map(k => T(5, k)), v.one, ['k = 2', 'k = 3', '']);
          if (v.one > .01) H.t(g, (VX(2) + bx) / 2, 2.2, '1+1', { dy: 17, dx: -2, al: 'c', size: 15, c: 'ink2', a: o * v.one });
          if (v.rows > .01) [2, 3, 4, 5, 6].forEach((n, i) => row(4.3 - i * .82, .6, 'a_' + n, [2, 3, 4, 5, 6].filter(k => k <= n).map(k => T(n, k)), min(1, max(0, v.rows - i))));
          const fa = [2, 3, 4, 5, 6, 7].map(k => { let p = 1; for (let j = 2; j <= k; j++) p /= j; return p; });
          if (v.geo > .01) { row(3.7, .75, 'a_7', [2, 3, 4, 5, 6, 7].map(k => T(7, k)), v.geo); row(2.5, .75, '1/k!', fa, v.geo); row(1.3, .75, '', [2, 3, 4, 5, 6, 7].map(k => Math.pow(.5, k - 1)), v.geo, ['', '', '']); H.t(g, VX(2.25), 1.67, '1/2', { al: 'c', a: o * v.geo }); H.t(g, VX(2.625), 1.67, '1/4', { al: 'c', a: o * v.geo }); H.t(g, VX(2.8125), 1.67, '1/8', { al: 'c', size: 15, a: o * v.geo }); }
          if (v.tri > .01) { mark(2.75, '2.75', 'main', v.tri); row(3.2, .85, '1/k!', fa, v.tri); row(1.7, .85, '', [2, 3, 4, 5, 6, 7].map(k => .5 * Math.pow(1 / 3, k - 2)), v.tri); H.t(g, VX(2.25), 2.12, '1/2', { al: 'c', a: o * v.tri }); H.t(g, VX(2.583), 2.12, '1/6', { al: 'c', a: o * v.tri }); }
        }
      }
    };
  }

  /* 第二重要极限；镜头 [wa,wb]×[ya,yb] 是要看的那一块 */
  {
    const f = x => Math.pow(1 + 1 / x, x), VW = { x: [-8.4, 8.4], y: [-.85, 5.4] }, G = x => x < -1 || x > 0 ? f(x) : NaN, inv = u => abs(u) < 1e-6 ? E : u > -1 ? Math.pow(1 + u, 1 / u) : NaN;
    F['thm-e-limit'] = {
      view: VW,
      base: { x: 4.6, wa: -8.4, wb: 8.4, ya: -.85, yb: 5.4, std: 1, pt: 0, stairs: 0, mir: 0, right: 1, left: 1, X: 0, inv: 0, inL: 1, ax: 1 },
      scenes: {
        find: { from: { x: .5 }, p: { x: 4.6, pt: 1 }, ms: 2000, drag: true, say: '拖动 $x$：往左往右走远，都贴向 $\\mathrm e$', read: v => '$x=' + v.x.toFixed(2) + '$，$\\left(1+\\frac1x\\right)^x=' + f(v.x).toFixed(4) + '$' },
        stairs: { from: { stairs: 0 }, p: { wa: -.9, wb: 9.4, ya: 1.0, yb: 4.15, stairs: 1, left: 0 }, ms: 1500, say: '整数台阶一上一下夹着，两条都收到 $\\mathrm e$' },
        mirror: { from: { mir: 0 }, p: { mir: 1, right: .35 }, ms: 2000, say: '左半支翻到右边，是 $\\left(1+\\frac1t\\right)^{t+1}$' },
        both: { from: { X: 0 }, p: { X: 1 }, ms: 900, say: '两边各有门槛，取大的当 $X$' },
        inv: { from: { inv: 0 }, p: { std: 0, inv: 1 }, ms: 1000, say: '取倒数，走远变成走近 0，洞的高度就是 $\\mathrm e$' }
      },
      at: { stmt: 'find', 'step-0': 'stairs', 'step-1': 'mirror', 'step-2': 'both', 'step-3': 'inv' },
      grab: { p: 'x', at: v => [v.x, f(v.x)], range: [-8.1, 8.1], set: x => x > -.75 ? max(.03, x) : min(-1.5, x) },
      draw(g, v, H) {
        const kx = (g.x1 - g.x0) / (v.wb - v.wa), ky = (g.y1 - g.y0) / (v.yb - v.ya), X = x => g.x0 + (x - v.wa) * kx, Y = y => g.y0 + (y - v.ya) * ky, U = x => v.wa + (x - g.x0) / kx, o = v.std;
        H.seg(g, g.x0, Y(E), g.x1, Y(E), { c: 'main', dash: true, w: 2.2 }); H.t(g, v.stairs > .5 ? X(0) : v.inv > .5 ? -5.5 : X(-.5), Y(E), 'e', { c: 'main', size: 21, up: true, dy: v.stairs > .5 ? 0 : -14, al: 'c', dx: v.stairs > .5 ? -16 : 0 });
        if (v.stairs < .5) { H.axis(g, { y: Y(0), marks: [] }); H.seg(g, X(0), Y(0), X(0), g.y1, { c: 'muted', w: 1.3 }); H.t(g, X(0), Y(0), '0', { dy: 17, al: 'c', c: 'ink2' }); }
        if (o > .01) {
          if (v.left * (1 - v.mir) > .01) { H.seg(g, X(-1), Y(0), X(-1), g.y1, { c: 'muted', dash: true, a: o * v.left * (1 - v.mir) }); H.t(g, X(-1), Y(0), '−1', { dy: 17, al: 'c', c: 'ink2', a: o * v.left * (1 - v.mir) }); }
          if (v.X > .01) { const e = .32, L = 5.3; H.rect(g, g.x0, Y(E - e), g.x1, Y(E + e), { c: 'main', fill: .2, line: false, a: o * v.X }); [-L, L].forEach((q, i) => { H.seg(g, X(q), Y(0), X(q), g.y1, { c: 'ink2', dash: true, w: 1.8, a: o * v.X }); H.t(g, X(q), Y(0), i ? 'X' : '−X', { dy: 17, al: 'c', size: 18, a: o * v.X }); }); }
          H.par(g, t => { const x = .001 + v.stairs + t * (v.wb + .2 - v.stairs); return [X(x), Y(f(x))]; }, { a: o * v.right, w: 3.4 });
          H.par(g, t => { const s = .1 * Math.pow(100, t), x = -1 - s; return [X(x + (s - x) * v.mir), Y(f(x))]; }, { a: o * v.left, w: 3.4, c: v.mir > .5 ? 'third' : 'ink' });
          if (v.mir > .01) H.t(g, X(1.2), Y(4.4), '(1+1/t)^{t+1}', { c: 'third', dx: 6, a: o * v.mir }), H.t(g, X(1.7), Y(1.75), '(1+1/t)^t', { dx: 6, a: o * v.mir });
          if (v.stairs > .01) {
            H.seg(g, g.x0, Y(1.3), g.x1, Y(1.3), { c: 'muted', w: 1.3, a: o * v.stairs });
            for (let n = 1; n < 10; n++) { const lo = Math.pow(1 + 1 / (n + 1), n), hi = Math.pow(1 + 1 / n, n + 1); H.seg(g, X(n), Y(lo), X(n + 1), Y(lo), { c: 'sec', w: 3, a: o * v.stairs }); H.seg(g, X(n), Y(hi), X(n + 1), Y(hi), { c: 'third', w: 3, a: o * v.stairs }); H.rect(g, X(n), Y(lo), X(n + 1), Y(hi), { c: 'ink', fill: .1, line: false, a: o * v.stairs }); if (n < 6) H.t(g, X(n), Y(1.3), String(n), { dy: 17, al: 'c', c: 'ink2', a: o * v.stairs }); }
            H.t(g, X(4.5), Y(3.05), '(1+1/n)^{n+1}', { c: 'third', dx: 4, dy: -14, a: o * v.stairs }); H.t(g, X(4.5), Y(2.05), '(1+1/(n+1))^n', { c: 'sec', dx: 4, dy: 12, a: o * v.stairs });
          }
          if (v.pt > .01) { const y = f(v.x), s = v.x > 0 ? 1 : -1; H.seg(g, X(v.x), Y(0), X(v.x), Y(y), { c: 'main', dash: true, a: o * v.pt }); H.dot(g, X(v.x), Y(y), { c: 'main', r: 8.5, a: o * v.pt }); H.t(g, X(v.x), Y(0), 'x', { c: 'main', dy: 17, al: 'c', size: 19, a: o * v.pt * (abs(v.x) > .5 && abs(v.x + 1) > .5 ? 1 : 0) }); H.t(g, X(v.x), Y(y), y > 99 ? '很大' : y.toFixed(2), { c: 'ink', al: s > 0 ? 'l' : 'r', dx: s * 6, dy: s > 0 ? 21 : -20, size: 17, a: o * v.pt }); }
        }
        if (v.inv > .01) { const k = 2.35, q = v.inv; H.fn(g, x => Y(inv(x / k)), { from: -k * .93, to: g.x1, a: q, w: 3.4 }); H.seg(g, -k, Y(0), -k, g.y1, { c: 'muted', dash: true, a: q }); H.t(g, -k, Y(0), '−1', { dy: 17, al: 'c', c: 'ink2', a: q }); H.t(g, k, Y(0), '1', { dy: 17, al: 'c', c: 'ink2', a: q }); H.dot(g, 0, Y(E), { hollow: true, c: 'main', r: 7, a: q }); H.t(g, 4.3, Y(inv(4.3 / k)), '(1+x)^{1/x}', { dy: 22, al: 'c', a: q, size: 18 }); }
      }
    };
  }

  /* 第一重要极限 */
  {
    const f = x => abs(x) < 1e-9 ? 1 : S(x) / x;
    F['thm-sinx-x'] = {
      view: { x: [-7.2, 7.2], y: [-.62, 1.36] },
      base: { x: 2.4, wx: 7.2, ya: -.62, yb: 1.36, main: 1, pt: 0, cone: 0, para: 0, cos: 0, deg: 0, lab: 0, half: 0 },
      scenes: {
        find: { from: { x: 6.4 }, p: { x: 2.4, pt: 1 }, ms: 2000, drag: true, say: '把 $x$ 往 0 拖，看高度停在哪儿', read: v => '$x=' + v.x.toFixed(3) + '$，$\\frac{\\sin x}x=' + f(v.x).toFixed(5) + '$' },
        cone: { p: { main: 0, cone: 1, wx: 1.9, ya: -1.75, yb: 1.75 }, ms: 1300, say: '$\\sin x$ 夹在 $\\pm|x|$ 中间，到 0 只能是 0' },
        para: { p: { main: 0, para: 1, wx: 1.9, ya: -.75, yb: 1.32 }, ms: 1300, say: '$\\cos x$ 夹在 $1-\\frac{x^2}2$ 和 1 中间，到 0 就是 1' },
        wedge: { from: { cos: 0 }, p: { cos: 1, half: 1, wx: 1.9, ya: -.4, yb: 1.25 }, ms: 1300, say: '$\\frac{\\sin x}x$ 夹在 $\\cos x$ 和 1 中间' },
        zoom: { from: { cos: 1, wx: 1.9, ya: -.4, yb: 1.25 }, p: { cos: 1, wx: .52, ya: .84, yb: 1.024 }, ms: 2200, say: '镜头往 0 推，上下两条把它挤到 1' },
        deg: { from: { deg: 0 }, p: { main: .3, deg: 1 }, ms: 1200, say: '换成角度，整条线趴到 0.0175，够不着 1' }
      },
      at: { stmt: 'find', 'step-0': 'cone', 'step-1': 'para', 'step-2': 'wedge', 'step-3': 'zoom' },
      conds: [{ scene: 'deg', breaks: 'step-2', why: '角度制下，0 附近 $\\tan x^\\circ$ 只有 $0.0175x$ 上下，$x\\lt\\tan x$ 不成立，下界 $\\cos x$ 丢了。' }],
      grab: { p: 'x', at: v => [v.x, f(v.x)], range: [-6.9, 6.9], set: x => abs(x) < .04 ? (x < 0 ? -.04 : .04) : x },
      draw(g, v, H) {
        const kx = 7.2 / v.wx, ky = (g.y1 - g.y0) / (v.yb - v.ya), X = x => x * kx * (g.x1 / 7.2), Y = y => g.y0 + (y - v.ya) * ky, xs = v.wx * 1.05, P = (h, q) => H.par(g, t => { const x = -xs + 2 * xs * t; return [X(x), Y(h(x))]; }, q), one = max(v.main, v.para);
        H.axis(g, { y: Y(0), marks: [], a: Y(0) > g.y0 ? .9 : 0 }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.2 }); if (Y(0) > g.y0 + .1) H.t(g, 0, Y(0), '0', { dy: 16, dx: -10, al: 'c', c: 'ink2' });
        H.seg(g, g.x0, Y(1), g.x1, Y(1), { c: v.cos > .5 || v.para > .5 ? 'third' : 'main', dash: v.cos < .5 && v.para < .5, w: v.cos > .5 || v.para > .5 ? 2.8 : 1.8, a: v.cone > .5 ? 0 : v.deg > .5 ? .4 : 1 }); H.t(g, 0, Y(1), '1', { c: v.cos > .5 || v.para > .5 ? 'third' : 'main', dx: -10, dy: -14, al: 'c', size: 19, a: v.cone > .5 ? 0 : 1 });
        if (v.half > .01) { [-PI / 2, PI / 2].forEach((q, i) => { H.seg(g, X(q), Y(0), X(q), g.y1, { c: 'ink2', dash: true, a: v.half }); H.t(g, X(q), Y(0), i ? 'π/2' : '−π/2', { dy: 17, al: i ? 'r' : 'l', dx: i ? -7 : 7, c: 'ink2', a: v.half }); }); }
        if (v.cone > .01) { P(x => abs(x), { c: 'third', a: v.cone, w: 2.6 }); P(x => -abs(x), { c: 'third', a: v.cone, w: 2.6 }); P(S, { a: v.cone, w: 3.4 }); H.t(g, X(-1.15), Y(1.15), '|x|', { c: 'third', dx: 12, dy: -8, a: v.cone }); H.t(g, X(1.15), Y(-1.15), '−|x|', { c: 'third', dx: -12, dy: 8, al: 'r', a: v.cone }); tx(g, H, X(1.35), Y(S(1.35)), 'sin x', { dx: 2, dy: 20, a: v.cone }); H.dot(g, 0, Y(0), { c: 'main', r: 6, a: v.cone }); }
        if (v.para > .01) { P(x => 1 - x * x / 2, { c: 'sec', a: v.para, w: 2.6 }); P(C, { a: v.para, w: 3.4 }); H.t(g, X(1.05), Y(-.36), '1−x^2/2', { c: 'sec', al: 'c', size: 18, a: v.para }); tx(g, H, X(-1.35), Y(C(1.35)), 'cos x', { al: 'r', dx: -4, dy: -14, a: v.para }); H.dot(g, 0, Y(1), { c: 'main', r: 6, a: v.para }); }
        if (v.cos > .01) { P(C, { c: 'sec', a: v.cos, w: 2.8 }); const q = v.wx > 1 ? 1.2 : .47; tx(g, H, X(q), Y(C(q)), 'cos x', { c: 'sec', al: 'r', dx: -12, dy: v.wx > 1 ? 6 : 14, a: v.cos }); }
        P(f, { a: v.main, w: 3.4 }); H.dot(g, 0, Y(1), { c: 'main', r: 7, hollow: true, a: v.main });
        { const wide = v.wx > 5, q = wide ? -4.7 : v.wx > 1 ? -1.25 : -.42; tx(g, H, X(q), Y(wide ? .36 : (f(q) + C(q)) / 2), 'sin x/x', { al: 'c', dy: wide ? 0 : -2, a: v.main > .9 ? 1 : 0, size: wide ? 18 : 16 }); }
        if (v.pt > .01) { const y = f(v.x); H.seg(g, X(v.x), Y(0), X(v.x), Y(y), { c: 'main', dash: true, a: v.pt }); H.dot(g, X(v.x), Y(y), { c: 'main', r: 8.5, a: v.pt }); H.t(g, X(v.x), Y(y), y.toFixed(3).replace('-', '−'), { al: v.x > 0 ? 'l' : 'r', dx: v.x > 0 ? 14 : -14, dy: y < .2 ? -16 : -6, a: v.pt }); }
        if (v.deg > .01) { P(x => PI / 180 * f(x * PI / 180), { c: 'bad', a: v.deg, w: 3.6 }); H.t(g, X(4.2), Y(.0175), 'π/180 ≈ 0.0175', { c: 'bad', dy: -20, al: 'c', a: v.deg, size: 18 }); }
      }
    };
  }

  /* 闭区间套：一层一层往里缩；c 是读者拿来试的点 */
  {
    const P = [.3, .82, .15, .62, .9, .35, .2, .7, .45, .55], R = [], K = 8, lo = .75, hi = 9.6; { let a = lo, b = hi; for (let i = 0; i < 60; i++) { R.push([a, b]); const c = (b - a) * .4, p = P[i % 10]; a += c * p; b -= c * (1 - p); } }
    const XI = R[59][0], rowY = n => 9.75 - n * .98, ends = (n, v) => {
      const sq = (q, L) => L + (q - L) * (XI + (L < XI ? -v.gap / 2 : v.gap / 2) - L) / (XI - L), A = [sq(R[n - 1][0], lo - .001), sq(R[n - 1][1], hi + .001)], ws = [[1.3, 1.3 + 7.9 / n], [1.3, 1.3 + 3.9 * (1 + 1 / n)], [.55 + (n - 1) * 1.12, .55 + (n - 1) * 1.12 + 1.12 / n]], w = [v.open, v.long, v.walk], w0 = 1 - w[0] - w[1] - w[2]; return [0, 1].map(i => A[i] * w0 + ws[0][i] * w[0] + ws[1][i] * w[1] + ws[2][i] * w[2]);
    }, inside = (n, c, v) => { const e = ends(n, v); return v.open > .5 ? c > e[0] + 1e-6 && c < e[1] - 1e-6 : c >= e[0] - 1e-6 && c <= e[1] + 1e-6; }, gone = (c, v, m) => { for (let n = 1; n <= (m || K); n++) if (!inside(n, c, v)) return n; return 0; };
    F['thm-nested-intervals'] = {
      view: { x: [0, 10.35], y: [-.55, 9.75] },
      base: { c: XI + .72, try: 0, xi: 1, gap: 0, tips: 0, cross: 0, two: 0, uniq: 0, open: 0, long: 0, walk: 0, dim: 0, all: 0 },
      scenes: {
        find: { from: { c: 9.2 }, p: { c: XI + .72, try: 1 }, ms: 1600, drag: true, say: '拖动白点，看它撑到第几层被甩出去', read: v => { const n = gone(v.c, v); return n ? '第 ' + n + ' 层把它甩出去了' : '八层都有它，它就是 $\\xi$'; } },
        tips: { from: { tips: 0 }, p: { tips: 1, xi: 0 }, ms: 900, say: '左端点只往右挪，右端点只往左挪' },
        cross: { p: { cross: 1, xi: 0, dim: 1 }, ms: 900, say: '哪层的左端和哪层的右端比，都是左不过右' },
        two: { from: { two: 0 }, p: { gap: .9, two: 1, xi: 0, tips: 1 }, ms: 1200, say: '左端停在 $\\xi$，右端停在 $\\eta$，先不说它们重合' },
        one: { from: { gap: .9, two: 1 }, p: { gap: 0, two: 0, tips: 1 }, ms: 1900, say: '长度缩到 0，中间的缝也只能是 0' },
        uniq: { from: { c: XI + 2.4 }, p: { c: XI + .55, uniq: 1 }, ms: 1700, say: '再来一个 $\\xi^\\prime$，离得再近也会被甩出去' },
        open: { from: { c: 6 }, p: { open: 1, xi: 0, c: 2.6, try: 1 }, ms: 1200, drag: true, say: '0 不在里面，正数迟早被甩出去', read: v => { const c = (v.c - 1.3) / 7.9; return c <= .002 ? '0 是挖掉的端点，一层都不在里面' : '$c=' + c.toFixed(3) + '$，第 ' + gone(v.c, v, 9999) + ' 层就没有它了'; } },
        long: { p: { long: 1, xi: 0, all: 1 }, ms: 1200, say: '长度停在 1，0 到 1 每个点都留下了' },
        walk: { p: { walk: 1, xi: 0 }, ms: 1200, say: '一层一层往右走，谁也不套着谁' }
      },
      at: { stmt: 'find', 'step-0': 'tips', 'step-1': 'cross', 'step-2': 'two', 'step-3': 'one', 'step-4': 'uniq' },
      conds: [
        { scene: 'open', breaks: 'step-3', why: '算出来 $\\xi=0$，可 0 是每一层都挖掉的端点，“$\\xi$ 属于所有区间”这句落空。' },
        { scene: 'long', breaks: 'step-3', why: '$b_n-a_n$ 停在 1，$\\xi=0$，$\\eta=1$，找不到一层比 $\\eta-\\xi$ 还短，推不出相等。' },
        { scene: 'walk', breaks: 'step-0', why: '不套着，$b_n$ 就不是往左挪：1 层右端是 2，2 层右端是 2.5，单调减少不成立。' }
      ],
      grab: { p: 'c', at: v => [v.c, 0], range: [.4, 10], wide: true, set: (x, y, v) => v.open > .5 ? (abs(x - 1.3) < .12 ? 1.3 : max(1.3, x)) : abs(x - XI) < .16 ? XI : x },
      draw(g, v, H) {
        const T = v.try, bad = v.open + v.long + v.walk > .5; H.seg(g, 0, .9, 10.35, .9, { c: 'muted', w: 1.3 });
        if (v.all > .01) { H.rect(g, 1.3, .9, 5.2, g.y1, { c: 'bad', fill: .25, line: false, a: v.all }); H.t(g, 1.3, .9, '0', { dy: 16, al: 'c', c: 'bad', a: v.all }); H.t(g, 5.2, .9, '1', { dy: 16, al: 'c', c: 'bad', a: v.all }); }
        if (v.open > .01) { H.seg(g, 1.3, .9, 1.3, g.y1, { c: 'bad', dash: true, w: 2, a: v.open }); H.t(g, 1.3, .9, '0', { dy: 16, al: 'c', c: 'bad', size: 19, a: v.open }); }
        if (v.xi > .01) { H.seg(g, XI, .9, XI, g.y1, { c: 'main', w: 2, dash: true, a: v.xi }); H.t(g, XI, .9, v.gap < .02 && v.tips > .5 ? 'ξ=η' : 'ξ', { dy: 16, al: 'c', c: 'main', size: 20, a: v.xi }); }
        if (v.two > .01) { const e = v.gap / 2; H.rect(g, XI - e, .9, XI + e, g.y1, { c: 'main', fill: .2, line: false, a: v.two }); H.seg(g, XI - e, .9, XI - e, g.y1, { c: 'sec', w: 2, dash: true, a: v.two }); H.seg(g, XI + e, .9, XI + e, g.y1, { c: 'third', w: 2, dash: true, a: v.two }); H.t(g, XI - e, .9, 'ξ', { dy: 16, al: 'r', dx: 3, c: 'sec', size: 20, a: v.two }); H.t(g, XI + e, .9, 'η', { dy: 16, al: 'l', dx: -3, c: 'third', size: 20, a: v.two }); }
        for (let n = 1; n <= K; n++) {
          const e = ends(n, v), y = rowY(n), hit = T + v.uniq > .5 ? inside(n, v.c, v) : true, al = (hit ? 1 : .32) * (v.dim > .5 && n !== 3 && n !== 5 ? .3 : 1);
          H.seg(g, e[0], y, e[1], y, { c: v.walk > .5 ? 'bad' : 'ink', w: 5, a: al }); if (v.tips > .01 || v.dim > .01) { const q = max(v.tips, v.dim); H.dot(g, e[0], y, { c: 'sec', r: 4.8, a: al * q }); H.dot(g, e[1], y, { c: 'third', r: 4.8, a: al * q }); }
          if (v.open > .01) { H.dot(g, e[0], y, { hollow: true, r: 4.2, a: al * v.open }); H.dot(g, e[1], y, { hollow: true, r: 4.2, a: al * v.open }); }
        }
        const top = ends(1, v), y1 = rowY(1); if (!bad && v.tips + v.two < .5 && v.dim < .5) { H.t(g, top[0], y1, 'a_1', { dy: 17, al: 'c', size: 16 }); H.t(g, top[1], y1, 'b_1', { dy: 17, al: 'c', size: 16 }); const q = ends(2, v); H.t(g, q[0], rowY(2), 'a_2', { dy: 17, al: 'c', size: 16, a: v.uniq > .5 ? 0 : 1 }); H.t(g, q[1], rowY(2), 'b_2', { dy: 17, al: 'c', size: 16, a: v.uniq > .5 ? 0 : 1 }); }
        if (v.tips > .5 && v.two < .5 && v.xi < .5) { H.t(g, ends(1, v)[0], y1, 'a_n', { c: 'sec', dy: 19, al: 'c', a: v.tips }); H.t(g, ends(1, v)[1], y1, 'b_n', { c: 'third', dy: 19, al: 'c', a: v.tips }); }
        if (v.cross > .01) { const p = ends(3, v)[0], q = ends(5, v)[1]; H.seg(g, p, rowY(3), p, .9, { c: 'sec', dash: true, w: 2, a: v.cross }); H.seg(g, q, rowY(5), q, .9, { c: 'third', dash: true, w: 2, a: v.cross }); H.t(g, p, .9, 'a_m', { dy: 16, al: 'c', c: 'sec', size: 18, a: v.cross }); H.t(g, q, .9, 'b_n', { dy: 16, al: 'c', c: 'third', size: 18, a: v.cross }); H.t(g, p, rowY(3), '第 m 层', { dx: -10, al: 'r', size: 16, a: v.cross }); H.t(g, q, rowY(5), '第 n 层', { dx: 12, size: 16, a: v.cross }); }
        if (T > .01) { const k = !gone(v.c, v) && v.open < .5; H.seg(g, v.c, 0, v.c, g.y1, { c: k ? 'main' : 'ink2', w: 2, a: T }); H.dot(g, v.c, .3, { r: 9, c: k ? 'main' : 'ink', a: T }); }
        if (v.uniq > .01) { H.seg(g, v.c, .9, v.c, g.y1, { c: 'sec', w: 2, a: v.uniq }); H.t(g, v.c, .9, 'ξ′', { dy: 16, al: 'l', dx: -2, c: 'sec', size: 20, a: v.uniq }); }
        if (v.walk > .5) { H.t(g, 1.05, rowY(1), '[1, 2]', { dy: 19, dx: 0, al: 'c', size: 16, a: v.walk }); H.t(g, ends(3, v)[1], rowY(3), '[3, 10/3]', { dx: 10, size: 16, a: v.walk }); H.t(g, ends(6, v)[1], rowY(6), '[6, 37/6]', { dx: 10, size: 16, a: v.walk }); }
      }
    };
  }

  /* 致密性定理：对半切，留下有无穷多项的那一半 */
  {
    const L = [-.33, .28, .74], who = n => n === 5 || n === 11 || n === 17 || (n > 20 && n < 40 && n % 7 === 3) || (n > 40 && n % 5 === 1) ? 0 : 1 + (abs(S(n * 12.9898) * 43758.5) % 1 > .5 ? 1 : 0), f = n => max(-.97, min(.97, L[who(n)] + (who(n) ? .6 * C(2.4 * n) / Math.pow(n, .72) : .62 * C(2.3 * n - .7) / Math.pow(n, 1.1)))), NM = 58, B = [[-1, 1]];
    for (let k = 0; k < 7; k++) { const q = B[k], c = (q[0] + q[1]) / 2; B.push(L.some(z => z > q[0] && z < c) ? [q[0], c] : [c, q[1]]); }
    const XI = L[0], pick = []; { let n = 0; for (let k = 0; k < 7; k++) { n++; while (n < 400 && !(f(n) >= B[k][0] && f(n) <= B[k][1])) n++; pick.push(n); } }
    const mid = (k, i) => { const a = Math.floor(k), t = k - a, p = B[min(a, 7)], q = B[min(a + 1, 7)]; return p[i] + (q[i] - p[i]) * t; };
    F['thm-bolzano-weierstrass'] = {
      view: { x: [-6.2, 59.5], y: [-1.42, 1.22] },
      base: { k: 0, std: 1, half: 0, xi: 0, pick: 0, line: 0, rest: 1, off: 0, lab: 1 },
      scenes: {
        find: { from: { k: 0, pick: 0 }, p: { k: 3, pick: 1 }, ms: 2000, say: '拨一下：对半切，留下挤着无穷多项的那半', knob: { p: 'k', min: 0, max: 6, step: 1, label: x => '切 ' + Math.round(x) + ' 次' }, read: v => '每切一次挑一项，已经挑了 ' + (Math.round(v.k) + 1) + ' 项，越挑越靠近' },
        box: { p: { k: 0 }, ms: 800, say: '全部项都关在 $[-M,M]$ 里' },
        half: { from: { half: 0 }, p: { k: 0, half: 1 }, ms: 1000, say: '切成两半，不可能两半都只有有限项' },
        nest: { from: { k: 0 }, p: { k: 6, xi: 1, rest: .55 }, ms: 2600, say: '一层套一层，缩到一个点 $\\xi$' },
        pick: { from: { k: 5, pick: 0 }, p: { k: 5, pick: 1, rest: .3, xi: .6 }, ms: 1300, say: '每一层挑一项，下标越挑越大' },
        conv: { from: { line: 0 }, p: { k: 6, pick: 1, line: 1, rest: .12, xi: 1 }, ms: 1400, say: '黄点被区间押着，走到 $\\xi$ 去' },
        off: { p: { std: 0, off: 1 }, ms: 900, say: '多高的围栏都跳得出去，越跳越远' }
      },
      at: { stmt: 'find', 'step-0': 'box', 'step-1': 'half', 'step-2': 'nest', 'step-3': 'pick', 'step-4': 'conv' },
      conds: [{ scene: 'off', breaks: 'step-0', why: '$x_n=(-1)^nn$ 没有哪个 $M$ 罩得住，第一个区间 $[-M,M]$ 就画不出来。' }],
      draw(g, v, H) {
        const o = v.std, y0 = -1.14, K = Math.round(v.k); H.seg(g, 0, y0, g.x1, y0, { c: 'muted', w: 1.3 }); H.t(g, g.x1, y0, 'n', { dx: -8, dy: 14, al: 'r', c: 'ink2' });
        if (o > .01) {
          [[1, 'M'], [-1, '−M']].forEach(q => { H.seg(g, 0, q[0], g.x1, q[0], { c: 'ink2', w: 1.8, a: o }); H.t(g, 0, q[0], q[1], { dx: -6, al: 'r', size: 17, dy: q[0] > 0 ? 2 : -3, a: o }); });
          for (let k = 1; k <= Math.floor(v.k + 1e-6); k++) H.rect(g, 0, B[k][0], g.x1, B[k][1], { c: 'sec', fill: .13, w: 1.1, a: o * .9 }); if (v.k % 1 > .02) H.rect(g, 0, mid(v.k, 0), g.x1, mid(v.k, 1), { c: 'sec', fill: .13, w: 1.1, a: o * .9 });
          if (v.half > .01) { H.seg(g, 0, 0, g.x1, 0, { c: 'main', w: 2.8, a: o * v.half }); H.t(g, 0, 0, 'c', { dx: -8, al: 'r', c: 'main', size: 19, a: o * v.half }); H.rect(g, 0, -1, g.x1, 0, { c: 'sec', fill: .26, line: false, a: o * v.half }); }
          if (v.xi > .01) { H.seg(g, 0, XI, g.x1, XI, { c: 'main', w: 2, dash: true, a: o * v.xi }); H.t(g, 0, XI, 'ξ', { dx: -8, al: 'r', c: 'main', size: 20, a: o * v.xi }); }
          const got = n => v.pick > .01 && pick.indexOf(n) >= 0 && pick.indexOf(n) <= K; dots(g, H, f, { n: NM, r: 3.8, a: o * v.rest, al: n => got(n) ? 0 : 1 });
          if (v.line > .01) for (let i = 0; i < K; i++) H.seg(g, pick[i], f(pick[i]), pick[i + 1], f(pick[i + 1]), { c: 'main', w: 1.8, a: o * v.line });
          if (v.pick > .01) for (let i = 0; i <= K; i++) { H.dot(g, pick[i], f(pick[i]), { c: 'main', r: 6.2, a: o * v.pick }); if (v.rest < .5 && i < 5 && (!i || pick[i] - pick[i - 1] > 3)) { H.seg(g, pick[i], y0, pick[i], f(pick[i]), { c: 'main', dash: true, w: 1.2, a: o * v.pick * .8 }); H.t(g, pick[i], y0, 'n_' + (i + 1), { c: 'main', dy: 14, al: 'c', size: 16, a: o * v.pick }); } }
        }
        if (v.off > .01) { const q = v.off, k = .042; H.seg(g, 0, 0, g.x1, 0, { c: 'muted', w: 1.2, a: q }); [[12.5, 'M'], [-12.5, '−M']].forEach(z => { H.seg(g, 0, z[0] * k, g.x1, z[0] * k, { c: 'sec', w: 2.4, a: q }); H.t(g, 0, z[0] * k, z[1], { dx: -6, al: 'r', c: 'sec', a: q }); }); for (let n = 1; n < 29; n++) { const s = n % 2 ? -1 : 1; if (abs(k * n) < 1.14) H.seg(g, n * 1.5, k * n * s, n * 1.5 + 1.5, -k * (n + 1) * s, { c: n > 12 ? 'bad' : 'ink', w: 1.2, a: q * .45 }); if (k * n < 1.12) H.dot(g, n * 1.5, k * n * s, { r: 4.6, c: n > 12 ? 'bad' : 'ink', a: q }); } H.t(g, 46, .85, 'x_n = (−1)^nn', { c: 'bad', al: 'c', size: 18, a: q }); }
      }
    };
  }

  /* 函数版的单调有界 */
  {
    const A = 2.35, f = x => A - 1.85 * Math.pow(1 - x / 4, 1.7) + .05 * S(5 * x) * (1 - x / 4), top = f(4), g1 = x => top - 1.62 * Math.exp(-.62 * x) - .12 * Math.exp(-.3 * x);
    F['thm-monotone-bounded-fn'] = {
      view: { x: [-.55, 4.75], y: [-.62, 3.05] },
      base: { x: 1.4, std: 1, inf: 0, pt: 0, eps: 0, fl: 1, mir: 0, sin: 0, hyp: 0, e: .42, cap: 1 },
      scenes: {
        find: { from: { x: .2 }, p: { x: 3.1, pt: 1 }, ms: 1900, drag: true, say: '拖动 $x$ 往 $x_0$ 走，看高度往哪儿贴', read: v => '离 $x_0$ 还有 $' + (4 - v.x).toFixed(2) + '$，离 $A$ 还差 $' + (top - f(v.x)).toFixed(2) + '$' },
        eps: { from: { eps: 0 }, p: { eps: 1 }, ms: 1100, say: '$x_1$ 越过 $A-\\varepsilon$，右边这一段就全在带子里' },
        inf: { from: { inf: 0 }, p: { inf: 1, eps: 1 }, ms: 1600, say: '一直往右走也一样，$X$ 就取 $x_1$' },
        flip: { from: { fl: 1 }, p: { fl: -1 }, ms: 1500, say: '上下翻面就是单调减少，左右翻面就是右极限' },
        sin: { p: { std: 0, sin: 1 }, ms: 900, say: '越靠近 0 抖得越快，高度没个准' },
        hyp: { p: { std: 0, hyp: 1 }, ms: 900, say: '一路往上冲，上面没有东西挡' }
      },
      at: { stmt: 'find', 'step-0': 'eps', 'step-1': 'inf', 'step-2': 'flip' },
      conds: [
        { scene: 'sin', breaks: 'step-0', why: '$f(x_1)=1$ 之后马上又掉到 $-1$，“$x_1$ 右边都不低于 $f(x_1)$”不成立。' },
        { scene: 'hyp', breaks: 'step-0', why: '$-\\frac1x$ 在 0 的左边没有上界，上确界 $A$ 不存在，第一句就断了。' }
      ],
      grab: { p: 'x', at: v => [v.x, f(v.x)], range: [.02, 3.97] },
      draw(g, v, H) {
        const o = v.std, mid = 1.35, m = y => mid + (y - mid) * v.fl, F0 = x => { const u = Math.max(0, Math.min(4, x)); return m(v.inf < .001 ? f(u) : (1 - v.inf) * f(u) + v.inf * g1(x)); }, a = m(top), R = 4 + v.inf * (g.x1 - 4);
        if (o > .01) {
          let x1 = 4; for (let x = 0; x < 4.6; x += .004) if ((v.inf > .5 ? g1(x) : f(Math.min(4, x))) > top - v.e) { x1 = x + .004; break; }
          H.axis(g, { marks: [], a: o }); if (v.eps > .01) { H.rect(g, x1, a - v.e, R, a, { c: 'main', fill: .28, line: false, a: o * v.eps }); H.seg(g, g.x0 + .55, a - v.e, g.x1, a - v.e, { c: 'main', w: 1.6, a: o * v.eps }); H.t(g, 0, a - v.e, 'A−ε', { dx: -6, dy: 3, al: 'r', c: 'main', size: 14.5, a: o * v.eps }); H.seg(g, x1, 0, x1, a - v.e, { c: 'main', dash: true, a: o * v.eps }); H.t(g, x1, 0, v.inf > .5 ? 'X=x_1' : 'x_1', { dy: 17, al: 'c', c: 'main', size: 18, a: o * v.eps }); if (v.inf < .3) { H.arrow(g, 4, .22, x1, .22, { c: 'main', a: o * v.eps }); H.t(g, (x1 + 4) / 2, .22, 'δ', { c: 'main', al: 'c', dy: -14, size: 19, a: o * v.eps }); } }
          H.seg(g, 0, a, g.x1, a, { c: 'main', dash: true, w: 2, a: o }); H.t(g, 0, a, 'A', { dx: -8, al: 'r', c: 'main', size: 19, a: o }); H.seg(g, 4, 0, 4, Math.max(a, .1), { c: 'ink2', dash: true, a: o * (1 - v.inf) }); H.t(g, 4, 0, 'x_0', { dy: 17, al: 'c', size: 18, a: o * (1 - v.inf) });
          H.par(g, t => { const x = t * R; return [x, F0(x)]; }, { a: o, w: 3.4 }); H.dot(g, 4, a, { c: 'main', hollow: true, r: 6.5, a: o * (1 - v.inf) }); if (v.eps > .01) H.dot(g, x1, F0(x1), { c: 'main', r: 6, a: o * v.eps });
          if (v.pt > .01) { H.seg(g, v.x, 0, v.x, f(v.x), { c: 'main', dash: true, a: o * v.pt }); H.seg(g, 0, f(v.x), v.x, f(v.x), { c: 'main', dash: true, a: o * v.pt * .7 }); H.dot(g, v.x, f(v.x), { c: 'main', r: 8.5, a: o * v.pt }); H.t(g, v.x, 0, 'x', { dy: 17, al: 'c', c: 'main', size: 19, a: o * v.pt * (v.x < 3.7 ? 1 : 0) }); }
        }
        if (v.sin > .01) { const q = v.sin, y = u => 1.4 + 1.15 * u; H.seg(g, 0, y(0), g.x1, y(0), { c: 'muted', w: 1.3, a: q }); [[1, '1'], [-1, '−1']].forEach(z => { H.seg(g, 0, y(z[0]), g.x1, y(z[0]), { c: 'muted', dash: true, w: 1.3, a: q }); H.t(g, 0, y(z[0]), z[1], { dx: -8, al: 'r', c: 'ink2', a: q }); }); H.par(g, t => { const u = 1 + 34 * t * t, x = -1 / u; return [4 + 4 * x, y(S(1 / x))]; }, { n: 1500, c: 'bad', w: 2.2, a: q }); H.t(g, 4, y(-1), '0', { dy: 17, al: 'c', size: 18, a: q }); H.t(g, 0, y(-1), '−1', { dy: 17, al: 'c', c: 'ink2', size: 16, dx: 10, a: q }); tx(g, H, 1.5, y(.25), 'sin (1/x)', { size: 18, al: 'c', a: q }); H.seg(g, 4, y(-1.15), 4, g.y1, { c: 'ink2', dash: true, a: q }); }
        if (v.hyp > .01) { const q = v.hyp, k = .42; H.axis(g, { marks: [], a: q }); H.seg(g, 4, 0, 4, g.y1, { c: 'ink2', dash: true, a: q }); H.t(g, 4, 0, '0', { dy: 17, al: 'c', size: 18, a: q }); H.t(g, 0, 0, '−1', { dy: 17, al: 'c', c: 'ink2', a: q }); H.par(g, t => { const x = -1 + t * .93; return [4 + 4 * x, k * -1 / x]; }, { c: 'bad', w: 3.4, a: q }); H.t(g, 1.5, 1.35, 'f(x) = −1/x', { al: 'c', size: 18, a: q }); }
      }
    };
  }

  /* sin x < x < tan x：三块套着的面积，右边是把三个长度立起来比 */
  F['lem-sin-x-tan'] = {
    tall: 236, view: { x: [-.16, 2.36], y: [-.24, 1.28], eq: true },
    base: { x: .8, tri: 1, sec: 1, big: 1, bars: 0, pt: 0, len: 0, slim: 0, fig: 1, graph: 0, nm: 1 },
    scenes: {
      find: { from: { x: .3 }, p: { x: .8, bars: 1, pt: 1, tri: .8, sec: .8, big: .8 }, ms: 1800, drag: true, say: '拖动 $B$：三根柱子靠拢，高矮从不换', read: v => '$\\sin x=' + S(v.x).toFixed(3) + '$，$x=' + v.x.toFixed(3) + '$，$\\tan x=' + Math.tan(v.x).toFixed(3) + '$' },
      draw: { from: { big: 0 }, p: { tri: 0, sec: 0, big: 0, len: 1 }, ms: 1000, say: '$A$ 处立切线，延长 $OB$ 碰到它，交点是 $D$' },
      areas: { from: { tri: 0, sec: 0, big: 0 }, p: { tri: 1, sec: 1, big: 1, len: .6 }, ms: 1700, say: '小三角形、扇形、大三角形，一个套一个' },
      slim: { from: { slim: 0 }, p: { tri: .45, sec: 0, big: 0, slim: 1 }, ms: 1300, say: '每次多出来的这两块都有面积，所以是严格小于' },
      graph: { from: { graph: 0 }, p: { fig: 0, graph: 1, nm: 0 }, ms: 1000, say: '到处都有 $|\\sin x|\\le|x|$，只在 0 处碰上' }
    },
    at: { stmt: 'find', 'step-0': 'draw', 'step-1': 'areas', 'step-2': 'slim', 'step-3': 'graph' },
    grab: { p: 'x', at: v => [C(v.x), S(v.x)], range: [.09, .87], set: (x, y) => Math.atan2(max(0, y), max(.01, x)) },
    draw(g, v, H) {
      const x = v.x, B = [C(x), S(x)], D = Math.tan(x), o = v.fig;
      if (o > .01) {
        H.par(g, t => { const p = [[0, 0], [1, 0], [1, D], [0, 0]]; const k = Math.min(2.999, t * 3), i = Math.floor(k), u = k - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u]; }, { c: 'sec', fill: .42, a: o * v.big });
        H.ring(g, 0, 0, 1, { from: 0, to: x, c: 'main', fill: .5, a: o * v.sec }); H.par(g, t => t < .5 ? [B[0] * t * 2, B[1] * t * 2] : [B[0] + (1 - B[0]) * (t * 2 - 1), B[1] * (2 - 2 * t)], { c: 'third', fill: .42, a: o * v.tri });
        if (v.slim > .01) { H.par(g, t => { const a = x * t; return [C(a), S(a)]; }, { c: 'main', fill: .8, a: o * v.slim }); H.par(g, t => t < .6 ? [C(x * t / .6), S(x * t / .6)] : t < .8 ? [B[0] + (1 - B[0]) * (t - .6) / .2, B[1] + (D - B[1]) * (t - .6) / .2] : [1, D * (1 - (t - .8) / .2)], { c: 'sec', fill: .75, a: o * v.slim }); }
        H.seg(g, g.x0, 0, 1.22, 0, { c: 'muted', w: 1.3, a: o }); H.ring(g, 0, 0, 1, { from: 0, to: PI / 2, c: 'ink2', w: 1.4, a: o * .8 }); H.seg(g, 0, 0, 1, D, { c: 'ink', w: 2, a: o }); H.seg(g, B[0], B[1], 1, 0, { c: 'ink', w: 1.6, a: o });
        H.seg(g, 1, 0, 1, D, { c: 'sec', w: 4, a: o }); H.ring(g, 0, 0, 1, { from: 0, to: x, c: 'main', w: 4.5, a: o }); H.seg(g, B[0], B[1], B[0], 0, { c: 'third', w: 3.6, a: o });
        H.t(g, 0, 0, 'O', { dx: -4, dy: 15, al: 'c', a: o }); H.t(g, 1, 0, 'A', { dx: 5, dy: 15, al: 'c', a: o }); H.t(g, B[0], B[1], 'B', { dx: -6, dy: -18, al: 'c', a: o * (x > .3 ? 1 : 0) }); H.t(g, 1, D, 'D', { dx: 9, dy: -4, a: o * (x > .3 ? 1 : 0) }); if (x > .35) H.t(g, .2 * C(x / 2), .2 * S(x / 2), 'x', { al: 'c', dx: 5, size: 16, a: o * (v.nm) });
        H.dot(g, B[0], B[1], { r: 5 + 4 * v.pt, a: o });
        if (v.bars > .01) [[S(x), 'sin x', 'third'], [x, 'x', 'main'], [D, 'tan x', 'sec']].forEach((q, i) => { const X = 1.5 + i * .3; H.rect(g, X - .045, 0, X + .045, q[0], { c: q[2], fill: .92, line: false, a: o * v.bars }); tx(g, H, X, 0, q[1], { dy: 15, al: 'c', c: q[2], size: 15.5, a: o * v.bars }); });
        if (v.bars > .01) H.seg(g, 1.36, 0, 2.3, 0, { c: 'muted', w: 1.3, a: o * v.bars });
        if (v.len > .01) { tx(g, H, 1.62, .95, '(cos x, sin x)', { al: 'c', a: 0 }); H.t(g, 1.4, 1.0, 'D 的高是', { a: o * v.len * (v.big < .5 ? 1 : 0), size: 16 }); tx(g, H, 1.95, 1.0, 'tan x', { c: 'sec', a: o * v.len * (v.big < .5 ? 1 : 0), size: 18 }); H.t(g, 1.4, .72, 'B 的高是', { a: o * v.len * (v.big < .5 ? 1 : 0), size: 16 }); tx(g, H, 1.95, .72, 'sin x', { c: 'third', a: o * v.len * (v.big < .5 ? 1 : 0), size: 18 }); H.t(g, 1.4, .44, '弧长是', { a: o * v.len * (v.big < .5 ? 1 : 0), size: 16 }); H.t(g, 1.95, .44, 'x', { c: 'main', a: o * v.len * (v.big < .5 ? 1 : 0), size: 18 }); }
        if (v.big > .5 && v.bars < .5) [['tan x', 'sec', 1.0], ['x', 'main', .72], ['sin x', 'third', .44]].forEach((q, i) => { H.t(g, 1.4, q[2], ['大三角形', '扇形', '小三角形'][i], { size: 16, c: q[1], a: o * v.big }); tx(g, H, 1.95, q[2], '½ ' + q[0], { size: 17, c: q[1], a: o * v.big }); });
        if (v.slim > .5) { H.t(g, 1.4, .85, '扇形多出弓形', { c: 'main', size: 16, a: o * v.slim }); H.t(g, 1.4, .57, '外面又多一角', { c: 'sec', size: 16, a: o * v.slim }); }
      }
      if (v.graph > .01) { const q = v.graph, cx = (g.x0 + g.x1) / 2, cy = .5, k = .4, m = u => cx + u * k, n = u => cy + u * k; H.seg(g, g.x0, cy, g.x1, cy, { c: 'muted', w: 1.3, a: q }); H.seg(g, cx, g.y0, cx, g.y1, { c: 'muted', w: 1.3, a: q }); H.seg(g, m(-4), n(-4), m(4), n(4), { c: 'main', w: 2.8, a: q }); H.seg(g, m(-4), n(4), m(4), n(-4), { c: 'main', w: 2.8, a: q * .45 }); H.fn(g, X => n(S((X - cx) / k)), { a: q, w: 3.4 }); H.t(g, m(1.55), n(1.55), 'y = x', { c: 'main', dx: 10, dy: 2, a: q }); tx(g, H, m(2.35), n(S(2.35)), 'y = sin x', { dx: -2, dy: -14, a: q }); H.t(g, cx, cy, '0', { dx: 0, dy: 18, al: 'c', c: 'ink2', a: q }); }
    }
  };

  /* 柯西收敛准则：尾巴装进多高的框 */
  {
    const a = 1.5, f = n => a + 1.9 * C(2.4 * n) / Math.pow(n, .75), BX = N => { let p = -9, q = 9; for (let n = N + 1; n < 700; n++) { p = max(p, f(n)); q = min(q, f(n)); } return [q, p]; }, sub = [2, 5, 8, 10, 13, 16, 18, 21, 24, 26];
    const need = e => { for (let N = 1; N < 600; N++) { const b = BX(N); if (b[1] - b[0] < e) return N; } return 600; };
    F['thm-cauchy-criterion'] = {
      view: { x: [-3.4, 27.4], y: [-.6, 3.05] },
      base: { N: 7, std: 1, box: 0, hand: 0, belt: 0, pair: 0, M: 0, sub: 0, pull: 0, lim: 0, dim: 0, ln: 0, n: 6 },
      scenes: {
        find: { from: { N: 1 }, p: { N: 7, box: 1, hand: 1 }, ms: 2000, drag: true, say: '往右拖 $N$，看装得下尾巴的框变多矮', read: v => { const b = BX(Math.round(v.N)); return '$N=' + Math.round(v.N) + '$，后面任意两项相差不超过 $' + (b[1] - b[0]).toFixed(2) + '$'; } },
        nec: { from: { pair: 0 }, p: { N: 7, belt: 1, lim: 1, pair: 1 }, ms: 1100, say: '都离 $a$ 不到 $\\frac\\varepsilon2$，彼此就不到 $\\varepsilon$' },
        bd: { from: { M: 0 }, p: { N: need(1), box: 1, M: 1 }, ms: 1200, say: '尾巴关在高 1 的框里，头上只有有限个' },
        sub: { from: { sub: 0, lim: 0 }, p: { sub: 1, lim: 1, dim: 1 }, ms: 1300, say: '有界就能挑出一串收敛的，它的极限是候选 $a$' },
        pull: { from: { pull: 0 }, p: { sub: 1, lim: 1, dim: .8, pull: 1 }, ms: 1300, say: '$x_n$ 挨着 $x_{n_k}$，$x_{n_k}$ 挨着 $a$' },
        ln: { from: { n: 2 }, p: { std: 0, ln: 1, n: 12 }, ms: 1900, say: '相邻的越挨越近，$x_{2n}$ 总比 $x_n$ 高出 $\\ln2$' }
      },
      at: { stmt: 'find', 'step-0': 'nec', 'step-1': 'bd', 'step-2': 'sub', 'step-3': 'pull' },
      conds: [{ scene: 'ln', breaks: 'step-1', why: '$\\ln n$ 后面的项想差多远就能差多远，$|x_m-x_n|\\lt1$ 保不住，它也没有界。' }],
      grab: { p: 'N', at: v => [v.N, 0], range: [1, 23], step: 1, wide: true },
      draw(g, v, H) {
        const o = v.std, N = Math.round(v.N), b = BX(N);
        if (o > .01) {
          H.axis(g, { marks: [], a: o }); if (v.belt > .01) { const e = .42; H.rect(g, 0, a - e, g.x1, a + e, { c: 'main', fill: .17, line: false, a: o * v.belt }); H.t(g, 0, a + e, 'ε/2', { dx: -8, dy: -3, al: 'r', c: 'main', size: 16, a: o * v.belt }); H.t(g, 0, a - e, 'ε/2', { dx: -8, dy: 3, al: 'r', c: 'main', size: 16, a: o * v.belt }); }
          level(g, H, a, 'a', { a: o * v.lim }); if (v.box > .01) { H.rect(g, N + .5, b[0] - .03, g.x1 + 1, b[1] + .03, { c: 'main', fill: .2, w: 2.2, a: o * v.box }); H.arrow(g, N + .1, (b[0] + b[1]) / 2, N + .1, b[1], { c: 'main', a: o * v.box }); H.arrow(g, N + .1, (b[0] + b[1]) / 2, N + .1, b[0], { c: 'main', a: o * v.box }); H.t(g, N + .1, b[1] > 2.2 ? b[1] - .2 : b[1], v.M > .5 ? '< 1' : '< ε', { c: 'main', dx: -2, dy: v.M > .5 ? -16 : -14, al: 'c', size: 18, a: o * v.box }); H.seg(g, N, 0, N, b[0], { c: 'ink2', dash: true, a: o * v.box }); H.dot(g, N, 0, { r: 9, a: o * v.hand }); H.t(g, N, 0, v.M > .5 ? 'N_1' : 'N', { dy: v.hand > .5 ? 20 : 17, al: 'c', size: 18, a: o * v.box }); }
          if (v.M > .01) { H.seg(g, 0, 2.82, g.x1, 2.82, { c: 'sec', w: 2.4, a: o * v.M }); H.t(g, 0, 2.82, 'M', { dx: -8, al: 'r', c: 'sec', size: 18, a: o * v.M }); }
          dots(g, H, f, { a: o, r: 4.6, al: n => v.sub > .5 && sub.indexOf(n) >= 0 ? 0 : 1 - .7 * v.dim, col: n => v.box > .5 && n > N ? 'main' : 'ink' });
          if (v.sub > .01) sub.forEach(n => H.dot(g, n, f(n), { c: 'main', r: 6, a: o * v.sub }));
          if (v.pair > .01) { const m = 9, n = 13; [m, n].forEach((q, i) => { H.seg(g, q, f(q), q, a, { c: 'sec', w: 4, a: o * v.pair }); H.dot(g, q, f(q), { c: 'sec', r: 7, a: o * v.pair }); H.t(g, q, f(q), i ? 'x_n' : 'x_m', { c: 'sec', al: 'c', dy: f(q) > a ? -18 : 18, size: 18, a: o * v.pair }); }); }
          if (v.pull > .01) { const n = 9, k = 13, y = f(k); H.seg(g, n, f(n), n, y, { c: 'sec', w: 4.5, a: o * v.pull }); H.seg(g, n, y, k, y, { c: 'sec', dash: true, a: o * v.pull }); H.seg(g, k, y, k, a, { c: 'third', w: 4.5, a: o * v.pull }); H.dot(g, n, f(n), { r: 7, a: o * v.pull }); H.dot(g, k, y, { c: 'main', r: 7, a: o * v.pull }); H.t(g, n, f(n), 'x_n', { al: 'c', dy: f(n) > y ? -18 : 19, size: 18, a: o * v.pull }); H.t(g, k, y, 'x_n', { c: 'main', dx: 3, dy: -18, size: 18, a: o * v.pull }); H.t(g, k, y, 'k', { c: 'main', dx: 23, dy: -11, size: 11, a: o * v.pull }); }
        }
        if (v.ln > .01) { const q = v.ln, k = .72, L = n => .12 + k * Math.log(n), n = Math.round(v.n), y0 = 0; H.axis(g, { marks: [], a: q }); dots(g, H, L, { a: q, r: 4.6 }); H.seg(g, n, L(n), 2 * n, L(n), { c: 'bad', dash: true, a: q }); H.seg(g, 2 * n, L(n), 2 * n, L(2 * n), { c: 'bad', w: 4.5, a: q }); H.dot(g, n, L(n), { c: 'bad', r: 6.5, a: q }); H.dot(g, 2 * n, L(2 * n), { c: 'bad', r: 6.5, a: q }); tx(g, H, 2 * n, (L(n) + L(2 * n)) / 2, 'ln 2', { c: 'bad', dx: -10, al: 'r', size: 19, a: q }); H.t(g, n, 0, 'n', { dy: 17, al: 'c', size: 18, a: q }); H.t(g, 2 * n, 0, '2n', { dy: 17, al: 'c', size: 18, a: q }); tx(g, H, 3.4, 2.45, 'x_n = ln n', { size: 18, a: q }); [3, 6].forEach(m => { H.seg(g, m, L(m), 2 * m, L(m), { c: 'muted', dash: true, a: q }); H.seg(g, 2 * m, L(m), 2 * m, L(2 * m), { c: 'muted', w: 3.5, a: q }); }); }
      }
    };
  }

  /* 递推数列：在 y = f(x) 和 y = x 中间走折线 */
  {
    const f = x => sqrt(2 + x), walk = (g, H, x1, h, n, o) => { let x = x1; for (let i = 0; i < n; i++) { const y = h(x), a = o.a * (i < 3 ? 1 : .9); H.seg(g, x, i ? x : 0, x, y, { c: 'main', w: 2.4, a, dash: !i }); H.seg(g, x, y, y, y, { c: 'main', w: 2.4, a }); x = y; if (x > 60) break; } }, sqrt = Math.sqrt;
    F['meth-s13-recursion'] = {
      view: { x: [-.42, 4.4], y: [-.62, 3.15] }, base: { x: .25, one: 1, n: 9, lim: 1, dbl: 0, hand: 0, m: 2 },
      scenes: {
        find: { from: { x: 3.4 }, p: { x: .25, hand: 1 }, ms: 1900, drag: true, say: '拖动 $x_1$：从哪头出发，折线都走进同一个角', read: v => { let x = v.x; for (let i = 0; i < 4; i++) x = f(x); return '$x_1=' + v.x.toFixed(2) + '$，第 5 项已经是 $' + x.toFixed(4) + '$，奔着 2 去'; } },
        up: { from: { n: 1 }, p: { n: 6, x: .25 }, ms: 1700, say: '$f$ 是往上走的：第一步往右，后面每步都往右' },
        lim: { p: { n: 9, lim: 2 }, ms: 900, say: '两边取极限，就是找两条线的交点 $a=f(a)$' },
        dbl: { from: { dbl: 0 }, p: { one: 0, dbl: 1 }, ms: 1100, say: '$x_{n+1}=2x_n$ 交点也有，在 0，折线却一路跑远' }
      },
      at: { stmt: 'find', 'step-0': 'up', 'step-1': 'lim', 'step-2': 'dbl' }, grab: { p: 'x', at: v => [v.x, 0], range: [0, 4.1], wide: true },
      draw(g, v, H) {
        H.axis(g, { marks: [] }); H.seg(g, 0, 0, 0, g.y1, { c: 'muted', w: 1.2 }); H.seg(g, 0, 0, 4.4, 4.4, { c: 'ink2', w: 2 }); H.t(g, 2.75, 2.75, 'y = x', { c: 'ink2', dx: -12, dy: -6, al: 'r' });
        if (v.one > .01) { const o = v.one; H.fn(g, f, { from: 0, w: 3.6, a: o }); H.t(g, 3.7, f(3.7), 'y = f(x)', { dy: 19, al: 'c', a: o }); walk(g, H, v.x, f, Math.round(v.n), { a: o }); let x = v.x; ['x_1', 'x_2', 'x_3'].forEach((s, i) => { if (i) H.seg(g, x, 0, x, x, { c: 'muted', dash: true, a: o }); H.t(g, x, 0, s, { dy: 18, al: 'c', c: 'main', size: 18, a: o * (i && abs(x - 2) < (i > 1 ? .28 : .0) ? 0 : 1) * (v.lim > 1.5 ? 0 : 1) }); x = f(x); }); H.dot(g, 2, 2, { r: 6.5, a: o }); if (v.lim > 1.5) { H.seg(g, 2, 0, 2, 2, { c: 'ink', dash: true, w: 2, a: o }); H.t(g, 2, 0, 'a', { dy: 18, al: 'c', size: 21, a: o }); H.t(g, 2, 2, '(a, a)', { dx: -2, dy: -20, al: 'r', size: 18, a: o }); } H.dot(g, v.x, 0, { c: 'main', r: 5.5 + 3.5 * v.hand, a: o }); }
        if (v.dbl > .01) { const o = v.dbl, k = .42; H.seg(g, 0, 0, 1.7, 3.4, { c: 'ink', w: 3.6, a: o }); H.t(g, 1.25, 2.5, 'y = 2x', { al: 'r', dx: -12, a: o }); walk(g, H, k, x => 2 * x, 4, { a: o }); H.dot(g, 0, 0, { r: 7, a: o }); H.t(g, 0, 0, '0', { dx: -8, dy: 17, al: 'c', size: 18, a: o }); H.t(g, k, 0, 'x_1', { dy: 18, al: 'c', c: 'main', size: 18, a: o }); H.t(g, 2 * k, 0, 'x_2', { dy: 18, al: 'c', c: 'main', size: 18, a: o }); H.t(g, 4 * k, 0, 'x_3', { dy: 18, al: 'c', c: 'main', size: 18, a: o }); H.seg(g, 2 * k, 0, 2 * k, 2 * k, { c: 'muted', dash: true, a: o }); H.seg(g, 4 * k, 0, 4 * k, 4 * k, { c: 'muted', dash: true, a: o }); }
      }
    };
  }

  /* e 被上下两列夹住 */
  {
    const A = n => Math.pow(1 + 1 / n, n), B = n => Math.pow(1 + 1 / n, n + 1);
    F['prop-s13-e-bounds'] = {
      view: { x: [-2.6, 27.4], y: [1.55, 4.2] }, base: { n: 5, pt: 0, a: 1, b: 1, gap: 0, dot: 1, hyp: 0 },
      scenes: {
        find: { from: { n: 1 }, p: { n: 5, pt: 1 }, ms: 1700, say: '拨 $n$：下面往上顶，上面往下压，$\\mathrm e$ 在中间', knob: { p: 'n', min: 1, max: 27, step: 1, label: x => 'n = ' + Math.round(x) }, read: v => { const n = Math.round(v.n); return '$' + A(n).toFixed(4) + '\\lt\\mathrm e\\lt' + B(n).toFixed(4) + '$，缝宽 $' + (B(n) - A(n)).toFixed(4) + '$'; } },
        down: { p: { a: .25 }, ms: 900, say: '上面这列 $b_n$ 一步比一步低' },
        lim: { p: { a: .6 }, ms: 900, say: '$b_n$ 就是 $a_n$ 多乘一个 $1+\\frac1n$，也停在 $\\mathrm e$' },
        gap: { from: { gap: 0 }, p: { n: 5, gap: 1 }, ms: 1100, say: '$\\mathrm e$ 卡在缝里，缝宽只有 $\\frac{a_n}n$' },
        hyp: { from: { hyp: 0 }, p: { dot: 0, hyp: 1 }, ms: 1100, say: '以后学积分：曲边面积是 $\\ln(1+\\frac1n)$，正好夹在中间' }
      },
      at: { stmt: 'find', 'step-0': 'down', 'step-1': 'lim', 'step-2': 'gap', 'step-3': 'hyp' },
      draw(g, v, H) {
        if (v.dot > .01) {
          const o = v.dot, y0 = 1.85, n = Math.round(v.n); H.seg(g, 0, y0, g.x1, y0, { c: 'muted', w: 1.3, a: o }); H.seg(g, 0, E, g.x1, E, { c: 'main', w: 2.2, dash: true, a: o }); H.t(g, 0, E, 'e', { dx: -8, al: 'r', c: 'main', size: 21, up: true, a: o }); if (v.pt + v.gap > .01) { const q = max(v.pt, v.gap) * o; H.rect(g, n - .36, A(n), n + .36, B(n), { c: 'main', fill: .4, line: false, a: q }); H.seg(g, n, y0, n, A(n), { c: 'ink2', dash: true, a: q }); H.t(g, n, y0, 'n', { dy: 15, al: 'c', size: 18, a: q }); }
          dots(g, H, B, { c: 'third', r: 4.6, a: o * v.b }); dots(g, H, A, { c: 'sec', r: 4.6, a: o * v.a }); H.t(g, 2.4, B(2.4), 'b_n = (1+1/n)^{n+1}', { c: 'third', dx: 6, dy: -12, size: 18, a: o * v.b }); H.t(g, 8, A(8), 'a_n = (1+1/n)^n', { c: 'sec', dx: 0, dy: 26, size: 18, a: o * v.a });
          if (v.gap > .01) { H.arrow(g, n + .9, E, n + .9, B(n), { c: 'main', a: o * v.gap, z: 7 }); H.arrow(g, n + .9, E, n + .9, A(n), { c: 'main', a: o * v.gap, z: 7 }); H.t(g, n + 1.1, B(n), '缝宽 a_n/n', { c: 'main', dx: 5, dy: -7, a: o * v.gap }); }
        }
        if (v.hyp > .01) { const o = v.hyp, y0 = 1.85, X = x => -1 + (x - 1) * 11.5, Y = y => y0 + y * 3.1, f = u => Y(1 / ((u + 1) / 11.5 + 1)), n = 1.35, m = 2.35; H.seg(g, g.x0, y0, g.x1, y0, { c: 'muted', w: 1.3, a: o }); H.rect(g, X(n), y0, X(m), Y(1 / n), { c: 'third', fill: .22, w: 1.8, a: o }); H.area(g, f, X(n), X(m), { h: () => y0, c: 'main', fill: .4, a: o }); H.rect(g, X(n), y0, X(m), Y(1 / m), { c: 'sec', fill: .35, w: 1.8, a: o }); H.fn(g, f, { from: g.x0, w: 3.4, a: o }); H.t(g, X(n), y0, 'n', { dy: 15, al: 'c', size: 19, a: o }); H.t(g, X(m), y0, 'n+1', { dy: 15, al: 'c', size: 18, a: o }); H.t(g, X(n), Y(1 / n), '1/n', { c: 'third', dx: -8, dy: 4, al: 'r', size: 18, a: o }); H.t(g, X(m), Y(1 / m), '1/(n+1)', { c: 'sec', dx: 9, dy: 40, size: 18, a: o }); H.t(g, X(2.95), Y(1 / 2.95), 'y = 1/x', { dy: -18, al: 'c', a: o }); }
      }
    };
  }

  /* 1/k! 加起来，几步就到 e */
  {
    const fac = k => k < 2 ? 1 : k * fac(k - 1), s = n => { let q = 0; for (let k = 0; k <= n; k++) q += 1 / fac(k); return q; }, A = n => Math.pow(1 + 1 / n, n), X = n => n;
    F['prop-s13-e-series'] = {
      view: { x: [-1.3, 10.6], y: [1.82, 2.86] }, base: { n: 4, pt: 0, A: 1, S: 1, one: 0, lim: 1, e: 0 },
      scenes: {
        find: { from: { n: 1 }, p: { n: 4, pt: 1 }, ms: 1500, say: '拨 $n$：黄点加几步就贴上去，白点还在爬', knob: { p: 'n', min: 1, max: 10, step: 1, label: x => '加到 1/' + Math.round(x) + '!' }, read: v => { const n = Math.round(v.n); return '$s_{' + n + '}=' + s(n).toFixed(7) + '$，$a_{' + n + '}$ 才 $' + A(n).toFixed(3) + '$'; } },
        ge: { p: { lim: .4 }, ms: 900, say: '同一个 $n$，白点从不超过黄点' },
        le: { from: { one: 0 }, p: { one: 1, A: .9 }, ms: 1200, say: '定住 $s_3$ 这条线，$a_n$ 只留前几项也会爬到它' },
        sq: { p: {}, ms: 900, say: '$a_n\\le s_n\\le\\mathrm e$，白点到顶，黄点也到顶' },
        err: { p: { e: 1, A: .25, n: 2 }, ms: 1000, say: '剩下的缝比 $\\frac1{n!\\,n}$ 还小，一步缩一大截' }
      },
      at: { stmt: 'find', 'step-0': 'ge', 'step-1': 'le', 'step-2': 'sq', 'step-3': 'err' },
      draw(g, v, H) {
        const y0 = 1.96, n = Math.round(v.n); H.seg(g, 0, y0, g.x1, y0, { c: 'muted', w: 1.3 }); H.seg(g, 0, E, g.x1, E, { c: 'sec', w: 2.4, a: v.lim }); H.t(g, 0, E, 'e', { dx: -8, al: 'r', c: 'sec', size: 21, up: true }); if (v.pt > .01) { H.seg(g, n, y0, n, s(n), { c: 'main', dash: true, a: v.pt }); H.t(g, n, y0, 'n', { dy: 15, al: 'c', c: 'main', size: 18, a: v.pt }); }
        for (let i = 1; i <= 10; i++) { H.seg(g, i, A(i), i, s(i), { c: 'ink2', w: 1.2, a: .5 * v.A }); H.dot(g, i, A(i), { r: 5, a: v.A }); } for (let i = 1; i <= 10; i++) H.dot(g, i, s(i), { c: 'main', r: i === n && v.pt > .5 ? 8 : 5.6, a: v.S });
        H.t(g, 3.3, 2.26, 'a_n = (1+1/n)^n', { size: 17, dx: 14, a: v.A * (v.one > .5 ? .9 : 1) }); H.t(g, 3.3, 2.09, 's_n = 1+1+1/2!+…+1/n!', { c: 'main', size: 17, a: v.S * (1 - v.one) * (1 - v.e) });
        if (v.one > .01) { H.seg(g, 3, s(3), g.x1, s(3), { c: 'main', w: 2, dash: true, a: v.one }); H.t(g, 0, s(3), 's_3', { dx: -8, dy: 8, al: 'r', c: 'main', size: 18, a: v.one }); H.fn(g, x => 2 + .5 * (1 - 1 / x) + (1 - 1 / x) * (1 - 2 / x) / 6, { from: 3, w: 2.6, c: 'third', a: v.one }); H.t(g, 8.6, 2.5, '只留前几项', { c: 'third', al: 'c', dy: 22, a: v.one * (v.A < .95 ? 0 : 0) }); }
        if (v.e > .01) [1, 2, 3].forEach(i => { const w = 1 / fac(i) / i; H.rect(g, i + .16, s(i), i + .5, min(s(i) + w, g.y1), { c: 'third', fill: .5, line: false, a: v.e }); H.t(g, i + .33, i < 2 ? 2.3 : i < 3 ? 2.62 : 2.72, ['1', '1/4', '1/18'][i - 1], { dx: 12, dy: i === 1 ? 0 : i === 2 ? 14 : 14, c: 'third', a: v.e }); });
      }
    };
  }
})();

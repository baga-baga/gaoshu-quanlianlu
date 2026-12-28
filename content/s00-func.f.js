/* 主图：0.2 函数。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, C = Math.cos, S = Math.sin, T = Math.tan, PI = Math.PI, E = Math.E, max = Math.max, min = Math.min, abs = Math.abs, sqrt = Math.sqrt;
  // 带函数名的字：sin、cos、ln 这些要正体，变量斜体。逐段量宽、逐段写
  const NM = /(arcsin|arccos|arctan|sin|cos|tan|ln|max|min|sup|inf)/, tx = (g, H, x, y, str, o) => {
    o = o || {}; const c = g.ctx, z = o.size || (H.pin ? 16 : 17), ps = str.split(NM).filter(Boolean).map(p => ({ p: p.trim(), up: NM.test(p) }));
    const wd = q => { let w = 0; const t = q.p.replace(/[_^](\{[^}]*\}|.)/g, (m, k) => { c.font = z * .74 + 'px KaTeX_Main'; w += c.measureText(k.replace(/[{}]/g, '')).width + 1; return ''; }); for (const ch of t) { c.font = !q.up && /[A-Za-zα-ω]/.test(ch) ? 'italic ' + z * 1.06 + 'px KaTeX_Math' : z * 1.02 + 'px KaTeX_Main'; w += c.measureText(ch).width; } return w + 1; };
    c.save(); ps.forEach(q => { q.w = wd(q); }); c.restore(); const gap = z * .2, tot = ps.reduce((a, q) => a + q.w + gap, -gap); let X = (o.dx || 0) - (o.al === 'r' ? tot : o.al === 'c' ? tot / 2 : 0); ps.forEach(q => { H.t(g, x, y, q.p, Object.assign({}, o, { dx: X, al: 'l', up: q.up })); X += q.w + gap; });
  };

  const cross = (g, H, q) => { q = q || {}; H.seg(g, g.x0, q.y || 0, g.x1, q.y || 0, { c: 'muted', w: 1.3, a: q.a }); H.seg(g, q.x || 0, g.y0, q.x || 0, g.y1, { c: 'muted', w: 1.3, a: q.a }); };

  /* 函数：每个 x 只对上一个 y */
  F['def-function'] = {
    view: { x: [-.75, 5.1], y: [-.75, 3.35] }, base: { x: 1.5 },
    scenes: { find: { from: { x: .5 }, p: { x: 3.2 }, ms: 1800, drag: true, say: '拖动 $x$：每个 $x$ 往上走，只碰到一个 $f(x)$', read: v => '$x=' + v.x.toFixed(2) + '$，对上的 $f(x)=' + F['def-function'].f(v.x).toFixed(2) + '$，只有这一个' } }, at: { stmt: 'find' },
    f: x => .55 + .42 * x + .75 * S(1.55 * x - .4),
    grab: { p: 'x', at: v => [v.x, 0], range: [.5, 4.4], wide: true },
    draw(g, v, H) {
      const f = F['def-function'].f, a = .5, b = 4.4; let lo = 9, hi = -9; for (let i = 0; i <= 400; i++) { const y = f(a + (b - a) * i / 400); lo = min(lo, y); hi = max(hi, y); } cross(g, H);
      H.seg(g, a, 0, b, 0, { c: 'sec', w: 7 }); H.seg(g, 0, lo, 0, hi, { c: 'third', w: 7 }); H.t(g, 3.95, 0, 'D', { dy: 19, al: 'c', c: 'sec', size: 20 }); H.t(g, 0, (lo + hi) / 2 + .55, 'R_f', { dx: -9, al: 'r', c: 'third', size: 19 });
      H.fn(g, f, { from: a, to: b, w: 3.6 }); H.arrow(g, v.x, .08, v.x, f(v.x) - .1, { c: 'main', w: 2.6 }); H.arrow(g, v.x - .06, f(v.x), .1, f(v.x), { c: 'main', w: 2.6 }); H.dot(g, v.x, f(v.x), { c: 'main', r: 6.5 }); H.dot(g, v.x, 0, { c: 'main', r: 9 }); H.dot(g, 0, f(v.x), { c: 'main', r: 6 });
      H.t(g, v.x, 0, 'x', { dy: 20, al: 'c', c: 'main', size: 20 }); H.t(g, v.x, f(v.x), 'f(x)', { dy: 19, dx: -10, al: 'r', c: 'main', size: 19 });
    }
  };

  /* 初等函数：五种零件；拨到后面看怎么拼 */
  {
    const five = [['幂函数', x => Math.pow(x, 3) * .38, 'x^μ', 0], ['指数', x => Math.exp(x * .75) * .4, 'a^x', 0], ['对数', x => x > .02 ? Math.log(x) * .75 : NaN, 'log', 1], ['三角', x => S(2.4 * x) * .95, 'sin', 1], ['反三角', x => Math.atan(2.6 * x) * .75, 'arctan', 1]];
    const mix = [['x', x => x], ['x^2', x => x * x], ['√(x^2) = |x|', x => abs(x)]];
    F['def-elementary-fn'] = {
      view: { x: [0, 10], y: [0, 5] }, base: { k: 0, m: 0 },
      scenes: {
        find: { p: { k: 0 }, say: '五种零件。往右拨，看 $|x|$ 是怎么拼出来的', knob: { p: 'k', min: 0, max: 3, step: 1, label: x => ['五种零件', '先拿 x', '平方', '再开方'][Math.round(x)] }, read: v => ['五种零件，加减乘除和一层套一层都算拼', '第一块：$x$', '套上平方：$x^2$', '再套一层根号：$\\sqrt{x^2}=|x|$，是初等函数'][Math.round(v.k)] }
      },
      at: { stmt: 'find' },
      draw(g, v, H) {
        const k = Math.round(v.k);
        if (!k) five.forEach((q, i) => { const cx = 1 + i * 2, w = .84, u = 1.32, y0 = 2.65; H.rect(g, cx - w, .98, cx + w, 4.35, { c: 'ink', fill: .07, line: false }); H.seg(g, cx - w, y0, cx + w, y0, { c: 'muted', w: 1.2 }); const ox = i === 2 ? cx - w * .75 : cx; H.seg(g, ox, 1.1, ox, 4.25, { c: 'muted', w: 1.2 }); H.par(g, t => { const x = i === 2 ? .2 + t * 1.68 : i === 1 ? -1.6 + t * 2.95 : -1.45 + t * 2.9, y = q[1](x); return [i === 2 ? ox + x * .78 : cx + x * w / 1.55, max(1.05, min(4.3, y0 + y * u))]; }, { c: 'main', w: 3 }); H.t(g, cx, 4.35, q[0], { dy: -13, al: 'c', size: 15 }); H.t(g, cx, .98, q[2], { dy: 15, al: 'c', size: 17, up: !!q[3], c: 'ink' }); if (i === 2) return; });
        else { const q = mix[k - 1], cx = 4.1, cy = 1.0, u = 1.45; H.seg(g, .6, cy, 7.6, cy, { c: 'muted', w: 1.3 }); H.seg(g, cx, .15, cx, 4.9, { c: 'muted', w: 1.3 }); for (let i = 1; i < k; i++) H.par(g, t => { const x = -2.4 + 4.8 * t; return [cx + x * u, cy + mix[i - 1][1](x) * u]; }, { c: 'muted', w: 2, a: .8 }); H.par(g, t => { const x = -2.4 + 4.8 * t; return [cx + x * u, cy + q[1](x) * u]; }, { c: 'main', w: 3.6 }); H.t(g, 9.75, 3.2, k > 1 ? mix.slice(0, k).map(z => z[0]).slice(0, k)[0] : 'x', { al: 'r', a: k > 1 ? .7 : 0 }); H.t(g, 9.75, 2.5, k > 2 ? 'x^2' : '', { al: 'r', a: .7 }); H.t(g, 9.75, 3.2 - (k - 1) * .7, k === 3 ? '√(x^2)' : q[0], { al: 'r', c: 'main', size: 20 }); }
      }
    };
  }

  /* 映射：四种连法 */
  {
    const M = [{ x: 4, y: 4, t: [0, 1, 1, 3], s: '每个 $x$ 都有去处，只有一个；$Y$ 里剩一个没人找' }, { x: 3, y: 4, t: [1, 0, 3], s: '不同的 $x$ 去不同的地方，这是单射' }, { x: 4, y: 3, t: [0, 0, 2, 1], s: '$Y$ 里每个都被连到，这是满射' }, { x: 4, y: 4, t: [2, 0, 3, 1], s: '一个对一个，谁也不剩，箭头能倒着走' }];
    F['def-mapping'] = {
      view: { x: [0, 10], y: [0, 5] }, base: { k: 0 },
      scenes: { find: { p: { k: 0 }, say: '拨一下，看单射、满射、双射差在哪根线', knob: { p: 'k', min: 0, max: 3, step: 1, label: x => ['一般的映射', '单射', '满射', '双射'][Math.round(x)] }, read: v => M[Math.round(v.k)].s } }, at: { stmt: 'find' },
      draw(g, v, H) {
        const m = M[Math.round(v.k)], y = (i, n) => 2.45 + ((n - 1) / 2 - i) * 1.02, hit = {}; [[2.6, 'X', m.x, 'ink'], [7.4, 'Y', m.y, 'sec']].forEach(q => { H.par(g, t => [q[0] + 1.0 * C(2 * PI * t), 2.45 + 2.12 * S(2 * PI * t)], { c: q[3], w: 1.8 }); H.t(g, q[0] + (q[1] === 'X' ? -1.35 : 1.35), 4.2, q[1], { al: 'c', c: q[3], size: 21 }); });
        m.t.forEach((j, i) => { hit[j] = 1; H.arrow(g, 2.75, y(i, m.x), 7.12, y(j, m.y), { c: 'main', w: 2.4, z: 11 }); }); for (let i = 0; i < m.x; i++) H.dot(g, 2.6, y(i, m.x), { r: 6.5 }); for (let j = 0; j < m.y; j++) H.dot(g, 7.4, y(j, m.y), { r: 6.5, c: 'sec', hollow: !hit[j] });
        H.t(g, 5, 4.6, 'f', { al: 'c', c: 'main', size: 21 });
      }
    };
  }

  /* 四种性质 */
  {
    const fs = [x => 1.05 * S(1.7 * x) * C(.6 * x), x => .62 * x + .28 * S(1.4 * x), x => 1.35 - .42 * x * x + .035 * x * x * x * x, x => .85 * x - .11 * x * x * x, x => .95 * S(PI * x) + .3 * S(2 * PI * x)];
    F['def-fn-properties'] = {
      view: { x: [-3.4, 3.4], y: [-1.75, 1.75] }, base: { k: 0, x: 1.1 },
      scenes: {
        find: { p: { k: 0 }, drag: true, say: '拨到不同的性质，再拖动 $x$ 去验', knob: { p: 'k', min: 0, max: 4, step: 1, label: x => ['有界', '单调增加', '偶函数', '奇函数', '周期'][Math.round(x)] }, read: v => ['整条曲线关在 $\\pm M$ 两条线里', '右边那个点永远不比左边的低', '$x$ 和 $-x$ 一样高，左右对折能重合', '$x$ 和 $-x$ 一高一低，绕原点转半圈重合', '往右挪一个 $l$，高度一模一样'][Math.round(v.k)] }
      },
      at: { stmt: 'find' }, grab: { p: 'x', at: v => [v.x, fs[Math.round(v.k)](v.x)], range: [-1.75, 2.9], wide: true },
      draw(g, v, H) {
        const k = Math.round(v.k), f = fs[k], x = k === 1 || k === 4 ? min(v.x, k === 4 ? 1.1 : 1.6) : v.x, y = f(x); cross(g, H); const drop = (a, c, s) => { H.seg(g, a, 0, a, f(a), { c, dash: true, w: 1.8 }); H.dot(g, a, f(a), { c, r: 7.5 }); H.t(g, a, 0, s, { dy: f(a) >= 0 ? 18 : -18, al: 'c', c, size: 18 }); };
        if (k === 0) { const M = 1.2; H.band(g, -M, M, { c: 'main', fill: .14 }); [M, -M].forEach(q => H.seg(g, g.x0, q, g.x1, q, { c: 'main', w: 2.6 })); H.t(g, 0, M, 'M', { dx: -9, dy: -14, al: 'r', c: 'main', size: 19 }); H.t(g, 0, -M, '−M', { dx: -9, dy: 14, al: 'r', c: 'main', size: 19 }); }
        H.fn(g, f, { w: 3.4 });
        if (k === 0) H.dot(g, x, y, { r: 7.5 });
        if (k === 1) { const b = x + 1.2; H.seg(g, x, y, b, y, { c: 'ink2', dash: true }); H.arrow(g, b, y, b, f(b) - .06, { c: 'main', w: 3.4 }); drop(x, 'sec', 'x_1'); drop(b, 'main', 'x_2'); }
        if (k === 2) { H.seg(g, -x, y, x, y, { c: 'main', w: 2.2, dash: true }); drop(x, 'main', 'x'); if (abs(x) > .25) drop(-x, 'main', '−x'); }
        if (k === 3) { H.seg(g, -x, -y, x, y, { c: 'main', w: 2.2, dash: true }); drop(x, 'main', 'x'); if (abs(x) > .25) drop(-x, 'main', '−x'); H.dot(g, 0, 0, { r: 4 }); }
        if (k === 4) { const b = x + 2; H.seg(g, x, 0, x, y, { c: 'ink2', dash: true }); H.seg(g, b, 0, b, y, { c: 'ink2', dash: true }); H.arrow(g, x, y, b - .05, y, { c: 'main', w: 2.8 }); H.t(g, (x + b) / 2, y, 'l', { dy: y > 0 ? -16 : 18, al: 'c', c: 'main', size: 21 }); H.dot(g, x, y, { c: 'main', r: 7.5 }); H.dot(g, b, y, { c: 'main', r: 7.5 }); }
      }
    };
  }

  /* 反函数的图像：沿 y = x 翻折 */
  {
    const f = x => Math.pow(2, x), fi = y => Math.log2(y);
    F['def-inverse-fn'] = {
      view: { x: [-2.6, 4.2], y: [-1.45, 2.65], eq: true }, base: { a: 1, fl: 1, path: 0, mir: 1, mid: 0, hand: 0, inv: 1 },
      scenes: {
        find: { from: { fl: 0, a: 1 }, p: { fl: 1, hand: 1 }, ms: 2000, drag: true, say: '拖动白点：黄点总在镜子那边', read: v => '$(' + v.a.toFixed(2) + ',\\ ' + f(v.a).toFixed(2) + ')$ 翻过去是 $(' + f(v.a).toFixed(2) + ',\\ ' + v.a.toFixed(2) + ')$' },
        path: { from: { path: 0 }, p: { inv: .15, mir: 0, path: 1 }, ms: 1500, say: '从 $x$ 上去再横过来是 $y$，倒着走回到 $x$' },
        mid: { from: { mid: 0 }, p: { mid: 1 }, ms: 1200, say: '两点连线跟镜子垂直，中点就在镜子上' }
      },
      at: { stmt: 'find', 'step-0': 'path', 'step-1': 'mid' }, grab: { p: 'a', at: v => [v.a, f(v.a)], range: [-2.2, 1.36], wide: true },
      draw(g, v, H) {
        cross(g, H); const a = v.a, b = f(a), m = (x, y) => { const c = (x + y) / 2, d = (x - y) / 2 * (1 - 2 * v.fl); return [c + d, c - d]; }; H.seg(g, -3, -3, 5, 5, { c: 'ink2', dash: true, w: 1.8 }); H.t(g, 2.45, 2.45, 'y = x', { dx: 14, dy: 6, c: 'ink2' });
        H.fn(g, f, { w: 3.4 }); H.par(g, t => { const x = g.x0 + (1.6 - g.x0) * t; return m(x, f(x)); }, { c: 'main', w: 3.4, a: v.inv }); H.t(g, -1.35, f(-1.35), 'y = f(x)', { dy: -20, al: 'c' }); if (v.fl > .95) H.t(g, 3.05, fi(3.05), 'y = f^{−1}(x)', { c: 'main', dy: 26, al: 'c', dx: 22, a: v.inv > .5 && v.mid < .5 ? 1 : 0 });
        if (v.mir > .01) { H.seg(g, a, b, b, a, { c: 'main', dash: !v.mid, w: 2, a: v.mir }); H.dot(g, b, a, { c: 'main', r: 7, a: v.mir }); H.t(g, b, a, '(b, a)', { c: 'main', dx: 11, dy: 10, a: v.mir * (v.mid > .5 ? 1 : 0) }); H.t(g, a, b, '(a, b)', { dx: -10, dy: -8, al: 'r', a: v.mir * (v.mid > .5 ? 1 : 0) }); }
        if (v.mid > .01) { const c = (a + b) / 2, d = .13; H.dot(g, c, c, { c: 'sec', r: 6, a: v.mid }); H.par(g, t => t < .5 ? [c + d * 2 * t, c + d * 2 * t] : [c + d + d * (2 * t - 1), c + d - d * (2 * t - 1)], { c: 'sec', w: 2, a: v.mid }); }
        if (v.path > .01) { const q = v.path; H.arrow(g, a, .05, a, b - .08, { c: 'main', w: 3, a: q }); H.arrow(g, a - .06, b, .07, b, { c: 'main', w: 3, a: q }); H.t(g, a, 0, 'x', { dy: 17, al: 'c', c: 'main', size: 20, a: q }); H.t(g, 0, b, 'y', { dx: -10, al: 'r', c: 'main', size: 20, a: q }); }
        H.dot(g, a, b, { r: 6 + 3 * v.hand });
      }
    };
  }

  /* 反函数存在：横着切一刀，只碰到一个 */
  {
    const f = x => .5 * x + .42 * S(1.15 * x) + .04 * x * x * x * .5, root = y => { let a = -4, b = 4; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; f(c) < y ? a = c : b = c; } return (a + b) / 2; };
    F['thm-strict-mono-inverse'] = {
      view: { x: [-3.7, 3.7], y: [-2.1, 2.1] }, base: { y: .95, one: 1, cut: 1, two: 0, back: 0, dn: 0, ramp: 0, tan: 0, hand: 0, y2: -.7 },
      scenes: {
        find: { from: { y: -1.5 }, p: { y: .95, hand: 1 }, ms: 1900, drag: true, say: '上下拖这一刀：不管多高，都只碰到一个 $x$', read: v => '高度 $' + v.y.toFixed(2) + '$，倒查回去只有 $x=' + root(v.y).toFixed(2) + '$' },
        dn: { from: { dn: 0 }, p: { dn: 1, cut: .5 }, ms: 1300, say: '一直往下走的照样倒得回去，只看往上走的' },
        two: { from: { two: 0 }, p: { cut: 0, two: 1 }, ms: 900, say: '$x_1$ 在左边，高度就一定矮一截，撞不到一起' },
        back: { from: { back: 0 }, p: { back: 1 }, ms: 1200, say: '从 $y$ 横着走到曲线，再落下来，就是 $f^{-1}(y)$' },
        order: { p: { y: .95, back: 1, two: 2 }, ms: 1200, say: '$y$ 高的那个，落下来的 $x$ 也靠右' },
        ramp: { p: { one: 0, ramp: 1, y: 0 }, ms: 1300, drag: true, say: '高度 0 切下去，左半边全都来认领', read: v => abs(v.y) < .01 ? '高度 0：左半边全都来认领' : v.y > 0 ? '这个高度没事，只碰到一个' : '比 0 低，一个都碰不到' },
        tan: { p: { one: 0, tan: 1, y: 0 }, ms: 1300, drag: true, say: '每一支都在涨，横着一刀却碰到好几个', read: () => '每一支都碰到一个，两两差整数个 $\\pi$' }
      },
      at: { stmt: 'find', 'step-0': 'dn', 'step-1': 'two', 'step-2': 'back', 'step-3': 'order' },
      conds: [
        { scene: 'ramp', breaks: 'step-1', why: '$-2\\lt-1$，可 $f(-2)=f(-1)=0$。只有“不减”，推不出两个函数值不相等。' },
        { scene: 'tan', breaks: 'step-1', why: '$0\\lt\\pi$，可 $\\tan0=\\tan\\pi$。跨到另一支上，“$x_1\\lt x_2$ 就有 $f(x_1)\\lt f(x_2)$”不成立。' }
      ],
      grab: { p: 'y', at: v => [3.35, v.y], range: [-1.85, 1.85], set: (x, y) => abs(y) < .07 ? 0 : y },
      draw(g, v, H) {
        cross(g, H); const o = v.one, y = v.y, X = root(y), sl = 1 - 2 * v.dn, F1 = x => sl * f(x);
        if (o > .01) {
          H.fn(g, F1, { w: 3.6, a: o }); if (v.dn > .5) H.fn(g, f, { w: 2, c: 'ink2', dash: true, a: o * .7 }); if (v.dn < .01 || v.dn > .99) { const x = v.dn > .5 ? root(-y) : X; H.seg(g, g.x0, y, g.x1, y, { c: 'main', w: 2.4, a: o * v.cut * (1 - v.back) }); H.dot(g, x, y, { c: 'main', r: 7, a: o * max(v.cut * (1 - v.back), v.back) }); H.seg(g, x, y, x, 0, { c: 'main', dash: true, w: 2, a: o * v.cut * (1 - v.back) }); H.t(g, x, 0, 'x', { dy: y >= 0 ? 17 : -17, al: 'c', c: 'main', size: 20, a: o * v.cut * (1 - v.back) }); H.t(g, g.x0, y, 'y', { dx: 12, dy: -14, c: 'main', size: 20, a: o * v.cut * (1 - v.back) }); H.dot(g, 3.35, y, { c: 'main', r: 9, a: o * v.hand }); }
          const go = (yy, c, n) => { const x = root(yy); H.arrow(g, .06, yy, x - Math.sign(x) * .1, yy, { c, w: 3, a: o * v.back }); H.arrow(g, x, yy - Math.sign(yy) * .1, x, Math.sign(yy) * .06, { c, w: 3, a: o * v.back }); H.dot(g, x, yy, { c, r: 6, a: o * v.back }); H.t(g, 0, yy, 'y' + n, { dx: -Math.sign(x) * 9, al: x > 0 ? 'r' : 'l', c, size: 19, a: o * v.back }); H.t(g, x, 0, 'x' + n, { dy: yy > 0 ? 18 : -18, al: 'c', c, size: 19, a: o * v.back }); };
          if (v.back > .01) { go(y, 'main', v.two > 1.5 ? '_2' : ''); if (v.two > 1.01) go(v.y2, 'sec', '_1'); }
          if (v.two > .01 && v.two < 1.5) [[-1.1, 'sec', 'x_1'], [1.5, 'main', 'x_2']].forEach(q => { H.seg(g, q[0], 0, q[0], f(q[0]), { c: q[1], dash: true, w: 2, a: o * v.two }); H.seg(g, q[0], f(q[0]), 2.6, f(q[0]), { c: q[1], w: 1.6, dash: true, a: o * v.two }); H.dot(g, q[0], f(q[0]), { c: q[1], r: 7, a: o * v.two }); H.t(g, q[0], 0, q[2], { dy: f(q[0]) > 0 ? 18 : -18, al: 'c', c: q[1], size: 19, a: o * v.two }); }), H.arrow(g, 2.6, f(-1.1), 2.6, f(1.5) - .06, { c: 'main', w: 3, a: o * v.two });
        }
        if (v.ramp > .01) { const q = v.ramp; H.par(g, t => { const x = -3.7 + 7.4 * t; return [x, max(x, 0)]; }, { w: 3.6, a: q }); H.seg(g, g.x0, y, g.x1, y, { c: 'bad', w: 2, dash: true, a: q }); if (abs(y) < .01) { H.seg(g, g.x0, 0, 0, 0, { c: 'bad', w: 7, a: q }); [-2, -1].forEach(x => { H.dot(g, x, 0, { c: 'bad', r: 7, a: q }); H.t(g, x, 0, x < -1.5 ? '−2' : '−1', { dy: 19, al: 'c', c: 'bad', size: 19, a: q }); }); } else if (y > 0) H.dot(g, y, y, { c: 'main', r: 7, a: q }); H.dot(g, 3.35, y, { c: 'bad', r: 9, a: q }); tx(g, H, 1.5, 1.5, 'max {x, 0}', { dx: -12, dy: -6, al: 'r', a: q }); }
        if (v.tan > .01) { const q = v.tan, k = .62; for (let i = -2; i <= 2; i++) { const c = i * PI * k; H.par(g, t => { const u = -1.26 + 2.52 * t; return [c + u * k, T(u) * .62]; }, { w: 3.2, a: q }); const px = c + (PI / 2) * k; H.seg(g, px, g.y0, px, g.y1, { c: 'muted', dash: true, w: 1.2, a: q }); const x = c + Math.atan(y / .62) * k; H.dot(g, x, y, { c: 'bad', r: 7, a: q }); } H.seg(g, g.x0, y, g.x1, y, { c: 'bad', w: 2, dash: true, a: q }); if (abs(y) < .01) [[-1, '−π'], [0, '0'], [1, 'π']].forEach(z => H.t(g, z[0] * PI * k, 0, z[1], { dy: 19, dx: 8, al: 'c', c: 'bad', size: 19, a: q })); H.dot(g, 3.35, y, { c: 'bad', r: 9, a: q }); }
      }
    };
  }

  /* 复合函数：三根数轴接力 */
  {
    const U = x => x, L = [4.1, 2.45, .8];
    F['def-composite'] = {
      view: { x: [-2.75, 2.45], y: [0, 5] }, base: { x: .6 },
      scenes: { find: { from: { x: 0 }, p: { x: .6 }, ms: 1200, drag: true, say: '把 $x$ 拖出黄段，看它在哪根轴上走不下去', read: v => { const u = 1 - v.x * v.x; return u < 0 ? '$u=' + u.toFixed(2) + '$ 是负的，$\\sqrt u$ 不收，走不下去' : '$x=' + v.x.toFixed(2) + '\\to u=' + u.toFixed(2) + '\\to y=' + sqrt(u).toFixed(2) + '$'; } } }, at: { stmt: 'find' },
      grab: { p: 'x', at: v => [v.x, 4.1], range: [-1.7, 1.7], wide: true },
      draw(g, v, H) {
        const x = v.x, u = 1 - x * x, ok = u >= 0, y = ok ? sqrt(u) : 0; L.forEach((q, i) => { H.seg(g, g.x0, q, g.x1, q, { c: 'muted', w: 1.4 }); H.seg(g, 0, q - .1, 0, q + .1, { c: 'ink2', w: 1.8 }); H.t(g, 0, q, '0', { dy: 16, dx: -9, al: 'c', c: 'ink2', size: 14 }); }); H.seg(g, -1, L[0], 1, L[0], { c: 'main', w: 7 }); H.seg(g, 0, L[1], g.x1, L[1], { c: 'sec', w: 7 }); H.t(g, 1.75, L[1], 'D_f', { dy: 18, al: 'c', c: 'sec' }); H.t(g, .55, L[0], 'D', { dy: -18, al: 'c', c: 'main', size: 19, a: abs(x - .55) < .3 ? 0 : 1 });
        [[-1, '−1'], [1, '1']].forEach(q => H.t(g, q[0], L[0], q[1], { dy: 17, al: 'c', c: 'ink2', size: 15, a: abs(x - q[0]) < .16 ? 0 : 1 }));
        H.arrow(g, x, L[0] - .12, u, L[1] + .16, { c: 'ink', w: 3, z: 11 }); if (ok) H.arrow(g, u, L[1] - .12, y, L[2] + .16, { c: 'ink', w: 3, z: 11 }); H.dot(g, x, L[0], { r: 9 }); H.dot(g, u, L[1], { r: 7.5, hollow: !ok }); if (ok) H.dot(g, y, L[2], { r: 7.5 }); else H.t(g, u, L[1], '进不去', { dy: 20, al: 'c', c: 'ink' });
        H.t(g, g.x0, L[0], 'x', { dx: 12, dy: -15, size: 20 }); H.t(g, g.x0, L[1], 'u = 1 − x^2', { dx: 12, dy: -15, size: 18 }); H.t(g, g.x0, L[2], 'y = √u', { dx: 12, dy: -15, size: 18 });
      }
    };
  }

  /* 三角函数：圆上走弧长 x，影子就是 cos 和 sin */
  {
    const GX = u => 1.62 + u * .335, P = u => [C(u), S(u)];
    F['def-trig'] = {
      view: { x: [-1.3, 3.0], y: [-1.18, 1.18], eq: true },
      base: { x: .9, sh: 1, gr: 1, tri: 0, opp: 0, rx: 0, rd: 0, up: 0, hex: 0, arc: 1, hand: 0 },
      scenes: {
        find: { from: { x: .1 }, p: { x: 2.2, hand: 1 }, ms: 2200, drag: true, say: '拖着点绕圈，右边的曲线就是它的高度', read: v => '$x=' + v.x.toFixed(2) + '$，$\\cos x=' + C(v.x).toFixed(2) + '$，$\\sin x=' + S(v.x).toFixed(2) + '$' },
        arc: { from: { x: .05 }, p: { x: 2.0, sh: 0, gr: 0 }, ms: 1500, say: '从 $A$ 出发，沿圆走过的弧长就是 $x$' },
        tri: { p: { x: .75, gr: 0, tri: 1 }, ms: 1000, say: '两条直角边是 $\\cos x$ 和 $\\sin x$，斜边是 1' },
        opp: { from: { opp: 0 }, p: { x: .75, gr: 0, opp: 1 }, ms: 1500, say: '再走半圈到正对面，两个坐标全变号' },
        rx: { from: { rx: 0 }, p: { x: .75, gr: 0, rx: 1 }, ms: 1300, say: '上下翻：横坐标不变，纵坐标变号' },
        rd: { from: { rd: 0 }, p: { x: .5, gr: 0, rd: 1 }, ms: 1300, say: '沿 $y=x$ 翻：横坐标和纵坐标对调' },
        up: { p: { x: 2.2, gr: 0, up: 1 }, ms: 1000, say: '走不满半圈，点就一直在上半圆，高度是正的' },
        hex: { p: { x: PI / 6, gr: 0, hex: 1 }, ms: 1000, say: '这条弦正好是六边形的边，长 1，一半就是 $\\frac12$' }
      },
      at: { stmt: 'find', 'step-0': 'arc', 'step-1': 'tri', 'step-2': 'opp', 'step-3': 'rx', 'step-4': 'rd', 'step-5': 'up', 'step-6': 'hex' },
      grab: { p: 'x', at: v => P(v.x), range: [0, 2 * PI], set: (x, y, v) => { let a = Math.atan2(y, x); if (a < 0) a += 2 * PI; if (v.x > 5 && a < 1) a = 2 * PI; if (v.x < 1 && a > 5) a = 0; return a; } },
      draw(g, v, H) {
        const x = v.x, p = P(x), sh = v.sh, big = 1 - v.gr; H.seg(g, -1.28, 0, 1.28, 0, { c: 'muted', w: 1.3 }); H.seg(g, 0, -1.15, 0, 1.15, { c: 'muted', w: 1.3 }); if (v.up > .01) H.ring(g, 0, 0, 1, { from: 0, to: PI, c: 'sec', fill: .25, a: v.up });
        H.ring(g, 0, 0, 1, { c: 'ink', w: 2, a: .75 }); H.ring(g, 0, 0, 1, { from: 0, to: x, c: 'main', w: 5 }); H.dot(g, 1, 0, { r: 5 }); H.t(g, 1, 0, 'A', { dx: 10, dy: 15, size: 17, a: 1 - v.hex });
        H.seg(g, 0, 0, p[0], p[1], { c: 'ink', w: 2.2 }); H.seg(g, 0, 0, p[0], 0, { c: 'sec', w: 5, a: sh }); H.seg(g, p[0], 0, p[0], p[1], { c: 'third', w: 5, a: sh });
        if (big > .5 && sh > .5 && !(v.hex > .5)) { tx(g, H, p[0] / 2, 0, 'cos x', { dy: 16, al: 'c', c: 'sec', a: v.rx + v.opp + v.rd > .5 ? 0 : 1 }); tx(g, H, p[0], p[1] / 2, 'sin x', { dx: p[0] > 0 ? 9 : -9, al: p[0] > 0 ? 'l' : 'r', c: 'third', a: v.rx + v.opp + v.rd > .5 ? 0 : 1 }); }
        if (big > .5 && sh < .5) H.t(g, C(x / 2) * 1.12, S(x / 2) * 1.12, '弧长 x', { c: 'main', dx: 4, size: 18 });
        if (v.gr > .01) {
          const o = v.gr, e = GX(2 * PI); H.seg(g, 1.62, 0, 3.0, 0, { c: 'muted', w: 1.3, a: o }); H.seg(g, 1.62, -1.1, 1.62, 1.1, { c: 'muted', w: 1.3, a: o }); const ux = u => 1.62 + u * 1.3 / (2 * PI); H.seg(g, 1.62, 0, g.x1, 0, { c: 'muted', w: 1.3, a: o });
          H.par(g, t => { const u = t * 2 * PI; return [ux(u), S(u)]; }, { c: 'third', w: 2, a: o * .4 }); H.par(g, t => { const u = t * x; return [ux(u), S(u)]; }, { c: 'third', w: 3.4, a: o }); H.seg(g, p[0], p[1], ux(x), p[1], { c: 'third', dash: true, w: 1.6, a: o }); H.seg(g, 1.62, 0, ux(x), 0, { c: 'main', w: 5, a: o }); H.dot(g, ux(x), p[1], { c: 'third', r: 6, a: o }); H.t(g, ux(x), 0, 'x', { dy: p[1] >= 0 ? 17 : -17, al: 'c', c: 'main', size: 19, a: o }); tx(g, H, 2.62, .9, 'sin x', { al: 'c', dx: 0, c: 'third', size: 18, a: o });
        }
        if (v.tri > .01) { const d = .09, k = p[0]; H.par(g, t => t < .5 ? [k - d, d * 2 * t] : [k - d + d * (2 * t - 1), d], { w: 1.6, a: v.tri }); H.t(g, p[0] / 2, p[1] / 2, '1', { dx: -9, dy: -13, al: 'c', size: 19, a: v.tri }); }
        const ghost = (q, w, n, s, dx, dy, al) => { H.seg(g, 0, 0, q[0], q[1], { c: 'ink', dash: true, w: 2, a: w }); H.seg(g, 0, 0, q[0], 0, { c: 'sec', w: 5, a: w * .7 }); H.seg(g, q[0], 0, q[0], q[1], { c: 'third', w: 5, a: w * .7 }); H.dot(g, q[0], q[1], { c: 'main', r: 7, a: w }); H.t(g, q[0], q[1], n, { dx, dy, al, c: 'main', size: 18, a: w }); };
        if (v.opp > .01) { const a = x + PI * v.opp; H.ring(g, 0, 0, 1, { from: x, to: a, c: 'main', w: 3, a: .55 }); ghost(P(a), 1, 'P_{x+π}', 0, -10, 12, 'r'); } if (v.rx > .01) { ghost([p[0], p[1] * (1 - 2 * v.rx)], 1, 'P_{−x}', 0, 12, 8, 'l'); H.seg(g, -1.28, 0, 1.28, 0, { c: 'ink2', dash: true, w: 2 }); }
        if (v.rd > .01) { H.seg(g, -1, -1, 1.1, 1.1, { c: 'ink2', dash: true, w: 1.8, a: v.rd }); const m = (p[0] + p[1]) / 2, d = (p[0] - p[1]) / 2 * (1 - 2 * v.rd); ghost([m + d, m - d], 1, 'P_{π/2−x}', 0, 10, -12, 'l'); }
        if (v.hex > .01) { for (let i = 0; i < 6; i++) { const a = P(-PI / 6 + i * PI / 3), b = P(PI / 6 + i * PI / 3); H.seg(g, a[0], a[1], b[0], b[1], { c: i ? 'ink2' : 'main', w: i ? 1.6 : 5, a: v.hex }); } H.dot(g, C(PI / 6), -.5, { r: 6, a: v.hex }); H.t(g, C(PI / 6), .25, '1/2', { dx: 21, c: 'third', size: 18, a: v.hex }); H.t(g, C(PI / 6), -.25, '1/2', { dx: 21, c: 'main', size: 18, a: v.hex }); H.t(g, .55, .3, 'π/6', { dx: -3, dy: 7, al: 'r', size: 16, a: v.hex }); }
        H.dot(g, p[0], p[1], { c: 'main', r: 6 + 3 * v.hand }); H.t(g, p[0], p[1], big > .5 && !(v.up > .5) ? 'P_x' : 'P_x', { c: 'main', dx: p[0] > 0 ? (v.gr > .5 ? -10 : 12) : -11, dy: p[1] >= 0 ? -13 : 15, al: p[0] > 0 && v.gr < .5 ? 'l' : 'r', size: 18, a: v.gr > .5 && p[0] > .6 && p[1] < 0 ? 0 : 1 });
      }
    };
  }

  /* 反三角：横着一刀碰到无数个，只认主值区间里那一个 */
  {
    const K = [{ f: S, a: -PI / 2, b: PI / 2, inv: y => Math.asin(max(-1, min(1, y))), n: 'arcsin', s: 'sin', la: '−π/2', lb: 'π/2' }, { f: C, a: 0, b: PI, inv: y => Math.acos(max(-1, min(1, y))), n: 'arccos', s: 'cos', la: '0', lb: 'π' }, { f: T, a: -PI / 2, b: PI / 2, inv: Math.atan, n: 'arctan', s: 'tan', la: '−π/2', lb: 'π/2' }];
    F['def-inv-trig'] = {
      view: { x: [-6.6, 6.6], y: [-1.95, 1.95] }, base: { k: 0, y: .6, one: 1, many: 1, mir: 0, odd: 0, zig: 0, hand: 0 },
      scenes: {
        find: { from: { y: -.8 }, p: { y: .6, hand: 1 }, ms: 1700, drag: true, say: '上下拖这一刀：碰到一串，只认黄段里那个', knob: { p: 'k', min: 0, max: 2, step: 1, label: x => ['sin', 'cos', 'tan'][Math.round(x)] }, read: v => { const q = K[Math.round(v.k)], y = v.k < 1.5 ? max(-1, min(1, v.y)) : v.y; return '$\\' + q.n + ' ' + (y < 0 ? '(' + y.toFixed(2) + ')' : y.toFixed(2)) + '=' + q.inv(y).toFixed(2) + '$，只取黄段里这一个'; } },
        mir: { from: { mir: 0 }, p: { mir: 1, many: 0 }, ms: 1700, say: '粗的这段一路往上，沿 $y=x$ 翻过去就是 $\\arcsin$' },
        odd: { p: { mir: 1, many: 0, odd: 1 }, ms: 900, say: '一个取 $x$ 一个取 $-x$，高度正好相反' },
        zig: { from: { zig: 0 }, p: { one: 0, zig: 1 }, ms: 1000, say: '$\\arcsin(\\sin x)$ 出了黄段就折回来，不等于 $x$ 了' }
      },
      at: { stmt: 'find', 'step-0': 'mir', 'step-1': 'odd', 'step-2': 'zig' }, grab: { p: 'y', at: v => [6.0, v.y], range: [-1.6, 1.6], set: (x, y) => y },
      draw(g, v, H) {
        const q = K[Math.round(v.k)], y = v.k < 1.5 ? max(-1, min(1, v.y)) : v.y, r = q.inv(y); cross(g, H);
        if (v.one > .01) {
          const o = v.one, dim = v.mir > .01 ? .25 : .75; H.rect(g, q.a, g.y0, q.b, g.y1, { c: 'main', fill: .1, line: false, a: o * (1 - v.mir) }); if (v.k > 1.5) { for (let i = -2; i <= 2; i++) H.par(g, t => { const u = -1.35 + 2.7 * t; return [i * PI + u, T(u)]; }, { c: 'ink', w: 2.4, a: o * (i ? dim : 0) }); } else H.fn(g, q.f, { w: 2.4, a: o * dim });
          const e = v.k > 1.5 ? .22 : 0; H.par(g, t => { const u = q.a + e + (q.b - q.a - 2 * e) * t; return [u, q.f(u)]; }, { c: v.mir > .01 ? 'ink' : 'main', w: 4.6, a: o }); [[q.a, q.la], [q.b, q.lb]].forEach(z => { H.seg(g, z[0], g.y0, z[0], g.y1, { c: 'main', dash: true, w: 1.5, a: o * (1 - v.mir) }); H.t(g, z[0], 0, z[1], { dy: 17, dx: z[0] <= q.a + .01 ? -4 : 4, al: z[0] <= q.a + .01 ? 'r' : 'l', c: 'main', a: o * (1 - v.mir) }); });
          if (v.many > .01) { H.seg(g, g.x0, y, g.x1, y, { c: 'sec', w: 2, a: o * v.many }); for (let i = -3; i <= 3; i++) { const list = v.k < .5 ? [r + 2 * PI * i, PI - r + 2 * PI * i] : v.k < 1.5 ? [r + 2 * PI * i, -r + 2 * PI * i] : [r + PI * i]; list.forEach(z => { if (abs(z - r) > .02 && z > g.x0 && z < g.x1) H.dot(g, z, y, { hollow: true, r: 4.6, a: o * v.many }); }); } H.seg(g, r, y, r, 0, { c: 'main', dash: true, w: 2, a: o * v.many }); H.dot(g, r, y, { c: 'main', r: 7, a: o * v.many }); H.dot(g, r, 0, { c: 'main', r: 5, a: o * v.many }); H.dot(g, 6.0, y, { c: 'sec', r: 9, a: o * v.hand }); H.t(g, g.x0, y, 'y', { dx: 12, dy: -14, c: 'sec', size: 20, a: o * v.many }); }
          if (v.mir > .01) { const s = .9, m = t => { const u = -PI / 2 + PI * t, a = [u, S(u)], c = (a[0] + a[1]) / 2, d = (a[0] - a[1]) / 2 * (1 - 2 * v.mir); return [c + d, c - d]; }; H.seg(g, -2.2, -2.2, 2.2, 2.2, { c: 'ink2', dash: true, a: v.mir }); H.par(g, m, { c: 'main', w: 4, a: 1 }); tx(g, H, 1, PI / 2, 'arcsin x', { c: 'main', dx: 34, dy: 4, size: 18, a: v.mir * (1 - v.odd) }); tx(g, H, PI / 2, 1, 'sin x', { dx: 14, dy: 14, a: v.mir * (1 - v.odd) }); H.seg(g, -1, 0, 1, 0, { c: 'main', w: 5, a: v.mir }); [[-1, '−1'], [1, '1']].forEach(z => H.t(g, z[0], 0, z[1], { dy: 17, dx: z[0] * 6, al: 'c', c: 'main', a: v.mir * (1 - v.odd) })); }
          if (v.odd > .01) { const x = .8, a = Math.asin(x); [[x, a, 'x', 1], [-x, -a, '−x', -1]].forEach(z => { H.seg(g, z[0], 0, z[0], z[1], { c: 'sec', w: 3.4, a: v.odd }); H.dot(g, z[0], z[1], { c: 'sec', r: 7, a: v.odd }); H.t(g, z[0], 0, z[2], { dy: z[3] > 0 ? 18 : -18, al: 'c', c: 'sec', size: 19, a: v.odd }); }); }
        }
        if (v.zig > .01) { const o = v.zig; H.rect(g, -PI / 2, g.y0, PI / 2, g.y1, { c: 'main', fill: .12, line: false, a: o }); H.seg(g, -2.4, -2.4, 2.4, 2.4, { c: 'ink2', dash: true, w: 1.8, a: o }); H.fn(g, x => Math.asin(S(x)), { w: 3, a: o }); H.seg(g, -PI / 2, -PI / 2, PI / 2, PI / 2, { c: 'main', w: 5, a: o }); H.seg(g, 2, 0, 2, PI - 2, { c: 'sec', dash: true, w: 2, a: o }); H.dot(g, 2, PI - 2, { c: 'sec', r: 7, a: o }); H.t(g, 2, 0, '2', { dy: 18, al: 'c', c: 'sec', size: 18, a: o }); H.t(g, 2, PI - 2, 'π−2', { dx: 13, dy: -8, c: 'sec', size: 18, a: o }); [[-PI / 2, '−π/2'], [PI / 2, 'π/2']].forEach(z => H.t(g, z[0], 0, z[1], { dy: 18, dx: -5, al: 'r', c: 'main', a: o })); }
      }
    };
  }

  /* 实数指数：有理点搭好台阶，无理点取上确界 */
  {
    const f = x => Math.pow(2, x), R2 = Math.SQRT2, memo = {}, rat = n => { if (memo[n]) return memo[n]; const a = memo[n] = []; for (let q = 1; q <= n; q++) for (let p = 0; p <= 2.4 * q; p++) { const x = p / q; if (a.every(z => abs(z - x) > 1e-9)) a.push(x); } return a; };
    F['def-power-exp-real'] = {
      view: { x: [-.42, 2.4], y: [-.75, 5.2] }, base: { n: 6, dots: 1, sup: 1, up: 0, sq: 0, h: .34, full: 0, mono: 0, rng: 0, sm: 0, log: 0 },
      scenes: {
        find: { from: { n: 1 }, p: { n: 6 }, ms: 1800, say: '拨密一点：左边的点一路顶上来，越来越贴近黄线', knob: { p: 'n', min: 1, max: 30, step: 1, label: x => '分母到 ' + Math.round(x) }, read: v => { const n = Math.round(v.n); let b = 0, l = ''; for (let q = 1; q <= n; q++) { const p = Math.floor(R2 * q); if (p / q > b + 1e-9) { b = p / q; l = q > 1 ? '\\frac{' + p + '}{' + q + '}' : '' + p; } } return '现在最高的是 $2^{' + l + '}=' + f(b).toFixed(4) + '$，$2^{\\sqrt2}\\approx2.6651$'; } },
        sup: { p: { n: 9, up: 1 }, ms: 900, say: '左边的点都比右边的矮，所以有上确界' },
        sq: { from: { h: .9 }, p: { n: 9, sq: 1, h: .32, dots: .4 }, ms: 1800, say: '左右各取一个有理点，把 $a^x$ 越夹越紧' },
        mono: { from: { full: 0 }, p: { dots: 0, sup: 0, full: 1, mono: 1 }, ms: 1200, say: '缝全补上了，中间插两个有理点就比出高低' },
        rng: { from: { rng: 0 }, p: { dots: 0, sup: 0, full: 1, rng: 1 }, ms: 1300, say: '随便给个高度 $c$，都有一个 $x_0$ 接得住' },
        small: { from: { sm: 0 }, p: { dots: 0, sup: 0, sm: 1 }, ms: 1300, say: '底数换成 $\\frac1a$，左右翻个面就行' },
        log: { from: { log: 0 }, p: { dots: 0, sup: 0, full: 1, log: 1 }, ms: 1300, say: '倒着查：从高度 $x$ 找回指数，就是 $\\log_ax$' }
      },
      at: { stmt: 'find', 'step-0': 'find', 'step-1': 'sup', 'step-2': 'sq', 'step-4': 'mono', 'step-5': 'sq', 'step-6': 'rng', 'step-7': 'sq', 'step-8': 'small', 'step-9': 'log' },
      draw(g, v, H) {
        cross(g, H, { x: v.sm }); H.t(g, 0, 1, '1', { dx: -9, dy: 2, al: 'r', c: 'ink2', a: v.sm > .5 || v.log > .5 ? 0 : 1 }); const y = f(R2);
        if (v.full > .01) H.fn(g, f, { w: 3.6, a: v.full });
        if (v.dots > .01) rat(Math.round(v.n)).forEach(x => H.dot(g, x, f(x), { r: v.n > 9 ? 3.4 : 4.4, c: x < R2 && v.sup > .5 ? 'main' : 'ink', a: v.dots * (x < R2 ? 1 : .75) }));
        if (v.sup > .01) { H.seg(g, 0, y, R2, y, { c: 'main', w: 2.4, a: v.sup }); H.seg(g, R2, 0, R2, y, { c: 'ink2', dash: true, a: v.sup }); H.dot(g, R2, y, { hollow: true, c: 'main', r: 7, a: v.sup }); H.t(g, 0, y, 'a^x', { dx: -8, al: 'r', c: 'main', size: 19, a: v.sup }); H.t(g, R2, 0, 'x=√2', { dy: 17, al: 'c', size: 18, a: v.sup * (1 - v.sq) }); }
        if (v.up > .01) { H.seg(g, 1.5, f(1.5), 1.5, f(1.5), { a: 0 }); H.rect(g, R2, y, g.x1, g.y1, { c: 'ink', fill: .1, line: false, a: v.up }); H.rect(g, 0, .02, R2, y, { c: 'main', fill: .12, line: false, a: v.up }); }
        if (v.sq > .01) { const a = R2 - v.h * .55, b = R2 + v.h * .45; H.rect(g, a, f(a), b, f(b), { c: 'main', fill: .28, w: 1.8, a: v.sq }); [[a, 'r'], [b, 's']].forEach((z, i) => { H.seg(g, z[0], 0, z[0], f(z[0]), { c: 'sec', dash: true, a: v.sq }); H.dot(g, z[0], f(z[0]), { c: 'sec', r: 6.5, a: v.sq }); H.t(g, z[0], 0, z[1], { dy: 17, dx: i ? 7 : -7, al: 'c', c: 'sec', size: 20, a: v.sq }); }); H.t(g, R2, 0, 'x', { dy: 17, al: 'c', size: 20, a: v.sq * (v.h > .1 ? 1 : 1) }); H.t(g, a, f(a), 'a^r', { c: 'sec', dx: -9, dy: -13, al: 'r', size: 18, a: v.sq }); H.t(g, b, f(b), 'a^s', { c: 'sec', dx: 11, dy: 12, size: 18, a: v.sq }); }
        if (v.mono > .01) { [[.75, 'x', 'ink'], [1.1, 'r_1', 'sec'], [1.5, 'r_2', 'sec'], [1.95, 'y', 'main']].forEach(z => { H.seg(g, z[0], 0, z[0], f(z[0]), { c: z[2], dash: true, w: 2, a: v.mono }); H.dot(g, z[0], f(z[0]), { c: z[2], r: 6.5, a: v.mono }); H.t(g, z[0], 0, z[1], { dy: 17, al: 'c', c: z[2], size: 19, a: v.mono }); }); }
        if (v.rng > .01) { const c = 3.3, x = Math.log2(c); H.seg(g, 0, c, x, c, { c: 'main', w: 2.6, a: v.rng }); H.seg(g, x, c, x, 0, { c: 'main', dash: true, w: 2, a: v.rng }); H.seg(g, 0, 0, x, 0, { c: 'main', w: 6, a: v.rng }); H.dot(g, x, c, { c: 'main', r: 7, a: v.rng }); H.t(g, 0, c, 'c', { dx: -9, al: 'r', c: 'main', size: 20, a: v.rng }); H.t(g, x, 0, 'x_0', { dy: 17, al: 'c', c: 'main', size: 19, a: v.rng }); }
        if (v.sm > .01) { const m = 1.0, k = 1.6, u = x => f(k * (x - m)); H.fn(g, u, { w: 3.6, a: v.sm }); H.fn(g, x => u(2 * m - x), { c: 'main', w: 3.6, a: v.sm }); H.dot(g, m, 1, { r: 5, a: v.sm }); H.t(g, m, 1, '1', { dx: 11, dy: 15, size: 18, c: 'ink2', a: v.sm }); H.t(g, 1.85, u(1.85), 'a^x', { dx: 14, dy: 14, size: 19, a: v.sm }); H.t(g, .15, u(1.85), '(1/a)^x', { c: 'main', dx: 14, dy: -2, size: 18, a: v.sm }); } // 纵轴跟着挪到中间，两条都过 (0, 1)
        if (v.log > .01) { const c = 3.3, x = Math.log2(c); H.arrow(g, .03, c, x - .06, c, { c: 'main', w: 3, a: v.log }); H.arrow(g, x, c - .2, x, .12, { c: 'main', w: 3, a: v.log }); H.dot(g, x, c, { c: 'main', r: 6.5, a: v.log }); H.t(g, 0, c, 'x', { dx: -9, al: 'r', c: 'main', size: 21, a: v.log }); H.t(g, x, 0, 'y = log', { dy: 17, dx: 8, al: 'r', c: 'main', size: 17, a: 0 }); tx(g, H, x, 0, 'y', { dy: 17, al: 'c', c: 'main', size: 20, a: v.log }); H.t(g, .1, 4.6, 'a^y = x', { dx: 8, size: 19, a: v.log }); }
      }
    };
  }

  /* 参数方程 */
  F['def-param-eq'] = {
    view: { x: [-2.3, 2.3], y: [-1.25, 1.25], eq: true }, base: { t: 2.2, cir: 1, cyc: 0 },
    scenes: {
      find: { from: { t: .2 }, p: { t: 2.2 }, ms: 2000, say: '拨时间 $t$：横竖各管各的，合起来就画出圆', knob: { p: 't', min: 0, max: 6.28, step: .02, label: x => 't = ' + x.toFixed(2) }, read: v => '$x=\\cos t=' + C(v.t).toFixed(2) + '$，$y=\\sin t=' + S(v.t).toFixed(2) + '$' },
      cyc: { from: { cyc: 0, t: .3 }, p: { cir: 0, cyc: 1, t: 4 }, ms: 1800, say: '$x$ 只往右走，竖线碰不到第二次，就是函数图像' }
    },
    at: { stmt: 'find', 'step-0': 'cyc' },
    draw(g, v, H) {
      const t = v.t; if (v.cir > .01) { const o = v.cir, x = C(t), y = S(t); cross(g, H, { a: o }); H.ring(g, 0, 0, 1, { c: 'ink', w: 1.6, a: o * .45 }); H.ring(g, 0, 0, 1, { from: 0, to: t, c: 'ink', w: 4, a: o }); H.seg(g, x, y, x, 0, { c: 'sec', dash: true, w: 2, a: o }); H.seg(g, x, y, 0, y, { c: 'third', dash: true, w: 2, a: o }); H.dot(g, x, 0, { c: 'sec', r: 6.5, a: o }); H.dot(g, 0, y, { c: 'third', r: 6.5, a: o }); H.dot(g, x, y, { c: 'main', r: 7.5, a: o }); H.t(g, x, 0, 'φ(t)', { dy: y > 0 ? 18 : -18, al: 'c', c: 'sec', size: 18, a: o }); H.t(g, 0, y, 'ψ(t)', { dx: x > 0 ? -11 : 11, al: x > 0 ? 'r' : 'l', c: 'third', size: 18, a: o }); H.t(g, -1.45, .95, 't', { al: 'r', dx: -8, a: 0 }); H.t(g, 1.2, .85, 'P(t)', { a: 0 }); }
      if (v.cyc > .01) { const o = v.cyc, k = .62, X = u => -2.05 + k * (u - S(u)), Y = u => -.75 + k * (1 - C(u)); H.seg(g, g.x0, -.75, g.x1, -.75, { c: 'muted', w: 1.3, a: o }); H.par(g, u => { const z = u * 6.9; return [X(z), Y(z)]; }, { w: 1.8, a: o * .4 }); H.par(g, u => { const z = u * t; return [X(z), Y(z)]; }, { w: 4, a: o }); H.seg(g, X(t), g.y0, X(t), g.y1, { c: 'sec', dash: true, w: 2, a: o }); H.dot(g, X(t), Y(t), { c: 'main', r: 7.5, a: o }); H.dot(g, X(t), -.75, { c: 'sec', r: 6, a: o }); H.t(g, X(t), -.75, 'x = φ(t)', { dy: 18, dx: 6, c: 'sec', size: 18, a: o }); H.arrow(g, X(t) + .12, .85, X(t) + .55, .85, { c: 'sec', w: 3, a: o }); }
    }
  };

  /* 极坐标：射线转过去，走到多远由 r(θ) 定 */
  {
    const r = t => 1 + C(t), O = -.55;
    F['def-polar'] = {
      view: { x: [-1.7, 2.4], y: [-1.22, 1.22], eq: true }, base: { th: 1.05, car: 1, tri: 0, opp: 0, hand: 0, k: .82 },
      scenes: {
        find: { from: { th: .05 }, p: { th: 2.0, hand: 1 }, ms: 2400, drag: true, say: '拖着黄点转：转到 $\\theta$，离 $O$ 就是 $r(\\theta)$ 那么远', read: v => '$\\theta=' + v.th.toFixed(2) + '$，$r=1+\\cos\\theta=' + r(v.th).toFixed(2) + '$' },
        tri: { p: { th: .75, tri: 1, car: .15 }, ms: 1100, say: '一个直角三角形，两条边就是 $x$ 和 $y$' },
        opp: { from: { opp: 0 }, p: { th: .75, tri: .5, car: .1, opp: 1 }, ms: 1400, say: '正对面的点正切一样大，方向差一个 $\\pi$' }
      },
      at: { stmt: 'find', 'step-0': 'tri', 'step-1': 'opp' },
      grab: { p: 'th', at: v => [O + v.k * r(v.th) * C(v.th), v.k * r(v.th) * S(v.th)], range: [0, 2 * PI], wide: false, set: (x, y, v) => { let a = Math.atan2(y, x - O); if (a < 0) a += 2 * PI; if (v.th > 5 && a < 1) a = 2 * PI; if (v.th < 1 && a > 5) a = 0; if (Math.hypot(x - O, y) < .06) a = v.th; return a; } },
      draw(g, v, H) {
        const k = v.k, t = v.th, P = u => [O + k * r(u) * C(u), k * r(u) * S(u)], p = P(t); H.seg(g, O, 0, g.x1, 0, { c: 'ink2', w: 1.8 }); H.par(g, u => P(u * 2 * PI), { c: 'ink', w: 1.6, a: .45 * v.car }); H.par(g, u => P(u * t), { c: 'ink', w: 4, a: v.car }); H.seg(g, O, 0, O + 2.6 * C(t), 2.6 * S(t), { c: 'main', dash: true, w: 1.6, a: .6 * (1 - v.opp) }); H.seg(g, O, 0, p[0], p[1], { c: 'main', w: 4.5 });
        H.ring(g, O, 0, .26, { from: 0, to: t, c: 'sec', w: 3 }); H.t(g, O + .4 * C(t / 2), .4 * S(t / 2), 'θ', { al: 'c', c: 'sec', size: 19 }); H.t(g, (O + p[0]) / 2, p[1] / 2, 'r', { c: 'main', dx: -S(t) * 15, dy: -C(t) * 15 - (abs(p[1]) < .1 ? 14 : 0), al: 'c', size: 20, a: r(t) > .35 ? 1 : 0 }); H.t(g, O, 0, 'O', { dx: -9, dy: t > 3.3 ? -14 : 14, al: 'r', a: 1 - v.opp }); H.t(g, g.x1, 0, 'x', { dx: -12, dy: 16, al: 'r', c: 'ink2', a: 1 - v.tri });
        if (v.tri > .01) { const a = v.tri; H.seg(g, O, 0, p[0], 0, { c: 'sec', w: 5, a }); H.seg(g, p[0], 0, p[0], p[1], { c: 'third', w: 5, a }); tx(g, H, (O + p[0]) / 2, 0, 'x = r cos θ', { dy: 18, al: 'c', c: 'sec', size: 18, a: a > .8 ? 1 : 0 }); tx(g, H, p[0], p[1] / 2, 'y = r sin θ', { dx: 11, c: 'third', size: 18, a: a > .8 ? 1 : 0 }); }
        if (v.opp > .01) { const d = [2 * O - p[0], -p[1]], s = v.opp; H.ring(g, O, 0, .5, { from: t, to: t + PI * s, c: 'sec', w: 2.6 }); if (s > .9) { H.seg(g, O, 0, d[0], d[1], { c: 'main', w: 4.5, dash: true }); H.dot(g, d[0], d[1], { hollow: true, c: 'main', r: 7 }); H.t(g, d[0], d[1], '(−x, −y)', { dx: 14, dy: 8, c: 'main' }); H.t(g, p[0], p[1], '(x, y)', { dx: 13, dy: -4, c: 'main' }); H.t(g, O - .5, .1, 'θ+π', { dx: -8, dy: -12, al: 'r', c: 'sec' }); } }
        H.dot(g, O, 0, { r: 5 }); H.dot(g, p[0], p[1], { c: 'main', r: 6 + 3 * v.hand });
      }
    };
  }

  /* n 次方根存在（画 n = 2）：y = x² 还没到 a 的那一段，右端就是根 */
  {
    const f = x => x * x;
    F['thm-s00-root-exist'] = {
      view: { x: [-.62, 2.75], y: [-1.25, 5.4] },
      base: { a: 2.6, o: 1, sg: 1, end: 1, e: 0, t: 0, ub: 0, mv: 0, d: 0, lab: 1, two: 0, neg: 0, bothx: 0, hand: 0, rat: 0, zy: 1 },
      scenes: {
        find: { from: { a: .5 }, p: { a: 2.6, hand: 1 }, ms: 1900, drag: true, say: '拖动高度 $a$：下面总有一个 $y$ 接得住', read: v => '$a=' + v.a.toFixed(2) + '$，$y=\\sqrt a=' + Math.sqrt(v.a).toFixed(4) + '$' },
        inS: { p: { end: 0, t: 1 }, ms: 900, say: '$t_0$ 又小于 1 又小于 $a$，平方更小，一定在 $S$ 里' },
        ub: { p: { end: 0, t: 1, ub: 1 }, ms: 900, say: '走到 $1+a$ 平方早超过了，$S$ 到不了那儿' },
        sup: { from: { sg: 0 }, p: { sg: 1, end: 1 }, ms: 1200, say: '还没到 $a$ 的都涂黄，右端就是 $y=\\sup S$' },
        low: { from: { d: 0 }, p: { mv: 1, e: -.45, d: .3, lab: 0 }, ms: 1700, say: '要是 $y^2\\lt a$，还能往右推一点，$y$ 就不是上界' },
        high: { from: { d: 0 }, p: { mv: 1, e: .45, d: -.3, lab: 0 }, ms: 1700, say: '要是 $y^2>a$，还能往左拉一点，$y$ 就不是最小的' },
        eq: { p: { e: 0 }, ms: 1200, say: '两边都不许，只剩 $y^2=a$' },
        uniq: { from: { two: 0 }, p: { two: 1 }, ms: 1000, say: '正数里越大平方越大，不会有第二个' },
        neg: { p: { a: -4, zy: .27, sg: 0, end: 0, neg: 1, lab: 0 }, ms: 1300, say: '线在 $-4$，抛物线够不着，一个交点都没有' },
        rat: { from: { rat: 0 }, p: { a: 2, sg: 0, end: 0, rat: 1, lab: 0 }, ms: 1200, say: '只许用有理数：该碰上的那一点是个洞' },
        both: { p: { a: 4, sg: 0, end: 0, bothx: 1, lab: 0 }, ms: 1300, say: '左边也放开，$-2$ 和 2 都来认领' }
      },
      at: { stmt: 'find', 'step-0': 'uniq', 'step-1': 'sup', 'step-2': 'low', 'step-3': 'high', 'step-4': 'eq' },
      conds: [
        { scene: 'neg', breaks: 'step-1', why: '$a=-4$ 时没有正数的平方小于 $-4$，$S$ 是空集，$\\frac a{1+a}$ 也不在 0 和 1 中间。' },
        { scene: 'rat', breaks: 'step-1', why: '有理数里确界原理不成立，$S$ 有上界却没有最小的上界，$y=\\sup S$ 取不出来。' },
        { scene: 'both', breaks: 'step-4', why: '$-2\\lt2$，平方却一样大。$(\\star)$ 只管 $0\\le u\\lt v$，管不到负数，两个都是解。' }
      ],
      grab: { p: 'a', at: v => [2.62, v.a], range: [.15, 5.0], set: (x, y) => y },
      draw(g, v, H) {
        const r = Math.sqrt(max(0, v.a)), both = v.bothx, k = 1 - both, X = x => x * (1 - .5 * both) + 1.06 * both, s = r + v.e; H.axis(g, { marks: [] }); H.seg(g, X(0), g.y0 + .9 * (v.neg > .5 ? .2 : 1), X(0), g.y1, { c: 'muted', w: 1.2 });
        H.seg(g, g.x0, v.a * v.zy, g.x1, v.a * v.zy, { c: v.neg > .5 ? 'bad' : 'sec', w: 2.4 }); H.t(g, g.x0, v.a * v.zy, v.neg > .5 ? 'a = −4' : both > .5 ? 'a = 4' : v.rat > .5 ? 'a = 2' : 'a', { dx: 10, dy: -14, c: v.neg > .5 ? 'bad' : 'sec', size: 19 });
        if (v.rat < .5) H.par(g, t => { const l = -2.4 * both - .6 * v.neg, x = l + t * (2.8 - l); return [X(x), f(x) * v.zy]; }, { w: 3.4, to: 1 }); 
        if (v.sg > .01) { H.seg(g, 0, 0, s * v.sg, 0, { c: 'main', w: 7, a: 1 }); H.t(g, s * .36, 0, 'S', { dy: -16, al: 'c', c: 'main', size: 20, a: v.t > .5 ? 0 : 1 }); H.dot(g, 0, 0, { hollow: true, c: 'main', r: 5 }); }
        if (v.end > .01 && v.sg > .9) { H.seg(g, s, 0, s, f(s), { c: 'main', dash: true, w: 2, a: v.end }); H.dot(g, s, f(s), { c: 'main', r: 6.5, a: v.end }); H.t(g, s, 0, 'y', { dy: 18, dx: v.mv > .5 ? (v.d > 0 ? 4 : -4) : 0, al: v.mv > .5 ? (v.d > 0 ? 'r' : 'l') : 'c', c: 'main', size: 21, a: v.end }); if (v.lab > .5) H.t(g, s, f(s), 'y^2 = a', { c: 'main', dx: -12, dy: -15, al: 'r', size: 19, a: v.end }); }
        if (v.mv > .01) { const q = s + v.d; H.arrow(g, s, .5, q, .5, { c: 'ink', w: 3, a: v.mv, z: 10 }); H.dot(g, q, f(q), { r: 6, a: v.mv }); H.seg(g, q, 0, q, f(q), { c: 'ink2', dash: true, a: v.mv }); H.t(g, q, 0, v.d > 0 ? 'y+h' : 'y−h', { dy: 18, dx: v.d > 0 ? -6 : 6, al: v.d > 0 ? 'l' : 'r', size: 18, a: v.mv }); H.t(g, s, f(s), 'y^2', { c: 'main', dx: v.e < 0 ? 14 : 12, dy: v.e < 0 ? 12 : 6, size: 19, a: v.mv }); }
        if (v.t > .01) { const t = v.a / (1 + v.a); H.dot(g, t, 0, { r: 6.5, a: v.t }); H.t(g, t, 0, 't_0', { dy: 18, al: 'c', size: 20, a: v.t }); H.seg(g, t, 0, t, f(t), { c: 'ink2', dash: true, a: v.t }); H.dot(g, t, f(t), { r: 4.5, a: v.t }); H.t(g, t, f(t), 't_0^2', { dx: -6, dy: -16, al: 'r', a: v.t }); }
        if (v.ub > .01) { const u = 2.52; H.seg(g, u, 0, u, g.y1, { c: 'ink', w: 3, a: v.ub }); H.t(g, u, 0, '1+a', { dy: 18, dx: 4, al: 'c', size: 17, a: v.ub }); }
        if (v.two > .01) { const u = s + .5; H.dot(g, u, f(u), { r: 6, a: v.two }); H.seg(g, u, 0, u, f(u), { c: 'ink2', dash: true, a: v.two }); H.t(g, u, 0, 'y_2', { dy: 18, al: 'c', size: 20, a: v.two }); H.seg(g, u, v.a, u, f(u), { c: 'ink', w: 4, a: v.two }); H.t(g, u, (v.a + f(u)) / 2, '高出去了', { dx: 10, a: v.two }); }
        if (both > .01) [[-2, '−2'], [2, '2']].forEach(q => { H.seg(g, X(q[0]), 0, X(q[0]), 4, { c: 'bad', dash: true, w: 2, a: both }); H.dot(g, X(q[0]), 4, { c: 'bad', r: 7, a: both }); H.t(g, X(q[0]), 0, q[1], { dy: 18, al: 'c', c: 'bad', size: 19, a: both }); });
        if (v.rat > .01) { for (let q = 1; q <= 11; q++) for (let p = 1; p <= 2.3 * q; p++) if (q === 1 || p % q) { const x = p / q; H.dot(g, x, f(x), { r: 3, a: v.rat }); H.dot(g, x, 0, { r: 2.6, c: 'ink2', a: v.rat }); } const z = Math.SQRT2; H.seg(g, z, .2, z, 2, { c: 'bad', dash: true, w: 2, a: v.rat }); [0, 2].forEach(y => H.dot(g, z, y, { hollow: true, c: 'bad', r: 7, a: v.rat })); H.t(g, z, 0, '√2', { dy: 20, al: 'c', c: 'bad', size: 19, a: v.rat }); H.t(g, z, 2, '有理数里没有它', { dx: 14, dy: 17, c: 'bad', a: v.rat }); }
        if (v.neg > .01) H.t(g, 1.5, -.5, '中间空着，没有交点', { al: 'c', c: 'bad', a: v.neg }); H.dot(g, 2.62, v.a, { c: 'sec', r: 9, a: v.hand });
      }
    };
  }

  /* 底数是负数时，有理指数幂从第一步就写不出来（只有断点，不画图） */
  F['prop-s00-rat-power'] = { conds: [{ breaks: 'step-1', why: '$-4$ 没有平方根，$a^{1/2}$ 写都写不出来，“$a^{1/n}>0$”这句开头就不成立。' }] };

  /* a^r 在 0 旁边挤到 1 */
  {
    const a = 3, f = x => Math.pow(a, x), Nn = e => { let n = 1; while (Math.pow(a, 1 / n) >= 1 + e) n++; return n; };
    F['lem-s00-root-near-one'] = {
      view: { x: [-.12, 1.06], y: [-.38, 3.2] }, base: { e: .5, one: 1, ber: 0, low: 0, hand: 0, tag: 1 },
      scenes: {
        find: { from: { e: 1.7 }, p: { e: .5, hand: 1 }, ms: 1900, drag: true, say: '把 $1+\\varepsilon$ 往下压，$\\frac1N$ 就往 0 缩', read: v => { const n = Nn(v.e); return '$\\varepsilon=' + v.e.toFixed(2) + '$，取 $N=' + n + '$，$3^{1/' + n + '}=' + f(1 / n).toFixed(3) + '$'; } },
        ber: { from: { ber: 0 }, p: { ber: 1, one: 0 }, ms: 1100, say: '$(1+\\varepsilon)^N$ 比直线涨得快，迟早超过 $a$' },
        in1: { p: { e: .5 }, ms: 900, say: '所以 $a^{1/N}$ 只能在 $1+\\varepsilon$ 下面' },
        all: { p: { e: .5, tag: 2 }, ms: 900, say: '$r$ 不超过 $\\frac1N$，$a^r$ 就夹在 1 和 $a^{1/N}$ 中间' },
        low: { from: { low: 0 }, p: { one: 0, low: 1 }, ms: 1100, say: '$a=\\frac12$：曲线从 1 往下走，一直在 1 下面' }
      },
      at: { stmt: 'find', 'step-0': 'ber', 'step-1': 'in1', 'step-2': 'all' },
      conds: [{ scene: 'low', breaks: 'step-2', why: '底数是 $\\frac12$ 时指数越大值越小，$a^0=1$ 反倒是最高的，左边 $1\\lt a^r$ 不成立。' }],
      grab: { p: 'e', at: v => [.97, 1 + v.e], range: [.12, 1.85], set: (x, y) => y - 1 },
      draw(g, v, H) {
        const o1 = 1 - v.ber; cross(g, H); H.t(g, 0, 1, '1', { dx: -9, al: 'r', c: 'ink', a: o1 }); H.seg(g, 0, 1, g.x1, 1, { c: 'ink2', dash: true, a: o1 });
        if (v.one > .01) { const o = v.one, n = Nn(v.e), x = 1 / n; H.rect(g, 0, 1, g.x1, 1 + v.e, { c: 'main', fill: .18, line: false, a: o }); H.seg(g, 0, 1 + v.e, g.x1, 1 + v.e, { c: 'main', w: 2.2, a: o }); H.t(g, 0, 1 + v.e, '1+ε', { dx: -6, dy: -2, al: 'r', c: 'main', size: 15, a: o }); H.fn(g, f, { w: 3.6, a: o }); H.seg(g, x, 0, x, f(x), { c: 'main', dash: true, w: 2, a: o }); H.dot(g, x, f(x), { c: 'main', r: 7, a: o }); H.t(g, x, 0, '1/N', { dy: 17, al: 'c', c: 'main', size: 18, a: o }); if (v.tag > 1.5) { H.seg(g, 0, 0, x, 0, { c: 'main', w: 6, a: o }); H.fn(g, f, { from: 0, to: x, c: 'main', w: 5, a: o }); H.t(g, x / 2, 0, 'r', { dy: 17, al: 'c', size: 19, a: o }); } H.t(g, .72, f(.72), 'a^r', { dx: -10, dy: -12, al: 'r', size: 19, a: o }); H.dot(g, .97, 1 + v.e, { c: 'main', r: 9, a: o * v.hand }); }
        if (v.ber > .01) { const o = v.ber, e = .3, k = .72, X = n => n * .115; H.seg(g, 0, k, 1.05, (1 + 1.05 / .115 * e) * k, { c: 'third', w: 2, a: o }); [1, 2, 3, 4, 5, 6, 7, 8].forEach(n => { H.dot(g, X(n), (1 + n * e) * k, { r: 5, c: 'third', a: o }); H.dot(g, X(n), Math.pow(1 + e, n) * k, { r: 5.5, a: o }); }); H.seg(g, 0, a * k, g.x1, a * k, { c: 'main', w: 2.4, a: o }); H.t(g, 0, a * k, 'a', { dx: -9, al: 'r', c: 'main', size: 20, a: o }); H.t(g, 0, k, '1', { dx: -9, al: 'r', c: 'ink2', a: o }); H.t(g, X(4), 2.65, '(1+ε)^n', { al: 'r', dx: 0, size: 18, a: o }); H.t(g, X(6.4), 1.55, '1+nε', { c: 'third', al: 'l', size: 18, dy: 6, a: o }); H.t(g, g.x1, 0, 'n', { dx: -10, dy: 16, al: 'r', c: 'ink2', a: o }); }
        if (v.low > .01) { const o = v.low, h = x => Math.pow(.5, x); H.area(g, () => 1, 0, g.x1, { h, c: 'bad', fill: .22, a: o }); H.fn(g, h, { c: 'bad', w: 3.6, a: o }); H.t(g, .62, h(.62), '(1/2)^r', { c: 'bad', dy: 26, al: 'c', size: 19, a: o }); H.t(g, .55, 1, '本来该在这条线上面', { dy: -18, al: 'c', a: o }); }
      }
    };
  }

  /* 和角公式：两根半径一起往回转，弦不变 */
  {
    const P = u => [C(u), S(u)];
    F['thm-s00-sum-angle'] = {
      view: { x: [-1.25, 2.55], y: [-.62, 1.26], eq: true }, base: { al: 1.95, be: .8, rot: 0, both: 1, neg: 0, com: 0 },
      scenes: {
        find: { p: { rot: 0 }, say: '拨一下整体往回转：夹角没变，黄弦也没变', knob: { p: 'rot', min: 0, max: 1, step: .01, label: x => x < .02 ? '原来的位置' : x > .98 ? 'β 转到了 0' : '往回转' }, read: () => '弦长一直是 $' + (2 * S(.575)).toFixed(3) + '$，两种坐标算出来的得相等' },
        rot: { from: { rot: 0 }, p: { rot: 1 }, ms: 2200, say: '转回 $\\beta$，弦长不变，两种算法一等就是公式' },
        neg: { from: { be: .8 }, p: { al: 1.2, be: -.6, neg: 1 }, ms: 1700, say: '$\\beta$ 换成 $-\\beta$，夹角就成了 $\\alpha+\\beta$' },
        com: { from: { com: 0 }, p: { com: 1, both: 0 }, ms: 1300, say: '高度换成余角的横坐标，正弦也归余弦管' }
      },
      at: { stmt: 'find', 'step-0': 'rot', 'step-1': 'neg', 'step-2': 'com' },
      draw(g, v, H) {
        H.seg(g, g.x0, 0, 1.35, 0, { c: 'muted', w: 1.3 }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.3 }); H.ring(g, 0, 0, 1, { c: 'ink', w: 1.6, a: .55 });
        if (v.both > .01) {
          const o = v.both, d = v.rot * v.be, a = v.al - d, b = v.be - d, p = P(a), q = P(b), p0 = P(v.al), q0 = P(v.be); if (v.rot > .02) { H.seg(g, 0, 0, p0[0], p0[1], { c: 'ink2', dash: true, a: o * .7 }); H.seg(g, 0, 0, q0[0], q0[1], { c: 'ink2', dash: true, a: o * .7 }); H.seg(g, p0[0], p0[1], q0[0], q0[1], { c: 'main', dash: true, w: 1.8, a: o * .6 }); }
          H.par(g, t => { if (!t) return [0, 0]; const u = b + (a - b) * (t - .01) / .99; return [.34 * C(u), .34 * S(u)]; }, { c: 'sec', fill: .4, a: o }); H.seg(g, 0, 0, p[0], p[1], { c: 'ink', w: 2.6, a: o }); H.seg(g, 0, 0, q[0], q[1], { c: 'ink', w: 2.6, a: o }); H.seg(g, p[0], p[1], q[0], q[1], { c: 'main', w: 5, a: o }); H.dot(g, p[0], p[1], { r: 6.5, a: o }); H.dot(g, q[0], q[1], { r: 6.5, a: o });
          const m = (a + b) / 2, dn = v.rot > .98, up = v.rot < .02; H.t(g, .5 * C(m), .5 * S(m), v.neg > .5 ? 'α+β' : 'α−β', { al: 'c', c: 'sec', size: 16, a: o }); H.t(g, p[0], p[1], dn ? 'P_{α−β}' : 'P_α', { dx: p[0] > 0 ? 6 : -9, dy: -14, al: p[0] > 0 ? 'l' : 'r', size: 18, a: o * (dn || up ? 1 : 0) }); H.t(g, q[0], q[1], dn ? 'A' : v.neg > .5 ? 'P_{−β}' : 'P_β', { dx: 12, dy: dn ? 14 : v.neg > .5 ? 8 : -6, size: 18, a: o * (dn || up ? 1 : 0) });
        }
        if (v.com > .01) { const o = v.com, u = .55, p = P(u), q = P(PI / 2 - u); H.seg(g, -.5, -.5, 1.05, 1.05, { c: 'ink2', dash: true, a: o }); H.seg(g, 0, 0, p[0], p[1], { c: 'ink', w: 2.4, a: o }); H.seg(g, 0, 0, q[0], q[1], { c: 'ink', w: 2.4, a: o }); H.seg(g, p[0], 0, p[0], p[1], { c: 'main', w: 5, a: o }); H.seg(g, 0, q[1], q[0], q[1], { c: 'main', w: 5, a: o }); H.dot(g, p[0], p[1], { r: 6, a: o }); H.dot(g, q[0], q[1], { r: 6, a: o }); H.t(g, p[0], p[1], 'α+β', { dx: 12, dy: -3, size: 18, a: o }); H.t(g, q[0], q[1], 'π/2−(α+β)', { dx: 12, dy: -6, size: 18, a: o }); H.t(g, 1.35, .12, '两段黄线一样长', { c: 'main', a: o }); }
      }
    };
  }

  /* 奇偶分解：和镜像取平均，剩下的就是奇的 */
  {
    const k = .62, f = x => Math.exp(x) * k;
    F['prop-s00-parity-split'] = {
      view: { x: [-1.75, 1.75], y: [-1.75, 3.2] }, base: { x: 1.0, on: 1, mir: 1, ev: 1, od: 1, uni: 0, root: 0, hand: 0 },
      scenes: {
        find: { from: { x: .1 }, p: { x: 1.0, hand: 1 }, ms: 1800, drag: true, say: '拖动 $x$：黄线走在 $f$ 和镜像的正中间', read: v => '$g=' + ((f(v.x) + f(-v.x)) / 2 / k).toFixed(2) + '$，$h=' + ((f(v.x) - f(-v.x)) / 2 / k).toFixed(2) + '$，加起来是 $\\mathrm e^{x}=' + Math.exp(v.x).toFixed(2) + '$' },
        make: { from: { ev: 0, od: 0 }, p: { ev: 1, od: 1 }, ms: 1700, say: '黄的左右对称，蓝的绕原点对称，加起来是 $f$' },
        uni: { from: { uni: 0 }, p: { mir: 0, uni: 1, on: 0 }, ms: 1200, say: '又偶又奇，左边要等高又要反号，只能是 0' },
        root: { from: { root: 0 }, p: { on: 0, root: 1 }, ms: 1000, say: '$\\sqrt x$ 只有右半边，左边拿不出 $f(-1)$' }
      },
      at: { stmt: 'find', 'step-0': 'make', 'step-1': 'uni' },
      conds: [{ scene: 'root', breaks: 'step-0', why: '$g(1)$ 要用到 $f(-1)$，可 $\\sqrt{-1}$ 没有定义，公式一写出来就空了。' }],
      grab: { p: 'x', at: v => [v.x, f(v.x)], range: [-1.6, 1.6], wide: true },
      draw(g, v, H) {
        cross(g, H); const x = v.x, a = f(x), b = f(-x), m = (a + b) / 2, h = (a - b) / 2;
        if (v.on > .01) {
          const o = v.on; H.fn(g, u => f(-u), { c: 'ink2', dash: true, w: 2, a: o * v.mir }); H.fn(g, u => (f(u) - f(-u)) / 2, { c: 'sec', w: 3, a: o * v.od }); H.fn(g, u => (f(u) + f(-u)) / 2, { c: 'main', w: 3.6, a: o * v.ev }); H.fn(g, f, { w: 3.4, a: o });
          H.seg(g, x, b, x, a, { c: 'ink2', w: 1.8, dash: true, a: o * v.mir }); H.dot(g, x, b, { r: 5, hollow: true, a: o * v.mir }); H.dot(g, x, m, { c: 'main', r: 6.5, a: o * v.ev }); H.seg(g, x, 0, x, h, { c: 'sec', dash: true, w: 1.8, a: o * v.od }); H.dot(g, x, h, { c: 'sec', r: 6, a: o * v.od }); H.dot(g, x, a, { r: 6 + 3 * v.hand, a: o });
          H.t(g, 1.42, f(1.42), 'f(x)', { dx: -14, dy: -2, al: 'r', size: 18, a: o }); H.t(g, -1.42, f(1.42), 'f(−x)', { dx: 14, dy: -2, size: 18, c: 'ink2', a: o * v.mir }); H.t(g, -.5, (f(.5) + f(-.5)) / 2, '偶 g', { c: 'main', dy: -26, al: 'c', a: o * v.ev }); H.t(g, -1.05, -(f(1.05) - f(-1.05)) / 2, '奇 h', { c: 'sec', dy: 16, dx: 14, al: 'l', a: o * v.od });
        }
        if (v.uni > .01) { const o = v.uni, y = 1.35; H.seg(g, 1, 0, 1, y, { c: 'ink2', dash: true, a: o }); H.seg(g, 1, y, -1, y, { c: 'main', dash: true, w: 2, a: o }); H.seg(g, 1, y, -1, -y, { c: 'sec', dash: true, w: 2, a: o }); H.dot(g, 1, y, { r: 7, a: o }); H.t(g, 1, y, '假设有这么高', { dy: -20, al: 'c', a: o }); H.dot(g, -1, y, { c: 'main', r: 7, a: o }); H.t(g, -1, y, '偶的要在这儿', { c: 'main', dy: -20, al: 'c', a: o }); H.dot(g, -1, -y, { c: 'sec', r: 7, a: o }); H.t(g, -1, -y, '奇的要在这儿', { c: 'sec', dy: 5, dx: 14, a: o }); H.t(g, 1, 0, 'x', { dy: 17, al: 'c', size: 19, a: o }); H.t(g, -1, 0, '−x', { dy: 17, dx: -4, al: 'c', size: 19, a: o }); }
        if (v.root > .01) { const o = v.root; H.rect(g, g.x0, g.y0, 0, g.y1, { c: 'bad', fill: .16, line: false, a: o }); H.fn(g, u => u < 0 ? NaN : sqrt(u) * 1.4, { w: 3.6, a: o, from: 0 }); H.dot(g, 1, 1.4, { r: 6.5, a: o }); H.t(g, 1, 1.4, 'f(1)', { dy: -19, al: 'c', size: 18, a: o }); H.dot(g, -1, 0, { hollow: true, c: 'bad', r: 7, a: o }); H.t(g, -1, 0, '−1', { dy: 19, al: 'c', c: 'bad', size: 18, a: o }); H.t(g, -.9, 1.5, '这边没有 f', { c: 'bad', al: 'c', a: o }); H.t(g, 1, 0, '1', { dy: 19, al: 'c', size: 18, a: o }); }
      }
    };
  }

  /* 主值区间上的单调 */
  F['prop-s00-trig-mono'] = {
    view: { x: [-2.1, 3.75], y: [-1.6, 1.6] }, base: { k: 0, a: -.6, bad: 0, y: .6, hand: 0, vals: 0 },
    scenes: {
      find: { from: { a: -1.5 }, p: { a: -.4, hand: 1 }, ms: 1800, drag: true, say: '拖动 $\\alpha$：右边的 $\\beta$ 总比它高', read: v => '$\\sin\\beta-\\sin\\alpha=' + (S(v.a + .8) - S(v.a)).toFixed(3) + '$，一直是正的' },
      sin: { p: { k: 0, a: -.6 }, ms: 900, say: '$\\sin$ 在这一段只往上走' }, cos: { p: { k: 1, a: .8 }, ms: 900, say: '$\\cos$ 在 $[0,\\pi]$ 上只往下走' }, tan: { p: { k: 2, a: -.5 }, ms: 900, say: '$\\tan$ 在这一支上一路冲上去' },
      vals: { from: { y: -1 }, p: { k: 0, vals: 1, y: .6 }, ms: 1700, say: '从 $-1$ 到 1，每个高度都有一个 $x$ 接' },
      bad: { from: { bad: 0 }, p: { bad: 1 }, ms: 1100, say: '换成 $[0,\\pi]$：先上后下，$\\frac12$ 被取了两次' }
    },
    at: { stmt: 'find', 'step-0': 'sin', 'step-1': 'cos', 'step-2': 'tan', 'step-3': 'vals' },
    conds: [{ scene: 'bad', breaks: 'step-0', why: '$\\alpha=\\frac\\pi6$，$\\beta=\\frac{5\\pi}6$，中点是 $\\frac\\pi2$，$\\cos\\frac{\\alpha+\\beta}2=0$，这个因子不再是正的。' }],
    grab: { p: 'a', at: v => [v.a, S(v.a)], range: [-PI / 2, PI / 2 - .8], wide: true },
    draw(g, v, H) {
      cross(g, H); const k = Math.round(v.k), bad = v.bad > .5, f = [S, C, x => T(x) * .5][k], I = bad ? [0, PI] : [[-PI / 2, PI / 2], [0, PI], [-PI / 2, PI / 2]][k], nm = bad ? ['0', 'π'] : [['−π/2', 'π/2'], ['0', 'π'], ['−π/2', 'π/2']][k], c = bad ? 'bad' : 'main';
      if (k < 2) H.fn(g, f, { w: 2.2, c: 'ink2', a: .6 }); H.rect(g, I[0], g.y0, I[1], g.y1, { c, fill: .1, line: false }); H.par(g, t => { const e = k > 1 ? .28 : 0, x = I[0] + e + (I[1] - I[0] - 2 * e) * t; return [x, f(x)]; }, { c, w: 4.4 }); [0, 1].forEach(i => { H.seg(g, I[i], g.y0, I[i], g.y1, { c, dash: true, w: 1.4 }); H.t(g, I[i], 0, nm[i], { dy: 17, dx: i ? 6 : -6, al: i ? 'l' : 'r', c }); });
      if (bad) { H.seg(g, g.x0, .5, g.x1, .5, { c: 'ink2', dash: true, w: 1.8 }); H.t(g, g.x0, .5, '1/2', { dx: 12, dy: -14, size: 18 }); [[PI / 6, 'π/6'], [5 * PI / 6, '5π/6']].forEach(q => { H.seg(g, q[0], 0, q[0], .5, { c: 'bad', dash: true, w: 2 }); H.dot(g, q[0], .5, { c: 'bad', r: 7 }); H.t(g, q[0], 0, q[1], { dy: 17, dx: q[0] > 2 ? -8 : 6, al: 'c', c: 'bad', size: 16 }); }); }
      else if (v.vals > .5) { const y = v.y, x = Math.asin(y); H.seg(g, g.x0, y, g.x1, y, { c: 'sec', w: 2 }); H.dot(g, x, y, { c: 'sec', r: 7 }); H.seg(g, x, y, x, 0, { c: 'sec', dash: true, w: 2 }); H.t(g, x, 0, 'x', { dy: 17, al: 'c', c: 'sec', size: 19 }); H.t(g, g.x0, y, 'y', { dx: 12, dy: -14, c: 'sec', size: 20 }); }
      else { const a = v.a, b = a + .8; [[a, 'α', 'ink'], [b, 'β', 'sec']].forEach((q, i) => { H.seg(g, q[0], 0, q[0], f(q[0]), { c: q[2], dash: true, w: 1.8 }); H.dot(g, q[0], f(q[0]), { c: q[2], r: i ? 6.5 : 6.5 + 2.5 * v.hand }); H.t(g, q[0], 0, q[1], { dy: f(q[0]) > 0 ? 17 : -17, al: 'c', c: q[2], size: 20 }); }); }
    }
  };

  /* 取整：不超过 x 的最大整数 */
  F['prop-s00-int-part'] = {
    view: { x: [-.75, 5.3], y: [-1.0, 4.6] }, base: { x: 2.6, saw: 0, mx: 0, hand: 0, un: 0 },
    scenes: {
      find: { from: { x: .4 }, p: { x: 2.6, hand: 1 }, ms: 1800, drag: true, say: '拖动 $x$：不到下一个整数，台阶就不抬', read: v => '$[x]=' + Math.floor(v.x + 1e-9) + '$，零头 $x-[x]=' + (v.x - Math.floor(v.x + 1e-9)).toFixed(2) + '$' },
      mx: { from: { mx: 0 }, p: { mx: 1 }, ms: 1000, say: '不超过 $x$ 的整数里，最靠右的就是 $[x]$' },
      in1: { p: { mx: 1, un: 1 }, ms: 900, say: '$x$ 落在 $[n,n+1)$ 里，别的段接不到它' },
      saw: { from: { saw: 0 }, p: { saw: 1 }, ms: 1600, say: '把台阶减掉，剩下的零头每隔 1 重来一遍' }
    },
    at: { stmt: 'find', 'step-0': 'mx', 'step-3': 'in1', 'step-5': 'saw' }, grab: { p: 'x', at: v => [v.x, 0], range: [.02, 4.98], wide: true },
    draw(g, v, H) {
      cross(g, H); const x = v.x, n = Math.floor(x + 1e-9); H.seg(g, 0, 0, 5, 5, { c: 'ink2', dash: true, w: 1.8, a: 1 - v.saw }); for (let k = 0; k < 5; k++) { const y0 = k * (1 - v.saw), y1 = y0 + v.saw; H.seg(g, k, y0, k + 1, y1, { c: 'ink', w: 4 }); H.dot(g, k, y0, { r: 4.6 }); H.dot(g, k + 1, y1, { r: 4.6, hollow: true }); } for (let k = 1; k <= 5; k++) H.t(g, k, 0, String(k), { dy: 17, al: 'c', c: k === n && v.saw < .5 ? 'main' : 'ink2' });
      if (v.saw < .5) { H.seg(g, x, 0, x, n, { c: 'main', dash: true, w: 2 }); H.seg(g, 0, n, x, n, { c: 'main', dash: true, w: 1.6 }); H.seg(g, x, n, x, x, { c: 'sec', w: 4.5 }); H.t(g, 0, n, '[x]', { dx: -7, al: 'r', c: 'main', size: 18 }); H.dot(g, x, n, { c: 'main', r: 6.5 }); H.t(g, x, (n + x) / 2, '零头', { dx: -10, al: 'r', dy: -3, c: 'sec', a: x - n > .32 ? 1 : 0 }); }
      if (v.mx > .01) for (let k = 0; k <= n; k++) H.dot(g, k, 0, { c: k === n ? 'main' : 'ink', r: k === n ? 8 : 5.5, a: v.mx }); if (v.un > .01) { H.seg(g, n, 0, n + 1, 0, { c: 'main', w: 7, a: v.un }); H.dot(g, n + 1, 0, { hollow: true, c: 'main', r: 5.5, a: v.un }); H.dot(g, n, 0, { c: 'main', r: 7, a: v.un }); }
      if (v.saw > .5) H.t(g, 2.5, 1, 'x − [x]', { dy: -26, al: 'c', size: 19 }); H.dot(g, x, v.saw * (x - n), { c: v.saw > .5 ? 'sec' : 'ink', r: 6 + 3 * v.hand }); if (v.saw < .5) H.t(g, x, 0, 'x', { dy: abs(x - Math.round(x)) < .25 ? 34 : 18, al: 'c', size: 20 });
    }
  };

  /* 互余：从横轴量和从纵轴量 */
  F['prop-s00-arc-sum'] = {
    view: { x: [-1.3, 2.7], y: [-1.12, 1.18], eq: true }, base: { t: .62, cir: 1, tri: 0, hand: 0, tg: 0 },
    scenes: {
      find: { from: { t: -1.2 }, p: { t: .62, hand: 1 }, ms: 2000, drag: true, say: '拖动那个点：两个角此长彼短，合起来是直角', read: v => '$x=' + S(v.t).toFixed(2) + '$：$' + v.t.toFixed(2) + '+' + (PI / 2 - v.t).toFixed(2) + '=' + (PI / 2).toFixed(2) + '$' },
      one: { p: { t: .62 }, ms: 800, say: '高度是 $x$，换从纵轴量，就是余弦值为 $x$ 的角' },
      tg: { from: { tg: 0 }, p: { t: .62, tg: 1 }, ms: 1000, say: '半径的斜率是 $x$，从纵轴量的那个角余切是 $x$' },
      tri: { from: { tri: 0 }, p: { cir: 0, tri: 1 }, ms: 1000, say: '同一个三角形：一个锐角正切是 $x$，另一个是 $\\frac1x$' }
    },
    at: { stmt: 'find', 'step-0': 'one', 'step-1': 'tg', 'step-2': 'tri' }, grab: { p: 't', at: v => [C(v.t), S(v.t)], range: [-PI / 2, PI / 2], set: (x, y) => Math.atan2(y, max(x, 0)) },
    draw(g, v, H) {
      const t = v.t, p = [C(t), S(t)];
      if (v.cir > .01) {
        const o = v.cir, m = (t + PI / 2) / 2; H.seg(g, -1.25, 0, 1.25, 0, { c: 'muted', w: 1.3, a: o }); H.seg(g, 0, -1.1, 0, 1.15, { c: 'muted', w: 1.3, a: o }); H.ring(g, 0, 0, 1, { c: 'ink', w: 1.6, a: o * .55 }); H.ring(g, 0, 0, 1, { from: min(0, t), to: max(0, t), c: 'main', w: 5.5, a: o }); H.ring(g, 0, 0, 1, { from: t, to: PI / 2, c: 'sec', w: 5.5, a: o }); H.seg(g, 0, 0, p[0], p[1], { c: 'ink', w: 2.4, a: o }); H.seg(g, p[0], 0, p[0], p[1], { c: 'ink', dash: true, w: 2, a: o * (1 - v.tg) }); H.t(g, p[0], p[1] / 2, 'x', { dx: -9, al: 'r', size: 20, a: o * (1 - v.tg) * (abs(p[1]) > .25 ? 1 : 0) }); H.t(g, .5 * p[0], .5 * p[1], '斜率 x', { dx: -10, dy: -14, al: 'c', a: o * v.tg });
        tx(g, H, 1.08 * C(t / 2), 1.08 * S(t / 2), v.tg > .5 ? 'arctan x' : 'arcsin x', { dx: 8, dy: 2, c: 'main', size: 18, a: o * (abs(t) > .3 ? 1 : 0) }); if (v.tg > .5) { H.t(g, 1.08 * C(m), 1.08 * S(m), 'arccot', { dx: 6, dy: -8, c: 'sec', size: 18, up: true, a: o }); H.t(g, 1.08 * C(m), 1.08 * S(m), 'x', { dx: 62, dy: -8, c: 'sec', size: 18, a: o }); } else tx(g, H, 1.08 * C(m), 1.08 * S(m), 'arccos x', { dx: 6, dy: -8, c: 'sec', size: 18, a: o * (PI / 2 - t > .3 ? 1 : 0) }); H.dot(g, p[0], p[1], { r: 6 + 3 * v.hand, a: o });
      }
      if (v.tri > .01) { const o = v.tri, ax = -.75, ay = -.7, bx = 1.05, dy = .8, u = Math.atan2(dy - ay, bx - ax); H.seg(g, ax, ay, bx, ay, { c: 'ink', w: 3, a: o }); H.seg(g, bx, ay, bx, dy, { c: 'ink', w: 3, a: o }); H.seg(g, ax, ay, bx, dy, { c: 'ink', w: 3, a: o }); H.ring(g, ax, ay, .42, { from: 0, to: u, c: 'main', w: 4, a: o }); H.ring(g, bx, dy, .36, { from: PI + u, to: 1.5 * PI, c: 'sec', w: 4, a: o }); H.t(g, .15, ay, '1', { dy: 17, al: 'c', size: 19, a: o }); H.t(g, bx, -.1, 'x', { dx: 12, size: 21, a: o }); tx(g, H, -.25, -.52, 'arctan x', { dx: 2, dy: 0, c: 'main', size: 17, a: o }); tx(g, H, bx, .6, 'arctan (1/x)', { dx: 14, dy: -4, c: 'sec', size: 17, a: o }); }
    }
  };
})();

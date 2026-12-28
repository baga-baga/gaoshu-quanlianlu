/* 主图：0.1 实数、确界。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, C = Math.cos, S = Math.sin, PI = Math.PI, max = Math.max, min = Math.min, abs = Math.abs, R2 = Math.SQRT2;
  const bar = (g, H, a, b, y, o) => H.seg(g, a, y, b, y, Object.assign({ w: 6, c: 'ink' }, o));
  // 一堵墙：竖线右边打斜线；dir 是 −1 时斜线打在左边
  const wall = (g, H, x, o) => { o = o || {}; const c = o.c || 'ink', d = o.dir || 1, y0 = o.y0 == null ? 1.1 : o.y0, y1 = o.y1 || 4.2; H.seg(g, x, y0, x, y1, { c, w: 3.4, a: o.a }); for (let y = y0 + .25; y < y1 + .05; y += .42) H.seg(g, x, y, x + d * g.px * 11, y - g.py * 11, { c, w: 1.4, a: (o.a == null ? 1 : o.a) * .7 }); };
  const line = (g, H, y, o) => H.seg(g, g.x0, y, g.x1, y, Object.assign({ c: 'muted', w: 1.4 }, o));

  // 带函数名的字：sin、cos、ln 这些要正体，变量斜体。逐段量宽、逐段写
  const NM = /(arcsin|arccos|arctan|sin|cos|tan|ln|max|min|sup|inf)/, tx = (g, H, x, y, str, o) => {
    o = o || {}; const c = g.ctx, z = o.size || (H.pin ? 16 : 17), ps = str.split(NM).filter(Boolean).map(p => ({ p: p.trim(), up: NM.test(p) }));
    const wd = q => { let w = 0; const t = q.p.replace(/[_^](\{[^}]*\}|.)/g, (m, k) => { c.font = z * .74 + 'px KaTeX_Main'; w += c.measureText(k.replace(/[{}]/g, '')).width + 1; return ''; }); for (const ch of t) { c.font = !q.up && /[A-Za-zα-ω]/.test(ch) ? 'italic ' + z * 1.06 + 'px KaTeX_Math' : z * 1.02 + 'px KaTeX_Main'; w += c.measureText(ch).width; } return w + 1; };
    c.save(); ps.forEach(q => { q.w = wd(q); }); c.restore(); const gap = z * .2, tot = ps.reduce((a, q) => a + q.w + gap, -gap); let X = (o.dx || 0) - (o.al === 'r' ? tot : o.al === 'c' ? tot / 2 : 0); ps.forEach(q => { H.t(g, x, y, q.p, Object.assign({}, o, { dx: X, al: 'l', up: q.up })); X += q.w + gap; });
  };

  /* 绝对值不等式：走 a 再走 b */
  F['thm-abs-ineq'] = {
    view: { x: [-6.7, 6.7], y: [0, 5] },
    base: { a: 2.7, s: 1.1, walk: 1, tot: 1, hand: 0, two: 0, t: 1, del: 0, sum: 0, det: 0, fold: 0, fo: 0 },
    scenes: {
      find: { from: { s: 5.2 }, p: { s: 1.1, hand: 1 }, ms: 2000, drag: true, say: '拖动黄线的头：$b$ 反着走，黄线就比总路程短', read: v => { const b = v.s - v.a, d = abs(v.a) + abs(b) - abs(v.s); return d < .02 ? '同一个方向走，$|a+b|=|a|+|b|$，一点没亏' : '走了 $' + (v.a + abs(b)).toFixed(1) + '$，离 0 只有 $' + abs(v.s).toFixed(1) + '$'; } },
      two: { from: { t: 1 }, p: { walk: 0, tot: 0, two: 1, t: -1 }, ms: 2200, say: '$a$ 不是站在右端，就是站在左端' },
      del: { from: { del: 0 }, p: { walk: 0, tot: 0, del: 1 }, ms: 1000, say: '$|a|$ 比 $\\delta$ 短，就是 $a$ 夹在 $-\\delta$ 和 $\\delta$ 中间' },
      sum: { from: { sum: 0 }, p: { walk: 0, tot: 0, sum: 1 }, ms: 1300, say: '两段摞起来：$a+b$ 出不了最长的那一段' },
      det: { from: { det: 0 }, p: { walk: 0, tot: 0, det: 1 }, ms: 1200, say: '中途绕到 $c$，路不会更短' },
      fold: { from: { fold: 1, fo: 0 }, p: { walk: 0, tot: 0, fold: 1, fo: 1 }, ms: 2200, say: '从 0 对折，两个点不会离得更远' }
    },
    at: { stmt: 'find', 'step-0': 'two', 'step-1': 'del', 'step-2': 'sum', 'step-3': 'det', 'step-4': 'fold' },
    grab: { p: 's', at: v => [v.s, 1.1], range: [-1.0, 6.3], set: (x, y, v) => abs(x - v.a) < .12 ? v.a : x },
    draw(g, v, H) {
      const Y = 1.1; line(g, H, Y); H.seg(g, 0, Y - .1, 0, Y + .1, { c: 'ink2', w: 1.6 }); H.t(g, 0, Y, '0', { dy: 17, dx: v.walk > .5 ? (v.s < 0 ? 10 : -10) : 0, al: 'c', c: 'ink2' });
      if (v.walk > .01) {
        const o = v.walk, a = v.a, s = v.s, b = s - a; H.seg(g, a, Y, a, 3.0, { c: 'muted', dash: true, a: o }); H.seg(g, s, Y, s, 3.0, { c: 'muted', dash: true, a: o });
        H.arrow(g, 0, 2.1, a, 2.1, { w: 4, z: 13, a: o }); H.t(g, a / 2, 2.1, 'a', { dy: -15, al: 'c', size: 20, a: o }); H.arrow(g, a, 3.0, s, 3.0, { c: 'sec', w: 4, z: 13, a: o }); if (abs(b) > .3) H.t(g, a + b / 2, 3.0, 'b', { dy: -16, al: 'c', c: 'sec', size: 20, a: o });
        bar(g, H, 0, s, Y, { c: 'main', w: 7, a: o }); { const near = s < 1.9; H.t(g, near ? s : s / 2, Y, '|a+b|', { c: 'main', dy: 21, dx: near ? (s < 0 ? 2 : -4) : 0, al: near ? (s < 0 ? 'r' : 'l') : 'c', size: 19, a: o }); } H.dot(g, s, Y, { c: 'main', r: 9, a: o * v.hand });
        const T = 4.15; H.seg(g, 0, T, a, T, { c: 'ink', w: 7, a: o * v.tot }); H.seg(g, a, T, a + abs(b), T, { c: 'sec', w: 7, a: o * v.tot }); H.t(g, 0, T, '|a|+|b|', { dx: -10, al: 'r', size: 18, a: o * v.tot });
      }
      if (v.two > .01) { const o = v.two, A = 3.2, x = A * v.t; H.rect(g, -A, Y, A, 2.6, { c: 'sec', fill: .2, line: false, a: o }); [[-A, '−|a|'], [A, '|a|']].forEach(q => { H.seg(g, q[0], Y - .15, q[0], 2.6, { c: 'sec', w: 2.4, a: o }); H.t(g, q[0], Y, q[1], { dy: 18, al: 'c', c: 'sec', size: 18, a: o }); }); H.dot(g, x, Y, { c: 'main', r: 8.5, a: o }); H.t(g, x, Y, 'a', { dy: -20, dx: x > 0 ? -14 : 14, al: 'c', c: 'main', size: 21, a: o }); }
      if (v.del > .01) { const o = v.del, D = 4.4, x = -2.6; H.rect(g, -D, Y, D, 2.6, { c: 'main', fill: .18, line: false, a: o }); [[-D, '−δ'], [D, 'δ']].forEach(q => { H.seg(g, q[0], Y, q[0], 2.6, { c: 'main', dash: true, w: 2, a: o }); H.dot(g, q[0], Y, { c: 'main', hollow: true, r: 6, a: o }); H.t(g, q[0], Y, q[1], { dy: 19, al: 'c', c: 'main', size: 19, a: o }); }); H.seg(g, 0, 1.8, x, 1.8, { c: 'ink', w: 4, a: o }); H.t(g, x / 2, 1.8, '|a|', { dy: -15, al: 'c', size: 18, a: o }); H.arrow(g, 0, 3.2, D, 3.2, { c: 'main', a: o }); H.arrow(g, D, 3.2, 0, 3.2, { c: 'main', a: o }); H.t(g, D / 2, 3.2, 'δ', { dy: -15, al: 'c', c: 'main', size: 19, a: o }); H.dot(g, x, Y, { r: 7, a: o }); H.t(g, x, Y, 'a', { dy: 18, al: 'c', size: 20, a: o }); }
      if (v.sum > .01) {
        const o = v.sum, A = 2.7, B = 1.7, row = (y, w, x, n, c, q) => { H.seg(g, -w, y, w, y, { c, w: 5, a: q }); [-w, w].forEach(k => H.seg(g, k, y - .2, k, y + .2, { c, w: 2.4, a: q })); H.t(g, -w, y, '−' + n, { dx: -10, al: 'r', c, a: q }); H.t(g, w, y, n, { dx: 10, c, a: q }); };
        row(4.2, A, A, '|a|', 'ink', o); H.dot(g, A, 4.2, { r: 7, a: o }); row(3.1, B, -B, '|b|', 'sec', o); H.dot(g, -B, 3.1, { c: 'sec', r: 7, a: o }); const q = max(0, o * 2 - 1), w = A + B; H.seg(g, -w, 2.0, w, 2.0, { c: 'main', w: 5, a: q }); [-w, w].forEach(k => H.seg(g, k, Y, k, 2.2, { c: 'main', w: 2.4, a: q })); H.t(g, w, Y, '|a|+|b|', { dy: 18, al: 'c', c: 'main', size: 17, a: q }); H.t(g, -w, Y, '−|a|−|b|', { dy: 18, al: 'c', c: 'main', size: 17, a: q }); H.dot(g, A - B, 2.0, { c: 'main', r: 8, a: q }); H.t(g, A - B, 2.0, 'a+b', { dy: -18, dx: 4, al: 'c', c: 'main', size: 18, a: q });
      }
      if (v.det > .01) { const o = v.det, a = -4.6, b = 1.8, c = 4.6, arc = (p, q, y, h, k, co, w) => H.par(g, t => [p + (q - p) * t, y + h * S(PI * t)], { to: k, c: co, w, a: 1 }); bar(g, H, a, b, Y, { c: 'main', w: 7, a: o }); arc(a, c, Y, 2.6, min(1, o * 1.6), 'sec', 3); if (o > .6) arc(b, c, Y, 1.05, min(1, (o - .6) * 2.5), 'third', 3); [[a, 'a'], [b, 'b'], [c, 'c']].forEach(q => { H.dot(g, q[0], Y, { r: 7, a: o }); H.t(g, q[0], Y, q[1], { dy: 19, al: 'c', size: 20, a: o }); }); H.t(g, 0, Y + 2.6, '|a−c|', { c: 'sec', dy: -15, al: 'c', a: o }); H.t(g, 3.2, Y + .5, '|c−b|', { c: 'third', al: 'c', a: o }); H.t(g, -1.6, Y, '|a−b|', { c: 'main', dy: -16, al: 'c', a: o }); }
      if (v.fold > .01) { const o = v.fold, A = 2.2, b = 4.6, th = PI * (1 - v.fo), x = A * C(th), y = Y + A * .75 * S(th); H.par(g, t => [A * C(PI * (1 - t * v.fo)), Y + A * .75 * S(PI * t * v.fo)], { c: 'ink2', w: 1.8, dash: true, a: o }); H.dot(g, -A, Y, { r: 6, hollow: true, a: o * v.fo }); H.t(g, -A, Y, 'a', { dy: 19, al: 'c', size: 20, a: o }); H.dot(g, b, Y, { r: 7, a: o }); H.t(g, b, Y, v.fo > .9 ? 'b = |b|' : 'b', { dy: 19, al: 'c', size: 19, a: o }); H.seg(g, -A, 3.5, b, 3.5, { c: 'ink', w: 5, a: o }); H.t(g, (b - A) / 2, 3.5, '|a−b|', { dy: -16, al: 'c', size: 18, a: o }); if (v.fo > .9) { const q = (v.fo - .9) * 10; bar(g, H, A, b, Y, { c: 'main', w: 7, a: o * q }); H.t(g, A, Y, '|a|', { dy: 19, al: 'c', size: 19, a: o * q }); H.t(g, (A + b) / 2, Y, '| |a|−|b| |', { dy: -18, al: 'c', c: 'main', size: 18, a: o * q }); } H.dot(g, b, Y, { r: 7, a: o }); H.dot(g, x, y, { r: 7, a: o }); }
    }
  };

  /* 上确界：把墙往左推 */
  {
    const BT = 7, pts = n => BT - 5.4 / n;
    F['def-sup'] = {
      view: { x: [0, 10.6], y: [0, 5] }, base: { M: 8.4 },
      scenes: { find: { from: { M: 10 }, p: { M: 8.4 }, ms: 1200, drag: true, say: '把右边的墙往左推，看推到哪儿推不动', read: v => v.M < BT + .03 ? '推不动了：再往左就压到 $E$ 里的点，这里是 $\\sup E$' : '还推得动，$M$ 是上界，可还不是最小的' } }, at: { stmt: 'find' },
      grab: { p: 'M', at: v => [v.M, 2.6], range: [BT, 10.1], wide: true, set: x => x < BT + .1 ? BT : x },
      draw(g, v, H) {
        const Y = 1.1, at = v.M < BT + .03; line(g, H, Y); for (let n = 60; n >= 1; n--) H.dot(g, pts(n), Y, { r: n > 14 ? 3.6 : 5.6 }); H.t(g, (pts(1) + pts(2)) / 2, Y, 'E', { dy: -20, al: 'c', size: 21 });
        wall(g, H, pts(1), { dir: -1, c: 'sec', y1: 2.7 }); tx(g, H, pts(1), Y, 'inf E', { dy: 19, al: 'c', c: 'sec' });
        H.seg(g, BT, Y - .15, BT, 4.3, { c: 'main', dash: true, w: 2, a: at ? 0 : .9 }); wall(g, H, v.M, { c: at ? 'main' : 'ink' }); H.dot(g, v.M, 2.6, { r: 10, c: at ? 'main' : 'ink' }); H.arrow(g, v.M - .25, 3.5, v.M - 1.0, 3.5, { a: at ? 0 : 1 });
        tx(g, H, BT, Y, 'sup E', { dy: 19, al: 'c', c: 'main', size: 19 }); H.t(g, v.M, Y, 'M', { dy: 19, al: 'c', size: 19, a: v.M > BT + 1 ? 1 : 0 });
      }
    };
  }

  /* 确界原理：墙停下的地方，一定有一个数 */
  {
    const B = 6.6, k = 4.3, U = x => .5 + x * k, rat = []; for (let q = 1; q <= 13; q++) for (let p = 1; p <= 2 * q; p++) { const x = p / q; if (rat.every(r => abs(r - x) > 1e-9)) rat.push(x); }
    const near = [1.5, 1.42, 1.415, 1.4143];
    F['ax-completeness'] = {
      view: { x: [0, 10.6], y: [0, 5] }, base: { M: 6.6, E: 1, empty: 0, nat: 0, hole: 0, hand: 0, top: 4.2 },
      scenes: {
        find: { from: { M: 10 }, p: { M: 6.6, hand: 1 }, ms: 2200, drag: true, say: '墙往左推到推不动，停的地方一定有个数', read: v => v.M < B + .03 ? '停在这儿，这个数就是 $\\sup E$' : '放手去推，它总会停在一个数上' },
        empty: { from: { M: 9.6 }, p: { E: 0, empty: 1, M: 1.3 }, ms: 2400, say: '前面空荡荡，墙一直退，没有停的地方' },
        nat: { from: { M: 2.6 }, p: { E: 0, nat: 1, M: 6.55 }, ms: 1800, say: '墙往右搬多远，外面都还有正整数' },
        hole: { from: { M: 9.8 }, p: { E: 0, hole: 1, M: U(R2) }, ms: 2200, say: '墙停在 $\\sqrt2$，有理数里那儿是个洞' }
      },
      at: { stmt: 'find' }, conds: [{ scene: 'empty' }, { scene: 'nat' }, { scene: 'hole' }],
      grab: { p: 'M', at: v => [v.M, 2.6], range: [B, 10.1], wide: true, set: x => x < B + .1 ? B : x },
      draw(g, v, H) {
        const Y = 1.1; line(g, H, Y, v.hole > .5 ? { dash: [1.5, 5] } : {});
        if (v.E > .01) { const o = v.E, at = v.M < B + .03; bar(g, H, 1, 3, Y, { w: 7, a: o }); [3.6, 4.1, 4.5].forEach(x => H.dot(g, x, Y, { r: 5.5, a: o })); bar(g, H, 5, B - .1, Y, { w: 7, a: o }); H.t(g, 2, Y, 'E', { dy: -20, al: 'c', size: 21, a: o }); wall(g, H, v.M, { c: at ? 'main' : 'ink', a: o }); H.dot(g, v.M, 2.6, { r: 10, c: at ? 'main' : 'ink', a: o * v.hand }); H.dot(g, B, Y, { c: 'main', r: 7.5, a: o }); tx(g, H, B, Y, 'sup E', { dy: 20, al: 'c', c: 'main', size: 19, a: o }); }
        if (v.empty > .01) { const o = v.empty; wall(g, H, v.M, { c: 'bad', a: o }); H.arrow(g, v.M - .2, 3.4, v.M - .95, 3.4, { c: 'bad', w: 3, z: 11, a: o }); H.t(g, 6, 2.4, '哪儿都是上界', { al: 'c', a: o }); H.t(g, 4.4, Y, '−100', { dy: 18, al: 'c', c: 'ink2', a: o }); H.t(g, 1.0, Y, '−10000', { dy: 18, al: 'c', c: 'ink2', a: o }); }
        if (v.nat > .01) { const o = v.nat; for (let n = 1; n < 12; n++) { const x = n * .98; H.dot(g, x, Y, { r: 6, c: x > v.M ? 'bad' : 'ink', a: o }); if (n < 11) H.t(g, x, Y, String(n), { dy: 18, al: 'c', c: x > v.M ? 'bad' : 'ink2', a: o }); } wall(g, H, v.M, { a: o }); H.arrow(g, v.M + .5, 3.4, v.M + 1.4, 3.4, { a: o }); H.t(g, v.M + 2.2, Y, '跑到墙外', { c: 'bad', al: 'c', dy: -22, a: o }); }
        if (v.hole > .01) { const o = v.hole; rat.forEach(x => H.dot(g, U(x), Y, { r: 3.6, c: x * x < 2 ? 'ink' : 'muted', a: o })); H.t(g, U(.7), Y, 'x^2 < 2', { dy: -20, al: 'c', size: 19, a: o }); [[0, '0'], [1, '1']].forEach(q => H.t(g, U(q[0]), Y, q[1], { dy: 18, al: 'c', c: 'ink2', a: o })); wall(g, H, v.M, { c: 'bad', y0: 1.5, a: o }); H.dot(g, U(R2), Y, { hollow: true, c: 'bad', r: 7.5, a: o }); H.t(g, U(R2), Y, '√2，不是有理数', { dy: 21, dx: -8, c: 'bad', size: 17, a: o * (v.M < U(R2) + .3 ? 1 : 0) }); }
      }
    };
  }

  /* √2 不是有理数：对角线转下来，落在刻度缝里；证明里 p² 和 q² 用正方形的面积来看 */
  F['thm-sqrt2-irrational'] = {
    view: { x: [-.18, 2.2], y: [-.24, 1.08], eq: true },
    base: { n: 12, turn: 1, ruler: 1, hit: 0, area: 0, cut: 0, half: 0 },
    scenes: {
      find: { from: { turn: 0, n: 5 }, p: { turn: 1, n: 12 }, ms: 2300, say: '拨刻度：分得再细，对角线的头都落在缝里', knob: { p: 'n', min: 1, max: 40, step: 1, label: x => '每格 1/' + Math.round(x) }, read: v => { const n = Math.round(v.n), k = Math.round(R2 * n); return '最近的 $\\frac{' + k + '}{' + n + '}$，平方是 $' + (k * k / n / n).toFixed(4) + '$，不是 2'; } },
      hit: { from: { hit: 0 }, p: { n: 12, hit: 1 }, ms: 900, say: '假设它正好落在某个最简分数 $\\frac pq$ 上' },
      two: { from: { area: 0 }, p: { ruler: 0, area: 1 }, ms: 900, say: '大正方形的面积是两个小的，$p$ 只能是偶数' },
      cut: { from: { cut: 0 }, p: { ruler: 0, area: 1, cut: 1 }, ms: 1200, say: '大的切成四块，两块凑一个 $q^2$，$q$ 也是偶数' },
      again: { from: { half: 0 }, p: { ruler: 0, area: 1, cut: 1, half: 1 }, ms: 1700, say: '边长都能再砍一半，说好的最简呢' }
    },
    at: { stmt: 'find', 'step-0': 'hit', 'step-1': 'two', 'step-2': 'cut', 'step-3': 'again' },
    draw(g, v, H) {
      if (v.ruler > .01) {
        const o = v.ruler, n = Math.round(v.n), th = PI / 4 * (1 - v.turn), k = Math.floor(R2 * n); H.rect(g, 0, 0, 1, 1, { c: 'ink', fill: .1, w: 2.4, a: o }); H.t(g, .5, 1, '1', { dy: 14, al: 'c', a: o }); H.t(g, 0, .5, '1', { dx: -9, al: 'r', a: o });
        H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.4, a: o }); for (let i = 0; i <= 2.1 * n; i++) H.seg(g, i / n, 0, i / n, i % n ? -.045 : -.075, { c: i === k || i === k + 1 ? 'ink' : 'muted', w: i % n ? 1.4 : 2, a: o });
        H.seg(g, 0, 0, 1, 1, { c: 'main', w: 2, dash: true, a: o * v.turn }); H.ring(g, 0, 0, R2, { from: th, to: PI / 4, c: 'main', w: 1.8, a: o * .8 }); H.seg(g, 0, 0, R2 * C(th), R2 * S(th), { c: 'main', w: 4.5, a: o }); H.dot(g, R2 * C(th), R2 * S(th), { c: 'main', r: 5.5, a: o });
        [0, 1, 2].forEach(i => H.t(g, i, 0, String(i), { dy: 23, al: 'c', c: 'ink2', a: o })); H.t(g, R2, 0, v.hit > .5 ? 'p/q' : '√2', { dy: v.hit > .5 ? 23 : -15, dx: v.hit > .5 ? 0 : 9, al: v.hit > .5 ? 'c' : 'l', c: 'main', size: 19, a: o * v.turn }); if (v.hit < .5) H.t(g, 1.62, .72, '1/' + n + ' 一格', { dx: 4, a: o * v.turn });
        if (v.hit > .5) { H.seg(g, R2, 0, R2, -.09, { c: 'main', w: 3, a: o * v.hit }); H.t(g, 1.55, .62, '(p/q)^2 = 2', { size: 19, a: o * v.hit }); }
      }
      if (v.area > .01) {
        const o = v.area, f = 1 - v.half / 2, P = .86, Q = P / R2, X0 = -.22, X1 = .85, X2 = 1.53, sq = (x, y, s, c, q, fl) => H.rect(g, x, y, x + s, y + s, { c, fill: fl == null ? .3 : fl, w: 2, a: o * q }), y0 = .02;
        if (v.half > .01) { [[X0, P], [X1, Q], [X2, Q]].forEach(q => H.rect(g, q[0], y0, q[0] + q[1], y0 + q[1], { c: 'muted', fill: 0, w: 1.2, a: o * v.half * .7 })); }
        const p = P * f, q = Q * f; if (v.cut < .01) sq(X0, y0, p, 'main', 1); else { sq(X0, y0, p, 'main', 1 - v.cut); [[0, 0, 'main'], [1, 0, 'main'], [0, 1, 'sec'], [1, 1, 'sec']].forEach(z => sq(X0 + z[0] * p / 2, y0 + z[1] * p / 2, p / 2, z[2], v.cut)); H.t(g, X0 + p / 4, y0 + p / 4, v.half > .5 ? '' : 'k^2', { al: 'c', a: o * v.cut }); }
        sq(X1, y0, q, 'main', 1); sq(X2, y0, q, 'sec', 1); H.t(g, (X0 + P + X1) / 2, y0 + .3, '=', { al: 'c', size: 24, a: o });
        H.t(g, X0 + p / 2, y0, v.half > .5 ? 'p/2' : 'p', { dy: 15, al: 'c', size: 19, a: o }); [X1, X2].forEach(x => H.t(g, x + q / 2, y0, v.half > .5 ? 'q/2' : 'q', { dy: 15, al: 'c', size: 19, a: o })); if (v.cut < .5) { H.t(g, X0 + p / 2, y0 + p / 2, 'p^2', { al: 'c', size: 20, a: o }); [X1, X2].forEach(x => H.t(g, x + q / 2, y0 + q / 2, 'q^2', { al: 'c', size: 20, a: o })); }
      }
    }
  };

  /* 邻域 */
  F['def-neighborhood'] = {
    view: { x: [-5.4, 5.4], y: [0, 5] }, base: { d: 2.6 },
    scenes: { find: { from: { d: 4.6 }, p: { d: 2.6 }, ms: 1600, drag: true, say: '拖动端点改 $\\delta$；下面那条把 $a$ 挖掉了', read: v => '$\\delta=' + v.d.toFixed(2) + '$，两头各伸出 $\\delta$，端点都不算' } }, at: { stmt: 'find' },
    grab: { p: 'd', at: v => [v.d, 3.35], range: [.4, 4.7] },
    draw(g, v, H) {
      const d = v.d; [3.35, 1.3].forEach((y, i) => { line(g, H, y); bar(g, H, -d, d, y, { c: 'main', w: 6 }); [-d, d].forEach(x => H.dot(g, x, y, { c: 'main', hollow: true, r: x > 0 && !i ? 8 : 5.5 })); if (i) H.dot(g, 0, y, { c: 'main', hollow: true, r: 6.5 }); else H.dot(g, 0, y, { r: 6 }); H.t(g, 0, y, 'a', { dy: 18, al: 'c', size: 19 }); });
      H.seg(g, -d, 1.3, -d, 3.35, { c: 'muted', dash: true }); H.seg(g, d, 1.3, d, 3.35, { c: 'muted', dash: true }); H.t(g, -d, 1.3, 'a−δ', { dy: 19, dx: d < 1.5 ? 12 - d * 8 : 0, al: d < 1.5 ? 'r' : 'c', a: 1 }); H.t(g, d, 1.3, 'a+δ', { dy: 19, dx: d < 1.5 ? d * 8 - 12 : 0, al: d < 1.5 ? 'l' : 'c' });
      H.arrow(g, .12, 4.05, d, 4.05, { c: 'ink' }); H.arrow(g, d - .1, 4.05, 0, 4.05, { c: 'ink' }); H.t(g, d / 2, 4.05, 'δ', { dy: -14, al: 'c', size: 19 }); H.t(g, g.x0, 4.45, 'U(a, δ)', { dx: 12, c: 'main', size: 18 }); H.t(g, g.x0, 2.3, '去心的', { dx: 12, c: 'main' });
    }
  };

  /* 阿基米德性质：一步 a，翻过墙 b */
  {
    const hops = (g, H, from, to, a, off, y, o) => { for (let i = from; i < to; i++) { const x = off + i * a; H.par(g, t => [x + a * t, y + min(1.25, abs(a) * .8) * S(PI * t)], { c: o.col ? o.col(i) : 'ink', w: 2.2, a: o.a }); } for (let i = from; i <= to; i++) H.dot(g, off + i * a, y, { r: o.r || 5, c: o.dot ? o.dot(i) : 'ink', a: o.a }); };
    F['thm-archimedes'] = {
      view: { x: [-.5, 10.5], y: [0, 5] },
      base: { a: .95, b: 6.9, go: 1, hand: 0, sup: 0, band: 0, leap: 0, no: 0, one: 0, eps: 0, neg: 0, frac: 0 },
      scenes: {
        find: { from: { b: 3.2 }, p: { b: 6.9, hand: 1 }, ms: 1800, drag: true, say: '把墙往右搬，看几步翻过去；步子可以调小', knob: { p: 'a', min: .15, max: 2, step: .05, label: x => '一步 ' + x.toFixed(2) }, read: v => '走 $' + (Math.floor(v.b / v.a + 1e-9) + 1) + '$ 步就翻过去了，$na>b$' },
        no: { from: { no: 0 }, p: { go: 0, no: 1, sup: 0 }, ms: 1000, say: '假设永远翻不过去，没有一个落脚点越过 $b$' },
        sup: { from: { sup: 0 }, p: { go: 0, no: 1, sup: 1 }, ms: 1200, say: '把墙推到最左，停在上确界 $M$' },
        band: { p: { go: 0, no: 1, sup: 1, band: 1 }, ms: 1000, say: '$M$ 前面一步宽的带子里，一定有个落脚点' },
        leap: { from: { leap: 0 }, p: { go: 0, no: 1, sup: 1, band: 1, leap: 1 }, ms: 1500, say: '从那儿再走一步，翻过 $M$ 了' },
        one: { from: { b: 2 }, p: { a: 1, b: 7.4, one: 1 }, ms: 1700, say: '步长取 1：墙放哪儿，都有正整数在外面' },
        eps: { from: { eps: 0 }, p: { go: 0, eps: 1 }, ms: 1200, say: '步长取 $\\varepsilon$ 去翻 1，翻过去就是 $\\frac1n\\lt\\varepsilon$' },
        neg: { from: { neg: 0 }, p: { go: 0, neg: 1 }, ms: 1000, say: '步子朝左迈，离墙越来越远' },
        frac: { from: { frac: 0 }, p: { go: 0, frac: 1 }, ms: 1000, say: '$t$ 比每个正整数都大，走多久都够不着' }
      },
      at: { stmt: 'find', 'step-0': 'no', 'step-1': 'sup', 'step-2': 'band', 'step-3': 'leap', 'step-4': 'one', 'step-5': 'eps' },
      conds: [
        { scene: 'neg', breaks: 'step-2', why: '$a=-1$ 当不了 $\\varepsilon$。带子左边 $M-a$ 反而在 $M$ 右边，里面是空的，$n_0$ 抓不到。' },
        { scene: 'frac', breaks: 'step-1', why: '这个数系里没有确界原理：$1,2,3,\\dots$ 有上界 $t$，却没有最小的上界，$M$ 取不出来。' }
      ],
      grab: { p: 'b', at: v => [v.b, 3.4], range: [1.2, 9.4], wide: true },
      draw(g, v, H) {
        const Y = 1.1; line(g, H, Y);
        if (v.go > .01) { const o = v.go, n = Math.floor(v.b / v.a + 1e-9) + 1; wall(g, H, v.b, { a: o }); H.t(g, v.b, Y, 'b', { dy: 19, al: 'c', size: 20, a: o * (n * v.a - v.b > .35 ? 1 : 1) }); hops(g, H, 0, n, v.a, 0, Y, { a: o, r: v.a < .3 ? 3.2 : 5, col: i => i === n - 1 ? 'main' : 'ink', dot: i => i === n ? 'main' : 'ink' }); H.t(g, 0, Y, '0', { dy: 19, al: 'c', c: 'ink2', a: o }); if (v.a > .45 && v.one < .5) H.t(g, v.a, Y, 'a', { dy: 19, al: 'c', size: 19, a: o }); if (v.one > .5) for (let i = 1; i <= n; i++) H.t(g, i, Y, String(i), { dy: 19, al: 'c', c: i === n ? 'main' : 'ink2', a: o * (abs(i - v.b) < .3 ? 0 : 1) }); else H.t(g, n * v.a, Y, 'na', { dy: 19, dx: n * v.a - v.b < .45 ? 12 : 0, al: n * v.a - v.b < .45 ? 'l' : 'c', c: 'main', size: 19, a: o }); H.dot(g, v.b, 3.4, { r: 9, a: o * v.hand }); }
        if (v.no > .01) {
          const o = v.no, a = 1.15, M = 7.4, off = M - .4 * a - 5 * a, wx = 9.3 + (M - 9.3) * v.sup; if (v.band > .01) { H.rect(g, M - a, Y, M, 2.9, { c: 'main', fill: .3, line: false, a: o * v.band }); H.t(g, M - a, Y, 'M−a', { dy: 19, al: 'c', c: 'main', a: o * v.band }); }
          wall(g, H, wx, { c: v.sup > .9 ? 'main' : 'ink', a: o }); H.t(g, wx, Y, v.sup > .5 ? 'M' : 'b', { dy: 19, al: 'c', c: v.sup > .5 ? 'main' : 'ink', size: 20, a: o }); hops(g, H, 1, 5, a, off, Y, { a: o }); H.t(g, .5, Y, '…', { dy: -14, al: 'c', a: o, size: 20 }); H.dot(g, 0, Y, { r: 5, a: o }); H.t(g, 0, Y, '0', { dy: 19, al: 'c', c: 'ink2', a: o });
          if (v.band > .5) { H.dot(g, off + 5 * a, Y, { c: 'main', r: 7, a: o * v.band }); H.t(g, off + 5 * a, Y, 'n_0a', { dy: 40, al: 'c', c: 'main', a: o * v.band }); }
          if (v.leap > .01) { const x = off + 5 * a; H.par(g, t => [x + a * t, Y + 1.0 * S(PI * t)], { to: v.leap, c: 'main', w: 3.4, a: o }); if (v.leap > .95) { H.dot(g, x + a, Y, { c: 'main', r: 7, a: o }); H.t(g, x + a, Y, '(n_0+1)a', { dy: 19, dx: -4, c: 'main', a: o }); } }
        }
        if (v.eps > .01) { const o = v.eps, a = .73, u = 6.2; wall(g, H, u, { a: o }); H.t(g, u, Y, '1', { dy: 19, al: 'c', size: 19, a: o }); hops(g, H, 0, 9, a, 0, Y, { a: o, col: i => i === 8 ? 'main' : 'ink', dot: i => i === 9 ? 'main' : 'ink' }); H.t(g, a, Y, 'ε', { dy: 19, al: 'c', size: 19, a: o }); H.t(g, 9 * a, Y, 'nε', { dy: 19, dx: 8, al: 'c', c: 'main', size: 19, a: o }); H.t(g, 0, Y, '0', { dy: 19, al: 'c', c: 'ink2', a: o }); H.t(g, 3.1, 3.2, 'nε > 1', { al: 'c', size: 20, a: o }); }
        if (v.neg > .01) { const o = v.neg, z = 8.4; wall(g, H, z, { a: o }); H.t(g, z, Y, 'b = 0', { dy: 19, dx: -6, size: 18, a: o }); hops(g, H, 0, 8, -1.02, z, Y, { a: o, col: () => 'bad', dot: i => i ? 'bad' : 'ink' }); [1, 2, 3, 4, 5, 6, 7].forEach(i => H.t(g, z - 1.02 * i, Y, '−' + i, { dy: 19, al: 'c', c: 'bad', a: o })); H.arrow(g, 5.6, 3.3, 3.4, 3.3, { c: 'bad', w: 3, a: o }); }
        if (v.frac > .01) { const o = v.frac; hops(g, H, 0, 6, .82, 0, Y, { a: o }); [1, 2, 3, 4, 5, 6].forEach(i => H.t(g, .82 * i, Y, String(i), { dy: 19, al: 'c', c: 'ink2', a: o })); H.t(g, 6.4, Y, '…', { dy: -12, al: 'c', size: 26, a: o }); H.t(g, 3, Y, '所有正整数都在这边', { dy: -48, al: 'c', a: o }); wall(g, H, 9.1, { c: 'bad', a: o }); H.t(g, 9.1, Y, 't', { dy: 19, al: 'c', c: 'bad', size: 21, a: o }); }
      }
    };
  }

  /* 数学归纳法：骨牌 */
  F['meth-induction'] = {
    view: { x: [-.7, 12.1], y: [0, 5] }, base: { f: 0, from: 1, link: 1, many: 0, nm: 1 },
    scenes: {
      find: { from: { f: 0 }, p: { f: 6 }, ms: 2600, say: '推倒第一块，每块又碰得倒下一块', knob: { p: 'f', min: 0, max: 13, step: .05, label: x => x < .5 ? '还没推' : '倒了 ' + min(12, Math.floor(x)) + ' 块' } },
      one: { from: { f: 0 }, p: { f: 13 }, ms: 2600, say: '1 倒了，$k$ 倒就带倒 $k+1$，一块都剩不下' },
      n0: { from: { f: 3 }, p: { f: 13, from: 4 }, ms: 2600, say: '从第 $n_0$ 块推起，它前面的不管' },
      many: { from: { f: 0, many: 0 }, p: { f: 6, many: 1 }, ms: 2200, say: '第二种：前面倒下的合起来推下一块' }
    },
    at: { stmt: 'find', 'step-0': 'one', 'step-1': 'n0', 'step-2': 'many' },
    draw(g, v, H) {
      const Y = 1.1, st = Math.round(v.from), kx = 1 / g.px, ky = 1 / g.py, L = 82, c = g.ctx; line(g, H, Y);
      const sp = kx - 9, th = []; { const f = max(0, v.f), top = Math.floor(f) + 1; for (let n = top; n >= 1; n--) th[n] = n === top ? Math.asin(sp / L) * (f - Math.floor(f)) : min(1.22, th[n + 1] + Math.asin(sp * C(th[n + 1]) / L)); } // 前一块总是正好靠在后一块上
      for (let n = 12; n >= 1; n--) {
        const q = n < st ? 0 : th[n] || 0, x = n - .28, col = n < st ? 'muted' : q > .02 ? 'main' : 'ink'; c.save(); c.translate(g.X(x) + 5, g.Y(Y)); c.rotate(q); c.globalAlpha = n < st ? .5 : 1; c.fillStyle = H.col(col); c.strokeStyle = H.col('bg'); c.lineWidth = 1.5; c.beginPath(); c.rect(-9, -L, 9, L); c.fill(); c.stroke(); c.restore();
      }
      [1, 2, 3].forEach(n => n < st || st === 1 ? H.t(g, n - .28, Y, String(n), { dy: 18, al: 'c', c: n < st ? 'ink2' : 'ink', a: 1 }) : 0); if (st > 1) H.t(g, st - .28, Y, 'n_0', { dy: 18, al: 'c', c: 'main', size: 19 }); H.t(g, 5.72, Y, 'k', { dy: 18, al: 'c', size: 19 }); H.t(g, 6.72, Y, 'k+1', { dy: 18, dx: 6, al: 'c', size: 17 }); H.t(g, 11.7, Y, '…', { dy: 14, al: 'c' });
      if (v.many > .01) { H.seg(g, .6, 4.35, 5.9, 4.35, { c: 'sec', w: 3, a: v.many }); H.arrow(g, 5.9, 4.35, 6.5, 3.5, { c: 'sec', w: 3, a: v.many }); H.t(g, 3.4, 4.35, '前面的全算上', { c: 'sec', dy: -14, al: 'c', a: v.many }); }
    }
  };

  /* 伯努利不等式：曲线压着自己在 0 处的切线 */
  {
    const pw = (u, n) => u >= 0 ? Math.pow(u, n) : Math.round(n) % 2 ? -Math.pow(-u, n) : Math.pow(-u, n), sq = Math.sqrt;
    F['thm-bernoulli-ineq'] = {
      view: { x: [0, 10], y: [0, 5] },
      base: { n: 4, x: .42, wa: -1.35, wb: 1.35, ya: -2.2, yb: 5.2, pt: 0, gap: 1, par: 0, dot: 0, bad: 0, half: 0, wl: 1 },
      scenes: {
        find: { from: { n: 1.2 }, p: { n: 4, pt: 1 }, ms: 1700, drag: true, say: '拖动 $x$，拨 $n$：曲线从不掉到直线下面', knob: { p: 'n', min: 1, max: 9, step: 1, label: x => 'n = ' + Math.round(x) }, read: v => { const n = Math.round(v.n), l = 1 + n * v.x; return '$x=' + v.x.toFixed(2) + '$：左边 $' + pw(1 + v.x, n).toFixed(2) + '$，右边 $' + l.toFixed(2) + '$'; } },
        mul: { from: { par: 0, n: 2 }, p: { n: 3, par: 1, gap: 0 }, ms: 1700, say: '乘一次 $(1+x)$，多出的 $kx^2$ 不是负的，扔掉就行' },
        touch: { from: { dot: 0 }, p: { n: 3, dot: 1 }, ms: 900, say: '只在 $x=0$ 碰一下，别处都隔着一段' },
        left: { p: { n: 3, x: -4, wa: -4.9, wb: 1.6, ya: -37, yb: 12, pt: 1, gap: 0, bad: 1 }, ms: 1700, say: '$x=-4$：曲线掉到 $-27$，直线还在 $-11$' },
        half: { p: { n: .5, x: 3, wa: -1.35, wb: 4.3, ya: -.95, yb: 3.4, pt: 1, gap: 0, bad: 1, half: 1 }, ms: 1700, say: '指数 $\\frac12$：曲线往下弯，反倒在直线下面' }
      },
      at: { stmt: 'find', 'step-0': 'mul', 'step-1': 'touch' },
      conds: [
        { scene: 'left', breaks: 'step-0', why: '$x=-4$ 时 $1+x=-3$，两边一乘负数，不等号就掉头了。' },
        { scene: 'half', breaks: 'step-0', why: '归纳从 $n=1$ 起一次加 1，走到的全是正整数，够不着 $\\frac12$。' }
      ],
      grab: { p: 'x', at: v => { const X = (v.x - v.wa) / (v.wb - v.wa) * 10; return [X, max(0, min(5, (pw(1 + v.x, v.n) - v.ya) / (v.yb - v.ya) * 5))]; }, range: [-.98, 1.25], wide: true, set: (x, y, v) => { const u = v.wa + x / 10 * (v.wb - v.wa); return abs(u) < .03 ? 0 : u; } },
      draw(g, v, H) {
        const kx = 10 / (v.wb - v.wa), ky = 5 / (v.yb - v.ya), X = x => (x - v.wa) * kx, Y = y => (y - v.ya) * ky, U = p => v.wa + p / kx, n = abs(v.n - Math.round(v.n)) < .01 ? Math.round(v.n) : v.n, f = x => pw(1 + x, n), l = x => 1 + n * x, x0 = v.wa < -2 ? v.wa : -1;
        H.seg(g, 0, Y(0), 10, Y(0), { c: 'muted', w: 1.3 }); H.seg(g, X(0), 0, X(0), 5, { c: 'muted', w: 1.2 }); H.seg(g, X(-1), 0, X(-1), 5, { c: 'ink2', dash: true, a: .8 }); H.t(g, X(-1), Y(0), '−1', { dy: 16, dx: v.bad > .5 && !v.half ? 14 : -15, al: 'c', c: 'ink2' });
        if (v.gap > .01) H.area(g, p => min(5.2, Y(f(U(p)))), X(-1), 10, { h: p => min(5.2, Y(l(U(p)))), c: 'main', fill: .2, a: v.gap });
        H.fn(g, p => Y(l(U(p))), { c: 'main', w: 2.8, from: X(x0) }); if (v.par > .01) { H.fn(g, p => { const x = U(p); return Y(1 + 3 * x + 2 * x * x); }, { from: X(-1), c: 'third', w: 2.6, a: v.par }); const x = .58; H.seg(g, X(x), Y(l(x)), X(x), Y(1 + 3 * x + 2 * x * x), { c: 'third', w: 4, a: v.par }); H.t(g, X(x), Y(l(x) + .3), 'kx^2', { c: 'third', dx: 9, dy: 2, size: 18, a: v.par }); }
        H.fn(g, p => Y(f(U(p))), { from: X(x0), c: v.bad > .5 ? 'bad' : 'ink', w: 3.6 }); if (v.pt < .5 || v.dot > .01) H.dot(g, X(0), Y(1), { c: 'main', r: 6.5, a: v.dot });
        if (v.pt > .01) { const x = v.x, a = Y(f(x)), b = Y(l(x)); H.seg(g, X(x), a, X(x), b, { c: v.bad > .5 ? 'bad' : 'ink', w: 4, a: v.pt }); H.seg(g, X(x), Y(0), X(x), min(a, b), { c: 'ink2', dash: true, a: v.pt }); H.dot(g, X(x), b, { c: 'main', r: 5.5, a: v.pt }); H.dot(g, X(x), a, { r: v.bad > .5 ? 6 : 8, c: v.bad > .5 ? 'bad' : 'ink', a: v.pt }); if (v.bad < .5) H.t(g, X(x), Y(0), 'x', { dy: 16, dx: abs(x) < .1 ? 12 : 0, al: 'c', size: 19, a: v.pt }); }
        if (v.bad < .5 && v.par < .5) { H.t(g, X(-1), 5, '(1+x)^n', { dx: 14, dy: 26, size: 18 }); H.t(g, 10, Y(1), '1+nx', { c: 'main', al: 'r', dx: -14, dy: 6, size: 18 }); }
        if (v.par > .5) { H.t(g, X(-1), 5, '(1+x)^{k+1}', { dx: 14, dy: 26, size: 18 }); H.t(g, X(-1), 5, '(1+kx)(1+x)', { dx: 14, dy: 52, size: 17, c: 'third' }); H.t(g, 10, Y(1), '1+(k+1)x', { c: 'main', al: 'r', dx: -12, dy: 6 }); }
        if (v.bad > .5 && v.half < .5) { H.t(g, X(-4), Y(-27), '−27', { c: 'bad', dx: 12, dy: 8, size: 18 }); H.t(g, X(-4), Y(-11), '−11', { c: 'main', dx: -8, dy: -16, al: 'c', size: 18 }); H.t(g, X(-4), Y(0), '−4', { dy: -14, al: 'c', c: 'ink2' }); H.t(g, X(-2.4), Y(-24), 'n = 3', { dx: 30, size: 18 }); }
        if (v.half > .5) { H.t(g, X(3), Y(2), '2', { c: 'bad', dx: 12, dy: 14, size: 19 }); H.t(g, X(3), Y(2.5), '2.5', { c: 'main', dy: -17, dx: -4, al: 'r', size: 18 }); H.t(g, X(3), Y(0), '3', { dy: 16, al: 'c', c: 'ink2' }); H.t(g, X(.9), Y(.75), '√(1+x)', { c: 'bad', dx: 8, size: 18 }); H.t(g, X(.55), Y(2.2), '1+x/2', { c: 'main', al: 'c', size: 18 }); }
      }
    };
  }

  /* 二项式定理：杨辉三角的一行；归纳那一步是同一行错开一格再相加 */
  {
    const CC = (n, k) => { let p = 1; for (let i = 0; i < k; i++) p = p * (n - i) / (i + 1); return Math.round(p); }, sup = (s, e) => e ? s + (e > 1 ? '^' + e : '') : '', poly = n => { let s = ''; for (let k = 0; k <= n; k++) s += (k ? '+' : '') + (CC(n, k) > 1 ? CC(n, k) : '') + sup('a', n - k) + sup('b', k); return s; };
    F['thm-binomial'] = {
      view: { x: [-5, 5], y: [0, 7] }, base: { n: 4, tri: 1, dbl: 0, sh: 0, add: 0, all: 0 },
      scenes: {
        find: { from: { n: 1 }, p: { n: 4 }, ms: 1300, say: '拨 $n$：第 $n$ 行的数就是展开的系数', knob: { p: 'n', min: 1, max: 5, step: 1, label: x => 'n = ' + Math.round(x) } },
        base: { p: { n: 1 }, ms: 600, say: '$n=1$ 这一行是 1、1，就是 $a+b$' },
        two: { from: { dbl: 0 }, p: { tri: 0, dbl: 1 }, ms: 900, say: '同一行写两遍：一遍乘 $a$，一遍乘 $b$' },
        shift: { from: { sh: 0 }, p: { tri: 0, dbl: 1, sh: 1 }, ms: 1300, say: '乘 $b$ 的那遍多一个 $b$，整行往右错一格' },
        add: { from: { add: 0 }, p: { tri: 0, dbl: 1, sh: 1, add: 1 }, ms: 1200, say: '上下对齐的是同类项，加起来就是下一行' },
        all: { from: { n: 1 }, p: { n: 5, all: 1 }, ms: 1800, say: '一行推一行，每个 $n$ 都有了' }
      },
      at: { stmt: 'find', 'step-0': 'base', 'step-1': 'two', 'step-2': 'shift', 'step-3': 'add', 'step-4': 'all' },
      draw(g, v, H) {
        if (v.tri > .01) { const n = Math.round(v.n), o = v.tri; for (let i = 0; i <= 5; i++) { const y = 6.45 - i * 1.0, on = i === n || (v.all > .5 && i <= n && i); for (let k = 0; k <= i; k++) H.t(g, (k - i / 2) * 1.32, y, String(CC(i, k)), { al: 'c', c: on ? 'main' : 'ink2', size: i === n ? 21 : 18, a: o * (on ? 1 : .6) }); } H.t(g, 0, .55, '(a+b)^' + n + '=' + poly(n), { al: 'c', size: n > 4 ? 15.5 : 17, a: o }); }
        if (v.dbl > .01) {
          const o = v.dbl, w = 1.36, x0 = -3.0, r = 4, cell = (x, y, s, c, q) => { H.rect(g, x - .58, y - .5, x + .58, y + .5, { c, fill: .24, w: 1.6, a: o * q }); H.t(g, x, y, s, { al: 'c', c, size: 20, a: o * q }); };
          for (let k = 0; k <= r; k++) { cell(x0 + k * w, 5.9, String(CC(r, k)), 'ink', 1); cell(x0 + (k + v.sh) * w, 4.35, String(CC(r, k)), 'sec', 1); } H.t(g, x0 - .75, 5.9, '×a', { al: 'r', a: o, size: 19 }); H.t(g, x0 - .75, 4.35, '×b', { al: 'r', c: 'sec', a: o, size: 19 });
          if (v.add > .01) { for (let k = 0; k <= r + 1; k++) { H.arrow(g, x0 + k * w, 3.65, x0 + k * w, 2.95, { c: 'main', a: o * v.add, z: 7 }); cell(x0 + k * w, 2.3, String(CC(r + 1, k)), 'main', v.add); H.t(g, x0 + k * w, 1.15, sup('a', r + 1 - k) + sup('b', k), { al: 'c', size: 16, a: o * v.add }); } }
        }
      }
    };
  }

  /* 均值不等式：半圆 */
  F['thm-amgm'] = {
    view: { x: [-1.4, 1.4], y: [-.27, 1.25], eq: true }, base: { p: -.45, o: 1, foot: 1, bars: 0, nw: 0, neg: 0, hand: 0 },
    scenes: {
      find: { from: { p: -.85 }, p: { p: -.45, hand: 1 }, ms: 1600, drag: true, say: '拖动脚点：竖线再高也高不过半径', read: v => { const a = 1 + v.p, b = 1 - v.p; return '$a=' + (a * 5).toFixed(1) + '$，$b=' + (b * 5).toFixed(1) + '$，竖线 $' + (Math.sqrt(a * b) * 5).toFixed(2) + '$，半径 5'; } },
      zero: { p: { p: -1 }, ms: 1300, say: '有一个是 0，竖线塌成 0，自然不超过半径' },
      bars: { from: { bars: 0 }, p: { o: 0, bars: 1 }, ms: 900, say: '一个一个往里加，先看前 $k$ 个的平均 $A_k$' },
      nw: { from: { nw: 0 }, p: { o: 0, bars: 1, nw: 1 }, ms: 1500, say: '新来一个 $x_{k+1}$，平均线挪到 $A_{k+1}$' },
      eq: { p: { p: 0 }, ms: 1500, say: '一样长只有一种可能：脚点在正中，$a=b$' },
      neg: { p: { o: 0, neg: 1 }, ms: 900, say: '两个数都是 $x$：左半边平均跌到 0 下面去了' }
    },
    at: { stmt: 'find', 'step-0': 'zero', 'step-1': 'bars', 'step-2': 'nw', 'step-3': 'eq' },
    conds: [{ scene: 'neg', breaks: 'step-0', why: '两个数都是 $-1$，既没有 0，也不是全正，第一步分的两种情形都装不下它。' }],
    grab: { p: 'p', at: v => [v.p, 0], range: [-1, 1], wide: true, set: x => abs(x) < .035 ? 0 : x },
    draw(g, v, H) {
      const o = v.o, p = v.p, h = Math.sqrt(max(0, 1 - p * p));
      if (o > .01) {
        H.seg(g, -1, 0, 1, 0, { c: 'ink', w: 2.4, a: o }); H.ring(g, 0, 0, 1, { from: 0, to: PI, c: 'ink', w: 2.4, a: o }); H.seg(g, 0, 0, 0, 1, { c: 'sec', w: 3.4, a: o }); H.t(g, 0, .17, '(a+b)/2', { c: 'sec', dx: 9, size: 18, a: o * (p > .05 ? 0 : 1) }); H.t(g, 0, .17, '(a+b)/2', { c: 'sec', dx: -9, al: 'r', size: 18, a: o * (p > .05 ? 1 : 0) });
        H.seg(g, -1, 0, p, h, { c: 'muted', w: 1.4, a: o }); H.seg(g, 1, 0, p, h, { c: 'muted', w: 1.4, a: o }); H.seg(g, p, 0, p, h, { c: 'main', w: 5, a: o }); H.t(g, p, h, '√(ab)', { c: 'main', dx: p > .05 ? 6 : -6, dy: -15, al: p > .05 ? 'l' : 'r', size: 19, a: o }); H.dot(g, p, 0, { c: 'main', r: 5 + 4 * v.hand, a: o });
        if (p > -.93) H.t(g, (p - 1) / 2, 0, 'a', { dy: 17, al: 'c', size: 20, a: o }); if (p < .93) H.t(g, (p + 1) / 2, 0, 'b', { dy: 17, al: 'c', size: 20, a: o });
      }
      if (v.bars > .01) { const q = v.bars, X = [.42, .95, .6], n = 1.12, w = i => -1.1 + i * .5, A = (X[0] + X[1] + X[2]) / 3, B = (X[0] + X[1] + X[2] + n) / 4, y = A + (B - A) * v.nw; H.seg(g, -1.4, 0, 1.4, 0, { c: 'muted', w: 1.4, a: q }); X.concat(n).forEach((h, i) => { const al = i < 3 ? 1 : v.nw; H.rect(g, w(i), 0, w(i) + .3, h, { c: i < 3 ? 'ink' : 'sec', fill: .5, line: false, a: q * al }); H.t(g, w(i) + .15, 0, i < 2 ? 'x_' + (i + 1) : i < 3 ? 'x_k' : 'x_{k+1}', { dy: 17, al: 'c', c: i < 3 ? 'ink' : 'sec', size: 17, a: q * al }); }); H.seg(g, -1.2, A, .6, A, { c: 'main', w: 2.4, dash: v.nw > .5, a: q }); if (v.nw > .01) H.seg(g, -1.2, y, .8, y, { c: 'main', w: 3, a: q * v.nw }); H.t(g, -1.2, A, 'A_k', { dx: -6, dy: v.nw > .5 ? 9 : 0, al: 'r', c: 'main', size: 18, a: q }); H.t(g, .8, y, 'A_{k+1}', { dx: 8, c: 'main', size: 18, a: q * v.nw }); }
      if (v.neg > .01) { const q = v.neg, cy = .42; H.seg(g, g.x0, cy, g.x1, cy, { c: 'muted', w: 1.3, a: q }); H.seg(g, 0, g.y0, 0, g.y1, { c: 'muted', w: 1.2, a: q }); H.fn(g, x => cy + abs(x), { c: 'main', w: 3, a: q }); H.fn(g, x => cy + x, { from: g.x0, to: 0, c: 'bad', w: 3.4, a: q }); H.fn(g, x => cy + x, { from: 0, c: 'sec', w: 3.4, dash: true, a: q }); H.seg(g, -.5, cy - .5, -.5, cy + .5, { c: 'bad', dash: true, w: 2, a: q }); H.dot(g, -.5, cy - .5, { c: 'bad', r: 6, a: q }); H.dot(g, -.5, cy + .5, { c: 'main', r: 6, a: q }); H.t(g, -.5, cy, '−1', { dx: -14, dy: 15, al: 'c', a: q }); H.t(g, -.5, cy - .5, '平均是 −1', { c: 'bad', dx: -14, dy: 0, al: 'r', a: q }); H.t(g, -.5, cy + .5, '乘积开方是 1', { c: 'main', dx: -10, dy: 12, al: 'r', a: q }); }
    }
  };

  /* n 次方根存在（画 n = 2）：y = x² 还没到 a 的那一段，右端就是根 */
  {
    const f = x => x * x;
    F['thm-s00-root'] = {
      view: { x: [-.62, 2.75], y: [-1.25, 5.4] },
      base: { a: 2.6, o: 1, sg: 1, end: 1, e: 0, t: 0, ub: 0, mv: 0, d: 0, lab: 1, two: 0, neg: 0, bothx: 0, hand: 0 },
      scenes: {
        find: { from: { a: .5 }, p: { a: 2.6, hand: 1 }, ms: 1900, drag: true, say: '拖动高度 $a$：下面总有一个 $s$ 接得住', read: v => '$a=' + v.a.toFixed(2) + '$，$s=\\sqrt a=' + Math.sqrt(v.a).toFixed(4) + '$' },
        inS: { p: { a: 1.5, end: 0, t: 1 }, ms: 900, say: '$t$ 又小于 1 又小于 $a$，平方更小，一定在 $S$ 里' },
        ub: { p: { a: 1.5, end: 0, t: 1, ub: 1 }, ms: 900, say: '走到 $1+a$ 平方早超过了，$S$ 到不了那儿' },
        sup: { from: { sg: 0 }, p: { sg: 1, end: 1 }, ms: 1200, say: '还没到 $a$ 的都涂黄，右端就是 $s=\\sup S$' },
        low: { from: { d: 0 }, p: { mv: 1, e: -.45, d: .3, lab: 0 }, ms: 1700, say: '要是 $s^2\\lt a$，还能往右推一点，$s$ 就不是上界' },
        high: { from: { d: 0 }, p: { mv: 1, e: .45, d: -.3, lab: 0 }, ms: 1700, say: '要是 $s^2>a$，还能往左拉一点，$s$ 就不是最小的' },
        eq: { p: { e: 0 }, ms: 1200, say: '两边都不许，只剩 $s^2=a$' },
        uniq: { from: { two: 0 }, p: { two: 1 }, ms: 1000, say: '正数里越大平方越大，不会有第二个' },
        neg: { p: { a: -1, sg: 0, end: 0, neg: 1, lab: 0 }, ms: 1300, say: '线在 $-1$，抛物线够不着，一个交点都没有' },
        both: { p: { a: 4, sg: 0, end: 0, bothx: 1, lab: 0 }, ms: 1300, say: '左边也放开，$-2$ 和 2 都来认领' }
      },
      at: { stmt: 'find', 'step-0': 'inS', 'step-1': 'ub', 'step-2': 'sup', 'step-3': 'low', 'step-4': 'high', 'step-5': 'eq', 'step-6': 'uniq' },
      conds: [
        { scene: 'neg', breaks: 'step-0', why: '$a=-1$ 时没有正数满足 $x^2\\lt-1$，$S$ 是空集，第一步就找不到 $t$。' },
        { scene: 'both', breaks: 'step-6', why: '$-2\\lt2$，平方却一样大。负数相乘不保持大小，$u^n\\lt v^n$ 推不出来。' }
      ],
      grab: { p: 'a', at: v => [2.62, v.a], range: [.15, 5.0], set: (x, y) => y },
      draw(g, v, H) {
        const r = Math.sqrt(max(0, v.a)), both = v.bothx, k = 1 - both, X = x => x * (1 - .5 * both) + 1.06 * both, s = r + v.e; H.axis(g, { marks: [] }); H.seg(g, X(0), g.y0 + .9 * (v.neg > .5 ? .2 : 1), X(0), g.y1, { c: 'muted', w: 1.2 });
        H.seg(g, g.x0, v.a, g.x1, v.a, { c: v.neg > .5 ? 'bad' : 'sec', w: 2.4 }); H.t(g, g.x0, v.a, v.neg > .5 ? 'a = −1' : both > .5 ? 'a = 4' : 'a', { dx: 10, dy: -14, c: v.neg > .5 ? 'bad' : 'sec', size: 19 });
        H.par(g, t => { const l = -2.4 * both - .6 * v.neg, x = l + t * (2.6 - l); return [X(x), f(x)]; }, { w: 3.4, to: 1 }); 
        if (v.sg > .01) { H.seg(g, 0, 0, s * v.sg, 0, { c: 'main', w: 7, a: 1 }); H.t(g, s * .36, 0, 'S', { dy: -16, al: 'c', c: 'main', size: 20, a: v.t > .5 ? 0 : 1 }); H.dot(g, 0, 0, { hollow: true, c: 'main', r: 5 }); }
        if (v.end > .01 && v.sg > .9) { H.seg(g, s, 0, s, f(s), { c: 'main', dash: true, w: 2, a: v.end }); H.dot(g, s, f(s), { c: 'main', r: 6.5, a: v.end }); H.t(g, s, 0, 's', { dy: 18, dx: v.mv > .5 ? (v.d > 0 ? 4 : -4) : 0, al: v.mv > .5 ? (v.d > 0 ? 'r' : 'l') : 'c', c: 'main', size: 21, a: v.end }); if (v.lab > .5) H.t(g, s, f(s), 's^2 = a', { c: 'main', dx: -12, dy: -15, al: 'r', size: 19, a: v.end }); }
        if (v.mv > .01) { const q = s + v.d; H.arrow(g, s, .5, q, .5, { c: 'ink', w: 3, a: v.mv, z: 10 }); H.dot(g, q, f(q), { r: 6, a: v.mv }); H.seg(g, q, 0, q, f(q), { c: 'ink2', dash: true, a: v.mv }); H.t(g, q, 0, v.d > 0 ? 's+h' : 's−h', { dy: 18, dx: v.d > 0 ? -6 : 6, al: v.d > 0 ? 'l' : 'r', size: 18, a: v.mv }); H.t(g, s, f(s), 's^2', { c: 'main', dx: v.e < 0 ? 14 : 12, dy: v.e < 0 ? 12 : 6, size: 19, a: v.mv }); }
        if (v.t > .01) { const t = v.a / (1 + v.a); H.dot(g, t, 0, { r: 6.5, a: v.t }); H.t(g, t, 0, 't', { dy: 18, al: 'c', size: 20, a: v.t }); H.seg(g, t, 0, t, f(t), { c: 'ink2', dash: true, a: v.t }); H.dot(g, t, f(t), { r: 4.5, a: v.t }); H.t(g, t, f(t), 't^2', { dx: -6, dy: -16, al: 'r', a: v.t }); }
        if (v.ub > .01) { const u = 1 + v.a; H.seg(g, u, 0, u, g.y1, { c: 'ink', w: 3, a: v.ub }); H.t(g, u, 0, '1+a', { dy: 18, dx: 4, al: 'c', size: 17, a: v.ub }); }
        if (v.two > .01) { const u = s + .5; H.dot(g, u, f(u), { r: 6, a: v.two }); H.seg(g, u, 0, u, f(u), { c: 'ink2', dash: true, a: v.two }); H.t(g, u, 0, 'v', { dy: 18, al: 'c', size: 20, a: v.two }); H.seg(g, u, v.a, u, f(u), { c: 'ink', w: 4, a: v.two }); H.t(g, u, (v.a + f(u)) / 2, '高出去了', { dx: 10, a: v.two }); }
        if (both > .01) [[-2, '−2'], [2, '2']].forEach(q => { H.seg(g, X(q[0]), 0, X(q[0]), 4, { c: 'bad', dash: true, w: 2, a: both }); H.dot(g, X(q[0]), 4, { c: 'bad', r: 7, a: both }); H.t(g, X(q[0]), 0, q[1], { dy: 18, al: 'c', c: 'bad', size: 19, a: both }); });
        if (v.neg > .01) H.t(g, 1.5, -.5, '中间空着，没有交点', { al: 'c', c: 'bad', a: v.neg }); H.dot(g, 2.62, v.a, { c: 'sec', r: 9, a: v.hand });
      }
    };
  }

  /* 有理数集里的洞：拿有理数 r 去试 */
  {
    const f = x => x * x, xs = []; for (let q = 1; q <= 12; q++) for (let p = 1; p <= 2.2 * q; p++) { const x = p / q; if (xs.every(z => abs(z - x) > 1e-9)) xs.push(x); }
    F['prop-s00-q-hole'] = {
      view: { x: [-.12, 2.3], y: [-.95, 4.3] },
      base: { r: 1.2, pt: 0, sg: 1, two: 0, d: 0, mv: 0, hole: 0, lab: 1 },
      scenes: {
        find: { from: { r: .8 }, p: { r: 1.2, pt: 1, hole: 1 }, ms: 1500, drag: true, say: '拖 $r$ 去找最小的上界，看它停不停得下来', read: v => { const x = Math.round(v.r * 100) / 100; return '$' + x.toFixed(2) + '^2=' + (x * x).toFixed(4) + '$，' + (x * x < 2 ? '不够，还得往右推' : '过了，还能往左拉'); } },
        set: { p: { two: 1 }, ms: 900, say: '1 在 $S$ 里，2 是上界，够得上确界原理的条件' },
        sup: { p: { pt: 1, r: 1.25, two: .5 }, ms: 900, say: '假设有个有理数 $r$ 是最小的上界，它至少是 1' },
        low: { from: { d: 0 }, p: { pt: 1, r: 1.2, mv: 1, d: .17 }, ms: 1500, say: '$r^2\\lt2$：往右推一点还在 $S$ 里，$r$ 不是上界' },
        hole: { from: { hole: 0 }, p: { hole: 1, pt: 1, r: R2 }, ms: 1300, say: '$r^2=2$：曲线碰线的地方，有理数里是个洞' },
        high: { from: { d: 0 }, p: { pt: 1, r: 1.68, mv: 1, d: -.2 }, ms: 1500, say: '$r^2>2$：往左拉一点还是上界，$r$ 不是最小的' },
        none: { p: { hole: 1 }, ms: 900, say: '左边嫌小，右边嫌大，正中间没有有理数' }
      },
      at: { stmt: 'find', 'step-0': 'set', 'step-1': 'sup', 'step-2': 'low', 'step-3': 'hole', 'step-4': 'high', 'step-5': 'none' },
      grab: { p: 'r', at: v => [v.r, 0], range: [.3, 2.05], wide: true },
      draw(g, v, H) {
        const hit = abs(v.r - R2) < .002, less = v.r * v.r < 2; H.seg(g, g.x0, 0, g.x1, 0, { c: 'muted', w: 1.4, dash: [1.5, 5] }); xs.forEach(x => { H.dot(g, x, 0, { r: 3.4, c: x * x < 2 ? 'main' : 'muted' }); H.dot(g, x, f(x), { r: 3.2 }); });
        H.seg(g, g.x0, 2, g.x1, 2, { c: 'sec', w: 2.4 }); H.t(g, g.x0, 2, '2', { dx: 12, dy: -14, c: 'sec', size: 19 }); H.t(g, .72, 0, 'S', { dy: -18, al: 'c', c: 'main', size: 20, a: v.two > .4 ? 0 : 1 });
        if (v.two > .01) [[1, '1'], [2, '2']].forEach(q => { H.dot(g, q[0], 0, { r: 6.5, c: q[0] === 1 ? 'main' : 'ink', a: v.two }); H.seg(g, q[0], 0, q[0], f(q[0]), { c: 'ink2', dash: true, a: v.two }); H.t(g, q[0], 0, q[1], { dy: 18, al: 'c', size: 18, a: v.two }); });
        if (v.hole > .01) { H.seg(g, R2, .2, R2, 2, { c: 'ink2', dash: true, a: v.hole }); [0, 2].forEach(y => H.dot(g, R2, y, { hollow: true, r: 7, a: v.hole })); H.t(g, R2, 2, '√2 不在这儿', { dx: 14, dy: 16, a: v.hole }); }
        if (v.pt > .01 && !hit) { H.seg(g, v.r, 0, v.r, f(v.r), { c: less ? 'main' : 'ink', dash: true, w: 2, a: v.pt }); H.dot(g, v.r, f(v.r), { r: 6.5, c: less ? 'main' : 'ink', a: v.pt }); H.dot(g, v.r, 0, { r: 9, c: less ? 'main' : 'ink', a: v.pt }); H.t(g, v.r, 0, 'r', { dy: 20, dx: v.mv > .5 ? (v.d > 0 ? 4 : -4) : 0, al: v.mv > .5 ? (v.d > 0 ? 'r' : 'l') : 'c', size: 21, a: v.pt }); H.t(g, v.r, f(v.r), 'r^2', { dx: less ? -12 : 14, dy: less ? -12 : 8, al: less ? 'r' : 'l', size: 19, a: v.pt }); }
        if (v.mv > .01) { const q = v.r + v.d; H.dot(g, q, f(q), { r: 6, c: 'third', a: v.mv }); H.seg(g, q, 0, q, f(q), { c: 'third', dash: true, a: v.mv }); H.dot(g, q, 0, { r: 6, c: 'third', a: v.mv }); H.t(g, q, 0, v.d > 0 ? 'r+h' : 'r−h', { dy: 20, dx: v.d > 0 ? -5 : 5, al: v.d > 0 ? 'l' : 'r', c: 'third', size: 18, a: v.mv }); }
      }
    };
  }

  /* 确界的 ε 刻画 */
  {
    const B = 7.6, pts = n => B - 6 / Math.pow(n, .9);
    F['prop-s00-sup-eps'] = {
      view: { x: [0, 10.4], y: [0, 5] }, base: { e: 1.5, w: 1, band: 1, M: 0, m: 6.4, inf: 0, hit: 1, hand: 0 },
      scenes: {
        find: { from: { e: 4.4 }, p: { e: 1.5, hand: 1 }, ms: 1800, drag: true, say: '把带子压窄，看里面还逮不逮得到点', read: v => { let n = 1; while (pts(n) <= B - v.e) n++; return '带宽 $' + v.e.toFixed(2) + '$，第 ' + n + ' 个点就进来了'; } },
        need: { from: { M: 0 }, p: { e: 1.5, M: 0 }, ms: 800, say: '$\\beta-\\varepsilon$ 不是上界，所以右边一定有 $E$ 的点' },
        suf: { from: { m: 9 }, p: { band: 0, hit: 0, M: 1, m: 6.4 }, ms: 1500, say: '谁想当更小的上界 $M$，它和 $\\beta$ 中间还有 $E$ 的点' },
        inf: { from: { inf: 0 }, p: { inf: 1 }, ms: 1500, say: '左右翻过来，就是下确界那一条' }
      },
      at: { stmt: 'find', 'step-0': 'need', 'step-1': 'suf', 'step-2': 'inf' },
      grab: { p: 'e', at: v => [B - v.e, 2.7], range: [.22, 5], wide: true, set: x => B - x },
      draw(g, v, H) {
        const Y = 1.1, fl = v.inf > .5 ? -1 : 1, X = x => fl > 0 ? x : 10.4 - x, sq = abs(1 - 2 * v.inf), a = sq; let n = 1; while (pts(n) <= B - v.e) n++; line(g, H, Y);
        H.rect(g, X(B - v.e), Y, X(B), 3.6, { c: 'main', fill: .28, line: false, a: a * v.band }); H.seg(g, X(B - v.e), Y, X(B - v.e), 3.6, { c: 'main', w: 2.4, dash: true, a: a * v.band }); H.dot(g, X(B - v.e), 2.7, { c: 'main', r: 9, a: v.hand });
        for (let i = 46; i >= 1; i--) H.dot(g, X(pts(i)), Y, { r: i > 12 ? 3.4 : 5.4, a, c: v.band > .5 && i >= n ? 'main' : v.M > .5 && pts(i) > v.m ? 'main' : 'ink' }); if (v.hit > .5) { H.dot(g, X(pts(n)), Y, { c: 'main', r: 7.5, a }); H.t(g, X(pts(n)), Y, 'x', { dy: -20, al: 'c', c: 'main', size: 20, a: a * v.band }); }
        wall(g, H, X(B), { c: 'ink', a, dir: fl }); H.t(g, X(B), Y, fl > 0 ? 'β' : 'α', { dy: 19, al: 'c', size: 21, a }); H.t(g, X(B - v.e), Y, fl > 0 ? 'β−ε' : 'α+ε', { dy: 19, dx: v.e < .9 ? -fl * 22 : 0, al: 'c', c: 'main', size: 18, a: a * v.band }); H.t(g, X(2.6), Y, 'E', { dy: -20, al: 'c', size: 20, a });
        if (v.M > .01) { wall(g, H, v.m, { c: 'sec', a: v.M, y1: 3.4 }); H.t(g, v.m, Y, 'M', { dy: 19, al: 'c', c: 'sec', size: 20, a: v.M }); H.arrow(g, v.m, 3.9, B, 3.9, { c: 'main', a: v.M }); H.arrow(g, B, 3.9, v.m, 3.9, { c: 'main', a: v.M }); H.t(g, (v.m + B) / 2, 3.9, 'ε', { c: 'main', dy: -15, al: 'c', size: 20, a: v.M }); }
      }
    };
  }

  /* 有理数稠密：刻度比缝细，就跨不过去 */
  {
    const A = 1.3, B = 1.55, U = x => .5 + (x - .75) * 6.4;
    F['thm-q-dense'] = {
      view: { x: [0, 10.4], y: [0, 5] }, base: { n: 5, one: 1, m: 0, more: 0, step: 0 },
      scenes: {
        find: { from: { n: 1 }, p: { n: 5 }, ms: 1700, say: '拨刻度：每格比缝窄了，就一定有一根落进去', knob: { p: 'n', min: 1, max: 24, step: 1, label: x => '每格 1/' + Math.round(x) }, read: v => { const n = Math.round(v.n), m = Math.floor(n * A) + 1; return m / n < B ? '$\\frac{' + m + '}{' + n + '}$ 落在 $a$ 和 $b$ 中间' : '一格太宽，$a$ 右边第一根就跨过 $b$ 了'; } },
        fine: { from: { n: 2 }, p: { n: 5, step: 1 }, ms: 1300, say: '取 $n$ 让一格 $\\frac1n$ 比 $b-a$ 还短' },
        first: { p: { n: 5, m: 1 }, ms: 900, say: '$a$ 右边第一根刻度 $\\frac mn$，跨不过 $b$' },
        got: { p: { n: 5, m: 2 }, ms: 700, say: '它就是夹在中间的有理数 $r$' },
        more: { from: { more: 0 }, p: { n: 5, m: 2, more: 1 }, ms: 1400, say: '在 $a$ 和 $r_1$ 中间再来一次，停不下来' }
      },
      at: { stmt: 'find', 'step-0': 'fine', 'step-1': 'first', 'step-2': 'got', 'step-3': 'more' },
      draw(g, v, H) {
        const Y = 1.35, n = Math.max(1, Math.round(v.n)), m = Math.floor(n * A) + 1, ok = m / n < B, r = m / n; line(g, H, Y); H.rect(g, U(A), Y, U(B), 4.1, { c: 'sec', fill: .24, line: false }); [[A, 'a'], [B, 'b']].forEach(q => { H.seg(g, U(q[0]), Y, U(q[0]), 4.1, { c: 'sec', w: 2.4 }); H.t(g, U(q[0]), 4.1, q[1], { dy: -15, al: 'c', c: 'sec', size: 21 }); });
        for (let i = Math.ceil(.7 * n); i <= 2.25 * n; i++) { const hit = i === m && ok, z = i % n === 0; H.seg(g, U(i / n), Y - (z ? .28 : .1), U(i / n), Y + (z ? .55 : .4), { c: hit ? 'main' : 'ink2', w: hit ? 4 : 2 }); if (z) H.t(g, U(i / n), Y, String(i / n), { dy: 22, al: 'c', c: 'ink2' }); }
        if (ok) { H.dot(g, U(r), Y + .4, { c: 'main', r: 6.5 }); H.t(g, U(r), Y + .4, v.m > 1.5 ? (v.more > .5 ? 'r_1' : 'r') : v.m > .5 ? 'm/n' : m + '/' + n, { dy: -20, al: 'c', c: 'main', size: 20 }); }
        if (v.step > .01) { H.arrow(g, U(.8), 2.6, U(1), 2.6, { c: 'ink', a: v.step, z: 6 }); H.arrow(g, U(1), 2.6, U(.8), 2.6, { c: 'ink', a: v.step, z: 6 }); H.t(g, U(.9), 2.6, '1/n', { dy: -16, al: 'c', a: v.step, size: 18 }); }
        if (v.more > .01) { let q = r; for (let i = 2; i <= 4; i++) { q = A + (q - A) * .55; H.dot(g, U(q), Y, { c: 'main', r: 5, a: min(1, max(0, v.more * 3 - i + 2)) }); } H.t(g, U(A + (r - A) * .55), Y, 'r_2', { c: 'main', dy: 20, dx: 3, al: 'c', size: 17, a: v.more }); }
      }
    };
  }

  /* 上确界和最大值：差在那个端点算不算 */
  F['prop-s00-sup-max'] = {
    view: { x: [0, 10.4], y: [0, 5] }, base: { k: 1, both: 0, inf: 0, hit: 0 },
    scenes: {
      find: { from: { k: 0 }, p: { k: 1 }, ms: 900, say: '拨一下：端点收进来，上确界就成了最大值', knob: { p: 'k', min: 0, max: 1, step: 1, label: x => x > .5 ? '端点在 E 里' : '端点挖掉' }, read: v => v.k > .5 ? '$\\sup E$ 自己就在 $E$ 里，它就是 $\\max E$' : '$\\sup E$ 还在那儿，可它不在 $E$ 里，没有最大值' },
      one: { p: { k: 1, hit: 1 }, ms: 800, say: '墙想再往左，先撞上 $x_0$ 自己' }, two: { p: { k: 1 }, ms: 800, say: '$\\beta$ 又是上界又在 $E$ 里，这就是最大值' }, inf: { from: { inf: 0 }, p: { inf: 1 }, ms: 1200, say: '左边那头照搬，就是最小值和下确界' }
    },
    at: { stmt: 'find', 'step-0': 'one', 'step-1': 'two', 'step-2': 'inf' },
    draw(g, v, H) {
      const Y = 1.4, on = v.k > .5, fl = v.inf > .5, a = abs(1 - 2 * v.inf), L = 2.5, R = 7.4, E = fl ? L : R; line(g, H, Y); bar(g, H, L, R, Y, { a, w: 7 }); H.dot(g, fl ? R : L, Y, { r: 5.5, a }); H.t(g, 4.4, Y, 'E', { dy: -20, al: 'c', size: 21, a }); wall(g, H, E, { c: 'main', dir: fl ? -1 : 1, y0: Y, y1: 4.4, a }); H.dot(g, E, Y, { c: 'main', r: 8, hollow: !on, a });
      tx(g, H, E, Y, on ? (fl ? 'inf E = min E' : 'sup E = max E') : 'sup E', { dy: 23, al: 'c', c: 'main', size: 19, a }); if (!on) H.t(g, 5.0, 3.2, '没有最大的那个', { al: 'c', a }); if (v.hit > .5) { H.arrow(g, 6.9, 3.4, 5.9, 3.4, { w: 3, a: v.hit }); H.t(g, R, Y, 'x_0', { dx: -10, dy: -22, al: 'r', size: 19, a: v.hit }); }
    }
  };

  /* 下确界原理：把数轴翻个面 */
  F['cor-s00-inf-principle'] = {
    view: { x: [-6.4, 6.4], y: [0, 5] }, base: { t: 1, got: 1, b: 0, back: 0, m: 0 },
    scenes: {
      find: { from: { t: 0 }, p: { t: 1 }, ms: 1900, say: '拨一下：绕 0 翻过去，左边界就成了右边界', knob: { p: 't', min: 0, max: 1, step: .01, label: x => x < .02 ? 'E 原来的样子' : x > .98 ? '翻成 −E' : '翻到一半' } },
      flip: { from: { t: 0 }, p: { t: 1, m: 1 }, ms: 1900, say: '下界 $m$ 翻过去是上界 $-m$，确界原理能用了' },
      low: { from: { t: 1 }, p: { t: 1, b: 1 }, ms: 900, say: '$\\beta=\\sup(-E)$ 翻回来是 $\\alpha=-\\beta$，$E$ 没有点在它左边' },
      big: { p: { t: 1, b: 1, m: 1 }, ms: 900, say: '$-m$ 不会比 $\\beta$ 小，翻回来 $m$ 不会比 $\\alpha$ 大' }
    },
    at: { stmt: 'find', 'step-0': 'flip', 'step-1': 'low', 'step-2': 'big' },
    draw(g, v, H) {
      const Y = 2.3, c = C(PI * v.t), s = S(PI * v.t), P = x => [x * c, Y + abs(x) * .42 * s], pts = [2.6, 3.1, 3.6, 4.5, 5.5]; line(g, H, Y); H.t(g, 0, Y, '0', { dy: 18, al: 'c', c: 'ink2' }); H.seg(g, 0, Y - .12, 0, Y + .12, { c: 'ink2', w: 1.8 });
      pts.forEach(x => { H.dot(g, x, Y, { r: 5, a: .35 + .65 * (v.t < .02 ? 1 : 0) }); if (v.t > .02) { const p = P(x); H.dot(g, p[0], p[1], { r: 5.6, c: 'sec' }); } }); H.t(g, 4.6, Y, 'E', { dy: -20, al: 'c', size: 20 }); if (v.t > .98) H.t(g, -4.6, Y, '−E', { dy: -20, al: 'c', c: 'sec', size: 20 });
      H.par(g, t => { const u = PI * v.t * t; return [2.6 * C(u), Y + 2.6 * .42 * S(u)]; }, { c: 'ink2', dash: true, w: 1.6 }); wall(g, H, 2.6, { c: 'main', dir: -1, y0: Y - .02, y1: Y + 1.5 }); if (v.t > .98) wall(g, H, -2.6, { c: 'main', y0: Y - .02, y1: Y + 1.5 });
      tx(g, H, 2.6, Y, v.b > .5 ? 'α = −β' : 'inf E', { dy: 19, dx: v.b > .5 ? -7 : 0, al: v.b > .5 ? 'l' : 'c', c: 'main', size: 19 }); if (v.t > .98) tx(g, H, -2.6, Y, v.b > .5 ? 'β' : 'sup (−E)', { dy: 19, al: 'c', c: 'main', size: 19 });
      if (v.m > .01) { const m = 1.2, a = v.m; H.seg(g, m, Y - .05, m, Y + .9, { c: 'third', w: 3, a }); H.t(g, m, Y, 'm', { dy: v.b > .5 ? 19 : 19, dx: -4, al: 'c', c: 'third', size: 19, a }); if (v.t > .98) { H.seg(g, -m, Y - .05, -m, Y + .9, { c: 'third', w: 3, a }); H.t(g, -m, Y, '−m', { dy: 19, dx: 6, al: 'c', c: 'third', size: 19, a: v.b > .5 ? a : 0 }); if (v.b < .5) H.t(g, -m, Y + .9, '−m', { dy: -14, al: 'c', c: 'third', size: 19, a }); } }
    }
  };
})();

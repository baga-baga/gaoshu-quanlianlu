/* 主图：5.3 反常积分。写法见 v3/FIGS.md */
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
  const TV = { x: [-.42, 4.42], y: [0, 250] }, n2 = x => (abs(x) < .005 ? 0 : x).toFixed(2), base = (g, H, y, marks) => { H.seg(g, g.x0, y, g.x1, y, { c: 'muted', w: 1.3 }); (marks || []).forEach(p => { H.seg(g, p[0], y - 4, p[0], y + 4, { c: 'muted', w: 1.3 }); H.t(g, p[0], y, p[1], { dy: 17, al: 'c', c: p[2] || 'ink2' }); }); };

  /* 无穷限：1/x²，左边那个 1×1 的盒子按面积装 */
  const q2 = x => 1 / (x * x);
  F['def-improper-inf'] = {
    view: { x: [-.35, 9.2], y: [-.21, 1.24] }, base: { b: 5 },
    scenes: { run: { from: { b: 1.05 }, p: { b: 6 }, ms: 2600, drag: true, say: '往右拖 b，盒子越装越满，就是不溢出', read: v => `$b=${n2(v.b)}$，装了 $${(1 - 1 / v.b).toFixed(3)}$，封顶是 $1$` } },
    at: { stmt: 'run' }, grab: { p: 'b', at: v => [v.b, q2(v.b)], range: [1, 9], wide: true },
    draw(g, v, H) {
      const b = v.b; H.axis(g, { marks: [[1, '1'], [b, 'b', 'ink']] }); H.rect(g, 0, 0, 1, 1 - 1 / b, { fill: .5, line: false }); H.rect(g, 0, 0, 1, 1, { c: 'ink', fill: 0, w: 2.2 }); H.area(g, q2, 1, b, { fill: .5 }); H.area(g, q2, b, 9.2, { c: 'ink', fill: .1 });
      H.fn(g, q2, { from: 1, to: 9.2, w: 3.2 }); H.seg(g, b, 0, b, max(q2(b), .3), { c: 'ink', w: 2.4 }); H.dot(g, b, q2(b), { r: 7.5 }); H.t(g, 1.9, q2(1.9), 'y = 1/x^2', { dx: 8, dy: -14 }); H.t(g, .5, 1, '装满 = 1', { al: 'c', dy: -15, size: 16 }); H.arrow(g, min(b + .3, 8.4), .16, min(b + 1.2, 9.1), .16, { c: 'ink2', w: 2 });
    }
  };

  /* 瑕积分：1/√x */
  const r2 = x => 1 / sqrt(max(x, 1e-9)), BX = [1.32, 1.86], BH = 2 / (BX[1] - BX[0]);
  F['def-improper-unbounded'] = {
    view: { x: [-.12, 2.02], y: [-.72, 4.45] }, base: { t: .1 },
    scenes: { run: { from: { t: .9 }, p: { t: .06 }, ms: 2600, drag: true, say: '把 t 往 0 拖，那根无穷高的柱子也装得下', read: v => `$t=${v.t.toFixed(3)}$，装了 $${(2 - 2 * sqrt(v.t)).toFixed(3)}$，封顶是 $2$` } },
    at: { stmt: 'run' }, grab: { p: 't', at: v => [v.t, min(r2(v.t), 4)], range: [.002, .98], wide: true },
    draw(g, v, H) {
      const t = v.t, c = 1 / 25; H.seg(g, g.x0, 0, 1.15, 0, { w: 1.3 }); H.seg(g, 0, 0, 0, g.y1, { w: 1.3, dash: true }); H.area(g, x => min(r2(x), 5), t, 1, { fill: .5 }); H.area(g, x => min(r2(x), 5), .0005, t, { c: 'ink', fill: .1 });
      H.fn(g, r2, { from: .045, to: 1, w: 3.2 }); H.seg(g, t, 0, t, min(r2(t), 4.45), { c: 'ink', w: 2.4 }); H.dot(g, t, min(r2(t), 4), { r: 7.5 }); H.seg(g, 1, 0, 1, 1, { c: 'ink2', w: 1.6 });
      H.t(g, 0, 0, '0', { al: 'c', dy: 17, c: 'ink2', dx: t < .12 ? -8 : 0 }); H.t(g, t, 0, 't', { al: 'c', dy: 17, dx: t < .12 ? 5 : 0 }); H.t(g, 1, 0, '1', { al: 'c', dy: 17, c: 'ink2' }); H.t(g, .42, r2(.42), 'y = 1/√x', { dx: 6, dy: -18 });
      H.rect(g, BX[0], 0, BX[1], (2 - 2 * sqrt(t)) / (BX[1] - BX[0]), { fill: .5, line: false }); H.rect(g, BX[0], 0, BX[1], BH, { c: 'ink', fill: 0, w: 2.2 }); H.t(g, (BX[0] + BX[1]) / 2, 0, '装满 = 2', { al: 'c', dy: 17, size: 16 });
    }
  };

  /* p 积分 */
  const xp = (x, p) => pow(x, -p), Fp = (b, p) => (abs(p - 1) < .004 ? log(b) : (pow(b, 1 - p) - 1) / (1 - p)), okR = p => p > 1.004, okL = p => p < .996;
  F['form-p-integral'] = {
    view: { x: [-.35, 6.2], y: [-.62, 3.6] }, base: { p: 1.5, m: 1, R: 1, L: 1, gr: 0, gl: 0, sh: 0 },
    scenes: {
      run: { from: { p: .4 }, p: { p: 2 }, ms: 2400, knob: { p: 'p', min: .2, max: 3, step: .1, label: x => 'p = ' + x.toFixed(1) }, say: '过了 1 就反过来：这头收得住，那头就炸', read: v => { const p = v.p; return okR(p) ? `右边收敛，面积 $${n2(1 / (p - 1))}$；左边发散` : okL(p) ? `左边收敛，面积 $${n2(1 / (1 - p))}$；右边发散` : '$p=1$：两头都发散，正好卡在线上'; } },
      s0: { p: { m: 0, gr: 1 }, say: '往右积：只有 p 大过 1 的那条有天花板' },
      s1: { p: { m: 0, gl: 1 }, say: '往 0 积：这回是 p 小于 1 的停得住' },
      s2: { from: { p: .5, sh: 0 }, p: { p: .5, sh: 1.1, R: 0 }, ms: 1500, say: '整条挪到 a，坏点跟着挪，结论一样' },
      s3: { from: { p: .5 }, p: { p: 1.6 }, ms: 2000, say: '两头要同时收住？没有这样的 p' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    draw(g, v, H) {
      const A = lay(H, v.m), B = lay(H, v.gr), D = lay(H, v.gl), p = v.p, s = v.sh, f = x => xp(x - s, p);
      if (A.on) {
        const cr = okR(p) ? 'main' : 'sec', cL = okL(p) ? 'main' : 'sec', e = pow(4.4, -1 / p) * .7; A.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); A.seg(g, s, 0, s, g.y1, { w: 1.3, dash: s > .02 });
        A.area(g, x => min(f(x), 5), s + e * .02, s + 1, { c: cL, fill: .5, a: v.L }); A.area(g, f, s + 1, g.x1, { c: cr, fill: .5, a: v.R }); A.fn(g, x => { const y = f(x); return y > 5 ? NaN : y; }, { from: s + .002, to: g.x1, w: 3.2 }); A.seg(g, s + 1, 0, s + 1, 1, { c: 'ink', w: 2.4 }); if (s < .02) A.dot(g, 1, 1, { r: 5 });
        A.t(g, s, 0, s > .02 ? 'a' : '0', { al: 'c', dy: 17, c: 'ink2' }); A.t(g, s + 1, 0, s > .02 ? 'b' : '1', { al: 'c', dy: 17, c: 'ink2' }); if (s < .02) { A.t(g, 3.6, max(f(3.6), .1), okR(p) ? '右边收敛' : '右边发散', { c: cr, al: 'c', dy: -26, a: v.R }); A.t(g, .62, 3.2, okL(p) ? '左边收敛' : '左边发散', { c: cL, dx: 12, a: v.L }); A.t(g, 5.9, 3.2, 'y = 1/x^p', { al: 'r' }); } else { A.t(g, s + .5, 3.1, 'y = 1/(x−a)^p', { dx: 10 }); A.t(g, s + 1, 1, 'p < 1 收敛', { c: cL, dx: 14, dy: -22 }); }
      }
      if (B.on) { const X = b => -.05 + log(b) / log(400) * 5.2, y = z => z * .62; B.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); B.seg(g, X(1), y(1), g.x1, y(1), { c: 'main', dash: true, w: 1.8 });[[.5, 'third', 'p = 0.5'], [1, 'sec', 'p = 1'], [2, 'main', 'p = 2']].forEach(q => B.fn(g, x => { const z = y(Fp(exp((x + .05) / 5.2 * log(400)), q[0])); return z > 3.7 ? NaN : z; }, { from: X(1), to: X(400), c: q[1], w: 3.2 })); B.t(g, X(17), 3.2, 'p = 0.5', { c: 'third', al: 'r', dx: -14 }); B.t(g, X(120), y(log(120)), 'p = 1', { c: 'sec', dx: 8, dy: 16 }); B.t(g, X(120), y(1), 'p = 2，封顶 1', { c: 'main', al: 'c', dy: -15 }); [[1, '1'], [10, '10'], [100, '100']].forEach(q => B.t(g, X(q[0]), 0, q[1], { al: 'c', dy: 17, c: 'ink2' })); B.t(g, X(400), 0, 'b', { al: 'c', dy: 17 }); }
      if (D.on) { const y = z => z * .8, X = t => .1 + t * 5.2; D.seg(g, g.x0, 0, g.x1, 0, { w: 1.3 }); D.seg(g, X(0), 0, X(0), g.y1, { w: 1.3 }); D.seg(g, X(0), y(2), X(1), y(2), { c: 'main', dash: true, w: 1.8 });[[2, 'third'], [1, 'sec'], [.5, 'main']].forEach(q => D.fn(g, x => { const t = (x - .1) / 5.2, z = t > 0 ? y(-Fp(t, q[0])) : NaN; return z > 3.7 ? NaN : z; }, { from: X(.0001), to: X(1), c: q[1], w: 3.2 })); D.dot(g, X(0), y(2), { c: 'main', r: 6 }); D.t(g, X(.5), y(2), 'p = 0.5，停在 2', { c: 'main', dy: -14 }); D.t(g, X(.2), 3.3, 'p = 2', { c: 'third', dx: 8 }); D.t(g, X(.12), y(1.0), 'p = 1', { c: 'sec', dx: -14, dy: 6, al: 'l', a: 1 }); D.t(g, X(0), 0, '0', { al: 'c', dy: 17, c: 'ink2' }); D.t(g, X(1), 0, '1', { al: 'c', dy: 17, c: 'ink2' }); D.arrow(g, X(.66), 2.9, X(.46), 2.9, { c: 'ink2', w: 2 }); D.t(g, X(.68), 2.9, 't 往 0 走', { c: 'ink2', size: 16 }); }
    }
  };

  /* 非负引理 */
  const f4 = x => (1 + .75 * S(3.1 * x)) * exp(-.75 * x) * 1.5, F4 = b => quad(f4, 0, b, 120), J4 = quad(f4, 0, 14, 2000), h4 = x => .55 + .25 * S(3 * x), H4 = b => .55 * b + .25 / 3 * (1 - C(3 * b));
  const poly = (f, a, b, n) => { const P = []; for (let i = 0; i <= n; i++) { const x = mix(a, b, i / n); P.push([x, f(x)]); } return t => P[round(t * n)]; };
  F['lem-s53-nonneg'] = {
    view: TV, tall: 250, base: { b: 2, m: 1, cap: 1, lim: 0, inf: 0, mir: 0, os: 0, st: 0 },
    scenes: {
      run: { from: { b: .1 }, p: { b: 2.4 }, ms: 2400, drag: true, say: '面积只涨不退，头上又有盖子，只好停下', read: v => `$F(b)=${n2(F4(v.b))}$，盖子在 $${n2(J4)}$` },
      s0: { p: { b: 1.8, st: 1, cap: 0 }, say: '每往右一步，加进来的都不是负的' },
      s1: { from: { b: 1 }, p: { b: 3.7 }, ms: 1700, say: '单增加上有上界，极限就是最小的那个盖子' },
      s2: { p: { b: 2, lim: 1 }, say: '反过来，极限本身就压在每个 F(b) 上面' },
      s3: { p: { m: 0, inf: 1 }, say: '压不住的话，就一路涨到 $+\\infty$' },
      s4: { p: { m: 0, mir: 1 }, say: '往坏点 a 里钻，也是只涨不退，道理一样' },
      cos: { p: { m: 0, os: 1 }, say: '不超过 1，可一直上上下下，停不下来' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    conds: [{ scene: 'cos', breaks: 'step-0', why: '$\\cos x$ 有正有负，$F(b)=\\sin b$ 涨了又退，不是单调增加的。' }],
    grab: { p: 'b', at: v => [v.b, 150 + 36 * f4(v.b)], range: [.05, 4.35], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), I = lay(H, v.inf), R = lay(H, v.mir), O = lay(H, v.os), T = 150, k = 36, B = 28, q = 36, b = v.b;
      if (A.on) {
        const G = poly(x => B + q * F4(x), 0, 4.42, 90); A.area(g, x => T + k * f4(x), 0, b, { h: () => T, c: v.st > .5 ? 'sec' : 'main', fill: .45 }); A.area(g, x => T + k * f4(x), b, b + .45, { h: () => T, fill: .85, a: v.st }); base(g, A, T, [[0, 'a'], [b, v.st > .5 ? 'b_1' : 'b', 'ink']]); base(g, A, B, [[0, 'a']]); if (v.st > .01) A.t(g, b + .45, T, 'b_2', { al: 'c', dy: 17, dx: 4, a: v.st });
        A.fn(g, x => T + k * f4(x), { from: 0, to: 4.42, w: 3.2 }); A.par(g, G, { n: 90, w: 3.2 }); A.t(g, .7, T + k * f4(.55), 'f ≥ 0', { dx: 6, dy: -12 });
        A.seg(g, 0, B + q * J4, g.x1, B + q * J4, { c: v.lim > .5 ? 'main' : 'third', dash: true, w: 2, a: v.cap }); A.t(g, .1, B + q * J4, v.lim > .5 ? 'I' : '上界', { c: v.lim > .5 ? 'main' : 'third', dy: -13, a: v.cap, size: 16 });
        A.seg(g, b, B, b, B + q * F4(b), { c: v.st > .5 ? 'sec' : 'main', w: 5 }); if (v.st > .01) { const c = b + .45; A.seg(g, c, B + q * F4(b), c, B + q * F4(c), { c: 'main', w: 6, a: v.st }); A.seg(g, b, B + q * F4(b), c, B + q * F4(b), { c: 'ink2', dash: true, a: v.st }); } A.dot(g, b, B + q * F4(b), { r: 6 }); A.dot(g, b, T + k * f4(b), { r: H.pin ? 5 : 7.5 }); A.t(g, b, B + q * F4(b), 'F(b)', { dx: 10, dy: 15, a: v.st > .5 ? 0 : 1 }); if (v.lim > .01) A.arrow(g, b, B + q * F4(b) + 6, b, B + q * J4 - 1, { c: 'main', w: 2.2, a: v.lim });
      }
      if (I.on) { base(g, I, T, [[0, 'a']]); base(g, I, B, [[0, 'a']]); I.area(g, x => T + 60 * h4(x), 0, 4.42, { h: () => T, c: 'sec', fill: .45 }); I.fn(g, x => T + 60 * h4(x), { from: 0, w: 3.2 }); I.fn(g, x => B + 36 * H4(x), { from: 0, c: 'main', w: 3.4 }); [30, 58, 86].forEach((y, i) => I.seg(g, 0, B + y, g.x1, B + y, { c: 'third', dash: true, w: 1.6 })); I.t(g, .1, B + 86, '盖子设多高都被捅穿', { c: 'third', dy: -12, size: 16 }); }
      if (R.on) { const f = x => 1 / pow(x, .5), G = t => 2 * (2 - sqrt(t)), t = .5; base(g, R, T, [[0, 'a'], [t, 't', 'ink'], [4, 'b']]); base(g, R, B, [[0, 'a'], [t, 't', 'ink'], [4, 'b']]); R.area(g, x => T + 30 * min(f(x), 3.2), t, 4, { h: () => T, c: 'main', fill: .45 }); R.fn(g, x => T + 30 * f(x), { from: .092, to: 4, w: 3.2 }); R.fn(g, x => B + 21 * G(x), { from: .0001, to: 4, w: 3.2 }); R.seg(g, 0, B + 84, 4, B + 84, { c: 'third', dash: true, w: 2 }); R.seg(g, t, B, t, B + 21 * G(t), { c: 'main', w: 5 }); R.dot(g, t, B + 21 * G(t), { r: 6 }); R.t(g, 1.5, B + 21 * G(1.5), 'G(t)', { dy: -16, dx: 4 }); R.t(g, 3.9, B + 84, '上界', { c: 'third', al: 'r', dy: -12, size: 16 }); R.arrow(g, 1.25, B + 12, .68, B + 12, { c: 'ink2', w: 2 }); }
      if (O.on) { const X = 3.4; base(g, O, 172, [[0, '0']]); base(g, O, 70, [[0, '0']]); O.fn(g, x => 172 + 40 * C(X * x), { from: 0, w: 3.2 }); for (let i = 0; i < 6; i++) { const a = i ? (i - .5) * PI / X : 0, b2 = (i + .5) * PI / X; if (a < 4.42) O.area(g, x => 172 + 40 * C(X * x), a, min(b2, 4.42), { h: () => 172, c: i % 2 ? 'bad' : 'sec', fill: .45 }); } O.fn(g, x => 70 + 40 * S(X * x), { from: 0, w: 3.4, c: 'bad' }); O.seg(g, 0, 110, g.x1, 110, { c: 'third', dash: true, w: 2 }); O.t(g, 1.35, 110, '上界 1', { c: 'third', al: 'c', dy: -13, size: 16 }); O.t(g, 1.4, 30, 'F(b) = sin b', { c: 'bad', al: 'c', dy: 8, up: true }); O.t(g, .9, 220, 'cos x', { up: true, al: 'c' }); }
    }
  };

  /* 比较判别法 */
  const gg = x => 2 / (x * x), ff = x => 5 / pow(x, 3.2), XX = root(x => ff(x) - gg(x), 1.5, 5), Gt = b => 2 / XX - 2 / b, Ft = b => 5 / 2.2 * (pow(XX, -2.2) - pow(b, -2.2)), JJ = 2 / XX;
  const g3 = x => 1.7 / pow(x, 1.4), wob = x => g3(x) * (1 + .9 * S(2.1 * x) / x);
  F['thm-improper-compare'] = {
    view: { x: [.35, 9.2], y: [-.3, 1.95] }, base: { b: 6, m: 1, gau: 1, sq: 0, zero: 0, inf: 0, mir: 0, neg: 0, alt: 0 },
    scenes: {
      run: { from: { b: XX + .1 }, p: { b: 7 }, ms: 2300, drag: true, say: '过了 X，小的被大的压住；大的装得下它就跑不掉', read: v => `从 $X$ 到 $b$：$f$ 攒了 $${n2(Ft(v.b))}$，$g$ 攒了 $${n2(Gt(v.b))}$，总共才 $${n2(JJ)}$` },
      s0: { from: { b: 3.5 }, p: { b: 8.6 }, ms: 1700, say: '黄的只增不减，又超不过 $J$，非负引理收工' },
      s1: { p: { m: 0, sq: 1 }, say: 'f 被两条绿线夹住：都是 $g$ 的常数倍' },
      s2: { p: { m: 0, zero: 1 }, say: '比值趋于 0，f 最后沉到 g 下面' },
      s3: { p: { m: 0, inf: 1 }, say: '比值冲上去，f 骑到 g 头上，g 发散它更发散' },
      s4: { p: { m: 0, mir: 1 }, say: '往坏点 a 靠也一样，只看 a 旁边这一小段' },
      down: { p: { m: 0, neg: 1 }, say: 'f 是比 g 小，可它从下面漏了个没完' },
      alter: { p: { m: 0, alt: 1 }, say: 'g 靠一正一负抵消，f 全是正的没得抵' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4' },
    conds: [{ scene: 'down', breaks: 'step-0', why: '$\\int_1^b f=-\\ln b$ 确实不超过 $J$，可它一路往下掉，不是单增的，非负引理用不上。' }, { scene: 'alter', breaks: 'step-2', why: '$\\frac fg<1$ 推不出 $f<g$：$g$ 在 $[1,2)$、$[3,4)$、… 上都是负的，乘过去不等号反向，走多远都压不住 $f$。' }],
    grab: { p: 'b', at: v => [v.b, gg(v.b)], range: [XX + .05, 9.1], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), Q = lay(H, v.sq), Z = lay(H, v.zero), I = lay(H, v.inf), R = lay(H, v.mir), N = lay(H, v.neg), L = lay(H, v.alt), b = v.b, ax = (K, y, m) => { K.seg(g, g.x0, y, g.x1, y, { w: 1.3 }); (m || []).forEach(p => K.t(g, p[0], y, p[1], { al: 'c', dy: p[3] || 17, c: p[2] || 'ink2' })); };
      if (A.on) {
        ax(A, 0, [[1, 'a'], [XX, 'X', 'ink'], [b, 'b', 'ink']]); A.area(g, gg, XX, b, { h: ff, c: 'sec', fill: .5 }); A.area(g, ff, XX, b, { fill: .75 }); A.seg(g, XX, 0, XX, 1.75, { c: 'ink', dash: true, w: 1.8 }); A.fn(g, gg, { from: 1, w: 3, c: 'sec' }); A.fn(g, ff, { from: 1, w: 3.2 }); A.seg(g, b, 0, b, gg(b), { c: 'ink', w: 2.2 }); A.dot(g, b, gg(b), { r: H.pin ? 5 : 7.5 }); A.t(g, 1.45, ff(1.45), 'f', { dx: 12, dy: -6, size: 19 }); A.t(g, 3.3, gg(3.3), 'g', { c: 'sec', dy: -18, dx: 6, size: 19 });
        const x0 = 7.3, w = .55, s = 1.05 / JJ, y0 = .72; [[Ft(b), 'main', 0, 'f'], [Gt(b), 'sec', .85, 'g']].forEach(p => { A.rect(g, x0 + p[2], y0, x0 + p[2] + w, y0 + p[0] * s, { c: p[1], fill: .7, line: false }); A.t(g, x0 + p[2] + w / 2, y0, p[3], { c: p[1], al: 'c', dy: 14, size: 16 }); }); A.seg(g, x0 - .25, y0 + 1.05, x0 + 1.65, y0 + 1.05, { c: 'ink', w: 2, dash: true }); A.t(g, x0 - .3, y0 + 1.05, 'J', { al: 'r', dx: -2 }); A.seg(g, x0 - .15, y0, x0 + 1.55, y0, { w: 1.3 });
      }
      if (Q.on) { ax(Q, 0, []); Q.area(g, x => 1.5 * g3(x), 1.2, 9.2, { h: x => .5 * g3(x), c: 'third', fill: .24 }); [.5, 1.5].forEach(k => Q.fn(g, x => k * g3(x), { from: 1.2, c: 'third', w: 2.6 })); Q.fn(g, wob, { from: 1.2, w: 3.2 }); Q.t(g, 2.6, 1.5 * g3(2.6), '(3l/2)·g', { c: 'third', dx: 10, dy: -12 }); Q.t(g, 1.55, .5 * g3(1.55), '(l/2)·g', { c: 'third', al: 'r', dx: 8, dy: 24, size: 16 }); Q.t(g, 5.2, .72, '面积也被夹住', { c: 'ink', al: 'l' }); }
      if (Z.on) { const g1 = x => 1.9 / pow(x, 1.2), f1 = x => 5 / pow(x, 2.2); ax(Z, 0, []); Z.area(g, g1, 1, 9.2, { h: x => min(f1(x), g1(x)), c: 'sec', fill: .35 }); const c = root(x => f1(x) - g1(x), 1.2, 6); Z.area(g, f1, c, 9.2, { fill: .75 }); Z.fn(g, g1, { from: 1, c: 'sec', w: 3 }); Z.fn(g, f1, { from: 1.2, w: 3.2 }); Z.seg(g, c, 0, c, 1.2, { c: 'ink', dash: true }); Z.t(g, c, 0, 'X', { al: 'c', dy: 17 }); Z.t(g, 1.5, 1.5, 'f', { dx: 14, size: 19 }); Z.t(g, 6, g1(6), 'g', { c: 'sec', dy: -18, size: 19 }); }
      if (I.on) { const g1 = x => .75 / x, f1 = x => .24 + .95 / x + .12 * S(x) / x; ax(I, 0, []); I.area(g, f1, 1, 9.2, { h: g1, fill: .6 }); I.area(g, g1, 1, 9.2, { c: 'sec', fill: .5 }); I.fn(g, g1, { from: 1, c: 'sec', w: 3 }); I.fn(g, f1, { from: 1, w: 3.2 }); I.t(g, 5, f1(5), 'f', { dy: -19, size: 19 }); I.t(g, 5, .06, 'g', { c: 'sec', al: 'c', size: 19 }); I.arrow(g, 8, .75, 9.1, .75, { c: 'main', w: 2.6 }); I.t(g, 7.9, .75, '越攒越多', { c: 'main', al: 'r', size: 16 }); }
      if (R.on) { const X = x => (x - 1) / 7.5, g1 = x => .42 / pow(X(x), .5), f1 = x => .42 / pow(X(x), .5) * (.62 + .1 * S(3 * x)) + max(0, X(x) - .42) * 1.7, c = 1 + 7.5 * .42; ax(R, 0, [[1, 'a'], [c, 'a+δ', 'ink'], [8.5, 'b']]); R.seg(g, 1, 0, 1, 1.95, { dash: true, w: 1.4 }); R.area(g, x => min(g1(x), 2.1), 1.02, c, { h: x => min(f1(x), 2.1), c: 'sec', fill: .5 }); R.area(g, x => min(f1(x), 2.1), 1.02, c, { fill: .75 }); R.fn(g, x => (g1(x) > 2.1 ? NaN : g1(x)), { from: 1.05, to: 8.5, c: 'sec', w: 3 }); R.fn(g, x => (f1(x) > 2.1 ? NaN : f1(x)), { from: 1.05, to: 8.5, w: 3.2 }); R.seg(g, c, 0, c, 1.5, { c: 'ink', dash: true }); R.t(g, 2.2, g1(2.2), 'g', { c: 'sec', dx: 8, dy: -10, size: 19 }); R.t(g, 7, f1(7), 'f', { dy: -18, size: 19 }); }
      if (N.on) { const y0 = 1.05, k = .8; ax(N, y0, [[1, '1', 'ink2', -14]]); N.area(g, x => y0 + k / (x * x), 1, 9.2, { h: () => y0, c: 'sec', fill: .55 }); N.area(g, x => y0 - k / x, 1, 9.2, { h: () => y0, c: 'bad', fill: .5 }); N.fn(g, x => y0 + k / (x * x), { from: 1, c: 'sec', w: 3 }); N.fn(g, x => y0 - k / x, { from: 1, w: 3.2 }); N.t(g, 1.8, y0 + k / 3.24, 'g = 1/x^2，面积 1', { c: 'sec', dx: 8, dy: -14 }); N.t(g, 2.3, y0 - k / 2.3, 'f = −1/x，积分 −∞', { c: 'bad', dx: 6, dy: 24 }); }
      if (L.on) { const y0 = .9, k = .85; ax(L, y0, []); for (let i = 1; i < 9.2; i++) { const s = i % 2 ? -1 : 1; L.area(g, x => y0 + s * k / sqrt(x), i, min(i + 1, 9.2), { h: () => y0, c: 'sec', fill: .42 }); L.fn(g, x => y0 + s * k / sqrt(x), { from: i, to: min(i + 1, 9.2), c: 'sec', w: 2.4 }); L.seg(g, i, y0, i, y0 + s * k / sqrt(i), { c: 'sec', w: 1.4 }); } L.area(g, x => y0 + k / x, 1, 9.2, { h: () => y0, c: 'bad', fill: .4 }); L.fn(g, x => y0 + k / x, { from: 1, w: 3.2 }); L.t(g, 1.3, 1.76, 'f = 1/x', { dx: 6 }); L.t(g, 5.6, .24, 'g 一正一负', { c: 'sec', al: 'c' }); L.t(g, 1, y0, '1', { al: 'r', dx: -5, dy: 12, c: 'ink2' }); }
    }
  };

  /* 绝对收敛必收敛 */
  const wa = x => 1.55 * exp(-.28 * x) * S(1.9 * x + .35), za = k => (k * PI - .35) / 1.9;
  const cutup = (K, g, f, y0, a, b, cp, cn) => { let p = a; for (let k = 1; p < b; k++) { const z = min(za(k), b); if (z > p) { K.area(g, f, p, z, { h: () => y0, c: k % 2 ? cp : cn, fill: .5 }); p = z; } } };
  F['thm-improper-abs'] = {
    view: { x: [-.3, 8.2], y: [-1.75, 1.95] }, base: { m: 1, ref: 0, two: 0, sub: 0, tri: 0, gp: 0, dd: 0 },
    scenes: {
      flip: { from: { ref: 0 }, p: { ref: 1 }, ms: 1900, say: '负的全翻上来都装得下，留着抵消更装得下' },
      s0: { from: { ref: 0 }, p: { ref: 1, gp: 1 }, ms: 1300, say: '翻上来以后每格起伏不变大，照样可积' },
      s1: { p: { m: 0, two: 1 }, say: '$f+|f|$ 不是 $2|f|$ 就是 0，整条不超过绿线' },
      s2: { p: { m: 0, sub: 1 }, say: '黄的减去绿的，剩下就是 f' },
      s3: { p: { m: 0, tri: 1 }, say: 'f 始终在 $-|f|$ 和 $|f|$ 之间' },
      dust: { p: { m: 0, dd: 1 }, say: '上下两层灰，绝对值是上面那条，f 却没法积' }
    },
    at: { stmt: 'flip', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [{ scene: 'dust', breaks: 'step-0', why: '$|f|=e^{-x}$ 可积，$f$ 自己在任何 $[0,b]$ 上都不可积，$f+|f|$ 也就没有积分可谈。' }],
    draw(g, v, H) {
      const A = lay(H, v.m), T = lay(H, v.two), B = lay(H, v.sub), R = lay(H, v.tri), D = lay(H, v.dd), E = 8.2, ax = (K, y) => K.seg(g, g.x0, y, g.x1, y, { w: 1.3 });
      if (A.on) { const k = v.ref, f = x => { const y = wa(x); return y < 0 ? mix(y, -y, k) : y; }; ax(A, 0); cutup(A, g, wa, 0, 0, E, 'main', 'sec'); if (k > .01) for (let i = 2; za(i - 1) < E; i += 2) A.area(g, f, za(i - 1), min(za(i), E), { c: 'main', fill: .4 }); A.fn(g, wa, { from: 0, w: k > .5 ? 2 : 3.2, c: k > .5 ? 'sec' : 'ink' }); A.fn(g, f, { from: 0, w: 3.2 }); if (v.gp > .01) for (let i = 0; i < 20; i++) { const a = i * .41, b = a + .41; [[wa, 'sec'], [x => abs(wa(x)), 'main']].forEach((p, j) => { let M = -9, m = 9; for (let s = 0; s <= 10; s++) { const y = p[0](mix(a, b, s / 10)); M = max(M, y); m = min(m, y); } if (j || m < 0) A.rect(g, a, m, b, M, { c: p[1], fill: .4, w: 1, a: v.gp }); }); } A.t(g, .75, wa(.75), '|f|', { dx: 14, dy: -12, a: k > .9 ? 1 : 0 }); A.t(g, 2.3, wa(2.3), 'f', { c: k > .5 ? 'sec' : 'ink', al: 'c', dy: 18, size: 19 }); A.t(g, 0, 0, 'a', { al: 'c', dy: 17, c: 'ink2' }); }
      if (T.on) { const s = .62, y0 = -.9, p = x => y0 + 2 * s * max(0, wa(x)), q = x => y0 + 2 * s * abs(wa(x)); ax(T, y0); T.area(g, q, 0, E, { h: () => y0, c: 'third', fill: .2 }); T.area(g, p, 0, E, { h: () => y0, fill: .6 }); T.fn(g, q, { from: 0, c: 'third', w: 2.6 }); T.fn(g, p, { from: 0, c: 'main', w: 3 }); T.t(g, 2.55, q(2.45), '2|f|', { c: 'third', dy: -16, al: 'c' }); T.t(g, .8, p(.8), 'f + |f|', { c: 'main', dx: 14, dy: -8 }); }
      if (B.on) { const s = .27; [[1.0, x => 2 * max(0, wa(x)) * .5, 'main', 'f + |f|'], [.12, x => abs(wa(x)), 'third', '|f|'], [-.95, wa, 'ink', 'f']].forEach((p, i) => { const f = x => p[0] + s * p[1](x) * (i ? 1 : 2) * (i ? 1 : 1); ax(B, p[0]); if (i < 2) B.area(g, f, 0, E, { h: () => p[0], c: p[2], fill: .5 }); else { cutup(B, g, f, p[0], 0, E, 'ink', 'ink'); } B.fn(g, f, { from: 0, c: p[2], w: 2.8 }); B.t(g, 7.9, p[0], ['', '−  ', '=  '][i] + p[3], { c: p[2], al: 'r', dy: i > 1 ? -26 : -26 }); }); }
      if (R.on) { ax(R, 0); R.area(g, x => abs(wa(x)), 0, E, { h: x => -abs(wa(x)), c: 'third', fill: .24 }); [1, -1].forEach(s => R.fn(g, x => s * abs(wa(x)), { from: 0, c: 'third', w: 2.6 })); R.fn(g, wa, { from: 0, w: 3.2 }); R.t(g, 2.4, abs(wa(2.4)), '|f|', { c: 'third', dy: -17, al: 'c' }); R.t(g, .8, -abs(wa(.8)), '−|f|', { c: 'third', dy: 17, al: 'c' }); R.t(g, 4, wa(4), 'f', { dy: -17, al: 'c', size: 19 }); }
      if (D.on) { ax(D, 0); [1, -1].forEach(s => D.fn(g, x => s * 1.45 * exp(-x / 2.4), { from: 0, dash: [3, 5], w: 3.4, c: s > 0 ? 'ink' : 'bad' })); D.t(g, 1.7, 1.45 * exp(-1.7 / 2.4), '有理点取 e^{−x}', { dx: 10, dy: -14 }); D.t(g, 1.7, -1.45 * exp(-1.7 / 2.4), '无理点取 −e^{−x}', { c: 'bad', dx: 10, dy: 16 }); D.t(g, 0, 0, '0', { al: 'r', dx: -5, dy: 14, c: 'ink2' }); }
    }
  };

  /* sin x / x 条件收敛：上格是一拱一拱，下格是累积 */
  const sc = x => S(x) / x, NS = 300, BE = 30, Sg = [0], Sa = [0]; for (let i = 1; i <= NS; i++) { const a = 1 + (BE - 1) * (i - 1) / NS, b = 1 + (BE - 1) * i / NS; Sg.push(Sg[i - 1] + quad(sc, a, b, 8)); Sa.push(Sa[i - 1] + quad(x => abs(sc(x)), a, b, 8)); }
  F['prop-s53-sinx'] = {
    view: TV, tall: 250, base: { ab: 0, m: 1, g1: 1, g2: 0, cp: 0, sq: 0, la: 0 },
    scenes: {
      both: { from: { ab: 0, g2: 0 }, p: { ab: 1, g2: 1 }, ms: 2200, say: '有正有负就停得住，全翻成正的就停不下来' },
      s0: { p: { ab: 0, cp: 1 }, say: '一正一负越摆越小，下面的累积值停到一个数' },
      s1: { p: { ab: 1, g1: 0, g2: 1, sq: 1 }, say: '绿的 $\\sin^2x/x$ 垫在下面，它自己就发散' },
      s2: { p: { ab: 1, g1: 1, g2: 1 }, say: '黄的收敛，紫的发散，这就叫条件收敛' },
      flat: { p: { m: 0, la: 1 }, say: '不振荡了，没有东西可抵，就剩 1/x' }
    },
    at: { stmt: 'both', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [{ scene: 'flat', breaks: 'step-0', why: '对 $\\frac{\\cos\\lambda x}x$ 分部要取 $v=\\frac{\\sin\\lambda x}\\lambda$，$\\lambda=0$ 时分母是 $0$，第一步就写不出来。' }],
    draw(g, v, H) {
      const A = lay(H, v.m), L = lay(H, v.la), X = x => (x - 1) / (BE - 1) * 4.3, U = z => 1 + z / 4.3 * (BE - 1), T = 148, k = 108, B = 28, q = 34;
      if (A.on) {
        const f = z => { const y = sc(U(z)); return T + k * (y < 0 ? mix(y, -y, v.ab) : y); }; base(g, A, T, [[0, '1']]); base(g, A, B, [[0, '1']]);
        for (let i = 0; i * PI < BE; i++) { const a = max(1, i * PI), b = min(BE, (i + 1) * PI); A.area(g, f, X(a), X(b), { h: () => T, c: i % 2 ? 'sec' : 'main', fill: .55 }); } if (v.sq > .01) { A.area(g, z => T + k * S(U(z)) * S(U(z)) / U(z), 0, 4.3, { h: () => T, c: 'third', fill: .6, a: v.sq }); } A.fn(g, f, { from: 0, to: 4.3, w: 2.6 });
        A.par(g, t => { const i = round(t * NS); return [i / NS * 4.3, B + q * Sa[i]]; }, { n: NS, c: 'sec', w: 3.2, a: v.g2 }); A.par(g, t => { const i = round(t * NS); return [i / NS * 4.3, B + q * Sg[i]]; }, { n: NS, c: 'main', w: 3.4, a: v.g1 }); if (v.g1 > .01) A.seg(g, 0, B + q * (PI / 2 - .946083), 4.42, B + q * (PI / 2 - .946083), { c: 'ink2', dash: true, w: 1.4, a: v.g1 });
        A.t(g, 2.6, B + q * Sa[180], '全按正的算', { c: 'sec', al: 'r', dy: -14, size: 16, a: v.g2 }); A.t(g, 3.4, B + q * .62, '带正负号算', { c: 'main', al: 'c', dy: -14, size: 16, a: v.g1 }); tt(A, g, .42, T + k * .55, v.ab > .5 ? [['|'], ['sin', 1], ['x|/x']] : [['sin', 1], ['x/x']], { dx: 6 });
      }
      if (L.on) { base(g, L, T, [[0, '1']]); base(g, L, B, [[0, '1']]); L.area(g, z => T + k / U(z), 0, 4.3, { h: () => T, c: 'bad', fill: .5 }); L.fn(g, z => T + k / U(z), { from: 0, to: 4.3, w: 3.2 }); L.fn(g, z => B + q * log(U(z)), { from: 0, to: 4.3, c: 'bad', w: 3.4 }); L.t(g, .5, T + 50, 'cos(0·x)/x = 1/x', { up: true, dx: 6 }); L.t(g, 2.2, B + q * log(U(2.2)), 'ln b，一直涨', { c: 'bad', dy: 22, up: true }); }
    }
  };

  /* 极限审敛法、Γ 函数递推：只写断点 */
  F['cor-s53-p-test'] = { conds: [{ breaks: 'step-0', why: '$l=+\\infty$ 时只有 (iii) 能用，它要 $\\int\\frac{dx}{x^2}$ 发散才推得动，可 $p=2$ 时它是收敛的。' }, { breaks: 'step-0', why: '$l=0$ 时只有 (ii) 能用，它只会从收敛推出收敛，而 $\\int_1^{+\\infty}\\frac{dx}x$ 发散，什么也推不出。' }] };
  F['prop-s53-gamma'] = { conds: [{ breaks: 'step-0', why: '$s=-\\frac12$ 时边界项 $\\varepsilon^s e^{-\\varepsilon}$ 冲向 $+\\infty$，它本来该消失的；右边的积分也发散，两块都没有极限，取不下去。' }] };

  /* 反常积分的计算 */
  const od = x => 2 * x / (1 + x * x);
  F['meth-improper-calc'] = {
    view: TV, tall: 250, base: { b: 2.6, m: 1, sub: 0, by: 0, od: 0, B: 1, t: 1.1 },
    scenes: {
      run: { from: { b: .1 }, p: { b: 3 }, ms: 2300, drag: true, say: '把 b 往右拖，F(b) 停在哪儿，面积就是多少', read: v => `$F(b)-F(0)=${n2(Math.atan(v.b * 2))}$，封顶是 $\\frac\\pi2\\approx1.57$` },
      s0: { from: { b: 1 }, p: { b: 4.3 }, ms: 1600, say: '先在有限段上用公式，再让 b 走到头' },
      s1: { from: { t: .5 }, p: { m: 0, sub: 1, t: 1.3 }, ms: 1600, say: 't 只走到 $\\beta$，x 已经去了无穷远' },
      s2: { from: { b: 1 }, p: { m: 0, by: 1, b: 4 }, ms: 1700, say: '边界项 uv 走到头要有极限，图里这个趋于 0' },
      s3: { from: { B: 1 }, p: { m: 0, od: 1, B: 3.6 }, ms: 1700, say: '对称着看永远是 0，单看一边却没个完' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    grab: { p: 'b', at: v => [v.b, 158 + 66 / (1 + 4 * v.b * v.b)], range: [.05, 4.35], wide: true },
    draw(g, v, H) {
      const A = lay(H, v.m), Q = lay(H, v.sub), Y = lay(H, v.by), O = lay(H, v.od), T = 158, k = 33, B = 28, q = 48, b = v.b, f = x => 2 / (1 + 4 * x * x), Fa = x => Math.atan(2 * x);
      if (A.on) { A.area(g, x => T + k * f(x), 0, b, { h: () => T, fill: .5 }); base(g, A, T, [[0, 'a'], [b, 'b', 'ink']]); base(g, A, B, [[0, 'a'], [b, 'b', 'ink']]); A.fn(g, x => T + k * f(x), { from: 0, w: 3.2 }); A.fn(g, x => B + q * Fa(x), { from: 0, w: 3.2 }); A.seg(g, 0, B + q * PI / 2, g.x1, B + q * PI / 2, { c: 'third', dash: true, w: 2 }); A.t(g, .1, B + q * PI / 2, 'F(+∞)', { c: 'third', dy: -13 }); A.seg(g, b, B, b, B + q * Fa(b), { c: 'main', w: 5 }); A.dot(g, b, B + q * Fa(b), { c: 'main', r: 6 }); A.dot(g, b, T + k * f(b), { r: H.pin ? 5 : 7.5 }); A.t(g, .55, T + k * f(.55), 'f(x)', { dx: 8, dy: -10 }); A.t(g, b, B + q * .55, 'F(b)−F(a)', { c: 'main', al: b > 2 ? 'r' : 'l', dx: b > 2 ? -10 : 10 }); }
      if (Q.on) { const X = t => .3 + t * 1.6, y = x => 40 + x * 44, be = PI / 2, t = v.t; base(g, Q, 40, [[X(0), 'α'], [X(t), 't', 'ink'], [X(be), 'β', 'main']]); Q.seg(g, X(0), 40, X(0), 246, { w: 1.3 }); Q.seg(g, X(be), 40, X(be), 246, { c: 'main', dash: true, w: 2.2 }); Q.fn(g, z => { const w = y(Math.tan((z - .3) / 1.6)); return w > 246 ? NaN : w; }, { from: X(0), to: X(be - .01), w: 3.2 }); const x = Math.tan(t); Q.seg(g, X(t), 40, X(t), y(x), { c: 'third', w: 2.4 }); Q.seg(g, X(0), y(x), X(t), y(x), { c: 'third', dash: true }); Q.dot(g, X(t), y(x), { r: 6.5 }); Q.t(g, X(0), y(x), 'x', { al: 'r', dx: -8 }); Q.arrow(g, X(0), y(x) + 8, X(0), 244, { c: 'main', w: 2.6 }); Q.arrow(g, X(t) + .05, 52, X(be) - .03, 52, { c: 'main', w: 2.6 }); Q.t(g, X(be), 150, 'x = φ(t)', { dx: 12 }); Q.t(g, X(0), 236, '+∞', { c: 'main', dx: 10 }); }
      if (Y.on) { const u = x => x * .9, w = x => exp(-x * .95), y = z => 60 + 150 * z, h = x => 1.55 * u(x) * w(x) * 1.0; base(g, Y, 60, [[0, 'a'], [b, 'b', 'ink']]); Y.fn(g, x => y(h(x)), { from: 0, w: 3.2 }); Y.seg(g, b, 60, b, y(h(b)), { c: 'main', w: 5 }); Y.dot(g, b, y(h(b)), { c: 'main', r: 6.5 }); Y.t(g, 1.5, y(h(1.5)), 'u(x)v(x)', { dx: 6, dy: -18 }); Y.t(g, b, y(h(b)), 'u(b)v(b) → 0', { c: 'main', al: 'r', dx: 12, dy: -26 }); }
      if (O.on) { const y0 = 125, X = x => 2 + x * .5, U = z => (z - 2) / .5, f2 = z => y0 + 80 * od(U(z)), W = v.B; base(g, O, y0, []); O.area(g, f2, X(0), X(W), { h: () => y0, fill: .5 }); O.area(g, f2, X(-W), X(0), { h: () => y0, c: 'sec', fill: .5 }); O.fn(g, f2, { w: 3.2 }); [[W, 'b', 17], [-W, '−b', -15]].forEach(p => { O.seg(g, X(p[0]), y0, X(p[0]), f2(X(p[0])), { c: 'ink', w: 2.2 }); O.t(g, X(p[0]), y0, p[1], { al: 'c', dy: p[2] }); }); O.t(g, X(1.9), y0 + 100, '右边 = ' + n2(log(1 + W * W)) + '，还在涨', { c: 'main', al: 'c' }); O.t(g, X(-1.9), y0 - 100, '左边 = −' + n2(log(1 + W * W)), { c: 'sec', al: 'c' }); }
    }
  };

  /* Γ 函数 */
  const GM = s => { const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; if (s < .5) return PI / (S(PI * s) * GM(1 - s)); s -= 1; let a = c[0]; for (let i = 1; i < 9; i++) a += c[i] / (s + i); const t = s + g + .5; return sqrt(2 * PI) * pow(t, s + .5) * exp(-t) * a; };
  F['def-gamma'] = {
    view: { x: [-.4, 9.4], y: [-.3, 2] }, base: { s: 3, cut: 0, r: 1, l: 1 },
    scenes: {
      run: { from: { s: .5 }, p: { s: 3 }, ms: 2200, knob: { p: 's', min: .2, max: 4.5, step: .1, label: x => 's = ' + x.toFixed(1) }, say: '拉 s，看面积怎么变，整数处正好是 (s−1)!', read: v => `$\\Gamma(${v.s.toFixed(1)})=${GM(v.s).toFixed(3)}$` + (abs(v.s - round(v.s)) < .01 ? `$=${round(v.s) - 1}!$` : '') },
      s0: { p: { s: .5, cut: 1 }, say: '两头都可能坏，先在 1 处切开' },
      s1: { p: { s: 2.6, cut: 1, l: .2 }, say: '右边的尾巴有 $e^{-x}$ 压着，s 多大都收得住' },
      s2: { p: { s: .5, cut: 1, r: .2 }, say: '左边那根柱子，s 大于 0 才装得下' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    draw(g, v, H) { const s = v.s, f = x => (x <= 0 ? (s > 1.001 ? 0 : s > .999 ? 1 : 9) : pow(x, s - 1) * exp(-x)), k = 1.55, y = x => min(k * f(x), 2.4); H.axis(g, { marks: v.cut > .5 ? [[0, '0'], [1, '1']] : [[0, '0']] }); H.area(g, y, 0, 1, { fill: .5, a: v.l, c: v.cut > .5 && v.r > .5 && v.l > .5 ? 'sec' : 'main' }); H.area(g, y, 1, 9.4, { fill: .5, a: v.r }); H.fn(g, x => (k * f(x) > 2.3 ? NaN : k * f(x)), { from: .001, w: 3.2 }); H.seg(g, 1, 0, 1, 1.7, { c: 'ink', dash: true, a: v.cut }); H.t(g, 4.4, 1.55, 'y = x^{s−1}e^{−x}', { al: 'c' }); }
  };
})();

/* 主图：3.1 微分中值定理。写法见 v3/FIGS.md */
(function () {
  'use strict';
  const F = window.FIGS, S = Math.sin, PI = Math.PI;
  // 数值找最大点，切点就停在这里
  const peak = (f, a, b) => { let m = a; for (let i = 0; i <= 4000; i++) { const x = a + (b - a) * i / 4000; if (f(x) > f(m)) m = x; } return m; };

  // 切线：过 (x, f(x))，斜率 k，画 len 长；平了变绿
  function tangent(g, H, x, a, o) {
    if (a < .01) return; o = o || {};
    const y = H.f(x), k = H.k(x), kx = g.X(1) - g.X(0), ky = g.Y(0) - g.Y(1), L = (o.len || 74) / Math.hypot(kx, k * ky), hit = o.hit == null ? Math.abs(H.slope(x)) < .04 : o.hit;
    const c = hit ? 'ok' : 'ink';
    H.seg(g, x - L, y - k * L, x + L, y + k * L, { c, w: hit ? 4 : 2.4, a });
    H.dot(g, x, y, { c, r: 6.5, a });
    return { y, k, hit, L };
  }
  const slopeTag = (g, H, x, a, y) => { const s = H.slope(x), up = H.k(x) >= 0; H.t(g, x, y, '斜率 ' + (isFinite(s) ? H.num(s) : '不存在'), { a, c: 'ink', size: 16, dx: up ? -14 : 14, dy: -20, al: up ? 'r' : 'l' }); };

  /* 罗尔定理 */
  const wave = t => 1.42 + 1.12 * S(2 * PI * t) + .2 * S(PI * t), XR = peak(x => wave(x / 4), 0, 2);
  F['thm-rolle'] = {
    view: { x: [-.42, 4.42], y: [-.62, 3.35] },
    shapes: {
      wave: { xy: t => [4 * t, wave(t)] },
      hill: { xy: t => [4 * t, .9 + 1.75 * S(PI * Math.pow(t, .82))] },
      dale: { xy: t => [4 * t, 2.2 - 1.6 * S(PI * Math.pow(t, 1.2))] },
      flat: { xy: t => [4 * t, 1.45] },
      ratio: { xy: t => [4 * t, 6.4 * t * (t - 1) * (t - 2)], ends: ['0', '1'] },
      jump: { xy: t => [4 * t, 2.55 * t], ends: ['0', '1'], slope: () => 1 },
      cusp: { xy: t => [4 * t, 2.55 * (1 - Math.sqrt(Math.abs(2 * t - 1)))], ends: ['−1', '1'], slope: t => { const u = 2 * t - 1; return Math.abs(u) < .004 ? NaN : -Math.sign(u) / (2 * Math.sqrt(Math.abs(u))); } },
      expo: { xy: t => [4 * t, Math.exp(t)], ends: ['0', '1'], slope: t => Math.exp(t) }
    },
    base: { rule: 0, ruleA: 0, hi: 0, lo: 0, drop: 0, lev: 0, ends: 0, inner: 0, mid: 0, tan: 0, tx: XR, sec: 0, h: 1, hole: 0, gap: 0, vals: 0, dim: 0, peak: 0, tag: 0 },
    scenes: {
      flat: { shape: 'flat', p: { ends: 1, lev: .6, tan: 1, tx: 2 }, say: '一路是平的' },
      up: { shape: 'hill', p: { ends: 1, lev: .6, hi: 1 }, say: '爬上去过，最高点在中间' },
      down: { shape: 'dale', p: { ends: 1, lev: .6, lo: 1 }, say: '下去过，最低点在中间' },
      road: { seq: ['flat', 'up', 'down'], dwell: 1900 },
      hole: { shape: 'ratio', p: { hole: 1, dim: 1 }, say: '只有有理数时，最高点那里是个洞' },
      wave: { shape: 'wave', p: { ends: 1, lev: .5 }, say: '两头一样高，中间有没有平的地方？' },
      find: { shape: 'wave', from: { tx: .12 }, p: { ends: 1, tan: 1, tx: XR, tag: 1 }, ms: 2200, drag: true, say: '拖动切点，找平的地方' },
      ruler: { shape: 'wave', from: { rule: 0 }, p: { ruleA: 1, rule: 1, hi: 1, lo: 1 }, ms: 1500, say: '两把水平的尺子，一把下压，一把上托' },
      each: { shape: 'wave', p: { ruleA: .5, rule: 1, hi: 1, lo: 1, ends: 1, inner: 1 }, say: '碰到的点在中间，那里切线放平', use: [0, 1, 2] },
      s1: { shape: 'wave', from: { rule: 0 }, p: { ruleA: 1, rule: 1, hi: 1, lo: 1, drop: 1, vals: 1 }, ms: 1300, say: '最高和最低都碰得到', use: [0] },
      s2: { shape: 'wave', p: { hi: 1, lo: 1, drop: 1, inner: 1, ends: 1, vals: 1 }, say: '至少有一个落在两头之间' },
      s2a: { shape: 'flat', p: { ruleA: 1, rule: 1, mid: 1, tan: 1, tx: 2 }, ms: 900, say: '情形 1：最高等于最低，整条都是平的' },
      s2b: { shape: 'wave', p: { ruleA: .7, rule: 1, hi: 1, lo: 1, drop: 1, lev: 1, ends: 1, vals: 1 }, ms: 900, say: '情形 2：M 比 c 高，最高点就不在两头', use: [2] },
      s3: { shape: 'wave', from: { h: .8, sec: 1, tan: 0 }, p: { hi: 0, tx: XR, sec: 0, h: .04, tan: 1, drop: 0, ends: 1, peak: 1 }, ms: 2400, say: '左斜率 ≥0，右斜率 ≤0，只能是 0', use: [1] },
      noCont: { shape: 'jump', from: { tx: .3 }, p: { gap: 1, tan: 1, tx: 3.1, tag: 1 }, ms: 2000, drag: true, free: true, say: '最后一点掉下来，处处斜率是 1' },
      noDiff: { shape: 'cusp', from: { tx: .3 }, p: { ends: 1, tan: 1, tx: 1.55, tag: 1, peak: 2 }, ms: 2000, drag: true, free: true, say: '最高点是个尖，那里没有切线' },
      noEq: { shape: 'expo', from: { tx: .3 }, p: { ends: 1, tan: 1, tx: 2.6, tag: 1, vals: 2 }, ms: 2000, drag: true, free: true, say: '两头不一样高，一路往上，没有平的地方' }
    },
    at: { stmt: 'find', 'step-0': 's1', 'step-1': 's2', 'step-2': 's2a', 'step-3': 's2b', 'step-4': 's3' },
    conds: [
      { scene: 'noCont', breaks: 'step-0', why: '上确界是 1，可是没有哪一点取到 1，最大值不存在。' },
      { scene: 'noDiff', breaks: 'step-4', why: '最高点在尖角 0 处，那里没有导数，费马引理用不上。' },
      { scene: 'noEq', breaks: 'step-3', why: '最高点和最低点正好在两头，中间一个也没有。' }
    ],
    draw(g, v, H) {
      const M = H.max(), m = H.min();
      if (v.inner > .01) { g.ctx.save(); g.ctx.globalAlpha = v.inner; g.ctx.fillStyle = H.col('s1'); g.ctx.fillRect(g.X(H.x0), g.Y(g.y1), g.X(H.x1) - g.X(H.x0), g.Y(0) - g.Y(g.y1)); g.ctx.restore(); }
      H.axis(g);
      H.seg(g, H.x0, H.y0, H.x1, H.y0, { c: 'ink2', dash: true, a: v.lev });
      H.t(g, H.x0, H.y0, 'c', { dx: -9, al: 'r', c: 'ink2', a: v.lev >= .9 ? 1 : 0 });
      // 尺子
      const yt = g.y1 + (M.y - g.y1) * v.rule, yb = g.y0 + (m.y - g.y0) * v.rule;
      H.seg(g, g.x0, yt, g.x1, yt, { c: 'hi', w: 2, a: v.ruleA }); H.seg(g, g.x0, yb, g.x1, yb, { c: 'lo', w: 2, a: v.ruleA });
      // 曲线
      if (v.dim > .5) H.curve(g, { w: 3.4, dash: [.1, 6.5] }); else H.curve(g);
      // 最高、最低
      H.seg(g, M.x, M.y, M.x, 0, { c: 'hi', dash: true, a: v.drop * v.hi }); H.seg(g, m.x, m.y, m.x, 0, { c: 'lo', dash: true, a: v.drop * v.lo });
      H.dot(g, M.x, M.y, { c: 'hi', r: 6.5, a: v.hi }); H.dot(g, m.x, m.y, { c: 'lo', r: 6.5, a: v.lo });
      if (v.vals <= 1) {
        H.t(g, M.x, 0, 'x_1', { c: 'hi', dy: 17, al: 'c', a: v.drop * v.hi }); H.t(g, m.x, 0, 'x_2', { c: 'lo', dy: 17, al: 'c', a: v.drop * v.lo });
        H.t(g, M.x, M.y, 'M', { c: 'hi', dy: -19, al: 'c', size: 19, a: v.vals * v.hi }); H.t(g, m.x, m.y, 'm', { c: 'lo', al: 'c', dy: -20, size: 19, a: v.vals * v.lo });
      }
      // 夹成水平：左割线斜率 ≥0，右割线斜率 ≤0
      if (v.sec > .01) {
        const x = v.tx, y = H.f(x);
        [-1, 1].forEach(s => { const q = x + s * v.h, k = (H.f(q) - y) / (q - x), L = 1.05; H.seg(g, x, y, x + s * L * 1.1, y + k * s * L * 1.1, { c: 'ok', w: 2.4, a: Math.min(1, v.sec * 1.6) }); H.dot(g, q, H.f(q), { c: 'ok', r: 4, a: Math.min(1, v.sec * 1.6) }); });
      }
      const T = tangent(g, H, v.tx, v.tan);
      if (T) { if (T.hit) H.t(g, v.tx, T.y, H.shape === 'flat' ? '处处是平的' : 'f′(ξ) = 0', { c: 'ok', dy: H.f(v.tx + .3) > T.y + .02 ? 17 : -24, al: 'c', size: 18, a: v.tan }); else if (v.tag > .5) slopeTag(g, H, v.tx, v.tan, T.y); }
      if (T && T.hit) { H.seg(g, v.tx, T.y, v.tx, 0, { c: 'ok', dash: true, a: v.tan }); H.t(g, v.tx, 0, 'ξ', { c: 'ok', dy: 16, al: 'c', size: 19, a: v.tan }); }
      // 两头
      H.dot(g, H.x0, H.y0, { r: 5.5, a: Math.max(v.ends, v.gap) }); H.dot(g, H.x1, H.y1, { r: 5.5, a: v.ends });
      if (v.gap > .01) { H.dot(g, H.x1, H.y1, { r: 5.5, hollow: true, a: v.gap }); H.seg(g, H.x1, H.y1 - .12, H.x1, .12, { c: 'no', dash: true, a: v.gap }); H.dot(g, H.x1, 0, { r: 5.5, c: 'no', a: v.gap }); H.t(g, H.x1, H.y1, '取不到', { c: 'no', al: 'r', dx: -12, dy: -14, a: v.gap }); }
      if (v.peak > 1.5) { H.dot(g, M.x, M.y, { r: 6, c: 'no', a: v.peak - 1 }); H.t(g, M.x, M.y, '尖角', { c: 'no', al: 'l', dx: 12, dy: -10, a: v.peak - 1 }); }
      if (v.vals > 1.5) { H.dot(g, H.x0, H.y0, { r: 6, c: 'no' }); H.dot(g, H.x1, H.y1, { r: 6, c: 'no' }); H.t(g, H.x0, H.y0, '1', { dy: -18, dx: 2, c: 'no' }); H.t(g, H.x1, H.y1, 'e', { dy: -16, dx: -4, al: 'r', c: 'no' }); }
      if (v.hole > .01) { H.dot(g, M.x, M.y, { r: 6.5, hollow: true, c: 'no', a: v.hole }); H.t(g, M.x, M.y, '这里不是有理数', { c: 'no', dx: 14, dy: -16, a: v.hole }); }
    }
  };

  
  /* 拉格朗日中值定理：f 在上，φ = f − 弦 贴着横轴；tilt 是错切的程度，1 是原图，0 是弦放平 */
  const A = 0, B = 4, FA = 1.15, K = .5, bump = t => 1.02 * S(PI * t) + .62 * S(2 * PI * t), XL = peak(x => bump(x / 4), 0, 4);
  F['thm-lagrange'] = {
    view: { x: [-.42, 4.42], y: [-.72, 4.15] },
    shapes: {
      level: { xy: t => [4 * t, FA + bump(t)] },
      tilt: { xy: t => [4 * t, FA + K * 4 * t + bump(t)] },
      jump: { xy: t => [4 * t, 0], ends: ['0', '1'], slope: () => 0 },
      vee: { xy: t => { const x = -1 + 3 * t; return [4 * t, 1.55 * Math.abs(x)]; }, ends: ['−1', '2'], slope: t => { const x = -1 + 3 * t; return Math.abs(x) < .02 ? NaN : Math.sign(x); } }
    },
    base: { chord: 0, tan: 0, tx: XL, tag: 0, gapv: 0, hat: 0, phi: 0, phiT: 0, ends: 1, far: 0, zero: 0, dim: 0, jump: 0, vee: 0, names: 0, pair: 0, phiF: 1 },
    scenes: {
      rolle: { shape: 'level', p: { chord: 1, tan: 1 }, say: '罗尔定理：弦是平的，有一条切线也平' },
      lean: { shape: 'tilt', p: { chord: 1, tan: 1 }, ms: 1500, say: '把图斜过来，切线还是跟弦平行' },
      skew: { seq: ['rolle', 'lean'], dwell: 1500 },
      find: { shape: 'tilt', from: { tx: .15 }, p: { chord: 1, tan: 1, tag: 1, names: 1 }, ms: 2200, drag: true, say: '拖动切点，找跟弦平行的地方' },
      ask: { shape: 'tilt', p: { chord: 1, names: 1 }, say: '弦的斜率是整段的平均变化率' },
      dist: { shape: 'tilt', p: { chord: 1, hat: 1, far: 1, tan: 1, names: 1 }, ms: 900, say: '离弦最远的地方，切线平行于弦' },
      unlean: { shape: 'level', p: { chord: 1, tan: 1 }, ms: 1600, say: '竖着错开，弦放平，就是罗尔的图' },
      make: { shape: 'tilt', from: { phi: 0 }, p: { chord: 1, hat: .8, phi: 1, dim: .0 }, ms: 1400, say: '每一点减去弦的高度，得到下面的 φ' },
      p1: { shape: 'tilt', p: { chord: .5, phi: 1, dim: .6 }, say: 'φ 是 f 减一次函数，也连续', use: [0] },
      p2: { shape: 'tilt', from: { tx: .3 }, p: { chord: 1, phi: 1, phiT: 1, tan: 1, tx: 2.1, pair: 1 }, ms: 2000, say: 'φ 的斜率总比 f 的少一个 k', use: [1] },
      p3: { shape: 'tilt', p: { chord: 1, phi: 1, zero: 1, dim: .45, names: 1 }, say: 'φ 两头都是 0' },
      p4: { shape: 'tilt', from: { tx: 2.1 }, p: { chord: 1, phi: 1, phiT: 1, tan: 1, zero: 1, pair: 1, names: 1 }, ms: 1500, say: 'φ 的切线放平时，f 的切线正好平行于弦' },
      noCont: { shape: 'jump', from: { tx: .3 }, p: { chord: 1, tan: 1, tx: 2.4, tag: 1, jump: 1, ends: 0 }, ms: 1800, drag: true, free: true, say: '弦的斜率是 1，曲线处处是 0' },
      noDiff: { shape: 'vee', from: { tx: .3 }, p: { chord: 1, tan: 1, tx: 2.7, tag: 1, vee: 1 }, ms: 1800, drag: true, free: true, say: '弦的斜率是 1/3，曲线只有 −1 和 1' }
    },
    at: { stmt: 'find', 'step-0': 'make', 'step-1': 'p1', 'step-2': 'p2', 'step-3': 'p3', 'step-4': 'p4' },
    conds: [
      { scene: 'noCont', breaks: 'step-1', why: 'f 在右端点跳了一下，φ 也跟着断开，罗尔定理的第一个条件没了。' },
      { scene: 'noDiff', breaks: 'step-2', why: 'f 在 0 处有尖角，φ 在那里也没有导数。' }
    ],
    draw(g, v, H) {
      const L = x => H.x0 === H.x1 ? 0 : H.y0 + ((v.jump > .5 ? 4 * .85 : H.y1) - H.y0) * (x - H.x0) / (H.x1 - H.x0), kL = (L(1) - L(0)), phi = x => H.f(x) - L(x);
      const kc = H.shape === 'jump' ? 1 : H.shape === 'vee' ? 1 / 3 : kL;
      H.axis(g);
      if (v.hat > .01) for (let i = 1; i < 32; i++) { const x = A + (B - A) * i / 32; H.seg(g, x, H.f(x), x, L(x), { c: 'lo', w: 1.5, a: v.hat * .55 }); }
      H.seg(g, H.x0, L(H.x0), H.x1, L(H.x1), { c: 'hi', w: 2.6, a: v.chord });
      if (v.phi > .01) { H.curve(g, { c: 'lo', w: 3.2, a: Math.min(1, v.phi * 2), map: (x, y) => y - L(x) * v.phi }); H.t(g, 3.05, phi(3.05) * 1, 'φ(x)', { c: 'lo', dx: 10, dy: 20, a: v.phi > .95 ? 1 : 0 }); }
      H.curve(g, { a: 1 - v.dim });
      H.t(g, 2.75, H.f(2.75), 'f(x)', { dx: 8, dy: -19, a: v.names * (v.phi > .5 ? 1 : 0) });
      const T = v.tan > .01 && (function () {
        const x = v.tx, k = H.k(x), hit = Math.abs(H.slope(x) - kc) < .03, c = hit ? 'ok' : 'ink', kx = g.X(1) - g.X(0), ky = g.Y(0) - g.Y(1), l = 74 / Math.hypot(kx, k * ky), y = H.f(x);
        if (v.pair > .01) { H.seg(g, x, y, x, v.phiT ? phi(x) : 0, { c, dash: true, a: v.pair }); const pk = k - kL, pl = 74 / Math.hypot(kx, pk * ky); H.seg(g, x - pl, phi(x) - pk * pl, x + pl, phi(x) + pk * pl, { c, w: hit ? 4 : 2.4, a: v.phiT }); H.dot(g, x, phi(x), { c, r: 5.5, a: v.phiT }); }
        else if (hit) H.seg(g, x, y, x, 0, { c, dash: true, a: v.tan * .9 });
        H.seg(g, x - l, y - k * l, x + l, y + k * l, { c, w: hit ? 4 : 2.4, a: v.tan }); H.dot(g, x, y, { c, r: 6.5, a: v.tan });
        if (hit) H.t(g, x, 0, 'ξ', { c: 'ok', dy: 16, al: 'c', size: 19, a: v.tan });
        if (v.tag > .5) { if (hit) H.t(g, x, y, '斜率 = k', { c: 'ok', size: 17, dx: -16, dy: -20, al: 'r', a: v.tag }); else slopeTag(g, H, x, v.tag, y); }
        return hit;
      })();
      if (v.names > .01) { H.t(g, H.x0, H.y0, 'A', { dx: -4, dy: -17, al: 'c', a: v.names }); H.t(g, H.x1, H.y1, 'B', { dx: 0, dy: -17, al: 'c', a: v.names }); }
      H.t(g, v.vee > .5 ? 1.5 : 3.3, L(v.vee > .5 ? 1.5 : 3.3), v.jump > .5 ? '弦，斜率 1' : v.vee > .5 ? '弦，斜率 1/3' : '弦，斜率 k', { c: 'hi', dx: -4, dy: v.vee > .5 ? -22 : v.jump > .5 ? 34 : 20, al: v.vee > .5 ? 'c' : 'l', size: 16, a: v.chord > .9 && v.hat < .5 && !(v.pair > .5) ? v.chord * (H.shape === 'level' ? 0 : 1) : 0 });
      H.dot(g, H.x0, H.y0, { r: 5.5, a: v.ends }); H.dot(g, H.x1, H.y1, { r: 5.5, a: v.ends });
      if (v.zero > .01) { H.dot(g, H.x0, 0, { c: 'lo', r: 6, a: v.zero }); H.dot(g, H.x1, 0, { c: 'lo', r: 6, a: v.zero }); }
      if (v.jump > .01) { H.dot(g, H.x0, 0, { r: 5.5 }); H.dot(g, H.x1, 0, { r: 5.5, hollow: true, a: v.jump }); H.dot(g, H.x1, 4 * .85, { r: 6, c: 'no', a: v.jump }); H.t(g, H.x1, 3.4, 'f(1)=1', { c: 'no', al: 'r', dx: -12, dy: -4, a: v.jump }); }
      if (v.vee > .01) { H.dot(g, 4 / 3, 0, { r: 6, c: 'no', a: v.vee }); H.t(g, 4 / 3, 0, '尖角', { c: 'no', al: 'c', dy: 18, a: v.vee }); }
    }
  };

  /* ---- 以下：极值、费马、推论、柯西、达布、导数极限 ---- */
  const D = (f, h) => x => (f(x + (h || 1e-4)) - f(x - (h || 1e-4))) / (2 * (h || 1e-4)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const root = (f, a, b) => { let u = f(a); for (let i = 0; i < 60; i++) { const m = (a + b) / 2, w = f(m); if (u * w > 0) { a = m; u = w; } else b = m; } return (a + b) / 2; };
  // 过给定点、在给定点有给定斜率的光滑曲线：P = [[x, y, 斜率], …]
  const herm = P => x => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, p, m] = P[i], [b, q, n] = P[i + 1], h = b - a, t = (x - a) / h, u = 1 - t; return u * u * (1 + 2 * t) * p + t * t * (3 - 2 * t) * q + h * t * u * (u * m - t * n); };

  /* 极值与极值点：只跟窗口里的比 */
  const ex = x => .55 + .5 * x + .55 * S(3.4 * x - .9), EX = [root(D(ex), .5, 1.1), root(D(ex), 1.2, 1.9), root(D(ex), 2.3, 2.9), root(D(ex), 3.1, 3.7)], EW = .4;
  const exKind = x => { const y = ex(x), a = ex(x - EW * .999), b = ex(x + EW * .999); let up = 0, dn = 0; for (let i = -20; i <= 20; i++) { const q = ex(x + EW * i / 20) - y; if (q > 1e-3) up = 1; if (q < -1e-3) dn = 1; } return !up ? 1 : !dn ? -1 : 0; };
  F['def-extremum'] = {
    view: { x: [-.05, 4.45], y: [-.62, 3.3] },
    shapes: { w: { xy: t => [.12 + 4.16 * t, ex(.12 + 4.16 * t)] } },
    base: { tx: EX[0], win: 1 },
    scenes: {
      look: { shape: 'w', from: { tx: .5 }, p: { tx: EX[0] }, ms: 1600, drag: true, say: '拖动 $x_0$，只跟亮着的那一小段比', read: v => { const k = exKind(v.tx), i = EX.findIndex(e => Math.abs(e - v.tx) < .03); return k > 0 ? (i ? '这一小段里它最高，极大' : '它是极大值，比最右边那个极小值还矮') : k < 0 ? (i === 3 ? '它是极小值，比最左边那个极大值还高' : '这一小段里它最低，极小') : '一边高一边低，不是极值点'; } }
    },
    at: { stmt: 'look' },
    draw(g, v, H) {
      const x = v.tx, y = H.f(x), k = exKind(x), a = x - EW, b = x + EW;
      H.strip(g, a, b, { c: 'sec', fill: .13 }); H.axis(g, { marks: [] });
      H.curve(g, { w: 2.6, a: .75 }); H.fn(g, H.f, { from: Math.max(a, H.x0), to: Math.min(b, H.x1), w: 5, c: 'ink' });
      EX.forEach(e => { if (Math.abs(e - x) > .03) H.dot(g, e, ex(e), { r: 4, c: 'muted' }); });
      H.seg(g, a, y, b, y, { c: k ? 'main' : 'sec', w: k ? 3 : 1.6, dash: !k }); H.seg(g, x, y, x, 0, { dash: true, c: k ? 'main' : 'ink2' });
      H.dot(g, x, y, { r: 7, c: k ? 'main' : 'ink' });
      H.t(g, x, 0, 'x_0', { dy: 17, al: 'c', c: k ? 'main' : 'ink' });
      H.arrow(g, x + .1, .16, b, .16, { c: 'sec', w: 1.6, z: 7 }); H.arrow(g, x - .1, .16, a, .16, { c: 'sec', w: 1.6, z: 7 }); H.t(g, b, .16, 'δ', { dx: 8, dy: -3, c: 'sec' });
      if (k) H.t(g, x, y, k > 0 ? '极大值' : '极小值', { dy: k > 0 ? -20 : 20, al: 'c', c: 'main', size: 18 });
    }
  };

  /* 内部最值点是极值点：把右端点拖过山顶，看它还算不算 */
  const im = herm([[0, .75, .7], [.55, 1.05, .35], [2.05, 2.55, 0], [3.2, 1.35, -.5], [4.4, 1.2, .3]]), IA = .55, IX = 2.05;
  F['prop-s31-interior-max'] = {
    view: { x: [-.05, 4.45], y: [-.62, 3.3] },
    base: { b: 3.1, win: 1, lev: 1, flip: 1, seg: 0 },
    grab: { p: 'b', at: v => [v.b, 0], range: [1.15, 4.1], wide: true },
    scenes: {
      cut: { from: { b: 2.6 }, p: {}, ms: 1100, drag: true, say: '把 $b$ 往左拖过山顶试试', read: v => (v.b > IX + .02 ? '最高点在里面，左右都有点可比' : '最高点成了端点，右边没有点，不算极大值点') },
      s0: { from: { win: 0 }, p: { lev: 0 }, ms: 900, say: '$x_0$ 在里面，两边都放得下 δ' },
      s1: { p: { seg: 1 }, say: '整段最高，当然也是窗口里最高' },
      s2: { p: { seg: 1, flip: -1 }, ms: 1100, say: '最低点一模一样，上下翻过来看' }
    },
    at: { stmt: 'cut', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    draw(g, v, H) {
      const f = x => 1.85 + v.flip * (im(x) - 1.85) - .2 * (1 - v.flip) / 2, b = v.b, inn = b > IX + .02, x = inn ? IX : b, y = f(x), d = Math.min(IX - IA, b - IX);
      if (inn) H.strip(g, x - d, x + d, { c: 'sec', fill: .15 * v.win }); else H.strip(g, b, g.x1, { c: 'muted', fill: .16 });
      H.axis(g, { marks: [[IA, 'a']] });
      H.fn(g, f, { from: .02, to: 4.42, w: 1.6, c: 'muted', a: .55 }); H.fn(g, f, { from: IA, to: b, w: 3.2 });
      H.seg(g, IA, 0, b, 0, { c: 'ink', w: 3.4 });
      if (inn) H.fn(g, f, { from: x - d, to: x + d, w: 5.4, a: v.seg });
      H.seg(g, IA, y, b, y, { c: inn ? 'main' : 'ink2', dash: true, a: v.lev });
      H.seg(g, x, y, x, 0, { c: inn ? 'main' : 'ink2', dash: true });
      H.dot(g, IA, 0, { r: 5 }); H.dot(g, b, 0, { r: H.pin ? 5 : 8.5 }); H.dot(g, x, y, { r: 7, c: inn ? 'main' : 'ink' });
      H.t(g, b, 0, inn ? 'b' : 'b = x_0', { dy: 19, al: 'c' });
      if (inn) { H.t(g, x, 0, 'x_0', { dy: 17, al: 'c', c: 'main' }); const q = Math.min(1, v.win); H.arrow(g, x + .08, .17, x + d * q, .17, { c: 'sec', w: 1.6, z: 7, a: v.win }); H.arrow(g, x - .08, .17, x - d * q, .17, { c: 'sec', w: 1.6, z: 7, a: v.win }); H.t(g, x + d, .17, 'δ', { dx: -16, dy: -13, c: 'sec', a: v.win }); }
      H.t(g, x, y, inn ? (v.flip > 0 ? '最大值，也是极大值' : '最小值，也是极小值') : '最大值，右边没人可比', { dy: v.flip > 0 ? -20 : 20, dx: inn ? 0 : -8, al: 'c', c: inn ? 'main' : 'ink', size: 17, a: v.lev * Math.min(1, Math.abs(v.flip) * 2 - 1) });
    }
  };

  /* 费马引理：左边的割线往上爬，右边的往下掉，两条一起放平 */
  const FX = 1.75, fh = herm([[0, .3, 1.2], [FX, 2.2, 0], [3.15, 1.4, 0], [4.3, 2.55, 1.5]]);
  F['thm-fermat'] = {
    view: { x: [-.1, 4.5], y: [-.62, 3.3] },
    shapes: {
      hill: { xy: t => [4.3 * t, fh(4.3 * t)] }, dale: { xy: t => [4.3 * t, 3.1 - fh(4.3 * t)] },
      vee: { xy: t => [.02 + 4.2 * t, Math.abs(.02 + 4.2 * t - FX)] },
      half: { xy: t => [.55 + 2 * t, 2 * t] },
      line: { xy: t => [.35 + 3.1 * t, 1.35 + .35 + 3.1 * t - FX] }
    },
    base: { xc: FX, h: 1, L: 1, R: 1, num: 1, tan: 0, eq: 0, ay: 0, win: 0, ghost: 0, gs: 1, corner: 0, none: 0, thru: 0, name: 1 },
    grab: { p: 'h', at: (v, H) => (v.R > .5 ? [v.xc + v.h, H.f(v.xc + v.h)] : [v.xc - v.h, H.f(v.xc - v.h)]), range: [.06, 1.35], set: (x, y, v) => Math.abs(x - v.xc) },
    scenes: {
      lean: { shape: 'hill', from: { h: 1.25 }, p: { h: .8, tan: 1, eq: 1 }, ms: 1300, drag: true, say: '把右边的点拖向 $x_0$，两条割线一起放平' },
      s0: { shape: 'hill', p: { h: .55, win: 1, num: 0, L: 0 }, say: '窗口里没有一个点高过 $f(x_0)$' },
      s1: { shape: 'hill', from: { ghost: 0, gs: 0 }, p: { L: 0, R: 0, win: 1, ghost: 1, gs: 1 }, ms: 1100, say: '斜率若为正，右边紧挨着的点就会更高' },
      s2: { shape: 'hill', from: { gs: 1 }, p: { L: 0, R: 0, win: 1, ghost: 1, gs: -1 }, ms: 900, say: '斜率若为负，左边紧挨着的点就会更高' },
      s2z: { shape: 'hill', from: { gs: -1 }, p: { L: 0, R: 0, win: 1, tan: 1, eq: 1 }, ms: 900, say: '两种都不行，只剩下平的' },
      s2all: { seq: ['s2', 's2z'], dwell: 2200 },
      s3: { shape: 'dale', p: { L: 0, R: 0, win: 1, tan: 1, eq: 1 }, ms: 1200, say: '上下翻过来，最低点也一样' },
      noDiff: { shape: 'vee', p: { corner: 1, h: 1 }, drag: true, say: '两条割线一条 −1 一条 1，拖多近都不放平' },
      noSide: { shape: 'half', p: { xc: 2.55, R: 0, h: 1.2, none: 1 }, drag: true, say: '只有左边有点，没人把斜率压下来' },
      noExt: { shape: 'line', p: { ay: 1.35, h: 1, thru: 1 }, drag: true, say: '左边低右边高，斜率一直是 1' }
    },
    at: { stmt: 'lean', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2all', 'step-3': 's3' },
    conds: [
      { scene: 'noDiff', breaks: 'step-0', why: '差商左边恒为 $-1$，右边恒为 $1$，极限不存在，第一步要用的 $f\'(x_0)$ 就没有。' },
      { scene: 'noSide', breaks: 'step-1', why: '这一步要在 $x_0$ 右边取一个点来制造矛盾，$1$ 的右边一个点也没有。' },
      { scene: 'noExt', breaks: 'step-0', why: '第一步要一个窗口，里面全都不高过 $f(0)$。这里 $0$ 右边的点个个更高。' }
    ],
    draw(g, v, H) {
      const x = v.xc, y = H.f(x), m = H.mix, w = .75;
      if (v.win > .01) H.strip(g, x - w, x + w, { c: 'sec', fill: .15 * v.win });
      if (v.none > .01) { H.strip(g, x, g.x1, { c: 'bad', fill: .14 * v.none }); H.t(g, (x + g.x1) / 2, 1.2, '这边没有点', { c: 'bad', al: 'c', a: v.none }); }
      H.axis(g, { y: v.ay, marks: v.none > .5 ? [[.55, '0'], [x, '1']] : v.corner > .5 ? [[x, '0']] : v.thru > .5 ? [] : [[x, 'x_0', v.tan > .5 ? 'main' : 'ink']] });
      if (v.thru > .5) H.t(g, x, v.ay, '0', { dy: 17, dx: 9, c: 'ink2', a: m });
      H.seg(g, x - w, y, x + w, y, { c: 'ink2', dash: true, a: v.win * (1 - v.tan) });
      H.curve(g, { a: v.L || v.R || v.tan > .5 ? 1 : .9 });
      H.seg(g, x, y, x, v.ay, { c: v.tan > .5 ? 'main' : 'ink2', dash: true, a: 1 - v.thru });
      [-1, 1].forEach(s => {
        const a = s < 0 ? v.L : v.R; if (a < .01) return; const q = clamp(x + s * v.h, H.x0, H.x1), yq = H.f(q), k = (yq - y) / (q - x), c = s < 0 ? 'sec' : 'third', kx = g.X(1) - g.X(0), ky = g.Y(0) - g.Y(1), L = Math.max(Math.abs(q - x), 78 / Math.hypot(kx, k * ky)) * 1.12;
        H.seg(g, x, y, x + s * L, y + k * s * L, { c, w: 2.6, a }); H.dot(g, q, yq, { c, r: s > 0 || v.R < .5 ? 7.5 : 5.5, a });
        const T = H.shape === 'hill' ? [x + s * (s < 0 ? .92 : .96), y - (s < 0 ? .3 : .22), 0, 0] : [q, yq, s * 14, v.corner > .5 || s > 0 ? 15 : -12];
        H.t(g, T[0], T[1], v.num > .5 ? '斜率 ' + (H.shape === 'hill' ? H.num(k) : (k < 0 ? '−1' : '1')) : 'Q(x)', { c, al: s < 0 ? 'r' : 'l', dx: T[2], dy: T[3], size: 16, a: a * m });
      });
      if (v.ghost > .01) { const k = .95 * v.gs, s = v.gs < 0 ? -1 : 1, X = x + s * .42, Y = y + k * (X - x); H.seg(g, x - .75, y - k * .75, x + .75, y + k * .75, { c: 'third', w: 2.6, dash: [9, 6], a: v.ghost }); H.seg(g, X, Y, X, H.f(X), { c: 'third', dash: true, a: v.ghost }); H.dot(g, X, H.f(X), { r: 5, a: v.ghost }); H.dot(g, X, Y, { c: 'third', r: 6.5, hollow: true, a: v.ghost }); H.t(g, X, Y, '矛盾：不许更高', { c: 'third', al: s < 0 ? 'r' : 'l', dx: s * 14, dy: -12, size: 16, a: v.ghost * (Math.abs(v.gs) > .8 ? 1 : 0) }); }
      H.line(g, x, y, 0, { a: v.tan, w: 4 }); const dn = H.shape === 'dale';
      H.t(g, x, y, 'f′(x_0) = 0', { c: 'main', al: 'c', dy: dn ? 22 : -24, size: 18, a: v.eq * m }); if (v.win > .5 && v.eq < .5) H.t(g, x - w, y, 'f(x_0)', { al: 'r', dx: -6, dy: -2, c: 'ink2', a: v.win });
      H.dot(g, x, y, { r: 6.5, c: v.corner > .5 || v.none > .5 || v.thru > .5 ? 'bad' : v.tan > .5 ? 'main' : 'ink' });
      H.t(g, x, y, '尖角', { c: 'bad', dy: -26, al: 'c', a: v.corner * m });
    }
  };

  /* 零点计数：相邻两个零点之间夹着一个平的地方 */
  const zs = n => Array.from({ length: n }, (_, i) => .45 + 3.5 * i / (n - 1) + (n > 2 && i > 0 && i < n - 1 ? .12 * (i % 2 ? 1 : -1) : 0));
  const rootFn = n => { const z = zs(n), P = [], s = n % 2 ? 1 : -1; P.push([z[0] - .4, -s * .95, s * 2.2]); z.forEach((q, i) => { const d = s * (i % 2 ? -1 : 1), w = i < n - 1 ? z[i + 1] - q : z[i] - z[i - 1]; P.push([q, 0, d * 2.6 * 1.2 / Math.max(w, .8) * .9]); if (i < n - 1) P.push([q + w * (i % 2 ? .47 : .54), d * (1.25 - .12 * (i % 2)), 0]); }); const L = z[n - 1], e = s * (n % 2 ? 1 : -1); P.push([L + .4, e * .95, e * 2.2]); return { z, w: P.filter(p => p[2] === 0), f: herm(P), a: z[0] - .33, b: L + .33 }; };
  const RC = { 2: rootFn(2), 3: rootFn(3), 4: rootFn(4), 5: rootFn(5) };
  F['cor-s31-root-count'] = {
    view: { x: [-.02, 4.42], y: [-2, 2.05] },
    base: { n: 4, tan: 1, first: 9, mono: 0, tower: 0, row: 3 },
    scenes: {
      cnt: { from: { tan: 0 }, p: { tan: 1 }, ms: 900, knob: { p: 'n', min: 2, max: 5, step: 1, label: x => x + ' 个零点' }, say: '相邻两个零点中间，总夹着一个平的地方', read: v => Math.round(v.n) + ' 个零点，平的地方至少 ' + (Math.round(v.n) - 1) + ' 个' },
      s0: { from: { first: 0 }, p: { first: 3 }, ms: 2000, say: '每一小段两头都是 0，各用一次罗尔' },
      s1: { from: { mono: 0 }, p: { mono: 1, tan: 0 }, say: '哪儿都不平的曲线，穿过横轴至多一次' },
      s2: { from: { row: 0 }, p: { tower: 1, tan: 0, row: 3 }, ms: 2000, say: '每求一次导，零点至多少掉一个' }
    },
    at: { stmt: 'cnt', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    draw(g, v, H) {
      if (v.tower > .5) {
        const rows = [['f', [.9, 1.8, 2.75, 3.8]], ['f′', [1.38, 2.25, 3.3]], ['f″', [1.85, 2.75]], ['f‴', [2.3]]];
        rows.forEach((r, i) => { const y = 1.45 - i * .98, a = clamp(v.row - i + 1, 0, 1); H.seg(g, .6, y, 4.2, y, { c: 'muted', a: a * .8 }); H.t(g, .3, y, r[0], { al: 'c', a, c: i ? 'main' : 'ink' }); r[1].forEach((x, j) => { if (i) [0, 1].forEach(k => H.seg(g, rows[i - 1][1][j + k], y + .98, x, y, { c: 'main', dash: true, a: a * .7, w: 1.3 })); }); });
        rows.forEach((r, i) => { const y = 1.45 - i * .98, a = clamp(v.row - i + 1, 0, 1); r[1].forEach(x => H.dot(g, x, y, { r: 6, c: i ? 'main' : 'ink', a })); }); return;
      }
      if (v.mono > .5) {
        H.axis(g, { marks: [] }); H.fn(g, x => 1.1 * Math.log(.25 + x) - .75, { from: .1, to: 4.3 }); const r = Math.exp(.75 / 1.1) - .25; H.dot(g, r, 0, { r: 6.5, c: 'sec' }); H.t(g, r, 0, 'x_1', { dy: 18, dx: 12, c: 'sec', al: 'c' });
        const k = x => 1.1 / (.25 + x); [.75, 2.6, 3.7].forEach(x => H.line(g, x, 1.1 * Math.log(.25 + x) - .75, k(x), { len: 30, c: 'main' })); H.t(g, 2.0, 1.25, '没有一处是平的', { al: 'c', c: 'main', size: 16 }); return;
      }
      const R = RC[clamp(Math.round(v.n), 2, 5)]; H.axis(g, { marks: [] }); H.fn(g, R.f, { from: R.a, to: R.b, w: 3.2 });
      R.w.forEach((p, i) => { const a = v.tan * clamp(v.first - i, 0, 1), u = p[1] > 0, name = R.w.length > 1 ? 'ξ_' + (i + 1) : 'ξ'; if (v.first < 5) H.strip(g, R.z[i], R.z[i + 1], { c: 'sec', fill: .14 * a * (i % 2 ? .6 : 1) }); H.line(g, p[0], p[1], 0, { len: 34, w: 4.5, a }); H.dot(g, p[0], p[1], { r: 6, c: 'main', a }); H.t(g, p[0], p[1], name, { c: 'main', al: 'c', dy: u ? -20 : 19, a }); });
      R.z.forEach((q, i) => { H.dot(g, q, 0, { r: 6, c: 'sec' }); const up = R.f(q + .05) > 0; H.t(g, q, 0, 'x_' + (i + 1), { c: 'sec', dy: 17, dx: up ? 13 : -13, al: 'c' }); });
    }
  };

  /* 有限增量公式：Δx 多大都行，内部总有一点的切线斜率正好够用 */
  const fi = x => .3 + .2 * x + .027 * x * x * x, fiD = x => .2 + .081 * x * x, FI = 2;
  const fiXi = d => { const k = (fi(FI + d) - fi(FI)) / d; return root(x => fiD(x) - k, Math.min(FI, FI + d), Math.max(FI, FI + d)); };
  F['form-finite-increment'] = {
    view: { x: [-.05, 4.45], y: [-.62, 3.45] },
    base: { d: 2, th: 0, legs: 1, tan: 1 },
    grab: { p: 'd', at: v => [FI + v.d, fi(FI + v.d)], range: [-1.7, 2.2], set: x => { const d = x - FI; return Math.abs(d) < .5 ? (d < 0 ? -.5 : .5) : d; } },
    scenes: {
      stmt: { from: { d: 1 }, p: { d: 2 }, ms: 1300, drag: true, say: '拖右边的点，左右都行，总有一点对得上', read: v => { const x = fiXi(v.d); return '$\\Delta y=f\'(\\xi)\\,\\Delta x$，这时 $\\theta=' + ((x - FI) / v.d).toFixed(2) + '$'; } },
      pos: { p: { d: 2 }, say: '$\\Delta x>0$，在右边这段上用拉格朗日' },
      neg: { p: { d: -1.5 }, ms: 1300, say: '$\\Delta x<0$，换到左边那段，式子一样' },
      both: { seq: ['pos', 'neg'], dwell: 2000 },
      th: { from: { th: 0 }, p: { d: 2, th: 1, legs: 0 }, ms: 1200, say: 'θ 就是 ξ 走到了 Δx 的几分之几' }
    },
    at: { stmt: 'stmt', 'step-0': 'both', 'step-1': 'th' },
    draw(g, v, H) {
      const d = Math.abs(v.d) < .05 ? .05 : v.d, a = FI, b = FI + d, ya = fi(a), yb = fi(b), k = (yb - ya) / d, x = fiXi(d), y = fi(x), s = Math.sign(d);
      H.axis(g, { marks: [[a, 'x_0']] }); H.fn(g, fi, { from: .05, to: 4.35, w: 3.2 });
      H.seg(g, a, ya, b, yb, { c: 'sec', w: 2.4 });
      H.seg(g, a, ya, b, ya, { c: 'third', w: 2.2, a: v.legs }); H.seg(g, b, ya, b, yb, { c: 'third', w: 2.2, a: v.legs });
      H.seg(g, a, ya, a, 0, { dash: true }); H.seg(g, b, Math.min(ya, yb), b, 0, { dash: true });
      H.t(g, (x + b) / 2, ya, 'Δx', { c: 'third', al: 'c', dy: s > 0 ? 15 : -14, a: v.legs }); H.t(g, b, (ya + yb) / 2, 'Δy', { c: 'third', dx: s * 8, al: s > 0 ? 'l' : 'r', a: v.legs * (Math.abs(yb - ya) > .2 ? 1 : 0) });
      H.seg(g, x, y, x, 0, { c: 'main', dash: true }); H.line(g, x, y, k, { w: 4, len: 62 }); H.dot(g, x, y, { r: 6.5, c: 'main' });
      if (v.th > .01) { H.seg(g, a, 0, b, 0, { c: 'ink2', w: 5 }); H.seg(g, a, 0, a + (x - a) * v.th, 0, { c: 'main', w: 6 }); H.t(g, (a + x) / 2, 0, 'θΔx', { c: 'main', al: 'c', dy: -16, a: v.th }); }
      H.t(g, x, 0, 'ξ', { c: 'main', al: 'c', dy: 17, size: 19 });
      H.dot(g, a, ya, { r: 5.5 }); H.dot(g, b, yb, { r: H.pin ? 5.5 : 8 }); if (Math.abs(b - x) > .42) H.t(g, b, 0, 'x_0+Δx', { al: 'c', dy: 17, dx: s > 0 ? 6 : -8, c: 'ink2' });
      H.t(g, x, y, '斜率 f′(ξ)', { c: 'main', al: 'r', dx: -14, dy: -20, a: v.tan * (s > 0 ? 1 : 0), size: 16 });
    }
  };

  /* 导数恒为零就是常数：想抬高右端，中间就得有一处变斜 */
  const cantor = x => { let y = 0, w = .5; for (let i = 0; i < 26; i++) { x *= 3; if (x < 1) w /= 2; else if (x <= 2) return y + w; else { y += w; w /= 2; x -= 2; } } return y; };
  F['cor-zero-deriv'] = {
    view: { x: [-.05, 4.45], y: [-.62, 3.3] },
    base: { h: 0, m: 0, tick: 1, seg: 0, eq: 0, name: 1, ay: 0, body: 1, two: 0, off: 0, can: 0, grow: 1 },
    grab: { p: 'h', at: v => [3.9, 1.35 + v.h], range: [-1.05, 1.55], set: (x, y) => (Math.abs(y - 1.35) < .09 ? 0 : y - 1.35) },
    scenes: {
      flat: { from: { h: 1.2 }, p: { h: 0 }, ms: 1600, drag: true, say: '把右端拖高，看还能不能处处是平的', read: v => (v.h ? '两头一不等高，ξ 那里就平不了' : '处处都平，两头只能一样高') },
      s0: { p: { tick: 0, seg: 1 }, from: { seg: 0 }, say: '随便挑两点，中间整段都在 $I$ 里' },
      s1: { p: { tick: 1, seg: 1 }, from: { grow: 0 }, ms: 1200, say: '中间每一点的切线都是平的' },
      s2: { p: { tick: .35, seg: 1, eq: 1 }, say: '弦的斜率等于某处的导数，也是 0' },
      noInt: { p: { body: 0, two: 1, ay: 1.4, name: 0, tick: 0 }, say: '两段都处处是平的，中间却断着' },
      noCont: { p: { body: 0, off: 1, ay: .35, name: 0, tick: 0 }, say: '里面全是 0，左端点自己跳开了' },
      noAll: { from: { grow: 0 }, p: { body: 0, can: 1, name: 0, tick: 0, ay: .1 }, ms: 1500, say: '平台几乎占满了，它还是从 0 爬到 1' }
    },
    at: { stmt: 'flat', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [
      { scene: 'noInt', breaks: 'step-0', why: '左边取一点，右边取一点，中间夹着没有定义的 $0$，$[x_1,x_2]$ 整段就不在定义域里。' },
      { scene: 'noCont', breaks: 'step-0', why: '取 $x_1=0$，$f$ 在这个左端点断开，$[x_1,x_2]$ 上的连续性没了，后面的拉格朗日用不上。' },
      { scene: 'noAll', breaks: 'step-1', why: '取 $x_1=0$，$x_2=1$，中间总有些点康托尔函数没有导数，“$(x_1,x_2)$ 内处处导数为零”这句话写不出来。' }
    ],
    draw(g, v, H) {
      const A = .5, B = 3.9, y0 = 1.35, f = x => { const t = clamp((x - A) / (B - A), 0, 1); return y0 + v.h * t * t * (3 - 2 * t); }, k = x => { const t = (x - A) / (B - A); return v.h * 6 * t * (1 - t) / (B - A); }, xi = A + (B - A) * (.5 - Math.sqrt(1 / 12)), tilt = Math.abs(v.h) > .02;
      H.axis(g, { y: v.ay, marks: v.name > .5 ? [[A, 'x_1'], [B, 'x_2']] : [] });
      if (v.body > .01) {
        const a = v.body; if (v.seg > .01) { H.seg(g, A, 0, A + (B - A) * v.seg, 0, { c: 'sec', w: 5, a }); H.t(g, 2.2, 0, 'I', { c: 'ink2', dy: 17, a }); H.seg(g, g.x0, 0, g.x1, 0, { w: 2.4, a: a * v.seg, c: 'ink2' }); H.seg(g, A, 0, A + (B - A) * v.seg, 0, { c: 'sec', w: 5, a }); }
        H.seg(g, A, y0, A, 0, { dash: true, a }); H.seg(g, B, y0 + v.h, B, 0, { dash: true, a });
        H.fn(g, f, { from: v.seg > .5 ? .05 : A, to: v.seg > .5 ? 4.4 : B, a, w: v.eq > .5 ? 3 : 3.2 });
        for (let i = 1; i <= 6; i++) { const x = A + (B - A) * i / 7; H.line(g, x, f(x), k(x), { c: tilt ? 'sec' : 'main', w: 4.5, len: 15, a: a * v.tick * clamp(v.grow * 6 - i + 1, 0, 1) }); }
        if (tilt) { H.line(g, xi, f(xi), k(xi), { c: 'main', w: 4.5, len: 46, a }); H.dot(g, xi, f(xi), { c: 'main', r: 6.5, a }); H.t(g, xi, f(xi), 'f′(ξ) = ' + H.num(k(xi)) + ' ≠ 0', { c: 'main', al: v.h > 0 ? 'r' : 'l', dy: -26, dx: v.h > 0 ? 40 : -20, a: Math.abs(v.h) > .1 ? 1 : 0 }); } else H.t(g, 2.2, y0, v.eq > .5 ? 'f(x_1) = f(x_2)' : v.tick > .8 ? 'f′ = 0' : '', { c: 'main', al: 'c', dy: -26, size: 18, a });
        if (v.eq > .01) H.seg(g, A, y0, B, y0, { c: 'main', w: 4, a: v.eq });
        H.dot(g, A, y0, { r: 6, a }); H.dot(g, B, y0 + v.h, { r: H.pin || v.seg > .5 ? 6 : 8.5, a });
      }
      const flat = (x1, x2, y, a, n) => { H.seg(g, x1, y, x2, y, { c: 'ink', w: 3.2, a }); for (let i = 1; i <= n; i++) H.line(g, x1 + (x2 - x1) * i / (n + 1), y, 0, { len: 15, w: 4.5, a }); };
      if (v.two > .01) { const a = v.two; H.seg(g, 2.2, v.ay - 1.5, 2.2, v.ay + 1.6, { c: 'muted', w: 1.3, a: a * .8 }); flat(2.2, 4.4, v.ay + 1, a, 4); flat(0, 2.2, v.ay - 1, a, 4); H.dot(g, 2.2, v.ay + 1, { hollow: true, a }); H.dot(g, 2.2, v.ay - 1, { hollow: true, a }); H.dot(g, 2.2, v.ay, { c: 'bad', r: 5.5, hollow: true, a }); H.t(g, 2.2, v.ay, '0 不在里面', { c: 'bad', dx: 12, dy: 14, a, size: 16 }); H.t(g, 3.7, v.ay + 1, 'f = 1', { dy: -19, al: 'c', a }); H.t(g, .75, v.ay - 1, 'f = −1', { dy: -19, al: 'c', a }); }
      if (v.off > .01) { const a = v.off; flat(.6, 3.9, v.ay, a, 6); H.seg(g, .6, v.ay + .12, .6, v.ay + 2.1, { c: 'bad', dash: true, a }); H.dot(g, .6, v.ay, { hollow: true, a }); H.dot(g, 3.9, v.ay, { a }); H.dot(g, .6, v.ay + 2.1, { c: 'bad', r: 6.5, a }); H.t(g, .6, v.ay + 2.1, 'f(0) = 1', { c: 'bad', dx: 14, dy: -2, a }); H.t(g, .6, v.ay, '0', { dy: 18, al: 'c', c: 'ink2', a }); H.t(g, 3.9, v.ay, '1', { dy: 18, al: 'c', c: 'ink2', a }); H.t(g, 2.3, v.ay, 'f′ = 0', { c: 'main', al: 'c', dy: -22, a }); }
      if (v.can > .01) { const a = v.can, X = x => .45 + 3.5 * x, Y = y => v.ay + 2.75 * y; H.par(g, t => [X(t), Y(cantor(t))], { a, n: 729, w: 2.6 }); [[1 / 3, 2 / 3], [1 / 9, 2 / 9], [7 / 9, 8 / 9], [1 / 27, 2 / 27], [7 / 27, 8 / 27], [19 / 27, 20 / 27], [25 / 27, 26 / 27]].forEach((p, i) => H.seg(g, X(p[0]), Y(cantor((p[0] + p[1]) / 2)), X(p[0] + (p[1] - p[0]) * v.grow), Y(cantor((p[0] + p[1]) / 2)), { c: 'main', w: 5, a: a * v.grow })); H.dot(g, X(0), Y(0), { c: 'bad', r: 6, a }); H.dot(g, X(1), Y(1), { c: 'bad', r: 6, a }); H.t(g, X(0), Y(0), '0', { c: 'bad', dy: 17, al: 'c', a }); H.t(g, X(1), Y(1), '1', { c: 'bad', dy: -3, dx: 14, a }); H.t(g, X(.5), Y(.5), '这些地方 f′ = 0', { c: 'main', al: 'c', dy: 24, size: 16, a }); }
    }
  };

  /* 导数相等只差常数：同一个 x 上两条切线永远平行 */
  const ga = x => .62 + .06 * x + .32 * S(1.9 * x - .5), gaD = D(ga), GC = 1.55;
  F['cor-equal-deriv'] = {
    view: { x: [-.05, 4.45], y: [-.62, 3.3] },
    base: { x: 1, rungs: 1, tan: 1, h: 0, flat: 0, both: 1 },
    grab: { p: 'x', at: v => [v.x, ga(v.x) + GC], range: [.35, 4.05], wide: true },
    scenes: {
      run: { from: { x: 3.9 }, p: { x: 1 }, ms: 2200, drag: true, say: '拖动切点，两条切线一直平行', read: (v, H) => '斜率都是 ' + H.num(gaD(v.x)) + '，竖着量还是差 $C$' },
      s0: { from: { h: 0 }, p: { x: 1.75, h: 1, rungs: 0, both: .55 }, ms: 900, say: '上下相减得到 $h$，斜率一减成了 0' },
      s1: { p: { x: 2.2, h: 1, flat: 1, both: .55, rungs: .6 }, ms: 1200, say: '$h$ 处处是平的，所以就是一条水平线' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1' },
    draw(g, v, H) {
      const f = x => ga(x) + GC, x = v.x, k = gaD(x); H.axis(g, { marks: [] });
      for (let i = 0; i <= 10; i++) { const q = .25 + i * .39; H.seg(g, q, ga(q), q, f(q), { c: 'sec', w: 1.4, dash: [3, 5], a: v.rungs * .75 }); }
      H.fn(g, ga, { from: .1, to: 4.3, a: v.both }); H.fn(g, f, { from: .1, to: 4.3, a: v.both });
      H.t(g, 3.1, f(3.1), 'f(x)', { al: 'c', dy: -21, a: v.both }); H.t(g, 3.3, ga(3.3), 'g(x)', { al: 'c', dy: 21, a: v.both });
      if (v.h > .01) { H.seg(g, .1, GC, 4.3, GC, { c: v.flat > .5 ? 'main' : 'third', w: v.flat > .5 ? 4 : 3, a: v.h }); H.t(g, .22, GC, v.flat > .5 ? 'h = C' : 'h = f − g', { c: v.flat > .5 ? 'main' : 'third', dy: -16, a: v.h }); H.line(g, x, GC, 0, { len: 34, a: v.h * (1 - v.flat), w: 4.5 }); H.dot(g, x, GC, { r: 6, c: 'main', a: v.h }); H.seg(g, x, ga(x), x, f(x), { dash: true, a: v.h * .8 }); }
      else { H.seg(g, x, ga(x), x, f(x), { c: 'sec', w: 2.6 }); H.t(g, x, (ga(x) + f(x)) / 2, 'C', { c: 'sec', dx: 9 }); }
      [ga, f].forEach(q => { H.line(g, x, q(x), k, { len: 46, w: 4, a: v.tan * (v.flat > .5 ? .5 : 1) }); H.dot(g, x, q(x), { c: 'main', r: q === f && !H.pin ? 8 : 6, a: v.flat > .5 ? .6 : 1 }); });
    }
  };

  /* 柯西中值定理：参数曲线上的点 (g(x), f(x))，总有一刻走的方向和弦平行 */
  const cg0 = t => t + .28 * S(2.2 * t), CA = [.45, .72], CSX = 3.5 / cg0(1), CY = t => .75 * t + 1.75 * S(PI * t) * (1 - .15 * t);
  const CV = { // 每条曲线：t 从 0 到 1 的点、两端
    main: { p: t => [CA[0] + CSX * cg0(t), CA[1] + CY(t)] },
    fold: { p: t => [.75 + 2.55 * S(PI * Math.pow(t, 1.12)), .7 + 1.95 * t] },
    jump: { p: t => [.7 + 2.9 * t * t, .35], end: [3.6, 2.75] },
    vee: { p: t => { const u = 2 * t - 1; return [2.2 + .92 * (u * u * u + u), .55 + 1.75 * Math.abs(u)]; } },
    cusp: { p: t => { const u = 2 * t - 1; return [2.2 + 1.75 * u * u * u, .55 + 1.75 * u * u]; } }
  };
  const cvEnd = n => CV[n].end || CV[n].p(1), cvK = n => { const a = CV[n].p(0), b = cvEnd(n); return (b[1] - a[1]) / (b[0] - a[0]); };
  const cvV = (n, t) => { const h = 1e-4, a = CV[n].p(clamp(t - h, 0, 1)), b = CV[n].p(clamp(t + h, 0, 1)), w = clamp(t + h, 0, 1) - clamp(t - h, 0, 1); return [(b[0] - a[0]) / w, (b[1] - a[1]) / w]; };
  const CK = cvK('main'), CXI = root(t => { const q = cvV('main', t); return q[1] - CK * q[0]; }, .1, .9), CETA = root(t => cvV('fold', t)[0], .2, .8);
  F['thm-cauchy-mvt'] = {
    view: { x: [0, 4.4], y: [-.1, 3.4] },
    shapes: Object.fromEntries(Object.keys(CV).map(n => [n, { xy: CV[n].p }])),
    base: { t: CXI, vel: 1, chord: 1, hat: 0, phi: 0, name: 1, eta: 0, bad: 0, far: 0 },
    grab: {
      p: 't', at: (v, H) => CV[H.shape].p(v.t), range: [.004, .996], set: (x, y, v, H) => {
        let b = 0, m = 1e9; for (let i = 0; i <= 400; i++) { const q = CV[H.shape].p(i / 400), d = (q[0] - x) ** 2 + 1.2 * (q[1] - y) ** 2; if (d < m) { m = d; b = i / 400; } }
        return H.shape === 'main' && Math.abs(b - CXI) < .02 ? CXI : (H.shape === 'vee' || H.shape === 'cusp') && Math.abs(b - .5) < .02 ? .5 : b;
      }
    },
    scenes: {
      run: { shape: 'main', from: { t: .04 }, p: { t: CXI }, ms: 2200, drag: true, say: '拖着点走，找方向和弦平行的一刻', read: v => (v.t === CXI ? '方向和弦平行，两个比值相等' : '这一刻的方向和弦还没对上') },
      s0: { shape: 'fold', from: { t: .05 }, p: { t: CETA, eta: 1, name: 0 }, ms: 1900, say: '$g$ 两头若相等，就得掉头，掉头时 $g\'=0$' },
      s1: { shape: 'main', from: { hat: 0 }, p: { hat: 1, vel: 0, t: CXI, phi: 1 }, ms: 1000, say: '曲线到弦的竖直距离叫 φ，两头都是 0' },
      s2: { shape: 'main', from: { t: .12 }, p: { hat: .45, t: CXI, far: 1 }, ms: 1600, say: 'φ 最大的那一刻，方向正好平行于弦' },
      noCont: { shape: 'jump', from: { t: .1 }, p: { t: .62, bad: 1, name: 0 }, ms: 1500, drag: true, say: '一路横着走，最后一下才跳上去' },
      noDiff: { shape: 'vee', from: { t: .1 }, p: { t: .5, bad: 2, name: 0 }, ms: 1500, drag: true, say: '弦是平的，曲线到尖角处突然拐弯' },
      noZero: { shape: 'cusp', from: { t: .1 }, p: { t: .5, bad: 3, name: 0 }, ms: 1500, drag: true, say: '走到尖点速度是 0，说不出方向' }
    },
    at: { stmt: 'run', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2' },
    conds: [
      { scene: 'noCont', breaks: 'step-1', why: '$f$ 在 $1$ 处跳了一下，φ 跟着断开，“φ 在 $[a,b]$ 上连续”写不下去。' },
      { scene: 'noDiff', breaks: 'step-1', why: '$f=|x|$ 在 $0$ 处没有导数，φ 在那里也没有，“φ 在 $(a,b)$ 内可导”写不下去。' },
      { scene: 'noZero', breaks: 'step-2', why: '$g(1)\\ne g(-1)$，第一步还过得去。罗尔给出的 ξ 正好是 $0$，这时 $g\'(0)=0$，最后那一下除不过去。' }
    ],
    draw(g, v, H) {
      const n = H.shape, C = CV[n], a = C.p(0), b = cvEnd(n), k = cvK(n), m = H.mix, t = clamp(v.t, 0, 1), q = C.p(t), w = cvV(n, t), L = x => a[1] + k * (x - a[0]), sp = Math.hypot(w[0], w[1]), hit = n === 'main' && Math.abs(t - CXI) < .004;
      H.axis(g, { y: .12, marks: [] }); H.yaxis(g, { x: .18 }); H.t(g, 4.4, .12, 'g(x)', { al: 'r', dx: -6, dy: -14, c: 'ink2' }); H.t(g, .18, 3.4, 'f(x)', { dx: 8, dy: 12, c: 'ink2' });
      if (v.hat > .01) for (let i = 1; i < 34; i++) { const p = C.p(i / 34); H.seg(g, p[0], p[1], p[0], L(p[0]), { c: 'third', w: 1.5, a: v.hat * .6 * m }); }
      if (n !== 'fold') H.seg(g, a[0], a[1], b[0], b[1], { c: 'sec', w: 2.6, a: v.chord * m }); else { H.seg(g, a[0], .12, a[0], 3.1, { c: 'sec', w: 2, dash: true, a: v.eta }); H.t(g, a[0], 3.1, 'g(a) = g(b)', { c: 'sec', dx: 10, dy: 2, a: v.eta }); }
      H.curve(g, { w: 3.2 });
      H.dot(g, a[0], a[1], { r: 5.5, a: m });
      if (v.bad > .5 && v.bad < 1.5) { H.dot(g, C.p(1)[0], C.p(1)[1], { hollow: true, a: m }); H.dot(g, b[0], b[1], { c: 'bad', r: 6.5, a: m }); H.seg(g, b[0], .47, b[0], b[1] - .1, { c: 'bad', dash: true, a: m }); H.t(g, 2.1, L(2.1), '弦，斜率 1', { c: 'sec', al: 'r', dx: -12, dy: -10, size: 16, a: m }); } else H.dot(g, b[0], b[1], { r: 5.5, a: m });
      if (v.name > .01) { H.t(g, a[0], a[1], 'x = a', { dx: 9, dy: 15, a: v.name * m }); H.t(g, b[0], b[1], 'x = b', { dx: 2, dy: 20, al: 'c', a: v.name * m }); }
      if (v.vel > .01 && m > .9) {
        const kx = g.X(1) - g.X(0), ky = g.Y(0) - g.Y(1), z = Math.hypot(w[0] * kx, w[1] * ky), len = z < 40 ? z * 1.2 : 66, c = hit || v.eta > .5 && Math.abs(t - CETA) < .01 ? 'main' : 'ink'; let atEnd = v.bad > 1.5 && Math.abs(t - .5) < .004;
        if (!atEnd) { const ux = w[0] / z * len, uy = w[1] / z * len; if (hit) H.seg(g, q[0] - ux * .9, q[1] - uy * .9, q[0], q[1], { c, w: 3.4 }); H.arrow(g, q[0], q[1], q[0] + ux, q[1] + uy, { c: c === 'ink' ? 'third' : c, w: 3.4, z: 11 }); }
        H.dot(g, q[0], q[1], { r: 7.5, c: atEnd ? 'bad' : c });
        if (hit) H.t(g, q[0], q[1], 'x = ξ', { c: 'main', al: 'c', dy: -21, dx: -14, size: 18 });
        if (v.eta > .5 && c === 'main') H.t(g, q[0], q[1], 'g′(η) = 0', { c: 'main', dx: 14, dy: 2 });
        if (atEnd) H.t(g, q[0], q[1], v.bad > 2.5 ? '速度是 0' : '尖角，没有方向', { c: 'bad', al: v.bad > 2.5 ? 'l' : 'l', dx: 16, dy: 2, size: 16 });
        if (n === 'jump') H.t(g, q[0], q[1], '方向一直是水平的', { al: 'c', dy: -20, dx: 10, size: 16 });
        if (n === 'vee' && !atEnd || n === 'cusp' && !atEnd) H.t(g, q[0], q[1], '斜率 ' + H.num(w[1] / w[0] * (n === 'vee' ? .92 / 1.75 : 1)), { dy: 16, dx: t < .5 ? -12 : 12, al: t < .5 ? 'r' : 'l', size: 16 });
      }
      if (n === 'vee' || n === 'cusp') H.t(g, 2.2, a[1], '弦，斜率 0', { c: 'sec', al: 'c', dy: -16, size: 16, a: m });
      if (v.phi > .01) { const p = C.p(CXI); H.seg(g, p[0], p[1], p[0], L(p[0]), { c: 'third', w: 3, a: v.phi * m }); H.t(g, p[0], (p[1] + L(p[0])) / 2, 'φ', { c: 'third', dx: 10, size: 19, a: v.phi * m }); }
    }
  };

  /* 达布定理：斜率为 C 的尺子从下往上托，先碰到的那一点切线斜率就是 C */
  const da = .5, db = 3.9, df = x => .72 + .4 * (x - 2.05) * (x - 2.05) + .06 * S(3.4 * x + .3), dfD = D(df), dA = dfD(da), dB = dfD(db);
  const dXi = C => clamp(root(x => dfD(x) - C, da, db), da, db);
  F['thm-darboux'] = {
    view: { x: [-.05, 4.45], y: [-.62, 3.3] },
    base: { C: .5, lift: 1, sh: 0, ends: 1, rule: 1, touch: 1, fan: 0, downA: 0, upB: 0, low: 0 },
    scenes: {
      push: { from: { lift: 0, touch: 0 }, p: {}, ms: 1500, knob: { p: 'C', min: -1.1, max: 1.3, step: .05, label: (x, v) => 'C = ' + x.toFixed(2).replace('-', '−') }, say: '拉 $C$，尺子托到哪里，哪里斜率就是 $C$', read: (v, H) => '斜率 ' + H.num(v.C) + ' 的尺子，在 ξ 处贴住曲线' },
      s0: { p: { rule: 0, touch: 0, fan: 1 }, say: '$C$ 夹在两头的斜率中间' },
      s1: { from: { sh: 0 }, p: { sh: 1, rule: 0, touch: 0 }, ms: 1400, say: '减去 $Cx$，左头朝下，右头朝上' },
      s2: { from: { lift: 0, touch: 0 }, p: { sh: 1, low: 1 }, ms: 1300, say: '$F$ 连续，最低点一定碰得到' },
      s3: { from: { downA: 0 }, p: { sh: 1, rule: 0, touch: 0, downA: 1 }, say: '从 $a$ 往右一走就更低，最低点不在 $a$' },
      s4: { from: { upB: 0 }, p: { sh: 1, rule: 0, touch: 0, upB: 1 }, say: '$b$ 左边紧挨着的更低，也不在 $b$' },
      s5a: { p: { sh: 1, low: 2 }, say: '最低点在里面，$F$ 在那里是平的' },
      s5b: { p: { sh: 0 }, ms: 1500, say: '把 $Cx$ 加回来，$f$ 在 ξ 的斜率就是 $C$' },
      s5: { seq: ['s5a', 's5b'], dwell: 2000 }
    },
    at: { stmt: 'push', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3', 'step-4': 's4', 'step-5': 's5' },
    draw(g, v, H) {
      const C = v.C, c = C * v.sh, mid = 2.2, f = x => df(x) - c * (x - mid), xi = dXi(C), y = f(xi), k = C - c, F1 = v.sh > .5;
      H.axis(g, { marks: v.touch > .5 && xi - da < .22 || v.touch > .5 && db - xi < .22 ? [] : [[da, 'a'], [db, 'b']] });
      H.seg(g, da, f(da), da, 0, { dash: true }); H.seg(g, db, f(db), db, 0, { dash: true });
      H.fn(g, f, { from: da, to: db, w: 3.2 }); H.t(g, F1 ? 1.75 : .98, f(F1 ? 1.75 : .98), F1 ? 'F = f − Cx' : 'f(x)', { dx: 9, dy: F1 ? -17 : -13, a: Math.abs(v.sh - .5) * 2 * (F1 || v.touch < .5 || xi > 1.75 ? 1 : 0) * (1 - v.fan) * (1 - v.upB) * (v.rule > .5 && F1 ? 0 : 1) });
      [[da, dA, 1], [db, dB, -1]].forEach(e => { const q = e[1] - c, kx = g.X(1) - g.X(0), ky = g.Y(0) - g.Y(1), L = 40 / Math.hypot(kx, q * ky); H.seg(g, e[0] - L, f(e[0]) - q * L, e[0] + L, f(e[0]) + q * L, { c: 'sec', w: 3, a: v.ends }); });
      H.dot(g, da, f(da), { r: 5.5 }); H.dot(g, db, f(db), { r: 5.5 });
      if (v.fan > .01) { const X = mid, Y = 1.75, L = .78; [[dA, 'sec'], [dB, 'sec'], [C, 'main']].forEach(q => { const z = L / Math.hypot(1, q[0] * .62); H.seg(g, X - z, Y - q[0] * z * .8, X + z, Y + q[0] * z * .8, { c: q[1], w: q[1] === 'main' ? 4 : 2.4, a: v.fan }); }); H.t(g, X + .72, Y + C * .72 * .8, 'C', { c: 'main', dx: 8, dy: 0, a: v.fan }); H.dot(g, X, Y, { r: 4.5, a: v.fan }); }
      if (v.downA > .01) { const e = da + .5; H.fn(g, f, { from: da, to: e, c: 'main', w: 5.5, a: v.downA }); H.seg(g, da, f(da), da + 1.1, f(da), { c: 'main', dash: true, a: v.downA }); H.t(g, da + .3, f(da), '这段都比 F(a) 低', { c: 'main', dx: 12, dy: 17, size: 16, a: v.downA }); H.dot(g, da, f(da), { r: 6.5, c: 'main', a: v.downA }); }
      if (v.upB > .01) { const e = db - .5; H.fn(g, f, { from: e, to: db, c: 'main', w: 5.5, a: v.upB }); H.seg(g, db - 1.1, f(db), db, f(db), { c: 'main', dash: true, a: v.upB }); H.t(g, db, f(db), '这段都比 F(b) 低', { c: 'main', al: 'r', dx: -14, dy: -17, size: 16, a: v.upB }); H.dot(g, db, f(db), { r: 6.5, c: 'main', a: v.upB }); }
      if (v.rule > .01) { const Y = y - (1 - v.lift) * 1.1, w = Math.min(1.5, 118 / Math.hypot(g.X(1) - g.X(0), k * (g.Y(0) - g.Y(1)))); H.seg(g, xi - w, Y - k * w, xi + w, Y + k * w, { c: 'main', w: 4, a: v.rule }); H.seg(g, xi, Y, xi, 0, { c: 'main', dash: true, a: v.touch }); H.dot(g, xi, y, { c: 'main', r: 7, a: v.touch }); H.t(g, xi, 0, 'ξ', { c: 'main', dy: 17, al: 'c', size: 19, a: v.touch }); H.t(g, xi, y, v.low > 1.5 ? 'F′(ξ) = 0' : v.low > .5 ? '最低点' : 'f′(ξ) = C', { c: 'main', al: 'c', dy: -28, dx: k > .3 ? -30 : k < -.3 ? 30 : 0, a: v.touch, size: 18 }); }
      if (!v.sh && v.ends > .5 && !(v.fan > .5)) { H.t(g, da, f(da), '斜率 f′_+(a)', { c: 'sec', dx: 14, dy: -20, size: 16 }); H.t(g, db, f(db), '斜率 f′_−(b)', { c: 'sec', al: 'r', dx: -14, dy: -20, size: 16 }); }
      if (v.sh > .9 && v.rule < .5 && v.downA < .5 && v.upB < .5) { H.t(g, da, f(da), '斜率为负', { c: 'sec', dx: 16, dy: -12, size: 16 }); H.t(g, db, f(db), '斜率为正', { c: 'sec', al: 'r', dx: -14, dy: -12, size: 16 }); }
    }
  };

  /* 导数极限定理：x 往 x_0 走，ξ 夹在中间被逼着一起过去 */
  const X0 = 2.2, DL = {
    main: { u: 1, w: 1, y: 1.5, f: u => .42 * u + .2 * u * u, d: u => .42 + .4 * u },
    atan: { u: 1.1, w: .95, y: 1.45, f: u => u ? Math.atan(1 / u) : 0, d: u => -1 / (1 + u * u) },
    osc: { u: 5, w: 4.1, y: 1.4, f: u => u ? u * S(1 / u) : 0, d: u => S(1 / u) - Math.cos(1 / u) / u },
    cube: { u: 1.5, w: 1.2, y: 1.45, f: u => Math.cbrt(u), d: u => 1 / 3 / Math.cbrt(u * u) }
  };
  F['thm-deriv-limit'] = {
    view: { x: [-.05, 4.45], y: [-.62, 3.4] },
    base: { x: 1.65, kind: 0, chord: 1, xi: 1, wedge: 0, win: 0, t0: 0, fan: 0, rd: 1 },
    grab: { p: 'x', at: v => { const q = DL[['main', 'atan', 'osc', 'cube'][Math.round(v.kind)]]; return [X0 + v.x, q.y + q.w * q.f(v.x / q.u)]; }, range: [-1.9, 1.95], set: x => { const u = x - X0; return Math.abs(u) < .07 ? (u < 0 ? -.07 : .07) : u; } },
    scenes: {
      go: { from: { x: 1.95 }, p: { x: 1.2 }, ms: 1500, drag: true, say: '把 $x$ 拖向 $x_0$，ξ 夹在中间跟着过去', read: (v, H) => '差商等于 $f\'(\\xi)$，现在是 ' + H.num(.42 + .2 * v.x) },
      s0: { p: { x: 1.2, chord: 0, xi: 0, win: 1, wedge: 1, fan: 1, rd: 0 }, say: '窗口里每条切线的斜率都离 $A$ 不到 ε' },
      s1: { from: { x: 1.1 }, p: { x: .8, win: 1, wedge: 1, rd: 0 }, ms: 1000, say: '差商等于某个 $f\'(\\xi)$，也离 $A$ 不到 ε' },
      s2: { p: { x: -.8, win: -1, wedge: -1, rd: 0 }, ms: 1200, say: '左边照样来一遍' },
      s3: { p: { x: .1, chord: 0, xi: 0, t0: 1, rd: 0 }, ms: 1000, say: '左右两个单侧导数都是 $A$，合成一个' },
      noCont: { from: { x: 1.7 }, p: { kind: 1, x: .55, xi: 0 }, ms: 1300, drag: true, say: '两边斜率都趋于 −1，曲线却在 0 处跳了' },
      noLim: { from: { x: 1.7 }, p: { kind: 2, x: .62, xi: 0 }, ms: 1300, drag: true, say: '越靠近 0 摆得越凶，差商定不下来' },
      noFin: { from: { x: 1.7 }, p: { kind: 3, x: .3, xi: 0 }, ms: 1300, drag: true, say: '越靠近 0 切线越陡，最后竖了起来' }
    },
    at: { stmt: 'go', 'step-0': 's0', 'step-1': 's1', 'step-2': 's2', 'step-3': 's3' },
    conds: [
      { scene: 'noCont', breaks: 'step-1', why: '在 $[0,x]$ 上用拉格朗日，要求左端点连续，这个 $f$ 正好在 $0$ 处断开。' },
      { scene: 'noLim', breaks: 'step-0', why: '第一句就要极限 $A$。这里 $f\'(x)=\\sin\\frac1x-\\frac1x\\cos\\frac1x$ 来回摆，没有 $A$ 可用。' },
      { scene: 'noFin', breaks: 'step-0', why: '极限是 $+\\infty$，“$|f\'(t)-A|<\\varepsilon$”里的 $A$ 不是一个数，这句话写不出来。' }
    ],
    draw(g, v, H) {
      const kd = Math.round(v.kind), q = DL[['main', 'atan', 'osc', 'cube'][kd]], f = x => q.y + q.w * q.f((x - X0) / q.u), sc = q.w / q.u, u = v.x / q.u, x = X0 + v.x, y0 = q.y, y = f(x), k = (y - y0) / v.x, xi = X0 + v.x / 2, A = .42;
      H.axis(g, { y: kd ? q.y : 0, marks: [] });
      if (v.win) { const s = Math.sign(v.win); H.strip(g, X0, X0 + s * 1.3, { c: 'sec', fill: .14 * Math.abs(v.win) }); }
      if (v.wedge) { const s = Math.sign(v.wedge), e = .55, L = 1.3 * s, a = Math.abs(v.wedge); H.area(g, z => y0 + (A + e) * (z - X0), X0, X0 + L, { h: z => y0 + (A - e) * (z - X0), c: 'third', fill: .17 * a }); [e, -e].forEach(z => H.seg(g, X0, y0, X0 + L, y0 + (A + z) * L, { c: 'third', w: 1.6, a })); H.t(g, X0 + L, y0 + (A + e) * L, 'A+ε', { c: 'third', al: s > 0 ? 'c' : 'r', dx: s > 0 ? -8 : -6, dy: s > 0 ? -15 : 0, size: 16, a }); H.t(g, X0 + L, y0 + (A - e) * L, 'A−ε', { c: 'third', al: s > 0 ? 'l' : 'r', dx: s * 6, size: 16, a }); }
      if (kd === 2) [1, -1].forEach(s => H.seg(g, X0 - 1.35, y0 + s * 1.35 * sc, X0 + 1.35, y0 - s * 1.35 * sc, { c: 'muted', dash: true, a: .7 }));
      if (kd === 1) { H.fn(g, f, { from: .05, to: X0 - .004 }); H.fn(g, f, { from: X0 + .004, to: 4.4 }); [1, -1].forEach(s => { H.dot(g, X0, y0 + s * q.w * PI / 2, { hollow: true, c: 'bad' }); H.t(g, X0, y0 + s * q.w * PI / 2, s > 0 ? 'π/2' : '−π/2', { c: 'bad', al: s > 0 ? 'r' : 'l', dx: -s * 12, dy: 0 }); }); H.seg(g, X0, y0 + q.w * PI / 2 - .12, X0, y0 - q.w * PI / 2 + .12, { c: 'bad', dash: true, w: 1.4 }); }
      else if (kd === 2) H.par(g, t => { const r = Math.sign(t) * t * t; return [X0 + 2 * r, r ? f(X0 + 2 * r) : y0]; }, { from: -1, to: 1, n: 2400, w: 2.2 });
      else if (kd === 3) H.par(g, t => [X0 + q.u * t * t * t, y0 + q.w * t], { from: -Math.cbrt(2.1 / q.u), to: Math.cbrt(2.2 / q.u) });
      else H.fn(g, f, { from: .05, to: 4.35 });
      const T = (z, kk, o) => H.line(g, z, f(z), kk, o);
      if (v.fan > .01) [.3, .75, 1.2].forEach(z => { const kk = A + .4 * z; T(X0 + z, kk, { c: 'main', w: 3.6, len: 26, a: v.fan }); H.seg(g, X0, y0, X0 + 1.2, y0 + kk * 1.2, { c: 'main', dash: true, w: 1.4, a: v.fan }); });
      if (kd === 0) {
        H.seg(g, X0, y0, X0, 0, { dash: true }); H.t(g, X0, 0, 'x_0', { dy: 17, al: 'c' });
        if (v.chord > .01) { H.seg(g, X0, y0, x, y, { c: 'sec', w: 2.6, a: v.chord }); H.seg(g, x, y, x, 0, { dash: true, a: v.chord }); H.t(g, x, 0, 'x', { dy: 17, al: 'c', a: Math.abs(v.x) > .42 ? v.chord : 0 }); H.seg(g, xi, f(xi), xi, 0, { c: 'main', dash: true, a: v.xi }); H.t(g, xi, 0, 'ξ', { c: 'main', dy: 17, al: 'c', size: 19, a: Math.abs(v.x) > .6 ? v.xi : 0 }); T(xi, k, { w: 4, len: 46, a: v.xi }); H.dot(g, xi, f(xi), { c: 'main', r: 6, a: v.xi }); H.dot(g, x, y, { r: H.pin ? 5.5 : 8, a: v.chord }); }
        if (v.t0 > .01) { T(X0, A, { w: 4.5, len: 90, a: v.t0 }); H.t(g, X0, y0, 'f′(x_0) = A', { c: 'main', al: 'r', dx: -14, dy: -24, size: 18, a: v.t0 }); }
        H.t(g, .2, 3.1, 'f′(ξ) = ' + H.num(k), { c: 'main', a: v.rd }); H.t(g, .2, 2.62, 'A = ' + H.num(A), { c: 'ink2', a: v.rd });
        H.dot(g, X0, y0, { r: 6, c: v.t0 > .5 ? 'main' : 'ink' });
      } else {
        const d = q.d(u), dq = q.f(u) / u; H.seg(g, X0, y0, x, y, { c: 'sec', w: 2.4 }); T(x, d * sc, { c: 'main', w: 4, len: 50 }); H.dot(g, x, y, { r: 8, c: 'main' }); H.dot(g, X0, y0, { r: 6.5, c: 'bad' });
        const R = kd === 1 ? [.15, 3.1, 'l'] : [.15, 3.1, 'l']; H.t(g, R[0], R[1], 'f′(x) = ' + H.num(d), { c: 'main', al: R[2] }); H.t(g, R[0], R[1] - .48, '差商 = ' + H.num(dq), { c: 'sec', al: R[2] });
        H.t(g, X0, y0, '0', { dy: 16, dx: kd === 1 ? -12 : kd === 3 ? 12 : 0, al: 'c', c: 'ink2', a: kd === 2 ? 0 : 1 });
      }
    }
  };

  /* 导函数没有跳跃：下面的 f′ 想跳，上面的 f 就得折个角 */
  F['cor-s31-no-jump'] = {
    view: { x: [-.05, 4.45], y: [-1.9, 3.1] }, tall: 250,
    base: { R: .75, L: -.55, one: 0 },
    scenes: {
      bend: { from: { R: -.55 }, p: { R: .75 }, ms: 1300, knob: { p: 'R', min: -.9, max: .95, step: .05, label: (x, v) => '右边的斜率 ' + x.toFixed(2).replace('-', '−') }, say: '下面一跳，上面就折个角，$x_0$ 处没了导数', read: v => (Math.abs(v.R - v.L) < .04 ? '两边接上了，$f$ 光滑，$f\'$ 也不跳' : '下面一跳，上面就折个角，$x_0$ 处没了导数') },
      s0: { p: { R: .75, one: 1 }, say: '右极限存在，就等于 $f$ 在 $x_0$ 的右导数' },
      s1: { p: { R: -.55 }, ms: 1300, say: '左右都等于 $f\'(x_0)$，只能严丝合缝' }
    },
    at: { stmt: 'bend', 'step-0': 's0', 'step-1': 's1' },
    draw(g, v, H) {
      const x0 = 2.2, y0 = 1.4, z = -.72, bend = .1, l = x => v.L + .16 * S(2.4 * (x - x0)), r = x => v.R + .16 * S(2.4 * (x - x0)), I = u => .16 * (1 - Math.cos(2.4 * u)) / 2.4, f = x => y0 + (x < x0 ? v.L : v.R) * (x - x0) + I(x - x0), ok = Math.abs(v.R - v.L) < .04, c = ok ? 'main' : 'ink';
      H.seg(g, g.x0, .2, g.x1, .2, { c: 'muted', w: 1, a: .35, dash: true }); H.seg(g, g.x0, z, g.x1, z, { w: 1.3, a: .8 }); H.seg(g, x0, f(x0), x0, -1.62, { dash: true });
      H.fn(g, f, { from: .15, to: x0, a: 1 - v.one * .65 }); H.fn(g, f, { from: x0, to: 4.3 }); H.t(g, .3, f(.3), 'f', { dx: 12, dy: -12 });
      H.fn(g, x => z + .8 * l(x), { from: .15, to: x0, c: 'sec', a: 1 - v.one * .65 }); H.fn(g, x => z + .8 * r(x), { from: x0, to: 4.3, c: 'sec' }); H.t(g, .3, z + .8 * l(.3), 'f′', { c: 'sec', dx: 0, dy: 17 });
      const yl = z + .8 * v.L, yr = z + .8 * v.R;
      if (ok) { H.dot(g, x0, yl, { c: 'main', r: 6 }); H.line(g, x0, y0, v.L, { len: 60, w: 4 }); H.dot(g, x0, y0, { c: 'main', r: 6.5 }); H.t(g, x0, y0, '光滑', { c: 'main', dx: 14, dy: -16 }); }
      else { H.seg(g, x0, yl, x0, yr, { c: 'main', w: 3, a: 1 - v.one }); H.dot(g, x0, yl, { c: 'sec', hollow: true, a: 1 - v.one }); H.dot(g, x0, yr, { c: 'sec', hollow: true }); const kx = .62; H.seg(g, x0, y0, x0 + kx, y0 + v.R * kx, { c: 'main', w: 4 }); H.seg(g, x0 - kx, y0 - v.L * kx, x0, y0, { c: 'main', w: 4, a: 1 - v.one }); H.dot(g, x0, y0, { c: 'main', r: 6.5 }); H.t(g, x0, y0, v.one > .5 ? 'f′_+(x_0) = R' : '折角', { c: 'main', al: 'c', dy: v.one > .5 ? 24 : v.R > v.L ? 21 : -21, dx: v.one > .5 ? 30 : 0 }); H.t(g, x0, yr, v.one > .5 ? 'R' : '跳', { c: 'main', al: 'r', dx: -12, dy: v.one > .5 ? 0 : 20 * Math.sign(v.R - v.L) }); }
      H.t(g, x0, -1.9, 'x_0', { dy: -4, al: 'c', c: 'ink2' });
    }
  };

  // 换“第几张图”的参数不做补间，免得中途闪过别的图
  Object.values(F['thm-deriv-limit'].scenes).forEach(s => { s.from = Object.assign({ kind: s.p && s.p.kind || 0 }, s.from); });
})();

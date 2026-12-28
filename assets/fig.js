/* fig.js: the live figure that goes with a station. It stands under the statement, answers when a condition is taken away,
   and follows the proof step by step. One file per section: content/<section>.f.js. */
(function () {
  'use strict';
  const N = 240, FIG = window.FIG = {}, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const NAME = { main: '--hi', sec: '--lo', third: '--thd', bad: '--no', ok: '--hi', hi: '--lo', lo: '--thd', no: '--no' };

  // host: element with a height; o: {pin: small pinned copy, onSay(scene)}
  FIG.mount = function (host, spec, o) {
    o = o || {}; const V = (o.pin && spec.pinView) || spec.view;
    const P = window.Plot.make(host, { x: V.x, y: V.y, height: '100%', grid: false, axes: false, equal: !!V.eq });
    const shapes = spec.shapes || {}, first = Object.keys(shapes)[0], cache = {};
    const get = n => cache[n] || (cache[n] = (() => { const s = shapes[n], X = new Float64Array(N + 1), Y = new Float64Array(N + 1); for (let i = 0; i <= N; i++) { const q = s.xy(i / N); X[i] = q[0]; Y[i] = q[1]; } return { X, Y }; })());
    const v = Object.assign({}, spec.base); let shape = first || null, cur = first ? { X: get(first).X.slice(), Y: get(first).Y.slice() } : null, mix = 1, raf = 0, timers = [], scene = {}, name = '', colors = {};
    const css = n => colors[n] || (colors[n] = getComputedStyle(P.el).getPropertyValue(n).trim());
    const F = { plot: P, v, spec, get scene() { return scene; }, get name() { return name; }, stop() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); } };

    function run(n) {
      const s = spec.scenes[n], to = Object.assign({}, spec.base, s.p || {}), shp = s.shape || shape; name = n;
      if (s.from) Object.assign(v, s.from); if (F.held) for (const k in F.held) if (s.keep !== false && to[k] !== undefined && !(s.p && k in s.p)) to[k] = F.held[k];
      const a = Object.assign({}, v), X0 = cur && cur.X.slice(), Y0 = cur && cur.Y.slice(), T = cur && get(shp), same = shp === shape;
      shape = shp; scene = s; if (!o.pin) P.el.style.touchAction = s.drag ? '' : 'pan-x pan-y'; cancelAnimationFrame(raf); if (o.onSay) o.onSay(s, n, F);
      const ms = still() ? 0 : (s.ms || 700); let t0 = 0;
      const tick = now => {
        t0 = t0 || now; const u = ms ? Math.min(1, (now - t0) / ms) : 1, e = ease(u);
        for (const k in to) v[k] = a[k] + (to[k] - a[k]) * e;
        if (cur) { const e2 = ease(Math.min(1, u * (ms > 900 ? ms / 700 : 1))); for (let i = 0; i <= N; i++) { cur.X[i] = X0[i] + (T.X[i] - X0[i]) * e2; cur.Y[i] = Y0[i] + (T.Y[i] - Y0[i]) * e2; } mix = same ? 1 : e2; }
        P.redraw(); if (u < 1) raf = requestAnimationFrame(tick);
      };
      ms ? raf = requestAnimationFrame(tick) : tick(1);
    }
    F.go = function (n) {
      F.stop(); const s = spec.scenes[n]; if (!s) return false;
      if (s.seq) { if (still()) run(s.seq[s.seq.length - 1]); else s.seq.forEach((q, i) => timers.push(setTimeout(() => run(q), i * (s.dwell || 1700)))); } else run(n);
      return true;
    };
    F.set = (k, x) => { cancelAnimationFrame(raf); v[k] = x; P.redraw(); };

    const on = q => q == null || q > .01, A = q => (q == null ? 1 : Math.max(0, Math.min(1, q)));
    const begin = (g, q) => { const c = g.ctx; c.save(); c.globalAlpha = A(q.a); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = H.col(q.c || 'ink'); c.fillStyle = H.col(q.c || 'ink'); c.lineWidth = q.w || 2.4; if (q.dash) { c.setLineDash(q.dash === true ? [5, 6] : q.dash); c.lineCap = 'butt'; } return c; };
    const H = F.H = {
      pin: !!o.pin, col: n => (n[0] === '#' || n[0] === 'r' ? n : css(NAME[n] || '--' + n)),
      // ----- the morphing curve (when the figure has shapes)
      get x0() { return cur.X[0]; }, get x1() { return cur.X[N]; }, get y0() { return cur.Y[0]; }, get y1() { return cur.Y[N]; }, get shape() { return shape; }, get mix() { return mix; },
      f(x) { const u = (x - cur.X[0]) / (cur.X[N] - cur.X[0]) * N, i = Math.max(0, Math.min(N - 1, Math.floor(u))), r = Math.max(0, Math.min(1, u - i)); return cur.Y[i] + (cur.Y[i + 1] - cur.Y[i]) * r; },
      k(x) { const d = (cur.X[N] - cur.X[0]) / N * 1.01, p = Math.min(x + d, H.x1), q = Math.max(x - d, H.x0); return (H.f(p) - H.f(q)) / (p - q); },
      slope(x) { const s = shapes[shape].slope, t = (x - H.x0) / (H.x1 - H.x0); return s && mix > .98 ? s(t) : H.k(x); },
      max() { let b = 0; for (let i = 1; i <= N; i++) if (cur.Y[i] > cur.Y[b] + 1e-9) b = i; return { x: cur.X[b], y: cur.Y[b] }; },
      min() { let b = 0; for (let i = 1; i <= N; i++) if (cur.Y[i] < cur.Y[b] - 1e-9) b = i; return { x: cur.X[b], y: cur.Y[b] }; },
      curve(g, q) { q = Object.assign({ w: 3.2 }, q); if (!on(q.a)) return; const c = begin(g, q), lift = q.map || ((x, y) => y); c.beginPath(); for (let i = 0; i <= N; i++) { const X = g.X(cur.X[i]), Y = g.Y(lift(cur.X[i], cur.Y[i])); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); c.restore(); },
      // ----- free drawing; every call takes {a: 0..1 how visible, c: colour, w: width, dash}
      fn(g, f, q) {
        q = Object.assign({ w: 3 }, q); if (!on(q.a)) return; const c = begin(g, q), x0 = q.from == null ? g.x0 : q.from, x1 = q.to == null ? g.x1 : q.to, n = Math.max(2, Math.round(Math.abs(g.X(x1) - g.X(x0)) / 1.5)); let pen = false, py = 0; c.beginPath();
        for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = f(x); if (!isFinite(y)) { pen = false; continue; } const Y = Math.max(-4000, Math.min(4000, g.Y(y))); if (pen && Math.abs(Y - py) > g.H * 1.5 && !q.steep) pen = false; pen ? c.lineTo(g.X(x), Y) : c.moveTo(g.X(x), Y); pen = true; py = Y; } c.stroke(); c.restore();
      },
      par(g, f, q) { q = Object.assign({ w: 3, from: 0, to: 1, n: 240 }, q); if (!on(q.a)) return; const c = begin(g, q); c.beginPath(); for (let i = 0; i <= q.n; i++) { const p = f(q.from + (q.to - q.from) * i / q.n); i ? c.lineTo(g.X(p[0]), g.Y(p[1])) : c.moveTo(g.X(p[0]), g.Y(p[1])); } if (q.fill) { c.globalAlpha *= q.fill; c.closePath(); c.fill(); } else c.stroke(); c.restore(); },
      seg(g, x1, y1, x2, y2, q) { q = Object.assign({ c: 'muted', w: 1.6 }, q); if (!on(q.a)) return; const c = begin(g, q); c.beginPath(); c.moveTo(g.X(x1), g.Y(y1)); c.lineTo(g.X(x2), g.Y(y2)); c.stroke(); c.restore(); },
      arrow(g, x1, y1, x2, y2, q) { q = Object.assign({ c: 'ink', w: 2 }, q); if (!on(q.a)) return; const c = begin(g, q), X = g.X(x2), Y = g.Y(y2), t = Math.atan2(Y - g.Y(y1), X - g.X(x1)), z = q.z || 9, L = Math.hypot(X - g.X(x1), Y - g.Y(y1)); if (L < 2) { c.restore(); return; } c.beginPath(); c.moveTo(g.X(x1), g.Y(y1)); c.lineTo(X - Math.cos(t) * z * .7, Y - Math.sin(t) * z * .7); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(X, Y); [-1, 1].forEach(s => c.lineTo(X - z * Math.cos(t + s * .42), Y - z * Math.sin(t + s * .42))); c.closePath(); c.fill(); c.restore(); },
      dot(g, x, y, q) { q = Object.assign({ r: 5 }, q); if (!on(q.a)) return; const c = begin(g, q), k = H.col(q.c || 'ink'); c.beginPath(); c.arc(g.X(x), g.Y(y), q.r, 0, 7); if (q.hollow) { c.fillStyle = H.col('bg'); c.fill(); c.strokeStyle = k; c.lineWidth = 2.4; c.stroke(); } else { c.fillStyle = k; c.fill(); c.strokeStyle = H.col('bg'); c.lineWidth = 2; c.stroke(); } c.restore(); },
      ring(g, x, y, r, q) { q = q || {}; if (!on(q.a)) return; const c = begin(g, q); c.beginPath(); c.ellipse(g.X(x), g.Y(y), Math.abs(g.X(x + r) - g.X(x)), Math.abs(g.Y(y + r) - g.Y(y)), 0, -(q.to == null ? 2 * Math.PI : q.to), -(q.from || 0)); if (q.fill) { c.globalAlpha *= q.fill; if (q.to != null) { c.lineTo(g.X(x), g.Y(y)); c.closePath(); } c.fill(); } else c.stroke(); c.restore(); },
      rect(g, x1, y1, x2, y2, q) { q = Object.assign({ c: 'main', fill: .2 }, q); if (!on(q.a)) return; const c = begin(g, q), X = Math.min(g.X(x1), g.X(x2)), Y = Math.min(g.Y(y1), g.Y(y2)), w = Math.abs(g.X(x2) - g.X(x1)), h = Math.abs(g.Y(y2) - g.Y(y1)); if (q.fill) { c.save(); c.globalAlpha *= q.fill; c.fillRect(X, Y, w, h); c.restore(); } if (q.w !== 0 && q.line !== false) { c.lineWidth = q.w || 1.2; c.strokeRect(X, Y, w, h); } c.restore(); },
      // the region between f and h (default 0) over [a, b]
      area(g, f, a, b, q) { q = Object.assign({ c: 'main', fill: .22 }, q); if (!on(q.a) || b === a) return; const c = begin(g, q), h = q.h || (() => 0), n = 120; c.globalAlpha *= q.fill; c.beginPath(); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; i ? c.lineTo(g.X(x), g.Y(f(x))) : c.moveTo(g.X(x), g.Y(f(x))); } for (let i = n; i >= 0; i--) { const x = a + (b - a) * i / n; c.lineTo(g.X(x), g.Y(h(x))); } c.closePath(); c.fill(); c.restore(); },
      band(g, y1, y2, q) { H.rect(g, g.x0, y1, g.x1, y2, Object.assign({ line: false, fill: .16 }, q)); }, strip(g, x1, x2, q) { H.rect(g, x1, g.y0, x2, g.y1, Object.assign({ line: false, fill: .16 }, q)); },
      // the straight line through (x, y) with slope k, len px on each side
      line(g, x, y, k, q) { q = Object.assign({ c: 'main', w: 3, len: 74 }, q); const kx = g.X(1) - g.X(0), ky = g.Y(0) - g.Y(1), L = q.len / Math.hypot(kx, k * ky); H.seg(g, x - L, y - k * L, x + L, y + k * L, q); },
      // letters come from the maths font, Chinese from the page's; "x_1" sets one subscript, "x_{12}" several, "x^2" a superscript
      t(g, x, y, s, q) {
        q = q || {}; if (!on(q.a)) return; const c = g.ctx, z = q.size || (o.pin ? 16 : 17), runs = []; s = String(s);
        for (let i = 0; i < s.length; i++) { let ch = s[i], sub = 0; if (ch === '_' || ch === '^') { sub = ch === '_' ? 1 : -1; ch = s[++i]; if (ch === '{') { const e = s.indexOf('}', i); for (const w of s.slice(i + 1, e)) add(w, sub); i = e; continue; } } add(ch, sub); }
        function add(ch, sub) { const kind = ch === '′' ? 'p' : /[⺀-鿿，。、“”！？：；]/.test(ch) ? 'h' : /[A-Za-zα-ωΑ-Ω]/.test(ch) && !q.up ? 'i' : 'r', l = runs[runs.length - 1]; if (l && l.kind === kind && l.sub === sub) l.s += ch; else runs.push({ s: ch, kind, sub }); }
        const font = r => { const m = r.sub ? z * .72 : z; return r.kind === 'p' ? z * .74 + 'px KaTeX_Main,serif' : r.kind === 'h' ? '600 ' + m * .86 + 'px ' + css('--font') : r.kind === 'i' ? 'italic ' + m * 1.06 + 'px KaTeX_Math,serif' : m * 1.02 + 'px KaTeX_Main,serif'; };
        c.save(); c.globalAlpha = A(q.a); c.textBaseline = 'alphabetic'; let w = 0; runs.forEach(r => { c.font = font(r); r.w = c.measureText(r.s).width; w += r.w + 1; });
        let X = g.X(x) + (q.dx || 0) - (q.al === 'r' ? w : q.al === 'c' ? w / 2 : 0), Y = g.Y(y) + (q.dy || 0) + z * .33;
        if (!q.free) { X = Math.max(8, Math.min(g.W - w - 8, X)); Y = Math.max(z, Math.min(g.H - 5, Y)); }
        [0, 1].forEach(k => { let p = X; runs.forEach(r => { c.font = font(r); const yy = Y + (r.sub > 0 ? z * .22 : r.sub < 0 || r.kind === 'p' ? -z * .36 : 0); if (!k) { c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = H.col('bg'); c.strokeText(r.s, p, yy); } else { c.fillStyle = H.col(q.c || 'ink'); c.fillText(r.s, p, yy); } p += r.w + 1; }); });
        c.restore();
      },
      // a bare x-axis with named marks; marks default to the two ends of the current shape
      axis(g, q) {
        q = q || {}; const y = q.y || 0; H.seg(g, g.x0, y, g.x1, y, { c: 'muted', w: 1.3, a: q.a == null ? .8 : q.a }); let m = q.marks; if (!m && cur) { const e = shapes[shape].ends || ['a', 'b']; m = [[H.x0, e[0]], [H.x1, e[1]]]; }
        (m || []).forEach(p => { H.seg(g, p[0], y - g.py * 4, p[0], y + g.py * 4, { c: 'muted', w: 1.3, a: q.a }); H.t(g, p[0], y, p[1], { dy: 17, al: 'c', c: p[2] || 'ink2', a: (q.a == null ? 1 : q.a) * (cur ? mix : 1) }); });
      },
      yaxis(g, q) { q = q || {}; const x = q.x || 0; H.seg(g, x, g.y0, x, g.y1, { c: 'muted', w: 1.3, a: q.a == null ? .8 : q.a }); (q.marks || []).forEach(p => { H.seg(g, x - g.px * 4, p[0], x + g.px * 4, p[0], { c: 'muted', w: 1.3, a: q.a }); H.t(g, x, p[0], p[1], { dx: -9, al: 'r', c: p[2] || 'ink2', a: q.a }); }); },
      num: (k, d) => (Math.abs(k) < .005 ? '0' : Math.abs(k) >= 1e4 ? '很大' : k.toFixed(d == null ? (Math.abs(k) >= 10 ? 1 : 2) : d)).replace('-', '−')
    };
    P.draw = g => { colors = {}; try { spec.draw(g, v, H, scene); } catch (e) { if (!F.err) { F.err = e; console.error('fig ' + (spec.id || ''), e); } } };
    // something in the picture can be dragged: scene.drag = true for a point running along the curve (v.tx), or the spec's own grab {p, at(v,H), range, set?(x,y)}
    if (!o.pin) P.onDrag((x, y, px, py) => {
      const G = spec.grab && scene.drag !== 'curve' ? spec.grab : cur ? { p: 'tx', at: () => [v.tx, H.f(v.tx)] } : null; if (!scene.drag || !G) return null;
      const p = G.at(v, H), q = P.toPx(p[0], p[1]), d = G.wide ? Math.abs(q[0] - px) : Math.hypot(q[0] - px, q[1] - py); return d < (G.wide ? 60 : 46) ? { G } : null;
    }, (h, x, y) => { F.moved = true; F.move(h && h.G || spec.grab, x, y); });
    F.move = (G, x, y) => {
      cancelAnimationFrame(raf); const k = G.p; let q = G.set ? G.set(x, y, v, H) : x, R = G.range || (cur ? [H.x0 + (H.x1 - H.x0) * .012, H.x1 - (H.x1 - H.x0) * .012] : null); if (R) q = Math.max(R[0], Math.min(R[1], q)); if (G.step) q = Math.round(q / G.step) * G.step;
      if (k === "tx" && cur && !scene.free) { const d = (H.x1 - H.x0) * .012; for (let i = 1; i < 60; i++) { const s = q + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * d * .22; if (Math.abs(H.slope(s)) < .035) { q = s; break; } } }
      v[k] = q; if (o.onDrag) o.onDrag(F); P.redraw();
    };
    if (!o.pin) P.el.addEventListener('click', e => { // a tap anywhere in the figure moves the handle there
      const G = spec.grab && scene.drag !== 'curve' ? spec.grab : cur ? { p: 'tx', at: () => [v.tx, H.f(v.tx)] } : null, cv = e.target.closest('canvas'); if (!scene.drag || !G || !cv || F.moved) { F.moved = false; return; }
      const r = cv.getBoundingClientRect(), c = P.toPx(0, 0), u = P.toPx(1, 1), x = (e.clientX - r.left - c[0]) / (u[0] - c[0]), y = (e.clientY - r.top - c[1]) / (u[1] - c[1]), z = G.p, from = v[z]; F.move(G, x, y); const to = v[z]; if (still() || to === from) return; cancelAnimationFrame(raf); let t0 = 0; v[z] = from;
      const tick = now => { t0 = t0 || now; const q = Math.min(1, (now - t0) / 320); v[z] = from + (to - from) * ease(q); if (o.onDrag) o.onDrag(F); P.redraw(); if (q < 1) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    });
    if (document.fonts && document.fonts.load) Promise.all(['italic 18px KaTeX_Math', '18px KaTeX_Main'].map(f => document.fonts.load(f))).then(() => P.redraw(), () => { });
    return F;
  };
})();

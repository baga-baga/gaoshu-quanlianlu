/* plot.js — tiny canvas plotting kit for the interactive figures.
   Usage inside a widget:  W('my-id', function (el, Plot) { const p = Plot.make(el, {...}); p.draw = g => {...}; p.redraw(); });
   Full API documented in spec/STYLE.md §Widgets. */
(function () {
  'use strict';
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2.5);
  const css = (el, n) => getComputedStyle(el).getPropertyValue(n).trim();
  function hexA(c, a) {
    if (a == null || a >= 1) return c;
    c = String(c).trim();
    let m = /^#([0-9a-f]{3})$/i.exec(c);
    if (m) c = '#' + m[1].split('').map(h => h + h).join('');
    m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c);
    if (m) return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})`;
    m = /^rgba?\(([^)]+)\)$/i.exec(c);
    if (m) { const p = m[1].split(',').map(s => s.trim()); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; }
    return c;
  }
  function palette(el) {
    const p = {
      ink: css(el, '--ink') || '#16181d', ink2: css(el, '--ink2') || '#3d424b', muted: css(el, '--muted') || '#6b717c',
      grid: css(el, '--grid') || '#eceef1', rule: css(el, '--rule2') || '#cfd3d9', bg: css(el, '--card') || '#fff',
      accent: css(el, '--accent') || '#1971c2', hl: css(el, '--hl') || '#fff3bf',
      red: css(el, '--l1') || '#e03131', orange: css(el, '--l2') || '#e8590c', green: css(el, '--l3') || '#0f9d58',
      blue: css(el, '--l4') || '#1971c2', violet: css(el, '--l5') || '#6741d9', teal: css(el, '--l6') || '#0b7285',
      magenta: css(el, '--l7') || '#c2255c', grey: css(el, '--l0') || '#5f6b78'
    };
    p.series = [p.accent, p.blue, p.red, p.green, p.violet, p.orange, p.teal, p.magenta];
    p.a = hexA;
    return p;
  }
  function niceStep(span, target) {
    const raw = span / Math.max(1, target);
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / p;
    return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
  }
  function fmt(v, d) {
    if (!isFinite(v)) return v > 0 ? '∞' : v < 0 ? '−∞' : 'NaN';
    if (d == null) d = 4;
    let s = (+v.toFixed(d)).toString();
    if (s === '-0') s = '0';
    return s.replace('-', '−');
  }
  function piLabel(k) { // k = multiple of pi/2
    const num = k, den = 2;
    if (num === 0) return '0';
    const g = (a, b) => b ? g(b, a % b) : Math.abs(a);
    const q = g(num, den); const n = num / q, d = den / q;
    const sgn = n < 0 ? '−' : '';
    const an = Math.abs(n);
    return sgn + (an === 1 ? '' : an) + 'π' + (d === 1 ? '' : '/' + d);
  }

  function make(host, o) {
    o = Object.assign({ x: [-5, 5], y: [-3, 3], height: null, equal: false, axes: true, grid: true, pad: 6 }, o || {});
    const fig = document.createElement('div');
    fig.className = 'w-fig';
    if (o.height) fig.style.height = (typeof o.height === 'number' ? o.height + 'px' : o.height);
    const cv = document.createElement('canvas');
    const ov = document.createElement('div'); ov.className = 'ov';
    fig.appendChild(cv); fig.appendChild(ov);
    if (o.before) host.insertBefore(fig, o.before); else host.appendChild(fig);
    const ctx = cv.getContext('2d');
    const p = { el: fig, canvas: cv, ctx, opts: o, x: o.x.slice(), y: o.y.slice(), draw: null, W: 0, H: 0 };
    let vx = p.x.slice(), vy = p.y.slice(); // effective view after equal-aspect fix

    function fixView() {
      vx = p.x.slice(); vy = p.y.slice();
      if (o.equal && p.W > 0 && p.H > 0) {
        const sx = p.W / (vx[1] - vx[0]), sy = p.H / (vy[1] - vy[0]);
        if (sx > sy) { const w = p.W / sy, c = (vx[0] + vx[1]) / 2; vx = [c - w / 2, c + w / 2]; }
        else { const h = p.H / sx, c = (vy[0] + vy[1]) / 2; vy = [c - h / 2, c + h / 2]; }
      }
    }
    const X = x => (x - vx[0]) / (vx[1] - vx[0]) * p.W;
    const Y = y => p.H - (y - vy[0]) / (vy[1] - vy[0]) * p.H;
    const IX = px => vx[0] + px / p.W * (vx[1] - vx[0]);
    const IY = py => vy[0] + (p.H - py) / p.H * (vy[1] - vy[0]);
    p.toPx = (x, y) => [X(x), Y(y)];
    p.fromPx = (px, py) => [IX(px), IY(py)];
    p.view = () => ({ x: vx.slice(), y: vy.slice() });
    p.setView = (x, y) => { if (x) p.x = x.slice(); if (y) p.y = y.slice(); p.redraw(); };

    function sty(op, def) {
      ctx.strokeStyle = hexA(op.color || def || g.c.ink, op.alpha);
      ctx.lineWidth = op.width || 2;
      ctx.setLineDash(op.dash ? (Array.isArray(op.dash) ? op.dash : [6, 5]) : []);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    }
    const g = {
      ctx, X, Y, IX, IY,
      get W() { return p.W; }, get H() { return p.H; },
      get x0() { return vx[0]; }, get x1() { return vx[1]; }, get y0() { return vy[0]; }, get y1() { return vy[1]; },
      get px() { return (vx[1] - vx[0]) / p.W; }, get py() { return (vy[1] - vy[0]) / p.H; },
      c: null,
      grid(op) {
        op = op || {};
        const sx = op.x || o.xstep || niceStep(vx[1] - vx[0], p.W / 70), sy = op.y || o.ystep || niceStep(vy[1] - vy[0], p.H / 60);
        ctx.save(); ctx.strokeStyle = g.c.grid; ctx.lineWidth = 1; ctx.setLineDash([]);
        ctx.beginPath();
        for (let x = Math.ceil(vx[0] / sx) * sx; x <= vx[1]; x += sx) { const X0 = Math.round(X(x)) + .5; ctx.moveTo(X0, 0); ctx.lineTo(X0, p.H); }
        for (let y = Math.ceil(vy[0] / sy) * sy; y <= vy[1]; y += sy) { const Y0 = Math.round(Y(y)) + .5; ctx.moveTo(0, Y0); ctx.lineTo(p.W, Y0); }
        ctx.stroke(); ctx.restore();
      },
      axes(op) {
        op = Object.assign({ ticks: true, xlabel: o.xlabel == null ? 'x' : o.xlabel, ylabel: o.ylabel == null ? 'y' : o.ylabel }, op || {});
        const ax = Math.min(Math.max(0, vy[0]), vy[1]), ay = Math.min(Math.max(0, vx[0]), vx[1]);
        const AY = Y(ax), AX = X(ay);
        ctx.save(); ctx.strokeStyle = g.c.muted; ctx.fillStyle = g.c.muted; ctx.lineWidth = 1.3; ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(0, AY); ctx.lineTo(p.W, AY); ctx.moveTo(AX, 0); ctx.lineTo(AX, p.H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.W, AY); ctx.lineTo(p.W - 8, AY - 4); ctx.lineTo(p.W - 8, AY + 4); ctx.fill();
        ctx.beginPath(); ctx.moveTo(AX, 0); ctx.lineTo(AX - 4, 8); ctx.lineTo(AX + 4, 8); ctx.fill();
        ctx.font = '13px ' + (css(fig, '--font') || 'sans-serif');
        if (op.ticks) {
          const small = p.W < 520;
          const usePi = op.pi || o.pi;
          let sx = op.xstep || o.xstep || niceStep(vx[1] - vx[0], p.W / (small ? 90 : 70));
          if (usePi) { sx = Math.PI / 2; if ((vx[1] - vx[0]) / sx > (small ? 8 : 14)) sx = Math.PI; }
          const sy = op.ystep || o.ystep || niceStep(vy[1] - vy[0], p.H / 55);
          const xBelow = AY < p.H - 24, yLeft = AX > 36;
          for (let x = Math.ceil(vx[0] / sx) * sx; x <= vx[1] + 1e-9; x += sx) {
            if (Math.abs(x - ay) < sx * 1e-6) continue;
            const Xp = X(x); if (Xp < 14 || Xp > p.W - 14) continue;
            ctx.beginPath(); ctx.moveTo(Xp, AY - 3); ctx.lineTo(Xp, AY + 3); ctx.stroke();
            const lab = usePi ? piLabel(Math.round(x / (Math.PI / 2))) : (op.xfmt ? op.xfmt(x) : fmt(x, 6));
            g._label(lab, Xp, xBelow ? AY + 5 : AY - 5, 'center', xBelow ? 'top' : 'bottom');
          }
          for (let y = Math.ceil(vy[0] / sy) * sy; y <= vy[1] + 1e-9; y += sy) {
            if (Math.abs(y - ax) < sy * 1e-6) continue;
            const Yp = Y(y); if (Yp < 12 || Yp > p.H - 12) continue;
            ctx.beginPath(); ctx.moveTo(AX - 3, Yp); ctx.lineTo(AX + 3, Yp); ctx.stroke();
            g._label(op.yfmt ? op.yfmt(y) : fmt(y, 6), yLeft ? AX - 6 : AX + 6, Yp, yLeft ? 'right' : 'left', 'middle');
          }
          if (ax === 0 && ay === 0) g._label('O', AX - 6, AY + 5, 'right', 'top');
        }
        if (op.xlabel) g._label(op.xlabel, p.W - 6, AY > 30 ? AY - 8 : AY + 8, 'right', AY > 30 ? 'bottom' : 'top', true);
        if (op.ylabel) g._label(op.ylabel, AX < p.W - 60 ? AX + 8 : AX - 8, 6, AX < p.W - 60 ? 'left' : 'right', 'top', true);
        ctx.restore();
      },
      _label(s, x, y, al, bl, it) {
        ctx.save(); ctx.font = (it ? 'italic ' : '') + '13px ' + (css(fig, '--font') || 'sans-serif');
        ctx.textAlign = al; ctx.textBaseline = bl; ctx.lineWidth = 4; ctx.strokeStyle = g.c.bg; ctx.setLineDash([]);
        ctx.strokeText(s, x, y); ctx.fillStyle = g.c.muted; ctx.fillText(s, x, y); ctx.restore();
      },
      fn(f, op) {
        op = op || {}; const a = op.from != null ? op.from : vx[0], b = op.to != null ? op.to : vx[1];
        const n = op.n || Math.max(200, Math.ceil(p.W * 1.5));
        ctx.save(); sty(op, g.c.accent); ctx.beginPath();
        let pen = false, lastY = null;
        for (let i = 0; i <= n; i++) {
          const x = a + (b - a) * i / n; let y;
          try { y = f(x); } catch (e) { y = NaN; }
          const Yp = Y(y);
          if (!isFinite(y) || !isFinite(Yp) || Math.abs(Yp) > p.H * 20) { pen = false; lastY = null; continue; }
          if (pen && lastY != null && Math.abs(Yp - lastY) > p.H * 1.5) pen = false;
          if (pen) ctx.lineTo(X(x), Yp); else { ctx.moveTo(X(x), Yp); pen = true; }
          lastY = Yp;
        }
        ctx.stroke(); ctx.restore();
      },
      curve(fxy, t0, t1, op) {
        op = op || {}; const n = op.n || 600;
        ctx.save(); sty(op, g.c.accent); ctx.beginPath(); let pen = false;
        for (let i = 0; i <= n; i++) {
          const t = t0 + (t1 - t0) * i / n; let q;
          try { q = fxy(t); } catch (e) { q = null; }
          if (!q || !isFinite(q[0]) || !isFinite(q[1])) { pen = false; continue; }
          if (pen) ctx.lineTo(X(q[0]), Y(q[1])); else { ctx.moveTo(X(q[0]), Y(q[1])); pen = true; }
        }
        if (op.fill) { ctx.fillStyle = hexA(op.fill, op.fillAlpha == null ? .2 : op.fillAlpha); ctx.fill(); }
        ctx.stroke(); ctx.restore();
      },
      line(x1, y1, x2, y2, op) { op = op || {}; ctx.save(); sty(op, g.c.ink); ctx.beginPath(); ctx.moveTo(X(x1), Y(y1)); ctx.lineTo(X(x2), Y(y2)); ctx.stroke(); ctx.restore(); },
      lineThrough(x0, y0, k, op) { // infinite line through (x0,y0) with slope k (k = Infinity for vertical)
        if (!isFinite(k)) { g.vline(x0, op); return; }
        g.line(vx[0], y0 + k * (vx[0] - x0), vx[1], y0 + k * (vx[1] - x0), op);
      },
      arrow(x1, y1, x2, y2, op) {
        op = op || {}; const h = op.head || 9;
        const a1 = X(x1), b1 = Y(y1), a2 = X(x2), b2 = Y(y2); const ang = Math.atan2(b2 - b1, a2 - a1);
        ctx.save(); sty(op, g.c.ink); ctx.beginPath(); ctx.moveTo(a1, b1); ctx.lineTo(a2, b2); ctx.stroke();
        ctx.setLineDash([]); ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(a2, b2);
        ctx.lineTo(a2 - h * Math.cos(ang - .4), b2 - h * Math.sin(ang - .4)); ctx.lineTo(a2 - h * Math.cos(ang + .4), b2 - h * Math.sin(ang + .4)); ctx.closePath(); ctx.fill(); ctx.restore();
      },
      poly(pts, op) {
        op = op || {}; if (!pts.length) return;
        ctx.save(); ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Y(pts[0][1]));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(X(pts[i][0]), Y(pts[i][1]));
        if (op.close !== false) ctx.closePath();
        if (op.fill) { ctx.fillStyle = hexA(op.fill, op.alpha == null ? .25 : op.alpha); ctx.fill(); }
        if (op.stroke || !op.fill) { sty(Object.assign({}, op, { color: op.stroke || op.color, alpha: op.strokeAlpha }), g.c.ink); ctx.stroke(); }
        ctx.restore();
      },
      rect(x, y, w, h, op) { g.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], op); },
      circle(cx, cy, r, op) {
        op = op || {}; ctx.save(); ctx.beginPath();
        const rx = Math.abs(X(cx + r) - X(cx)), ry = Math.abs(Y(cy + r) - Y(cy));
        ctx.ellipse(X(cx), Y(cy), rx, ry, 0, 0, Math.PI * 2);
        if (op.fill) { ctx.fillStyle = hexA(op.fill, op.alpha == null ? .2 : op.alpha); ctx.fill(); }
        if (op.stroke !== false) { sty(Object.assign({}, op, { color: op.stroke || op.color, alpha: op.strokeAlpha }), g.c.ink); ctx.stroke(); }
        ctx.restore();
      },
      dot(x, y, op) {
        op = op || {}; const r = op.r || 4.5; const Xp = X(x), Yp = Y(y);
        ctx.save(); ctx.beginPath(); ctx.arc(Xp, Yp, r, 0, Math.PI * 2);
        if (op.hollow) { ctx.fillStyle = g.c.bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = op.color || g.c.ink; ctx.stroke(); }
        else { ctx.fillStyle = op.color || g.c.ink; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = g.c.bg; ctx.stroke(); }
        ctx.restore();
        if (op.label) g.text(x, y, op.label, { dx: op.dx == null ? 8 : op.dx, dy: op.dy == null ? -10 : op.dy, color: op.labelColor || op.color, align: op.align || 'left' });
      },
      text(x, y, s, op) {
        op = op || {}; ctx.save();
        ctx.font = (op.italic ? 'italic ' : '') + (op.bold ? '700 ' : '600 ') + (op.size || 13.5) + 'px ' + (css(fig, '--font') || 'sans-serif');
        ctx.textAlign = op.align || 'left'; ctx.textBaseline = op.base || 'middle';
        const Xp = X(x) + (op.dx || 0), Yp = Y(y) + (op.dy || 0);
        if (op.halo !== false) { ctx.lineWidth = 4; ctx.strokeStyle = g.c.bg; ctx.lineJoin = 'round'; ctx.strokeText(s, Xp, Yp); }
        ctx.fillStyle = op.color || g.c.ink; ctx.fillText(s, Xp, Yp); ctx.restore();
      },
      tex(x, y, t, op) {
        op = op || {}; const d = document.createElement('div'); d.className = 'tx';
        d.style.left = (X(x) + (op.dx || 0)) + 'px'; d.style.top = (Y(y) + (op.dy || 0)) + 'px';
        if (op.color) d.style.color = op.color;
        if (op.size) d.style.fontSize = op.size + 'px';
        const an = op.anchor || 'c';
        d.style.transform = an === 'l' ? 'translate(0,-50%)' : an === 'r' ? 'translate(-100%,-50%)' : an === 't' ? 'translate(-50%,0)' : an === 'b' ? 'translate(-50%,-100%)' : 'translate(-50%,-50%)';
        d.style.textShadow = `0 0 3px ${g.c.bg},0 0 3px ${g.c.bg},0 0 3px ${g.c.bg}`;
        renderTex(d, t, false); ov.appendChild(d);
      },
      fillBetween(f1, f2, a, b, op) {
        op = op || {}; const n = op.n || 300; const top = [], bot = [];
        for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; const y1 = f1(x), y2 = typeof f2 === 'function' ? f2(x) : (f2 || 0); if (isFinite(y1) && isFinite(y2)) { top.push([x, y1]); bot.push([x, y2]); } }
        g.poly(top.concat(bot.reverse()), { fill: op.fill || g.c.accent, alpha: op.alpha == null ? .22 : op.alpha, stroke: op.stroke, width: op.width });
      },
      vline(x, op) { g.line(x, vy[0], x, vy[1], Object.assign({ color: g.c.muted, width: 1.4, dash: true }, op)); },
      hline(y, op) { g.line(vx[0], y, vx[1], y, Object.assign({ color: g.c.muted, width: 1.4, dash: true }, op)); },
      band(y0, y1, op) { op = op || {}; g.poly([[vx[0], y0], [vx[1], y0], [vx[1], y1], [vx[0], y1]], { fill: op.fill || g.c.accent, alpha: op.alpha == null ? .14 : op.alpha }); },
      vband(x0, x1, op) { op = op || {}; g.poly([[x0, vy[0]], [x1, vy[0]], [x1, vy[1]], [x0, vy[1]]], { fill: op.fill || g.c.accent, alpha: op.alpha == null ? .14 : op.alpha }); },
      clear() { ctx.clearRect(0, 0, p.W, p.H); ov.innerHTML = ''; }
    };
    p.g = g;
    p.redraw = function () {
      const r = fig.getBoundingClientRect(); const W = Math.round(r.width), H = Math.round(r.height);
      if (!W || !H) return;
      const d = DPR();
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
      p.W = W; p.H = H; fixView();
      ctx.setTransform(d, 0, 0, d, 0, 0);
      g.c = palette(fig);
      g.clear();
      if (o.grid) g.grid();
      if (o.axes) g.axes(o.axesOpts);
      if (p.draw) { try { p.draw(g); } catch (e) { console.error(e); } }
    };
    // interaction ------------------------------------------------------
    let drag = null, touchPick = false; // touchPick: the gesture being hit-tested is a finger, so point handles catch from further away
    const hit = [];
    p.onDrag = function (pick, move, end) { hit.push({ pick, move, end }); fig.style.cursor = 'crosshair'; };
    const pos = e => { const r = cv.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top; return { px, py, x: IX(px), y: IY(py) }; };
    const pickAt = q => { for (const h of hit) { const hd = h.pick(q.x, q.y, q.px, q.py); if (hd != null && hd !== false) return { h, hd }; } return null; };
    cv.addEventListener('pointerdown', e => {
      const q = pos(e); touchPick = e.pointerType === 'touch';
      const d = pickAt(q);
      if (d) { drag = d; cv.setPointerCapture(e.pointerId); d.h.move(d.hd, q.x, q.y, q); p.redraw(); e.preventDefault(); return; }
      if (p.onClick) { p.onClick(q.x, q.y, q); }
    });
    // .w-fig is touch-action:pan-y, so a finger on the figure scrolls the page; only a finger that lands on a handle keeps the gesture for dragging
    cv.addEventListener('touchstart', e => {
      if (drag) { e.preventDefault(); return; }
      if (e.touches.length !== 1 || !hit.length) return;
      touchPick = true;
      if (pickAt(pos(e.touches[0]))) e.preventDefault();
    }, { passive: false });
    cv.addEventListener('pointermove', e => {
      const q = pos(e);
      if (drag) { drag.h.move(drag.hd, q.x, q.y, q); p.redraw(); e.preventDefault(); }
      else if (p.onHover) p.onHover(q.x, q.y, q);
    });
    const up = e => { if (drag) { if (drag.h.end) drag.h.end(drag.hd); drag = null; p.redraw(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { if (!drag && p.onHover) p.onHover(null, null, null); });
    // helper: draggable points list ------------------------------------
    p.dragPoints = function (getPts, onMove, radius) {
      p.onDrag((x, y, px, py) => {
        const pts = getPts(); let best = -1, bd = radius || (touchPick ? 24 : 16);
        pts.forEach((q, i) => { const d = Math.hypot(X(q[0]) - px, Y(q[1]) - py); if (d < bd) { bd = d; best = i; } });
        return best >= 0 ? best : null;
      }, (i, x, y) => onMove(i, x, y));
    };
    // animation ------------------------------------------------------------
    let visible = true;
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; });
    io.observe(fig);
    p.loop = function (step) {
      let last = null, on = true;
      function tick(t) {
        if (!on) return;
        if (visible) { const dt = last == null ? 0 : Math.min(.05, (t - last) / 1000); last = t; if (step(dt) === false) { on = false; } p.redraw(); }
        else last = null;
        if (on) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      return () => { on = false; };
    };
    const ro = new ResizeObserver(() => p.redraw());
    ro.observe(fig);
    Plot._all.push(p);
    requestAnimationFrame(() => p.redraw());
    return p;
  }

  function renderTex(el, t, display) {
    if (window.katex) { try { window.katex.render(t, el, { displayMode: !!display, throwOnError: false, macros: window.TEX_MACROS || {} }); return; } catch (e) { } }
    el.textContent = t;
  }

  function controls(host) {
    const bar = document.createElement('div'); bar.className = 'w-ctl'; host.appendChild(bar);
    let uid = 0; const base = 'c' + Math.random().toString(36).slice(2, 8);
    const api = {
      el: bar,
      slider(o, fn) {
        const lab = document.createElement('label'); const id = base + (uid++);
        const name = document.createElement('span'); if (o.tex) renderTex(name, o.label, false); else name.textContent = o.label;
        const r = document.createElement('input'); r.type = 'range'; r.id = id; r.min = o.min; r.max = o.max; r.step = o.step || (o.max - o.min) / 100; r.value = o.value;
        const v = document.createElement('span'); v.className = 'val';
        const show = () => { const val = +r.value; v.textContent = o.fmt ? o.fmt(val) : fmt(val, 3); };
        r.addEventListener('input', () => { show(); fn && fn(+r.value); });
        lab.htmlFor = id; lab.append(name, r, v); bar.appendChild(lab); show();
        r.set = val => { r.value = val; show(); };
        return r;
      },
      select(o, fn) {
        const lab = document.createElement('label'); const id = base + (uid++);
        const name = document.createElement('span'); name.textContent = o.label || '';
        const s = document.createElement('select'); s.id = id;
        (o.options || []).forEach(op => { const e = document.createElement('option'); e.value = op[0]; e.textContent = op[1]; s.appendChild(e); });
        if (o.value != null) s.value = o.value;
        s.addEventListener('change', () => fn && fn(s.value));
        lab.htmlFor = id; lab.append(name, s); bar.appendChild(lab); return s;
      },
      button(label, fn) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', fn); bar.appendChild(b); return b; },
      check(label, val, fn) {
        const lab = document.createElement('label'); const c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!val;
        c.addEventListener('change', () => fn && fn(c.checked)); const t = document.createElement('span'); t.textContent = label; lab.append(c, t); bar.appendChild(lab); return c;
      },
      note(text) { const s = document.createElement('span'); s.style.color = 'var(--muted)'; s.textContent = text; bar.appendChild(s); return s; }
    };
    return api;
  }
  function readout(host) {
    const d = document.createElement('div'); d.className = 'w-read'; host.appendChild(d);
    return {
      el: d,
      text(s) { d.textContent = s; },
      tex(t) { renderTex(d, t, false); },
      html(parts) { // parts: array of strings or {tex:'...'}
        d.innerHTML = ''; (Array.isArray(parts) ? parts : [parts]).forEach(pt => {
          if (pt && typeof pt === 'object' && pt.tex != null) { const s = document.createElement('span'); renderTex(s, pt.tex, false); d.appendChild(s); }
          else d.appendChild(document.createTextNode(String(pt)));
        });
      }
    };
  }
  const Plot = { make, controls, readout, fmt, hexA, niceStep, tex: renderTex, palette, _all: [] };
  Plot.prune = () => { Plot._all = Plot._all.filter(p => p.el.isConnected); };
  Plot.redrawAll = () => { Plot.prune(); Plot._all.forEach(p => p.redraw()); };
  window.Plot = Plot;
})();

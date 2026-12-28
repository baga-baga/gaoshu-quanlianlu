/* card.js: what a station card can do beyond its text. Under the statement: a live figure, and conditions that can be taken away one by one.
   In the proof: the figure follows the step being read, the step that breaks is marked, and the reasons can be covered and filled in.
   At the end: a question or two. Texts come from content/<section>.x.js, figures from content/<section>.f.js. */
(window.GSX = window.GSX || []).push(function (GS) {
  'use strict';
  const { G, $, $$, esc, el, LS, math } = GS, FIGS = window.FIGS;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, BAR = 66;
  const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  // captions name colours; what is white on a dark page is black on a light one
  const tint = s => (dark() ? s : String(s).replace(/白(?=[的点线边弦圈])/g, '黑'));
  const by = d => { if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: still() ? 'auto' : 'smooth' }); };
  const reg = new WeakMap(); // article -> what its parts need to know about each other
  const btn = (cls, t, f) => { const b = el('button', cls, t); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };

  // ---------- choice questions ----------
  const picked = {}; // answers given since the page was opened, so that coming back finds them
  GS.shuffle = (a, seed) => { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = Math.floor(s / 4294967296 * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  GS.score = (id, ok) => { let w = LS.get('gs-why', {}); if (!w || typeof w !== 'object' || Array.isArray(w)) w = {}; const a = Array.isArray(w[id]) ? w[id] : [0, 0]; a[ok ? 0 : 1]++; w[id] = a; LS.set('gs-why', w); };
  // {q, o, a, why}; cb(ok) once, after the first answer. d.tell() shows the answer without one
  GS.mcq = (q, cb, seed, key) => {
    const d = el('div', 'mcq', `<p class="mq">${q.q}</p><div class="qopts"></div><p class="mwhy" hidden></p>`), box = $('.qopts', d), why = $('.mwhy', d);
    GS.shuffle(q.o.map((_, i) => i), seed).forEach(i => { const b = btn('qopt', `<span>${q.o[i]}</span>`); b.dataset.i = i; box.append(b); });
    const end = b => {
      d.dataset.done = 1; $$('.qopt', box).forEach(x => { x.disabled = true; if (+x.dataset.i === q.a) x.classList.add('yes', 'right'); else if (x === b) x.classList.add('no', 'wrong'); });
      const ok = !!b && +b.dataset.i === q.a; why.innerHTML = `<b>${!b ? '答案标出来了。' : ok ? '对。' : '不对。'}</b>${q.why}`; why.classList.toggle('bad', !ok); why.hidden = false; math(why);
    };
    box.addEventListener('click', e => { const b = e.target.closest('.qopt'); if (!b || d.dataset.done) return; if (key) picked[key] = b.dataset.i; end(b); if (cb) cb(+b.dataset.i === q.a); });
    d.tell = () => { if (!d.dataset.done) end(null); };
    if (key && picked[key] != null) { const b = $(`.qopt[data-i="${picked[key]}"]`, box); if (b) end(b); }
    return d;
  };

  // ---------- a still plot from a counterexample's own numbers ----------
  GS.figure = (host, p, h) => {
    const P = window.Plot.make(host, { x: p.x, y: p.y, height: h || 190, grid: false });
    P.draw = g => {
      (p.hline || []).forEach(y => g.hline(y)); (p.vline || []).forEach(x => g.vline(x));
      (p.fn || []).forEach(c => g.fn(c.f, { from: c.from, to: c.to, dash: c.dash, color: c.dash ? g.c.muted : g.c.ink, width: c.dash ? 1.6 : 3 }));
      if (p.seq) for (let n = 1; n <= (p.seq.to || 20); n++) g.dot(n, p.seq.f(n), { r: 3.4, color: g.c.ink });
      (p.open || []).forEach(q => g.dot(q[0], q[1], { hollow: true, color: g.c.ink })); (p.dots || []).forEach(q => g.dot(q[0], q[1], { color: g.c.ink }));
    };
    P.redraw(); return P;
  };

  // ---------- figures wake up when they come near the screen ----------
  const near = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); e.target.wake(); } }), { rootMargin: '500px 0px' }) : null;
  const seen = near ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); e.target.run(); } }), { threshold: .4 }) : null;
  const setCap = (cap, s) => { cap.innerHTML = tint(s || ''); GS.renderMath(cap); };

  // ---------- the block under the statement ----------
  function play(a, b, id, L, st) {
    const fz = L.fuses || [], sp = FIGS[id], live = !!(sp && sp.view); if (!live && !fz.length) return null;
    const w = el('div', 'play'), R = { a, fz, specs: (sp && sp.conds) || [], cut: -1, on: [] }; let F = null, host = null, cap = null, knob = null, plot = null;
    w.append(el('span', 'lab', live ? '动手看' : fz.length > 1 ? '去掉一个条件试试' : '去掉这个条件试试'));
    if (live) {
      host = el('div', 'nfig'); if (sp.tall) host.style.height = sp.tall + 'px'; cap = el('p', 'ncap'); knob = el('div', 'nknob'); knob.hidden = true; w.append(host, cap, knob); setCap(cap, sayOf(sp, (sp.at && sp.at.stmt) || Object.keys(sp.scenes)[0]));
      host.wake = () => {
        if (F) return; try { F = window.FIG.mount(host, sp, { onSay: (s, k, me) => { setCap(cap, s.say); knobFor(s.knob, me); }, onDrag: me => { if (me.scene.read) setCap(cap, me.scene.read(me.v, me.H)); } }); } catch (e) { console.error(e); host.remove(); cap.remove(); return; }
        if (R.cut >= 0) return apply(); F.plot.redraw(); seen ? seen.observe(host) : host.run();
      };
      host.run = () => { if (F && R.cut < 0) rest(); };
    }
    const rest = () => F.go((sp.at && sp.at.stmt) || Object.keys(sp.scenes)[0]);
    function knobFor(k, me) {
      knob.hidden = !k; if (!k) return; knob.innerHTML = `<label><span></span><input type="range" min="${k.min}" max="${k.max}" step="${k.step || 1}"></label>`; const r = $('input', knob), o = $('span', knob);
      r.value = (me.scene.p && me.scene.p[k.p]) != null ? me.scene.p[k.p] : me.spec.base[k.p]; o.textContent = k.label(+r.value, me.v); r.setAttribute('aria-label', o.textContent);
      r.addEventListener('input', () => { me.set(k.p, +r.value); o.textContent = k.label(me.v[k.p], me.v); if (me.scene.read) setCap(cap, me.scene.read(me.v, me.H)); });
    }
    let rows = null, say = null;
    if (fz.length) {
      if (live) w.append(el('p', 'nask', fz.length > 1 ? '去掉一个条件试试' : '去掉这个条件试试'));
      rows = el('div', 'nconds'); fz.forEach((f, i) => { const r = btn('ncond', `<span class="c">${f.cond}</span><span class="a">去掉</span>`, () => pick(R.cut === i ? -1 : i, true)); r.setAttribute('aria-pressed', 'false'); rows.append(r); }); w.append(rows);
      if (!live && fz.some(f => f.plot)) { host = el('div', 'nfig'); host.hidden = true; w.append(host); }
      say = el('div', 'nsay'); say.hidden = true; w.append(say);
    }
    // the statement itself shows what has gone: the condition, and with it the conclusion
    const p = st && $('p', st), m = p && fz.length > 1 && /^([\s\S]*?满足：)\s*(\(1\)[\s\S]*?；)\s*(\(2\)[\s\S]*?)((?:；\s*\(3\)[\s\S]*?)?)，(那么[\s\S]*)$/.exec(p.innerHTML.trim());
    if (m && [m[2], m[3], m[4]].filter(Boolean).length === fz.length) { const c = (s, i) => `<span class="nstrike" data-c="${i}">${s}</span>`; p.innerHTML = m[1] + c(m[2].replace(/；$/, ''), 0) + '；' + c(m[3], 1) + (m[4] ? '；' + c(m[4].replace(/^；\s*/, ''), 2) : '') + '，' + c(m[5], 'end'); }
    function apply() {
      const i = R.cut, c = R.specs[i]; if (F && F.stop) F.stop();
      if (F) { if (i >= 0 && c && c.scene) F.go(c.scene); else rest(); }
      if (!live && host) { host.innerHTML = ''; plot = null; host.hidden = !(i >= 0 && fz[i].plot); if (!host.hidden) plot = GS.figure(host, fz[i].plot, 190); }
    }
    function pick(i, byHand) {
      R.cut = i; const c = R.specs[i]; $$('.ncond', rows).forEach((x, k) => { x.setAttribute('aria-pressed', String(k === i)); $('.a', x).textContent = k === i ? '放回' : '去掉'; });
      w.classList.toggle('dead', i >= 0); if (st) $$('.nstrike', st).forEach(x => x.classList.toggle('on', i >= 0 && (x.dataset.c === String(i) || x.dataset.c === 'end')));
      say.hidden = i < 0; if (i >= 0) { say.innerHTML = `<p>${fz[i].say}</p>`; if (c && c.breaks != null && $('.proof', b)) say.append(btn('btn', '看证明断在哪一步', () => R.toBreak && R.toBreak())); math(say); }
      if (live && !F && host.wake) { near && near.unobserve(host); host.wake(); } else apply(); R.on.forEach(f => f(i));
      if (byHand && i >= 0) requestAnimationFrame(() => { const top = (host && !host.hidden ? host : w).getBoundingClientRect().top, end = say.getBoundingClientRect().bottom; if (top < BAR) by(top - BAR); else if (end > innerHeight - 14) by(Math.min(end - innerHeight + 14, top - BAR)); });
    }
    R.pick = pick; R.w = w; R.sp = sp; reg.set(a, R); if (live) near ? near.observe(host) : setTimeout(host.wake, 0); return w;
  }
  const sayOf = (sp, n) => { const s = sp.scenes[n] || {}; return s.say || (s.seq && (sp.scenes[s.seq[0]] || {}).say) || ''; };

  // ---------- the proof ----------
  const follow = new Set(); // proofs whose figure moves with the reading
  function proof(a, b, id, L) {
    const P = $$(':scope > .proof', b); if (!P.length) return; const pr = P[0], R = reg.get(a), sp = R && R.sp, steps = GS.stepsOf(pr), lab = $(':scope > .lab', pr), els = g => g.filter(x => x.nodeType === 1);
    const tools = el('div', 'ptools'); let pin = null, F = null, cap = null, now = -1;
    if (sp && sp.view && sp.at && steps.some((_, i) => sp.at['step-' + i])) {
      pin = el('div', 'npin', '<div class="nfig"></div><div class="pc"><p class="ncap"></p></div>'); cap = $('.ncap', pin); lab.after(pin); setCap(cap, sayOf(sp, sp.at['step-0'] || sp.at.stmt));
      const fold = btn('tbtn', '收起图', () => { const s = !LS.get('gs-pin', false); LS.set('gs-pin', s); $$('.npin').forEach(x => x.shut(s)); }); $('.pc', pin).append(fold);
      pin.shut = s => { pin.classList.toggle('shut', s); fold.textContent = s ? '看图' : '收起图'; if (!s && F) F.plot.redraw(); }; pin.shut(!!LS.get('gs-pin', false));
      const show = i => { const c = R.specs[R.cut]; if (c && c.scene) return void F.go(c.scene); let j = i; while (j >= 0 && !sp.at['step-' + j]) j--; F.go(j >= 0 ? sp.at['step-' + j] : sp.at.stmt); };
      const track = () => {
        if (!pr.isConnected) return void follow.delete(track); const q = a.getBoundingClientRect(); if (q.bottom < BAR || q.top > innerHeight) return; /* the card first: asking about its inside would lay it out */ if (pr.classList.contains('collapsed') || !pin.offsetHeight) return; const r = pr.getBoundingClientRect(); if (r.bottom < BAR || r.top > innerHeight) return;
        if (!F) { try { F = window.FIG.mount($('.nfig', pin), sp, { pin: true, onSay: s => setCap(cap, s.say) }); } catch (e) { console.error(e); pin.remove(); follow.delete(track); return; } now = -1; }
        const lim = pin.getBoundingClientRect().bottom + Math.min(130, innerHeight * .16); let k = 0; steps.forEach((g, i) => { const e = els(g)[0]; if (e && e.getBoundingClientRect().top < lim) k = i; });
        if (k !== now) { now = k; steps.forEach((g, i) => els(g).forEach(e => e.classList.toggle('now', i === k))); show(k); }
      };
      R.on.push(() => { if (F) show(Math.max(0, now)); }); follow.add(track);
    }
    if (R && R.specs.some(c => c && c.breaks != null)) { // a condition is gone: say where the argument stops, and fade what no longer follows
      let note = null, snap = null;
      R.on.push(i => {
        if (note) note.remove(); if (snap) snap.remove(); note = snap = null; steps.forEach(g => els(g).forEach(e => e.classList.remove('ndead'))); const c = R.specs[i]; if (i < 0 || !c || c.breaks == null) return;
        const j = +String(c.breaks).replace('step-', ''), g = steps[j], e = g && els(g)[0]; if (!e) return; const back = t => btn('btn', t, () => { const y = e.getBoundingClientRect().top; R.pick(-1); window.scrollBy(0, e.getBoundingClientRect().top - y); });
        note = el('div', 'ngone', `<p>现在去掉了：${R.fz[i].cond}</p>`); note.append(back('放回去')); math(note); (pin || lab).after(note);
        snap = el('div', 'nsnap', `<b>断在这一步</b><p>${c.why}</p><div class="gbtns"></div>`); $('.gbtns', snap).append(back('放回去，接着往下'), btn('btn', '回到图那里', () => by((R.w).getBoundingClientRect().top - BAR))); math(snap); e.before(snap); steps.slice(j).forEach(x => els(x).forEach(y => y.classList.add('ndead')));
      });
      R.toBreak = () => { if (!snap || !snap.isConnected) return; pr.classList.remove('collapsed'); if (a.dataset.g != null) a.dataset.g = '3'; by(snap.getBoundingClientRect().top - BAR - (pin ? pin.offsetHeight + 6 : 0)); };
    }
    // cover the reasons and fill them in yourself; off unless asked for
    const gates = L.gates || [], all = P.flatMap(p => $$(':scope > .step', p)), undo = [];
    if (gates.length) {
      const c = btn('tbtn', '', () => { const v = !LS.get('gs-gap', false); LS.set('gs-gap', v); $$('.ptools .gapb').forEach(x => x.cover(v)); }); c.classList.add('gapb'); tools.append(c); lab.after(tools);
      c.cover = v => {
        c.textContent = v ? '不遮了' : '遮住理由，自己填'; c.classList.toggle('on', v); undo.splice(0).forEach(f => f()); if (!v) return;
        gates.forEach(g => {
          const host = all[g.step] || els(steps[g.step] || [])[0], link = host && $$('a', host).find(x => x.getAttribute('href') === '#' + g.ref); if (!link) return; const gap = btn('ngap', '凭什么？'); gap.dataset.t = link.textContent; link.replaceWith(gap);
          const same = $$('a', pr).filter(x => x.getAttribute('href') === '#' + g.ref); same.forEach(x => x.classList.add('nveil')); let o = null; const bare = () => same.forEach(x => x.classList.remove('nveil'));
          undo.push(() => { bare(); if (gap.isConnected) gap.replaceWith(link); if (o) o.remove(); });
          gap.addEventListener('click', () => {
            if (o) { o.remove(); o = null; return; } o = el('div', 'gopts qopts'); const why = el('p', 'mwhy bad'); why.hidden = true;
            GS.shuffle([{ ok: 1, t: g.text }].concat(g.wrong.map(v => ({ t: esc(GS.nm(v.ref)), why: v.why }))), g.ref + g.step).forEach(v => { const q = btn('qopt', `<span>${v.t}</span>`, () => { GS.score(id, !!v.ok); if (v.ok) { bare(); gap.replaceWith(link); link.classList.add('got'); o.remove(); o = null; } else { q.classList.add('no', 'wrong'); q.disabled = true; why.innerHTML = '<b>不对。</b>' + v.why; why.hidden = false; math(why); } }); o.append(q); });
            o.append(why); math(o); host.append(o);
          });
        });
      };
    }
  }
  let raf = 0; const tick = () => { raf = 0; follow.forEach(f => f()); }; const poke = () => { if (follow.size && !raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', poke, { passive: true }); addEventListener('resize', poke);

  // ---------- put together ----------
  GS.card = (a, b, n, id, layer) => {
    const L = layer[id] || {}, st = $(':scope > .stmt', b);
    if (L.hook) b.prepend(el('p', 'nhook', L.hook));
    const w = play(a, b, id, L, st); if (w) st ? st.after(w) : b.append(w);
    proof(a, b, id, L);
    if (L.quiz && L.quiz.length) { const z = el('div', 'nquiz', '<span class="lab">想一下</span>'); L.quiz.forEach((q, k) => z.append(GS.mcq(q, ok => GS.score(id, ok), id + k, id + '/' + k))); b.append(z); }
  };
  GS.cardsDone = root => { $$('.ptools .gapb', root).forEach(c => c.cover(!!LS.get('gs-gap', false))); poke(); };
  document.addEventListener('sec-ready', poke);
  GS.cutState = doc => $$('article.node', doc).map(a => { const R = reg.get(a); return R && R.cut >= 0 ? [a.id, R.cut] : null; }).filter(Boolean);
  GS.cutApply = (doc, l) => l.forEach(([id, i]) => { const a = document.getElementById(id), R = a && reg.get(a); if (R && R.fz[i]) R.pick(i); });
  // a finger that only meant to scroll must not leave a slider somewhere else
  document.addEventListener('pointerdown', e => { const r = e.target; if (r.type === 'range') r.was = r.value; }, true);
  document.addEventListener('pointercancel', e => { const r = e.target; if (r.type === 'range' && r.was != null && r.value !== r.was && !r.closest('.hscrub')) { r.value = r.was; ['input', 'change'].forEach(n => r.dispatchEvent(new Event(n, { bubbles: true }))); } }, true);
});

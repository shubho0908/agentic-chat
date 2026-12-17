/* Excalidraw-style motion engine. Everything is a pure function of time: seek(T) draws frame T.
   Palette = Excalidraw "open colour"; colour only carries meaning (see LEGEND in chapters). */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1920, H = 1080, CAP_H = 150, HEAD = 74;
  const CY = (HEAD + (H - CAP_H)) / 2;
  const GROUND = '#fbfaf6', INK = '#1e1e1e', MUTED = '#6b6b66';
  const C = {
    blue:   ['#1971c2', '#d0ebff'], violet: ['#6741d9', '#e5dbff'], orange: ['#e8590c', '#ffe8cc'],
    green:  ['#2f9e44', '#d3f9d8'], red:    ['#e03131', '#ffe3e3'], teal:   ['#0c8599', '#c5f6fa'],
    yellow: ['#f08c00', '#fff3bf'], pink:   ['#c2255c', '#ffdeeb'], gray:   ['#495057', '#e9ecef'],
    ink:    ['#1e1e1e', '#f1efe7'], white:  ['#1e1e1e', '#ffffff'],
  };
  const gen = rough.generator();
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const outExpo = x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const outCubic = x => 1 - Math.pow(1 - x, 3);
  const inOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const prog = (t, at, dur) => clamp((t - at) / Math.max(dur, 1e-6));
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h) % 2147483647 || 1; }
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // ---------- text metrics ----------
  const FONTS = { hand: 'Excalifont', sans: 'Inter', mono: 'Cascadia Code' };
  const mctx = document.createElement('canvas').getContext('2d');
  function measure(str, font, size, weight = 400) { mctx.font = `${weight} ${size}px ${FONTS[font] || font}`; return mctx.measureText(str).width; }
  function wrap(str, maxW, font, size, weight) {
    const out = [];
    for (const para of String(str).split('\n')) {
      const words = para.split(' '); let line = '';
      for (const w of words) {
        const test = line ? line + ' ' + w : w;
        if (line && measure(test, font, size, weight) > maxW) { out.push(line); line = w; } else line = test;
      }
      out.push(line);
    }
    return out;
  }
  // ---------- rough helpers ----------
  function rpaths(drawable) { return gen.toPaths(drawable); }
  function roundRectD(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return `M${x + r} ${y} L${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} L${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`;
  }
  function addStroke(parent, d, color, sw, extra) {
    return el('path', Object.assign({ d, fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, extra || {}), parent);
  }
  function setDraw(pathEl, p) { pathEl.setAttribute('stroke-dashoffset', (1 - p).toFixed(4)); }

  // ---------- scene builder ----------
  function makeScene(chapter, layout) {
    const root = el('g', { style: 'display:none' });
    const scene = { chapter, root, groups: [], curGroup: null, els: [], map: {}, cams: [], lead: layout.lead, segStart: layout.segStart, segDur: layout.segDur, dur: layout.dur, ids: 0 };
    const S = {};
    S.W = W; S.H = H; S.L = 70; S.R = 1850; S.T = 120; S.B = 930; S.CX = 960; S.CY = CY; S.C = C;
    S.t = (k, off = 0) => (scene.segStart[Math.min(k, scene.segStart.length - 1)] || 0) + off;
    S.end = (k) => S.t(k, scene.segDur[k] || 0);
    scene.curGroup = { els: [], fit: false }; scene.groups.push(scene.curGroup);
    const reg = (id, e) => { e.id = id; scene.els.push(e); scene.curGroup.els.push(e); scene.map[id] = e; return e; };
    const layer = (id, at = 0) => { const g = el('g', null, root); const e = { g, at, hideAt: Infinity, kind: 'node', upd: () => { }, bounds: { x: 0, y: 0, w: 0, h: 0 } }; reg(id, e); return e; };
    const seed = id => hash(chapter.id + id);
    const col = (c, i) => (C[c] || C.ink)[i];

    // ---- text
    S.txt = (id, x, y, str, o = {}) => {
      const e = layer(id, o.at ?? 0); const size = o.size || 30, font = o.font || 'hand', weight = o.weight || 400;
      const lines = o.w ? wrap(str, o.w, font, size, weight) : String(str).split('\n');
      const lh = size * (o.lh || 1.28); const align = o.align || 'l';
      const widths = lines.map(l => measure(l, font, size, weight)); const tw = Math.max(...widths); const th = lines.length * lh;
      const tx = align === 'c' ? x : align === 'r' ? x : x;
      const anchor = align === 'c' ? 'middle' : align === 'r' ? 'end' : 'start';
      const x0 = align === 'c' ? x - tw / 2 : align === 'r' ? x - tw : x;
      const cid = 'c' + (++scene.ids) + '_' + hash(chapter.id);
      const cp = el('clipPath', { id: cid }, e.g); const cr = el('rect', { x: x0 - 8, y: y - size, width: 0, height: th + size * 0.4 }, cp);
      const tg = el('g', { 'clip-path': `url(#${cid})` }, e.g);
      lines.forEach((l, i) => { const t = el('text', { x: tx, y: y + i * lh, 'text-anchor': anchor, 'font-family': FONTS[font] || font, 'font-size': size, 'font-weight': weight, fill: o.color ? (C[o.color] ? C[o.color][0] : o.color) : INK, 'letter-spacing': o.ls || 0 }, tg); t.textContent = l; });
      const dur = o.dur ?? Math.min(0.9, 0.25 + tw / 1800);
      e.bounds = { x: x0, y: y - size, w: tw, h: th + size * 0.3 };
      e.upd = t => { const p = outCubic(prog(t, e.at, dur)); cr.setAttribute('width', ((tw + 16) * p).toFixed(1)); };
      return e;
    };
    // ---- shapes
    function shapePaths(kind, x, y, w, h, o, sd) {
      const base = { roughness: o.rough ?? 1.0, bowing: 1, seed: sd, strokeWidth: o.lw || 2.2 };
      const ds = [];
      if (kind === 'rect') ds.push(gen.path(roundRectD(x, y, w, h, o.rx ?? 14), base));
      else if (kind === 'pill') ds.push(gen.path(roundRectD(x, y, w, h, h / 2), base));
      else if (kind === 'ellipse') ds.push(gen.ellipse(x + w / 2, y + h / 2, w, h, base));
      else if (kind === 'diamond') ds.push(gen.polygon([[x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]], base));
      else if (kind === 'db') {
        const ry = Math.min(18, h * 0.16);
        ds.push(gen.path(`M${x} ${y + ry} L${x} ${y + h - ry} A${w / 2} ${ry} 0 0 0 ${x + w} ${y + h - ry} L${x + w} ${y + ry}`, base));
        ds.push(gen.ellipse(x + w / 2, y + ry, w, ry * 2, base));
        ds.push(gen.path(`M${x} ${y + ry} A${w / 2} ${ry} 0 0 0 ${x + w} ${y + ry}`, Object.assign({}, base, { seed: sd + 3, roughness: 0.6 })));
      } else if (kind === 'doc') {
        const f = Math.min(26, w * 0.2);
        ds.push(gen.path(`M${x} ${y} L${x + w - f} ${y} L${x + w} ${y + f} L${x + w} ${y + h} L${x} ${y + h} Z M${x + w - f} ${y} L${x + w - f} ${y + f} L${x + w} ${y + f}`, base));
      } else if (kind === 'cloud') {
        ds.push(gen.path(`M${x + w * .22} ${y + h * .88} C${x - w * .03} ${y + h * .88} ${x - w * .02} ${y + h * .45} ${x + w * .2} ${y + h * .45} C${x + w * .2} ${y + h * .05} ${x + w * .62} ${y - h * .02} ${x + w * .66} ${y + h * .32} C${x + w * 1.0} ${y + h * .25} ${x + w * 1.06} ${y + h * .88} ${x + w * .78} ${y + h * .88} Z`, base));
      }
      return ds;
    }
    S.box = (id, x, y, w, h, o = {}) => {
      const e = layer(id, o.at ?? 0); const kind = o.shape || 'rect'; const sd = seed(id); const dur = o.dur ?? 0.7;
      const stroke = col(o.color || 'ink', 0), fillC = o.fill || col(o.color || 'ink', 1);
      e.bounds = { x, y, w, h }; e.shape = kind;
      const fillG = el('g', null, e.g), lineG = el('g', null, e.g), labG = el('g', null, e.g);
      const fillEls = [], lineEls = [];
      if (!o.nofill) {
        const fd = shapePaths(kind, x, y, w, h, o, sd);
        for (const d of fd) for (const p of rpaths(d)) { if (p.fill && p.fill !== 'none') {/* shouldn't happen */ } }
        // soft fill: use plain geometry path, solid
        let fillD = null;
        if (kind === 'rect') fillD = roundRectD(x, y, w, h, o.rx ?? 14); else if (kind === 'pill') fillD = roundRectD(x, y, w, h, h / 2);
        else if (kind === 'ellipse') fillD = `M${x} ${y + h / 2} a${w / 2} ${h / 2} 0 1 0 ${w} 0 a${w / 2} ${h / 2} 0 1 0 ${-w} 0Z`;
        else if (kind === 'diamond') fillD = `M${x + w / 2} ${y} L${x + w} ${y + h / 2} L${x + w / 2} ${y + h} L${x} ${y + h / 2}Z`;
        else if (kind === 'db') { const ry = Math.min(18, h * .16); fillD = `M${x} ${y + ry} A${w / 2} ${ry} 0 0 1 ${x + w} ${y + ry} L${x + w} ${y + h - ry} A${w / 2} ${ry} 0 0 1 ${x} ${y + h - ry}Z`; }
        else if (kind === 'doc') { const f = Math.min(26, w * .2); fillD = `M${x} ${y} L${x + w - f} ${y} L${x + w} ${y + f} L${x + w} ${y + h} L${x} ${y + h}Z`; }
        else if (kind === 'cloud') fillD = `M${x + w * .22} ${y + h * .88} C${x - w * .03} ${y + h * .88} ${x - w * .02} ${y + h * .45} ${x + w * .2} ${y + h * .45} C${x + w * .2} ${y + h * .05} ${x + w * .62} ${y - h * .02} ${x + w * .66} ${y + h * .32} C${x + w * 1.0} ${y + h * .25} ${x + w * 1.06} ${y + h * .88} ${x + w * .78} ${y + h * .88}Z`;
        if (fillD) fillEls.push(el('path', { d: fillD, fill: fillC, opacity: 0, stroke: 'none' }, fillG));
      }
      if (!o.noline) for (const d of shapePaths(kind, x, y, w, h, o, sd)) for (const p of rpaths(d)) lineEls.push(addStroke(lineG, p.d, stroke, o.lw || 2.2, o.dashed ? { 'stroke-dasharray': '' } : {}));
      // dashed outline: use real dasharray after draw complete
      const dashed = !!o.dashed;
      scene.warns = scene.warns || [];
      const hasIcon = !!o.icon; const ICON = hasIcon ? 34 : 0, IGAP = hasIcon ? 8 : 0;
      const kd = kind; let availW = w - 28, availH = h - 22, dyk = 0;
      if (kd === 'diamond') { availW = w * 0.55; availH = h * 0.5; } else if (kd === 'ellipse') { availW = w * 0.74; availH = h * 0.62; }
      else if (kd === 'db') { const ry = Math.min(18, h * 0.16); availH = h - ry * 3 - 10; dyk = ry * 0.9; } else if (kd === 'pill') { availW = w - h * 0.7; }
      const fs0 = o.fs || 30; let fs = fs0, sfs = o.sfs || 24; let lines = [], subs = [], totalH = 0, lh = 0, slh = 0;
      for (let guard = 0; guard < 40; guard++) {
        lines = o.label ? wrap(o.label, availW, 'hand', fs) : []; subs = o.sub ? wrap(o.sub, availW, 'sans', sfs, 500) : [];
        lh = fs * 1.2; slh = sfs * 1.32; totalH = ICON + IGAP + lines.length * lh + (subs.length ? subs.length * slh + 6 : 0) - (hasIcon ? 0 : IGAP);
        const wid = Math.max(0, ...lines.map(l => measure(l, 'hand', fs)), ...subs.map(l => measure(l, 'sans', sfs, 500)));
        if ((wid <= availW + 1 && totalH <= availH) || fs <= 16) break; fs -= 2; sfs = Math.max(14, sfs - 1);
      }
      { const wid = Math.max(0, ...lines.map(l => measure(l, 'hand', fs)), ...subs.map(l => measure(l, 'sans', sfs, 500)));
        if (wid > availW + 2 || totalH > availH + 2) scene.warns.push(`TEXT-OVERFLOW box '${id}' (${o.label || ''})`); else if (fs < fs0 * 0.78) scene.warns.push(`TEXT-SHRUNK box '${id}' ${fs0}->${fs}`);  if (o.label && fs < 24) scene.warns.push(`TEXT-SMALL box '${id}' fs ${fs}`); }
      const top = y + (h - totalH) / 2 + dyk + (o.dy || 0);
      const cy0 = top + ICON + IGAP + fs * 0.82;
      const labTexts = [];
      lines.forEach((l, i) => { const t = el('text', { x: x + w / 2, y: cy0 + i * lh, 'text-anchor': 'middle', 'font-family': 'Excalifont', 'font-size': fs, fill: o.tcolor ? (C[o.tcolor] ? C[o.tcolor][0] : o.tcolor) : INK, opacity: 0 }, labG); t.textContent = l; labTexts.push(t); });
      subs.forEach((l, i) => { const t = el('text', { x: x + w / 2, y: cy0 + (lines.length - 1) * lh + fs * 0.35 + sfs * 1.0 + 6 + i * slh, 'text-anchor': 'middle', 'font-family': 'Inter', 'font-size': sfs, 'font-weight': 500, fill: MUTED, opacity: 0 }, labG); t.textContent = l; labTexts.push(t); });
      let iconE = null;
      if (hasIcon) { iconE = S._icon(labG, o.icon, x + w / 2 - 17, top, 34, stroke, sd); }
      if ((o.nofill && o.dashed) || o.container) e.kind = 'container';
      e.flashAt = []; e.ringAt = [];
      let settled = false;
      e.upd = t => {
        const p = prog(t, e.at, dur); const q = outExpo(p);
        const lp = clamp(p / 0.65); lineEls.forEach(l => setDraw(l, outCubic(lp)));
        fillEls.forEach(f => f.setAttribute('opacity', (clamp((p - 0.3) / 0.5) * (o.fillOp ?? 0.95)).toFixed(3)));
        const tp = prog(t, e.at + dur * 0.55, 0.3); labTexts.forEach(l => l.setAttribute('opacity', tp.toFixed(3)));
        if (iconE) iconE.upd(t, e.at + dur * 0.4);
        if (dashed && p >= 1 && !settled) { lineEls.forEach(l => { l.removeAttribute('pathLength'); l.setAttribute('stroke-dasharray', '9 9'); l.setAttribute('stroke-dashoffset', 0); }); settled = true; }
        if (dashed && p < 1 && settled) { settled = false; lineEls.forEach(l => { l.setAttribute('pathLength', 1); l.setAttribute('stroke-dasharray', '1 1'); }); }
        // flash (colour pulse)
        let fl = 0; for (const f of e.flashAt) { const pp = prog(t, f, 0.9); if (pp > 0 && pp < 1) fl = Math.max(fl, Math.sin(Math.PI * pp)); }
        const sc = 1 + 0.035 * fl; const cx = x + w / 2, cyy = y + h / 2;
        e.g.setAttribute('transform', fl > 0 ? `translate(${cx} ${cyy}) scale(${sc.toFixed(4)}) translate(${-cx} ${-cyy})` : '');
        lineEls.forEach(l => l.setAttribute('stroke-width', ((o.lw || 2.2) * (1 + fl * 0.9)).toFixed(2)));
      };
      return e;
    };
    S.flash = (id, ...ats) => { const e = scene.map[id]; if (e && e.flashAt) e.flashAt.push(...ats); };
    // ---- icons (lucide, roughened)
    S._icon = (parent, name, x, y, size, color, sd) => {
      const def = ICONS[name]; const g = el('g', { transform: `translate(${x} ${y}) scale(${size / 24})` }, parent); const strokes = [];
      if (!def) return { upd() { } };
      def.forEach((n, i) => {
        const base = { roughness: 0.7, bowing: 0.5, seed: sd + i, strokeWidth: 2 };
        let d = null; const a = n.a;
        if (n.t === 'path') d = gen.path(a.d, base); else if (n.t === 'circle') d = gen.circle(+a.cx, +a.cy, a.r * 2, base);
        else if (n.t === 'rect') d = gen.path(roundRectD(+a.x || 0, +a.y || 0, +a.width, +a.height, +a.rx || 0), base);
        else if (n.t === 'line') d = gen.line(+a.x1, +a.y1, +a.x2, +a.y2, base); else if (n.t === 'polyline') d = gen.linearPath(a.points.trim().split(/[\s,]+/).map(Number).reduce((r, v, k, arr) => (k % 2 ? r : (r.push([v, arr[k + 1]]), r)), []), base);
        else if (n.t === 'ellipse') d = gen.ellipse(+a.cx, +a.cy, a.rx * 2, a.ry * 2, base);
        else if (n.t === 'polygon') d = gen.polygon(a.points.trim().split(/[\s,]+/).map(Number).reduce((r, v, k, arr) => (k % 2 ? r : (r.push([v, arr[k + 1]]), r)), []), base);
        if (d) for (const p of rpaths(d)) strokes.push(addStroke(g, p.d, color, 2, { 'stroke-width': 2 }));
      });
      return { g, upd: (t, at) => { const p = outCubic(prog(t, at, 0.5)); strokes.forEach(s => setDraw(s, p)); } };
    };
    S.icon = (id, name, x, y, size, o = {}) => {
      const e = layer(id, o.at ?? 0); const ic = S._icon(e.g, name, x, y, size, C[o.color]?.[0] || o.color || INK, seed(id)); e.bounds = { x, y, w: size, h: size };
      e.upd = t => ic.upd(t, e.at); return e;
    };
    // ---- anchors & arrows
    function anchor(spec) {
      if (Array.isArray(spec)) return { p: spec, d: null };
      const m = /^([^@]+)@([lrtbc])([+-]\d+)?$/.exec(spec); if (!m) throw new Error('bad anchor ' + spec);
      const e = scene.map[m[1]]; if (!e) throw new Error('missing element ' + m[1] + ' in ' + chapter.id);
      const b = e.bounds, off = m[3] ? +m[3] : 0, s = m[2];
      if (s === 'r') return { p: [b.x + b.w, b.y + b.h / 2 + off], d: [1, 0] }; if (s === 'l') return { p: [b.x, b.y + b.h / 2 + off], d: [-1, 0] };
      if (s === 't') return { p: [b.x + b.w / 2 + off, b.y], d: [0, -1] }; if (s === 'b') return { p: [b.x + b.w / 2 + off, b.y + b.h], d: [0, 1] };
      return { p: [b.x + b.w / 2, b.y + b.h / 2], d: null };
    }
    S.arrow = (id, from, to, o = {}) => {
      const e = layer(id, o.at ?? 0); e.kind = 'arrow'; e.from = typeof from === 'string' ? from.split('@')[0] : null; e.to = typeof to === 'string' ? to.split('@')[0] : null; const A = anchor(from), B = anchor(to); const gap = o.gap ?? 7;
      let a = A.p.slice(), b = B.p.slice();
      if (A.d) { a[0] += A.d[0] * gap; a[1] += A.d[1] * gap; } if (B.d) { b[0] += B.d[0] * gap; b[1] += B.d[1] * gap; }
      let pts; const mode = o.mode || 'straight';
      if (o.via) pts = [a, ...o.via, b];
      else if (mode === 'elbow') { const horiz = A.d ? A.d[0] !== 0 : Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]); if (horiz) { const mx = o.mid ?? (a[0] + b[0]) / 2; pts = [a, [mx, a[1]], [mx, b[1]], b]; } else { const my = o.mid ?? (a[1] + b[1]) / 2; pts = [a, [a[0], my], [b[0], my], b]; } }
      else pts = [a, b];
      const clean = pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.5);
      const color = col(o.color || 'ink', 0); const lw = o.lw || 2.6; const dur = o.dur ?? 0.7; const sd = seed(id);
      const base = { roughness: o.rough ?? 0.9, bowing: 0.8, seed: sd, strokeWidth: lw };
      const dr = mode === 'curve' && !o.via ? gen.curve([a, [(a[0] + b[0]) / 2 + (o.bend || 0) * (b[1] - a[1]) * 0.0, (a[1] + b[1]) / 2 + (o.bend || 0)], b], base) : gen.linearPath(clean, base);
      const lineEls = rpaths(dr).map(p => addStroke(e.g, p.d, color, lw));
      const last = clean[clean.length - 1], prev = clean[clean.length - 2]; const ang = Math.atan2(last[1] - prev[1], last[0] - prev[0]);
      const hl = o.head === false ? 0 : 17; const mk = (pt, an) => { const p1 = [pt[0] - hl * Math.cos(an - 0.45), pt[1] - hl * Math.sin(an - 0.45)], p2 = [pt[0] - hl * Math.cos(an + 0.45), pt[1] - hl * Math.sin(an + 0.45)]; return rpaths(gen.linearPath([p1, pt, p2], { roughness: 0.5, seed: sd + 9, strokeWidth: lw })).map(p => addStroke(e.g, p.d, color, lw)); };
      const headEls = hl ? mk(last, ang) : []; const tailEls = o.both ? mk(clean[0], Math.atan2(clean[0][1] - clean[1][1], clean[0][0] - clean[1][0])) : [];
      let flowEl = null; if (o.flow) { flowEl = el('path', { d: 'M' + clean.map(p => p.join(' ')).join(' L'), fill: 'none', stroke: color, 'stroke-width': lw + 2.4, 'stroke-linecap': 'round', 'stroke-dasharray': '2 26', opacity: 0 }, e.g); }
      const lens = []; let total = 0; for (let i = 1; i < clean.length; i++) { const l = Math.hypot(clean[i][0] - clean[i - 1][0], clean[i][1] - clean[i - 1][1]); lens.push(l); total += l; }
      e.pts = clean; e.total = total; e.color = color;
      e.at_ = (f) => { let d = clamp(f) * total; for (let i = 0; i < lens.length; i++) { if (d <= lens[i] || i === lens.length - 1) { const k = lens[i] ? clamp(d / lens[i]) : 0; return [lerp(clean[i][0], clean[i + 1][0], k), lerp(clean[i][1], clean[i + 1][1], k)]; } d -= lens[i]; } return last; };
      // label
      let labG = null, labBg = null, labT = null;
      if (o.label) { const fs = o.fs || 27; const lines = wrap(o.label, o.lw2 || 260, 'hand', fs); const tw = Math.max(...lines.map(l => measure(l, 'hand', fs))); const mp = e.at_(o.lpos ?? 0.5); const ox = o.lx || 0, oy = o.ly || 0; labG = el('g', { opacity: 0 }, e.g); e.labelRect = { x: mp[0] - tw / 2 - 8 + ox, y: mp[1] - fs * 0.95 + oy - (lines.length - 1) * fs * 0.6, w: tw + 16, h: lines.length * fs * 1.2 + 6 }; labBg = el('rect', { x: mp[0] - tw / 2 - 8 + ox, y: mp[1] - fs * 0.95 + oy - (lines.length - 1) * fs * 0.6, width: tw + 16, height: lines.length * fs * 1.2 + 6, fill: GROUND, rx: 6 }, labG); lines.forEach((l, i) => { const t = el('text', { x: mp[0] + ox, y: mp[1] + oy + i * fs * 1.2 - (lines.length - 1) * fs * 0.6 + fs * 0.1, 'text-anchor': 'middle', 'font-family': 'Excalifont', 'font-size': fs, fill: o.lcolor ? (C[o.lcolor]?.[0] || o.lcolor) : INK }, labG).textContent = l; }); }
      e.bounds = { x: Math.min(...clean.map(p => p[0])), y: Math.min(...clean.map(p => p[1])), w: Math.max(...clean.map(p => p[0])) - Math.min(...clean.map(p => p[0])), h: Math.max(...clean.map(p => p[1])) - Math.min(...clean.map(p => p[1])) };
      e.upd = t => {
        const p = prog(t, e.at, dur); const lp = outCubic(clamp(p / 0.82)); lineEls.forEach(l => setDraw(l, lp));
        const hp = clamp((p - 0.8) / 0.2); headEls.concat(tailEls).forEach(h => setDraw(h, hp));
        if (labG) labG.setAttribute('opacity', clamp((p - 0.45) / 0.3).toFixed(2));
        if (flowEl) { const on = p >= 1 && (o.flowUntil === undefined || t < o.flowUntil); flowEl.setAttribute('opacity', on ? 0.55 : 0); flowEl.setAttribute('stroke-dashoffset', (-(t - e.at) * 44).toFixed(1)); }
        if (o.dashed) { lineEls.forEach(l => { if (p >= 1) { l.removeAttribute('pathLength'); l.setAttribute('stroke-dasharray', '10 9'); l.setAttribute('stroke-dashoffset', '0'); } }); }
      };
      return e;
    };
    S.line = (id, pts, o = {}) => { const a = S.arrow(id, pts[0], pts[pts.length - 1], Object.assign({ head: false, via: pts.slice(1, -1), gap: 0 }, o)); return a; };
    S.packet = (id, arrowId, at, dur, o = {}) => {
      const a = scene.map[arrowId]; if (!a) throw new Error('packet: no arrow ' + arrowId); const e = layer(id, at); e.kind = 'deco'; const color = col(o.color || 'orange', 0);
      const r = o.r || 11; let body; const lab = o.label;
      if (lab) { const fs = o.fs || 19; const tw = measure(lab, 'hand', fs) + 20; body = el('g', null, e.g); el('rect', { x: -tw / 2, y: -fs * 0.8, width: tw, height: fs * 1.6, rx: fs * 0.8, fill: col(o.color || 'orange', 1), stroke: color, 'stroke-width': 2 }, body); el('text', { 'text-anchor': 'middle', y: fs * 0.3, 'font-family': 'Excalifont', 'font-size': fs, fill: INK }, body).textContent = lab; }
      else { body = el('g', null, e.g); el('circle', { r, fill: color, stroke: GROUND, 'stroke-width': 3 }, body); }
      e.hideAt = at + dur + 0.05; const rev = !!o.rev;
      e.upd = t => { const p = prog(t, at, dur); let f = (o.ease === 'lin' ? p : inOut(p)); if (rev) f = 1 - f; const pt = a.at_(f); const s = p < 0.08 ? p / 0.08 : p > 0.92 ? (1 - p) / 0.08 : 1; body.setAttribute('transform', `translate(${pt[0].toFixed(1)} ${pt[1].toFixed(1)}) scale(${clamp(s, 0.01, 1).toFixed(3)})`); };
      return e;
    };
    // ---- annotations
    S.mark = (id, target, type, at, o = {}) => {
      const t = typeof target === 'string' ? scene.map[target].bounds : { x: target[0], y: target[1], w: target[2], h: target[3] }; const e = layer(id, at);
      e.kind = 'deco'; const pad = o.pad ?? 14, color = C[o.color || 'red'][0]; const sd = seed(id);
      let d; if (type === 'underline') d = gen.line(t.x, t.y + t.h + pad * 0.5, t.x + t.w, t.y + t.h + pad * 0.5 + 3, { roughness: 1.4, seed: sd, strokeWidth: 3.2 });
      else if (type === 'rect') d = gen.rectangle(t.x - pad, t.y - pad, t.w + pad * 2, t.h + pad * 2, { roughness: 1.6, seed: sd, strokeWidth: 3 });
      else d = gen.ellipse(t.x + t.w / 2, t.y + t.h / 2, t.w + pad * 2.4, t.h + pad * 2.4, { roughness: 1.5, seed: sd, strokeWidth: 3.2, curveFitting: 0.95 });
      const ps = rpaths(d).map(p => addStroke(e.g, p.d, color, 3.2)); const dur = o.dur ?? 0.6; e.hideAt = o.until ?? Infinity;
      e.upd = t => { const p = outCubic(prog(t, at, dur)); ps.forEach(s => setDraw(s, p)); }; e.bounds = t; return e;
    };
    S.glyph = (id, kind, x, y, size, at, o = {}) => { // check / cross / star / question
      const e = layer(id, at); e.kind = 'deco'; const color = C[o.color || (kind === 'check' ? 'green' : 'red')][0]; const sd = seed(id); let ds = [];
      if (kind === 'check') ds = [gen.linearPath([[x, y + size * .55], [x + size * .35, y + size * .9], [x + size, y]], { roughness: 1.1, seed: sd, strokeWidth: 5 })];
      else if (kind === 'cross') ds = [gen.line(x, y, x + size, y + size, { roughness: 1.1, seed: sd, strokeWidth: 5 }), gen.line(x + size, y, x, y + size, { roughness: 1.1, seed: sd + 1, strokeWidth: 5 })];
      else if (kind === 'dot') ds = [gen.circle(x + size / 2, y + size / 2, size, { roughness: 1, seed: sd, strokeWidth: 4, fill: color, fillStyle: 'solid' })];
      const ps = ds.flatMap(d => rpaths(d)).map(p => addStroke(e.g, p.d, color, 5)); e.bounds = { x, y, w: size, h: size };
      e.upd = t => { const p = outCubic(prog(t, at, 0.45)); ps.forEach(s => setDraw(s, p)); }; return e;
    };
    S.hide = (ids, at) => { (Array.isArray(ids) ? ids : [ids]).forEach(id => { const e = scene.map[id]; if (e) e.hideAt = at; }); };
    S.hideAll = (at, except = []) => { scene.curGroup = { els: [], fit: true }; scene.groups.push(scene.curGroup); scene.els.forEach(e => { if (!except.includes(e.id) && e.hideAt === Infinity) e.hideAt = at; }); };
    // ---- code card
    S.code = (id, x, y, w, lines, o = {}) => {
      const e = layer(id, o.at ?? 0); const fs = o.fs || 21, lh = fs * 1.5; const padX = 22, padT = o.title ? 52 : 22; const h = padT + lines.length * lh + 20; const sd = seed(id);
      const bgD = roundRectD(x, y, w, h, 12); el('path', { d: bgD, fill: '#f1efe7', stroke: 'none' }, e.g);
      const out = rpaths(gen.path(bgD, { roughness: 0.8, seed: sd, strokeWidth: 2 })).map(p => addStroke(e.g, p.d, '#495057', 2));
      if (o.title) { el('text', { x: x + padX, y: y + 34, 'font-family': 'Inter', 'font-size': 19, 'font-weight': 600, fill: MUTED }, e.g).textContent = o.title; }
      const rows = lines.map((ln, i) => {
        const obj = typeof ln === 'string' ? { s: ln } : ln; const gy = y + padT + i * lh;
        const hl = obj.hl ? el('rect', { x: x + 8, y: gy - fs * 0.05, width: 0, height: lh * 0.92, fill: '#ffe066', opacity: 0.75, rx: 4 }, e.g) : null;
        const cid = 'k' + (++scene.ids) + hash(chapter.id); const cp = el('clipPath', { id: cid }, e.g); const cr = el('rect', { x: x, y: gy - 4, width: 0, height: lh }, cp);
        const t = el('text', { x: x + padX, y: gy + fs * 0.95, 'font-family': 'Cascadia Code', 'font-size': fs, fill: obj.c ? (C[obj.c]?.[0] || obj.c) : INK, 'clip-path': `url(#${cid})`, 'xml:space': 'preserve', style: 'white-space:pre;font-variant-ligatures:none;font-feature-settings:"liga" 0,"calt" 0' }, e.g); t.textContent = obj.s;
        return { obj, hl, cr, i };
      });
      const stag = o.stagger ?? 0.1; e.bounds = { x, y, w, h };
      e.upd = t => {
        const p = outCubic(prog(t, e.at, 0.5)); out.forEach(s => setDraw(s, p));
        rows.forEach(r => { const rp = outCubic(prog(t, e.at + 0.3 + r.i * stag, 0.35)); r.cr.setAttribute('width', (w * rp).toFixed(1)); if (r.hl) { const hp = outCubic(prog(t, r.obj.at != null ? r.obj.at : e.at + 0.6 + r.i * stag, 0.4)); r.hl.setAttribute('width', ((w - 16) * hp).toFixed(1)); } });
      }; return e;
    };
    // ---- sticky note
    S.note = (id, x, y, w, str, o = {}) => {
      const e = layer(id, o.at ?? 0); const fs = o.fs || 25; const lines = wrap(str, w - 36, 'hand', fs); const h = lines.length * fs * 1.25 + 40; const rot = o.rot ?? -1.5; const sd = seed(id);
      const g = el('g', { transform: `rotate(${rot} ${x + w / 2} ${y + h / 2})` }, e.g);
      el('path', { d: roundRectD(x + 5, y + 7, w, h, 6), fill: '#00000010' }, g);
      const fill = el('path', { d: roundRectD(x, y, w, h, 6), fill: C[o.color || 'yellow'][1], opacity: 0 }, g);
      const ls = rpaths(gen.path(roundRectD(x, y, w, h, 6), { roughness: 0.9, seed: sd, strokeWidth: 1.8 })).map(p => addStroke(g, p.d, C[o.color || 'yellow'][0], 1.8));
      const ts = lines.map((l, i) => { const t = el('text', { x: x + 18, y: y + 38 + i * fs * 1.25, 'font-family': 'Excalifont', 'font-size': fs, fill: INK, opacity: 0 }, g); t.textContent = l; return t; });
      e.bounds = { x, y, w, h };
      e.upd = t => { const p = prog(t, e.at, 0.5); ls.forEach(s => setDraw(s, outCubic(p))); fill.setAttribute('opacity', clamp(p * 1.4).toFixed(2)); ts.forEach((tx, i) => tx.setAttribute('opacity', clamp((t - e.at - 0.25 - i * 0.12) / 0.25).toFixed(2))); }; return e;
    };
    // ---- bullet list
    S.list = (id, x, y, items, o = {}) => {
      const e = layer(id, o.at ?? 0); const fs = o.fs || 28; const lh = o.lh || fs * 1.55; const stag = o.stagger ?? 0.55; const rows = [];
      let cy = y;
      items.forEach((it, i) => {
        const obj = typeof it === 'string' ? { s: it } : it; const lines = wrap(obj.s, o.w || 700, 'hand', fs);
        const cid = 'l' + (++scene.ids) + hash(chapter.id); const cp = el('clipPath', { id: cid }, e.g); const cr = el('rect', { x: x - 4, y: cy - fs, width: 0, height: lines.length * fs * 1.25 + fs * .5 }, cp);
        const g = el('g', { 'clip-path': `url(#${cid})` }, e.g); const bc = C[obj.c || o.color || 'blue'];
        const dot = gen.circle(x + 8, cy - fs * 0.3, 11, { roughness: 1, seed: seed(id + i), fill: bc[0], fillStyle: 'solid', strokeWidth: 1 }); rpaths(dot).forEach(p => el('path', { d: p.d, fill: p.fill && p.fill !== 'none' ? p.fill : 'none', stroke: bc[0], 'stroke-width': 1.5 }, g));
        lines.forEach((l, k) => { const t = el('text', { x: x + 32, y: cy + k * fs * 1.25, 'font-family': 'Excalifont', 'font-size': fs, fill: INK }, g); t.textContent = l; });
        const tw = Math.max(...lines.map(l => measure(l, 'hand', fs))) + 50; rows.push({ cr, tw, at: obj.at != null ? obj.at : null, i }); cy += Math.max(lh, lines.length * fs * 1.25 + 10);
      });
      e.bounds = { x, y: y - fs, w: Math.max(...rows.map(r => r.tw)), h: cy - y + fs * 0.2 };
      e.upd = t => rows.forEach(r => { const a = r.at != null ? r.at : e.at + r.i * stag; r.cr.setAttribute('width', (r.tw * outCubic(prog(t, a, 0.5))).toFixed(1)); }); return e;
    };
    // ---- trade-off card (win/cost)
    S.trade = (id, x, y, w, d, o = {}) => {
      const e = layer(id, o.at ?? 0); const fs = o.fs || 34; const colW = (w - 60) / 2; const sd = seed(id);
      const winL = wrap(d.win, colW - 20, 'hand', fs), costL = wrap(d.cost, colW - 20, 'hand', fs); const rows = Math.max(winL.length, costL.length);
      const h = 170 + rows * fs * 1.3 + 30;
      el('path', { d: roundRectD(x, y, w, h, 16), fill: '#fffdf4', stroke: 'none' }, e.g);
      const outl = rpaths(gen.path(roundRectD(x, y, w, h, 16), { roughness: 1, seed: sd, strokeWidth: 2.6 })).map(p => addStroke(e.g, p.d, '#f08c00', 2.6));
      const t1 = el('text', { x: x + 28, y: y + 56, 'font-family': 'Excalifont', 'font-size': 42, fill: INK, opacity: 0 }, e.g); t1.textContent = 'Trade-off: ' + d.title;
      el('line', { x1: x + 24, y1: y + 76, x2: x + w - 24, y2: y + 76, stroke: '#ced4da', 'stroke-width': 1.5 }, e.g);
      const wh = el('text', { x: x + 28, y: y + 128, 'font-family': 'Excalifont', 'font-size': 36, fill: C.green[0], opacity: 0 }, e.g); wh.textContent = 'WIN';
      const ch = el('text', { x: x + 30 + colW + 20, y: y + 128, 'font-family': 'Excalifont', 'font-size': 36, fill: C.red[0], opacity: 0 }, e.g); ch.textContent = 'COST';
      const col1 = winL.map((l, i) => { const t = el('text', { x: x + 28, y: y + 180 + i * fs * 1.3, 'font-family': 'Excalifont', 'font-size': fs, fill: INK, opacity: 0 }, e.g); t.textContent = l; return t; });
      const col2 = costL.map((l, i) => { const t = el('text', { x: x + 30 + colW + 20, y: y + 180 + i * fs * 1.3, 'font-family': 'Excalifont', 'font-size': fs, fill: INK, opacity: 0 }, e.g); t.textContent = l; return t; });
      const winAt = o.winAt ?? (e.at + 0.8), costAt = o.costAt ?? (e.at + 1.8);
      el('line', { x1: x + w / 2, y1: y + 94, x2: x + w / 2, y2: y + h - 16, stroke: '#ced4da', 'stroke-width': 1.5, 'stroke-dasharray': '6 6' }, e.g);
      e.bounds = { x, y, w, h };
      e.upd = t => { const p = prog(t, e.at, 0.7); outl.forEach(s => setDraw(s, outCubic(p))); t1.setAttribute('opacity', clamp((p - .3) / .3)); wh.setAttribute('opacity', clamp((t - winAt) / .3)); ch.setAttribute('opacity', clamp((t - costAt) / .3)); col1.forEach((tx, i) => tx.setAttribute('opacity', clamp((t - winAt - 0.1 - i * .12) / .3))); col2.forEach((tx, i) => tx.setAttribute('opacity', clamp((t - costAt - 0.1 - i * .12) / .3))); };
      return e;
    };
    // ---- table / schema card
    S.table = (id, x, y, w, title, rows, o = {}) => {
      const e = layer(id, o.at ?? 0); const fs = o.fs || 27, rh = fs * 1.6, hh = 60; const h = hh + rows.length * rh + 22; const sd = seed(id); const c = C[o.color || 'green'];
      el('path', { d: roundRectD(x, y, w, h, 10), fill: '#ffffff', stroke: 'none' }, e.g);
      const hd = el('path', { d: `M${x} ${y + hh} L${x} ${y + 10} Q${x} ${y} ${x + 10} ${y} L${x + w - 10} ${y} Q${x + w} ${y} ${x + w} ${y + 10} L${x + w} ${y + hh}Z`, fill: c[1], opacity: 0 }, e.g);
      const ol = rpaths(gen.path(roundRectD(x, y, w, h, 10), { roughness: 0.9, seed: sd, strokeWidth: 2.2 })).map(p => addStroke(e.g, p.d, c[0], 2.2));
      const tt = el('text', { x: x + 16, y: y + 42, 'font-family': 'Excalifont', 'font-size': 36, fill: INK, opacity: 0 }, e.g); tt.textContent = title;
      const rs = rows.map((r, i) => { const obj = typeof r === 'string' ? { s: r } : r; const parts = obj.s.split('|'); const g = el('g', { opacity: 0 }, e.g); const t1 = el('text', { x: x + 16, y: y + hh + 26 + i * rh, 'font-family': 'Cascadia Code', 'font-size': fs - 1, fill: obj.c ? C[obj.c][0] : INK }, g); t1.textContent = parts[0]; if (parts[1]) { const t2 = el('text', { x: x + w - 16, y: y + hh + 26 + i * rh, 'text-anchor': 'end', 'font-family': 'Cascadia Code', 'font-size': fs - 3, fill: MUTED }, g); t2.textContent = parts[1]; } return g; });
      e.bounds = { x, y, w, h };
      e.upd = t => { const p = prog(t, e.at, 0.6); ol.forEach(s => setDraw(s, outCubic(p))); hd.setAttribute('opacity', clamp((p - .3) / .4)); tt.setAttribute('opacity', clamp((p - .3) / .4)); rs.forEach((g, i) => g.setAttribute('opacity', clamp((t - e.at - 0.35 - i * 0.07) / 0.25).toFixed(2))); }; return e;
    };
    // ---- gauge/bar (token budget etc.) : segments [{w,color,label}] left→right inside rough frame
    S.bar = (id, x, y, w, h, segs, o = {}) => {
      const e = layer(id, o.at ?? 0); const sd = seed(id); const total = segs.reduce((s, q) => s + q.v, 0); let cx = x; const rects = [];
      segs.forEach((q, i) => { const sw = w * q.v / total; const r = el('rect', { x: cx, y, width: 0, height: h, fill: C[q.c || 'blue'][1], stroke: 'none' }, e.g); const tx = el('text', { x: cx + sw / 2, y: y + h / 2 + 8, 'text-anchor': 'middle', 'font-family': 'Excalifont', 'font-size': o.fs || 24, fill: INK, opacity: 0 }, e.g); tx.textContent = q.l || ''; rects.push({ r, tx, sw, cx, i }); cx += sw; });
      const ol = rpaths(gen.path(roundRectD(x, y, w, h, 8), { roughness: 0.9, seed: sd, strokeWidth: 2.4 })).map(p => addStroke(e.g, p.d, INK, 2.4));
      e.bounds = { x, y, w, h };
      e.upd = t => { const p0 = prog(t, e.at, 0.5); ol.forEach(s => setDraw(s, outCubic(p0))); rects.forEach(q => { const p = outExpo(prog(t, e.at + 0.2 + q.i * 0.25, 0.7)); q.r.setAttribute('width', (q.sw * p).toFixed(1)); q.tx.setAttribute('opacity', clamp((t - e.at - 0.6 - q.i * .25) / .3)); }); }; return e;
    };
    // ---- camera
    S.cam = (at, to, dur = 1.1) => { scene.cams.push({ at, dur, to: { x: to.x ?? 960, y: to.y ?? CY, z: to.z ?? 1 } }); };
    S.scene = scene; S.rawLayer = layer; S.anchor = anchor;
    return { S, scene };
  }

  // ---------- global assembly ----------
  const stage = document.getElementById('stage');
  const world = el('g', { id: 'world' }, stage), hud = el('g', { id: 'hud' }, stage);
  const GAP = 0.42, LEAD = 1.7, TAIL = 1.1;
  const timing = window.TIMING || {};
  const chapters = window.CHAPTERS || [];
  let T0 = 0; const infos = [];
  function estDur(seg) { return Math.max(2.0, seg.en.length * 0.062 + 0.8); }
  const sceneObjs = chapters.map((ch, ci) => {
    const segDur = ch.segs.map((s, k) => timing[ch.id + ':' + k] ?? estDur(s));
    const segStart = []; let cur = LEAD; segDur.forEach(d => { segStart.push(cur); cur += d + GAP; });
    const dur = cur + TAIL; const info = { ch, start: T0, dur, segStart, segDur, idx: ci }; infos.push(info); T0 += dur;
    return null;
  });
  window.TOTAL = T0; window.INFOS = infos.map(i => ({ id: i.ch.id, title: i.ch.title, start: i.start, dur: i.dur, segStart: i.segStart, segDur: i.segDur }));
  const built = [];
  function buildAll() {
    infos.forEach(info => {
      const { S, scene } = makeScene(info.ch, { lead: LEAD, segStart: info.segStart, segDur: info.segDur, dur: info.dur });
      scene.root = scene.root; world.appendChild(scene.root);
      // title card
      const tcA = S.txt('__title', 960, CY + 10, info.ch.title, { size: 104, align: 'c', w: 1500, at: 0.12, dur: 0.9, lh: 1.15 });
      const sub = S.txt('__num', 960, CY - 130, 'chapter ' + String(info.idx + 1).padStart(2, '0') + ' / ' + String(infos.length).padStart(2, '0'), { size: 34, align: 'c', at: 0.0, dur: 0.6, color: 'gray' });
      const ul = S.rawLayer('__ul', 0.5); { const tb = tcA.bounds; const ds = rpaths(gen.line(960 - tb.w / 2 - 6, CY + 10 + 34 + (tb.h > 160 ? tb.h - 110 : 0), 960 + tb.w / 2 + 6, CY + 12 + 34 + (tb.h > 160 ? tb.h - 110 : 0), { roughness: 1.6, seed: 7, strokeWidth: 5 })).map(p => addStroke(ul.g, p.d, '#e8590c', 5)); ul.upd = t => ds.forEach(s => setDraw(s, outCubic(prog(t, 0.55, 0.6)))); }
      scene.titleEls = ['__title', '__num', '__ul'];
      scene.curGroup = { els: [], fit: true }; scene.groups.push(scene.curGroup);
      info.ch.build(S, info.segStart, info.segDur);
      fitGroups(scene);
      scene.titleEls.forEach(id => { scene.map[id].hideAt = LEAD - 0.1; });
      built.push({ info, S, scene });
    });
  }
  function fitGroups(scene) {
    for (const g of scene.groups) {
      if (!g.fit) continue; const els = g.els.filter(e => e.bounds && e.bounds.w > 0 && !(e.noFit)); if (!els.length) continue;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of els) { const b = e.bounds; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }
      const bw = x1 - x0, bh = y1 - y0; const s = Math.min(1.28, 1700 / bw, 780 / bh); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const wg = el('g', { transform: `translate(960 ${CY}) scale(${s.toFixed(4)}) translate(${-cx.toFixed(1)} ${-cy.toFixed(1)})` }, scene.root);
      for (const e of g.els) wg.appendChild(e.g);
    }
  }
  function segs(pts) { const r = []; for (let i = 1; i < pts.length; i++) r.push([pts[i - 1], pts[i]]); return r; }
  function segRect(a, b, r) { // does segment a-b intersect rect r={x,y,w,h}?
    const x0 = r.x, y0 = r.y, x1 = r.x + r.w, y1 = r.y + r.h; let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
    const p = [-dx, dx, -dy, dy], q = [a[0] - x0, x1 - a[0], a[1] - y0, y1 - a[1]];
    for (let i = 0; i < 4; i++) { if (p[i] === 0) { if (q[i] < 0) return false; } else { const t = q[i] / p[i]; if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } }
    return true;
  }
  function segSeg(p1, p2, p3, p4) { const d = (a, b, c) => (c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0]); const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4); return d1 * d2 < 0 && d3 * d4 < 0; }
  const infl = (b, k) => ({ x: b.x - k, y: b.y - k, w: b.w + 2 * k, h: b.h + 2 * k });
  window.lint = function () {
    const out = [];
    for (const { info, scene } of built) {
      const W_ = x => `[${info.ch.id}]`; const els = scene.els.filter(e => !String(e.id).startsWith('__'));
      (scene.warns || []).forEach(w => out.push(W_() + ' ' + w));
      info.ch.segs.forEach((sg, k) => { if (sg.en.length > 175) out.push(`${W_()} CAPTION-LONG seg ${k} (${sg.en.length} chars)`); });
      const end = e => (e.hideAt === Infinity ? 1e9 : e.hideAt); const both = (a, b) => a.at < end(b) - 0.05 && b.at < end(a) - 0.05;
      const nodes = els.filter(e => e.kind === 'node' && e.bounds.w > 0); const conts = els.filter(e => e.kind === 'container'); const arrows = els.filter(e => e.kind === 'arrow');
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j]; if (!both(a, b)) continue; const A = a.bounds, B = b.bounds;
        const ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
        if (ox > 3 && oy > 3) out.push(`${W_()} OVERLAP '${a.id}' x '${b.id}' (${Math.round(ox)}x${Math.round(oy)}px)`);
        else { const dx = -ox, dy = -oy; if ((ox > 0 && dy >= 0 && dy < 20) || (oy > 0 && dx >= 0 && dx < 20)) out.push(`${W_()} TIGHT '${a.id}' x '${b.id}' gap ${Math.round(Math.min(ox > 0 ? dy : 1e9, oy > 0 ? dx : 1e9))}px`); }
      }
      for (const c of conts) for (const n of nodes) { if (!both(c, n)) continue; const C_ = c.bounds, N = n.bounds; const inter = N.x < C_.x + C_.w && N.x + N.w > C_.x && N.y < C_.y + C_.h && N.y + N.h > C_.y; const inside = N.x >= C_.x - 2 && N.y >= C_.y - 2 && N.x + N.w <= C_.x + C_.w + 2 && N.y + N.h <= C_.y + C_.h + 2; if (inter && !inside && !(C_.x >= N.x && C_.y >= N.y && C_.x + C_.w <= N.x + N.w && C_.y + C_.h <= N.y + N.h)) out.push(`${W_()} STRADDLE node '${n.id}' crosses container '${c.id}'`); }
      for (const a of arrows) {
        for (const n of nodes) { if (!both(a, n) || n.id === a.from || n.id === a.to) continue; if (segs(a.pts).some(([p, q]) => segRect(p, q, infl(n.bounds, -3)))) out.push(`${W_()} ARROW-THROUGH '${a.id}' crosses '${n.id}'`); }
        if (a.labelRect) for (const n of nodes) { if (!both(a, n) || n.id === a.from || n.id === a.to) continue; const L = a.labelRect, N = n.bounds; if (L.x < N.x + N.w && L.x + L.w > N.x && L.y < N.y + N.h && L.y + L.h > N.y) out.push(`${W_()} ARROW-LABEL '${a.id}' hits '${n.id}'`); }
      }
      for (let i = 0; i < arrows.length; i++) for (let j = i + 1; j < arrows.length; j++) { const a = arrows[i], b = arrows[j]; if (!both(a, b) || a.from === b.from && a.from || a.to === b.to && a.to) continue; if (segs(a.pts).some(([p, q]) => segs(b.pts).some(([r, s_]) => segSeg(p, q, r, s_)))) out.push(`${W_()} ARROW-CROSS '${a.id}' x '${b.id}'`); }
      let maxv = 0; for (const n of nodes) { let c = 0; for (const m of nodes) if (both(n, m) && n.at >= m.at && n.at < end(m)) c++; maxv = Math.max(maxv, c); } if (maxv > 16) out.push(`${W_()} CONGESTED ${maxv} nodes visible together`);
    }
    return out;
  };
  // HUD
  const progLine = el('rect', { x: 0, y: 0, width: 0, height: 6, fill: '#e8590c' }, hud);
  const chipG = el('g', null, hud); const chipT = el('text', { x: 28, y: 52, 'font-family': 'Excalifont', 'font-size': 34, fill: INK }, chipG);
  const chipN = el('text', { x: W - 28, y: 52, 'text-anchor': 'end', 'font-family': 'Inter', 'font-size': 22, 'font-weight': 600, fill: MUTED }, hud);
  el('rect', { x: 0, y: H - CAP_H, width: W, height: CAP_H, fill: GROUND }, hud);
  el('line', { x1: 60, y1: H - CAP_H, x2: W - 60, y2: H - CAP_H, stroke: '#e3dfd2', 'stroke-width': 2 }, hud);
  const capG = el('g', null, hud); let lastCap = -1, capLines = [], capEls = [];
  const capClip = el('clipPath', { id: 'capclip' }, hud); const capRect = el('rect', { x: 0, y: H - CAP_H + 4, width: 0, height: CAP_H - 8 }, capClip);
  capG.setAttribute('clip-path', 'url(#capclip)');
  const ticks = el('g', null, hud);
  window.__ready = false;
  function camState(scene, t) {
    let s = { x: 960, y: CY, z: 1 };
    for (const k of scene.cams) {
      if (t >= k.at + k.dur) s = k.to; else if (t > k.at) { const p = inOut(clamp((t - k.at) / k.dur)); s = { x: lerp(s.x, k.to.x, p), y: lerp(s.y, k.to.y, p), z: Math.exp(lerp(Math.log(s.z), Math.log(k.to.z), p)) }; break; } else break;
    }
    return s;
  }
  let activeIdx = -1;
  window.seek = function (T) {
    T = clamp(T, 0, T0 - 1e-3);
    let bi = 0; for (let i = 0; i < built.length; i++) if (T >= built[i].info.start) bi = i;
    const b = built[bi]; const t = T - b.info.start; const sc = b.scene;
    if (activeIdx !== bi) { if (activeIdx >= 0) built[activeIdx].scene.root.style.display = 'none'; sc.root.style.display = ''; activeIdx = bi; }
    // camera: drift + keyframes
    const cs = camState(sc, t); const drift = 1 + 0.012 * (t / sc.dur); const z = cs.z * drift;
    const dx = 5 * Math.sin(t * 0.35), dy = 3 * Math.cos(t * 0.29);
    world.setAttribute('transform', `translate(${(W / 2 + dx).toFixed(2)} ${(CY + dy).toFixed(2)}) scale(${z.toFixed(5)}) translate(${(-cs.x).toFixed(2)} ${(-cs.y).toFixed(2)})`);
    for (const e of sc.els) {
      const vis = t >= e.at - 1e-6 && t < e.hideAt + 0.2; e.g.style.display = vis ? '' : 'none'; if (!vis) continue;
      if (t >= e.hideAt) { e.g.setAttribute('opacity', (1 - (t - e.hideAt) / 0.2).toFixed(2)); } else if (e.g.getAttribute('opacity') !== null && e.hideAt !== Infinity) e.g.removeAttribute('opacity');
      e.upd(t);
    }
    function fitGroups(scene) {
    for (const g of scene.groups) {
      if (!g.fit) continue; const els = g.els.filter(e => e.bounds && e.bounds.w > 0 && !(e.noFit)); if (!els.length) continue;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of els) { const b = e.bounds; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }
      const bw = x1 - x0, bh = y1 - y0; const s = Math.min(1.28, 1700 / bw, 780 / bh); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const wg = el('g', { transform: `translate(960 ${CY}) scale(${s.toFixed(4)}) translate(${-cx.toFixed(1)} ${-cy.toFixed(1)})` }, scene.root);
      for (const e of g.els) wg.appendChild(e.g);
    }
  }
  // HUD
    progLine.setAttribute('width', (W * T / T0).toFixed(1));
    const tp = outCubic(prog(t, 1.0, 0.6)); chipG.setAttribute('opacity', tp.toFixed(2)); chipT.textContent = String(bi + 1).padStart(2, '0') + '  ' + b.info.ch.title; chipN.textContent = formatTime(T) + ' / ' + formatTime(T0); chipN.setAttribute('opacity', 1);
    // caption
    let k = -1; for (let i = 0; i < b.info.segStart.length; i++) if (t >= b.info.segStart[i] - 0.05) k = i;
    const capKey = k >= 0 ? bi + ':' + k : -1;
    if (capKey !== lastCap) { lastCap = capKey; capG.querySelectorAll('text').forEach(n => n.remove()); if (k >= 0) { const lines = wrap(b.info.ch.segs[k].en, 1560, 'sans', 36, 500); const lh = 50; const y0 = H - CAP_H + CAP_H / 2 - (lines.length - 1) * lh / 2 + 12; lines.forEach((l, i) => { const tx = el('text', { x: W / 2, y: y0 + i * lh, 'text-anchor': 'middle', 'font-family': 'Inter', 'font-size': 36, 'font-weight': 500, fill: INK }, capG); tx.textContent = l; }); } }
    if (k >= 0) { const cp = outCubic(prog(t, b.info.segStart[k], 0.3)); capRect.setAttribute('x', (W / 2 - (W / 2) * cp).toFixed(1)); capRect.setAttribute('width', (W * cp).toFixed(1)); } else capRect.setAttribute('width', 0);
    return { ch: b.info.ch.id, t, seg: k };
  };
  function formatTime(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  window.initEngine = async function () {
    await Promise.all(['30px Excalifont', '22px Inter', '500 22px Inter', '600 22px Inter', '21px "Cascadia Code"'].map(f => document.fonts.load(f).catch(() => { })));
    await document.fonts.ready; buildAll();
    // chapter ticks
    infos.forEach((i, idx) => { const x = W * i.start / T0; el('rect', { x: x - 1, y: 0, width: 2, height: 10, fill: '#adb5bd' }, ticks); });
    window.__ready = true;
  };
})();

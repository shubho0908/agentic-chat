// shared helpers (no chapter here)
window.LIB = {
  // a row of boxes with arrows between; returns ids. items: [{id,label,sub,color,icon,shape}]
  row(S, y, x0, w, h, gap, items, at, step = 0.55, o = {}) {
    items.forEach((it, i) => {
      const x = x0 + i * (w + gap);
      S.box(it.id, x, y, w, h, Object.assign({ at: at + i * step }, it, o.box));
      if (i > 0) S.arrow(items[i - 1].id + '>' + it.id, items[i - 1].id + '@r', it.id + '@l', Object.assign({ at: at + i * step - step * 0.35, flow: true }, o.arrow, it.arrow || {}));
    });
  },
  pill(S, id, x, y, w, text, color, at) { return S.box(id, x, y, w, 56, { shape: 'pill', color, label: text, fs: 26, at, dur: 0.5 }); },
};
Object.assign(window.LIB, {
  panel(S, id, x, y, w, h, title, color, at) {
    S.box(id, x, y, w, h, { color, dashed: true, nofill: true, at, dur: 0.9, rx: 22 });
    S.txt(id + 't', x + 24, y + 42, title, { size: 34, color, at: at + 0.3 });
  },
  tile(S, id, x, y, w, h, text, color, at, o = {}) { return S.box(id, x, y, w, h, Object.assign({ color, label: text, fs: o.fs || 28, at, dur: 0.5 }, o)); },
  // numbered vertical pipeline of steps: returns last id
  pipe(S, prefix, x, y, w, h, gap, items, at, step, color = 'violet') {
    items.forEach((it, i) => {
      S.box(prefix + i, x, y + i * (h + gap), w, h, { color: it.color || color, label: it.t, sub: it.s, fs: it.fs || 28, sfs: 23, at: at + i * step, dur: 0.5, shape: it.shape });
      if (i > 0) S.arrow(prefix + 'a' + i, prefix + (i - 1) + '@b', prefix + i + '@t', { at: at + i * step - 0.15, gap: 4, dur: 0.4 });
    });
  },
});

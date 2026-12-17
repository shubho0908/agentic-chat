CH({
  id: 'frontend', title: 'Front end map',
  segs: [
    { hi: 'अब front end। App router के पाँच pages हैं: होम, हर chat का अपना page, share किया हुआ read-only page, privacy और terms।', en: 'Now the front end. Five App Router pages: home, a page per chat, a shared read-only page, privacy and terms.' },
    { hi: 'सबसे ऊपर providers हैं: Theme, React Query, Streaming context, Sidebar और Model Catalog। इन्हीं से पूरा app अपनी state बाँटता है।', en: 'At the top sit providers: Theme, React Query, Streaming context, Sidebar, and Model Catalog.' },
    { hi: 'Chat की सारी logic useChat नाम के एक hook में है। वह छोटे hooks को जोड़ता है: message sender, streaming, editor, regenerator, version manager, cache handler और auto-continue।', en: 'All chat logic sits in one useChat hook that composes small hooks: sender, streaming, editor, regenerator, versions, cache, auto-continue.' },
    { hi: 'Server का data React Query से आता है, बाकी local state है। कोई global store, जैसे Redux, नहीं है। Trade-off: कम कोड और आसान debugging, पर बहुत बड़े app में state बाँटना मुश्किल होगा।', en: 'Server data uses React Query, the rest is local state, with no global store. Less code, easy debugging; harder if the app grows huge.' },
    { hi: 'Backend से बात ज्यादातर API routes से होती है, Server Actions से नहीं। Streaming और cancel पर हमारा पूरा control रहता है, और हर endpoint अलग से test हो सकता है। कीमत: थोड़ा ज्यादा boilerplate।', en: 'The front end mostly calls API routes, not Server Actions: full control over streaming and cancel, testable endpoints, a bit more boilerplate.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    [['/', 'Home: new chat'], ['/c/[id]', 'A chat'], ['/share/[id]', 'Shared, read-only'], ['/privacy', 'Privacy'], ['/terms', 'Terms']].forEach((p, i) => S.box('pg' + i, 70 + i * 360, 330, 330, 170, { color: ['blue', 'violet', 'green', 'gray', 'gray'][i], label: p[0], sub: p[1], fs: 38, sfs: 24, icon: 'file', at: T(0, 0.1 + i * 0.16) }));
    S.hideAll(T(1, 0) - 0.1);
    ['Theme', 'React Query', 'Streaming context', 'Sidebar', 'Model Catalog'].forEach((p, i) => S.box('pr' + i, 160 + i * 36, 170 + i * 120, 1000 - i * 72, 90, { color: ['yellow', 'blue', 'orange', 'violet', 'teal'][i], label: p + ' provider', fs: 34, at: T(1, 0.08 + i * 0.16), dur: 0.5 }));
    S.box('app', 560, 800, 440, 90, { shape: 'pill', color: 'green', label: 'your pages render here', fs: 32, at: T(1, 0.85) });
    S.hideAll(T(2, 0) - 0.1);
    S.box('uc', 640, 190, 640, 180, { color: 'orange', label: 'useChat', sub: 'one hook, one place', fs: 52, sfs: 26, icon: 'puzzle', at: T(2, 0.05) });
    ['message sender', 'streaming handler', 'message editor', 'regenerator', 'version manager', 'cache handler', 'auto-continue'].forEach((p, i) => { const x = 80 + i * 256, y = 520; S.box('hk' + i, x, y, 222, 140, { color: 'blue', label: p, fs: 27, at: T(2, 0.2 + i * 0.1), dur: 0.5 }); S.arrow('hka' + i, 'uc@b', 'hk' + i + '@t', { at: T(2, 0.2 + i * 0.1) - 0.05, mode: 'elbow', gap: 4, dur: 0.5 }); });
    S.hideAll(T(3, 0) - 0.1);
    S.box('rq', 130, 300, 480, 180, { color: 'blue', label: 'React Query', sub: 'server data, cached', fs: 42, icon: 'database', at: T(3, 0.08) });
    S.box('ls', 720, 300, 480, 180, { color: 'green', label: 'Local state', sub: 'hooks inside components', fs: 42, icon: 'component', at: T(3, 0.25) });
    S.box('rx', 1310, 300, 480, 180, { color: 'red', label: 'Global store', sub: 'not used', fs: 42, at: T(3, 0.45), dashed: true });
    S.glyph('rxx', 'cross', 1510, 530, 80, T(3, 0.6));
    S.hideAll(T(4, 0) - 0.1);
    S.box('cl', 120, 340, 380, 170, { color: 'blue', label: 'Client', icon: 'monitor', fs: 40, at: T(4, 0.08) });
    S.box('ar', 760, 260, 420, 150, { color: 'violet', label: 'API routes', sub: 'chat, approve, stop ...', fs: 40, at: T(4, 0.3) });
    S.box('sa', 760, 520, 420, 130, { color: 'gray', label: 'Server Actions', sub: 'rare (cache pre-check)', fs: 34, at: T(4, 0.55), dashed: true });
    S.arrow('c1', 'cl@r', 'ar@l', { at: T(4, 0.2), flow: true, mode: 'elbow' }); S.arrow('c2', 'cl@r', 'sa@l', { at: T(4, 0.5), dashed: true, mode: 'elbow' });
    S.list('ab', 1300, 330, ['stream control', 'cancel (abort)', 'testable alone'], { at: T(4, 0.7), w: 560, color: 'green', fs: 32 });
  }
});

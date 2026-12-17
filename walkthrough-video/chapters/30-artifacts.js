CH({
  id: 'artifacts', title: 'Artifacts in a safe box',
  segs: [
    { hi: 'Artifacts यानी model का बनाया हुआ चलता-फिरता output: HTML page, React component, SVG, mermaid diagram, code या markdown। ये chat के बगल में एक panel में दिखते हैं।', en: 'Artifacts are live things the model creates: an HTML page, React component, SVG, Mermaid diagram, code or markdown, shown in a panel beside the chat.' },
    { hi: 'खतरा: model का लिखा code हमारी site के अंदर चलेगा! इसलिए artifact एक iframe में चलता है, जिसमें sandbox="allow-scripts" है। न cookies, न हमारे page तक पहुँच: उसका origin null है।', en: 'The risk: model-written code would run inside our site. So it runs in an iframe with sandbox="allow-scripts": no cookies, no access to our page, origin null.' },
    { hi: 'फिर code अंदर कैसे पहुँचे? postMessage से। iframe /sandbox.html खुलते ही "ready" भेजता है, parent जवाब में "render" और code भेजता है। Handshake पूरा होने पर ही कुछ चलता है।', en: 'How does code get in? postMessage. The iframe loads /sandbox.html and says "ready"; the parent replies "render" with the code. Nothing runs before this handshake.' },
    { hi: 'React artifact के लिए sandbox के अंदर CDN से React 18 और recharts आते हैं, और sucrase JSX को सीधे browser में बदल देता है। इसलिए कोई build step नहीं चाहिए।', en: 'For React artifacts the sandbox loads React 18 and recharts from a CDN, and sucrase compiles JSX in the browser, so no build step is needed.' },
    { hi: 'हर artifact के versions बनते हैं। Model बदलाव करे, तो नया version जुड़ता है, पुराना बचा रहता है। User version history में पीछे जा सकता है, और code देख या copy कर सकता है।', en: 'Artifacts are versioned. A change adds a new version and keeps the old one. Users can step back through history and view or copy the code.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('ch', 90, 250, 560, 560, { color: 'blue', label: 'chat', fs: 44, container: true, nofill: true, at: T(0, 0.04) });
    S.box('pn', 760, 250, 1070, 560, { color: 'violet', label: 'artifact panel', fs: 40, container: true, nofill: true, at: T(0, 0.2), dy: -230 });
    ['HTML', 'React', 'SVG', 'Mermaid', 'Code', 'Markdown'].forEach((t, i) => S.box('ty' + i, 830 + (i % 3) * 330, 360 + Math.floor(i / 3) * 190, 290, 130, { color: ['orange', 'blue', 'pink', 'green', 'gray', 'yellow'][i], label: t, fs: 36, at: T(0, 0.3 + i * 0.1), dur: 0.5 }));
    S.hideAll(T(1, 0) - 0.1);
    S.box('si', 90, 250, 720, 480, { color: 'red', label: 'our site', sub: 'cookies, user data', fs: 44, container: true, nofill: true, at: T(1, 0.06), dy: -150 });
    S.box('if', 1000, 300, 800, 380, { color: 'green', label: 'sandboxed iframe', sub: 'sandbox="allow-scripts", origin null', fs: 42, sfs: 26, dashed: true, at: T(1, 0.3) });
    S.arrow('w', [820, 490], 'if@l', { at: T(1, 0.5), head: true, dashed: true }); S.glyph('x', 'cross', 905, 440, 70, T(1, 0.7));
    S.hideAll(T(2, 0) - 0.1);
    S.box('pr', 90, 330, 400, 190, { color: 'blue', label: 'parent', sub: 'our page', fs: 46, at: T(2, 0.06) }); S.box('fr', 1430, 330, 400, 190, { color: 'green', label: 'iframe', sub: '/sandbox.html', fs: 46, at: T(2, 0.12) });
    S.arrow('m1', 'fr@t', 'pr@t', { at: T(2, 0.3), mode: 'elbow', mid: 230, label: '1. "ready"', ly: -26, color: 'green' }); S.arrow('m2', 'pr@b', 'fr@b', { at: T(2, 0.6), mode: 'elbow', mid: 680, label: '2. "render" + code', ly: 40, color: 'blue' });
    S.hideAll(T(3, 0) - 0.1);
    window.LIB.row(S, 320, 90, 380, 180, 70, [{ id: 'jx', label: 'JSX code', color: 'blue', fs: 42 }, { id: 'su', label: 'sucrase', sub: 'in browser', color: 'orange', fs: 42 }, { id: 're', label: 'React 18', sub: 'CDN', color: 'teal', fs: 42 }, { id: 'rc', label: 'recharts', sub: 'charts', color: 'green', fs: 42 }], T(3, 0.08), du[3] * 0.18);
    S.box('nb', 560, 640, 800, 100, { shape: 'pill', color: 'yellow', label: 'no build step', fs: 38, at: T(3, 0.8) });
    S.hideAll(T(4, 0) - 0.1);
    ['v1', 'v2', 'v3'].forEach((t, i) => S.box('vv' + i, 110 + i * 520, 330, 420, 170, { color: ['gray', 'gray', 'green'][i], label: 'version ' + (i + 1), sub: i == 2 ? 'latest' : 'kept', fs: 42, at: T(4, 0.08 + i * 0.2) }));
    S.arrow('h1', 'vv0@r', 'vv1@l', { at: T(4, 0.3) }); S.arrow('h2', 'vv1@r', 'vv2@l', { at: T(4, 0.5) }); S.box('vb', 1660, 360, 170, 110, { shape: 'pill', color: 'blue', label: 'copy', icon: 'copy', fs: 30, at: T(4, 0.8) });
  }
});

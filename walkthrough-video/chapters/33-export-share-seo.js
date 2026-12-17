CH({
  id: 'share', title: 'Export, share & SEO',
  segs: [
    { hi: 'User अपनी बातचीत बाहर ले जा सकता है: JSON, Markdown या PDF में। PDF server पर बनता है, यानी वही create_pdf वाला रास्ता। यह चुनने के विकल्प हैं कि attachments और पुराने versions शामिल हों या नहीं।', en: 'Users can export a chat as JSON, Markdown or PDF. The PDF is rendered on the server, and options choose whether to include attachments and older versions.' },
    { hi: 'Share करने के लिए public link बनता है। पर यहाँ सावधानी: share से पहले सिर्फ SAFE_METADATA_KEYS वाले fields रखे जाते हैं। निजी tool details, keys या memory जैसा कुछ बाहर नहीं जाता।', en: 'Sharing makes a public link, but only SAFE_METADATA_KEYS fields survive. Private tool details, keys or memory never leave.' },
    { hi: 'Shared link का preview भी सुंदर दिखता है, क्योंकि हर page का अपना OG image बनता है, जो Slack या X पर कार्ड बनकर खुलता है।', en: 'Shared links preview nicely: each page gets its own OG image, which becomes a card in Slack or X.' },
    { hi: 'अब AI agents के लिए। हमारी public pages पर Accept header से markdown माँगी जा सकती है, proxy.ts इसे सँभालता है। Link headers, और .well-known/agent.json एक agent को बताते हैं कि यह site क्या करती है।', en: 'Now AI agents: public pages answer an Accept header with markdown via proxy.ts. Link headers and .well-known/agent.json tell an agent what the site does.' },
    { hi: 'DNS-AID docs, sitemap, robots, और JSON-LD structured data मिलकर search engines और agents, दोनों के लिए site को समझने लायक बनाते हैं।', en: 'DNS-AID docs, sitemap, robots and JSON-LD structured data together make the site understandable to both search engines and agents.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('ch', 90, 330, 380, 170, { color: 'blue', label: 'chat', icon: 'message-square', fs: 48, at: T(0, 0.06) });
    ['JSON', 'Markdown', 'PDF (server)'].forEach((t, i) => { S.box('ex' + i, 720, 200 + i * 190, 520, 140, { color: ['gray', 'green', 'red'][i], label: t, fs: 42, at: T(0, 0.25 + i * 0.12) }); S.arrow('e' + i, 'ch@r', 'ex' + i + '@l', { at: T(0, 0.22 + i * 0.12), mode: 'elbow' }); });
    S.box('op1', 1400, 280, 420, 120, { shape: 'pill', color: 'yellow', label: 'attachments?', fs: 32, at: T(0, 0.7) }); S.box('op2', 1400, 470, 420, 120, { shape: 'pill', color: 'yellow', label: 'old versions?', fs: 32, at: T(0, 0.8) });
    S.hideAll(T(1, 0) - 0.1);
    S.box('fl', 90, 330, 520, 190, { color: 'violet', label: 'thread data', sub: 'everything', fs: 46, at: T(1, 0.06) }); S.box('rd', 780, 330, 480, 190, { color: 'red', label: 'redact', sub: 'SAFE_METADATA_KEYS', fs: 42, at: T(1, 0.3) }); S.box('pl', 1440, 330, 380, 190, { color: 'green', label: 'public link', icon: 'link', fs: 42, at: T(1, 0.6) });
    S.arrow('s1', 'fl@r', 'rd@l', { at: T(1, 0.25) }); S.arrow('s2', 'rd@r', 'pl@l', { at: T(1, 0.55) });
    S.hideAll(T(2, 0) - 0.1);
    S.box('pg', 90, 300, 480, 230, { color: 'blue', label: 'shared page', fs: 46, at: T(2, 0.06) }); S.box('og', 760, 300, 480, 230, { color: 'orange', label: 'OG image', sub: 'auto-generated', fs: 46, at: T(2, 0.35) }); S.box('cd', 1430, 300, 390, 230, { color: 'pink', label: 'link card', sub: 'Slack, X', fs: 44, at: T(2, 0.65) });
    S.arrow('o1', 'pg@r', 'og@l', { at: T(2, 0.3) }); S.arrow('o2', 'og@r', 'cd@l', { at: T(2, 0.6) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('ag', 90, 330, 380, 170, { color: 'teal', label: 'AI agent', icon: 'bot', fs: 46, at: T(3, 0.06) }); S.box('px', 700, 330, 420, 170, { color: 'violet', label: 'proxy.ts', sub: 'Accept: markdown', fs: 42, at: T(3, 0.3) }); S.box('mk', 1350, 200, 470, 130, { color: 'green', label: 'markdown page', fs: 38, at: T(3, 0.55) }); S.box('aj', 1350, 500, 470, 130, { color: 'gray', label: 'agent.json', fs: 38, at: T(3, 0.72) });
    S.arrow('p1', 'ag@r', 'px@l', { at: T(3, 0.25) }); S.arrow('p2', 'px@r', 'mk@l', { at: T(3, 0.5), mode: 'elbow' }); S.arrow('p3', 'px@r', 'aj@l', { at: T(3, 0.68), mode: 'elbow' });
    S.hideAll(T(4, 0) - 0.1);
    ['DNS-AID docs', 'sitemap', 'robots', 'JSON-LD'].forEach((t, i) => S.box('sx' + i, 100 + (i % 2) * 880, 240 + Math.floor(i / 2) * 230, 800, 180, { color: ['teal', 'green', 'gray', 'violet'][i], label: t, fs: 48, at: T(4, 0.08 + i * 0.18) }));
  }
});

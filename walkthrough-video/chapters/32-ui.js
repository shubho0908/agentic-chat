CH({
  id: 'ui', title: 'The interface',
  segs: [
    { hi: 'अब वह सब जो user स्क्रीन पर देखता है। जवाब से पहले एक "thinking" accordion खुलता है, जिसमें सोचने का समय दिखता है। ठीक नीचे tool activity की पंक्तियाँ आती हैं, हर tool का अपना icon।', en: 'Now what the user sees. A "thinking" accordion shows how long the model thought, and tool-activity rows below it each carry their own icon.' },
    { hi: 'Context और routing के cards बताते हैं कि कौन-से documents, memory या web स्रोत इस्तेमाल हुए। जवाब में citations नंबर के रूप में हैं, और Sources sheet में पूरी सूची खुलती है।', en: 'Context and routing cards say which documents, memories or web sources were used. Answers carry numbered citations, and a Sources sheet lists them all.' },
    { hi: 'जवाब का content भी समृद्ध है: markdown, KaTeX गणित, mermaid diagrams, code blocks, image gallery और lightbox, और link previews। जवाब के बाद follow-up सुझाव भी आते हैं।', en: 'Answers are rich: markdown, KaTeX maths, Mermaid diagrams, code blocks, an image gallery with lightbox, and link previews, plus follow-up suggestions.' },
    { hi: 'Context भरने लगे, तो एक banner चेतावनी देता है, और token tooltip दिखाता है कि कितनी जगह बची। Model picker में model और reasoning effort चुने जाते हैं, और BYOK key का input masked रहता है।', en: 'When context fills, a banner warns and a token tooltip shows what is left. The model picker sets model and reasoning effort, and the BYOK key input is masked.' },
    { hi: 'Sidebar में threads की सूची है। Ctrl या Cmd और B से इसे खोलो-बंद करो। Rename, bulk delete, और theme toggle सब यहीं हैं। Images को drag-drop या paste से जोड़ सकते हैं।', en: 'The sidebar lists threads, toggled with Ctrl or Cmd plus B. Rename, bulk delete and theme toggle live here. Images attach by drag-drop or paste.' },
    { hi: 'लंबी बातचीत भी तेज़ रहती है, क्योंकि react-virtual सिर्फ दिखने वाले messages बनाता है। एक loading screen शुरुआत में है, और landing page नए visitors को पहला परिचय देता है।', en: 'Long chats stay fast because react-virtual renders only visible messages. A loading screen covers startup and a landing page greets new visitors.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('th', 90, 250, 800, 140, { color: 'violet', label: 'thinking  ·  12 s', icon: 'brain', fs: 40, at: T(0, 0.06) });
    ['web search', 'read document', 'create pdf'].forEach((t, i) => S.box('tl' + i, 90, 460 + i * 130, 800, 100, { shape: 'pill', color: ['teal', 'green', 'red'][i], label: t, icon: ['globe', 'file-text', 'file'][i], fs: 34, at: T(0, 0.35 + i * 0.18) }));
    S.box('an', 1060, 250, 760, 560, { color: 'gray', label: 'the answer streams here', fs: 42, dashed: true, at: T(0, 0.8), nofill: true });
    S.hideAll(T(1, 0) - 0.1);
    ['documents', 'memory', 'web'].forEach((t, i) => S.box('cx' + i, 90, 250 + i * 190, 520, 140, { color: ['green', 'pink', 'teal'][i], label: t, fs: 42, at: T(1, 0.06 + i * 0.12) }));
    S.box('ci', 900, 300, 440, 150, { color: 'blue', label: 'citation [1] [2]', fs: 36, at: T(1, 0.5) }); S.box('so', 1480, 300, 340, 150, { color: 'orange', label: 'Sources sheet', fs: 34, at: T(1, 0.7) });
    S.arrow('c1', 'ci@r', 'so@l', { at: T(1, 0.68) }); S.arrow('c0', 'cx1@r', 'ci@l', { at: T(1, 0.45) });
    S.hideAll(T(2, 0) - 0.1);
    ['markdown', 'KaTeX maths', 'Mermaid', 'code blocks', 'image gallery', 'link previews'].forEach((t, i) => S.box('rc' + i, 100 + (i % 3) * 590, 230 + Math.floor(i / 3) * 210, 540, 150, { color: ['gray', 'violet', 'green', 'blue', 'pink', 'teal'][i], label: t, fs: 42, at: T(2, 0.05 + i * 0.1), dur: 0.5 }));
    S.box('fu', 450, 700, 1020, 110, { shape: 'pill', color: 'yellow', label: 'follow-up suggestions', fs: 38, at: T(2, 0.8) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('bn', 90, 260, 800, 150, { color: 'red', label: 'banner: context almost full', fs: 36, at: T(3, 0.06) }); S.box('tt', 90, 480, 800, 150, { color: 'orange', label: 'token tooltip', sub: 'room left', fs: 40, at: T(3, 0.22) });
    S.box('mp', 1040, 260, 780, 150, { color: 'violet', label: 'model picker + effort', fs: 38, at: T(3, 0.45) }); S.box('mk', 1040, 480, 780, 150, { color: 'green', label: 'API key  ••••••••', icon: 'key', fs: 40, at: T(3, 0.7) });
    S.hideAll(T(4, 0) - 0.1);
    S.box('sb', 90, 220, 600, 600, { color: 'blue', label: 'sidebar', fs: 44, container: true, nofill: true, at: T(4, 0.04), dy: -250 });
    ['Ctrl/Cmd + B', 'rename', 'bulk delete'].forEach((t, i) => S.box('sbi' + i, 150, 350 + i * 140, 480, 100, { shape: 'pill', color: ['blue', 'gray', 'red'][i], label: t, fs: 34, at: T(4, 0.1 + i * 0.1) }));
    ['theme toggle', 'drag-drop images', 'paste images'].forEach((t, i) => S.box('ob' + i, 880, 280 + i * 190, 940, 140, { color: ['yellow', 'pink', 'teal'][i], label: t, fs: 42, at: T(4, 0.45 + i * 0.15) }));
    S.hideAll(T(5, 0) - 0.1);
    S.box('vi', 90, 250, 800, 480, { color: 'gray', label: 'visible messages only', sub: 'react-virtual', fs: 44, container: true, nofill: true, dy: -160, at: T(5, 0.06) });
    S.box('v1', 170, 350, 640, 90, { shape: 'pill', color: 'green', label: 'rendered', fs: 30, at: T(5, 0.2) }); S.box('v2', 170, 470, 640, 90, { shape: 'pill', color: 'green', label: 'rendered', fs: 30, at: T(5, 0.26) });
    S.box('ld', 1040, 250, 780, 200, { color: 'orange', label: 'loading screen', fs: 46, at: T(5, 0.5) }); S.box('lp', 1040, 540, 780, 200, { color: 'blue', label: 'landing page', fs: 46, at: T(5, 0.7) });
  }
});

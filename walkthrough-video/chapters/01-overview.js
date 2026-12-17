CH({
  id: 'overview', title: 'What is Agentic Chat?',
  segs: [
    { hi: 'नमस्ते! आज हम Agentic Chat का पूरा architecture समझेंगे। Front end भी, back end भी। ऐसे, जैसे कोई senior engineer अपने junior को step by step समझाता है।', en: 'Hello! Today we walk through the complete Agentic Chat architecture, front end and back end, step by step.' },
    { hi: 'यह सिर्फ एक chatbot नहीं है। यह पहले सोचता है, फिर tools चलाता है, आपके documents पढ़ता है, और जब कोई बड़ा फैसला हो, तो आपसे पूछता भी है।', en: 'It is more than a chatbot. It plans first, runs tools, reads your documents, and asks you before big decisions.' },
    { hi: 'इसके features देखिए: web search, deep research, PDF बनाना, Gmail, Slack, GitHub जैसे tools, documents से सवाल-जवाब, memory, artifacts, branching, sharing और export।', en: 'Its features: web search, deep research, PDF creation, Gmail and Slack tools, document Q&A, memory, artifacts, branching, sharing, export.' },
    { hi: 'हर feature के पीछे एक सवाल था: क्या सरल रखें, और क्या मजबूत बनाएँ? इसलिए हम हर जगह trade-off भी देखेंगे। यानी क्या मिला, और क्या छोड़ना पड़ा।', en: 'Every choice is a trade-off: simple versus robust. We will always show what we gained and what we gave up.' },
    { hi: 'रास्ता ऐसा रहेगा: पहले बड़ी तस्वीर, फिर एक message का पूरा सफर, फिर documents, memory, agent, tools, सुरक्षा, और आखिर में सारे trade-offs एक साथ।', en: 'The road map: big picture, a message\'s journey, documents, memory, the agent, tools, safety, then every trade-off together.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    // seg0: hub
    S.box('hub', 700, 330, 520, 210, { shape: 'ellipse', color: 'orange', label: 'Agentic Chat', fs: 54, sub: 'front end + back end', sfs: 24, at: T(0, 0.15), dur: 1.0 });
    S.box('fe', 140, 365, 360, 150, { color: 'blue', label: 'Front end', sub: 'what you see', icon: 'monitor', at: T(0, 0.5) });
    S.box('be', 1420, 365, 360, 150, { color: 'violet', label: 'Back end', sub: 'what runs on servers', icon: 'server', at: T(0, 0.65) });
    S.arrow('h1', 'fe@r', 'hub@l', { at: T(0, 0.58), both: true }); S.arrow('h2', 'be@l', 'hub@r', { at: T(0, 0.73), both: true });
    // seg1: three verbs
    S.hideAll(T(1, 0) - 0.1);
    const verbs = [['Plans first', 'brain', 'orange'], ['Runs tools', 'wrench', 'green'], ['Reads your files', 'file-text', 'blue'], ['Asks you', 'hand', 'red']];
    verbs.forEach((v, i) => S.box('v' + i, 150 + i * 420, 360, 360, 170, { color: v[2], label: v[0], icon: v[1], fs: 34, at: T(1, 0.12 + i * 0.2) }));
    // seg2: feature grid
    S.hideAll(T(2, 0) - 0.1);
    const feats = [['Web search', 'search', 'blue'], ['Deep research', 'microscope', 'violet'], ['PDF creation', 'file-text', 'red'], ['Gmail, Slack, GitHub', 'plug', 'teal'], ['Document Q&A', 'book-open', 'green'], ['Memory', 'brain', 'pink'], ['Artifacts', 'code', 'orange'], ['Branching', 'git-branch', 'yellow'], ['Sharing', 'share-2', 'blue'], ['Export', 'download', 'gray'], ['Thinking view', 'sparkles', 'violet'], ['Semantic cache', 'zap', 'green']];
    feats.forEach((f, i) => { const c = i % 4, r = Math.floor(i / 4); S.box('f' + i, 100 + c * 440, 180 + r * 200, 400, 140, { color: f[2], label: f[0], icon: f[1], fs: 32, at: T(2, 0.04 + i * 0.07), dur: 0.55 }); });
    // seg3: trade-off scale
    S.hideAll(T(3, 0) - 0.1);
    S.box('dec', 760, 300, 400, 280, { shape: 'diamond', color: 'orange', label: 'Decision', fs: 40, at: T(3, 0.1) });
    S.box('win', 140, 330, 420, 200, { color: 'green', label: 'What we gain', sub: 'speed, simplicity, safety', fs: 36, at: T(3, 0.3) });
    S.box('cost', 1360, 330, 420, 200, { color: 'red', label: 'What we give up', sub: 'scale, flexibility, features', fs: 36, at: T(3, 0.5) });
    S.arrow('w1', 'win@r', 'dec@l', { at: T(3, 0.4), color: 'green' }); S.arrow('w2', 'cost@l', 'dec@r', { at: T(3, 0.6), color: 'red' });
    S.glyph('ok', 'check', 330, 640, 70, T(3, 0.55)); S.glyph('no', 'cross', 1520, 640, 70, T(3, 0.75));
    // seg4: road map
    S.hideAll(T(4, 0) - 0.1);
    const road = ['Big picture', 'A message\'s journey', 'Documents', 'Memory', 'The agent', 'Tools', 'Safety', 'All trade-offs'];
    road.forEach((r, i) => { const c = i % 4, rr = Math.floor(i / 4); const x = 120 + c * 440, y = 300 + rr * 230; S.box('r' + i, x, y, 360, 110, { shape: 'pill', color: ['blue', 'violet', 'green', 'pink', 'orange', 'teal', 'red', 'yellow'][i], label: (i + 1) + '. ' + r, fs: 30, at: T(4, 0.05 + i * 0.1), dur: 0.5 }); if (i % 4 > 0) S.arrow('ra' + i, 'r' + (i - 1) + '@r', 'r' + i + '@l', { at: T(4, 0.05 + i * 0.1) - 0.1, gap: 6 }); });
    S.arrow('rb', 'r3@b', 'r4@t', { at: T(4, 0.5), mode: 'elbow' });
  }
});

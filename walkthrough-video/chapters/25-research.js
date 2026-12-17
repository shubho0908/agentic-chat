CH({
  id: 'research', title: 'Deep research sub-agent',
  segs: [
    { hi: 'Deep research एक अलग sub-agent है, जिसका अपना LangGraph है। यह तभी चलता है जब user साफ़ research माँगे, और सवाल कम से कम चार शब्द का हो। छोटे सवालों के लिए यह बहुत भारी होता।', en: 'Deep research is a separate sub-agent with its own graph. It runs only on an explicit research request of at least 4 words; it is too heavy for small questions.' },
    { hi: 'पहला node triage है: सवाल साफ़ है, या clarification चाहिए? चाहिए, तो CLARIFICATION_NEEDED लौटता है। फिर decompose: सवाल को अधिकतम चार उप-सवालों में तोड़ा जाता है।', en: 'Triage first: is the question clear, or is clarification needed? Then decompose it into at most 4 sub-questions.' },
    { hi: 'फिर plan_queries: हर उप-सवाल के लिए अधिकतम तीन search queries। फिर search और evaluate का चक्र चलता है, अधिकतम छह राउंड, अधिकतम तीस sources, और हर domain से अधिकतम तीन।', en: 'Then plan_queries: up to 3 queries per sub-question. Search and evaluate loop up to 6 rounds, 30 sources, 3 per domain.' },
    { hi: 'Sources को domain authority से आँका जाता है: high, medium, org और edu, और default। इसके ऊपर recency और content के bonus भी जुड़ते हैं।', en: 'Sources are scored by domain authority (high, medium, org/edu, default) plus bonuses for recency and content.' },
    { hi: 'फिर deep_scrape: सबसे अच्छे छह sources पूरे पढ़े जाते हैं, पंद्रह second और दो retries के साथ। उसके बाद synthesize, यानी रिपोर्ट लिखना।', en: 'Then deep_scrape reads the best 6 sources in full (15 s, 2 retries), and synthesize writes the report.' },
    { hi: 'रिपोर्ट के बाद reflexion होता है: agent खुद अपनी रिपोर्ट की आलोचना करता है। कमी मिले, तो correct चलता है, अधिकतम दो बार।', en: 'Then reflexion: the agent critiques its own report; if gaps appear, correct runs, at most twice.' },
    { hi: 'Budget तय हैं: साठ हज़ार tokens, recursion limit चालीस, और checkpoint का नाम deep_research और query के sha256 hash से बनता है। Progress, sources और images custom events से UI तक पहुँचते हैं।', en: 'Fixed budgets: 60,000 tokens, recursion limit 40, checkpoint namespace from the query hash. Progress, sources and images stream to the UI as custom events.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('qq', 90, 240, 700, 170, { color: 'blue', label: '"Research the state of EV batteries in 2026"', fs: 34, at: T(0, 0.06) });
    S.box('dr', 1000, 200, 760, 250, { color: 'violet', label: 'deep_research', sub: 'its own LangGraph', icon: 'microscope', fs: 56, at: T(0, 0.35) });
    S.arrow('a1', 'qq@r', 'dr@l', { at: T(0, 0.3), mode: 'elbow' });
    S.box('sm', 90, 560, 700, 130, { color: 'red', label: '"what is Python?" does not qualify', fs: 32, at: T(0, 0.6), dashed: true });
    S.box('ch', 1000, 560, 760, 130, { shape: 'pill', color: 'orange', label: 'explicit intent + 4 words or more', fs: 34, at: T(0, 0.75) });
    S.hideAll(T(1, 0) - 0.1);
    S.box('tr', 90, 330, 380, 170, { color: 'yellow', label: 'triage', sub: 'clear enough?', fs: 46, at: T(1, 0.06) });
    S.box('cn', 90, 620, 380, 130, { color: 'red', label: 'CLARIFICATION_NEEDED', fs: 28, at: T(1, 0.3) }); S.arrow('t1', 'tr@b', 'cn@t', { at: T(1, 0.28) });
    S.box('dc', 640, 330, 380, 170, { color: 'blue', label: 'decompose', sub: 'up to 4 sub-questions', fs: 44, at: T(1, 0.5) }); S.arrow('t2', 'tr@r', 'dc@l', { at: T(1, 0.45) });
    [1, 2, 3, 4].forEach(i => S.box('sq' + i, 1210, 170 + (i - 1) * 140, 520, 100, { shape: 'pill', color: 'blue', label: 'sub-question ' + i, fs: 32, at: T(1, 0.6 + i * 0.07), dur: 0.4 }));
    S.hideAll(T(2, 0) - 0.1);
    S.box('pq', 90, 330, 380, 170, { color: 'violet', label: 'plan_queries', sub: '3 per sub-question', fs: 40, at: T(2, 0.05) });
    S.box('se', 640, 230, 380, 150, { color: 'teal', label: 'search', icon: 'search', fs: 44, at: T(2, 0.25) }); S.box('ev', 640, 480, 380, 150, { color: 'green', label: 'evaluate', icon: 'scale', fs: 44, at: T(2, 0.4) });
    S.arrow('l0', 'pq@r', 'se@l', { at: T(2, 0.2), mode: 'elbow' }); S.arrow('l1', 'se@b', 'ev@t', { at: T(2, 0.38) }); S.arrow('l2', 'ev@r', 'se@r', { at: T(2, 0.5), mode: 'elbow', mid: 1100, color: 'orange', label: 'more?', lx: 70 });
    ['up to 6 rounds', 'up to 30 sources', 'max 3 per domain'].forEach((t, i) => S.box('lm' + i, 1280, 200 + i * 140, 520, 100, { shape: 'pill', color: 'yellow', label: t, fs: 34, at: T(2, 0.6 + i * 0.12), dur: 0.45 }));
    S.hideAll(T(3, 0) - 0.1);
    [['high authority', 'gov, major research, big docs', 'green'], ['medium', 'reputable news, wikis', 'blue'], ['org / edu', 'non-profits, universities', 'violet'], ['default', 'everything else', 'gray']].forEach((r, i) => S.box('da' + i, 100 + (i % 2) * 880, 210 + Math.floor(i / 2) * 200, 800, 160, { color: r[2], label: r[0], sub: r[1], fs: 44, at: T(3, 0.06 + i * 0.14) }));
    S.box('bn', 560, 640, 800, 100, { shape: 'pill', color: 'yellow', label: '+ bonus for recent, + bonus for rich content', fs: 30, at: T(3, 0.75) });
    S.hideAll(T(4, 0) - 0.1);
    S.box('ts', 90, 330, 420, 170, { color: 'green', label: 'top 6 sources', fs: 44, at: T(4, 0.06) });
    S.box('ds', 650, 310, 460, 210, { color: 'blue', label: 'deep_scrape', sub: '15 s each, 2 retries', fs: 46, at: T(4, 0.3) });
    S.box('sy', 1260, 330, 520, 170, { color: 'violet', label: 'synthesize', sub: 'write the report', fs: 46, at: T(4, 0.6) });
    S.arrow('s1', 'ts@r', 'ds@l', { at: T(4, 0.25) }); S.arrow('s2', 'ds@r', 'sy@l', { at: T(4, 0.55) });
    S.hideAll(T(5, 0) - 0.1);
    S.box('rp', 90, 330, 420, 170, { color: 'violet', label: 'report', fs: 48, at: T(5, 0.06) });
    S.box('rf', 650, 330, 420, 170, { color: 'red', label: 'reflexion', sub: 'self-critique', fs: 46, at: T(5, 0.28) });
    S.box('co', 1210, 330, 420, 170, { color: 'green', label: 'correct', sub: 'at most 2 times', fs: 46, at: T(5, 0.55) });
    S.arrow('r1', 'rp@r', 'rf@l', { at: T(5, 0.25) }); S.arrow('r2', 'rf@r', 'co@l', { at: T(5, 0.5) });
    S.arrow('r3', 'co@b', 'rf@b', { at: T(5, 0.75), mode: 'elbow', mid: 640, color: 'orange' });
    S.hideAll(T(6, 0) - 0.1);
    [['60,000', 'token budget', 'orange'], ['40', 'recursion limit', 'red'], ['sha256', 'checkpoint namespace per query', 'violet']].forEach((r, i) => S.box('bg' + i, 100 + i * 600, 230, 560, 200, { color: r[2], label: r[0], sub: r[1], fs: 60, sfs: 26, at: T(6, 0.06 + i * 0.15) }));
    ['research_progress', 'sources', 'images'].forEach((t, i) => S.box('ce' + i, 100 + i * 600, 560, 560, 100, { shape: 'pill', color: 'blue', label: 'custom event: ' + t, fs: 30, at: T(6, 0.55 + i * 0.12), dur: 0.45 }));
  }
});

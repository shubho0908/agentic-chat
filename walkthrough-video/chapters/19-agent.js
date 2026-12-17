CH({
  id: 'agent', title: 'The agent node',
  segs: [
    { hi: 'Agent node असली काम करता है। यह model को system prompt और संदर्भ देता है, और model या तो जवाब देता है, या कोई tool बुलाता है।', en: 'The agent node does the real work. It gives the model a system prompt and context; the model answers or calls a tool.' },
    { hi: 'System prompt के हिस्से: tool के नियम, research tool की नीति, लगभग बीस राउंड का execution budget, security सीमा, artifact quality, citations का तरीका, और जुड़े हुए services की जानकारी।', en: 'Prompt sections: tool rules, research policy, an execution budget of about 20 rounds, security boundary, artifact quality, citations, connected services.' },
    { hi: 'सारे tools एक साथ model को नहीं दिए जाते। हमेशा रहते हैं: ask_user, web_search, create_pdf, web_scrape, web_crawl। फिर planner के सुझाए tools। फिर जिन apps का ज़िक्र हुआ, उनके जरूरी Composio tools। और जरूरत हो तो deep_research।', en: 'Tools are chosen per step. Always: ask_user, web_search, create_pdf, web_scrape, web_crawl; plus planned tools, mentioned apps\' tools, and deep_research if needed.' },
    { hi: 'एक कदम में अधिकतम अठारह tools, और कुल loaded tools की सीमा एक सौ अट्ठाईस। कम tools का मतलब model कम उलझता है, और tokens भी बचते हैं।', en: 'At most 18 tools per step, 128 loaded overall. Fewer tools means less model confusion and fewer tokens.' },
    { hi: 'Model को जाने वाला context bounded होता है। AI का tool-call और उसके नतीजे एक अविभाज्य इकाई माने जाते हैं। सबसे नया user turn हमेशा रहता है। फिर नए से पुराने की तरफ token budget भरता है।', en: 'Model context is bounded. A tool call and its results are one atomic unit, the latest user turn always stays, and the budget fills newest first.' },
    { hi: 'अगर कोई tool call बिना नतीजे के लटका हो, तो reconcileDanglingToolCalls उसे ठीक करता है। और PDF follow-up पर, पिछला create_pdf वाला जोड़ा सुरक्षित रखा जाता है, ताकि edit उसी के आधार पर हो।', en: 'Dangling tool calls are repaired. On PDF follow-ups the latest create_pdf pair is protected, so edits build on it.' },
    { hi: 'Model की settings: ChatOpenAI streaming में, जवाब की सीमा 16,384 tokens, एक सौ अस्सी second का timeout, दो retries। GPT-5 और ऊपर में temperature नहीं। GPT-6 के लिए Responses API, और reasoning का विस्तृत summary।', en: 'Model settings: streaming, 16,384-token answers, 180 s timeout, 2 retries, no temperature on GPT-5+, Responses API for GPT-6 with detailed reasoning summaries.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('sp', 90, 230, 460, 140, { color: 'violet', label: 'system prompt', icon: 'scroll-text', fs: 38, at: T(0, 0.05) });
    S.box('cx', 90, 450, 460, 140, { color: 'teal', label: 'context', sub: 'history + docs + memory', fs: 38, at: T(0, 0.2) });
    S.box('md', 760, 290, 480, 240, { color: 'orange', label: 'model', icon: 'cpu', fs: 56, at: T(0, 0.4) });
    S.arrow('m1', 'sp@r', 'md@l', { at: T(0, 0.35), mode: 'elbow' }); S.arrow('m2', 'cx@r', 'md@l', { at: T(0, 0.38), mode: 'elbow' });
    S.box('an', 1450, 230, 360, 130, { color: 'green', label: 'an answer', fs: 40, at: T(0, 0.65) }); S.box('tc', 1450, 460, 360, 130, { color: 'yellow', label: 'a tool call', fs: 40, at: T(0, 0.75) });
    S.arrow('m3', 'md@r', 'an@l', { at: T(0, 0.62), mode: 'elbow' }); S.arrow('m4', 'md@r', 'tc@l', { at: T(0, 0.72), mode: 'elbow' });
    S.hideAll(T(1, 0) - 0.1);
    ['tool rules', 'research policy', '~20 rounds budget', 'security boundary', 'artifact quality', 'citations', 'connected services'].forEach((t, i) => S.box('ps' + i, 110 + (i % 2) * 880, 200 + Math.floor(i / 2) * 140, 800, 100, { shape: 'pill', color: ['violet', 'blue', 'orange', 'red', 'green', 'teal', 'pink'][i], label: t, fs: 36, at: T(1, 0.06 + i * 0.12), dur: 0.5 }));
    S.hideAll(T(2, 0) - 0.1);
    S.box('al', 70, 200, 820, 460, { color: 'green', dashed: true, nofill: true, at: T(2, 0.05) }); S.txt('alt', 100, 258, 'always bound', { size: 36, color: 'green', at: T(2, 0.1) });
    ['ask_user', 'web_search', 'create_pdf', 'web_scrape', 'web_crawl'].forEach((t, i) => S.box('aw' + i, 100 + (i % 2) * 380, 300 + Math.floor(i / 2) * 110, 360, 90, { shape: 'pill', color: 'green', label: t, fs: 30, at: T(2, 0.12 + i * 0.05), dur: 0.4 }));
    [['planned tools', 'violet'], ["mentioned apps' Composio tools", 'teal'], ['deep_research if it qualifies', 'orange']].forEach((r, i) => S.box('ad' + i, 990, 260 + i * 130, 860, 100, { shape: 'pill', color: r[1], label: '+ ' + r[0], fs: 34, at: T(2, 0.4 + i * 0.18), dur: 0.5 }));
    S.hideAll(T(3, 0) - 0.1);
    S.box('c18', 150, 300, 540, 200, { color: 'orange', label: '18 per step', sub: 'MAX_AGENT_STEP_TOOLS', fs: 56, sfs: 26, at: T(3, 0.1) });
    S.box('c128', 810, 300, 540, 200, { color: 'violet', label: '128 loaded', sub: 'MAX_TOOLS overall', fs: 56, sfs: 26, at: T(3, 0.4) });
    S.note('c3', 1420, 330, 400, 'fewer tools: less confusion, fewer tokens', { at: T(3, 0.75), color: 'yellow' });
    S.hideAll(T(4, 0) - 0.1);
    S.bar('cb', 110, 260, 1700, 120, [{ v: 2, c: 'gray', l: 'old turn' }, { v: 3, c: 'blue', l: 'tool call + results (one unit)' }, { v: 2, c: 'blue', l: 'turn' }, { v: 2, c: 'green', l: 'latest user turn' }], { at: T(4, 0.06), fs: 26 });
    S.txt('cfl', 1810, 440, 'newest first', { size: 34, align: 'r', color: 'green', at: T(4, 0.4) });
    S.box('nn', 110, 520, 1000, 110, { shape: 'pill', color: 'red', label: 'too big even for the latest turn? it fails loudly', fs: 30, at: T(4, 0.7) });
    S.hideAll(T(5, 0) - 0.1);
    S.box('dg', 90, 290, 480, 180, { color: 'red', label: 'dangling tool call', sub: 'call without a result', fs: 40, at: T(5, 0.06) });
    S.box('fx', 730, 290, 480, 180, { color: 'green', label: 'reconcile', sub: 'add a clear error result', fs: 40, at: T(5, 0.3) });
    S.arrow('d1', 'dg@r', 'fx@l', { at: T(5, 0.25) });
    S.box('pf', 1370, 270, 450, 220, { color: 'blue', label: 'PDF follow-up', sub: 'keep the latest create_pdf pair', fs: 40, at: T(5, 0.6) });
    S.hideAll(T(6, 0) - 0.1);
    S.code('ms', 200, 200, 1520, ['new ChatOpenAI({', '  streaming: true,   maxTokens: 16384,', '  timeout: 180_000,  maxRetries: 2,', { s: '  // GPT-5+: no temperature', hl: true, at: T(6, 0.5) }, '  // GPT-6: Responses API, reasoning summary: "detailed"', '})'], { title: 'model settings (simplified)', at: T(6, 0.05), fs: 32 });
  }
});

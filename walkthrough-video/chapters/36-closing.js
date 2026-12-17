CH({
  id: 'closing', title: 'Reading the code',
  segs: [
    { hi: 'अब code कहाँ से पढ़ें? Frontend के लिए hooks में useChat से शुरू करें, फिर components में chat। Streaming का रास्ता उसी hook से निकलता है।', en: 'Where to start reading? For the front end, begin with useChat in hooks, then the chat components. The streaming path starts there.' },
    { hi: 'Backend के लिए app/api/chat की route, फिर lib/orchestrator: handler, graph और nodes के planner, agent, tools और reflector। Tools lib/tools में हैं।', en: 'For the back end read the app/api/chat route, then lib/orchestrator: handler, graph and the planner, agent, tools and reflector nodes. Tools live in lib/tools.' },
    { hi: 'Documents के लिए lib/rag, memory के लिए lib/memory.ts और mem0Search, और security के लिए encryption, sanitize, sandbox और rateLimit। Tests tests में हैं, और trade-offs.md में हर फैसला लिखा है।', en: 'Documents: lib/rag. Memory: lib/memory.ts and mem0Search. Security: encryption, sanitize, sandbox, rateLimit. Tests are in tests, and trade-offs.md records every decision.' },
    { hi: 'याद रखें: सब कुछ एक जगह नहीं, सोच-समझकर बाँटा गया है। हर सरल चुनाव की एक कीमत है, और हमने उसे लिख रखा है। बस इतना ही। अब आप खुद code खोलकर देखिए।', en: 'Remember: everything is split on purpose. Each simple choice has a cost, and we wrote it down. That is it. Now open the code yourself.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('hk', 90, 300, 520, 170, { color: 'blue', label: 'hooks/useChat.ts', fs: 38, at: T(0, 0.08) }); S.box('cp', 760, 300, 520, 170, { color: 'blue', label: 'components/chat', fs: 40, at: T(0, 0.35) }); S.box('sr', 1430, 300, 390, 170, { color: 'teal', label: 'SSE stream', fs: 42, at: T(0, 0.65) });
    S.arrow('a1', 'hk@r', 'cp@l', { at: T(0, 0.3) }); S.arrow('a2', 'cp@r', 'sr@l', { at: T(0, 0.6) });
    S.hideAll(T(1, 0) - 0.1);
    S.box('rt', 90, 300, 480, 170, { color: 'violet', label: 'app/api/chat', fs: 40, at: T(1, 0.06) }); S.box('hd', 700, 300, 480, 170, { color: 'orange', label: 'orchestrator', sub: 'handler, graph', fs: 40, at: T(1, 0.3) }); S.box('nd', 1310, 300, 510, 170, { color: 'orange', label: 'nodes', sub: 'planner, agent, tools, reflector', fs: 40, sfs: 24, at: T(1, 0.55) });
    S.arrow('b1', 'rt@r', 'hd@l', { at: T(1, 0.25) }); S.arrow('b2', 'hd@r', 'nd@l', { at: T(1, 0.5) }); S.box('tl', 700, 600, 480, 130, { color: 'teal', label: 'lib/tools', fs: 42, at: T(1, 0.75) }); S.arrow('b3', 'nd@b', 'tl@r', { at: T(1, 0.8), mode: 'elbow' });
    S.hideAll(T(2, 0) - 0.1);
    ['lib/rag  documents', 'lib/memory.ts  recall', 'security  encryption, sanitize, sandbox', 'tests  node:test', 'trade-offs.md  every decision'].forEach((t, i) => S.box('cm' + i, 100 + (i % 2) * 880, 220 + Math.floor(i / 2) * 210, 840, 150, { color: ['green', 'pink', 'red', 'gray', 'yellow'][i], label: t, fs: 34, at: T(2, 0.06 + i * 0.15), dur: 0.5 }));
    S.hideAll(T(3, 0) - 0.1);
    S.txt('fin', 960, 400, 'Every simple choice has a cost.', { size: 80, align: 'c', at: T(3, 0.1), color: 'orange' });
    S.txt('fin2', 960, 580, 'We wrote ours down.', { size: 80, align: 'c', at: T(3, 0.35), color: 'blue' });
  }
});

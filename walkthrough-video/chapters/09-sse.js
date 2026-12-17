CH({
  id: 'sse', title: 'The streaming protocol (SSE)',
  segs: [
    { hi: 'अब streaming। Server और browser के बीच एक ही SSE connection चलता है। हर टुकड़ा "data:" से शुरू होने वाली एक line होती है, जिसमें JSON होता है।', en: 'Now streaming. One SSE connection carries everything. Each piece is a "data:" line holding JSON.' },
    { hi: 'सबसे पहले आता है memory_status। इसमें बताया जाता है कि routing क्या हुई, कितने documents, images और memories मिले, token कितने लगे, और कौन सा हिस्सा degrade हुआ।', en: 'First comes memory_status: routing, counts of documents, images, memories, token usage, and any degraded parts.' },
    { hi: 'फिर जवाब के टुकड़े आते हैं। content text के लिए है, thinking model की सोच के लिए। tool_call बताता है कि कौन सा tool चला। tool_progress बीच की स्थिति दिखाता है, जैसे searching या PDF बन रहा है। tool_result नतीजा देता है।', en: 'Then content for text, thinking for reasoning, tool_call, tool_progress such as "searching", and tool_result.' },
    { hi: 'Artifacts के लिए artifact_start, artifact_chunk और artifact_end हैं। Model जवाब में artifact tag लिखता है, और server का parser उसे इन events में बदल देता है।', en: 'Artifacts use artifact_start, chunk, and end. The model writes an artifact tag; a server parser converts it into these events.' },
    { hi: 'अगर इंसान की मंजूरी चाहिए, तो hitl_request आता है, threadId के साथ। जवाब अधूरा कटे, तो response_incomplete। गलती हो तो error। और आखिर में [DONE]।', en: 'If a human is needed: hitl_request with a threadId. Cut-off answers send response_incomplete, failures send error, and the end is [DONE].' },
    { hi: 'हर पंद्रह second में एक heartbeat comment, ":hb", भी जाता है, ताकि बीच के proxies connection न काट दें।', en: 'Every 15 seconds a ":hb" heartbeat comment keeps proxies from closing the connection.' },
    { hi: 'Trade-off: हमने Vercel AI SDK की जगह अपना protocol बनाया। फायदा: एक stream में text, thinking, tools, files और approvals सब आते हैं। नुकसान: हमें अपना parser और reader खुद संभालना पड़ता है।', en: 'Trade-off: a custom protocol instead of the Vercel AI SDK. One stream carries everything; we maintain the parser and reader ourselves.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('sv', 100, 330, 340, 170, { color: 'orange', label: 'Server', icon: 'server', fs: 42, at: T(0, 0.08) });
    S.box('bw', 1460, 330, 340, 170, { color: 'blue', label: 'Browser', icon: 'monitor', fs: 42, at: T(0, 0.2) });
    S.arrow('ln', 'sv@r', 'bw@l', { at: T(0, 0.3), color: 'orange', dur: 1, lw: 4, flow: true });
    S.code('c0', 480, 560, 900, [{ s: 'data: {"content":"Hel"}' }, { s: 'data: {"content":"lo"}' }, { s: 'data: [DONE]' }], { at: T(0, 0.55), fs: 28 });
    ['hel', 'lo', '[DONE]'].forEach((t, i) => S.packet('pk' + i, 'ln', T(0, 0.35 + i * 0.12), 1.8, { label: t, color: 'orange' }));
    S.hideAll(T(1, 0) - 0.1);
    S.code('ms', 360, 230, 1200, [{ s: '{ "type": "memory_status",', hl: true, at: T(1, 0.2) }, '  "routing": "Hybrid",', '  "documents": 3, "images": 0, "memories": 2,', '  "tokenUsage": { "used": 5120, "limit": 128000 },', '  "degradedContexts": [] }'], { title: 'example first event', at: T(1, 0.05), fs: 32 });
    S.hideAll(T(2, 0) - 0.1);
    [['content', 'answer text', 'blue'], ['thinking', "model's reasoning", 'violet'], ['tool_call', 'which tool started', 'green'], ['tool_progress', 'searching, reading, pdf...', 'yellow'], ['tool_result', 'what the tool returned', 'orange']].forEach((r, i) => S.box('ev' + i, 120 + (i % 2) * 850, 200 + Math.floor(i / 2) * 180, 800, 140, { color: r[2], label: r[0], sub: r[1], fs: 44, sfs: 28, at: T(2, 0.05 + i * 0.17) }));
    S.hideAll(T(3, 0) - 0.1);
    S.box('mdl', 90, 330, 400, 160, { color: 'teal', label: 'model writes', sub: '<artifact type="html">', fs: 36, at: T(3, 0.08) });
    S.box('prs', 640, 330, 380, 160, { color: 'violet', label: 'stream parser', sub: 'finds artifact tags', fs: 36, at: T(3, 0.28) });
    S.arrow('x1', 'mdl@r', 'prs@l', { at: T(3, 0.22), flow: true });
    ['artifact_start', 'artifact_chunk', 'artifact_end'].forEach((t, i) => { S.box('ae' + i, 1220, 230 + i * 130, 480, 100, { shape: 'pill', color: 'orange', label: t, fs: 34, at: T(3, 0.45 + i * 0.14), dur: 0.5 }); S.arrow('aa' + i, 'prs@r', 'ae' + i + '@l', { at: T(3, 0.45 + i * 0.14), mode: 'elbow', gap: 3, dur: 0.5 }); });
    S.txt('at', 90, 640, 'types: html, react, svg, mermaid, code, markdown', { size: 32, at: T(3, 0.85), color: 'gray' });
    S.hideAll(T(4, 0) - 0.1);
    [['hitl_request', 'needs a human + threadId', 'red'], ['response_incomplete', 'answer hit the length limit', 'yellow'], ['error', 'something failed', 'red'], ['[DONE]', 'stream finished', 'green']].forEach((r, i) => S.box('ee' + i, 120 + (i % 2) * 850, 230 + Math.floor(i / 2) * 200, 800, 150, { color: r[2], label: r[0], sub: r[1], fs: 44, sfs: 28, at: T(4, 0.08 + i * 0.2) }));
    S.hideAll(T(5, 0) - 0.1);
    S.box('hs', 150, 330, 360, 150, { color: 'orange', label: 'Server', icon: 'server', fs: 40, at: T(5, 0.05) }); S.box('hb', 1400, 330, 360, 150, { color: 'blue', label: 'Browser', icon: 'monitor', fs: 40, at: T(5, 0.1) });
    S.arrow('hl', 'hs@r', 'hb@l', { at: T(5, 0.2), color: 'gray', lw: 3 });
    [0.35, 0.55, 0.75].forEach((f, i) => S.packet('hbp' + i, 'hl', T(5, f), 2.0, { label: ':hb', color: 'gray' }));
    S.txt('hbt', 960, 640, 'a tiny comment every 15 s', { size: 40, align: 'c', at: T(5, 0.6) });
    S.hideAll(T(6, 0) - 0.1);
    S.trade('t5', 260, 250, 1400, { title: 'custom SSE, no Vercel AI SDK', win: 'One stream carries text, thinking, tools, files and approvals.', cost: 'We build and maintain the parser and the reader ourselves.' }, { at: T(6, 0.04), winAt: T(6, 0.25), costAt: T(6, 0.6) });
  }
});

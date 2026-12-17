CH({
  id: 'bigpicture', title: 'The big picture',
  segs: [
    { hi: 'अब बड़ी तस्वीर। User browser में एक message लिखता है। वह message हमारे API route, यानी chat completions, पर POST होकर जाता है।', en: 'Now the big picture. The user types a message; the browser POSTs it to our chat completions API route.' },
    { hi: 'वहाँ सबसे पहले चार चीज़ें जाँची जाती हैं: user कौन है, rate limit, उसकी अपनी OpenAI key, और request सही है या नहीं।', en: 'First, four checks: who the user is, the rate limit, their own OpenAI key, and whether the request is valid.' },
    { hi: 'इसके बाद control Orchestrator को मिलता है। यह एक LangGraph है, जो planner, agent और tools के बीच घूमता रहता है।', en: 'Then control passes to the Orchestrator, a LangGraph that loops between planner, agent, and tools.' },
    { hi: 'Orchestrator जरूरत के हिसाब से Postgres, web tools, memory, और OpenAI model से बात करता है।', en: 'As needed, it talks to Postgres, web tools, memory, and the OpenAI model.' },
    { hi: 'जवाब एक ही SSE stream में, टुकड़ा-टुकड़ा, वापस आता है। उसमें text, thinking, tool activity, files और approvals, सब कुछ होता है।', en: 'The answer returns piece by piece in one SSE stream: text, thinking, tool activity, files, and approvals.' },
    { hi: 'याद रखिए: browser सिर्फ दिखाता है, असली दिमाग server पर है। और server बीच में रुक सकता है, फिर वहीं से आगे चल सकता है। यही इस design की ताकत है।', en: 'The browser only displays; the brain lives on the server. And it can pause, then resume exactly where it stopped.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('br', 70, 400, 260, 150, { color: 'blue', label: 'Browser', sub: 'React UI', icon: 'monitor', fs: 36, at: T(0, 0.05) });
    S.box('api', 450, 400, 300, 150, { color: 'violet', label: 'API route', sub: '/api/chat/completions', icon: 'server', fs: 36, at: T(0, 0.4) });
    S.arrow('a1', 'br@r', 'api@l', { at: T(0, 0.3), flow: true, label: 'POST' }); S.packet('p1', 'a1', T(0, 0.55), 1.4, { label: 'hello' });
    ['Who are you?', 'Rate limit', 'Your OpenAI key', 'Valid request?'].forEach((t, i) => { S.box('g' + i, 450, 600 + i * 88, 300, 62, { shape: 'pill', color: 'red', label: t, fs: 26, at: T(1, 0.08 + i * 0.2), dur: 0.45 }); });
    S.mark('gm', [450, 600, 300, 326], 'rect', T(1, 0.85), { color: 'red', pad: 12 });
    S.hide(['g0','g1','g2','g3','gm'], T(2, 0) - 0.1);
    S.box('orc', 900, 340, 360, 270, { color: 'orange', label: 'Orchestrator', sub: 'LangGraph: planner, agent, tools', fs: 42, sfs: 22, icon: 'workflow', at: T(2, 0.1), dur: 1.0 });
    S.arrow('a2', 'api@r', 'orc@l', { at: T(2, 0.05), flow: true });
    S.packet('p2', 'a2', T(2, 0.3), 1.2, { label: 'run', color: 'orange' });
    S.box('oai', 1450, 150, 330, 110, { color: 'teal', label: 'OpenAI model', icon: 'cpu', fs: 32, at: T(3, 0.05) });
    S.box('pg', 1450, 380, 330, 170, { shape: 'db', color: 'green', label: 'Postgres', sub: 'data, vectors, checkpoints', sfs: 19, fs: 34, at: T(3, 0.25) });
    S.box('tl', 1450, 670, 330, 110, { color: 'gray', label: 'Web tools, memory, apps', fs: 26, icon: 'globe', at: T(3, 0.45) });
    S.arrow('o1', 'orc@r', 'oai@l', { at: T(3, 0.15), mode: 'elbow', both: true }); S.arrow('o2', 'orc@r', 'pg@l', { at: T(3, 0.35), both: true }); S.arrow('o3', 'orc@r', 'tl@l', { at: T(3, 0.55), mode: 'elbow', both: true });
    S.arrow('sse', 'orc@b', 'br@b', { at: T(4, 0.05), mode: 'elbow', mid: 880, color: 'orange', dashed: true, dur: 1.2, label: 'SSE stream (text, thinking, tools, files, approvals)', lw2: 520, ly: 0 });
    ['hel', 'lo!', '[tool]', '[done]'].forEach((t, i) => S.packet('sp' + i, 'sse', T(4, 0.3 + i * 0.14), 1.5, { label: t, color: 'orange' }));
    S.note('nt', 880, 150, 440, 'Server can pause here and resume later.', { at: T(5, 0.3), color: 'yellow' });
    S.mark('om', 'orc', 'ellipse', T(5, 0.5), { color: 'red' });
    S.mark('bm', 'br', 'underline', T(5, 0.2), { color: 'blue' });
  }
});

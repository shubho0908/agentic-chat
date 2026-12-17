CH({
  id: 'reliability', title: 'The reliability toolbox',
  segs: [
    { hi: 'अब reliability का toolbox। पहला: withRetry। यह exponential backoff और jitter के साथ दोबारा कोशिश करता है, Retry-After header को मानता है, rate limit पहचानता है, और abort का सम्मान करता है।', en: 'The reliability toolbox. First withRetry: exponential backoff with jitter, honours Retry-After, recognises rate limits, and respects abort.' },
    { hi: 'दूसरा: circuit breaker। तीन अवस्थाएँ: closed, open और half-open। पाँच विफलताओं पर open, तीस second बाद half-open में दो trial calls। सफल हों, तो फिर closed।', en: 'Second, the circuit breaker: closed, open, half-open. Five failures open it; after 30 s two trial calls decide whether it closes again.' },
    { hi: 'तीसरा: token budget। tiktoken से गिनती होती है, हर model का context catalog से आता है, और जवाब के लिए जगह reserve रहती है। जगह कम हो, तो user को साफ़ संदेश मिलता है।', en: 'Third, the token budget: tiktoken counts, the catalog gives each model\'s context size, and room is reserved for the reply. If short, a clear message is shown.' },
    { hi: 'चौथा: friendly errors। असली error में API key या internal details हो सकती हैं, इसलिए user को एक साफ़, सुरक्षित संदेश मिलता है। एक test पक्का करता है कि error response से कुछ leak न हो।', en: 'Fourth, friendly errors: raw errors may hold secrets, so users get safe messages, and a test proves error responses leak nothing.' },
    { hi: 'पाँचवाँ: observability। Structured logs और metrics, और LangSmith tracing, ताकि हर run में हम देख सकें कि कहाँ कितना समय और कितने tokens लगे।', en: 'Fifth, observability: structured logs, metrics, and LangSmith tracing show where time and tokens went in every run.' },
    { hi: 'छठा: optional services fail open। Cohere, Exa, Firecrawl, mem0 और Jev, इनमें से कोई न मिले, तो chat चलता रहता है। Trade-off: कभी-कभी जवाब थोड़ा कमज़ोर, पर chat कभी बंद नहीं।', en: 'Sixth, optional services fail open. Without Cohere, Exa, Firecrawl, mem0, or Jev, chat continues. Trade-off: sometimes weaker answers, never a dead chat.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('t1', 90, 350, 330, 140, { color: 'blue', label: 'try 1', sub: 'fails', fs: 40, at: T(0, 0.06) }); S.box('t2', 560, 350, 330, 140, { color: 'blue', label: 'try 2', sub: 'after ~2 s + jitter', fs: 36, at: T(0, 0.28) }); S.box('t3', 1030, 350, 330, 140, { color: 'green', label: 'try 3', sub: 'succeeds', fs: 40, at: T(0, 0.5) });
    S.arrow('r1', 't1@r', 't2@l', { at: T(0, 0.22), label: 'wait', ly: -30 }); S.arrow('r2', 't2@r', 't3@l', { at: T(0, 0.44), label: 'wait more', ly: -30 });
    S.box('ra', 1480, 250, 340, 110, { shape: 'pill', color: 'yellow', label: 'Retry-After', fs: 32, at: T(0, 0.7) }); S.box('ab', 1480, 420, 340, 110, { shape: 'pill', color: 'red', label: 'abort-aware', fs: 32, at: T(0, 0.82) });
    S.hideAll(T(1, 0) - 0.1);
    S.box('cl', 90, 330, 360, 170, { color: 'green', label: 'closed', sub: 'normal', fs: 46, at: T(1, 0.06) }); S.box('op', 650, 330, 360, 170, { color: 'red', label: 'open', sub: 'after 5 failures', fs: 46, at: T(1, 0.3) }); S.box('ho', 1210, 330, 400, 170, { color: 'yellow', label: 'half-open', sub: '2 trial calls', fs: 46, at: T(1, 0.55) });
    S.arrow('a1', 'cl@r', 'op@l', { at: T(1, 0.25) }); S.arrow('a2', 'op@r', 'ho@l', { at: T(1, 0.5), label: '30 s', ly: -30 }); S.arrow('a3', 'ho@b', 'cl@b', { at: T(1, 0.8), mode: 'elbow', mid: 640, color: 'green', label: 'success', ly: 36 });
    S.hideAll(T(2, 0) - 0.1);
    S.bar('tb', 110, 300, 1700, 120, [{ v: 4, c: 'blue', l: 'history' }, { v: 1.5, c: 'yellow', l: 'new' }, { v: 2, c: 'green', l: 'context' }, { v: 2.5, c: 'orange', l: 'reply reserve' }], { at: T(2, 0.08), fs: 30 });
    S.box('tk', 110, 520, 780, 140, { color: 'violet', label: 'tiktoken counts', fs: 40, at: T(2, 0.5) }); S.box('mc', 1040, 520, 780, 140, { color: 'teal', label: 'model context from catalog', fs: 36, at: T(2, 0.65) });
    S.hideAll(T(3, 0) - 0.1);
    S.code('er', 90, 250, 800, ['Error: 401 Incorrect API key', '  sk-abc... at /var/task/...', '  stack: ...'], { title: 'raw error (never shown)', at: T(3, 0.06), fs: 28 });
    S.box('fe', 1060, 280, 760, 200, { color: 'green', label: 'friendly message', sub: '"Your API key looks invalid. Check it in settings."', fs: 42, sfs: 26, at: T(3, 0.4) });
    S.arrow('f1', 'er@r', 'fe@l', { at: T(3, 0.35), flow: true }); S.box('ts', 90, 650, 1730, 100, { shape: 'pill', color: 'blue', label: 'a test proves error responses leak nothing', fs: 34, at: T(3, 0.75) });
    S.hideAll(T(4, 0) - 0.1);
    ['structured logs', 'metrics', 'LangSmith tracing'].forEach((t, i) => S.box('ob' + i, 100 + i * 600, 300, 560, 200, { color: ['gray', 'blue', 'violet'][i], label: t, fs: 46, at: T(4, 0.08 + i * 0.2) }));
    S.txt('obx', 960, 640, 'where did the time and tokens go?', { size: 44, align: 'c', at: T(4, 0.7), color: 'orange' });
    S.hideAll(T(5, 0) - 0.1);
    ['Cohere', 'Exa', 'Firecrawl', 'mem0', 'Jev'].forEach((t, i) => S.box('op' + i, 90 + (i % 3) * 400, 180 + Math.floor(i / 3) * 170, 360, 120, { color: 'gray', label: t, sub: 'missing?', fs: 38, at: T(5, 0.05 + i * 0.07), dur: 0.45, dashed: true }));
    S.box('cc', 1300, 260, 520, 220, { color: 'green', label: 'chat keeps working', fs: 50, at: T(5, 0.5) });
    S.trade('t14', 260, 560, 1400, { title: 'optional services fail open', win: 'Chat never dies because a helper is down.', cost: 'Answers can quietly get weaker.' }, { at: T(5, 0.65), winAt: T(5, 0.75), costAt: T(5, 0.88), fs: 28 });
  }
});

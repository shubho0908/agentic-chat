CH({
  id: 'route', title: 'The chat API route',
  segs: [
    { hi: 'अब देखते हैं POST /api/chat/completions के अंदर क्या होता है। यह एक gate जैसा है: request तभी अंदर जाती है, जब हर जाँच पास हो।', en: 'Inside POST /api/chat/completions. It works like a gate: a request enters only after passing every check.' },
    { hi: 'पहली जाँच: user login है या नहीं। दूसरी: rate limit। Chat के लिए बीस request प्रति मिनट, approval के लिए दस प्रति मिनट, और research के लिए पाँच प्रति पाँच मिनट।', en: 'Check one: is the user logged in. Check two: rate limits. Chat 20 per minute, approvals 10 per minute, research 5 per 5 minutes.' },
    { hi: 'तीसरी: user की encrypted key database से लाकर decrypt करना। चौथी: request body parse और validate करना। conversationId चाहिए, conversation user की ही होनी चाहिए, और branchId दो सौ अक्षर से छोटा।', en: 'Then decrypt the saved key, and validate the body: a conversationId the user owns and a branchId under 200 characters.' },
    { hi: 'फिर model और reasoning effort की जाँच होती है, और messages validate होते हैं। फिर OpenAI client cache से मिलता है, LangSmith के साथ लिपटा हुआ।', en: 'Then model and reasoning effort checks, message validation, and the cached OpenAI client wrapped with LangSmith.' },
    { hi: 'एक AbortController बनता है, जो request के signal से जुड़ा है। अगर browser बंद हो जाए, तो चलता हुआ काम रुक जाता है।', en: 'An AbortController is tied to the request signal, so closing the browser cancels the running work.' },
    { hi: 'Response का type text/event-stream है, cache बंद है, और X-Accel-Buffering no है, ताकि बीच का कोई proxy stream को रोके नहीं।', en: 'The response is text/event-stream, uncached, with X-Accel-Buffering off so no proxy buffers the stream.' },
    { hi: 'Rate limiter अभी memory में है। फायदा: मुफ्त और तुरंत। नुकसान: कई serverless instances में limit आपस में साझा नहीं होती। यह उन चीज़ों में है, जिन्हें load बढ़ने पर सबसे पहले बदलना होगा।', en: 'The rate limiter lives in memory: free and instant, but not shared across instances. A first thing to revisit under load.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('rq', 90, 380, 270, 130, { color: 'blue', label: 'Request', icon: 'arrow-right', fs: 38, at: T(0, 0.08) });
    S.box('gate', 520, 250, 260, 400, { color: 'red', label: 'GATE', sub: 'every check must pass', fs: 50, sfs: 22, at: T(0, 0.3), dur: 1 });
    S.box('in', 940, 380, 360, 130, { color: 'green', label: 'Orchestrator', fs: 38, at: T(0, 0.7) });
    S.arrow('g1', 'rq@r', 'gate@l', { at: T(0, 0.2) }); S.arrow('g2', 'gate@r', 'in@l', { at: T(0, 0.65) }); S.packet('gp', 'g1', T(0, 0.4), 1.2, { label: 'POST' });
    S.hideAll(T(1, 0) - 0.1);
    S.box('au', 100, 230, 500, 120, { color: 'red', label: '1. Logged in?', icon: 'user-check', fs: 38, at: T(1, 0.08) });
    S.txt('rl', 100, 450, '2. Rate limits (sliding window, in memory)', { size: 36, at: T(1, 0.3) });
    [['chat', 20, '1 min', 'blue'], ['approval', 10, '1 min', 'violet'], ['research', 5, '5 min', 'orange']].forEach((r, i) => S.box('rlb' + i, 100 + i * 560, 520, 520, 150, { color: r[3], label: r[0], sub: r[1] + ' requests per ' + r[2], fs: 44, sfs: 30, at: T(1, 0.45 + i * 0.15) }));
    S.hideAll(T(2, 0) - 0.1);
    const L = window.LIB; L.pipe(S, 'p', 160, 200, 640, 100, 40, [{ t: 'Load encryptedApiKey', color: 'green' }, { t: 'decrypt (AES-256-GCM)', color: 'red' }, { t: 'Parse and validate body', color: 'blue' }], T(2, 0.08), du[2] * 0.12);
    S.list('vl', 960, 260, ['conversationId required', 'conversation belongs to you', 'branchId under 200 chars', 'stream / memory / thinking flags valid', 'thinking on means effort high'], { at: T(2, 0.5), w: 900, color: 'blue', fs: 32, stagger: du[2] * 0.09 });
    S.hideAll(T(3, 0) - 0.1);
    L.pipe(S, 'q', 560, 190, 800, 96, 36, [{ t: 'Model exists in your catalog?', color: 'teal' }, { t: 'Reasoning effort supported?', color: 'teal' }, { t: 'Messages valid?', color: 'blue' }, { t: 'OpenAI client from LRU cache (+LangSmith)', color: 'violet', fs: 26 }], T(3, 0.08), du[3] * 0.2);
    S.hideAll(T(4, 0) - 0.1);
    S.box('ab', 120, 330, 420, 150, { color: 'red', label: 'Browser closes', icon: 'x', fs: 40, at: T(4, 0.08) });
    S.box('ac', 700, 310, 480, 190, { color: 'orange', label: 'AbortController', sub: 'linked to request.signal', fs: 42, at: T(4, 0.3) });
    S.box('wk', 1340, 330, 420, 150, { color: 'gray', label: 'work stops', icon: 'octagon-x', fs: 40, at: T(4, 0.55) });
    S.arrow('ab1', 'ab@r', 'ac@l', { at: T(4, 0.25) }); S.arrow('ab2', 'ac@r', 'wk@l', { at: T(4, 0.5) });
    S.hideAll(T(5, 0) - 0.1);
    S.code('hd', 400, 250, 1100, ['Content-Type: text/event-stream', 'Cache-Control: no-cache', { s: 'X-Accel-Buffering: no', hl: true, at: T(5, 0.45) }, 'highWaterMark: 1  (flush every chunk)'], { title: 'response headers', at: T(5, 0.05), fs: 34 });
    S.hideAll(T(6, 0) - 0.1);
    S.trade('t2', 260, 250, 1400, { title: 'in-memory rate limiting', win: 'Free, instant, no extra service to run.', cost: 'Breaks across serverless instances: each keeps its own count.' }, { at: T(6, 0.04), winAt: T(6, 0.25), costAt: T(6, 0.55) });
  }
});

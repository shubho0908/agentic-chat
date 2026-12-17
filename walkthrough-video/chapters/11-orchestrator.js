CH({
  id: 'orch', title: 'The orchestrator handler',
  segs: [
    { hi: 'API route पास करके control orchestrator handler को देता है। इसका पहला काम है एक safe stream बनाना। वह हर पंद्रह second पर heartbeat भेजता है, और पूरे काम के लिए दो सौ पचासी second की deadline रखता है।', en: 'The route hands control to the orchestrator handler. It opens a safe stream: heartbeat every 15 s and an overall 285-second deadline.' },
    { hi: 'Vercel का हद तीन सौ second है। हमने उससे पंद्रह second पहले की deadline रखी, ताकि हम खुद सही तरह से जवाब समेट सकें, Vercel हमें अचानक न मार दे।', en: 'Vercel\'s limit is 300 s. Our deadline is 15 s earlier so we wrap up gracefully instead of being killed abruptly.' },
    { hi: 'फिर token budget जाँचा जाता है। Model का context कितना बड़ा है, उसमें से जवाब के लिए जगह घटाकर, देखा जाता है कि history और नया संदेश समा रहे हैं या नहीं। यह जाँच दो बार होती है, context जुड़ने से पहले और बाद में।', en: 'Then the token budget: model context minus response reserve. It is checked twice, before and after context is injected.' },
    { hi: 'इसके बीच context router चलता है। वह तय करता है कि documents, images या memory में से क्या जोड़ना है। हम इसे अगले अध्यायों में विस्तार से देखेंगे।', en: 'Between those, the context router decides what to add: documents, images, or memory. We cover it in detail next.' },
    { hi: 'फिर semantic cache का short-circuit। सवाल कम से कम अस्सी अक्षर का हो, तो सर्वर पहले देखता है कि कोई मिलता-जुलता जवाब पहले से है या नहीं। मिल गया, तो graph चलाए बिना जवाब।', en: 'Then the semantic cache short-circuit: for queries of 80+ characters, a similar earlier answer is returned without running the graph.' },
    { hi: 'अगर cache नहीं मिला, तो graph बनता है और thread lock लिया जाता है। फिर graph.streamEvents चलता है, और हर event SSE में बदलकर भेजा जाता है।', en: 'On a miss, the graph is built, the thread lock is taken, and graph.streamEvents runs, each event converted to SSE.' },
    { hi: 'अगर graph बीच में किसी इंसान की मंजूरी माँगे, तो handler hitl_request भेजता है और रुक जाता है। अगर समय या recursion की सीमा आ जाए, तो closeTurnAtLimit एक छोटा final answer लिखवाकर turn को साफ़ तरीके से बंद करता है।', en: 'If the graph asks a human, the handler sends hitl_request and pauses. At a time or recursion limit, closeTurnAtLimit forces a short final answer.' },
    { hi: 'अगर client disconnect हो जाए, तो काम रुकता है, पर कोई stop marker नहीं लिखा जाता। इसीलिए refresh के बाद वही turn आगे चल सकता है।', en: 'If the client disconnects, work stops but no stop marker is written, so after a refresh the same turn can resume.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('hn', 100, 300, 420, 190, { color: 'orange', label: 'Orchestrator handler', sub: 'createSafeStream', fs: 38, at: T(0, 0.08) });
    S.box('hbt', 700, 230, 420, 160, { color: 'gray', label: 'heartbeat', sub: ':hb every 15 s', icon: 'heart-pulse', fs: 36, at: T(0, 0.35) });
    S.box('dl', 700, 440, 420, 160, { color: 'red', label: 'deadline', sub: '285 s overall', icon: 'timer', fs: 36, at: T(0, 0.6) });
    S.arrow('hh1', 'hn@r', 'hbt@l', { at: T(0, 0.3), mode: 'elbow' }); S.arrow('hh2', 'hn@r', 'dl@l', { at: T(0, 0.55), mode: 'elbow' });
    S.hideAll(T(1, 0) - 0.1);
    S.bar('tl', 160, 380, 1500, 100, [{ v: 285, c: 'green', l: 'our deadline: 285 s' }, { v: 15, c: 'red', l: '' }], { at: T(1, 0.1), fs: 34 });
    S.txt('t0', 160, 335, '0 s', { size: 30, at: T(1, 0.3) }); S.txt('t285', 1500, 335, '285', { size: 30, at: T(1, 0.4), align: 'c' }); S.txt('t300', 1690, 335, '300', { size: 30, at: T(1, 0.5), align: 'c', color: 'red' });
    S.txt('sf', 1400, 560, 'Vercel kills here', { size: 34, at: T(1, 0.65), color: 'red', align: 'l' }); S.mark('sm', [1655, 380, 8, 100], 'rect', T(1, 0.6), { pad: 24 });
    S.txt('ok', 340, 560, '15 s of safety to wrap up politely', { size: 34, at: T(1, 0.8), color: 'green' });
    S.hideAll(T(2, 0) - 0.1);
    S.bar('bud', 120, 330, 1680, 110, [{ v: 6, c: 'blue', l: 'history' }, { v: 2, c: 'yellow', l: 'new msg' }, { v: 3, c: 'green', l: 'context' }, { v: 3, c: 'orange', l: 'reserve for answer' }], { at: T(2, 0.1), fs: 30 });
    S.txt('bc1', 120, 530, 'check 1: before context', { size: 34, at: T(2, 0.45), color: 'blue' }); S.txt('bc2', 1000, 530, 'check 2: after context added', { size: 34, at: T(2, 0.65), color: 'green' });
    S.note('bn', 560, 640, 800, 'too big? stop early with a clear message, not a mysterious error', { at: T(2, 0.85), color: 'red' });
    S.hideAll(T(3, 0) - 0.1);
    S.box('ctx', 700, 330, 520, 180, { color: 'teal', label: 'Context router', sub: 'next chapter', icon: 'git-fork', fs: 42, at: T(3, 0.1) });
    ['Documents', 'Images', 'Memory'].forEach((t, i) => { S.box('cx' + i, 1360, 220 + i * 150, 340, 100, { shape: 'pill', color: ['green', 'blue', 'pink'][i], label: t, fs: 32, at: T(3, 0.4 + i * 0.14), dur: 0.5 }); S.arrow('cxa' + i, 'ctx@r', 'cx' + i + '@l', { at: T(3, 0.4 + i * 0.14), mode: 'elbow', gap: 3, dur: 0.5 }); });
    S.box('inn', 100, 340, 380, 160, { color: 'blue', label: 'your message', fs: 36, at: T(3, 0.05) }); S.arrow('cia', 'inn@r', 'ctx@l', { at: T(3, 0.08) });
    S.hideAll(T(4, 0) - 0.1);
    S.box('qq', 90, 330, 340, 130, { color: 'blue', label: '80+ chars?', fs: 36, at: T(4, 0.05) });
    S.box('cc', 560, 300, 400, 190, { shape: 'diamond', color: 'orange', label: 'similar answer cached?', fs: 26, at: T(4, 0.25) });
    S.box('h', 1120, 210, 420, 110, { color: 'green', label: 'return it, skip the graph', fs: 28, at: T(4, 0.55) });
    S.box('m', 1120, 470, 420, 110, { color: 'violet', label: 'run the graph', fs: 32, at: T(4, 0.7) });
    S.arrow('i1', 'qq@r', 'cc@l', { at: T(4, 0.2) }); S.arrow('i2', 'cc@r', 'h@l', { at: T(4, 0.5), mode: 'elbow' }); S.arrow('i3', 'cc@r', 'm@l', { at: T(4, 0.65), mode: 'elbow' });
    S.note('sk', 400, 700, 900, 'Bypass for documents, images, tool intent, artifacts', { at: T(4, 0.85), color: 'yellow' });
    S.hideAll(T(5, 0) - 0.1);
    window.LIB.row(S, 330, 90, 340, 150, 60, [{ id: 'bg', label: 'build graph', color: 'orange', fs: 34 }, { id: 'lk', label: 'thread lock', color: 'red', fs: 34, icon: 'lock' }, { id: 'ev', label: 'streamEvents', sub: 'v2, recursion limit 50', color: 'violet', fs: 34 }, { id: 'sse', label: 'SSE out', color: 'blue', fs: 34 }], T(5, 0.08), du[5] * 0.15);
    S.hideAll(T(6, 0) - 0.1);
    S.box('pa', 100, 250, 520, 150, { color: 'red', label: 'human needed', sub: 'hitl_request, then pause', icon: 'hand', fs: 38, at: T(6, 0.08) });
    S.box('lm', 100, 470, 520, 190, { color: 'orange', label: 'time or step limit', sub: 'closeTurnAtLimit', icon: 'timer', fs: 38, at: T(6, 0.35) });
    S.box('fa', 860, 440, 560, 250, { color: 'green', label: 'short final answer', sub: 'timer at deadline minus 45 s; waits up to 30 s if the answer is already streaming', fs: 38, sfs: 22, at: T(6, 0.6) });
    S.arrow('l1', 'lm@r', 'fa@l', { at: T(6, 0.55) });
    S.hideAll(T(7, 0) - 0.1);
    S.box('cd', 120, 330, 420, 150, { color: 'red', label: 'Client disconnects', icon: 'wifi-off', fs: 38, at: T(7, 0.08) });
    S.box('ab', 700, 330, 420, 150, { color: 'gray', label: 'work aborted', fs: 40, at: T(7, 0.3) });
    S.box('nm', 1280, 330, 460, 150, { color: 'green', label: 'no stop marker', sub: 'refresh can resume', fs: 38, at: T(7, 0.55) });
    S.arrow('d1', 'cd@r', 'ab@l', { at: T(7, 0.25) }); S.arrow('d2', 'ab@r', 'nm@l', { at: T(7, 0.5) });
  }
});

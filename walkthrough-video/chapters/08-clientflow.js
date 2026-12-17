CH({
  id: 'clientflow', title: 'Sending a message',
  segs: [
    { hi: 'User send दबाता है। messageSender सबसे पहले एक खाली assistant placeholder बनाता है, ताकि screen पर तुरंत जवाब की जगह दिख जाए।', en: 'The user hits send. The message sender first creates an empty assistant placeholder, so the answer has a place instantly.' },
    { hi: 'फिर semantic cache का pre-check होता है, पाँच second के timeout के साथ। अगर attachments, images, tool का इरादा या artifacts हों, तो cache छोड़ दिया जाता है।', en: 'Next, a semantic cache pre-check with a 5-second timeout. It is skipped for attachments, images, tool intent, or artifacts.' },
    { hi: 'conversationManager बातचीत को API के format में बनाता है: buildMessagesForAPI। User का message database में भी save होता है।', en: 'The conversation manager builds the API payload, and the user\'s message is saved to the database.' },
    { hi: 'streamingApi SSE पढ़ता है, और streamingHandler हर event सही जगह भेजता है: text, thinking, tool rows, artifacts, approvals। पैंसठ second तक कुछ न आए, तो stall watchdog stream बंद कर देता है।', en: 'The SSE reader feeds each event to the right place. If nothing arrives for 65 seconds, a stall watchdog ends the stream.' },
    { hi: 'Stop दबाने पर stop route चलता है। Page refresh हो जाए, तो autoContinue देखता है कि आखिरी message user का है या खाली placeholder है, और काम वहीं से फिर शुरू कर देता है। पर approval pending हो, error हो, या stop marker हो, तो नहीं।', en: 'Stop hits the stop route. After a refresh, auto-continue resumes if the last message is the user\'s or an empty bubble, unless approval, error, or stop marker.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('ib', 110, 300, 420, 150, { color: 'blue', label: 'Send', sub: 'user presses enter', icon: 'send', fs: 42, at: T(0, 0.08) });
    S.box('ph', 780, 280, 460, 190, { container: true, color: 'gray', label: 'assistant bubble', sub: 'empty placeholder', fs: 36, dashed: true, at: T(0, 0.4) });
    S.arrow('s1', 'ib@r', 'ph@l', { at: T(0, 0.3), flow: true });
    S.txt('dots', 1010, 440, '...', { size: 48, align: 'c', at: T(0, 0.7), color: 'gray' });
    S.hideAll(T(1, 0) - 0.1);
    S.box('q', 100, 330, 340, 130, { color: 'blue', label: 'your question', fs: 34, at: T(1, 0.08) });
    S.box('ch', 620, 310, 420, 170, { shape: 'diamond', color: 'orange', label: 'similar answer cached?', fs: 26, at: T(1, 0.3) });
    S.box('hit', 1250, 230, 420, 100, { color: 'green', label: 'yes: show it, no AI call', fs: 28, at: T(1, 0.55) });
    S.box('miss', 1250, 470, 420, 100, { color: 'violet', label: 'no: ask the server', fs: 28, at: T(1, 0.7) });
    S.arrow('k1', 'q@r', 'ch@l', { at: T(1, 0.2) }); S.arrow('k2', 'ch@r', 'hit@l', { at: T(1, 0.5), mode: 'elbow' }); S.arrow('k3', 'ch@r', 'miss@l', { at: T(1, 0.65), mode: 'elbow' });
    S.note('sk', 300, 680, 800, 'Skipped for: attachments, images, tool intent, artifacts', { at: T(1, 0.82), color: 'red' });
    S.hideAll(T(2, 0) - 0.1);
    S.box('cm', 90, 330, 400, 150, { color: 'violet', label: 'conversationManager', fs: 30, at: T(2, 0.08) });
    S.box('bm', 620, 330, 400, 150, { color: 'blue', label: 'buildMessagesForAPI', sub: 'role + content (+ images)', fs: 30, at: T(2, 0.3) });
    S.box('sv', 1150, 330, 330, 150, { shape: 'db', color: 'green', label: 'save message', fs: 30, at: T(2, 0.55) });
    S.arrow('b1', 'cm@r', 'bm@l', { at: T(2, 0.2), flow: true }); S.arrow('b2', 'bm@r', 'sv@l', { at: T(2, 0.48), flow: true });
    S.hideAll(T(3, 0) - 0.1);
    S.box('rd', 80, 330, 380, 150, { color: 'violet', label: 'SSE reader', sub: 'streamingApi', fs: 36, at: T(3, 0.05) });
    S.box('hd', 620, 330, 380, 150, { color: 'orange', label: 'handler', sub: 'streamingHandler', fs: 36, at: T(3, 0.25) });
    S.arrow('r1', 'rd@r', 'hd@l', { at: T(3, 0.2), flow: true });
    ['text', 'thinking', 'tool rows', 'artifacts', 'approvals'].forEach((t, i) => { S.box('o' + i, 1160, 190 + i * 100, 320, 76, { shape: 'pill', color: ['blue', 'violet', 'green', 'orange', 'red'][i], label: t, fs: 28, at: T(3, 0.4 + i * 0.07), dur: 0.4 }); S.arrow('oa' + i, 'hd@r', 'o' + i + '@l', { at: T(3, 0.4 + i * 0.07), mode: 'elbow', gap: 3, dur: 0.4 }); });
    S.box('wd', 400, 640, 600, 150, { color: 'red', label: 'stall watchdog: 65 s', sub: 'no data, close the stream', icon: 'timer', fs: 32, at: T(3, 0.8) }); S.arrow('wd1', 'wd@t', 'rd@b', { at: T(3, 0.88), mode: 'elbow' });
    S.hideAll(T(4, 0) - 0.1);
    S.box('stp', 90, 235, 380, 160, { color: 'red', label: 'Stop', sub: 'POST /api/chat/stop', fs: 40, icon: 'square', at: T(4, 0.05) });
    S.box('mk', 590, 250, 440, 130, { color: 'yellow', label: 'stop marker', sub: 'saved as a hidden message', fs: 34, at: T(4, 0.2) }); S.arrow('p1', 'stp@r', 'mk@l', { at: T(4, 0.15) });
    S.box('rf', 90, 520, 380, 130, { color: 'blue', label: 'Page refresh', icon: 'refresh-cw', fs: 38, at: T(4, 0.4) });
    S.box('ac', 590, 500, 460, 170, { shape: 'diamond', color: 'orange', label: 'last = user or empty bubble?', fs: 24, at: T(4, 0.55) });
    S.box('go', 1180, 420, 400, 100, { color: 'green', label: 'resume the run', fs: 32, at: T(4, 0.72) }); S.box('no', 1180, 590, 560, 150, { color: 'red', label: 'not if approval pending, error, or marker', fs: 28, at: T(4, 0.82) });
    S.arrow('a1', 'rf@r', 'ac@l', { at: T(4, 0.5) }); S.arrow('a2', 'ac@r', 'go@l', { at: T(4, 0.7), mode: 'elbow' }); S.arrow('a3', 'ac@r', 'no@l', { at: T(4, 0.8), mode: 'elbow' });
  }
});

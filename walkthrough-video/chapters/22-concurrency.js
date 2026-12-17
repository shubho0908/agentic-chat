CH({
  id: 'concurrency', title: 'Locks, resume & stop',
  segs: [
    { hi: 'अब एक मुश्किल सवाल। अगर user एक ही conversation पर दो बार जवाब चलवा दे, तो? दो runs एक ही checkpoint पर लिखेंगे, और history खराब हो जाएगी। इसलिए thread lock चाहिए।', en: 'A hard question: what if two runs start on one conversation? They would write to the same checkpoint and corrupt history. So we need a thread lock.' },
    { hi: 'Thread lock Postgres की एक row है। INSERT ON CONFLICT DO UPDATE, और सिर्फ तब जब पुरानी lease expire हो चुकी हो। हर lock का एक owner token होता है, ताकि कोई और गलती से उसे न छोड़ दे। TTL तीन सौ तीस second है।', en: 'The lock is a Postgres row: INSERT ON CONFLICT DO UPDATE only when the old lease expired. An owner token prevents others releasing it. TTL is 330 s.' },
    { hi: 'हमने pg_advisory_lock क्यों नहीं लिया? क्योंकि Neon का PgBouncer transaction mode में चलता है, जहाँ session-level locks भरोसेमंद नहीं होते। इसलिए row-based lease। इंतज़ार दो सौ सत्तर second तक, हर ढाई सौ millisecond में फिर कोशिश।', en: 'Why not pg_advisory_lock? Neon\'s PgBouncer runs in transaction mode, where session locks are unreliable. So: a row lease, waiting up to 270 s, polling every 250 ms.' },
    { hi: 'Lock का इंतज़ार भी deadline से बँधा है। पैंतालीस second जवाब समेटने के लिए सुरक्षित, और पंद्रह second का न्यूनतम काम बचा रहे। वरना हम सिर्फ इंतज़ार में पूरा समय खो देंगे।', en: 'Waiting is bound by the deadline too: 45 s reserved to wrap up and 15 s of minimum work, so we never burn all time waiting.' },
    { hi: 'Approve route वही lock लेता है। साठ second तक इंतज़ार, और न मिले तो 409। फिर वह देखता है कि सच में कोई pending interrupt है, thread इसी conversation का है, और interrupt में सेव हुआ model और effort ही चलेगा, picker वाला नहीं।', en: 'The approve route takes the same lock (60 s wait, else 409), verifies a pending interrupt and thread ownership, and resumes with the model and effort saved in the interrupt.' },
    { hi: 'Stop route बिना lock के चलता है, ताकि अटके हुए run को भी रोका जा सके। वह एक तय ID वाला marker message लिखता है, जिसमें खास text होता है। पहला लिखने वाला जीतता है। UI इसे छुपाता है, और auto-continue इसे देखकर रुक जाता है।', en: 'Stop runs lock-free so it can stop a stuck run. It writes a deterministic-ID marker message, first writer wins. The UI hides it and auto-continue obeys it.' },
    { hi: 'सफाई भी होती है। एक हफ्ते से पुराने checkpoints हर रविवार UTC को cron में हटते हैं। एक घंटे से पुराने expired locks भी, और conversation delete होने पर उसके checkpoints भी।', en: 'Cleanup: checkpoints older than a week are pruned each Sunday UTC by the cron; expired locks older than an hour too; and deleting a chat removes its checkpoints.' },
    { hi: 'और abortAware नाम का wrapper उन awaits को भी समय से बाँधता है जिन्हें abort नहीं किया जा सकता, ताकि कोई अटका हुआ call पूरे run को न रोक दे।', en: 'An abortAware wrapper bounds awaits that cannot be aborted, so no stuck call can hold the whole run hostage.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('r1', 90, 230, 420, 140, { color: 'blue', label: 'run A', icon: 'play', fs: 44, at: T(0, 0.06) });
    S.box('r2', 90, 490, 420, 140, { color: 'violet', label: 'run B (double click)', icon: 'play', fs: 36, at: T(0, 0.2) });
    S.box('ck', 760, 330, 420, 200, { shape: 'db', color: 'green', label: 'one checkpoint', fs: 42, at: T(0, 0.4) });
    S.arrow('w1', 'r1@r', 'ck@l', { at: T(0, 0.35), mode: 'elbow' }); S.arrow('w2', 'r2@r', 'ck@l', { at: T(0, 0.45), mode: 'elbow', color: 'red' });
    S.box('bm', 1340, 340, 480, 180, { color: 'red', label: 'corrupt history', icon: 'bug', fs: 42, at: T(0, 0.75) });
    S.hideAll(T(1, 0) - 0.1);
    S.table('tl', 90, 200, 740, 'thread_locks', ['thread_id|text', 'owner_token|text', { s: 'expires_at|timestamp', c: 'orange' }], { color: 'red', at: T(1, 0.05) });
    S.code('sq', 900, 200, 920, ['INSERT INTO thread_locks ...', 'ON CONFLICT (thread_id) DO UPDATE', { s: '  WHERE expires_at <= now()', hl: true, at: T(1, 0.5) }, '-- row returned = you own the lock'], { at: T(1, 0.3), fs: 28 });
    S.box('ttl', 90, 620, 560, 110, { shape: 'pill', color: 'orange', label: 'TTL 330 s', fs: 38, at: T(1, 0.7) }); S.box('own', 780, 620, 1000, 110, { shape: 'pill', color: 'violet', label: 'owner token: only the owner can release', fs: 34, at: T(1, 0.82) });
    S.hideAll(T(2, 0) - 0.1);
    S.box('ad', 90, 250, 700, 190, { color: 'red', label: 'pg_advisory_lock', sub: 'session-level: unsafe here', fs: 46, at: T(2, 0.06), dashed: true }); S.glyph('adx', 'cross', 380, 470, 70, T(2, 0.25));
    S.box('pb', 90, 600, 700, 140, { color: 'gray', label: 'Neon PgBouncer: transaction mode', fs: 34, at: T(2, 0.2) });
    S.box('rl', 1000, 250, 780, 190, { color: 'green', label: 'row lease', sub: 'works on any pooled connection', fs: 50, at: T(2, 0.5) });
    S.box('wt', 1000, 520, 780, 120, { shape: 'pill', color: 'blue', label: 'wait up to 270 s, poll every 250 ms', fs: 32, at: T(2, 0.75) });
    S.hideAll(T(3, 0) - 0.1);
    S.bar('dl', 130, 330, 1660, 110, [{ v: 195, c: 'blue', l: 'time we may spend waiting' }, { v: 15, c: 'yellow', l: '15 s' }, { v: 45, c: 'red', l: '45 s reserve' }, { v: 30, c: 'gray', l: '' }], { at: T(3, 0.08), fs: 26 });
    S.txt('dl1', 130, 540, 'deadline 285 s  =  waiting + 15 s minimum work + 45 s reserve + slack', { size: 34, at: T(3, 0.5) });
    S.hideAll(T(4, 0) - 0.1);
    window.LIB.pipe(S, 'ap', 130, 180, 700, 96, 34, [{ t: 'take the same thread lock', s: 'wait 60 s, else 409', color: 'red' }, { t: 'pending interrupt exists?', color: 'orange' }, { t: 'thread belongs to this chat?', color: 'violet' }, { t: 'use saved model + effort', color: 'teal' }], T(4, 0.06), du[4] * 0.14);
    S.box('rs', 1100, 330, 640, 200, { color: 'green', label: 'Command({ resume })', sub: '"approved", "denied", or an answer', fs: 44, at: T(4, 0.75) });
    S.hideAll(T(5, 0) - 0.1);
    S.box('st', 90, 250, 400, 150, { color: 'red', label: 'Stop', icon: 'square', fs: 44, at: T(5, 0.06) });
    S.box('mk', 640, 230, 620, 190, { color: 'yellow', label: 'marker message', sub: 'stopmsg-<conv>-<userMsg>', fs: 44, at: T(5, 0.25) }); S.arrow('s1', 'st@r', 'mk@l', { at: T(5, 0.2) });
    ['first writer wins', 'UI hides it', 'auto-continue obeys it'].forEach((t, i) => S.box('so' + i, 1380 + 0, 190 + i * 120, 440, 90, { shape: 'pill', color: 'green', label: t, fs: 30, at: T(5, 0.5 + i * 0.12), dur: 0.45 }));
    S.note('nl', 90, 560, 900, 'No lock here on purpose: Stop must work even when a run is stuck.', { at: T(5, 0.8), color: 'yellow' });
    S.hideAll(T(6, 0) - 0.1);
    [['checkpoints older than 7 days', 'every Sunday, UTC'], ['expired locks older than 1 hour', 'cleanup'], ['conversation deleted', 'its checkpoints go too']].forEach((r, i) => S.box('cl' + i, 100 + i * 600, 300, 560, 220, { color: ['blue', 'red', 'violet'][i], label: r[0], sub: r[1], fs: 38, at: T(6, 0.1 + i * 0.25) }));
    S.hideAll(T(7, 0) - 0.1);
    S.box('un', 90, 330, 480, 170, { color: 'gray', label: 'call that cannot be aborted', fs: 36, at: T(7, 0.06) });
    S.box('aw', 730, 310, 480, 210, { color: 'orange', label: 'abortAware', sub: 'bounds the wait', fs: 50, at: T(7, 0.3) });
    S.box('ok', 1370, 330, 440, 170, { color: 'green', label: 'run keeps moving', fs: 42, at: T(7, 0.6) });
    S.arrow('u1', 'un@r', 'aw@l', { at: T(7, 0.25) }); S.arrow('u2', 'aw@r', 'ok@l', { at: T(7, 0.55) });
  }
});

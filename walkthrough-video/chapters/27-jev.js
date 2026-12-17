CH({
  id: 'jev', title: 'Jev decision layer',
  segs: [
    { hi: 'Jev एक optional decision layer है। यह हमारे code के बीच-बीच के कुछ फैसले एक बाहरी, typed decision service से जँचवाने देता है, TypeSafe API के ज़रिए। यह जरूरी नहीं है। इसके बिना भी सब चलता है।', en: 'Jev is an optional decision layer. It lets some in-code decisions be checked by an external typed decision service via the TypeSafe API. Everything works without it.' },
    { hi: 'हर checkpoint के चार modes हैं: off, shadow, ab और active। Default off है। Shadow में Jev सिर्फ अपना सुझाव दर्ज करता है, कोई असर नहीं डालता। इसलिए नया फैसला पहले चुपचाप परखा जा सकता है।', en: 'Each checkpoint has four modes: off, shadow, ab, active. Default is off. In shadow, Jev only records its suggestion, so new decisions can be tested silently.' },
    { hi: 'Checkpoints ये हैं: planner, tool router, rerank, passage gate, cache gate, HITL escalation, और memory के तीन: gate, evidence और storage।', en: 'Checkpoints: planner, tool router, rerank, passage gate, cache gate, HITL escalation, and memory gate, evidence, and storage.' },
    { hi: 'Rerank में ab मोड खास है। sha256 से हर user को हमेशा के लिए पचास-पचास में बाँटा जाता है, ताकि तुलना निष्पक्ष रहे। और Jev काम न करे, तो Cohere पर वापसी।', en: 'Rerank in ab mode splits users 50-50 deterministically by sha256 for a fair comparison, and falls back to Cohere if Jev fails.' },
    { hi: 'सुरक्षा के लिए हर call पर दो second का timeout है, और "jev-decision-client" नाम का circuit breaker। हर gate की अपनी fail policy है। Cache gate और memory evidence fail closed हैं: शक हो तो मना। Passage gate और memory gate fail open: शक हो तो आगे बढ़ो।', en: 'Every call has a 2 s timeout and a circuit breaker. Cache gate and memory evidence fail closed; passage gate and memory gate fail open.' },
    { hi: 'हर फैसला jev_decisions table में, redacted रूप में, दर्ज होता है। और सिर्फ मालिक के लिए GET /api/jev/stats है, जिसमें days और checkpoint के filters हैं, और एक तय email की अनुमति चाहिए।', en: 'Every decision is stored redacted in jev_decisions. An owner-only GET /api/jev/stats offers days and checkpoint filters and requires an allowed email.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('cd', 90, 330, 420, 190, { color: 'orange', label: 'our code', sub: 'makes decisions itself', fs: 44, at: T(0, 0.06) });
    S.box('jv', 760, 330, 420, 190, { color: 'violet', label: 'Jev', sub: 'optional second opinion', fs: 48, at: T(0, 0.35), dashed: true });
    S.box('ts', 1400, 330, 420, 190, { color: 'gray', label: 'TypeSafe API', sub: 'typed decisions', fs: 44, at: T(0, 0.6) });
    S.arrow('a1', 'cd@r', 'jv@l', { at: T(0, 0.3), dashed: true, both: true }); S.arrow('a2', 'jv@r', 'ts@l', { at: T(0, 0.55), both: true });
    S.hideAll(T(1, 0) - 0.1);
    [['off', 'does nothing (default)', 'gray'], ['shadow', 'records, no effect', 'blue'], ['ab', 'half of users get it', 'yellow'], ['active', 'decides for real', 'green']].forEach((r, i) => S.box('md' + i, 100 + (i % 2) * 880, 230 + Math.floor(i / 2) * 230, 800, 180, { color: r[2], label: r[0], sub: r[1], fs: 56, sfs: 28, at: T(1, 0.08 + i * 0.16) }));
    S.hideAll(T(2, 0) - 0.1);
    ['planner', 'tool router', 'rerank', 'passage gate', 'cache gate', 'HITL escalation', 'memory gate', 'memory evidence', 'memory storage'].forEach((t, i) => S.box('cp' + i, 100 + (i % 3) * 590, 200 + Math.floor(i / 3) * 190, 540, 140, { color: ['violet', 'violet', 'teal', 'green', 'blue', 'red', 'pink', 'pink', 'pink'][i], label: t, fs: 40, at: T(2, 0.04 + i * 0.09), dur: 0.5 }));
    S.hideAll(T(3, 0) - 0.1);
    S.box('us', 90, 330, 380, 170, { color: 'blue', label: 'user', sub: 'sha256(id)', fs: 44, at: T(3, 0.06) });
    S.box('ab', 660, 200, 460, 140, { color: 'violet', label: 'cohort A: Jev', fs: 40, at: T(3, 0.3) }); S.box('cb', 660, 500, 460, 140, { color: 'teal', label: 'cohort B: Cohere', fs: 40, at: T(3, 0.42) });
    S.arrow('u1', 'us@r', 'ab@l', { at: T(3, 0.28), mode: 'elbow', label: '50%', ly: -26 }); S.arrow('u2', 'us@r', 'cb@l', { at: T(3, 0.4), mode: 'elbow', label: '50%', ly: 36 });
    S.box('fbk', 1320, 200, 500, 140, { shape: 'pill', color: 'yellow', label: 'Jev fails: use Cohere', fs: 32, at: T(3, 0.7) }); S.arrow('u3', 'ab@r', 'fbk@l', { at: T(3, 0.68), dashed: true });
    S.hideAll(T(4, 0) - 0.1);
    S.box('to', 90, 230, 480, 130, { color: 'red', label: '2 s timeout', icon: 'timer', fs: 42, at: T(4, 0.06) }); S.box('cbk', 90, 440, 480, 130, { color: 'orange', label: 'circuit breaker', fs: 42, at: T(4, 0.16) });
    S.box('fc', 760, 230, 1060, 200, { color: 'red', label: 'fail closed: when unsure, say NO', sub: 'cache gate, memory evidence', fs: 44, sfs: 28, at: T(4, 0.4) });
    S.box('fo', 760, 520, 1060, 200, { color: 'green', label: 'fail open: when unsure, carry on', sub: 'passage gate, memory gate', fs: 44, sfs: 28, at: T(4, 0.65) });
    S.hideAll(T(5, 0) - 0.1);
    S.table('jd', 90, 220, 700, 'jev_decisions', ['checkpoint|text', 'mode|text', 'decision|redacted', 'latency|ms'], { color: 'violet', at: T(5, 0.06) });
    S.box('st', 960, 230, 860, 190, { color: 'blue', label: 'GET /api/jev/stats', sub: 'days, checkpoint filters', fs: 46, at: T(5, 0.4) });
    S.box('ow', 960, 500, 860, 150, { shape: 'pill', color: 'red', label: 'owner only: allowed email required', fs: 36, icon: 'lock', at: T(5, 0.65) });
  }
});

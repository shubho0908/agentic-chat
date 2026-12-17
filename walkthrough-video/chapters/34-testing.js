CH({
  id: 'testing', title: 'How we keep it correct',
  segs: [
    { hi: 'इतना बड़ा system बिना tests के नहीं चलता। लगभग अस्सी tests node:test से चलते हैं, जो पूरी तरह तेज़ और बिना किसी भारी framework के हैं।', en: 'A system this large needs tests. About eighty node:test tests run fast, with no heavy framework.' },
    { hi: 'सबसे खास: असली PostgresSaver के साथ integration tests। इसलिए checkpoints सच में database में लिखे और वापस पढ़े जाते हैं, mock से नहीं। और PDF के लिए एक invariant test है कि checkpoint root सही रहे।', en: 'Most important: integration tests on the real PostgresSaver, so checkpoints truly round-trip through the database. A PDF test guards the checkpoint-root invariant.' },
    { hi: 'Retrieval की गुणवत्ता के लिए eval:rag नाम का eval चलता है। इससे हम बदलाव के बाद देख सकते हैं कि search बेहतर हुआ या बिगड़ा, अंदाज़े से नहीं।', en: 'An eval:rag run measures retrieval quality, so after a change we can see whether search got better or worse, not guess.' },
    { hi: 'कोड जाने से पहले guard-rails हैं: husky git hooks, eslint, और react-doctor, जो React code की आम गलतियाँ पकड़ता है। गड़बड़ हो तो commit ही नहीं होता।', en: 'Before code lands there are guard-rails: husky git hooks, eslint, and react-doctor, which catches common React mistakes. If something is wrong, the commit stops.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('nt', 90, 300, 640, 220, { color: 'green', label: 'node:test', sub: '~80 tests', fs: 56, at: T(0, 0.08) });
    ['fast', 'no heavy framework', 'run on every change'].forEach((t, i) => S.box('nb' + i, 950, 230 + i * 170, 870, 120, { shape: 'pill', color: ['yellow', 'blue', 'violet'][i], label: t, fs: 38, at: T(0, 0.3 + i * 0.2) }));
    S.hideAll(T(1, 0) - 0.1);
    S.box('ts', 90, 330, 400, 170, { color: 'green', label: 'test', fs: 48, at: T(1, 0.06) }); S.box('ps', 700, 330, 460, 170, { color: 'violet', label: 'real PostgresSaver', fs: 38, at: T(1, 0.3) }); S.box('db', 1400, 300, 380, 230, { shape: 'db', color: 'green', label: 'Postgres', fs: 42, at: T(1, 0.55) });
    S.arrow('i1', 'ts@r', 'ps@l', { at: T(1, 0.28), both: true }); S.arrow('i2', 'ps@r', 'db@l', { at: T(1, 0.5), both: true }); S.box('iv', 450, 640, 1020, 110, { shape: 'pill', color: 'red', label: 'PDF checkpoint-root invariant', fs: 36, at: T(1, 0.8) });
    S.hideAll(T(2, 0) - 0.1);
    S.box('ch', 90, 330, 420, 170, { color: 'orange', label: 'a change', fs: 46, at: T(2, 0.06) }); S.box('ev', 740, 330, 440, 170, { color: 'violet', label: 'eval:rag', fs: 52, at: T(2, 0.3) }); S.box('sc', 1410, 330, 410, 170, { color: 'green', label: 'better or worse?', fs: 34, at: T(2, 0.6) });
    S.arrow('r1', 'ch@r', 'ev@l', { at: T(2, 0.26) }); S.arrow('r2', 'ev@r', 'sc@l', { at: T(2, 0.55) });
    S.hideAll(T(3, 0) - 0.1);
    window.LIB.row(S, 320, 90, 400, 180, 70, [{ id: 'cm', label: 'git commit', color: 'blue', fs: 42 }, { id: 'hk', label: 'husky', color: 'orange', fs: 44 }, { id: 'el', label: 'eslint', color: 'violet', fs: 44 }, { id: 'rd', label: 'react-doctor', color: 'pink', fs: 36 }], T(3, 0.08), du[3] * 0.17);
    S.box('st', 560, 640, 800, 100, { shape: 'pill', color: 'red', label: 'a problem stops the commit', fs: 36, at: T(3, 0.8) });
  }
});

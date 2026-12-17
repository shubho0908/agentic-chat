CH({
  id: 'retrieval', title: 'Hybrid retrieval (RAG)',
  segs: [
    { hi: 'अब retrieval। जब document बहुत बड़ा हो, तो हम सिर्फ सबसे काम के टुकड़े खोजते हैं। इसके लिए दो अलग तरीके साथ चलते हैं: मतलब वाली search, और keyword वाली search।', en: 'Now retrieval. For large documents we fetch only the most relevant pieces, using two searches together: meaning-based and keyword-based.' },
    { hi: 'पहला तरीका, vector search। सवाल का embedding बनता है, और pgvector cosine distance से मिलते-जुलते chunks लाता है। Candidates सीमा के छह गुना। Threshold adaptive है: शुरू में 0.7, फिर घटकर 0.45 तक, और rerank हो तो 0.3 तक।', en: 'Search one: vector. The question is embedded and pgvector fetches similar chunks, 6x the limit, with an adaptive threshold from 0.7 down to 0.45 (0.3 with rerank).' },
    { hi: 'दूसरा तरीका, keyword search। Postgres की full-text search, websearch_to_tsquery और ts_rank_cd के साथ। अधिकतम आठ शब्द, तीस नतीजे। यह नाम, ID और exact शब्द पकड़ती है, जो vectors अक्सर चूक जाते हैं।', en: 'Search two: keywords, with Postgres full-text search. Up to 8 terms, 30 results. It catches names, IDs and exact words vectors often miss.' },
    { hi: 'दोनों सूचियाँ Reciprocal Rank Fusion से मिलती हैं, जिसमें k बराबर साठ है। जो chunk दोनों सूचियों में ऊपर हो, वह सबसे ऊपर पहुँचता है।', en: 'The two lists merge with Reciprocal Rank Fusion, k = 60. A chunk ranked high in both rises to the top.' },
    { hi: 'फिर diversify: एक file से अधिकतम तीन chunks, ताकि एक ही document सब पर न छा जाए। फिर Cohere rerank हर chunk को सवाल से दोबारा नापता है। Cohere न मिले, तो क्रम वैसा ही रहता है।', en: 'Diversify: at most 3 chunks per file. Then Cohere rerank re-scores each chunk against the question; if unavailable, order passes through.' },
    { hi: 'हर चुने chunk के आस-पास के दो chunks भी जुड़ते हैं, ताकि बात संदर्भ के साथ पूरी हो, कुल अठारह तक। फिर citations बनते हैं, ईमानदार score के साथ: सिर्फ keyword से मिला chunk हो, तो कोई percentage नहीं दिखता।', en: 'Two neighbour chunks are added around each hit, up to 18 total. Citations carry honest scores: keyword-only hits show no percentage.' },
    { hi: 'Jev का passage gate हर passage को prompt-injection, गैर-जरूरी या विरोधी होने के लिए जाँचता है। और चौड़े सवालों पर coverage sampling होती है, ताकि पूरे document का नमूना मिले।', en: 'Jev\'s passage gate screens passages for prompt injection, irrelevance and contradiction; broad questions use coverage sampling.' },
    { hi: 'Quality नापने के लिए pnpm eval:rag चलता है। वह Recall at K, MRR और nDCG at 10 निकालता है। Trade-off: hybrid ज्यादा सटीक है, पर ज्यादा हिस्से चलते हैं और थोड़ी ज्यादा देर लगती है।', en: 'pnpm eval:rag measures Recall@K, MRR and nDCG@10. Trade-off: hybrid is more accurate but has more moving parts and latency.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f; const L = window.LIB;
    S.box('q', 90, 380, 320, 130, { color: 'blue', label: 'question', fs: 40, at: T(0, 0.06) });
    S.box('vs', 700, 220, 480, 170, { color: 'violet', label: 'meaning search', sub: 'vectors (pgvector)', icon: 'sparkles', fs: 40, at: T(0, 0.3) });
    S.box('ks', 700, 500, 480, 170, { color: 'green', label: 'keyword search', sub: 'Postgres full text', icon: 'text-search', fs: 40, at: T(0, 0.55) });
    S.arrow('q1', 'q@r', 'vs@l', { at: T(0, 0.25), mode: 'elbow' }); S.arrow('q2', 'q@r', 'ks@l', { at: T(0, 0.5), mode: 'elbow' });
    S.box('mg', 1400, 360, 400, 170, { color: 'orange', label: 'merge', fs: 46, at: T(0, 0.8) }); S.arrow('q3', 'vs@r', 'mg@l', { at: T(0, 0.78), mode: 'elbow' }); S.arrow('q4', 'ks@r', 'mg@l', { at: T(0, 0.85), mode: 'elbow' });
    S.hideAll(T(1, 0) - 0.1);
    S.box('e1', 90, 330, 360, 150, { color: 'blue', label: 'question', sub: 'embedded', fs: 38, icon: 'binary', at: T(1, 0.05) });
    S.box('db', 640, 290, 400, 230, { shape: 'db', color: 'green', label: 'DocumentChunk', sub: 'cosine similarity', fs: 36, at: T(1, 0.25) });
    S.arrow('e2', 'e1@r', 'db@l', { at: T(1, 0.2), flow: true });
    S.box('lm', 1220, 250, 560, 110, { shape: 'pill', color: 'violet', label: 'fetch 6x the limit', fs: 32, at: T(1, 0.5) });
    S.bar('th', 1220, 460, 560, 70, [{ v: 7, c: 'red', l: '0.7' }, { v: 2.5, c: 'yellow', l: '0.45' }, { v: 1.5, c: 'green', l: '0.3' }], { at: T(1, 0.65), fs: 26 }); S.txt('thl', 1500, 592, 'threshold relaxes if too few hits', { size: 26, align: 'c', at: T(1, 0.8) });
    S.hideAll(T(2, 0) - 0.1);
    S.code('ts', 260, 230, 1400, [{ s: "websearch_to_tsquery(lang, 'refund policy')", hl: true, at: T(2, 0.3) }, 'ts_rank_cd(document, query)', 'LIMIT 30   -- at most 8 query terms'], { title: 'lexical search (simplified)', at: T(2, 0.05), fs: 32 });
    ['names', 'IDs', 'exact words'].forEach((t, i) => S.box('lx' + i, 340 + i * 440, 600, 380, 100, { shape: 'pill', color: 'green', label: t, fs: 34, at: T(2, 0.6 + i * 0.1), dur: 0.5 }));
    S.hideAll(T(3, 0) - 0.1);
    S.box('l1', 130, 230, 520, 390, { color: 'violet', dashed: true, nofill: true, at: T(3, 0.05) }); S.txt('l1t', 160, 280, 'meaning list', { size: 34, color: 'violet', at: T(3, 0.1) });
    ['chunk B', 'chunk A', 'chunk D'].forEach((t, i) => S.box('a' + i, 170, 330 + i * 90, 440, 70, { color: 'violet', label: '#' + (i + 1) + ' ' + t, fs: 28, at: T(3, 0.15 + i * 0.08), dur: 0.4 }));
    S.box('l2', 1270, 230, 520, 390, { color: 'green', dashed: true, nofill: true, at: T(3, 0.2) }); S.txt('l2t', 1300, 280, 'keyword list', { size: 34, color: 'green', at: T(3, 0.25) });
    ['chunk C', 'chunk A', 'chunk B'].forEach((t, i) => S.box('b' + i, 1310, 330 + i * 90, 440, 70, { color: 'green', label: '#' + (i + 1) + ' ' + t, fs: 28, at: T(3, 0.3 + i * 0.08), dur: 0.4 }));
    S.box('rr', 800, 350, 320, 170, { color: 'orange', label: 'RRF', sub: 'score = sum 1/(60+rank)', fs: 48, sfs: 20, at: T(3, 0.55) });
    S.box('wn', 800, 640, 320, 100, { shape: 'pill', color: 'green', label: 'A wins', fs: 40, at: T(3, 0.8) });
    S.hideAll(T(4, 0) - 0.1);
    L.row(S, 300, 90, 400, 160, 70, [{ id: 'dv', label: 'diversify', sub: 'max 3 chunks per file', color: 'blue', fs: 40 }, { id: 'rk', label: 'Cohere rerank', sub: 'rerank-v3.5', color: 'teal', fs: 40 }, { id: 'tp', label: 'best pieces', color: 'green', fs: 40 }], T(4, 0.06), du[4] * 0.15);
    S.box('fb', 600, 600, 720, 100, { shape: 'pill', color: 'yellow', label: 'no Cohere? order passes through', fs: 30, at: T(4, 0.75) });
    S.hideAll(T(5, 0) - 0.1);
    S.box('hit', 700, 290, 320, 130, { color: 'green', label: 'hit', fs: 46, at: T(5, 0.06) });
    S.box('n1', 240, 290, 320, 130, { color: 'gray', label: 'neighbour', sub: 'before', fs: 36, at: T(5, 0.2) }); S.box('n2', 1160, 290, 320, 130, { color: 'gray', label: 'neighbour', sub: 'after', fs: 36, at: T(5, 0.3) });
    S.table('ci', 460, 560, 1000, 'Citation', ['source|report.pdf, page 4', { s: 'score|semantic 0.82', c: 'green' }, { s: 'score|keyword only: no percentage', c: 'red' }], { color: 'blue', at: T(5, 0.55), fs: 26 });
    S.hideAll(T(6, 0) - 0.1);
    ['prompt injection', 'not relevant', 'contradicts others'].forEach((t, i) => S.box('pg' + i, 120, 240 + i * 150, 560, 110, { shape: 'pill', color: 'red', label: 'block: ' + t, fs: 32, at: T(6, 0.12 + i * 0.15), dur: 0.5 }));
    S.box('gt', 820, 300, 420, 230, { color: 'violet', label: 'Jev passage gate', sub: 'fails open by default', fs: 40, at: T(6, 0.1) });
    S.box('cv', 1380, 300, 420, 230, { color: 'blue', label: 'coverage sampling', sub: 'for broad questions', fs: 40, at: T(6, 0.6) });
    S.hideAll(T(7, 0) - 0.1);
    S.code('ev', 300, 200, 1300, ['$ pnpm eval:rag', { s: 'Recall@K : was the right chunk found?', c: 'green' }, { s: 'MRR      : how high did it rank?', c: 'blue' }, { s: 'nDCG@10  : is the top 10 well ordered?', c: 'violet' }, '# fixtures: eval/rag-fixtures.json'], { title: 'retrieval evaluation', at: T(7, 0.05), fs: 32 });
    S.trade('t6', 260, 590, 1400, { title: 'hybrid search', win: 'Finds meaning AND exact words. Reranker polishes.', cost: 'More moving parts, a bit more latency.' }, { at: T(7, 0.4), winAt: T(7, 0.55), costAt: T(7, 0.75), fs: 28 });
  }
});

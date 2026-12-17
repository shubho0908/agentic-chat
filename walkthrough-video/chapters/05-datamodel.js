CH({
  id: 'data', title: 'The data model',
  segs: [
    { hi: 'अब database देखते हैं। सब कुछ एक ही Postgres में है, और Prisma उसे संभालता है। सबसे पहले user और login के tables: User, Account, Session और Verification।', en: 'Now the database. Everything is in one Postgres, managed with Prisma. First the user and login tables.' },
    { hi: 'हर chat एक Conversation है। उसमें isPublic flag है जो sharing के लिए है, और activeBranchId है जो बताता है कि अभी कौन सा branch दिख रहा है।', en: 'Each chat is a Conversation, with an isPublic flag for sharing and an activeBranchId for the visible branch.' },
    { hi: 'Message एक tree बनाते हैं। हर message में parentMessageId और siblingIndex होता है। इसी से edit और regenerate के versions बनते हैं। Delete soft होता है, यानी असल में मिटता नहीं।', en: 'Messages form a tree through parentMessageId and siblingIndex. That powers edit and regenerate versions. Deletes are soft.' },
    { hi: 'Files के लिए Attachment table है। उसकी status चलती है: PENDING, PROCESSING, COMPLETED या FAILED। उसके टुकड़े DocumentChunk में जाते हैं, embedding vector के साथ।', en: 'Files go in Attachment with a status: pending, processing, completed, failed. Their pieces live in DocumentChunk with vectors.' },
    { hi: 'कुछ और tables: SemanticCache पुराने जवाब रखता है। OrchestrationJob background jobs की कतार है। ThreadLock एक conversation पर एक बार में एक ही काम चलने देता है। JevDecision फैसलों का record रखता है।', en: 'More tables: SemanticCache for old answers, OrchestrationJob as the job queue, ThreadLock for mutual exclusion, JevDecision for decision logs.' },
    { hi: 'LangGraph के checkpoints एक अलग schema, यानी langgraph, में रहते हैं। यह agent की याददाश्त है, ताकि वह रुक कर वापस चल सके।', en: 'LangGraph checkpoints live in a separate schema called langgraph. That is the agent\'s saved state for pause and resume.' },
    { hi: 'Trade-off: एक ही Postgres। फायदा: एक backup, एक bill, और chat व vectors के बीच सीधे joins। नुकसान: search अकेला scale नहीं हो सकता, और embedding का size हमेशा के लिए बँध जाता है।', en: 'Trade-off: one Postgres. One backup, one bill, easy joins; but search cannot scale alone and embedding size gets locked in.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.table('tu', 100, 220, 560, 'User', ['id|uuid', 'email|text', { s: 'encryptedApiKey|text', c: 'red' }, 'apiKeyUpdatedAt|date'], { color: 'blue', at: T(0, 0.1) });
    S.table('ta', 800, 220, 800, 'Account / Session', ['Account: Google link', 'Session: login token', 'Verification: one-time codes'], { color: 'violet', at: T(0, 0.4) });
    S.arrow('r1', 'tu@r', 'ta@l', { at: T(0, 0.5), both: true });
    S.hideAll(T(1, 0) - 0.1);
    S.table('tc', 120, 220, 620, 'Conversation', ['id|uuid', 'userId|uuid', { s: 'isPublic|bool', c: 'blue' }, { s: 'activeBranchId|text?', c: 'orange' }], { color: 'orange', at: T(1, 0.1) });
    S.note('c1', 1000, 260, 700, 'isPublic: anyone with the link can view a read-only copy.', { at: T(1, 0.4), color: 'blue' });
    S.note('c2', 1000, 460, 700, 'activeBranchId: which edited version of the chat is on screen.', { at: T(1, 0.7), color: 'yellow' });
    S.hideAll(T(2, 0) - 0.1);
    S.table('tm', 80, 170, 800, 'Message', ['id|uuid', 'role|USER, ASSISTANT, SYSTEM', 'content|text', 'metadata|json', { s: 'parentMessageId|uuid?', c: 'orange' }, { s: 'siblingIndex|int', c: 'orange' }, { s: 'isDeleted|bool', c: 'red' }], { color: 'green', at: T(2, 0.05) });
    S.box('m0', 960, 300, 200, 70, { shape: 'pill', color: 'blue', label: 'Q1', at: T(2, 0.3), fs: 28 });
    S.box('m1', 1200, 240, 200, 70, { shape: 'pill', color: 'green', label: 'A1 v1', at: T(2, 0.45), fs: 28 }); S.box('m2', 1200, 380, 200, 70, { shape: 'pill', color: 'green', label: 'A1 v2', at: T(2, 0.55), fs: 28 });
    S.arrow('mt1', 'm0@r', 'm1@l', { at: T(2, 0.4), mode: 'elbow' }); S.arrow('mt2', 'm0@r', 'm2@l', { at: T(2, 0.5), mode: 'elbow' });
    S.box('m3', 1460, 240, 200, 70, { shape: 'pill', color: 'blue', label: 'Q2', at: T(2, 0.65), fs: 28 }); S.arrow('mt3', 'm1@r', 'm3@l', { at: T(2, 0.62) });
    S.txt('mtt', 960, 540, 'siblingIndex 0, 1, 2 ... = versions', { size: 30, color: 'orange', at: T(2, 0.78) });
    S.hideAll(T(3, 0) - 0.1);
    S.table('tat', 80, 190, 780, 'Attachment', ['kind|document, image, snippet', { s: 'processingStatus|enum', c: 'orange' }, 'chunkCount|int', 'totalTokens|int'], { color: 'blue', at: T(3, 0.1) });
    ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'].forEach((s, i) => S.box('st' + i, 80 + i * 285, 620, 225, 80, { shape: 'pill', color: ['gray', 'yellow', 'green', 'red'][i], label: s, fs: 26, at: T(3, 0.35 + i * 0.1), dur: 0.4 }));
    S.table('tdc', 960, 190, 880, 'DocumentChunk', ['content|text', { s: 'embedding|vector(1536)', c: 'green' }, 'metadata|jsonb', 'chunkId|attachmentId:index'], { color: 'green', at: T(3, 0.55) });
    S.arrow('ad', 'tat@r', 'tdc@l', { at: T(3, 0.6) });
    S.hideAll(T(4, 0) - 0.1);
    [['SemanticCache', 'question, answer, embedding, model', 'green'], ['OrchestrationJob', 'status, attempts, lease, nextAttemptAt', 'orange'], ['ThreadLock', 'one active turn per thread', 'red'], ['JevDecision', 'redacted decision records', 'violet']].forEach((t, i) => S.box('x' + i, 130 + (i % 2) * 830, 240 + Math.floor(i / 2) * 270, 760, 200, { color: t[2], label: t[0], sub: t[1], fs: 42, sfs: 26, at: T(4, 0.08 + i * 0.2) }));
    S.hideAll(T(5, 0) - 0.1);
    S.panel = window.LIB.panel; window.LIB.panel(S, 'pp', 160, 190, 700, 400, 'schema: public', 'green', T(5, 0.05)); S.txt('ppx', 200, 320, 'User, Conversation, Message,\nAttachment, DocumentChunk,\nSemanticCache, jobs, locks ...', { size: 32, at: T(5, 0.15) });
    window.LIB.panel(S, 'pl', 1000, 190, 700, 400, 'schema: langgraph', 'orange', T(5, 0.3)); S.txt('plx', 1040, 320, 'checkpoints\ncheckpoint_writes\n(the agent\'s saved state)', { size: 32, at: T(5, 0.4) });
    S.hideAll(T(6, 0) - 0.1);
    S.trade('tb', 260, 250, 1400, { title: 'one Postgres for everything', win: 'One backup, one bill. Easy joins between chat data and vectors.', cost: 'Search cannot scale on its own. Embedding size is locked in.' }, { at: T(6, 0.04), winAt: T(6, 0.25), costAt: T(6, 0.6), fs: 32 });
  }
});

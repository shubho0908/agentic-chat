CH({
  id: 'stack', title: 'Tech stack & deployment',
  segs: [
    { hi: 'सबसे पहले stack देखते हैं। Front end में Next.js 16, React 19, Tailwind और shadcn का UI है। Server से आने वाला data React Query संभालता है।', en: 'First, the stack. Front end: Next.js 16, React 19, Tailwind, shadcn UI, and React Query for server data.' },
    { hi: 'Back end भी उसी Next.js project में है। API routes Vercel पर serverless functions बनकर चलते हैं। अलग से कोई server हमें संभालना नहीं पड़ता।', en: 'The back end lives in the same Next.js project. API routes run as serverless functions on Vercel. No server to babysit.' },
    { hi: 'Data के लिए एक ही Postgres है, Neon पर। उसी में pgvector से vector search होता है, और LangGraph के checkpoints भी वहीं रहते हैं।', en: 'One Postgres on Neon holds the app data, the pgvector search index, and the LangGraph checkpoints.' },
    { hi: 'बाहर की सेवाएँ भी हैं। OpenAI model के लिए। Exa और Serper search के लिए। Firecrawl और Jina web पढ़ने के लिए। Cohere rerank के लिए। mem0 memory के लिए। UploadThing files के लिए। Composio बाहरी apps के लिए।', en: 'External services: OpenAI for models, Exa and Serper for search, Firecrawl and Jina for reading pages, Cohere, mem0, UploadThing, Composio.' },
    { hi: 'Login Better-Auth से होता है, Google OAuth के साथ। Tracing के लिए LangSmith है। और एक optional decision layer भी है, जिसका नाम Jev है।', en: 'Login is Better-Auth with Google OAuth. LangSmith traces runs. Jev is an optional decision layer.' },
    { hi: 'अब deployment की settings देखिए। Chat और document processing routes को तीन सौ second, यानी पाँच मिनट मिलते हैं। Scrape और export को दो मिनट। और सब कुछ एक ही region, iad1, में चलता है।', en: 'Deployment: chat and document routes get 300 seconds, scrape and export 120. Everything runs in one region, iad1.' },
    { hi: 'एक cron job रोज़ आधी रात चलता है। वह पीछे के काम, यानी background jobs, निपटाता है। इस की कीमत हम आगे देखेंगे।', en: 'One cron job runs daily at midnight to drain background jobs. We will see the cost of that later.' },
    { hi: 'पहला trade-off: पूरा backend Vercel पर। फायदा: एक repo, एक deploy, कोई server नहीं। नुकसान: पाँच मिनट की सीमा, upload की limits, और database connections की भीड़।', en: 'Trade-off: the whole back end on Vercel. One repo, one deploy, no servers; but a 5-minute cap, upload limits, connection spikes.' },
    { hi: 'दूसरा trade-off: सिर्फ एक region। यह सरल है और database के पास है। पर दूर के users को थोड़ी ज्यादा देर लगेगी।', en: 'Trade-off: a single region. Simple and close to the database, but far-away users wait a little longer.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f; const L = window.LIB;
    L.panel(S, 'pb', 70, 140, 520, 700, 'Browser', 'blue', T(0, 0.02));
    ['Next.js 16 + React 19', 'Tailwind 4 + shadcn/ui', 'React Query', 'framer-motion'].forEach((t, i) => L.tile(S, 'b' + i, 110, 250 + i * 145, 440, 100, t, 'blue', T(0, 0.15 + i * 0.2), { icon: ['layout', 'palette', 'database', 'sparkles'][i], fs: 30 }));
    L.panel(S, 'pv', 700, 140, 520, 700, 'Vercel (serverless)', 'violet', T(1, 0.02));
    ['API routes', 'LangGraph orchestrator', 'Daily cron'].forEach((t, i) => L.tile(S, 'v' + i, 740, 240 + i * 180, 440, 110, t, ['violet', 'orange', 'gray'][i], T(1, 0.2 + i * 0.2), { icon: ['server', 'workflow', 'clock'][i], fs: 32 }));
    S.arrow('bv', 'pb@r', 'pv@l', { at: T(1, 0.5), both: true, color: 'gray', gap: 4 });
    S.box('pg', 1330, 330, 520, 260, { shape: 'db', color: 'green', label: 'Postgres (Neon)', sub: 'app data, pgvector, checkpoints', fs: 38, sfs: 24, at: T(2, 0.2) });
    S.arrow('vs', 'pv@r', 'pg@l', { at: T(2, 0.4), both: true, color: 'gray', gap: 4 });
    S.hideAll(T(3, 0) - 0.1);
    S.box('srv', 70, 330, 400, 240, { color: 'violet', label: 'Our server', sub: 'Vercel functions', icon: 'server', fs: 42, at: T(3, 0.04) });
    S.box('ext', 620, 160, 1230, 700, { color: 'gray', dashed: true, nofill: true, at: T(3, 0.1), rx: 22 }); S.txt('extt', 650, 210, 'External services it calls', { size: 36, color: 'gray', at: T(3, 0.15) });
    S.arrow('se', 'srv@r', 'ext@l', { at: T(3, 0.12), both: true, color: 'gray', gap: 4 });
    const ext = [['OpenAI', 'models', 'teal', 3, 0.1], ['Exa + Serper', 'web search', 'teal', 3, 0.22], ['Firecrawl + Jina', 'read web pages', 'teal', 3, 0.34], ['Cohere', 'rerank', 'blue', 3, 0.46], ['mem0', 'memory', 'pink', 3, 0.58], ['UploadThing', 'files', 'orange', 3, 0.7], ['Composio', 'Gmail, Slack ...', 'violet', 3, 0.82]];
    ext.forEach((e, i) => L.tile(S, 'e' + i, 660 + (i % 3) * 395, 270 + Math.floor(i / 3) * 150, 360, 110, e[0], e[2], T(e[3], e[4] - 0.05), { fs: 32, sub: e[1] }));
    L.tile(S, 'au', 660 + 1 * 395, 270 + 2 * 150, 360, 110, 'Better-Auth', 'red', T(4, 0.1), { fs: 32, sub: 'Google login' });
    L.tile(S, 'ls', 660 + 2 * 395, 270 + 2 * 150, 360, 110, 'LangSmith', 'yellow', T(4, 0.35), { fs: 32, sub: 'tracing' });
    S.box('jev', 660 + 0 * 395, 270 + 3 * 150, 360, 110, { color: 'ink', label: 'Jev', sub: 'optional decisions', fs: 32, at: T(4, 0.6), dashed: true, dur: 0.5 });
    // deployment
    S.hideAll(T(5, 0) - 0.1);
    S.txt('dt', 960, 190, 'maxDuration per route (vercel.json)', { size: 40, align: 'c', at: T(5, 0.02) });
    [['chat / completions', 300], ['documents / process', 300], ['orchestration / drain', 300], ['scrape-url', 120], ['export', 120]].forEach((r, i) => {
      S.txt('dl' + i, 560, 300 + i * 95, r[0], { size: 30, align: 'r', at: T(5, 0.12 + i * 0.1) });
      S.bar('dbar' + i, 600, 262 + i * 95, 900 * r[1] / 300, 56, [{ v: 1, c: r[1] === 300 ? 'orange' : 'blue', l: r[1] + ' s' }], { at: T(5, 0.14 + i * 0.1), fs: 28 });
    });
    S.box('reg', 760, 790, 400, 80, { shape: 'pill', color: 'violet', label: 'one region: iad1', fs: 32, at: T(5, 0.75) });
    S.hideAll(T(6, 0) - 0.1);
    S.box('cl', 150, 340, 330, 170, { color: 'gray', label: 'Cron', sub: 'every day, 00:00 UTC', icon: 'clock', fs: 40, at: T(6, 0.1) });
    S.box('dr', 640, 340, 380, 170, { color: 'violet', label: 'drain route', sub: '/api/internal/orchestration/drain', sfs: 18, fs: 36, at: T(6, 0.3) });
    S.box('jq', 1180, 330, 280, 190, { shape: 'db', color: 'green', label: 'job queue', sub: 'in Postgres', fs: 34, at: T(6, 0.5) });
    S.arrow('c1', 'cl@r', 'dr@l', { at: T(6, 0.22), flow: true }); S.arrow('c2', 'dr@r', 'jq@l', { at: T(6, 0.42), flow: true });
    S.note('cn', 1520, 360, 330, 'slow: jobs may wait up to a day. We will revisit.', { at: T(6, 0.7), color: 'yellow', fs: 26 });
    S.hideAll(T(7, 0) - 0.1);
    S.trade('t0', 260, 260, 1400, { title: 'whole back end on Vercel', win: 'One repo, one deploy. No servers to run or patch.', cost: '5-minute cap per request. Upload size limits. Database connection spikes.' }, { at: T(7, 0.04), winAt: T(7, 0.25), costAt: T(7, 0.6), fs: 34 });
    S.hideAll(T(8, 0) - 0.1);
    S.trade('t15', 260, 260, 1400, { title: 'a single region (iad1)', win: 'Simple. Functions sit close to the database.', cost: 'Users far from the region see more latency.' }, { at: T(8, 0.04), winAt: T(8, 0.3), costAt: T(8, 0.6), fs: 34 });
  }
});

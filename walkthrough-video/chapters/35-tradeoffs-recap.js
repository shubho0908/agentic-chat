CH({
  id: 'recap', title: 'All 17 trade-offs',
  segs: [
    { hi: 'अब सारे सत्रह फैसले एक जगह। पहले छह, बुनियाद के। हर एक में एक फ़ायदा है और एक कीमत। Vercel पर सब कुछ: एक deploy, पर पाँच मिनट की सीमा। Jobs database में और रोज़ का cron: सरल, पर retry queue नहीं।', en: 'All seventeen decisions, each with a win and a cost. First the foundations. All on Vercel: one deploy, five-minute cap. Jobs in the DB plus cron: simple, no retry queue.' },
    { hi: 'In-memory rate limit सस्ता है, पर हर instance का अपना। एक ही Postgres: सरल, पर search अकेले scale नहीं होगा। LangGraph: भारी, पर pause और resume मिलता है। और अपना SSE: पूरा नियंत्रण, पर ज़्यादा code।', en: 'In-memory rate limits: cheap, per instance. One Postgres: simple, search cannot scale alone. LangGraph: heavier, but pause and resume. Custom SSE: full control, more code.' },
    { hi: 'अगले छह, retrieval और data के। Hybrid search ज़्यादा सटीक, पर कई हिस्से। mem0 स्मृति देता है, पर बाहरी है और timeout के साथ। UploadThing से upload आसान, पर vendor lock-in। Google login मुफ़्त है, पर MFA नहीं।', en: 'Retrieval and data. Hybrid search: more accurate, more parts. mem0: memory, but external with a timeout. UploadThing: easy, vendor lock-in. Google login: free, no MFA.' },
    { hi: 'BYOK में user अपनी key लाता है, इसलिए हमारी लागत नहीं, पर key सँभालनी पड़ती है। API routes साफ़ हैं, Server Actions नहीं। Client state सादा है, global store नहीं। और PDFs server पर, एक बार में दो।', en: 'BYOK: users pay, but we must guard keys. API routes are explicit, not Server Actions. Client state is simple, no global store. PDFs render on the server, two at a time.' },
    { hi: 'आखिरी तीन। Optional services fail open: chat चलता है, जवाब कमज़ोर हो सकता है। एक region: सरल, पर दूर के users को देर। और पूरे document का context चालीस chunks तक: सीमा के बाद साफ़ मना।', en: 'Last ones. Optional services fail open: chat survives, answers may weaken. One region: simple, far users wait. Full-document context stops at 40 chunks, then refuses.' },
    { hi: 'और भार पड़ने पर सबसे पहले क्या बदलेंगे? एक असली job worker, एक साझा rate limiter, और embedding size का lock-in। यही अगले कदम हैं।', en: 'And what would we change first under load? A real job worker, a shared rate limiter, and the embedding-size lock-in. These are the next steps.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    const card = (id, x, y, label, sub, color, at) => S.box(id, x, y, 840, 150, { color, label, sub, fs: 38, sfs: 26, at, dur: 0.55 });
    const X0 = 100, X1 = 980;
    // seg0: items 0,1 ; seg1: 2,3,4,5  (group 1 : six cards across seg 0-1)
    S.txt('h1', 960, 160, 'Foundations', { size: 48, align: 'c', at: T(0, 0.02), color: 'blue' });
    card('k0', X0, 230, 'All on Vercel', 'one deploy  |  5-minute cap', 'orange', T(0, 0.2));
    card('k1', X1, 230, 'Jobs in DB + daily cron', 'simple  |  no retry queue', 'green', T(0, 0.6));
    card('k2', X0, 430, 'In-memory rate limits', 'cheap  |  per instance', 'red', T(1, 0.1));
    card('k3', X1, 430, 'One Postgres', 'simple  |  search cannot scale alone', 'green', T(1, 0.3));
    card('k4', X0, 630, 'LangGraph agent', 'pause & resume  |  heavier', 'violet', T(1, 0.5));
    card('k5', X1, 630, 'Custom SSE stream', 'full control  |  more code', 'teal', T(1, 0.75));
    S.hideAll(T(2, 0) - 0.1);
    S.txt('h2', 960, 160, 'Retrieval, data and access', { size: 48, align: 'c', at: T(2, 0.02), color: 'green' });
    card('k6', X0, 230, 'Hybrid search', 'accurate  |  more parts', 'green', T(2, 0.1));
    card('k7', X1, 230, 'mem0 memory', 'remembers  |  external, timeout', 'pink', T(2, 0.3));
    card('k8', X0, 430, 'UploadThing files', 'easy  |  vendor lock-in', 'blue', T(2, 0.5));
    card('k9', X1, 430, 'Google login', 'free  |  no MFA', 'red', T(2, 0.7));
    card('k10', X0, 630, 'BYOK keys', 'users pay  |  we guard keys', 'violet', T(3, 0.1));
    card('k11', X1, 630, 'API routes', 'explicit  |  no Server Actions', 'teal', T(3, 0.35));
    S.hideAll(T(3, 0.55));
    S.txt('h3', 960, 160, 'UI, resilience and limits', { size: 48, align: 'c', at: T(3, 0.57), color: 'orange' });
    card('k12', X0, 230, 'Simple client state', 'easy  |  no global store', 'blue', T(3, 0.6));
    card('k13', X1, 230, 'Server-side PDFs', 'consistent  |  two at a time', 'red', T(3, 0.8));
    card('k14', X0, 430, 'Fail-open services', 'chat survives  |  weaker answers', 'yellow', T(4, 0.1));
    card('k15', X1, 430, 'Single region', 'simple  |  far users slower', 'gray', T(4, 0.35));
    card('k16', 540, 630, 'Cap at 40 chunks', 'bounded  |  refuses beyond', 'orange', T(4, 0.6));
    S.hideAll(T(5, 0) - 0.1);
    S.txt('h4', 960, 160, 'Revisit first under load', { size: 52, align: 'c', at: T(5, 0.02), color: 'red' });
    ['A real job worker', 'A shared rate limiter', 'Embedding-size lock-in'].forEach((t, i) => S.box('rv' + i, 100 + i * 600, 340, 560, 260, { color: ['green', 'red', 'violet'][i], label: t, sub: ['replaces DB + cron', 'replaces in-memory', 'plan a migration'][i], fs: 44, sfs: 28, at: T(5, 0.15 + i * 0.22) }));
  }
});

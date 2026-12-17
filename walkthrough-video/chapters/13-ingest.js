CH({
  id: 'ingest', title: 'Document ingestion',
  segs: [
    { hi: 'अब documents। User file चुनता है, और वह सीधे UploadThing पर upload होती है, हमारे server से होकर नहीं। इसलिए बड़ी files server की limit में नहीं अटकतीं।', en: 'Now documents. The file uploads straight to UploadThing, bypassing our server, so big files never hit server limits.' },
    { hi: 'सीमाएँ ये हैं: एक message में पाँच files तक। Image दो MB तक, document चार MB तक। Images में jpg, png, gif, webp। Documents में pdf, txt, doc, docx, xls, xlsx और csv।', en: 'Limits: 5 files per message, images up to 2 MB, documents up to 4 MB. Images: jpg, png, gif, webp. Documents: pdf, txt, doc, docx, xls, xlsx, csv.' },
    { hi: 'Upload के बाद Attachment की एक row बनती है, status PENDING। और processing का एक job queue में लग जाता है। User को तुरंत जवाब मिलता है, इंतज़ार नहीं।', en: 'After upload an Attachment row is created as PENDING and a processing job is queued, so the user never waits.' },
    { hi: 'Job चलता है तो processDocument पहले file को सुरक्षित तरीके से लाता है: सोलह MB तक, पंद्रह second का timeout, और SSRF की जाँच के साथ। फिर loader उसे पढ़ता है: PDF पेज के हिसाब से, docx, doc, xlsx, csv और text।', en: 'processDocument fetches the file safely (16 MB, 15 s, SSRF-checked), then a loader reads it: PDF by page, docx, doc, xlsx, csv, text.' },
    { hi: 'फिर text को token गिनकर छोटे chunks में काटा जाता है। Default आठ सौ tokens और सौ का overlap। PDF के लिए हज़ार, Excel के लिए बारह सौ। बहुत बड़ी files पर chunk का size घटाया जाता है।', en: 'Text is split into token-sized chunks: 800 with 100 overlap by default, 1,000 for PDF, 1,200 for Excel; smaller for very large files.' },
    { hi: 'हर chunk का embedding बनता है। इन्हें पहले एक staging जगह में लिखा जाता है, और सब सही हो जाने पर एक साथ असली जगह बदला जाता है। इससे अधूरी indexing कभी दिखती नहीं। फिर पुराना semantic cache साफ़ होता है, और status COMPLETED।', en: 'Each chunk is embedded and written to staging, then swapped in at once, so half-indexed files never appear. The cache is cleared; status becomes COMPLETED.' },
    { hi: 'Queue के नियम: हर job पर पंद्रह मिनट की lease। फेल हो तो backoff: दो second से बढ़कर साठ तक, ज्यादा से ज्यादा तीन कोशिशें। बेकार file जैसी गलतियों पर retry ही नहीं होता।', en: 'Queue rules: a 15-minute lease per job; retries back off from 2 s to 60 s, at most 3 attempts; hopeless errors are not retried.' },
    { hi: 'Drain route एक secret header से सुरक्षित है, एक बार में पाँच jobs उठाता है, और दो सौ सत्तर second का budget रखता है। जो jobs अटक जाएँ, उन्हें daily cron उठा लेता है। साथ में पुराने checkpoints की सफाई भी होती है।', en: 'The drain route is secret-protected, takes 5 jobs per run with a 270 s budget; the daily cron picks up stuck jobs and prunes old checkpoints.' },
    { hi: 'Trade-off एक: UploadThing। फायदा: बड़ी files सीधे जाती हैं, server हल्का रहता है। नुकसान: एक vendor पर निर्भरता।', en: 'Trade-off: UploadThing. Big files go direct and the server stays light, but we depend on one vendor.' },
    { hi: 'Trade-off दो: database में बनी job queue। फायदा: कोई नई सेवा नहीं। नुकसान: धीमी है, और असली retry queue जैसी मजबूत नहीं। load बढ़ने पर इसे सबसे पहले बदलेंगे।', en: 'Trade-off: a queue in the database. No new service, but slower and less robust than a real queue. A first thing to revisit.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('us', 90, 340, 360, 170, { color: 'blue', label: 'User', sub: 'picks a file', icon: 'paperclip', fs: 40, at: T(0, 0.08) });
    S.box('ut', 600, 340, 400, 170, { color: 'orange', label: 'UploadThing', sub: 'file storage', icon: 'cloud-upload', fs: 40, at: T(0, 0.3) });
    S.box('sv', 1150, 150, 340, 140, { color: 'violet', label: 'our server', sub: 'not in the path', fs: 34, at: T(0, 0.55), dashed: true });
    S.arrow('u1', 'us@r', 'ut@l', { at: T(0, 0.25), flow: true, color: 'orange', label: 'direct upload' });
    S.glyph('sx', 'cross', 1285, 340, 60, T(0, 0.7));
    S.hideAll(T(1, 0) - 0.1);
    S.box('l5', 100, 220, 520, 170, { color: 'violet', label: '5 files', sub: 'per message', fs: 52, at: T(1, 0.08) });
    S.box('l2', 700, 220, 520, 170, { color: 'blue', label: 'Images: 2 MB', sub: 'jpg, png, gif, webp', fs: 46, at: T(1, 0.3) });
    S.box('l4', 1300, 220, 520, 170, { color: 'green', label: 'Docs: 4 MB', sub: 'pdf, txt, doc, docx, xls, xlsx, csv', sfs: 22, fs: 46, at: T(1, 0.5) });
    S.note('lw', 520, 520, 880, 'bmp, svg, tiff, ico are not supported for vision.', { at: T(1, 0.75), color: 'yellow' });
    S.hideAll(T(2, 0) - 0.1);
    S.table('at', 120, 240, 640, 'Attachment', ['kind|document', { s: 'processingStatus|PENDING', c: 'orange' }, 'chunkCount|0'], { color: 'blue', at: T(2, 0.1) });
    S.box('jb', 1000, 270, 700, 200, { shape: 'db', color: 'orange', label: 'job queue', sub: 'OrchestrationJob: process document', fs: 40, sfs: 24, at: T(2, 0.4) });
    S.arrow('j1', 'at@r', 'jb@l', { at: T(2, 0.35), flow: true });
    S.box('fast', 560, 590, 800, 100, { shape: 'pill', color: 'green', label: 'user gets control back immediately', fs: 32, at: T(2, 0.75) });
    S.hideAll(T(3, 0) - 0.1);
    const L = window.LIB; L.row(S, 200, 90, 380, 150, 60, [{ id: 'sf', label: 'safe fetch', sub: '16 MB, 15 s, SSRF check', color: 'red', fs: 38 }, { id: 'ld', label: 'loader', sub: 'by file type', color: 'violet', fs: 38 }, { id: 'tx', label: 'plain text', sub: 'with page info', color: 'green', fs: 38 }], T(3, 0.08), du[3] * 0.15);
    ['PDF by page', 'docx', 'doc (word-extractor)', 'xlsx', 'csv', 'text'].forEach((t, i) => S.box('ldr' + i, 170 + (i % 3) * 500, 500 + Math.floor(i / 3) * 140, 440, 100, { shape: 'pill', color: 'violet', label: t, fs: 32, at: T(3, 0.45 + i * 0.07), dur: 0.45 }));
    S.hideAll(T(4, 0) - 0.1);
    S.txt('sp', 960, 210, 'RecursiveCharacterTextSplitter (token length)', { size: 36, align: 'c', at: T(4, 0.05) });
    [['default', '800 / 100'], ['PDF', '1000 / 150'], ['Excel', '1200 / 150'], ['CSV', '1000 / 120'], ['text', '600 / 80']].forEach((r, i) => S.box('ck' + i, 100 + i * 350, 330, 320, 200, { color: ['gray', 'red', 'green', 'teal', 'blue'][i], label: r[0], sub: 'chunk / overlap  ' + r[1], fs: 44, sfs: 22, at: T(4, 0.2 + i * 0.12) }));
    S.note('cs', 480, 650, 960, 'bigger than 5 MB or 10 MB? chunk size is reduced.', { at: T(4, 0.8), color: 'yellow' });
    S.hideAll(T(5, 0) - 0.1);
    L.row(S, 220, 90, 380, 150, 70, [{ id: 'em', label: 'embeddings', sub: 'one per chunk', color: 'teal', fs: 36 }, { id: 'stg', label: 'staging rows', sub: 'indexingRunId', color: 'yellow', fs: 36 }, { id: 'sw', label: 'swap in', sub: 'replace old chunks', color: 'green', fs: 36 }], T(5, 0.06), du[5] * 0.14);
    S.box('cc', 360, 520, 460, 130, { color: 'red', label: 'clear semantic cache', fs: 30, at: T(5, 0.7) }); S.box('dn', 1000, 520, 460, 130, { color: 'green', label: 'status: COMPLETED', fs: 32, at: T(5, 0.82) }); S.arrow('cd', 'cc@r', 'dn@l', { at: T(5, 0.8) });
    S.hideAll(T(6, 0) - 0.1);
    S.box('ls', 90, 250, 480, 170, { color: 'violet', label: 'lease: 15 min', sub: 'a worker owns the job', fs: 42, at: T(6, 0.08) });
    S.box('bk', 680, 250, 560, 170, { color: 'orange', label: 'backoff', sub: '2 s, 4 s ... up to 60 s', fs: 42, at: T(6, 0.35) });
    S.box('mx', 1350, 250, 470, 170, { color: 'red', label: 'max 3 attempts', fs: 42, at: T(6, 0.6) });
    S.note('nr', 480, 560, 960, 'Non-retryable errors (bad file) fail at once.', { at: T(6, 0.85), color: 'yellow' });
    S.hideAll(T(7, 0) - 0.1);
    S.box('cr', 90, 330, 330, 150, { color: 'gray', label: 'Daily cron', icon: 'clock', fs: 38, at: T(7, 0.05) });
    S.box('dr', 560, 300, 420, 210, { color: 'violet', label: 'drain route', sub: 'x-orchestration-secret', fs: 40, sfs: 22, icon: 'shield', at: T(7, 0.25) });
    S.box('jq', 1120, 330, 300, 150, { shape: 'db', color: 'orange', label: 'jobs', fs: 38, at: T(7, 0.5) });
    S.box('pr', 1560, 330, 300, 150, { color: 'red', label: 'prune old checkpoints', fs: 26, at: T(7, 0.7) });
    S.arrow('d1', 'cr@r', 'dr@l', { at: T(7, 0.2) }); S.arrow('d2', 'dr@r', 'jq@l', { at: T(7, 0.45) }); S.arrow('d3', 'jq@r', 'pr@l', { at: T(7, 0.65) });
    S.txt('dn1', 560, 620, '5 jobs per run, 270 s budget', { size: 36, at: T(7, 0.85) });
    S.hideAll(T(8, 0) - 0.1);
    S.trade('t8', 260, 250, 1400, { title: 'UploadThing for files', win: 'Big files go direct. Our server stays light.', cost: 'Vendor lock-in for file storage.' }, { at: T(8, 0.04), winAt: T(8, 0.25), costAt: T(8, 0.55) });
    S.hideAll(T(9, 0) - 0.1);
    S.trade('t1', 260, 250, 1400, { title: 'job queue in the database + daily cron', win: 'No new service. Simple to reason about.', cost: 'Slow. No proper retry queue. Revisit first under load.' }, { at: T(9, 0.04), winAt: T(9, 0.25), costAt: T(9, 0.55) });
  }
});

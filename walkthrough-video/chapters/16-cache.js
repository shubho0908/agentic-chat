CH({
  id: 'cache', title: 'Semantic cache',
  segs: [
    { hi: 'Semantic cache का विचार सरल है। अगर आपका सवाल किसी पुराने सवाल से मिलता-जुलता है, तो वही जवाब तुरंत मिल सकता है, बिना AI call के। यह सस्ता भी है और तेज़ भी।', en: 'The idea is simple: if your question resembles an earlier one, return that answer instantly with no AI call. Cheaper and faster.' },
    { hi: 'सवाल का embedding बनता है, और पुराने सवालों से cosine similarity देखी जाती है। अगर मिलान बयासी प्रतिशत या उससे ज्यादा हो, तभी वह hit माना जाता है।', en: 'The question is embedded and compared with earlier ones by cosine similarity. Only 82 percent or higher counts as a hit.' },
    { hi: 'Cache पूरी तरह scoped है: user के हिसाब से, conversation के हिसाब से या global, model के हिसाब से, और reasoning effort के हिसाब से। एक user का जवाब दूसरे को कभी नहीं मिलता।', en: 'The cache is scoped by user, conversation or global, model, and reasoning effort. One user never gets another user\'s answer.' },
    { hi: 'हर entry की उम्र एक घंटा है, यानी 3600 second, और एक user के लिए अधिकतम दो सौ entries। पुरानी अपने आप साफ़ होती हैं।', en: 'Entries live one hour (3,600 s), with at most 200 per user; old ones are cleaned up automatically.' },
    { hi: 'कुछ सवालों पर cache कभी नहीं चलता: जिनमें documents या images हों, जिनमें tool चलने का इरादा हो, या artifact चाहिए हो। और सवाल कम से कम अस्सी अक्षर का होना चाहिए।', en: 'Never used when documents or images are involved, when a tool is intended, or an artifact is wanted. The query must be at least 80 characters.' },
    { hi: 'Jev का cache gate भी है। वह सवाल का text नहीं देखता, सिर्फ ढाँचे के संकेत: score का अंतर, उम्र, scope और लंबाई। एक भी पक्का संकेत गलत हो, तो veto। और default fail closed है।', en: 'Jev\'s cache gate never sees text, only structure: score margin, age, scope, lengths. One confident bad signal vetoes; it fails closed.' },
    { hi: 'जब किसी conversation का नया document process हो जाता है, तो उसके cache rows मिटा दिए जाते हैं, ताकि पुराना जवाब नया सच न छुपाए।', en: 'When a conversation\'s new document finishes processing, its cache rows are deleted so stale answers cannot hide new facts.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('q1', 90, 250, 560, 130, { color: 'blue', label: '"How do I reset my password?"', fs: 30, at: T(0, 0.06) });
    S.box('q2', 90, 500, 560, 130, { color: 'gray', label: '"password reset kaise karein?"', fs: 30, at: T(0, 0.25) });
    S.box('ans', 1050, 360, 560, 160, { color: 'green', label: 'same answer, instantly', sub: 'no AI call', fs: 40, at: T(0, 0.55) });
    S.arrow('a1', 'q1@r', 'ans@l', { at: T(0, 0.45), mode: 'elbow' }); S.arrow('a2', 'q2@r', 'ans@l', { at: T(0, 0.5), mode: 'elbow', dashed: true });
    S.box('pig', 1170, 600, 320, 100, { shape: 'pill', color: 'yellow', label: 'cheap + fast', fs: 34, at: T(0, 0.8) });
    S.hideAll(T(1, 0) - 0.1);
    S.box('em', 90, 340, 380, 160, { color: 'blue', label: 'embed question', icon: 'binary', fs: 38, at: T(1, 0.05) });
    S.box('cm', 640, 320, 420, 200, { color: 'violet', label: 'cosine similarity', sub: 'vs earlier questions', fs: 38, at: T(1, 0.25) });
    S.arrow('c1', 'em@r', 'cm@l', { at: T(1, 0.2), flow: true });
    S.box('hit', 1230, 230, 520, 120, { color: 'green', label: '82% or more: HIT', fs: 40, at: T(1, 0.55) }); S.box('mis', 1230, 480, 520, 120, { color: 'red', label: 'below 82%: MISS', fs: 40, at: T(1, 0.7) });
    S.arrow('c2', 'cm@r', 'hit@l', { at: T(1, 0.5), mode: 'elbow' }); S.arrow('c3', 'cm@r', 'mis@l', { at: T(1, 0.65), mode: 'elbow' });
    S.hideAll(T(2, 0) - 0.1);
    ['user', 'conversation or global', 'model', 'reasoning effort'].forEach((t, i) => S.box('sc' + i, 100 + (i % 2) * 880, 230 + Math.floor(i / 2) * 200, 800, 150, { color: ['blue', 'violet', 'orange', 'green'][i], label: 'scope: ' + t, fs: 44, at: T(2, 0.08 + i * 0.16) }));
    S.note('ns', 560, 660, 800, 'A different model or effort means a different cache row.', { at: T(2, 0.8), color: 'yellow' });
    S.hideAll(T(3, 0) - 0.1);
    S.box('ttl', 150, 300, 560, 200, { color: 'orange', label: 'TTL: 1 hour', sub: '3600 seconds', icon: 'hourglass', fs: 54, at: T(3, 0.1) });
    S.box('mx', 880, 300, 560, 200, { color: 'violet', label: '200 per user', sub: 'oldest cleaned up', icon: 'trash-2', fs: 54, at: T(3, 0.4) });
    S.hideAll(T(4, 0) - 0.1);
    ['documents attached', 'images attached', 'tool intent', 'artifact wanted', 'query under 80 chars'].forEach((t, i) => { S.box('by' + i, 120 + (i % 2) * 880, 210 + Math.floor(i / 2) * 150, 800, 110, { shape: 'pill', color: 'red', label: 'skip cache: ' + t, fs: 36, at: T(4, 0.08 + i * 0.15), dur: 0.5 }); });
    S.hideAll(T(5, 0) - 0.1);
    S.box('jg', 760, 290, 420, 220, { color: 'violet', label: 'Jev cache gate', sub: 'structure only, never text', fs: 40, at: T(5, 0.08) });
    ['score margin', 'age', 'scope', 'lengths'].forEach((t, i) => { S.box('sg' + i, 90, 200 + i * 110, 480, 84, { shape: 'pill', color: 'blue', label: t, fs: 32, at: T(5, 0.18 + i * 0.1), dur: 0.45 }); S.arrow('sga' + i, 'sg' + i + '@r', 'jg@l', { at: T(5, 0.2 + i * 0.1), mode: 'elbow', gap: 3, dur: 0.45 }); });
    S.box('vt', 1340, 330, 440, 150, { color: 'red', label: 'veto on one confident signal', sub: 'fail closed', fs: 30, at: T(5, 0.7) }); S.arrow('j1', 'jg@r', 'vt@l', { at: T(5, 0.65) });
    S.hideAll(T(6, 0) - 0.1);
    S.box('dc', 90, 320, 480, 170, { color: 'blue', label: 'new document COMPLETED', fs: 36, at: T(6, 0.08) });
    S.box('dl', 720, 300, 480, 210, { shape: 'db', color: 'red', label: 'delete conversation cache rows', fs: 30, at: T(6, 0.35) });
    S.box('fr', 1350, 330, 430, 150, { color: 'green', label: 'fresh answers only', fs: 40, at: T(6, 0.65) });
    S.arrow('x1', 'dc@r', 'dl@l', { at: T(6, 0.3) }); S.arrow('x2', 'dl@r', 'fr@l', { at: T(6, 0.6) });
  }
});

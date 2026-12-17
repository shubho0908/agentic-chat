CH({
  id: 'router', title: 'The context router',
  segs: [
    { hi: 'Context router का काम है तय करना कि इस सवाल के जवाब के लिए model को कौन सी जानकारी दिखानी है। गलत चीज़ दिखाई, तो जवाब भी गलत होगा।', en: 'The context router decides what information the model should see. Show the wrong thing and the answer goes wrong.' },
    { hi: 'सबसे पहले यह conversation की सभी attachments की एक सूची बनाता है, यानी resource catalog। उसमें पता होता है कि कौन सी इसी message की है और कौन सी पुरानी history की, और branch का भी ख्याल रखा जाता है।', en: 'First it builds a resource catalog of every attachment, noting which are current and which are history, branch-aware.' },
    { hi: 'फिर एक सस्ता, तेज model semantic तरीके से समझता है कि user किस फ़ाइल की बात कर रहा है: none, selected, या ambiguous। अगर बात साफ़ नहीं है, तो model अंदाज़ा नहीं लगाता। वह user से पूछता है, यानी clarification।', en: 'A cheap model judges which file the user means: none, selected, or ambiguous. If unclear, it asks rather than guessing.' },
    { hi: 'Images के लिए: सिर्फ भरोसेमंद HTTPS URLs verify होते हैं, और routing VisionOnly बनती है। Documents के लिए: पहले पूरा indexed text देखा जाता है, अगर चालीस chunks और अठासी हज़ार अक्षर में समा जाए, और token budget में फिट हो।', en: 'Images: only trusted HTTPS URLs, routed as VisionOnly. Documents: try the complete text first, if within 40 chunks, 88,000 characters, and the token budget.' },
    { hi: 'अगर पूरा text नहीं समाता, तो छोटी text files, पाँच सौ बारह KB तक, सीधे जोड़ी जाती हैं। नहीं तो hybrid RAG चलता है। और अगर सवाल "summarize" या "compare" जैसा है, जिसे पूरा text चाहिए, तो साफ मना किया जाता है।', en: 'Otherwise small text files (up to 512 KB) are inlined, else hybrid RAG. For "summarize" or "compare" needing full text, it refuses honestly.' },
    { hi: 'अगर कोई documents या images नहीं हैं, तो memory का रास्ता चलता है। नतीजे में एक routing decision बनता है: DocumentsOnly, VisionOnly, Hybrid, MemoryOnly या ToolOnly।', en: 'With no documents or images, the memory path runs. The result is a routing decision: DocumentsOnly, VisionOnly, Hybrid, MemoryOnly, or ToolOnly.' },
    { hi: 'यहाँ भाषा का भी ख्याल है। "मेरा नाम क्या है" या "yaad hai" जैसे Hindi और Hinglish वाक्य भी पहचाने जाते हैं।', en: 'Language matters too: Hindi and Hinglish phrases like "mera naam kya hai" or "yaad hai" are recognised.' },
    { hi: 'Trade-off: बहुत बड़े document पर पूरा text नहीं मिलता, और तब summarize या compare मना कर दिया जाता है। यह हमें पता है। एक भ्रामक retry संदेश भी अभी बाकी है, जिसे ठीक करना है।', en: 'Trade-off: for huge documents summarize and compare are refused. A misleading retry message is a known gap to fix.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('q', 90, 360, 340, 130, { color: 'blue', label: 'question', fs: 38, at: T(0, 0.05) });
    S.box('rt', 600, 300, 380, 250, { color: 'teal', label: 'Context router', icon: 'git-fork', fs: 40, at: T(0, 0.2) });
    S.arrow('qa', 'q@r', 'rt@l', { at: T(0, 0.15) });
    ['Documents', 'Images', 'Memory', 'Nothing extra'].forEach((t, i) => { S.box('o' + i, 1200, 190 + i * 130, 460, 100, { shape: 'pill', color: ['green', 'blue', 'pink', 'gray'][i], label: t, fs: 34, at: T(0, 0.45 + i * 0.1), dur: 0.5 }); S.arrow('oa' + i, 'rt@r', 'o' + i + '@l', { at: T(0, 0.45 + i * 0.1), mode: 'elbow', gap: 3, dur: 0.5 }); });
    S.hideAll(T(1, 0) - 0.1);
    S.box('cat', 100, 220, 480, 500, { color: 'violet', dashed: true, nofill: true, at: T(1, 0.05) }); S.txt('catt', 130, 280, 'resource catalog', { size: 36, color: 'violet', at: T(1, 0.15) });
    [['report.pdf', 'this message', 'green'], ['notes.docx', 'history', 'gray'], ['photo.png', 'history', 'gray'], ['draft.pdf', 'other branch', 'yellow']].forEach((r, i) => S.box('rs' + i, 130, 335 + i * 100, 420, 70, { color: r[2], label: r[0] + '  (' + r[1] + ')', fs: 24, at: T(1, 0.2 + i * 0.15), dur: 0.45, shape: 'pill' }));
    S.list('cl', 760, 300, ['current vs history', 'branch-aware', 'image or document', 'processing status'], { at: T(1, 0.5), w: 700, fs: 36, color: 'violet', stagger: du[1] * 0.1 });
    S.hideAll(T(2, 0) - 0.1);
    S.box('cm', 90, 310, 420, 170, { color: 'teal', label: 'cheap model', sub: 'which file do you mean?', icon: 'brain', fs: 36, at: T(2, 0.05) });
    [['none', 'gray'], ['selected', 'green'], ['ambiguous', 'red']].forEach((r, i) => { S.box('v' + i, 760, 200 + i * 150, 360, 100, { shape: 'pill', color: r[1], label: r[0], fs: 36, at: T(2, 0.3 + i * 0.12), dur: 0.5 }); S.arrow('va' + i, 'cm@r', 'v' + i + '@l', { at: T(2, 0.3 + i * 0.12), mode: 'elbow', gap: 3, dur: 0.5 }); });
    S.box('cq', 1280, 480, 500, 150, { color: 'red', label: 'ask the user', sub: 'clarification, no guessing', fs: 36, at: T(2, 0.75) }); S.arrow('vc', 'v2@r', 'cq@l', { at: T(2, 0.72) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('im', 90, 220, 500, 170, { color: 'blue', label: 'Images', sub: 'trusted HTTPS only, VisionOnly', fs: 40, sfs: 22, icon: 'image', at: T(3, 0.05) });
    S.box('full', 90, 450, 500, 250, { color: 'green', label: 'Documents: full text first', fs: 38, at: T(3, 0.3), icon: 'file-text' });
    ['up to 40 chunks', 'up to 88,000 characters', 'fits token budget (minus 2,000)'].forEach((t, i) => { S.box('lim' + i, 800, 400 + i * 100, 820, 80, { shape: 'pill', color: 'green', label: t, fs: 32, at: T(3, 0.5 + i * 0.12), dur: 0.5 }); S.glyph('lg' + i, 'check', 1640, 410 + i * 100, 50, T(3, 0.55 + i * 0.12)); });
    S.arrow('lf', 'full@r', 'lim1@l', { at: T(3, 0.45), mode: 'elbow' });
    S.hideAll(T(4, 0) - 0.1);
    window.LIB.pipe(S, 'f', 130, 200, 640, 120, 44, [{ t: '1. Complete text', color: 'green', s: 'if it fits' }, { t: '2. Inline small text files', color: 'blue', s: 'up to 512 KB' }, { t: '3. Hybrid RAG', color: 'violet', s: 'search the best pieces' }, { t: '4. Refuse', color: 'red', s: 'if full text is required' }], T(4, 0.05), du[4] * 0.17);
    S.note('rf', 1000, 330, 760, 'summarize and compare need the whole document, so they never fall back to search pieces.', { at: T(4, 0.75), color: 'yellow' });
    S.hideAll(T(5, 0) - 0.1);
    ['DocumentsOnly', 'VisionOnly', 'Hybrid', 'MemoryOnly', 'ToolOnly'].forEach((t, i) => S.box('rd' + i, 100 + (i % 3) * 590, 250 + Math.floor(i / 3) * 230, 540, 160, { color: ['green', 'blue', 'violet', 'pink', 'orange'][i], label: t, fs: 46, at: T(5, 0.08 + i * 0.16) }));
    S.hideAll(T(6, 0) - 0.1);
    S.box('hi', 560, 320, 800, 220, { color: 'pink', label: 'mera naam kya hai?', sub: 'Hindi / Hinglish recognised', fs: 52, sfs: 28, at: T(6, 0.2) });
    S.hideAll(T(7, 0) - 0.1);
    S.trade('t16', 260, 250, 1400, { title: 'complete-document context is capped', win: 'Whole-document answers are exact and honest.', cost: 'Past 40 chunks / 88,000 chars: summarize and compare are refused.' }, { at: T(7, 0.04), winAt: T(7, 0.25), costAt: T(7, 0.5) });
  }
});

CH({
  id: 'memory', title: 'Long-term memory (mem0)',
  segs: [
    { hi: 'अब memory। User ने पहले क्या बताया था, यह mem0 नाम की एक बाहरी सेवा याद रखती है। जैसे आपका नाम, आपका project, आपकी पसंद और आपके लक्ष्य।', en: 'Now memory. An external service, mem0, remembers what you told us: your name, project, preferences, and goals.' },
    { hi: 'हर सवाल पर memory खोजना बेकार है। इसलिए एक gate है। पहले kill switch, MEMORY_ENABLED। फिर साफ़ याद दिलाने वाले वाक्य, अंग्रेज़ी और Hinglish दोनों में। फिर Jev का memory gate। और आखिर में एक पुराना regex अनुमान।', en: 'Searching memory on every question is wasteful, so a gate decides: kill switch, explicit recall phrases, Jev\'s memory gate, then a regex heuristic.' },
    { hi: 'खोज के समय query को दोबारा लिखा जाता है, नाम, project, पसंद या लक्ष्य पर केंद्रित। Top पाँच नतीजे, keyword search और rerank के साथ, threshold 0.15, और साढ़े तीन second का timeout।', en: 'The query is rewritten around name, project, preference, or goal. Top 5 results, keyword search plus rerank, threshold 0.15, 3.5 s timeout.' },
    { hi: 'फिर Jev का evidence gate जाँचता है कि मिली memory सच में काम की है या नहीं। इसका default fail closed है। यानी शक हो, तो memory इस्तेमाल नहीं होती।', en: 'Jev\'s evidence gate checks the found memory is truly useful. It fails closed: when in doubt, memory is not used.' },
    { hi: 'Memory सहेजना जवाब के बाद होता है, और सिर्फ तब जब कुछ काम का हो। Regenerate हो, tool चला हो, attachments हों, documents या vision routing हो, या सवाल बहुत छोटा और सामान्य हो, तो सहेजना छोड़ दिया जाता है।', en: 'Saving happens after the answer, only if worthwhile. Skipped for regenerate, tool use, attachments, document or vision routing, and short generic questions.' },
    { hi: 'अगर mem0 धीमा हो या फेल हो, तो chat अटकता नहीं। वह degradedContexts में दर्ज होता है, और जवाब बिना memory के चलता है। Trade-off: एक बाहरी सेवा पर निर्भरता, पर timeout उसे सीमित रखता है।', en: 'If mem0 is slow or fails, chat never hangs: it is logged as degraded and answers without memory. Trade-off: an external dependency, bounded by a timeout.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('u', 90, 370, 340, 150, { color: 'blue', label: 'You', sub: 'tell facts once', icon: 'user', fs: 42, at: T(0, 0.06) });
    S.box('m0', 640, 330, 440, 230, { color: 'pink', label: 'mem0', sub: 'external memory service', icon: 'brain', fs: 54, at: T(0, 0.3) });
    S.arrow('r1', 'u@r', 'm0@l', { at: T(0, 0.25), flow: true });
    ['name', 'project', 'preferences', 'goals'].forEach((t, i) => { S.box('f' + i, 1300, 200 + i * 130, 440, 100, { shape: 'pill', color: 'pink', label: t, fs: 34, at: T(0, 0.55 + i * 0.1), dur: 0.5 }); S.arrow('fa' + i, 'm0@r', 'f' + i + '@l', { at: T(0, 0.55 + i * 0.1), mode: 'elbow', gap: 3, dur: 0.5 }); });
    S.hideAll(T(1, 0) - 0.1);
    window.LIB.pipe(S, 'g', 120, 200, 760, 110, 40, [{ t: '1. MEMORY_ENABLED?', s: 'global kill switch', color: 'red' }, { t: '2. Explicit recall phrase?', s: '"remember", "mera naam" ...', color: 'blue' }, { t: '3. Jev memory gate', s: 'optional, by mode', color: 'violet' }, { t: '4. Regex heuristic', s: 'the older fallback', color: 'gray' }], T(1, 0.06), du[1] * 0.16);
    S.box('ys', 1150, 320, 560, 150, { shape: 'pill', color: 'green', label: 'yes: search memory', fs: 40, at: T(1, 0.8) });
    S.arrow('gy', 'g3@r', 'ys@l', { at: T(1, 0.78), mode: 'elbow' });
    S.hideAll(T(2, 0) - 0.1);
    S.box('qq', 90, 340, 360, 150, { color: 'blue', label: 'your question', fs: 38, at: T(2, 0.05) });
    S.box('rw', 600, 320, 400, 190, { color: 'yellow', label: 'rewrite query', sub: 'name / project / preference / goal', fs: 38, at: T(2, 0.2) });
    S.box('sr', 1140, 320, 600, 190, { color: 'pink', label: 'mem0 search', sub: 'top 5, keyword + rerank, threshold 0.15', fs: 40, sfs: 24, at: T(2, 0.4) });
    S.arrow('s1', 'qq@r', 'rw@l', { at: T(2, 0.15) }); S.arrow('s2', 'rw@r', 'sr@l', { at: T(2, 0.35) });
    S.box('to', 1140, 600, 600, 110, { shape: 'pill', color: 'red', label: 'timeout 3.5 s', icon: 'timer', fs: 38, at: T(2, 0.7) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('ft', 130, 330, 440, 170, { color: 'pink', label: 'found memory', fs: 42, at: T(3, 0.08) });
    S.box('eg', 740, 290, 440, 250, { shape: 'diamond', color: 'violet', label: 'evidence gate: useful?', fs: 30, at: T(3, 0.3) });
    S.box('us', 1330, 200, 440, 120, { color: 'green', label: 'use it', fs: 40, at: T(3, 0.55) }); S.box('dr', 1330, 480, 440, 120, { color: 'red', label: 'drop it (fail closed)', fs: 34, at: T(3, 0.7) });
    S.arrow('e1', 'ft@r', 'eg@l', { at: T(3, 0.25) }); S.arrow('e2', 'eg@r', 'us@l', { at: T(3, 0.5), mode: 'elbow' }); S.arrow('e3', 'eg@r', 'dr@l', { at: T(3, 0.65), mode: 'elbow' });
    S.hideAll(T(4, 0) - 0.1);
    S.box('an', 90, 330, 380, 150, { color: 'green', label: 'answer sent', fs: 40, at: T(4, 0.05) });
    S.box('sv', 620, 300, 380, 210, { shape: 'diamond', color: 'orange', label: 'worth saving?', fs: 34, at: T(4, 0.25) });
    S.box('sm', 1160, 330, 380, 150, { color: 'pink', label: 'save to mem0', fs: 38, at: T(4, 0.5) }); S.arrow('v1', 'an@r', 'sv@l', { at: T(4, 0.2) }); S.arrow('v2', 'sv@r', 'sm@l', { at: T(4, 0.45) });
    ['regenerate', 'tool was used', 'attachments', 'docs / vision routing', 'short generic query'].forEach((t, i) => S.box('sk' + i, 90 + (i % 3) * 590, 600 + Math.floor(i / 3) * 110, 560, 90, { shape: 'pill', color: 'red', label: 'skip: ' + t, fs: 28, at: T(4, 0.6 + i * 0.07), dur: 0.4 }));
    S.hideAll(T(5, 0) - 0.1);
    S.box('mm', 90, 330, 380, 170, { color: 'pink', label: 'mem0', sub: 'slow or failing', fs: 46, at: T(5, 0.06) });
    S.box('dg', 640, 320, 520, 190, { color: 'yellow', label: 'degradedContexts', sub: 'noted in memory_status', fs: 40, at: T(5, 0.3) });
    S.box('ch', 1330, 330, 430, 170, { color: 'green', label: 'chat continues', sub: 'without memory', fs: 42, at: T(5, 0.55) });
    S.arrow('d1', 'mm@r', 'dg@l', { at: T(5, 0.25) }); S.arrow('d2', 'dg@r', 'ch@l', { at: T(5, 0.5) });
  }
});

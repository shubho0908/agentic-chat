CH({
  id: 'pdf', title: 'PDF creation tool',
  segs: [
    { hi: 'अब create_pdf। User कहे "इसका PDF बना दो", तो agent एक structured schema भेजता है: sections, और हर section के अंदर blocks। पूरा document एक साफ़ data के रूप में।', en: 'Now create_pdf. When asked for a PDF, the agent sends a structured schema: sections that contain blocks, a clean data description of the document.' },
    { hi: 'Server उस schema को normalize करता है, यानी गलतियाँ और खाली हिस्से ठीक करता है। Images पहले से fetch करके रखता है। फिर @react-pdf/renderer से असली PDF बनाता है।', en: 'The server normalizes the schema, prefetches images, then renders the real PDF with @react-pdf/renderer.' },
    { hi: 'एक बार में सिर्फ दो PDFs render होते हैं, और हर render का साठ second का timeout है। भारी काम server को दबा न दे, इसलिए यह सीमा है।', en: 'Only two PDFs render at once, each with a 60-second timeout, so heavy work cannot flatten the server.' },
    { hi: 'बनी हुई PDF UploadThing पर जाती है। फिर stream में PDF_FILE event, और tool_progress में "PDF ready" जाता है। UI में तुरंत एक file card दिखता है।', en: 'The PDF is stored on UploadThing. The stream then carries a PDF_FILE event and "PDF ready" progress, and the UI shows a file card.' },
    { hi: 'अगर user कहे "इसमें बदलाव करो", तो edit एक नया version बनाता है। पिछला create_pdf जोड़ा सुरक्षित रखा जाता है, ताकि agent उसी के ऊपर बदलाव करे, शुरू से न लिखे।', en: 'On "edit this", a new version is created. The previous create_pdf pair is protected so the agent edits it instead of rewriting.' },
    { hi: 'Trade-off: PDFs server पर बनते हैं, दो-दो करके। फायदा: हर device पर एक जैसा नतीजा, और browser पर बोझ नहीं। नुकसान: server का CPU लगता है, और भीड़ हो तो इंतज़ार करना पड़ता है।', en: 'Trade-off: server-rendered PDFs, two at a time. Identical output everywhere and no browser load; but server CPU and waiting when busy.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.code('sc', 130, 200, 900, ['{ "title": "Market report",', '  "sections": [', '    { "heading": "Summary",', '      "blocks": [ ... ] },', '    { "heading": "Details", ... }', '  ] }'], { title: 'schema (shape only)', at: T(0, 0.08), fs: 30 });
    S.box('pg', 1200, 250, 520, 360, { shape: 'doc', color: 'red', label: 'PDF', icon: 'file-text', fs: 64, at: T(0, 0.6) }); S.arrow('s1', 'sc@r', 'pg@l', { at: T(0, 0.55), flow: true });
    S.hideAll(T(1, 0) - 0.1);
    window.LIB.row(S, 320, 70, 400, 180, 70, [{ id: 'nm', label: 'normalize', sub: 'fix gaps', color: 'blue', fs: 40 }, { id: 'pf', label: 'prefetch images', color: 'teal', fs: 36 }, { id: 'rd', label: 'react-pdf render', color: 'red', fs: 36 }, { id: 'ok', label: 'PDF bytes', color: 'green', fs: 40 }], T(1, 0.08), du[1] * 0.17);
    S.hideAll(T(2, 0) - 0.1);
    ['render 1', 'render 2'].forEach((t, i) => S.box('rn' + i, 130 + i * 460, 270, 400, 150, { color: 'green', label: t, sub: 'running', fs: 42, at: T(2, 0.06 + i * 0.1) }));
    S.box('rq', 1090, 270, 400, 150, { color: 'yellow', label: 'render 3', sub: 'waits in line', fs: 42, at: T(2, 0.3), dashed: true });
    S.box('to', 130, 540, 860, 110, { shape: 'pill', color: 'red', label: 'each render: 60 s timeout', icon: 'timer', fs: 36, at: T(2, 0.6) });
    S.hideAll(T(3, 0) - 0.1);
    window.LIB.row(S, 300, 90, 400, 180, 70, [{ id: 'up', label: 'UploadThing', sub: 'store the file', color: 'orange', fs: 40 }, { id: 'ev', label: 'PDF_FILE event', sub: 'in the stream', color: 'violet', fs: 36 }, { id: 'ui', label: 'file card', sub: 'in the chat', color: 'blue', fs: 42 }], T(3, 0.08), du[3] * 0.18);
    S.box('pr', 480, 600, 960, 100, { shape: 'pill', color: 'green', label: 'tool_progress: "PDF ready"', fs: 36, at: T(3, 0.8) });
    S.hideAll(T(4, 0) - 0.1);
    ['v1', 'v2', 'v3'].forEach((t, i) => { S.box('pv' + i, 160 + i * 520, 330, 440, 170, { shape: 'doc', color: ['gray', 'blue', 'green'][i], label: 'PDF ' + t, sub: i === 2 ? 'latest' : 'kept', fs: 44, at: T(4, 0.08 + i * 0.22) }); if (i) S.arrow('pva' + i, 'pv' + (i - 1) + '@r', 'pv' + i + '@l', { at: T(4, 0.08 + i * 0.22) - 0.05, label: 'edit', ly: -32 }); });
    S.hideAll(T(5, 0) - 0.1);
    S.trade('t13', 260, 250, 1400, { title: 'server-rendered PDFs, two at a time', win: 'Same result on every device. No load on the browser.', cost: 'Uses server CPU. Others wait when it is busy.' }, { at: T(5, 0.04), winAt: T(5, 0.25), costAt: T(5, 0.6) });
  }
});

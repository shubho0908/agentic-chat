CH({
  id: 'toolsnode', title: 'Tools node & human approval',
  segs: [
    { hi: 'अब tools node। जब agent कोई tool बुलाता है, तो उसे सीधे चलाने से पहले यहाँ कुछ जाँचें होती हैं। और यहीं इंसान को बीच में लाया जाता है। इसे कहते हैं human in the loop।', en: 'Now the tools node. Before a requested tool runs, checks happen here, and humans can step in. This is human in the loop.' },
    { hi: 'पहला tool है ask_user। जब agent को कोई फैसला चाहिए, तो वह graph में interrupt करता है। User को एक decision card दिखता है: शीर्षक, दो से चार विकल्प, और एक सुझाया हुआ विकल्प।', en: 'The ask_user tool: when the agent needs a decision, the graph interrupts and shows a decision card with a title, 2 to 4 options, and a recommendation.' },
    { hi: 'दूसरा: खतरनाक actions। Gmail, Calendar, Drive, Docs, Sheets, Slack, Notion, GitHub और Linear के लिखने वाले actions, यानी CREATE, DELETE, APPEND, ARCHIVE, CANCEL जैसे verbs, एक सूची में हैं। इन्हें चलाने से पहले user से मंजूरी माँगी जाती है।', en: 'Dangerous actions: write verbs like CREATE, DELETE, APPEND, ARCHIVE, CANCEL across Gmail, Calendar, Drive, Docs, Sheets, Slack, Notion, GitHub, Linear need approval first.' },
    { hi: 'सिर्फ पढ़ने वाले actions अपवाद हैं, उन्हें बिना पूछे चलने दिया जाता है। और Jev चाहे तो approval की माँग बढ़ा सकता है, पर कभी हटा नहीं सकता।', en: 'Read-only actions are exempt. Jev may add an approval requirement but can never remove one.' },
    { hi: 'अगर user मना कर दे, तो ToolMessage में लिखा जाता है कि action denied है, और बाकी बचे calls "Skipped" दिखते हैं। Agent यह समझकर अपना रास्ता बदल लेता है।', en: 'If the user denies, a ToolMessage says "denied" and the remaining calls show "Skipped". The agent adapts.' },
    { hi: 'मंजूरी मिलने पर ToolNode असली tool चलाता है। नतीजा sanitize होता है, यानी खतरनाक हिस्से साफ़। Composio का auth फेल हो, तो user को बताया जाता है कि app connected नहीं है।', en: 'On approval, the ToolNode runs the tool and sanitizes the output. If Composio auth fails, the user is told the app is not connected.' },
    { hi: 'अगर किसी call का नतीजा ही न आए, तो गायब नतीजा error बनाकर जोड़ा जाता है, ताकि tool-call और result का जोड़ा कभी न टूटे। हर विफलता एक envelope में लिपटती है: kind, retryable या terminal, और एक hint।', en: 'A missing result is synthesized as an error so call-result pairs never break. Every failure carries a kind, retryable or terminal, and a hint.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('ag', 90, 340, 340, 150, { color: 'orange', label: 'agent', sub: 'wants a tool', fs: 44, at: T(0, 0.06) });
    S.box('ck', 620, 250, 460, 330, { color: 'red', label: 'checks', sub: 'ask_user, danger, auth, results', fs: 52, sfs: 24, icon: 'shield-check', at: T(0, 0.3) });
    S.box('hm', 620, 650, 460, 130, { color: 'blue', label: 'you (the human)', icon: 'user', fs: 38, at: T(0, 0.6) }); S.arrow('hh', 'ck@b', 'hm@t', { at: T(0, 0.62), both: true });
    S.box('tn', 1300, 340, 400, 150, { color: 'green', label: 'tool runs', fs: 44, at: T(0, 0.75) });
    S.arrow('a1', 'ag@r', 'ck@l', { at: T(0, 0.25), flow: true }); S.arrow('a2', 'ck@r', 'tn@l', { at: T(0, 0.7), flow: true });
    S.hideAll(T(1, 0) - 0.1);
    S.box('dc', 460, 190, 1000, 540, { container: true, color: 'orange', at: T(1, 0.05), fill: '#fffdf4' });
    S.txt('dct', 520, 270, 'Which database should we use?', { size: 44, at: T(1, 0.2) });
    [['A  Postgres', 'recommended'], ['B  MongoDB', ''], ['C  SQLite', '']].forEach((o, i) => S.box('op' + i, 520, 330 + i * 110, 880, 90, { color: i === 0 ? 'green' : 'gray', label: o[0] + (o[1] ? '   (recommended)' : ''), fs: 34, at: T(1, 0.35 + i * 0.12), dur: 0.45 }));
    S.txt('dcn', 520, 690, 'title + 2 to 4 options + a recommendation', { size: 28, color: 'gray', at: T(1, 0.8) });
    S.hideAll(T(2, 0) - 0.1);
    ['Gmail', 'Calendar', 'Drive', 'Docs', 'Sheets', 'Slack', 'Notion', 'GitHub', 'Linear'].forEach((t, i) => S.box('ap' + i, 100 + (i % 3) * 340, 200 + Math.floor(i / 3) * 120, 300, 90, { color: 'teal', label: t, fs: 32, at: T(2, 0.05 + i * 0.04), dur: 0.4, shape: 'pill' }));
    ['CREATE', 'DELETE', 'APPEND', 'ARCHIVE', 'CANCEL', 'SEND ...'].forEach((t, i) => S.box('vb' + i, 1180 + (i % 2) * 330, 200 + Math.floor(i / 2) * 120, 300, 90, { color: 'red', label: t, fs: 32, at: T(2, 0.4 + i * 0.08), dur: 0.4, shape: 'pill' }));
    S.box('ap_', 760, 620, 400, 110, { color: 'orange', label: 'approval card', icon: 'hand', fs: 38, at: T(2, 0.85) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('ro', 90, 260, 500, 140, { color: 'green', label: 'read-only action', sub: 'no approval needed', fs: 38, at: T(3, 0.06) });
    S.box('rw', 90, 520, 500, 140, { color: 'red', label: 'write action', sub: 'approval needed', fs: 38, at: T(3, 0.2) });
    S.box('jv', 800, 340, 460, 220, { color: 'violet', label: 'Jev', sub: 'can ADD a requirement', fs: 52, sfs: 26, at: T(3, 0.45) });
    S.arrow('j1', 'jv@l', 'rw@r', { at: T(3, 0.6), mode: 'elbow', color: 'violet' });
    S.box('nv', 1400, 340, 420, 220, { color: 'gray', label: 'never remove one', fs: 38, at: T(3, 0.8), dashed: true }); S.glyph('nvx', 'cross', 1580, 590, 60, T(3, 0.88));
    S.hideAll(T(4, 0) - 0.1);
    S.box('dn', 90, 300, 440, 150, { color: 'red', label: 'you: Deny', icon: 'x', fs: 42, at: T(4, 0.06) });
    S.box('tm', 700, 230, 600, 130, { color: 'gray', label: 'ToolMessage: "Action denied"', fs: 30, at: T(4, 0.3) }); S.box('sk', 700, 420, 600, 130, { color: 'gray', label: 'other calls: "Skipped"', fs: 34, at: T(4, 0.45) });
    S.arrow('d1', 'dn@r', 'tm@l', { at: T(4, 0.25), mode: 'elbow' }); S.arrow('d2', 'dn@r', 'sk@l', { at: T(4, 0.4), mode: 'elbow' });
    S.box('ad', 1450, 300, 380, 150, { color: 'orange', label: 'agent adapts', fs: 42, at: T(4, 0.7) });
    S.arrow('d3', 'tm@r', 'ad@l', { at: T(4, 0.68), mode: 'elbow' });
    S.hideAll(T(5, 0) - 0.1);
    window.LIB.row(S, 300, 90, 380, 160, 70, [{ id: 'ok', label: 'approved', color: 'green', fs: 42 }, { id: 'tn', label: 'ToolNode runs', color: 'blue', fs: 38 }, { id: 'sz', label: 'sanitize output', color: 'violet', fs: 36 }, { id: 'ag', label: 'back to agent', color: 'orange', fs: 36 }], T(5, 0.08), du[5] * 0.13);
    S.note('au', 460, 620, 1000, 'Composio auth failed? "This app is not connected." The agent tells you.', { at: T(5, 0.75), color: 'yellow' });
    S.hideAll(T(6, 0) - 0.1);
    S.code('fl', 220, 200, 1480, ['[tool-failure: transient | retryable]', 'Search timed out. Try once more with a simpler query.', '', '[tool-failure: auth | terminal]', 'Gmail is not connected. Ask the user to connect it.'], { title: 'failure envelope (example)', at: T(6, 0.05), fs: 32 });
    S.box('kn', 220, 620, 1480, 110, { shape: 'pill', color: 'orange', label: 'kinds: transient, auth, denied, invalid_args, unknown', fs: 32, at: T(6, 0.6) });
  }
});

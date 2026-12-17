CH({
  id: 'planner', title: 'The planner node',
  segs: [
    { hi: 'सबसे पहले planner चलता है। इसका काम है एक सस्ता, छोटा plan बनाना, ताकि आगे का agent जाने कि कैसा काम आ रहा है। इसमें बहुत कम tokens लगते हैं।', en: 'The planner runs first. It makes a cheap, short plan so the agent knows what kind of job is coming, using very few tokens.' },
    { hi: 'यह एक JSON बनाता है: complexity तीन में से एक, direct, tool_needed या multi_step, साथ में जरूरी tools की सूची और एक छोटा plan।', en: 'It outputs JSON: complexity (direct, tool_needed, or multi_step), a list of needed tools, and a short plan.' },
    { hi: 'Planner सिर्फ आखिरी छह human और AI turns देखता है, हर एक के बारह सौ अक्षर तक। पंद्रह second का timeout, और एक retry। अगर message दस अक्षर से छोटा हो, तो planner छोड़ दिया जाता है।', en: 'It sees only the last 6 turns, 1,200 characters each. 15 s timeout, 1 retry. Messages under 10 characters skip planning.' },
    { hi: 'Plan सिर्फ एक सुझाव है। अगर planner कहे "direct", तब भी agent के tools हटाए नहीं जाते। यानी गलत अंदाज़े से किसी काम का रास्ता कभी बंद नहीं होता।', en: 'The plan is only a hint. Even if it says "direct", the agent keeps its tools, so a wrong guess never blocks a task.' },
    { hi: 'अगर plan का JSON टूट जाए, तो एक सुरक्षित fallback चलता है: TOOL_NEEDED मान लिया जाता है, और एक PLAN system hint जुड़ता है। Jev का planner shadow भी चुपचाप तुलना करता है, बिना कोई असर डाले।', en: 'If the JSON is broken, a safe fallback assumes TOOL_NEEDED with a [PLAN] hint. Jev\'s planner shadow compares silently, with no effect.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('u', 90, 340, 360, 150, { color: 'blue', label: 'your message', fs: 40, at: T(0, 0.06) });
    S.box('p', 620, 290, 500, 250, { color: 'violet', label: 'Planner', sub: 'small, cheap model call', icon: 'map', fs: 56, at: T(0, 0.28) });
    S.box('pl', 1300, 340, 480, 150, { color: 'green', label: 'short plan', sub: 'about 150 tokens', fs: 44, at: T(0, 0.6) });
    S.arrow('a1', 'u@r', 'p@l', { at: T(0, 0.22) }); S.arrow('a2', 'p@r', 'pl@l', { at: T(0, 0.55) });
    S.hideAll(T(1, 0) - 0.1);
    S.code('js', 240, 200, 1440, ['{', { s: '  "complexity": "multi_step",', hl: true, at: T(1, 0.35) }, '  "tools_needed": ["web_search", "create_pdf"],', '  "plan": "Search, compare sources, then write a PDF"', '}'], { title: 'planner output', at: T(1, 0.05), fs: 34 });
    ['direct', 'tool_needed', 'multi_step'].forEach((t, i) => S.box('cx' + i, 260 + i * 460, 640, 400, 100, { shape: 'pill', color: ['green', 'yellow', 'orange'][i], label: t, fs: 36, at: T(1, 0.6 + i * 0.1), dur: 0.5 }));
    S.hideAll(T(2, 0) - 0.1);
    S.bar('hs', 160, 300, 1600, 110, [{ v: 1, c: 'gray', l: 'older' }, { v: 1, c: 'gray', l: 'older' }, { v: 1, c: 'blue', l: 'turn' }, { v: 1, c: 'blue', l: 'turn' }, { v: 1, c: 'blue', l: 'turn' }, { v: 1, c: 'blue', l: 'turn' }, { v: 1, c: 'blue', l: 'turn' }, { v: 1, c: 'blue', l: 'turn' }], { at: T(2, 0.05), fs: 28 });
    S.txt('ht', 1060, 480, 'last 6 turns, 1,200 chars each', { size: 36, align: 'c', at: T(2, 0.35), color: 'blue' });
    S.box('to', 160, 570, 480, 120, { color: 'red', label: 'timeout 15 s, retry 1', fs: 30, at: T(2, 0.55) }); S.box('sk', 760, 570, 600, 120, { color: 'yellow', label: 'under 10 characters: skip', fs: 30, at: T(2, 0.75) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('hn', 90, 330, 420, 170, { color: 'violet', label: 'plan says "direct"', fs: 38, at: T(3, 0.06) });
    S.box('ag', 680, 290, 480, 250, { color: 'orange', label: 'agent', sub: 'still has all its tools', fs: 54, at: T(3, 0.3) });
    S.arrow('h1', 'hn@r', 'ag@l', { at: T(3, 0.25), dashed: true, label: 'hint only', ly: -30 });
    S.note('wn', 1300, 340, 480, 'A wrong guess must never lock a tool away.', { at: T(3, 0.7), color: 'yellow' });
    S.hideAll(T(4, 0) - 0.1);
    S.box('bj', 90, 300, 400, 170, { color: 'red', label: 'broken JSON', fs: 42, at: T(4, 0.06) });
    S.box('fb', 650, 280, 480, 210, { color: 'yellow', label: 'safe fallback', sub: 'assume TOOL_NEEDED + [PLAN] hint', fs: 44, at: T(4, 0.3) });
    S.arrow('b1', 'bj@r', 'fb@l', { at: T(4, 0.25) });
    S.box('jv', 1300, 280, 480, 210, { color: 'violet', label: 'Jev shadow', sub: 'compares silently, no effect', fs: 44, at: T(4, 0.65), dashed: true });
  }
});

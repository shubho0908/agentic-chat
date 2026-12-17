CH({
  id: 'guards', title: 'Guardrails & recovery',
  segs: [
    { hi: 'Agent अनंत चक्कर में न फँसे, इसके लिए कई सुरक्षा-रेखाएँ हैं। पहली: MAX_TOOL_ROUNDS, यानी tools के अधिकतम बीस राउंड।', en: 'Several guardrails stop the agent from looping forever. First: MAX_TOOL_ROUNDS, at most 20 rounds of tools.' },
    { hi: 'दूसरी: identical failure loop। अगर तीन राउंड तक एक ही signature वाली एक ही गलती दोहराई जाए, तो रोक दिया जाता है। तीसरी: लगातार तीन राउंड में errors आते रहें।', en: 'Second: an identical failure loop, the same failure signature 3 rounds running. Third: 3 consecutive rounds of errors.' },
    { hi: 'चौथी: अगर model खाली अंतिम जवाब दे। हर मामले में recovery node चलता है।', en: 'Fourth: the model returns an empty final answer. In every case the recovery node runs.' },
    { hi: 'Recovery node कारण के हिसाब से निर्देश देकर एक अंतिम-जवाब वाला LLM call करता है। कारण हो सकते हैं: round_limit, tool_failures, empty_answer, step_limit या time_limit।', en: 'The recovery node makes a final-answer LLM call with reason-specific instructions: round_limit, tool_failures, empty_answer, step_limit, or time_limit.' },
    { hi: 'अगर वह call भी फेल हो जाए, तो एक तय, deterministic संदेश बनता है। यानी user को कभी खाली screen या अधूरा चुप्पी नहीं मिलती। हमेशा एक साफ़ जवाब मिलता है।', en: 'If even that fails, a deterministic message is built. The user never gets an empty screen or silence, always a clear answer.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('ag', 90, 330, 340, 170, { color: 'orange', label: 'agent', icon: 'brain', fs: 44, at: T(0, 0.05) });
    S.box('tl', 640, 330, 340, 170, { color: 'green', label: 'tools', icon: 'wrench', fs: 44, at: T(0, 0.15) });
    S.arrow('l1', 'ag@r', 'tl@l', { at: T(0, 0.2) }); S.arrow('l2', 'tl@t', 'ag@t', { at: T(0, 0.28), mode: 'elbow', mid: 250, color: 'orange' });
    S.box('cn', 1180, 300, 620, 230, { color: 'red', label: 'round 20: STOP', sub: 'MAX_TOOL_ROUNDS', fs: 56, sfs: 26, icon: 'octagon', at: T(0, 0.6) });
    S.hideAll(T(1, 0) - 0.1);
    [1, 2, 3].forEach(i => S.box('r' + i, 90 + (i - 1) * 380, 250, 340, 130, { color: 'red', label: 'round ' + i, sub: 'same failure', fs: 40, at: T(1, 0.06 + i * 0.1), dur: 0.5 }));
    S.box('s1', 90, 440, 1100, 120, { shape: 'pill', color: 'red', label: '3 rounds, same signature: stop', fs: 40, at: T(1, 0.4) });
    [1, 2, 3].forEach(i => S.box('e' + i, 1330 + 0 * i, 160 + (i - 1) * 140, 480, 110, { color: 'yellow', label: 'error in round ' + i, fs: 34, at: T(1, 0.5 + i * 0.08), dur: 0.5 }));
    S.box('s2', 1330, 600, 480, 110, { shape: 'pill', color: 'yellow', label: '3 error rounds: stop', fs: 34, at: T(1, 0.85) });
    S.hideAll(T(2, 0) - 0.1);
    S.box('em', 140, 330, 520, 170, { color: 'gray', label: 'model says nothing', sub: 'empty final answer', fs: 42, at: T(2, 0.08) });
    S.box('rv', 900, 310, 460, 210, { color: 'red', label: 'recovery node', icon: 'life-buoy', fs: 48, at: T(2, 0.4) }); S.arrow('em1', 'em@r', 'rv@l', { at: T(2, 0.35) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('rv2', 90, 330, 420, 190, { color: 'red', label: 'recovery node', sub: 'final-answer call', fs: 44, at: T(3, 0.05) });
    ['round_limit', 'tool_failures', 'empty_answer', 'step_limit', 'time_limit'].forEach((t, i) => { S.box('rs' + i, 720, 170 + i * 120, 520, 90, { shape: 'pill', color: 'orange', label: t, fs: 34, at: T(3, 0.2 + i * 0.12), dur: 0.45 }); S.arrow('rsa' + i, 'rv2@r', 'rs' + i + '@l', { at: T(3, 0.2 + i * 0.12), mode: 'elbow', gap: 3, dur: 0.45 }); });
    S.box('ans', 1400, 300, 420, 230, { color: 'green', label: 'a clear final answer', fs: 40, at: T(3, 0.85) });
    S.hideAll(T(4, 0) - 0.1);
    S.box('f1', 90, 330, 420, 170, { color: 'red', label: 'LLM call fails', fs: 42, at: T(4, 0.06) });
    S.box('f2', 680, 310, 520, 210, { color: 'yellow', label: 'buildRecoveryMessage', sub: 'deterministic text', fs: 42, at: T(4, 0.3) });
    S.box('f3', 1380, 330, 420, 170, { color: 'green', label: 'user always gets an answer', fs: 34, at: T(4, 0.6) });
    S.arrow('g1', 'f1@r', 'f2@l', { at: T(4, 0.25) }); S.arrow('g2', 'f2@r', 'f3@l', { at: T(4, 0.55) });
  }
});

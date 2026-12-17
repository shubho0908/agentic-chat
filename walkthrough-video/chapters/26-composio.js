CH({
  id: 'composio', title: 'Connected apps (Composio)',
  segs: [
    { hi: 'अब बाहरी apps। Composio के ज़रिए हम नौ apps से जुड़ते हैं: Gmail, Google Calendar, Drive, Docs, Sheets, Slack, Notion, GitHub और Linear।', en: 'Now external apps. Through Composio we connect nine: Gmail, Google Calendar, Drive, Docs, Sheets, Slack, Notion, GitHub and Linear.' },
    { hi: 'हर user अपना खुद का OAuth करता है। Connect दबाने पर initiateConnection चलता है, user उस app पर लॉग-इन करके अनुमति देता है, फिर callback route लौटता है, और status route बताता है कि अब app connected है। अनुमति user के अपने account की है।', en: 'Each user does their own OAuth: initiate the connection, approve on the app, return via the callback route, and the status route confirms. Access is to the user\'s own account.' },
    { hi: 'हर app के सैकड़ों actions होते हैं। सब model को दिखाना बेकार है। इसलिए हर app की एक छोटी essential सूची है, और user के शब्दों से मेल खाते actions ऊपर आते हैं।', en: 'Every app has hundreds of actions; showing all would waste tokens. Each has a short essential list, and actions matching the user\'s words rise to the top.' },
    { hi: 'Agent को बताया जाता है कि कौन से apps जुड़े हैं। जो app जुड़ा नहीं, उसके call पर साफ़ संदेश मिलता है, "app connected नहीं है"। और लिखने वाले actions हमेशा approval से गुज़रते हैं।', en: 'The agent is told which apps are connected. A call to an unconnected app returns a clear "not connected" message, and write actions always need approval.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('cp', 90, 330, 380, 200, { color: 'violet', label: 'Composio', sub: 'one door to many apps', icon: 'plug', fs: 48, at: T(0, 0.05) });
    ['Gmail', 'Calendar', 'Drive', 'Docs', 'Sheets', 'Slack', 'Notion', 'GitHub', 'Linear'].forEach((t, i) => { S.box('ap' + i, 700 + (i % 3) * 380, 200 + Math.floor(i / 3) * 190, 340, 140, { color: ['red', 'blue', 'green', 'blue', 'green', 'pink', 'gray', 'ink', 'violet'][i], label: t, fs: 38, at: T(0, 0.2 + i * 0.07), dur: 0.5 }); });
    S.arrow('c1', 'cp@r', [670, 430], { at: T(0, 0.2), head: false, gap: 4 });
    S.hideAll(T(1, 0) - 0.1);
    window.LIB.row(S, 270, 70, 330, 190, 60, [{ id: 'bt', label: 'Connect', sub: 'initiateConnection', color: 'blue', fs: 40 }, { id: 'ap', label: 'App login', sub: 'you approve', color: 'green', fs: 40 }, { id: 'cb', label: 'callback', sub: 'route returns', color: 'violet', fs: 40 }, { id: 'sv', label: 'status', sub: 'connected', color: 'orange', fs: 40 }], T(1, 0.08), du[1] * 0.17);
    S.note('ow', 440, 620, 1040, 'The permission belongs to your own account in that app.', { at: T(1, 0.8), color: 'yellow' });
    S.hideAll(T(2, 0) - 0.1);
    S.box('all', 90, 250, 520, 220, { color: 'gray', label: 'hundreds of actions', sub: 'too many for the model', fs: 44, at: T(2, 0.06), dashed: true });
    S.box('es', 790, 250, 520, 220, { color: 'green', label: 'essential list', sub: 'per app', fs: 48, at: T(2, 0.3) });
    S.box('ir', 1450, 250, 380, 220, { color: 'orange', label: 'intent match', sub: 'user words', fs: 44, at: T(2, 0.55) });
    S.arrow('i1', 'all@r', 'es@l', { at: T(2, 0.25) }); S.arrow('i2', 'es@r', 'ir@l', { at: T(2, 0.5) });
    S.box('mx', 560, 600, 800, 100, { shape: 'pill', color: 'yellow', label: 'a handful of tools reach the model', fs: 34, at: T(2, 0.8) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('ag', 90, 330, 340, 170, { color: 'orange', label: 'agent', sub: 'knows which apps are connected', fs: 44, sfs: 22, at: T(3, 0.06) });
    S.box('ok', 700, 200, 520, 130, { color: 'green', label: 'connected: runs', fs: 38, at: T(3, 0.3) }); S.box('nc', 700, 440, 520, 130, { color: 'red', label: 'not connected: clear message', fs: 34, at: T(3, 0.45) });
    S.box('wr', 700, 680, 520, 130, { color: 'violet', label: 'write action: approval first', fs: 34, at: T(3, 0.65) });
    S.arrow('x1', 'ag@r', 'ok@l', { at: T(3, 0.25), mode: 'elbow' }); S.arrow('x2', 'ag@r', 'nc@l', { at: T(3, 0.4), mode: 'elbow' }); S.arrow('x3', 'ag@r', 'wr@l', { at: T(3, 0.6), mode: 'elbow' });
  }
});

CH({
  id: 'graph', title: 'The LangGraph brain',
  segs: [
    { hi: 'अब असली दिमाग: LangGraph। एक graph में nodes होते हैं और उनके बीच रास्ते। हमारे graph में चार मुख्य nodes हैं: planner, agent, tools और recovery।', en: 'Now the real brain: LangGraph. A graph has nodes and paths between them. Ours has four: planner, agent, tools, recovery.' },
    { hi: 'पहले planner योजना बनाता है। फिर agent सोचता है। अगर agent को tool चाहिए, तो tools node चलता है, और नतीजा वापस agent के पास जाता है। यह चक्कर तब तक चलता है जब तक agent अंतिम जवाब न दे। कुछ गड़बड़ हो, तो recovery।', en: 'Planner first, then the agent. If a tool is needed, the tools node runs and returns to the agent. This loops until a final answer. If things go wrong: recovery.' },
    { hi: 'Graph के पास एक साझा state है: messages, userId, conversationId, जुड़े हुए services, tool approvals, activeSubAgent, toolPlan, और Jev का HITL escalation। हर node इसे पढ़ता और बदलता है।', en: 'The graph shares one state: messages, user, conversation, connected services, approvals, sub-agent, tool plan, and Jev escalation.' },
    { hi: 'हर कदम के बाद state का checkpoint Postgres में सेव होता है, langgraph schema में। इसलिए graph बीच में रुक सकता है, और बाद में, यहाँ तक कि server restart के बाद भी, वहीं से आगे चल सकता है।', en: 'After each step a checkpoint of the state is saved in Postgres, so the graph can pause and resume even after a server restart.' },
    { hi: 'Checkpointer का pool छोटा है, सिर्फ तीन connections, और timeouts तय हैं। यह PgBouncer के transaction mode में भी सुरक्षित चलता है, जो Neon इस्तेमाल करता है।', en: 'The checkpointer pool is small, 3 connections, with fixed timeouts, and is safe under PgBouncer transaction mode, which Neon uses.' },
    { hi: 'हर conversation का एक thread ID होता है: conv- और conversation ID। किसी branch पर काम हो, तो उसके साथ branch ID भी। बहुत लंबा हो, तो hash कर दिया जाता है। हर edit या regenerate नया thread बनाता है, इसलिए पुरानी history कभी खराब नहीं होती।', en: 'Each conversation has a thread ID, with the branch ID added for branches, hashed if long. Edit or regenerate forks a new thread, so old history stays intact.' },
    { hi: 'Trade-off: LangGraph भारी है। पर बदले में हमें pause और resume मिलता है। इंसान की मंजूरी के बीच server restart भी हो जाए, तो काम नहीं टूटता।', en: 'Trade-off: LangGraph is heavier, but we gain pause and resume: even a restart during human approval does not lose work.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('pl', 70, 300, 330, 160, { color: 'violet', label: 'planner', icon: 'map', fs: 44, at: T(0, 0.08) });
    S.box('ag', 560, 300, 330, 160, { color: 'orange', label: 'agent', icon: 'brain', fs: 44, at: T(0, 0.3) });
    S.box('tl', 1060, 300, 340, 160, { color: 'green', label: 'tools', icon: 'wrench', fs: 44, at: T(0, 0.5) });
    S.box('rc', 560, 640, 330, 150, { color: 'red', label: 'recovery', icon: 'life-buoy', fs: 44, at: T(0, 0.7) });
    S.box('en', 1580, 300, 240, 160, { shape: 'pill', color: 'blue', label: 'END', fs: 44, at: T(1, 0.55) });
    S.arrow('f1', 'pl@r', 'ag@l', { at: T(1, 0.14) });
    S.arrow('f2', 'ag@r', 'tl@l', { at: T(1, 0.34), label: 'needs tool', ly: -34 });
    S.arrow('f3', 'tl@t', 'ag@t', { at: T(1, 0.42), mode: 'elbow', mid: 210, color: 'orange', label: 'result', ly: -30 });
    S.arrow('f4', 'tl@r', 'en@l', { at: T(1, 0.52), label: 'done', ly: -34 });
    S.arrow('f5', 'ag@b', 'rc@t', { at: T(1, 0.66), color: 'red', label: 'trouble', lx: 100 });
    S.packet('pp', 'f2', T(1, 0.7), 1.2, { label: 'call', color: 'orange' });
    S.hideAll(T(2, 0) - 0.1);
    S.table('stt', 300, 190, 1320, 'Graph state', ['messages|the conversation', 'userId, conversationId|who and where', 'connectedServices|Gmail, Slack ...', 'toolApprovals|what you allowed', 'activeSubAgent|e.g. deep research', 'toolPlan|complexity + planned tools', 'jevHitlEscalation|extra approval signal'], { color: 'orange', at: T(2, 0.05), fs: 28 });
    S.hideAll(T(3, 0) - 0.1);
    S.box('s1', 90, 320, 360, 150, { color: 'orange', label: 'step N', fs: 44, at: T(3, 0.06) });
    S.box('ck', 650, 290, 420, 210, { shape: 'db', color: 'green', label: 'checkpoint', sub: 'schema langgraph', fs: 40, at: T(3, 0.25) });
    S.box('s2', 1270, 320, 460, 150, { color: 'orange', label: 'step N+1 (even after restart)', fs: 32, at: T(3, 0.55) });
    S.arrow('c1', 's1@r', 'ck@l', { at: T(3, 0.2), flow: true, label: 'save' }); S.arrow('c2', 'ck@r', 's2@l', { at: T(3, 0.5), flow: true, label: 'load' });
    S.hideAll(T(4, 0) - 0.1);
    S.box('pgb', 100, 330, 400, 170, { color: 'gray', label: 'pooler', sub: 'PgBouncer, transaction mode', fs: 40, at: T(4, 0.06) });
    S.box('pool', 680, 310, 460, 210, { color: 'green', label: 'checkpointer pool', sub: 'max 3 connections', fs: 40, at: T(4, 0.28) });
    S.box('tm', 1320, 330, 460, 170, { color: 'red', label: 'timeouts: 5 s, 15 s, 20 s', fs: 32, at: T(4, 0.55) });
    S.arrow('p1', 'pgb@r', 'pool@l', { at: T(4, 0.22) }); S.arrow('p2', 'pool@r', 'tm@l', { at: T(4, 0.5) });
    S.hideAll(T(5, 0) - 0.1);
    S.code('th', 160, 210, 1600, [{ s: 'conv-<conversationId>', hl: true, at: T(5, 0.2) }, { s: 'conv-<conversationId>:branch:<branchId>', hl: true, at: T(5, 0.4) }, '# encodeURIComponent; over 160 chars: hashed', '# isThreadIdForConversation() validates it'], { title: 'thread IDs', at: T(5, 0.05), fs: 34 });
    S.box('fk', 520, 640, 880, 120, { shape: 'pill', color: 'yellow', label: 'edit / regenerate = a new thread', fs: 38, at: T(5, 0.65) });
    S.hideAll(T(6, 0) - 0.1);
    S.trade('t4', 260, 250, 1400, { title: 'LangGraph for the agent', win: 'Pause and resume across restarts. Human approval without losing work.', cost: 'Heavier than a plain loop. More to learn.' }, { at: T(6, 0.04), winAt: T(6, 0.25), costAt: T(6, 0.6) });
  }
});

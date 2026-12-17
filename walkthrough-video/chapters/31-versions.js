CH({
  id: 'versions', title: 'Message versions & branches',
  segs: [
    { hi: 'Chat सिर्फ एक सीधी सूची नहीं है। हर message एक पेड़ का हिस्सा है। Edit या regenerate करने पर पुराना जवाब मिटता नहीं, एक नई शाखा बन जाती है, और user आगे-पीछे जा सकता है।', en: 'A chat is not just a flat list. Messages form a tree. Edit or regenerate and the old answer survives as a branch the user can navigate.' },
    { hi: 'हर message का एक siblingIndex होता है, यानी भाइयों में उसका नंबर। दो tabs से एक साथ लिखने पर नंबर टकरा सकते हैं, इसलिए database का advisory lock ये नंबर बारी-बारी से देता है।', en: 'Each message has a siblingIndex among its siblings. Two tabs could collide, so a database advisory lock hands out the numbers one at a time.' },
    { hi: 'Edit पर branchId बनता है, "edit-" के बाद message id और नया version id। Regenerate भी इसी तरह नया version बनाता है। Activity में सक्रिय शाखा activeBranchId में दर्ज रहती है।', en: 'Edit creates a branchId: "edit-" plus message id and new version id. Regenerate makes a new version too. The active path is stored in activeBranchId.' },
    { hi: 'Branch बदलने पर पुरानी बातचीत का LangGraph state ग़लत होगा। इसलिए हर शाखा का अपना नया LangGraph thread बनता है, और उस शाखा तक का इतिहास उसमें दोहराया जाता है।', en: 'A branch switch would corrupt the old LangGraph state, so each fork gets its own new LangGraph thread, seeded with the history up to that point.' },
    { hi: 'Delete भी soft है: message पर निशान लगता है, मिटता नहीं। इसलिए version navigator "2 of 3" जैसा दिखा सकता है, और कुछ भी हमेशा के लिए खोता नहीं।', en: 'Deletes are soft: messages are marked, not erased. So the version navigator can show "2 of 3" and nothing is lost for good.' },
  ],
  build(S, st, du) {
    const T = (k, f) => st[k] + du[k] * f;
    S.box('m1', 90, 330, 330, 150, { color: 'blue', label: 'question', fs: 42, at: T(0, 0.06) }); S.box('a1', 600, 200, 400, 140, { color: 'green', label: 'answer v1', fs: 40, at: T(0, 0.28) }); S.box('a2', 600, 480, 400, 140, { color: 'orange', label: 'answer v2', sub: 'regenerated', fs: 40, at: T(0, 0.5) });
    S.box('n1', 1200, 200, 600, 140, { color: 'gray', label: 'old follow-up', fs: 38, at: T(0, 0.65) }); S.box('n2', 1200, 480, 600, 140, { color: 'violet', label: 'new follow-up', fs: 38, at: T(0, 0.78) });
    S.arrow('t1', 'm1@r', 'a1@l', { at: T(0, 0.25), mode: 'elbow' }); S.arrow('t2', 'm1@r', 'a2@l', { at: T(0, 0.45), mode: 'elbow' }); S.arrow('t3', 'a1@r', 'n1@l', { at: T(0, 0.62) }); S.arrow('t4', 'a2@r', 'n2@l', { at: T(0, 0.75) });
    S.hideAll(T(1, 0) - 0.1);
    S.box('tb1', 90, 280, 520, 160, { color: 'blue', label: 'tab 1', sub: 'new message', fs: 44, at: T(1, 0.06) }); S.box('tb2', 90, 520, 520, 160, { color: 'blue', label: 'tab 2', sub: 'new message', fs: 44, at: T(1, 0.12) });
    S.box('lk', 800, 400, 460, 160, { color: 'red', label: 'advisory lock', sub: 'one at a time', icon: 'lock', fs: 40, at: T(1, 0.4) }); S.box('si', 1440, 400, 380, 160, { color: 'green', label: 'siblingIndex 3', fs: 38, at: T(1, 0.7) });
    S.arrow('l1', 'tb1@r', 'lk@l', { at: T(1, 0.35), mode: 'elbow' }); S.arrow('l2', 'tb2@r', 'lk@l', { at: T(1, 0.38), mode: 'elbow' }); S.arrow('l3', 'lk@r', 'si@l', { at: T(1, 0.65) });
    S.hideAll(T(2, 0) - 0.1);
    S.code('br', 90, 260, 1100, ['branchId = "edit-" + messageId', '           + "-" + newVersionId', 'activeBranchId  // the path you see'], { title: 'edit', at: T(2, 0.08), fs: 32 });
    S.box('rg', 1380, 300, 440, 180, { color: 'orange', label: 'regenerate', sub: 'new version too', fs: 42, at: T(2, 0.6) });
    S.hideAll(T(3, 0) - 0.1);
    S.box('th1', 90, 300, 520, 200, { color: 'violet', label: 'LangGraph thread A', sub: 'original path', fs: 42, at: T(3, 0.06) }); S.box('th2', 90, 600, 520, 200, { color: 'orange', label: 'LangGraph thread B', sub: 'forked path', fs: 42, at: T(3, 0.4) });
    S.box('hs', 1000, 450, 800, 200, { color: 'green', label: 'history up to the fork', sub: 'copied into the new thread', fs: 44, sfs: 28, at: T(3, 0.6) }); S.arrow('f1', 'hs@l', 'th2@r', { at: T(3, 0.75), mode: 'elbow' });
    S.hideAll(T(4, 0) - 0.1);
    S.box('sd', 90, 300, 560, 200, { color: 'red', label: 'delete', sub: 'marked, not erased', fs: 46, at: T(4, 0.06) }); S.box('nv', 860, 300, 960, 200, { color: 'blue', label: '‹  2 of 3  ›', sub: 'version navigator', fs: 60, sfs: 28, at: T(4, 0.4) });
    S.arrow('d1', 'sd@r', 'nv@l', { at: T(4, 0.35) });
  }
});
